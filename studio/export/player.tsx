// makePlayer(Video, timeline) -> { mount(el, { assetBase }) }: the API every host calls as window.VntVideoExplainer.
// Used by entry.tsx (self-contained bundle) and runtime.tsx (shared runtime of the split vnt export).
import type { ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Player, type PlayerRef } from '@remotion/player';
import { setAssetBase } from './remotion-shim';

type Listener = () => void;
type Timeline = { durationInFrames: number; fps: number };

export const makePlayer = (Video: ComponentType<{ timeline: Timeline }>, timeline: Timeline) => ({
  mount: (el: HTMLElement, opts: { assetBase: string; keepWav?: boolean }) => {
    setAssetBase(opts.assetBase, opts.keepWav);
    let player: PlayerRef | null = null;
    const root = createRoot(el);
    flushSync(() =>
      root.render(
        <Player
          ref={(r) => {
            player = r;
          }}
          component={Video}
          inputProps={{ timeline }}
          durationInFrames={timeline.durationInFrames}
          fps={timeline.fps}
          compositionWidth={1920}
          compositionHeight={1080}
          controls
          autoPlay={false}
          loop={false}
          acknowledgeRemotionLicense
          style={{ width: '100%', aspectRatio: '16 / 9' }}
        />,
      ),
    );
    const on = (ev: 'pause' | 'ended', fn: Listener) => player?.addEventListener(ev, fn);
    return {
      play: () => player?.play(),
      pause: () => player?.pause(),
      frame: () => player?.getCurrentFrame() ?? 0,
      seek: (f: number) => player?.seekTo(f),
      duration: () => timeline.durationInFrames,
      onPause: (fn: Listener) => on('pause', fn),
      onEnded: (fn: Listener) => on('ended', fn),
      cleanup: () => {
        player?.pause();
        root.unmount();
      },
    };
  },
});
