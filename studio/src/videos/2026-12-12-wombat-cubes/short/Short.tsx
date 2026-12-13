// Fun Science short #14 "Which animal poops cubes?" (1080x1920, ~36 s, short-only: no long video).
// Guess-first: the hook shows four equal animal chips (bank order Koala, Kangaroo, Wombat, Platypus); `aha` follows a meal
// through a mystery animal's winding gut (simplified, not to scale), shows the round cross-section, zooms on the last part
// (wall with stiff + stretchy stripes, ring of 2 stiff + 2 stretchy arcs) and squeezes it three times: the stiff parts move in
// faster and the round poop becomes a rounded square; `reveal` pops the Wombat chip on "wombat", a wombat with rounded cubes,
// then a round pellet rolls off a rock while the cube stays put ("scientists think"); `bonus` a plain trophy
// "Ig Nobel Prize · Physics · 2019"; `end` cuts back to the hook layout (loop). Drawings are ours (flat SVG).
// Sources: see brief.md (Yang et al. 2021 Soft Matter; Science News Explores 2018; Improbable Research winners list).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type Scene, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-12-wombat-cubes';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)
const TITLE = 'Cube-shaped poop?!';

const DARK = '#2e2a3a';
const POOP = '#8b5e3c';
const POOP_LT = '#a8774f';
const POOP_DK = '#6e4a2e';
const GUT = '#f4c3bb';
const GUT_DK = '#e39a90';
const STIFF = '#4c3bb8';
const STRETCHY = '#d8cffc';
const LEAF = '#3cb85d';
const GOLD = '#f2b91c';
const GOLD_DK = '#d39a0c';

// Frame of word `w` of line `i`, estimated like the word captions (character weights).
const wd = (scene: Scene, i: number, w: number) => {
  const l = scene.lines[i];
  const words = l.caption.split(/\s+/);
  const weight = words.map((x) => x.length + 2);
  const total = weight.reduce((a, b) => a + b, 0);
  const before = weight.slice(0, w).reduce((a, b) => a + b, 0);
  return l.from + Math.round((l.frames * before) / total);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const kf = (f: number, p: [number, number][]) => {
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (f <= p[i][0]) {
      const [a, va] = p[i - 1];
      const [b, vb] = p[i];
      const t = (f - a) / (b - a);
      return va + (vb - va) * t * t * (3 - 2 * t);
    }
  }
  return p[p.length - 1][1];
};

// ---------- animals (flat SVG, ours; viewBox 200 x 140, all the same size) ----------
type Kind = 'koala' | 'kangaroo' | 'wombat' | 'platypus';
const Animal: React.FC<{ kind: Kind; h: number }> = ({ kind, h }) => (
  <svg width={(h * 200) / 140} height={h} viewBox="0 0 200 140" style={{ display: 'block', overflow: 'visible' }}>
    {kind === 'koala' && (
      <>
        <ellipse cx="100" cy="112" rx="48" ry="28" fill="#9aa2b1" />
        <ellipse cx="100" cy="118" rx="24" ry="16" fill="#dde1e8" />
        <circle cx="52" cy="40" r="28" fill="#9aa2b1" />
        <circle cx="148" cy="40" r="28" fill="#9aa2b1" />
        <circle cx="52" cy="42" r="16" fill="#eadfe6" />
        <circle cx="148" cy="42" r="16" fill="#eadfe6" />
        <circle cx="100" cy="64" r="44" fill="#a7afbd" />
        <circle cx="80" cy="56" r="5.5" fill={DARK} />
        <circle cx="120" cy="56" r="5.5" fill={DARK} />
        <ellipse cx="100" cy="76" rx="13" ry="17" fill="#3b3f4f" />
      </>
    )}
    {kind === 'kangaroo' && (
      <>
        <path d="M72 112 C48 122 26 128 6 132" stroke="#b86a2e" strokeWidth="14" strokeLinecap="round" fill="none" />
        <ellipse cx="90" cy="90" rx="34" ry="27" fill="#c97b3c" transform="rotate(-35 90 90)" />
        <ellipse cx="104" cy="94" rx="12" ry="20" fill="#e6b58a" transform="rotate(-30 104 94)" />
        <ellipse cx="80" cy="114" rx="24" ry="17" fill="#b86a2e" />
        <rect x="70" y="124" width="58" height="11" rx="5.5" fill="#a35d27" />
        <path d="M104 72 L128 46" stroke="#c97b3c" strokeWidth="24" strokeLinecap="round" />
        <ellipse cx="124" cy="22" rx="6" ry="15" fill="#c97b3c" transform="rotate(-18 124 22)" />
        <ellipse cx="137" cy="20" rx="6" ry="15" fill="#c97b3c" transform="rotate(8 137 20)" />
        <ellipse cx="134" cy="42" rx="20" ry="15" fill="#c97b3c" />
        <ellipse cx="152" cy="47" rx="15" ry="10" fill="#c97b3c" />
        <path d="M116 78 L128 94" stroke="#b86a2e" strokeWidth="7" strokeLinecap="round" />
        <circle cx="139" cy="38" r="3.5" fill={DARK} />
        <circle cx="165" cy="45" r="3.5" fill={DARK} />
      </>
    )}
    {kind === 'wombat' && (
      <>
        {[38, 64, 112, 138].map((x) => <rect key={x} x={x} y="108" width="20" height="26" rx="8" fill="#6e523a" />)}
        <ellipse cx="92" cy="86" rx="64" ry="40" fill="#8a6a4a" />
        <circle cx="140" cy="58" r="9" fill="#7a5c40" />
        <circle cx="158" cy="56" r="9" fill="#7a5c40" />
        <ellipse cx="152" cy="84" rx="32" ry="27" fill="#8a6a4a" />
        <ellipse cx="176" cy="92" rx="16" ry="14" fill="#9c7b58" />
        <ellipse cx="186" cy="88" rx="8" ry="6" fill="#3b2e24" />
        <circle cx="160" cy="78" r="4" fill={DARK} />
      </>
    )}
    {kind === 'platypus' && (
      <>
        <ellipse cx="34" cy="92" rx="30" ry="13" fill="#6a4c33" />
        <ellipse cx="78" cy="117" rx="15" ry="6" fill="#3d4150" />
        <ellipse cx="122" cy="117" rx="15" ry="6" fill="#3d4150" />
        <ellipse cx="96" cy="90" rx="52" ry="27" fill="#7a5a3e" />
        <ellipse cx="144" cy="86" rx="22" ry="20" fill="#7a5a3e" />
        <ellipse cx="178" cy="92" rx="25" ry="10" fill="#3d4150" />
        <circle cx="150" cy="79" r="3.5" fill={DARK} />
      </>
    )}
  </svg>
);

// ---------- the four hook chips (bank order) ----------
const CHIPS: { kind: Kind; label: string; color: string }[] = [
  { kind: 'koala', label: 'Koala', color: '#6b7a99' },
  { kind: 'kangaroo', label: 'Kangaroo', color: '#d0742c' },
  { kind: 'wombat', label: 'Wombat', color: '#8a6a4a' },
  { kind: 'platypus', label: 'Platypus', color: '#2f8f8a' },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, scale: String(scale) }}>
      <Animal kind={c.kind} h={drawH} />
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -14, top: -14, width: 60, height: 60, borderRadius: 30, background: C.green, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [530, 840];
const CW = 400;
const CH = 290;
const DONE = -999;
const SETTLE = 4;

const Grid: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number }> = ({ appear, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHIPS.map((_, i) => {
        const x = GX[i % 2];
        const y = GY[Math.floor(i / 2)];
        const p = pop(f, appear(i));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${C.line}`, opacity: 1 - Math.min(1, p) }} />
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} drawH={160} font={58} />}
          </div>
        );
      })}
    </>
  );
};

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Title: React.FC = () => <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{TITLE}</Text>;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Title />
      <PushIn frames={30} origin="540px 840px">
        <Grid appear={() => DONE} pulse={settle} />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {CHIPS.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Title />
      <PushIn frames={1} origin="540px 840px">
        <Grid appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
    </>
  );
};

// ---------- the gut (overview: a winding tube, simplified and not to scale) ----------
const XL = 150;
const XR = 930;
const XE = 880;
const RT = 90;
const ROW = [450, 630, 810];
const SEG = [XR - XL, Math.PI * RT, XR - XL, Math.PI * RT, XE - XL];
const GUT_L = SEG.reduce((a, b) => a + b, 0);
const GUT_D = `M${XL} ${ROW[0]} H${XR} A${RT} ${RT} 0 0 1 ${XR} ${ROW[1]} H${XL} A${RT} ${RT} 0 0 0 ${XL} ${ROW[2]} H${XE}`;
const LAST = 0.83; // cubes form in about the last 17 percent of the intestine (Yang et al. 2021)

/** Point and heading (deg) at arc length s along the gut. */
const gutAt = (s: number): [number, number, number] => {
  let r = Math.max(0, Math.min(GUT_L, s));
  if (r <= SEG[0]) return [XL + r, ROW[0], 0];
  r -= SEG[0];
  if (r <= SEG[1]) {
    const a = -Math.PI / 2 + r / RT;
    return [XR + RT * Math.cos(a), ROW[0] + RT + RT * Math.sin(a), (a * 180) / Math.PI + 90];
  }
  r -= SEG[1];
  if (r <= SEG[2]) return [XR - r, ROW[1], 180];
  r -= SEG[2];
  if (r <= SEG[3]) {
    const a = -Math.PI / 2 - r / RT;
    return [XL + RT * Math.cos(a), ROW[1] + RT + RT * Math.sin(a), (a * 180) / Math.PI - 90];
  }
  r -= SEG[3];
  return [XL + r, ROW[2], 0];
};
const LAST_X0 = gutAt(LAST * GUT_L)[0];

const Gut: React.FC<{ f: number; draw: number; s: number; blobO: number; brown: number; last: number }> = ({ f, draw, s, blobO, brown, last }) => {
  const [bx, by, ba] = gutAt(s);
  const wob = 1 + 0.06 * Math.sin(f / 4);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <path d={GUT_D} stroke={GUT_DK} strokeWidth={86} fill="none" strokeLinecap="round" strokeDasharray={GUT_L + 200} strokeDashoffset={(GUT_L + 200) * (1 - draw)} />
      <path d={GUT_D} stroke={GUT} strokeWidth={66} fill="none" strokeLinecap="round" strokeDasharray={GUT_L + 200} strokeDashoffset={(GUT_L + 200) * (1 - draw)} />
      {/* the last part, highlighted before the zoom */}
      {last > 0.01 && (
        <g opacity={last}>
          <rect x={LAST_X0 - 6} y={ROW[2] - 58} width={XE - LAST_X0 + 52} height={116} rx={58} fill="none" stroke={C.violet} strokeWidth={8} strokeDasharray="20 12" />
          <path d={`M${LAST_X0} ${ROW[2] - 18} H${XE}`} stroke={STIFF} strokeWidth={10} strokeLinecap="round" />
          <path d={`M${LAST_X0} ${ROW[2] + 18} H${XE}`} stroke={STIFF} strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
      {/* mystery-animal badge at the start: no animal shape */}
      <g opacity={ease(f, 2, 10)} transform={`translate(${XL - 62} ${ROW[0]}) scale(${pop(f, 2) * (1 + 0.05 * Math.sin(f / 6))})`}>
        <circle r={50} fill={C.violet} stroke="#fff" strokeWidth={8} />
        <text y={24} textAnchor="middle" fontSize={68} fontWeight={900} fill="#fff" fontFamily={NUNITO}>?</text>
      </g>
      {/* the meal / poop */}
      {blobO > 0.01 && (
        <g opacity={blobO} transform={`translate(${bx} ${by}) rotate(${ba}) scale(${wob} ${1 / wob})`}>
          <ellipse rx={44} ry={25} fill={LEAF} opacity={1 - brown} />
          {brown < 0.99 && <path d="M-26 -4 Q0 -30 26 -4 Q0 8 -26 -4 Z" fill="#2a9147" opacity={1 - brown} />}
          {brown > 0.01 && <ellipse rx={44} ry={25} fill={POOP} opacity={brown} />}
          {brown > 0.01 && <ellipse cx={-10} cy={-9} rx={16} ry={6} fill={POOP_LT} opacity={brown} />}
        </g>
      )}
    </svg>
  );
};

// ---------- the cross-section ring: poop inside, wall of 2 stiff (top, bottom) + 2 stretchy (left, right) arcs ----------
const superR = (th: number, n: number, R: number) => R / Math.pow(Math.pow(Math.abs(Math.cos(th)), n) + Math.pow(Math.abs(Math.sin(th)), n), 1 / n);
const WALL = 52;
const PR = 130;

const Ring: React.FC<{ cx: number; cy: number; k: number; n: number; sq: number; stiff: number; stretchy: number }> = ({ cx, cy, k, n, sq, stiff, stretchy }) => {
  const inR = (th: number) => superR(th, n, PR) + 6 - sq * (8 + 30 * Math.pow(Math.sin(th), 2));
  const pt = (th: number, r: number) => `${(cx + k * r * Math.cos(th)).toFixed(1)},${(cy + k * r * Math.sin(th)).toFixed(1)}`;
  const N = 120;
  const poop = Array.from({ length: N }, (_, i) => {
    const th = (i / N) * Math.PI * 2;
    return pt(th, Math.min(superR(th, n, PR), inR(th)));
  }).join(' ');
  const arc = (a0: number, a1: number) => {
    const steps = 30;
    const outer: string[] = [];
    const inner: string[] = [];
    for (let j = 0; j <= steps; j++) {
      const th = ((a0 + ((a1 - a0) * j) / steps) * Math.PI) / 180;
      outer.push(pt(th, inR(th) + WALL));
      inner.unshift(pt(th, inR(th)));
    }
    return [...outer, ...inner].join(' ');
  };
  const regions: { a: [number, number]; stiff: boolean }[] = [
    { a: [-45, 45], stiff: false },
    { a: [45, 135], stiff: true },
    { a: [135, 225], stiff: false },
    { a: [225, 315], stiff: true },
  ];
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <polygon points={poop} fill={POOP} stroke={POOP_DK} strokeWidth={4 * k} />
      <ellipse cx={cx - 40 * k} cy={cy - 50 * k} rx={34 * k} ry={14 * k} fill={POOP_LT} opacity={0.8} transform={`rotate(-25 ${cx - 40 * k} ${cy - 50 * k})`} />
      {regions.map((r, i) => (
        <g key={i}>
          <polygon points={arc(r.a[0], r.a[1])} fill={GUT} stroke={GUT_DK} strokeWidth={3} strokeLinejoin="round" />
          <polygon points={arc(r.a[0], r.a[1])} fill={r.stiff ? STIFF : STRETCHY} opacity={r.stiff ? stiff : stretchy} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
};

/** Inward arrows on the ring during a squeeze: long on the stiff arcs, short on the stretchy ones. */
const SqueezeArrows: React.FC<{ cx: number; cy: number; sq: number; o: number }> = ({ cx, cy, sq, o }) => {
  if (o <= 0.01) return null;
  const outerR = PR + 6 + WALL;
  const arrows = [
    { th: -90, len: 84 },
    { th: 90, len: 84 },
    { th: 180, len: 34 },
    { th: 0, len: 34 },
  ];
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {arrows.map(({ th, len }, i) => {
        const a = (th * Math.PI) / 180;
        const tip = outerR + 10 - sq * (len > 50 ? 30 : 8);
        const tail = tip + len;
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        const px = -uy;
        const py = ux;
        const tx = cx + ux * tip;
        const ty = cy + uy * tip;
        const bx = cx + ux * (tip + 30);
        const by = cy + uy * (tip + 30);
        return (
          <g key={i}>
            <line x1={cx + ux * tail} y1={cy + uy * tail} x2={bx} y2={by} stroke={C.amber} strokeWidth={len > 50 ? 16 : 12} strokeLinecap="round" />
            <polygon points={`${tx},${ty} ${bx + px * 24},${by + py * 24} ${bx - px * 24},${by - py * 24}`} fill={C.amber} />
          </g>
        );
      })}
    </svg>
  );
};

const Tag: React.FC<{ x: number; y: number; text: string; bg: string; fg?: string; o: number; origin?: string }> = ({ x, y, text, bg, fg = '#fff', o, origin = '0% 50%' }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, o), transform: `scale(${o})`, transformOrigin: origin }}>
      <div style={{ background: bg, color: fg, borderRadius: 24, padding: '4px 24px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,40,80,0.16)' }}>{text}</div>
    </div>
  );

const Honesty: React.FC<{ o: number; text?: string }> = ({ o, text = 'simplified drawing · not to scale' }) => (
  <div style={{ position: 'absolute', left: 60, width: 860, top: 1288, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted, opacity: o }}>{text}</div>
);

const Legend: React.FC<{ stiff: number; stretchy: number }> = ({ stiff, stretchy }) => (
  <div style={{ position: 'absolute', left: 60, width: 860, top: 1120, display: 'flex', justifyContent: 'center', gap: 30 }}>
    {[
      { o: stiff, c: STIFF, t: 'stiff' },
      { o: stretchy, c: STRETCHY, t: 'stretchy' },
    ].map(({ o, c, t }) => (
      <div key={t} style={{ opacity: Math.min(1, o), transform: `scale(${0.6 + 0.4 * o})`, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 28, padding: '4px 26px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 56, fontWeight: 900, color: C.ink }}>
        <span style={{ width: 44, height: 44, borderRadius: 12, background: c, border: '3px solid #b5a8f0', display: 'inline-block' }} />
        {t}
      </div>
    ))}
  </div>
);

/** Side view of the last part of the gut: longitudinal stiff and stretchy stripes, a dashed slice where the ring is cut. */
const SIDE_Y = 390;
const SIDE_H = 170;
const SideTube: React.FC<{ stiff: number; stretchy: number; slice: number; f: number }> = ({ stiff, stretchy, slice, f }) => {
  const bands = [
    { y: 0, h: 44, s: true },
    { y: 44, h: 82, s: false },
    { y: 126, h: 44, s: true },
  ];
  const sw = 1 + 0.03 * Math.sin(f / 5);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <clipPath id="wc-side">
          <rect x={40} y={SIDE_Y} width={1000} height={SIDE_H} rx={SIDE_H / 2} />
        </clipPath>
      </defs>
      <g clipPath="url(#wc-side)" transform={`translate(540 ${SIDE_Y + SIDE_H / 2}) scale(1 ${sw}) translate(-540 ${-SIDE_Y - SIDE_H / 2})`}>
        <rect x={40} y={SIDE_Y} width={1000} height={SIDE_H} fill={GUT} />
        {bands.map((b, i) => (
          <rect key={i} x={40} y={SIDE_Y + b.y} width={1000} height={b.h} fill={b.s ? STIFF : STRETCHY} opacity={b.s ? stiff : stretchy} />
        ))}
      </g>
      <rect x={40} y={SIDE_Y} width={1000} height={SIDE_H} rx={SIDE_H / 2} fill="none" stroke={GUT_DK} strokeWidth={6} />
      {slice > 0.01 && (
        <g opacity={slice}>
          <ellipse cx={540} cy={SIDE_Y + SIDE_H / 2} rx={26} ry={SIDE_H / 2 + 8} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" />
          <line x1={540} y1={SIDE_Y + SIDE_H + 14} x2={540} y2={SIDE_Y + SIDE_H + 60} stroke={C.ink} strokeWidth={6} strokeDasharray="12 10" />
        </g>
      )}
    </svg>
  );
};

const RING_C: [number, number] = [540, 870];
const INSET_C: [number, number] = [540, 1110];
const INSET_K = 0.66;
const NS = [2, 2.7, 3.6, 5]; // round -> rounded square over three squeezes

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const meal = wd(scene, 0, 3) - 4; // "meal"
  const longW = wd(scene, 0, 8); // "long, long"
  const l1 = at(scene, 1);
  const poopW = wd(scene, 1, 6); // "poop"
  const soft = wd(scene, 1, 8) - 2; // "soft"
  const round = wd(scene, 1, 10); // "round"
  const l2 = at(scene, 2);
  const endW = wd(scene, 2, 3); // "end"
  const zs = endW + 2; // zoom on the last part
  const stiffW = wd(scene, 2, 7); // "stiff"
  const stretchyW = wd(scene, 2, 10); // "stretchy"
  const l3 = at(scene, 2 + 1);
  const SQ = [l3 + 6, l3 + 34, l3 + 62];
  const SQ_LEN = 24;
  const cornersW = wd(scene, 3, 10); // "corners!"
  // blob travel
  const s = kf(f, [[meal, 0], [l1, 0.34 * GUT_L], [l1 + 10, 0.36 * GUT_L], [l2, 0.8 * GUT_L]]);
  const brown = ease(f, poopW - 4, 10);
  // zoom
  const z = kf(f, [[zs, 1], [zs + 18, 2.3]]);
  const overO = fadeTo(f, zs + 8, 0, 10);
  const closeO = ease(f, zs + 10, 10);
  const closeK = 0.85 + 0.15 * ease(f, zs + 10, 14);
  // ring: inset -> big
  const rg = ease(f, zs + 4, 18);
  const ringO = ease(f, soft, 8);
  const cx = lerp(INSET_C[0], RING_C[0], rg);
  const cy = lerp(INSET_C[1], RING_C[1], rg);
  const k = lerp(INSET_K, 1, rg) * (0.7 + 0.3 * pop(f, soft));
  // squeezes
  let n = NS[0];
  let sq = 0;
  let count = 0;
  SQ.forEach((t0, i) => {
    if (f >= t0) count = i + 1;
    const p = Math.max(0, Math.min(1, (f - t0) / SQ_LEN));
    if (f >= t0) n = lerp(NS[i], NS[i + 1], ease(f, t0 + 4, 14));
    if (f >= t0 && f < t0 + SQ_LEN) sq = Math.sin(p * Math.PI);
  });
  const arrowsO = f >= SQ[0] - 2 ? 1 : 0;
  const stiffO = ease(f, stiffW - 2, 8);
  const stretchyO = ease(f, stretchyW - 2, 8);
  const roundO = pop(f, round) * fadeTo(f, zs, 0, 8);
  return (
    <>
      {/* overview: the winding gut */}
      {overO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: overO, transform: `scale(${z})`, transformOrigin: `${(LAST_X0 + XE) / 2}px ${ROW[2]}px` }}>
          <Gut f={f} draw={ease(f, 0, 22)} s={s} blobO={ease(f, meal, 6)} brown={brown} last={ease(f, l2, 8)} />
        </div>
      )}
      {/* close-up: the last part, striped wall */}
      {closeO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: closeO, transform: `scale(${closeK})`, transformOrigin: '540px 475px' }}>
          <SideTube f={f} stiff={stiffO} stretchy={stretchyO} slice={ease(f, zs + 16, 10) * fadeTo(f, SQ[0] - 4, 0, 8)} />
        </div>
      )}
      {ringO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: ringO }}>
          <Ring cx={cx} cy={cy} k={k} n={n} sq={sq} stiff={stiffO} stretchy={stretchyO} />
          <SqueezeArrows cx={RING_C[0]} cy={RING_C[1]} sq={sq} o={arrowsO * (sq > 0 ? 1 : 0.35)} />
        </div>
      )}
      <Tag x={INSET_C[0] + 110} y={INSET_C[1] - 44} text="round" bg={POOP} o={roundO} />
      {f >= SQ[0] && <Tag x={RING_C[0] + 70} y={RING_C[1] - 300} text="fast" bg={C.amber} o={pop(f, SQ[0] + 4)} />}
      {f >= SQ[0] && <Tag x={RING_C[0] - 410} y={RING_C[1] - 120} text="slow" bg={C.muted} o={pop(f, SQ[0] + 8)} />}
      <Tag x={60} y={290} text="about 6 m long" bg={C.ink} o={pop(f, longW) * fadeTo(f, zs, 0, 8)} />
      <Tag x={60} y={290} text="last part" bg={C.violet} o={pop(f, zs + 14) * fadeTo(f, SQ[0] - 2, 0, 6)} />
      {count > 0 && <Tag x={60} y={290} text={`squeeze ${count}`} bg={C.ink} o={(0.9 + 0.1 * pop(f, SQ[count - 1])) * ease(f, SQ[0] - 2, 4)} />}
      {f >= cornersW && <Tag x={RING_C[0] + 220} y={RING_C[1] - 50} text="corners!" bg={C.violet} o={pop(f, cornersW)} />}
      {closeO > 0.01 && <Legend stiff={stiffO} stretchy={stretchyO} />}
      <Honesty o={ease(f, 6, 10)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={meal} src={SFX.click} volume={0.25} />
      <Sfx at={longW} src={SFX.click} volume={0.25} />
      <Sfx at={poopW} src={SFX.click} volume={0.22} />
      <Sfx at={soft} src={SFX.click} volume={0.25} />
      <Sfx at={round} src={SFX.click} volume={0.28} />
      <Sfx at={l2} src={SFX.click} volume={0.2} />
      <Sfx at={zs} src={SFX.whoosh} volume={0.28} />
      <Sfx at={stiffW} src={SFX.click} volume={0.28} />
      <Sfx at={stretchyW} src={SFX.click} volume={0.28} />
      {SQ.map((t) => <Sfx key={t} at={t + 6} src={SFX.click} volume={0.3} />)}
      <Sfx at={cornersW} src={SFX.click} volume={0.28} />
      <Sfx at={scene.frames - 31 + HIT} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const HIT = 13; // "wombat" in "It's the wombat!" (from the audio: speech 0.13-0.99 s)

/** A rounded, roughly cubic dropping (front, top and side faces). */
const Cube: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s / 100})`}>
    <path d="M-50 -50 L-28 -72 L72 -72 L50 -50 Z" fill={POOP_LT} stroke={POOP_LT} strokeWidth={14} strokeLinejoin="round" />
    <path d="M50 -50 L72 -72 L72 28 L50 50 Z" fill={POOP_DK} stroke={POOP_DK} strokeWidth={14} strokeLinejoin="round" />
    <rect x={-50} y={-50} width={100} height={100} rx={18} fill={POOP} />
    <ellipse cx={-22} cy={-26} rx={14} ry={6} fill={POOP_LT} opacity={0.8} />
  </g>
);

const Pellet: React.FC<{ x: number; y: number; r: number; spin: number }> = ({ x, y, r, spin }) => (
  <g transform={`translate(${x} ${y}) rotate(${spin})`}>
    <circle r={r} fill={POOP} stroke={POOP_DK} strokeWidth={4} />
    <ellipse cx={-r * 0.35} cy={-r * 0.35} rx={r * 0.3} ry={r * 0.14} fill={POOP_LT} transform={`rotate(-30 ${-r * 0.35} ${-r * 0.35})`} />
    <circle cx={r * 0.4} cy={r * 0.3} r={r * 0.12} fill={POOP_DK} />
  </g>
);

// rock on a slope: top surface from (300, 1010) to (660, 1060)
const ROCK_A: [number, number] = [300, 1010];
const ROCK_B: [number, number] = [660, 1062];
const rockTopY = (x: number) => ROCK_A[1] + ((x - ROCK_A[0]) * (ROCK_B[1] - ROCK_A[1])) / (ROCK_B[0] - ROCK_A[0]);
const SLOPE = (Math.atan2(ROCK_B[1] - ROCK_A[1], ROCK_B[0] - ROCK_A[0]) * 180) / Math.PI;
const BALL_R = 34;

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 0, 0.93);
  const cubesW = wd(scene, 0, 4); // "Its poop really does come out as cubes": the cubes stack up
  const l1 = at(scene, 1);
  const thinkW = wd(scene, 1, 1); // "Scientists think"
  const roll = wd(scene, 1, 4) - 4; // "roll away"
  const stay = wd(scene, 1, 8); // "stay put"
  const rocksW = wd(scene, 1, 11); // "rocks"
  const oldO = fadeTo(f, HIT, 0, 8);
  // wombat: big at first, then moves up for the rock demo
  const mv = ease(f, l1 - 6, 16);
  const ww = lerp(560, 380, mv);
  const wx = lerp(360, 350, mv);
  const wy = lerp(590, 450, mv);
  const wp = pop(f, HIT);
  // ball path: rock top -> rock edge -> down the flank -> ground, rolling off to the right
  const bt = Math.max(0, f - roll);
  const bxs = 470 + 2.2 * bt + 0.09 * bt * bt;
  const onRock = bxs <= ROCK_B[0];
  const by = onRock ? rockTopY(bxs) - BALL_R : Math.min(1210, rockTopY(ROCK_B[0]) - BALL_R + Math.pow(bxs - ROCK_B[0], 1.25) * 0.9);
  const ballO = Math.max(0, Math.min(1, (1000 - bxs) / 60));
  const demo = ease(f, l1 - 2, 12);
  return (
    <>
      {/* the aha's last picture, fading as the answer pops */}
      {oldO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: oldO }}>
          <SideTube f={f} stiff={1} stretchy={1} slice={0} />
          <Ring cx={RING_C[0]} cy={RING_C[1]} k={1} n={NS[3]} sq={0} stiff={1} stretchy={1} />
          <Tag x={RING_C[0] + 220} y={RING_C[1] - 50} text="corners!" bg={C.violet} o={1} />
          <Legend stiff={1} stretchy={1} />
        </div>
      )}
      {/* the wombat and its cubes */}
      {wp > 0.01 && (
        <div style={{ position: 'absolute', left: wx, top: wy, transform: `scale(${wp})`, transformOrigin: '50% 100%' }}>
          <Animal kind="wombat" h={(ww * 140) / 200} />
        </div>
      )}
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {/* cubes beside the wombat (before the demo) */}
        <g opacity={fadeTo(f, l1 - 6, 0, 10)}>
          {[
            { x: 150, y: 938, d: cubesW },
            { x: 258, y: 938, d: cubesW + 9 },
            { x: 204, y: 852, d: cubesW + 18 },
          ].map((c, i) => f >= c.d && <Cube key={i} x={c.x} y={c.y} s={80 * pop(f, c.d)} />)}
          {f >= HIT && <line x1={80} y1={980} x2={960} y2={980} stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={ease(f, HIT, 8)} />}
        </g>
        {/* rock demo */}
        {demo > 0.01 && (
          <g opacity={demo}>
            <line x1={60} y1={1240} x2={1000} y2={1240} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
            <path d={`M190 1240 C200 1120 240 1030 ${ROCK_A[0]} ${ROCK_A[1]} L${ROCK_B[0]} ${ROCK_B[1]} C720 1090 760 1180 780 1240 Z`} fill="#a3a9b6" stroke="#8a91a0" strokeWidth={6} strokeLinejoin="round" />
            <path d="M330 1100 C380 1090 420 1120 470 1110" stroke="#8a91a0" strokeWidth={6} fill="none" strokeLinecap="round" />
            <Cube x={380} y={rockTopY(380) - 50 * 0.8 - 2} s={80} rot={SLOPE} />
            {ballO > 0.01 && (
              <g opacity={ballO}>
                <Pellet x={bxs} y={by} r={BALL_R} spin={(((bxs - 470) / BALL_R) * 180) / Math.PI} />
              </g>
            )}
          </g>
        )}
      </svg>
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 766, top: 280, transform: `scale(${pop(f, HIT)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={280} h={200} drawH={96} font={56} check />
        </div>
      )}
      <Tag x={60} y={290} text="scientists think" bg="#fff" fg={C.ink} o={pop(f, thinkW) } />
      {f >= stay && <Tag x={250} y={880} text="stays put" bg={C.green} o={pop(f, stay)} />}
      {f >= roll + 22 && <Tag x={620} y={940} text="rolls away" bg={C.red} o={pop(f, roll + 22)} />}
      <Honesty o={ease(f, HIT, 10)} />
      <Sfx at={HIT} src={SFX.click} volume={0.25} />
      <Sfx at={cubesW} src={SFX.click} volume={0.28} />
      <Sfx at={cubesW + 9} src={SFX.click} volume={0.25} />
      <Sfx at={cubesW + 18} src={SFX.click} volume={0.25} />
      <Sfx at={l1 - 6} src={SFX.whoosh} volume={0.22} />
      <Sfx at={thinkW} src={SFX.click} volume={0.25} />
      <Sfx at={roll} src={SFX.whoosh} volume={0.25} />
      <Sfx at={stay} src={SFX.click} volume={0.28} />
      <Sfx at={rocksW} src={SFX.click} volume={0.2} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={700} start={chime} seed={14} />
    </>
  );
};

// ---------- bonus: a plain trophy (no Ig Nobel logo) ----------
const Trophy: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 -150 C-230 -150 -230 -40 -120 -30" stroke={GOLD_DK} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M150 -150 C230 -150 230 -40 120 -30" stroke={GOLD_DK} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M-160 -190 H160 C160 -40 90 30 0 40 C-90 30 -160 -40 -160 -190 Z" fill={GOLD} />
    <path d="M-110 -160 C-110 -80 -80 -30 -40 -10" stroke="#ffe08a" strokeWidth={16} fill="none" strokeLinecap="round" />
    <rect x={-26} y={36} width={52} height={70} fill={GOLD_DK} />
    <rect x={-110} y={100} width={220} height={36} rx={12} fill={GOLD} />
    <rect x={-140} y={132} width={280} height={52} rx={14} fill={GOLD_DK} />
  </g>
);

const Sparkle: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0.01 ? null : <path d="M0 -30 L8 -8 L30 0 L8 8 L0 30 L-8 8 L-30 0 L-8 -8 Z" fill={C.amber} transform={`translate(${x} ${y}) scale(${s})`} />;

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const team = wd(scene, 0, 3); // "team"
  const ig = wd(scene, 0, 10) - 2; // "Ig Nobel"
  const phys = wd(scene, 0, 14) - 2; // "Physics"
  const mv = ease(f, ig - 4, 14);
  const ww = lerp(380, 220, mv);
  const wx = lerp(350, 60, mv);
  const wy = lerp(560, 1080, mv);
  const lens = ease(f, team, 10) * fadeTo(f, ig - 6, 0, 8);
  const lx = 640 + 40 * Math.sin(f / 9);
  const tp = pop(f, ig);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 290, opacity: ease(f, 0, 8), background: C.amber, color: '#fff', borderRadius: 26, padding: '6px 30px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      <div style={{ position: 'absolute', left: wx, top: wy }}>
        <Animal kind="wombat" h={(ww * 140) / 200} />
      </div>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <g opacity={fadeTo(f, ig - 6, 0, 8)}>
          <Cube x={270} y={760} s={70} />
          <Cube x={190} y={760} s={70} />
        </g>
        {lens > 0.01 && (
          <g opacity={lens} transform={`translate(${lx - 400} 0)`}>
            <circle cx={230} cy={730} r={84} fill="rgba(60,131,246,0.12)" stroke={C.ink} strokeWidth={14} />
            <line x1={290} y1={790} x2={360} y2={860} stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
          </g>
        )}
        {tp > 0.01 && <Trophy x={540} y={700} s={tp * 1.05} />}
        <Sparkle x={330} y={520} s={f >= ig + 6 ? pop(f, ig + 6) * (0.8 + 0.2 * Math.sin(f / 4)) : 0} />
        <Sparkle x={760} y={470} s={f >= ig + 12 ? pop(f, ig + 12) * (0.8 + 0.2 * Math.sin(f / 5 + 1)) : 0} />
        <Sparkle x={790} y={760} s={f >= ig + 18 ? pop(f, ig + 18) * (0.8 + 0.2 * Math.sin(f / 4 + 2)) : 0} />
      </svg>
      {f >= ig && (
        <div style={{ position: 'absolute', left: 60, width: 960, top: 920, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.ink, transform: `scale(${pop(f, ig)})` }}>Ig Nobel Prize</div>
      )}
      {f >= phys && (
        <div style={{ position: 'absolute', left: 300, width: 600, top: 1060, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, phys)})` }}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 26, padding: '4px 30px', fontSize: 60, fontWeight: 900 }}>Physics · 2019</div>
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={team} src={SFX.click} volume={0.25} />
      <Sfx at={ig} src={SFX.click} volume={0.3} />
      <Sfx at={phys} src={SFX.click} volume={0.28} />
    </>
  );
};

// End: back to the hook's grid so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Title />
      <Grid appear={() => DONE} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={1150} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the four animal chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={385} w={1060} size={102} weight={900} align="center" style={{ lineHeight: 1.05 }}>{TITLE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[80, 560][i % 2]} y={[580, 940][Math.floor(i / 2)]} w={440} h={330} drawH={190} font={66} />
    ))}
  </AbsoluteFill>
);
