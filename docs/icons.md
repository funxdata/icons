# 图标清单

当前版本共 **156** 个图标，名称取自 `icons/*.svg` 的文件名（不含扩展名）。
使用方式与命名规范见 [usage.md](./usage.md)。
页面使用时加 `icon-` 前缀，例如 `heart-filled` 写作
`<i class="icon-heart-filled"></i>`。

机器可读的权威清单以同版本的 `ic.json` 为准：

```text
https://packages.funxdata.com/webs/icons/<version>/ic.json
```

新增或删除图标后，可用下面的命令重新生成本清单中的名称：

```bash
ls icons | sed 's/\.svg$//' | sort
```

## 名称列表

```text
align-center        align-justified     align-left          align-right
anew                app                 arc                 archive
arrow-up            arrows-vertical     art                 at
audio-off           audio-on            award               back
bell                big-screen          biu                 brand-admin
camera              card-details        chart               checkbox-off
checkbox-on         chevrons-down       circle              close
cloud               cloud-down          cloud-up            copy
delete              delta               dingwei             dots
dots-vertical       down                download            dropdown-filling
edit                exit                export              export-file
export-proview      export-vector       eye                 eye-off
file                file-info           filter              filter-off
folder-off          folder-on           full                github
grid-dots           h                   hand                headphones
heart               heart-filled        help                history
home                image               import-file         import-proview
import-vector       increase            infrared            jieping
keyboard            laser-cutting       layer               layout-bottom
layout-center       layout-horizontal   layout-left         layout-middle
layout-right        layout-top          layout-vertical     left
linear              list                list-details        loading
message             message-filling     microphone          microphone-off
microphone-on       minus               model3d             more
move                news                p                   paperclip
pen                 person              photo               pinned
pinned-off          plus                pointer             project
qrcode              radio-off           radio-on            receipt
reduce              refresh             right               rotate
sample              save                search              select
send                setting             setting-horizontal  share
smile               spac-horizontal     spac-vertical       square
square-x            star                steps               stop
store-admin         sun                 sun-filling         task
team                television          thumb-down          thumb-up
time                tip                 toggle              transition-bottom
transition-left     transition-right    transition-top      up
upgrade             user                user-circle         usersetting
video               wand                wechat-filling      x
```

## 图形来源

新增的 `image` / `loading` / `send` / `stop` / `refresh` / `more` 取自
[Heroicons micro（20×20 solid）](https://heroicons.com/micro)，遵循 MIT 许可，
已统一为 `fill="#000"` 并保持与本地图标一致的路径写法。

## 命名约定

- 全部小写，单词之间用连字符分隔。
- `-filled` / `-filling` 表示实心变体；`-off` / `-on` 表示成对状态；
  `-horizontal` / `-vertical` 等后缀表示方向或布局。
- 图标名就是 class 名，跨版本保持稳定；码点会随文件增删变化，不要依赖码点。
