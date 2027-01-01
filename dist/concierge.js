(() => {
  if (/^\/secret(?:[/.]|$)/.test(location.pathname)) return;

  // 画面の文言は t(日本語, 英語) で並べて書く。日本語を直したら英語も直す。
  const english = document.documentElement.lang === 'en';
  const t = (ja, en) => english ? en : ja;

  const photo = '/operator-photo.webp';
  const greeting = t('こんにちは。劉政成のAIコンシェルジュです。ご希望の内容をお選びください。', "Hello. I'm Masanari Ryu's AI concierge. How can I help you today?");
  const topics = t(
    ['業務を効率化したい', 'AIを導入したい', '社内研修を実施したい', 'システムを開発したい', 'DXを推進したい', '費用感を知りたい', '実績・スキルを知りたい', 'その他の相談'],
    ['Make our work more efficient', 'Introduce AI', 'Run training for our staff', 'Develop a system', 'Move DX forward', 'Get an idea of costs', 'Learn about experience and skills', 'Something else'],
  );
  // ビルド時に、サイトのページと同じFAQデータへ置き換える（scripts/build-worker.mjs）。
  const faqData = /*FAQ_DATA*/null;
  const faqDataEn = /*FAQ_DATA_EN*/null;
  const categories = t(faqData, faqDataEn) || [];
  const requiredFields = ['core', 'solution'];
  // 会話は言語ごとに分けて保持する。
  const storageKey = t('ryu.concierge.v2', 'ryu.concierge.v2.en');
  const launcherKey = 'ryu.concierge.launcher.v2';
  const transferKey = 'ryu.contact.draft.v1';
  const inputLimit = 1200;
  const contextLimit = 25;
  // すぐ返せる返事でも、三点リーダを見せて考える間を置く（ミリ秒）。
  const replyPause = 1000;
  const menuPause = 700;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const narrow = matchMedia('(max-width: 600px)');
  const touch = matchMedia('(pointer: coarse)');

  function readSession(key) {
    try { return JSON.parse(sessionStorage.getItem(key)); }
    catch { return null; }
  }

  function saveSession(key, value) {
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  }

  // 命や安全に関わる話に付ける相談窓口。worker/runtime.js とそろえる。
  const supportUrls = ['https://www.mhlw.go.jp/mamorouyokokoro/', 'https://telljp.com/lifeline/', 'https://findahelpline.com/'];

  function validProposal(proposal) {
    return requiredFields.every(key => typeof proposal?.[key] === 'string' && proposal[key].trim());
  }

  function validMessage(message) {
    if (message?.type === 'proposal') return validProposal(message.proposal);
    return ['user', 'question', 'answer', 'decline'].includes(message?.type) && typeof message.text === 'string' && Boolean(message.text.trim());
  }

  const saved = readSession(storageKey);
  let messages = Array.isArray(saved?.messages) ? saved.messages.filter(validMessage) : [];
  let problem = messages.at(-1)?.type === 'user' ? 'interrupted' : '';
  // mode は質問か相談か。menu は会話の末尾に出している選択肢の階層。
  let mode = ['question', 'consult'].includes(saved?.mode) ? saved.mode : '';
  let menu = ['start', 'categories', 'other', 'consult', ...categories.map(category => 'faq:' + category.key)].includes(saved?.menu) ? saved.menu : '';
  if (!messages.length && !menu) menu = 'start';
  let request = null;
  let composing = false;
  let justComposed = false;
  let unopenedResponse = null;
  // 一度スクロールしたら右端に引っ込め、以降は矢印だけを残す。
  let tucked = readSession(launcherKey) === true;
  let shownAt = scrollY;
  let launcherReady = false;

  const host = document.createElement('div');
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = [
    '<div class="launcher" hidden>',
    '<button class="launch" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="chat">',
    '<img class="avatar launch-avatar" src="/operator-photo.webp" alt="" width="32" height="32"><span class="launch-label">' + t('ご相談はこちらへ', 'Questions? Ask here') + '</span></button>',
    '<button class="launch-toggle launch-collapse" type="button" aria-label="' + t('右端にしまう', 'Tuck away to the right edge') + '">×</button>',
    '</div>',
    '<button class="peek" type="button" aria-label="' + t('AIコンシェルジュのボタンを表示する', 'Show the AI concierge button') + '" hidden><span aria-hidden="true">‹</span></button>',
    '<dialog class="chat" id="chat" aria-labelledby="chat-title">',
    '<header class="chat-header">',
    '<img class="avatar" src="/operator-photo.webp" alt="" width="40" height="40">',
    '<div class="identity"><h2 id="chat-title" tabindex="-1">' + t('AIコンシェルジュ', 'AI Concierge') + '</h2><span>' + t('AIが自動で応答します', 'Automated AI replies') + '</span></div>',
    '<button class="header-action restart" type="button">' + t('最初から', 'Start over') + '</button>',
    '<button class="header-action close" type="button" aria-label="' + t('閉じる', 'Close') + '">' + t('閉じる', 'Close') + '</button>',
    '</header>',
    '<p class="guide"><span class="wide">' + t('選択肢を選ぶか、自由にメッセージを入力してください。ご相談内容に合わせて、解決策をご提案します。<br>ご相談内容をAIが整理し、劉政成へ直接お問い合わせいただけます。', 'Choose an option or type a message, and I will suggest a solution for your situation.<br>I can also organize what you tell me so you can send it directly to Masanari Ryu.') + '</span><span class="compact">' + t('選択肢を選ぶか、自由に入力してください。ご相談内容をAIが整理し、劉政成へ直接お問い合わせいただけます。', 'Choose an option or type a message. I can also organize it so you can send it directly to Masanari Ryu.') + '</span></p>',
    '<div class="conversation" role="log" aria-label="' + t('チャット履歴', 'Chat history') + '" aria-live="polite" aria-relevant="additions">',
    '<div class="history"></div><div class="activity"></div><div class="transfer"></div>',
    '</div>',
    '<form class="composer">',
    '<div class="input-shell"><textarea class="draft" id="concierge-message" rows="1" aria-label="' + t('メッセージを入力', 'Message') + '" placeholder="' + t('メッセージを入力してください', 'Type your message') + '" maxlength="1200"></textarea>',
    '<button class="send" type="submit" aria-label="' + t('送信', 'Send') + '" disabled><span aria-hidden="true">↑</span></button></div>',
    '<p class="privacy"><span class="wide">' + t('入力内容はAIサービスに送信されます。個人情報・機密情報の入力はお控えください。</span><span class="compact">入力内容はAIに送信されます。個人情報・機密情報は入力しないでください。</span><a href="/privacy">プライバシーポリシー</a>', 'What you type is sent to an AI service. Please do not enter personal or confidential information.</span><span class="compact">Sent to an AI service. Do not enter personal or confidential information.</span> <a href="/en/privacy">Privacy Policy</a>') + '</p>',
    '</form>',
    '</dialog>',
  ].join('');

  const launcher = shadow.querySelector('.launcher');
  const launch = shadow.querySelector('.launch');
  const collapseLauncher = shadow.querySelector('.launch-collapse');
  const peek = shadow.querySelector('.peek');
  const panel = shadow.querySelector('.chat');
  const title = shadow.querySelector('#chat-title');
  const conversation = shadow.querySelector('.conversation');
  const history = shadow.querySelector('.history');
  const activity = shadow.querySelector('.activity');
  const transfer = shadow.querySelector('.transfer');
  const composer = shadow.querySelector('.composer');
  const draft = shadow.querySelector('.draft');
  const send = shadow.querySelector('.send');
  const contactField = document.querySelector('#contact-form #message');
  const launcherExclusions = [document.querySelector('#contact-form'), document.querySelector('footer')].filter(Boolean);
  const topButton = document.querySelector('.back-to-top');
  draft.value = typeof saved?.draft === 'string' ? saved.draft.slice(0, inputLimit) : '';

  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = '/concierge.css';
  const showLauncher = () => { launcherReady = true; scheduleLauncher(); };
  stylesheet.addEventListener('load', showLauncher, { once: true });
  stylesheet.addEventListener('error', showLauncher, { once: true });
  shadow.prepend(stylesheet);
  document.body.append(host);

  function add(parent, tag, text = '', className = '') {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    parent.append(node);
    return node;
  }

  function button(parent, text, handler, className = '') {
    const control = add(parent, 'button', text, className);
    control.type = 'button';
    control.addEventListener('click', handler);
    return control;
  }

  function row(parent, direction) {
    const container = add(parent, 'div', '', 'row ' + direction);
    if (direction === 'assistant') {
      const image = add(container, 'img', '', 'avatar');
      image.src = photo;
      image.alt = '';
      image.width = 40;
      image.height = 40;
    }
    return container;
  }

  function proposalParagraphs(proposal) {
    const paragraphs = [proposal.core, proposal.solution, proposal.firstStep, [proposal.cautions, proposal.alternative].filter(Boolean).join(t('', ' '))];
    return paragraphs.map(text => text
      .replace(/[\[［【]?要確認[\]］】]?(?:です)?/g, 'ご確認が必要です')
      .replace(/\s*\n+\s*/g, t('', ' '))
      .trim()).filter(Boolean);
  }

  function scrollLatest() {
    requestAnimationFrame(() => { conversation.scrollTop = conversation.scrollHeight; });
  }

  function scrollToResponse(response) {
    requestAnimationFrame(() => {
      if (!panel.open) {
        unopenedResponse = response;
        return;
      }
      const padding = parseFloat(getComputedStyle(conversation).paddingTop) || 0;
      const top = response.getBoundingClientRect().top - conversation.getBoundingClientRect().top;
      conversation.scrollTop += top - padding;
    });
  }

  // スマホで選択肢を開いたときは、案内文の先頭から見せる。
  function scrollToMenu() {
    if (!narrow.matches) return;
    const target = menu === 'start' ? history.firstElementChild : history.querySelector('.menu');
    if (target) scrollToResponse(target);
  }

  // スマホの説明文は、最初の2択の画面だけに出す。
  function syncGuide() {
    panel.classList.toggle('started', messages.length > 0 || menu !== 'start');
  }

  function persist() {
    syncGuide();
    saveSession(storageKey, { messages, draft: draft.value, mode, menu });
  }

  function syncComposer() {
    draft.style.height = 'auto';
    draft.style.height = Math.min(draft.scrollHeight, 128) + 'px';
    send.disabled = Boolean(request) || !draft.value.trim();
    for (const chip of history.querySelectorAll('.chip, .consult, .menu button')) chip.disabled = Boolean(request);
  }

  function renderProposal(parent, message) {
    const { proposal } = message;
    const card = add(row(parent, 'assistant'), 'article', '', 'card');
    const copy = add(card, 'div', '', 'proposal-copy');
    for (const paragraph of proposalParagraphs(proposal)) add(copy, 'p', paragraph);
    const actions = add(card, 'div', '', 'card-actions');
    add(actions, 'p', t('内容を確認・修正してから送信できます。', 'You can review and edit the content before sending.'));
    button(actions, t('劉政成に直接相談する', 'Contact Masanari directly'), reviewConsultation, 'primary consult');
    add(actions, 'span', t('ご相談・お見積もりは無料です', 'Consultations and estimates are free'), 'free');
    const followup = add(actions, 'a', t('もう少しAIに相談する', 'Keep talking with the AI'), 'text-link');
    followup.href = '#concierge-message';
    followup.addEventListener('click', event => { event.preventDefault(); draft.focus(); });
    return card;
  }

  function renderMessage(message) {
    if (message.type === 'proposal') return renderProposal(history, message);
    const outgoing = message.type === 'user';
    const bubble = add(row(history, outgoing ? 'user' : 'assistant'), 'p', message.text, 'bubble');
    if (message.type === 'answer' && Array.isArray(message.links)) {
      for (const page of message.links) {
        const external = supportUrls.includes(page?.url);
        if (typeof page?.title !== 'string' || !external && !/^\/(?!\/)/.test(page?.url)) continue;
        const link = add(bubble, 'a', page.title + (external ? ' ↗' : ' →'), 'page-link');
        link.href = page.url;
        if (external) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
        else link.addEventListener('click', () => panel.close());
      }
    }
    return bubble;
  }

  function renderHistory() {
    history.replaceChildren();
    add(row(history, 'assistant'), 'p', greeting, 'bubble');
    for (const message of messages) renderMessage(message);
    renderChoices();
  }

  // 端末内で返事をするときの間。途中で会話が消されたら false を返す。
  async function pause(ms) {
    const pending = new AbortController();
    request = pending;
    renderActivity(null, t('返事を用意しています', 'Preparing a reply'));
    await wait(ms);
    if (request !== pending) return false;
    request = null;
    return true;
  }

  async function openMenu(next) {
    if (request) return;
    menu = next;
    if (next === 'consult') mode = 'consult';
    else if (next !== 'start') mode = 'question';
    transfer.replaceChildren();
    persist();
    if (next !== 'start') {
      history.querySelector('.menu')?.remove();
      history.querySelector('.choices')?.remove();
      focusReply(conversation);
      if (!await pause(menuPause)) return;
    }
    renderChoices();
    renderActivity();
    scrollToMenu();
    focusReply(history.querySelector('.menu'));
  }

  // 選択肢を閉じて、会話の続き（ヒアリングの回答や次の操作）に戻る。
  function closeMenu() {
    if (request) return;
    menu = '';
    mode = ['question', 'proposal'].includes(messages.at(-1)?.type) ? 'consult' : 'question';
    persist();
    renderChoices();
    syncComposer();
    scrollLatest();
    focusReply(conversation);
  }

  // 押したボタンは消えるので、フォーカスを次の内容へ移す。
  function focusReply(node) {
    if (!node || !panel.open) return;
    node.tabIndex = -1;
    node.focus({ preventScroll: true });
  }

  async function chooseFaq(category, item) {
    if (request) return;
    transfer.replaceChildren();
    activity.replaceChildren();
    problem = '';
    mode = 'question';
    menu = '';
    messages.push({ type: 'user', text: item.question, tapped: true }, { type: 'answer', text: item.answer, links: category.links, faq: category.key });
    persist();
    for (const chips of history.querySelectorAll('.chips, .consult-again, .menu')) chips.remove();
    const answer = messages.at(-1);
    renderMessage(messages.at(-2));
    focusReply(conversation);
    if (!await pause(replyPause)) return;
    const response = renderMessage(answer);
    renderChoices();
    renderActivity(response);
    focusReply(response);
  }

  // 質問と相談の選択肢。FAQの表示と回答は端末内で完結し、AIは呼び出さない。
  function renderMenu() {
    history.querySelector('.menu')?.remove();
    if (request) return;
    const last = messages.at(-1);
    const current = menu.startsWith('faq:') ? categories.find(category => category.key === menu.slice(4)) : null;
    if (!menu && !last) return;
    const box = add(history, 'div', '', 'menu');
    const say = text => add(row(box, 'assistant'), 'p', text, 'bubble');
    const group = (label, className = 'chips') => {
      const chips = add(box, 'div', '', className);
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', label);
      return chips;
    };
    const nav = (...items) => {
      const controls = add(box, 'div', '', 'menu-nav');
      for (const [text, handler] of items) button(controls, text, handler, 'text-link');
    };
    const toConsult = [t('具体的な相談をする', 'Discuss a specific need'), () => openMenu('consult')];
    if (menu === 'start') {
      const chips = group(t('ご希望の内容', 'What you would like to do'));
      button(chips, t('質問したい', 'Ask about services'), () => openMenu('categories'), 'chip');
      button(chips, t('相談したい', 'Discuss a specific need'), () => openMenu('consult'), 'chip');
      if (messages.length) nav([t('戻る', 'Back'), closeMenu]);
    } else if (menu === 'categories') {
      say(t('ご質問の内容をお選びください。', 'What would you like to ask about?'));
      const chips = group(t('質問のカテゴリ', 'Question categories'), 'chips categories');
      for (const category of categories) button(chips, category.label, () => openMenu('faq:' + category.key), 'chip');
      button(chips, t('その他の質問', 'Other questions'), () => openMenu('other'), 'chip');
      nav([t('戻る', 'Back'), messages.length ? closeMenu : () => openMenu('start')], toConsult);
    } else if (current) {
      say(t(current.label.replace(/について$/, '') + 'について、知りたい項目をお選びください。自由に入力してもかまいません。', current.label + ': choose what you would like to know, or type your own question.'));
      const list = group(t(current.label.replace(/について$/, '') + 'についての質問', 'Questions about ' + current.label), 'faq-list');
      for (const item of current.items) button(list, item.question, () => chooseFaq(current, item), 'chip faq');
      nav([t('戻る', 'Back'), () => openMenu('categories')], toConsult);
    } else if (menu === 'other') {
      say(t('ご質問を入力欄にご記入ください。', 'Please type your question in the box below.'));
      nav([t('戻る', 'Back'), () => openMenu('categories')], toConsult);
    } else if (menu === 'consult') {
      say(t('お困りのことをお気軽にお聞かせください。', 'What would you like help with? Feel free to describe it in your own words.'));
      const chips = group(t('相談の例', 'Example topics'));
      for (const topic of topics) button(chips, topic, () => submit(topic, false), 'chip');
      nav([t('戻る', 'Back'), messages.length ? closeMenu : () => openMenu('start')]);
    } else if (last.chat) {
      box.remove();
    } else if (mode !== 'question') {
      if (['question', 'answer'].includes(last.type)) nav([t('サービスについて質問する', 'Ask about services'), () => openMenu('categories')]);
      else box.remove();
    } else {
      const chips = group(t('次の操作', 'Next steps'));
      const asked = categories.find(category => category.key === last.faq);
      if (asked) button(chips, t('同じカテゴリの質問', 'More in this category'), () => openMenu('faq:' + asked.key), 'chip');
      button(chips, t('別の質問を見る', 'See other questions'), () => openMenu('categories'), 'chip');
      button(chips, t('具体的な相談をする', 'Discuss a specific need'), () => openMenu('consult'), 'chip consult-start');
    }
  }

  // 提案後に会話が続いた場合や、直接相談を希望された場合は、最新の返答にも相談ボタンを出す。
  function renderConsult() {
    history.querySelector('.consult-again')?.remove();
    const last = messages.at(-1);
    if (!last || ['user', 'proposal', 'decline'].includes(last.type)) return;
    const asked = messages.findLast(message => message.type === 'user')?.text;
    if ((last.chat || !messages.some(message => message.type === 'proposal')) && !/直接.{0,4}相談|劉.{0,8}相談|\b(?:contact|talk|speak|consult|meet)\b.{0,24}\b(?:directly|masanari|ryu|him|person)\b/i.test(asked)) return;
    const box = add(history, 'div', '', 'consult-again');
    button(box, t('劉政成に直接相談する', 'Contact Masanari directly'), reviewConsultation, 'primary consult');
  }

  function renderChoices() {
    history.querySelector('.choices')?.remove();
    renderConsult();
    renderMenu();
    const last = messages.at(-1);
    if (menu || last?.type !== 'question' || !Array.isArray(last.choices)) return;
    const chips = add(history, 'div', '', 'chips choices');
    chips.setAttribute('aria-label', t('回答の選択肢', 'Answer choices'));
    for (const choice of last.choices) {
      if (typeof choice === 'string' && choice.trim()) button(chips, choice, () => submit(choice, false), 'chip');
    }
  }

  function renderActivity(responseStart, label = t('AIが回答を作成しています', 'The AI is preparing a reply')) {
    activity.replaceChildren();
    if (request) {
      const typing = add(row(activity, 'assistant'), 'div', '', 'bubble typing');
      typing.setAttribute('role', 'status');
      typing.setAttribute('aria-label', label);
      const dots = add(typing, 'span', '…');
      dots.setAttribute('aria-hidden', 'true');
    } else if (problem) {
      const box = add(row(activity, 'assistant'), 'div', '', 'notice');
      const message = {
        daily: t('本日のAIへの問い合わせ回数の上限に達しました。よくあるご質問は引き続きご覧いただけます。ご相談は、お問い合わせフォームからお送りください。', "You have reached today's limit for AI replies. You can still read the frequently asked questions. For anything else, please use the contact form."),
        limit: t('現在、利用回数が上限に達しています。時間をおいてお試しいただくか、フォームからご相談ください。', 'The service is busy right now. Please try again later or use the contact form.'),
        interrupted: t('直前の相談への回答を受け取れませんでした。入力した内容は履歴に残っています。', 'The reply to your last message did not arrive. What you typed is still in the history.'),
        failed: t('現在、AIの回答を取得できません。入力した内容は履歴に残っています。', 'The AI cannot reply right now. What you typed is still in the history.'),
      };
      add(box, 'p', message[problem]);
      const controls = add(box, 'div', '', 'inline-actions');
      if (problem === 'daily') button(controls, t('お問い合わせフォームへ', 'Go to the contact form'), reviewUnanswered, 'primary');
      else button(controls, t('もう一度試す', 'Try again'), requestAnswer, 'text-link');
      if (problem === 'daily') button(controls, t('よくあるご質問を見る', 'See frequently asked questions'), () => openMenu('categories'), 'text-link');
      else button(controls, t('お問い合わせフォームへ', 'Go to the contact form'), reviewUnanswered, 'text-link');
    }
    syncComposer();
    if (responseStart) scrollToResponse(responseStart);
    else scrollLatest();
  }

  function submit(value, fromDraft) {
    const text = value.trim();
    if (request || !text || text.length > inputLimit) return;
    transfer.replaceChildren();
    // カテゴリの画面から自由入力した場合は質問、相談の例を選んだ場合は相談として扱う。
    if (menu === 'consult') mode = 'consult';
    else if (menu === 'categories' || menu === 'other' || menu.startsWith('faq:')) mode = 'question';
    menu = '';
    messages.push(fromDraft ? { type: 'user', text } : { type: 'user', text, tapped: true });
    if (fromDraft) draft.value = '';
    persist();
    for (const chips of history.querySelectorAll('.chips, .consult-again, .menu')) chips.remove();
    renderMessage(messages.at(-1));
    if (!fromDraft) focusReply(conversation);
    requestAnswer();
  }

  function toRequestMessage(message) {
    if (message.type === 'user') return { role: 'user', type: 'message', text: message.text, ...(message.tapped ? { tapped: true } : {}) };
    if (message.type !== 'proposal') return { role: 'assistant', type: message.type, text: message.text };
    return { role: 'assistant', type: 'proposal', text: proposalParagraphs(message.proposal).join('\n\n').slice(0, 1600) };
  }

  async function requestAnswer() {
    if (request || messages.at(-1)?.type !== 'user') return;
    const pending = new AbortController();
    request = pending;
    problem = '';
    renderActivity();
    const timeout = setTimeout(() => pending.abort(), 42000);
    const thought = wait(replyPause);
    let responseStart;
    try {
      const response = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ version: 2, ...(english ? { lang: 'en' } : {}), ...(mode === 'question' ? { mode } : {}), messages: messages.slice(-contextLimit).map(toRequestMessage) }),
        signal: pending.signal,
      });
      await thought;
      if (request !== pending) return;
      if (!response.ok) {
        const { reason } = await response.json().catch(() => ({}));
        if (request !== pending) return;
        problem = reason === 'daily' ? 'daily' : response.status === 429 ? 'limit' : 'failed';
        return;
      }
      const data = await response.json();
      if (request !== pending) return;
      let message;
      if (data.type === 'question' && typeof data.question === 'string' && data.question.trim()) {
        message = { type: 'question', text: data.question };
        if (Array.isArray(data.choices)) message.choices = data.choices;
      } else if (data.type === 'answer' && typeof data.answer === 'string' && data.answer.trim()) {
        message = { type: 'answer', text: data.answer };
        if (Array.isArray(data.links)) message.links = data.links;
        if (data.chat === true) message.chat = true;
      } else if (data.type === 'proposal' && validProposal(data.proposal)) {
        message = { type: 'proposal', proposal: data.proposal };
      } else if (data.type === 'decline' && typeof data.message === 'string' && data.message.trim()) {
        message = { type: 'decline', text: data.message };
      } else {
        problem = 'failed';
        return;
      }
      if (typeof data.summary === 'string' && data.summary.trim()) message.summary = data.summary;
      messages.push(message);
      if (message.type === 'question' || message.type === 'proposal') mode = 'consult';
      responseStart = renderMessage(message);
      renderChoices();
      persist();
    } catch {
      await thought;
      if (request === pending) problem = 'failed';
    } finally {
      clearTimeout(timeout);
      if (request === pending) {
        request = null;
        renderChoices();
        renderActivity(responseStart);
      }
    }
  }

  let transferred = '';

  function appendToContact(text) {
    if (!contactField) return false;
    // 前回転記した内容が欄に残っていれば置き換え、手書きの部分は残す。
    const combined = transferred && contactField.value.includes(transferred)
      ? contactField.value.replace(transferred, () => text)
      : [contactField.value, text].filter(Boolean).join('\n\n');
    const limit = contactField.maxLength > 0 ? contactField.maxLength : 8000;
    if (combined.length > limit) return false;
    contactField.value = combined;
    transferred = text;
    contactField.dispatchEvent(new Event('input', { bubbles: true }));
    contactField.dispatchEvent(new Event('change', { bubbles: true }));
    requestAnimationFrame(() => {
      contactField.focus({ preventScroll: true });
      contactField.scrollIntoView({ block: 'center' });
    });
    return true;
  }

  // 会話が提案より先に進んでいたら、要約と提案の両方を最新の会話から作り直して転記する。
  function transferText(summary, proposal) {
    const advice = proposal ? t('\n\nAIの提案\n', '\n\nAI suggestion\n') + proposalParagraphs(proposal).join('\n\n') : '';
    return t('相談の要約\n', 'Summary\n') + summary + advice;
  }

  // 見ただけのFAQと、雑談や悩みの話は相談内容ではないので、要約や転記には含めない。
  function spoken(from = 0, to = messages.length, list = messages) {
    return list.filter((message, index) => index >= from && index < to && message.type === 'user' && !list[index + 1]?.faq && !list[index + 1]?.chat).map(message => message.text);
  }

  function latestSummary() {
    const summaryOf = message => (message.type === 'proposal' ? message.proposal.summary : message.final?.summary || message.summary)?.trim();
    const index = messages.findLastIndex(summaryOf);
    const added = spoken(index + 1);
    return [index < 0 ? '' : summaryOf(messages[index]), ...added].filter(Boolean).join('\n');
  }

  // 件数の上限を超える会話では、古い利用者の発言をまとめて先頭に残し、初期の条件が落ちないようにする。
  function finalContext() {
    const list = messages.filter((message, index) => !message.chat && !(message.type === 'user' && messages[index + 1]?.chat));
    if (list.length < contextLimit) return list.map(toRequestMessage);
    const recent = list.slice(2 - contextLimit);
    const earlier = spoken(0, list.length - recent.length, list);
    const head = (t('以前の発言（後の発言で変わった条件は後を優先）\n', 'Earlier messages (later messages take priority where conditions changed)\n') + earlier.join('\n')).slice(0, inputLimit);
    return [{ role: 'user', type: 'message', text: head }, ...recent.map(toRequestMessage)];
  }

  async function reviewConsultation() {
    if (request) return;
    const last = messages.at(-1);
    const ready = last.type === 'proposal' ? last.proposal : last.final;
    if (ready && validProposal(ready)) {
      review(transferText(ready.summary?.trim() || latestSummary(), ready));
      return;
    }
    const pending = new AbortController();
    request = pending;
    transfer.replaceChildren();
    renderActivity();
    const timeout = setTimeout(() => pending.abort(), 42000);
    const body = JSON.stringify({
      version: 2,
      ...(english ? { lang: 'en' } : {}),
      finish: true,
      messages: [...finalContext(),
        { role: 'user', type: 'message', text: t('ここまでの会話を踏まえて、相談内容の要約と提案をまとめてください。', 'Based on the conversation so far, please put together a summary of my inquiry and a proposal.') }],
    });
    const post = () => fetch('/api/concierge', { method: 'POST', headers: { 'content-type': 'application/json' }, body, signal: pending.signal });
    let proposal;
    let daily = false;
    try {
      let response = await post();
      if (response.status === 429) daily = (await response.json().catch(() => ({}))).reason === 'daily';
      if (response.status === 429 && !daily) {
        await new Promise(resolve => setTimeout(resolve, 2200));
        response = await post();
      }
      const data = response.ok ? await response.json() : null;
      if (data?.type === 'proposal' && validProposal(data.proposal)) proposal = data.proposal;
    } catch {
      // 作り直せない場合は、古い提案を載せずに要約だけを転記できるようにする。
    } finally {
      clearTimeout(timeout);
    }
    if (request !== pending) return;
    request = null;
    renderActivity();
    if (proposal) {
      last.final = proposal;
      persist();
      review(transferText(proposal.summary?.trim() || latestSummary(), proposal));
    } else {
      review(transferText(latestSummary()), daily
        ? t('本日のAIの利用回数が上限に達したため、要約のみを表示しています。変更前の条件が残っていないかご確認のうえ、このまま転記いただけます。', "Today's AI limit has been reached, so only a summary is shown. Please check that no outdated conditions remain. You can still copy it to the form.")
        : t('最新の提案を作成できなかったため、要約のみを表示しています。変更前の条件が残っていないかご確認ください。もう一度ボタンを押すと作り直せます。', 'The latest proposal could not be created, so only a summary is shown. Please check that no outdated conditions remain. Press the button again to retry.'));
    }
  }

  function reviewUnanswered() {
    review(t('相談内容\n', 'Inquiry\n') + spoken().slice(-5).join('\n\n'));
  }

  function review(text, notice = '') {
    transfer.replaceChildren();
    const section = add(transfer, 'section', '', 'review');
    const heading = add(section, 'h3', t('フォームへ転記する内容', 'Text to copy to the form'));
    heading.tabIndex = -1;
    const box = add(section, 'textarea', '', 'review-text');
    box.maxLength = 8000;
    box.rows = 6;
    box.value = text;
    box.setAttribute('aria-label', t('フォームへ転記する相談内容', 'Inquiry text to copy to the form'));
    add(section, 'p', t('内容を編集できます。転記後にフォームで送信してください。', 'You can edit this text. After copying, send it from the form.'), 'review-note');
    const label = add(section, 'label', '', 'consent');
    const agree = add(label, 'input');
    agree.type = 'checkbox';
    label.append(t(' この内容をお問い合わせフォームに転記することに同意します。', ' I agree to copy this text to the contact form.'));
    const alert = add(section, 'p', notice, 'review-alert');
    alert.setAttribute('role', 'status');
    const controls = add(section, 'div', '', 'inline-actions');
    const apply = button(controls, t('同意して転記する', 'Agree and copy'), () => {
      const value = box.value.trim();
      if (!agree.checked || !value) return;
      if (contactField) {
        if (!appendToContact(value)) {
          alert.textContent = t('入力済みの内容と合わせると上限を超えます。文章を短くしてください。', 'Together with the text already in the form, this exceeds the limit. Please shorten it.');
          return;
        }
        transfer.replaceChildren();
        panel.close();
      } else if (saveSession(transferKey, { text: value, until: Date.now() + 120000 })) {
        location.assign(t('/#contact', '/en/#contact'));
      } else {
        alert.textContent = t('転記できませんでした。内容をコピーして、お問い合わせフォームの相談内容欄に貼り付けてください。', 'The text could not be copied. Please copy it yourself and paste it into the message box of the contact form.');
      }
    }, 'primary');
    apply.disabled = true;
    agree.addEventListener('change', () => { apply.disabled = !agree.checked || !box.value.trim(); });
    box.addEventListener('input', () => {
      agree.checked = false;
      apply.disabled = true;
      alert.textContent = '';
    });
    button(controls, t('チャットに戻る', 'Back to chat'), () => { transfer.replaceChildren(); draft.focus(); }, 'text-link');
    heading.focus({ preventScroll: true });
    scrollLatest();
  }

  function readTransfer() {
    if (!contactField || location.hash !== '#contact') return;
    const copied = readSession(transferKey);
    if (!copied) return;
    if (copied.until > Date.now() && typeof copied.text === 'string' && !appendToContact(copied.text)) {
      return;
    }
    saveSession(transferKey, null);
  }

  function restart() {
    const pending = request;
    request = null;
    pending?.abort();
    messages = [];
    mode = '';
    menu = 'start';
    draft.value = '';
    problem = '';
    unopenedResponse = null;
    transfer.replaceChildren();
    persist();
    renderHistory();
    renderActivity();
    draft.focus();
  }

  function showChat() {
    if (panel.open) return;
    if (narrow.matches) panel.showModal();
    else panel.show();
    launcher.hidden = true;
    peek.hidden = true;
    launch.setAttribute('aria-expanded', 'true');
    syncMobileViewport();
    title.focus({ preventScroll: true });
    syncComposer();
    if (unopenedResponse?.isConnected) {
      scrollToResponse(unopenedResponse);
      unopenedResponse = null;
    } else if (narrow.matches && menu) scrollToMenu();
    else if (messages.length) scrollLatest();
  }

  function syncMobileViewport() {
    const viewport = window.visualViewport;
    if (!panel.open || !narrow.matches || !viewport || viewport.scale !== 1) return;
    host.style.setProperty('--mobile-chat-height', viewport.height + 'px');
    host.style.setProperty('--mobile-chat-top', viewport.offsetTop + 'px');
  }

  function layoutLauncher() {
    host.classList.toggle('is-scrolled', Boolean(topButton && scrollY > 700));
    const excluded = launcherExclusions.some(element => {
      const box = element.getBoundingClientRect();
      return box.height > 0 && box.bottom > 0 && box.top < innerHeight;
    });
    const away = !launcherReady || panel.open || excluded;
    launcher.hidden = away || tucked;
    peek.hidden = away || !tucked;
  }

  let frame = 0;
  function scheduleLauncher() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      layoutLauncher();
    });
  }

  function setTucked(value) {
    tucked = value;
    shownAt = scrollY;
    saveSession(launcherKey, value);
    layoutLauncher();
  }

  function tuckOnScroll() {
    if (tucked || panel.open || launcher.hidden || Math.abs(scrollY - shownAt) <= 40) {
      scheduleLauncher();
      return;
    }
    const focused = launcher.contains(shadow.activeElement);
    setTucked(true);
    if (focused) peek.focus({ preventScroll: true });
  }

  launch.addEventListener('click', showChat);
  collapseLauncher.addEventListener('click', () => { setTucked(true); peek.focus({ preventScroll: true }); });
  peek.addEventListener('click', () => { setTucked(false); launch.focus({ preventScroll: true }); });
  shadow.querySelector('.close').addEventListener('click', () => panel.close());
  const restartButton = shadow.querySelector('.restart');
  let restartTimer = 0;
  const disarmRestart = () => {
    clearTimeout(restartTimer);
    restartTimer = 0;
    restartButton.textContent = t('最初から', 'Start over');
  };
  // 会話があるときは、もう一度押すまで消さない。
  restartButton.addEventListener('click', () => {
    if (messages.length && !restartTimer) {
      restartButton.textContent = t('消去する？', 'Clear chat?');
      restartTimer = setTimeout(disarmRestart, 4000);
      return;
    }
    disarmRestart();
    restart();
  });
  panel.addEventListener('close', () => {
    if (panel.open) return;
    launch.setAttribute('aria-expanded', 'false');
    shownAt = scrollY;
    layoutLauncher();
    if (!launcher.hidden && (shadow.activeElement !== null || document.activeElement === document.body)) launch.focus({ preventScroll: true });
  });
  narrow.addEventListener('change', () => {
    scheduleLauncher();
    if (!panel.open) return;
    const keepInputFocus = shadow.activeElement === draft;
    panel.close();
    showChat();
    if (keepInputFocus) draft.focus({ preventScroll: true });
  });
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.open && !narrow.matches && !event.isComposing) panel.close();
  });
  draft.addEventListener('compositionstart', () => { composing = true; });
  draft.addEventListener('compositionend', () => {
    composing = false;
    justComposed = true;
    setTimeout(() => { justComposed = false; }, 0);
  });
  draft.addEventListener('input', () => { syncComposer(); persist(); });
  draft.addEventListener('keydown', event => {
    if (touch.matches) return;
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || composing || justComposed || event.keyCode === 229) return;
    event.preventDefault();
    submit(draft.value, true);
  });
  composer.addEventListener('submit', event => { event.preventDefault(); submit(draft.value, true); });
  addEventListener('scroll', tuckOnScroll, { passive: true });
  addEventListener('resize', scheduleLauncher, { passive: true });
  if (launcherExclusions.length && 'IntersectionObserver' in window) {
    const launcherObserver = new IntersectionObserver(scheduleLauncher);
    launcherExclusions.forEach(element => launcherObserver.observe(element));
  }
  window.visualViewport?.addEventListener('resize', syncMobileViewport, { passive: true });
  window.visualViewport?.addEventListener('scroll', syncMobileViewport, { passive: true });
  addEventListener('hashchange', readTransfer);

  syncGuide();
  renderHistory();
  renderActivity();
  readTransfer();
})();
