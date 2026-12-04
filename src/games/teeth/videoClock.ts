import { createContext } from "react";

/**
 * Where a video's routine stands, in ms (`VideoRun.at`), for the parts of the picture that follow time by themselves
 * (the brush turning to its hold, its foam growing): they read this instead of the wall clock, so a video's frame is a
 * function of its second. Null while a child plays.
 */
export const VideoClock = createContext<number | null>(null);
