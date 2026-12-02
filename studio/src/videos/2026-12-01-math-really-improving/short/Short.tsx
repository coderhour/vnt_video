// "Math Practice Without the Daily Struggle" #8 (brief: videos/2026-12-01-math-plan-workbook/brief.md, Reel 08):
// "A month of math practice. But are they really improving?" Parent-to-parent Math Coach short, 1080x1920, EN only.
// Layout: Reel 01's makeBattles + MATH look. Family scenes are AI stills (tools/gen_image.py, Reel 01's hook as reference);
// the Vantee beat is real captures (brand intro's AMC 8 demo, fictional Leo): report topics ("Got it"), the parent plan page
// (starting score / full check / topics done, "Short checks on each topic…"), "How it works" (Check progress). No score gains shown.
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-01-math-really-improving';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);

/** Activity vs learning: minutes and questions (struck through) vs topics mastered. */
const Versus: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const b = lineAt(s, 1);
  const row = (t: string, at: number, on: boolean) => {
    const p = ramp(fr, at, 16, EASE.overshoot);
    return <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 52, color: on ? T.ink : T.sub, padding: '18px 0', opacity: Math.min(1, p), transform: `translateX(${(1 - Math.min(1, p)) * 60}px)`, textDecoration: !on && fr > b ? 'line-through' : undefined }}>{t}</div>;
  };
  return (
    <div style={{ position: 'absolute', left: 90, width: 900, top: 680, background: 'rgba(255,255,255,0.95)', borderRadius: 40, padding: '30px 44px', boxShadow: softShadow(20, { color: '#000', strength: 0.5 }) }}>
      {row('⏱️ Hours of practice', 10, false)}
      {row('✏️ Hundreds of questions', 24, false)}
      {row('✅ Which topics are mastered?', b + 6, true)}
    </div>
  );
};

/** One real screen per line: topics -> plan progress -> how it works (Check progress). */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1), b = lineAt(s, 2);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 700, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={img('topics', 'png')} hl={[{ rect: [2025, 205, 235, 85], at: 20, pill: true }, { rect: [2025, 353, 235, 85], at: 30, pill: true }, { rect: [2025, 797, 235, 85], at: 40, pill: true }]} />
        : fr < b
          ? <IPad img={img('progress', 'png')} start={a} cam={[{ at: a, x: 1640, y: 420, z: 1.9 }]} hl={[{ rect: [1260, 200, 890, 310], at: a + 18 }]} />
          : <IPad img={img('how', 'png')} start={b} cam={[{ at: b, x: 700, y: 900, z: 1.6 }]} hl={[{ rect: [80, 1080, 1110, 140], at: b + 18 }]} />}
    </div>
  );
};

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Measure *learning*,\nnot just activity.'} lang="en" size={92} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 700, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>See which topics they've got.<br /><span style={{ color: T.lilac }}>Short checks along the way.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1150} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 60], [1.14, 50, 66]], head: 'A month of\nmath *practice*.' },
  question: { img: img('question'), kb: [[1.0, 50, 50], [1.1, 52, 45]], head: 'But are they\nreally *improving*?' },
  time: { img: img('question'), dim: 0.3, kb: [[1.1, 52, 45], [1.2, 55, 45]], head: 'Activity isn\'t\n*learning*.', overlay: Versus },
  vantee: { img: img('payoff'), blur: true, dim: 0.2, head: 'Track what\nthey\'ve *mastered*.', overlay: AppBeat },
  payoff: { img: img('payoff'), kb: [[1.0, 50, 60], [1.12, 50, 64]], head: 'Look at what\nthey\'re *learning*.' },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('question')} lang="en" accent={MATH.accent} title={'A Month of\nMath Practice.\nBut Are They\n*Really Improving*?'} sub="Measure learning, not just activity." />;
export const ShortCover34: React.FC = () => <BattlesCover src={img('question')} lang="en" h={1440} size={84} accent={MATH.accent} title={'A Month of Practice.\nBut Are They\n*Really Improving*?'} sub="Measure learning, not just activity." />;
