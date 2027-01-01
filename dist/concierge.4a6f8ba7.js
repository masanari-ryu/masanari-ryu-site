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
  const faqData = [{"key":"consulting","label":"AI・DXコンサルティング","links":[{"title":"AI・DXコンサルティング","url":"/services/consulting"}],"items":[{"question":"生成AIは何から始めればいいですか","answer":"まず、対象業務と現在困っていることを整理し、効果と実現難度の両面から優先順位を付けます。いきなり全社導入せず、範囲を限定した業務で検証し、実際の運用に合うものだけを広げます。"},{"question":"導入したものの社内で使われていません。どうすればいいですか","answer":"利用状況と使われない理由を、権限、入力負荷、出力精度、業務導線の観点で確認します。必要に応じて設定や手順を修正し、短い研修と運用ルールまで整えて日常業務に組み込みます。"},{"question":"中小企業でも依頼できますか","answer":"可能です。対象業務と関係者の範囲を絞り、現在使っているツールや予算に合わせて進め方を組み立てます。大規模なシステム導入を前提にせず、既存環境を活かせる方法から検討します。"}]},{"key":"training","label":"法人向けAI・IT研修","links":[{"title":"法人向けAI・IT研修","url":"/services/training"}],"items":[{"question":"AIに詳しくない社員でも受講できますか","answer":"受講できます。事前に利用環境と経験を確認し、用語の説明、講師によるデモ、手順に沿った演習の順で進めます。操作に差が出やすい箇所には補足手順を用意します。"},{"question":"オンラインでの開催は可能ですか","answer":"可能です。画面共有による説明とハンズオンを組み合わせ、受講者の進行状況を確認しながら質問に対応します。使用ツールへのアクセス方法やアカウント準備も事前に確認します。"},{"question":"対象者に合わせたカリキュラムは作れますか","answer":"対象部署、受講者の経験、使用できるツール、研修後にできるようになってほしい業務を確認して設計します。実際の業務に近い題材へ置き換え、講義、デモ、演習、Q&Aの配分も調整します。"}]},{"key":"bpr","label":"BPR・業務改善","links":[{"title":"BPR・業務改善・自動化","url":"/services/bpr"}],"items":[{"question":"業務が属人化しています。何から手をつければいいですか","answer":"担当者へのヒアリングと実際の作業確認から始め、入力、判断、出力、例外対応を業務フローにします。関連資料や使用ツールも紐づけ、引き継ぎに必要な情報と改善すべき箇所を分けて整理します。"},{"question":"マニュアルを作ったのに使われません","answer":"実際の作業順序とマニュアルの構成が合っているか、必要な情報へすぐ到達できるかを確認します。更新担当と更新手順も決め、現場で参照しながら直せる運用に組み替えます。"},{"question":"業務改善は何から始めればいいですか","answer":"作業頻度、所要時間、ミス、手戻りを確認し、負担が大きい業務から優先順位を付けます。そのうえで、廃止、統合、標準化、自動化の順に検討し、効果を確認できる範囲から着手します。"}]},{"key":"poc","label":"AI・PoC開発","links":[{"title":"AIソリューション・PoC開発","url":"/services/poc"}],"items":[{"question":"社内のナレッジをAIで検索できるようにしたいのですが可能ですか","answer":"可能です。対象文書を整理し、閲覧権限や更新方法を確認したうえで、小さな範囲からRAGを構築します。実際の質問例で回答精度と根拠表示を確認し、利用範囲を広げます。"},{"question":"PoCはどのくらいの期間で形になりますか","answer":"資料の量、権限設計、外部サービスとの連携範囲によって変わります。最初に検証項目と合格条件を決め、最小構成を動かしてから必要な機能を追加します。"},{"question":"既存のSaaS型チャットボットから移行できますか","answer":"データの書き出し可否、API、会話ログ、現在の分岐ルールを確認して移行範囲を決めます。必要な機能を新しい構成で再現し、既存システムと並行して応答を比較してから切り替えます。"}]},{"key":"gas","label":"GAS・Google Workspace","links":[{"title":"Google Apps Script・Google Workspace 業務効率化","url":"/services/gas"}],"items":[{"question":"プログラミングができない社員でも保守できますか","answer":"全部を任せるのは現実的ではありませんが、「どこを直せば何が変わるか」が分かる状態にはできます。設定値を変える程度の変更は社内で完結するよう作ります。"},{"question":"どのくらいの規模から依頼できますか","answer":"一つの業務からで構いません。毎日15分かかっている転記作業のような、小さく効果を確かめられるところから始めるほうが定着します。"},{"question":"研修だけ、開発だけでも依頼できますか","answer":"どちらでも対応します。作ったものを社内に引き継ぐ段階で研修を組み合わせる形が多いです。"}]},{"key":"automation","label":"業務自動化","links":[{"title":"エージェントツール導入支援・業務自動化","url":"/services/n8n"}],"items":[{"question":"どの業務から自動化すればいいか分かりません","answer":"その切り分けから入ります。毎日発生していて、手順が決まっていて、人が判断する余地が少ない業務が最初の候補です。ヒアリングで洗い出します。"},{"question":"すでにExcelやスプレッドシートで回しています。作り直しになりますか","answer":"なりません。今の運用を残したまま、転記や集計といった手作業の部分だけを自動化する形も取れます。"},{"question":"作った後は自社で保守できますか","answer":"引き継げる状態にすることを前提に組みます。構成が追える形で残し、必要なら担当者向けの操作説明まで行います。"}]},{"key":"rag","label":"RAG開発","links":[{"title":"RAG開発・社内ナレッジ検索","url":"/services/rag"}],"items":[{"question":"社内文書が整理されていなくても始められますか","answer":"始められますが、精度は文書の状態に左右されます。まず対象を絞って試作し、どこを整えれば実用に足りるかを見極める進め方を取ります。整理そのものも業務範囲に含められます。"},{"question":"どのくらいの期間で試せますか","answer":"対象範囲によります。全社ではなく一つの部署、一種類の文書に絞れば、短期間で触れる形にできます。まず小さく試して判断すると、手戻りを抑えられます。"},{"question":"機密情報を含む文書でも扱えますか","answer":"扱い方を決めるところからご相談ください。どの情報をどこまで渡すか、社内の方針や契約条件に合わせて構成を変えます。要件が固まっていない段階でも構いません。"}]},{"key":"claude_code","label":"Claude Code研修","links":[{"title":"法人向けClaude Code研修","url":"/services/claude-code-training"}],"items":[{"question":"プログラミング未経験でも受講できますか","answer":"受講できます。非エンジニア向けには環境構築の補助手順を用意し、用語の説明、デモ、手順に沿った演習の順で進めます。扱う題材と進行速度も経験に合わせて調整します。"},{"question":"社内のコードを使って演習できますか","answer":"事前に、コードを外部に出せる範囲や社内ルールを確認します。利用が難しい場合は、架空の演習用コードに置き換えて実施します。"},{"question":"オンラインでの開催は可能ですか","answer":"可能です。画面共有による説明とハンズオンを組み合わせ、受講者の進行状況を確認しながら質問に対応します。使用ツールへのアクセス方法やアカウント準備も事前に確認します。"},{"question":"受講後の社内展開まで相談できますか","answer":"可能です。対象部署、利用環境、社内ルール、研修後にできるようになってほしい業務を確認し、カリキュラムと展開方法を整理します。"}]},{"key":"dify","label":"Dify","links":[{"title":"Dify導入支援・Dify研修","url":"/services/dify"}],"items":[{"question":"Difyを触ったことがない社員でも研修を受けられますか","answer":"前提知識は求めません。環境の準備段階でつまずく方が出ることを想定して、代替手順を用意したうえで進めます。全員が演習を最後まで完了できる状態を目標にしています。"},{"question":"Difyで作ったものは社内で運用し続けられますか","answer":"そこを前提に設計します。作って納めるだけでは、変更が必要になった時点で止まります。構成の意図を引き継げる形で残し、必要なら社内の担当者向けに操作研修まで行います。"},{"question":"ChatGPTやClaudeをそのまま使うのと何が違いますか","answer":"汎用のチャットに毎回同じ指示を打ち込む運用は、人によって結果がばらつきます。Difyで処理手順を標準化することで、利用者による出力品質のばらつきを抑えられます。"}]},{"key":"pricing","label":"料金について","links":[{"title":"料金の目安","url":"/pricing"}],"items":[{"question":"AI研修（半日〜1日）","answer":"当方の料金：10万円〜\n金額が変わる要因：受講人数、実施形式（オンライン・対面）\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"自社業務を題材にした研修","answer":"30万〜100万円\n金額が変わる要因：教材のカスタマイズ範囲、事前ヒアリングの量\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"継続の伴走支援","answer":"月 10万〜50万円\n金額が変わる要因：打ち合わせの頻度、対応する業務の範囲\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"小規模なチャットボット・試作","answer":"当方の料金：5万円〜\n金額が変わる要因：会話の分岐、扱うデータ、設置先\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"本格的なPoC（外部連携・検証あり）","answer":"50万〜300万円\n金額が変わる要因：検証する機能、扱うデータ、外部連携\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"},{"question":"AIシステムの構築","answer":"初期費用100万円〜（規模により500万円以上）\n＋保守・運用は月額（お見積もり）\n金額が変わる要因：機能の範囲、権限設計、既存システムとの連携、運用。初期費用を抑えた月額プランもご相談ください\n\n掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。"}]}];
  const faqDataEn = [{"key":"consulting","label":"AI & DX Consulting","links":[{"title":"AI & DX Consulting","url":"/en/services/consulting"}],"items":[{"question":"Where should we start with generative AI?","answer":"I first define the target workflow and the problems people face, then prioritize opportunities by impact and feasibility. Rather than starting with a company-wide rollout, I test a limited use case and expand only what fits day-to-day operations."},{"question":"We introduced AI, but employees are not using it. What should we do?","answer":"I review actual usage and identify friction in access, input effort, output quality and the surrounding workflow. Settings and procedures are then adjusted, with focused training and operating rules added so the tool becomes part of routine work."},{"question":"Do you work with small and midsize companies?","answer":"Yes. The scope is shaped around the target workflow, the people involved, the tools already in use and the available budget. The work can begin with practical improvements to the existing environment rather than a large system rollout."}]},{"key":"training","label":"Corporate AI & IT Training","links":[{"title":"Corporate AI & IT Training","url":"/en/services/training"}],"items":[{"question":"Can employees with little AI experience attend?","answer":"Yes. I confirm the working environment and participants' experience in advance, then proceed from terminology and demonstrations to guided exercises. Additional instructions are prepared for steps where participants are likely to need more support."},{"question":"Can the training be delivered online?","answer":"Yes. Explanations and screen sharing are combined with hands-on work, while progress is monitored and questions are handled during the session. Access to the required tools and account preparation are checked in advance."},{"question":"Can you create a curriculum for our target audience?","answer":"The program is designed around the department, participant experience, available tools and the work people should be able to perform afterward. Examples can be adapted to the participants' actual work, with the balance of instruction, demonstrations, exercises and Q&A adjusted accordingly."}]},{"key":"bpr","label":"BPR & Process Improvement","links":[{"title":"BPR, Process Improvement & Automation","url":"/en/services/bpr"}],"items":[{"question":"Our work depends too much on individual employees. Where should we start?","answer":"I begin with interviews and observation of the actual work, then map inputs, decisions, outputs and exception handling. Related documents and tools are connected to the flow so that handover requirements and improvement opportunities can be addressed separately."},{"question":"We created a manual, but no one uses it. What should we do?","answer":"I check whether the manual follows the real sequence of work and whether people can quickly reach the information they need. Ownership and update procedures are also defined so the manual can be corrected as people use it."},{"question":"Where should we start with business process improvement?","answer":"I review frequency, time required, errors and rework, then prioritize the workflows creating the greatest burden. Each workflow is considered in the order of removal, consolidation, standardization and automation, beginning with a scope where results can be observed."}]},{"key":"poc","label":"AI & PoC Development","links":[{"title":"AI Solutions & PoC Development","url":"/en/services/poc"}],"items":[{"question":"Can we use AI to search our internal knowledge?","answer":"Yes. I organize the source documents, confirm access controls and update procedures, then build a small RAG implementation. Representative questions are used to evaluate answer quality and source citations before the scope is expanded."},{"question":"How long does it take to build a PoC?","answer":"The schedule depends on document volume, access-control requirements and the systems that need to be connected. We first define the test items and acceptance criteria, then run the smallest workable version before adding further capabilities."},{"question":"Can we migrate from an existing SaaS chatbot?","answer":"I review data export options, APIs, conversation logs and the current routing rules to define what can be migrated. Required behavior is reproduced in the new architecture and compared in parallel with the existing system before cutover."}]},{"key":"gas","label":"GAS & Google Workspace","links":[{"title":"Google Apps Script & Google Workspace Automation","url":"/en/services/gas"}],"items":[{"question":"Can employees who cannot program maintain the scripts?","answer":"Handing over everything is not realistic, but I can make it clear what to change and what it affects. The scripts are built so that small changes, such as editing settings, can be made in-house."},{"question":"How small a project can we start with?","answer":"A single task is fine. Starting where the effect is easy to confirm, such as a transfer task that takes 15 minutes every day, makes the change more likely to stick."},{"question":"Can we request only training, or only development?","answer":"Either is possible. In many cases, training is combined with the stage where the finished system is handed over to your team."}]},{"key":"automation","label":"Business Automation","links":[{"title":"Agent Tool Implementation & Business Automation","url":"/en/services/n8n"}],"items":[{"question":"We don't know which work to automate first. Can you help?","answer":"That is where I start. The first candidates are tasks that happen every day, follow fixed steps and leave little room for judgment. I identify them through interviews."},{"question":"We already run this in Excel or spreadsheets. Do we have to rebuild everything?","answer":"No. I can keep your current operation and automate only the manual parts, such as data transfer and aggregation."},{"question":"Can we maintain it ourselves afterward?","answer":"It is built to be handed over. The structure is documented so it can be followed, and I can explain the operation to the people in charge if needed."}]},{"key":"rag","label":"RAG Development","links":[{"title":"RAG Development & Internal Knowledge Search","url":"/en/services/rag"}],"items":[{"question":"Can we start even if our internal documents are not organized?","answer":"Yes, but accuracy depends on the state of the documents. I first build a prototype with a narrow scope and find out what needs to be put in order for practical use. Organizing the documents can also be part of the project."},{"question":"How soon can we try it?","answer":"It depends on the scope. If we limit it to one department and one type of document rather than the whole company, you can have something to try in a short time. Starting small and then deciding helps limit rework."},{"question":"Can you handle documents that contain confidential information?","answer":"Please talk to me from the stage of deciding how they should be handled. The structure changes according to which information may be passed where, your internal policies and your contracts. It is fine if your requirements are not settled yet."}]},{"key":"claude_code","label":"Claude Code Training","links":[{"title":"Corporate Claude Code Training","url":"/en/services/claude-code-training"}],"items":[{"question":"Can people with no programming experience attend?","answer":"Yes. For non-engineers, supplementary setup instructions are prepared, and the session moves from terminology to demonstrations to step-by-step exercises. The material and pace are also adjusted to their experience."},{"question":"Can we use our own code in the exercises?","answer":"I first confirm how far your code may leave the company and what your internal rules allow. If using it is difficult, fictional exercise code is used instead."},{"question":"Can the training be delivered online?","answer":"Yes. Screen sharing is combined with hands-on work, and questions are handled while checking participants' progress. Tool access and account preparation are also confirmed in advance."},{"question":"Can we also discuss internal rollout after the training?","answer":"Yes. I confirm the departments, environment, internal rules and the work people should be able to do after the training, then organize the curriculum and rollout approach."}]},{"key":"dify","label":"Dify","links":[{"title":"Dify Implementation Support & Training","url":"/en/services/dify"}],"items":[{"question":"Can employees who have never used Dify attend?","answer":"Yes. No prior knowledge is required. Alternative procedures are prepared because some participants may run into trouble during setup. The goal is for everyone to complete the exercises."},{"question":"Can we keep running what you build in Dify ourselves?","answer":"That is the premise of the design. If a system is simply handed over, it stops being useful as soon as a change is needed. I document the intent behind the structure and, where needed, train the people who will run it."},{"question":"How is this different from using ChatGPT or Claude directly?","answer":"When everyone types their own instructions into a general-purpose chat, results vary from person to person. Standardizing the steps in Dify helps reduce that variation."}]},{"key":"pricing","label":"Pricing","links":[{"title":"Pricing Guide","url":"/en/pricing"}],"items":[{"question":"AI training (half day to full day)","answer":"My rate: from JPY 100,000\nWhat affects the price: Number of participants, online or on-site\n\nFigures are guides in Japanese yen, excluding tax. Unless marked as my rate, they are typical market ranges, not my quote. A formal estimate follows once I understand your needs."},{"question":"Training based on your own work","answer":"JPY 300,000–1,000,000\nWhat affects the price: Extent of material customization and preliminary interviews\n\nFigures are guides in Japanese yen, excluding tax. Unless marked as my rate, they are typical market ranges, not my quote. A formal estimate follows once I understand your needs."},{"question":"Ongoing advisory support","answer":"JPY 100,000–500,000 per month\nWhat affects the price: Meeting frequency and scope of work\n\nFigures are guides in Japanese yen, excluding tax. Unless marked as my rate, they are typical market ranges, not my quote. A formal estimate follows once I understand your needs."},{"question":"Small chatbot or prototype","answer":"My rate: from JPY 50,000\nWhat affects the price: Conversation branching, data used, where it is installed\n\nFigures are guides in Japanese yen, excluding tax. Unless marked as my rate, they are typical market ranges, not my quote. A formal estimate follows once I understand your needs."},{"question":"Full PoC (integrations and validation)","answer":"JPY 500,000–3,000,000\nWhat affects the price: Features to validate, data handled, external integrations\n\nFigures are guides in Japanese yen, excluding tax. Unless marked as my rate, they are typical market ranges, not my quote. A formal estimate follows once I understand your needs."},{"question":"AI system development","answer":"Initial: JPY 1,000,000–5,000,000+\nPlus monthly maintenance (quoted)\nWhat affects the price: Feature scope, access control, integration with existing systems, operations. Ask about monthly plans with a lower initial cost\n\nFigures are guides in Japanese yen, excluding tax. Unless marked as my rate, they are typical market ranges, not my quote. A formal estimate follows once I understand your needs."}]}];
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
  stylesheet.href = '/concierge.6245809d.css';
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
