import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-ant-box-6-5-3';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p, k) => [p, fr + 3 * k] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- geometry: the oblique box (OFF-scale on purpose before the pause) ----------
type V2 = [number, number];
type BV = { L: V2; H: V2; D: V2 };
const OB: BV = { L: [420, 0], H: [0, -160], D: [340, -60] }; // 6, 3, 5 (checked in verify.py)
const OBV: BV = { L: [360, 0], H: [0, -200], D: [140, -240] }; // variant 12, 2, 7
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
  wiggle?: [number, number]; flagPulse?: [number, number]; ant?: boolean; flag?: boolean; letters?: boolean; lk?: number; ik?: number;
};
const BoxFig: React.FC<BoxProps> = ({
  o, s = 1, v = OB, start = 0, end = INF, op = 1, labels = ['6', '3', '5'], labelAt = [0, 0, 0], pulses = [[], [], []],
  glow = [], glowHold = false, edgeGlow, edgeGlowEnd = INF, wiggle, flagPulse, ant = true, flag = true, letters = true, lk = 54, ik = 1,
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
        {edgeGlow !== undefined && f >= edgeGlow && f < edgeGlowEnd && (
          <line x1={P(0, 1, 0)[0]} y1={P(0, 1, 0)[1]} x2={P(1, 1, 0)[0]} y2={P(1, 1, 0)[1]} stroke={AMB} strokeWidth={9 + 5 * Math.sin(f / 4)} strokeLinecap="round" opacity={ease(f, edgeGlow, 8)} />
        )}
        {ant && <Ant x={A[0] + 36} y={A[1] - 22} k={ik * Math.max(0.6, Math.min(1, s + 0.2))} rot={wig} />}
        {flag && <Flag x={B[0]} y={B[1]} k={ik * Math.max(0.6, Math.min(1, s + 0.2))} pulse={fp} />}
      </svg>
      {labels && lab(0, labels[0], m1[0], m1[1] + 52, false)}
      {labels && lab(1, labels[1], m2[0] - 24, m2[1] + 8 - 1.2 * (lk - 54), true)}
      {labels && lab(2, labels[2], m3[0] - 14, m3[1] - 30 - 1.2 * (lk - 54), true)}
      {letters && [['A', A[0] - 34 - 0.5 * (lk - 54), A[1] + 26 + 0.6 * (lk - 54)], ['B', B[0] + 40 * Math.max(1, ik), B[1] - 4]].map(([ch, x, y]) => (
        <div key={ch} style={{ position: 'absolute', left: x as number, top: y as number, transform: 'translate(-50%, -50%)', fontSize: lk, fontWeight: 900, color: C.ink, lineHeight: 1 }}>{ch}</div>
      ))}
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

/** Front (6 x 3) + top (6 x 5) faces: tf(f) = 0 oblique (as on the box) ... 1 flat net, u px per unit. */
const FoldFig: React.FC<{ x0: number; y0: number; u: number; tf: (f: number) => number; start: number; end?: number; topAt?: number; diag?: number; lineFull?: boolean; ant?: boolean; flag?: boolean; op?: number; bendDot?: number; ak?: number }> = ({
  x0, y0, u, tf, start, end = INF, topAt = start, diag, lineFull = false, ant = true, flag = true, op = 1, bendDot, ak = 0.8,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = tf(f);
  const s = (6 * u) / 420;
  const A: V2 = [x0, y0 + 8 * u];
  const FR: V2 = [x0 + 6 * u, y0 + 8 * u];
  const oFTL: V2 = [x0, y0 + 8 * u - 160 * s];
  const oFTR: V2 = [x0 + 6 * u, y0 + 8 * u - 160 * s];
  const FTL = mix(oFTL, [x0, y0 + 5 * u], t);
  const FTR = mix(oFTR, [x0 + 6 * u, y0 + 5 * u], t);
  const TBL = mix([oFTL[0] + 340 * s, oFTL[1] - 60 * s], [x0, y0], t);
  const TBR = mix([oFTR[0] + 340 * s, oFTR[1] - 60 * s], [x0 + 6 * u, y0], t);
  const bend = mix(FTL, FTR, 3 / 8);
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
      A box is {mk(m1, '6 by 5 by 3')}, as shown. An ant walks {mk(m2, 'on the outside')} of the box from corner A to the {mk(m3, 'opposite corner B')}. What is the length of the {mk(m4, 'shortest path')} it can take?
    </div>
  );
};
const CHOICES = ['9', '10', '11', '12', '14'];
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
      Your turn! A closed box is <b>2 by 7 by 12</b>.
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
const TC3 = '#3c83f6';
const TC5 = AMB;
const TC6 = VIO;
const TS = (n: string, w = 84, h = 70, size = 48) => (
  <span style={{ display: 'inline-flex', width: w, height: h, alignItems: 'center', justifyContent: 'center', borderRadius: 16, background: n === '3' ? TC3 : n === '5' ? TC5 : TC6, color: '#fff', fontSize: size, fontWeight: 900 }}>{n}</span>
);

const PopAns: React.FC<{ x: number; y: number; start: number; value: string; size?: number }> = ({ x, y, start, value, size = 170 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <BoxFig o={[450, 720]} s={1.35} flagPulse={[0, INF]} />
    <Chip x={960} y={165} center start={wf(scene, 0, 'shortest walk')} color={VIO} size={60}>shortest walk?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 4, 'nine ten eleven twelve fourteen');
  const [six, five, three] = sq(scene, 1, 'six five three', 'box is');
  return (
    <>
      <BoxFig o={[120 + 110 * (1 - k), 710 + 20 * (1 - k)]} s={1.3 - 0.3 * k} pulses={[[six], [three], [five]]} wiggle={[at(scene, 2), at(scene, 3)]} flagPulse={[at(scene, 2), at(scene, 3)]} />
      <PCard x={1000} y={130} w={880} sz={48} m1={wf(scene, 1, 'six by five by three')} m2={wf(scene, 2, 'on the outside')} m3={wf(scene, 2, 'opposite corner')} m4={wf(scene, 3, 'shortest path')} />
      <ChoiceRow x={1000} y={640} size={48} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s1 = wf(scene, 0, 'this bottom corner');
  const s2 = wf(scene, 0, 'opposite corner');
  const g = wf(scene, 1, 'outside faces');
  const o: V2 = [230, 690], s = 1.1;
  const A = pt(o, s, OB, 0, 0, 0), B = pt(o, s, OB, 1, 1, 1);
  return (
    <>
      <BoxFig o={o} s={s} glow={[g, g + 22, g + 44]} flagPulse={[s2, s2 + 70]} />
      <Chip x={A[0] - 40} y={A[1] + 75} start={s1} color={GRN} size={48} center>start</Chip>
      <Chip x={B[0]} y={B[1] - 180} start={s2} color={AMB} size={48} center>far corner</Chip>
      <Chip x={1550} y={400} start={g} color={VIO} size={48} center soft>outside faces only</Chip>
      <div style={{ position: 'absolute', left: 1280, top: 540, width: 580, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(useCurrentFrame(), wf(scene, 1, 'no shortcuts'), 10) }}>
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
    {variant ? <BoxFig o={[180, 780]} s={0.65} v={OBV} labels={['12', '2', '7']} letters={false} /> : <BoxFig o={[350, 757]} s={0.72} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: unfold ----------
const NX = 1180, NY = 240, NU = 60; // the to-scale net: 6 x 8 units = 360 x 480 px
const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const o: V2 = [130, 720], s = 0.95;
  const A = pt(o, s, OB, 0, 0, 0), B = pt(o, s, OB, 1, 1, 1);
  const q = pt(o, s, OB, 0.3, 2.3, 0.4);
  const qm = pt(o, s, OB, 0.4, 1.9, 0.45);
  const fs = wf(scene, 2, 'fold the top') + 20;
  const fold = (ff: number) => ease(ff, fs, 70);
  return (
    <>
      <BoxFig o={o} s={s} start={0} op={1 - 0.55 * ease(f, L3, 20)} end={L4 + 12} glow={[wf(scene, 1, 'front face'), wf(scene, 1, 'top face')]} glowHold edgeGlow={wf(scene, 1, 'joined')} edgeGlowEnd={L3} />
      <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(f, 10, 12) * (1 - ease(f, L2 - 20, 10)) }}>
        <path d={`M${A[0]},${A[1]} Q${q[0]},${q[1]} ${B[0]},${B[1]}`} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
        <text x={qm[0]} y={qm[1] - 12} fontSize={90} fontWeight={900} fill={AMB} textAnchor="middle">?</text>
      </svg>
      <Chip x={520} y={180} center start={wf(scene, 0, 'flatten')} end={L2} color={VIO} size={56}>flatten it</Chip>
      <Chip x={520} y={180} center start={wf(scene, 1, 'two faces')} end={L4} color={GRN} soft size={48}>2 faces</Chip>
      <Label x={520} y={325} start={wf(scene, 1, 'just two faces')} end={L3} size={48} color={MET}>a 3rd face = a detour</Label>
      <FoldFig x0={NX} y0={NY} u={NU} tf={fold} start={L3} topAt={L3 + 4} diag={wf(scene, 4, 'corner to corner')} />
      <Label x={NX + 80} y={150} start={wf(scene, 2, 'opening a lid')} end={L4} size={52} color={VIO}>like opening a lid</Label>
      <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NY + 480} dir="l" start={wf(scene, 3, 'three plus five')} />
      <EqSplit x={900} y={NY + 195} center parts={[[T`3 + 5`, wf(scene, 3, 'three plus five')], [T`= 8`, wf(scene, 3, 'eight tall')]]} lastColor={GRN} />
      <Bracket x1={NX} y1={NY + 505} x2={NX + 360} y2={NY + 505} dir="b" start={wf(scene, 3, 'six long')} />
      <Label x={NX + 180} y={NY + 515} start={wf(scene, 3, 'six long')} size={56} weight={900}>6</Label>
      <Label x={NX + 180} y={NY + 360} start={wf(scene, 3, 'three')} size={56} weight={900}>3</Label>
      <Label x={NX + 180} y={NY + 90} start={wf(scene, 3, 'five')} size={56} weight={900}>5</Label>
    </>
  );
};

const Pyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fb = wf(scene, 2, 'fold the lid') + 4;
  const tf = (ff: number) => 1 - ease(ff, fb, 46);
  const l1 = (p: string, k = 0) => wf(scene, 0, p, k);
  const l2 = (p: string, k = 0) => wf(scene, 1, p, k);
  const sc = (6 * NU) / 420;
  return (
    <>
      <Fade from={fb + 40}>{/* the other faces and hidden edges come back with the fold */}
        <BoxFig o={[NX, NY + 480]} s={sc} labels={null} ant={false} flag={false} letters={false} start={fb + 40} />
      </Fade>
      <FoldFig x0={NX} y0={NY} u={NU} tf={tf} start={0} lineFull topAt={0} bendDot={fb + 52} />
      <Fade to={fb - 4}>
        <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NY + 480} dir="l" start={0} />
        <Bracket x1={NX} y1={NY + 505} x2={NX + 360} y2={NY + 505} dir="b" start={0} />
        <div style={{ position: 'absolute', left: NX - 60, top: NY + 204, transform: 'translateX(-100%)', fontSize: 56, fontWeight: 900, opacity: ease(f, l1('eight squared'), 8) }}>8</div>
        <Label x={NX + 180} y={NY + 515} start={0} size={56} weight={900}>6</Label>
        <Label x={NX + 180} y={NY + 360} start={0} size={56} weight={900}>3</Label>
        <Label x={NX + 180} y={NY + 90} start={0} size={56} weight={900}>5</Label>
      </Fade>
      <EqSplit x={90} y={270} parts={[[T`8^2 + 6^2`, l1('eight squared')], [T`= 64 + 36`, l1('sixty four')]]} />
      <EqSplit x={90} y={390} parts={[[T`= 100`, l2('one hundred')]]} lastColor={GRN} />
      <Chip x={90} y={520} start={l2('length squared')} color={GRN} soft size={56}>route² = 100</Chip>
      <Label x={NX + 180} y={NY - 95} start={fb + 52} size={48} color={AMB} weight={900}>bends over the edge</Label>
    </>
  );
};

// ---------- solution 1: the other unfoldings ----------
const BY = [215, 420, 625];
const Others: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const win = l(3, 'one hundred wins');
  const ans = L(4);
  const c2 = l(0, 'pair three'), c3 = l(2, 'pair five');
  return (
    <>
      <ChoiceRow x={620} y={115} size={48} greenAt={ans} />
      <Chime start={ans} />
      {/* band 1: front + top, 8 x 6 */}
      <Card x={40} y={BY[0]} w={1840} h={195} start={0} color={f >= win ? OK : C.line} />
      <Net x={70} y={BY[0] + 20} u={26} W={8} H={6} rects={[[0, 0, 3, 6, FRONT], [3, 0, 5, 6, TOP]]} diag={4} ak={0.45} />
      <EqSplit x={480} y={BY[0] + 55} parts={[[T`8^2 + 6^2 = 100`, 0]]} lastColor={OK} size={60} />
      <Chip x={1060} y={BY[0] + 60} end={L(5)} start={win} color={OK} size={48}>shortest</Chip>
      <Label x={1480} y={BY[0] + 58} start={l(3, 'so the shortest')} end={ans} size={64} color={OK} weight={900}><Tex tex={T`\sqrt{100} = ?`} size={64} color={OK} /></Label>
      <PopAns x={1600} y={BY[0] + 97} start={ans} value="10" />
      <EqSplit x={1020} y={BY[0] + 55} parts={[[T`10 \times 10 = 100`, l(5, 'ten times ten')]]} size={56} />
      {/* band 2: left end face + top, 9 x 5 */}
      <Fade from={c2} to={win} lo={0.35}>
        <Card x={40} y={BY[1]} w={1840} h={190} start={0} color={C.line} />
        <Net x={70} y={BY[1] + 30} u={26} W={9} H={5} rects={[[0, 0, 3, 5, END], [3, 0, 6, 5, TOP]]} diag={l(0, 'a flat strip')} dcol={MET} ak={0.45} />
        <Label x={570} y={BY[1] + 65} start={l(0, 'five wide')} size={52} weight={900} center={false}>5 wide</Label>
        <Label x={360} y={BY[1] + 65} start={l(0, 'nine long')} size={52} weight={900} center={false}>9 long</Label>
        <EqSplit x={900} y={BY[1] + 56} parts={[[T`9^2 + 5^2`, l(1, 'nine squared')], [T`= 81 + 25`, l(1, 'eighty one')], [T`= 106`, l(1, 'one hundred six')]]} size={60} />
      </Fade>
      {/* band 3: front + right end face, 11 x 3 */}
      <Fade from={c3} to={win} lo={0.35}>
        <Card x={40} y={BY[2]} w={1840} h={190} start={0} color={C.line} />
        <Net x={70} y={BY[2] + 65} u={26} W={11} H={3} rects={[[0, 0, 6, 3, FRONT], [6, 0, 5, 3, END]]} diag={c3 + 24} dcol={MET} ak={0.45} />
        <Label x={640} y={BY[2] + 65} start={l(2, 'three wide')} size={52} weight={900} center={false}>3 wide</Label>
        <Label x={400} y={BY[2] + 65} start={l(2, 'eleven long')} size={52} weight={900} center={false}>11 long</Label>
        <EqSplit x={900} y={BY[2] + 56} parts={[[T`11^2 + 3^2`, l(2, 'eleven squared')], [T`= 130`, l(2, 'one hundred thirty')]]} size={60} />
      </Fade>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const [t3, t5, t6] = sq(scene, 0, 'three five six', 'three sides');
  const L6 = L(6), L7 = L(7);
  const snap = ease(f, l(6, 'two shortest') + 4, 20);
  const X3 = 760, X5 = 930 + (892 - 930) * snap, X6 = 1100 + (1180 - 1100) * snap;
  const ringAt = l(6, 'two shortest') + 24;
  const bars = [[30, l(4, 'two times fifteen', 3), 470], [36, l(5, 'thirty six'), 560], [60, l(5, 'sixty'), 650]] as const;
  const rowTiles = [['3', '5'], ['3', '6'], ['5', '6']];
  const rowStart = [l(4, 'three and five'), l(5, 'three and six'), l(5, 'five and six')];
  return (
    <>
      <BoxFig o={[540, 730]} s={1.1} end={L(1)} pulses={[[t6], [t3], [t5]]} />
      <Tile x={X3} y={130} n="3" color={TC3} start={t3} ring={ringAt} />
      <Tile x={X5} y={130} n="5" color={TC5} start={t5} ring={ringAt} />
      <Tile x={X6} y={130} n="6" color={TC6} start={t6} />
      <Chip x={1330} y={140} start={l(0, 'three sides')} end={L(1)} color={GRN} soft size={48}>3 sides</Chip>
      {(() => {
        const X0 = 1330, Y0 = 250, U = 52, gone = L(4);
        const blk = (x: number, y: number, w: number, h: number, c: string, from: number, label: string) => (
          <Fade from={from} to={gone}>
            <div style={{ position: 'absolute', left: X0 + x * U, top: Y0 + y * U, width: w * U, height: h * U, background: c, border: '4px solid #fff', borderRadius: 10, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
          </Fade>
        );
        return (
          <>
            <Fade from={l(3, 'eight by eight')} to={gone}>
              <div style={{ position: 'absolute', left: X0 - 4, top: Y0 - 4, width: 8 * U + 8, height: 8 * U + 8, border: `4px solid ${MET}`, borderRadius: 12, boxSizing: 'border-box' }} />
              <div style={{ position: 'absolute', left: X0, top: Y0 + 8 * U + 8, width: 8 * U, textAlign: 'center', fontSize: 48, fontWeight: 900, color: MET }}>8 × 8</div>
            </Fade>
            {blk(0, 5, 3, 3, TC3, l(3, 'three by three'), '3×3')}
            {blk(3, 0, 5, 5, AMB, l(3, 'five by five'), '5×5')}
            {blk(0, 0, 3, 5, VIO, l(3, 'two three'), '3×5')}
            {blk(3, 5, 5, 3, VIO, l(3, 'by five strips'), '3×5')}
          </>
        );
      })()}
      <Fade to={L6}>
        <EqSplit x={80} y={265} parts={[[T`3^2 + 5^2 + 6^2`, l(1, 'three squared')], [T`= 70`, l(1, 'seventy')]]} lastColor={GRN} />
        <EqSplit x={80} y={355} parts={[[T`70 + {}`, l(2, 'each one')], [T`2 \times {}`, l(2, 'two times')], [<Hole key="h1" />, l(2, 'product')], [T`\times`, l(2, 'sides')], [<Hole key="h2" />, l(2, 'put together')]]} />
        {rowTiles.map((tl, k) => (
          <Fade key={k} from={rowStart[k]}>
            <div style={{ position: 'absolute', left: 80, top: bars[k][2] + 4, display: 'flex', gap: 8 }}>{tl.map((n) => TS(n))}</div>
          </Fade>
        ))}
        <EqSplit x={310} y={470} parts={[[T`2 \times 15`, l(4, 'two times fifteen')], [T`= 30`, l(4, 'two times fifteen', 3)]]} />
        <EqSplit x={740} y={470} parts={[[T`70 + 30`, l(4, 'seventy plus thirty')], [T`= 100`, l(4, 'one hundred')]]} lastColor={GRN} />
        <EqSplit x={310} y={560} parts={[[T`2 \times 18 = 36`, l(5, 'thirty six')]]} />
        <EqSplit x={740} y={560} parts={[[T`70 + 36 = 106`, l(5, 'thirty six') + 8]]} />
        <EqSplit x={310} y={650} parts={[[T`2 \times 30 = 60`, l(5, 'sixty')]]} />
        <EqSplit x={740} y={650} parts={[[T`70 + 60 = 130`, l(5, 'sixty') + 8]]} />
        {bars.map(([v, st, y], k) => {
          const w = ease(f, st + 6, 24) * v * 8;
          if (w < 2) return null;
          return (
            <div key={k} style={{ position: 'absolute', left: 1330, top: y + 12, width: w, height: 58, borderRadius: 14, background: k === 0 ? OK : AMB, overflow: 'hidden', whiteSpace: 'nowrap', color: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '58px', paddingLeft: 14, boxSizing: 'border-box' }}>{w > 120 ? `+${v}` : ''}</div>
          );
        })}
      </Fade>
      <Chip x={960} y={330} center start={l(6, 'two shortest')} end={L7} color={GRN} size={56}>two shortest sides together</Chip>
      <Chip x={960} y={330} center start={l(7, 'when would')} color={VIO} size={56}>When to use it</Chip>
      <div style={{ position: 'absolute', left: 960, top: 450, transform: 'translateX(-50%)', width: 1700, textAlign: 'center', opacity: ease(f, l(7, 'any corner'), 10), fontSize: 52, fontWeight: 800, background: '#fff', borderRadius: 24, padding: '14px 24px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box' }}>
        corner → far corner on a box: pair the two shortest sides
      </div>
      <EqSplit x={960} y={610} center size={72} parts={[[T`(3 + 5)^2 + 6^2`, l(6, 'longest side')], [T`= 100`, l(7, 'one calculation')]]} lastColor={GRN} />
    </>
  );
};

// ---------- traps ----------
const TX = 1010, TW = 870;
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
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const o: V2 = [130, 690], s = 0.95;
  const P = (a: number, b: number, c: number) => pt(o, s, OB, a, b, c);
  const [w6, w5, w3] = sq(scene, 0, 'six five three', 'walks along');
  const L6 = L(6), flat = L(5);
  const mid = P(0, 1, 1);
  return (
    <>
      <Win to={flat}>
        <BoxFig o={o} s={s} />
      </Win>
      <Win from={L6}>
        <BoxFig o={o} s={s} />
      </Win>
      <Path pts={[P(0, 0, 0), P(1, 0, 0)]} start={w6} dur={14} color={RED} w={11} end={L(1)} />
      <Path pts={[P(1, 0, 0), P(1, 0, 1)]} start={w5} dur={14} color={RED} w={11} end={L(1)} />
      <Path pts={[P(1, 0, 1), P(1, 1, 1)]} start={w3} dur={14} color={RED} w={11} end={L(1)} />
      <Path pts={[P(0, 0, 0), P(3 / 8, 1, 0), P(1, 1, 1)]} start={l(0, 'cutting across')} dur={26} color={OK} end={L(1)} />
      <Label x={520} y={775} start={l(0, 'cutting across')} end={L(1)} size={52} weight={900} color={OK}>cutting across is shorter</Label>
      {/* the hidden left end face, so the dashed diagonal reads as lying on it */}
      <Win from={l(3, 'cut across')} to={flat}>
        <svg width={1920} height={1080} style={FULL}>
          <polygon points={pp([P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)])} fill={RED} fillOpacity={0.18} stroke={RED} strokeWidth={4} strokeDasharray="12 9" />
        </svg>
      </Win>
      <Path pts={[P(0, 0, 0), mid]} start={l(3, 'across the end face')} dur={22} color={RED} w={10} dash="0.07 0.035" end={flat} />
      <Path pts={[mid, P(1, 1, 1)]} start={l(3, 'add the six')} dur={22} color={RED} w={10} arrow end={flat} />
      <Chip x={90} y={300} start={l(3, 'call it six')} end={flat} color={RED} soft size={52}>end-face diagonal ≈ 6 ?</Chip>
      <Label x={(mid[0] + P(1, 1, 1)[0]) / 2} y={mid[1] - 80} start={l(3, 'add the six')} end={flat} size={56} weight={900} color={RED}>6</Label>
      {/* the same two faces laid flat: 3 x 5 end face + 6 x 5 top */}
      <Win from={flat} to={L6}>
        <Net x={150} y={390} u={70} W={9} H={5} rects={[[0, 0, 3, 5, END], [3, 0, 6, 5, TOP]]} ak={0.7} />
        <Path pts={[[150, 740], [360, 390], [780, 390]]} start={flat + 6} dur={24} color={RED} w={10} />
        <Path pts={[[150, 740], [780, 390]]} start={l(5, 'straight line')} dur={24} color={OK} w={10} />
        <Label x={465} y={300} start={flat} size={52} weight={900} color={MET}>same two faces, flat</Label>
        <Label x={465} y={765} start={l(5, 'is shorter')} size={52} weight={900} color={OK}>straight line is shorter</Label>
      </Win>
      <Path pts={[P(0, 0, 0), P(1, 1, 1)]} start={l(6, 'straight tunnel')} dur={26} color={RED} w={8} dash="0.028 0.02" />
      <Chip x={480} y={320} center start={l(6, 'but our ant')} color={RED} size={48}>✗ outside only</Chip>
      <Label x={480} y={775} start={l(6, 'shorter than ten')} size={48} weight={800} color={RED}>shorter than 10, but not allowed</Label>
      <TrapCard y={115} h={150} on={L(0) + 6} off={L(1)} head="E  14">
        <Label x={TX + 260} y={115 + 8} start={l(0, 'three edges')} size={48} color={RED} center={false}>walks 3 edges</Label>
        <EqSplit x={TX + 24} y={115 + 70} size={56} parts={[[T`6 + 5 + 3`, l(0, 'six plus five plus three')], [T`= 14`, wf(scene, 0, 'plus three') + 14]]} />
      </TrapCard>
      <TrapCard y={273} h={150} on={L(1) + 6} off={L(2)} head="C  11">
        <Label x={TX + 260} y={273 + 8} start={l(1, 'leaving out')} size={48} color={RED} center={false}>3 left out</Label>
        <EqSplit x={TX + 24} y={273 + 70} size={56} parts={[[T`6 + 5`, l(1, 'six and five')], [T`= 11`, l(1, 'six and five') + 30]]} />
      </TrapCard>
      <TrapCard y={431} h={180} on={L(2) + 6} off={L(3)} head="A  9">
        <Label x={TX + 260} y={431 + 8} start={l(2, 'five left out')} size={48} color={RED} center={false}>5 left out</Label>
        <EqSplit x={TX + 24} y={431 + 90} parts={[[T`6 + 3`, l(2, 'six plus three')], [T`= 9`, l(2, 'six plus three') + 24]]} />
        <Net x={TX + 370} y={431 + 90} u={14} W={9} H={5} rects={[[0, 0, 3, 5, END], [3, 0, 6, 5, TOP]]} diag={l(2, 'even longer')} dcol={RED} dw={5} ant={false} flag={false} start={l(2, 'our nine')} />
        <Label x={TX + 525} y={431 + 96} start={l(2, 'even longer')} size={48} color={RED} center={false}>diagonal &gt; 9</Label>
      </TrapCard>
      <TrapCard y={615} h={229} on={L(3) + 6} off={L6} head="D  12">
        <Label x={TX + 260} y={615 + 8} start={l(3, 'end face')} size={48} color={RED} center={false}>end face + edge</Label>
        <EqSplit x={TX + 24} y={615 + 80} parts={[[T`6 + 6`, l(3, 'add the six')], [T`= 12`, l(3, 'add the six') + 30]]} size={56} />
        <EqSplit x={TX + 370} y={615 + 80} parts={[[T`3^2 + 5^2`, l(4, 'three squared')], [T`= 34`, l(4, 'thirty four')]]} size={56} />
        <Label x={TX + 24} y={615 + 160} start={l(4, 'almost twelve')} size={48} color={RED} center={false}>just under 6 + 6 → almost 12</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const o3 = sq(scene, 0, 'two seven twelve', 'closed box is');
  return (
    <>
      <BoxFig o={[240, 752]} s={1.1} letters={false} v={OBV} labels={['12', '2', '7']} labelAt={[o3[2], o3[0], o3[1]]} />
      <VCard x={960} y={190} w={920} sz={48} l2={at(scene, 1)} />
    </>
  );
};

// ---------- variant answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const L = (i: number) => at(scene, i);
  const [a2, a7, a12] = sq(scene, 0, 'two seven twelve', 'together');
  const snap = ease(f, l(0, 'is nine') - 6, 18);
  const x7 = 330 + (280 - 330) * snap;
  const ans = L(3);
  const mx = 1180, my = 210;
  return (
    <>
      <Chime start={ans} />
      <Tile x={100} y={130} w={120} h={100} n="2" color={TC3} start={a2} />
      <Tile x={x7} y={130} w={120} h={100} n="7" color={TC5} start={a7} />
      <Tile x={600} y={130} w={120} h={100} n="12" color={TC6} start={a12} />
      <BoxFig o={[1130, 740]} s={0.95} letters={false} v={OBV} labels={['12', '2', '7']} pulses={[[a12], [a2], [a7]]} end={l(1, 'unfold') + 6} />
      <Label x={250} y={138} start={a7} size={64} weight={900}>+</Label>
      <EqSplit x={415} y={140} parts={[[T`= 9`, l(0, 'is nine')]]} size={64} lastColor={GRN} />
      <Net x={mx} y={my} u={40} W={12} H={9} rects={[[0, 0, 12, 2, FRONT], [0, 2, 12, 7, TOP]]} start={l(1, 'unfold')} diag={l(1, 'nine squared') + 10} />
      <Label x={mx + 240} y={my + 370} start={l(1, 'nine by twelve', 2)} size={56} weight={900}>12</Label>
      <Label x={mx + 500} y={my + 145} start={l(1, 'nine by twelve')} size={56} weight={900} center={false}>9</Label>
      <EqSplit x={80} y={290} parts={[[T`9^2 + 12^2`, l(1, 'nine squared')], [T`= 81 + 144`, l(1, 'eighty one')]]} />
      <EqSplit x={80} y={385} parts={[[T`= 225`, l(2, 'two hundred twenty five')]]} lastColor={GRN} />
      <Chip x={330} y={385} start={l(2, 'so the shortest')} end={ans} color={OK} soft size={56}><Tex tex={T`\sqrt{225} = ?`} size={56} color={OK} /></Chip>
      <EqSplit x={80} y={480} parts={[[T`15 \times 15 = 225`, l(3, 'fifteen times fifteen')]]} />
      <PopAns x={mx + 110} y={my + 110} start={ans} value="15" size={180} />
      <Net x={mx} y={660} u={22} W={14} H={7} rects={[[0, 0, 2, 7, END], [2, 0, 12, 7, TOP]]} start={l(4, 'pairing two')} diag={l(4, 'fourteen by seven')} dcol={MET} dw={5} ant={false} flag={false} op={0.85} />
      <Label x={mx + 325} y={705} start={l(4, 'fourteen by seven')} size={52} weight={900} color={MET} center={false}>14 by 7</Label>
      <EqSplit x={80} y={600} parts={[[T`14^2 + 7^2 = 245`, l(4, 'two hundred forty five')]]} size={56} />
      <EqSplit x={80} y={700} parts={[[T`\sqrt{245} > 15`, l(4, 'longer')]]} size={56} lastColor={RED} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const loop = (ff: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * ff) / 110);
  return (
    <>
      <Fade to={L2 - 4} lo={0}>
        <div style={{ position: 'absolute', left: 100, top: 220, width: 840, background: '#fff', borderRadius: 28, padding: '20px 36px', boxSizing: 'border-box', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Path on a box? <span style={{ color: VIO }}>Unfold</span> the faces flat. The shortest path is a <span style={{ color: OK }}>straight line</span>.
        </div>
      </Fade>
      <FoldFig x0={1180} y0={270} u={52} tf={loop} start={l(0, 'unfold')} end={L2 - 4} lineFull ak={0.6} />
      <Fade from={L2} to={L3 + 400}>
        <div style={{ position: 'absolute', left: 100, top: 200, width: 1000, background: '#fff', borderRadius: 28, padding: '20px 36px', boxSizing: 'border-box', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Corner → far corner: put the <span style={{ color: OK }}>two shortest sides</span> together, then Pythagoras.
        </div>
        <div style={{ position: 'absolute', left: 1220, top: 230, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, l(1, 'two shortest'), 10) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: `6px solid ${OK}`, borderRadius: 28, padding: '10px 18px', fontSize: 72, fontWeight: 900 }}>
            {TS('3', 120, 100, 64)}<span>+</span>{TS('5', 120, 100, 64)}
          </div>
          <div style={{ opacity: ease(f, l(1, 'put the two') + 24, 10) }}>{TS('6', 140, 100, 64)}</div>
        </div>
        <div style={{ position: 'absolute', left: 1230, top: 380, fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, l(1, 'two shortest') + 20, 10) }}>3 + 5 = 8, and 6 alone</div>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="Happy crawling!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale box with the ant and the flag. No path, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Way,', <span key="u" style={{ color: RED }}>Ant?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(-72px, -54px) scale(0.54)', transformOrigin: '0 0' }}>
        <BoxFig o={[300, 800]} s={1.38} start={-20} labelAt={[-20, -20, -20]} lk={100} ik={1.3} flagPulse={[0, 0]} />
      </div>
    </div>
  </ThumbFrame>
);
