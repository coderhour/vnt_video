// "Math Practice Without the Daily Struggle" #1 (brief: videos/2026-12-01-math-plan-workbook/brief.md, Reel 01):
// "Bought the workbook. Finished three pages. Now what?" Parent-to-parent Math Coach short, 1080x1920, ~40 s, EN only.
// Layout: the Battles series' makeBattles, restyled (navy shade, soft-purple accent, own series label). Family scenes are AI
// stills (tools/gen_image.py, hook.jpg the reference); the Vantee beat is real app captures (the brand intro's AMC 8 demo,
// fictional Leo): report topics, the plan's path, "How it works". No promise of a non-contest free check (that's contest-only).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Head, Three, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-01-math-plan-workbook';
/** Series look, shared by the next reels: navy shade, muted purple accent. */
export const MATH = { series: 'Math Practice Without the Daily Struggle', accent: '#c4b5ff', tint: '12,18,42' };
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);

/** The plan beat: one real screen per line (topics -> path -> how it works). */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1), b = lineAt(s, 2);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 700, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={img('topics', 'png')} hl={[{ rect: [60, 490, 2240, 130], at: 30 }, { rect: [60, 640, 2240, 130], at: 42 }]} />
        : fr < b
          ? <IPad img={img('path', 'png')} start={a} cam={[{ at: a, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: a + 20 }]} />
          : <IPad img={img('how', 'png')} start={b} cam={[{ at: b, x: 700, y: 820, z: 1.6 }]} hl={[{ rect: [80, 710, 1110, 140], at: b + 18 }, { rect: [80, 890, 1110, 140], at: b + 34 }]} />}
    </div>
  );
};

/** End: the tagline + what Vantee is + vantee.ai. */
const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Your kid needs\na math *plan*,\nnot more math\nproblems.'} lang="en" size={92} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 860, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>The right topics.<br />A plan that adapts.<br /><span style={{ color: T.lilac }}>Help when they're stuck.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1290} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 70], [1.14, 55, 72]], head: 'Bought the\nworkbook.\nFinished *3 pages*.' },
  shelf: { img: img('shelf'), kb: [[1.02, 40, 50], [1.14, 45, 55]], head: 'Now it sits\non the *shelf*.' },
  mismatch: { img: img('pages'), dim: 0.25, kb: [[1.05, 50, 60], [1.15, 45, 65]], head: 'Sound\n*familiar*?', overlay: ({ s }) => <Three s={s} lang="en" items={[['😴', 'Too easy'], ['😵', 'Too hard'], ['🤔', 'Which pages matter?']]} /> },
  turn: { img: img('plan'), kb: [[1.0, 50, 55], [1.1, 50, 62]], head: 'Not the workbook.\nThe missing *plan*.' },
  vantee: { img: img('plan'), blur: true, dim: 0.2, head: 'Find the gaps.\nBuild a *plan*.', overlay: AppBeat },
  daily: { img: img('daily'), kb: [[1.0, 50, 60], [1.12, 55, 62]], head: 'A little practice,\n*one day at a time*.' },
  end: { img: img('daily'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={'Bought the\nWorkbook.\nFinished\n*Three Pages*.\nNow What?'} sub="A math plan, not more problems." />;
/** 3:4 cover (1080x1440), the brief's separate feed cover. */
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'Bought the Workbook.\nFinished *3 Pages*.\nNow What?'} sub="A math plan, not more problems." />;
