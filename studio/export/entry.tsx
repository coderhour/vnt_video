// Self-contained bundle entry (local review player): window.VntVideoExplainer.mount(el, { assetBase }).
// `vnt-video:composition` and `vnt-video:timeline` are resolved per video by build.mjs.
import { Video } from 'vnt-video:composition';
import timeline from 'vnt-video:timeline';
import { makePlayer } from './player';

(window as unknown as { VntVideoExplainer: unknown }).VntVideoExplainer = makePlayer(Video, timeline);
