/**
 * 构建图标字体：icons/*.svg -> assets/fonts/ic.{css,eot,html,json,svg,ttf,woff,woff2}
 *
 * 直接用 svgicons2svgfont + svg2ttf + ttf2woff/ttf2eot/ttf2woff2，
 * 不依赖 fantasticon（它在 Windows 上会因 glob 反斜杠问题找不到 SVG）。
 */

import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";

import { SVGIcons2SVGFontStream } from "svgicons2svgfont";
import svg2ttf from "svg2ttf";
import ttf2eot from "ttf2eot";
import ttf2woff from "ttf2woff";
import ttf2woff2 from "ttf2woff2";

const ICON_DIR = "icons";
const OUTPUT_DIR = "assets/fonts";
const FONT_NAME = "ic";
const CLASS_PREFIX = "icon";
const FIRST_CODEPOINT = 0xf101;

export interface Icon {
  name: string;
  codepoint: number;
  svg: Uint8Array;
}

const glyphName = (filename: string): string => filename.replace(/\.svg$/i, "");

const cssEscape = (value: string): string =>
  value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

async function loadIcons(): Promise<Icon[]> {
  const files = (await readdir(ICON_DIR))
    .filter((file) => file.toLowerCase().endsWith(".svg"))
    .sort();

  if (files.length === 0) {
    throw new Error(`${ICON_DIR}/ 下没有找到 SVG 图标`);
  }

  return await Promise.all(
    files.map(async (file, index) => ({
      name: glyphName(file),
      codepoint: FIRST_CODEPOINT + index,
      svg: await readFile(join(ICON_DIR, file)),
    })),
  );
}

async function buildSvgFont(icons: Icon[]): Promise<string> {
  const chunks: string[] = [];
  const fontStream = new SVGIcons2SVGFontStream({
    fontName: FONT_NAME,
    fontHeight: 1000,
    normalize: true,
    descent: 200,
  });

  fontStream.on("data", (chunk: string | Uint8Array) => {
    chunks.push(String(chunk));
  });
  const finished = new Promise<void>((resolve, reject) => {
    fontStream.on("end", resolve);
    fontStream.on("error", reject);
  });

  for (const icon of icons) {
    const glyph = Readable.from([icon.svg]) as Readable & {
      metadata: { unicode: string[]; name: string };
    };
    glyph.metadata = {
      unicode: [String.fromCodePoint(icon.codepoint)],
      name: icon.name,
    };
    fontStream.write(glyph);
  }
  fontStream.end();
  await finished;

  return chunks.join("");
}

function generateCss(icons: Icon[]): string {
  const lines = [
    "@font-face {",
    `  font-family: "${FONT_NAME}";`,
    '  src: url("./ic.eot?#iefix") format("embedded-opentype"),',
    '    url("./ic.woff2") format("woff2"),',
    '    url("./ic.woff") format("woff"),',
    '    url("./ic.ttf") format("truetype"),',
    '    url("./ic.svg#ic") format("svg");',
    "  font-weight: normal;",
    "  font-style: normal;",
    "  font-display: block;",
    "}",
    "",
    `i[class^="${CLASS_PREFIX}-"]:before,`,
    `i[class*=" ${CLASS_PREFIX}-"]:before {`,
    `  font-family: "${FONT_NAME}" !important;`,
    "  font-style: normal;",
    "  font-weight: normal !important;",
    "  font-variant: normal;",
    "  text-transform: none;",
    "  line-height: 1;",
    "  -webkit-font-smoothing: antialiased;",
    "  -moz-osx-font-smoothing: grayscale;",
    "}",
    "",
  ];

  for (const icon of icons) {
    lines.push(
      `.${CLASS_PREFIX}-${cssEscape(icon.name)}:before {`,
      `  content: "\\${icon.codepoint.toString(16)}";`,
      "}",
    );
  }

  return lines.join("\n") + "\n";
}

function generateJson(icons: Icon[]): string {
  const map = Object.fromEntries(
    icons.map((icon) => [icon.name, icon.codepoint]),
  );
  return JSON.stringify(map, null, 4) + "\n";
}

function generateHtml(icons: Icon[]): string {
  const items = icons
    .map(
      (icon) =>
        `      <figure class="preview" title="${icon.name}">\n` +
        `        <i class="${CLASS_PREFIX}-${icon.name}"></i>\n` +
        `        <figcaption>${icon.name}</figcaption>\n` +
        "      </figure>",
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${FONT_NAME} · ${icons.length} icons</title>
  <link rel="stylesheet" href="./ic.css" />
  <style>
    :root { color-scheme: light dark; }
    body {
      margin: 0;
      padding: 24px;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      background: #f7f8fa;
      color: #1f2328;
    }
    h1 { margin: 0 0 4px; font-size: 20px; }
    p { margin: 0 0 24px; color: #656d76; font-size: 13px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
      gap: 12px;
    }
    .preview {
      margin: 0;
      padding: 16px 8px 10px;
      border: 1px solid #e1e4e8;
      border-radius: 10px;
      background: #fff;
      text-align: center;
      transition: border-color .15s, transform .15s;
    }
    .preview:hover { border-color: #0969da; transform: translateY(-2px); }
    .preview i { font-size: 28px; line-height: 1; }
    figcaption {
      margin-top: 10px;
      font-size: 11px;
      color: #656d76;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <h1>funxdata icons</h1>
  <p>${icons.length} 个图标 · 字体 ${FONT_NAME} · class 前缀 ${CLASS_PREFIX}-</p>
  <div class="grid">
${items}
  </div>
</body>
</html>
`;
}

export async function build(): Promise<void> {
  const icons = await loadIcons();
  const svgFont = await buildSvgFont(icons);

  const ttf = svg2ttf(svgFont, {});
  const woff = ttf2woff(ttf.buffer);
  const eot = ttf2eot(ttf.buffer);
  const woff2 = ttf2woff2(ttf.buffer);

  await mkdir(OUTPUT_DIR, { recursive: true });
  await Promise.all([
    writeFile(join(OUTPUT_DIR, "ic.svg"), svgFont),
    writeFile(join(OUTPUT_DIR, "ic.ttf"), new Uint8Array(ttf.buffer)),
    writeFile(join(OUTPUT_DIR, "ic.woff"), new Uint8Array(woff.buffer)),
    writeFile(join(OUTPUT_DIR, "ic.eot"), new Uint8Array(eot.buffer)),
    writeFile(join(OUTPUT_DIR, "ic.woff2"), woff2),
    writeFile(join(OUTPUT_DIR, "ic.css"), generateCss(icons)),
    writeFile(join(OUTPUT_DIR, "ic.json"), generateJson(icons)),
    writeFile(join(OUTPUT_DIR, "ic.html"), generateHtml(icons)),
  ]);

  console.log(`✅ 已生成 ${icons.length} 个图标字体 -> ${OUTPUT_DIR}/`);
}

if (import.meta.main) {
  try {
    await build();
  } catch (error) {
    console.error("❌ 字体生成失败:", error);
    Deno.exit(1);
  }
}
