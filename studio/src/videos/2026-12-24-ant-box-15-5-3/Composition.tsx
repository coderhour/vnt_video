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

export const SLUG = '2026-12-24-ant-box-15-5-3';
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
// ---------- building blocks ----------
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
const OB: BV = { L: [640, 0], H: [0, -160], D: [320, -80] }; // length 15, height 3, depth 5 (checked in verify.py)
const OBV: BV = { L: [520, 0], H: [0, -120], D: [200, -60] }; // variant: length 10, height 3, depth 4
const OBT: BV = { L: [640, 0], H: [0, -160], D: [300, -140] }; // traps only: in OB the tunnel A-B would lie along the top right edge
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
  hidden?: boolean; wiggle?: [number, number]; flagPulse?: [number, number]; ant?: boolean; flag?: boolean; bottom?: number; lk?: number; ik?: number; bottomEnd?: number;
};
const BoxFig: React.FC<BoxProps> = ({
  o, s = 1, v = OB, start = 0, end = INF, op = 1, labels = ['15', '3', '5'], labelAt = [0, 0, 0], pulses = [[], [], []],
  glow = [], glowHold = false, hidden = true, edgeGlow, edgeGlowEnd = INF, wiggle, flagPulse, ant = true, flag = true, bottom, bottomEnd = INF, lk = 54, ik = 1,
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
  const ex = Math.max(0, lk - 54); // thumb: bigger labels need more room
  const m1 = P(0.5, 0, 0), m2 = P(0, 0.5, 0), m3 = P(0, 1, 0.5);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: opac }}>
      <svg width={1920} height={1080} style={FULL}>
        {faces.map(([ps, fill, gi], i) => (
          <g key={i}>
            <polygon points={pp(ps)} fill={fill} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
            {gl(gi) > 0 && <polygon points={pp(ps)} fill={GCOL3[gi]} fillOpacity={0.45 * gl(gi)} stroke={GCOL3[gi]} strokeOpacity={gl(gi)} strokeWidth={4 + 8 * gl(gi)} strokeLinejoin="round" />}
          </g>
        ))}
        {hidden && hid2(P)}
        {bottom !== undefined && f >= bottom && f < bottomEnd && (
          <polygon points={pp([P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)])} fill={RED} fillOpacity={0.3 * ease(f, bottom, 10)} stroke={RED} strokeOpacity={ease(f, bottom, 10)} strokeWidth={4} strokeDasharray="12 9" />
        )}
        {edgeGlow !== undefined && f >= edgeGlow && f < edgeGlowEnd && (
          <line x1={P(0, 1, 0)[0]} y1={P(0, 1, 0)[1]} x2={P(1, 1, 0)[0]} y2={P(1, 1, 0)[1]} stroke={AMB} strokeWidth={9 + 5 * Math.sin(f / 4)} strokeLinecap="round" opacity={ease(f, edgeGlow, 8)} />
        )}
        {ant && <Ant x={A[0] + 36} y={A[1] - 22} k={ik * Math.max(0.6, Math.min(1, s + 0.2))} rot={wig} />}
        {flag && <Flag x={B[0]} y={B[1]} k={ik * Math.max(0.6, Math.min(1, s + 0.2))} pulse={fp} />}
      </svg>
      {v !== OBV && ant && flag && ([['A', A[0] - 58 - ex * 0.9, A[1] - 18 + ex * 0.3], ['B', B[0] + 14, B[1] - 12]] as const).map(([t, x, y]) => (
        <div key={t} style={{ position: 'absolute', left: x, top: y, fontSize: Math.max(52, lk), fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{t}</div>
      ))}
      {labels && lab(0, labels[0], m1[0], m1[1] + 52 + ex * 0.3, false)}
      {labels && lab(1, labels[1], m2[0] - 24 - ex * 0.3, m2[1] + 8 - ex * 0.7, true)}
      {labels && lab(2, labels[2], m3[0] - 14 - ex * 0.2, m3[1] - 30 - ex * 1.2, true)}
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

/** Front (15 x 3) + top (15 x 5) faces: tf(f) = 0 oblique (as on the box) ... 1 flat net, u px per unit. */
const FoldFig: React.FC<{ x0: number; y0: number; u: number; tf: (f: number) => number; start: number; end?: number; topAt?: number; diag?: number; lineFull?: boolean; ant?: boolean; flag?: boolean; op?: number; bendDot?: number; ak?: number }> = ({
  x0, y0, u, tf, start, end = INF, topAt = start, diag, lineFull = false, ant = true, flag = true, op = 1, bendDot, ak = 0.8,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = tf(f);
  const s = (15 * u) / OB.L[0];
  const A: V2 = [x0, y0 + 8 * u];
  const FR: V2 = [x0 + 15 * u, y0 + 8 * u];
  const oFTL: V2 = [x0, y0 + 8 * u + OB.H[1] * s];
  const oFTR: V2 = [x0 + 15 * u, y0 + 8 * u + OB.H[1] * s];
  const FTL = mix(oFTL, [x0, y0 + 5 * u], t);
  const FTR = mix(oFTR, [x0 + 15 * u, y0 + 5 * u], t);
  const TBL = mix([oFTL[0] + OB.D[0] * s, oFTL[1] + OB.D[1] * s], [x0, y0], t);
  const TBR = mix([oFTR[0] + OB.D[0] * s, oFTR[1] + OB.D[1] * s], [x0 + 15 * u, y0], t);
  const bend = mix(FTL, FTR, 3 / 8);
  const p = lineFull ? 1 : diag === undefined ? 0 : ease(f, diag, 34);
  const topO = ease(f, topAt, 10);
  return (
    <svg width={1920} height={1080} style={{ ...FULL, opacity: op * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <polygon points={pp([A, FR, FTR, FTL])} fill={FRONT} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
      {topO > 0 && <polygon points={pp([FTL, FTR, TBR, TBL])} fill={TOP} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" opacity={topO} />}
      {p > 0 && <path d={`M${A[0]},${A[1]} L${bend[0]},${bend[1]} L${TBR[0]},${TBR[1]}`} pathLength={1} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} />}
      {bendDot !== undefined && f >= bendDot && <circle cx={bend[0]} cy={bend[1]} r={12} fill={AMB} stroke="#fff" strokeWidth={3} transform={`rotate(0)`} opacity={ease(f, bendDot, 8)} />}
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
const PCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 130, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      An ant walks on the outside of a closed box that is {mk(m1, '15 long, 5 wide and 3 tall')}. It goes from corner A to the {mk(m2, 'opposite corner B')}. Let <i>d</i> be the length of its {mk(m3, 'shortest path')}. What is {mk(m4, <><i>d</i>²</>)}?
    </div>
  );
};
const CHOICES = ['259', '289', '349', '409', '529'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : sinp(f, pulses[i]);
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 12px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.06 * p) * Math.min(1.06, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; l2: number }> = ({ x, y, w, l2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Your turn! A closed box is <b>10 long, 4 wide and 3 tall</b>.
      <span style={{ opacity: ease(f, l2, 10) }}> An ant crawls on the outside to the opposite corner. Its <b>shortest path</b> has length <i>d</i>. What is <b><i>d</i>²</b>?</span>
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
const TC3 = '#3c83f6'; // the shortest side
const TC5 = AMB; // the middle side
const TC15 = VIO; // the longest side
const TS = (n: string, w = 84, h = 70, size = 48) => (
  <span style={{ display: 'inline-flex', width: w, height: h, alignItems: 'center', justifyContent: 'center', borderRadius: 16, background: n === '3' ? TC3 : n === '5' ? TC5 : TC15, color: '#fff', fontSize: size, fontWeight: 900 }}>{n}</span>
);
const NotToScale: React.FC<{ x: number; y: number }> = ({ x, y }) => <Label x={x} y={y} start={0} size={48} color={MET} center={false}>Not to scale</Label>;
/** last frame of a line's audio: the chime goes here, never over the number */
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- intro ----------
const IO: V2 = [336, 740];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <BoxFig o={IO} s={1.3} lk={64} ik={1.3} flagPulse={[0, INF]} />
      <div style={{ position: 'absolute', left: 960, top: 190, transform: `translateX(-50%) scale(${pop(f, wf(scene, 0, 'which route'))})`, opacity: ease(f, wf(scene, 0, 'which route'), 6), fontSize: 180, fontWeight: 900, lineHeight: 1, color: AMB }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const [t15, t5, t3] = sq(scene, 1, 'fifteen five three', 'box is');
  const [a, b] = [wf(scene, 2, 'corner a'), wf(scene, 2, 'corner b')];
  const ch = wf(scene, 3, 'the choices');
  return (
    <>
      <BoxFig o={[IO[0] + (102 - IO[0]) * k, IO[1] - 60 * k]} s={1.3 - 0.5 * k} lk={64 - 10 * k} ik={1.3 - 0.3 * k} pulses={[[t15], [t3], [t5]]} wiggle={[a, at(scene, 3)]} flagPulse={[b, at(scene, 3)]} />
      <NotToScale x={300} y={780} />
      <PCard x={1000} w={880} start={24} m1={t15} m2={wf(scene, 2, 'opposite corner')} m3={wf(scene, 3, 'shortest path')} m4={wf(scene, 3, 'what is d squared')} />
      <ChoiceRow x={1000} y={640} start={28} pulses={[0, 6, 12, 18, 24].map((d) => ch + d)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = wf(scene, 0, 'this bottom corner'), s2 = wf(scene, 0, 'opposite corner');
  const g = wf(scene, 1, 'outside faces'), no = wf(scene, 1, 'no shortcuts');
  const goal = wf(scene, 2, 'd times d');
  return (
    <>
      <BoxFig o={[102, 680]} s={0.8} glow={[g, g + 22, g + 44]} flagPulse={[s2, s2 + 70]} />
      <NotToScale x={300} y={780} />
      <PCard x={1000} w={880} m4={goal} />
      <ChoiceRow x={1000} y={640} />
      <Chip x={136} y={745} start={s1} color={GRN} size={48} center>start</Chip>
      <Chip x={800} y={318} start={s2} color={AMB} size={48} center>far corner</Chip>
      <Chip x={310} y={135} start={g} color={VIO} size={48} center soft>outside faces only</Chip>
      <div style={{ position: 'absolute', left: 60, top: 240, width: 600, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, no, 10) }}>
        <svg width={130} height={130} viewBox="-70 -70 140 140" style={{ flexShrink: 0 }}><NoDrill x={0} y={0} k={0.95} /></svg>
        <div style={{ fontSize: 48, fontWeight: 900, color: RED, lineHeight: 1.15 }}>no shortcut through the middle</div>
      </div>
      <Chip x={1440} y={745} start={goal} color={GRN} size={56} center><span>goal: <i>d</i>² = <i>d</i> × <i>d</i></span></Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <PCard w={1820} y={118} />
    <ChoiceRow x={60} y={375} />
    <BoxFig o={[200, 765]} />
    <NotToScale x={860} y={785} />
    <Countdown scene={scene} seconds={5} x={1560} y={606} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={118} w={1820} l2={0} />
    <BoxFig o={[200, 765]} s={1.2} v={OBV} labels={['10', '3', '4']} />
    <NotToScale x={860} y={785} />
    <Countdown scene={scene} seconds={5} x={1560} y={606} tick={TICK} />
  </>
);

// ---------- solution 1: unfold ----------
const NX = 820, NY = 300, NU = 45; // the to-scale net: 675 x 360 px
const NB = NY + 8 * NU, NR = NX + 15 * NU, NM = (NX + NR) / 2;
const Sides: React.FC<{ a3: number; a5: number }> = ({ a3, a5 }) => (
  <>
    <Label x={NR + 24} y={NB - 1.5 * NU - 34} start={a3} size={56} weight={900} center={false}>3</Label>
    <Label x={NR + 24} y={NY + 2.5 * NU - 34} start={a5} size={56} weight={900} center={false}>5</Label>
  </>
);
const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const k = ease(f, L3 - 14, 20);
  const o: V2 = [140 - 40 * k, 740 - 40 * k], s = 1 - 0.42 * k;
  const A = pt([140, 740], 1, OB, 0, 0, 0), B = pt([140, 740], 1, OB, 1, 1, 1);
  const fs = wf(scene, 2, 'fold the top') + 20;
  const [s3, s5] = sq(scene, 3, 'three five', 'flat rectangle');
  const e8 = wf(scene, 3, 'eight tall'), l15 = wf(scene, 3, 'fifteen long');
  return (
    <>
      <BoxFig o={o} s={s} op={1 - 0.45 * k} end={L4 + 12} glow={[wf(scene, 1, 'front face'), wf(scene, 1, 'top face')]} glowHold edgeGlow={wf(scene, 1, 'joined')} edgeGlowEnd={L3 - 14} />
      <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(f, 10, 12) * (1 - ease(f, L2 - 20, 10)) }}>
        <path d={`M${A[0]},${A[1]} Q620,284 ${B[0]},${B[1]}`} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
        <text x={620} y={425} fontSize={90} fontWeight={900} fill={AMB} textAnchor="middle">?</text>
      </svg>
      <Chip x={620} y={200} center start={wf(scene, 0, 'flatten')} end={L2} color={VIO} size={56}>flatten it</Chip>
      <Chip x={620} y={300} center start={wf(scene, 1, 'two faces')} end={L3 - 14} color={GRN} soft size={56}>2 faces, 1 shared edge</Chip>
      <FoldFig x0={NX} y0={NY} u={NU} tf={(ff) => ease(ff, fs, 70)} start={L3 + 6} diag={wf(scene, 4, 'straight line')} />
      <Label x={NM} y={NY - 110} start={wf(scene, 2, 'opening a lid')} end={L4} size={52} color={VIO}>like opening a lid</Label>
      <Label x={NM + 170} y={NB - 1.5 * NU - 30} start={wf(scene, 2, 'with the front')} size={48} color={EDGE}>front</Label>
      <Label x={NX + 120} y={NY + 20} start={wf(scene, 2, 'with the front')} size={48} color={EDGE}>top</Label>
      <Sides a3={s3} a5={s5} />
      <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NB} dir="l" start={s3} />
      <EqSplit x={620} y={NY + 140} center parts={[[T`3 + 5`, s3], [T`= 8`, e8]]} lastColor={GRN} />
      <Bracket x1={NX} y1={NB + 30} x2={NR} y2={NB + 30} dir="b" start={l15} />
      <Label x={NM} y={NB + 45} start={l15} size={56} weight={900}>15</Label>
    </>
  );
};

const Pyth: SceneComponent = ({ scene }) => {
  const fb = wf(scene, 2, 'fold the lid') + 4;
  const l1 = (p: string) => wf(scene, 0, p);
  const l2 = (p: string) => wf(scene, 1, p);
  return (
    <>
      <Fade from={fb + 40}>{/* the other faces come back with the fold */}
        <BoxFig o={[NX, NB]} s={(15 * NU) / OB.L[0]} labels={null} ant={false} flag={false} hidden={false} start={fb + 40} />
      </Fade>
      <FoldFig x0={NX} y0={NY} u={NU} tf={(ff) => 1 - ease(ff, fb, 46)} start={-20} lineFull bendDot={fb + 52} />
      <Fade from={-20} to={fb - 4}>
        <Sides a3={-20} a5={-20} />
        <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NB} dir="l" start={-20} />
        <Bracket x1={NX} y1={NB + 30} x2={NR} y2={NB + 30} dir="b" start={-20} />
        <Label x={NX - 75} y={NY + 146} start={-20} size={56} weight={900}>8</Label>
        <Label x={NM} y={NB + 45} start={-20} size={56} weight={900}>15</Label>
      </Fade>
      <EqSplit x={80} y={250} size={72} parts={[[T`d^2 =\,`, l1('d squared')], [T`8^2`, l1('eight squared')], [T`+\:15^2`, l1('fifteen squared')]]} />
      <EqSplit x={80} y={370} size={72} parts={[[T`d^2 =\,`, l2('sixty four')], [T`64`, l2('sixty four')], [T`+\:225`, l2('two hundred twenty five')]]} />
      <Chip x={80} y={510} start={l2('less than')} color={GRN} soft size={56}>a bit less than 300</Chip>
      <Label x={NM} y={NY - 40} start={fb + 52} size={52} color={AMB} weight={900}>bends over the edge</Label>
    </>
  );
};

// ---------- solution 1: the other unfoldings ----------
const BY = [215, 410, 605];
const Others: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const [b1, b2, b3] = BY;
  const nu = 20;
  const ans = l(4, 'two hundred eighty nine', 3);
  const win = l(3, 'smallest square');
  return (
    <>
      <ChoiceRow x={600} y={115} greenAt={l(4, 'choice b')} />
      <Chime start={endOf(scene, 4)} />
      {/* band 1: front + top = 15 x 8 */}
      <Card x={40} y={b1} w={1840} h={190} start={-20} color={C.line} />
      <Card x={40} y={b1} w={1840} h={190} start={win} color={OK} />
      <Net x={70} y={b1 + 20} u={nu} W={15} H={8} rects={[[0, 0, 15, 3, FRONT], [0, 3, 15, 5, TOP]]} start={-20} diag={-40} ak={0.5} />
      <EqSplit x={560} y={b1 + 18} parts={[[T`8^2 + 15^2 = 64 + 225`, -20]]} size={56} />
      <EqSplit x={560} y={b1 + 103} parts={[[T`d^2 = 64 + 225`, l(3, 'd squared')], [T`= 289`, ans]]} size={56} lastColor={OK} />
      <Chip x={1230} y={b1 + 14} start={win} end={ans} color={OK} size={48}>smallest = shortest</Chip>
      <div style={{ position: 'absolute', left: 1470, top: b1 + 20, width: 300, height: 150, borderRadius: 40, background: OK, color: '#fff', display: f >= ans ? 'flex' : 'none', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, ans)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>289</div>
      {/* band 2: left end + top face, joined along a 5 edge = 18 x 5 */}
      <Fade from={L(0)} to={L(3)} lo={0.45}>
        <Card x={40} y={b2} w={1840} h={190} start={0} color={C.line} />
        <Net x={70} y={b2 + 58} u={nu} W={18} H={5} rects={[[0, 0, 3, 5, END], [3, 0, 15, 5, TOP]]} start={l(0, 'pair three')} diag={l(0, 'eighteen long')} dcol={MET} ak={0.5} />
        <Label x={450} y={b2 + 78} start={l(0, 'five wide')} size={52} weight={900} center={false}>5</Label>
        <Label x={560} y={b2 + 16} start={l(0, 'pair three')} size={48} color={EDGE} center={false}>left end + top</Label>
        <EqSplit x={560} y={b2 + 92} parts={[[T`3 + 15`, l(0, 'three with fifteen')], [T`= 18`, l(0, 'eighteen long')]]} size={56} />
        <EqSplit x={960} y={b2 + 92} parts={[[T`18^2 + 5^2`, l(1, 'eighteen squared')], [T`= 324 + 25`, l(1, 'three hundred twenty four')], [T`= 349`, l(1, 'three hundred forty nine')]]} size={56} />
      </Fade>
      {/* band 3: front + right end, joined along a 3 edge = 20 x 3 */}
      <Fade from={L(2)} to={L(3)} lo={0.45}>
        <Card x={40} y={b3} w={1840} h={190} start={0} color={C.line} />
        <Net x={70} y={b3 + 80} u={nu} W={20} H={3} rects={[[0, 0, 15, 3, FRONT], [15, 0, 5, 3, END]]} start={l(2, 'pair five')} diag={l(2, 'twenty long')} dcol={MET} ak={0.5} />
        <Label x={490} y={b3 + 80} start={l(2, 'three wide')} size={52} weight={900} center={false}>3</Label>
        <Label x={560} y={b3 + 16} start={l(2, 'pair five')} size={48} color={EDGE} center={false}>front + right end</Label>
        <EqSplit x={560} y={b3 + 92} parts={[[T`5 + 15`, l(2, 'five with fifteen')], [T`= 20`, l(2, 'twenty long')]]} size={56} />
        <EqSplit x={960} y={b3 + 92} parts={[[T`20^2 + 3^2`, l(2, 'twenty squared')], [T`= 409`, l(2, 'four hundred nine')]]} size={56} />
      </Fade>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const [t3, t5, t15] = sq(scene, 0, 'three five fifteen', 'three sides');
  const L4 = L(4), L6 = L(6), L7 = L(7);
  const pair = l(6, 'two shortest');
  const snap = ease(f, pair + 4, 20);
  const bars = [[30, l(4, 'thirty'), 470], [90, l(5, 'ninety'), 570], [150, l(5, 'one hundred fifty'), 670]] as const;
  const rowTiles = [['3', '5'], ['3', '15'], ['5', '15']];
  const rowStart = [l(4, 'three times five'), l(5, 'three and fifteen'), l(5, 'five and fifteen')];
  const X0 = 1330, Y0 = 230, U = 55;
  const blk = (x: number, y: number, w: number, h: number, c: string, from: number, label: string) => (
    <Fade from={from} to={L4}>
      <div style={{ position: 'absolute', left: X0 + x * U, top: Y0 + y * U, width: w * U, height: h * U, background: c, border: '4px solid #fff', borderRadius: 10, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
    </Fade>
  );
  return (
    <>
      <BoxFig o={[560, 740]} end={L(3)} pulses={[[t15], [t3], [t5]]} />
      <Tile x={760} y={130} n="3" color={TC3} start={t3} ring={pair + 24} />
      <Tile x={930 - 38 * snap} y={130} n="5" color={TC5} start={t5} ring={pair + 24} />
      <Tile x={1100 + 80 * snap} y={130} n="15" color={TC15} start={t15} />
      <Fade from={l(3, 'eight by eight')} to={L4}>
        <div style={{ position: 'absolute', left: X0 - 4, top: Y0 - 4, width: 8 * U + 8, height: 8 * U + 8, border: `4px solid ${MET}`, borderRadius: 12, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: X0, top: Y0 + 8 * U + 8, width: 8 * U, textAlign: 'center', fontSize: 48, fontWeight: 900, color: EDGE }}>8 × 8</div>
      </Fade>
      {blk(0, 5, 3, 3, TC3, l(3, 'three square'), '3 × 3')}
      {blk(3, 0, 5, 5, TC5, l(3, 'five square'), '5 × 5')}
      {blk(0, 0, 3, 5, VIO, l(3, 'two three'), '3 × 5')}
      {blk(3, 5, 5, 3, VIO, l(3, 'five strips'), '3 × 5')}
      <EqSplit x={80} y={500} end={L4} parts={[[T`8^2 = 3^2 + 5^2`, l(3, 'five square')], [T`+\:2 \times (3 \times 5)`, l(3, 'five strips')]]} />
      <Fade to={L6}>
        <EqSplit x={80} y={265} parts={[[T`3^2`, l(1, 'three squared')], [T`+\:5^2`, l(1, 'five squared')], [T`+\:15^2`, l(1, 'fifteen squared')], [T`= 9 + 25 + 225`, l(1, 'fifteen squared') + 14], [T`= 259`, l(1, 'two hundred fifty nine')]]} lastColor={GRN} />
        <EqSplit x={80} y={360} parts={[[T`259 + {}`, l(2, 'each one')], [T`2 \times {}`, l(2, 'two times')], [<Hole key="h1" />, l(2, 'product')], [T`{}\times {}`, l(2, 'sides')], [<Hole key="h2" />, l(2, 'put together')]]} />
        {rowTiles.map((tl, k) => (
          <Fade key={k} from={rowStart[k]}>
            <div style={{ position: 'absolute', left: 80, top: bars[k][2] + 4, display: 'flex', gap: 8 }}>{tl.map((n) => <span key={n}>{TS(n, n === '15' ? 100 : 84)}</span>)}</div>
          </Fade>
        ))}
        <EqSplit x={284} y={470} size={56} parts={[[T`3 \times 5`, rowStart[0]], [T`= 15`, l(4, 'is fifteen')]]} />
        <EqSplit x={652} y={470} size={56} parts={[[T`2 \times 15`, l(4, 'twice that')], [T`= 30`, l(4, 'thirty')]]} />
        <EqSplit x={1056} y={470} size={56} parts={[[T`259 + 30`, l(4, 'two hundred fifty nine')], [T`= 289`, l(4, 'two hundred eighty nine')]]} lastColor={GRN} />
        <EqSplit x={652} y={570} size={56} parts={[[T`+\,90`, bars[1][1]]]} />
        <EqSplit x={1056} y={570} size={56} parts={[[T`259 + 90 = 349`, bars[1][1] + 8]]} />
        <EqSplit x={652} y={670} size={56} parts={[[T`+\,150`, bars[2][1]]]} />
        <EqSplit x={1056} y={670} size={56} parts={[[T`259 + 150 = 409`, bars[2][1] + 8]]} />
        {bars.map(([v, st, y], k) => {
          const w = ease(f, st + 6, 24) * v * 1.9;
          return w < 2 ? null : <div key={k} style={{ position: 'absolute', left: 1572, top: y + 12, width: w, height: 54, borderRadius: 14, background: k === 0 ? OK : AMB }} />;
        })}
      </Fade>
      <Chip x={960} y={300} center start={pair} end={L7} color={GRN} size={56}>two shortest sides together</Chip>
      <Chip x={960} y={300} center start={l(7, 'when would')} color={VIO} size={56}>When to use it</Chip>
      <Label x={960} y={420} start={l(7, 'any corner')} size={56}>Corner to far corner, on the outside of a box</Label>
      <BoxFig o={[560, 765]} s={0.8} start={L6} pulses={[[], [pair], [pair + 8]]} />
    </>
  );
};

// ---------- traps ----------
const TX = 1000, TW = 880;
const TrapCard: React.FC<{ y: number; h: number; on: number; off: number; head: string; note: string; noteAt: number; children: React.ReactNode }> = ({ y, h, on, off, head, note, noteAt, children }) => {
  const f = useCurrentFrame();
  if (f < on) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: (f < off ? 1 : 0.4) * ease(f, on, 10) }}>
      <Card x={TX} y={y} w={TW} h={h} start={on} color={RED} />
      <Label x={TX + 24} y={y + 8} start={on} size={52} weight={900} color={RED} center={false}>{head}</Label>
      <Label x={TX + 290} y={y + 10} start={noteAt} size={48} color={RED} center={false}>{note}</Label>
      {children}
    </div>
  );
};
/** a labelled strip on the left while its trap card is up */
const Strip: React.FC<{ W: number; H: number; u: number; rects: R[]; from: number; to: number; dcol: string }> = ({ W, H, u, rects, from, to, dcol }) => {
  const x = 130, y = 470 - (H * u) / 2;
  return (
    <>
      <Net x={x} y={y} u={u} W={W} H={H} rects={rects} start={from} end={to} diag={from + 10} dcol={dcol} />
      <Label x={x - 45} y={y + (H * u) / 2 - 34} start={from} end={to} size={56} weight={900}>{H}</Label>
      <Label x={x + (W * u) / 2} y={y + H * u + 16} start={from} end={to} size={56} weight={900}>{W}</Label>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const o: V2 = [110, 640], s = 0.78;
  const [t3, t5, t15] = sq(scene, 4, 'three five fifteen', 'fifty nine is');
  const out = l(5, 'but our ant');
  return (
    <>
      <Strip W={15} H={8} u={48} rects={[[0, 0, 15, 3, FRONT], [0, 3, 15, 5, TOP]]} from={0} to={L(2)} dcol={GRN} />
      <Strip W={20} H={3} u={38} rects={[[0, 0, 15, 3, FRONT], [15, 0, 5, 3, END]]} from={L(2)} to={L(3)} dcol={RED} />
      <Strip W={18} H={5} u={38} rects={[[0, 0, 3, 5, END], [3, 0, 15, 5, TOP]]} from={L(3)} to={L(4)} dcol={RED} />
      <BoxFig o={o} s={s} v={OBT} start={L(4)} pulses={[[t15], [t3], [t5]]} />
      <Path pts={[pt(o, s, OBT, 0, 0, 0), pt(o, s, OBT, 1, 1, 1)]} start={l(5, 'straight tunnel')} dur={26} color={RED} w={8} dash="0.028 0.02" />
      <Win from={out}>
        <svg width={1920} height={1080} style={FULL}><NoDrill x={640} y={290} k={0.85} /></svg>
      </Win>
      <Chip x={360} y={248} center start={out} color={RED} size={48}>✗ outside only</Chip>
      <TrapCard y={115} h={235} on={L(0) + 6} off={L(2)} head="E  529" note="adds, then squares" noteAt={l(0, 'squares the sum')}>
        <EqSplit size={56} x={TX + 24} y={185} parts={[[T`8 + 15`, l(0, 'eight plus fifteen')], [T`= 23`, l(0, 'is twenty three')]]} />
        <EqSplit size={56} x={TX + 430} y={185} parts={[[T`23^2 = 529`, l(0, 'twenty three squared')]]} color={RED} />
        <EqSplit size={56} x={TX + 24} y={262} parts={[[<span key="a" style={{ color: OK, fontSize: 48 }}>square first:</span>, l(1, 'square each')], [T`8^2 + 15^2`, l(1, 'then add')]]} lastColor={OK} />
      </TrapCard>
      <TrapCard y={360} h={152} on={L(2) + 6} off={L(3)} head="D  409" note="longest of our three" noteAt={l(2, 'longest of')}>
        <EqSplit size={56} x={TX + 24} y={430} parts={[[T`20^2 + 3^2 = 409`, l(2, 'twenty by three')]]} />
      </TrapCard>
      <TrapCard y={522} h={152} on={L(3) + 6} off={L(4)} head="C  349" note="not the shortest" noteAt={l(3, 'not the shortest')}>
        <EqSplit size={56} x={TX + 24} y={592} parts={[[T`18^2 + 5^2 = 349`, l(3, 'eighteen by five')]]} />
      </TrapCard>
      <TrapCard y={684} h={152} on={L(4) + 6} off={INF} head="A  259" note="no extra: a tunnel" noteAt={l(5, 'straight tunnel')}>
        <EqSplit size={56} x={TX + 24} y={754} parts={[[T`3^2`, t3], [T`+\:5^2`, t5], [T`+\:15^2`, t15], [T`= 259`, t15 + 20]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t10, t4, t3] = sq(scene, 0, 'ten four three', 'closed box is');
  return (
    <>
      <BoxFig o={[110, 640]} s={1.05} v={OBV} labels={['10', '3', '4']} labelAt={[t10, t3, t4]} ant={f >= wf(scene, 1, 'ant crawls')} flag={f >= wf(scene, 1, 'opposite corner')} />
      <NotToScale x={300} y={740} />
      <VCard x={960} y={170} w={920} l2={at(scene, 1)} />
      <Chip x={1420} y={650} center start={wf(scene, 1, 'what is d squared')} color={VIO} size={64}><span><i>d</i>² = ?</span></Chip>
    </>
  );
};

// ---------- variant answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const [a3, a4] = sq(scene, 0, 'three four', 'together');
  const seven = l(0, 'is seven');
  const snap = ease(f, seven - 6, 18);
  const mx = 1200, my = 200;
  return (
    <>
      <Chime start={endOf(scene, 2)} />
      <BoxFig o={[1080, 640]} s={0.95} v={OBV} labels={['10', '3', '4']} pulses={[[l(0, 'ten stands')], [a3], [a4]]} end={l(1, 'unfold') + 4} />
      <Tile x={100} y={130} w={120} n="3" color={TC3} start={a3} />
      <Tile x={330 - 40 * snap} y={130} w={120} n="4" color={TC5} start={a4} />
      <Tile x={690} y={130} w={120} n="10" color={TC15} start={l(0, 'ten stands')} />
      <Label x={255} y={138} start={l(0, 'three plus') + 8} size={64} weight={900}>+</Label>
      <EqSplit x={424} y={140} parts={[[T`= 7`, seven]]} size={64} lastColor={GRN} />
      <Net x={mx} y={my} u={42} W={10} H={7} rects={[[0, 0, 10, 3, FRONT], [0, 3, 10, 4, TOP]]} start={l(1, 'unfold')} diag={l(1, 'd squared')} />
      <Label x={mx - 40} y={my + 113} start={l(1, 'seven by ten')} size={56} weight={900}>7</Label>
      <Label x={mx + 210} y={my + 304} start={l(1, 'seven by ten', 2)} size={56} weight={900}>10</Label>
      <EqSplit x={80} y={290} parts={[[T`d^2 =\,`, l(1, 'd squared')], [T`7^2`, l(1, 'seven squared')], [T`+\:10^2`, l(1, 'ten squared')], [T`= 49`, l(1, 'forty nine')], [T`+\:100`, l(1, 'one hundred')]]} />
      <EqSplit x={80} y={390} size={100} parts={[[T`d^2 = 149`, l(2, 'one hundred forty nine', 3)]]} lastColor={OK} />
      <EqSplit x={80} y={570} size={56} parts={[[T`3 + 10`, l(3, 'three and ten')], [T`= 13`, l(3, 'thirteen by four')]]} />
      <Net x={mx} y={674} u={34} W={13} H={4} rects={[[0, 0, 3, 4, END], [3, 0, 10, 4, TOP]]} start={l(3, 'three and ten')} diag={l(3, 'thirteen by four')} dcol={MET} dw={5} ant={false} flag={false} op={0.85} />
      <Label x={mx + 221} y={606} start={l(3, 'thirteen by four')} size={52} weight={900} color={EDGE}>13</Label>
      <Label x={mx + 460} y={708} start={l(3, 'thirteen by four', 2)} size={52} weight={900} color={EDGE} center={false}>4</Label>
      <EqSplit x={80} y={660} size={56} parts={[[T`13^2 + 4^2`, l(3, 'thirteen by four', 2) + 8], [T`= 169`, l(3, 'one hundred sixty nine')], [T`+\:16`, l(3, 'plus sixteen')], [T`= 185`, l(3, 'one hundred eighty five')]]} />
      <EqSplit x={80} y={750} size={56} parts={[[T`185 > 149`, l(3, 'one hundred eighty five', 3) + 14]]} lastColor={RED} />
    </>
  );
};

// ---------- recap ----------
const RCARD: React.CSSProperties = { position: 'absolute', left: 100, top: 220, background: '#fff', borderRadius: 28, padding: '20px 36px', boxSizing: 'border-box', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const two = wf(scene, 1, 'two shortest');
  const loop = (ff: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * ff) / 110);
  return (
    <>
      <Fade to={L2 - 4}>
        <div style={{ ...RCARD, width: 840 }}>
          Path on a box? <span style={{ color: VIO }}>Unfold</span> the faces flat. The shortest path is a <span style={{ color: OK }}>straight line</span>.
        </div>
      </Fade>
      <FoldFig x0={1060} y0={300} u={32} tf={loop} start={wf(scene, 0, 'unfold')} end={L2 - 4} lineFull ak={0.55} />
      <Fade from={L2}>
        <div style={{ ...RCARD, width: 1000 }}>
          Corner to far corner: put the <span style={{ color: OK }}>two shortest sides</span> together, then Pythagoras.
        </div>
        <div style={{ position: 'absolute', left: 1220, top: 245, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, two, 10) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: `6px solid ${OK}`, borderRadius: 28, padding: '10px 18px', fontSize: 72, fontWeight: 900 }}>
            {TS('3', 120, 100, 64)}<span>+</span>{TS('5', 120, 100, 64)}
          </div>
          <div style={{ opacity: ease(f, two + 24, 10) }}>{TS('15', 140, 100, 64)}</div>
        </div>
        <Net x={1240} y={460} u={35} W={15} H={8} rects={[[0, 0, 15, 3, FRONT], [0, 3, 15, 5, TOP]]} start={two + 24} diag={wf(scene, 1, 'together')} />
        <Label x={1200} y={566} start={two + 24} size={56} weight={900}>8</Label>
        <Label x={1502} y={752} start={two + 24} size={56} weight={900}>15</Label>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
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
        <BoxFig o={[290, 800]} start={-20} labelAt={[-20, -20, -20]} lk={100} ik={1.3} flagPulse={[0, 0]} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
