# CDN 使用模式

图标字体已经发布到 CDN，直接在页面里引入 `ic.css` 即可。

## 1. 引入样式

把下面这行放到页面 `<head>` 中：

```html
<link
  rel="stylesheet"
  href="http://packages.test.upcdn.net/webs/icons/0.1.0/ic.css"
/>
```

## 2. 使用图标

引入后，用 `icon-<图标名>` 作为 class：

```html
<i class="icon-home"></i>
<i class="icon-github"></i>
```

全部图标名称可以在 `ic.json` 或预览页中查看：

```text
http://packages.test.upcdn.net/webs/icons/0.1.0/ic.json
http://packages.test.upcdn.net/webs/icons/0.1.0/ic.html
```

## 3. 切换版本

URL 中的 `0.1.0` 是版本号，升级时换成新版本即可：

```html
<link
  rel="stylesheet"
  href="http://packages.test.upcdn.net/webs/icons/0.1.1/ic.css"
/>
```

> 生产环境建议把测试域名 `packages.test.upcdn.net` 换成自己绑定的 CDN 域名，
> 并使用 HTTPS。
