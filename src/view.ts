/**
 * 开发预览：构建一次字体，然后启动 @funxdata/toolkit 的 view 服务器。
 * 监听 icons/*.svg，变化后自动重建字体，toolkit 会热刷新页面。
 */

import { build } from "./build.ts";

await build();

const view = new Deno.Command(Deno.execPath(), {
  args: ["run", "-A", "jsr:@funxdata/toolkit/view", ...Deno.args],
  stdin: "inherit",
  stdout: "inherit",
  stderr: "inherit",
}).spawn();

const watcher = Deno.watchFs("./icons");
let timer: number | undefined;
let rebuilding = false;

(async () => {
  for await (const event of watcher) {
    if (!["create", "modify", "remove"].includes(event.kind)) continue;
    if (!event.paths.some((path) => path.toLowerCase().endsWith(".svg"))) {
      continue;
    }

    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(async () => {
      if (rebuilding) return;
      rebuilding = true;
      try {
        await build();
      } catch (error) {
        console.error("❌ 重建失败:", error);
      } finally {
        rebuilding = false;
      }
    }, 150);
  }
})();

const status = await view.status;
watcher.close();
Deno.exit(status.code);
