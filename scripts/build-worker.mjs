import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { extname, parse, resolve } from "node:path";

const { conciergeFaq, conciergeFaqEn } = await import("./generate-pages.mjs");

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");
const htmlFiles = [
  "index.html",
  "lab/index.html",
  "en/lab/index.html",
  "en/index.html",
  "services/consulting/index.html",
  "services/bpr/index.html",
  "services/poc/index.html",
  "services/training/index.html",
  "services/dify/index.html",
  "services/n8n/index.html",
  "services/gas/index.html",
  "services/rag/index.html",
  "services/claude-code-training/index.html",
  "en/services/consulting/index.html",
  "en/services/bpr/index.html",
  "en/services/poc/index.html",
  "en/services/training/index.html",
  "en/services/dify/index.html",
  "en/services/n8n/index.html",
  "en/services/gas/index.html",
  "en/services/rag/index.html",
  "en/services/claude-code-training/index.html",
  "pricing/index.html",
  "privacy/index.html",
  "en/pricing/index.html",
  "en/privacy/index.html",
  "cases/index.html",
  "cases/manual-redesign/index.html",
  "cases/ai-chatbot/index.html",
  "cases/internal-enablement/index.html",
  "cases/corporate-training/index.html",
  "en/cases/index.html",
  "en/cases/manual-redesign/index.html",
  "en/cases/ai-chatbot/index.html",
  "en/cases/internal-enablement/index.html",
  "en/cases/corporate-training/index.html",
  "secret.html",
  "404.html",
  "en/404.html",
];
const fingerprintedFiles = [
  "concierge.css",
  "concierge.js",
  "styles.css",
  "image-styles.css",
  "script.js",
  "diagram.css",
  "diagram.js",
  "secret.css",
  "secret.js",
  "secret-games.js",
  "secret-dialup.js",
];
const staticFiles = [
  "icon-consulting-v2.svg", "icon-training-v2.svg", "icon-bpr-v2.svg", "icon-poc-v2.svg",
  "sitemap.xml",
  "robots.txt",
  "og-main.png",
  "og-secret.png",
  "operator-photo.webp",
  "profile-ryu.webp",
  "secret-kimchi.webp",
  "secret-cd-wagon.webp",
  "secret-banner-chat.webp",
  "secret-banner-toybox.webp",
  ...["consulting", "bpr", "poc", "training", "dify", "n8n", "gas", "rag", "claude-code-training", "manual-redesign", "ai-chatbot", "internal-enablement"].flatMap((name) => ["", "en-"].flatMap((prefix) => [`diagram-${prefix}${name}-wide.svg`, `diagram-${prefix}${name}-tall.svg`])),
  "lab-chocotto-chat.png",
  "lab-chocotto-settings.png",
  "lab-toybox-logo.webp",
  "lab-toybox-play.webp",
  "lab-chocotto-chat-en.webp",
  "lab-chocotto-settings-en.webp",
  "hero-concierge-ja.webp",
  "hero-concierge-en.webp",
  "portfolio-canva.webp",
  "visual-workflow.webp",
  "visual-poc.webp",
  "visual-training.webp",
];

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const distEntries = await readdir(dist, { withFileTypes: true });
const fingerprintedNames = new Map();

for (const filename of fingerprintedFiles) {
  const file = await readFile(resolve(dist, filename));
  const source = filename === "concierge.js"
    ? file.toString("utf8").replace("/concierge.css", `/${fingerprintedNames.get("concierge.css")}`).replace("/*FAQ_DATA*/null", () => JSON.stringify(conciergeFaq)).replace("/*FAQ_DATA_EN*/null", () => JSON.stringify(conciergeFaqEn))
    : file;
  const { name, ext } = parse(filename);
  const hash = createHash("sha256").update(source).digest("hex").slice(0, 8);
  const fingerprintedName = `${name}.${hash}${ext}`;
  const stalePattern = new RegExp(`^${escapeRegExp(name)}\\.[0-9a-f]{8}${escapeRegExp(ext)}$`);

  for (const entry of distEntries) {
    if (entry.isFile() && stalePattern.test(entry.name) && entry.name !== fingerprintedName) {
      await unlink(resolve(dist, entry.name));
    }
  }

  await writeFile(resolve(dist, fingerprintedName), source);
  fingerprintedNames.set(filename, fingerprintedName);
}

for (const filename of htmlFiles) {
  const target = resolve(dist, filename);
  let html = await readFile(target, "utf8");
  if (filename !== "secret.html" && !html.includes('src="/concierge.')) {
    html = html.replace("</body>", '<script src="/concierge.js"></script>\n</body>');
  }
  for (const [sourceName, fingerprintedName] of fingerprintedNames) {
    const { name, ext } = parse(sourceName);
    const referencePattern = new RegExp(`(["'])\\/?${escapeRegExp(name)}(?:\\.[0-9a-f]{8})?${escapeRegExp(ext)}\\1`, "g");
    html = html.replace(referencePattern, (_match, quote) => `${quote}/${fingerprintedName}${quote}`);
  }
  await writeFile(target, html);
}

const files = [
  ...htmlFiles,
  ...fingerprintedFiles,
  ...fingerprintedNames.values(),
  ...staticFiles,
];

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};
const binaryExtensions = new Set([".png", ".webp"]);

const assets = {};
for (const filename of files) {
  const extension = extname(filename);
  const binary = binaryExtensions.has(extension);
  const contents = await readFile(resolve(dist, filename));
  assets[`/${filename}`] = {
    type: types[extension] ?? "application/octet-stream",
    binary,
    body: binary ? contents.toString("base64") : contents.toString("utf8"),
  };
}

const runtime = await readFile(resolve(root, "worker/runtime.js"), "utf8");
const faqText = (faq) => faq.map((category) => `## ${category.label}（${category.links[0].url}）\n${category.items.map((item) => `Q. ${item.question}\nA. ${item.answer}`).join("\n")}`).join("\n");
const output = `${runtime}\nconst SITE_FAQ=${JSON.stringify(faqText(conciergeFaq))};\nconst SITE_FAQ_EN=${JSON.stringify(faqText(conciergeFaqEn))};\nconst embeddedAssets=${JSON.stringify(assets)};\nexport default createWorker(embeddedAssets);\n`;
await mkdir(resolve(dist, "server"), { recursive: true });
await mkdir(resolve(dist, ".openai"), { recursive: true });
await writeFile(resolve(dist, "server/index.js"), output);
await writeFile(
  resolve(dist, ".openai/hosting.json"),
  await readFile(resolve(root, ".openai/hosting.json")),
);

console.log(`Built Worker with ${files.length} embedded assets.`);
