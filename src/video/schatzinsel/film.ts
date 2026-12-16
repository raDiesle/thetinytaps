import type { Story } from "@/games/adventure/stories/story";
import { StoryPlayer } from "@/games/adventure/three/player";
import { outlineShown, Silhouette } from "@/games/adventure/three/silhouette";
import { CANVAS } from "../canvas";

/**
 * The story's picture for its video: the game's own 3D player on a canvas of the video's size, with the flash of light
 * and the child figure's box over it, shown second by second instead of playing by itself. One per video page, since
 * a browser keeps only a few 3D canvases: `element` is put where the story shows, `first` is a still of its first frame
 * for the intro's book.
 */
export class IslandFilm {
  readonly element = document.createElement("div");
  readonly first = document.createElement("canvas");
  private readonly player: StoryPlayer;

  /** `speaking`: whether Tapsi speaks at a second of the story. */
  constructor(
    story: Story,
    private readonly speaking: (second: number) => boolean,
  ) {
    const canvas = document.createElement("canvas");
    const flash = document.createElement("div");
    const outline = document.createElement("div");
    const silhouette = new Silhouette();
    this.element.className = "vs-film";
    flash.className = "vs-flash";
    outline.className = "vs-outline";
    outline.append(silhouette.svg);
    this.element.append(canvas, flash, outline);
    this.player = new StoryPlayer(
      canvas,
      story,
      {
        onLine() {},
        onStep() {},
        onCue() {},
        onEnd() {},
        onFlash(amount) {
          flash.style.opacity = String(amount);
        },
        onPose(pose, frame, view) {
          const shown = outlineShown(frame);
          outline.style.opacity = String(shown);
          if (shown > 0) silhouette.update(pose, view);
        },
      },
      { keepPicture: true },
    );
    this.player.resize(CANVAS.width, CANVAS.height);
    this.show(0);
    this.first.className = "vs-first";
    this.first.width = CANVAS.width;
    this.first.height = CANVAS.height;
    this.first.getContext("2d")?.drawImage(canvas, 0, 0, CANVAS.width, CANVAS.height);
  }

  /** Shows second `t` of the story. */
  show(t: number) {
    this.player.show(t, this.speaking);
  }

  dispose() {
    this.player.dispose();
  }
}
