// Video bundle entry of the split vnt export (build.mjs --split): just this video's scenes and timeline. Its
// libraries come from window.VntVideoRuntime (runtime.tsx), which the host loads first.
import { Video } from 'vnt-video:composition';
import timeline from 'vnt-video:timeline';

type Runtime = { makePlayer: (v: unknown, t: unknown) => unknown };
const rt = (window as unknown as { VntVideoRuntime?: Runtime }).VntVideoRuntime;
(window as unknown as { VntVideoExplainer: unknown }).VntVideoExplainer = rt?.makePlayer(Video, timeline);
