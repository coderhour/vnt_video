import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ant-box-2-4-8';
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

/** Frame at fraction t (0..1) of line i in a scene. */
const q = (s: Scene, i: number, t: number) => at(s, i, t);
/** Frame near the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => at(s, i, 0.93);

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

// ---------- building blocks ----------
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
const OB: BV = { L: [500, 0], H: [0, -120], D: [200, -80] }; // 8 long, 2 high, 4 deep (checked in verify.py)
const OBV: BV = { L: [540, 0], H: [0, -300], D: [300, -100] }; // variant 9 long, 5 high, 7 deep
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
  wiggle?: [number, number]; flagPulse?: [number, number]; ant?: boolean; flag?: boolean; bottom?: number; lk?: number; ik?: number; bottomEnd?: number;
};
const BoxFig: React.FC<BoxProps> = ({
  o, s = 1, v = OB, start = 0, end = INF, op = 1, labels = ['8', '2', '4'], labelAt = [0, 0, 0], pulses = [[], [], []],
  glow = [], glowHold = false, edgeGlow, edgeGlowEnd = INF, wiggle, flagPulse, ant = true, flag = true, bottom, bottomEnd = INF, lk = 54, ik = 1,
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
        {ant && <Ant x={A[0] + 36} y={A[1] - 22} k={ik * Math.max(0.6, Math.min(1, s + 0.2))} rot={wig} />}
        {flag && <Flag x={B[0]} y={B[1]} k={ik * Math.max(0.6, Math.min(1, s + 0.2))} pulse={fp} />}
      </svg>
      {labels && lab(0, labels[0], m1[0], m1[1] + 52, false)}
      {labels && lab(1, labels[1], m2[0] - 24, m2[1] + 8, true)}
      {labels && lab(2, labels[2], m3[0] - 14, m3[1] - 30, true)}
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

/** Front (8 x 2) + top (8 x 4) faces: tf(f) = 0 oblique (as on the box) ... 1 flat net (8 x 6; 80 px per unit when u = 80). */
const FoldFig: React.FC<{ x0: number; y0: number; u: number; tf: (f: number) => number; start: number; end?: number; topAt?: number; diag?: number; lineFull?: boolean; ant?: boolean; flag?: boolean; op?: number; bendDot?: number; ak?: number }> = ({
  x0, y0, u, tf, start, end = INF, topAt = start, diag, lineFull = false, ant = true, flag = true, op = 1, bendDot, ak = 0.8,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = tf(f);
  const s = (8 * u) / 500;
  const A: V2 = [x0, y0 + 6 * u];
  const FR: V2 = [x0 + 8 * u, y0 + 6 * u];
  const oFTL: V2 = [x0, y0 + 6 * u - 120 * s];
  const oFTR: V2 = [x0 + 8 * u, y0 + 6 * u - 120 * s];
  const FTL = mix(oFTL, [x0, y0 + 4 * u], t);
  const FTR = mix(oFTR, [x0 + 8 * u, y0 + 4 * u], t);
  const TBL = mix([oFTL[0] + 200 * s, oFTL[1] - 80 * s], [x0, y0], t);
  const TBR = mix([oFTR[0] + 200 * s, oFTR[1] - 80 * s], [x0 + 8 * u, y0], t);
  const bend = mix(FTL, FTR, 1 / 3);
  const p = lineFull ? 1 : diag === undefined ? 0 : ease(f, diag, 34);
  const topO = ease(f, topAt, 10);
  return (
    <svg width={1920} height={1080} style={{ ...FULL, opacity: op * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <polygon points={pp([A, FR, FTR, FTL])} fill={FRONT} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
      {topO > 0 && <polygon points={pp([FTL, FTR, TBR, TBL])} fill={TOP} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" opacity={topO} />}
      {p > 0 && <path d={`M${A[0]},${A[1]} L${bend[0]},${bend[1]} L${TBR[0]},${TBR[1]}`} pathLength={1} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} />}
      {bendDot !== undefined && f >= bendDot && <circle cx={bend[0]} cy={bend[1]} r={12} fill={AMB} stroke="#fff" strokeWidth={3} opacity={ease(f, bendDot, 8)} />}
      {ant && <Ant x={A[0] + 24 * ak + 10} y={A[1] - 14 * ak - 6} k={ak} />}
      {flag && topO > 0.5 && <Flag x={TBR[0]} y={TBR[1]} k={ak} />}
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

// ---------- the question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const PCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      A closed box is {mk(m1, '2 by 4 by 8')} inches. An ant walks {mk(m2, 'on the outside')} of the box from one corner to the opposite corner, the {mk(m3, 'one farthest from it')}. What is the length of the {mk(m4, 'shortest')} such path, in inches?
    </div>
  );
};
const CHOICES = ['8', '10', '12', '14', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : sinp(f, pulses[i]);
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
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
      Your turn! A closed box is <b>9 by 7 by 5</b>.
      <span style={{ opacity: ease(f, l2, 10) }}> An ant crawls on the outside from one corner to the farthest corner. How long is its <b>shortest path</b>?</span>
    </div>
  );
};

/** A numbered tile (a side length). */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; n: string; color: string; start: number; size?: number; ring?: number; end?: number }> = ({ x, y, w = 130, h = 100, n, color, start, size = 64, ring, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${Math.min(1.08, p)})`, opacity: 1 - ease(f, end - 7, 7),
      boxShadow: ring !== undefined && f >= ring ? `0 0 0 6px ${OK}, 0 0 24px ${OK}` : '0 4px 12px rgba(30,40,80,0.18)' }}>{n}</div>
  );
};
const Hole: React.FC = () => <span style={{ display: 'inline-block', width: 58, height: 58, border: `5px dashed ${VIO}`, borderRadius: 12, background: '#fff', verticalAlign: 'middle' }} />;
const TC2 = AMB;
const TC4 = '#3c83f6';
const TC8 = VIO;
const TCOL: Record<string, string> = { '2': TC2, '4': TC4, '8': TC8, '5': AMB, '7': '#3c83f6', '9': VIO };
const TS = (n: string, w = 84, h = 70, size = 48) => (
  <span style={{ display: 'inline-flex', width: w, height: h, alignItems: 'center', justifyContent: 'center', borderRadius: 16, background: TCOL[n], color: '#fff', fontSize: size, fontWeight: 900 }}>{n}</span>
);


// ---------- intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const A = pt([200, 720], 1.2, OB, 0, 0, 0);
  return (
    <>
      <BoxFig o={[200, 720]} s={1.2} flagPulse={[0, INF]} wiggle={[0, INF]} />
      <svg width={1920} height={1080} style={FULL}>
        {[-2, 10, 22].map((dy, j) => {
          const w = 30 + 22 * Math.abs(Math.sin(f / 3 + j * 1.7));
          return <line key={j} x1={A[0] - 14 - 8 * j} y1={A[1] - 22 + dy} x2={A[0] - 14 - 8 * j - w} y2={A[1] - 22 + dy} stroke={MET} strokeWidth={6} strokeLinecap="round" />;
        })}
      </svg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  return (
    <>
      <BoxFig o={[100 + 100 * (1 - k), 700 + 20 * (1 - k)]} s={1 - 0.2 * (1 - k)} pulses={[[q(scene, 1, 0.9)], [q(scene, 1, 0.62)], [q(scene, 1, 0.78)]]} wiggle={[at(scene, 2), at(scene, 3)]} flagPulse={[q(scene, 2, 0.55), at(scene, 3)]} />
      <PCard x={1000} y={130} w={880} sz={48} m1={q(scene, 1, 0.6)} m2={q(scene, 2, 0.25)} m3={q(scene, 2, 0.6)} m4={q(scene, 3, 0.45)} />
      <ChoiceRow x={1000} y={680} size={48} pulses={[0.12, 0.32, 0.47, 0.64, 0.86].map((t) => q(scene, 4, t))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = q(scene, 0, 0.3), s2 = q(scene, 0, 0.65), g = q(scene, 1, 0.35);
  return (
    <>
      <BoxFig o={[220, 690]} s={1.2} glow={[g, g + 22, g + 44]} flagPulse={[s2, s2 + 70]} />
      <Chip x={170} y={750} start={s1} color={GRN} size={48} center>start</Chip>
      <Chip x={1060} y={290} start={s2} color={AMB} size={48} center>far corner</Chip>
      <Chip x={1590} y={470} start={g} color={VIO} size={48} center soft>outside faces only</Chip>
      <div style={{ position: 'absolute', left: 1330, top: 570, width: 540, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, q(scene, 1, 0.65), 10) }}>
        <svg width={130} height={130} viewBox="-70 -70 140 140"><NoDrill x={0} y={0} k={0.95} /></svg>
        <div style={{ fontSize: 48, fontWeight: 900, color: RED, lineHeight: 1.15 }}>no shortcut through the middle</div>
      </div>
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    {variant ? <VCard x={60} y={140} w={1180} sz={48} l2={0} /> : <PCard w={1180} sz={48} y={140} />}
    {!variant && <ChoiceRow x={60} y={455} size={48} />}
    {variant ? <BoxFig o={[170, 770]} s={0.5} v={OBV} labels={['9', '5', '7']} /> : <BoxFig o={[120, 740]} s={0.6} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: unfold ----------
const NX = 900, NY = 230, NU = 80; // the to-scale net: 640 x 480 px
const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const o: V2 = [130, 760], s = 0.7;
  const A = pt(o, s, OB, 0, 0, 0), B = pt(o, s, OB, 1, 1, 1);
  const qq = pt(o, s, OB, 0.5, 2.2, 0.5);
  const qm = pt(o, s, OB, 0.5, 1.45, 0.5);
  const fs = q(scene, 2, 0.2);
  const fold = (ff: number) => ease(ff, fs, 70);
  return (
    <>
      <BoxFig o={o} s={s} op={1 - 0.55 * ease(f, L3, 20)} end={L4 + 12} glow={[q(scene, 1, 0.6), q(scene, 1, 0.83)]} glowHold edgeGlow={q(scene, 1, 0.45)} edgeGlowEnd={L3} />
      <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(f, 10, 12) * (1 - ease(f, L2 - 20, 10)) }}>
        <path d={`M${A[0]},${A[1]} Q${qq[0]},${qq[1]} ${B[0]},${B[1]}`} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
        <text x={qm[0]} y={qm[1] - 12} fontSize={90} fontWeight={900} fill={AMB} textAnchor="middle">?</text>
      </svg>
      <Chip x={300} y={420} center start={q(scene, 0, 0.6)} end={L2} color={VIO} size={56}>flatten it</Chip>
      <Chip x={300} y={470} center start={q(scene, 1, 0.3)} end={L4} color={GRN} soft size={48}>2 faces</Chip>
      <FoldFig x0={NX} y0={NY} u={NU} tf={fold} start={L3} topAt={L3 + 4} diag={q(scene, 4, 0.5)} />
      <Label x={NX + 320} y={150} start={q(scene, 2, 0.15)} end={L4} size={52} color={VIO}>like opening a lid</Label>
      <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NY + 6 * NU} dir="l" start={q(scene, 3, 0.3)} />
      <EqSplit x={640} y={NY + 175} center parts={[[T`2 + 4`, q(scene, 3, 0.3)], [T`= 6`, q(scene, 3, 0.58)]]} lastColor={GRN} />
      <Bracket x1={NX} y1={NY + 6 * NU + 30} x2={NX + 8 * NU} y2={NY + 6 * NU + 30} dir="b" start={q(scene, 3, 0.8)} />
      <Label x={NX + 4 * NU} y={NY + 6 * NU + 45} start={q(scene, 3, 0.8)} size={56} weight={900}>8</Label>
      <Label x={NX + 4 * NU} y={NY + 5 * NU - 28} start={q(scene, 3, 0.3)} size={56} weight={900}>2</Label>
      <Label x={NX + 4 * NU} y={NY + 2 * NU - 28} start={q(scene, 3, 0.45)} size={56} weight={900}>4</Label>
    </>
  );
};

const Pyth: SceneComponent = ({ scene }) => {
  const fb = q(scene, 3, 0.12);
  const tf = (ff: number) => 1 - ease(ff, fb, 46);
  return (
    <>
      <Fade from={fb + 40}>
        <BoxFig o={[NX, NY + 6 * NU]} s={(8 * NU) / 500} v={OB} labels={null} ant={false} flag={false} start={fb + 40} />
      </Fade>
      <FoldFig x0={NX} y0={NY} u={NU} tf={tf} start={0} lineFull topAt={0} bendDot={fb + 52} />
      <Fade to={fb - 4}>
        <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NY + 6 * NU} dir="l" start={0} />
        <Bracket x1={NX} y1={NY + 6 * NU + 30} x2={NX + 8 * NU} y2={NY + 6 * NU + 30} dir="b" start={0} />
        <Label x={NX - 80} y={NY + 205} start={0} size={56} weight={900}>6</Label>
        <Label x={NX + 4 * NU} y={NY + 6 * NU + 45} start={0} size={56} weight={900}>8</Label>
      </Fade>
      <EqSplit x={60} y={250} parts={[[T`6^2 + 8^2`, q(scene, 0, 0.3)], [T`= 36 + 64`, q(scene, 0, 0.72)]]} />
      <EqSplit x={60} y={350} parts={[[T`= 100`, q(scene, 1, 0.1)]]} lastColor={GRN} />
      <EqSplit x={60} y={450} parts={[[T`? \times ? = 100`, q(scene, 1, 0.5)]]} end={at(scene, 2)} />
      <EqSplit x={60} y={450} parts={[[T`10 \times 10 = 100`, q(scene, 2, 0.04)]]} lastColor={GRN} />
      <Chip x={1230} y={425} center start={q(scene, 2, 0.04)} end={fb - 4} color={OK} size={72}>10</Chip>
      <Label x={1422} y={440} start={q(scene, 2, 0.5)} end={fb - 4} size={48} color={OK}>this route</Label>
      <Chime start={lineEnd(scene, 2)} />
      <Label x={NX + 320} y={NY - 70} start={fb + 52} size={48} color={AMB} weight={900}>bends over the edge</Label>
    </>
  );
};

// ---------- solution 1: the other unfoldings (to scale, 40 px per unit) ----------
const CY = 215, CH = 330, NU2 = 40;
const Others: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const sum = (x: number, tex: string, from: number) => <EqSplit x={x} y={CY + 6} parts={[[tex, from]]} size={48} />;
  return (
    <>
      <ChoiceRow x={60} y={115} size={48} greenAt={q(scene, 4, 0.75)} />
      <Chime start={lineEnd(scene, 4)} />
      {/* card 1: front + top = 8 x 6 */}
      <Card x={60} y={CY} w={380} h={CH} start={0} color={C.line} />
      <Card x={60} y={CY} w={380} h={CH} start={q(scene, 4, 0.3)} color={OK} />
      <Net x={80} y={CY + 75} u={NU2} W={8} H={6} rects={[[0, 0, 8, 2, FRONT], [0, 2, 8, 4, TOP]]} diag={4} ak={0.4} />
      {sum(80, T`2 + 4 = 6`, 0)}
      <EqSplit x={60} y={CY + CH + 20} parts={[[T`6^2 + 8^2 = 100`, 0]]} size={48} lastColor={OK} />
      {/* card 2: left end face + top face = 10 x 4 */}
      <Fade from={q(scene, 0, 0.42)} to={q(scene, 4, 0.2)} lo={0.35}>
        <Card x={470} y={CY} w={480} h={CH} start={0} color={C.line} />
        <Net x={490} y={CY + 140} u={NU2} W={10} H={4} rects={[[0, 0, 2, 4, END], [2, 0, 8, 4, TOP]]} diag={q(scene, 0, 0.8)} dcol={MET} ak={0.4} />
        <EqSplit x={490} y={CY + 6} parts={[[T`2 + 8 = 10`, q(scene, 0, 0.45)]]} size={48} />
        <EqSplit x={470} y={CY + CH + 20} parts={[[T`10^2 + 4^2`, q(scene, 1, 0.1)], [T`= 100 + 16`, q(scene, 1, 0.45)], [T`= 116`, q(scene, 1, 0.8)]]} size={48} />
      </Fade>
      {/* card 3: front face + right end face = 12 x 2 */}
      <Fade from={q(scene, 2, 0.12)} to={q(scene, 4, 0.2)} lo={0.35}>
        <Card x={980} y={CY} w={560} h={CH} start={0} color={C.line} />
        <Net x={1000} y={CY + 190} u={NU2} W={12} H={2} rects={[[0, 0, 8, 2, FRONT], [8, 0, 4, 2, END]]} diag={q(scene, 2, 0.3)} dcol={MET} ak={0.4} />
        <EqSplit x={1000} y={CY + 6} parts={[[T`4 + 8 = 12`, q(scene, 2, 0.15)]]} size={48} />
        <EqSplit x={980} y={CY + CH + 95} parts={[[T`12^2 + 2^2`, q(scene, 2, 0.55)], [T`= 148`, q(scene, 2, 0.82)]]} size={48} />
      </Fade>
      <Chip x={760} y={730} center start={q(scene, 3, 0.45)} end={L5} color={AMB} size={48}>3 shapes, each twice</Chip>
      <EqSplit x={60} y={730} parts={[[T`100 < 116 < 148`, q(scene, 4, 0.15)]]} size={64} lastColor={OK} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L7 = at(scene, 6);
  const [t2, t4, t8] = [0.6, 0.77, 0.9].map((t) => q(scene, 0, t));
  const snap = ease(f, q(scene, 6, 0.1), 20);
  const X2 = 760, X4 = 930 + (892 - 930) * snap, X8 = 1100 + (1180 - 1100) * snap;
  const ringAt = q(scene, 6, 0.15);
  const bars = [[16, q(scene, 4, 0.5), 470], [32, q(scene, 5, 0.27), 560], [64, q(scene, 5, 0.52), 650]] as const;
  const rowTiles = [['2', '4'], ['2', '8'], ['4', '8']];
  const rowStart = [q(scene, 4, 0.05), q(scene, 5, 0.12), q(scene, 5, 0.38)];
  const U = 60, X0 = 1330, Y0 = 230, gone = at(scene, 4);
  const blk = (x: number, y: number, w: number, h: number, c: string, from: number, label: string) => (
    <Fade from={from} to={gone}>
      <div style={{ position: 'absolute', left: X0 + x * U, top: Y0 + y * U, width: w * U, height: h * U, background: c, border: '4px solid #fff', borderRadius: 10, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
    </Fade>
  );
  return (
    <>
      <Tile x={X2} y={130} n="2" color={TC2} start={t2} ring={ringAt} />
      <Tile x={X4} y={130} n="4" color={TC4} start={t4} ring={ringAt} />
      <Tile x={X8} y={130} n="8" color={TC8} start={t8} />
      <Chip x={1330} y={140} start={q(scene, 0, 0.5)} end={at(scene, 1)} color={GRN} soft size={48}>3 sides</Chip>
      <Fade from={q(scene, 3, 0.25)} to={gone}>
        <div style={{ position: 'absolute', left: X0 - 4, top: Y0 - 4, width: 6 * U + 8, height: 6 * U + 8, border: `4px solid ${MET}`, borderRadius: 12, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: X0, top: Y0 + 6 * U + 8, width: 6 * U, textAlign: 'center', fontSize: 48, fontWeight: 900, color: MET }}>6 × 6</div>
      </Fade>
      {blk(0, 0, 4, 4, TC4, q(scene, 3, 0.55), '4×4')}
      {blk(4, 4, 2, 2, TC2, q(scene, 3, 0.42), '2×2')}
      {blk(4, 0, 2, 4, GRN, q(scene, 3, 0.75), '2×4')}
      {blk(0, 4, 4, 2, GRN, q(scene, 3, 0.8), '2×4')}
      <EqSplit x={80} y={470} parts={[[T`6^2 = 2^2 + 4^2 + 2 \times (2 \times 4)`, q(scene, 3, 0.75)]]} size={48} end={at(scene, 4)} />
      <Fade to={L7}>
        <EqSplit x={80} y={265} parts={[[T`2^2 + 4^2 + 8^2`, q(scene, 1, 0.2)], [T`= 84`, q(scene, 1, 0.58)]]} lastColor={GRN} />
        <EqSplit x={80} y={355} parts={[[T`84 + 2 \times (`, q(scene, 2, 0.4)], [<Hole key="h1" />, q(scene, 2, 0.62)], [T`\times`, q(scene, 2, 0.74)], [<Hole key="h2" />, q(scene, 2, 0.82)], [T`)`, q(scene, 2, 0.88)]]} />
        {rowTiles.map((tl, k) => (
          <Fade key={k} from={rowStart[k]}>
            <div style={{ position: 'absolute', left: 80, top: bars[k][2] + 4, display: 'flex', gap: 8 }}>{tl.map((n) => TS(n, 84))}</div>
          </Fade>
        ))}
        <EqSplit x={330} y={470} parts={[[T`2 \times 8`, q(scene, 4, 0.3)], [T`= 16`, q(scene, 4, 0.5)]]} />
        <EqSplit x={760} y={470} parts={[[T`84 + 16 = 100`, q(scene, 4, 0.75)]]} lastColor={GRN} />
        <EqSplit x={330} y={560} parts={[[T`2 \times 16 = 32`, q(scene, 5, 0.27)]]} />
        <EqSplit x={760} y={560} parts={[[T`84 + 32 = 116`, q(scene, 5, 0.33)]]} />
        <EqSplit x={330} y={650} parts={[[T`2 \times 32 = 64`, q(scene, 5, 0.52)]]} />
        <EqSplit x={760} y={650} parts={[[T`84 + 64 = 148`, q(scene, 5, 0.58)]]} />
        {bars.map(([v, st, y], k) => {
          const w = ease(f, st + 6, 24) * v * 7.5;
          if (w < 2) return null;
          return (
            <div key={k} style={{ position: 'absolute', left: 1330, top: y + 12, width: w, height: 54, borderRadius: 14, background: k === 0 ? OK : AMB, overflow: 'hidden', whiteSpace: 'nowrap', color: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '54px', paddingLeft: 14, boxSizing: 'border-box' }}>{w > 100 ? `+${v}` : ''}</div>
          );
        })}
      </Fade>
      <Chip x={960} y={330} center start={q(scene, 6, 0.1)} color={GRN} size={56}>two shortest sides together</Chip>
      <Label x={X8 + 65} y={245} start={q(scene, 6, 0.6)} size={48} color={MET}>alone</Label>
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
  const o: V2 = [100, 720], s = 0.8;
  const P = (a: number, b: number, c: number) => pt(o, s, OB, a, b, c);
  const bendP = P(1 / 3, 1, 0);
  const L5 = L(4), redEnd = L(1);
  const [w2, w4, w8] = [0.5, 0.6, 0.7].map((t) => q(scene, 0, t));
  const mid = P(1, 0, 0.5), top = P(1, 0.5, 1);
  return (
    <>
      <BoxFig o={o} s={s} labels={null} />
      <Path pts={[P(0, 0, 0), P(0, 1, 0)]} start={w2} dur={14} color={RED} w={11} end={redEnd} />
      <Path pts={[P(0, 1, 0), P(0, 1, 1)]} start={w4} dur={14} color={RED} w={11} end={redEnd} />
      <Path pts={[P(0, 1, 1), P(1, 1, 1)]} start={w8} dur={14} color={RED} w={11} end={redEnd} />
      <Path pts={[P(0, 0, 0), bendP, P(1, 1, 1)]} start={q(scene, 0, 0.82)} dur={26} color={OK} w={9} end={L(1) + 40} />
      <Label x={380} y={440} start={q(scene, 0, 0.82)} end={L(1) + 40} size={52} weight={900} color={OK}>shorter</Label>
      <Path pts={[P(0, 0, 0), P(1, 0, 0)]} start={q(scene, 2, 0.2)} dur={20} color={RED} w={11} end={L5} />
      <Path pts={[P(1, 0, 0), P(1, 0, 1)]} start={q(scene, 2, 0.6)} dur={14} color={RED} w={9} dash="0.04 0.03" end={L5} />
      <Path pts={[P(1, 0, 1), P(1, 1, 1)]} start={q(scene, 2, 0.84)} dur={14} color={RED} w={9} dash="0.04 0.03" end={L5} />
      <Label x={mid[0] + 40} y={mid[1] - 20} start={q(scene, 2, 0.6)} end={L5} size={48} weight={900} color={RED} center={false}>4 back</Label>
      <Label x={top[0] + 40} y={top[1] - 40} start={q(scene, 2, 0.84)} end={L5} size={48} weight={900} color={RED} center={false}>2 up</Label>
      <Path pts={[P(0, 0, 0), P(1, 1, 1)]} start={q(scene, 4, 0.2)} dur={26} color={RED} w={8} dash="0.028 0.02" />
      <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(useCurrentFrame(), q(scene, 4, 0.35), 10) }}>
        <NoDrill x={860} y={420} k={1.2} />
      </svg>
      <Chip x={380} y={440} center start={q(scene, 4, 0.6)} color={RED} size={48}>✗ outside only</Chip>
      <TrapCard y={115} h={150} on={L(0) + 6} off={L(1)} head="D  14">
        <Label x={TX + 300} y={115 + 8} start={q(scene, 0, 0.3)} size={48} color={RED} center={false}>walks 3 edges</Label>
        <EqSplit x={TX + 24} y={115 + 72} parts={[[T`2 + 4 + 8`, q(scene, 0, 0.5)], [T`= 14`, q(scene, 0, 0.75)]]}size={50} />
      </TrapCard>
      <TrapCard y={273} h={150} on={L(1) + 6} off={L(2)} head="C  12">
        <Label x={TX + 300} y={273 + 8} start={q(scene, 1, 0.7)} size={48} color={RED} center={false}>2 left out</Label>
        <EqSplit x={TX + 24} y={273 + 72} parts={[[T`4 + 8`, q(scene, 1, 0.5)], [T`= 12`, q(scene, 1, 0.65)]]}size={50} />
      </TrapCard>
      <TrapCard y={431} h={150} on={L(2) + 6} off={L(3)} head="A  8">
        <Label x={TX + 300} y={431 + 8} start={q(scene, 2, 0.2)} size={48} color={RED} center={false}>the long edge only</Label>
        <Label x={TX + 24} y={431 + 82} start={q(scene, 2, 0.55)} size={48} color={RED} center={false}>still to go: 4 back, 2 up</Label>
      </TrapCard>
      <TrapCard y={589} h={150} on={L(3) + 6} off={L5} head="E  16">
        <Label x={TX + 230} y={589 + 8} start={q(scene, 3, 0.45)} size={48} color={RED} center={false}>longer than the edge walk</Label>
        <EqSplit x={TX + 24} y={589 + 72} parts={[[T`16 > 14`, q(scene, 3, 0.5)]]} size={50} lastColor={RED} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <BoxFig o={[150, 760]} s={0.85} v={OBV} labels={['9', '5', '7']} labelAt={[q(scene, 0, 0.55), q(scene, 0, 0.93), q(scene, 0, 0.78)]} />
    <VCard x={960} y={190} w={920} sz={48} l2={at(scene, 1)} />
    <Chip x={1420} y={600} center start={q(scene, 1, 0.8)} color={VIO} soft size={56}>shortest path = ?</Chip>
  </>
);

// ---------- variant answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = ease(f, q(scene, 0, 0.5), 18);
  const x7 = 330 + (222 - 330) * snap;
  const ans = at(scene, 3);
  const mx = 1200, my = 200;
  return (
    <>
      <Chime start={lineEnd(scene, 3)} />
      <Tile x={100} y={130} w={120} h={100} n="5" color={TCOL['5']} start={q(scene, 0, 0.38)} />
      <Tile x={x7} y={130} w={120} h={100} n="7" color={TCOL['7']} start={q(scene, 0, 0.5)} />
      <Tile x={560} y={130} w={120} h={100} n="9" color={TCOL['9']} start={q(scene, 0, 0.85)} />
      <EqSplit x={360} y={140} parts={[[T`= 12`, q(scene, 0, 0.62)]]} size={64} lastColor={GRN} />
      <Net x={mx} y={my} u={30} W={9} H={12} rects={[[0, 0, 9, 5, FRONT], [0, 5, 9, 7, TOP]]} start={q(scene, 1, 0.1)} diag={q(scene, 1, 0.5)} ak={0.5} />
      <Label x={mx + 135} y={my - 66} start={q(scene, 1, 0.5)} size={56} weight={900}>9</Label>
      <Label x={mx + 290} y={my + 150} start={q(scene, 1, 0.3)} size={56} weight={900} center={false}>12</Label>
      <EqSplit x={80} y={290} parts={[[T`12^2 + 9^2`, q(scene, 1, 0.55)], [T`= 144 + 81`, q(scene, 1, 0.88)]]} />
      <EqSplit x={80} y={385} parts={[[T`= 225`, q(scene, 2, 0.12)]]} lastColor={GRN} />
      <EqSplit x={80} y={480} parts={[[T`15 \times 15 = 225`, q(scene, 3, 0.4)]]} />
      <div style={{ position: 'absolute', left: mx + 410, top: my + 110, opacity: ease(f, ans, 8), transform: `scale(${pop(f, ans)})`, background: '#fff', borderRadius: 24, padding: '0 30px', fontSize: 100, fontWeight: 900, color: OK, boxShadow: '0 8px 24px rgba(33,196,93,0.3)' }}>15</div>
      <Net x={mx} y={670} u={22} W={14} H={7} rects={[[0, 0, 5, 7, END], [5, 0, 9, 7, TOP]]} start={q(scene, 4, 0.1)} diag={q(scene, 4, 0.5)} dcol={MET} dw={5} ak={0.4} ant={false} flag={false} op={0.85} />
      <Label x={mx + 154} y={604} start={q(scene, 4, 0.1)} size={52} weight={900} color={MET}>14</Label>
      <Label x={mx + 330} y={710} start={q(scene, 4, 0.1)} size={52} weight={900} color={MET} center={false}>7</Label>
      <EqSplit x={80} y={580} parts={[[T`14^2 + 7^2 = 245`, q(scene, 4, 0.55)]]} size={56} />
      <EqSplit x={80} y={670} parts={[[T`245 > 225`, q(scene, 4, 0.85)]]} size={56} lastColor={RED} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const loop = (ff: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * ff) / 110);
  return (
    <>
      <Fade to={L2 - 4} lo={0}>
        <div style={{ position: 'absolute', left: 100, top: 220, width: 840, background: '#fff', borderRadius: 28, padding: '20px 36px', boxSizing: 'border-box', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Path on a box? <span style={{ color: VIO }}>Unfold</span> the faces flat. The shortest path is a <span style={{ color: OK }}>straight line</span>.
        </div>
      </Fade>
      <FoldFig x0={1100} y0={260} u={40} tf={loop} start={q(scene, 0, 0.3)} end={L2 - 4} lineFull ak={0.55} />
      <Fade from={L2} to={L3 + 400}>
        <div style={{ position: 'absolute', left: 100, top: 200, width: 1000, background: '#fff', borderRadius: 28, padding: '20px 36px', boxSizing: 'border-box', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Corner → far corner: put the <span style={{ color: OK }}>two shortest sides</span> together, then Pythagoras.
        </div>
        <div style={{ position: 'absolute', left: 1220, top: 230, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, q(scene, 1, 0.3), 10) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: `6px solid ${OK}`, borderRadius: 28, padding: '10px 18px', fontSize: 72, fontWeight: 900 }}>
            {TS('2', 120, 100, 64)}<span>+</span>{TS('4', 120, 100, 64)}
          </div>
          <div style={{ opacity: ease(f, q(scene, 1, 0.5), 10) }}>{TS('8', 140, 100, 64)}</div>
        </div>
        <div style={{ position: 'absolute', left: 1230, top: 380, fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, q(scene, 1, 0.55), 10) }}>a + b, and c alone</div>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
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
  'sol1-others': Others,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale box with the ant and the flag. No path, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Quickest', <span key="u" style={{ color: RED }}>Crossing?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(-135px,-235px) scale(0.75)', transformOrigin: '0 0' }}>
        <BoxFig o={[300, 800]} start={-20} labelAt={[-20, -20, -20]} lk={76} ik={1.3} flagPulse={[0, 0]} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void MET;
