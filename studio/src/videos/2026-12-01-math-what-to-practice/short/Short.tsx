// "Math Practice Without the Daily Struggle" #2 (brief: videos/2026-12-01-math-plan-workbook/brief.md, Reel 02):
// "What should your kid actually practice in math?" Parent-to-parent Math Coach short, 1080x1920, EN only.
// Layout: Reel 01's MATH look on makeBattles. AI family stills (tools/gen_image.py, Reel 01's hook as the reference);
// the app beat is real captures (brand intro's AMC 8 demo, fictional Leo): a skill-check question, the report's topics, the plan's path.
// "Vantee" is never spoken (user: the TTS name sounds wrong); the logo, header and end card carry it.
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

export const SLUG = '2026-12-01-math-what-to-practice';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);
const R1 = (f: string) => staticFile(`2026-12-01-math-plan-workbook/img/${f}.png`);

/** One real screen per line: a skill-check question -> the report's topics -> the plan's path. */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1), b = lineAt(s, 2);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 700, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={staticFile(`${SLUG}/img/skill-check.png`)} hl={[{ rect: [35, 205, 310, 75], at: 24, pill: true }]} />
        : fr < b
          ? <IPad img={R1('topics')} start={a} hl={[{ rect: [60, 190, 2240, 130], at: a + 18 }, { rect: [60, 340, 2240, 130], at: a + 28 }, { rect: [60, 790, 2240, 130], at: a + 40 }]} />
          : <IPad img={R1('path')} start={b} cam={[{ at: b, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: b + 18 }]} />}
    </div>
  );
};

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Start with\na *check*,\nnot a guess.'} lang="en" size={100} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 760, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>See what they know.<br /><span style={{ color: T.lilac }}>Practice what's next.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1180} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 60], [1.12, 45, 62]], head: 'What should\nthey *practice*\ntoday?' },
  options: { img: img('hook'), dim: 0.25, kb: [[1.12, 45, 62], [1.2, 40, 65]], head: 'Where do we\neven *start*?', overlay: ({ s }) => <Three s={s} lang="en" items={[['➗', 'Fractions?'], ['📐', 'Geometry?'], ['🔣', 'Algebra?']]} /> },
  guess: { img: img('guess'), kb: [[1.0, 50, 55], [1.12, 45, 50]], head: 'Not everything.\nWhat they *haven\'t*\nmastered yet.' },
  vantee: { img: img('guess'), blur: true, dim: 0.2, head: 'See what they know.\nPlan what\'s *next*.', overlay: AppBeat },
  payoff: { img: img('payoff'), kb: [[1.0, 50, 60], [1.12, 55, 62]], head: 'Less repetition.\nMore *focus*.' },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={'What Should\nYour Kid\nActually\n*Practice*\nin Math?'} sub="Start with a check, not a guess." />;
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'What Should Your Kid\nActually *Practice*\nin Math?'} sub="Start with a check, not a guess." />;
