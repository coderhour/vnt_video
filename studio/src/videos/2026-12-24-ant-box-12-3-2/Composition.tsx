import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ant-box-12-3-2';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

/** Word frames estimated from each line's text (character position across the clip); no words.json. */
const WS = (s: Scene, i: number): [string, number][] => {
  const ln = s.lines[i];
  const t = ln.text.replace(/<[^>]*>/g, ' ').toLowerCase();
  return [...t.matchAll(/[a-z0-9']+/g)].map((m) => [m[0], Math.round(ln.frames * (0.04 + 0.9 * (m.index ?? 0) / t.length))] as [string, number]);
};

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
const OB: BV = { L: [-640, 0], H: [0, -160], D: [-200, -80] }; // 12, 2, 3 (checked in verify.py); start = front-bottom-right
const OBV: BV = { L: [700, 0], H: [0, -220], D: [200, -80] }; // variant 16, 5, 7; start = front-bottom-left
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

const Ant: React.FC<{ x: number; y: number; k?: number; rot?: number; flip?: boolean }> = ({ x, y, k = 1, rot = 0, flip = false }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -k : k},${k})`}>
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
const Pencil: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = -35 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-20} y={-150} width={40} height={30} rx={8} fill="#f5a3b5" />
    <rect x={-20} y={-122} width={40} height={14} fill={MET} />
    <rect x={-20} y={-108} width={40} height={170} fill={AMB} />
    <polygon points="-20,62 20,62 0,120" fill="#f3d9b1" />
    <polygon points="-7,102 7,102 0,120" fill="#333" />
  </g>
);
const sinp = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

type BoxProps = {
  o: V2; s?: number; v?: BV; start?: number; end?: number; op?: number;
  labels?: [string, string, string] | null; labelAt?: [number, number, number]; lo?: [number, number][]; pulses?: [number[], number[], number[]];
  glow?: (number | undefined)[]; glowHold?: boolean; edgeGlow?: number; edgeGlowEnd?: number;
  wiggle?: [number, number]; flagPulse?: [number, number]; ant?: boolean; flag?: boolean; lk?: number; ik?: number;
  letters?: boolean; ns?: boolean;
};
const BoxFig: React.FC<BoxProps> = ({
  o, s = 1, v = OB, start = 0, end = INF, op = 1, labels = ['12', '2', '3'], labelAt = [0, 0, 0], pulses = [[], [], []],
  glow = [], glowHold = false, edgeGlow, edgeGlowEnd = INF, wiggle, flagPulse, ant = true, flag = true, lk = 54, ik = 1, letters = true, ns = false, lo = [[0, 0], [0, 0], [0, 0]],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const mir = v.L[0] < 0;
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
  const lab = (i: number, text: string, x: number, y: number, side: 'c' | 'l' | 'r') => {
    const p = Math.max(0, ...pulses[i].map((q) => sinp(f, q)));
    const tx = side === 'c' ? '-50%' : side === 'l' ? '-100%' : '0%';
    return (
      <div key={i} style={{ position: 'absolute', left: x, top: y - 34, transform: `translateX(${tx}) scale(${1 + 0.28 * p})`, transformOrigin: side === 'l' ? '100% 50%' : side === 'r' ? '0% 50%' : '50% 50%', fontSize: lk, fontWeight: 900, lineHeight: 1.2, color: p > 0.1 ? VIO : C.ink, opacity: ease(f, labelAt[i], 8), whiteSpace: 'nowrap' }}>{text}</div>
    );
  };
  const m1 = P(0.5, 0, 0), m2 = P(0, 0.5, 0), m3 = P(0, 1, 0.5);
  const dir = mir ? 1 : -1;
  const kk = ik * Math.max(0.6, Math.min(1, s + 0.2));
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
        {ant && <Ant x={A[0] - dir * 36} y={A[1] - 22} k={kk} rot={wig} flip={mir} />}
        {flag && <Flag x={B[0]} y={B[1]} k={kk} pulse={fp} />}
      </svg>
      {letters && mir && (
        <>
          <div style={{ position: 'absolute', left: A[0] + 40, top: A[1] + 6, transform: 'translate(-50%, 0)', fontSize: 56, fontWeight: 900, color: C.ink }}>A</div>
          <div style={{ position: 'absolute', left: B[0] - 46, top: B[1] - 62, transform: 'translate(-50%, 0)', fontSize: 56, fontWeight: 900, color: C.ink }}>B</div>
        </>
      )}
      {labels && lab(0, labels[0], m1[0], m1[1] + 52, 'c')}
      {labels && lab(1, labels[1], m2[0] + dir * 24 + lo[1][0], m2[1] + 8 + lo[1][1], mir ? 'r' : 'l')}
      {labels && lab(2, labels[2], m3[0] + dir * 14 + lo[2][0], m3[1] - 30 + lo[2][1], mir ? 'r' : 'l')}
      {ns && <div style={{ position: 'absolute', left: m1[0], top: A[1] + 96, transform: 'translateX(-50%)', fontSize: 44, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>Not to scale</div>}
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
/** mirror: the start (ant) is bottom right and the far corner top left (rects are given as for the unmirrored net). */
const Net: React.FC<{ x: number; y: number; u: number; W: number; H: number; rects: R[]; start?: number; end?: number; diag?: number; dcol?: string; dw?: number; ant?: boolean; flag?: boolean; op?: number; ak?: number; mirror?: boolean }> = ({
  x, y, u, W, H, rects, start = 0, end = INF, diag, dcol = GRN, dw = 8, ant = true, flag = true, op = 1, ak = 0.6, mirror = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = mirror ? x + u * W : x, y1 = y + u * H, x2 = mirror ? x : x + u * W, y2 = y;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const p = diag === undefined ? 0 : ease(f, diag, 34);
  return (
    <svg width={1920} height={1080} style={{ ...FULL, opacity: op * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {rects.map(([rx, ry, rw, rh, fill], i) => (
        <rect key={i} x={x + u * (mirror ? W - rx - rw : rx)} y={y + u * (H - ry - rh)} width={u * rw} height={u * rh} fill={fill} stroke={EDGE} strokeWidth={3} strokeLinejoin="round" />
      ))}
      {diag !== undefined && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={dcol} strokeWidth={dw} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />}
      {ant && <Ant x={x1 + (mirror ? -1 : 1) * (26 * ak + 4)} y={y1 - 14 * ak - 4} k={ak} flip={mirror} />}
      {flag && <Flag x={x2} y={y2} k={ak} />}
    </svg>
  );
};

/** Front (12 x 2) + top (12 x 3) faces: tf(f) = 0 oblique (as on the box) ... 1 flat net, 53 px per unit when u = 53. Start bottom right. */
const FoldFig: React.FC<{ x0: number; y0: number; u: number; tf: (f: number) => number; start: number; end?: number; topAt?: number; diag?: number; lineFull?: boolean; ant?: boolean; flag?: boolean; op?: number; bendDot?: number; ak?: number }> = ({
  x0, y0, u, tf, start, end = INF, topAt = start, diag, lineFull = false, ant = true, flag = true, op = 1, bendDot, ak = 0.8,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = tf(f);
  const s = (12 * u) / 640;
  const A: V2 = [x0 + 12 * u, y0 + 5 * u];
  const FL: V2 = [x0, y0 + 5 * u];
  const oFTR: V2 = [A[0], A[1] - 160 * s];
  const oFTL: V2 = [x0, A[1] - 160 * s];
  const FTL = mix(oFTL, [x0, y0 + 3 * u], t);
  const FTR = mix(oFTR, [x0 + 12 * u, y0 + 3 * u], t);
  const TBL = mix([oFTL[0] - 200 * s, oFTL[1] - 80 * s], [x0, y0], t);
  const TBR = mix([oFTR[0] - 200 * s, oFTR[1] - 80 * s], [x0 + 12 * u, y0], t);
  const bend = mix(FTR, FTL, 0.4);
  const p = lineFull ? 1 : diag === undefined ? 0 : ease(f, diag, 34);
  const topO = ease(f, topAt, 10);
  return (
    <svg width={1920} height={1080} style={{ ...FULL, opacity: op * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <polygon points={pp([FL, A, FTR, FTL])} fill={FRONT} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
      {topO > 0 && <polygon points={pp([FTL, FTR, TBR, TBL])} fill={TOP} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" opacity={topO} />}
      {p > 0 && <path d={`M${A[0]},${A[1]} L${bend[0]},${bend[1]} L${TBL[0]},${TBL[1]}`} pathLength={1} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} />}
      {bendDot !== undefined && f >= bendDot && <circle cx={bend[0]} cy={bend[1]} r={12} fill={AMB} stroke="#fff" strokeWidth={3} opacity={ease(f, bendDot, 8)} />}
      {ant && <Ant x={A[0] - (24 * ak + 10)} y={A[1] - 14 * ak - 6} k={ak} flip />}
      {flag && topO > 0.5 && <Flag x={TBL[0]} y={TBL[1]} k={ak} />}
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      The box shown is {mk(m1, '12 by 3 by 2')}. An ant crawls {mk(m2, 'on the outside')} of the box from {mk(m3, 'corner A to the opposite corner B')}. What is the length of the {mk(m4, 'shortest path')}?
    </div>
  );
};
const CHOICES = ['12', '13', '14', '15', '17'];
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Your turn! A closed box is <b>16 by 7 by 5</b>.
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
const TCA = '#3c83f6';
const TCB = AMB;
const TCC = VIO;
const TS = (n: string, w = 84, h = 70, size = 48) => (
  <span style={{ display: 'inline-flex', width: w, height: h, alignItems: 'center', justifyContent: 'center', borderRadius: 16, background: n === '2' || n === '5' ? TCA : n === '3' || n === '7' ? TCB : TCC, color: '#fff', fontSize: size, fontWeight: 900 }}>{n}</span>
);
const tcol = (n: string) => (n === '2' || n === '5' ? TCA : n === '3' || n === '7' ? TCB : TCC);

const Pop: React.FC<{ x: number; y: number; start: number; value: string; size?: number }> = ({ x, y, start, value, size = 170 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pen = wf(scene, 0, 'pencil');
  const wob = Math.sin(f / 5) * 6;
  return (
    <>
      <BoxFig o={[1000, 700]} s={1.05} flagPulse={[0, INF]} ns />
      <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(f, 0, 12) }}>
        <Pencil x={1500} y={530} k={1.5} rot={-35 + wob} />
      </svg>
      <Label x={1500} y={700} start={pen + 6} size={56} color={VIO} weight={900}>your best route?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 4, 'twelve thirteen fourteen fifteen seventeen');
  const [tw, th, to] = sq(scene, 1, 'twelve three two', 'box is');
  return (
    <>
      <BoxFig o={[880 + 120 * (1 - k), 700]} s={0.85 + 0.2 * (1 - k)} pulses={[[tw], [to], [th]]} wiggle={[at(scene, 2), at(scene, 3)]} flagPulse={[at(scene, 2), at(scene, 3)]} ns />
      <PCard x={1020} y={130} w={860} sz={48} m1={wf(scene, 1, 'twelve by three by two')} m2={wf(scene, 2, 'on the outside')} m3={wf(scene, 2, 'corner a')} m4={wf(scene, 3, 'shortest path')} />
      <ChoiceRow x={1020} y={640} size={48} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s1 = wf(scene, 0, 'this bottom corner');
  const s2 = wf(scene, 0, 'opposite corner');
  const g = wf(scene, 1, 'outside faces');
  return (
    <>
      <BoxFig o={[960, 700]} glow={[g, g + 22, g + 44]} flagPulse={[s2, s2 + 70]} ns />
      <Chip x={1120} y={640} start={s1} color={GRN} size={48} center>start</Chip>
      <Chip x={310} y={290} start={s2} color={AMB} size={48} center>far corner</Chip>
      <Chip x={1500} y={430} start={g} color={VIO} size={48} center soft>outside faces only</Chip>
      <div style={{ position: 'absolute', left: 1230, top: 530, width: 640, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(useCurrentFrame(), wf(scene, 1, 'no shortcuts'), 10) }}>
        <svg width={130} height={130} viewBox="-70 -70 140 140"><NoDrill x={0} y={0} k={0.95} /></svg>
        <div style={{ fontSize: 48, fontWeight: 900, color: RED, lineHeight: 1.15 }}>no shortcut through the middle</div>
      </div>
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    {variant ? <VCard x={60} y={140} w={1180} sz={48} l2={0} /> : <PCard w={1180} sz={48} y={140} />}
    {!variant && <ChoiceRow x={60} y={445} size={48} />}
    {variant ? <BoxFig o={[170, 720]} s={0.6} v={OBV} labels={['16', '5', '7']} letters={false} ns /> : <BoxFig o={[640, 730]} s={0.55} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: unfold ----------
const NX = 1060, NY = 250, NU = 53; // the to-scale net: 636 x 265 px
const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const o: V2 = [720, 760], s = 0.7;
  const A = pt(o, s, OB, 0, 0, 0), B = pt(o, s, OB, 1, 1, 1);
  const q = pt(o, s, OB, 0.5, 2.2, 0.5);
  const qm = pt(o, s, OB, 0.5, 1.45, 0.5);
  const fs = wf(scene, 2, 'fold the top') + 20;
  const fold = (ff: number) => ease(ff, fs, 70);
  const l3 = (p: string, k = 0) => wf(scene, 3, p, k);
  return (
    <>
      <BoxFig o={o} s={s} start={0} op={1 - 0.55 * ease(f, L3, 20)} end={L4 + 12} glow={[wf(scene, 1, 'front face'), wf(scene, 1, 'top face')]} glowHold edgeGlow={wf(scene, 1, 'joined')} edgeGlowEnd={L3} />
      <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(f, 10, 12) * (1 - ease(f, L2 - 20, 10)) }}>
        <path d={`M${A[0]},${A[1]} Q${q[0]},${q[1]} ${B[0]},${B[1]}`} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
        <text x={qm[0]} y={qm[1] - 12} fontSize={90} fontWeight={900} fill={AMB} textAnchor="middle">?</text>
      </svg>
      <Chip x={420} y={250} center start={wf(scene, 0, 'flatten')} end={L2} color={VIO} size={56}>flatten it</Chip>
      <Chip x={420} y={320} center start={wf(scene, 1, 'two faces')} end={L4} color={GRN} soft size={48}>2 faces</Chip>
      <Label x={420} y={420} start={wf(scene, 1, 'just two faces')} end={L3} size={48} color={MET}>a 3rd face = a detour</Label>
      <FoldFig x0={NX} y0={NY} u={NU} tf={fold} start={L3} topAt={L3 + 4} diag={wf(scene, 4, 'corner to corner')} />
      <Label x={NX + 300} y={170} start={wf(scene, 2, 'opening a lid')} end={L4} size={52} color={VIO}>like opening a lid</Label>
      <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NY + 5 * NU} dir="l" start={l3('two plus three')} end={INF} />
      <EqSplit x={800} y={NY + 90} center parts={[[T`2 + 3`, l3('two plus three')], [T`= 5`, l3('five tall')]]} lastColor={GRN} />
      <Bracket x1={NX} y1={NY + 5 * NU + 30} x2={NX + 12 * NU} y2={NY + 5 * NU + 30} dir="b" start={l3('twelve long')} />
      <Label x={NX + 6 * NU} y={NY + 5 * NU + 42} start={l3('twelve long')} size={56} weight={900}>12</Label>
      <Label x={NX + 6 * NU} y={NY + 4 * NU - 24} start={l3('two plus three')} size={56} weight={900}>2</Label>
      <Label x={NX + 6 * NU} y={NY + 1.5 * NU - 34} start={l3('plus three', 1)} size={56} weight={900}>3</Label>
    </>
  );
};

const Pyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fb = wf(scene, 2, 'fold the lid') + 4;
  const tf = (ff: number) => 1 - ease(ff, fb, 46);
  const l1 = (p: string, k = 0) => wf(scene, 0, p, k);
  const l2 = (p: string, k = 0) => wf(scene, 1, p, k);
  const sc = (NU * 12) / 640;
  return (
    <>
      <Fade from={fb + 40}>{/* the other faces and hidden edges come back with the fold */}
        <BoxFig o={[NX + 12 * NU, NY + 5 * NU]} s={sc} v={OB} labels={null} ant={false} flag={false} letters={false} start={fb + 40} />
      </Fade>
      <FoldFig x0={NX} y0={NY} u={NU} tf={tf} start={0} lineFull topAt={0} bendDot={fb + 52} />
      <Fade to={fb - 4}>
        <Bracket x1={NX - 30} y1={NY} x2={NX - 30} y2={NY + 5 * NU} dir="l" start={0} />
        <Bracket x1={NX} y1={NY + 5 * NU + 30} x2={NX + 12 * NU} y2={NY + 5 * NU + 30} dir="b" start={0} />
        <div style={{ position: 'absolute', left: NX - 60, top: NY + 2.5 * NU - 34, transform: 'translateX(-100%)', fontSize: 56, fontWeight: 900, opacity: ease(f, l1('five squared'), 8) }}>5</div>
        <Label x={NX + 6 * NU} y={NY + 5 * NU + 42} start={l1('twelve squared')} size={56} weight={900}>12</Label>
        <Label x={NX + 6 * NU} y={NY + 4 * NU - 24} start={0} size={56} weight={900}>2</Label>
        <Label x={NX + 6 * NU} y={NY + 1.5 * NU - 34} start={0} size={56} weight={900}>3</Label>
      </Fade>
      <EqSplit x={60} y={250} parts={[[T`5^2 + 12^2`, l1('five squared')], [T`= 25`, l1('twenty five')], [T`+ 144`, l1('one hundred forty four')]]} />
      <EqSplit x={60} y={350} parts={[[T`= 169`, l2('one hundred sixty nine')]]} lastColor={GRN} />
      <Chip x={60} y={450} start={l2('squared')} color={VIO} soft size={56}>length²</Chip>
      <Label x={NX + 300} y={NY - 70} start={fb + 52} size={48} color={AMB} weight={900}>bends over the edge</Label>
    </>
  );
};

// ---------- solution 1: the other unfoldings ----------
const BY = [215, 410, 605];
const Others: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const nu = 32;
  const b2 = BY[1], b3 = BY[2];
  const L5 = L(4), L6 = L(5);
  return (
    <>
      <ChoiceRow x={470} y={115} size={48} greenAt={L6} />
      <Chime start={lineEnd(scene, 5)} />
      {/* band 1: the 12 x 5 net */}
      <Card x={40} y={BY[0]} w={1840} h={190} start={0} color={C.line} end={L5} />
      <Card x={40} y={BY[0]} w={1840} h={190} start={L5} color={OK} />
      <Net x={70} y={BY[0] + 15} u={nu} W={12} H={5} rects={[[0, 0, 12, 2, FRONT], [0, 2, 12, 3, TOP]]} diag={6} ak={0.45} />
      <EqSplit x={520} y={BY[0] + 22} parts={[[T`5^2 + 12^2 = 169`, 0]]} size={56} />
      <EqSplit x={520} y={BY[0] + 106} parts={[[T`13 \times 13`, l(6, 'thirteen times thirteen')], [T`= 169`, l(6, 'one hundred sixty nine')]]} size={56} lastColor={OK} />
      <Chip x={1060} y={BY[0] + 70} start={L(3)} end={L5} color={AMB} size={48}>3 shapes, each twice</Chip>
      <Pop x={1690} y={BY[0] + 95} start={L6} value="13" />
      {/* band 2: right end face + top face = 14 x 3 */}
      <Fade from={L(0)} to={L5} lo={0.3}>
        <Card x={40} y={b2} w={1840} h={190} start={0} color={C.line} />
        <Net x={70} y={b2 + 47} u={nu} W={14} H={3} rects={[[0, 0, 2, 3, END], [2, 0, 12, 3, TOP]]} diag={L(0) + 80} dcol={MET} ant={false} flag={false} />
        <Label x={535} y={b2 + 61} start={l(0, 'three wide')} size={52} weight={900} center={false}>3</Label>
        <EqSplit x={640} y={b2 + 10} parts={[[T`2 + 12`, l(0, 'two with twelve')], [T`= 14`, l(0, 'fourteen long')]]} size={56} />
        <EqSplit x={640} y={b2 + 104} parts={[[T`14^2 + 3^2`, l(1, 'fourteen squared')], [T`= 196 + 9`, l(1, 'one hundred ninety six')], [T`= 205`, l(1, 'two hundred five')]]} size={52} />
      </Fade>
      {/* band 3: front face + left end face = 15 x 2 */}
      <Fade from={L(2)} to={L5} lo={0.3}>
        <Card x={40} y={b3} w={1840} h={190} start={0} color={C.line} />
        <Net x={70} y={b3 + 63} u={nu} W={15} H={2} rects={[[0, 0, 12, 2, FRONT], [12, 0, 3, 2, END]]} diag={L(2) + 80} dcol={MET} ant={false} flag={false} />
        <Label x={565} y={b3 + 61} start={l(2, 'two wide')} size={52} weight={900} center={false}>2</Label>
        <EqSplit x={640} y={b3 + 10} parts={[[T`3 + 12`, l(2, 'three with twelve')], [T`= 15`, l(2, 'fifteen long')]]} size={56} />
        <EqSplit x={640} y={b3 + 104} parts={[[T`15^2 + 2^2`, l(2, 'fifteen squared')], [T`= 229`, l(2, 'two hundred twenty nine')]]} size={52} />
      </Fade>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const [t2, t3, t12] = sq(scene, 0, 'two three twelve', 'three sides');
  const L6 = L(6);
  const snap = ease(f, l(6, 'two shortest') + 4, 20);
  const X2 = 760, X3 = 930 + (892 - 930) * snap, X12 = 1100 + (1180 - 1100) * snap;
  const ringAt = l(6, 'two shortest') + 24;
  const bars = [[12, l(4, 'six twelve', 1), 470], [48, l(5, 'forty eight'), 560], [72, l(5, 'seventy two'), 650]] as const;
  const rowTiles = [['2', '3'], ['2', '12'], ['3', '12']];
  const rowStart = [l(4, 'two and three'), l(5, 'two and twelve'), l(5, 'three and twelve')];
  return (
    <>
      <Tile x={X2} y={130} n="2" color={TCA} start={t2} ring={ringAt} />
      <Tile x={X3} y={130} n="3" color={TCB} start={t3} ring={ringAt} />
      <Tile x={X12} y={130} n="12" color={TCC} start={t12} />
      <Chip x={1330} y={140} start={l(0, 'three sides')} end={L(1)} color={GRN} soft size={48}>3 sides</Chip>
      {(() => {
        const X0 = 1450, Y0 = 250, U = 64, gone = L(4);
        const blk = (x: number, y: number, w: number, h: number, c: string, from: number, label: string) => (
          <Fade from={from} to={gone}>
            <div style={{ position: 'absolute', left: X0 + x * U, top: Y0 + y * U, width: w * U, height: h * U, background: c, border: '4px solid #fff', borderRadius: 10, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
          </Fade>
        );
        return (
          <>
            <Fade from={l(3, 'five by five')} to={gone}>
              <div style={{ position: 'absolute', left: X0 - 4, top: Y0 - 4, width: 5 * U + 8, height: 5 * U + 8, border: `4px solid ${MET}`, borderRadius: 12, boxSizing: 'border-box' }} />
              <div style={{ position: 'absolute', left: X0, top: Y0 + 5 * U + 8, width: 5 * U, textAlign: 'center', fontSize: 48, fontWeight: 900, color: MET }}>5 × 5</div>
            </Fade>
            {blk(0, 0, 3, 3, TCB, l(3, 'three by three'), '3×3')}
            {blk(3, 3, 2, 2, TCA, l(3, 'two by two'), '2×2')}
            {blk(3, 0, 2, 3, VIO, l(3, 'two two by three'), '2×3')}
            {blk(0, 3, 3, 2, VIO, l(3, 'by three strips'), '2×3')}
          </>
        );
      })()}
      <Fade to={L6}>
        <EqSplit x={80} y={265} parts={[[T`2^2 + 3^2 + 12^2`, l(1, 'two squared')], [T`= 157`, l(1, 'one hundred fifty seven')]]} lastColor={GRN} />
        <EqSplit x={80} y={355} parts={[[T`157 +`, l(2, 'each one')], [T`2 \times`, l(2, 'two times')], [<Hole key="h1" />, l(2, 'product')], [T`\times`, l(2, 'sides')], [<Hole key="h2" />, l(2, 'put together')]]} />
        {rowTiles.map((tl, k) => (
          <div key={k}>
            <Fade from={rowStart[k]}>
              <div style={{ position: 'absolute', left: 80, top: bars[k][2] + 4, display: 'flex', gap: 8 }}>{tl.map((n) => <span key={n}>{TS(n, n === '12' ? 100 : 84)}</span>)}</div>
            </Fade>
          </div>
        ))}
        <EqSplit x={330} y={470} parts={[[T`2 \times 6`, l(4, 'two times six')], [T`= 12`, l(4, 'six twelve', 1)]]} />
        <EqSplit x={760} y={470} parts={[[T`157 + 12`, l(4, 'one hundred fifty seven')], [T`= 169`, l(4, 'one hundred sixty nine')]]} lastColor={GRN} />
        <EqSplit x={330} y={560} parts={[[T`2 \times 24 = 48`, l(5, 'forty eight')]]} />
        <EqSplit x={330} y={650} parts={[[T`2 \times 36 = 72`, l(5, 'seventy two')]]} />
        {bars.map(([v, st, y], k) => {
          const w = ease(f, st + 6, 24) * v * 5;
          if (w < 2) return null;
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: 1300, top: y + 12, width: w, height: 54, borderRadius: 14, background: k === 0 ? OK : AMB }} />
              <div style={{ position: 'absolute', left: 1300 + w + 14, top: y + 12, height: 54, fontSize: 48, fontWeight: 900, lineHeight: '54px', color: k === 0 ? OK : AMB, opacity: ease(f, st + 14, 8), whiteSpace: 'nowrap' }}>{`+${v}`}</div>
            </div>
          );
        })}
      </Fade>
      <Chip x={960} y={330} center start={l(6, 'shortest')} color={GRN} size={56}>two shortest sides together</Chip>
      <div style={{ position: 'absolute', left: 960, top: 450, transform: 'translateX(-50%)', width: 1500, textAlign: 'center', opacity: ease(f, l(6, 'longest'), 10), fontSize: 52, fontWeight: 800, background: '#fff', borderRadius: 24, padding: '14px 24px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box' }}>
        the longest side stands alone
      </div>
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
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const o: V2 = [800, 720], s = 0.8;
  const P = (a: number, b: number, c: number) => pt(o, s, OB, a, b, c);
  const [w2, w3, w12] = sq(scene, 0, 'two three twelve', 'walks along');
  const bendP = P(0.4, 1, 0);
  const redEnd = L(1);
  const L5 = L(4);
  return (
    <>
      <BoxFig o={o} s={s} letters={false} ant flag />
      <Path pts={[P(0, 0, 0), P(0, 1, 0)]} start={w2} dur={14} color={RED} w={11} end={redEnd} />
      <Path pts={[P(0, 1, 0), P(0, 1, 1)]} start={w3} dur={14} color={RED} w={11} end={redEnd} />
      <Path pts={[P(0, 1, 1), P(1, 1, 1)]} start={w12} dur={14} color={RED} w={11} end={redEnd} />
      <Path pts={[P(0, 0, 0), bendP, P(1, 1, 1)]} start={l(0, 'cutting across')} dur={26} color={OK} w={9} end={L(1) + 40} />
      <Label x={250} y={770} start={l(0, 'cutting across')} end={L(1) + 40} size={52} weight={900} color={OK}>shorter</Label>
      <Path pts={[P(0, 0, 0), P(1, 0, 0)]} start={l(3, 'long edge')} dur={26} color={RED} w={10} end={L5} />
      <Path pts={[P(1, 0, 0), P(1, 0, 1)]} start={l(3, 'three back')} dur={18} color={RED} w={10} arrow end={L5} dash="0.04 0.03" />
      <Path pts={[P(1, 0, 1), P(1, 1, 1)]} start={l(3, 'two up')} dur={18} color={RED} w={10} arrow end={L5} dash="0.04 0.03" />
      <Path pts={[P(0, 0, 0), P(1, 1, 1)]} start={l(4, 'straight tunnel')} dur={26} color={RED} w={8} dash="0.028 0.02" />
      <svg width={1920} height={1080} style={{ ...FULL, opacity: ease(useCurrentFrame(), l(4, 'straight tunnel'), 10) }}>
        <NoDrill x={470} y={340} k={1.0} />
      </svg>
      <Chip x={470} y={430} center start={l(4, 'but our ant')} color={RED} size={48}>✗ outside only</Chip>
      <TrapCard y={115} h={150} on={L(0) + 6} off={L(1)} head="E  17">
        <Label x={TX + 260} y={115 + 8} start={l(0, 'three edges')} size={48} color={RED} center={false}>walks 3 edges</Label>
        <EqSplit x={TX + 24} y={115 + 70} size={50} parts={[[T`2 + 3 + 12`, l(0, 'two plus three plus twelve')], [T`= 17`, wf(scene, 0, 'plus twelve', 1) + 10]]} />
      </TrapCard>
      <TrapCard y={273} h={150} on={L(1) + 6} off={L(2)} head="D  15">
        <Label x={TX + 260} y={273 + 8} start={l(1, 'leaving out')} size={48} color={RED} center={false}>2 left out</Label>
        <EqSplit x={TX + 24} y={273 + 70} size={50} parts={[[T`3 + 12`, l(1, 'three and twelve')], [T`= 15`, wf(scene, 1, 'three and twelve', 2) + 10]]} />
      </TrapCard>
      <TrapCard y={431} h={150} on={L(2) + 6} off={L(3)} head="C  14">
        <Label x={TX + 260} y={431 + 8} start={l(2, 'leaving out')} size={48} color={RED} center={false}>3 left out</Label>
        <EqSplit x={TX + 24} y={431 + 70} size={50} parts={[[T`2 + 12`, l(2, 'two and twelve')], [T`= 14`, wf(scene, 2, 'two and twelve', 2) + 10]]} />
      </TrapCard>
      <TrapCard y={589} h={150} on={L(3) + 6} off={L5} head="A  12">
        <Label x={TX + 260} y={589 + 8} start={l(3, 'long edge')} size={48} color={RED} center={false}>just the long edge</Label>
        <Label x={TX + 24} y={589 + 82} start={l(3, 'three back')} size={48} color={RED} center={false}>still 3 back and 2 up</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1);
  const [o16, o7, o5] = sq(scene, 0, 'sixteen seven five', 'box is');
  return (
    <>
      <BoxFig o={[100, 690]} s={0.8} v={OBV} labels={['16', '5', '7']} labelAt={[o16, o5, o7]} ant={f >= l2} flag={f >= l2} letters={false} ns />
      <VCard x={960} y={190} w={920} sz={48} l2={l2} />
      <Chip x={1420} y={540} center start={wf(scene, 1, 'shortest path')} color={VIO} soft size={56}>shortest path = ?</Chip>
    </>
  );
};

// ---------- variant answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const L = (i: number) => at(scene, i);
  const [a5, a7, a16] = sq(scene, 0, 'five seven sixteen', 'together');
  const snap = ease(f, l(0, 'is twelve') - 6, 18);
  const x7 = 330 + (222 - 330) * snap;
  const ans = L(3);
  const mx = 1200, my = 220, vu = 36;
  return (
    <>
      <Chime start={lineEnd(scene, 3)} />
      <Tile x={100} y={130} w={120} h={100} n="5" color={TCA} start={a5} />
      <Tile x={x7} y={130} w={120} h={100} n="7" color={TCB} start={a7} />
      <Tile x={560} y={130} w={120} h={100} n="16" color={TCC} start={a16} />
      <EqSplit x={360} y={140} parts={[[T`= 12`, l(0, 'is twelve')]]} size={64} lastColor={GRN} />
      <Net x={mx} y={my} u={vu} W={16} H={12} rects={[[0, 0, 16, 5, FRONT], [0, 5, 16, 7, TOP]]} start={l(1, 'unfold')} diag={l(1, 'twelve squared') + 10} mirror={false} />
      <Label x={mx + 8 * vu} y={my + 12 * vu + 14} start={l(1, 'twelve by sixteen', 2)} size={56} weight={900}>16</Label>
      <Label x={mx - 50} y={my + 6 * vu - 28} start={l(1, 'twelve by sixteen')} size={56} weight={900}>12</Label>
      <EqSplit x={80} y={290} parts={[[T`12^2 + 16^2`, l(1, 'twelve squared')], [T`= 144 + 256`, l(1, 'one hundred forty four')]]} />
      <EqSplit x={80} y={385} parts={[[T`= 400`, l(2, 'four hundred')]]} lastColor={GRN} />
      <EqSplit x={80} y={480} parts={[[T`20 \times 20 = 400`, l(3, 'twenty times twenty')]]} />
      <Pop x={980} y={560} start={ans} value="20" />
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
      <FoldFig x0={1200} y0={260} u={40} tf={loop} start={l(0, 'unfold')} end={L2 - 4} lineFull ak={0.55} />
      <Fade from={L2} to={L3 + 400}>
        <div style={{ position: 'absolute', left: 100, top: 200, width: 1000, background: '#fff', borderRadius: 28, padding: '20px 36px', boxSizing: 'border-box', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Corner → far corner: put the <span style={{ color: OK }}>two shortest sides</span> together, then Pythagoras.
        </div>
        <div style={{ position: 'absolute', left: 1220, top: 230, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, l(1, 'two shortest'), 10) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: `6px solid ${OK}`, borderRadius: 28, padding: '10px 18px', fontSize: 72, fontWeight: 900 }}>
            {TS('2', 120, 100, 64)}<span>+</span>{TS('3', 120, 100, 64)}
          </div>
          <div style={{ opacity: ease(f, l(1, 'two shortest') + 24, 10) }}>{TS('12', 140, 100, 64)}</div>
        </div>
        <div style={{ position: 'absolute', left: 1230, top: 380, fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, l(1, 'two shortest') + 20, 10) }}>a + b, and c alone</div>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you at the next puzzle!" />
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
  <ThumbFrame chip="AMC 8 Practice" lines={['Plan Its', <span key="u" style={{ color: RED }}>Route!</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(28px, -82px) scale(0.67)', transformOrigin: '0 0' }}>
        <BoxFig o={[900, 700]} start={-20} labelAt={[-20, -20, -20]} lk={100} ik={1.3} lo={[[0, 0], [25, 0], [40, -40]]} flagPulse={[0, 0]} letters={false} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void Strike;
void Confetti;
void VT;
void NEU;
void tcol;
void VIO;
