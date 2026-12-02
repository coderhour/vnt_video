// "Math Practice Without the Daily Struggle" #4 (brief: videos/2026-12-01-math-plan-workbook/brief.md, Reel 04):
// "They got it yesterday. Why can't they do it today?" Parent-to-parent Math Coach short, 1080x1920, EN only.
// Layout: makeBattles restyled with Reel 01's MATH look. Family scenes are AI stills (tools/gen_image.py, Reel 01's hook as the
// reference); the app beat is real captures (brand intro's AMC 8 demo, fictional Leo): "How it works" (tricky ones come back the
// next day) and the answer review (Missed 7, "Not yet"). "Vantee" is never spoken (on screen only).
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill, SFX, Sfx } from '../../../lib/Short';
import { BALOO, T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Bubbles, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';

export const SLUG = '2026-12-01-math-got-it-yesterday';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);
const HOW = staticFile('2026-12-01-math-plan-workbook/img/how.png');

/** Yesterday vs today: two similar fraction sums, "with help" vs "on their own". */
const Compare: React.FC<{ s: Scene }> = () => {
  const fr = useCurrentFrame();
  const card = (when: string, sum: string, how: string, at: number, hi: boolean) => {
    const p = ramp(fr, at, 16, EASE.overshoot);
    return (
      <div style={{ flex: 1, background: 'rgba(255,255,255,0.95)', borderRadius: 36, padding: '30px 26px', textAlign: 'center', opacity: Math.min(1, p), transform: `scale(${mix(0.85, 1, Math.min(1, p))})`, boxShadow: softShadow(18, { color: '#000', strength: 0.5 }), border: hi ? `5px solid ${T.lilac}` : '5px solid transparent' }}>
        <Sfx at={at} src={SFX.click} volume={0.3} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.sub }}>{when}</div>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 84, color: T.ink, margin: '10px 0' }}>{sum}</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 38, color: hi ? T.lilac : T.g500 }}>{how}</div>
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 70, width: 940, top: 720, display: 'flex', gap: 30 }}>
      {card('Yesterday', '¾ + ⅛', 'with help', 8, false)}
      {card('Today', '⅔ + ⅙', 'on their own', 30, true)}
    </div>
  );
};

/** Missed questions come back (How it works), then the answer review with what was missed. */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 700, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={HOW} cam={[{ at: 8, x: 700, y: 860, z: 1.6 }]} hl={[{ rect: [80, 890, 1110, 140], at: 26 }]} />
        : <IPad img={img('review', 'png')} start={a} cam={[{ at: a, x: 880, y: 560, z: 1.4 }]} hl={[{ rect: [1320, 208, 124, 62], at: a + 18, pill: true }, { rect: [92, 316, 118, 46], at: a + 32, pill: true }]} />}
    </div>
  );
};

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Understanding once\nisn\'t the same as\n*mastering* it.'} lang="en" size={88} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 800, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>Missed questions come back.<br /><span style={{ color: T.lilac }}>Short checks along the way.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1240} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 60], [1.12, 50, 65]], head: 'They got it\n*yesterday*.', overlay: ({ s }) => <Bubbles s={s} parent="Got it?" kid="Yes!" lang="en" line={1} /> },
  today: { img: img('today'), kb: [[1.02, 50, 55], [1.14, 55, 60]], head: 'Why can\'t they\ndo it *today*?' },
  why: { img: img('today'), dim: 0.3, kb: [[1.14, 55, 60], [1.22, 55, 62]], head: 'Following ≠\n*mastering*', overlay: Compare },
  vantee: { img: img('payoff'), blur: true, dim: 0.2, head: 'Bring missed\nquestions *back*.', overlay: AppBeat },
  payoff: { img: img('payoff'), kb: [[1.0, 50, 60], [1.12, 50, 62]], head: 'Again,\n*on their own*.' },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('today')} lang="en" accent={MATH.accent} title={'They Got It\nYesterday.\nWhy Can\'t They\nDo It *Today*?'} sub="Understanding once isn't mastering." />;
export const ShortCover34: React.FC = () => <BattlesCover src={img('today')} lang="en" h={1440} size={84} accent={MATH.accent} title={'They Got It Yesterday.\nWhy Can\'t They\nDo It *Today*?'} sub="Understanding once isn't mastering." />;
