// "Math Practice Without the Daily Struggle" #5 (brief: videos/2026-12-01-math-plan-workbook/brief.md, Reel 05):
// "When your kid's math gets too hard for you, too." EN only, Reel 01's restyled Battles layout (MATH).
// App beat = real captures: the review's explanation (explain-a/-b, crops of one-math-mistake-fixed's explain.png), the parent's plan page (Reel 01's path.png).
// "Vantee" is never spoken (user rule): the narration says "our app", the logo/header/end card carry the name.
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';

export const SLUG = '2026-12-01-math-too-hard-for-parents';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);
const PATH = staticFile('2026-12-01-math-plan-workbook/img/path.png');

/** Explanation (the idea, then the steps the kid works through), then the parent's view of the plan. */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1), b = lineAt(s, 2);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={img('explain-a', 'png')} hl={[{ rect: [30, 910, 2320, 160], at: 26 }]} />
        : fr < b
          ? <IPad img={img('explain-b', 'png')} start={a} hl={[{ rect: [20, 1110, 2340, 360], at: a + 16 }]} />
          : <IPad img={PATH} start={b} cam={[{ at: b, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: b + 20 }]} />}
    </div>
  );
};

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={"You don't have\nto be their\n*math tutor*."} lang="en" size={96} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 800, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>Explanations when stuck.<br />Guided practice.<br /><span style={{ color: T.lilac }}>You see their progress.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1250} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 55], [1.12, 55, 50]], head: '"Can you help\nme with *this*?"' },
  years: { img: img('years'), kb: [[1.02, 50, 40], [1.14, 50, 45]], head: "I haven't done\nthis in *20 years*." },
  stress: { img: img('stress'), kb: [[1.0, 50, 50], [1.12, 55, 55]], head: 'Harder math.\nMore *stress*.' },
  vantee: { img: img('payoff'), blur: true, dim: 0.2, head: 'Help when\nthey\'re *stuck*.', overlay: AppBeat },
  payoff: { img: img('payoff'), kb: [[1.0, 60, 55], [1.12, 65, 55]], head: 'Be their\n*parent*.' },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('years')} lang="en" accent={MATH.accent} title={"When Your\nKid's Math\nGets Too Hard\nfor *You*, Too."} sub="You don't have to be their math tutor." />;
export const ShortCover34: React.FC = () => <BattlesCover src={img('years')} lang="en" h={1440} size={84} accent={MATH.accent} title={"When Your Kid's Math\nGets Too Hard\nfor *You*, Too."} sub="You don't have to be their math tutor." />;
