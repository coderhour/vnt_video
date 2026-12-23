// Fun Science short "A sugar cube of star" (1080x1920, ~41 s, short-only: no long video).
// Guess-first: the hook shows four equal weight chips (bank order 1 kilogram / 1 ton / 1 million tons / 1 billion tons)
// under a glowing sugar cube; `aha` in a dark space panel: a giant star flashes and explodes, its core collapses to a tiny
// bright dot (neutron star), Earth icons stream into it while a counter climbs to "≈ 500,000 × Earth's mass", a zoom puts
// the ball next to a city skyline (both ≈ 20 km across), then a spoon scoops out one sugar cube and drops it on a giant
// scale on Earth whose needle spins faster and faster; `reveal` stops it on "billion" (chip D ✓, ≈ 1,000,000,000 tons,
// = 1 trillion kg) and shows the packing in a magnifier; `bonus` shrinks a Sun to a city-sized dot; `end` = hook layout.
// Drawings are ours (flat SVG). Sources: see brief.md (NASA Imagine the Universe, neutron stars).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, mulberry32, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-neutron-star-cube';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const SPACE = '#0e1633';
const NS_LIGHT = '#bfe0ff';
const NS_GLOW = '#8fc4ff';
const STAR_O = '#ff8a3d';
const STAR_Y = '#ffc15a';
const HEADLINE = 'A sugar cube of star';

// ---------- helpers ----------
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const kf = (f: number, p: [number, number][]) => {
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (f <= p[i][0]) {
      const [a, va] = p[i - 1];
      const [b, vb] = p[i];
      return va + (vb - va) * smooth((f - a) / (b - a));
    }
  }
  return p[p.length - 1][1];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- drawings (flat SVG, ours) ----------
/** Isometric sugar cube of neutron-star stuff, glowing. `size` = width in px, centred on its box. */
const Cube: React.FC<{ size: number; glow?: number }> = ({ size, glow = 1 }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ display: 'block', overflow: 'visible' }}>
    <defs>
      <radialGradient id="nc-cube-glow">
        <stop offset="0.35" stopColor={NS_GLOW} stopOpacity="0.9" />
        <stop offset="1" stopColor={NS_GLOW} stopOpacity="0" />
      </radialGradient>
    </defs>
    {glow > 0.01 && <circle r={78} fill="url(#nc-cube-glow)" opacity={0.75 * glow} />}
    <path d="M0 -44 L38 -22 L0 0 L-38 -22 Z" fill="#f6faff" stroke="#6f9be0" strokeWidth="3" strokeLinejoin="round" />
    <path d="M-38 -22 L0 0 L0 44 L-38 22 Z" fill="#d6e8ff" stroke="#6f9be0" strokeWidth="3" strokeLinejoin="round" />
    <path d="M0 0 L38 -22 L38 22 L0 44 Z" fill="#aecdfb" stroke="#6f9be0" strokeWidth="3" strokeLinejoin="round" />
    {[[-8, -24], [10, -20], [-2, -32], [-24, 2], [-14, 18], [-28, 14], [16, 8], [26, -4], [12, 24]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={2.2} fill="#ffffff" opacity={0.9} />
    ))}
  </svg>
);

const EarthIcon: React.FC<{ d: number }> = ({ d }) => (
  <svg width={d} height={d} viewBox="-50 -50 100 100" style={{ display: 'block' }}>
    <defs><clipPath id="nc-earth"><circle r="48" /></clipPath></defs>
    <g clipPath="url(#nc-earth)">
      <circle r="48" fill={C.blue} />
      <path d="M-30 -36 C-12 -40 -2 -26 -10 -14 C-18 -2 -34 -6 -40 -18 Z" fill={C.green} />
      <path d="M6 -8 C22 -14 36 -2 30 14 C24 30 10 36 2 24 C-4 14 -4 0 6 -8 Z" fill={C.green} />
      <path d="M-36 22 C-26 18 -18 28 -24 36 C-30 40 -40 32 -36 22 Z" fill={C.green} />
    </g>
  </svg>
);

/** City skyline silhouette, viewBox 300 x 260 (baseline at the bottom). */
const BUILDINGS: [number, number, number][] = [[0, 40, 120], [36, 46, 190], [78, 34, 150], [108, 50, 250], [154, 40, 170], [190, 56, 215], [242, 30, 130], [268, 32, 165]];
const City: React.FC<{ w: number; color?: string; windows?: boolean }> = ({ w, color = '#c9d6f2', windows = true }) => (
  <svg width={w} height={(w * 260) / 300} viewBox="0 0 300 260" style={{ display: 'block' }}>
    {BUILDINGS.map(([x, bw, h], i) => (
      <g key={i}>
        <rect x={x} y={260 - h} width={bw} height={h} fill={color} stroke={SPACE} strokeWidth="2" />
        {windows && Array.from({ length: Math.floor((h - 20) / 26) }, (_, r) => (
          [0, 1].map((c) => (r + c + i) % 3 !== 0 && <rect key={`${r}-${c}`} x={x + 8 + c * (bw - 24) / 1} y={260 - h + 14 + r * 26} width={8} height={10} fill="#ffd66b" opacity={0.85} />)
        ))}
      </g>
    ))}
  </svg>
);

const STARS = (() => {
  const r = mulberry32(7);
  return Array.from({ length: 46 }, () => ({ x: 40 + r() * 1000, y: 280 + r() * 1020, s: 1.5 + r() * 3, p: r() * 6 }));
})();

/** Dark space panel (x 30…1050, y 270…1310); children use stage coords and are clipped to the panel. */
const SpacePanel: React.FC<{ o: number; f: number; children?: React.ReactNode }> = ({ o, f, children }) =>
  o > 0.01 ? (
    <div style={{ position: 'absolute', left: 30, top: 270, width: 1020, height: 1040, borderRadius: 44, overflow: 'hidden', background: SPACE, opacity: o }}>
      <div style={{ position: 'absolute', left: -30, top: -270, width: 1080, height: 1920 }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={0.45 + 0.35 * Math.sin(f / 9 + s.p)} />)}
        </svg>
        {children}
      </div>
    </div>
  ) : null;

const Note: React.FC<{ o: number; text: string; x?: number; y?: number; dark?: boolean }> = ({ o, text, x = 70, y = 1250, dark = true }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 800, color: dark ? '#8fa0c8' : C.muted, opacity: o }}>{text}</div> : null;

const Pill: React.FC<{ x: number; y: number; w?: number; p: number; o?: number; bg: string; color?: string; size?: number; border?: string; children: React.ReactNode }> = ({ x, y, w = 900, p, o = 1, bg, color = '#fff', size = 60, border, children }) =>
  p > 0.01 && o > 0.01 ? (
    <div style={{ position: 'absolute', left: x - w / 2, width: w, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ transform: `scale(${p})`, background: bg, color, border, borderRadius: 24, padding: '4px 28px', fontSize: size, fontWeight: 900, lineHeight: `${Math.round(size * 1.35)}px`, whiteSpace: 'nowrap', textAlign: 'center' }}>{children}</div>
    </div>
  ) : null;

// ---------- the four hook chips (bank order, equal) ----------
const CHIPS: { top: string; unit: string; color: string }[] = [
  { top: '1', unit: 'kilogram', color: C.blue },
  { top: '1', unit: 'ton', color: '#0a9e6a' },
  { top: '1 million', unit: 'tons', color: '#c97a00' },
  { top: '1 billion', unit: 'tons', color: C.violet },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font: number; check?: boolean; row?: boolean }> = ({ i, x, y, w, h, scale = 1, font, check, row }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: row ? 'baseline' : 'center', justifyContent: 'center', gap: row ? 18 : 4, scale: String(scale) }}>
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.1 }}>{c.top}</div>
      <div style={{ fontSize: row ? font : Math.round(font * 0.8), fontWeight: 900, color: c.color, lineHeight: 1.1 }}>{c.unit}</div>
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 62, height: 62, borderRadius: 31, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [560, 870];
const CW = 400;
const CH = 280;

const Grid: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => (
  <>
    {CHIPS.map((_, i) => <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={pulse(i)} font={84} />)}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC<{ size?: number; top?: number; cube?: number }> = ({ size = 86, top = 392, cube = 104 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
    <Cube size={cube} />
    <div style={{ fontSize: size, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{HEADLINE}</div>
  </div>
);

const SETTLE = 4; // frames between the cards settling in

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="520px 850px">
        <Grid pulse={settle} />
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
      <Headline />
      <PushIn frames={1} origin="520px 850px">
        <Grid pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1168} />
    </>
  );
};

// ---------- aha: the star, the stream of Earths, the city, the scoop ----------
const S0 = [540, 760] as const; // star / neutron star centre before the zoom
const B1 = [270, 760] as const; // ball centre after the zoom
const BR = 170; // ball radius after the zoom
const ZOOM0 = 228; // line 2
const CITY0 = 312; // ~"The size of a city"
const SCOOP0 = 362; // line 3
const EARTH0 = 406; // cut to Earth (the scale)
const LAND = 426; // cube lands on the scale
const HIT_R = 28; // reveal frame of "billion" (measured from the line's waveform)
const AHA_LEN = 451;

const ballCenter = (f: number) => {
  const z = ease(f, ZOOM0, 24);
  return [lerp(S0[0], B1[0], z), lerp(S0[1], B1[1], z)] as const;
};
const starR = (f: number) => (f < ZOOM0 ? kf(f, [[0, 240], [36, 240], [44, 285], [58, 230], [78, 16]]) + (f < 36 ? 5 * Math.sin(f / 4) : 0) : lerp(16, BR, ease(f, ZOOM0, 24)));

/** The giant star → neutron star → zoomed ball (SVG in stage coords). */
const Star: React.FC<{ f: number }> = ({ f }) => {
  const [cx, cy] = ballCenter(f);
  const r = starR(f);
  const blue = ease(f, 58, 16);
  const flash = kf(f, [[40, 0], [44, 0.85], [62, 0]]);
  const shock = f > 42 && f < 92 ? (f - 42) / 50 : -1;
  const rnd = mulberry32(3);
  const debris = Array.from({ length: 16 }, (_, k) => ({ a: (k / 16) * Math.PI * 2 + rnd() * 0.3, v: 8 + rnd() * 8, s: 7 + rnd() * 8 }));
  const pulse = 1 + 0.08 * Math.sin(f / 5);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <defs>
        <radialGradient id="nc-star">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.55" stopColor={STAR_Y} />
          <stop offset="1" stopColor={STAR_O} />
        </radialGradient>
        <radialGradient id="nc-halo">
          <stop offset="0.3" stopColor={NS_GLOW} stopOpacity="0.85" />
          <stop offset="1" stopColor={NS_GLOW} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nc-ball">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#d9ecff" />
          <stop offset="1" stopColor="#9cc6f5" />
        </radialGradient>
      </defs>
      {blue < 0.99 && <circle cx={cx} cy={cy} r={r * 1.25} fill={STAR_O} opacity={0.25 * (1 - blue)} />}
      {blue < 0.99 && <circle cx={cx} cy={cy} r={r} fill="url(#nc-star)" opacity={1 - blue} />}
      {blue > 0.01 && (
        <>
          <circle cx={cx} cy={cy} r={Math.max(r * 2.4, r + 40) * pulse} fill="url(#nc-halo)" opacity={blue} />
          <circle cx={cx} cy={cy} r={r} fill="url(#nc-ball)" opacity={blue} />
          {r > 60 && <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e8f4ff" strokeWidth="4" opacity={blue} />}
        </>
      )}
      {shock >= 0 && <circle cx={S0[0]} cy={S0[1]} r={290 + shock * 600} fill="none" stroke="#ffd27a" strokeWidth={22 * (1 - shock) + 2} opacity={1 - shock} />}
      {f > 44 && f < 100 && debris.map((d, k) => {
        const t = f - 44;
        return <circle key={k} cx={S0[0] + Math.cos(d.a) * (260 + t * d.v)} cy={S0[1] + Math.sin(d.a) * (260 + t * d.v)} r={d.s} fill={k % 2 ? STAR_O : STAR_Y} opacity={Math.max(0, 1 - t / 56)} />;
      })}
      {flash > 0.01 && <rect x={0} y={0} width={1080} height={1920} fill="#fffbe8" opacity={flash} />}
    </svg>
  );
};

/** Earth icons streaming into the dot (line 1). */
const N_EARTH = 30;
const EarthStream: React.FC<{ f: number }> = ({ f }) => (
  <>
    {Array.from({ length: N_EARTH }, (_, k) => {
      const t0 = 134 + k * 1.8;
      const p = (f - t0) / 20;
      if (p < 0 || p >= 1) return null;
      const a = (k * 137.5 * Math.PI) / 180;
      const sx = S0[0] + Math.cos(a) * 470;
      const sy = S0[1] + Math.sin(a) * 440;
      const q = smooth(p);
      const d = 66 * (1 - 0.85 * q);
      return (
        <div key={k} style={{ position: 'absolute', left: lerp(sx, S0[0], q) - d / 2, top: lerp(sy, S0[1], q) - d / 2, opacity: Math.min(1, p * 8) }}>
          <EarthIcon d={d} />
        </div>
      );
    })}
  </>
);
const ARRIVALS = Array.from({ length: N_EARTH }, (_, k) => Math.round(134 + k * 1.8 + 20)).filter((_, k) => k % 5 === 0);

const fmt = (n: number) => (Math.round(n / 10000) * 10000).toLocaleString('en-US');

/** Bracket with a label under an object spanning x0…x1. */
const Bracket: React.FC<{ x0: number; x1: number; y: number; p: number; text: string }> = ({ x0, x1, y, p, text }) =>
  p > 0.01 ? (
    <>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: Math.min(1, p) }}>
        <path d={`M${x0} ${y - 14} V${y} H${x1} V${y - 14}`} stroke={NS_LIGHT} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 250, width: 500, top: y + 10, textAlign: 'center', fontSize: 58, fontWeight: 900, color: '#fff', transform: `scale(${p})` }}>{text}</div>
    </>
  ) : null;

/** Spoon (bowl centre at 0,0, handle up-right), screen coords via left/top. */
const Spoon: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) =>
  o > 0.01 ? (
    <svg width="400" height="300" viewBox="-100 -220 400 300" style={{ position: 'absolute', left: x - 100, top: y - 220, opacity: o, overflow: 'visible' }}>
      <line x1={40} y1={-14} x2={250} y2={-200} stroke="#c3cad8" strokeWidth="22" strokeLinecap="round" />
      <ellipse cx={0} cy={0} rx={70} ry={34} fill="#dfe4ee" stroke="#9aa3b5" strokeWidth="6" transform="rotate(-20)" />
    </svg>
  ) : null;

// ---------- Earth: the giant scale ----------
const DIAL = [490, 1075] as const;
const PLATE_Y = 860;
const needleAngle = (g: number) => (g < LAND ? 0 : 0.55 * (g - LAND) ** 2); // g = frames since the start of `aha`
const G_HIT = AHA_LEN + HIT_R;
const STOP_ANGLE = 120;

const Scale: React.FC<{ angle: number; shake?: number; blur?: number }> = ({ angle, shake = 0, blur = 0 }) => {
  const [cx, cy] = DIAL;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, transform: `translateY(${shake}px)` }}>
      <rect x={60} y={1262} width={860} height={44} rx={14} fill="#9fd88a" />
      <rect x={190} y={PLATE_Y + 24} width={600} height={380} rx={40} fill="#e9edf5" stroke="#b8c0d0" strokeWidth="6" />
      <rect x={150} y={PLATE_Y} width={680} height={32} rx={12} fill="#c9cfdd" stroke="#a3abbc" strokeWidth="5" />
      <circle cx={cx} cy={cy} r={150} fill="#fff" stroke="#4b5568" strokeWidth="9" />
      {Array.from({ length: 24 }, (_, k) => {
        const a = (k * Math.PI) / 12;
        const r0 = k % 2 ? 126 : 114;
        return <line key={k} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * 140} y2={cy + Math.sin(a) * 140} stroke="#8a91a0" strokeWidth={k % 2 ? 3 : 5} />;
      })}
      {blur > 0.01 && [1, 2, 3].map((k) => (
        <line key={k} x1={cx} y1={cy} x2={cx + Math.sin(((angle - k * 14) * Math.PI) / 180) * 100} y2={cy - Math.cos(((angle - k * 14) * Math.PI) / 180) * 100} stroke={C.red} strokeWidth="9" strokeLinecap="round" opacity={blur * (0.4 - k * 0.1)} />
      ))}
      <line x1={cx} y1={cy} x2={cx + Math.sin((angle * Math.PI) / 180) * 100} y2={cy - Math.cos((angle * Math.PI) / 180) * 100} stroke={C.red} strokeWidth="10" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={16} fill="#4b5568" />
    </svg>
  );
};

const CubeAt: React.FC<{ x: number; y: number; size: number; glow?: number }> = ({ x, y, size, glow = 1 }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 }}><Cube size={size} glow={glow} /></div>
);
const CUBE_REST = [490, PLATE_Y - 54, 124] as const; // x, y, size on the plate

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spaceO = ease(f, 0, 8) * fadeTo(f, EARTH0, 0, 14);
  const earthO = ease(f, EARTH0 + 2, 14);
  const giantL = pop(f, 6) * fadeTo(f, 38, 0, 6);
  const nsL = f >= 100 ? pop(f, 100) * fadeTo(f, ZOOM0, 0, 8) : 0;
  const count = kf(f, [[140, 0], [186, 500000]]);
  const countP = f >= 132 ? pop(f, 132) * (1 + (f >= 186 ? 0.08 * Math.max(0, 1 - (f - 186) / 10) : 0)) : 0;
  const countO = fadeTo(f, ZOOM0, 0, 10);
  const ballL = f >= ZOOM0 + 20 ? pop(f, ZOOM0 + 20) : 0;
  const km = at(scene, 2, 0.4); // ~"twenty kilometers"
  const cityRise = ease(f, CITY0, 22);
  const cityL = f >= CITY0 + 8 ? pop(f, CITY0 + 8) : 0;
  const zoomO = fadeTo(f, SCOOP0 + 2, 0.35, 12) ; // city + brackets dim while scooping
  // spoon + cube path
  const sx = kf(f, [[SCOOP0, 860], [SCOOP0 + 18, 400], [SCOOP0 + 26, 370], [SCOOP0 + 40, 600]]);
  const sy = kf(f, [[SCOOP0, 420], [SCOOP0 + 18, 630], [SCOOP0 + 26, 670], [SCOOP0 + 40, 480]]);
  const spoonO = ease(f, SCOOP0, 6) * fadeTo(f, EARTH0, 0, 8);
  const scooped = SCOOP0 + 24;
  const fly = ease(f, EARTH0 + 2, LAND - EARTH0 - 2);
  const cubeX = f < EARTH0 + 2 ? sx : lerp(600, CUBE_REST[0], fly);
  const cubeY = f < EARTH0 + 2 ? sy - 30 : lerp(450, CUBE_REST[1], fly * fly);
  const cubeS = f < EARTH0 + 2 ? 64 * pop(f, scooped) : lerp(64, CUBE_REST[2], fly);
  const angle = needleAngle(f);
  const shake = f >= LAND ? 10 * Math.sin((f - LAND) * 1.6) * Math.max(0, 1 - (f - LAND) / 14) : 0;
  const spins = Array.from({ length: 8 }, (_, k) => {
    for (let g = LAND; g < AHA_LEN; g++) if (needleAngle(g) < (k + 1) * 360 && needleAngle(g + 1) >= (k + 1) * 360) return g + 1;
    return -1;
  });
  return (
    <>
      <SpacePanel o={spaceO} f={f}>
        <Star f={f} />
        <EarthStream f={f} />
        <Pill x={540} y={400} p={giantL} bg="transparent" color={STAR_Y} size={64}>giant star</Pill>
        <Pill x={S0[0]} y={812} p={nsL} bg="transparent" color={NS_LIGHT} size={60}>neutron star</Pill>
        <Pill x={540} y={300} p={countP} o={countO} bg="#24306a" border={`5px solid ${C.blue}`} size={60}>{f >= 186 ? '≈ ' : ''}{fmt(count)} × Earth&apos;s mass</Pill>
        {f >= ZOOM0 && (
          <div style={{ opacity: zoomO }}>
            <Pill x={B1[0]} y={500} p={ballL} bg="transparent" color={NS_LIGHT} size={58}>neutron star</Pill>
            <Bracket x0={B1[0] - BR} x1={B1[0] + BR} y={960} p={f >= km ? pop(f, km) : 0} text="≈ 20 km" />
            {cityRise > 0.01 && (
              <div style={{ position: 'absolute', left: 560, top: 930 - 295, width: 340, height: 295, overflow: 'hidden' }}>
                <div style={{ transform: `translateY(${(1 - cityRise) * 295}px)` }}><City w={340} /></div>
              </div>
            )}
            <Pill x={730} y={500} p={cityL} bg="transparent" color="#ffd66b" size={58}>a city</Pill>
            <Bracket x0={560} x1={900} y={960} p={f >= CITY0 + 16 ? pop(f, CITY0 + 16) : 0} text="≈ 20 km" />
          </div>
        )}
        <Note o={ease(f, 8, 10) * fadeTo(f, ZOOM0, 0, 8)} text="simplified drawing · not to scale" />
        <Note o={ease(f, ZOOM0 + 10, 10)} text="simplified drawing" />
        <Spoon x={sx} y={sy} o={spoonO} />
      </SpacePanel>
      {earthO > 0.01 && (
        <div style={{ opacity: earthO }}>
          <Scale angle={angle} shake={shake} blur={Math.min(1, (f - LAND) / 30)} />
          <Pill x={540} y={300} p={f >= EARTH0 + 4 ? pop(f, EARTH0 + 4) : 0} bg="transparent" color={C.ink} size={84}>Back on Earth…</Pill>
          <Note o={1} text="simplified drawing" x={70} y={1266} dark={false} />
        </div>
      )}
      {f >= scooped && <CubeAt x={cubeX} y={cubeY + (f >= LAND ? shake : 0)} size={cubeS} />}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={6} src={SFX.click} volume={0.25} />
      <Sfx at={40} src={SFX.whoosh} volume={0.32} />
      <Sfx at={44} src={SFX.click} volume={0.32} />
      <Sfx at={74} src={SFX.click} volume={0.28} />
      <Sfx at={100} src={SFX.click} volume={0.28} />
      <Sfx at={132} src={SFX.click} volume={0.25} />
      {ARRIVALS.map((g, k) => <Sfx key={k} at={g} src={SFX.click} volume={0.2} />)}
      <Sfx at={186} src={SFX.click} volume={0.3} />
      <Sfx at={ZOOM0} src={SFX.whoosh} volume={0.28} />
      <Sfx at={km} src={SFX.click} volume={0.28} />
      <Sfx at={CITY0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={CITY0 + 16} src={SFX.click} volume={0.28} />
      <Sfx at={SCOOP0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={scooped} src={SFX.click} volume={0.3} />
      <Sfx at={EARTH0} src={SFX.whoosh} volume={0.28} />
      <Sfx at={LAND} src={SFX.click} volume={0.32} />
      {spins.map((g, k) => g > 0 && <Sfx key={k} at={g} src={SFX.click} volume={0.18} />)}
    </>
  );
};

// ---------- reveal ----------
const Packed: React.FC<{ p: number }> = ({ p }) => {
  if (p <= 0.01) return null;
  const [mx, my, mr] = [790, 740, 110];
  const dots: [number, number][] = [];
  for (let r = -9; r <= 9; r++) for (let c = -9; c <= 9; c++) dots.push([mx + c * 15 + (r % 2 ? 7.5 : 0), my + r * 13]);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: Math.min(1, p) }}>
      <defs><clipPath id="nc-mag"><circle cx={mx} cy={my} r={mr} /></clipPath></defs>
      <line x1={CUBE_REST[0] + 40} y1={CUBE_REST[1] - 30} x2={mx - mr * 0.75} y2={my + mr * 0.62} stroke="#6f9be0" strokeWidth="6" strokeDasharray="12 10" />
      <g transform={`translate(${mx} ${my}) scale(${p}) translate(${-mx} ${-my})`}>
        <circle cx={mx} cy={my} r={mr} fill={SPACE} />
        <g clipPath="url(#nc-mag)">{dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6.6} fill={NS_LIGHT} />)}</g>
        <circle cx={mx} cy={my} r={mr} fill="none" stroke="#6f9be0" strokeWidth="10" />
      </g>
    </svg>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = HIT_R; // "billion" (word 2)
  const tril = 64; // "trillion" (measured)
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1, 0);
  const g = AHA_LEN + f;
  const angle = f < hit ? needleAngle(g) : STOP_ANGLE + 14 * Math.sin((f - hit) * 0.9) * Math.max(0, 1 - (f - hit) / 16);
  const readO = fadeTo(f, l1 - 4, 0, 8);
  return (
    <>
      <Scale angle={angle} blur={f < hit ? 1 : 0} />
      <Pill x={540} y={300} p={1} o={fadeTo(f, 0, 0, 8)} bg="transparent" color={C.ink} size={84}>Back on Earth…</Pill>
      <Note o={1} text="simplified drawing" x={70} y={1266} dark={false} />
      <CubeAt x={CUBE_REST[0]} y={CUBE_REST[1]} size={CUBE_REST[2] * (1 + 0.12 * ease(f, l1, 10))} glow={1 + 0.4 * Math.sin(f / 6) * ease(f, l1, 10)} />
      <Pill x={490} y={470} p={f >= hit + 4 ? pop(f, hit + 4) : 0} o={readO} bg={C.violet} size={64}>≈ 1,000,000,000 tons</Pill>
      <Pill x={490} y={590} p={f >= tril ? pop(f, tril) : 0} o={readO} bg="#fff" color={C.violet} border={`5px solid ${C.violet}`} size={60}>= 1 trillion kg</Pill>
      {f >= l1 && (
        <div style={{ position: 'absolute', left: 60, top: 440, width: 860, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, l1 + 2)})`, transformOrigin: '50% 50%' }}>
          <div style={{ background: SPACE, color: '#fff', borderRadius: 26, padding: '10px 30px', fontSize: 60, fontWeight: 900, lineHeight: '72px', textAlign: 'center' }}>packed tighter than<br />anything on Earth</div>
        </div>
      )}
      <Packed p={f >= l1 + 10 ? pop(f, l1 + 10) : 0} />
      {f >= hit && (
        <div style={{ position: 'absolute', left: 60, top: 280, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={3} x={0} y={0} w={560} h={130} font={66} check row />
        </div>
      )}
      {/* riser (1.04 s) ends on the hit: its first 3 frames are trimmed because the hit is 28 frames into the scene */}
      <Sequence from={0} durationInFrames={45} layout="none">
        <Audio src={SFX.riser} volume={0.3} startFrom={31 - hit} />
      </Sequence>
      <Sfx at={hit} src={SFX.whoosh} volume={0.25} />
      <Sfx at={hit + 4} src={SFX.click} volume={0.32} />
      <Sfx at={tril} src={SFX.click} volume={0.3} />
      <Sfx at={l1 + 2} src={SFX.click} volume={0.28} />
      <Sfx at={l1 + 10} src={SFX.whoosh} volume={0.22} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={340} y={345} start={chime} seed={23} />
    </>
  );
};

// ---------- bonus: a Sun squished to the size of a city ----------
const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, 0, 0, 10);
  const inP = ease(f, 4, 12);
  const mass = at(scene, 0, 0.5); // ~"mass of a sun"
  const sq0 = at(scene, 0, 0.64); // ~"squished"
  const sq1 = at(scene, 0, 0.86);
  const city = at(scene, 0, 0.9); // ~"city"
  const t = ease(f, sq0, sq1 - sq0);
  const cx = lerp(490, 360, t);
  const cy = lerp(770, 760, t);
  const r = lerp(270, 64, t);
  const blue = ease(f, sq1 - 8, 10);
  const sunL = f >= 14 ? pop(f, 14) * fadeTo(f, sq0, 0, 8) : 0;
  return (
    <>
      {out > 0.01 && (
        <div style={{ opacity: out }}>
          <Scale angle={STOP_ANGLE} />
          <CubeAt x={CUBE_REST[0]} y={CUBE_REST[1]} size={CUBE_REST[2] * 1.12} />
        </div>
      )}
      <SpacePanel o={inP} f={f}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <radialGradient id="nc-sun">
              <stop offset="0" stopColor="#fff3c4" />
              <stop offset="0.6" stopColor="#ffd35a" />
              <stop offset="1" stopColor="#f59f0a" />
            </radialGradient>
            <radialGradient id="nc-halo2">
              <stop offset="0.3" stopColor={NS_GLOW} stopOpacity="0.85" />
              <stop offset="1" stopColor={NS_GLOW} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={cx} cy={cy} r={r * 1.12} fill="#ffc933" opacity={0.25 * (1 - blue)} />
          <circle cx={cx} cy={cy} r={r * 2.6 * (1 + 0.06 * Math.sin(f / 5))} fill="url(#nc-halo2)" opacity={blue} />
          <circle cx={cx} cy={cy} r={r} fill="url(#nc-sun)" opacity={1 - blue} />
          <circle cx={cx} cy={cy} r={r} fill="#eaf4ff" opacity={blue} />
        </svg>
        <Pill x={490} y={395} p={sunL} bg="transparent" color="#ffd35a" size={64}>the Sun</Pill>
        {f >= city && (
          <div style={{ position: 'absolute', left: 470, top: 824 - 130, transform: `scale(${pop(f, city)})`, transformOrigin: '50% 100%' }}><City w={150} /></div>
        )}
        <Pill x={360} y={850} p={f >= city ? pop(f, city + 3) : 0} bg="transparent" color={NS_LIGHT} size={56}>neutron star</Pill>
        <Pill x={545} y={600} p={f >= city ? pop(f, city + 3) : 0} bg="transparent" color="#ffd66b" size={56}>a city</Pill>
        <Note o={1} text="simplified drawing · not to scale" y={1250} />
      </SpacePanel>
      <div style={{ position: 'absolute', left: 60, top: 290, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900, opacity: inP }}>Bonus fact</div>
      {f >= mass && (
        <div style={{ position: 'absolute', left: 90, width: 800, top: 1040, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: `scale(${pop(f, mass)})` }}>
          <div style={{ background: '#fff', color: '#b86a00', borderRadius: 24, padding: '4px 28px', fontSize: 62, fontWeight: 900, lineHeight: '84px' }}>mass of a Sun</div>
          {f >= city && <div style={{ transform: `scale(${pop(f, city)})`, background: '#fff', color: C.violet, borderRadius: 24, padding: '4px 28px', fontSize: 62, fontWeight: 900, lineHeight: '84px' }}>→ size of a city</div>}
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={14} src={SFX.click} volume={0.25} />
      <Sfx at={mass} src={SFX.click} volume={0.3} />
      <Sfx at={sq0} src={SFX.whoosh} volume={0.28} />
      <Sfx at={city} src={SFX.click} volume={0.32} />
    </>
  );
};

// End: back to the hook's layout so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <Grid pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={1168} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the four weight chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 390, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30 }}>
      <Cube size={190} />
      <div style={{ fontSize: 108, fontWeight: 900, lineHeight: 1.02 }}>A sugar cube<br />of star</div>
    </div>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[80, 550][i % 2]} y={[680, 1040][Math.floor(i / 2)]} w={450} h={330} font={86} />
    ))}
  </AbsoluteFill>
);
