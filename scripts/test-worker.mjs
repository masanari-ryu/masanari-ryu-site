import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { parse } from "node:path";
import { DatabaseSync } from "node:sqlite";

class D1Statement {
  constructor(database, sql) {
    this.database = database;
    this.sql = sql;
    this.values = [];
  }

  bind(...values) {
    this.values = values;
    return this;
  }

  async run() {
    return this.database.prepare(this.sql).run(...this.values);
  }

  async first() {
    return this.database.prepare(this.sql).get(...this.values) ?? null;
  }

  async all() {
    return { results: this.database.prepare(this.sql).all(...this.values) };
  }
}

class D1Mock {
  constructor(database) {
    this.database = database;
  }

  prepare(sql) {
    return new D1Statement(this.database, sql);
  }

  async batch(statements) {
    return Promise.all(statements.map((statement) => statement.run()));
  }
}

const database = new DatabaseSync(":memory:");
for (const filename of ["0000_hesitant_silver_fox.sql", "0001_ordinary_morbius.sql", "0002_concierge_daily_usage.sql"]) {
  const migration = await readFile(new URL(`../drizzle/${filename}`, import.meta.url), "utf8");
  for (const statement of migration.split("--> statement-breakpoint")) {
    if (statement.trim()) database.exec(statement);
  }
}

const { default: worker } = await import("../dist/server/index.js");
const env = { DB: new D1Mock(database) };
const waits = [];
const ctx = { waitUntil(promise) { waits.push(promise); } };

const origin = "https://masanari-ryu.com";
const decodeEntities = (value) => value.replaceAll("&amp;", "&").replaceAll("&quot;", '"');
const readTitle = (html) => decodeEntities(html.match(/<title>([^<]+)<\/title>/)?.[1] ?? "");
const readMeta = (html, attribute, key) => decodeEntities(html.match(new RegExp(`<meta ${attribute}="${key}" content="([^"]*)">`))?.[1] ?? "");
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const assertLinkText = (html, href, label, message = `${href} link text`) => {
  assert.match(
    decodeEntities(html),
    new RegExp(`<a[^>]*href="${escapeRegExp(href)}"[^>]*>${escapeRegExp(label)}(?:\\s|<)`),
    message,
  );
};

async function assertFingerprintedAsset(html, filename, contentType) {
  const { name, ext } = parse(filename);
  const referencePattern = new RegExp(`(?:href|src)="(\\/${escapeRegExp(name)}\\.([0-9a-f]{8})${escapeRegExp(ext)})"`);
  const match = html.match(referencePattern);
  assert.ok(match, `${filename} must use a fingerprinted URL`);

  const source = await readFile(new URL(`../dist/${filename}`, import.meta.url));
  const expectedHash = createHash("sha256").update(source).digest("hex").slice(0, 8);
  assert.equal(match[2], expectedHash, `${filename} fingerprint`);

  const fingerprinted = await readFile(new URL(`../dist/${match[1].slice(1)}`, import.meta.url));
  assert.deepEqual(fingerprinted, source, `${filename} fingerprinted copy`);

  const response = await worker.fetch(new Request(`${origin}${match[1]}`), env, ctx);
  assert.equal(response.status, 200, match[1]);
  assert.equal(response.headers.get("content-type"), contentType, match[1]);
  assert.equal(response.headers.get("cache-control"), "public, max-age=31536000, immutable", match[1]);

  const legacyResponse = await worker.fetch(new Request(`${origin}/${filename}`), env, ctx);
  assert.equal(legacyResponse.status, 200, `/${filename}`);
  assert.equal(legacyResponse.headers.get("cache-control"), "no-cache", `/${filename} legacy cache policy`);

  return match[1];
}

const routeSpecs = [
  {
    path: "/",
    lang: "ja",
    pair: "/en/",
    title: "生成AI・DXコンサル / 法人向けAI研修・AI開発｜劉 政成（Masanari Ryu）",
    h1: "複雑な業務を、",
    description: "劉 政成（Masanari Ryu）｜生成AI・DX導入支援、法人向けAI研修、業務改革・BPR、業務自動化、AIチャットボット・RAG開発。課題整理から実装・研修・運用定着まで一貫して対応します。",
  },
  {
    path: "/services/consulting",
    lang: "ja",
    pair: "/en/services/consulting",
    title: "生成AI・DX導入支援コンサルティング | 劉 政成",
    h1: "AI・DXコンサルティング",
    description: "現場ヒアリング、課題整理、業務分析、現状の業務整理から改善案・導入・運用設計まで支援します。導入して終わりにせず、活用支援と定着支援を一連の伴走支援として行い、最終的に社内で内製化できる状態を目指します。",
  },
  {
    path: "/services/bpr",
    lang: "ja",
    pair: "/en/services/bpr",
    title: "BPR・業務マニュアル再設計・業務標準化支援 | 劉 政成",
    h1: "BPR・業務改善・自動化",
    description: "業務可視化から始め、定型業務とバックオフィス業務の重複や属人化を洗い出したうえで、業務プロセス再設計と必要な自動化を進めます。改善案だけで終わらず、必要に応じて業務フローの実装まで対応します。",
  },
  {
    path: "/services/poc",
    lang: "ja",
    pair: "/en/services/poc",
    title: "生成AI PoC開発・AIチャットボット・RAG構築 | 劉 政成",
    h1: "AIソリューション・PoC開発",
    description: "社内ナレッジ検索や社内FAQへの応答をRAGで試作し、必要に応じてAIエージェントとしての自動化やノーコード・ローコードでの運用も検証します。大規模開発の前に実際に触れ、実際の業務に適しているかを確かめます。",
  },
  {
    path: "/services/training",
    lang: "ja",
    pair: "/en/services/training",
    title: "法人向け生成AI研修・ハンズオン研修 | 劉 政成",
    h1: "法人向けAI・IT研修",
    description: "企業研修・社内研修・セミナー形式に対応し、人材育成の一環としてDX人材を育てる実務型カリキュラムを設計します。約250名規模のITインフラ研修では約30名を担当。担当グループで満足度90〜98%を記録しており、Google Apps Script、Google Workspace、Claude Codeはいずれも対応テーマです。",
  },
  {
    path: "/services/dify",
    lang: "ja",
    pair: "/en/services/dify",
    title: "Dify導入支援・Dify法人研修｜生成AIアプリ構築 | 劉 政成",
    h1: "Dify導入支援・Dify研修",
    description: "Difyによるチャットボット、ワークフロー、RAGの設計・構築と、法人向けハンズオン研修を支援します。既存のDifyハンズオンでは、環境アクセス時の代替手順やアカウント作成方法も案内し、受講者全員が演習を最後まで完了できるよう支援しました。",
  },
  {
    path: "/services/n8n",
    lang: "ja",
    pair: "/en/services/n8n",
    title: "エージェントツール導入支援・業務自動化 | 劉 政成",
    h1: "エージェントツール導入支援・業務自動化",
    description: "エージェントツールを活用したワークフローの設計・構築を通じて、生成AIと既存業務を接続します。データ転記や通知などの定型業務、バックオフィス業務を整理し、現場で運用できる形へ落とし込みます。",
  },
  {
    path: "/services/gas",
    lang: "ja",
    pair: "/en/services/gas",
    title: "Google Apps Script・Google Workspace業務効率化 | 劉 政成",
    h1: "Google Apps Script・Google Workspace 業務効率化",
    description: "Google Apps Script（GAS）によるデータ転記の自動化、帳票処理、スプレッドシート連携を設計・実装します。法人向けGAS研修にも対応し、既存のGoogle Workspace環境を使った業務効率化と内製化を支援します。",
  },
  {
    path: "/services/rag",
    lang: "ja",
    pair: "/en/services/rag",
    title: "RAG開発・社内ナレッジ検索・社内FAQチャットボット | 劉 政成",
    h1: "RAG開発・社内ナレッジ検索",
    description: "社内ドキュメントを対象にRAGを構築し、社内ナレッジ検索や社内FAQへの応答を実装します。PoCでは実際の質問と回答根拠を確認し、実際の業務に適しているかを検証してから対象範囲を広げます。",
  },
  {
    path: "/services/claude-code-training",
    lang: "ja",
    pair: null,
    pair: "/en/services/claude-code-training",
    title: "法人向けClaude Code研修｜AIコーディング・開発効率化研修 | 劉 政成",
    h1: "法人向けClaude Code研修",
    description: "Claude Codeを使ったAIコーディングの法人向けハンズオン研修です。エンジニア・非エンジニアそれぞれの業務に合わせて内容を調整し、社内環境や利用ルールを確認したうえでオンライン・対面で実施します。",
  },
  {
    path: "/en/services/claude-code-training",
    lang: "en",
    h1: "Corporate Claude Code Training",
    pair: "/services/claude-code-training",
    title: "Corporate Claude Code Training | AI Coding Workshops | Masanari Ryu",
    description: "Hands-on corporate training in AI coding with Claude Code. Content is adjusted for engineers and non-engineers, and sessions are held online or on-site after confirming your internal environment and usage rules.",
  },
  {
    path: "/en/",
    lang: "en",
    pair: "/",
    title: "Generative AI & DX Consulting / Corporate AI Training in Japan | Masanari Ryu",
    h1: "Structure complex work.",
    description: "Masanari Ryu - Generative AI and DX consultant and corporate trainer based in Japan. Business process redesign (BPR), workflow automation, AI chatbot and RAG development, and hands-on corporate AI training.",
  },
  {
    path: "/en/services/consulting",
    lang: "en",
    pair: "/services/consulting",
    title: "Generative AI & DX Adoption Consulting | Masanari Ryu",
    h1: "AI & DX Consulting",
    description: "Support from on-site interviews, problem definition and as-is analysis through improvement design, rollout and operations. Adoption and ongoing use are supported as one continuous engagement, with the goal of enabling teams to manage the solution in-house.",
  },
  {
    path: "/en/services/bpr",
    lang: "en",
    pair: "/services/bpr",
    title: "BPR, Documentation Redesign & Process Standardization | Masanari Ryu",
    h1: "BPR, Process Improvement & Automation",
    description: "I begin by visualizing workflows and identifying duplication or knowledge bottlenecks in routine and back-office work. Processes are then redesigned, standardized and automated where appropriate, with implementation support when needed.",
  },
  {
    path: "/en/services/poc",
    lang: "en",
    pair: "/services/poc",
    title: "Generative AI PoC Development - AI Chatbots & RAG | Masanari Ryu",
    h1: "AI Solutions & PoC Development",
    description: "I prototype RAG-based internal knowledge search and FAQ responses, then test AI-agent automation and no-code or low-code operation where appropriate. Teams can use the prototype to validate business fit before full-scale development.",
  },
  {
    path: "/en/services/training",
    lang: "en",
    pair: "/services/training",
    title: "Corporate Generative AI Training & Hands-on Workshops | Masanari Ryu",
    h1: "Corporate AI & IT Training",
    description: "Programs are available as corporate training, internal training or seminars, with practical curricula designed to develop people who can apply digital transformation (DX) at work. In an IT infrastructure program for approximately 250 participants, supported around 30 learners, with 90–98% satisfaction in groups supported; Google Apps Script, Google Workspace and Claude Code are available training topics.",
  },
  {
    path: "/en/services/dify",
    lang: "en",
    pair: "/services/dify",
    title: "Dify Implementation Support & Corporate Training | Generative AI Apps | Masanari Ryu",
    h1: "Dify Implementation Support & Training",
    description: "Support for designing and building Dify chatbots, workflows and RAG applications, together with corporate hands-on training. In an existing Dify workshop, alternative access procedures and account setup guidance helped every participant complete the exercise.",
  },
  {
    path: "/en/services/n8n",
    lang: "en",
    pair: "/services/n8n",
    title: "Agent Tool Implementation & Business Automation | Masanari Ryu",
    h1: "Agent Tool Implementation & Business Automation",
    description: "Design and implementation of workflows using agent tools, connecting generative AI to existing business processes. Routine tasks such as data transfer and notifications, along with back-office work, are organized into workflows teams can operate in practice.",
  },
  {
    path: "/en/services/gas",
    lang: "en",
    pair: "/services/gas",
    title: "Google Apps Script & Google Workspace Automation | Masanari Ryu",
    h1: "Google Apps Script & Google Workspace Automation",
    description: "Design and implementation of automated data transfer, document processing and spreadsheet integration with Google Apps Script (GAS). Corporate GAS training is also available to help teams improve operations and build in-house capability within their existing Google Workspace environment.",
  },
  {
    path: "/en/services/rag",
    lang: "en",
    pair: "/services/rag",
    title: "RAG Development, Internal Knowledge Search & FAQ Chatbots | Masanari Ryu",
    h1: "RAG Development & Internal Knowledge Search",
    description: "RAG systems for internal documents, knowledge search and employee FAQ responses. A PoC tests real questions, answer quality and source evidence so business fit can be evaluated before the document scope is expanded.",
  },
  {
    path: "/cases",
    lang: "ja",
    pair: "/en/cases",
    title: "導入事例・実績 | 劉 政成",
    h1: "導入事例・実績",
    description: "生成AI・DX導入支援、業務改革（BPR）、AIチャットボット開発、法人研修の実績を事例としてまとめています。",
  },
  {
    path: "/cases/manual-redesign",
    lang: "ja",
    pair: "/en/cases/manual-redesign",
    title: "事例｜資本金5億円規模の企業の全社業務マニュアル再設計 | 劉 政成",
    h1: "業務構造・マニュアル再設計",
    description: "資本金5億円規模の企業で、複数部門の業務・承認フロー・関連資料を整理し、利用者視点で情報階層と導線を再設計。社内ウェブページとしての実装と、マニュアルを参照するRAGチャットボットの構築まで行った事例。",
  },
  {
    path: "/cases/ai-chatbot",
    lang: "ja",
    pair: "/en/cases/ai-chatbot",
    title: "事例｜ハイブリッド型AIチャットボット構築 | 劉 政成",
    h1: "ハイブリッド型AIチャットボット",
    description: "条件分岐とAIを組み合わせたチャットボットを構築し、月額SaaS型から自社運用型へ刷新。1日30件超の問い合わせに対応した事例。",
  },
  {
    path: "/cases/internal-enablement",
    lang: "ja",
    pair: "/en/cases/internal-enablement",
    title: "事例｜業務改善・内製化支援 | 劉 政成",
    h1: "業務改善・内製化支援",
    description: "GASによるデータ転記自動化とAI原稿制作フローの構築により、外注費と作業工数を削減した事例。",
  },
  {
    path: "/cases/corporate-training",
    lang: "ja",
    pair: "/en/cases/corporate-training",
    title: "事例｜大手企業向けITインフラ研修（約250名規模） | 劉 政成",
    h1: "大手企業向けITインフラ研修",
    description: "受講者約250名規模のITインフラ研修で6グループ・約30名を担当。オンラインで巡回しながら質問対応と議論支援を実施した事例。",
  },
  {
    path: "/en/cases",
    lang: "en",
    pair: "/cases",
    title: "Case Studies | Masanari Ryu",
    h1: "Case Studies",
    description: "Case studies in generative AI and digital transformation (DX) adoption, business process redesign (BPR), AI chatbot development and corporate training.",
  },
  {
    path: "/en/cases/manual-redesign",
    lang: "en",
    pair: "/cases/manual-redesign",
    title: "Case Study | Company-wide Business Manual Redesign | Masanari Ryu",
    h1: "Business Process & Documentation Redesign",
    description: "A case study on reorganizing workflows, approval processes and related materials across multiple departments at a company with approximately ¥500 million in capital and redesigning the information hierarchy and navigation from the user's perspective, through to implementation as an internal website and a RAG chatbot that refers to the manual.",
  },
  {
    path: "/en/cases/ai-chatbot",
    lang: "en",
    pair: "/cases/ai-chatbot",
    title: "Case Study | Hybrid AI Chatbot Development | Masanari Ryu",
    h1: "Hybrid AI Chatbot",
    description: "A case study on building a chatbot that combines rule-based branching and AI, replacing a monthly SaaS model with in-house operation and handling over 30 inquiries per day.",
  },
  {
    path: "/en/cases/internal-enablement",
    lang: "en",
    pair: "/cases/internal-enablement",
    title: "Case Study | Process Improvement & Internal Enablement | Masanari Ryu",
    h1: "Process Improvement & Internal Enablement",
    description: "A case study on reducing outsourcing costs and manual effort through GAS-based data transfer automation and an AI-assisted drafting workflow.",
  },
  {
    path: "/en/cases/corporate-training",
    lang: "en",
    pair: "/cases/corporate-training",
    title: "Case Study | Enterprise IT Infrastructure Training | Masanari Ryu",
    h1: "Enterprise IT Infrastructure Training",
    description: "A case study on an IT infrastructure program for approximately 250 participants, supporting six groups totaling around 30 people through online Q&A and discussion facilitation.",
  },
];

const htmlByPath = new Map();
for (const spec of routeSpecs) {
  const response = await worker.fetch(new Request(`${origin}${spec.path}`), env, ctx);
  assert.equal(response.status, 200, spec.path);
  assert.equal(response.headers.get("cache-control"), "no-cache", `${spec.path} HTML cache policy`);
  const html = await response.text();
  htmlByPath.set(spec.path, html);
  assert.match(html, new RegExp(`<html lang="${spec.lang}">`), spec.path);
  assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, `${spec.path} must have exactly one h1`);
  // 大見出しは言葉の切れ目で分けるだけで、文字は変えない
  if (/^(?:\/en)?\/(?:services|cases)/.test(spec.path)) assert.equal(html.match(/<h1>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, "").replaceAll("&amp;", "&"), spec.h1, `${spec.path} h1 text`);
  if (/^\/(?:services|cases)/.test(spec.path)) assert.match(html, /<h1><span class="phrase">/, `${spec.path} h1 phrases`);
  assert.match(html, />© Masanari Ryu</, `${spec.path} copyright`);
  assert.match(html, new RegExp(spec.h1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), spec.path);
  assert.equal(readTitle(html), spec.title, `${spec.path} title`);
  assert.equal(readMeta(html, "name", "description"), spec.description, `${spec.path} description`);
  assert.match(html, new RegExp(`<link rel="canonical" href="${origin.replaceAll(".", "\\.")}${spec.path}">`));
  if (spec.hreflang === false) {
    assert.doesNotMatch(html, /rel="alternate" hreflang=/, `${spec.path} must not have hreflang`);
  } else {
    const jaPath = spec.lang === "ja" ? spec.path : spec.pair;
    const enPath = spec.lang === "en" ? spec.path : spec.pair;
    assert.match(html, new RegExp(`hreflang="ja" href="${origin.replaceAll(".", "\\.")}${jaPath}`));
    assert.match(html, new RegExp(`hreflang="en" href="${origin.replaceAll(".", "\\.")}${enPath}`));
    assert.match(html, new RegExp(`hreflang="x-default" href="${origin.replaceAll(".", "\\.")}${jaPath}`));
  }
  assert.equal(readMeta(html, "property", "og:url"), `${origin}${spec.path}`);
  assert.equal(readMeta(html, "property", "og:locale"), spec.lang === "ja" ? "ja_JP" : "en_US");
  assert.equal(readMeta(html, "property", "og:title"), spec.title, `${spec.path} og:title`);
  assert.equal(readMeta(html, "property", "og:description"), spec.description, `${spec.path} og:description`);
  assert.doesNotMatch(html, /data-lang=|data-set-lang=/, `${spec.path} must not contain client-side language switching`);
}

const rootHtml = htmlByPath.get("/");
const publicAssetPaths = await Promise.all([
  assertFingerprintedAsset(rootHtml, "styles.css", "text/css; charset=utf-8"),
  assertFingerprintedAsset(rootHtml, "image-styles.css", "text/css; charset=utf-8"),
  assertFingerprintedAsset(rootHtml, "script.js", "text/javascript; charset=utf-8"),
]);
for (const [path, html] of htmlByPath) {
  for (const assetPath of publicAssetPaths) assert.ok(html.includes(assetPath), `${path} must reference ${assetPath}`);
  assert.doesNotMatch(html, /(?:href|src)="\/(?:styles|image-styles)\.css"/, `${path} unversioned stylesheet`);
  assert.doesNotMatch(html, /src="\/script\.js"/, `${path} unversioned script`);
}
assert.match(rootHtml, /google-site-verification" content="4KcB3y0_J74COBG1DZQkMwZ86nmtE7ghmLaMiTCfM9k"/);
assert.match(rootHtml, /https:\/\/masanari-ryu\.com\/#person/);
assert.match(rootHtml, /https:\/\/chocotto\.chat\/#app/);
assert.match(rootHtml, /https:\/\/note\.com\/ryuj1126/);
assert.match(rootHtml, /https:\/\/www\.lancers\.jp\/profile\/RyuMasanari/);
assert.match(rootHtml, /"@type": "WebSite"/);
assert.doesNotMatch(rootHtml, /https:\/\/ryu\.masanari75\.workers\.dev/);

const englishRoot = htmlByPath.get("/en/");
assert.match(englishRoot, /"@id": "https:\/\/masanari-ryu\.com\/#person"/);
assert.match(englishRoot, /"inLanguage": "en"/);
assert.doesNotMatch(englishRoot, /本文へ移動|サービスを見る|関連実績|お問い合わせへ/);

for (const path of routeSpecs.filter((spec) => spec.path.includes("/services/")).map((spec) => spec.path)) {
  const html = htmlByPath.get(path);
  assert.match(html, /"@type": "BreadcrumbList"/, path);
  assert.match(html, /"@type": "Service"/, path);
  assert.match(html, /"@id": "https:\/\/masanari-ryu\.com\/#person"/, path);
}

const claudeTrainingHtml = htmlByPath.get("/services/claude-code-training");
const claudeStructuredData = JSON.parse(claudeTrainingHtml.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)?.[1] ?? "{}");
assert.deepEqual(claudeStructuredData["@graph"].map((item) => item["@type"]), ["BreadcrumbList", "Service"]);
assert.deepEqual(claudeStructuredData["@graph"][0].itemListElement, [
  { "@type": "ListItem", position: 1, name: "トップ", item: `${origin}/` },
  { "@type": "ListItem", position: 2, name: "サービス", item: `${origin}/#services` },
  { "@type": "ListItem", position: 3, name: "法人向けAI・IT研修", item: `${origin}/services/training` },
  { "@type": "ListItem", position: 4, name: "法人向けClaude Code研修", item: `${origin}/services/claude-code-training` },
]);
assert.equal(claudeStructuredData["@graph"][1].name, "法人向けClaude Code研修");
assert.deepEqual(claudeStructuredData["@graph"][1].provider, { "@id": `${origin}/#person` });
assert.doesNotMatch(claudeTrainingHtml, /FAQPage/);
assert.match(claudeTrainingHtml, /<h2 class="service-intro-heading">Claude Code研修とは<\/h2>/);
for (const heading of [
  "対象者",
  "研修でできるようになること",
  "研修内容例",
  "カリキュラム例",
  "ハンズオン形式について",
  "エンジニア向け・非エンジニア向けの調整",
  "社内環境・セキュリティを考慮した実施",
  "オンライン／対面対応",
  "講師について",
]) {
  assert.match(claudeTrainingHtml, new RegExp(`<h3>${heading}<\\/h3>`), heading);
}
assert.match(claudeTrainingHtml, /約250名規模のITインフラ研修では約30名を担当し、担当グループで満足度90〜98%/);
assert.doesNotMatch(claudeTrainingHtml, /実績はまだありません/);
assertLinkText(claudeTrainingHtml, "/services/training", "法人向けAI・IT研修を見る", "Claude Code parent-service link");
assertLinkText(claudeTrainingHtml, "/cases/corporate-training", "約250名規模のITインフラ研修の事例", "Claude Code related case link");
assert.ok(claudeTrainingHtml.indexOf("faq-section") < claudeTrainingHtml.indexOf("service-contact"), "CONTACT must remain the final content section");

const casePaths = routeSpecs.filter((spec) => spec.path.includes("/cases")).map((spec) => spec.path);
for (const path of casePaths) {
  assert.match(htmlByPath.get(path), /"@type": "BreadcrumbList"/, path);
}

for (const path of casePaths.filter((path) => !path.endsWith("/cases"))) {
  const html = htmlByPath.get(path);
  const headings = path.startsWith("/en/")
    ? ["Overview", "Results", "Challenge", "What was difficult", "How I approached it", "Scope", "Technologies"]
    : ["概要", "結果", "課題", "難しかった点", "判断したこと", "担当範囲", "使用技術"];
  // 「難しかった点」「判断したこと」は、内容がある事例だけに出す
  const expected = path.endsWith("/manual-redesign") ? headings : headings.filter((_, index) => index !== 3 && index !== 4);
  const blocks = [...html.matchAll(/<article class="case-detail-block reveal"><h2>(.*?)<\/h2>([\s\S]*?)<\/article>/g)];
  assert.deepEqual(blocks.map((block) => block[1]), expected, `${path} section order`);
  for (const block of blocks) assert.ok(block[2].replace(/<[^>]+>/g, "").trim(), `${path} ${block[1]} must not be empty`);
}

for (const path of casePaths.filter((path) => path.startsWith("/en/"))) {
  assert.doesNotMatch(htmlByPath.get(path), /トップ|実績|概要|課題|担当範囲|使用技術|結果|関連サービス/, path);
}

// 数字の条件と、成約率がクライアントの報告値であること
for (const [path, text] of [
  ["/", "満足度は、受講後アンケート（5つ星評価）で星4以上の割合。90〜98%は約250名規模の研修の担当グループ（約30名）、96%は約40名規模の研修。"],
  ["/en/", "Satisfaction is the share of ratings of four stars or more in post-training surveys (five-star rating)."],
  ["/cases/corporate-training", "受講後アンケート（5つ星評価）で星4以上を付けた人の割合は、担当グループで90〜98%でした。"],
  ["/en/cases/corporate-training", "the share of people who gave four stars or more was 90–98% in the groups I supported."],
  ["/cases/ai-chatbot", "成約率は約4割です（2026年初め頃、クライアントからの報告値）。"],
  ["/en/cases/ai-chatbot", "approximately 40% (as reported by the client around early 2026)."],
  ["/cases", "社内ウェブページとしての実装、マニュアルを参照するRAGチャットボットの構築まで行いました。"],
  ["/en/cases", "through implementation as an internal website to building a RAG chatbot"],
  ["/services/bpr", "構造案が採用され、社内ウェブページとして実装し"],
  ["/en/services/bpr", "The proposed structure was adopted, and I implemented the manual as an internal website"],
]) assert.ok(htmlByPath.get(path).includes(text), `${path} must include: ${text}`);
for (const path of ["/", "/services/poc", "/services/rag"]) assert.ok(htmlByPath.get(path).includes("成約率約4割（クライアント報告値）"), `${path} conversion rate source`);
for (const path of ["/en/", "/en/services/poc", "/en/services/rag"]) assert.match(htmlByPath.get(path), /40%[^.]*\(client-reported\)/, `${path} conversion rate source`);

// 個人開発を作った理由は、LABだけに出す
for (const { path } of routeSpecs) {
  for (const [lab, reasons] of [
    ["/lab", ["録音が残り続けることにも不安がありました", "使う前のアカウント登録が面倒でした", "小学生の息子が遊べるように作りました"]],
    ["/en/lab", ["uneasy about recordings being kept indefinitely", "Registering an account before use was a hassle", "so that my son, who is in elementary school"]],
  ]) for (const reason of reasons) assert.equal(htmlByPath.get(path).includes(reason), path === lab, `${path}: ${reason}`);
}

assert.match(htmlByPath.get("/services/training"), /<h2>対応テーマ<\/h2>/);
assert.match(htmlByPath.get("/en/services/training"), /<h2>Training Topics<\/h2>/);
for (const path of ["/services/dify", "/services/n8n", "/services/gas", "/services/rag"]) {
  assert.match(htmlByPath.get(path), /<h2>対応内容<\/h2>/, path);
}
for (const path of ["/en/services/dify", "/en/services/n8n", "/en/services/gas", "/en/services/rag"]) {
  assert.match(htmlByPath.get(path), /<h2>What I Support<\/h2>/, path);
}
assert.match(rootHtml, /フリーランスの生成AI・DXコンサルタントとして、千葉・東京を中心に、全国オンラインで対応しています。/);
assert.match(htmlByPath.get("/services/bpr"), /業務可視化/);
assert.match(htmlByPath.get("/services/bpr"), /業務プロセス再設計/);
assert.match(htmlByPath.get("/services/bpr"), /定型業務/);
assert.match(htmlByPath.get("/services/bpr"), /バックオフィス業務/);
assert.match(htmlByPath.get("/services/poc"), /社内ナレッジ検索/);
assert.match(htmlByPath.get("/services/poc"), /社内FAQ/);
assert.match(htmlByPath.get("/services/poc"), /AIエージェント/);
assert.match(htmlByPath.get("/services/poc"), /ノーコード・ローコード/);
assert.match(htmlByPath.get("/services/training"), /企業研修/);
assert.match(htmlByPath.get("/services/training"), /社内研修/);
assert.match(htmlByPath.get("/services/training"), /セミナー/);
assert.match(htmlByPath.get("/services/training"), /人材育成/);
assert.match(htmlByPath.get("/services/training"), /DX人材/);
assert.match(htmlByPath.get("/services/training"), /Google Apps Script/);
assert.match(htmlByPath.get("/services/training"), /Google Workspace/);
assert.match(htmlByPath.get("/services/training"), /Claude Code/);
assert.match(htmlByPath.get("/services/consulting"), /活用支援/);
assert.match(htmlByPath.get("/services/consulting"), /伴走支援/);
assert.match(htmlByPath.get("/services/consulting"), /内製化/);
assert.match(htmlByPath.get("/services/consulting"), /定着支援/);

const specialistContent = {
  "/services/dify": {
    intro: [
      "Difyは、コードをほとんど書かずに生成AIアプリを組み立てられるツールです。チャットボット、AIワークフロー、社内ドキュメントを参照するRAGまで、画面上で構成できます。",
      "ただ、触ること自体は難しくありません。実際に難しいのは「自社のどの業務に、どう当てはめるか」です。ツールの使い方を覚えても、業務に接続できなければ使われないまま終わります。",
      "現場の業務を聞き取り、Difyで何を作るべきかという設計から、構築、社内への展開まで対応します。",
    ],
    scope: [
      ["業務ヒアリングと適用領域の見極め", "どの業務をDifyに任せ、どこは人が判断するかを切り分けます。AIに向かない業務を無理に載せません。"],
      ["チャットボット・AIワークフローの構築", "問い合わせ対応、社内FAQ、定型業務の処理フローを構成します。条件分岐とAIを組み合わせ、精度とコストの釣り合う形にします。"],
      ["RAGによる社内ナレッジ参照", "社内ドキュメントを読み込ませ、根拠を示しながら回答する仕組みを作ります。"],
      ["Difyハンズオン研修", "受講者が自分で操作しながら学ぶ形式です。講義とデモだけで終わらせず、手を動かす時間を必ず取ります。"],
    ],
    answers: [
      "前提知識は求めません。環境の準備段階でつまずく方が出ることを想定して、代替手順を用意したうえで進めます。全員が演習を最後まで完了できる状態を目標にしています。",
      "そこを前提に設計します。作って納めるだけでは、変更が必要になった時点で止まります。構成の意図を引き継げる形で残し、必要なら社内の担当者向けに操作研修まで行います。",
      "汎用のチャットに毎回同じ指示を打ち込む運用は、人によって結果がばらつきます。Difyで処理手順を標準化することで、利用者による出力品質のばらつきを抑えられます。",
    ],
  },
  "/services/n8n": {
    intro: [
      "エージェントツールを活用し、複数のサービスや業務プロセスをつないで作業の自動化を支援します。",
      "自動化で成果が出るかどうかは、ツール選びではなく何を自動化しないかで決まります。手順が固まっていない業務をそのまま自動化すると、例外が出るたびに壊れる仕組みができあがります。",
      "まず業務プロセスを可視化し、定型業務とそうでないものを切り分けてから、自動化の範囲を決めます。",
    ],
    scope: [
      ["業務プロセスの可視化と自動化範囲の設計", "今どう回っているかを書き出し、繰り返しが多い部分と判断が必要な部分を分けます。"],
      ["エージェントツールによるワークフロー構築", "サービス間の連携、データの受け渡し、エラー時の扱いまで含めて組みます。"],
      ["生成AIとの接続", "LLM APIを挟んで、分類・要約・下書き生成を自動化の途中に入れます。全部をAIに任せず、ルールで処理できるところはルールで処理します。"],
      ["バックオフィス業務・定型業務の自動化", "転記、集計、通知、帳票の整理など、毎日発生して毎回同じ手順のものから着手します。"],
      ["運用後の見直し", "動かし始めてから分かることがあります。想定と違った部分を調整します。"],
    ],
    answers: [
      "その切り分けから入ります。毎日発生していて、手順が決まっていて、人が判断する余地が少ない業務が最初の候補です。ヒアリングで洗い出します。",
      "なりません。今の運用を残したまま、転記や集計といった手作業の部分だけを自動化する形も取れます。",
      "引き継げる状態にすることを前提に組みます。構成が追える形で残し、必要なら担当者向けの操作説明まで行います。",
    ],
  },
  "/services/gas": {
    intro: [
      "Google Workspaceを使っている組織では、スプレッドシート、Googleフォーム、Gmail、ドライブの間の「転記」「集計」「通知」に多くの時間が使われています。Google Apps Script（GAS）は、この隙間を埋めるのに向いています。",
      "利点は、新しいツールを増やさずに済むことです。すでに使っている環境の中で完結するため、導入のハードルも、社内に説明するコストも低く抑えられます。",
    ],
    scope: [
      ["データ転記・集計・帳票作成の自動化", "複数のシートやフォームにまたがる手作業を減らします。"],
      ["Googleフォーム / スプレッドシート / Gmail / ドライブの連携", "申請、集計、通知までを一続きにします。"],
      ["法人向けGAS研修・Google Workspace研修", "実際の業務を題材にした実務型です。サンプルコードを写すだけの研修にはしません。"],
      ["内製化支援", "社内の担当者が読めて、書き換えられる状態にします。外部に頼み続けなくて済むことを目標にします。"],
    ],
    answers: [
      "全部を任せるのは現実的ではありませんが、「どこを直せば何が変わるか」が分かる状態にはできます。設定値を変える程度の変更は社内で完結するよう作ります。",
      "一つの業務からで構いません。毎日15分かかっている転記作業のような、小さく効果を確かめられるところから始めるほうが定着します。",
      "どちらでも対応します。作ったものを社内に引き継ぐ段階で研修を組み合わせる形が多いです。",
    ],
  },
  "/services/rag": {
    intro: [
      "RAG（検索拡張生成）は、社内のドキュメントを検索して、その内容をもとにAIが回答する仕組みです。一般的な生成AIが知らないことを答えてしまう問題に対して、根拠となる社内文書を参照させることで精度の向上を図ります。",
      "規程、業務マニュアル、過去の問い合わせ履歴、議事録。社内に蓄積されているのに探せない情報を、聞けば返ってくる状態を目指します。",
      "ただしRAGは、入れれば動くものではありません。元の文書が整理されていなければ、精度は上がりません。 業務マニュアルの再設計から関わることが多いのはこのためです。",
    ],
    scope: [
      ["社内ドキュメントを対象としたRAGの構築", "対象範囲の選定、読み込ませ方、回答時に根拠を示す形まで設計します。"],
      ["社内FAQ・社内問い合わせ対応の自動化", "同じ質問が繰り返し来ている窓口から着手します。"],
      ["AIチャットボットへの組み込み", "条件分岐で処理できるものはルールで返し、判断が必要なものだけAIに渡す構成にします。"],
      ["PoCで実際の業務に適しているかを検証", "本格開発の前に、実際に触って判断できる状態を作ります。使えないと分かることにも価値があります。"],
      ["対象文書の整理・構造化", "必要に応じて、業務マニュアルの再設計として対応します。"],
    ],
    answers: [
      "始められますが、精度は文書の状態に左右されます。まず対象を絞って試作し、どこを整えれば実用に足りるかを見極める進め方を取ります。整理そのものも業務範囲に含められます。",
      "対象範囲によります。全社ではなく一つの部署、一種類の文書に絞れば、短期間で触れる形にできます。まず小さく試して判断すると、手戻りを抑えられます。",
      "扱い方を決めるところからご相談ください。どの情報をどこまで渡すか、社内の方針や契約条件に合わせて構成を変えます。要件が固まっていない段階でも構いません。",
    ],
  },
};

for (const [path, content] of Object.entries(specialistContent)) {
  const html = htmlByPath.get(path);
  const text = decodeEntities(html.replace(/<[^>]+>/g, ""));
  assert.match(html, /class="service-intro"/, `${path} intro wrapper`);
  for (const paragraph of content.intro) assert.ok(text.includes(paragraph), `${path} intro: ${paragraph}`);
  for (const [title, description] of content.scope) {
    assert.ok(html.includes(`<h3>${title}</h3>`), `${path} scope title: ${title}`);
    assert.ok(text.includes(description), `${path} scope description: ${description}`);
  }
  for (const answer of content.answers) assert.ok(text.includes(answer), `${path} FAQ answer: ${answer}`);
}
assert.match(htmlByPath.get("/services/n8n"), /<strong>何を自動化しないか<\/strong>/);
assert.match(htmlByPath.get("/services/gas"), /<strong>新しいツールを増やさずに済む<\/strong>/);
assert.match(htmlByPath.get("/services/rag"), /<strong>元の文書が整理されていなければ、精度は上がりません。<\/strong>/);

const faqQuestions = {
  "/services/consulting": ["生成AIは何から始めればいいですか", "導入したものの社内で使われていません。どうすればいいですか", "中小企業でも依頼できますか"],
  "/services/bpr": ["業務が属人化しています。何から手をつければいいですか", "マニュアルを作ったのに使われません", "業務改善は何から始めればいいですか"],
  "/services/poc": ["社内のナレッジをAIで検索できるようにしたいのですが可能ですか", "PoCはどのくらいの期間で形になりますか", "既存のSaaS型チャットボットから移行できますか"],
  "/services/training": ["AIに詳しくない社員でも受講できますか", "オンラインでの開催は可能ですか", "対象者に合わせたカリキュラムは作れますか"],
  "/services/dify": ["Difyを触ったことがない社員でも研修を受けられますか", "Difyで作ったものは社内で運用し続けられますか", "ChatGPTやClaudeをそのまま使うのと何が違いますか"],
  "/services/n8n": ["どの業務から自動化すればいいか分かりません", "すでにExcelやスプレッドシートで回しています。作り直しになりますか", "作った後は自社で保守できますか"],
  "/services/gas": ["プログラミングができない社員でも保守できますか", "どのくらいの規模から依頼できますか", "研修だけ、開発だけでも依頼できますか"],
  "/services/rag": ["社内文書が整理されていなくても始められますか", "どのくらいの期間で試せますか", "機密情報を含む文書でも扱えますか"],
  "/services/claude-code-training": ["プログラミング未経験でも受講できますか", "社内のコードを使って演習できますか", "オンラインでの開催は可能ですか", "受講後の社内展開まで相談できますか"],
};
for (const [path, questions] of Object.entries(faqQuestions)) {
  const html = htmlByPath.get(path);
  assert.match(html, /<h2>よくあるご質問<\/h2>/, path);
  for (const question of questions) assert.match(html, new RegExp(`<h3>${question}<\\/h3>`), `${path} ${question}`);
  assert.doesNotMatch(html, /FAQPage/, `${path} must not include FAQPage structured data`);
}
// トップ：冒頭に画像は置かない（チャットと間違えて押されるため）。欄の並びと番号、LAB欄
for (const [path, html] of htmlByPath) assert.doesNotMatch(html, /portfolio-business/, path);
assert.equal((await worker.fetch(new Request(`${origin}/portfolio-business.webp`), env, ctx)).status, 404);
for (const [html, labPath] of [[rootHtml, "/lab"], [englishRoot, "/en/lab"]]) {
  assert.doesNotMatch(html.match(/<section class="hero"[\s\S]*?<\/section>/)[0], /<img|<figure/);
  const sections = [...html.matchAll(/<section class="[^"]*" id="([a-z]+)">/g)].map((match) => match[1]);
  assert.deepEqual(sections, ["home", "services", "projects", "lab", "training", "about", "skills", "contact"]);
  const numbers = [...html.matchAll(/<p class="eyebrow">(0\d — [A-Z]+)<\/p>/g)].map((match) => match[1]);
  assert.deepEqual(numbers, ["01 — SERVICES", "02 — PROJECTS", "03 — LAB", "04 — TRAINING", "05 — ABOUT", "06 — SKILLS", "07 — CONTACT"]);
  const lab = html.match(/<section class="section lab-section"[\s\S]*?<\/section>/)[0];
  assert.equal(lab.split('<article class="lab-card').length, 4);
  assert.equal(lab.split(`href="${labPath}"`).length, 2);
  assert.doesNotMatch(html.match(/<section class="section projects-section"[\s\S]*?<\/section>/)[0], new RegExp(`href="${labPath}"`));
}
// 英語ページには、日本語が写ったロゴや画面を使わない
for (const path of ["/en/", "/en/lab"]) {
  const html = await (await worker.fetch(new Request(`${origin}${path}`), env, ctx)).text();
  assert.doesNotMatch(html, /toybox-(?:adventure-)?logo|lab-chocotto-\w+\.png/, path);
  assert.match(html, /src="\/lab-toybox-play\.webp"/, path);
  assert.match(html, /src="\/lab-chocotto-chat-en\.webp"/, path);
}
for (const asset of ["lab-toybox-logo.webp", "lab-toybox-play.webp", "lab-chocotto-chat-en.webp", "lab-chocotto-settings-en.webp"]) {
  const response = await worker.fetch(new Request(`${origin}/${asset}`), env, ctx);
  assert.equal(response.status, 200, asset);
  assert.ok((await response.arrayBuffer()).byteLength < 78_000, `${asset} must stay lighter than the previous hero photo`);
}
for (const path of ["", "/en"].flatMap((prefix) => ["consulting", "bpr", "poc", "training", "dify", "n8n", "gas", "rag", "claude-code-training"].map((name) => `${prefix}/services/${name}`).concat(["manual-redesign", "ai-chatbot", "internal-enablement"].map((name) => `${prefix}/cases/${name}`)))) {
  const name = (path.startsWith("/en") ? "en-" : "") + path.split("/").pop();
  const html = htmlByPath.get(path);
  assert.match(html, /<figure class="diagram">/, path);
  for (const variant of ["wide", "tall"]) {
    const url = html.match(new RegExp(`/diagram-${name}-${variant}\\.svg\\?v=[0-9a-f]{8}`))?.[0];
    assert.ok(url, `${path} ${variant}`);
    const response = await worker.fetch(new Request(`${origin}${url}`), env, ctx);
    assert.equal(response.status, 200, url);
    assert.match(response.headers.get("content-type"), /^image\/svg\+xml/, url);
  }
}
for (const [path, html] of htmlByPath) assert.doesNotMatch(html, />undefined<|undefined"/, path);
// 英語ページに日本語を残さない（言語切り替えのリンク先などのURLは対象外）
for (const [path, html] of htmlByPath) if (path.startsWith("/en")) assert.doesNotMatch(html, /[ぁ-んァ-ヶ一-龥]/, path);
assert.match(rootHtml, /href="\/cases"/);
assert.match(englishRoot, /href="\/en\/cases"/);
assert.match(rootHtml, />実績<\/a>/);
assert.match(englishRoot, />CASE STUDIES<\/a>/);

const serviceCaseLinks = [
  ["/services/bpr", "/cases/manual-redesign", "全社業務マニュアルを再設計した事例"],
  ["/services/bpr", "/cases/internal-enablement", "外注費年間約60万円を削減した内製化の事例"],
  ["/services/gas", "/cases/internal-enablement", "GASでデータ転記を自動化した事例"],
  ["/services/poc", "/cases/ai-chatbot", "月額SaaS型から自社運用型へ刷新した事例"],
  ["/services/rag", "/cases/ai-chatbot", "1日30件超の問い合わせに対応した事例"],
  ["/services/training", "/cases/corporate-training", "約250名規模のITインフラ研修の事例"],
  ["/services/dify", "/cases/internal-enablement", "Difyを組み込んだAI原稿制作フローの事例"],
  ["/en/services/bpr", "/en/cases/manual-redesign", "How a company-wide business manual was redesigned"],
  ["/en/services/bpr", "/en/cases/internal-enablement", "How in-house enablement cut annual outsourcing costs by about ¥600,000"],
  ["/en/services/gas", "/en/cases/internal-enablement", "How GAS automated data transfer"],
  ["/en/services/poc", "/en/cases/ai-chatbot", "How a monthly SaaS chatbot was rebuilt for in-house operation"],
  ["/en/services/rag", "/en/cases/ai-chatbot", "How the chatbot handled more than 30 inquiries per day"],
  ["/en/services/training", "/en/cases/corporate-training", "IT infrastructure training for approximately 250 participants"],
  ["/en/services/dify", "/en/cases/internal-enablement", "How Dify was used in an AI-assisted drafting workflow"],
];
for (const [path, href, label] of serviceCaseLinks) assertLinkText(htmlByPath.get(path), href, label, `${path} -> ${href}`);

for (const path of ["/services/n8n", "/en/services/n8n"]) {
  const html = htmlByPath.get(path);
  assert.doesNotMatch(html, /href="(?:\/en)?\/cases\/internal-enablement"/, `${path} must not link to internal enablement`);
  assert.doesNotMatch(html, /<h3>(?:業務改善・内製化支援|Process Improvement &amp; Enablement)<\/h3>/, `${path} must not retain the removed card`);
}

const caseServiceLinks = [
  ["/cases/manual-redesign", "/services/bpr", "BPR・業務改善・自動化のサービス"],
  ["/cases/internal-enablement", "/services/bpr", "BPR・業務改善・自動化のサービス"],
  ["/cases/internal-enablement", "/services/gas", "Google Apps Script・Google Workspace 業務効率化"],
  ["/cases/ai-chatbot", "/services/poc", "AIソリューション・PoC開発のサービス"],
  ["/cases/ai-chatbot", "/services/rag", "RAG開発・社内ナレッジ検索"],
  ["/cases/corporate-training", "/services/training", "法人向けAI・IT研修のサービス"],
  ["/en/cases/manual-redesign", "/en/services/bpr", "BPR, Process Improvement & Automation Services"],
  ["/en/cases/internal-enablement", "/en/services/bpr", "BPR, Process Improvement & Automation Services"],
  ["/en/cases/internal-enablement", "/en/services/gas", "Google Apps Script & Google Workspace Automation"],
  ["/en/cases/ai-chatbot", "/en/services/poc", "AI Solutions & PoC Development Services"],
  ["/en/cases/ai-chatbot", "/en/services/rag", "RAG Development & Internal Knowledge Search"],
  ["/en/cases/corporate-training", "/en/services/training", "Corporate AI & IT Training Services"],
];
for (const [path, href, label] of caseServiceLinks) assertLinkText(htmlByPath.get(path), href, label, `${path} -> ${href}`);

for (const [path, prefix] of [["/cases", ""], ["/en/cases", "/en"]]) {
  const html = htmlByPath.get(path);
  const relatedSection = html.match(/<section class="case-related-service case-index-related-services"[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.equal((relatedSection.match(/class="case-related-card(?:\s|"?)/g) ?? []).length, 4, `${path} related-service card count`);
  const labels = path === "/cases"
    ? ["AI・DXコンサルティング", "BPR・業務改善・自動化", "AIソリューション・PoC開発", "法人向けAI・IT研修"]
    : ["AI & DX Consulting", "BPR, Process Improvement & Automation", "AI Solutions & PoC Development", "Corporate AI & IT Training"];
  for (const [index, slug] of ["consulting", "bpr", "poc", "training"].entries()) {
    assertLinkText(relatedSection, `${prefix}/services/${slug}`, labels[index], `${path} related ${slug}`);
  }
  assert.ok(html.indexOf("case-index-section") < html.indexOf("case-index-related-services"), `${path} related services follow the case cards`);
}

assert.match(htmlByPath.get("/services/training"), /href="\/services\/dify"/);
assert.match(htmlByPath.get("/services/training"), /href="\/services\/gas"/);
assert.match(htmlByPath.get("/services/training"), /<span class="result-index">01<\/span>[\s\S]*?href="\/services\/claude-code-training"/);
assertLinkText(htmlByPath.get("/services/training"), "/services/claude-code-training", "Claude Code / AIコーディング", "training topic link");
assertLinkText(htmlByPath.get("/en/services/training"), "/en/services/claude-code-training", "Claude Code / AI Coding", "English training topic link");
assert.match(htmlByPath.get("/services/poc"), /href="\/services\/n8n"/);
assert.match(htmlByPath.get("/services/poc"), /href="\/services\/rag"/);
assert.match(htmlByPath.get("/services/dify"), /href="\/services\/training"/);
assert.match(htmlByPath.get("/services/gas"), /href="\/services\/training"/);
assert.match(htmlByPath.get("/services/n8n"), /href="\/services\/poc"/);
assert.match(htmlByPath.get("/services/rag"), /href="\/services\/poc"/);

for (const asset of ["visual-workflow.webp", "visual-poc.webp", "visual-training.webp"]) {
  const response = await worker.fetch(new Request(`${origin}/${asset}`), env, ctx);
  assert.equal(response.status, 200, asset);
  assert.equal(response.headers.get("content-type"), "image/webp", asset);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.ok(bytes.byteLength > 40_000, asset);
  assert.equal(bytes.subarray(0, 4).toString("ascii"), "RIFF", `${asset} RIFF signature`);
  assert.equal(bytes.subarray(8, 12).toString("ascii"), "WEBP", `${asset} WEBP signature`);
  assert.equal(
    bytes.indexOf(Buffer.from([0xef, 0xbf, 0xbd])),
    -1,
    `${asset} must not contain UTF-8 replacement bytes`,
  );
}

const slashRedirect = await worker.fetch(new Request(`${origin}/services/poc/`), env, ctx);
assert.equal(slashRedirect.status, 301);
assert.equal(slashRedirect.headers.get("location"), `${origin}/services/poc`);
const englishRootRedirect = await worker.fetch(new Request(`${origin}/en`), env, ctx);
assert.equal(englishRootRedirect.status, 301);
assert.equal(englishRootRedirect.headers.get("location"), `${origin}/en/`);
const caseSlashRedirect = await worker.fetch(new Request(`${origin}/cases/ai-chatbot/`), env, ctx);
assert.equal(caseSlashRedirect.status, 301);
assert.equal(caseSlashRedirect.headers.get("location"), `${origin}/cases/ai-chatbot`);
const englishPrivacy = await (await worker.fetch(new Request(`${origin}/en/privacy`), env, ctx)).text();
assert.match(englishPrivacy, /<h1>Privacy Policy<\/h1>/);
assert.match(englishPrivacy, /hreflang="ja" href="https:\/\/masanari-ryu\.com\/privacy"/);
assert.match(englishRoot, /href="\/en\/privacy"/);

// メニュー：PCとスマホの両方にLAB。裏ページへの入口は3本線メニューだけ
for (const { path, lang } of routeSpecs) {
  const html = htmlByPath.get(path);
  const labPath = lang === "ja" ? "/lab" : "/en/lab";
  for (const name of ["desktop-nav", "mobile-nav"]) {
    const nav = html.match(new RegExp(`<nav class="${name}"[\\s\\S]*?<\\/nav>`))?.[0] ?? "";
    assert.equal(nav.split(`<a href="${labPath}">LAB</a>`).length, 2, `${path} ${name} LAB link`);
    assert.equal(nav.includes("/secret"), name === "mobile-nav", `${path} ${name} secret link`);
  }
  assert.equal(html.split('href="/secret"').length, 2, `${path} must link to the secret page once`);
}

// 専門サービスには番号を付けず、主要4サービスの番号は残す
for (const [slug, number] of [["consulting", "01"], ["training", "02"], ["bpr", "03"], ["poc", "04"], ["dify"], ["n8n"], ["gas"], ["rag"], ["claude-code-training"]]) {
  assert.ok(htmlByPath.get(`/services/${slug}`).includes(`<p class="eyebrow">${number ? `SERVICE ${number}` : "専門サービス"}</p><h1>`), `/services/${slug} eyebrow`);
  assert.ok(htmlByPath.get(`/en/services/${slug}`).includes(`<p class="eyebrow">${number ? `SERVICE ${number}` : "SPECIALIST SERVICE"}</p><h1>`), `/en/services/${slug} eyebrow`);
}

// 404：サイト共通のデザインで、言語に合わせて案内する
for (const [path, lang, home, h1] of [
  ["/no-such-page", "ja", "/", "ページが見つかりません"],
  ["/services/no-such-page", "ja", "/", "ページが見つかりません"],
  ["/no-such-file.png", "ja", "/", "ページが見つかりません"],
  ["/404.html", "ja", "/", "ページが見つかりません"],
  ["/en/no-such-page", "en", "/en/", "Page not found"],
  ["/en/services/no-such-page/", "en", "/en/", "Page not found"],
  ["/en/404.html", "en", "/en/", "Page not found"],
]) {
  const response = await worker.fetch(new Request(`${origin}${path}`), env, ctx);
  assert.equal(response.status, 404, path);
  assert.equal(response.headers.get("content-type"), "text/html; charset=utf-8", path);
  assert.equal(response.headers.get("cache-control"), "no-cache", path);
  const html = await response.text();
  assert.match(html, new RegExp(`<html lang="${lang}">`), path);
  assert.equal(readMeta(html, "name", "robots"), "noindex", path);
  assert.doesNotMatch(html, /rel="canonical"|hreflang=|og:url|undefined/, path);
  assert.equal(html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, ""), h1, path);
  const main = html.match(/<main[\s\S]*<\/main>/)[0];
  for (const href of [home, `${home}#services`, `${home}#contact`]) assert.ok(main.includes(`href="${href}"`), `${path} ${href}`);
  for (const assetPath of publicAssetPaths) assert.ok(html.includes(assetPath), `${path} must reference ${assetPath}`);
  if (lang === "en") assert.doesNotMatch(html, /[ぁ-んァ-ヶ一-龥]/, path);
  const headResponse = await worker.fetch(new Request(`${origin}${path}`, { method: "HEAD" }), env, ctx);
  assert.equal(headResponse.status, 404, `${path} HEAD`);
  assert.equal(await headResponse.text(), "", `${path} HEAD body`);
}
const apiNotFound = await worker.fetch(new Request(`${origin}/api/no-such-endpoint`), env, ctx);
assert.equal(apiNotFound.status, 404);
assert.deepEqual(await apiNotFound.json(), { error: "Not found" });

const sitemapResponse = await worker.fetch(new Request(`${origin}/sitemap.xml`), env, ctx);
assert.equal(sitemapResponse.status, 200);
const sitemap = await sitemapResponse.text();
assert.equal((sitemap.match(/<loc>/g) ?? []).length, 36);
assert.doesNotMatch(sitemap, /<loc>[^<]*\/secret<\/loc>/);
assert.doesNotMatch(sitemap, /404/);
assert.equal((sitemap.match(/hreflang="x-default"/g) ?? []).length, 36);

const oldHost = await worker.fetch(new Request("https://ryu.masanari75.workers.dev/secret?from=old"), env, ctx);
assert.equal(oldHost.status, 301);
assert.equal(oldHost.headers.get("location"), "https://masanari-ryu.com/secret?from=old");

const chatgptHost = await worker.fetch(new Request("https://masanari-ryu-ai-dx.ryujhon.chatgpt.site/"), env, ctx);
assert.equal(chatgptHost.status, 301);
assert.equal(chatgptHost.headers.get("location"), "https://masanari-ryu.com/");

const canonicalProxy = await worker.fetch(new Request("https://masanari-ryu-ai-dx.ryujhon.chatgpt.site/", {
  headers: { "cf-worker": "masanari-ryu.com" },
}), env, ctx);
assert.equal(canonicalProxy.status, 200);

const legacyProxy = await worker.fetch(new Request("https://masanari-ryu-ai-dx.ryujhon.chatgpt.site/secret?from=legacy", {
  headers: { "cf-worker": "masanari75.workers.dev" },
}), env, ctx);
assert.equal(legacyProxy.status, 301);
assert.equal(legacyProxy.headers.get("location"), "https://masanari-ryu.com/secret?from=legacy");

const secret = await worker.fetch(new Request("https://masanari-ryu.com/secret"), env, ctx);
assert.equal(secret.status, 200);
assert.equal(secret.headers.get("cache-control"), "no-cache", "/secret HTML cache policy");
const secretHtml = await secret.text();
assert.match(secretHtml, /access-counter/);
assert.match(secretHtml, /<meta name="robots" content="noindex, follow">/);
assert.equal(readTitle(secretHtml), "Ryuのホームページ｜裏ほーむぺーじ");
assert.equal(
  readMeta(secretHtml, "name", "description"),
  "Ryuの裏ホームページ。見た目は2000年、仕事内容は2026年。AI/DX支援、企業研修、業務自動化について紹介しています。",
);
assert.equal(readMeta(secretHtml, "property", "og:site_name"), "Ryuのホームページ");
assert.equal(readMeta(secretHtml, "property", "og:title"), "Ryuのホームページ｜裏ほーむぺーじ");
assert.equal(readMeta(secretHtml, "property", "og:image:alt"), "Ryuのホームページ｜見た目は2000年、中身はAI/DX");
assert.equal(readMeta(secretHtml, "name", "twitter:title"), "Ryuのホームページ｜裏ほーむぺーじ");
assert.equal(readMeta(secretHtml, "name", "twitter:description"), "見た目は2000年、中身はAI/DX。Ryuの裏ホームページです。");
assert.match(secretHtml, /Ryuのホームページへ<br class="mobile-break">ようこそ！/);
assert.match(secretHtml, /id="questions"[\s\S]*Q7\. 初めて作ったゲームは？[\s\S]*id="race-canvas"/);
assert.doesNotMatch(secretHtml, /index\.html/);
await assertFingerprintedAsset(secretHtml, "secret-dialup.js", "text/javascript; charset=utf-8");
assert.match(secretHtml, /<dialog id="dialup"/);
// 合言葉の欄は飾りで、入力できる欄にはしない
assert.doesNotMatch(secretHtml, /type="password"/);
// 音が急に鳴らないよう、最初は「接続する」「キャンセル」だけを見せる
assert.match(secretHtml, /<button id="dialup-connect" type="button" autofocus>接続する[^\n]*?<\/button><button type="button" data-dialup="back">キャンセル/);
assert.match(secretHtml, /<div id="dialup-status" class="dialup-status" role="log"[^>]*><p>待機中です。<\/p><\/div>/);
await assertFingerprintedAsset(secretHtml, "secret-games.js", "text/javascript; charset=utf-8");
await assertFingerprintedAsset(secretHtml, "secret-sound.js", "text/javascript; charset=utf-8");
// 効果音はゲームより先に読み込み、3つのゲームすべてに音を消すボタンを置く
assert.ok(secretHtml.indexOf("/secret-sound.") < secretHtml.indexOf("/secret-games."));
assert.equal(secretHtml.split("data-sound-toggle").length, 4);
assert.match(secretHtml, /♪♪ ようこそRyuの裏ページへ！/);
assert.match(secretHtml, /aria-label="Ryu 表のホームページへ"/);
assert.match(secretHtml, /RYU's HOMEPAGE/);
assert.doesNotMatch(secretHtml, /Nekko Lab|NEKKO LAB/);
assert.ok(secretHtml.indexOf('id="works"') < secretHtml.indexOf('id="game"'));
assert.ok(secretHtml.indexOf('id="game"') < secretHtml.indexOf('id="diary"'));
assert.match(secretHtml, /href="#works">\[ WORKS \]<\/a>\s*<a href="#questions">\[ 100の質問 \]<\/a>\s*<a href="#game">\[ GAME \]<\/a>\s*<a href="#diary">\[ DIARY \]<\/a>/);
assert.match(secretHtml, /<h2 id="game-title">★ ハエたたきゲーム ★<\/h2>/);
assert.match(secretHtml, /class="game-scoreboard" aria-live="polite"/);
assert.match(secretHtml, /id="game-score"[^>]*>000000<\/output>/);
assert.match(secretHtml, /id="game-high"[^>]*>000000<\/output>/);
assert.match(secretHtml, /id="game-time"[^>]*>30<\/output>/);
assert.match(secretHtml, /id="game-countdown" class="game-countdown" aria-hidden="true" hidden/);
assert.match(secretHtml, /id="game-result" class="game-result" role="status" aria-live="polite" hidden/);
assert.match(secretHtml, /class="game-result-title"/);
assert.match(secretHtml, /class="game-result-score"/);
assert.match(secretHtml, /class="game-result-breakdown"/);
assert.match(secretHtml, /id="game-result-black"/);
assert.match(secretHtml, /id="game-result-silver"/);
assert.match(secretHtml, /id="game-result-gold"/);
assert.match(secretHtml, /銀バエは2倍、めったに出ない金バエは3倍/);
assert.doesNotMatch(secretHtml, /赤いやつ/);
assert.match(secretHtml, /id="game-ranking-form"[^>]*hidden/);
assert.match(secretHtml, /id="game-ranking-name"[^>]*maxlength="12"/);
assert.match(secretHtml, />登録する<\/button><button id="game-ranking-skip"[^>]*>やめておく<\/button>/);
assert.match(secretHtml, /<h3 id="game-ranking-title">★ ハイスコアランキング ★<\/h3>/);
assert.match(secretHtml, /<th scope="col">順位<\/th><th scope="col">お名前<\/th><th scope="col">スコア<\/th><th scope="col">日付<\/th>/);
assert.match(secretHtml, /まだ記録がありません。一番乗りをどうぞ！/);
assert.match(secretHtml, /※ このゲームはJavaScriptを使用しています。/);
await assertFingerprintedAsset(secretHtml, "secret.css", "text/css; charset=utf-8");
await assertFingerprintedAsset(secretHtml, "secret.js", "text/javascript; charset=utf-8");
assert.doesNotMatch(secretHtml, /(?:href|src)="\/?secret\.(?:css|js)"/, "secret unversioned assets");

const secretJs = await readFile(new URL("../dist/secret.js", import.meta.url), "utf8");
const secretCss = await readFile(new URL("../dist/secret.css", import.meta.url), "utf8");
assert.match(secretJs, /document\.createElement\('button'\)/);
assert.match(secretJs, /const r=Math\.random\(\)/);
assert.match(secretJs, /const kind=r<0\.04\?'gold':r<0\.16\?'silver':'black'/);
assert.match(secretJs, /const speed=kind==='gold'\?124:kind==='silver'\?93:62/);
assert.match(secretJs, /kind==='gold'\?'金バエ、30点':kind==='silver'\?'銀バエ、20点':'ハエ、10点'/);
assert.match(secretJs, /marker\.textContent=kind==='gold'\?'★':'☆'/);
assert.doesNotMatch(secretJs, /isRed|redHits|normalHits|248|0\.125/);
assert.match(secretJs, /const gameDuration=30000/);
assert.match(secretJs, /\{until:10000,maxFlies:3,spawnInterval:500,lifetime:2000\}/);
assert.match(secretJs, /\{until:20000,maxFlies:5,spawnInterval:280,lifetime:1600\}/);
assert.match(secretJs, /\{until:25000,maxFlies:7,spawnInterval:180,lifetime:1200\}/);
assert.match(secretJs, /\{until:gameDuration,maxFlies:10,spawnInterval:110,lifetime:900\}/);
assert.match(secretJs, /expiresAt:now\+difficulty\.lifetime/);
assert.match(secretJs, /nextSpawnAt=now\+difficulty\.spawnInterval/);
assert.doesNotMatch(secretJs, /const maxFlies=/);
assert.doesNotMatch(secretJs, /progress/);
assert.match(secretJs, /let blackHits=0;\s*let silverHits=0;\s*let goldHits=0/);
assert.match(secretJs, /if\(fly\.kind==='gold'\)goldHits\+=1;\s*else if\(fly\.kind==='silver'\)silverHits\+=1;\s*else blackHits\+=1/);
assert.match(secretJs, /blackHits=0;\s*silverHits=0;\s*goldHits=0/);
assert.match(secretJs, /resultTitle\.textContent='TIME UP！'/);
assert.match(secretJs, /resultScore\.textContent='スコア：'\+formatCounter\(score\)/);
assert.match(secretJs, /resultBlack\.textContent=formatResultLine\('黒バエ',blackHits,10\)/);
assert.match(secretJs, /resultSilver\.textContent=formatResultLine\('銀バエ',silverHits,20\)/);
assert.match(secretJs, /resultGold\.textContent=formatResultLine\('金バエ',goldHits,30\)/);
assert.match(secretJs, /score=blackScore\+silverScore\+goldScore/);
assert.doesNotMatch(secretJs, /result\.textContent='TIME UP/);
assert.doesNotMatch(secretJs, /innerHTML/);
assert.match(secretJs, /nameCell\.textContent=String\(entry\.name\|\|'名無しさん'\)/);
assert.match(secretJs, /scoreCell\.textContent=formatCounter\(entry\.score\)/);
assert.match(secretJs, /fetch\('\/api\/secret\/scores'/);
assert.match(secretJs, /items\.length<5\|\|finalScore>Number\(items\[4\]\.score\)/);
assert.match(secretJs, /entryStatus\.textContent='登録できませんでした。時間を置いてお試しください。'/);
assert.match(secretJs, /window\.localStorage\.getItem/);
assert.match(secretJs, /window\.localStorage\.setItem/);
assert.match(secretJs, /prefers-reduced-motion: reduce/);
assert.match(secretJs, /game-time-counter--last-five/);
assert.match(secretJs, /const value=running&&shownTime>0&&shownTime<=5\?shownTime:null/);
assert.match(secretJs, /countdown\.textContent=String\(value\)/);
assert.match(secretJs, /countdown\.classList\.add\('game-countdown--active'\)/);
assert.match(secretCss, /\.game-fly\{[^}]*width:48px;[^}]*height:48px;/);
assert.match(secretCss, /\.fly-game-area\{[^}]*max-width:480px;[^}]*height:320px;/);
assert.match(secretCss, /\.game-time-counter--last-five\{[^}]*color:#ff6767/);
assert.match(secretCss, /\.game-countdown\{[^}]*z-index:1;[^}]*opacity:\.35;[^}]*pointer-events:none/);
assert.match(secretCss, /\.game-fly\{[^}]*z-index:2/);
assert.match(secretCss, /animation:countdown-fade \.82s ease-out both/);
assert.match(secretCss, /@media \(prefers-reduced-motion:reduce\)\{[\s\S]*\.game-countdown--active\{animation:none;opacity:\.35/);
assert.match(secretCss, /border:5px inset/);
assert.match(secretCss, /background-color:#ffffe0/);
assert.match(secretCss, /\.game-fly--silver \.fly-emoji\{[^}]*grayscale\(1\)[^}]*brightness\(1\.25\)/);
assert.match(secretCss, /\.game-fly--gold \.fly-emoji\{[^}]*sepia\(1\)[^}]*hue-rotate\(355deg\)/);
assert.match(secretCss, /\.fly-marker\{[^}]*pointer-events:none/);
assert.match(secretCss, /\.game-result-breakdown li\{[^}]*white-space:pre/);
assert.match(secretCss, /\.game-result-breakdown\{[^}]*font-family:"Courier New"/);
assert.match(secretCss, /\.game-ranking-table\{/);
assert.match(secretCss, /\.game-ranking-form\{/);

const firstState = await worker.fetch(new Request("https://masanari-ryu.com/api/secret/state"), env, ctx);
assert.equal(firstState.status, 200);
const firstCookie = firstState.headers.get("set-cookie");
const firstData = await firstState.json();
assert.equal(firstData.count, 1025);
assert.equal(firstData.posts.length, 3);
assert.equal(firstData.posts.find((post) => post.id === 3)?.message, "1000番でした！\n懐かしいホームページですね。");

database.prepare("UPDATE bbs_posts SET message = ? WHERE id = 3").run("2000番でした！\n懐かしいホームページですね。");

const secondState = await worker.fetch(new Request("https://masanari-ryu.com/api/secret/state", {
  headers: { cookie: firstCookie.split(";", 1)[0] },
}), env, ctx);
const secondData = await secondState.json();
assert.equal(secondData.count, 1025);
assert.equal(secondData.posts.find((post) => post.id === 3)?.message, "1000番でした！\n懐かしいホームページですね。");

const initialScoresResponse = await worker.fetch(new Request("https://masanari-ryu.com/api/secret/scores"), env, ctx);
assert.equal(initialScoresResponse.status, 200);
assert.equal(initialScoresResponse.headers.get("cache-control"), "no-store");
assert.deepEqual(await initialScoresResponse.json(), { scores: [] });

const scoreRequest = ({ name = "Player", score, ip }) => new Request("https://masanari-ryu.com/api/secret/scores", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    origin: "https://masanari-ryu.com",
    "cf-connecting-ip": ip,
    "user-agent": "score-worker-test",
  },
  body: JSON.stringify({ name, score }),
});

for (const [index, invalidScore] of ["100", -10, 10.5, 2010, 15].entries()) {
  const response = await worker.fetch(scoreRequest({ score: invalidScore, ip: `203.0.113.${20 + index}` }), env, ctx);
  assert.equal(response.status, 400, `invalid score ${String(invalidScore)}`);
}

const sanitizedScoreResponse = await worker.fetch(scoreRequest({
  name: "  <b>ハエ\n将軍</b><i>ABCDEFGHIJKLMN</i>  ",
  score: 480,
  ip: "203.0.113.30",
}), env, ctx);
assert.equal(sanitizedScoreResponse.status, 201);
const sanitizedScoreData = await sanitizedScoreResponse.json();
assert.equal(sanitizedScoreData.rank, 1);
assert.equal(sanitizedScoreData.scores[0].name, "ハエ将軍ABCDEFGH");
assert.equal(sanitizedScoreData.scores[0].score, 480);
assert.equal(sanitizedScoreData.scores[0].rank, 1);
assert.ok(sanitizedScoreData.scores[0].created_at);
assert.equal("id" in sanitizedScoreData.scores[0], false);

const scoreRateLimited = await worker.fetch(scoreRequest({ score: 490, ip: "203.0.113.30" }), env, ctx);
assert.equal(scoreRateLimited.status, 429);
assert.equal(scoreRateLimited.headers.get("retry-after"), "60");

const anonymousScoreResponse = await worker.fetch(scoreRequest({
  name: "  <i> </i>\n  ",
  score: 470,
  ip: "203.0.113.31",
}), env, ctx);
assert.equal(anonymousScoreResponse.status, 201);
assert.equal((await anonymousScoreResponse.json()).scores[1].name, "名無しさん");

const maximumScoreResponse = await worker.fetch(scoreRequest({ score: 2000, ip: "203.0.113.32" }), env, ctx);
assert.equal(maximumScoreResponse.status, 201);
assert.equal((await maximumScoreResponse.json()).scores[0].score, 2000);

database.exec("DELETE FROM secret_scores");
database.exec("DELETE FROM score_rate_limits");
const insertScore = database.prepare("INSERT INTO secret_scores (name, score, created_at) VALUES (?, ?, ?)");
insertScore.run("同点・後発", 500, "2020-09-21T10:00:00.000Z");
insertScore.run("同点・先発", 500, "2020-09-21T09:00:00.000Z");
insertScore.run("第三位", 490, "2020-09-21T08:00:00.000Z");
insertScore.run("第四位", 480, "2020-09-21T08:00:00.000Z");
insertScore.run("第五位", 470, "2020-09-21T08:00:00.000Z");
insertScore.run("圏外", 460, "2020-09-21T08:00:00.000Z");

const orderedScoresResponse = await worker.fetch(new Request("https://masanari-ryu.com/api/secret/scores"), env, ctx);
const orderedScores = (await orderedScoresResponse.json()).scores;
assert.deepEqual(orderedScores.map((entry) => entry.name), ["同点・先発", "同点・後発", "第三位", "第四位", "第五位"]);
assert.deepEqual(orderedScores.map((entry) => entry.rank), [1, 2, 3, 4, 5]);
assert.equal(database.prepare("SELECT COUNT(*) AS count FROM secret_scores").get().count, 5);

const outsideTopFiveResponse = await worker.fetch(scoreRequest({ score: 470, ip: "203.0.113.40" }), env, ctx);
assert.equal(outsideTopFiveResponse.status, 201);
assert.deepEqual(await outsideTopFiveResponse.json(), { rank: null });
assert.equal(database.prepare("SELECT COUNT(*) AS count FROM secret_scores").get().count, 5);

const firstPlaceResponse = await worker.fetch(scoreRequest({ name: "新記録", score: 510, ip: "203.0.113.41" }), env, ctx);
assert.equal(firstPlaceResponse.status, 201);
const firstPlaceData = await firstPlaceResponse.json();
assert.equal(firstPlaceData.rank, 1);
assert.equal(firstPlaceData.scores.length, 5);
assert.equal(firstPlaceData.scores[0].name, "新記録");
assert.equal(firstPlaceData.scores[0].score, 510);
assert.equal(database.prepare("SELECT COUNT(*) AS count FROM secret_scores").get().count, 5);

const postRequest = () => new Request("https://masanari-ryu.com/api/secret/posts", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    origin: "https://masanari-ryu.com",
    "cf-connecting-ip": "203.0.113.10",
    "user-agent": "worker-test",
  },
  body: JSON.stringify({ name: "テスト", title: "動作確認", message: "投稿できます。", website: "" }),
});
const posted = await worker.fetch(postRequest(), env, ctx);
assert.equal(posted.status, 201);
assert.equal((await posted.json()).post.id, 4);

const limited = await worker.fetch(postRequest(), env, ctx);
assert.equal(limited.status, 429);

const postAs = (body) => worker.fetch(new Request("https://masanari-ryu.com/api/secret/posts", {
  method: "POST",
  headers: { "content-type": "application/json", origin: "https://masanari-ryu.com", "cf-connecting-ip": "203.0.113.11" },
  body: JSON.stringify({ name: "テスト", title: "確認", message: "本文", website: "", ...body }),
}), env, ctx);
for (const name of ["管理人", " 管 理 人 ", "★管理人★"]) assert.equal((await postAs({ name })).status, 400, name);
for (const message of ["https://example.com", "ｗｗｗ．example.com"]) assert.equal((await postAs({ message })).status, 400, message);
for (let index = 0; index < 11; index += 1) {
  database.prepare("UPDATE bbs_rate_limits SET last_post_at = 0").run();
  assert.equal((await postAs({})).status, index < 10 ? 201 : 429, `bbs daily limit ${index}`);
}

await Promise.all(waits);
console.log("Localized routes, SEO metadata, structured data, sitemap, counter, BBS, fly-game ranking, and rate limiting passed.");

for (const kind of ["consulting", "training", "bpr", "poc"]) {
 const iconResponse = await worker.fetch(new Request(`https://masanari-ryu.com/icon-${kind}-v2.svg`), {}, {});
 assert.equal(iconResponse.status, 200);
 assert.equal(iconResponse.headers.get("content-type"), "image/svg+xml");
 assert.match(await iconResponse.text(), /<svg/);
}
