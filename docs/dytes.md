# dytes 安装模式（本地化引用）

`icons` 是 dytes `web` 类型包。安装后所有字体文件会落到应用根目录下的
`web/icons/`，页面直接引用本地文件，不依赖 CDN。

## 1. 安装

在应用根目录（或通过 `--dir` 指定）执行：

```bash
dytes install web icons
```

锁定版本：

```bash
dytes install web icons@0.1.2
# 等价写法
dytes install web icons --version 0.1.2
```

安装过程会：

1. 读取远端 `webs/icons/dytes.json` 与 `webs/packages.json`；
2. 下载当前版本的 8 个产物；
3. 写入应用根 `dytes.json` 的 `dependencies-web`：

   ```json
   {
     "dependencies-web": {
       "icons": "0.1.2"
     }
   }
   ```

4. 写入 `dytes.lock`，记录实际安装版本。

## 2. 安装后的目录

```text
<应用根>/
├── dytes.json
├── dytes.lock
└── web/
    └── icons/
        ├── ic.css
        ├── ic.eot
        ├── ic.html
        ├── ic.json
        ├── ic.svg
        ├── ic.ttf
        ├── ic.woff
        └── ic.woff2
```

`ic.css` 与字体文件在同一目录，CSS 内的 `url("./ic.woff2")` 可直接工作，
不需要修改任何路径。

## 3. 页面引用

假设 Web 服务器以应用根为站点根目录：

```html
<link rel="stylesheet" href="/web/icons/ic.css" />
```

如果页面与 `web/` 在同一层级，也可以用相对路径：

```html
<link rel="stylesheet" href="./web/icons/ic.css" />
```

图标 class 使用 `icon-` 前缀：

```html
<i class="icon-home"></i>
<i class="icon-github"></i>
```

## 4. 更新

- 普通更新：`dytes update`（按 `dytes.json` / `dytes.lock` 更新依赖）；
- 指定版本：

  ```bash
  dytes install web icons@0.1.2
  ```

- 内网 / 离线环境：安装完成后整个 `web/icons/` 可以随应用一起分发， 不再访问
  CDN。

## 5. 与 CDN 模式的对比

| 项目     | CDN 直连                                           | dytes 安装                                 |
| -------- | -------------------------------------------------- | ------------------------------------------ |
| 页面引用 | 远端 URL                                           | 本地 `/web/icons/ic.css`                   |
| 网络     | 需要能访问 CDN                                     | 安装后不需要                               |
| MIME     | 受产物 `Content-Type` 影响（0.1.1 / 0.1.2 为 `application/octet-stream`，见 [dytes#42](https://github.com/dytescn/dytes/issues/42)） | 由本地 Web 服务器决定                      |
| 跨域     | 字体需 CORS（CDN 已开启）                          | 通常同源，无此问题                         |
| 版本管理 | 改 URL 中的版本号                                  | `dytes.json` / `dytes install icons@x.y.z` |
| 适用场景 | 公网页面、快速接入                                 | dytes 应用、内网、离线                     |

## 6. 发布链路

版本发布由 git tag 触发，GitHub Actions 使用 `dytescn/dytes` 执行 `dytes check`
和 `dytes publish`，产物上传到 `webs/icons/<version>/`。 安装端只需要读取
`webs/packages.json` 和对应版本的 `dytes.json`。

## 7. 常见问题

- **安装到的版本不是最新**：`webs/packages.json` 可能受 CDN 缓存影响，
  可显式指定版本，或在又拍云控制台刷新缓存；
- **找不到包**：确认应用根 `dytes.json` 的 `dependencies-web` 已写入 `icons`，
  并且包名是 `icons`（不是 `funxicons`）；
- **图标不显示**：检查 `web/icons/ic.css` 是否可访问，以及页面使用的 class
  是否为 `icon-<name>`（可用 `web/icons/ic.json` 查看全部名称）。更多排查见
  [troubleshooting.md](./troubleshooting.md)。
