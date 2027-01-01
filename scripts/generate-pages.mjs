import { createHash } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");
const origin = "https://masanari-ryu.com";

const pages = {
  consulting: {
    number: "01",
    ja: {
      path: "/services/consulting",
      title: "生成AI・DX導入支援コンサルティング | 劉 政成",
      h1: "AI・DXコンサルティング",
      description: "現場ヒアリング、課題整理、業務分析、現状の業務整理から改善案・導入・運用設計まで支援します。導入して終わりにせず、活用支援と定着支援を一連の伴走支援として行い、最終的に社内で内製化できる状態を目指します。",
      tags: ["Business Analysis", "DX", "Operational Design"],
      related: ["operations", "aiDx"],
      faqs: [
        {
          question: "生成AIは何から始めればいいですか",
          answer: "まず、対象業務と現在困っていることを整理し、効果と実現難度の両面から優先順位を付けます。いきなり全社導入せず、範囲を限定した業務で検証し、実際の運用に合うものだけを広げます。",
        },
        {
          question: "導入したものの社内で使われていません。どうすればいいですか",
          answer: "利用状況と使われない理由を、権限、入力負荷、出力精度、業務導線の観点で確認します。必要に応じて設定や手順を修正し、短い研修と運用ルールまで整えて日常業務に組み込みます。",
        },
        {
          question: "中小企業でも依頼できますか",
          answer: "可能です。対象業務と関係者の範囲を絞り、現在使っているツールや予算に合わせて進め方を組み立てます。大規模なシステム導入を前提にせず、既存環境を活かせる方法から検討します。",
        },
      ],
    },
    en: {
      path: "/en/services/consulting",
      title: "Generative AI & DX Adoption Consulting | Masanari Ryu",
      h1: "AI & DX Consulting",
      description: "Support from on-site interviews, problem definition and as-is analysis through improvement design, rollout and operations. Adoption and ongoing use are supported as one continuous engagement, with the goal of enabling teams to manage the solution in-house.",
      tags: ["Business Analysis", "DX", "Operational Design"],
      related: ["operations", "aiDx"],
      faqs: [
        {
          question: "Where should we start with generative AI?",
          answer: "I first define the target workflow and the problems people face, then prioritize opportunities by impact and feasibility. Rather than starting with a company-wide rollout, I test a limited use case and expand only what fits day-to-day operations.",
        },
        {
          question: "We introduced AI, but employees are not using it. What should we do?",
          answer: "I review actual usage and identify friction in access, input effort, output quality and the surrounding workflow. Settings and procedures are then adjusted, with focused training and operating rules added so the tool becomes part of routine work.",
        },
        {
          question: "Do you work with small and midsize companies?",
          answer: "Yes. The scope is shaped around the target workflow, the people involved, the tools already in use and the available budget. The work can begin with practical improvements to the existing environment rather than a large system rollout.",
        },
      ],
    },
  },
  bpr: {
    number: "03",
    ja: {
      path: "/services/bpr",
      title: "BPR・業務マニュアル再設計・業務標準化支援 | 劉 政成",
      h1: "BPR・業務改善・自動化",
      description: "業務可視化から始め、定型業務とバックオフィス業務の重複や属人化を洗い出したうえで、業務プロセス再設計と必要な自動化を進めます。改善案だけで終わらず、必要に応じて業務フローの実装まで対応します。",
      tags: ["BPR", "Python", "GAS", "n8n / Make"],
      related: ["manual", "enablement"],
      faqs: [
        {
          question: "業務が属人化しています。何から手をつければいいですか",
          answer: "担当者へのヒアリングと実際の作業確認から始め、入力、判断、出力、例外対応を業務フローにします。関連資料や使用ツールも紐づけ、引き継ぎに必要な情報と改善すべき箇所を分けて整理します。",
        },
        {
          question: "マニュアルを作ったのに使われません",
          answer: "実際の作業順序とマニュアルの構成が合っているか、必要な情報へすぐ到達できるかを確認します。更新担当と更新手順も決め、現場で参照しながら直せる運用に組み替えます。",
        },
        {
          question: "業務改善は何から始めればいいですか",
          answer: "作業頻度、所要時間、ミス、手戻りを確認し、負担が大きい業務から優先順位を付けます。そのうえで、廃止、統合、標準化、自動化の順に検討し、効果を確認できる範囲から着手します。",
        },
      ],
    },
    en: {
      path: "/en/services/bpr",
      title: "BPR, Documentation Redesign & Process Standardization | Masanari Ryu",
      h1: "BPR, Process Improvement & Automation",
      description: "I begin by visualizing workflows and identifying duplication or knowledge bottlenecks in routine and back-office work. Processes are then redesigned, standardized and automated where appropriate, with implementation support when needed.",
      tags: ["BPR", "Python", "GAS", "n8n / Make"],
      related: ["manual", "enablement"],
      faqs: [
        {
          question: "Our work depends too much on individual employees. Where should we start?",
          answer: "I begin with interviews and observation of the actual work, then map inputs, decisions, outputs and exception handling. Related documents and tools are connected to the flow so that handover requirements and improvement opportunities can be addressed separately.",
        },
        {
          question: "We created a manual, but no one uses it. What should we do?",
          answer: "I check whether the manual follows the real sequence of work and whether people can quickly reach the information they need. Ownership and update procedures are also defined so the manual can be corrected as people use it.",
        },
        {
          question: "Where should we start with business process improvement?",
          answer: "I review frequency, time required, errors and rework, then prioritize the workflows creating the greatest burden. Each workflow is considered in the order of removal, consolidation, standardization and automation, beginning with a scope where results can be observed.",
        },
      ],
    },
  },
  poc: {
    number: "04",
    ja: {
      path: "/services/poc",
      title: "生成AI PoC開発・AIチャットボット・RAG構築 | 劉 政成",
      h1: "AIソリューション・PoC開発",
      description: "社内ナレッジ検索や社内FAQへの応答をRAGで試作し、必要に応じてAIエージェントとしての自動化やノーコード・ローコードでの運用も検証します。大規模開発の前に実際に触れ、実際の業務に適しているかを確かめます。",
      tags: ["PoC", "RAG", "LLM API", "AI Workflow"],
      related: ["chatbot", "transcription", "chocotto"],
      faqs: [
        {
          question: "社内のナレッジをAIで検索できるようにしたいのですが可能ですか",
          answer: "可能です。対象文書を整理し、閲覧権限や更新方法を確認したうえで、小さな範囲からRAGを構築します。実際の質問例で回答精度と根拠表示を確認し、利用範囲を広げます。",
        },
        {
          question: "PoCはどのくらいの期間で形になりますか",
          answer: "資料の量、権限設計、外部サービスとの連携範囲によって変わります。最初に検証項目と合格条件を決め、最小構成を動かしてから必要な機能を追加します。",
        },
        {
          question: "既存のSaaS型チャットボットから移行できますか",
          answer: "データの書き出し可否、API、会話ログ、現在の分岐ルールを確認して移行範囲を決めます。必要な機能を新しい構成で再現し、既存システムと並行して応答を比較してから切り替えます。",
        },
      ],
    },
    en: {
      path: "/en/services/poc",
      title: "Generative AI PoC Development - AI Chatbots & RAG | Masanari Ryu",
      h1: "AI Solutions & PoC Development",
      description: "I prototype RAG-based internal knowledge search and FAQ responses, then test AI-agent automation and no-code or low-code operation where appropriate. Teams can use the prototype to validate business fit before full-scale development.",
      tags: ["PoC", "RAG", "LLM API", "AI Workflow"],
      related: ["chatbot", "transcription", "chocotto"],
      faqs: [
        {
          question: "Can we use AI to search our internal knowledge?",
          answer: "Yes. I organize the source documents, confirm access controls and update procedures, then build a small RAG implementation. Representative questions are used to evaluate answer quality and source citations before the scope is expanded.",
        },
        {
          question: "How long does it take to build a PoC?",
          answer: "The schedule depends on document volume, access-control requirements and the systems that need to be connected. We first define the test items and acceptance criteria, then run the smallest workable version before adding further capabilities.",
        },
        {
          question: "Can we migrate from an existing SaaS chatbot?",
          answer: "I review data export options, APIs, conversation logs and the current routing rules to define what can be migrated. Required behavior is reproduced in the new architecture and compared in parallel with the existing system before cutover.",
        },
      ],
    },
    children: ["n8n", "rag"],
  },
  training: {
    number: "02",
    ja: {
      path: "/services/training",
      title: "法人向け生成AI研修・ハンズオン研修 | 劉 政成",
      h1: "法人向けAI・IT研修",
      description: "企業研修・社内研修・セミナー形式に対応し、人材育成の一環としてDX人材を育てる実務型カリキュラムを設計します。約250名規模のITインフラ研修では約30名を担当。担当グループで満足度90〜98%を記録しており、Google Apps Script、Google Workspace、Claude Codeはいずれも対応テーマです。",
      tags: ["Training Design", "Hands-on", "Enablement"],
      related: ["claudeTraining", "infraTraining", "hqTraining", "smeTraining", "difyTraining"],
      topics: [
        "生成AI活用（ChatGPT / Claude / Gemini / Microsoft 365 Copilot）",
        { text: "Claude Code / AIコーディング", href: "/services/claude-code-training" },
        "Google Workspace / Google Apps Script",
        "ノーコードツールによるAIアプリ作成・業務自動化（n8n / Make / Difyなど）",
        "AIリテラシー・プロンプト設計",
      ],
      faqs: [
        {
          question: "AIに詳しくない社員でも受講できますか",
          answer: "受講できます。事前に利用環境と経験を確認し、用語の説明、講師によるデモ、手順に沿った演習の順で進めます。操作に差が出やすい箇所には補足手順を用意します。",
        },
        {
          question: "オンラインでの開催は可能ですか",
          answer: "可能です。画面共有による説明とハンズオンを組み合わせ、受講者の進行状況を確認しながら質問に対応します。使用ツールへのアクセス方法やアカウント準備も事前に確認します。",
        },
        {
          question: "対象者に合わせたカリキュラムは作れますか",
          answer: "対象部署、受講者の経験、使用できるツール、研修後にできるようになってほしい業務を確認して設計します。実際の業務に近い題材へ置き換え、講義、デモ、演習、Q&Aの配分も調整します。",
        },
      ],
    },
    en: {
      path: "/en/services/training",
      title: "Corporate Generative AI Training & Hands-on Workshops | Masanari Ryu",
      h1: "Corporate AI & IT Training",
      description: "Programs are available as corporate training, internal training or seminars, with practical curricula designed to develop people who can apply digital transformation (DX) at work. In an IT infrastructure program for approximately 250 participants, supported around 30 learners, with 90–98% satisfaction in groups supported; Google Apps Script, Google Workspace and Claude Code are available training topics.",
      tags: ["Training Design", "Hands-on", "Enablement"],
      related: ["claudeTraining", "infraTraining", "hqTraining", "smeTraining", "difyTraining"],
      topics: [
        "Generative AI Use (ChatGPT / Claude / Gemini / Microsoft 365 Copilot)",
        { text: "Claude Code / AI Coding", href: "/en/services/claude-code-training" },
        "Google Workspace / Google Apps Script",
        "AI Apps & Workflow Automation with No-code Tools (n8n, Make, Dify and others)",
        "AI Literacy & Prompt Design",
      ],
      faqs: [
        {
          question: "Can employees with little AI experience attend?",
          answer: "Yes. I confirm the working environment and participants' experience in advance, then proceed from terminology and demonstrations to guided exercises. Additional instructions are prepared for steps where participants are likely to need more support.",
        },
        {
          question: "Can the training be delivered online?",
          answer: "Yes. Explanations and screen sharing are combined with hands-on work, while progress is monitored and questions are handled during the session. Access to the required tools and account preparation are checked in advance.",
        },
        {
          question: "Can you create a curriculum for our target audience?",
          answer: "The program is designed around the department, participant experience, available tools and the work people should be able to perform afterward. Examples can be adapted to the participants' actual work, with the balance of instruction, demonstrations, exercises and Q&A adjusted accordingly.",
        },
      ],
    },
    children: ["claude-code-training", "gas", "dify"],
  },
  dify: {
    parentSlug: "training",
    ja: {
      path: "/services/dify",
      title: "Dify導入支援・Dify法人研修｜生成AIアプリ構築 | 劉 政成",
      h1: "Dify導入支援・Dify研修",
      description: "Difyによるチャットボット、ワークフロー、RAGの設計・構築と、法人向けハンズオン研修を支援します。既存のDifyハンズオンでは、環境アクセス時の代替手順やアカウント作成方法も案内し、受講者全員が演習を最後まで完了できるよう支援しました。",
      intro: [
        "Difyは、コードをほとんど書かずに生成AIアプリを組み立てられるツールです。チャットボット、AIワークフロー、社内ドキュメントを参照するRAGまで、画面上で構成できます。",
        "ただ、触ること自体は難しくありません。実際に難しいのは「自社のどの業務に、どう当てはめるか」です。ツールの使い方を覚えても、業務に接続できなければ使われないまま終わります。",
        "現場の業務を聞き取り、Difyで何を作るべきかという設計から、構築、社内への展開まで対応します。",
      ],
      tags: ["Dify", "Chatbot", "Workflow", "RAG"],
      related: ["difyTraining", "hqTraining", "enablement"],
      topicEyebrow: "SCOPE",
      topicHeading: "対応内容",
      topics: [
        {
          title: "業務ヒアリングと適用領域の見極め",
          description: "どの業務をDifyに任せ、どこは人が判断するかを切り分けます。AIに向かない業務を無理に載せません。",
        },
        {
          title: "チャットボット・AIワークフローの構築",
          description: "問い合わせ対応、社内FAQ、定型業務の処理フローを構成します。条件分岐とAIを組み合わせ、精度とコストの釣り合う形にします。",
        },
        {
          title: "RAGによる社内ナレッジ参照",
          description: "社内ドキュメントを読み込ませ、根拠を示しながら回答する仕組みを作ります。",
        },
        {
          title: "Difyハンズオン研修",
          description: "受講者が自分で操作しながら学ぶ形式です。講義とデモだけで終わらせず、手を動かす時間を必ず取ります。",
        },
      ],
      faqs: [
        {
          question: "Difyを触ったことがない社員でも研修を受けられますか",
          answer: "前提知識は求めません。環境の準備段階でつまずく方が出ることを想定して、代替手順を用意したうえで進めます。全員が演習を最後まで完了できる状態を目標にしています。",
        },
        {
          question: "Difyで作ったものは社内で運用し続けられますか",
          answer: "そこを前提に設計します。作って納めるだけでは、変更が必要になった時点で止まります。構成の意図を引き継げる形で残し、必要なら社内の担当者向けに操作研修まで行います。",
        },
        {
          question: "ChatGPTやClaudeをそのまま使うのと何が違いますか",
          answer: "汎用のチャットに毎回同じ指示を打ち込む運用は、人によって結果がばらつきます。Difyで処理手順を標準化することで、利用者による出力品質のばらつきを抑えられます。",
        },
      ],
    },
    en: {
      path: "/en/services/dify",
      title: "Dify Implementation Support & Corporate Training | Generative AI Apps | Masanari Ryu",
      h1: "Dify Implementation Support & Training",
      description: "Support for designing and building Dify chatbots, workflows and RAG applications, together with corporate hands-on training. In an existing Dify workshop, alternative access procedures and account setup guidance helped every participant complete the exercise.",
      intro: [
        "Dify is a tool for building generative AI applications with almost no code. Chatbots, AI workflows and RAG systems that refer to internal documents can all be assembled on screen.",
        "Trying the tool is not the difficult part. The real question is which of your workflows it should support, and how. If it is never connected to actual work, it goes unused no matter how well people learn the interface.",
        "I start by listening to how your teams work, then cover everything from deciding what to build with Dify to implementation and internal rollout.",
      ],
      tags: ["Dify", "Chatbot", "Workflow", "RAG"],
      related: ["difyTraining", "hqTraining", "enablement"],
      topicEyebrow: "SCOPE",
      topicHeading: "What I Support",
      topics: [
        {
          title: "Business interviews and use-case selection",
          description: "I separate the work Dify should handle from the decisions people should keep. Work that does not suit AI is not forced onto it.",
        },
        {
          title: "Chatbot and AI workflow development",
          description: "I build flows for inquiries, internal FAQs and routine work, combining rule-based branching and AI to balance accuracy and cost.",
        },
        {
          title: "Internal knowledge access with RAG",
          description: "Your internal documents are loaded so that the system can answer while showing its sources.",
        },
        {
          title: "Hands-on Dify training",
          description: "Participants learn by operating the tool themselves. Every session includes hands-on time, not only lectures and demonstrations.",
        },
      ],
      faqs: [
        {
          question: "Can employees who have never used Dify attend?",
          answer: "Yes. No prior knowledge is required. Alternative procedures are prepared because some participants may run into trouble during setup. The goal is for everyone to complete the exercises.",
        },
        {
          question: "Can we keep running what you build in Dify ourselves?",
          answer: "That is the premise of the design. If a system is simply handed over, it stops being useful as soon as a change is needed. I document the intent behind the structure and, where needed, train the people who will run it.",
        },
        {
          question: "How is this different from using ChatGPT or Claude directly?",
          answer: "When everyone types their own instructions into a general-purpose chat, results vary from person to person. Standardizing the steps in Dify helps reduce that variation.",
        },
      ],
    },
  },
  n8n: {
    parentSlug: "poc",
    ja: {
      path: "/services/n8n",
      title: "エージェントツール導入支援・業務自動化 | 劉 政成",
      h1: "エージェントツール導入支援・業務自動化",
      description: "エージェントツールを活用したワークフローの設計・構築を通じて、生成AIと既存業務を接続します。データ転記や通知などの定型業務、バックオフィス業務を整理し、現場で運用できる形へ落とし込みます。",
      intro: [
        "エージェントツールを活用し、複数のサービスや業務プロセスをつないで作業の自動化を支援します。",
        "自動化で成果が出るかどうかは、ツール選びではなく<strong>何を自動化しないか</strong>で決まります。手順が固まっていない業務をそのまま自動化すると、例外が出るたびに壊れる仕組みができあがります。",
        "まず業務プロセスを可視化し、定型業務とそうでないものを切り分けてから、自動化の範囲を決めます。",
      ],
      tags: ["Agent Tools", "Workflow Automation", "Generative AI"],
      related: ["operations", "aiDx"],
      topicEyebrow: "SCOPE",
      topicHeading: "対応内容",
      topics: [
        {
          title: "業務プロセスの可視化と自動化範囲の設計",
          description: "今どう回っているかを書き出し、繰り返しが多い部分と判断が必要な部分を分けます。",
        },
        {
          title: "エージェントツールによるワークフロー構築",
          description: "サービス間の連携、データの受け渡し、エラー時の扱いまで含めて組みます。",
        },
        {
          title: "生成AIとの接続",
          description: "LLM APIを挟んで、分類・要約・下書き生成を自動化の途中に入れます。全部をAIに任せず、ルールで処理できるところはルールで処理します。",
        },
        {
          title: "バックオフィス業務・定型業務の自動化",
          description: "転記、集計、通知、帳票の整理など、毎日発生して毎回同じ手順のものから着手します。",
        },
        {
          title: "運用後の見直し",
          description: "動かし始めてから分かることがあります。想定と違った部分を調整します。",
        },
      ],
      faqs: [
        {
          question: "どの業務から自動化すればいいか分かりません",
          answer: "その切り分けから入ります。毎日発生していて、手順が決まっていて、人が判断する余地が少ない業務が最初の候補です。ヒアリングで洗い出します。",
        },
        {
          question: "すでにExcelやスプレッドシートで回しています。作り直しになりますか",
          answer: "なりません。今の運用を残したまま、転記や集計といった手作業の部分だけを自動化する形も取れます。",
        },
        {
          question: "作った後は自社で保守できますか",
          answer: "引き継げる状態にすることを前提に組みます。構成が追える形で残し、必要なら担当者向けの操作説明まで行います。",
        },
      ],
    },
    en: {
      path: "/en/services/n8n",
      title: "Agent Tool Implementation & Business Automation | Masanari Ryu",
      h1: "Agent Tool Implementation & Business Automation",
      description: "Design and implementation of workflows using agent tools, connecting generative AI to existing business processes. Routine tasks such as data transfer and notifications, along with back-office work, are organized into workflows teams can operate in practice.",
      intro: [
        "I use agent tools to connect multiple services and business processes and automate the work between them.",
        "Whether automation pays off depends less on the tool than on <strong>deciding what not to automate</strong>. If a process is automated before its steps are settled, it breaks every time an exception appears.",
        "I first map the process, separate routine work from everything else, and then decide how far automation should go.",
      ],
      tags: ["Agent Tools", "Workflow Automation", "Generative AI"],
      related: ["operations", "aiDx"],
      topicEyebrow: "SCOPE",
      topicHeading: "What I Support",
      topics: [
        {
          title: "Process mapping and automation scope",
          description: "I write down how the work runs today and separate the repetitive parts from the parts that need judgment.",
        },
        {
          title: "Workflow development with agent tools",
          description: "The build covers connections between services, data handoffs and how errors are handled.",
        },
        {
          title: "Connecting generative AI",
          description: "LLM APIs add classification, summarization and drafting to the workflow. Not everything is left to AI: whatever rules can handle is handled by rules.",
        },
        {
          title: "Automation of back-office and routine work",
          description: "I begin with tasks that occur every day and follow the same steps, such as data transfer, aggregation, notifications and document filing.",
        },
        {
          title: "Review after launch",
          description: "Some things only become clear once a workflow is running. I adjust the parts that turn out differently from what we expected.",
        },
      ],
      faqs: [
        {
          question: "We don't know which work to automate first. Can you help?",
          answer: "That is where I start. The first candidates are tasks that happen every day, follow fixed steps and leave little room for judgment. I identify them through interviews.",
        },
        {
          question: "We already run this in Excel or spreadsheets. Do we have to rebuild everything?",
          answer: "No. I can keep your current operation and automate only the manual parts, such as data transfer and aggregation.",
        },
        {
          question: "Can we maintain it ourselves afterward?",
          answer: "It is built to be handed over. The structure is documented so it can be followed, and I can explain the operation to the people in charge if needed.",
        },
      ],
    },
  },
  gas: {
    parentSlug: "training",
    ja: {
      path: "/services/gas",
      title: "Google Apps Script・Google Workspace業務効率化 | 劉 政成",
      h1: "Google Apps Script・Google Workspace 業務効率化",
      description: "Google Apps Script（GAS）によるデータ転記の自動化、帳票処理、スプレッドシート連携を設計・実装します。法人向けGAS研修にも対応し、既存のGoogle Workspace環境を使った業務効率化と内製化を支援します。",
      intro: [
        "Google Workspaceを使っている組織では、スプレッドシート、Googleフォーム、Gmail、ドライブの間の「転記」「集計」「通知」に多くの時間が使われています。Google Apps Script（GAS）は、この隙間を埋めるのに向いています。",
        "利点は、<strong>新しいツールを増やさずに済む</strong>ことです。すでに使っている環境の中で完結するため、導入のハードルも、社内に説明するコストも低く抑えられます。",
      ],
      tags: ["Google Apps Script", "Google Workspace", "Spreadsheet", "Automation"],
      related: ["enablement"],
      topicEyebrow: "SCOPE",
      topicHeading: "対応内容",
      topics: [
        {
          title: "データ転記・集計・帳票作成の自動化",
          description: "複数のシートやフォームにまたがる手作業を減らします。",
        },
        {
          title: "Googleフォーム / スプレッドシート / Gmail / ドライブの連携",
          description: "申請、集計、通知までを一続きにします。",
        },
        {
          title: "法人向けGAS研修・Google Workspace研修",
          description: "実際の業務を題材にした実務型です。サンプルコードを写すだけの研修にはしません。",
        },
        {
          title: "内製化支援",
          description: "社内の担当者が読めて、書き換えられる状態にします。外部に頼み続けなくて済むことを目標にします。",
        },
      ],
      faqs: [
        {
          question: "プログラミングができない社員でも保守できますか",
          answer: "全部を任せるのは現実的ではありませんが、「どこを直せば何が変わるか」が分かる状態にはできます。設定値を変える程度の変更は社内で完結するよう作ります。",
        },
        {
          question: "どのくらいの規模から依頼できますか",
          answer: "一つの業務からで構いません。毎日15分かかっている転記作業のような、小さく効果を確かめられるところから始めるほうが定着します。",
        },
        {
          question: "研修だけ、開発だけでも依頼できますか",
          answer: "どちらでも対応します。作ったものを社内に引き継ぐ段階で研修を組み合わせる形が多いです。",
        },
      ],
    },
    en: {
      path: "/en/services/gas",
      title: "Google Apps Script & Google Workspace Automation | Masanari Ryu",
      h1: "Google Apps Script & Google Workspace Automation",
      description: "Design and implementation of automated data transfer, document processing and spreadsheet integration with Google Apps Script (GAS). Corporate GAS training is also available to help teams improve operations and build in-house capability within their existing Google Workspace environment.",
      intro: [
        "In organizations that use Google Workspace, a great deal of time goes into copying, aggregating and sending notifications between Sheets, Forms, Gmail and Drive. Google Apps Script (GAS) is well suited to filling those gaps.",
        "Its advantage is that <strong>you do not have to add another tool</strong>. Everything stays inside the environment you already use, which keeps both the barrier to adoption and the effort of explaining it internally low.",
      ],
      tags: ["Google Apps Script", "Google Workspace", "Spreadsheet", "Automation"],
      related: ["enablement"],
      topicEyebrow: "SCOPE",
      topicHeading: "What I Support",
      topics: [
        {
          title: "Automated data transfer, aggregation and document creation",
          description: "Manual work across multiple sheets and forms is reduced.",
        },
        {
          title: "Connecting Google Forms, Sheets, Gmail and Drive",
          description: "Requests, aggregation and notifications become one continuous flow.",
        },
        {
          title: "Corporate GAS and Google Workspace training",
          description: "Training is practical and based on real work. It is not a course in copying sample code.",
        },
        {
          title: "Building in-house capability",
          description: "The scripts are left in a state your own staff can read and modify. The goal is that you no longer have to keep relying on outside help.",
        },
      ],
      faqs: [
        {
          question: "Can employees who cannot program maintain the scripts?",
          answer: "Handing over everything is not realistic, but I can make it clear what to change and what it affects. The scripts are built so that small changes, such as editing settings, can be made in-house.",
        },
        {
          question: "How small a project can we start with?",
          answer: "A single task is fine. Starting where the effect is easy to confirm, such as a transfer task that takes 15 minutes every day, makes the change more likely to stick.",
        },
        {
          question: "Can we request only training, or only development?",
          answer: "Either is possible. In many cases, training is combined with the stage where the finished system is handed over to your team.",
        },
      ],
    },
  },
  rag: {
    parentSlug: "poc",
    ja: {
      path: "/services/rag",
      title: "RAG開発・社内ナレッジ検索・社内FAQチャットボット | 劉 政成",
      h1: "RAG開発・社内ナレッジ検索",
      description: "社内ドキュメントを対象にRAGを構築し、社内ナレッジ検索や社内FAQへの応答を実装します。PoCでは実際の質問と回答根拠を確認し、実際の業務に適しているかを検証してから対象範囲を広げます。",
      intro: [
        "RAG（検索拡張生成）は、社内のドキュメントを検索して、その内容をもとにAIが回答する仕組みです。一般的な生成AIが知らないことを答えてしまう問題に対して、根拠となる社内文書を参照させることで精度の向上を図ります。",
        "規程、業務マニュアル、過去の問い合わせ履歴、議事録。社内に蓄積されているのに探せない情報を、聞けば返ってくる状態を目指します。",
        "ただしRAGは、入れれば動くものではありません。<strong>元の文書が整理されていなければ、精度は上がりません。</strong> 業務マニュアルの再設計から関わることが多いのはこのためです。",
      ],
      tags: ["RAG", "Internal Search", "FAQ Chatbot", "PoC"],
      related: ["chatbot"],
      topicEyebrow: "SCOPE",
      topicHeading: "対応内容",
      topics: [
        {
          title: "社内ドキュメントを対象としたRAGの構築",
          description: "対象範囲の選定、読み込ませ方、回答時に根拠を示す形まで設計します。",
        },
        {
          title: "社内FAQ・社内問い合わせ対応の自動化",
          description: "同じ質問が繰り返し来ている窓口から着手します。",
        },
        {
          title: "AIチャットボットへの組み込み",
          description: "条件分岐で処理できるものはルールで返し、判断が必要なものだけAIに渡す構成にします。",
        },
        {
          title: "PoCで実際の業務に適しているかを検証",
          description: "本格開発の前に、実際に触って判断できる状態を作ります。使えないと分かることにも価値があります。",
        },
        {
          title: "対象文書の整理・構造化",
          description: "必要に応じて、業務マニュアルの再設計として対応します。",
        },
      ],
      faqs: [
        {
          question: "社内文書が整理されていなくても始められますか",
          answer: "始められますが、精度は文書の状態に左右されます。まず対象を絞って試作し、どこを整えれば実用に足りるかを見極める進め方を取ります。整理そのものも業務範囲に含められます。",
        },
        {
          question: "どのくらいの期間で試せますか",
          answer: "対象範囲によります。全社ではなく一つの部署、一種類の文書に絞れば、短期間で触れる形にできます。まず小さく試して判断すると、手戻りを抑えられます。",
        },
        {
          question: "機密情報を含む文書でも扱えますか",
          answer: "扱い方を決めるところからご相談ください。どの情報をどこまで渡すか、社内の方針や契約条件に合わせて構成を変えます。要件が固まっていない段階でも構いません。",
        },
      ],
    },
    en: {
      path: "/en/services/rag",
      title: "RAG Development, Internal Knowledge Search & FAQ Chatbots | Masanari Ryu",
      h1: "RAG Development & Internal Knowledge Search",
      description: "RAG systems for internal documents, knowledge search and employee FAQ responses. A PoC tests real questions, answer quality and source evidence so business fit can be evaluated before the document scope is expanded.",
      intro: [
        "RAG (retrieval-augmented generation) searches your internal documents and has AI answer based on what it finds. General-purpose AI can answer even when it does not know; referring it to internal documents as evidence is a way to improve accuracy.",
        "Policies, business manuals, past inquiries, meeting minutes: the aim is that information you have accumulated but cannot find comes back when you ask for it.",
        "RAG does not work just because it is installed, however. <strong>If the source documents are not in order, accuracy will not improve.</strong> This is why projects often begin with redesigning business manuals.",
      ],
      tags: ["RAG", "Internal Search", "FAQ Chatbot", "PoC"],
      related: ["chatbot"],
      topicEyebrow: "SCOPE",
      topicHeading: "What I Support",
      topics: [
        {
          title: "RAG over internal documents",
          description: "The design covers which documents to include, how to load them and how answers show their sources.",
        },
        {
          title: "Automating internal FAQs and inquiries",
          description: "I start with the help desks that receive the same questions again and again.",
        },
        {
          title: "Integration into AI chatbots",
          description: "Whatever branching can handle is answered by rules, and only questions that need judgment are passed to AI.",
        },
        {
          title: "PoC to test business fit",
          description: "Before full development, you get something you can actually try and judge. Finding out that it does not fit is also valuable.",
        },
        {
          title: "Organizing and structuring source documents",
          description: "Where needed, this is handled as a redesign of your business manuals.",
        },
      ],
      faqs: [
        {
          question: "Can we start even if our internal documents are not organized?",
          answer: "Yes, but accuracy depends on the state of the documents. I first build a prototype with a narrow scope and find out what needs to be put in order for practical use. Organizing the documents can also be part of the project.",
        },
        {
          question: "How soon can we try it?",
          answer: "It depends on the scope. If we limit it to one department and one type of document rather than the whole company, you can have something to try in a short time. Starting small and then deciding helps limit rework.",
        },
        {
          question: "Can you handle documents that contain confidential information?",
          answer: "Please talk to me from the stage of deciding how they should be handled. The structure changes according to which information may be passed where, your internal policies and your contracts. It is fine if your requirements are not settled yet.",
        },
      ],
    },
  },
};

const standaloneServices = {
  "claude-code-training": {
    parentSlug: "training",
    ja: {
      path: "/services/claude-code-training",
      title: "法人向けClaude Code研修｜AIコーディング・開発効率化研修 | 劉 政成",
      h1: "法人向けClaude Code研修",
      description: "Claude Codeを使ったAIコーディングの法人向けハンズオン研修です。エンジニア・非エンジニアそれぞれの業務に合わせて内容を調整し、社内環境や利用ルールを確認したうえでオンライン・対面で実施します。",
      introHeading: "Claude Code研修とは",
      intro: [
        "Claude Codeは、ターミナル上で動くAIコーディングツールです。自然言語で指示しながら、コードの調査、変更、テストなどを進められます。",
        "研修では、既存のコードベースをClaude Codeに読ませ、構造や処理を調べたうえで、必要な改修やテストを進める基本的な使い方を扱います。",
        "説明を聞くだけでなく、受講者自身が操作し、結果を確認しながら学ぶハンズオン形式です。",
      ],
      tags: ["Claude Code", "AI Coding", "Hands-on", "Corporate Training"],
      related: ["claudeTraining", "infraTraining"],
      topicEyebrow: "TRAINING MENU",
      topicHeading: "研修内容例・｜カリキュラム例",
      topics: [
        {
          title: "対象者",
          items: [
            "社内にエンジニアがいて、開発効率を高めたい企業",
            "非エンジニアが定型作業の自動化に取り組みたい部門",
            "AIコーディングの社内展開を検討している情報システム部門",
          ],
        },
        {
          title: "研修でできるようになること",
          items: [
            "自然言語で既存コードを調査・改修する",
            "繰り返し作業をスクリプト化する",
            "AIの出力をレビューし、採否を判断する",
            "社内ルールの範囲で安全に使う",
          ],
        },
        {
          title: "研修内容例",
          description: "扱う内容は、対象部署、経験、利用環境、受講後に行いたい業務に応じて調整します。",
          items: [
            "Claude Codeの基本操作と指示の出し方",
            "既存コードベースの構造・処理の調査",
            "小規模な改修とテストの実行",
            "繰り返し作業を自動化するスクリプトの作成",
            "生成されたコードのレビューと採否判断",
          ],
        },
        {
          title: "カリキュラム例",
          description: "カリキュラムは、対象者の業務と前提知識に合わせて設計します。",
          items: [
            "講義：Claude Codeでできること、できないこと、利用時の注意点",
            "デモ：既存コードの調査、改修、テスト",
            "ハンズオン：手順に沿った基本操作",
            "演習：業務に近い題材での実践",
            "Q&A：操作や社内利用に関する質問対応",
          ],
        },
        {
          title: "ハンズオン形式について",
          description: "講義、講師によるデモ、受講者自身のハンズオン、演習、Q&Aを組み合わせます。説明を聞くだけで終わらせず、受講者が操作しながら理解を深める構成です。",
        },
        {
          title: "エンジニア向け・非エンジニア向けの調整",
          description: "エンジニア向けには既存コードの調査・改修・テストを中心に、非エンジニア向けには定型作業の自動化を中心に、題材と進行速度を分けます。非エンジニア向けには環境構築の補助手順も用意します。AIアプリ作成のハンズオン研修で代替手順やアカウント作成方法を案内し、受講者全員が演習を最後まで完了できるよう支援した経験を、進行設計に活かします。",
        },
        {
          title: "社内環境・セキュリティを考慮した実施",
          description: "研修の設計前に、利用可能なツール、ネットワーク制約、コードを外部に出せる範囲、アカウント準備、社内の利用ルールを確認します。確認結果に合わせて、演習用コードや進め方を調整します。",
        },
        {
          title: "オンライン／対面対応",
          description: "オンライン・対面の両方に対応可能です。オンラインでは、画面共有による説明とハンズオンを組み合わせ、受講者の進行状況を確認しながら質問に対応します。使用ツールへのアクセス方法やアカウント準備も事前に確認します。",
        },
        {
          title: "講師について",
          description: "生成AI・DXコンサルタント／法人研修講師として、提案と実装の両面から研修を設計します。",
          items: [
            "Claude Code・GitHub Copilot・CursorをAI開発ツールとして扱っています",
            "Python / JavaScript / Java / FastAPI等の開発経験があります",
            "提案だけでなく、自ら実装できることを特徴としています",
            "約250名規模のITインフラ研修では約30名を担当し、担当グループで満足度90〜98%を記録しています",
          ],
        },
      ],
      faqs: [
        {
          question: "プログラミング未経験でも受講できますか",
          answer: "受講できます。非エンジニア向けには環境構築の補助手順を用意し、用語の説明、デモ、手順に沿った演習の順で進めます。扱う題材と進行速度も経験に合わせて調整します。",
        },
        {
          question: "社内のコードを使って演習できますか",
          answer: "事前に、コードを外部に出せる範囲や社内ルールを確認します。利用が難しい場合は、架空の演習用コードに置き換えて実施します。",
        },
        {
          question: "オンラインでの開催は可能ですか",
          answer: "可能です。画面共有による説明とハンズオンを組み合わせ、受講者の進行状況を確認しながら質問に対応します。使用ツールへのアクセス方法やアカウント準備も事前に確認します。",
        },
        {
          question: "受講後の社内展開まで相談できますか",
          answer: "可能です。対象部署、利用環境、社内ルール、研修後にできるようになってほしい業務を確認し、カリキュラムと展開方法を整理します。",
        },
      ],
      topParentLink: true,
    },
    en: {
      path: "/en/services/claude-code-training",
      title: "Corporate Claude Code Training | AI Coding Workshops | Masanari Ryu",
      h1: "Corporate Claude Code Training",
      description: "Hands-on corporate training in AI coding with Claude Code. Content is adjusted for engineers and non-engineers, and sessions are held online or on-site after confirming your internal environment and usage rules.",
      introHeading: "What is Claude Code training?",
      intro: ["Claude Code is an AI coding tool that runs in the terminal. You give instructions in natural language as it investigates code, makes changes and runs tests.", "The training covers the basic way of working: having Claude Code read an existing codebase, examining its structure and behavior, and then making the necessary changes and tests.", "It is a hands-on format. Participants operate the tool themselves and learn by checking the results, rather than only listening to explanations."],
      tags: ["Claude Code", "AI Coding", "Hands-on", "Corporate Training"],
      related: ["claudeTraining", "infraTraining"],
      topicEyebrow: "TRAINING MENU",
      topicHeading: "Example Topics & Curriculum",
      topics: [{"title": "Who it is for", "items": ["Companies with in-house engineers who want to improve development efficiency", "Departments where non-engineers want to automate routine work", "IT departments considering a company-wide rollout of AI coding"]}, {"title": "What participants will be able to do", "items": ["Investigate and modify existing code using natural language", "Turn repetitive work into scripts", "Review AI output and decide whether to adopt it", "Use the tool safely within company rules"]}, {"title": "Example topics", "description": "Topics are adjusted to the department, participants' experience, available environment and the work they want to do afterward.", "items": ["Basic operation of Claude Code and how to give instructions", "Investigating the structure and behavior of an existing codebase", "Making small modifications and running tests", "Creating scripts that automate repetitive work", "Reviewing generated code and deciding whether to adopt it"]}, {"title": "Example curriculum", "description": "The curriculum is designed around the participants' work and prior knowledge.", "items": ["Lecture: what Claude Code can and cannot do, and points to watch", "Demonstration: investigating, modifying and testing existing code", "Hands-on: basic operations, step by step", "Exercise: practice with material close to real work", "Q&A: questions about operation and internal use"]}, {"title": "Hands-on format", "description": "Lectures, instructor demonstrations, participants' own hands-on work, exercises and Q&A are combined, so that participants deepen their understanding by operating the tool rather than only listening."}, {"title": "Adjusting for engineers and non-engineers", "description": "For engineers, the focus is on investigating, modifying and testing existing code. For non-engineers, it is on automating routine work. Material and pace are set separately, and supplementary setup instructions are prepared for non-engineers. The program design draws on an AI app workshop in which alternative procedures and account guidance helped every participant complete the exercise."}, {"title": "Internal environment and security", "description": "Before designing the training, I confirm the available tools, network restrictions, how far code may leave the company, account preparation and internal usage rules. Exercise code and the way the session is run are adjusted accordingly."}, {"title": "Online or on-site", "description": "Both are available. Online sessions combine screen sharing with hands-on work, and questions are handled while checking participants' progress. Tool access and account preparation are also confirmed in advance."}, {"title": "About the instructor", "description": "As a generative AI and digital transformation (DX) consultant and corporate trainer, I design training from both the advisory and the implementation side.", "items": ["Works with Claude Code, GitHub Copilot and Cursor as AI development tools", "Development experience with Python, JavaScript, Java, FastAPI and more", "Able to implement solutions directly, not only propose them", "Supported around 30 learners in an IT infrastructure program for approximately 250 participants, with 90–98% satisfaction in the groups supported"]}],
      faqs: [{"question": "Can people with no programming experience attend?", "answer": "Yes. For non-engineers, supplementary setup instructions are prepared, and the session moves from terminology to demonstrations to step-by-step exercises. The material and pace are also adjusted to their experience."}, {"question": "Can we use our own code in the exercises?", "answer": "I first confirm how far your code may leave the company and what your internal rules allow. If using it is difficult, fictional exercise code is used instead."}, {"question": "Can the training be delivered online?", "answer": "Yes. Screen sharing is combined with hands-on work, and questions are handled while checking participants' progress. Tool access and account preparation are also confirmed in advance."}, {"question": "Can we also discuss internal rollout after the training?", "answer": "Yes. I confirm the departments, environment, internal rules and the work people should be able to do after the training, then organize the curriculum and rollout approach."}],
      topParentLink: true,
    },
  },
};

function serviceRecord(slug) {
  return pages[slug] ?? standaloneServices[slug];
}

const projects = {
  manual: {
    type: { ja: "資本金5億円規模の企業", en: "Company with approx. ¥500M in capital" },
    title: { ja: "業務構造・マニュアル再設計支援", en: "Business Process & Documentation Redesign" },
    body: {
      ja: "資本金5億円規模の企業における全社業務マニュアル再設計。複数部門の業務・承認フロー・関連資料を整理し、利用者視点で情報階層と導線を再設計。要求差分の整理、関係者との合意形成、モック・構造案への落とし込みを担当。構造案が採用され、社内ウェブページとして実装し、マニュアルを参照するRAGチャットボットも構築。",
      en: "Analyzed workflows, approval processes and documentation for a company with approximately ¥500 million in capital, then redesigned information architecture and navigation from the user's perspective. Responsible for analysis, BPR, stakeholder coordination and project execution. The proposed structure was adopted, and I implemented the manual as an internal website and built a RAG chatbot that refers to it.",
    },
    tags: ["Business Analysis", "BPR", "Information Architecture", "Stakeholder Coordination"],
  },
  operations: {
    type: { ja: "複数業界", en: "Multiple Industries" },
    title: { ja: "業務効率化コンサルティング", en: "Operational Improvement Consulting" },
    body: {
      ja: "スーパー、人材派遣会社などの現場業務をヒアリング。手作業、属人化、情報連携のボトルネックを整理し、業種ごとの特性を踏まえた標準化・効率化と現場定着を支援。",
      en: "Interviewed operational teams across industries including retail and staffing, identified manual work, knowledge concentration and information gaps, and designed practical improvements suited to each workplace.",
    },
    tags: ["Current-state Analysis", "Process Design", "Operational Adoption"],
  },
  aiDx: {
    type: { ja: "AI / DX", en: "AI / DX" },
    title: { ja: "生成AI・DX支援 / 業務自動化", en: "Generative AI, DX & Automation" },
    body: {
      ja: "業務ヒアリング、BPR、暗黙知の可視化、業務マニュアル整備、AIボット実装、帳票自動整理まで対応。課題定義から実装・運用設計まで一貫して行い、日次業務の自動化、エラー削減、運用標準化を支援。",
      en: "Supported business interviews, BPR, knowledge capture, documentation, AI bot implementation and automated document processing—from problem definition through implementation and operational design.",
    },
    tags: ["Google Sites", "Google Apps Script", "Cloud Run", "Dify"],
  },
  chatbot: {
    type: { ja: "RAG / AI CHATBOT", en: "RAG / AI CHATBOT" },
    title: { ja: "ハイブリッド型AIチャットボット", en: "Hybrid AI Chatbot" },
    body: {
      ja: "条件分岐とAIを組み合わせたチャットボットを構築。月額SaaS型から自社運用型へ刷新。入力分類と適切な導線案内を実装し、成約率約4割（クライアント報告値）。",
      en: "Built a hybrid chatbot combining rule-based routing and AI. Replaced a monthly SaaS setup with a self-managed system and implemented input classification and appropriate guidance. The conversion rate was approximately 40% (client-reported).",
    },
    topBody: {
      ja: "条件分岐とAIを組み合わせたチャットボットを構築。月額SaaS型から、サーバー費月額5ドル＋API実費を中心とする自社運用型へ刷新。入力分類と適切な導線案内を実装し、1日30件超の問い合わせに対応、成約率約4割（クライアント報告値）。",
      en: "Built a hybrid chatbot combining rule-based routing and AI. Replaced a monthly SaaS setup with a self-managed system centered on a $5/month server plus API usage. It handled over 30 inquiries per day, with an approximately 40% conversion rate (client-reported).",
    },
    tags: ["Python", "Vercel", "Google Sheets", "LLM API"],
  },
  enablement: {
    type: { ja: "内製化支援", en: "In-house Enablement" },
    title: { ja: "業務改善・内製化支援", en: "Process Improvement & Enablement" },
    body: {
      ja: "GASによるデータ転記自動化、ニュースレター制作の内製化、AI原稿制作フローを構築。外注費年間約60万円の削減に加え、作業工数とヒューマンエラーの削減を支援。",
      en: "Built data-transfer automation with GAS, an in-house newsletter workflow and an AI-assisted drafting process—reducing approximately ¥600,000 in annual outsourcing costs as well as manual effort and errors.",
    },
    tags: ["Google Apps Script", "Dify", "ChatGPT", "Canva"],
  },
  transcription: {
    type: { ja: "PUBLIC PROJECT", en: "PUBLIC PROJECT" },
    title: { ja: "音声文字起こしWebアプリ", en: "Transcription Web App" },
    // 作った理由。/lab と /en/lab だけに出す。
    reason: {
      ja: "既存のSaaSは費用が高く、録音が残り続けることにも不安がありました。そこで自分で管理できるものを作りました。",
      en: "Existing SaaS options were expensive, and I was also uneasy about recordings being kept indefinitely. So I built one that I could manage myself.",
    },
    body: {
      ja: "文字起こし、話者分離、AI要約、決定事項・タスク抽出を統合。FastAPI、非同期処理、WebSocketを使用。",
      en: "A web app combining transcription, speaker diarization, AI summaries, decisions and task extraction using FastAPI, asynchronous processing and WebSocket.",
    },
    tags: ["FastAPI", "WebSocket", "AI Summary", "Speaker Diarization"],
  },
  toybox: {
    type: { ja: "PUBLIC PROJECT", en: "PUBLIC PROJECT" },
    title: { ja: "トイボックスアドベンチャー", en: "Toybox Adventure" },
    // 作った理由。/lab と /en/lab だけに出す。
    reason: {
      ja: "小学生の息子が遊べるように作りました。",
      en: "I made this so that my son, who is in elementary school, could play it.",
    },
    body: {
      ja: "カラフルなおもちゃの世界を冒険するオリジナルWeb 3D FPS。全3ステージの探索、迫りくる敵とボス、さむらいとカタナ、高速列車シューティング、4段階の難易度、ステージ別の音楽、スマホ・タブレットのジェスチャー操作を実装。",
      en: "An original Web 3D FPS set in a colorful toy world, with three exploration stages, relentless enemies and bosses, a samurai and katana, high-speed rail shooting, four difficulty levels, stage-specific music and smartphone/tablet gesture controls.",
    },
    tags: ["TypeScript", "Three.js", "WebGL", "Web Audio", "Mobile UX"],
    url: "https://masanari-ryu.github.io/toybox-adventure/adventure/",
    playUrl: "https://masanari-ryu.github.io/toybox-adventure/",
  },
  chocotto: {
    type: { ja: "PUBLIC PROJECT", en: "PUBLIC PROJECT" },
    title: { ja: "ちょこっとチャット", en: "Chocotto Chat" },
    // 作った理由。/lab と /en/lab だけに出す。
    reason: {
      ja: "使う前のアカウント登録が面倒でした。匿名のまま、すぐ話し始められることを優先しました。",
      en: "Registering an account before use was a hassle. I prioritized being able to start talking right away while staying anonymous.",
    },
    body: {
      ja: "アカウント不要のWebチャット。招待URL、QRコード入室、端末間ファイル送受信を実装。",
      en: "Account-free web chat with invitation links, QR-code entry and file transfer between devices.",
    },
    tags: ["Web Chat", "QR Code", "File Transfer"],
    url: "https://chocotto.chat/",
  },
};

const trainingCases = {
  claudeTraining: {
    title: { ja: "大手シンクタンク向けClaude Code研修", en: "Claude Code Training for a Major Think Tank" },
    body: {
      ja: "大手シンクタンクのエンジニア約80名を対象とした3日間の研修に講師として参画。AI駆動開発の基本操作、実装・テスト演習、技術的な質問対応を担当。",
      en: "Participated as an instructor in a 3-day program for approximately 80 engineers at a major think tank, covering the basics of AI-driven development, implementation and testing exercises, and technical Q&A.",
    },
  },
  infraTraining: {
    title: { ja: "大手企業向けITインフラ研修", en: "Enterprise IT Infrastructure Training" },
    body: {
      ja: "受講者約250名規模の研修。オンラインで巡回しながら質問対応と議論支援を実施。",
      en: "An IT infrastructure program for approximately 250 participants, with online facilitation, Q&A and discussion support.",
    },
    topBody: {
      ja: "受講者約250名規模。6グループ・約30名を担当し、オンラインで巡回しながら質問対応と議論支援を実施。",
      en: "A program for approximately 250 participants. Supported six groups totaling around 30 participants through online facilitation, Q&A and discussion support.",
    },
  },
  difyTraining: {
    title: { ja: "AIアプリ作成のハンズオン研修", en: "Hands-on AI App Workshop" },
    body: {
      ja: "環境アクセスのトラブルに対し、代替手順やアカウント作成方法を案内し、受講者全員が演習を最後まで完了できるよう支援。",
      en: "Supported a hands-on program on building AI apps, resolving access issues with alternative procedures and account guidance so every participant completed the exercise.",
    },
  },
  hqTraining: {
    title: { ja: "本部運営社員向けAI活用研修", en: "AI Enablement for Headquarters Teams" },
    body: {
      ja: "AI動向、情報収集、Gemini、実践ワーク、AIアプリ作成のワークショップを業務活用の観点から解説。",
      en: "Covered AI trends, research workflows, Gemini, practical exercises and an AI app workshop from a business-use perspective.",
    },
  },
  smeTraining: {
    title: { ja: "中小企業向けAI研修", en: "AI Training for SMEs" },
    body: {
      ja: "製造業・訪問看護事業者などを対象に、課題抽出、研修設計、教材作成、登壇、Q&Aまで一貫して対応。",
      en: "End-to-end support for manufacturers, home-visit nursing providers and other SMEs—from needs analysis and program design to materials, delivery and Q&A.",
    },
  },
};

const caseIndex = {
  ja: {
    path: "/cases",
    title: "導入事例・実績 | 劉 政成",
    h1: "導入事例・実績",
    description: "生成AI・DX導入支援、業務改革（BPR）、AIチャットボット開発、法人研修の実績を事例としてまとめています。",
  },
  en: {
    path: "/en/cases",
    title: "Case Studies | Masanari Ryu",
    h1: "Case Studies",
    description: "Case studies in generative AI and digital transformation (DX) adoption, business process redesign (BPR), AI chatbot development and corporate training.",
  },
};

const caseStudies = {
  "manual-redesign": {
    serviceSlug: "bpr",
    ja: {
      path: "/cases/manual-redesign",
      title: "事例｜資本金5億円規模の企業の全社業務マニュアル再設計 | 劉 政成",
      h1: "業務構造・マニュアル再設計",
      description: "資本金5億円規模の企業で、複数部門の業務・承認フロー・関連資料を整理し、利用者視点で情報階層と導線を再設計。社内ウェブページとしての実装と、マニュアルを参照するRAGチャットボットの構築まで行った事例。",
      overview: "資本金5億円規模の企業における全社業務マニュアル再設計。構造案の設計から、社内ウェブページとしての実装、マニュアルを参照するRAGチャットボットの構築まで行いました。",
      challenge: "複数部門にまたがる業務、承認フロー、関連資料を整理し、利用者が必要な情報へたどり着きやすい構造にする必要がありました。",
      difficulty: "一番時間をかけたのは、開発ではなくヒアリングです。社内では当たり前に使われる用語や概念ほど、説明されないまま話が進みます。例外的な処理も多く、文書に残っていない判断がありました。",
      approach: "基準を「新人が読んで分かるか」に置きました。独自の用語を一つずつ確認し、例外も含めて言葉にする協議を重ねました。先に知識を整理したことで、RAGの開発は進めやすくなりました。",
      scope: "要求差分の整理、関係者との合意形成、モック・構造案への落とし込み、社内ウェブページとしての実装、RAGチャットボットの構築を担当しました。",
      technologies: ["Business Analysis", "BPR", "Information Architecture", "Stakeholder Coordination", "RAG"],
      result: "構造案が採用され、全社業務マニュアルを社内ウェブページとして実装しました。その内容を参照するRAGチャットボットも構築しました。",
    },
    en: {
      path: "/en/cases/manual-redesign",
      title: "Case Study | Company-wide Business Manual Redesign | Masanari Ryu",
      h1: "Business Process & Documentation Redesign",
      description: "A case study on reorganizing workflows, approval processes and related materials across multiple departments at a company with approximately ¥500 million in capital and redesigning the information hierarchy and navigation from the user's perspective, through to implementation as an internal website and a RAG chatbot that refers to the manual.",
      overview: "A company-wide business manual redesign for a company with approximately ¥500 million in capital. I took it from designing the proposed structure through implementation as an internal website to building a RAG chatbot that refers to the manual.",
      challenge: "The organization needed to structure cross-department workflows, approval processes and related materials so users could reach the information they needed more easily.",
      difficulty: "What took the most time was not development but the interviews. The more a term or concept is taken for granted inside a company, the more the conversation moves on without it being explained. There were also many exceptional procedures, and some decisions had not been documented.",
      approach: "I set the standard as whether a new employee could read the manual and understand it. I checked company-specific terms one by one and held repeated discussions to put them into words, including the exceptions. Organizing the knowledge first made the RAG development easier to move forward.",
      scope: "Responsible for organizing requirement differences, aligning stakeholders, translating the agreed direction into mockups and structural proposals, implementing the manual as an internal website, and building the RAG chatbot.",
      technologies: ["Business Analysis", "BPR", "Information Architecture", "Stakeholder Coordination", "RAG"],
      result: "The proposed structure was adopted, and I implemented the company-wide business manual as an internal website. I also built a RAG chatbot that refers to its content.",
    },
  },
  "ai-chatbot": {
    serviceSlug: "poc",
    additionalServiceSlugs: ["rag"],
    ja: {
      path: "/cases/ai-chatbot",
      title: "事例｜ハイブリッド型AIチャットボット構築 | 劉 政成",
      h1: "ハイブリッド型AIチャットボット",
      description: "条件分岐とAIを組み合わせたチャットボットを構築し、月額SaaS型から自社運用型へ刷新。1日30件超の問い合わせに対応した事例。",
      overview: "条件分岐とAIを組み合わせたチャットボットを構築。月額SaaS型から自社運用型へ刷新しました。",
      challenge: "問い合わせ内容を分類し、利用者を適切な導線へ案内できる仕組みと、自社で運用できる構成が必要でした。",
      scope: "入力分類、条件分岐、AIによる応答、導線案内を設計・実装し、自社運用型の構成へ移行しました。",
      technologies: ["Python", "Vercel", "Google Sheets", "Google Apps Script（GAS）", "LLM API", "LINE連携", "Dify（初期PoC）", "RAG", "Markdown"],
      result: "サーバー費月額5ドル＋API実費を中心とする自社運用型へ刷新。1日30件超の問い合わせに対応し、そこから1日5件程度の相談につながりました。成約率は約4割です（2026年初め頃、クライアントからの報告値）。主に検索サイトからの流入でした。",
    },
    en: {
      path: "/en/cases/ai-chatbot",
      title: "Case Study | Hybrid AI Chatbot Development | Masanari Ryu",
      h1: "Hybrid AI Chatbot",
      description: "A case study on building a chatbot that combines rule-based branching and AI, replacing a monthly SaaS model with in-house operation and handling over 30 inquiries per day.",
      overview: "Built a chatbot combining rule-based branching and AI. The system was moved from a monthly SaaS model to in-house operation.",
      challenge: "The project needed a way to classify inquiries, guide users to the appropriate path and support operation within the organization.",
      scope: "Designed and implemented input classification, conditional routing, AI responses and user guidance, then migrated the system to a self-managed architecture.",
      technologies: ["Python", "Vercel", "Google Sheets", "Google Apps Script (GAS)", "LLM API", "LINE integration", "Dify (early PoC)", "RAG", "Markdown"],
      result: "I replaced the SaaS setup with a self-managed system centered on a $5 monthly server cost plus API usage. It handled over 30 inquiries per day, which led to around five consultations per day. The conversion rate was approximately 40% (as reported by the client around early 2026). Traffic came mainly from search sites.",
    },
  },
  "internal-enablement": {
    serviceSlug: "bpr",
    additionalServiceSlugs: ["gas"],
    ja: {
      path: "/cases/internal-enablement",
      title: "事例｜業務改善・内製化支援 | 劉 政成",
      h1: "業務改善・内製化支援",
      description: "GASによるデータ転記自動化とAI原稿制作フローの構築により、外注費と作業工数を削減した事例。",
      overview: "GASによるデータ転記自動化、ニュースレター制作の内製化、AI原稿制作フローを構築しました。",
      challenge: "データ転記や原稿制作にかかる作業工数とヒューマンエラーを減らし、外注していた制作業務を内製化する必要がありました。",
      scope: "GASによるデータ転記自動化と、Dify・ChatGPT・Canvaを組み合わせた原稿制作フローの構築を担当しました。",
      technologies: ["Google Apps Script", "Dify", "ChatGPT", "Canva"],
      result: "外注費年間約60万円の削減に加え、作業工数とヒューマンエラーの削減を支援しました。",
    },
    en: {
      path: "/en/cases/internal-enablement",
      title: "Case Study | Process Improvement & Internal Enablement | Masanari Ryu",
      h1: "Process Improvement & Internal Enablement",
      description: "A case study on reducing outsourcing costs and manual effort through GAS-based data transfer automation and an AI-assisted drafting workflow.",
      overview: "Built GAS-based data transfer automation, an in-house newsletter production process and an AI-assisted drafting workflow.",
      challenge: "The organization needed to reduce manual effort and human error in data transfer and drafting while bringing outsourced production work in-house.",
      scope: "Implemented data transfer automation with GAS and built a drafting workflow combining Dify, ChatGPT and Canva.",
      technologies: ["Google Apps Script", "Dify", "ChatGPT", "Canva"],
      result: "Reduced approximately ¥600,000 in annual outsourcing costs while also reducing manual effort and human error.",
    },
  },
  "corporate-training": {
    serviceSlug: "training",
    ja: {
      path: "/cases/corporate-training",
      title: "事例｜大手企業向けITインフラ研修（約250名規模） | 劉 政成",
      h1: "大手企業向けITインフラ研修",
      description: "受講者約250名規模のITインフラ研修で6グループ・約30名を担当。オンラインで巡回しながら質問対応と議論支援を実施した事例。",
      overview: "受講者約250名規模の大手企業向けITインフラ研修。6グループ・約30名を担当しました。",
      challenge: "オンライン研修で受講者の進行状況を確認しながら、質問対応とグループ内の議論を支援する必要がありました。",
      scope: "担当グループをオンラインで巡回し、質問対応と議論支援を実施しました。",
      technologies: ["IT Infrastructure", "Online Training", "Facilitation", "Q&A"],
      result: "受講後アンケート（5つ星評価）で星4以上を付けた人の割合は、担当グループで90〜98%でした。",
    },
    en: {
      path: "/en/cases/corporate-training",
      title: "Case Study | Enterprise IT Infrastructure Training | Masanari Ryu",
      h1: "Enterprise IT Infrastructure Training",
      description: "A case study on an IT infrastructure program for approximately 250 participants, supporting six groups totaling around 30 people through online Q&A and discussion facilitation.",
      overview: "An enterprise IT infrastructure program for approximately 250 participants. Responsible for six groups totaling around 30 participants.",
      challenge: "The online program required close monitoring of participant progress together with timely Q&A and support for group discussions.",
      scope: "Moved between assigned online groups to answer questions and facilitate discussion.",
      technologies: ["IT Infrastructure", "Online Training", "Facilitation", "Q&A"],
      result: "In the post-training survey (five-star rating), the share of people who gave four stars or more was 90–98% in the groups I supported.",
    },
  },
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function jsonLd(value) {
  return JSON.stringify(value, null, 2).replaceAll("</", "<\\/");
}

function localizedPath(lang, slug = "") {
  if (!slug) return lang === "ja" ? "/" : "/en/";
  return lang === "ja" ? `/services/${slug}` : `/en/services/${slug}`;
}

function topStructuredData(lang) {
  const ja = lang === "ja";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${origin}/#person`,
        name: ja ? "劉 政成" : "Masanari Ryu",
        ...(ja ? { alternateName: "Masanari Ryu" } : {}),
        url: `${origin}/`,
        inLanguage: lang,
        jobTitle: ja
          ? ["生成AI・DXコンサルタント", "法人研修講師"]
          : ["Generative AI & DX Consultant", "Corporate Trainer"],
        knowsAbout: ja
          ? ["生成AI", "DXコンサルティング", "業務改革・BPR", "業務自動化", "AIソリューション開発", "RAG", "法人向けAI研修"]
          : ["Generative AI", "DX Consulting", "Business Process Redesign", "Workflow Automation", "AI Solution Development", "RAG", "Corporate AI Training"],
        owns: { "@id": "https://chocotto.chat/#app" },
        sameAs: [
          "https://github.com/masanari-ryu",
          "https://www.linkedin.com/in/%E6%94%BF%E6%88%90-%E5%8A%89-b2b375365",
          "https://note.com/ryuj1126",
          "https://www.lancers.jp/profile/RyuMasanari",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: `${origin}/`,
        name: ja
          ? "劉 政成 | 生成AI・DXコンサルタント / 法人研修講師"
          : "Masanari Ryu | Generative AI & DX Consultant / Corporate Trainer",
        inLanguage: lang,
        publisher: { "@id": `${origin}/#person` },
      },
      {
        "@type": "WebApplication",
        "@id": "https://chocotto.chat/#app",
        name: ja ? "ちょこっとチャット" : "Chocotto Chat",
        url: "https://chocotto.chat/",
        description: ja
          ? "アカウント登録・ログイン不要の無料インスタントチャットアプリ。URLを共有するだけで会話を開始でき、画像・動画・位置情報の送信に対応。メッセージは14日で自動削除されます。"
          : "A free instant chat application requiring no registration or login. Start a conversation by sharing a URL, with support for images, video and location sharing.",
        applicationCategory: "CommunicationApplication",
        operatingSystem: "Web",
        inLanguage: lang,
        author: { "@id": `${origin}/#person` },
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${origin}/#business`,
        name: ja
          ? "劉 政成 | 生成AI・DXコンサルティング / 法人研修"
          : "Masanari Ryu | Generative AI & DX Consulting / Corporate Training",
        url: ja ? `${origin}/` : `${origin}/en/`,
        inLanguage: lang,
        founder: { "@id": `${origin}/#person` },
        provider: { "@id": `${origin}/#person` },
        areaServed: { "@type": "Country", name: ja ? "日本" : "Japan" },
        availableLanguage: ["ja", "en"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: ja ? "提供サービス" : "Services",
          itemListElement: Object.keys(pages).map((slug) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: pages[slug][lang].h1,
              url: `${origin}${pages[slug][lang].path}`,
              description: pages[slug][lang].description,
            },
          })),
        },
      },
    ],
  };
}

function serviceStructuredData(slug, lang) {
  const record = serviceRecord(slug);
  const page = record[lang];
  const ja = lang === "ja";
  const homePath = localizedPath(lang);
  const parentSlug = record.parentSlug;
  const parent = parentSlug ? pages[parentSlug][lang] : null;
  const itemListElement = [
    { "@type": "ListItem", position: 1, name: ja ? "トップ" : "Home", item: `${origin}${homePath}` },
    { "@type": "ListItem", position: 2, name: ja ? "サービス" : "Services", item: `${origin}${homePath}#services` },
  ];
  if (parent) {
    itemListElement.push({ "@type": "ListItem", position: 3, name: parent.h1, item: `${origin}${parent.path}` });
  }
  itemListElement.push({ "@type": "ListItem", position: itemListElement.length + 1, name: page.h1, item: `${origin}${page.path}` });
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        inLanguage: lang,
        itemListElement,
      },
      {
        "@type": "Service",
        "@id": `${origin}${page.path}#service`,
        name: page.h1,
        url: `${origin}${page.path}`,
        description: page.description,
        inLanguage: lang,
        provider: { "@id": `${origin}/#person` },
        areaServed: { "@type": "Country", name: ja ? "日本" : "Japan" },
      },
    ],
  };
}

function caseStructuredData(slug, lang) {
  const ja = lang === "ja";
  const indexPage = caseIndex[lang];
  const page = slug ? caseStudies[slug][lang] : indexPage;
  const homePath = localizedPath(lang);
  const itemListElement = [
    { "@type": "ListItem", position: 1, name: ja ? "トップ" : "Home", item: `${origin}${homePath}` },
    { "@type": "ListItem", position: 2, name: ja ? "実績" : "Case Studies", item: `${origin}${indexPage.path}` },
  ];
  if (slug) {
    itemListElement.push({ "@type": "ListItem", position: 3, name: page.h1, item: `${origin}${page.path}` });
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        inLanguage: lang,
        itemListElement,
      },
    ],
  };
}

function head({ lang, path, pairPath, title, description, structuredData, omitHreflang = false, notFound = false }) {
  const ja = lang === "ja";
  const jaPath = ja ? path : pairPath;
  const enPath = ja ? pairPath : path;
  const canonical = `${origin}${path}`;
  const hreflangLinks = omitHreflang ? "" : `
  <link rel="alternate" hreflang="ja" href="${origin}${jaPath}">
  <link rel="alternate" hreflang="en" href="${origin}${enPath}">
  <link rel="alternate" hreflang="x-default" href="${origin}${jaPath}">`;
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0a2443">
  <meta name="google-site-verification" content="4KcB3y0_J74COBG1DZQkMwZ86nmtE7ghmLaMiTCfM9k">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="author" content="${ja ? "劉 政成 / Masanari Ryu" : "Masanari Ryu"}">
  <meta name="robots" content="${notFound ? "noindex" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">${notFound ? "" : `
  <link rel="canonical" href="${canonical}">${hreflangLinks}`}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${ja ? "ja_JP" : "en_US"}">
  <meta property="og:locale:alternate" content="${ja ? "en_US" : "ja_JP"}">
  <meta property="og:site_name" content="Masanari Ryu | AI / DX Consultant">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
${notFound ? "" : `  <meta property="og:url" content="${canonical}">
`}  <meta property="og:image" content="${origin}/og-main.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${ja ? "劉 政成 | 生成AI・DXコンサルタント" : "Masanari Ryu | Generative AI &amp; DX Consultant"}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${origin}/og-main.png">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230a2443'/%3E%3Cpath d='M15 18h10l7 12 7-12h10L36 39v9h-8v-9z' fill='%234fa8f5'/%3E%3C/svg%3E">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/image-styles.css">
${notFound ? "" : `  <script type="application/ld+json">
${jsonLd(structuredData)}
  </script>
`}</head>`;
}

function header(lang, path, pairPath) {
  const ja = lang === "ja";
  const home = localizedPath(lang);
  const casesPath = caseIndex[lang].path;
  const jaHref = ja ? path : pairPath;
  const enHref = ja ? pairPath : path;
  return `<body>
  <a class="skip-link" href="#main">${ja ? "本文へ移動" : "Skip to content"}</a>
  <header class="site-header" id="top">
    <div class="header-inner">
      <a href="${home}" class="brand" aria-label="Masanari Ryu home"><span class="brand-copy"><strong>${ja ? "劉 政成" : "Masanari Ryu"}</strong><small>AI / DX CONSULTANT</small></span></a>
      <nav class="desktop-nav" aria-label="${ja ? "メインナビゲーション" : "Primary navigation"}"><a href="${home}#services">SERVICES</a><a href="${casesPath}">${ja ? "実績" : "CASE STUDIES"}</a><a href="${ja ? "/lab" : "/en/lab"}">LAB</a><a href="${home}#training">TRAINING</a><a href="${home}#about">ABOUT</a><a href="${home}#skills">SKILLS</a><a href="${ja ? "/pricing" : "/en/pricing"}">${ja ? "料金" : "PRICING"}</a><a href="${home}#contact">CONTACT</a></nav>
      <div class="header-actions"><nav class="language-switch" aria-label="Language"><a href="${jaHref}"${ja ? ' class="active" aria-current="page"' : ""}>JP</a><span>/</span><a href="${enHref}"${ja ? "" : ' class="active" aria-current="page"'}>EN</a></nav><button class="menu-button" type="button" aria-controls="mobile-nav" aria-expanded="false"><span class="sr-only">Menu</span><i></i><i></i><i></i></button></div>
    </div>
    <nav class="mobile-nav" id="mobile-nav" aria-label="${ja ? "モバイルナビゲーション" : "Mobile navigation"}"><a href="${home}#services">SERVICES</a><a href="${casesPath}">${ja ? "実績" : "CASE STUDIES"}</a><a href="${ja ? "/lab" : "/en/lab"}">LAB</a><a href="${home}#training">TRAINING</a><a href="${home}#about">ABOUT</a><a href="${home}#skills">SKILLS</a><a href="${ja ? "/pricing" : "/en/pricing"}">${ja ? "料金" : "PRICING"}</a><a href="${home}#contact">CONTACT</a><a href="/secret">SECRET PAGE</a></nav>
  </header>`;
}

function footer(lang) {
  const ja = lang === "ja";
  const home = localizedPath(lang);
  return `  <footer class="site-footer"><div class="container footer-inner"><a href="${home}" class="brand footer-brand"><span class="brand-copy"><strong>${ja ? "劉 政成" : "Masanari Ryu"}</strong><small>AI / DX CONSULTANT</small></span></a><p>© Masanari Ryu</p><a href="${privacyPolicy[lang].path}" class="footer-privacy">${ja ? "プライバシーポリシー" : "Privacy Policy"}</a><a href="#top" class="footer-top">${ja ? "トップへ" : "Back to top"} ↑</a></div></footer>
  <button class="back-to-top" type="button" aria-label="Back to top">↑</button>
  <script src="/script.js"></script>
</body>
</html>
`;
}

// 日本語版の図。diagrams/*.mmd から scripts/render-diagrams.py で生成した SVG を表示する。
const diagrams = {
  training: { caption: "研修の進め方（概念図）", alt: "対象部署、受講者の経験、使用できるツールを事前に確認し、業務に近い題材と時間配分を調整したうえで、講義、講師によるデモ、手順に沿った演習、Q&amp;Aの順に進める流れ" },
  dify: { caption: "導入支援の進め方（概念図）", alt: "現場の業務をヒアリングし、AIに任せる業務と人が判断する業務を切り分け、チャットボットやワークフロー、RAGを構築し、操作研修と引き継ぎを行う流れ" },
  "claude-code-training": { caption: "Claude Code研修の進め方（概念図）", alt: "使えるツールやネットワーク制約、コードを外部に出せる範囲などの環境と社内ルールを確認したうえで、講義、既存コードを使ったデモ、手順に沿ったハンズオン、業務に近い題材での演習、Q&amp;Aの順に進める流れ" },
  consulting: { caption: "支援の進め方（概念図）", alt: "現場ヒアリング、業務の整理、優先順位付けで現状をつかみ、範囲を絞って検証する。運用に合えば導入・運用設計へ進み、合わなければ改善案を見直して再検証する。その後、研修とルール整備、利用状況の確認を経て社内での内製化を目指す流れ" },
  bpr: { caption: "業務改善の前後（概念図）", alt: "改善前はメール、電話、FAXの注文が担当者別のExcelや紙に分かれ、転記、手入力、差し戻し、聞き直しが行き交う状態。改善後は受付を共通フォームにまとめ、受注台帳への入力は一度、金額・品番・重複を自動でチェックし、例外だけを担当者が判断して基幹システムへ登録する流れ" },
  poc: { caption: "PoCの進め方と判断（概念図）", alt: "検証項目と合格条件を決め、範囲を絞って最小構成を試作し、実際の質問で回答の精度と根拠を確認する。合格条件を満たせば導入へ進み、満たさない場合は、直して再検証するか見送るかを判断する流れ" },
  n8n: { caption: "ルール・AI・人の分担（概念図）", alt: "メールやフォームで届いた依頼のうち、手順が決まった作業はルールで処理する。それ以外でAIに任せられるものはAIが分類・要約・下書きをして人が確認し、任せられないものや例外は人が判断する。いずれも最後に記録して完了する流れ" },
  gas: { caption: "Google Workspaceのデータ連携（概念図）", alt: "Googleフォームで受け付けた申請をスプレッドシートに記録し、Google Apps Scriptが転記・集計・帳票作成を行う。集計シートの更新、ドライブへの帳票保存、Gmailでの担当者への通知につながる流れ" },
  rag: { caption: "RAGの基本構成（概念図）", alt: "事前準備として社内文書から対象を選び、見出しごとに分割して検索用データにする。利用時は社員の質問に関連する箇所を検索し、根拠があれば生成AIが回答と出典を示し、なければ担当者へ引き継いで文書を補う流れ" },
  "manual-redesign": { caption: "この事例で担当した再設計と実装（概念図）", alt: "複数部門の業務、承認フロー、関連資料を対象に、要求差分の整理、関係者との合意形成、モック・構造案への落とし込みを担当し、利用者視点で情報階層と導線を再設計して、全社業務マニュアルの構造案としてまとめ、社内ウェブページとして実装し、RAGチャットボットを構築したことを示す概念図" },
  "ai-chatbot": { caption: "この事例の処理構成（概念図）", alt: "利用者の問い合わせを分類し、条件分岐によって条件に応じた応答とAIによる応答を使い分け、適切な導線へ案内することを示す概念図" },
  "internal-enablement": { caption: "この事例の自動化と内製化（概念図）", alt: "データ転記を Google Apps Script で自動化して作業工数とヒューマンエラーを減らし、Dify・ChatGPT によるAI原稿制作と Canva によるニュースレター制作を内製化したことを示す概念図" },
};
const diagramsEn = {
  "training": { caption: "How a training program proceeds (concept diagram)", alt: "Departments, participants' experience and available tools are confirmed in advance, and the material and time allocation are adjusted. The session then moves through a lecture, a demonstration by the instructor, guided exercises and Q&amp;A" },
  "dify": { caption: "How an implementation project proceeds (concept diagram)", alt: "Business interviews come first, then the work for AI is separated from the decisions people keep. Chatbots, workflows and RAG are built, followed by operation training and handover" },
  "claude-code-training": { caption: "How Claude Code training proceeds (concept diagram)", alt: "The environment and internal rules are confirmed first, including available tools, network restrictions and how far code may leave the company. The session then moves through a lecture, a demonstration with existing code, step-by-step hands-on work, exercises close to real work and Q&amp;A" },
  "consulting": { caption: "How an engagement proceeds (concept diagram)", alt: "Interviews, workflow review and prioritization establish the current state, followed by a test with a limited scope. If it fits real operations, the project moves to rollout and operational design; if not, the plan is revised and tested again. Training, rules and usage reviews then lead to in-house operation" },
  "bpr": { caption: "Before and after improvement (concept diagram)", alt: "Before: orders by email, phone and fax are scattered across personal spreadsheets and paper, with copying, manual entry, returns and repeated questions. After: orders arrive through one shared form, are entered once in an order ledger and checked automatically for amount, part number and duplicates; staff decide only on exceptions before registration in the core system" },
  "poc": { caption: "How a PoC proceeds and is judged (concept diagram)", alt: "Define test items and pass criteria, narrow the scope, build a minimal prototype and check accuracy and sources with real questions. If the criteria are met, move to rollout; if not, decide whether to fix and retest or to stop" },
  "n8n": { caption: "Dividing work between rules, AI and people (concept diagram)", alt: "Among requests arriving by email or form, work with fixed steps is handled by rules. Of the rest, what AI can handle is classified, summarized or drafted by AI and checked by a person, while exceptions are decided by people. Everything ends by being recorded" },
  "gas": { caption: "Data flow in Google Workspace (concept diagram)", alt: "Requests received in Google Forms are recorded in Google Sheets, and Google Apps Script handles data transfer, aggregation and document creation, leading to updated summary sheets, documents saved in Drive and Gmail notifications to the person in charge" },
  "rag": { caption: "Basic structure of RAG (concept diagram)", alt: "Preparation: relevant internal documents are selected, split by heading and turned into a search index. In use: passages related to an employee's question are retrieved; if there is evidence, generative AI answers and shows its source, and if not, the question goes to a person and the documents are updated" },
  "manual-redesign": { caption: "Redesign and implementation in this case (concept diagram)", alt: "Covering workflows, approval processes and related materials across departments, the work included organizing requirement differences, aligning stakeholders and creating mockups and structural proposals, then redesigning the information hierarchy and navigation from the user's perspective into a structure for the company-wide manual, followed by implementation as an internal website and building a RAG chatbot" },
  "ai-chatbot": { caption: "How this chatbot processes inquiries (concept diagram)", alt: "User inquiries are classified, and conditional routing selects between rule-based responses and AI responses before guiding users to the appropriate path" },
  "internal-enablement": { caption: "Automation and in-house production in this case (concept diagram)", alt: "Data transfer was automated with Google Apps Script to reduce manual effort and human error, and AI-assisted drafting with Dify and ChatGPT and newsletter production with Canva were brought in-house" },
};
const diagramFiles = new Map();
// 英語版の図は diagrams/en/ から作り、ファイル名は diagram-en-<名前> にする。
for (const [name, file] of Object.keys(diagrams).flatMap((key) => [[key, `${key}.mmd`], [`en-${key}`, `en/${key}.mmd`]])) {
  const source = await readFile(resolve(import.meta.dirname, "..", "diagrams", file), "utf8");
  const digest = createHash("sha256").update(source).digest("hex").slice(0, 12);
  for (const variant of ["wide", "tall"]) {
    const filename = `diagram-${name}-${variant}.svg`;
    const svg = await readFile(resolve(import.meta.dirname, "..", "dist", filename), "utf8");
    if (!svg.startsWith(`<!-- source:${digest} -->`)) throw new Error(`${filename} が古いです。scripts/render-diagrams.py を実行してください。`);
    const [, width, height] = svg.match(/<svg[^>]*?viewBox="\S+ \S+ (\S+) (\S+)"/);
    const version = createHash("sha256").update(svg).digest("hex").slice(0, 8);
    diagramFiles.set(`${name}-${variant}`, { src: `/${filename}?v=${version}`, width: Math.ceil(width), height: Math.ceil(height) });
  }
}

function diagramFigure(name, lang) {
  const ja = lang === "ja";
  const { caption, alt } = (ja ? diagrams : diagramsEn)[name];
  const key = ja ? name : `en-${name}`;
  const wide = diagramFiles.get(`${key}-wide`);
  const tall = diagramFiles.get(`${key}-tall`);
  return `<link rel="stylesheet" href="/diagram.css"><figure class="diagram">
      <div class="diagram-stage" role="group" aria-label="${caption}"><picture><source media="(max-width: 899px)" srcset="${tall.src}" width="${tall.width}" height="${tall.height}"><img src="${wide.src}" width="${wide.width}" height="${wide.height}" alt="${alt}" loading="lazy" decoding="async" draggable="false"></picture></div>
      <div class="diagram-bar"><figcaption>${caption}</figcaption><div class="diagram-controls" role="group" aria-label="${ja ? "図の表示操作" : "Diagram controls"}" hidden><button type="button" data-zoom="out" aria-label="${ja ? "縮小" : "Zoom out"}">−</button><button type="button" data-zoom="in" aria-label="${ja ? "拡大" : "Zoom in"}">＋</button><button type="button" data-zoom="reset">${ja ? "全体表示" : "Fit"}</button></div></div>
    </figure><script src="/diagram.js" defer></script>`;
}

function serviceCards(lang) {
  const ja = lang === "ja";
  const cards = [
    {
      slug: "consulting",
      icon: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="19" cy="19" r="10"/><path d="m26 26 9 9M15 19h8M19 15v8"/><path d="M32 13h7M35.5 9.5v7"/></svg>',
      text: ja
        ? "現場ヒアリング、課題整理、業務分析、現状の業務整理から改善案・導入・運用設計まで支援します。AI導入そのものではなく、実際の業務課題を起点に考えます。"
        : "Support for business analysis, process structuring, AI adoption, transformation planning and operational design. Projects begin with actual business problems and workflows.",
    },
    {
      slug: "bpr",
      icon: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="18" width="10" height="12" rx="2"/><rect x="19" y="8" width="10" height="12" rx="2"/><rect x="34" y="18" width="10" height="12" rx="2"/><path d="M14 24h5v-10M29 14h5v10M19 34h10M24 30v8"/></svg>',
      text: ja
        ? "手作業、属人化、情報分断、重複作業を整理し、業務を標準化・効率化・自動化。必要に応じて実際の業務フローまで実装します。"
        : "Identify bottlenecks, manual work and fragmented workflows, then redesign and automate operations using practical tools and integrations.",
    },
    {
      slug: "poc",
      icon: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="36" height="27" rx="3"/><path d="m18 19-5 4 5 4M30 19l5 4-5 4M26 17l-4 12M18 41h12"/></svg>',
      text: ja
        ? "RAG、AIチャットボット、AIワークフロー、社内業務支援ツールを素早く試作。大規模開発の前に、実際の業務に適しているかを触って確かめます。"
        : "Rapid development of RAG systems, AI assistants, workflow tools and internal applications. Build first, validate with users, then decide how far to scale.",
    },
    {
      slug: "training",
      icon: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12h36v22H6zM18 40h12M24 34v6M14 19h20M14 24h12M14 29h16"/></svg>',
      text: ja
        ? "生成AI、AIコーディング、業務自動化、ITなどの実務型研修。講義、デモ、ハンズオン、演習、Q&Aを組み合わせ、操作しながら学べる場を設計します。"
        : "Practical training on generative AI, workflows, AI-assisted development and IT, combining explanation, demos, hands-on exercises and Q&A.",
    },
  ];
  cards.sort((a, b) => ["consulting", "training", "bpr", "poc"].indexOf(a.slug) - ["consulting", "training", "bpr", "poc"].indexOf(b.slug));
  return cards.map(({ slug, icon, text }) => {
    const page = pages[slug][lang];
    return `<article class="service-card reveal"><span class="card-number">${pages[slug].number}</span><div class="service-icon" aria-hidden="true"><img src="/icon-${slug}-v2.svg" width="64" height="64" alt="" decoding="async"></div><h3>${page.h1}</h3><p>${text}</p><div class="card-tags">${page.tags.map((tag) => `<span>${tag}</span>`).join("")}</div><a class="card-cta" href="${page.path}">${ja ? "詳しく見る" : "View service"} <span aria-hidden="true">→</span></a></article>`;
  }).join("\n        ");
}

function triad(lang) {
  const ja = lang === "ja";
  const data = [
    ["Business", ja ? "業務ヒアリング、課題整理、BPR、業務構造化、標準化、ステークホルダー調整。" : "Business interviews, problem definition, BPR, process structuring, standardization and stakeholder alignment."],
    ["Technology", ja ? "Python、GAS、n8n、Dify、LLM API、RAGによるPoC・自動化・AI活用ロジックの実装。" : "Prototyping and implementation with Python, GAS, n8n, Dify, LLM APIs and RAG."],
    ["Training", ja ? "研修設計、教材作成、登壇、ハンズオン、Q&Aを通じ、利用者が実際に使える状態まで支援。" : "Training design, materials, facilitation, hands-on practice and Q&A to support real-world adoption."],
  ];
  return `<section class="section triad-section"><div class="container"><div class="section-heading compact reveal"><p class="eyebrow">ONE CONTINUOUS APPROACH</p><h2>Consulting × Implementation × Training</h2></div><div class="triad-grid">
      ${data.map(([title, body], index) => `<article class="triad reveal"><span>0${index + 1}</span><h3>${title}</h3><p>${body}</p></article>`).join("\n      ")}
    </div></div></section>`;
}

function projectRow(project, lang, index, useTopBody = false) {
  const body = useTopBody && project.topBody ? project.topBody[lang] : project.body[lang];
  return `<article class="project-row reveal"><div class="project-index">${String(index).padStart(2, "0")}</div><div class="project-main"><p class="project-type">${project.type[lang]}</p><h3>${project.title[lang]}</h3><p>${body}</p></div><div class="project-tags">${project.tags.map((tag) => `<span>${tag}</span>`).join("")}</div></article>`;
}

function projectsSection(lang) {
  const ja = lang === "ja";
  const mainProjects = [projects.manual, projects.chatbot, projects.enablement];
  return `<section class="section projects-section" id="projects"><div class="container">
      <div class="section-heading light reveal"><p class="eyebrow">02 — PROJECTS</p><h2>${ja ? phrases("業務をほどき、｜実装可能な｜形へ。") : "Make complex work<br>clear and actionable."}</h2><p>${ja ? "企業名を伏せて掲載している支援実績です。" : "Selected engagements are anonymized for confidentiality."}</p></div>
      <div class="project-list">
        ${mainProjects.map((project, index) => projectRow(project, lang, index + 1, true)).join("\n        ")}
      </div>
      <div class="projects-index-cta reveal"><a class="button button-on-dark" href="${caseIndex[lang].path}">${ja ? "実績一覧を見る" : "View Case Studies"}<b aria-hidden="true">→</b></a></div>
    </div></section>`;
}

// トップのLAB欄。英語版には、日本語が写っていない画像を使う。説明は /lab の機能説明を短くしたもの。作った理由は /lab だけに載せる。
function labSection(lang) {
  const ja = lang === "ja";
  const items = [
    [projects.transcription, ja ? "文字起こし、話者分離、AI要約、決定事項・タスク抽出を統合したWebアプリ。" : "A web app combining transcription, speaker diarization, AI summaries, and decision and task extraction.",
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>`],
    [projects.chocotto, ja ? "招待URLやQRコードで入室できる、アカウント不要のWebチャット。" : "Account-free web chat with invitation links and QR-code entry.",
      ja ? `<img class="lab-shot" src="/lab-chocotto-chat.png" width="460" height="900" loading="lazy" decoding="async" alt="ちょこっとチャットのトーク画面">`
        : `<img class="lab-shot" src="/lab-chocotto-chat-en.webp" width="460" height="900" loading="lazy" decoding="async" alt="Chocotto Chat conversation screen">`],
    [projects.toybox, ja ? "カラフルなおもちゃの世界を冒険するオリジナルWeb 3D FPS。" : "An original Web 3D FPS set in a colorful toy world.",
      ja ? `<img src="/lab-toybox-logo.webp" width="560" height="261" loading="lazy" decoding="async" alt="トイボックスアドベンチャーのロゴ">`
        : `<img class="lab-play" src="/lab-toybox-play.webp" width="800" height="500" loading="lazy" decoding="async" alt="Toybox Adventure gameplay: aiming a blaster at a toy enemy in a walled courtyard">`],
  ];
  return `<section class="section lab-section" id="lab"><div class="container">
      <div class="section-heading reveal"><p class="eyebrow">03 — LAB</p><h2>${ja ? phrases("個人で制作した｜アプリとゲーム。") : "Independent apps<br>and games."}</h2></div>
      <div class="lab-grid">
        ${items.map(([project, text, media]) => `<article class="lab-card reveal"><div class="lab-media">${media}</div><h3>${project.title[lang]}</h3><p>${text}</p></article>`).join("\n        ")}
      </div>
      <div class="projects-index-cta reveal"><a class="button button-secondary" href="${ja ? "/lab" : "/en/lab"}">${ja ? "個人開発を見る" : "View personal projects"}<b aria-hidden="true">→</b></a></div>
    </div></section>`;
}

function labPage(lang) {
  const ja = lang === "ja";
  const path = ja ? "/lab" : "/en/lab";
  const pairPath = ja ? "/en/lab" : "/lab";
  const title = ja ? "個人開発 | 劉 政成" : "Independent Projects | Masanari Ryu";
  const description = ja ? "個人で制作したアプリやゲームをご紹介します。" : "Independent applications and games.";
  const h = "h3";
  const headingStyle = ` style="font-size:19px;margin:27px 0 10px"`;
  const repo = (name) => `<a href="https://github.com/masanari-ryu/${name}" target="_blank" rel="noopener noreferrer" style="margin-right:16px">GitHub ↗</a>`;
  const shots = `<div style="display:flex;gap:10px;margin-top:20px">${[["chat", ja ? "ちょこっとチャットのトーク画面" : "Chocotto Chat conversation screen"], ["settings", ja ? "ちょこっとチャットのプロフィール設定画面" : "Chocotto Chat profile settings screen"]].map(([name, alt]) => `<img src="/lab-chocotto-${name}${ja ? ".png" : "-en.webp"}" alt="${alt}" width="460" height="900" loading="lazy" style="width:calc(50% - 5px);max-width:150px;height:auto;border-radius:8px">`).join("")}</div>`;
  const structured = { "@context": "https://schema.org", "@type": "CollectionPage", name: title, description, url: `${origin}${path}`, inLanguage: lang };
  return `${head({lang,path,pairPath,title,description,structuredData:structured})}
${header(lang,path,pairPath)}<main id="main" class="service-page-main"><section class="section projects-section"><div class="container"><div class="section-heading light"><p class="eyebrow">LAB / PERSONAL PROJECTS</p><h1>${ja ? "個人開発" : "Independent Projects"}</h1></div>
      <div class="public-projects reveal"><div class="public-intro"><p class="eyebrow">PUBLIC PROJECTS</p><h2 style="font-size:26px;margin:0">${ja ? "公開可能な個人開発" : "Apps and games you can see today"}</h2></div>
        <article><span class="mini-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span><${h}${headingStyle}>${projects.transcription.title[lang]}</${h}><p>${projects.transcription.reason[lang]}</p><p>${projects.transcription.body[lang]}</p>${repo("transcription-app")}</article>
        <article><span class="mini-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h6"/></svg></span><${h}${headingStyle}>${projects.chocotto.title[lang]}</${h}><p>${projects.chocotto.reason[lang]}</p><p>${projects.chocotto.body[lang]}</p><a href="https://chocotto.chat/" target="_blank" rel="noopener noreferrer">${ja ? "ちょこっとチャット" : "Chocotto Chat"} ↗</a>${shots}</article>
        <article>${ja ? `<img src="https://masanari-ryu.github.io/toybox-adventure/assets/toybox-adventure-logo.png" alt="${projects.toybox.title.ja}" width="1836" height="856" loading="lazy" style="display:block;width:220px;max-width:100%;height:auto;margin-bottom:16px">` : `<img src="/lab-toybox-play.webp" alt="Toybox Adventure gameplay screen" width="800" height="500" loading="lazy" style="display:block;width:220px;max-width:100%;height:auto;margin-bottom:16px">`}<${h}${headingStyle}>${projects.toybox.title[lang]}</${h}><p>${projects.toybox.reason[lang]}</p><p>${projects.toybox.body[lang]}</p><a href="${projects.toybox.url}" target="_blank" rel="noopener noreferrer">${ja ? "特設ページ" : "Project website"} ↗</a><a href="${projects.toybox.playUrl}" target="_blank" rel="noopener noreferrer" style="margin-left:16px">${ja ? "ゲームで遊ぶ" : "Play game"} ↗</a><a href="https://github.com/masanari-ryu/toybox-adventure" target="_blank" rel="noopener noreferrer" style="margin-left:16px">GitHub ↗</a></article>
      </div></div></section></main>${footer(lang)}`;
}

function trainingSection(lang) {
  const ja = lang === "ja";
  return `<section class="section training-section" id="training"><div class="container">
      <div class="training-intro reveal"><p class="eyebrow">04 — TRAINING</p><h2>${ja ? phrases("聞くだけで｜終わらない、｜実務型の｜AI研修。") : "Practical AI Training,<br>Not Just Lectures."}</h2><p>${ja ? "生成AIは、説明を聞くだけでは実際の仕事で使えるようにはなりません。業務ケースを想定したデータ、演習、デモ、ハンズオンを組み合わせ、受講者自身がAIを操作しながら学ぶ研修を重視しています。" : "Generative AI is best learned by using it. Programs combine business scenarios, demonstrations, exercises, hands-on practice and Q&A so participants can apply what they learn to real work."}</p></div>
      
      <div class="training-layout"><div class="training-metrics reveal"><div class="metric"><strong>${ja ? "約80<sup>名</sup>" : "~80"}</strong><span>${ja ? "大手シンクタンクのエンジニア向け<br>Claude Code研修（3日間・講師として参画）" : "Engineers in a 3-day Claude Code program<br>(participated as an instructor)"}</span></div><div class="metric"><strong>90–98<sup>%</sup></strong><span>${ja ? "ITインフラ研修の担当グループ満足度" : "Satisfaction in my groups, IT infrastructure training"}</span></div><div class="metric"><strong>96<sup>%</sup></strong><span>${ja ? "AIアプリ作成ハンズオンの満足度" : "Hands-on AI app workshop satisfaction"}</span></div><p class="metric-note">${ja ? "満足度は、受講後アンケート（5つ星評価）で星4以上の割合。90〜98%は約250名規模の研修の担当グループ（約30名）、96%は約40名規模の研修。" : "Satisfaction is the share of ratings of four stars or more in post-training surveys (five-star rating). 90–98% is for the groups I supported (around 30 people) in a program for approximately 250; 96% is for a program for approximately 40."}</p></div>
        <div class="training-cases"><article class="training-case reveal"><span>01</span><h3>${ja ? "エンジニア向けAI駆動開発研修" : "AI-assisted development training"}</h3><p>${ja ? "大手シンクタンクのエンジニア約80名を対象とした3日間のClaude Code研修に講師として参画。AI駆動開発の基本操作、実装・テスト演習、技術的な質問対応を担当。" : "Participated as an instructor in a Claude Code program for approximately 80 engineers, supporting hands-on implementation, testing and technical questions."}</p></article>
          ${Object.entries(trainingCases).filter(([key]) => key !== "claudeTraining").map(([, item]) => item).map((item, index) => `<article class="training-case reveal"><span>0${index + 2}</span><h3>${item.title[lang]}</h3><p>${(item.topBody ?? item.body)[lang]}</p></article>`).join("\n          ")}
        </div>
      </div>
      <div class="topic-cloud reveal" aria-label="Training topics"><span>Generative AI</span><span>ChatGPT</span><span>Claude</span><span>Gemini</span><span>Microsoft 365 Copilot</span><span>Dify</span><span>n8n</span><span>RAG</span><span>AI Agents</span><span>Prompt Design</span><span>AI-assisted Development</span><span>Claude Code</span><span>GitHub Copilot</span><span>Google Apps Script</span><span>Business Automation</span><span>AI Literacy</span><span>LLM</span><span>AI Workflow</span></div>
    </div></section>`;
}

function aboutSection(lang) {
  const ja = lang === "ja";
  const paragraphs = ja
    ? [
        "生成AI・DXコンサルタント、法人研修講師。生成AI・DX領域のコンサルティング、業務改革（BPR）、業務自動化、法人研修を横断して支援しています。",
        "現場ヒアリングや課題整理、業務構造化から、AI / LLMを利用したプロトタイプ実装、関係者との調整、導入後の運用定着まで一貫して担当しています。",
        "提案だけで終わらず、必要であれば自分で実装できること。さらに研修・ハンズオンを通じて、実際の利用者へ展開できることを特徴としています。",
        "生成AI以前にも、現場マネジメント、法人営業、店舗運営などの実務経験があり、現場で実際に仕事をする人の視点を重視しています。",
      ]
    : [
        "I am an AI / DX consultant and corporate trainer working across generative AI, business process transformation, automation and workforce enablement.",
        "My work spans business interviews and process analysis through solution design, prototyping, stakeholder coordination and operational adoption.",
        "Rather than stopping at recommendations, I can implement AI and automation solutions directly and help organizations build the skills required to use them in practice.",
        "My background includes operational management, sales and business operations, providing a practical perspective beyond technology alone.",
      ];
  const timeline = [
    ["2000–2013", ja ? "大手アパレル企業" : "Major Apparel Company", ja ? "販売、店長、複数店舗のエリアマネジメント。年商約5億円規模を管理。" : "Sales, store management and multi-store area management, overseeing operations of approximately ¥500 million in annual revenue."],
    ["2013–2015", ja ? "外資系生命保険会社" : "Global Life Insurance Company", ja ? "法人・個人向け営業。" : "Corporate and individual sales."],
    ["2015–2016", ja ? "飲食店経営" : "Restaurant Management", ja ? "接客、調理、仕入、在庫、衛生、売上、スタッフ管理など店舗経営全般。" : "End-to-end restaurant operations including service, purchasing, inventory, hygiene, sales and staff management."],
    ["2016–2025", ja ? "個人事業" : "Independent Business", ja ? "フードデリバリー業務。累計2万件超。" : "Completed more than 20,000 food-delivery orders."],
    [ja ? "2025–現在" : "2025–Present", "AI / DX Consultant", ja ? "生成AI・DXコンサルティング、法人研修、BPR、業務改善、AI・業務自動化。" : "AI & DX consulting, corporate training, BPR, process improvement and intelligent automation."],
  ];
  return `<section class="section about-section" id="about"><div class="container">
      <div class="about-grid"><div class="about-sticky reveal"><p class="eyebrow">05 — ABOUT</p><h2>${ja ? phrases("業務と技術の｜間をつなぐ。") : "Bridging Business and Technology."}</h2><img class="about-photo" src="/profile-ryu.webp" width="640" height="630" loading="lazy" alt="${ja ? "劉 政成の顔写真" : "Portrait of Masanari Ryu"}"><div class="signature"><strong>${ja ? "劉 政成" : "Masanari Ryu"}</strong><span>AI / DX Consultant<br>&amp; Corporate Trainer</span></div></div>
        <div class="about-body reveal">${paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("")}</div>
      </div>
      <details class="career-details"><summary>${ja ? "これまでの経歴を見る" : "View career history"}</summary><div class="timeline reveal">
        ${timeline.map(([time, title, body], index) => `<article${index === timeline.length - 1 ? ' class="current"' : ""}><time>${time}</time><div><h3>${title}</h3><p>${body}</p></div></article>`).join("\n        ")}
      </div></details>
    </div></section>`;
}

// 日本語の見出しを言葉の切れ目（｜）でだけ折り返す
function phrases(text) {
  return text.split("｜").map((part) => `<span class="phrase">${part}</span>`).join("");
}

// サービスと事例の大見出しの切れ目。見出しの文字は各ページの h1 と同じにする（違うとビルドが止まる）。
const h1Breaks = [
  "AI・DX｜コンサルティング",
  "BPR・｜業務改善・｜自動化",
  "AIソリューション・｜PoC開発",
  "法人向け｜AI・IT研修",
  "Dify｜導入支援・｜Dify研修",
  "エージェントツール｜導入支援・｜業務自動化",
  "Google Apps Script・｜Google Workspace ｜業務効率化",
  "RAG開発・｜社内ナレッジ検索",
  "法人向け｜Claude Code研修",
  "導入事例・｜実績",
  "業務構造・｜マニュアル再設計",
  "ハイブリッド型｜AIチャットボット",
  "業務改善・｜内製化支援",
  "大手企業向け｜ITインフラ研修",
];
const h1BreaksByText = new Map(h1Breaks.map((text) => [text.replaceAll("｜", ""), text]));
function pageHeading(h1, lang) {
  if (lang !== "ja") return h1;
  if (!h1BreaksByText.has(h1)) throw new Error(`h1Breaks に「${h1}」の切れ目がありません`);
  return phrases(h1BreaksByText.get(h1)).replaceAll(" </span>", "</span> ");
}

function skillsSection(lang) {
  const ja = lang === "ja";
  const skills = [
    ["Generative AI / LLM", "ChatGPT · Claude · Gemini · Microsoft 365 Copilot · Claude API · LLM API · RAG · AI Agent"],
    ["AI Workflow / Automation", `${ja ? "エージェントツール" : "Agent Tools"} · Google Apps Script · AI + Rule-based Workflow`],
    ["Development", "Python · JavaScript · TypeScript · React · Java · HTML · CSS · API Integration · FastAPI · WebSocket · Asynchronous Processing"],
    ["Cloud / Infrastructure", "AWS · EC2 · S3 · Lambda · API Gateway · Amazon Bedrock · Google Cloud · Cloud Run · Cloud Functions · Vercel · Cloudflare"],
    ["AI Development", "Claude Code · GitHub Copilot · Cursor"],
    ["Training / Content", "Training Design · Corporate Training · Hands-on Workshops · Demonstrations · Q&A · PowerPoint · Canva · e-Learning · Script Writing · Video Editing"],
  ];
  return `<section class="section skills-section" id="skills"><div class="container"><div class="section-heading reveal"><p class="eyebrow">06 — SKILLS</p><h2>${ja ? phrases("課題整理から｜実装、｜教育までを｜横断する。") : "A cross-functional toolkit<br>from analysis to adoption."}</h2></div><div class="skill-grid">
      ${skills.map(([title, body], index) => `<article class="skill-card reveal"><span>0${index + 1}</span><h3>${title}</h3><p>${body}</p></article>`).join("\n      ")}
    </div></div></section>`;
}

function contactSection(lang) {
  const ja = lang === "ja";
  return `<section class="contact-section" id="contact"><div class="container contact-grid">
      <div class="contact-copy reveal"><p class="eyebrow">07 — CONTACT</p><h2>${ja ? phrases("研修・｜AI活用・｜業務改善に｜ついて｜ご相談｜ください。") : "Let's discuss your AI, DX or training project."}</h2><p>${ja ? "企業向けAI研修、生成AI・DX支援、業務改善、業務自動化、PoC開発、研修教材設計などのご相談を受け付けています。まだ具体的な要件が決まっていない段階でも構いません。" : "Available for corporate AI training, AI / DX consulting, business process transformation, automation, prototyping and training program development. Early-stage inquiries are welcome."}</p><div class="contact-note"><span aria-hidden="true">●</span><p><strong>${ja ? "対応領域" : "Available for"}</strong><br>Consulting / Implementation / Training</p></div></div>
      <form class="contact-form reveal" id="contact-form" novalidate><div class="field"><label for="name">${ja ? "氏名<span class=\"field-mark is-required\">必須</span>" : "Name<span class=\"field-mark is-required\">Required</span>"}</label><input id="name" name="name" type="text" autocomplete="name" required></div><div class="field"><label for="company">${ja ? "会社名<span class=\"field-mark\">任意</span>" : "Company<span class=\"field-mark\">Optional</span>"}</label><input id="company" name="company" type="text" autocomplete="organization"></div><div class="field"><label for="email">${ja ? "メールアドレス<span class=\"field-mark is-required\">必須</span>" : "Email<span class=\"field-mark is-required\">Required</span>"}</label><input id="email" name="email" type="email" autocomplete="email" required></div><div class="field"><label for="message">${ja ? "相談内容<span class=\"field-mark is-required\">必須</span>" : "Message<span class=\"field-mark is-required\">Required</span>"}</label><textarea id="message" name="message" rows="6" maxlength="8000" required></textarea></div><button class="button button-primary submit-button" type="submit">${ja ? "送信する" : "Send Message"}<b aria-hidden="true">↗</b></button>${ja ? '<p class="form-note">通常、数営業日以内を目安にご返信いたします。</p><p class="form-note">ご入力内容の取り扱いは、<a href="/privacy">プライバシーポリシー</a>をご確認ください。</p>' : '<p class="form-note">I usually reply within a few business days.</p><p class="form-note">See the <a href="/en/privacy">Privacy Policy</a> for how your information is handled.</p>'}<p class="form-status" aria-live="polite"></p><p class="contact-direct">${ja ? "メールでも受け付けています：" : "Email me directly: "}<a href="mailto:contact@masanari-ryu.com">contact@masanari-ryu.com</a></p></form>
    </div></section>`;
}

function topPage(lang) {
  const ja = lang === "ja";
  const path = localizedPath(lang);
  const pairPath = localizedPath(ja ? "en" : "ja");
  const title = ja
    ? "生成AI・DXコンサル / 法人向けAI研修・AI開発｜劉 政成（Masanari Ryu）"
    : "Generative AI & DX Consulting / Corporate AI Training in Japan | Masanari Ryu";
  const description = ja
    ? "劉 政成（Masanari Ryu）｜生成AI・DX導入支援、法人向けAI研修、業務改革・BPR、業務自動化、AIチャットボット・RAG開発。課題整理から実装・研修・運用定着まで一貫して対応します。"
    : "Masanari Ryu - Generative AI and DX consultant and corporate trainer based in Japan. Business process redesign (BPR), workflow automation, AI chatbot and RAG development, and hands-on corporate AI training.";
  return `${head({ lang, path, pairPath, title, description, structuredData: topStructuredData(lang) })}
${header(lang, path, pairPath)}
  <main id="main">
    <section class="hero" id="home">
      <div class="hero-bg" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <div class="container hero-grid">
        <div class="hero-copy reveal">
          <p class="eyebrow">BUSINESS × TECHNOLOGY × TRAINING</p>
          <h1>${ja ? `複雑な業務を、構造化する。<br><em>${phrases("AIを、｜実装可能な｜解決策に。")}</em>` : "Structure complex work.<br><em>Turn AI into practical solutions.</em>"}</h1>
          <p class="hero-lead">${ja ? "業務の課題整理から、AI・システムの実装、研修による現場への定着まで。一つひとつの課題に合わせて伴走します。フリーランスの生成AI・DXコンサルタントとして、千葉・東京を中心に、全国オンラインで対応しています。" : "Generative AI and digital transformation (DX) consulting, business process redesign, workflow automation, AI chatbot and RAG development, and hands-on corporate AI training. As a freelance consultant based near Chiba and Tokyo, I support organizations across Japan online."}</p>
          <div class="hero-actions"><a href="#services" class="button button-primary">${ja ? "サービスを見る" : "View Services"}<b aria-hidden="true">↘</b></a><a href="#contact" class="button button-secondary">${ja ? "お問い合わせ" : "Contact"}</a></div>
        </div>
        <figure class="hero-art"><img src="/hero-concierge-${lang}.webp" width="840" height="888" alt="${ja ? "AIコンシェルジュの画面。「中小企業でも依頼できますか」という質問に、可能であることと、対象業務や予算に合わせて進め方を組み立てることを答えている" : "AI Concierge screen. Asked “Do you work with small and midsize companies?”, it answers yes and explains that the scope is shaped around the workflow, tools and budget"}"><figcaption>${ja ? "このサイトで動いているAIコンシェルジュ" : "The AI concierge running on this site"}</figcaption></figure>
        <dl class="hero-stats">
          ${(ja ? [
            ["エンジニア向けClaude Code研修<br>（3日間・講師として参画）", "約80<small>名</small>"],
            ["ITインフラ研修の<br>担当グループ満足度", "90–98<small>%</small>"],
            ["内製化支援による<br>年間の外注費削減", "約60<small>万円</small>"],
          ] : [
            ["Engineers in a 3-day Claude Code program<br>(participated as an instructor)", "~80"],
            ["Satisfaction in my groups,<br>IT infrastructure training", "90–98<small>%</small>"],
            ["Annual outsourcing cost saved<br>through in-house enablement", "~¥600K"],
          ]).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("\n          ")}
        </dl>
      </div>
    </section>

    <section class="section" id="services"><div class="container">
      <div class="section-heading reveal"><p class="eyebrow">01 — SERVICES</p><h2>${ja ? phrases("構想だけで｜終わらせず、｜現場で｜使える｜ところまで。") : "From business needs to<br>solutions people can use."}</h2></div>
      <div class="service-grid">
        ${serviceCards(lang)}
      </div>
      
    </div></section>

    ${projectsSection(lang)}
    ${labSection(lang)}
    ${trainingSection(lang)}
    ${aboutSection(lang)}
    ${skillsSection(lang)}
    ${contactSection(lang)}
  </main>
${footer(lang)}`;
}

function breadcrumb(lang, page) {
  const ja = lang === "ja";
  const home = localizedPath(lang);
  const slugs = [...Object.keys(pages), ...Object.keys(standaloneServices)];
  const slug = slugs.find((key) => serviceRecord(key)[lang] === page);
  const parentSlug = slug ? serviceRecord(slug).parentSlug : null;
  const parent = parentSlug ? pages[parentSlug][lang] : null;
  const parentItem = parent ? `<li><a href="${parent.path}">${parent.h1}</a></li>` : "";
  return `<nav class="breadcrumb" aria-label="${ja ? "パンくず" : "Breadcrumb"}"><ol><li><a href="${home}">${ja ? "トップ" : "Home"}</a></li><li><a href="${home}#services">${ja ? "サービス" : "Services"}</a></li>${parentItem}<li aria-current="page">${page.h1}</li></ol></nav>`;
}

const relatedCaseSlugs = {
  manual: "manual-redesign",
  chatbot: "ai-chatbot",
  enablement: "internal-enablement",
  infraTraining: "corporate-training",
};

const serviceCaseLinkLabels = {
  ja: {
    bpr: {
      manual: "全社業務マニュアルを再設計した事例",
      enablement: "外注費年間約60万円を削減した内製化の事例",
    },
    gas: { enablement: "GASでデータ転記を自動化した事例" },
    poc: { chatbot: "月額SaaS型から自社運用型へ刷新した事例" },
    rag: { chatbot: "1日30件超の問い合わせに対応した事例" },
    training: { infraTraining: "約250名規模のITインフラ研修の事例" },
    dify: { enablement: "Difyを組み込んだAI原稿制作フローの事例" },
    "claude-code-training": { infraTraining: "約250名規模のITインフラ研修の事例" },
  },
  en: {
    bpr: {
      manual: "How a company-wide business manual was redesigned",
      enablement: "How in-house enablement cut annual outsourcing costs by about ¥600,000",
    },
    gas: { enablement: "How GAS automated data transfer" },
    poc: { chatbot: "How a monthly SaaS chatbot was rebuilt for in-house operation" },
    rag: { chatbot: "How the chatbot handled more than 30 inquiries per day" },
    training: { infraTraining: "IT infrastructure training for approximately 250 participants" },
    dify: { enablement: "How Dify was used in an AI-assisted drafting workflow" },
    "claude-code-training": { infraTraining: "IT infrastructure training for approximately 250 participants" },
  },
};

function relatedCards(slug, lang) {
  const page = serviceRecord(slug)[lang];
  const entries = page.related.map((key) => trainingCases[key] ?? projects[key]);
  return entries.map((item, index) => {
    const relatedKey = page.related[index];
    const isTraining = Boolean(trainingCases[relatedKey]);
    const type = isTraining ? (lang === "ja" ? "法人研修" : "Corporate Training") : item.type[lang];
    const body = item.body[lang];
    const tags = isTraining ? [] : item.tags;
    const external = item.url ? `<a class="result-link" href="${item.url}" target="_blank" rel="noopener noreferrer">${lang === "ja" ? "公開サイト" : "Live site"} ↗</a>` : "";
    const caseSlug = relatedCaseSlugs[relatedKey];
    const caseLinkLabel = serviceCaseLinkLabels[lang]?.[slug]?.[relatedKey] ?? (lang === "ja" ? "事例を見る" : "View case study");
    const caseLink = caseSlug ? `<a class="result-link" href="${caseStudies[caseSlug][lang].path}">${caseLinkLabel} →</a>` : "";
    return `<article class="result-card reveal"><span class="result-index">${String(index + 1).padStart(2, "0")}</span><p class="project-type">${type}</p><h3>${item.title[lang]}</h3><p>${body}</p>${tags.length ? `<div class="card-tags">${tags.map((tag) => `<span>${tag}</span>`).join("")}</div>` : ""}${caseLink}${external}</article>`;
  }).join("\n        ");
}

function specializedServicesSection(slug, lang) {
  const childSlugs = serviceRecord(slug).children ?? [];
  if (!childSlugs.length) return "";
  const ja = lang === "ja";
  const availableChildren = childSlugs.filter((childSlug) => Boolean(serviceRecord(childSlug)?.[lang]));
  const cards = availableChildren.map((childSlug, index) => {
    const child = serviceRecord(childSlug)[lang];
    return `<article class="result-card reveal"><span class="result-index">${String(index + 1).padStart(2, "0")}</span><p class="project-type">${ja ? "専門サービス" : "SPECIALIST SERVICE"}</p><h3>${child.h1}</h3><p>${child.description}</p><a class="result-link" href="${child.path}">${ja ? "詳しく見る" : "View service"} →</a></article>`;
  }).join("\n        ");
  return `<section class="section specialist-section"><div class="container">
      <div class="detail-heading reveal"><p class="eyebrow">SPECIALIST SERVICES</p><h2>${ja ? "専門サービス" : "Specialist Services"}</h2></div>
      <div class="result-grid">
        ${cards}
      </div>
    </div></section>`;
}

function parentServiceSection(slug, lang) {
  const parentSlug = serviceRecord(slug).parentSlug;
  if (!parentSlug) return "";
  const ja = lang === "ja";
  const parent = pages[parentSlug][lang];
  return `<section class="case-related-service service-parent-section"><div class="container"><div class="case-related-card reveal"><div><p class="eyebrow">RELATED SERVICE</p><h2>${ja ? "関連サービス" : "Related Service"}</h2><h3>${parent.h1}</h3><p>${parent.description}</p></div><a class="button button-primary" href="${parent.path}">${ja ? `${parent.h1}を見る` : "View related service"}<b aria-hidden="true">→</b></a></div></div></section>`;
}

function renderTopic(topic) {
  if (typeof topic === "string") return `<li class="reveal">${topic}</li>`;
  if (topic.href) return `<li class="reveal"><a class="topic-link" href="${topic.href}">${topic.text}<span aria-hidden="true">→</span></a></li>`;
  const description = topic.description ? `<p>${topic.description}</p>` : "";
  const items = topic.items?.length ? `<ul class="topic-detail-list">${topic.items.map((item) => `<li>${item}</li>`).join("")}</ul>` : "";
  return `<li class="reveal topic-detail"><h3>${topic.title}</h3>${description}${items}</li>`;
}

function faqSection(page, lang) {
  const faqs = page.faqs ?? [];
  if (!faqs.length) return "";
  const ja = lang === "ja";
  return `<section class="section faq-section"><div class="container">
      <div class="detail-heading reveal"><p class="eyebrow">FAQ</p><h2>${ja ? "よくあるご質問" : "Frequently Asked Questions"}</h2></div>
      <div class="faq-list">
        ${faqs.map(({ question, answer }) => `<article class="faq-item reveal"><h3>${question}</h3><p>${answer}</p></article>`).join("\n        ")}
      </div>
    </div></section>`;
}

function servicePage(slug, lang) {
  const record = serviceRecord(slug);
  const page = record[lang];
  const otherLang = lang === "ja" ? "en" : "ja";
  const pairPage = record[otherLang];
  const pairPath = pairPage?.path ?? pages[record.parentSlug]?.[otherLang]?.path ?? localizedPath(otherLang);
  const ja = lang === "ja";
  const intro = page.intro
    ? `<div class="service-intro">${page.introHeading ? `<h2 class="service-intro-heading">${page.introHeading}</h2>` : ""}${page.intro.map((paragraph) => `<p>${paragraph}</p>`).join("")}</div>`
    : `<p>${page.description}</p>`;
  const topics = page.topics
    ? `<section class="section service-topics"><div class="container"><div class="detail-heading reveal"><p class="eyebrow">${page.topicEyebrow ?? "TRAINING MENU"}</p><h2>${page.topicHeading?.includes("｜") ? phrases(page.topicHeading) : page.topicHeading ?? (ja ? "対応テーマ" : "Training Topics")}</h2></div><ul class="topic-list">${page.topics.map(renderTopic).join("")}</ul></div></section>`
    : "";
  const home = localizedPath(lang);
  const topParentLink = page.topParentLink ? `<a class="result-link service-parent-link" href="${pages[record.parentSlug][lang].path}">${ja ? `${pages[record.parentSlug].ja.h1}を見る` : "View related service"} →</a>` : "";
  return `${head({ lang, path: page.path, pairPath, title: page.title, description: page.description, structuredData: serviceStructuredData(slug, lang), omitHreflang: !pairPage })}
${header(lang, page.path, pairPath)}
  <main id="main" class="service-page-main">
    <section class="service-detail-hero">
      <div class="service-detail-bg" aria-hidden="true"></div>
      <div class="container">
        ${breadcrumb(lang, page)}
        <div class="service-detail-copy reveal"><p class="eyebrow">${record.number ? `SERVICE ${record.number}` : ja ? "専門サービス" : "SPECIALIST SERVICE"}</p><h1>${pageHeading(page.h1, lang)}</h1>${intro}<div class="card-tags">${page.tags.map((tag) => `<span>${tag}</span>`).join("")}</div>${topParentLink}</div>
      </div>
    </section>
    <div class="service-image-band"><div class="container">${diagramFigure(slug, lang)}</div></div>
    ${topics}
    ${specializedServicesSection(slug, lang)}
    <section class="section related-section"><div class="container">
      <div class="detail-heading reveal"><p class="eyebrow">RELATED PROJECTS</p><h2>${ja ? "関連実績" : "Related Work"}</h2></div>
      <div class="result-grid">
        ${relatedCards(slug, lang)}
      </div>
    </div></section>
    ${parentServiceSection(slug, lang)}
    ${faqSection(page, lang)}
    <section class="service-contact"><div class="container service-contact-inner reveal"><div><p class="eyebrow">CONTACT</p><h2>${ja ? phrases("研修・｜AI活用・｜業務改善に｜ついて｜ご相談｜ください。") : "Let's discuss your AI, DX or training project."}</h2><p>${ja ? "まだ具体的な要件が決まっていない段階でも構いません。" : "Early-stage inquiries are welcome."}</p></div><a class="button button-primary" href="${home}#contact">${ja ? "お問い合わせへ" : "Contact"}<b aria-hidden="true">↗</b></a></div></section>
  </main>
${footer(lang)}`;
}

function caseBreadcrumb(lang, slug = null) {
  const ja = lang === "ja";
  const home = localizedPath(lang);
  const indexPage = caseIndex[lang];
  if (!slug) {
    return `<nav class="breadcrumb" aria-label="${ja ? "パンくず" : "Breadcrumb"}"><ol><li><a href="${home}">${ja ? "トップ" : "Home"}</a></li><li aria-current="page">${ja ? "実績" : "Case Studies"}</li></ol></nav>`;
  }
  const page = caseStudies[slug][lang];
  return `<nav class="breadcrumb" aria-label="${ja ? "パンくず" : "Breadcrumb"}"><ol><li><a href="${home}">${ja ? "トップ" : "Home"}</a></li><li><a href="${indexPage.path}">${ja ? "実績" : "Case Studies"}</a></li><li aria-current="page">${page.h1}</li></ol></nav>`;
}

const caseServiceLinkLabels = {
  ja: {
    "manual-redesign": { bpr: "BPR・業務改善・自動化のサービス" },
    "internal-enablement": {
      bpr: "BPR・業務改善・自動化のサービス",
      gas: "Google Apps Script・Google Workspace 業務効率化",
    },
    "ai-chatbot": {
      poc: "AIソリューション・PoC開発のサービス",
      rag: "RAG開発・社内ナレッジ検索",
    },
    "corporate-training": { training: "法人向けAI・IT研修のサービス" },
  },
  en: {
    "manual-redesign": { bpr: "BPR, Process Improvement & Automation Services" },
    "internal-enablement": {
      bpr: "BPR, Process Improvement & Automation Services",
      gas: "Google Apps Script & Google Workspace Automation",
    },
    "ai-chatbot": {
      poc: "AI Solutions & PoC Development Services",
      rag: "RAG Development & Internal Knowledge Search",
    },
    "corporate-training": { training: "Corporate AI & IT Training Services" },
  },
};

function relatedServiceCard(serviceSlug, lang, linkLabel, includeHeading, index, pluralHeading = false) {
  const ja = lang === "ja";
  const service = pages[serviceSlug][lang];
  const cardClass = index === 0 ? "case-related-card reveal" : "case-related-card case-related-card-additional reveal";
  const heading = includeHeading
    ? `<p class="eyebrow">RELATED SERVICE${pluralHeading ? "S" : ""}</p><h2>${ja ? "関連サービス" : pluralHeading ? "Related Services" : "Related Service"}</h2>`
    : `<p class="eyebrow">RELATED SERVICE</p>`;
  return `<div class="${cardClass}"><div>${heading}<h3>${service.h1}</h3><p>${service.description}</p></div><a class="button button-primary" href="${service.path}">${linkLabel}<b aria-hidden="true">→</b></a></div>`;
}

function caseRelatedServicesSection(slug, lang) {
  const study = caseStudies[slug];
  const serviceSlugs = [study.serviceSlug, ...(study.additionalServiceSlugs ?? [])];
  const cards = serviceSlugs.map((serviceSlug, index) => relatedServiceCard(
    serviceSlug,
    lang,
    caseServiceLinkLabels[lang][slug][serviceSlug],
    index === 0,
    index,
    false,
  )).join("");
  return `<section class="case-related-service"><div class="container">${cards}</div></section>`;
}

function caseIndexRelatedServices(lang) {
  const ja = lang === "ja";
  const serviceSlugs = ["consulting", "training", "bpr", "poc"];
  const cards = serviceSlugs.map((serviceSlug, index) => {
    const service = pages[serviceSlug][lang];
    return relatedServiceCard(serviceSlug, lang, service.h1, index === 0, index, true);
  }).join("");
  return `<section class="case-related-service case-index-related-services" aria-labelledby="case-index-related-title"><div class="container">${cards.replace(`<h2>${ja ? "関連サービス" : "Related Services"}</h2>`, `<h2 id="case-index-related-title">${ja ? "関連サービス" : "Related Services"}</h2>`)}</div></section>`;
}

const monthlyHighlights = [{
  date: "2026-11",
  label: { ja: "2026年11月の実績", en: "November 2026 Highlights" },
  entries: [
    {
      category: { ja: "法人研修", en: "Corporate Training" },
      title: { ja: "業務に即した生成AI研修", en: "Hands-on Generative AI Training" },
      body: {
        ja: "複数の法人向けに、業務に合わせた教材や演習を設計し、研修を実施。文章作成や企画の検討、日常業務でのAI活用を、受講者が手を動かしながら学べる形にしました。",
        en: "Designed materials and exercises around real workflows and delivered training for several organizations. Participants practiced applying AI to drafting, planning and day-to-day work.",
      },
    },
    {
      category: { ja: "AI開発", en: "AI Development" },
      title: { ja: "AI会話アプリの本番公開・機能拡張", en: "AI Conversation App: Launch and Feature Expansion" },
      body: {
        ja: "ユーザー管理・会話履歴・長期記憶を備えた初期版を本番公開。続いて、会話相手のキャラクターや性格を選べるようにし、追加機能の検収まで完了しました。",
        en: "Launched the first production release with user management, conversation history and long-term memory. Then delivered an accepted update that lets users choose a conversation partner’s character and personality.",
      },
    },
  ],
}];

function renderMonthlyHighlights(lang) {
  return monthlyHighlights.map(({ date, label, entries }) => {
    const headingId = `highlights-${date}`;
    return `<section class="case-related-service monthly-highlights" aria-labelledby="${headingId}"><div class="container">
      <h2 id="${headingId}"><time datetime="${date}">${label[lang]}</time></h2>
      <div class="case-index-grid">
        ${entries.map(({category, title, body}) => `<article class="case-card"><p class="eyebrow">${category[lang]}</p><h3>${title[lang]}</h3><p>${body[lang]}</p></article>`).join("\n        ")}
      </div>
    </div></section>`;
  }).join("\n    ");
}

function caseIndexPage(lang) {
  const ja = lang === "ja";
  const page = caseIndex[lang];
  const otherLang = ja ? "en" : "ja";
  const pairPath = caseIndex[otherLang].path;
  const cards = Object.entries(caseStudies).map(([slug, study]) => {
    const item = study[lang];
    return `<article class="case-card reveal"><p class="eyebrow">CASE STUDY</p><h2><a href="${item.path}">${pageHeading(item.h1, lang)}</a></h2><p>${item.overview}</p><div class="card-tags">${item.technologies.map((technology) => `<span>${technology}</span>`).join("")}</div><a class="case-card-link" href="${item.path}">${ja ? "詳しく見る" : "View case study"} →</a></article>`;
  }).join("\n        ");
  return `${head({ lang, path: page.path, pairPath, title: page.title, description: page.description, structuredData: caseStructuredData(null, lang) })}
${header(lang, page.path, pairPath)}
  <main id="main" class="service-page-main case-page-main">
    <section class="service-detail-hero case-index-hero">
      <div class="service-detail-bg" aria-hidden="true"></div>
      <div class="container">
        ${caseBreadcrumb(lang)}
        <div class="service-detail-copy reveal"><p class="eyebrow">CASE STUDIES</p><h1>${pageHeading(page.h1, lang)}</h1><p>${page.description}</p></div>
      </div>
    </section>
    ${renderMonthlyHighlights(lang)}
    <section class="section case-index-section"><div class="container"><div class="case-index-grid">
        ${cards}
      </div></div></section>
    ${caseIndexRelatedServices(lang)}
  </main>
${footer(lang)}`;
}

function caseDetailPage(slug, lang) {
  const ja = lang === "ja";
  const page = caseStudies[slug][lang];
  const otherLang = ja ? "en" : "ja";
  const pairPath = caseStudies[slug][otherLang].path;
  const sections = [
    [ja ? "概要" : "Overview", page.overview],
    [ja ? "結果" : "Results", page.result],
    [ja ? "課題" : "Challenge", page.challenge],
    // 任意の項目。内容がある事例だけに表示する。
    ...(page.difficulty ? [[ja ? "難しかった点" : "What was difficult", page.difficulty]] : []),
    ...(page.approach ? [[ja ? "判断したこと" : "How I approached it", page.approach]] : []),
    [ja ? "担当範囲" : "Scope", page.scope],
    [ja ? "使用技術" : "Technologies", `<div class="case-technology-list">${page.technologies.map((technology) => `<span>${technology}</span>`).join("")}</div>`],
  ];
  return `${head({ lang, path: page.path, pairPath, title: page.title, description: page.description, structuredData: caseStructuredData(slug, lang) })}
${header(lang, page.path, pairPath)}
  <main id="main" class="service-page-main case-page-main">
    <section class="service-detail-hero case-detail-hero">
      <div class="service-detail-bg" aria-hidden="true"></div>
      <div class="container">
        ${caseBreadcrumb(lang, slug)}
        <div class="service-detail-copy reveal"><p class="eyebrow">CASE STUDY</p><h1>${pageHeading(page.h1, lang)}</h1><p>${page.description}</p></div>
      </div>
    </section>
    <section class="section case-detail-section"><div class="container case-detail-grid">
      ${sections.map(([heading, body]) => `<article class="case-detail-block reveal"><h2>${heading}</h2>${heading === (ja ? "使用技術" : "Technologies") ? body : `<p>${body}</p>`}</article>`).join("\n      ")}
    </div>${diagrams[slug] ? `<div class="container">${diagramFigure(slug, lang)}</div>` : ""}</section>
    ${caseRelatedServicesSection(slug, lang)}
  </main>
${footer(lang)}`;
}

const pricingItems = [
  ["AI研修（半日〜1日）", "当方の料金：10万円〜", "受講人数、実施形式（オンライン・対面）"],
  ["自社業務を題材にした研修", "30万〜100万円", "教材のカスタマイズ範囲、事前ヒアリングの量"],
  ["継続の伴走支援", "月 10万〜50万円", "打ち合わせの頻度、対応する業務の範囲"],
  ["小規模なチャットボット・試作", "当方の料金：5万円〜", "会話の分岐、扱うデータ、設置先"],
  ["本格的なPoC（外部連携・検証あり）", "50万〜300万円", "検証する機能、扱うデータ、外部連携"],
  ["AIシステムの構築", "初期費用100万円〜（規模により500万円以上）<br>＋保守・運用は月額（お見積もり）", "機能の範囲、権限設計、既存システムとの連携、運用。初期費用を抑えた月額プランもご相談ください"],
];

const pricingItemsEn = [
  ["AI training (half day to full day)", "My rate: from JPY 100,000", "Number of participants, online or on-site"],
  ["Training based on your own work", "JPY 300,000–1,000,000", "Extent of material customization and preliminary interviews"],
  ["Ongoing advisory support", "JPY 100,000–500,000 per month", "Meeting frequency and scope of work"],
  ["Small chatbot or prototype", "My rate: from JPY 50,000", "Conversation branching, data used, where it is installed"],
  ["Full PoC (integrations and validation)", "JPY 500,000–3,000,000", "Features to validate, data handled, external integrations"],
  ["AI system development", "Initial: JPY 1,000,000–5,000,000+<br>Plus monthly maintenance (quoted)", "Feature scope, access control, integration with existing systems, operations. Ask about monthly plans with a lower initial cost"],
];

const pricingCopy = {
  ja: {
    path: "/pricing", items: pricingItems, h1: "料金の目安", home: "トップ", crumb: "パンくず",
    title: "料金の目安｜生成AI研修・DX支援・AI開発｜劉 政成",
    description: "生成AI研修、伴走支援、チャットボット試作、PoC開発、AIシステム構築の料金の目安です。ご相談・お見積もりは無料です。",
    lead: "掲載料金はすべて税別です。「当方の料金」と明記した項目を除き、掲載料金は一般的な相場であり、当方の見積額ではありません。正式な料金はご相談内容に応じてお見積もりします。",
    factor: "金額が変わる要因：", ctaTitle: "ご相談・お見積もりは無料です。", ctaText: "要件が固まっていない段階でも構いません。", cta: "お問い合わせへ",
  },
  en: {
    path: "/en/pricing", items: pricingItemsEn, h1: "Pricing Guide", home: "Home", crumb: "Breadcrumb",
    title: "Pricing Guide | AI Training, DX Support and AI Development | Masanari Ryu",
    description: "Price guide for generative AI training, advisory support, chatbot prototypes, PoCs and AI system development. Consultations and estimates are free.",
    lead: "Figures are guides in Japanese yen, excluding tax. Unless marked as my rate, they are typical market ranges, not my quote. A formal estimate follows once I understand your needs.",
    factor: "What affects the price: ", ctaTitle: "Consultations and estimates are free.", ctaText: "It is fine if your requirements are not settled yet.", cta: "Contact me",
  },
};

function pricingPage(lang) {
  const ja = lang === "ja";
  const c = pricingCopy[lang];
  const pairPath = pricingCopy[ja ? "en" : "ja"].path;
  const home = localizedPath(lang);
  const structuredData = { "@context": "https://schema.org", "@type": "WebPage", name: c.title, description: c.description, url: `${origin}${c.path}`, inLanguage: lang };
  const rows = c.items.map(([name, price, factor]) => `<article class="case-detail-block reveal"><h2>${name}</h2><div><p class="price">${price}</p><p>${c.factor}${factor}</p></div></article>`).join("\n      ");
  return `${head({ lang, path: c.path, pairPath, title: c.title, description: c.description, structuredData })}
${header(lang, c.path, pairPath)}
  <main id="main" class="service-page-main case-page-main">
    <section class="service-detail-hero case-index-hero">
      <div class="service-detail-bg" aria-hidden="true"></div>
      <div class="container">
        <nav class="breadcrumb" aria-label="${c.crumb}"><ol><li><a href="${home}">${c.home}</a></li><li aria-current="page">${c.h1}</li></ol></nav>
        <div class="service-detail-copy reveal"><p class="eyebrow">PRICING</p><h1>${c.h1}</h1><p>${c.lead}</p></div>
      </div>
    </section>
    <section class="section case-detail-section"><div class="container case-detail-grid">
      ${rows}
    </div></section>
    <section class="service-contact"><div class="container service-contact-inner"><div><p class="eyebrow">CONTACT</p><h2>${c.ctaTitle}</h2><p>${c.ctaText}</p></div><a class="button button-primary" href="${home}#contact">${c.cta} ↗</a></div></section>
  </main>
${footer(lang)}`;
}

// 日本語版だけのページ。外部サービス、Cookie、保存期間などの実装を変えたら、ここも直す。
const privacyPolicy = {
  ja: {
    path: "/privacy",
    title: "プライバシーポリシー｜劉 政成",
    description: "劉 政成のサイトで取得する情報、利用目的、AIサービスなど外部サービスへの送信、Cookie、保存期間、開示などのご請求窓口についてのご案内です。",
    h1: "プライバシーポリシー",
    lead: `劉 政成（以下「当方」）が、本サイト（${origin}/）で取得する個人情報などの取り扱いについてご案内します。`,
  },
  en: {
    path: "/en/privacy",
    title: "Privacy Policy | Masanari Ryu",
    description: "What information this site collects, how it is used, which external services receive it, cookies, retention periods and how to make a request about your personal information.",
    h1: "Privacy Policy",
    lead: `This page explains how Masanari Ryu ("I") handles personal and other information collected on this site (${origin}/). It is a translation of the <a href="/privacy">Japanese version</a>. If the two differ, the Japanese version applies.`,
  },
};

function privacyPage(lang) {
  const ja = lang === "ja";
  const { path, title, description, h1, lead } = privacyPolicy[lang];
  const pairPath = privacyPolicy[ja ? "en" : "ja"].path;
  const list = (items) => `<ul class="policy-items">${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
  const terms = (rows) => `<dl class="policy-terms">${rows.map(([term, body]) => `<div><dt>${term}</dt><dd>${body}</dd></div>`).join("")}</dl>`;
  const mail = '<a href="mailto:contact@masanari-ryu.com">contact@masanari-ryu.com</a>';
  const sections = ja ? [
    ["取得する情報", `${terms([
      ["お問い合わせフォーム", "氏名、会社名（任意）、メールアドレス、相談内容"],
      ["AIコンシェルジュ", "入力または選択した内容と、それまでの会話"],
      ["回数の制限と不正利用の防止", "IPアドレス、ブラウザの種類、メールアドレス、匿名の識別子を、元の値に戻せない形に変換した記録。利用回数、送信時刻"],
      ["掲示板とゲームのランキング", "書き込んだ名前、題名、本文、得点（ページ上に公開されます）"],
      ["サイトへのアクセス", "アクセス日時、閲覧したページ、IPアドレス、ブラウザの種類、表示速度などの通信・閲覧の記録"],
    ])}<p>AIコンシェルジュには、個人情報や機密情報を入力しないでください。</p>`],
    ["利用目的", list(["お問い合わせへの回答、ご相談やお見積もりの対応、必要なご連絡", "送信内容の控えの送付", "AIコンシェルジュでの回答、相談内容の要約、解決策の提案", "掲示板の投稿内容の公開、ゲームのランキングの公開", "連続送信、迷惑行為、不正利用の防止", "障害の調査、利用状況の把握、サイトの維持管理"])],
    ["外部サービスの利用", `<p>次の事業者のサービスを使っています。いずれも海外の事業者で、情報が米国など日本国外で処理または保存されることがあります。</p>${terms([
      ["OpenAI（API）", "AIコンシェルジュの回答と要約のため、入力内容と会話の履歴を送信します。応答を保存しない設定で送信し、学習目的のデータ共有は無効にしています。不正利用の監視のため、OpenAIが原則として最大30日間保存することがあります。"],
      ["Resend", "お問い合わせメールと控えの送信のため、フォームに入力した内容を送信します。送信したメールの内容は、米国で30日間保存されます。"],
      ["Cloudflare", "サイトの配信、お問い合わせメールの転送、回数などの記録、動作記録、アクセス解析（Cloudflare Web Analytics）に使います。動作記録の保存期間は最長7日間です。アクセス解析ではCookieを使いません。"],
      ["Google（Gmail）", "お問い合わせメールの受信と保管に使います。"],
    ])}<p>よくあるご質問を選んで回答を表示するだけの場合、その内容はOpenAIに送信されません。</p>`],
    ["Cookieとブラウザへの保存", `${terms([
      ["Cookie「ai_visitor」", "AIコンシェルジュの1日の利用回数を数えるための匿名の識別子です。1日で無効になります。"],
      ["Cookie「nekko_counter_seen」", "一部のページで、訪問数を重複して数えないために使います。30分で無効になります。"],
      ["ブラウザのタブ内の保存領域", "AIコンシェルジュの会話の履歴、入力途中の文章、表示の状態を保持します。タブを閉じると消えます。会話は「最初から」でも消去できます。"],
      ["ブラウザの保存領域（ローカルストレージ）", "ハエたたきゲームのハイスコアを、お使いのブラウザ内に保存します。保存期間は設けておらず、タブやブラウザを閉じても残ります。ブラウザの設定で、このサイトのデータ（Cookieとサイトデータ）を削除すると消えます。"],
    ])}<p>広告や行動追跡を目的とするCookieは設定していません。</p>`],
    ["保存と管理", list(["お問い合わせのメールは、対応終了から3年間保管し、その後削除します。", "AIコンシェルジュの会話は、当方のデータベースには保存していません。", "回数の制限のための記録は、翌日以降にサイトの利用があった時点で消去します。", "サイトとの通信は暗号化しています。", "氏名、メールアドレス、相談内容を、サイトの動作記録に書き出さないようにしています。"])],
    ["第三者への提供", "<p>法令に基づく場合を除き、ご本人の同意なく個人情報を第三者に提供しません。「外部サービスの利用」に記載した事業者には、サイトの運営に必要な範囲で情報の取り扱いを任せています。</p>"],
    ["開示、訂正、削除などのご請求", "<p>ご自身の個人情報について、開示、訂正、利用停止、削除などをご希望の場合は、下記の窓口へご連絡ください。ご本人であることを確認のうえ、法令に従って対応します。</p>"],
    ["事業者とお問い合わせ窓口", terms([["事業者名", "劉 政成"], ["所在地", "千葉県千葉市（詳細な住所は、ご請求に応じて遅滞なく開示します）"], ["メール", mail]])],
    ["改定", `<p>内容を変更した場合は、このページでお知らせします。</p><p>制定日：2026年12月28日</p>`],
  ] : [
    ["Information collected", `${terms([
      ["Contact form", "Name, company (optional), email address and message"],
      ["AI concierge", "What you type or select, and the conversation up to that point"],
      ["Usage limits and abuse prevention", "Records of IP address, browser type, email address and an anonymous identifier, converted into a form that cannot be turned back into the original values. Usage counts and times of submission"],
      ["Message board and game ranking (Japanese page only)", "The name, title, message and score you post (shown publicly on the page)"],
      ["Access to the site", "Communication and browsing records such as date and time, pages viewed, IP address, browser type and display speed"],
    ])}<p>Please do not enter personal or confidential information in the AI concierge.</p>`],
    ["How it is used", list(["To answer inquiries, handle consultations and estimates, and contact you when necessary", "To send you a copy of what you submitted", "To provide AI concierge answers, summarize consultations and propose solutions", "To publish message board posts and game rankings", "To prevent repeated submissions, nuisance and abuse", "To investigate failures, understand usage and maintain the site"])],
    ["External services", `<p>This site uses services from the following providers. All of them are based outside Japan, and information may be processed or stored in the United States or elsewhere outside Japan.</p>${terms([
      ["OpenAI (API)", "Receives what you enter and the conversation history in order to produce AI concierge answers and summaries. Requests are sent with response storage turned off, and data sharing for training is disabled. OpenAI may keep data for up to 30 days, in principle, to monitor for abuse."],
      ["Resend", "Receives what you enter in the contact form in order to send the inquiry email and your copy. The content of sent emails is stored in the United States for 30 days."],
      ["Cloudflare", "Used to deliver the site, forward inquiry emails, record usage counts, keep operation logs and analyze access (Cloudflare Web Analytics). Operation logs are kept for up to 7 days. The access analysis does not use cookies."],
      ["Google (Gmail)", "Used to receive and store inquiry emails."],
    ])}<p>If you only select a frequently asked question and view its answer, that content is not sent to OpenAI.</p>`],
    ["Cookies and browser storage", `${terms([
      ["Cookie “ai_visitor”", "An anonymous identifier for counting daily use of the AI concierge. It expires after one day."],
      ["Cookie “nekko_counter_seen”", "Used on some pages to avoid counting the same visit twice. It expires after 30 minutes."],
      ["Storage within the browser tab", "Keeps the AI concierge conversation, unfinished text and display state. It is cleared when you close the tab. The conversation can also be cleared with the “Start over” button."],
      ["Browser storage (local storage)", "Keeps your high score in the fly-swatting game inside your browser. There is no expiry, and it remains after you close the tab or browser. It is removed when you delete this site's data (cookies and site data) in your browser settings."],
    ])}<p>No cookies are set for advertising or behavioral tracking.</p>`],
    ["Retention and management", list(["Inquiry emails are kept for three years after the matter is closed and then deleted.", "AI concierge conversations are not stored in my database.", "Records kept for usage limits are deleted the next time the site is used on or after the following day.", "Communication with the site is encrypted.", "Names, email addresses and messages are kept out of the site's operation logs."])],
    ["Disclosure to third parties", "<p>Personal information is not provided to third parties without your consent, except where required by law. The providers listed under “External services” handle information only as far as needed to run the site.</p>"],
    ["Requests for access, correction or deletion", "<p>If you would like your personal information to be disclosed, corrected, no longer used or deleted, please contact me at the address below. After confirming your identity, I will respond in accordance with the law.</p>"],
    ["Operator and contact", terms([["Operator", "Masanari Ryu"], ["Location", "Chiba City, Chiba, Japan (the full address is disclosed without delay on request)"], ["Email", mail]])],
    ["Changes", `<p>Any changes will be announced on this page.</p><p>Established: December 28, 2026</p>`],
  ];
  const structuredData = { "@context": "https://schema.org", "@type": "WebPage", name: title, description, url: `${origin}${path}`, inLanguage: lang };
  return `${head({ lang, path, pairPath, title, description, structuredData })}
${header(lang, path, pairPath)}
  <main id="main" class="service-page-main case-page-main">
    <section class="service-detail-hero case-index-hero">
      <div class="service-detail-bg" aria-hidden="true"></div>
      <div class="container">
        <nav class="breadcrumb" aria-label="${ja ? "パンくず" : "Breadcrumb"}"><ol><li><a href="${localizedPath(lang)}">${ja ? "トップ" : "Home"}</a></li><li aria-current="page">${h1}</li></ol></nav>
        <div class="service-detail-copy reveal"><p class="eyebrow">PRIVACY POLICY</p><h1>${h1}</h1><p>${lead}</p></div>
      </div>
    </section>
    <section class="section case-detail-section"><div class="container case-detail-grid">
      ${sections.map(([heading, body]) => `<article class="case-detail-block"><h2>${heading}</h2><div class="policy-body">${body}</div></article>`).join("\n      ")}
    </div></section>
  </main>
${footer(lang)}`;
}

// 存在しないURLで表示する。worker/runtime.js がHTTP 404で返す。言語の切り替えは各言語のトップへ向ける。
function notFoundPage(lang) {
  const ja = lang === "ja";
  const home = localizedPath(lang);
  const pairPath = localizedPath(ja ? "en" : "ja");
  const h1 = ja ? "ページが見つかりません" : "Page not found";
  const lead = ja ? "お探しのページは、移動または削除されたか、URLが間違っている可能性があります。" : "The page may have been moved or deleted, or the URL may be incorrect.";
  const title = ja ? `${h1} | 劉 政成` : `${h1} | Masanari Ryu`;
  return `${head({ lang, path: home, pairPath, title, description: lead, notFound: true })}
${header(lang, home, pairPath)}
  <main id="main" class="service-page-main">
    <section class="service-detail-hero">
      <div class="service-detail-bg" aria-hidden="true"></div>
      <div class="container">
        <div class="service-detail-copy"><p class="eyebrow">404 NOT FOUND</p><h1>${ja ? phrases("ページが｜見つかりません") : h1}</h1><p>${lead}</p><div class="hero-actions"><a class="button button-primary" href="${home}">${ja ? "トップ" : "Home"}</a><a class="button button-secondary" href="${home}#services">${ja ? "サービス" : "Services"}</a><a class="button button-secondary" href="${home}#contact">${ja ? "お問い合わせ" : "Contact"}</a></div></div>
      </div>
    </section>
  </main>
${footer(lang)}`;
}

// 英語ページの本文では、最初のDXだけを digital transformation (DX) と書き、2回目以降はDXに戻す。
function spellOutDxOnce(html) {
  const phrase = "digital transformation (DX)";
  const start = html.indexOf(phrase, html.indexOf("<main")) + phrase.length;
  return start < phrase.length ? html : html.slice(0, start) + html.slice(start).replaceAll(phrase, "DX");
}

// ページの更新日は、タイトル・説明文・本文が変わった日にする。記録は scripts/lastmod.json。
const lastmodFile = resolve(import.meta.dirname, "lastmod.json");
const lastmod = JSON.parse(await readFile(lastmodFile, "utf8"));
const pageHash = (html) => createHash("sha256").update([/<title>[\s\S]*?<\/title>/, /<meta name="description"[^>]*>/, /<main[\s\S]*<\/main>/].map((pattern) => html.match(pattern)?.[0] ?? "").join("").replace(/\s+/g, " ")).digest("hex").slice(0, 16);

async function updateLastmod(pages) {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(new Date());
  let changed = false;
  for (const [filename, html] of pages) {
    if (!filename.endsWith(".html")) continue;
    const path = `/${filename.replace(/(^|\/)index\.html$/, "")}`;
    const hash = pageHash(html);
    if (lastmod[path]?.hash === hash) continue;
    lastmod[path] = { hash, date: today };
    changed = true;
  }
  if (changed) await writeFile(lastmodFile, `${JSON.stringify(lastmod, null, 2)}\n`);
}

function sitemap() {
  const entries = [
    ["/", "/en/", "1.0"],
    ["/lab", "/en/lab", "0.6"],
    ["/pricing", "/en/pricing", "0.7"],
    ["/services/consulting", "/en/services/consulting", "0.8"],
    ["/services/bpr", "/en/services/bpr", "0.8"],
    ["/services/poc", "/en/services/poc", "0.8"],
    ["/services/training", "/en/services/training", "0.8"],
    ["/services/dify", "/en/services/dify", "0.8"],
    ["/services/n8n", "/en/services/n8n", "0.8"],
    ["/services/gas", "/en/services/gas", "0.8"],
    ["/services/rag", "/en/services/rag", "0.8"],
    ["/services/claude-code-training", "/en/services/claude-code-training", "0.8"],
    ["/cases", "/en/cases", "0.8"],
    ["/cases/manual-redesign", "/en/cases/manual-redesign", "0.7"],
    ["/cases/ai-chatbot", "/en/cases/ai-chatbot", "0.7"],
    ["/cases/internal-enablement", "/en/cases/internal-enablement", "0.7"],
    ["/cases/corporate-training", "/en/cases/corporate-training", "0.7"],
    ["/privacy", "/en/privacy", "0.3"],
  ];
  const urls = entries.flatMap(([jaPath, enPath, priority]) => [
    [jaPath, jaPath, enPath, priority],
    [enPath, jaPath, enPath, priority],
  ]);
  const dateOf = (loc) => lastmod[loc]?.date ?? "2026-09-20";
  const pairedEntries = urls.map(([loc, jaPath, enPath, priority]) => `  <url>
    <loc>${origin}${loc}</loc>
    <xhtml:link rel="alternate" hreflang="ja" href="${origin}${jaPath}" />
    <xhtml:link rel="alternate" hreflang="en" href="${origin}${enPath}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${jaPath}" />
    <lastmod>${dateOf(loc)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pairedEntries}
</urlset>
`;
}

const outputs = new Map([
  ["index.html", topPage("ja")],
  ["lab/index.html", labPage("ja")],
  ["en/lab/index.html", labPage("en")],
  ["en/index.html", topPage("en")],
  ["cases/index.html", caseIndexPage("ja")],
  ["en/cases/index.html", caseIndexPage("en")],
  ["services/claude-code-training/index.html", servicePage("claude-code-training", "ja")],
  ["pricing/index.html", pricingPage("ja")],
  ["privacy/index.html", privacyPage("ja")],
  ["en/privacy/index.html", privacyPage("en")],
  ["en/services/claude-code-training/index.html", servicePage("claude-code-training", "en")],
  ["en/pricing/index.html", pricingPage("en")],
]);

for (const slug of Object.keys(pages)) {
  outputs.set(`services/${slug}/index.html`, servicePage(slug, "ja"));
  outputs.set(`en/services/${slug}/index.html`, servicePage(slug, "en"));
}

for (const slug of Object.keys(caseStudies)) {
  outputs.set(`cases/${slug}/index.html`, caseDetailPage(slug, "ja"));
  outputs.set(`en/cases/${slug}/index.html`, caseDetailPage(slug, "en"));
}

for (const [filename, html] of outputs) {
  if (filename.startsWith("en/")) outputs.set(filename, spellOutDxOnce(html));
}

await updateLastmod(outputs);
outputs.set("404.html", notFoundPage("ja"));
outputs.set("en/404.html", notFoundPage("en"));
outputs.set("sitemap.xml", sitemap());

for (const [filename, contents] of outputs) {
  const target = resolve(dist, filename);
  await mkdir(resolve(target, ".."), { recursive: true });
  await writeFile(target, contents.replace(/[ \t]+$/gm, ""));
}

console.log(`Generated ${outputs.size} localized HTML and sitemap files.`);

// AIコンシェルジュの「質問」で使うFAQ。ページと同じデータから作るので、ここに文面を書き写さない。
const faqCategory = (key, label, slug, lang = "ja") => {
  const page = serviceRecord(slug)[lang];
  return { key, label, links: [{ title: page.h1, url: page.path }], items: page.faqs.map(({ question, answer }) => ({ question, answer })) };
};
export const conciergeFaq = [
  faqCategory("consulting", "AI・DXコンサルティング", "consulting"),
  faqCategory("training", "法人向けAI・IT研修", "training"),
  faqCategory("bpr", "BPR・業務改善", "bpr"),
  faqCategory("poc", "AI・PoC開発", "poc"),
  faqCategory("gas", "GAS・Google Workspace", "gas"),
  faqCategory("automation", "業務自動化", "n8n"),
  faqCategory("rag", "RAG開発", "rag"),
  faqCategory("claude_code", "Claude Code研修", "claude-code-training"),
  faqCategory("dify", "Dify", "dify"),
  {
    key: "pricing", label: "料金について", links: [{ title: pricingCopy.ja.h1, url: pricingCopy.ja.path }],
    items: pricingItems.map(([name, price, factor]) => ({ question: name, answer: `${price.replace(/<br>/g, "\n")}\n${pricingCopy.ja.factor}${factor}\n\n${pricingCopy.ja.lead}` })),
  },
];
// 英語ページのコンシェルジュ用。並びは日本語とそろえる。
export const conciergeFaqEn = [
  faqCategory("consulting", "AI & DX Consulting", "consulting", "en"),
  faqCategory("training", "Corporate AI & IT Training", "training", "en"),
  faqCategory("bpr", "BPR & Process Improvement", "bpr", "en"),
  faqCategory("poc", "AI & PoC Development", "poc", "en"),
  faqCategory("gas", "GAS & Google Workspace", "gas", "en"),
  faqCategory("automation", "Business Automation", "n8n", "en"),
  faqCategory("rag", "RAG Development", "rag", "en"),
  faqCategory("claude_code", "Claude Code Training", "claude-code-training", "en"),
  faqCategory("dify", "Dify", "dify", "en"),
  {
    key: "pricing", label: "Pricing", links: [{ title: pricingCopy.en.h1, url: pricingCopy.en.path }],
    items: pricingItemsEn.map(([name, price, factor]) => ({ question: name, answer: `${price.replace(/<br>/g, "\n")}\n${pricingCopy.en.factor}${factor}\n\n${pricingCopy.en.lead}` })),
  },
];
