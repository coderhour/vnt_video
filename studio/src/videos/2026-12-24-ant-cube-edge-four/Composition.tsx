import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ant-cube-edge-four';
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
// ---------- geometry: the oblique box (OFF-scale on purpose before the pause) ----------
type V2 = [number, number];
type BV = { L: V2; H: V2; D: V2 };
const OB: BV = { L: [340, 0], H: [0, -340], D: [160, -120] }; // cube edge 4 (checked in verify.py)
const OBV: BV = { L: [320, 0], H: [0, -320], D: [180, -140] }; // cube edge 5
const pt = (o: V2, s: number, v: BV, a: number, b: number, c: number): V2 => [
  o[0] + s * (a * v.L[0] + b * v.H[0] + c * v.D[0]),
  o[1] + s * (a * v.L[1] + b * v.H[1] + c * v.D[1]),
];
const pp = (ps: V2[]) => ps.map((p) => `${p[0]},${p[1]}`).join(' ');
const mix = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const FRONT = '#cdeee6';
const TOP = '#e0dbff';
const END = '#e4e7ee';
const EDGE = '#5b6477';
const GCOL3 = [C.primary, C.violet, '#8d9ab3'];
const FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0 };

const Ant: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
    {[-1, 1].map((sd) => [-14, 0, 14].map((lx, i) => <line key={`${sd}${i}`} x1={lx} y1={0} x2={lx + (i - 1) * 9} y2={sd * 22} stroke="#333" strokeWidth={4} strokeLinecap="round" />))}
    <path d="M26 -6 Q 36 -26 48 -22 M26 2 Q 40 -4 50 8" stroke="#333" strokeWidth={3} fill="none" strokeLinecap="round" />
    <ellipse cx={-26} cy={0} rx={19} ry={13} fill="#333" stroke="#fff" strokeWidth={2} />
    <ellipse cx={0} cy={0} rx={12} ry={10} fill="#333" stroke="#fff" strokeWidth={2} />
    <circle cx={21} cy={-1} r={10} fill="#333" stroke="#fff" strokeWidth={2} />
    <circle cx={24} cy={-3} r={2.6} fill="#fff" />
  </g>
);
const Flag: React.FC<{ x: number; y: number; k?: number; pulse?: number }> = ({ x, y, k = 1, pulse = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${k * (1 + 0.1 * pulse)})`}>
    <line x1={0} y1={0} x2={0} y2={-76} stroke="#333" strokeWidth={6} strokeLinecap="round" />
    <polygon points="0,-76 54,-58 0,-40" fill={AMB} stroke="#333" strokeWidth={3} strokeLinejoin="round" />
    <circle cx={0} cy={0} r={6} fill="#333" />
  </g>
);
const NoDrill: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <rect x={-34} y={-14} width={44} height={28} rx={6} fill={MET} />
    <rect x={10} y={-8} width={14} height={16} fill={EDGE} />
    <polygon points="24,-8 62,0 24,8" fill={EDGE} />
    <rect x={-52} y={-8} width={20} height={16} rx={4} fill="#333" />
    <circle r={66} fill="none" stroke={RED} strokeWidth={9} />
    <line x1={-46} y1={46} x2={46} y2={-46} stroke={RED} strokeWidth={9} />
  </g>
);
const sinp = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

type BoxProps = {
  o: V2; s?: number; v?: BV; start?: number; end?: number; op?: number;
  labels?: [string, string, string] | null; labelAt?: [number, number, number]; pulses?: [number[], number[], number[]];
  glow?: (number | undefined)[]; glowHold?: boolean; edgeGlow?: number; edgeGlowEnd?: number;
  wiggle?: [number, number]; flagPulse?: [number, number]; ant?: boolean; flag?: boolean; bottom?: number; letters?: [number, number]; flash?: [number, number, number]; dot?: number; lk?: number; ls?: number; ik?: number; bottomEnd?: number;
};
const BoxFig: React.FC<BoxProps> = ({
  o, s = 1, v = OB, start = 0, end = INF, op = 1, labels = ['4', '4', '4'], labelAt = [0, 0, 0], pulses = [[], [], []],
  glow = [], glowHold = false, edgeGlow, edgeGlowEnd = INF, wiggle, flagPulse, ant = true, flag = true, bottom, bottomEnd = INF, letters, flash, dot, lk = 54, ls = 60, ik = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = (a: number, b: number, c: number) => pt(o, s, v, a, b, c);
  const A = P(0, 0, 0), B = P(1, 1, 1);
  const gl = (i: number) => {
    const g = glow[i];
    if (g === undefined || f < g) return 0;
    const k = (f - g) / 40;
    return k < 1 ? Math.sin(Math.PI * k) : glowHold ? 0.45 : 0;
  };
  const faces: [V2[], string, number][] = [
    [[P(1, 0, 0), P(1, 0, 1), P(1, 1, 1), P(1, 1, 0)], END, 2],
    [[A, P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], FRONT, 0],
    [[P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], TOP, 1],
  ];
  const wig = wiggle && f >= wiggle[0] && f < wiggle[1] ? Math.sin(f / 2.2) * 9 : 0;
  const fp = flagPulse && f >= flagPulse[0] && f < flagPulse[1] ? 0.5 + 0.5 * Math.sin(f / 4) : 0;
  const opac = op * ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const lab = (i: number, text: string, x: number, y: number, right: boolean) => {
    const p = Math.max(0, ...pulses[i].map((q) => sinp(f, q)));
    return (
      <div key={i} style={{ position: 'absolute', left: x, top: y - 34, transform: `translateX(${right ? '-100%' : '-50%'}) scale(${1 + 0.28 * p})`, transformOrigin: right ? '100% 50%' : '50% 50%', fontSize: lk, fontWeight: 900, lineHeight: 1.2, color: p > 0.1 ? VIO : C.ink, opacity: ease(f, labelAt[i], 8), whiteSpace: 'nowrap' }}>{text}</div>
    );
  };
  const m1 = P(0.5, 0, 0), m2 = P(0, 0.5, 0), m3 = P(0, 1, 0.5);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: opac }}>
      <svg width={1920} height={1080} style={FULL}>
        {hid2(P)}
        {faces.map(([ps, fill, gi], i) => (
          <g key={i}>
            <polygon points={pp(ps)} fill={fill} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
            {gl(gi) > 0 && <polygon points={pp(ps)} fill={GCOL3[gi]} fillOpacity={0.45 * gl(gi)} stroke={GCOL3[gi]} strokeOpacity={gl(gi)} strokeWidth={4 + 8 * gl(gi)} strokeLinejoin="round" />}
          </g>
        ))}
        {bottom !== undefined && f >= bottom && f < bottomEnd && (
          <polygon points={pp([P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)])} fill={RED} fillOpacity={0.3 * ease(f, bottom, 10)} stroke={RED} strokeOpacity={ease(f, bottom, 10)} strokeWidth={4} strokeDasharray="12 9" />
        )}
        {edgeGlow !== undefined && f >= edgeGlow && f < edgeGlowEnd && (
          <line x1={P(0, 1, 0)[0]} y1={P(0, 1, 0)[1]} x2={P(1, 1, 0)[0]} y2={P(1, 1, 0)[1]} stroke={AMB} strokeWidth={9 + 5 * Math.sin(f / 4)} strokeLinecap="round" opacity={ease(f, edgeGlow, 8)} />
        )}
        {flash && ([[P(0, 0, 0), P(0, 0, 1), P(0, 1, 1), P(0, 1, 0)], [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)]] as V2[][]).map((ps, i) => {
          const k = sinp(f, flash[i], 34);
          return k > 0 ? <polygon key={`fl${i}`} points={pp(ps)} fill={i < 2 ? GRN : AMB} fillOpacity={0.5 * k} stroke={i < 2 ? GRN : AMB} strokeOpacity={k} strokeWidth={4 + 8 * k} strokeLinejoin="round" /> : null;
        })}
        {dot !== undefined && f >= dot && <circle cx={P(0.5, 1, 0)[0]} cy={P(0.5, 1, 0)[1]} r={13} fill={AMB} stroke="#fff" strokeWidth={3} opacity={ease(f, dot, 8)} />}
        {ant && <Ant x={A[0] + 36} y={A[1] - 22} k={ik * Math.max(0.6, Math.min(1, s + 0.2))} rot={wig} />}
        {flag && <Flag x={B[0]} y={B[1]} k={ik * Math.max(0.6, Math.min(1, s + 0.2))} pulse={fp} />}
      </svg>
      {letters && (
        <>
          <div style={{ position: 'absolute', left: A[0] - 0.73 * ls, top: A[1] + 6, fontSize: ls, fontWeight: 900, color: VIO, opacity: ease(f, letters[0], 8), transform: `scale(${pop(f, letters[0])})` }}>A</div>
          <div style={{ position: 'absolute', left: B[0] + 0.3 * ls, top: B[1] - ls / 3, fontSize: ls, fontWeight: 900, color: VIO, opacity: ease(f, letters[1], 8), transform: `scale(${pop(f, letters[1])})` }}>G</div>
        </>
      )}
      {labels && lab(0, labels[0], m1[0], m1[1] + 52, false)}
      {labels && lab(1, labels[1], m2[0] - 24, m2[1] + 8, true)}
      {labels && lab(2, labels[2], m3[0] - 0.26 * lk, m3[1] - 0.55 * lk, true)}
    </div>
  );
};
/** hidden back edges (dashed). */
const hid2 = (P: (a: number, b: number, c: number) => V2) => {
  const a = P(0, 0, 1), b = P(1, 0, 1), c = P(0, 1, 1), d = P(0, 0, 0);
  return (
    <>
      {[[a, b], [a, c], [a, d]].map(([p, q], i) => (
        <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#aeb6c6" strokeWidth={4} strokeDasharray="12 9" strokeLinecap="round" />
      ))}
    </>
  );
};

/** A path (list of points) drawn progressively in an svg; p = 0..1. */
const Path: React.FC<{ pts: V2[]; start: number; dur?: number; color: string; w?: number; end?: number; dash?: string; arrow?: boolean }> = ({ pts, start, dur = 24, color, w = 9, end = INF, dash, arrow }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const d = `M${pts.map((q) => `${q[0]},${q[1]}`).join(' L')}`;
  const last = pts[pts.length - 1], prev = pts[pts.length - 2];
  const ang = (Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180) / Math.PI;
  return (
    <svg width={1920} height={1080} style={{ ...FULL, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ?? '1'} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
      {arrow && p > 0.95 && <polygon points="0,0 -26,-14 -26,14" fill={color} transform={`translate(${last[0]},${last[1]}) rotate(${ang})`} />}
    </svg>
  );
};
// ---------- flat nets (to scale) ----------
type R = [number, number, number, number, string]; // x, y (up from bottom-left), w, h in units, fill
const Net: React.FC<{ x: number; y: number; u: number; W: number; H: number; rects: R[]; start?: number; end?: number; diag?: number; dcol?: string; dw?: number; ant?: boolean; flag?: boolean; op?: number; ak?: number }> = ({
  x, y, u, W, H, rects, start = 0, end = INF, diag, dcol = GRN, dw = 8, ant = true, flag = true, op = 1, ak = 0.6,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = x, y1 = y + u * H, x2 = x + u * W, y2 = y;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const p = diag === undefined ? 0 : ease(f, diag, 34);
  return (
    <svg width={1920} height={1080} style={{ ...FULL, opacity: op * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {rects.map(([rx, ry, rw, rh, fill], i) => (
        <rect key={i} x={x + u * rx} y={y + u * (H - ry - rh)} width={u * rw} height={u * rh} fill={fill} stroke={EDGE} strokeWidth={3} strokeLinejoin="round" />
      ))}
      {diag !== undefined && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={dcol} strokeWidth={dw} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />}
      {ant && <Ant x={x1 + 26 * ak + 4} y={y1 - 14 * ak - 4} k={ak} />}
      {flag && <Flag x={x2} y={y2} k={ak} />}
    </svg>
  );
};
/** A bracket along a vertical or horizontal run. */
const Bracket: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; dir: 'l' | 'b' | 'r' | 't'; color?: string }> = ({ x1, y1, x2, y2, start, end = INF, dir, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = 16;
  const d = dir === 'l' ? `M${x1 + k},${y1} H${x1} V${y2} H${x2 + k}` : dir === 'r' ? `M${x1 - k},${y1} H${x1} V${y2} H${x2 - k}` : dir === 'b' ? `M${x1},${y1 - k} V${y1} H${x2} V${y2 - k}` : `M${x1},${y1 + k} V${y1} H${x2} V${y2 + k}`;
  return (
    <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Fade: React.FC<{ from?: number; to?: number; lo?: number; scale?: number; origin?: string; children: React.ReactNode }> = ({ from = 0, to = INF, lo = 0, scale = 1, origin = '50% 50%', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10);
  return <div style={{ position: 'absolute', inset: 0, opacity: o * (1 - (1 - lo) * ease(f, to, 10)), transform: `scale(${1 + (scale - 1) * ease(f, to, 14)})`, transformOrigin: origin }}>{children}</div>;
};

// ---------- cube figure: front + top faces, oblique (tf = 0) to flat net (tf = 1), edge 4 = 4u ----------
const FoldFig: React.FC<{ x0: number; y0: number; u: number; tf: (f: number) => number; start: number; end?: number; topAt?: number; diag?: number; lineFull?: boolean; ant?: boolean; flag?: boolean; ak?: number }> = ({
  x0, y0, u, tf, start, end = INF, topAt = start, diag, lineFull = false, ant = true, flag = true, ak = 0.8,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = tf(f);
  const s = (4 * u) / OB.L[0];
  const A: V2 = [x0, y0 + 8 * u];
  const FR: V2 = [x0 + 4 * u, y0 + 8 * u];
  const oFTL: V2 = [x0, y0 + 8 * u - OB.H[1] * -s];
  const oFTR: V2 = [x0 + 4 * u, oFTL[1]];
  const FTL = mix(oFTL, [x0, y0 + 4 * u], t);
  const FTR = mix(oFTR, [x0 + 4 * u, y0 + 4 * u], t);
  const TBL = mix([oFTL[0] + OB.D[0] * s, oFTL[1] + OB.D[1] * s], [x0, y0], t);
  const TBR = mix([oFTR[0] + OB.D[0] * s, oFTR[1] + OB.D[1] * s], [x0 + 4 * u, y0], t);
  const bend = mix(FTL, FTR, 0.5);
  const p = lineFull ? 1 : diag === undefined ? 0 : ease(f, diag, 34);
  const topO = ease(f, topAt, 10);
  return (
    <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <polygon points={pp([A, FR, FTR, FTL])} fill={FRONT} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
      {topO > 0 && <polygon points={pp([FTL, FTR, TBR, TBL])} fill={TOP} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" opacity={topO} />}
      {p > 0 && <path d={`M${A[0]},${A[1]} L${bend[0]},${bend[1]} L${TBR[0]},${TBR[1]}`} pathLength={1} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} />}
      {ant && <Ant x={A[0] + 24 * ak + 10} y={A[1] - 14 * ak - 6} k={ak} />}
      {flag && topO > 0.5 && <Flag x={TBR[0]} y={TBR[1]} k={ak} />}
    </svg>
  );
};

// ---------- the question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const PCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      An ant walks {mk(m2, 'on the outside')} of a cube with {mk(m1, 'edges of length 4')}. It goes from corner A to the opposite corner G. Let {mk(m4, 'd')} be the length of its shortest path. What is {mk(m4, 'd²')}?
    </div>
  );
};
const CHOICES = ['32', '48', '80', '128', '144'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : sinp(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ width: 54, height: 54, borderRadius: '50%', background: green ? '#fff' : VIO, color: green ? OK : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size - 8 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; l2: number }> = ({ x, y, w, sz, l2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Your turn! Every edge of this cube is <b>5</b>.
      <span style={{ opacity: ease(f, l2, 10) }}> An ant crawls on the outside to the opposite corner. For its <b>shortest path</b>, what is <b>d²</b>?</span>
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; w: number; h: number; c: string; from: number; to?: number }> = ({ x, y, w, h, c, from, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: c, opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }} />;
};
void Pill;

// ---------- intro ----------
const Intro: SceneComponent = () => (
  <>
    <BoxFig o={[560, 730]} s={1.1} flagPulse={[0, INF]} wiggle={[0, INF]} lk={64} />
    <Label x={1330} y={330} start={14} size={150} weight={900} color={AMB}>?</Label>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const k = ease(useCurrentFrame(), 0, 26);
  const pulses = [0.55, 0.62, 0.69, 0.76, 0.83].map((t) => lf(scene, 4, t - 0.35));
  const e = [0.2, 0.4, 0.6].map((t) => lf(scene, 1, t));
  return (
    <>
      <BoxFig o={[90 + 60 * (1 - k), 720]} s={1 - 0.05 * k} pulses={[[e[0]], [e[1]], [e[2]]]} letters={[lf(scene, 2, 0.35), lf(scene, 2, 0.75)]} wiggle={[lf(scene, 2), lf(scene, 3)]} flagPulse={[lf(scene, 2, 0.5), lf(scene, 3)]} />
      <PCard x={800} y={130} w={1080} sz={48} start={lf(scene, 1)} m1={lf(scene, 1, 0.8)} m2={lf(scene, 2, 0.2)} m4={lf(scene, 3, 0.2)} />
      <ChoiceRow x={800} y={640} size={48} start={lf(scene, 1)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = lf(scene, 0, 0.1);
  return (
    <>
      <BoxFig o={[200, 720]} glow={[g, g + 22, g + 44]} letters={[-20, -20]} flagPulse={[0, INF]} />
      <div style={{ position: 'absolute', left: 1000, top: 250, width: 860, display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, lf(scene, 0, 0.5), 10) }}>
        <svg width={150} height={150} viewBox="-70 -70 140 140"><NoDrill x={0} y={0} k={1.05} /></svg>
        <div style={{ fontSize: 50, fontWeight: 900, color: RED, lineHeight: 1.15 }}>no shortcut through the middle</div>
      </div>
      <Chip x={1000} y={470} start={lf(scene, 1, 0.45)} color={VIO} size={56}>goal: d² = d × d</Chip>
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    {variant ? <VCard x={60} y={140} w={1180} sz={48} l2={0} /> : <PCard w={1180} sz={48} y={140} />}
    {!variant && <ChoiceRow x={60} y={445} size={48} />}
    {variant ? <BoxFig o={[820, 780]} s={0.65} v={OBV} labels={['5', '5', '5']} /> : <BoxFig o={[1045, 760]} s={0.55} lk={46} letters={[-20, -20]} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: unfold ----------
const NX = 1100, NY = 100, NU = 80; // the to-scale net: 320 x 640 px
const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const o: V2 = [100, 780], s = 0.8;
  const fs = lf(scene, 2, 0.35);
  const fold = (ff: number) => ease(ff, fs, 70);
  const q = (t: number) => lf(scene, 1, t);
  return (
    <>
      <BoxFig o={o} s={s} start={0} op={1 - 0.55 * ease(f, L3, 20)} end={L4 + 12} labels={null}
        flash={[q(0.10), q(0.20), q(0.40)]} glow={[q(0.10), q(0.5), q(0.30)]} glowHold letters={[-20, -20]} />
      <Chip x={420} y={170} center start={lf(scene, 0, 0.55)} end={L2} color={VIO} size={56}>flatten it</Chip>
      <Chip x={420} y={170} center start={q(0.7)} end={L4} color={GRN} soft size={52}>2 faces: front + top</Chip>
      <Label x={420} y={140} start={q(0.2)} end={q(0.55)} size={48} color={MET}>A touches 3 faces</Label>
      <Label x={420} y={205} start={q(0.42)} end={q(0.7)} size={48} color={AMB}>G touches 3 other faces</Label>
      <FoldFig x0={NX} y0={NY} u={NU} tf={fold} start={L3} topAt={L3 + 4} diag={lf(scene, 4, 0.55)} />
      <Label x={800} y={330} start={lf(scene, 2, 0.45)} end={L4} size={52} color={VIO}>like opening a lid</Label>
      <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NY + 640} dir="l" start={lf(scene, 3, 0.45)} />
      <EqSplit x={NX - 230} y={NY + 280} center parts={[[T`4 + 4`, lf(scene, 3, 0.5)], [T`= 8`, lf(scene, 3, 0.7)]]} lastColor={GRN} />
      <Bracket x1={NX} y1={NY + 660} x2={NX + 320} y2={NY + 660} dir="b" start={lf(scene, 3, 0.2)} />
      <Label x={NX + 160} y={NY + 667} start={lf(scene, 3, 0.2)} size={56} weight={900}>4</Label>
    </>
  );
};

const Pyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => lf(scene, i, t);
  const ns = [[FRONT, TOP], [END, TOP], [FRONT, END]];
  return (
    <>
      <ChoiceRow x={60} y={120} size={46} greenAt={l(4, 0.05)} />
      <Chime start={lineEnd(scene, 4)} />
      <Net x={NX} y={NY} u={NU} W={4} H={8} rects={[[0, 0, 4, 4, FRONT], [0, 4, 4, 4, TOP]]} diag={-100} />
      <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NY + 640} dir="l" start={0} />
      <Label x={NX - 80} y={NY + 290} start={0} size={56} weight={900}>8</Label>
      <Bracket x1={NX} y1={NY + 660} x2={NX + 320} y2={NY + 660} dir="b" start={0} />
      <Label x={NX + 160} y={NY + 667} start={0} size={56} weight={900}>4</Label>
      <EqSplit x={60} y={235} parts={[[T`d^2 = 4^2 + 8^2`, l(2, 0.45)]]} />
      <EqSplit x={60} y={325} parts={[[T`= 16 + 64`, l(3, 0.15)]]} />
      <EqSplit x={60} y={415} parts={[[T`= 80`, l(4, 0.05)]]} lastColor={OK} size={72} />
      {ns.map(([a, b], i) => (
        <Net key={i} x={60 + 140 * i} y={540} u={22} W={4} H={8} rects={[[0, 0, 4, 4, a], [0, 4, 4, 4, b]]} diag={l(0, 0.2 + 0.25 * i)} dcol={MET} dw={5} ant={false} flag={false} start={l(0, 0.2 + 0.25 * i)} />
      ))}
      <Label x={230} y={735} start={l(0, 0.3)} end={l(2)} size={48} weight={900} color={MET}>all 4 × 8</Label>
      {/* front, right, top unfold into an L; G = (8, 4), so a 3-face trip must bend */}
      <Net x={520} y={540} u={22} W={8} H={8} rects={[[0, 0, 4, 4, FRONT], [4, 0, 4, 4, END], [4, 4, 4, 4, TOP]]} ant={false} flag={false} start={l(1, 0.2)} end={l(2)} />
      <Path pts={([[0, 0], [6, 4], [7, 5], [8, 4]] as V2[]).map(([a, b]): V2 => [520 + 22 * a, 716 - 22 * b])} start={l(1, 0.4)} color={RED} w={5} end={l(2)} />
      <Label x={608} y={735} start={l(1, 0.5)} end={l(2)} size={48} weight={900} color={RED}>longer</Label>
      <Chip x={1450} y={430} start={l(5, 0.5)} color={OK} size={48}>✓ goal: d²</Chip>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => lf(scene, i, t);
  const o: V2 = [100, 790], s = 0.7;
  const P = (a: number, b: number, c: number) => pt(o, s, OB, a, b, c);
  const cx = NX + 160, cy = NY + 320;
  const tri = (pts: V2[], c: string, from: number) => <polygon points={pp(pts)} fill={c} fillOpacity={0.4 * ease(f, from, 12)} stroke={c} strokeWidth={5} strokeOpacity={ease(f, from, 12)} strokeLinejoin="round" />;
  const gone = l(8);
  return (
    <>
      <Net x={NX} y={NY} u={NU} W={4} H={8} rects={[[0, 0, 4, 4, FRONT], [0, 4, 4, 4, TOP]]} diag={-100} />
      <svg width={1920} height={1080} style={FULL}>
        {f >= l(0, 0.4) && f < l(4) && <line x1={NX} y1={cy} x2={NX + 320} y2={cy} stroke={AMB} strokeWidth={10 + 5 * Math.sin(f / 4)} strokeLinecap="round" opacity={ease(f, l(0, 0.4), 8)} />}
        {f >= l(2, 0.4) && <circle cx={cx} cy={cy} r={14} fill={AMB} stroke="#fff" strokeWidth={3} opacity={ease(f, l(2, 0.4), 8)} />}
        {tri([[NX, NY + 640], [cx, NY + 640], [cx, cy]], GRN, l(4, 0.5))}
        {tri([[cx, cy], [NX + 320, cy], [NX + 320, NY]], AMB, l(4, 0.75))}
      </svg>
      <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NY + 640} dir="l" start={l(1, 0.3)} />
      <Label x={NX - 80} y={NY + 290} start={l(1, 0.3)} size={56} weight={900}>8</Label>
      <Bracket x1={NX} y1={NY + 660} x2={NX + 320} y2={NY + 660} dir="b" start={l(1, 0.6)} />
      <Label x={NX + 160} y={NY + 667} start={l(1, 0.6)} size={56} weight={900}>4</Label>
      <Label x={1650} y={400} start={l(2, 0.3)} size={48} color={AMB} weight={900}>halfway up: 4</Label>
      <Label x={1650} y={460} start={l(2, 0.55)} size={48} color={AMB} weight={900}>halfway across: 2</Label>
      <Chip x={1650} y={540} center start={l(3, 0.3)} color={AMB} size={48}>the midpoint!</Chip>
      <Label x={NX + 82} y={NY + 575} start={l(4, 0.5)} size={48} weight={900}>2</Label>
      <Label x={NX + 205} y={NY + 450} start={l(4, 0.55)} size={48} weight={900}>4</Label>
      <Label x={NX + 245} y={NY + 262} start={l(4, 0.8)} size={48} weight={900}>2</Label>
      <Label x={NX + 288} y={NY + 130} start={l(4, 0.85)} size={48} weight={900}>4</Label>
      <Fade from={l(3, 0.5)} to={gone}>
        <BoxFig o={o} s={s} labels={null} dot={l(3, 0.8)} start={0} />
        <Path pts={[P(0, 0, 0), P(0.5, 1, 0), P(1, 1, 1)]} start={l(3, 0.65)} dur={24} color={GRN} w={8} />
      </Fade>
      <EqSplit x={60} y={130} parts={[[T`2^2 + 4^2`, l(5, 0.15)], [T`= 4 + 16`, l(5, 0.4)], [T`= 20`, l(5, 0.75)]]} lastColor={GRN} />
      <Chip x={60} y={225} start={l(5, 0.85)} color={VIO} soft size={48}>piece² = 20</Chip>
      <Label x={1480} y={170} start={l(6, 0.1)} size={44} color={MET} weight={900} center={false}>one piece</Label>
      <div style={{ position: 'absolute', left: 1480, top: 230, width: 70, height: 70, background: GRN, borderRadius: 8, opacity: ease(f, l(6, 0.1), 8) }} />
      <Label x={1600} y={240} start={l(6, 0.3)} size={52} weight={900} color={VIO} center={false}>×2</Label>
      <Fade from={l(6, 0.45)}>
        <div style={{ position: 'absolute', left: 1690, top: 160, width: 140, height: 140, background: '#fff', border: `5px solid ${VIO}`, borderRadius: 8, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 1757, top: 160, width: 6, height: 140, background: VIO }} />
        <div style={{ position: 'absolute', left: 1690, top: 227, width: 140, height: 6, background: VIO }} />
      </Fade>
      <Label x={1760} y={315} start={l(6, 0.75)} size={56} color={VIO} weight={900}>× 4</Label>
      <EqSplit x={60} y={320} parts={[[T`4 \times 20`, l(7, 0.3)], [T`= 80`, l(7, 0.6)]]} lastColor={OK} />
      <Chip x={600} y={750} center start={l(8, 0.55)} color={VIO} size={48}>Where does it cross the edge?</Chip>
    </>
  );
};

// ---------- traps ----------
const TX = 1000, TW = 880;
const TrapCard: React.FC<{ y: number; h: number; on: number; off: number; head: string; children: React.ReactNode }> = ({ y, h, on, off, head, children }) => {
  const f = useCurrentFrame();
  const o = f < on ? 0 : f < off ? 1 : 0.4;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o * ease(f, on, 10) }}>
      <Card x={TX} y={y} w={TW} h={h} start={on} color={RED} />
      <div style={{ position: 'absolute', left: TX + 24, top: y + 8, fontSize: 52, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const l = (i: number, t = 0) => lf(scene, i, t);
  const o: V2 = [100, 720], s = 0.8;
  const P = (a: number, b: number, c: number) => pt(o, s, OB, a, b, c);
  const e = L(5);
  return (
    <>
      <BoxFig o={o} s={s} labels={null} letters={[-20, -20]} />
      <Path pts={[P(0, 0, 0), P(1, 1, 0)]} start={l(0, 0.45)} dur={26} color={RED} w={10} end={L(1)} />
      <Path pts={[P(0, 0, 0), P(1, 1, 1)]} start={l(1, 0.4)} dur={26} color={RED} w={8} dash="0.028 0.02" end={L(3)} />
      <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(useCurrentFrame(), l(2, 0.1), 10) * (1 - ease(useCurrentFrame(), L(3) - 7, 7)) }}>
        <NoDrill x={320} y={230} k={1.4} />
      </svg>
      <Chip x={560} y={215} start={l(2, 0.4)} end={L(3)} color={RED} size={48}>✗ outside only</Chip>
      <Path pts={[P(0, 0, 0), P(0, 1, 0)]} start={l(5, 0.45)} dur={14} color={RED} w={11} />
      <Path pts={[P(0, 1, 0), P(0, 1, 1)]} start={l(5, 0.6)} dur={14} color={RED} w={11} />
      <Path pts={[P(0, 1, 1), P(1, 1, 1)]} start={l(5, 0.75)} dur={14} color={RED} w={11} />
      <TrapCard y={112} h={160} on={L(0) + 6} off={L(1)} head="A  32">
        <Label x={TX + 300} y={112 + 8} start={l(0, 0.3)} size={48} color={RED} center={false}>one face only</Label>
        <EqSplit x={TX + 24} y={112 + 66} size={50} parts={[[T`4^2 + 4^2`, l(0, 0.5)], [T`= 16 + 16 = 32`, l(0, 0.65)]]} />
      </TrapCard>
      <TrapCard y={280} h={160} on={L(1) + 6} off={L(2)} head="B  48">
        <Label x={TX + 300} y={280 + 8} start={l(1, 0.2)} size={48} color={RED} center={false}>through the middle</Label>
        <EqSplit x={TX + 24} y={280 + 66} size={50} parts={[[T`16 + 16 + 16`, l(1, 0.4)], [T`= 48`, l(1, 0.6)]]} />
      </TrapCard>
      <TrapCard y={448} h={190} on={L(3) + 6} off={L(5)} head="D  128">
        <Label x={TX + 330} y={448 + 8} start={l(3, 0.3)} size={48} color={RED} center={false}>an 8 × 8 square</Label>
        <EqSplit x={TX + 24} y={448 + 74} parts={[[T`8^2 + 8^2`, l(3, 0.45)], [T`= 128`, l(3, 0.7)]]} />
        <Net x={TX + 700} y={448 + 60} u={14} W={8} H={8} rects={[[0, 0, 8, 8, '#fde8e8']]} diag={l(3, 0.55)} dcol={RED} dw={5} ant={false} flag={false} start={l(3, 0.5)} end={L(4)} />
        <Net x={TX + 700} y={448 + 60} u={14} W={4} H={8} rects={[[0, 0, 4, 4, FRONT], [0, 4, 4, 4, TOP]]} diag={l(4, 0.3)} dcol={GRN} dw={5} ant={false} flag={false} start={L(4)} />
      </TrapCard>
      <TrapCard y={646} h={160} on={e + 6} off={INF} head="E  144">
        <Label x={TX + 340} y={646 + 8} start={l(5, 0.3)} size={48} color={RED} center={false}>along 3 edges</Label>
        <EqSplit x={TX + 24} y={646 + 66} size={50} parts={[[T`(4 + 4 + 4)^2`, l(5, 0.55)], [T`= 12^2 = 144`, l(5, 0.8)]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <BoxFig o={[100, 740]} s={1.1} v={OBV} labels={['5', '5', '5']} labelAt={[lf(scene, 0, 0.3), lf(scene, 0, 0.5), lf(scene, 0, 0.7)]} flagPulse={[at(scene, 1), INF]} wiggle={[at(scene, 1), INF]} />
      <VCard x={960} y={190} w={920} sz={48} l2={at(scene, 1)} />
      <Chip x={960} y={640} start={at(scene, 1, 0.6)} color={VIO} size={64}>d² = ?</Chip>
    </>
  );
};

// ---------- variant answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => lf(scene, i, t);
  const vx = 1100, vy = 130, vu = 60;
  return (
    <>
      <Chime start={lineEnd(scene, 2)} />
      <Net x={vx} y={vy} u={vu} W={5} H={10} rects={[[0, 0, 5, 5, FRONT], [0, 5, 5, 5, TOP]]} start={l(0, 0.1)} diag={l(1, 0.1)} />
      <Bracket x1={vx - 30} y1={vy} x2={vx - 30} y2={vy + 600} dir="l" start={l(0, 0.6)} />
      <Label x={vx - 80} y={vy + 270} start={l(0, 0.8)} size={56} weight={900}>10</Label>
      <Bracket x1={vx} y1={vy + 630} x2={vx + 300} y2={vy + 630} dir="b" start={l(0, 0.35)} />
      <Label x={vx + 150} y={vy + 645} start={l(0, 0.35)} size={56} weight={900}>5</Label>
      <EqSplit x={60} y={130} parts={[[T`5 + 5`, l(0, 0.7)], [T`= 10`, l(0, 0.85)]]} lastColor={GRN} />
      <EqSplit x={60} y={235} parts={[[T`5^2 + 10^2`, l(1, 0.2)], [T`= 25 + 100`, l(1, 0.65)]]} />
      <EqSplit x={60} y={335} parts={[[T`= 125`, l(2, 0.15)]]} lastColor={OK} size={72} />
      <EqSplit x={60} y={470} parts={[[T`80 = 5 \times 16`, l(3, 0.35)]]} size={56} />
      <EqSplit x={60} y={560} parts={[[T`125 = 5 \times 25`, l(3, 0.7)]]} size={56} />
      <Chip x={60} y={680} start={l(4, 0.4)} color={GRN} size={56}>d² = 5 × (edge)²</Chip>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => lf(scene, i, t);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const loop = (ff: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * ff) / 110);
  return (
    <>
      <Fade to={L2 - 4} lo={0}>
        <div style={{ position: 'absolute', left: 100, top: 220, width: 840, background: '#fff', borderRadius: 28, padding: '20px 36px', boxSizing: 'border-box', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Path on a box? <span style={{ color: VIO }}>Unfold</span> the faces flat. The shortest path is a <span style={{ color: OK }}>straight line</span>.
        </div>
      </Fade>
      <FoldFig x0={1300} y0={170} u={40} tf={loop} start={l(0, 0.1)} end={L2 - 4} lineFull ak={0.55} />
      <Fade from={L2} to={L3 + 400}>
        <div style={{ position: 'absolute', left: 100, top: 220, width: 840, background: '#fff', borderRadius: 28, padding: '20px 36px', boxSizing: 'border-box', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          On a cube, two faces make <span style={{ color: OK }}>1 edge</span> wide and <span style={{ color: VIO }}>2 edges</span> long.
        </div>
      </Fade>
      <Net x={1300} y={170} u={40} W={4} H={8} rects={[[0, 0, 4, 4, FRONT], [0, 4, 4, 4, TOP]]} start={L2} end={L3 + 400} diag={L2 + 20} ak={0.55} />
      <Label x={1380} y={510} start={l(1, 0.5)} size={52} weight={900} color={OK}>1 edge</Label>
      <Label x={1180} y={320} start={l(1, 0.75)} size={52} weight={900} color={VIO}>2 edges</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy unfolding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-unfold': Unfold,
  'sol1-pyth': Pyth,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale cube with the ant at A and the flag at G. No path, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['A to G.', <span key="u" style={{ color: RED }}>Shortest?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(-72px, -54px) scale(0.54)', transformOrigin: '0 0' }}>
        <BoxFig o={[300, 800]} start={-20} labelAt={[-20, -20, -20]} letters={[-20, -20]} lk={76} ls={110} ik={1.3} flagPulse={[0, 0]} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void GRN;
void Tex;
void Mark;
