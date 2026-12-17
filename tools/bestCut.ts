import sharp from "sharp";

/** A picture's cut: its left, top, width and height in pixels. */
export interface Cut {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** How tall a cut may be at least and at most, as a share of the picture's height. */
export interface CutSize {
  smallest: number;
  biggest: number;
}

/**
 * Where to cut `png` in the shape `aspect` (width / height): around what it shows where that fits (a letter and its animal on an empty page),
 * else the part with the most detail (the sum of its brightness steps from pixel to pixel) – plain sky, wall and
 * paper have none, machines, animals and things a lot.
 */
export async function bestCut(png: Buffer, { smallest, biggest }: CutSize, aspect: number): Promise<Cut> {
  const { width = 1, height = 1 } = await sharp(png).metadata();
  const f = Math.min(1, 200 / Math.max(width, height));
  // Small and a little blurred, the paper's grain counts as no detail.
  const { data, info } = await sharp(png)
    .greyscale()
    .resize(Math.max(1, Math.round(width * f)), Math.max(1, Math.round(height * f)))
    .blur(0.8)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const [w, h] = [info.width, info.height];
  // A summed table of the steps, so each cut's detail is four lookups; and the box round every clear step.
  const sum = new Float64Array((w + 1) * (h + 1));
  const box = { x0: w, y0: h, x1: 0, y1: 0 };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = data[y * w + x];
      const step = (x + 1 < w ? Math.abs(data[y * w + x + 1] - p) : 0) + (y + 1 < h ? Math.abs(data[(y + 1) * w + x] - p) : 0);
      sum[(y + 1) * (w + 1) + x + 1] = step + sum[y * (w + 1) + x + 1] + sum[(y + 1) * (w + 1) + x] - sum[y * (w + 1) + x];
      // The page's paper edge round the picture is no content.
      const inside = x > w * 0.04 && x < w * 0.96 && y > h * 0.04 && y < h * 0.96;
      if (step > 20 && inside) Object.assign(box, { x0: Math.min(box.x0, x), y0: Math.min(box.y0, y), x1: Math.max(box.x1, x), y1: Math.max(box.y1, y) });
    }
  }
  // The cut's height: what the content needs, within the bounds and never wider than the picture.
  const content = Math.max(box.y1 - box.y0, (box.x1 - box.x0) / aspect) * 1.12;
  const ch = Math.round(Math.min(biggest * h, w / aspect, Math.max(smallest * h, content)));
  const cw = Math.min(w, Math.round(ch * aspect));
  let best = { x: 0, y: 0 };
  // Compared with the bound, not with the rounded height: 112.000…1 > 112 once cut Frei tippen's „A“ off.
  if (content <= Math.min(biggest * h, w / aspect)) {
    best = { x: Math.round((box.x0 + box.x1 - cw) / 2), y: Math.round((box.y0 + box.y1 - ch) / 2) };
  } else {
    let most = -1;
    // Clear of the page's paper edge where there is room: its line is detail too, and stood as a strip at the side.
    const [mx, my] = [Math.min(Math.round(w * 0.03), Math.floor((w - cw) / 2)), Math.min(Math.round(h * 0.03), Math.floor((h - ch) / 2))];
    for (let y = my; y + ch <= h - my; y++) {
      for (let x = mx; x + cw <= w - mx; x++) {
        const detail = sum[(y + ch) * (w + 1) + x + cw] - sum[y * (w + 1) + x + cw] - sum[(y + ch) * (w + 1) + x] + sum[y * (w + 1) + x];
        if (detail > most) [best, most] = [{ x, y }, detail];
      }
    }
  }
  // Back at full size, kept inside the picture (a rounded pixel, or content near an edge).
  const cutWidth = Math.min(width, Math.round(cw / f));
  const cutHeight = Math.min(height, Math.round(cutWidth / aspect));
  return {
    width: cutWidth,
    height: cutHeight,
    left: Math.max(0, Math.min(Math.round(best.x / f), width - cutWidth)),
    top: Math.max(0, Math.min(Math.round(best.y / f), height - cutHeight)),
  };
}
