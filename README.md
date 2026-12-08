# funxdata icons

梵响 UI 图标库：把 `icons/` 下的 SVG 打包成图标字体，并以 dytes `web`
包的形式发布。

- 预览：<https://ui.funxdata.com>
- 包名：`icons`（dytes web 包，安装到 `web/icons/`）

## 技术栈

- **Deno 2**：构建与开发服务器，不再使用 Node / `package.json`。
- **[@funxdata/toolkit](https://jsr.io/@funxdata/toolkit)**：提供
  `deno task view` 开发预览服务器。
- **svgicons2svgfont + svg2ttf + ttf2woff/ttf2eot/ttf2woff2**：生成图标字体，纯
  JS / WASM，跨平台可用。

## 目录结构

```text
icons/                  SVG 源文件
src/build.ts            生成字体与 assets/fonts/ 产物
src/view.ts             构建 + 启动 toolkit 预览 + 监听 SVG 自动重建
index.html              预览入口（toolkit view 的根页面）
src/app.ts              图标墙渲染逻辑
assets/css/base.css     预览页样式
assets/fonts/           构建产物（git 忽略）
docs/                   使用文档（CDN / dytes 安装）
dytes.json              dytes 包清单
deno.json               Deno 配置与 task
.github/workflows/      tag 触发的发布流程
```

`index.html`、`src/app.ts`、`assets/css/base.css` 沿用 `@funxdata/toolkit/init`
的目录约定；字体构建与启动脚本放在 `src/`。

## 本地开发预览

需要 Deno 2.0 及以上。

```bash
deno task view
```

该命令会：

1. 先生成一次字体（`assets/fonts/`）；
2. 启动 `@funxdata/toolkit` 的 view 服务器，默认自动打开
   <http://127.0.0.1:8864>；
3. 监听 `icons/*.svg`，改动后自动重建字体并热刷新页面。

可选参数透传给 toolkit：

```bash
deno task view --port 9000 --no-open
```

预览页（`index.html` + `src/app.ts`）的版式参考
[heroicons.com](https://heroicons.com/outline)：吸顶搜索、Outline / Filled
切换，点击任意图标可复制 HTML 片段或 `icon-*` class 名。

## 构建

```bash
deno task build
# 或
deno task pack
```

产物输出到 `assets/fonts/`：

```text
ic.css  ic.eot  ic.html  ic.json  ic.svg  ic.ttf  ic.woff  ic.woff2
```

其中 `ic.css` 为字体样式，`ic.html` 为独立预览页，`ic.json`
为图标名到码点的映射。

## 发布

发布由 dytes 完成，版本号来自 `dytes.json`，并与 git tag 保持一致。

1. 修改 `dytes.json` 的 `version`；
2. 提交后打 tag 并推送：

   ```bash
   git tag v0.1.0
   git push origin main --tags
   ```

3. GitHub Actions 会依次执行 `deno install --frozen`、`deno task build`、
   `dytes check`、`dytes publish --dry-run` 和 `dytes publish`， 把产物发布到
   `webs/icons/<version>/`。

发布前也可以在本地演练（需要已安装 dytes）：

```bash
deno task build
dytes check
dytes publish --dry-run
```

## 使用

图标字体发布为 dytes `web` 包 `icons`，支持两种集成方式：

- [CDN 直连](./docs/cdn.md)：通过 CDN 地址直接引入 `ic.css`；
- [dytes 安装（本地化）](./docs/dytes.md)：安装到 `web/icons/`，从本地引用。

完整说明见 [docs/](./docs/README.md)。图标 class 使用 `icon-` 前缀，例如：

```html
<i class="icon-home"></i>
```

- 使用方式与规范：[docs/usage.md](./docs/usage.md)
- 全部图标名：[docs/icons.md](./docs/icons.md)
- 常见问题与排查：[docs/troubleshooting.md](./docs/troubleshooting.md)

## License

[Apache-2.0](./LICENSE)
