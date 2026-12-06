/**
 * 开发预览入口：加载构建产物中的字体样式与图标清单，渲染图标墙。
 */

interface IconMap {
  [name: string]: number;
}

const grid = document.getElementById("grid") as HTMLDivElement;
const summary = document.getElementById("summary") as HTMLParagraphElement;

// 带时间戳，避免热更新后浏览器继续使用旧字体 / 旧样式。
const stamp = Date.now();

const style = document.createElement("link");
style.rel = "stylesheet";
style.href = `/assets/fonts/ic.css?v=${stamp}`;
document.head.appendChild(style);

fetch(`/assets/fonts/ic.json?v=${stamp}`)
  .then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json() as Promise<IconMap>;
  })
  .then((icons) => {
    const names = Object.keys(icons);
    summary.textContent = `${names.length} 个图标 · 字体 ic · class 前缀 icon-`;
    grid.innerHTML = names
      .map(
        (name) => `
          <figure class="preview" title="${name}">
            <i class="icon-${name}"></i>
            <figcaption>${name}</figcaption>
          </figure>`,
      )
      .join("");
  })
  .catch((error: Error) => {
    summary.textContent =
      `加载失败：${error.message}（先执行 deno task build）`;
  });
