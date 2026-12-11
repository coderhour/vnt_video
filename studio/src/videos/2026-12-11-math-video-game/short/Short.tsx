// "Math Practice Without the Daily Struggle" #10 (after Dan Koe's "life as a video game" map: mission, boss fight, daily quests,
// rules): "Make math a game they can win." Parent-to-parent Math Coach short, 1080x1920, EN only. AI family stills
// (tools/gen_image.py, Reel 01 hook.jpg the reference, no text in them: the four game words are drawn in code). The Vantee beat
// maps each game word onto one real capture (hard-linked from Reels 01 / 06 / 08): goal card, path, Home challenge, screen-time planner.
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Head, Three, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-11-math-video-game';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);

const GAME: [string, string][] = [['🎯', 'Mission'], ['🐉', 'Boss fight'], ['⚔️', 'Daily quest'], ['📜', 'Rules']];

/** The game word of the screen on show, popping in with its line. */
const Tag: React.FC<{ i: number; at: number }> = ({ i, at }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, at, 14, EASE.overshoot);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 560, display: 'flex', justifyContent: 'center' }}>
      <div style={{ padding: '12px 36px', borderRadius: 40, background: MATH.accent, fontFamily: NUNITO, fontWeight: 900, fontSize: 54, color: T.ink, opacity: Math.min(1, p), transform: `scale(${0.8 + 0.2 * Math.min(1, p)})`, boxShadow: softShadow(16, { color: '#000', strength: 0.5 }) }}>
        {GAME[i][0]} {GAME[i][1]}
      </div>
    </div>
  );
};

/** One real screen per game word (lines 1..4): goal card -> path -> Home challenge (+5 gems) -> kid's screen-time planner. */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const [a, b, c, d] = [1, 2, 3, 4].map((i) => lineAt(s, i));
  return (
    <>
      {fr >= a && <Tag i={fr < b ? 0 : fr < c ? 1 : fr < d ? 2 : 3} at={fr < b ? a : fr < c ? b : fr < d ? c : d} />}
      <div style={{ position: 'absolute', left: 40, width: 1000, top: 700, display: 'flex', justifyContent: 'center' }}>
        {fr < b
          ? <IPad img={img('progress', 'png')} cam={[{ at: 10, x: 600, y: 260, z: 1.8 }]} hl={[{ rect: [90, 85, 720, 170], at: a + 10 }, { rect: [92, 278, 262, 66], at: a + 26, pill: true }]} />
          : fr < c
            ? <IPad img={img('path', 'png')} start={b} cam={[{ at: b, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: b + 18 }]} />
            : fr < d
              ? <IPad img={img('home', 'png')} start={c} cam={[{ at: c, x: 900, y: 780, z: 1.4 }]} hl={[{ rect: [610, 525, 230, 75], at: c + 16, pill: true }, { rect: [408, 1152, 640, 136], at: c + 30, tap: true }]} />
              : <IPad img={img('kidplan', 'png')} start={d} cam={[{ at: d, x: 1660, y: 950, z: 1.6 }]} hl={[{ rect: [1216, 975, 925, 225], at: d + 20 }]} />}
      </div>
    </>
  );
};

/** End: the tagline + what Vantee is + CTA. */
const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Make math\na game they\ncan *win*.'} lang="en" size={100} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 800, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>A goal. One topic a month.<br />A short challenge a day.<br /><span style={{ color: T.lilac }}>Screen time they earn.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1260} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 55, 45], [1.14, 60, 50]], head: '3 hours of games.\n*15 minutes*\nof math?' },
  why: { img: img('map'), dim: 0.3, kb: [[1.04, 50, 60], [1.14, 50, 65]], head: "Games aren't easy.\nThey're *clear*.", overlay: ({ s }) => <Three s={s} lang="en" items={GAME} /> },
  vantee: { img: img('map'), blur: true, dim: 0.2, head: 'Math, set up\nlike a *game*.', overlay: AppBeat },
  payoff: { img: img('payoff'), kb: [[1.0, 50, 55], [1.12, 55, 50]], head: 'Show them\nthe *next level*.' },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={'3 Hours\nof Games.\nBut *15 Minutes*\nof Math?'} sub="Make math a game they can win." />;
/** 3:4 cover (1080x1440). */
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'3 Hours of Games.\nBut *15 Minutes*\nof Math?'} sub="Make math a game they can win." />;
