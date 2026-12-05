import { readFile, mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { menu, priceLabel } from "../src/data/menu.ts";
const logo = await readFile("public/art/logo-primary.svg", "utf8");
const font = (
  await readFile(
    "node_modules/@fontsource-variable/piazzolla/files/piazzolla-latin-standard-normal.woff2",
  )
).toString("base64");
const pages = [menu.slice(0, 3), menu.slice(3)];
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const sections = pages
  .map(
    (categories, i) =>
      `<article><header>${logo}<span>FORT KOCHI<br>ALL-DAY MENU</span></header><main>${categories.map((c) => `<section><h2>${escape(c.name)}</h2><ul>${c.items.map((item) => `<li><span>${escape(item.name)}</span><b>${priceLabel(item.price)}</b></li>`).join("")}</ul></section>`).join("")}</main><footer>HALF PAST. · Coffee House &amp; All-Day Kitchen <span>${i + 1} / ${pages.length}</span></footer></article>`,
  )
  .join("");
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html lang="en"><head><title>HALF PAST. — All-Day Menu</title><style>
 @font-face{font-family:Piazzolla;src:url(data:font/woff2;base64,${font});font-weight:100 900}
 @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:11pt/1.36 Helvetica,Arial,sans-serif;color:#211e1b}article{height:296mm;break-after:page;padding:16mm 19mm 12mm;background:#f3efe6;display:flex;flex-direction:column}article:last-child{break-after:auto}header,footer,li{display:flex;justify-content:space-between;align-items:center}header{border-bottom:1px solid #b9c3a4;padding-bottom:7mm}header svg{width:53mm}header span{text-align:right;font-size:8pt;letter-spacing:.13em;color:#30382b}main{flex:1}h2{font:400 22pt/1.2 Piazzolla,serif;color:#a95036;margin:7mm 0 3mm}ul{list-style:none;padding:0;margin:0}li{margin:0 0 1.6mm}b{font-weight:400;font-variant-numeric:tabular-nums}footer{border-top:1px solid #b9c3a4;padding-top:3mm;font-size:8pt;color:#30382b}
 </style></head><body>${sections}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await mkdir("public/downloads", { recursive: true });
  await page.pdf({
    path: "public/downloads/Half-Past-Menu.pdf",
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  });
} finally {
  await browser.close();
}
