# 使用文档

图标字体发布为 dytes `web` 包 `icons`，产物位于远端 `webs/icons/<version>/`。
集成方式有两种：

| 模式                 | 适用场景                             | 入口文档               |
| -------------------- | ------------------------------------ | ---------------------- |
| CDN 直连             | 页面公网可访问，希望不安装、直接引用 | [cdn.md](./cdn.md)     |
| dytes 安装（本地化） | 应用由 dytes 管理，或内网 / 离线环境 | [dytes.md](./dytes.md) |

使用前请先看 [usage.md](./usage.md)，其中包含 class 命名、尺寸 / 颜色、无障碍、
新增图标与版本升级的规范。遇到图标不显示等问题见
[troubleshooting.md](./troubleshooting.md)。

## 文档索引

| 文档                                       | 内容                                                   |
| ------------------------------------------ | ------------------------------------------------------ |
| [usage.md](./usage.md)                     | 使用方式与规范：引入、class 规则、无障碍、源文件、发布 |
| [cdn.md](./cdn.md)                         | CDN 直连                                               |
| [dytes.md](./dytes.md)                     | dytes 本地安装                                         |
| [icons.md](./icons.md)                     | 当前全部图标名                                         |
| [troubleshooting.md](./troubleshooting.md) | 常见问题与排查步骤                                     |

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
