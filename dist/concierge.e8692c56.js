(() => {
  if (document.documentElement.lang !== 'ja' || /^\/(?:en|secret)(?:[/.]|$)/.test(location.pathname)) return;

  const photo = '/operator-photo.webp';
  const greeting = 'こんにちは。劉政成のAIコンシェルジュです。ご希望の内容をお選びください。';
  const topics = ['業務を効率化したい', 'AIを導入したい', '社内研修を実施したい', 'システムを開発したい', 'DXを推進したい', '費用感を知りたい', '実績・スキルを知りたい', 'その他の相談'];
  // ビルド時に、サイトのページと同じFAQデータへ置き換える（scripts/build-worker.mjs）。
  const faqData = [{"key":"consulting","label":"AI・DXコンサルティング","links":[{"title":"AI・DXコンサルティング","url":"/services/consulting"}],"items":[{"question":"生成AIは何から始めればいいですか","answer":"まず、対象業務と現在困っていることを整理し、効果と実現難度の両面から優先順位を付けます。いきなり全社導入せず、範囲を限定した業務で検証し、実際の運用に合うものだけを広げます。"},{"question":"導入したものの社内で使われていません。どうすればいいですか","answer":"利用状況と使われない理由を、権限、入力負荷、出力精度、業務導線の観点で確認します。必要に応じて設定や手順を修正し、短い研修と運用ルールまで整えて日常業務に組み込みます。"},{"question":"中小企業でも依頼できますか","answer":"可能です。対象業務と関係者の範囲を絞り、現在使っているツールや予算に合わせて進め方を組み立てます。大規模なシステム導入を前提にせず、既存環境を活かせる方法から検討します。"}]},{"key":"training","label":"法人向けAI・IT研修","links":[{"title":"法人向けAI・IT研修","url":"/services/training"}],"items":[{"question":"AIに詳しくない社員でも受講できますか","answer":"受講できます。事前に利用環境と経験を確認し、用語の説明、講師によるデモ、手順に沿った演習の順で進めます。操作に差が出やすい箇所には補足手順を用意します。"},{"question":"オンラインでの開催は可能ですか","answer":"可能です。画面共有による説明とハンズオンを組み合わせ、受講者の進行状況を確認しながら質問に対応します。使用ツールへのアクセス方法やアカウント準備も事前に確認します。"},{"question":"対象者に合わせたカリキュラムは作れますか","answer":"対象部署、受講者の経験、使用できるツール、研修後にできるようになってほしい業務を確認して設計します。実際の業務に近い題材へ置き換え、講義、デモ、演習、Q&Aの配分も調整します。"}]},{"key":"bpr","label":"BPR・業務改善","links":[{"title":"BPR・業務改善・自動化","url":"/services/bpr"}],"items":[{"question":"業務が属人化しています。何から手をつければいいですか","answer":"担当者へのヒアリングと実際の作業確認から始め、入力、判断、出力、例外対応を業務フローにします。関連資料や使用ツールも紐づけ、引き継ぎに必要な情報と改善すべき箇所を分けて整理します。"},{"question":"マニュアルを作ったのに使われません","answer":"実際の作業順序とマニュアルの構成が合っているか、必要な情報へすぐ到達できるかを確認します。更新担当と更新手順も決め、現場で参照しながら直せる運用に組み替えます。"},{"question":"業務改善は何から始めればいいですか","answer":"作業頻度、所要時間、ミス、手戻りを確認し、負担が大きい業務から優先順位を付けます。そのうえで、廃止、統合、標準化、自動化の順に検討し、効果を確認できる範囲から着手します。"}]},{"key":"poc","label":"AI・PoC開発","links":[{"title":"AIソリューション・PoC開発","url":"/services/poc"}],"items":[{"question":"社内のナレッジをAIで検索できるようにしたいのですが可能ですか","answer":"可能です。対象文書を整理し、閲覧権限や更新方法を確認したうえで、小さな範囲からRAGを構築します。実際の質問例で回答精度と根拠表示を確認し、利用範囲を広げます。"},{"question":"PoCはどのくらいの期間で形になりますか","answer":"資料の量、権限設計、外部サービスとの連携範囲によって変わります。最初に検証項目と合格条件を決め、最小構成を動かしてから必要な機能を追加します。"},{"question":"既存のSaaS型チャットボットから移行できますか","answer":"データの書き出し可否、API、会話ログ、現在の分岐ルールを確認して移行範囲を決めます。必要な機能を新しい構成で再現し、既存システムと並行して応答を比較してから切り替えます。"}]},{"key":"dify","label":"Dify","links":[{"title":"Dify導入支援・Dify研修","url":"/services/dify"}],"items":[{"question":"Difyを触ったことがない社員でも研修を受けられますか","answer":"前提知識は求めません。環境の準備段階でつまずく方が出ることを想定して、代替手順を用意したうえで進めます。全員が演習を最後まで完了できる状態を目標にしています。"},{"question":"Difyで作ったものは社内で運用し続けられますか","answer":"そこを前提に設計します。作って納めるだけでは、変更が必要になった時点で止まります。構成の意図を引き継げる形で残し、必要なら社内の担当者向けに操作研修まで行います。"},{"question":"ChatGPTやClaudeをそのまま使うのと何が違いますか","answer":"汎用のチャットに毎回同じ指示を打ち込む運用は、人によって結果がばらつきます。Difyで処理手順を標準化することで、利用者による出力品質のばらつきを抑えられます。"}]},{"key":"gas","label":"GAS・Google Workspace","links":[{"title":"Google Apps Script・Google Workspace 業務効率化","url":"/services/gas"}],"items":[{"question":"プログラミングができない社員でも保守できますか","answer":"全部を任せるのは現実的ではありませんが、「どこを直せば何が変わるか」が分かる状態にはできます。設定値を変える程度の変更は社内で完結するよう作ります。"},{"question":"どのくらいの規模から依頼できますか","answer":"一つの業務からで構いません。毎日15分かかっている転記作業のような、小さく効果を確かめられるところから始めるほうが定着します。"},{"question":"研修だけ、開発だけでも依頼できますか","answer":"どちらでも対応します。作ったものを社内に引き継ぐ段階で研修を組み合わせる形が多いです。"}]},{"key":"automation","label":"業務自動化","links":[{"title":"エージェントツール導入支援・業務自動化","url":"/services/n8n"}],"items":[{"question":"どの業務から自動化すればいいか分かりません","answer":"その切り分けから入ります。毎日発生していて、手順が決まっていて、人が判断する余地が少ない業務が最初の候補です。ヒアリングで洗い出します。"},{"question":"すでにExcelやスプレッドシートで回しています。作り直しになりますか","answer":"なりません。今の運用を残したまま、転記や集計といった手作業の部分だけを自動化する形も取れます。"},{"question":"作った後は自社で保守できますか","answer":"引き継げる状態にすることを前提に組みます。構成が追える形で残し、必要なら担当者向けの操作説明まで行います。"}]},{"key":"rag","label":"RAG開発","links":[{"title":"RAG開発・社内ナレッジ検索","url":"/services/rag"}],"items":[{"question":"社内文書が整理されていなくても始められますか","answer":"始められますが、精度は文書の状態に左右されます。まず対象を絞って試作し、どこを整えれば実用に足りるかを見極める進め方を取ります。整理そのものも業務範囲に含められます。"},{"question":"どのくらいの期間で試せますか","answer":"対象範囲によります。全社ではなく一つの部署、一種類の文書に絞れば、短期間で触れる形にできます。まず小さく試して判断すると、手戻りを抑えられます。"},{"question":"機密情報を含む文書でも扱えますか","answer":"扱い方を決めるところからご相談ください。どの情報をどこまで渡すか、社内の方針や契約条件に合わせて構成を変えます。要件が固まっていない段階でも構いません。"}]},{"key":"claude_code","label":"Claude Code研修","links":[{"title":"法人向けClaude Code研修","url":"/services/claude-code-training"}],"items":[{"question":"プログラミング未経験でも受講できますか","answer":"受講できます。非エンジニア向けには環境構築の補助手順を用意し、用語の説明、デモ、手順に沿った演習の順で進めます。扱う題材と進行速度も経験に合わせて調整します。"},{"question":"社内のコードを使って演習できますか","answer":"事前に、コードを外部に出せる範囲や社内ルールを確認します。利用が難しい場合は、架空の演習用コードに置き換えて実施します。"},{"question":"オンラインでの開催は可能ですか","answer":"可能です。画面共有による説明とハンズオンを組み合わせ、受講者の進行状況を確認しながら質問に対応します。使用ツールへのアクセス方法やアカウント準備も事前に確認します。"},{"question":"受講後の社内展開まで相談できますか","answer":"可能です。対象部署、利用環境、社内ルール、研修後にできるようになってほしい業務を確認し、カリキュラムと展開方法を整理します。"}]},{"key":"pricing","label":"料金について","links":[{"title":"料金の目安","url":"/pricing"}],"items":[{"question":"AI研修（半日〜1日）","answer":"当方の料金：10万円〜\n金額が変わる要因：受講人数、実施形式（オンライン・対面）\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"自社業務を題材にした研修","answer":"30万〜100万円\n金額が変わる要因：教材のカスタマイズ範囲、事前ヒアリングの量\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"継続の伴走支援","answer":"月 10万〜50万円\n金額が変わる要因：打ち合わせの頻度、対応する業務の範囲\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"小規模なチャットボット・試作","answer":"当方の料金：5万円〜\n金額が変わる要因：会話の分岐、扱うデータ、設置先\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"本格的なPoC（外部連携・検証あり）","answer":"50万〜300万円\n金額が変わる要因：検証する機能、扱うデータ、外部連携\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"AIシステムの構築","answer":"初期費用100万円〜（規模により500万円以上）\n＋保守・運用は月額（お見積もり）\n金額が変わる要因：機能の範囲、権限設計、既存システムとの連携、運用。初期費用を抑えた月額プランもご相談ください\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"}]}];
  const categories = faqData || [];
  const requiredFields = ['core', 'solution'];
  const storageKey = 'ryu.concierge.v2';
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
    '<img class="avatar launch-avatar" src="/operator-photo.webp" alt="" width="32" height="32"><span class="launch-label">ご相談はこちらへ</span></button>',
    '<button class="launch-toggle launch-collapse" type="button" aria-label="右端にしまう">×</button>',
    '</div>',
    '<button class="peek" type="button" aria-label="AIコンシェルジュのボタンを表示する" hidden><span aria-hidden="true">‹</span></button>',
    '<dialog class="chat" id="chat" aria-labelledby="chat-title">',
    '<header class="chat-header">',
    '<img class="avatar" src="/operator-photo.webp" alt="" width="40" height="40">',
    '<div class="identity"><h2 id="chat-title" tabindex="-1">AIコンシェルジュ</h2><span>AIが自動で応答します</span></div>',
    '<button class="header-action restart" type="button">最初から</button>',
    '<button class="header-action close" type="button" aria-label="閉じる">閉じる</button>',
    '</header>',
    '<p class="guide">選択肢を選ぶか、自由にメッセージを入力してください。ご相談内容に合わせて、解決策をご提案します。<br>ご相談内容をAIが整理し、劉政成へ直接お問い合わせいただけます。</p>',
    '<div class="conversation" role="log" aria-label="チャット履歴" aria-live="polite" aria-relevant="additions">',
    '<div class="history"></div><div class="activity"></div><div class="transfer"></div>',
    '</div>',
    '<form class="composer">',
    '<div class="input-shell"><textarea class="draft" id="concierge-message" rows="1" aria-label="メッセージを入力" placeholder="メッセージを入力してください" maxlength="1200"></textarea>',
    '<button class="send" type="submit" aria-label="送信" disabled><span aria-hidden="true">↑</span></button></div>',
    '<p class="privacy">入力内容はAIサービスに送信されます。個人情報・機密情報の入力はお控えください。<a href="/privacy">プライバシーポリシー</a></p>',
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
  stylesheet.href = '/concierge.11f439fd.css';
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
    const paragraphs = [proposal.core, proposal.solution, proposal.firstStep, [proposal.cautions, proposal.alternative].filter(Boolean).join('')];
    return paragraphs.map(text => text
      .replace(/[\[［【]?要確認[\]］】]?(?:です)?/g, 'ご確認が必要です')
      .replace(/\s*\n+\s*/g, '')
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

  function persist() {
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
    add(actions, 'p', '内容を確認・修正してから送信できます。');
    button(actions, '劉政成に直接相談する', reviewConsultation, 'primary consult');
    add(actions, 'span', 'ご相談・お見積もりは無料です', 'free');
    const followup = add(actions, 'a', 'もう少しAIに相談する', 'text-link');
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
        if (typeof page?.title !== 'string' || !/^\/(?!\/)/.test(page?.url)) continue;
        const link = add(bubble, 'a', page.title + ' →', 'page-link');
        link.href = page.url;
        link.addEventListener('click', () => panel.close());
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
    renderActivity(null, '返事を用意しています');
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
    const toConsult = ['具体的な相談をする', () => openMenu('consult')];
    if (menu === 'start') {
      const chips = group('ご希望の内容');
      button(chips, 'サービスについて質問したい', () => openMenu('categories'), 'chip');
      button(chips, '具体的な相談をしたい', () => openMenu('consult'), 'chip');
      if (messages.length) nav(['戻る', closeMenu]);
    } else if (menu === 'categories') {
      say('ご質問の内容をお選びください。');
      const chips = group('質問のカテゴリ');
      for (const category of categories) button(chips, category.label, () => openMenu('faq:' + category.key), 'chip');
      button(chips, 'その他の質問', () => openMenu('other'), 'chip');
      nav(['戻る', messages.length ? closeMenu : () => openMenu('start')], toConsult);
    } else if (current) {
      say(current.label.replace(/について$/, '') + 'について、知りたい項目をお選びください。自由に入力してもかまいません。');
      const list = group(current.label.replace(/について$/, '') + 'についての質問', 'faq-list');
      for (const item of current.items) button(list, item.question, () => chooseFaq(current, item), 'chip faq');
      nav(['戻る', () => openMenu('categories')], toConsult);
    } else if (menu === 'other') {
      say('ご質問を入力欄にご記入ください。');
      nav(['戻る', () => openMenu('categories')], toConsult);
    } else if (menu === 'consult') {
      say('お困りのことをお気軽にお聞かせください。');
      const chips = group('相談の例');
      for (const topic of topics) button(chips, topic, () => submit(topic, false), 'chip');
      nav(['戻る', messages.length ? closeMenu : () => openMenu('start')]);
    } else if (mode !== 'question') {
      if (['question', 'answer'].includes(last.type)) nav(['サービスについて質問する', () => openMenu('categories')]);
      else box.remove();
    } else {
      const chips = group('次の操作');
      const asked = categories.find(category => category.key === last.faq);
      if (asked) button(chips, '同じカテゴリの質問', () => openMenu('faq:' + asked.key), 'chip');
      button(chips, '別の質問を見る', () => openMenu('categories'), 'chip');
      button(chips, '具体的な相談をする', () => openMenu('consult'), 'chip consult-start');
    }
  }

  // 提案後に会話が続いた場合や、直接相談を希望された場合は、最新の返答にも相談ボタンを出す。
  function renderConsult() {
    history.querySelector('.consult-again')?.remove();
    const last = messages.at(-1);
    if (!last || ['user', 'proposal', 'decline'].includes(last.type)) return;
    const asked = messages.findLast(message => message.type === 'user')?.text;
    if (!messages.some(message => message.type === 'proposal') && !/直接.{0,4}相談|劉.{0,8}相談/.test(asked)) return;
    const box = add(history, 'div', '', 'consult-again');
    button(box, '劉政成に直接相談する', reviewConsultation, 'primary consult');
  }

  function renderChoices() {
    history.querySelector('.choices')?.remove();
    renderConsult();
    renderMenu();
    const last = messages.at(-1);
    if (menu || last?.type !== 'question' || !Array.isArray(last.choices)) return;
    const chips = add(history, 'div', '', 'chips choices');
    chips.setAttribute('aria-label', '回答の選択肢');
    for (const choice of last.choices) {
      if (typeof choice === 'string' && choice.trim()) button(chips, choice, () => submit(choice, false), 'chip');
    }
  }

  function renderActivity(responseStart, label = 'AIが回答を作成しています') {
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
        daily: '本日のAIへの問い合わせ回数の上限に達しました。よくあるご質問は引き続きご覧いただけます。ご相談は、お問い合わせフォームからお送りください。',
        limit: '現在、利用回数が上限に達しています。時間をおいてお試しいただくか、フォームからご相談ください。',
        interrupted: '直前の相談への回答を受け取れませんでした。入力した内容は履歴に残っています。',
        failed: '現在、AIの回答を取得できません。入力した内容は履歴に残っています。',
      };
      add(box, 'p', message[problem]);
      const controls = add(box, 'div', '', 'inline-actions');
      if (problem === 'daily') button(controls, 'お問い合わせフォームへ', reviewUnanswered, 'primary');
      else button(controls, 'もう一度試す', requestAnswer, 'text-link');
      if (problem === 'daily') button(controls, 'よくあるご質問を見る', () => openMenu('categories'), 'text-link');
      else button(controls, 'お問い合わせフォームへ', reviewUnanswered, 'text-link');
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
        body: JSON.stringify({ version: 2, ...(mode === 'question' ? { mode } : {}), messages: messages.slice(-contextLimit).map(toRequestMessage) }),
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
    const advice = proposal ? '\n\nAIの提案\n' + proposalParagraphs(proposal).join('\n\n') : '';
    return '相談の要約\n' + summary + advice;
  }

  // 見ただけのFAQは相談内容ではないので、要約や転記には含めない。
  function spoken(from = 0, to = messages.length) {
    return messages.filter((message, index) => index >= from && index < to && message.type === 'user' && !messages[index + 1]?.faq).map(message => message.text);
  }

  function latestSummary() {
    const summaryOf = message => (message.type === 'proposal' ? message.proposal.summary : message.final?.summary || message.summary)?.trim();
    const index = messages.findLastIndex(summaryOf);
    const added = spoken(index + 1);
    return [index < 0 ? '' : summaryOf(messages[index]), ...added].filter(Boolean).join('\n');
  }

  // 件数の上限を超える会話では、古い利用者の発言をまとめて先頭に残し、初期の条件が落ちないようにする。
  function finalContext() {
    if (messages.length < contextLimit) return messages.map(toRequestMessage);
    const recent = messages.slice(2 - contextLimit);
    const earlier = spoken(0, messages.length - recent.length);
    const head = ('以前の発言（後の発言で変わった条件は後を優先）\n' + earlier.join('\n')).slice(0, inputLimit);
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
      finish: true,
      messages: [...finalContext(),
        { role: 'user', type: 'message', text: 'ここまでの会話を踏まえて、相談内容の要約と提案をまとめてください。' }],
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
        ? '本日のAIの利用回数が上限に達したため、要約のみを表示しています。変更前の条件が残っていないかご確認のうえ、このまま転記いただけます。'
        : '最新の提案を作成できなかったため、要約のみを表示しています。変更前の条件が残っていないかご確認ください。もう一度ボタンを押すと作り直せます。');
    }
  }

  function reviewUnanswered() {
    review('相談内容\n' + spoken().slice(-5).join('\n\n'));
  }

  function review(text, notice = '') {
    transfer.replaceChildren();
    const section = add(transfer, 'section', '', 'review');
    const heading = add(section, 'h3', 'フォームへ転記する内容');
    heading.tabIndex = -1;
    const box = add(section, 'textarea', '', 'review-text');
    box.maxLength = 8000;
    box.rows = 6;
    box.value = text;
    box.setAttribute('aria-label', 'フォームへ転記する相談内容');
    add(section, 'p', '内容を編集できます。転記後にフォームで送信してください。', 'review-note');
    const label = add(section, 'label', '', 'consent');
    const agree = add(label, 'input');
    agree.type = 'checkbox';
    label.append(' この内容をお問い合わせフォームに転記することに同意します。');
    const alert = add(section, 'p', notice, 'review-alert');
    alert.setAttribute('role', 'status');
    const controls = add(section, 'div', '', 'inline-actions');
    const apply = button(controls, '同意して転記する', () => {
      const value = box.value.trim();
      if (!agree.checked || !value) return;
      if (contactField) {
        if (!appendToContact(value)) {
          alert.textContent = '入力済みの内容と合わせると上限を超えます。文章を短くしてください。';
          return;
        }
        transfer.replaceChildren();
        panel.close();
      } else if (saveSession(transferKey, { text: value, until: Date.now() + 120000 })) {
        location.assign('/#contact');
      } else {
        alert.textContent = '転記できませんでした。内容をコピーして、お問い合わせフォームの相談内容欄に貼り付けてください。';
      }
    }, 'primary');
    apply.disabled = true;
    agree.addEventListener('change', () => { apply.disabled = !agree.checked || !box.value.trim(); });
    box.addEventListener('input', () => {
      agree.checked = false;
      apply.disabled = true;
      alert.textContent = '';
    });
    button(controls, 'チャットに戻る', () => { transfer.replaceChildren(); draft.focus(); }, 'text-link');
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
    } else if (messages.length) scrollLatest();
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
    restartButton.textContent = '最初から';
  };
  // 会話があるときは、もう一度押すまで消さない。
  restartButton.addEventListener('click', () => {
    if (messages.length && !restartTimer) {
      restartButton.textContent = '消去する？';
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

  renderHistory();
  renderActivity();
  readTransfer();
})();
