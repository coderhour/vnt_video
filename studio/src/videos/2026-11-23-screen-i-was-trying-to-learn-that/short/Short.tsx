// "Screen Time, Planned" short #7 "I Was Trying to Learn That" (1080x1920, ~35 s): no fun time left, but the kid wants to
// finish a drawing lesson -> what Vantee is -> the parent tagged the drawing playlist Learning -> Entertainment: 0 min left
// -> Learning still fits (no gem block, Add to plan enabled) -> the lesson is on the plan and the chip still reads 45/45
// -> end card + comment question. Real 2x captures of the fictional demo family (key "learn") on local dev:
// tools/screen_demo/shots/i-was-trying-to-learn-that.mjs. The 45 fun minutes are PLANNED (Lego Builds, 6:00 PM), not watched,
// so no line says "used" or "watched". Shared pieces come from the pilot (#1).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-i-was-trying-to-learn-that';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** The moment: the parent says fun time is gone, the kid says it was a lesson. Pops + a tick per bubble. */
const LOOP = [
  { t: 'No fun time left today.', kid: false, at: 0 },
  { t: 'But I was trying to learn that!', kid: true, at: 52 },
  { t: 'My drawing lesson! 🎨', kid: true, at: 96 },
];
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  const shown = LOOP.filter((b) => fr >= b.at);
  const last = shown[shown.length - 1] ?? LOOP[0];
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {LOOP.map((b, i) => <Sfx key={i} at={b.at} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 46, color: '#c62828', background: '#fff', borderRadius: 999, padding: '8px 32px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10, transform: `scale(${1 + 0.08 * Math.max(0, 1 - (fr - last.at) / 8)})` }}>
        🕓 4:00 PM
      </div>
      {shown.map((b, i) => {
        const p = ramp(fr, b.at, 14, EASE.overshoot);
        return (
          <div key={i} style={{ alignSelf: b.kid ? 'flex-start' : 'flex-end', maxWidth: 740, opacity: Math.min(1, p) * (1 - Math.min(0.45, (shown.length - 1 - i) * 0.18)), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: b.kid ? 'left bottom' : 'right bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: b.kid ? T.ink : '#fff', background: b.kid ? '#fff' : T.lilac, padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: b.kid ? 8 : 38, borderBottomRightRadius: b.kid ? 38 : 8, boxShadow: softShadow(14, { color: b.kid ? '#05472f' : '#3b2a99' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6, textAlign: b.kid ? 'left' : 'right' }}>{b.kid ? 'Kid' : 'Parent'}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Payoff motion: the fun ring is full (45/45) and stays put while a 30 min Learning block lands beside it, not in it. */
const SideBySide: React.FC<{ len: number }> = ({ len }) => {
  const fr = useCurrentFrame();
  const r = 150, circ = 2 * Math.PI * r;
  const fly = ramp(fr, 8, 20, EASE.overshoot);
  const out = ramp(fr, len - 8, 8, EASE.smooth);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 50, opacity: 1 - out, transform: `scale(${1 - 0.12 * out})` }}>
      <Sfx at={8} src={SFX.whoosh} volume={0.4} />
      <div style={{ position: 'relative', width: 360, height: 360 }}>
        <svg width={360} height={360} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
          <circle cx={180} cy={180} r={r} stroke={T.g500} strokeWidth={36} fill="#fff" strokeDasharray={`${circ} ${circ}`} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 120, lineHeight: 0.9, color: T.ink }}>45/45</div>
          <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.sub }}>fun min</div>
        </div>
      </div>
      <div style={{ opacity: Math.min(1, fly), transform: `translateX(${(1 - fly) * 300}px)`, padding: '34px 36px', borderRadius: 40, background: T.lilac, color: '#fff', fontFamily: NUNITO, fontWeight: 900, textAlign: 'center', boxShadow: softShadow(16, { color: '#3b2a99' }) }}>
        <div style={{ fontSize: 40 }}>🎨 Learning</div>
        <div style={{ fontFamily: BALOO, fontSize: 96, lineHeight: 1 }}>30 min</div>
      </div>
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two('No fun time', 'left today?'), view: Bubbles },
  // What Vantee is, on the kid's Home: zoom onto the "0/45 min" chip
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-home-before')} cam={[{ at: 50, x: 2000, y: 120, z: 2.6 }]} hl={[{ rect: [2008, 31, 263, 70], at: 72, pill: true }]} />
  ) },
  // Parent's approved playlists: Lego Builds = Fun, Art for Kids Hub = Learning
  tag: { size: 88, head: two('Parents tag', "what's learning."), view: () => (
    <IPad img={src('parent-screen')} cam={[{ at: 16, x: 1840, y: 920, z: 2.0 }]} hl={[{ rect: [1460, 962, 790, 128], at: 50 }]} />
  ) },
  // Planner, Entertainment: "Remaining screen time available for exchange today: 0 min", Add to plan disabled
  fun: { size: 88, head: two('Fun time:', '0 min left.'), view: () => (
    <IPad img={src('kid-plan-fun-none')} cam={[{ at: 10, x: 1680, y: 940, z: 1.55 }]} hl={[{ rect: [1442, 416, 243, 70], at: 26, pill: true }, { rect: [1217, 1210, 931, 160], at: 50 }]} />
  ) },
  // Same dialog, Learning: the gem block is gone, Add to plan is enabled
  learn: { size: 88, head: two('Learning', 'still fits.'), view: () => (
    <IPad img={src('kid-plan-learning')} start={-100} cam={[{ at: -18, x: 1680, y: 940, z: 1.55 }, { at: 84, x: 1680, y: 1100, z: 1.55 }]}
      hl={[{ rect: [1703, 416, 174, 70], at: 14, pill: true }, { rect: [1918, 1432, 230, 87], at: 104 }]} />
  ) },
  // Payoff: the full fun ring + a learning block beside it, then the real plan and the real chip
  payoff: { size: 88, head: two('Fun time', 'stays 45/45.'), view: () => {
    const fr = useCurrentFrame();
    const a = 44, b = 112;
    if (fr < a) return <SideBySide len={a} />;
    if (fr < b) return <IPad img={src('kid-plan-timeline')} start={a} cam={[{ at: a, x: 720, y: 570, z: 2.6 }]} hl={[{ rect: [321, 527, 806, 83], at: a + 16 }]} />;
    return <IPad img={src('kid-home-after')} start={b} cam={[{ at: b, x: 2000, y: 120, z: 2.6 }]} hl={[{ rect: [2008, 31, 263, 70], at: b + 16, pill: true }]} />;
  } },
  end: { full: () => <EndCard question={two('What does your kid', 'want to keep learning?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover (1080x1920): the series header, the kid's line, a one-line answer, the real Learning dialog, the App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 124, lineHeight: 1.02, color: T.g800 }}>
      “I was trying<br />to learn that!”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: T.g500 }}>
      Learning isn't fun time.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-plan-learning')} start={-100} cam={[{ at: -100, x: 1680, y: 760, z: 1.7 }]} hl={[{ rect: [1703, 416, 174, 70], at: -100, pill: true }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
