# 图标使用方式与规范

本文档说明如何引入、使用和新增图标，以及必须遵守的约定。

## 1. 引入字体

### CDN 直连

```html
<link
  rel="stylesheet"
  href="https://packages.funxdata.com/webs/icons/0.1.0/ic.css"
/>
```

> `0.1.1` / `0.1.2` 的 CDN 产物 Content-Type 异常，待 [dytes#42](https://github.com/dytescn/dytes/issues/42)
> 修复；当前 CDN 请用 `0.1.0`，需要 `0.1.2` 新图标请用下面的 dytes 安装方式。

### dytes 本地安装

```html
<link rel="stylesheet" href="/web/icons/ic.css" />
```

两种方式的完整步骤见 [cdn.md](./cdn.md) 与 [dytes.md](./dytes.md)。

> 业务页面只引用发布后的 `ic.css`，不要引用仓库内的 `assets/fonts/`
> 构建产物，也不要逐个下载 `ic.woff2` 后自行改写路径。

## 2. 使用图标

class 名为 `icon-` 加上图标名（图标名即 `icons/` 下的文件名，去掉 `.svg`）：

```html
<i class="icon-home"></i>
<span class="icon-github"></span>
```

```html
<link rel="stylesheet" href="https://packages.funxdata.com/webs/icons/0.1.0/ic.css" />

<i class="icon-home" style="font-size: 20px; color: #0969da;"></i>
```

约定：

- **图标名必须与 `ic.json` 中的键完全一致**，拼错不会报错，只会显示为空白。
- 图标名全部为小写 kebab-case（`align-center`、`heart-filled`）。
- `icon-*` 可以放在 class 列表的任意位置，`ic.css` 同时匹配
  `[class^="icon-"]` 与 `[class*=" icon-"]`。
- 图标名区分大小写，`icon-Home` 不会生效。
- 字体通过伪元素 `:before` 注入，因此图标名必须放在**元素**上，不能直接当作文本
  使用（不要写 `<span>icon-home</span>`）。
- 当前全部图标名见 [icons.md](./icons.md)，机器可读清单以
  `ic.json` 为准：`https://packages.funxdata.com/webs/icons/<version>/ic.json`。

## 3. 尺寸、颜色与对齐

字体图标按文本渲染，直接使用字体属性即可：

```css
.icon-home {
  font-size: 20px;   /* 图标大小 */
  color: #1f2328;    /* 图标颜色 */
  line-height: 1;    /* ic.css 已为 :before 设置 */
  vertical-align: -0.125em; /* 需要与文字基线对齐时微调 */
}
```

- 不要用 `width` / `height` 控制图标大小，它们不会缩放字形。
- 不要用 `fill` / `stroke` 上色，字体图标不是 SVG，颜色只由 `color` 决定。
- 需要背景、边框、圆角时，把图标放进包装元素，不要依赖字体本身绘制。

## 4. 无障碍

```html
<!-- 装饰性图标：对读屏隐藏 -->
<button class="icon-btn" aria-label="关闭">
  <i class="icon-close" aria-hidden="true"></i>
</button>

<!-- 与文字并列的图标 -->
<a href="/home"><i class="icon-home" aria-hidden="true"></i> 首页</a>
```

- 纯图标按钮必须提供 `aria-label` 或可见文本。
- 图标字体不能替代有语义的文本；关键信息不要只靠图标传达。

## 5. 图标名与码点

- 码点按 `icons/` 文件名排序后从 `U+F101` 起依次分配，定义在 `src/build.ts`
  的 `FIRST_CODEPOINT`。
- **新增或删除图标会移动其后所有图标的码点**。因此不要在任何地方硬编码
  `\uF1xx` / `content: "\f101"`，始终使用 `icon-<name>` class。
- class 名是跨版本的稳定接口；码点不是。

## 6. 新增或修改图标

### SVG 源文件规范

`icons/*.svg` 是唯一源文件，构建时由 `svgicons2svgfont` 提取路径生成字体。

- 必须包含 `viewBox`，建议 `0 0 1024 1024` 或 `0 0 48 48`；不依赖固定
  `width` / `height`。
- 图标主体必须是**填充路径**（`<path>`）。字体只保留轮廓，纯 `stroke`
  描边图标会丢失或变成极细线条；需要描边效果时先转成填充轮廓。
- 颜色不影响字体产物，统一用 `fill="currentColor"` 或 `fill="#000"` 即可。
- 不支持 `<text>`、`<image>`、外部 `<use>` 引用等元素；请先展开为路径。
- `mask` / `clipPath` 在字体构建中不可靠，建议在源文件里展开为纯路径。
- 文件名即图标名，只能使用小写字母、数字和连字符（`[a-z0-9-]`），不要带空格、
  中文或下划线。
- 不要通过修改已有文件名来"重命名"图标：这会让旧 class 失效。新增图标用新名字；
  确需改名时同时保留旧名字的副本，并在版本说明中标注废弃。

### 构建与自检

```bash
deno task build
```

构建完成后打开 `assets/fonts/ic.html` 逐个目视检查，并确认
`assets/fonts/ic.json` 中出现新图标名。

## 7. 版本与发布

- 新增、删除或替换图标都属于对外行为变化，必须发布新版本并在使用方同步升级。
- `dytes.json` 的 `version` 必须与 git tag（`v<version>`）一致。
- 对使用方来说，升级版本 = 修改引用 URL 或执行 `dytes install web icons@<version>`；
  不要用"覆盖同版本文件"的方式更新图标，CDN 有缓存。

## 8. 使用方清单同步规范

字体是唯一事实来源。业务页面、组件库、图标展厅中的图标名清单如果硬编码，
很容易出现"页面列了但字体里没有"的空白图标。推荐做法：

1. 运行时读取 `ic.json` 渲染图标清单；
2. 或在构建 / CI 中校验页面用到的 `icon-*` 名称都在 `ic.json` 里，缺失即失败。

校验示例（Deno）：

```ts
const version = "0.1.2";
const base = `https://packages.funxdata.com/webs/icons/${version}`;
const icons = await (await fetch(`${base}/ic.json`)).json() as Record<string, number>;
const names = new Set(Object.keys(icons));

const html = await Deno.readTextFile("index.html");
const used = [...html.matchAll(/icon-([a-z0-9-]+)/g)].map((m) => m[1]);
const missing = [...new Set(used)].filter((name) => !names.has(name));

if (missing.length > 0) {
  console.error("字体中不存在这些图标:", missing);
  Deno.exit(1);
}
```

如果清单是静态的，至少在升级 icons 版本时重新对照 `ic.json` 并删除已不存在的名字。
