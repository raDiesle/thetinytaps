import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { WORLDS, WorldGround } from "./Worlds";

// Behind the menu's cards Lebendige Welten shows only its meadow's hills: the barn, fence and trees there were clutter
// (user feedback, November 2026).
test("Lebendige Welten's menus draw no farm on the meadow", () => {
  expect(renderToStaticMarkup(createElement(WorldGround, { world: "lebendige-welten" }))).toBe("");
});

// Every world's ground behind the menus is only a floor or a table: the toy chest and teddy of the Alltagshelfer, the
// sofa and lamp of Gefühle, the toys on the table and the blocks were clutter too (user feedback, December 2026).
test("no world stands things on its ground behind the menus", () => {
  for (const world of WORLDS) {
    const html = renderToStaticMarkup(createElement(WorldGround, { world }));
    const svgs = html.match(/<svg[^>]*>/g) ?? [];
    expect(svgs.length).toBeLessThanOrEqual(1);
    for (const svg of svgs) expect(svg).toMatch(/class="world-(floor|table)"/);
  }
});
