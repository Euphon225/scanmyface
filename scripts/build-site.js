const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const out = path.join(root, "public-site");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const file of [
  "index.html",
  "en.html",
  "privacy.html",
  "terms.html",
  "robots.txt",
  "sitemap.xml",
  "assets",
]) {
  fs.cpSync(path.join(root, file), path.join(out, file), { recursive: true });
}
fs.writeFileSync(
  path.join(out, "assets", "deployment.js"),
  `window.SMF_VERCEL=${process.env.VERCEL === "1"};`,
);
console.log("Public site built. Legacy app and repository files excluded.");
