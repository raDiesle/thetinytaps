import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { addedInDiff, askHost, checkOnHost, type ListedMp3 } from "../tools/mediaCheck";
import { STEPS } from "../tools/verify";

// Every MP3 a media.txt names must be on the media host before main is pushed (user request, 21 December 2026): a line
// without its file was only noticed by the deploy, after the push, and the site stayed old. verify and ship ask the host.

const mp3: ListedMp3 = { path: "src/games/x/stimme/en/en-1.mp3", key: "static/en-1.0123456789ab.mp3", bytes: 100 };

/** A fetch answering with `status` (and `bytes` as its size), counting how often it was asked. */
function host(status: number | "offline", bytes = 100) {
  const asked = { count: 0 };
  const request = (async () => {
    asked.count++;
    if (status === "offline") throw new TypeError("Failed to fetch");
    return new Response(null, { status, headers: { "content-length": String(bytes) } });
  }) as unknown as typeof fetch;
  return { request, asked };
}

describe("media check", () => {
  it("reads the MP3s a diff of media.txt adds, never those it removes", () => {
    const diff = [
      "diff --git a/src/games/x/stimme/en/media.txt b/src/games/x/stimme/en/media.txt",
      "--- a/src/games/x/stimme/en/media.txt",
      "+++ b/src/games/x/stimme/en/media.txt",
      "@@ -1 +1,2 @@",
      "-en-0.mp3 aaaaaaaaaaaa 50 22050/32/mono",
      "+en-1.mp3 0123456789ab 100 22050/32/mono",
      "+en-2.mp3 ba9876543210 200 22050/32/mono",
      "diff --git a/src/games/x/other.ts b/src/games/x/other.ts",
      "+++ b/src/games/x/other.ts",
      "+const a = 1;",
    ].join("\n");
    expect(addedInDiff(diff)).toEqual([mp3, { path: "src/games/x/stimme/en/en-2.mp3", key: "static/en-2.ba9876543210.mp3", bytes: 200 }]);
  });

  it("tells a file there from one missing or another take, and asks a host without answer only a few times", async () => {
    expect(await askHost("https://m", mp3, host(200).request, 0)).toBe("there");
    expect(await askHost("https://m", mp3, host(404).request, 0)).toBe("missing");
    expect(await askHost("https://m", mp3, host(200, 99).request, 0)).toBe("missing");
    // Too many requests, a server's error or no network: tried again, but never without end.
    for (const answer of [429, 503, "offline"] as const) {
      const { request, asked } = host(answer);
      expect(await askHost("https://m", mp3, request, 0)).toBe("unreachable");
      expect(asked.count).toBe(3);
    }
  });

  it("asks once per file and sorts the answers", async () => {
    const { request, asked } = host(404);
    const { checked, missing, unreachable } = await checkOnHost([mp3, mp3], "https://m", request, 0);
    expect([checked, missing.length, unreachable.length, asked.count]).toEqual([1, 1, 0, 1]);
  });

  it("runs in verify, and strictly in ship before main is pushed", () => {
    expect(STEPS.find((step) => step.name === "media")?.args[0]).toEndWith("tools/mediaCheck.ts");
    const ship = readFileSync(new URL("../tools/ship.ts", import.meta.url), "utf8");
    const check = ship.indexOf('["run", "media", "check"]');
    expect(check).toBeGreaterThan(ship.indexOf('["run", "verify"]'));
    expect(check).toBeLessThan(ship.indexOf('push("origin", "main")'));
    const media = readFileSync(new URL("../tools/pushMedia.ts", import.meta.url), "utf8");
    expect(media).toContain('mediaCheck(["--strict"');
  });
});
