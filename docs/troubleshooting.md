# 常见问题与排查

按现象定位。排查前先确认三件事：

1. `ic.css` 是否真的加载成功（Network 面板返回 200）；
2. 字体文件 `ic.woff2` 是否返回 200，且 MIME / CORS 正确；
3. 页面上使用的 `icon-*` 名称是否存在于同版本的 `ic.json`。

```js
// 在浏览器控制台执行
await document.fonts.ready;
document.fonts.check("16px ic"); // true 表示字体已加载
```

## 图标显示为空白

最常见的原因是**图标名不存在**。字体缺少某个码点时不会报错，只会渲染空白。

排查：

```js
// 控制台：检查元素实际使用的伪元素内容与字体
const el = document.querySelector(".icon-home");
getComputedStyle(el, "::before").content;    // 应为 "\f141" 之类的码点
getComputedStyle(el, "::before").fontFamily; // 应为 "ic"
```

- `content` 为 `none` 或空：class 名没有匹配到 `ic.css`，检查拼写、大小写、是否
  多了空格（`icon-home` 而不是 `icon-Home` / `icon_home`）。
- `content` 是码点但画面空白：该码点不在当前字体里，通常说明业务页面清单与实际
  字体版本不同步。拿图标名去同版本 `ic.json` 里查，不存在就改用现有图标名。
- 页面列出大量旧图标名（如 `icon-upload`、`icon-trash`）：这些名字来自上一代图标集，
  当前字体（156 个图标，见 [icons.md](./icons.md)）没有对应字形。必须把清单同步到
  `ic.json`，或换成语义相近的现有图标。

## 图标全部不显示，且 `ic.css` 返回 `application/octet-stream`

`icons@0.1.1` / `0.1.2` 发布到 CDN 的产物缺少正确的 `Content-Type`，浏览器会拒绝把它当作样式表加载，所有 `icon-*` 都是空白：

```bash
curl -s -o /dev/null -w "%{content_type}\n" \
  https://packages.funxdata.com/webs/icons/0.1.2/ic.css
# application/octet-stream   ← 应为 text/css; charset=utf-8
```

这是发布工具的问题（[dytes#42](https://github.com/dytescn/dytes/issues/42)），不是页面或图标名的问题。修复前：

- CDN 模式继续使用 `0.1.0`（其产物 MIME 正常，但没有 6 个新 chat 图标）；
- 需要 `0.1.2` 的新图标时改用 [dytes 安装模式](./dytes.md)，本地文件不依赖 CDN 的 MIME。

## 所有图标都显示为方框 / 豆腐块

字体文件没有加载成功，浏览器回退到系统字体。

- 检查 `ic.css` 与 `ic.woff2` 的请求状态和路径。CSS 内字体地址是相对路径，
  `ic.css` 被移动或改名后必须与字体文件保持同目录。
- 检查 CDN / Web 服务器返回的 `Content-Type`。`woff2` 应为
  `font/woff2`，异常类型（如 `text/html`）会导致部分浏览器拒绝加载。
- 跨域引用字体时确认响应带 `Access-Control-Allow-Origin`。
- 内网或离线环境改用 [dytes.md](./dytes.md) 的本地安装方式。

## 首次打开时图标闪一下 / 短暂空白

`ic.css` 使用 `font-display: block`，字体加载完成前会有短暂的不可见期。这是为了
避免先显示方框再替换。如果页面不能接受这段空白：

- 把字体文件与 CSS 一起放在同源、可缓存的位置；
- 在关键图标出现前预加载：`<link rel="preload" as="font" type="font/woff2" crossorigin href=".../ic.woff2">`；
- 不要为了让图标"立刻出现"而改成 `font-display: swap`，否则会先显示方框或错字。

## 图标大小不对 / 与文字不对齐

字体图标按字号渲染：

```css
.icon-home {
  font-size: 20px;
  line-height: 1;
  vertical-align: -0.125em;
}
```

- 设置 `width` / `height` 不会缩放字形。
- 父元素的 `line-height` 过大或过小会让图标看起来偏移，必要时给图标单独设置
  `line-height: 1`。
- 图标在字形框内四周留有空白属于正常现象，用 `font-size` 调整视觉大小即可。

## 图标颜色不生效

图标颜色只由 `color` 决定：

```css
.icon-home { color: #0969da; }
```

- 对字体图标设置 `fill` / `stroke` 无效。
- 检查是否有更高优先级的规则覆盖了 `color`；`ic.css` 已固定
  `font-family` / `font-weight`，但不会覆盖颜色。
- 渐变、双色图标无法用单色字体实现，需要改用 SVG。

## 新增图标后页面看不到

- 确认执行过 `deno task build`，`assets/fonts/ic.json` 里有新名字；
- 确认使用方引用的是**新版本**的 URL / 本地包：CDN 路径带版本号，旧 URL 不会
  自动包含新图标；
- 本地开发时浏览器可能缓存旧字体，强制刷新或给 `ic.css` 加查询参数
  （`ic.css?v=<build-time>`）。

## 升级版本后部分图标变了 / class 失效

- 图标名是稳定接口，码点不是。不要硬编码 `\uF1xx`。
- 如果某个 class 在新版本中不存在，说明该图标被删除或改名。对照新版本 `ic.json`
  修正调用方；代码里应避免依赖图标名做逻辑判断。
- 新增图标会让其后所有码点后移，这是预期行为；用 class 调用不受影响。

## 本地预览页没有图标

```bash
deno task build   # 先构建字体
deno task view    # 再启动预览
```

`assets/fonts/` 被 git 忽略，新克隆的仓库必须先构建。预览页顶部的数量应为
`icons/` 下 SVG 文件的数量。

## 构建报错或图标数量不对

- `icons/` 下没有 SVG 会直接报错；
- 文件名含大写、空格、中文或下划线时 class 可能不可用，改为小写 kebab-case；
- 纯 `stroke` 图标、`<text>`、外链 `<use>` 无法正确转成字体，需先转成填充路径；
- 构建后打开 `ic.html` 逐个检查，空白或变形的图标回到 SVG 源文件修正。

## CDN 上找不到新版本 / 安装到旧版本

- `webs/packages.json` 有 CDN 缓存，可能滞后；直接指定版本号最稳妥；
- 发布由 tag 触发，确认 `dytes.json` 的 `version` 与 tag 一致，且 Actions 成功；
- 安装端可用 `dytes install web icons@<version>` 显式锁定版本。

## 相关文档

- [使用方式与规范](./usage.md)
- [CDN 模式](./cdn.md)
- [dytes 本地安装](./dytes.md)
- [图标清单](./icons.md)
