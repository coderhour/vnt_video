// "Math Practice Without the Daily Struggle" #3 (brief: videos/2026-12-01-math-plan-workbook/brief.md, Reel 03):
// "More math practice. Still the same mistakes?" Parent-to-parent Math Coach short, 1080x1920, EN only.
// Layout: Reel 01's makeBattles + MATH look. Family scenes are AI stills (tools/gen_image.py, Reel 01's hook.jpg the reference);
// the app beat is real captures (brand intro's AMC 8 demo, fictional Leo): the plan's path, then "How it works"
// ("Learn when stuck: a topic that stays hard gets a short lesson", "Try the tricky ones again", "Check progress").
// "Vantee" is said once ("That's why Vantee adapts the plan."), name_check 3 of 3.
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

export const SLUG = '2026-12-01-math-same-mistakes';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);
const R1 = (f: string) => staticFile(`2026-12-01-math-plan-workbook/img/${f}.png`);

/** Path (adapts the plan) -> How it works: "Learn when stuck", then "Try the tricky ones again" + "Check progress". */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1), b = lineAt(s, 2);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 700, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={R1('path')} cam={[{ at: 8, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: 26 }]} />
        : <IPad img={R1('how')} start={a} cam={[{ at: a, x: 700, y: 820, z: 1.6 }]}
            hl={[{ rect: [80, 710, 1110, 140], at: a + 18 }, ...(fr >= b ? [{ rect: [80, 890, 1110, 140], at: b + 10 }, { rect: [80, 1070, 1110, 140], at: b + 26 }] : [])]} />}
    </div>
  );
};

/** End: the tagline + what the app does + vantee.ai. */
const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={"Don't just repeat\nthe problems.\nChange the\n*approach*."} lang="en" size={92} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 860, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>A short lesson when it's hard.<br />Missed questions come back.<br /><span style={{ color: T.lilac }}>A plan that adapts.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1290} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 55], [1.12, 45, 60]], head: 'More practice.\nSame *mistakes*?' },
  more: { img: img('more'), kb: [[1.02, 50, 60], [1.14, 50, 65]], head: 'Just give them\n*more problems*?' },
  turn: { img: img('turn'), kb: [[1.0, 50, 50], [1.12, 55, 55]], head: 'Sometimes, a different\n*explanation* first.', },
  vantee: { img: img('turn'), blur: true, dim: 0.2, head: 'A plan that\n*adapts*.', overlay: AppBeat },
  payoff: { img: img('payoff'), kb: [[1.0, 55, 55], [1.12, 60, 58]], head: 'Learn. Try again.\n*Move forward*.' },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={'More Math\nPractice.\nStill the Same\n*Mistakes*?'} sub="Change the approach, not the amount." />;
/** 3:4 cover (1080x1440). */
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'More Math Practice.\nStill the Same *Mistakes*?'} sub="Change the approach, not the amount." />;
