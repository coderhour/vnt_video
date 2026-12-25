import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-band-round-six-coins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const W = (t: string) => <span>{t}</span>;
void W;

/** Frame (scene-relative) of line i, a fraction t into it. */
const lf = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the voice stops in line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + s.lines[i].frames - 8);

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
// ---------- geometry: coins in a triangle (px, y down, 100 px = 1 cm; to scale on purpose) ----------
type V2 = [number, number];
const R3 = Math.sqrt(3) / 2;
const COIN = '#ffd166';
const COIN_EDGE = '#d99a14';
const BAND = '#0cc281';
const DARK = '#444b5c';
type Layout = { r: number; T: V2; BL: V2; BR: V2; coins: V2[]; rows: number[][] };
const MAIN: Layout = {
  r: 100, T: [460, 383.6], BL: [260, 730], BR: [660, 730],
  coins: [[460, 383.6], [360, 556.8], [560, 556.8], [260, 730], [460, 730], [660, 730]],
  rows: [[0], [1, 2], [3, 4, 5]],
};
const VAR: Layout = {
  r: 75, T: [460, 350.3], BL: [235, 740], BR: [685, 740],
  coins: [[460, 350.3], [385, 480.2], [535, 480.2], [310, 610.1], [460, 610.1], [610, 610.1], [235, 740], [385, 740], [535, 740], [685, 740]],
  rows: [[0], [1, 2], [3, 4, 5], [6, 7, 8, 9]],
};
type Piece = { d: string; kind: 's' | 'a'; len: number; c: V2 };
const pieces = (L: Layout): Piece[] => {
  const { r, T, BL, BR } = L;
  const o = (c: V2, deg: number): V2 => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];
  const f = (p: V2) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const arc = (c: V2, a: number, b: number): Piece => ({ d: `M${f(o(c, a))} A${r} ${r} 0 0 0 ${f(o(c, b))}`, kind: 'a', len: (r * 2 * Math.PI) / 3, c });
  const line = (p: V2, q: V2): Piece => ({ d: `M${f(p)} L${f(q)}`, kind: 's', len: Math.hypot(q[0] - p[0], q[1] - p[1]), c: p });
  return [
    line([BL[0], BL[1] + r], [BR[0], BR[1] + r]), arc(BR, 90, -30),
    line(o(BR, -30), o(T, -30)), arc(T, -30, -150),
    line(o(T, -150), o(BL, -150)), arc(BL, 210, 90),
  ];
};
/** Where an ant is after walking s px around the band, and which way it faces (deg, screen). */
const walk = (L: Layout, s: number) => {
  const { r } = L, P = pieces(L);
  let turned = 0;
  for (const p of P) {
    if (s <= p.len || p === P[5]) {
      const u = Math.min(1, s / p.len);
      if (p.kind === 's') {
        const m = p.d.match(/M([\d.-]+) ([\d.-]+) L([\d.-]+) ([\d.-]+)/)!.slice(1).map(Number);
        return { x: m[0] + (m[2] - m[0]) * u, y: m[1] + (m[3] - m[1]) * u, h: -turned, turned };
      }
      const m = p.d.match(/M([\d.-]+) ([\d.-]+)/)!.slice(1).map(Number);
      const a0 = Math.atan2(m[1] - p.c[1], m[0] - p.c[0]);
      const a = a0 - u * (2 * Math.PI) / 3;
      return { x: p.c[0] + r * Math.cos(a), y: p.c[1] + r * Math.sin(a), h: -(turned + u * 120), turned: turned + u * 120 };
    }
    s -= p.len;
    if (p.kind === 'a') turned += 120;
  }
  return { x: 0, y: 0, h: -360, turned: 360 };
};
const pt2 = (L: Layout, which: 'T' | 'BL' | 'BR' | number): V2 => (typeof which === 'number' ? L.coins[which] : L[which]);

const COIN_FILL = (glow: number) => (glow > 0 ? `rgba(123, 97, 255, ${0.35 * glow})` : 'none');
type FigProps = {
  L?: Layout; tx?: number; ty?: number; k?: number; op?: number; start?: number; end?: number;
  drop?: number; band?: number | null; bandDur?: number; bandGlow?: number; arcColor?: number; arcDim?: number; // frames
  rowGlow?: number[]; coinGlow?: number; children?: React.ReactNode; ghost?: boolean;
};
/** Coins + band (+ overlays in figure coordinates as children). */
const Fig: React.FC<FigProps> = ({ L = MAIN, tx = 0, ty = 0, k = 1, op = 1, start = 0, end = INF, drop, band = 0, bandDur = 30, bandGlow, arcColor, arcDim, rowGlow, coinGlow, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = pieces(L), tot = P.reduce((a, p) => a + p.len, 0);
  const gl = (i: number) => {
    let g = 0;
    L.rows.forEach((row, ri) => {
      if (row.includes(i) && rowGlow && rowGlow[ri] !== undefined) {
        const q = (f - rowGlow[ri]) / 40;
        g = Math.max(g, q < 0 ? 0 : q < 1 ? Math.sin(Math.PI * q) : 0);
      }
    });
    if (coinGlow !== undefined) {
      const q = (f - coinGlow - (i === 0 ? 0 : 0)) / 40;
      g = Math.max(g, q < 0 ? 0 : q < 1 ? Math.sin(Math.PI * q) : 0);
    }
    return g;
  };
  const bg = bandGlow === undefined ? 0 : Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - bandGlow) / 50))));
  const bp = band === null ? 0 : ease(f, band, bandDur);
  let acc = 0;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <g transform={`translate(${tx},${ty}) scale(${k})`}>
        {L.coins.map((c, i) => {
          const d = drop === undefined ? 1 : ease(f, drop + i * 5, 16);
          return (
            <g key={i} transform={`translate(0,${-(1 - d) * 420})`} opacity={d}>
              <circle cx={c[0]} cy={c[1]} r={L.r} fill={COIN} stroke={COIN_EDGE} strokeWidth={5} />
              <circle cx={c[0]} cy={c[1]} r={L.r * 0.74} fill="none" stroke={COIN_EDGE} strokeWidth={3} opacity={0.5} />
              {gl(i) > 0 && <circle cx={c[0]} cy={c[1]} r={L.r} fill={COIN_FILL(gl(i))} stroke={C.violet} strokeWidth={4 + 8 * gl(i)} strokeOpacity={gl(i)} />}
            </g>
          );
        })}
        {band !== null && P.map((p, i) => {
          const a = acc / tot, b = (acc + p.len) / tot;
          acc += p.len;
          const q = Math.max(0, Math.min(1, (bp - a) / (b - a)));
          if (q <= 0) return null;
          const arcCol = arcColor !== undefined && f >= arcColor && p.kind === 'a';
          const dim = arcDim !== undefined && f >= arcDim && p.kind === 'a';
          return (
            <path key={i} d={p.d} pathLength={1} fill="none" stroke={arcCol ? AMB : BAND} strokeWidth={14 + 8 * bg} strokeLinecap="butt" strokeDasharray={`${q} 1.01`} opacity={dim ? 0.28 : 1} />
          );
        })}
        {children}
      </g>
    </svg>
  );
};
const G: React.FC<{ start: number; end?: number; dur?: number; children: React.ReactNode }> = ({ start, end = INF, dur = 10, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <g opacity={ease(f, start, dur) * (1 - ease(f, end - 7, 7))}>{children}</g>;
};
const Dot: React.FC<{ p: V2; start: number; end?: number; r?: number; color?: string }> = ({ p, start, end = INF, r = 11, color = C.violet }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * pop(f, start)} fill={color} stroke="#fff" strokeWidth={3} opacity={1 - ease(f, end - 7, 7)} />;
};
const Seg: React.FC<{ a: V2; b: V2; start: number; end?: number; color?: string; w?: number; dash?: string; dur?: number }> = ({ a, b, start, end = INF, color = DARK, w = 6, dash, dur = 18 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const q: V2 = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} data-len={len} />;
};
/** Number label in the figure (svg text with a white halo). */
const Num: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 50, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={color} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, start, 6) * (1 - ease(f, end - 7, 7))} transform={`translate(${x},${y}) scale(${s}) translate(${-x},${-y})`}>
      {children}
    </text>
  );
};
/** A curved hop arrow over/under two points. */
const Hop: React.FC<{ a: V2; b: V2; start: number; end?: number; lift?: number; color?: string }> = ({ a, b, start, end = INF, lift = 70, color = C.violet }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18), L0 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const mx = (a[0] + b[0]) / 2 + ((b[1] - a[1]) / L0) * lift, my = (a[1] + b[1]) / 2 - ((b[0] - a[0]) / L0) * lift;
  const ang = (Math.atan2(b[1] - my, b[0] - mx) * 180) / Math.PI;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={`M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`} pathLength={1} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeDasharray={`${p} 1.01`} />
      <path d={`M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${p} 1.01`} />
      {p > 0.92 && <polygon points="0,0 -26,-14 -26,14" fill={color} transform={`translate(${b[0]},${b[1]}) rotate(${ang})`} />}
    </g>
  );
};
const RightAngle: React.FC<{ p: V2; dx: number; dy: number; start: number; end?: number; s?: number }> = ({ p, dx, dy, start, end = INF, s = 26 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={`M${p[0] + dx * s} ${p[1]} L${p[0] + dx * s} ${p[1] + dy * s} L${p[0]} ${p[1] + dy * s}`} fill="none" stroke={DARK} strokeWidth={5} opacity={ease(f, start, 8)} />;
};
const Ant: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
    {[-1, 1].map((sd) => [-14, 0, 14].map((lx, i) => <line key={`${sd}${i}`} x1={lx} y1={0} x2={lx + (i - 1) * 9} y2={sd * 22} stroke="#333" strokeWidth={4} strokeLinecap="round" />))}
    <path d="M26 -6 Q 36 -26 48 -22 M26 2 Q 40 -4 50 8" stroke="#333" strokeWidth={3} fill="none" strokeLinecap="round" />
    <ellipse cx={-26} cy={0} rx={19} ry={13} fill="#333" stroke="#fff" strokeWidth={2} />
    <ellipse cx={0} cy={0} rx={12} ry={10} fill="#333" stroke="#fff" strokeWidth={2} />
    <circle cx={21} cy={-1} r={10} fill="#333" stroke="#fff" strokeWidth={2} />
    <circle cx={24} cy={-3} r={2.6} fill="#fff" />
    <line x1={66} y1={0} x2={116} y2={0} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
    <polygon points="132,0 106,-15 106,15" fill={C.violet} />
  </g>
);
/** The three orange arcs of the band slide onto one coin and close it (target centre g). */
const ArcsToCoin: React.FC<{ L?: Layout; g: V2; start: number; dur?: number; end?: number }> = ({ L = MAIN, g, start, dur = 60, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start - 8 || f >= end) return null;
  const P = pieces(L).filter((p) => p.kind === 'a');
  const t = ease(f, start, dur);
  return (
    <g opacity={ease(f, start - 8, 8) * (1 - ease(f, end - 7, 7))}>
      <circle cx={g[0]} cy={g[1]} r={L.r} fill={COIN} fillOpacity={0.55} stroke={COIN_EDGE} strokeWidth={4} />
      {P.map((p, i) => (
        <path key={i} d={p.d} fill="none" stroke={AMB} strokeWidth={14} transform={`translate(${t * (g[0] - p.c[0])},${t * (g[1] - p.c[1])})`} />
      ))}
    </g>
  );
};

const Prompt: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; variant?: boolean; end?: number }> = ({ x, y, w, size = 44, start = 0, variant = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      {variant
        ? <>Ten coins, each with a radius of <b>3 cm</b>, are set in rows of 1, 2, 3 and 4, each touching its neighbors. A tight band goes around all ten. How long is the band?</>
        : <>Six coins, each with a radius of <b>1 cm</b>, are set in rows of 1, 2 and 3, each touching its neighbors, as shown. A tight band goes around all six. How long is the band?</>}
    </div>
  );
};
const CH = [T`6+2\pi`, T`12+\pi`, T`12+2\pi`, T`18+2\pi`, T`12+4\pi`];
const ChoiceChip: React.FC<{ x: number; y: number; i: number; start: number; size?: number; tick?: number }> = ({ x, y, i, start, size = 44, tick }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const good = tick !== undefined && f >= tick;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'center', gap: 14, background: good ? C.green : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>
      <span style={{ color: good ? '#fff' : C.muted, fontSize: size * 0.72 }}>{'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={size} color={good ? '#fff' : C.ink} />
      {good && <span style={{ fontSize: size, fontWeight: 900 }}>{'\u2713'}</span>}
    </div>
  );
};
const CHIP_POS: V2[] = [[880, 470], [1180, 470], [1480, 470], [880, 570], [1180, 570]];
const AllChoices: React.FC<{ y?: number; starts: number[]; size?: number; tick?: number }> = ({ y = 0, starts, size = 44, tick }) => (
  <>
    {CHIP_POS.map((p, i) => (
      <ChoiceChip key={i} x={p[0]} y={p[1] + y} i={i} start={starts[i]} size={size} tick={i === 2 ? tick : undefined} />
    ))}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig tx={500} drop={0} band={at(scene, 0, 0.45)} bandDur={36} />
      <div style={{ position: 'absolute', left: 1450, top: 380, fontSize: 280, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 0, 0.7), 10), transform: `scale(${pop(f, at(scene, 0, 0.7))})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lab = l(1, 0.4);
  const pulse = 1 + 0.22 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lab - 12) / 30))));
  const a: V2 = [460 + 100 * Math.cos(-Math.PI / 4), 383.6 + 100 * Math.sin(-Math.PI / 4)];
  return (
    <>
      <Fig band={0} bandGlow={l(2, 0.55)} rowGlow={[l(2, 0.05), l(2, 0.2), l(2, 0.35)]}>
        <Seg a={[460, 383.6]} b={a} start={lab} color={C.violet} w={7} dur={10} />
        <G start={lab}>
          <g transform={`translate(${a[0] + 78},${a[1] - 52}) scale(${pulse})`}>
            <text fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.violet} stroke="#fff" strokeWidth={9} paintOrder="stroke">1 cm</text>
          </g>
        </G>
      </Fig>
      <Prompt x={880} y={130} w={980} start={l(1, 0.05)} />
      <AllChoices starts={[l(3, 0.18), l(3, 0.5), l(3, 0.8), l(4, 0.1), l(4, 0.55)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fact = (y: number, s: number, children: React.ReactNode, color: string) => (
    <div style={{ position: 'absolute', left: 900, top: y, opacity: ease(f, s, 10), transform: `translateX(${(1 - ease(f, s, 12)) * 40}px)`, background: C.card, border: `5px solid ${color}`, borderRadius: 26, padding: '14px 32px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
  return (
    <>
      <Fig band={0} coinGlow={l(0, 0.05)} rowGlow={[l(0, 0.45), l(0, 0.58), l(0, 0.72)]} arcColor={l(1, 0.35)}>
        <G start={l(1, 0.1)}>
          <text x={215} y={540} textAnchor="end" fontSize={46} fontWeight={900} fill={BAND} stroke="#fff" strokeWidth={8} paintOrder="stroke">straight</text>
          <text x={650} y={400} fontSize={46} fontWeight={900} fill={AMB} stroke="#fff" strokeWidth={8} paintOrder="stroke">curved</text>
        </G>
      </Fig>
      {fact(190, l(0, 0.1), <>6 coins · radius <b>1 cm</b></>, C.violet)}
      {fact(320, l(0, 0.5), <>rows of 1, 2, 3 · touching</>, C.violet)}
      {fact(480, l(1, 0.1), <><span style={{ color: BAND }}>straight</span> + <span style={{ color: AMB }}>curved</span> pieces</>, C.primary)}
      {fact(610, l(1, 0.5), <>goal: the band's length</>, C.primary)}
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <Prompt x={60} y={130} w={1180} size={48} variant={variant} />
    {!variant && <>{CH.map((_, i) => <ChoiceChip key={i} x={460 + (i % 3) * 280} y={500 + Math.floor(i / 3) * 110} i={i} start={0} size={44} />)}</>}
    {variant ? <Fig L={VAR} tx={20} ty={385} k={0.5} /> : <Fig tx={20} ty={385} k={0.5} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: straight pieces ----------
const Sol1Straight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const { T: Tc, BL, BR } = MAIN;
  const B2: V2 = [460, 730];
  return (
    <>
      <Fig band={0} arcColor={0}>
        <Seg a={Tc} b={BR} start={l(0, 0.55)} dash="14 10" />
        <Seg a={BR} b={BL} start={l(0, 0.7)} dash="14 10" />
        <Seg a={BL} b={Tc} start={l(0, 0.85)} dash="14 10" />
        <Dot p={Tc} start={l(0, 0.25)} /><Dot p={BL} start={l(0, 0.35)} /><Dot p={BR} start={l(0, 0.45)} />
        <Dot p={B2} start={l(1, 0.1)} />
        <Hop a={BL} b={B2} start={l(1, 0.3)} lift={120} />
        <Hop a={B2} b={BR} start={l(1, 0.55)} lift={120} />
        <G start={l(1, 0.3)} end={l(2)}>
          <text x={360} y={600} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.violet} stroke="#fff" strokeWidth={9} paintOrder="stroke">jump</text>
          <text x={560} y={600} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.violet} stroke="#fff" strokeWidth={9} paintOrder="stroke">jump</text>
        </G>
        <Num x={460} y={640} start={l(2, 0.55)} end={l(3)} color={C.violet}>2</Num>
        <Num x={460} y={785} start={l(3, 0.55)} end={l(4, 0.1)} size={56} color={GRN}>4</Num>
        <Seg a={BL} b={[BL[0], BL[1] + 100]} start={l(4, 0.3)} color={C.violet} w={8} dur={14} />
        <Seg a={BR} b={[BR[0], BR[1] + 100]} start={l(4, 0.45)} color={C.violet} w={8} dur={14} />
        <RightAngle p={[260, 830]} dx={1} dy={-1} start={l(4, 0.7)} />
        <RightAngle p={[660, 830]} dx={-1} dy={-1} start={l(4, 0.8)} />
        <G start={l(5, 0.2)}><rect x={260} y={730} width={400} height={100} fill={C.primarySoft} stroke="none" /></G>
        <Num x={235} y={780} start={l(5, 0.3)} size={44} color={C.violet}>1</Num>
        <Num x={685} y={780} start={l(5, 0.4)} size={44} color={C.violet}>1</Num>
        <Num x={460} y={730 + 55 * ease(f, l(5, 0.6), 24)} start={l(5, 0.55)} end={l(6, 0.3)} size={56} color={GRN}>4</Num>
      </Fig>
      {/* right panel */}
      <Win from={l(2, 0.05)} to={l(3, 0.0)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[[1060, 350], [1220, 350]].map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r={80} fill={COIN} stroke={COIN_EDGE} strokeWidth={5} />)}
          <line x1={1060} y1={350} x2={1140} y2={350} stroke={C.violet} strokeWidth={8} />
          <line x1={1140} y1={350} x2={1220} y2={350} stroke={C.violet} strokeWidth={8} />
          <circle cx={1060} cy={350} r={9} fill={C.violet} /><circle cx={1220} cy={350} r={9} fill={C.violet} /><circle cx={1140} cy={350} r={9} fill="#fff" stroke={C.violet} strokeWidth={4} />
          <text x={1100} y={318} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.violet} stroke="#fff" strokeWidth={8} paintOrder="stroke">1</text>
          <text x={1180} y={318} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.violet} stroke="#fff" strokeWidth={8} paintOrder="stroke">1</text>
        </svg>
        <Label start={0} x={1140} y={190} size={46} color={C.muted}>two touching coins</Label>
      </Win>
      <EqSplit x={1000} y={470} parts={[[T`1+1`, l(2, 0.4)], [T`=2`, l(2, 0.62)]]} end={l(3)} size={72} lastColor={C.violet} />
      <Label x={1380} y={250} start={l(3, 0.05)} end={l(5)} size={46} color={C.muted}>jumps × length of a jump</Label>
      <EqSplit x={1130} y={340} parts={[[T`2\times2`, l(3, 0.15)], [T`=4`, l(3, 0.5)]]} end={l(5)} size={76} lastColor={GRN} />
      <Chip x={1380} y={500} center start={l(5, 0.6)} end={l(6)} color={GRN} size={44} soft>rectangle: straight piece = 4</Chip>
      <Label x={1380} y={250} start={l(6, 0.0)} size={46} color={C.muted}>3 straight pieces</Label>
      <EqSplit x={1130} y={340} parts={[[T`3\times4`, l(6, 0.3)], [T`=12`, l(6, 0.7)]]} size={80} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: curves ----------
const sector = (c: V2, r: number, a0: number, a1: number) => {
  const p = (a: number): V2 => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180)];
  const s = p(a0), e = p(a1);
  return `M${c[0]} ${c[1]} L${s[0]} ${s[1]} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${e[0]} ${e[1]} Z`;
};
const polar = (c: V2, r: number, a: number): V2 => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180)];
const Sol1Curves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const { T: Tc, BL, BR } = MAIN;
  const cen: V2 = [(Tc[0] + BL[0] + BR[0]) / 3, (Tc[1] + BL[1] + BR[1]) / 3];
  const toward = (v: V2, d: number): V2 => [v[0] + (cen[0] - v[0]) * d, v[1] + (cen[1] - v[1]) * d];
  const wedge = (a0: number, a1: number, col: string, s: number, text: string, e?: number) => (
    <G start={s} end={e}>
      <path d={sector(BR, 112, a0, a1)} fill={col} fillOpacity={0.45} stroke={col} strokeWidth={4} />
      <Num x={polar(BR, 78, (a0 + a1) / 2)[0]} y={polar(BR, 78, (a0 + a1) / 2)[1]} start={s + 4} end={e} size={48} color={DARK}>{text}</Num>
    </G>
  );
  const e1 = l(3, 0), pulse = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l(3, 0.5)) / 40))));
  return (
    <>
      <Fig band={0} arcColor={0} arcDim={l(4, 0.15)}>
        <Seg a={Tc} b={BR} start={0} dash="14 10" /><Seg a={BR} b={BL} start={0} dash="14 10" /><Seg a={BL} b={Tc} start={0} dash="14 10" />
        <Dot p={Tc} start={0} /><Dot p={BL} start={0} /><Dot p={BR} start={0} />
        {[Tc, BL, BR].map((v, i) => <Num key={i} x={toward(v, 0.42)[0]} y={toward(v, 0.42)[1]} start={l(0, 0.55 + 0.12 * i)} end={l(1, 0.1)} size={48} color={DARK}>60°</Num>)}
        <G start={l(1, 0.15)} end={l(2, 0.1)}><circle cx={BR[0]} cy={BR[1]} r={112} fill="none" stroke={C.violet} strokeWidth={7} strokeDasharray="16 10" /></G>
        <Num x={BR[0] + 120} y={BR[1] - 135} start={l(1, 0.5)} end={l(2, 0.1)} size={48} color={C.violet}>360°</Num>
        {wedge(90, 180, C.violet, l(2, 0.12), '90°', l(4, 0.1))}
        {wedge(240, 330, C.violet, l(2, 0.3), '90°', l(4, 0.1))}
        {wedge(180, 240, C.blue, l(2, 0.5), '60°', l(4, 0.1))}
        <G start={l(2, 0.62)} end={l(4, 0.1)}>
          <path d={sector(BR, 112, 330, 450)} fill={AMB} fillOpacity={0.35 + 0.3 * pulse} stroke={AMB} strokeWidth={4} />
        </G>
        <Num x={polar(BR, 80, 30)[0]} y={polar(BR, 80, 30)[1]} start={l(2, 0.72)} end={l(4, 0.1)} size={48} color={DARK}>120°</Num>
        <ArcsToCoin g={[1350, 560]} start={l(4, 0.2)} dur={70} end={l(5, 0.05)} />
      </Fig>
      <EqSplit x={880} y={250} parts={[[T`360`, l(2, 0.1)], [T`-90`, l(2, 0.3)], [T`-90`, l(2, 0.5)], [T`-60`, l(2, 0.62)], [T`=120`, l(2, 0.8)]]} end={l(3)} size={64} lastColor={AMB} />
      <Label x={1360} y={190} start={l(3, 0.0)} end={l(4)} size={46} color={C.muted}>a part of a full turn</Label>
      <EqSplit x={1010} y={290} parts={[[T`\dfrac{120}{360}`, l(3, 0.2)], [T`=\dfrac{1}{3}`, l(3, 0.55)]]} end={l(4)} size={80} lastColor={AMB} />
      <Label x={1350} y={330} start={l(4, 0.3)} end={l(5)} size={46} color={C.muted}>3 thirds = 1 whole coin edge</Label>
      <EqSplit x={1030} y={740} parts={[[T`2\times\pi\times1`, l(4, 0.45)], [T`=2\pi`, l(4, 0.78)]]} end={l(5, 0.05)} size={68} lastColor={AMB} />
      {/* :5 the empty box, :6 the answer */}
      <Win from={l(5, 0.05)}>
        <div style={{ position: 'absolute', left: 940, top: 200, width: 840, height: 120, boxSizing: 'border-box', border: `6px dashed ${f >= l(6, 0.35) ? C.green : C.muted}`, borderRadius: 26, background: f >= l(6, 0.35) ? 'rgba(33,196,93,0.10)' : 'transparent' }} />
      </Win>
      <Chip x={1010} y={350 + 90 * (1 - ease(f, l(5, 0.2), 30))} start={l(5, 0.1)} end={l(6, 0.3)} color={BAND} size={56}>12</Chip>
      <Chip x={1420} y={350 + 90 * (1 - ease(f, l(5, 0.3), 30))} start={l(5, 0.2)} end={l(6, 0.3)} color={AMB} size={56}>2π</Chip>
      <Eq x={1360} y={203} start={l(6, 0.35)} tex={T`12+2\pi`} size={80} center color={C.green} />
      <AllChoices y={0} starts={[l(6, 0.4), l(6, 0.45), l(6, 0.5), l(6, 0.55), l(6, 0.6)]} tick={l(6, 0.7)} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: follow an ant ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const total = pieces(MAIN).reduce((a, p) => a + p.len, 0);
  const w0 = l(1, 0.05), w1 = l(2, 0.0);
  const prog = f < w0 ? 0 : f > w1 ? 1 : (f - w0) / (w1 - w0);
  const st = walk(MAIN, Math.min(total - 0.01, prog * total));
  const turned = prog >= 1 ? 360 : st.turned;
  const DX = 1400, DY = 330, DR = 120;
  const a0 = -Math.PI / 2, a1 = a0 - (turned * Math.PI) / 180;
  const dial = `M${DX + DR * Math.cos(a0)} ${DY + DR * Math.sin(a0)} A${DR} ${DR} 0 ${turned > 180 ? 1 : 0} 0 ${DX + DR * Math.cos(a1)} ${DY + DR * Math.sin(a1)}`;
  const circ = f >= l(3, 0.15);
  return (
    <>
      <Fig band={0} arcColor={0} arcDim={circ ? l(3, 0.25) : undefined}>
        <G start={l(0, 0.3)} end={l(5)}>
          <Ant x={st.x} y={st.y} k={0.8} rot={st.h} />
        </G>
        <ArcsToCoin g={[1400, 700]} start={l(3, 0.25)} dur={70} end={l(4, 0.1)} />
      </Fig>
      <G0 from={l(1, 0.0)} to={l(4, 0.1)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={DX} cy={DY} r={DR} fill={C.card} stroke={C.line} strokeWidth={18} />
          {turned >= 359 ? <circle cx={DX} cy={DY} r={DR} fill="none" stroke={C.green} strokeWidth={18} /> : turned > 0.5 && <path d={dial} fill="none" stroke={C.violet} strokeWidth={18} strokeLinecap="round" />}
          <text x={DX} y={DY} fontSize={58} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.ink}>{Math.round(turned)}°</text>
        </svg>
        <Label start={0} x={DX} y={120} size={44} color={C.muted}>how far it has turned</Label>
      </G0>
      <Chip x={DX} y={500} center start={l(2, 0.6)} end={l(3, 0.2)} color={C.green} size={50}>1 full turn</Chip>
      <Eq x={1400} y={640} start={l(3, 0.55)} end={l(4, 0.1)} tex={T`2\pi`} size={88} center color={AMB} />
      <EqSplit x={1330} y={330} parts={[[T`12`, l(4, 0.2)], [T`+2\pi`, l(4, 0.45)]]} size={84} end={INF} lastColor={C.green} />
      <Win from={l(4, 0.7)}>
        <svg width={120} height={120} style={{ position: 'absolute', left: 1680, top: 290 }}>
          <circle cx={60} cy={60} r={48} fill={C.green} /><path d="M34 62 L53 80 L88 42" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Win>
      <Chip x={1300} y={560} center start={l(5, 0.2)} color={C.violet} size={54}>One lap = one full turn</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};
const G0 = Win;

// ---------- common traps ----------
const TrapCard: React.FC<{ from: number; to?: number; title: string; tex: string; h?: number }> = ({ from, to = INF, title, tex, h = 620 }) => (
  <>
    <Card x={900} y={130} w={940} h={h} start={from} end={to} />
    <Win from={from} to={to}>
      <div style={{ position: 'absolute', left: 940, top: 160, display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900, color: RED }}>
        <span>{title}</span><Tex tex={tex} size={60} color={RED} />
      </div>
    </Win>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const { BL, BR } = MAIN;
  const B2: V2 = [460, 730];
  const coinCircle = (cx: number, cy: number, r: number, from: number, to: number, op = 1) => (
    <Win from={from} to={to}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
        <circle cx={cx} cy={cy} r={r} fill={COIN} stroke={COIN_EDGE} strokeWidth={5} />
      </svg>
    </Win>
  );
  void f;
  return (
    <>
      <Fig band={0} arcColor={0}>
        {/* D: three whole coins = 6 along a side */}
        <G start={l(0, 0.35)} end={l(1, 0.35)}>
          <path d="M160 650 V630 H760 V650" fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" />
        </G>
        <Num x={460} y={592} start={l(0, 0.5)} end={l(1, 0.35)} size={54} color={RED}>6</Num>
        {/* the true piece */}
        <Dot p={BL} start={l(1, 0.3)} end={l(3)} /><Dot p={B2} start={l(1, 0.3)} end={l(3)} /><Dot p={BR} start={l(1, 0.3)} end={l(3)} />
        <Seg a={BL} b={BR} start={l(1, 0.35)} end={l(2)} color={C.green} w={10} />
        <Num x={460} y={680} start={l(1, 0.55)} end={l(2)} size={56} color={C.green}>4</Num>
        {/* A: one hop only */}
        <Hop a={BL} b={B2} start={l(2, 0.2)} end={l(3)} lift={120} />
        <Num x={360} y={640} start={l(2, 0.3)} end={l(3)} size={50} color={RED}>2</Num>
        <Hop a={B2} b={BR} start={l(2, 0.62)} end={l(3)} lift={120} color={C.green} />
        <Num x={560} y={640} start={l(2, 0.7)} end={l(3)} size={50} color={C.green}>2</Num>
      </Fig>
      <TrapCard from={l(0, 0.0)} to={l(1)} title="D" tex={T`18+2\pi`} />
      <EqSplit x={960} y={290} parts={[[T`3\times2`, l(0, 0.45)], [T`=6`, l(0, 0.6)]]} end={l(1)} size={70} lastColor={RED} />
      <EqSplit x={960} y={430} parts={[[T`3\times6`, l(0, 0.78)], [T`=18`, l(0, 0.9)]]} end={l(1)} size={70} lastColor={RED} />
      <Label x={1370} y={600} start={l(0, 0.4)} end={l(1)} size={44} color={C.muted}>3 whole coins per side</Label>
      <Card x={900} y={130} w={940} h={420} start={l(1, 0.0)} end={l(2)} color={C.green} />
      <Label x={1370} y={170} start={l(1, 0.05)} end={l(2)} size={54} color={C.green} weight={900}>center to center</Label>
      <Label x={1370} y={290} start={l(1, 0.45)} end={l(2)} size={120} color={C.green} weight={900}>4</Label>
      <TrapCard from={l(2, 0.0)} to={l(3)} title="A" tex={T`6+2\pi`} h={470} />
      <EqSplit x={960} y={290} parts={[[T`3\times2`, l(2, 0.3)], [T`=6`, l(2, 0.42)]]} end={l(3)} size={70} lastColor={RED} />
      <Label x={1370} y={430} start={l(2, 0.4)} end={l(3)} size={44} color={RED}>only 1 jump per side</Label>
      <Label x={1370} y={520} start={l(2, 0.68)} end={l(3)} size={44} color={C.green}>there are 2 jumps</Label>
      {/* B: half a circle against a whole one */}
      <TrapCard from={l(3, 0.0)} to={l(4)} title="B" tex={T`12+\pi`} />
      <Win from={l(3, 0.2)} to={l(4)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M1000 470 A90 90 0 0 1 1180 470 Z" fill={COIN} stroke={RED} strokeWidth={8} />
          <circle cx={1580} cy={420} r={90} fill={COIN} stroke={C.green} strokeWidth={8} />
          <text x={1090} y={595} fontSize={60} fontWeight={900} textAnchor="middle" fill={RED}>half</text>
          <text x={1580} y={595} fontSize={60} fontWeight={900} textAnchor="middle" fill={C.green}>whole</text>
        </svg>
      </Win>
      <Label x={1340} y={430} start={l(3, 0.4)} end={l(4)} size={60} color={C.muted}>vs</Label>
      {/* E: radius 2 */}
      <TrapCard from={l(4, 0.0)} to={INF} title="E" tex={T`12+4\pi`} />
      <Win from={l(4, 0.2)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={1170} cy={470} r={100} fill={COIN} stroke={COIN_EDGE} strokeWidth={5} />
          <line x1={1070} y1={470} x2={1270} y2={470} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
          <text x={1170} y={430} fontSize={56} fontWeight={900} textAnchor="middle" fill={C.violet} stroke="#fff" strokeWidth={8} paintOrder="stroke">2</text>
        </svg>
        <Label start={0} x={1170} y={600} size={42} color={C.muted}>width of a coin</Label>
      </Win>
      <Eq x={1420} y={440} start={l(4, 0.5)} tex={T`2\times\pi\times2`} size={60} color={RED} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lab = l(1, 0.15);
  const pulse = 1 + 0.2 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lab - 10) / 30))));
  const a = polar(VAR.T, 75, -45);
  return (
    <>
      <Fig L={VAR} drop={0} band={l(1, 0.2)} bandDur={30} bandGlow={l(1, 0.6)}>
        <Seg a={VAR.T} b={a} start={lab} color={C.violet} w={7} dur={10} />
        <G start={lab}>
          <g transform={`translate(${a[0] + 78},${a[1] - 48}) scale(${pulse})`}>
            <text fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.violet} stroke="#fff" strokeWidth={9} paintOrder="stroke">3 cm</text>
          </g>
        </G>
      </Fig>
      <Chip x={1180} y={230} center start={l(0, 0.5)} color={C.violet} size={54} soft>10 coins · rows 1, 2, 3, 4</Chip>
      <Chip x={1180} y={360} center start={l(1, 0.1)} color={C.violet} size={54} soft>radius 3 cm</Chip>
      <div style={{ position: 'absolute', left: 1390, top: 450, fontSize: 240, fontWeight: 900, color: C.violet, opacity: ease(f, l(1, 0.7), 10), transform: `scale(${pop(f, l(1, 0.7))})` }}>?</div>
    </>
  );
};

// ---------- variant answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const row = [VAR.coins[6], VAR.coins[7], VAR.coins[8], VAR.coins[9]];
  const f = useCurrentFrame();
  return (
    <>
      <Fig L={VAR} band={0} arcColor={0}>
        {row.map((p, i) => <Dot key={i} p={p} start={l(0, 0.15)} />)}
        {[0, 1, 2].map((i) => <Hop key={i} a={row[i]} b={row[i + 1]} start={l(0, 0.3 + 0.15 * i)} lift={105} />)}
        <Num x={460} y={640} start={l(0, 0.35)} end={l(1, 0.2)} size={46} color={C.violet}>3 jumps</Num>
        <Num x={310} y={700} start={l(0, 0.6)} end={l(1, 0.2)} size={46} color={C.violet}>6</Num>
      </Fig>
      <EqSplit x={960} y={200} parts={[[T`3+3`, l(0, 0.5)], [T`=6`, l(0, 0.7)]]} end={l(1)} size={76} lastColor={C.violet} />
      <EqSplit x={960} y={330} parts={[[T`3\times6`, l(1, 0.15)], [T`=18`, l(1, 0.35)]]} size={72} end={INF} lastColor={GRN} />
      <EqSplit x={960} y={450} parts={[[T`3\times18`, l(1, 0.55)], [T`=54`, l(1, 0.8)]]} size={72} end={INF} lastColor={GRN} />
      <Label x={1250} y={110} start={l(0, 0.05)} end={l(1)} size={44} color={C.muted}>a jump = 3 + 3</Label>
      <EqSplit x={960} y={570} parts={[[T`2\times\pi\times3`, l(2, 0.3)], [T`=6\pi`, l(2, 0.7)]]} size={72} lastColor={AMB} />
      <Win from={l(2, 0.85)}>
        <div style={{ position: 'absolute', left: 940, top: 700, width: 840, height: 120, boxSizing: 'border-box', border: `6px dashed ${f >= l(3, 0.3) ? C.green : C.muted}`, borderRadius: 26, background: f >= l(3, 0.3) ? 'rgba(33,196,93,0.10)' : 'transparent' }} />
      </Win>
      <Eq x={1360} y={703} start={l(3, 0.3)} tex={T`54+6\pi`} size={80} center color={C.green} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const { T: Tc, BL, BR } = MAIN;
  const B2: V2 = [460, 730];
  const sideHop = (a: V2, b: V2, s: number) => <Hop a={a} b={b} start={s} end={l(1)} lift={45} />;
  return (
    <>
      <Fig band={0} arcColor={0} coinGlow={l(1, 0.1)}>
        {sideHop(BL, B2, l(0, 0.15))}{sideHop(B2, BR, l(0, 0.25))}
        {sideHop(BR, [560, 556.8], l(0, 0.4))}{sideHop([560, 556.8], Tc, l(0, 0.5))}
        {sideHop(Tc, [360, 556.8], l(0, 0.65))}{sideHop([360, 556.8], BL, l(0, 0.75))}
      </Fig>
      <Chip x={1380} y={280} center start={l(0, 0.1)} color={BAND} size={50} soft>straight: count the jumps</Chip>
      <Chip x={1380} y={420} center start={l(1, 0.1)} color={AMB} size={50} soft>curves: one full circle</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun with it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-straight': Sol1Straight,
  'sol1-curves': Sol1Curves,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): six coins and the band, radius label, no centers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Guess the', <span key="s" style={{ color: C.red }}>Stretch</span>]}>
    <svg width={660} height={640} viewBox="130 230 660 640">
      {MAIN.coins.map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r={100} fill={COIN} stroke={COIN_EDGE} strokeWidth={5} />)}
      {pieces(MAIN).map((p, i) => <path key={i} d={p.d} fill="none" stroke={BAND} strokeWidth={18} />)}
      <line x1={460} y1={383.6} x2={530.7} y2={312.9} stroke={C.violet} strokeWidth={9} strokeLinecap="round" />
      <text x={640} y={290} fontSize={64} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.violet} stroke="#fff" strokeWidth={10} paintOrder="stroke">1 cm</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
