import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// `bun run dev:restart`: after a merge into local main, restarts the dev server running from the main checkout,
// if one runs there; when none does, it does nothing (user request, December 2026). A running dev server misses
// what a merge brings in many ways (new files, a changed index.html, new exports, changed CSS or data), so it is
// restarted every time rather than checked. It never starts a server and never touches a worktree's server.
// The restart itself is `bun run dev`'s (tools/dev.ts): told by SIGUSR2, it starts its server again on the same
// port, so the terminal or preview running it keeps running and the page reloads.

/** A `bun run dev` found running: the wrapper to signal and the port its server is on. */
export interface RunningDev {
  /** The process of tools/dev.ts, which restarts its server on SIGUSR2. */
  pid: number;
  /** The process of its server, tools/devServer.ts, which the restart replaces. */
  server: number;
  /** The port its server was started on. */
  port: number;
}

/**
 * The dev servers of one checkout, read from `ps -axo pid,ppid,command`: each tools/devServer.ts started from
 * `<root>/tools/` by a tools/dev.ts. A worktree's server lies under `<root>/.claude/worktrees/…` and is left out.
 */
export function devServersOf(root: string, ps: string): RunningDev[] {
  const rows = ps
    .split("\n")
    .map((line) => line.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/))
    .filter((row) => row !== null)
    .map(([, pid, ppid, command]) => ({ pid: Number(pid), ppid: Number(ppid), command }));
  const server = `${join(root, "tools", "devServer.ts")} `;
  return rows
    .filter(({ command }) => command.includes(server))
    .flatMap(({ pid, ppid, command }) => {
      const wrapper = rows.find((row) => row.pid === ppid);
      if (!wrapper?.command.includes("tools/dev.ts")) return [];
      return [{ pid: ppid, server: pid, port: Number(command.match(/--port\s+(\d+)/)?.[1]) || 3000 }];
    });
}

/** The file a tools/dev.ts keeps while it runs, saying it restarts its server on SIGUSR2. */
export function restartMarker(pid: number) {
  return join(tmpdir(), `tinytaps-dev-${pid}.restartable`);
}

/** The main checkout's folder: the first worktree git lists. */
function mainCheckout() {
  const list = spawnSync("git", ["worktree", "list", "--porcelain"], { encoding: "utf8" }).stdout;
  return list.match(/^worktree (.+)$/m)?.[1];
}

function processes() {
  return spawnSync("ps", ["-axo", "pid,ppid,command"], { encoding: "utf8" }).stdout;
}

if (import.meta.main) {
  const root = mainCheckout();
  if (!root) throw new Error("dev:restart: git lists no worktree");
  const running = devServersOf(root, processes());
  if (running.length === 0) console.log(`dev:restart: no dev server runs in ${root} – nothing to do.`);
  // SIGUSR2 ends a dev server started before it learned to restart: such a one is left alone and named.
  const old = running.filter(({ pid }) => !existsSync(restartMarker(pid)));
  for (const { port } of old)
    console.log(`dev:restart: the dev server of ${root} on port ${port} is older than dev:restart – stop it and run \`bun run dev\` there once.`);
  const restartable = running.filter((dev) => !old.includes(dev));
  for (const { pid } of restartable) process.kill(pid, "SIGUSR2");
  // The new server is up once a new devServer.ts under the signalled wrapper answers on its port.
  for (const before of restartable) {
    let up = false;
    let port = before.port;
    for (let tries = 0; tries < 60 && !up; tries++) {
      await Bun.sleep(250);
      const now = devServersOf(root, processes()).find(({ pid, server }) => pid === before.pid && server !== before.server);
      if (!now) continue;
      port = now.port;
      up = await fetch(`http://localhost:${port}/`).then(
        () => true,
        () => false,
      );
    }
    console.log(
      up
        ? `dev:restart: restarted the dev server of ${root} – http://localhost:${port}/`
        : `dev:restart: the dev server of ${root} did not come back within 15 s – look at its terminal.`,
    );
  }
}
