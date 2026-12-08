/**
 * 开发预览入口：加载构建产物中的字体样式与图标清单，渲染图标墙。
 *
 * 版式与交互参考 heroicons.com：吸顶搜索、Outline / Filled 切换、
 * 点击图标后可直接复制 HTML 或 class。
 */

interface IconMap {
  [name: string]: number;
}

type IconFilter = "outline" | "filled";

const grid = document.getElementById("grid") as HTMLDivElement;
const empty = document.getElementById("empty") as HTMLParagraphElement;
const search = document.getElementById("search") as HTMLInputElement;
const iconCount = document.getElementById("icon-count") as HTMLSpanElement;
const tabMeta = document.getElementById("tab-meta") as HTMLSpanElement;
const versionEl = document.getElementById("version") as HTMLSpanElement;
const toast = document.getElementById("toast") as HTMLDivElement;

let iconNames: string[] = [];
let filter: IconFilter = "outline";
let toastTimer: number | undefined;

// 带时间戳，避免热更新后浏览器继续使用旧字体 / 旧样式。
const stamp = Date.now();

const style = document.createElement("link");
style.rel = "stylesheet";
style.href = `/assets/fonts/ic.css?v=${stamp}`;
document.head.appendChild(style);

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const esc = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

const isFilled = (name: string): boolean => /-(filled|filling)$/.test(name);

function flashToast(message: string): void {
  toast.textContent = message;
  toast.classList.add("is-visible");
  if (toastTimer !== undefined) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 1600);
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 非安全上下文或权限被拒绝时退回 execCommand。
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  textarea.remove();
  return ok;
}

function closeMenus(): void {
  for (const card of document.querySelectorAll<HTMLElement>(".icon-card.is-open")) {
    card.classList.remove("is-open");
    card
      .querySelector<HTMLButtonElement>(".icon-card__button")
      ?.setAttribute("aria-expanded", "false");
  }
}

function cardHtml(name: string): string {
  const safe = esc(name);
  return `
    <div class="icon-card" data-name="${safe}">
      <div class="icon-card__frame">
        <button
          class="icon-card__button"
          type="button"
          aria-label="${safe}"
          aria-haspopup="menu"
          aria-expanded="false"
        >
          <i class="icon-${safe}" aria-hidden="true"></i>
        </button>
        <div class="icon-card__menu" role="menu" aria-label="${safe}">
          <button type="button" role="menuitem" data-copy="html">Copy HTML</button>
          <button type="button" role="menuitem" data-copy="class">Copy class</button>
        </div>
      </div>
      <div class="icon-card__name" title="${safe}">${safe}</div>
    </div>`;
}

function render(): void {
  const keyword = search.value.trim().toLowerCase();
  const names = iconNames.filter((name) => {
    const matchedType = filter === "filled" ? isFilled(name) : !isFilled(name);
    return matchedType && name.toLowerCase().includes(keyword);
  });

  grid.innerHTML = names.map(cardHtml).join("");
  grid.hidden = names.length === 0;
  empty.hidden = names.length !== 0;

  if (names.length === 0) {
    empty.innerHTML = keyword
      ? `没有找到匹配 <strong>${esc(search.value.trim())}</strong> 的图标`
      : "这个分类下还没有图标";
  }
}

function initTabs(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>(".tab");
  const tablist = document.querySelector<HTMLElement>(".tabs");

  const select = (tab: HTMLButtonElement) => {
    if (tab.classList.contains("is-active")) return;

    for (const item of tabs) {
      item.classList.remove("is-active");
      item.setAttribute("aria-selected", "false");
    }
    tab.classList.add("is-active");
    tab.setAttribute("aria-selected", "true");

    filter = tab.dataset.filter === "filled" ? "filled" : "outline";
    tabMeta.textContent = filter === "filled"
      ? "实心变体, icon font"
      : "1000×1000, icon font";
    grid.setAttribute("aria-labelledby", tab.id);
    render();
  };

  for (const tab of tabs) {
    tab.addEventListener("click", () => select(tab));
  }

  tablist?.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const list = [...tabs];
    const index = list.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;

    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = list[(index + step + list.length) % list.length];
    next.focus();
    select(next);
  });
}

function initGridEvents(): void {
  grid.addEventListener("click", (event) => {
    const target = event.target as Element;

    const copyButton = target.closest<HTMLButtonElement>("[data-copy]");
    if (copyButton) {
      const card = copyButton.closest<HTMLElement>(".icon-card");
      const name = card?.dataset.name ?? "";
      const text = copyButton.dataset.copy === "html"
        ? `<i class="icon-${name}"></i>`
        : `icon-${name}`;

      void copyText(text).then((ok) => {
        if (ok) {
          flashToast(`已复制 ${text}`);
          const original = copyButton.textContent;
          copyButton.textContent = "Copied!";
          setTimeout(() => {
            copyButton.textContent = original;
          }, 1000);
        } else {
          flashToast("复制失败，请手动选择图标名");
        }
      });
      closeMenus();
      return;
    }

    const button = target.closest<HTMLButtonElement>(".icon-card__button");
    if (button) {
      const card = button.closest<HTMLElement>(".icon-card");
      if (!card) return;

      const willOpen = !card.classList.contains("is-open");
      closeMenus();
      if (willOpen) {
        card.classList.add("is-open");
        button.setAttribute("aria-expanded", "true");
        card.querySelector<HTMLButtonElement>("[data-copy]")?.focus();
      }
    }
  });

  document.addEventListener("click", (event) => {
    if (!(event.target as Element).closest(".icon-card")) closeMenus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenus();
  });

  search.addEventListener("input", () => {
    closeMenus();
    render();
  });
}

function initVersion(): void {
  fetch("/dytes.json")
    .then((res) => (res.ok ? res.json() : null))
    .then((manifest: { version?: string } | null) => {
      if (manifest?.version) versionEl.textContent = `v${manifest.version}`;
    })
    .catch(() => {
      // 版本号只是展示信息，读取失败时保留 HTML 中的默认值。
    });
}

initTabs();
initGridEvents();
initVersion();

empty.hidden = false;
empty.textContent = "正在加载图标…";

fetch(`/assets/fonts/ic.json?v=${stamp}`)
  .then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json() as Promise<IconMap>;
  })
  .then((icons) => {
    iconNames = Object.keys(icons).sort();
    iconCount.textContent = String(iconNames.length);
    render();
  })
  .catch((error: Error) => {
    grid.hidden = true;
    empty.hidden = false;
    empty.innerHTML =
      `加载失败：${esc(error.message)}（先执行 <code>deno task build</code>）`;
  });
