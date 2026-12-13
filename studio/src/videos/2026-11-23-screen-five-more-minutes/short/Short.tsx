// "Screen Time, Planned" short #1 "Five More Minutes" (1080x1920, ~28 s): the bargaining loop -> what Vantee is (a family
// app) -> parent sets a fun limit once -> kid plans 40 min of YouTube -> a 45 -> 5 countdown, then the real "5 min" ->
// product end card (App Store badge) + comment question. Every screen is a real 2x iPad-size capture of the fictional demo
// family (Sarah, Leo) on local dev (tools/screen_demo/), shown in an iPad frame so it reads as an app, not a website.
// Scene layout: ../../2026-11-18-brand-film-90s/film.tsx (makeFilm in short mode: word captions).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, Words, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill, MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-11-23-screen-five-more-minutes';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const CW0 = 2360, CH0 = 1640; // capture size (1180x820 css px at 2x)
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** Series header (every short, every frame): the Vantee.ai lockup (brand + URL) + "Screen Time, Planned", the same layout as
 * the AMC shorts' header (lib/Short.tsx ShortFrame). */
export const SeriesTag: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontFamily: NUNITO }}>
    <BrandMark size={50} />
    <span style={{ fontSize: 30, fontWeight: 800, color: T.sub }}>Screen Time, <span style={{ color: T.g500 }}>Planned</span></span>
  </div>
);

/** A real capture inside an iPad frame. `cam`: camera keys {at, x, y, z} (focus point in capture px, zoom); moves ease
 * over 18 frames. `hl`: rings [x, y, w, h] in capture px from frame `at`; `tap: true` adds a finger-tap ripple at its
 * centre. `ph`: page height in capture px for a full-page capture taller than the screen (the camera pans it like a scroll). */
export type Cam = { at: number; x: number; y: number; z: number };
/** cw/ch: another capture size (an iPhone capture: cw 1290, ch = ph = 2796, the App Store previews). */
export const IPad: React.FC<{ img: string; w?: number; cam?: Cam[]; hl?: { rect: [number, number, number, number]; at: number; pill?: boolean; tap?: boolean }[]; start?: number; ph?: number; cw?: number; ch?: number }> = ({ img, w = 1000, cam = [], hl = [], start = 0, cw: CW = CW0, ch: CH = CH0, ph = CH }) => {
  const fr = useCurrentFrame();
  const bez = 26, iw = w - 2 * bez, k = iw / CW, ih = Math.round(CH * k);
  let c = { x: CW / 2, y: CH / 2, z: 1 };
  for (const key of cam) {
    const p = ramp(fr, key.at, 18, EASE.smooth);
    c = { x: mix(c.x, key.x, p), y: mix(c.y, key.y, p), z: mix(c.z, key.z, p) };
  }
  const tx = Math.min(0, Math.max(iw - CW * k * c.z, iw / 2 - c.x * k * c.z));
  const ty = Math.min(0, Math.max(ih - ph * k * c.z, ih / 2 - c.y * k * c.z));
  const inP = ramp(fr, start, 20, EASE.out);
  return (
    <div style={{ width: w, padding: bez, borderRadius: 64, background: '#16161d', boxShadow: `0 0 0 4px #2b2b35, ${softShadow(40, { color: '#191936', strength: 1 })}`, opacity: inP, transform: `translateY(${(1 - inP) * 60}px) scale(${mix(0.94, 1, inP)})`, position: 'relative' }}>
      <div style={{ position: 'absolute', left: w / 2 - 6, top: 9, width: 12, height: 12, borderRadius: 6, background: '#33333d' }} />
      <div style={{ width: iw, height: ih, borderRadius: 26, overflow: 'hidden', position: 'relative', background: '#fff' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: CW * k, height: ph * k, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${c.z})` }}>
          <Img src={img} style={{ width: CW * k, height: ph * k, display: 'block' }} />
          {hl.map((r, i) => {
            const p = ramp(fr, r.at, 16, EASE.overshoot);
            if (p <= 0) return null;
            const [x, y, rw, rh] = r.rect;
            const ring = <div key={i} style={{ position: 'absolute', left: x * k - 4, top: y * k - 4, width: rw * k + 8, height: rh * k + 8, borderRadius: r.pill ? 999 : 10, border: `${4 / c.z}px solid ${T.g500}`, boxShadow: `0 0 0 ${(8 * p) / c.z}px rgba(12,194,129,0.18)`, opacity: Math.min(1, p) }} />;
            if (!r.tap) return ring;
            const q = ramp(fr, r.at, 20, EASE.out), d = 44 / c.z; // finger dot, then a ripple
            return <React.Fragment key={i}>{ring}
              <div style={{ position: 'absolute', left: (x + rw / 2) * k - d / 2, top: (y + rh / 2) * k - d / 2, width: d, height: d, borderRadius: d, background: 'rgba(25,25,54,0.35)', border: `${3 / c.z}px solid #fff`, opacity: 1 - ramp(fr, r.at + 22, 10, EASE.smooth), transform: `scale(${mix(1.4, 1, q)})` }} />
              <div style={{ position: 'absolute', left: (x + rw / 2) * k - d, top: (y + rh / 2) * k - d, width: 2 * d, height: 2 * d, borderRadius: 2 * d, border: `${3 / c.z}px solid rgba(255,255,255,0.9)`, opacity: 1 - q, transform: `scale(${mix(0.5, 1.4, q)})` }} />
            </React.Fragment>;
          })}
        </div>
      </div>
    </div>
  );
};

/** The bargaining loop: "five more minutes", again and again, while the clock runs on. Pops + a tick per bubble. */
const LOOP = [
  { t: 'Five more minutes!', kid: true, clock: '7:30' },
  { t: 'You said that five minutes ago.', kid: false, clock: '7:35' },
  { t: 'Just five more!', kid: true, clock: '7:40' },
];
const EVERY = 30;
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  const n = Math.min(LOOP.length, Math.floor(fr / EVERY) + 1);
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {LOOP.map((_, i) => <Sfx key={i} at={i * EVERY} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 46, color: '#c62828', background: '#fff', borderRadius: 999, padding: '8px 32px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10, transform: `scale(${1 + 0.08 * Math.max(0, 1 - (fr % EVERY) / 8)})` }}>
        🕖 {LOOP[n - 1].clock} PM
      </div>
      {LOOP.slice(0, n).map((b, i) => {
        const p = ramp(fr, i * EVERY, 14, EASE.overshoot);
        return (
          <div key={i} style={{ alignSelf: b.kid ? 'flex-start' : 'flex-end', maxWidth: 720, opacity: Math.min(1, p) * (1 - Math.min(0.45, (n - 1 - i) * 0.18)), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: b.kid ? 'left bottom' : 'right bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: b.kid ? T.ink : '#fff', background: b.kid ? '#fff' : T.lilac, padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: b.kid ? 8 : 38, borderBottomRightRadius: b.kid ? 38 : 8, boxShadow: softShadow(14, { color: b.kid ? '#05472f' : '#3b2a99' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6, textAlign: b.kid ? 'left' : 'right' }}>{b.kid ? 'Kid' : 'Parent'}</div>
          </div>
        );
      })}
    </div>
  );
};

/** 45 -> 5 "min left" ring (the fun budget after planning 40 of 45 minutes), ticking down. */
const CountRing: React.FC<{ from: number; len: number }> = ({ from, len }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, from, len, EASE.smooth);
  const left = Math.round(mix(45, 5, p));
  const r = 230, circ = 2 * Math.PI * r;
  const done = ramp(fr, from + len, 14, EASE.overshoot);
  return (
    <div style={{ position: 'relative', width: 560, height: 560, transform: `scale(${1 + 0.06 * Math.sin(done * Math.PI)})` }}>
      {Array.from({ length: 8 }, (_, i) => <Sfx key={i} at={from + Math.round((len * i) / 8)} src={SFX.click} volume={0.22} />)}
      <svg width={560} height={560} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
        <circle cx={280} cy={280} r={r} stroke="#e9e3ff" strokeWidth={44} fill="#fff" />
        <circle cx={280} cy={280} r={r} stroke={T.g500} strokeWidth={44} fill="none" strokeLinecap="round" strokeDasharray={`${(circ * left) / 45} ${circ}`} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 230, lineHeight: 0.9, color: left <= 5 ? T.g500 : T.ink }}>{left}</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 52, color: T.sub }}>min left</div>
      </div>
    </div>
  );
};

/** End card: the comment question + what Vantee is and where to get it. Every line is true: iPhone/iPad app on the App Store + the web. */
export const EndCard: React.FC<{ question: Seg[] }> = ({ question }) => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Sfx at={0} src={SFX.whoosh} />
      <div style={{ position: 'absolute', left: 50, width: 870, top: 300, display: 'flex', justifyContent: 'center' }}>
        <Words segs={question} start={4} size={80} align="center" maxWidth={900} />
      </div>
      <div style={{ position: 'absolute', left: 90, width: 800, top: 560, padding: '44px 40px', borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#05472f' }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, ...a(14) }}>
        <BrandMark size={88} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 44, color: T.ink, textAlign: 'center', lineHeight: 1.2 }}>Screen time your kid <span style={{ color: T.g500 }}>plans</span>, within the limits you set</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 32, color: T.sub }}>iPhone · iPad · Web</div>
        <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 96, ...a(30) }} />
      </div>
      <CtaPill start={40} y={1160} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two('Five more', 'minutes?'), view: Bubbles },
  // What Vantee is, on the kid's Home: zoom onto the "0/45 min" chip
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-home-before')} cam={[{ at: 50, x: 2000, y: 120, z: 2.6 }]} hl={[{ rect: [2030, 30, 240, 72], at: 72, pill: true }]} />
  ) },
  // Parent: weekday 45 min / weekend 2 hours
  limit: { size: 88, head: two('Parents set', 'the limit once.'), view: () => (
    <IPad img={src('parent-screen')} cam={[{ at: 20, x: 1800, y: 480, z: 2.1 }]} hl={[{ rect: [1450, 425, 800, 75], at: 40 }, { rect: [1450, 523, 800, 75], at: 58 }]} />
  ) },
  // Planner: Vantee YouTube, 4:00 PM, 40 min = 8 gems
  plan: { size: 88, head: two('Kids pick when', 'and how long.'), view: () => (
    <IPad img={src('kid-plan-dialog')} cam={[{ at: 16, x: 1660, y: 800, z: 1.9 }, { at: 80, x: 1660, y: 1050, z: 1.9 }]}
      hl={[{ rect: [1215, 700, 930, 105], at: 34 }, { rect: [1215, 838, 930, 105], at: 52 }, { rect: [1215, 975, 930, 230], at: 92 }]} />
  ) },
  // Payoff: the ring counts 45 -> 5, then the real planner line "Remaining ... 5 min"
  left: { size: 88, head: two('5 minutes left.', 'For real.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 62;
    return fr < swap
      ? <div style={{ transform: `scale(${1 - 0.15 * ramp(fr, swap - 10, 10, EASE.smooth)})`, opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}><CountRing from={6} len={40} /></div>
      : <IPad img={src('kid-plan-left')} start={swap} cam={[{ at: swap, x: 1660, y: 1100, z: 2.2 }]} hl={[{ rect: [1215, 1205, 930, 160], at: swap + 16 }]} />;
  } },
  end: { full: () => <EndCard question={two("What's your family's", '"five more minutes"?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover / thumbnail (1080x1920): the series header, the hook, the real "5 min" line, the App Store badge. Claims = what the app shows. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 132, lineHeight: 1.02, color: T.g800 }}>
      “Five more<br />minutes!”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: T.g500 }}>
      Now they plan it.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-plan-left')} start={-100} cam={[{ at: -100, x: 1660, y: 1100, z: 2.3 }]} hl={[{ rect: [1215, 1205, 930, 160], at: -100 }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
