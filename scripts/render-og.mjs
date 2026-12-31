// Renders the link-share card (public/og.png, 1200x630) and the square portrait (public/biodun-raji.jpg) from the same tokens as the site:
// the terracotta ground, the Bricolage Grotesque name, the portrait and the woven band along the foot.
// Usage: node scripts/render-og.mjs   (Playwright is borrowed from a sibling project, like render-cv.mjs)
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { bandBackground } from "../src/lib/band.ts";

const candidates = [
  "C:/Users/rajio/Documents/GitHub/marcplaats/package.json",
  "C:/Users/rajio/Documents/GitHub/healthbrew/e2e/package.json",
];
let chromium;
for (const c of candidates) {
  try {
    ({ chromium } = createRequire(c)("playwright"));
    break;
  } catch {}
}
if (!chromium) {
  console.error("playwright not found in sibling projects");
  process.exit(1);
}

const root = resolve(import.meta.dirname, "..");
const dir = mkdtempSync(join(tmpdir(), "og-"));
copyFileSync(join(root, "src/assets/portrait.webp"), join(dir, "portrait.webp"));
copyFileSync(join(root, "node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2"), join(dir, "bricolage.woff2"));

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:A;src:url(bricolage.woff2) format("woff2-variations");font-weight:200 800}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#f2a27a;color:#1d120c;font-family:A,sans-serif;font-optical-sizing:auto;font-kerning:normal;position:relative;overflow:hidden}
.name{position:absolute;z-index:3;left:58px;top:52px;font-weight:800;font-size:188px;line-height:.88;letter-spacing:-.04em}
.line{position:absolute;left:64px;top:410px;width:540px;text-wrap:balance;font-weight:600;font-size:33px;line-height:1.2;letter-spacing:-.02em;word-spacing:.025em}
/* same crop and ratios as src/components/Portrait.astro: he stands behind the band, 492 wide from sleeve to sleeve */
.pic{position:absolute;right:64px;bottom:66px;width:492px;aspect-ratio:1428/1520;overflow:hidden}
.pic img{position:absolute;left:-4.342%;top:-5.921%;width:105.882%}
.band{position:absolute;z-index:2;left:0;right:0;bottom:0;height:66px;border-top:6px solid #1d120c;background-color:#1d120c;background-image:${bandBackground("#f2a27a")};background-origin:padding-box;background-size:60px 60px;background-repeat:repeat-x}
</style>
<div class="name">Biodun<br>Raji</div>
<div class="pic"><img src="portrait.webp"></div>
<div class="line">Full Stack Software Engineer in Lagos, Nigeria. I build whole systems.</div>
<div class="band"></div>`;

const file = join(dir, "og.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(file).toString());
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(root, "public/og.png") });
// The same photo as a square, for the "image" of the person in schema.org (what search engines tie to the name).
await page.setViewportSize({ width: 1200, height: 1200 });
await page.goto(pathToFileURL(file).toString());
await page.addStyleTag({ content: "body{width:1200px;height:1200px}.name,.line,.band{display:none}.pic{right:60px;bottom:0;width:1080px}" });
await page.screenshot({ path: join(root, "public/biodun-raji.jpg"), type: "jpeg", quality: 86 });
await browser.close();
console.log("wrote public/og.png and public/biodun-raji.jpg");
