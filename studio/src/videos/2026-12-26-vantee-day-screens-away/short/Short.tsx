// Vantee Day (Time Coach) demo short, EN, TikTok / Reels / Shorts: the main use case "Put screens away on time".
// Family moment (Battles stills, AI-generated) -> the real Day app on iPhone (captures: tools/screen_demo/shots/day-screens-away.*,
// fictional family Sarah + Leo): pick the solution, the limits, the kid's plan, the 5-minute heads-up, "5 more" = ask a parent.
// Layout = makeBattles. The heads-up banner is a re-creation of the push with its exact text (asset-audit.md).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { CtaPill, SFX, Sfx } from '../../../lib/Short';
import { BALOO, T } from '../../2026-11-18-brand-film-90s/film';
import { BattlesCover, Bubbles, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-26-vantee-day-screens-away';
const cap = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const still = (f: string) => staticFile(`2026-11-29-battles-ipad-fight/img/${f}.jpg`);
const ICON = staticFile(`${SLUG}/img/tab_day.webp`);

/** An iPhone capture (1290x2796) in a device window 1384 px tall: big enough to read; `cam` scrolls it. */
const Phone: React.FC<Omit<React.ComponentProps<typeof IPad>, 'cw' | 'ch' | 'ph'>> = (p) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 565, display: 'flex', justifyContent: 'center' }}>
    <IPad w={770} cw={1290} ch={1384} ph={2796} {...p} />
  </div>
);

const Pick: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const tap = lineAt(s, 1) + 14, next = tap + 34;
  const down = [{ at: 6, x: 645, y: 1600, z: 1 }];
  if (fr >= next) return <Phone img={cap('p-setup')} start={next - 20} cam={[{ at: 0, x: 645, y: 1300, z: 1 }]} />;
  return (
    <>
      <Sfx at={tap} src={SFX.click} volume={0.35} />
      <Phone img={cap(fr >= tap + 8 ? 'p-picked' : 'p-solutions')} cam={down} hl={[{ rect: [48, 1652, 1195, 297], at: tap, tap: true }]} />
    </>
  );
};

const Rules: React.FC<{ s: Scene }> = ({ s }) => {
  const at = lineAt(s, 1), n = s.lines[1]?.frames ?? 120;
  const row = (y: number, k: number) => ({ rect: [48, y, 1195, 140] as [number, number, number, number], at: at + Math.round(n * k) });
  return <Phone img={cap('p-limits')} cam={[{ at: 0, x: 645, y: 1560, z: 1 }]} hl={[row(1256, 0.02), row(1543, 0.3), row(1833, 0.66)]} />;
};

const Plan: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const swap = Math.round(s.frames * 0.45);
  return fr < swap
    ? <Phone img={cap('k-fun')} cam={[{ at: 0, x: 645, y: 1350, z: 1 }]} hl={[{ rect: [92, 1772, 1105, 128], at: swap - 14, tap: true }]} />
    : <Phone img={cap('k-plan')} start={swap - 20} cam={[{ at: 0, x: 645, y: 900, z: 1 }]} hl={[{ rect: [100, 1150, 840, 150], at: swap + 14 }]} />;
};

/** The heads-up as an iPhone banner: the push's real title and text. */
const Warn: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const at = Math.round((s.lines[0]?.frames ?? 80) * 0.45), p = ramp(fr, at, 18, EASE.overshoot);
  return (
    <>
      <Sfx at={at} src={SFX.click} volume={0.45} />
      <div style={{ position: 'absolute', left: 70, width: 940, top: 640, display: 'flex', alignItems: 'center', gap: 28, background: 'rgba(250,250,252,0.96)', borderRadius: 48, padding: '32px 36px', boxShadow: softShadow(28, { color: '#000', strength: 0.6 }), opacity: Math.min(1, p), transform: `translateY(${(1 - p) * -90}px)`, fontFamily: NUNITO, color: T.ink }}>
        <Img src={ICON} style={{ width: 112, height: 112, objectFit: 'contain' }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 42, fontWeight: 900 }}><span>Screen time</span><span style={{ fontSize: 32, fontWeight: 700, color: T.sub }}>now</span></div>
          <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.25 }}>5 minutes of screen time left.</div>
        </div>
      </div>
    </>
  );
};

const Ask: React.FC<{ s: Scene }> = ({ s }) => (
  <Phone img={cap('a-ask')} cam={[{ at: 0, x: 645, y: 925, z: 1 }]} hl={[{ rect: [84, 716, 1120, 722], at: 14 }, { rect: [666, 1244, 474, 130], at: lineAt(s, 1) + Math.round((s.lines[1]?.frames ?? 40) * 0.5), tap: true }]} />
);

const End: React.FC<{ s: Scene }> = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => { const p = ramp(fr, at, 14, EASE.out); return { opacity: p, transform: `translateY(${(1 - p) * 24}px)` }; };
  return (
    <AbsoluteFill>
      <Head text={'“5 more minutes”\nturns into…\n*how many?* 👇'} lang="en" size={100} />
      <div style={{ position: 'absolute', left: 150, width: 780, top: 730, padding: '44px 40px', borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, color: T.ink, ...a(14) }}>
        <Img src={ICON} style={{ height: 150 }} />
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 76, lineHeight: 1 }}>Vantee Day</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 42, color: T.g500 }}>Put screens away on time.</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 32, color: T.sub }}>For iPhone and iPad</div>
      </div>
      <div style={{ position: 'absolute', left: 50, top: 0 }}><CtaPill start={30} y={1230} text="vantee.ai/vantee-day" /></div>
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: still('hook'), kb: [[1.0, 50, 70], [1.14, 40, 75]], head: 'Every.\nSingle.\n*Night.*', overlay: ({ s }) => <Bubbles s={s} parent="Time's up!" kid="Five more minutes!" lang="en" line={0} /> },
  pick: { img: still('plan'), blur: true, dim: 0.2, head: 'Pick what to\n*solve first*', overlay: Pick },
  rules: { img: still('plan'), blur: true, dim: 0.2, head: 'You set the\nrules *once*', overlay: Rules },
  plan: { img: still('plan'), blur: true, dim: 0.2, head: 'Your kid\n*plans* it', overlay: Plan },
  warn: { img: still('watch'), kb: [[1.0, 50, 50], [1.1, 60, 40]], head: 'A *5-minute*\nheads-up', overlay: Warn },
  ask: { img: still('watch'), blur: true, dim: 0.2, head: 'They ask.\n*You decide.*', overlay: Ask },
  payoff: { img: still('stop'), kb: [[1.0, 45, 60], [1.12, 45, 70]], head: 'Not a surprise.\n*The plan.*' },
  end: { img: still('calm'), blur: true, dim: 0.25, full: End },
}, 'en', { series: 'Vantee Day · Time Coach' });

export const ShortCover: React.FC = () => <BattlesCover src={still('hook')} lang="en" title={'“Five more\nminutes!”\n*Every. Night.*'} sub="Put screens away on time" />;
