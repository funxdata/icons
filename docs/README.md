# 使用文档

图标字体发布为 dytes `web` 包 `icons`，产物位于远端 `webs/icons/<version>/`。
集成方式有两种：

| 模式                 | 适用场景                             | 入口文档               |
| -------------------- | ------------------------------------ | ---------------------- |
| CDN 直连             | 页面公网可访问，希望不安装、直接引用 | [cdn.md](./cdn.md)     |
| dytes 安装（本地化） | 应用由 dytes 管理，或内网 / 离线环境 | [dytes.md](./dytes.md) |

## 产物

每个版本包含以下文件：

```text
ic.css      字体样式（class 定义 + @font-face）
ic.eot
ic.woff2
ic.woff
ic.ttf
ic.svg
ic.json     图标名 -> 码点映射
ic.html     独立的图标预览页
```

`ic.css` 内部的字体地址是相对路径（`./ic.woff2` 等），因此只要 `ic.css`
与字体文件在同一目录，CDN 和本地安装两种方式都不需要改 CSS。

## 快速选择

- 只需要在网页里引入字体：优先看 [cdn.md](./cdn.md)。
- 应用已经通过 dytes 分发 / 需要离线可用 / 遇到 CDN MIME 或跨域问题： 使用
  [dytes.md](./dytes.md) 的本地化方式。
