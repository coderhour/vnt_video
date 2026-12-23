// English cut of the Xiaohongshu short 2026-12-21-youtube-learning-xhs-zh (Facebook Reel, TikTok, YouTube Short): YouTube
// Learning templates, for parents. "Mom, I'm learning!" → three rules → the Vantee beat on the zh cut's real English captures
// (Vantee Village "Youtube Learning" tab → a template's "20 min/day · quiz" → the kid picks → "up to 20 minutes" / "16 minutes
// left" / "Doesn't fit today" → the quiz, then the next video) → comment question + end card with vantee.ai.
// Stills and captures are the zh cut's (public/2026-12-21-youtube-learning-xhs-zh/img/). Layout: the Battles makeBattles.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { BattlesCover, Bubbles, Head, Three, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { Screens } from '../../2026-12-21-youtube-learning-xhs-zh/short/Short';

export const SLUG = '2026-12-21-youtube-learning';
const LOOK = { series: 'YouTube, With a Plan', accent: '#c4b5ff', tint: '12,18,42' };
const img = (f: string, ext = 'jpg') => staticFile(`2026-12-21-youtube-learning-xhs-zh/img/${f}.${ext}`);

/** The Youtube Learning tab flicked through over line 0, then the template's config line ("20 min/day · … · quiz"). */
const Lists: React.FC<{ s: Scene }> = ({ s }) => {
  const b = lineAt(s, 1);
  return <Screens cuts={[
    [4, 'village-1'], [48, 'village-2'], [92, 'village-3'], [136, 'village-4'],
    [b - 4, 'detail', { cam: [{ at: b + 10, x: 1560, y: 930, z: 1.6 }], hl: [{ rect: [1180, 935, 790, 105], at: b + 26 }] }],
  ]} />;
};

const Choose: React.FC = () => (
  <Screens cuts={[[2, 'playlist-ready', { cam: [{ at: 8, x: 1180, y: 420, z: 1.2 }], hl: [{ rect: [1528, 92, 620, 345], at: 26, tap: true }, { rect: [870, 525, 200, 40], at: 34 }] }]]} />
);

const Limit: React.FC<{ s: Scene }> = ({ s }) => {
  const b = lineAt(s, 1);
  return <Screens cuts={[
    [2, 'player', { hl: [{ rect: [28, 44, 760, 72], at: 14 }] }],
    [56, 'quiz-done', { cam: [{ at: 60, x: 700, y: 790, z: 1.45 }], hl: [{ rect: [58, 750, 900, 60], at: 74 }] }],
    [b - 4, 'playlist-budget', { cam: [{ at: b + 6, x: 1830, y: 820, z: 1.5 }], hl: [{ rect: [1528, 603, 620, 482], at: b + 20 }] }],
  ]} />;
};

const Quiz: React.FC<{ s: Scene }> = ({ s }) => {
  const b = lineAt(s, 1);
  return <Screens cuts={[
    [2, 'quiz', { cam: [{ at: 8, x: 907, y: 420, z: 1.3 }] }],
    [28, 'quiz-picked', { cam: [{ at: -100, x: 907, y: 420, z: 1.3 }], hl: [{ rect: [100, 437, 1690, 90], at: 30, tap: true }] }],
    [b - 4, 'quiz-done', { cam: [{ at: -100, x: 907, y: 420, z: 1.3 }, { at: b + 30, x: 907, y: 1250, z: 1.3 }], hl: [{ rect: [100, 353, 1690, 90], at: b + 4 }, { rect: [872, 1458, 180, 42], at: b + 46 }] }],
  ]} />;
};

/** End: the comment question + what Vantee does here + App Store badge + vantee.ai. */
const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Learning,\nor just *scrolling*?'} lang="en" size={92} accent={LOOK.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 640, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(16) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>Picked playlists.<br />A daily limit.<br /><span style={{ color: T.lilac }}>A quiz after each video.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
        <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 88, ...a(30) }} />
      </div>
      <CtaPill start={40} y={1190} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 70], [1.1, 50, 72]], head: '"I\'m *learning*!"\nAn hour later…', overlay: ({ s }) => <Bubbles s={s} line={0} parent="Still on YouTube?" kid="Mom, I'm learning!" lang="en" /> },
  rules: { img: img('plan'), dim: 0.15, kb: [[1.0, 50, 55], [1.1, 45, 58]], head: 'What works:\n*3 rules*', overlay: ({ s }) => <Three s={s} lang="en" items={[['📋', 'Pick the playlist first'], ['⏱️', 'Set a daily limit'], ['✅', 'A quiz after every video']]} /> },
  lists: { img: img('watch'), dim: 0.25, kb: [[1.0, 50, 50], [1.08, 50, 45]], head: 'Ready-made\n*learning playlists*', overlay: Lists },
  choose: { img: img('plan'), dim: 0.25, kb: [[1.05, 45, 55], [1.12, 40, 55]], head: 'Your kid\n*picks* the video', overlay: Choose },
  limit: { img: img('watch'), dim: 0.25, kb: [[1.05, 50, 45], [1.12, 55, 45]], head: 'Up to\n*20 minutes* a day', overlay: Limit },
  quiz: { img: img('end'), dim: 0.25, kb: [[1.0, 50, 50], [1.08, 55, 50]], head: 'Watch one,\nthen a *quiz*', overlay: Quiz },
  end: { img: img('end'), blur: true, dim: 0.25, full: End },
}, 'en', LOOK);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={LOOK.accent} title={'"Mom, I\'m\n*Learning*!"\n(1 Hour of\nYouTube Later)'} sub="Picked playlists · a limit · a quiz" />;
