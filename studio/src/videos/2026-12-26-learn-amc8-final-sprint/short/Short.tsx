// Vantee Learn (Study Coach) demo short, EN, TikTok / Reels / Shorts: the use case "AMC 8 final sprint", the sibling of
// 2026-12-26-vantee-day-screens-away. Family stills (AI-generated, Math Practice series) -> the real app on iPhone (captures:
// tools/screen_demo/shots/amc8-final-sprint.mjs, fictional Sarah + Leo). The plan's three phases near the test (vnt
// contest-test-phases) are enlarged crops of the real goal page, shot with the dev clock on Dec 26 / Jan 10 / Jan 19 (asset-audit.md).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { CtaPill, SFX, Sfx } from '../../../lib/Short';
import { BALOO, T } from '../../2026-11-18-brand-film-90s/film';
import { BattlesCover, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-26-learn-amc8-final-sprint';
const cap = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const still = (f: string) => staticFile(`2026-12-15-math-right-problems/img/${f}.jpg`);
const happy = staticFile('2026-12-01-math-really-improving/img/payoff.jpg');
const ICON = staticFile(`${SLUG}/img/tab_learn.webp`);

const useRise = () => {
  const fr = useCurrentFrame();
  return (at: number): React.CSSProperties => { const p = ramp(fr, at, 14, EASE.out); return { opacity: p, transform: `translateY(${(1 - p) * 30}px)` }; };
};

/** An iPhone capture (1290x2796) in a device window 1384 px tall; `cam` scrolls it. */
const Phone: React.FC<Omit<React.ComponentProps<typeof IPad>, 'cw' | 'ch' | 'ph'>> = (p) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 565, display: 'flex', justifyContent: 'center' }}>
    <IPad w={770} cw={1290} ch={1384} ph={2796} {...p} />
  </div>
);

const TestDates: React.FC<{ s: Scene }> = () => {
  const rise = useRise();
  return (
    <div style={{ position: 'absolute', left: 60, top: 760, display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 32, padding: '20px 34px', boxShadow: softShadow(18, { color: '#000', strength: 0.5 }), fontFamily: NUNITO, fontWeight: 900, fontSize: 50, color: T.ink, ...rise(16) }}>
      <span>🗓️</span><span>AMC 8: <span style={{ color: T.lilac }}>Jan 21–27, 2027</span></span>
    </div>
  );
};

const Plan: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const next = lineAt(s, 1), tap = next - 26;
  return fr < next
    ? <><Sfx at={tap} src={SFX.click} volume={0.35} /><Phone img={cap('create')} cam={[{ at: -20, x: 645, y: 1745, z: 1 }]} hl={[{ rect: [48, 1812, 1195, 336], at: tap, tap: true }]} /></>
    : <Phone img={cap('preview')} start={next - 20} cam={[{ at: 0, x: 645, y: 1640, z: 1 }]} hl={[{ rect: [50, 1314, 428, 98], at: next + 24, pill: true }]} />;
};

const Test: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const next = lineAt(s, 1) + Math.round((s.lines[1]?.frames ?? 60) * 0.5);
  return fr < next
    ? <><Sfx at={next - 8} src={SFX.click} volume={0.35} /><Phone img={cap('test-intro')} cam={[{ at: -20, x: 645, y: 1040, z: 1 }]} hl={[{ rect: [302, 1263, 686, 134], at: lineAt(s, 1), pill: true }]} /></>
    : <Phone img={cap('test-q1')} start={next - 20} cam={[{ at: 0, x: 645, y: 690, z: 1 }]} hl={[{ rect: [112, 150, 356, 80], at: next + 6 }]} />;
};

/** One phase of the plan: goal + days left, the phase line, then the app's reason (all real crops). */
const Phase = (name: string): React.FC<{ s: Scene }> => ({ s }) => {
  const rise = useRise();
  const card: React.CSSProperties = { background: '#fff', borderRadius: 36, boxShadow: softShadow(24, { color: '#000', strength: 0.55 }), overflow: 'hidden' };
  const why = Math.max(24, Math.round((s.lines[0]?.frames ?? 60) * 0.35));
  return (
    <div style={{ position: 'absolute', left: 50, width: 910, top: 570, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 30 }}>
      <Sfx at={why} src={SFX.click} volume={0.25} />
      <div style={{ ...card, padding: '18px 10px', width: 910, boxSizing: 'border-box', ...rise(4) }}><Img src={cap(`head-${name}`)} style={{ width: 890, display: 'block' }} /></div>
      <div style={{ ...card, padding: '20px 30px', border: `6px solid ${T.g500}`, ...rise(14) }}><Img src={cap(`phase-${name}`)} style={{ height: 84, display: 'block' }} /></div>
      <div style={{ ...card, padding: '30px 14px', width: 910, boxSizing: 'border-box', ...rise(why) }}><Img src={cap(`why-${name}`)} style={{ width: 882, display: 'block' }} /></div>
    </div>
  );
};

const End: React.FC<{ s: Scene }> = () => {
  const rise = useRise();
  return (
    <AbsoluteFill>
      <Head text={'Which topic does\nyour kid miss\n*most?* 👇'} lang="en" size={98} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 130, width: 820, boxSizing: 'border-box', top: 720, padding: '40px 36px', borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, color: T.ink, textAlign: 'center', ...rise(14) }}>
        <Img src={ICON} style={{ height: 140 }} />
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 76, lineHeight: 1 }}>Vantee Learn</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 42, color: T.lilac }}>Start with a free AMC 8 skill check.</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 32, color: T.sub }}>15 minutes · No sign-up</div>
      </div>
      <div style={{ position: 'absolute', left: 50, top: 0 }}><CtaPill start={30} y={1225} text="vantee.ai/math-coach/amc8" /></div>
      <div style={{ position: 'absolute', left: 60, width: 900, top: 1580, lineHeight: 1.3, textAlign: 'center', fontFamily: NUNITO, fontWeight: 700, fontSize: 24, color: 'rgba(255,255,255,0.8)' }}>AMC 8 is a trademark of the Mathematical Association of America, which is not affiliated with, and does not endorse, Vantee.</div>
    </AbsoluteFill>
  );
};

const app = { img: still('payoff'), blur: true, dim: 0.2 };
export const Short = makeBattles({
  hook: { img: still('hook'), kb: [[1.0, 50, 60], [1.14, 50, 55]], head: 'AMC 8\n*final sprint?*', overlay: TestDates },
  plan: { ...app, head: 'One goal.\nOne *test date*.', overlay: Plan },
  test: { ...app, head: 'Start with a\n*full test*', overlay: Test },
  mixed: { ...app, head: 'Next: the points\n*within reach*', overlay: Phase('mixed') },
  timed: { ...app, head: 'Last 2 weeks:\n*on the clock*', overlay: Phase('timed') },
  last: { ...app, head: 'Last few days:\n*no new topics*', overlay: Phase('last') },
  payoff: { img: still('payoff'), kb: [[1.0, 50, 60], [1.12, 55, 62]], head: 'A plan.\n*Not a panic.*' },
  end: { img: happy, blur: true, dim: 0.25, full: End },
}, 'en', { ...MATH, series: 'Vantee Learn · Study Coach' });

export const ShortCover: React.FC = () => <BattlesCover src={still('hook')} lang="en" accent={MATH.accent} title={'AMC 8\n*Final Sprint*'} sub="Don't start with the hardest problems" />;
