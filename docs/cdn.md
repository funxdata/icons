# CDN 使用模式

图标字体已经发布到 CDN，直接在页面里引入 `ic.css` 即可。

## 1. 引入样式

把下面这行放到页面 `<head>` 中：

```html
<link
  rel="stylesheet"
  href="https://packages.funxdata.com/webs/icons/0.1.0/ic.css"
/>
```

> ⚠️ 当前 `0.1.1` / `0.1.2` 的 CDN 产物 `Content-Type` 是
> `application/octet-stream`（见 [dytes#42](https://github.com/dytescn/dytes/issues/42)），
> 浏览器不会把它当作样式表，图标会全部空白。在 dytes 修复并重发之前请继续用
> `0.1.0`；需要 `0.1.2` 的新图标请改用 [dytes 安装模式](./dytes.md)。

## 2. 使用图标

引入后，用 `icon-<图标名>` 作为 class：

```html
<i class="icon-home"></i>
<i class="icon-github"></i>
```

全部图标名称可以在 `ic.json` 或预览页中查看：

```text
https://packages.funxdata.com/webs/icons/0.1.0/ic.json
https://packages.funxdata.com/webs/icons/0.1.0/ic.html
```

## 3. 切换版本

URL 中的 `0.1.0` 是版本号，升级时换成新版本即可。注意 `0.1.1` / `0.1.2`
目前受上面的 `Content-Type` 问题影响，修复前不要切过去：

```html
<link
  rel="stylesheet"
  href="https://packages.funxdata.com/webs/icons/0.1.0/ic.css"
/>
```

> 正式 CDN 域名是 `packages.funxdata.com`，请使用 HTTPS。需要自定义域名时在
> CDN 控制台绑定后替换即可。

## 4. 更多说明

- class 命名、尺寸 / 颜色、无障碍等使用规范见 [usage.md](./usage.md)；
- 图标不显示、字体未加载等问题见 [troubleshooting.md](./troubleshooting.md)；
- 全部图标名见 [icons.md](./icons.md)，权威清单为同版本的 `ic.json`。
