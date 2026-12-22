import { describe, expect, test } from "bun:test";
import { labelEdge } from "./PictureKeys";

describe("picture key labels", () => {
  test("a label sits at its picture's own corner, so it scrolls with the picture", () => {
    expect(labelEdge(100, 300, 0, 800)).toBe(300);
    // Scrolled partly out at the top: the corner still shows, and the label with it.
    expect(labelEdge(-50, 150, 0, 800)).toBe(150);
  });

  test("a picture scrolled partly out below has no label until its corner comes in – never one held at the edge", () => {
    expect(labelEdge(700, 900, 0, 800)).toBeUndefined();
    // Inside a scrolling sheet whose visible box ends at 600.
    expect(labelEdge(500, 700, 80, 600)).toBeUndefined();
  });

  test("a picture bigger than what shows keeps its label at the edge of what shows", () => {
    expect(labelEdge(-100, 900, 0, 800)).toBe(800);
  });
});
