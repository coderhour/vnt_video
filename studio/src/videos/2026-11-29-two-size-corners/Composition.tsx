import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import POLY from './polygons.json';
import WORDS from './words.json';

export const SLUG = '2026-11-29-two-size-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // 162° / Y
const OK = C.green;
const VIO = C.violet; // 108° / X
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.toLowerCase().split('-').map((x) => [x, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const XV = vc('X');
const YG = gc('Y');
const W = (t: string) => <span>{t}</span>;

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
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- geometry ----------
type P = [number, number];
const mapper = (anchor: P, atP: P, s: number) => (p: P): P => [atP[0] + (p[0] - anchor[0]) * s, atP[1] + (p[1] - anchor[1]) * s];
const unit = (a: P, b: P): P => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};
const norm = (a: P): P => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const sweep = (a: P, b: P) => (a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0);
const wedge = (v: P, a: P, b: P, r: number) => {
  const p1 = [v[0] + a[0] * r, v[1] + a[1] * r];
  const p2 = [v[0] + b[0] * r, v[1] + b[1] * r];
  return `M${v[0]} ${v[1]} L${p1[0]} ${p1[1]} A${r} ${r} 0 0 ${sweep(a, b)} ${p2[0]} ${p2[1]} Z`;
};
const arcOnly = (v: P, a: P, b: P, r: number) => {
  const p1 = [v[0] + a[0] * r, v[1] + a[1] * r];
  const p2 = [v[0] + b[0] * r, v[1] + b[1] * r];
  return `M${p1[0]} ${p1[1]} A${r} ${r} 0 0 ${sweep(a, b)} ${p2[0]} ${p2[1]}`;
};

type PolyData = { points: [number, number][]; angles?: number[] };
const PD = POLY as unknown as Record<string, PolyData>;
const angOf = (k: string, i: number) => (PD[k].angles ? PD[k].angles![i] : k === 'regular-5' ? 108 : 162);
const colOf = (deg: number) => (deg === 108 || deg === 90 ? VIO : GRN);

// the open fragment: points 0..5 of main-14 (corners 1..4 are 108, 162, 162, 162)
const FP: P[] = PD['main-14'].points.slice(0, 6) as P[];
const FO: P = [161, 54];
const chainFrom = (start: P, h0: number, len: number, turns: number[]): P[] => {
  const pts: P[] = [start];
  let h = h0;
  let cur = start;
  for (let k = 0; k <= turns.length; k++) {
    cur = [cur[0] + len * Math.cos((h * Math.PI) / 180), cur[1] + len * Math.sin((h * Math.PI) / 180)];
    pts.push(cur);
    if (k < turns.length) h -= turns[k]; // a left turn on screen
  }
  return pts;
};
// variant fragment: corners of 90 and 150 (turns 90 and 30), open
const VP = chainFrom([0, 0], 0, 150, [90, 30]);
const VO: P = [VP[1][0] - 40, (VP[0][1] + VP[3][1]) / 2 + 0];
// a dented chain (reflex corner at index 3) and a bulging chain, both open
const DP: P[] = [[0, 0], [160, 0], [220, -150], [130, -90], [0, -170]];
const BP = chainFrom([0, 0], 0, 120, [40, 40, 40]);

type Corner = { i: number; deg: number; label?: number; labEnd?: number; pulse?: number; dx?: number; dy?: number };
type Turn = { i: number; start: number; end?: number; color: string };
const Frag: React.FC<{
  id: string; pts: P[]; corners: Corner[]; anchor: P; at: P; s: number; start?: number; end?: number; arcsAt?: number;
  q?: { x: number; y: number; size?: number; start?: number; end?: number }; inside?: boolean; labSize?: number; lab?: number; turns?: Turn[]; stub?: number; opacity?: number; dim?: boolean;
}> = ({ id, pts, corners, anchor, at: atP, s, start = 0, end = INF, arcsAt, q, inside = false, labSize = 54, lab = 95, turns = [], stub = 130, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = mapper(anchor, atP, s);
  const sp = pts.map(m);
  const n = sp.length;
  const op = (start <= 0 ? 1 : ease(f, start, 10)) * (1 - ease(f, end - 7, 7)) * opacity;
  const u0 = unit(sp[1], sp[0]);
  const uN = unit(sp[n - 2], sp[n - 1]);
  const e0: P = [sp[0][0] + u0[0] * stub, sp[0][1] + u0[1] * stub];
  const eN: P = [sp[n - 1][0] + uN[0] * stub, sp[n - 1][1] + uN[1] * stub];
  const arcStart = arcsAt ?? start;
  const R = Math.max(26, Math.min(58, 36 * s + 8));
  const stubLine = (a: P, b: P, gid: string) => (
    <g key={gid}>
      <defs>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}>
          <stop offset="0" stopColor={C.ink} stopOpacity="0.75" />
          <stop offset="1" stopColor={C.ink} stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={`url(#${gid})`} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
    </g>
  );
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={op}>
        {stubLine(sp[0], e0, `${id}-a`)}
        {stubLine(sp[n - 1], eN, `${id}-b`)}
        <polyline points={sp.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
        {turns.map((t, k) => {
          if (f < t.start || f >= (t.end ?? INF)) return null;
          const v = sp[t.i];
          const e = unit(sp[t.i - 1], v);
          const nx = unit(v, sp[t.i + 1]);
          const RR = 105;
          const ex: P = [v[0] + e[0] * (RR + 80), v[1] + e[1] * (RR + 80)];
          const o = ease(f, t.start, 10) * (1 - ease(f, (t.end ?? INF) - 7, 7));
          return (
            <g key={k} opacity={o}>
              <path d={wedge(v, e, nx, RR)} fill={t.color} fillOpacity={0.32} stroke={t.color} strokeWidth={6} />
              <line x1={v[0]} y1={v[1]} x2={ex[0]} y2={ex[1]} stroke={t.color} strokeWidth={6} strokeDasharray="12 10" />
            </g>
          );
        })}
        {corners.map((c, k) => {
          const v = sp[c.i];
          const a = unit(v, sp[c.i - 1]);
          const b = unit(v, sp[c.i + 1]);
          const col = colOf(c.deg);
          const pl = c.pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - c.pulse) / 26)));
          const r = R * (1 + 0.45 * pl);
          const ao = ease(f, arcStart, 10);
          const bis = norm([a[0] + b[0], a[1] + b[1]]);
          const sgn = inside ? 1 : -1;
          const lx = v[0] + sgn * bis[0] * lab;
          const ly = v[1] + sgn * bis[1] * lab;
          return (
            <g key={k}>
              <g opacity={ao}>
                <path d={wedge(v, a, b, r)} fill={col} fillOpacity={0.3} />
                <path d={arcOnly(v, a, b, r)} fill="none" stroke={col} strokeWidth={8} />
              </g>
              {c.label !== undefined && f >= c.label && f < (c.labEnd ?? INF) && (
                <text x={lx + (c.dx ?? 0)} y={ly + (c.dy ?? 0)} textAnchor="middle" dominantBaseline="middle" fontSize={labSize * (1 + 0.18 * pl)} fontWeight={900} fill={col} stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke" opacity={ease(f, c.label, 8)}>
                  {c.deg}°
                </text>
              )}
            </g>
          );
        })}
        {q && f >= (q.start ?? 0) && f < (q.end ?? INF) && (
          <text x={q.x} y={q.y} textAnchor="middle" dominantBaseline="middle" fontSize={q.size ?? 260} fontWeight={900} fill={VIO} opacity={ease(f, q.start ?? 0, 10) * (1 - ease(f, (q.end ?? INF) - 7, 7)) * (0.85 + 0.15 * Math.sin(f / 7))}>
            ?
          </text>
        )}
      </g>
    </svg>
  );
};
const MAINC = (l1 = INF, l2 = INF, p1?: number, p2?: number): Corner[] => [
  { i: 1, deg: 108, label: l1, pulse: p1 },
  { i: 2, deg: 162, label: l2, pulse: p2 },
  { i: 3, deg: 162 },
  { i: 4, deg: 162 },
];
const VARC = (l1 = INF, l2 = INF): Corner[] => [
  { i: 1, deg: 90, label: l1 },
  { i: 2, deg: 150, label: l2 },
];

/** A closed real polygon from polygons.json drawn on itself, corners arced (108/90 violet, 162/150 teal). */
const Poly: React.FC<{ k: string; at: P; s: number; start: number; end?: number; dur?: number; arcs?: boolean; labels?: Record<number, string>; labSize?: number; thick?: number; fillTint?: boolean; labIn?: boolean }> = ({
  k, at: atP, s, start, end = INF, dur = 40, arcs = true, labels = {}, labSize = 52, thick = 8, fillTint = true, labIn = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pts = PD[k].points;
  const n = pts.length;
  const sp = pts.map((p) => [atP[0] + p[0] * s, atP[1] + p[1] * s] as P);
  let minE = 1e9;
  for (let i = 0; i < n; i++) minE = Math.min(minE, Math.hypot(sp[i][0] - sp[(i + 1) % n][0], sp[i][1] - sp[(i + 1) % n][1]));
  const r = Math.max(10, Math.min(46, minE * 0.4));
  const p = ease(f, start, dur);
  const op = ease(f, start, 6) * (1 - ease(f, end - 7, 7));
  const ao = ease(f, start + dur - 6, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={op}>
        <polygon points={sp.map((q) => q.join(',')).join(' ')} fill={fillTint ? 'rgba(123,97,255,0.06)' : 'none'} stroke={C.ink} strokeWidth={thick} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {arcs && sp.map((v, i) => {
          const a = unit(v, sp[(i + n - 1) % n]);
          const b = unit(v, sp[(i + 1) % n]);
          const col = colOf(angOf(k, i));
          return (
            <g key={i} opacity={ao}>
              <path d={wedge(v, a, b, r)} fill={col} fillOpacity={0.32} />
              <path d={arcOnly(v, a, b, r)} fill="none" stroke={col} strokeWidth={Math.max(4, thick - 2)} />
            </g>
          );
        })}
        {Object.entries(labels).map(([i, t]) => {
          const idx = Number(i);
          const v = sp[idx];
          const a = unit(v, sp[(idx + n - 1) % n]);
          const b = unit(v, sp[(idx + 1) % n]);
          const bis = norm([a[0] + b[0], a[1] + b[1]]);
          const col = colOf(angOf(k, idx));
          return (
            <text key={i} x={v[0] + (labIn ? 1 : -1) * bis[0] * (labIn ? 100 : 80)} y={v[1] + (labIn ? 1 : -1) * bis[1] * (labIn ? 100 : 80)} textAnchor="middle" dominantBaseline="middle" fontSize={labSize} fontWeight={900} fill={col} stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke" opacity={ao}>
              {t}
            </text>
          );
        })}
      </g>
    </svg>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; a?: string; b?: string; start?: number }> = ({
  x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, a = '108', b = '162', start = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Every interior angle of a {mk(m1, 'convex polygon')} is either {mk(m2, <><Tex tex={`${a}^\\circ`} size={sz} /> or <Tex tex={`${b}^\\circ`} size={sz} /></>)}, and {mk(m3, 'both sizes are used')}. What is the {mk(m4, 'sum of all the possible numbers of sides')}?
    </div>
  );
};
const CHOICES = ['42', '50', '55', '70', '75'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const lett = 'ABCDE'[i];
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ opacity: 0.5, fontSize: '0.7em', marginRight: 8 }}>{lett}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
type Cam = { a: P; at: P; s: number };
const camAt = (f: number, keys: [number, Cam][]): Cam => {
  let res = keys[0][1];
  for (let j = 1; j < keys.length; j++) {
    const u = ease(f, keys[j][0], 24);
    const k = keys[j][1];
    res = { a: [lerp(res.a[0], k.a[0], u), lerp(res.a[1], k.a[1], u)], at: [lerp(res.at[0], k.at[0], u), lerp(res.at[1], k.at[1], u)], s: lerp(res.s, k.s, u) };
  }
  return res;
};

const Cross: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={p}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={RED} strokeWidth={8} />
      <path d={`M${x - r * 0.5} ${y - r * 0.5} L${x + r * 0.5} ${y + r * 0.5} M${x + r * 0.5} ${y - r * 0.5} L${x - r * 0.5} ${y + r * 0.5}`} stroke={RED} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

/** A table text cell that appears at a frame. */
const Cell: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 58, w = 160, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>
  );
};

/** A row of fixed-width KaTeX cells (so "÷ 18" can sit under each term). */
const CELLW = [250, 90, 250, 90, 250];
const TermRow: React.FC<{ x: number; y: number; cells: string[]; starts: number[]; size?: number; lastColor?: string; end?: number }> = ({ x, y, cells, starts, size = 72, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let cx = x;
  return (
    <>
      {cells.map((t, i) => {
        const left = cx;
        cx += CELLW[i];
        if (f < starts[i]) return null;
        return (
          <div key={i} style={{ position: 'absolute', left, top: y, width: CELLW[i], display: 'flex', justifyContent: 'center', opacity: ease(f, starts[i], 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, starts[i], 10)) * 14}px)` }}>
            <Tex tex={t} size={size} color={i === cells.length - 1 && lastColor ? lastColor : C.ink} />
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const INTRO_AT: P = [1080, 430];
const Intro: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'one hundred eight');
  const b = wf(scene, 0, 'one hundred sixty two');
  return (
    <>
      <Frag id="in" pts={FP} corners={MAINC(a, b, a, b)} anchor={FO} at={INTRO_AT} s={1.0} labSize={62} lab={100} q={{ x: 860, y: 450, size: 280 }} />
      <Chip x={120} y={290} start={wf(scene, 0, 'guess')} color={VIO} size={62}>Guess how many sides!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'forty two'), wf(scene, 3, 'fifty'), wf(scene, 3, 'fifty five'), wf(scene, 3, 'seventy'), wf(scene, 3, 'seventy five')];
  return (
    <>
      <Frag id="q" pts={FP} corners={MAINC(0, 0)} anchor={FO} at={[lerp(INTRO_AT[0], 1590, k), lerp(INTRO_AT[1], 440, k)]} s={lerp(1.0, 0.75, k)} labSize={52} lab={85} stub={lerp(130, 80, k)} q={{ x: lerp(860, 1400, k), y: lerp(450, 440, k), size: 200, end: 14 }} />
      <QCard w={1180} sz={50} m1={wf(scene, 1, 'convex polygon')} m2={wf(scene, 1, 'one hundred eight')} m3={wf(scene, 2, 'both sizes')} m4={wf(scene, 2, 'sum of all')} />
      <ChoiceRow x={60} y={600} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const dm = mapper([110, -85], [320, 430], 1.05);
  const dent = dm(DP[3]);
  return (
    <>
      <Frag id="ad" pts={DP} corners={[]} anchor={[110, -85]} at={[320, 430]} s={1.05} stub={90} />
      <Frag id="ab" pts={BP} corners={[]} anchor={[117, -98]} at={[760, 430]} s={1.05} stub={90} start={wf(scene, 0, 'every inside angle')} />
      <Cross x={dent[0]} y={dent[1]} start={wf(scene, 0, 'no dents')} r={44} />
      <Label x={320} y={640} start={wf(scene, 0, 'no dents')} color={RED} size={54}>✗ a dent</Label>
      <Label x={760} y={640} start={wf(scene, 0, 'every inside angle')} color={OK} size={54}>✓ no dents</Label>
      <Card x={1010} y={150} w={850} h={600} start={0} color={VIO} />
      <Label x={1060} y={175} center={false} size={58} weight={900} color={VIO} start={4}>What we know</Label>
      <EqSplit x={1060} y={280} size={60} parts={[[W('every inside angle <'), wf(scene, 0, 'every inside angle')], [T`180^\circ`, wf(scene, 0, 'one hundred eighty')]]} />
      <EqSplit x={1060} y={410} size={60} parts={[[W('at least 1 corner of'), wf(scene, 1, 'at least')], [vc('108^\\circ'), wf(scene, 1, 'at least', 1, 6)]]} />
      <EqSplit x={1060} y={500} size={60} parts={[[W('at least 1 corner of'), wf(scene, 1, 'each size')], [gc('162^\\circ'), wf(scene, 1, 'each size', 1, 6)]]} />
      <Label x={1060} y={640} center={false} size={50} weight={800} color={C.ink} start={wf(scene, 1, 'then we add')}>add every side count that works</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1100} sz={48} y={150} />
    <ChoiceRow x={60} y={510} size={48} />
    <Frag id="p1" pts={FP} corners={MAINC(0, 0)} anchor={FO} at={[1230, 640]} s={0.5} labSize={48} lab={70} stub={70} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: count the turns ----------
const Arrow: React.FC<{ x: number; y: number; deg: number; len: number; color: string; opacity?: number; w?: number }> = ({ x, y, deg, len, color, opacity = 1, w = 9 }) => {
  const r = (deg * Math.PI) / 180;
  const tx = x + Math.cos(r) * len, ty = y + Math.sin(r) * len;
  const hx = Math.cos(r), hy = Math.sin(r);
  const px = -hy, py = hx;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={opacity}>
      <line x1={x} y1={y} x2={tx - hx * 6} y2={ty - hy * 6} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${tx + hx * 18},${ty + hy * 18} ${tx - hx * 14 + px * 16},${ty - hy * 14 + py * 16} ${tx - hx * 14 - px * 16},${ty - hy * 14 - py * 16}`} fill={color} />
    </svg>
  );
};

const Turns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const cam = camAt(f, [
    [0, { a: FO, at: [560, 520], s: 1.1 }],
    [L2, { a: FP[1], at: [620, 700], s: 1.25 }],
    [L3, { a: FP[2], at: [620, 640], s: 1.25 }],
    [L4, { a: FO, at: [520, 520], s: 1.0 }],
  ]);
  const m = mapper(cam.a, cam.at, cam.s);
  // walker
  const w0 = at(scene, 0) + 6, w1 = wf(scene, 0, 'at each corner');
  const t1 = wf(scene, 0, 'you turn');
  const wA = ease(f, w0, Math.max(10, w1 - w0));
  const t2 = wf(scene, 2, 'you turn');
  const wB = ease(f, L3 + 6, Math.max(10, t2 - L3 - 6));
  let wp: P = [lerp(FP[0][0], FP[1][0], wA), lerp(FP[0][1], FP[1][1], wA)];
  let hd = -72 * ease(f, t1, 16);
  if (f >= L3) {
    wp = [lerp(FP[1][0], FP[2][0], wB), lerp(FP[1][1], FP[2][1], wB)];
    hd = -72 - 18 * ease(f, t2, 14);
  }
  const ws = m(wp);
  const walkerOn = f < L4 - 4;
  // L4 spinner
  const sp = ease(f, wf(scene, 3, 'same way') - 40, 60);
  const cx = 1350, cy = 520, RR = 170;
  const ANG14 = PD['main-14'].angles!;
  const wedgeSz = ANG14.map((a) => 180 - a); // 14 turns in walk order: 2 of 72, 12 of 18
  const wedgeCols = wedgeSz.map((z) => (z === 72 ? VIO : GRN));
  const d0 = wf(scene, 4, 'all your turns');
  const full = wf(scene, 4, 'three hundred sixty');
  const POLY_AT: P = [520 - FO[0], 520 - FO[1]]; // the whole 14-gon, same scale/place as the open piece at the end of L4
  const st: P[] = PD['main-14'].points.map((p) => [POLY_AT[0] + p[0], POLY_AT[1] + p[1]] as P);
  let cum = -90;
  const wedges = wedgeSz.map((sz, i) => {
    const a0 = cum, a1 = cum + sz;
    cum = a1;
    const u = ease(f, d0 + i * 4, 24);
    const ra = (a0 * Math.PI) / 180, rb = (a1 * Math.PI) / 180;
    const R2 = 235;
    const A: P = [Math.cos(ra), Math.sin(ra)], B: P = [Math.cos(rb), Math.sin(rb)];
    return (
      <g key={i} opacity={ease(f, d0 + i * 4, 8)} transform={`translate(${lerp(st[i][0], 1350, u)} ${lerp(st[i][1], 520, u)}) scale(${lerp(0.3, 1, u)})`}>
        <path d={wedge([0, 0], A, B, R2)} fill={wedgeCols[i]} fillOpacity={0.4} stroke="#fff" strokeWidth={5} />
        <path d={arcOnly([0, 0], A, B, R2)} fill="none" stroke={wedgeCols[i]} strokeWidth={9} />
      </g>
    );
  });
  return (
    <>
      <Frag id="t" pts={FP} corners={[{ i: 1, deg: 108, label: wf(scene, 1, 'one hundred eight'), labEnd: L3 }, { i: 2, deg: 162, label: wf(scene, 2, 'one hundred sixty two'), labEnd: L4, dx: -45 }, { i: 3, deg: 162 }, { i: 4, deg: 162 }]}
        anchor={cam.a} at={cam.at} s={cam.s} inside labSize={54} lab={100} stub={110} end={d0 + 8}
        turns={[{ i: 1, start: t1, end: L3, color: VIO }, { i: 2, start: t2, end: L4, color: GRN }]} />
      <Poly k="main-14" at={POLY_AT} s={1} start={d0 - 14} dur={16} arcs={false} thick={9} />
      {walkerOn && (
        <>
          <Arrow x={ws[0]} y={ws[1]} deg={hd} len={78} color={AMB} w={10} />
          <div style={{ position: 'absolute', left: ws[0] - 17, top: ws[1] - 17, width: 34, height: 34, borderRadius: '50%', background: AMB, border: '5px solid #fff', boxShadow: '0 3px 10px rgba(30,40,80,0.3)', opacity: ease(f, at(scene, 0), 8) }} />
        </>
      )}
      {/* L2 / L3 rows */}
      <Label x={1000} y={170} center={false} size={50} color={C.muted} start={L2} end={L4}>turn = 180° − corner</Label>
      <EqSplit x={1000} y={270} size={84} parts={[[T`180 - 108 =`, wf(scene, 1, 'one hundred eighty')], [vc('72^\\circ'), wf(scene, 1, 'seventy two')]]} end={L4} />
      <EqSplit x={1000} y={420} size={84} parts={[[T`180 - 162 =`, wf(scene, 2, 'one hundred eighty')], [gc('18^\\circ'), wf(scene, 2, 'eighteen')]]} end={L4} />
      <Label x={1000} y={560} center={false} size={52} color={VIO} start={wf(scene, 1, 'seventy two')} end={L4}>big turn</Label>
      <Label x={1000} y={640} center={false} size={52} color={GRN} start={wf(scene, 2, 'eighteen')} end={L4}>small turn</Label>
      {/* L4: back to the start heading */}
      {f >= L4 && f < L5 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={ease(f, L4, 10) * (1 - ease(f, L5 - 7, 7))}>
          <circle cx={cx} cy={cy} r={RR} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeDasharray={2 * Math.PI * RR} strokeDashoffset={2 * Math.PI * RR * (1 - sp)} transform={`rotate(-90 ${cx} ${cy})`} opacity={0.5} />
        </svg>
      )}
      {f >= L4 && f < L5 && <Arrow x={cx} y={cy} deg={0} len={130} color={C.ink} opacity={0.22 * ease(f, L4, 10)} w={14} />}
      {f >= L4 && f < L5 && <Arrow x={cx} y={cy} deg={-360 * sp} len={130} color={AMB} opacity={ease(f, L4, 10)} w={14} />}
      <Label x={cx} y={cy + 215} start={L4 + 4} end={L5} size={50} color={C.muted}>where you started facing</Label>
      <Chip x={cx} y={cy - 330} center start={wf(scene, 3, 'same way')} end={L5} color={OK} size={56}>same direction again ✓</Chip>
      {/* L5: all the turns fan into one circle */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{f >= d0 - 2 && wedges}</svg>
      <Label x={cx} y={cy - 50} start={full} size={96} weight={900}>360°</Label>
    </>
  );
};

// ---------- solution 1: the equation ----------
const Equation: SceneComponent = ({ scene }) => {
  const s2 = sq(scene, 1, 'seventy plus eighteen equals three');
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const dv = wf(scene, 2, 'divide by eighteen');
  const q3 = sq(scene, 2, 'four plus equals twenty', 'divide by eighteen');
  const s3 = [q3[0], q3[1], q3[1] + 10, q3[2], q3[3]];
  const RX = 900;
  return (
    <>
      <Chip x={80} y={260} start={wf(scene, 0, 'seventy two')} color={VIO} size={56}><span>72° turn × <i>X</i></span></Chip>
      <Chip x={80} y={400} start={wf(scene, 0, 'eighteen')} color={GRN} size={56}><span>18° turn × <i>Y</i></span></Chip>
      <TermRow x={RX} y={220} cells={[T`72${XV}`, T`+`, T`18${YG}`, T`=`, T`360`]} starts={s2} />
      {[0, 2, 4].map((i) => {
        const cx0 = RX + CELLW.slice(0, i).reduce((a, b) => a + b, 0) + CELLW[i] / 2;
        return <Label key={i} x={cx0} y={330} start={dv + i * 3} size={50} color={AMB}>↓ ÷ 18</Label>;
      })}
      <TermRow x={RX} y={430} cells={[T`4${XV}`, T`+`, T`${YG}`, T`=`, T`20`]} starts={s3} />
      <EqSplit x={RX} y={600} size={68} parts={[[T`${XV} \ge 1,\; ${YG} \ge 1`, wf(scene, 3, 'at least one')]]} />
      <EqSplit x={RX} y={710} size={68} parts={[[W('sides ='), wf(scene, 3, 'the number of sides')], [T`${XV} + ${YG}`, wf(scene, 3, 'plus')]]} />
    </>
  );
};

// ---------- solution 1: the list ----------
const ROWS: [number, number, number][] = [[1, 16, 17], [2, 12, 14], [3, 8, 11], [4, 4, 8]];
const RowY = (k: number) => 250 + k * 86;
const CXS = [130, 320, 530];
const List: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 4), L6 = at(scene, 6);
  const fifty = wf(scene, 6, 'fifty');
  const starts: [number, number, number][] = [
    [wf(scene, 0, 'is one'), wf(scene, 0, 'is sixteen'), wf(scene, 0, 'seventeen')],
    [wf(scene, 1, 'is two'), wf(scene, 1, 'is twelve'), wf(scene, 1, 'fourteen')],
    [wf(scene, 1, 'is three'), wf(scene, 1, 'is eight'), wf(scene, 1, 'eleven')],
    [wf(scene, 2, 'is four'), wf(scene, 2, 'is four', 0, 0, 1), wf(scene, 2, 'eight')],
  ];
  const keys = ['main-17', 'main-14', 'main-11', 'main-8'];
  const ps = starts.map((s) => s[2] - 12);
  const sum = sq(scene, 5, 'seventeen fourteen eleven eight');
  const PA: P = [1470, 440];
  return (
    <>
      <Card x={40} y={150} w={790} h={690} start={0} color={C.line} />
      <Label x={CXS[0]} y={165} start={2} size={56} color={VIO} weight={900}><i>X</i></Label>
      <Label x={CXS[1]} y={165} start={2} size={56} color={GRN} weight={900}><i>Y</i></Label>
      <Label x={CXS[2]} y={165} start={2} size={56} color={C.ink} weight={900}>sides</Label>
      {ROWS.map((r, k) => (
        <div key={k}>
          <Cell x={CXS[0]} y={RowY(k)} start={starts[k][0]} color={VIO}>{r[0]}</Cell>
          <Cell x={CXS[1]} y={RowY(k)} start={starts[k][1]} color={GRN}>{r[1]}</Cell>
          <Cell x={CXS[2]} y={RowY(k)} start={starts[k][2]}>{r[2]}</Cell>
        </div>
      ))}
      <Cell x={CXS[0]} y={RowY(4)} start={wf(scene, 2, 'is five')} color={RED}>5</Cell>
      <Cell x={CXS[1]} y={RowY(4)} start={wf(scene, 2, 'is zero')} color={RED}>0</Cell>
      <Cell x={CXS[2]} y={RowY(4)} start={wf(scene, 2, 'is zero')} color={RED}>–</Cell>
      <Strike x={70} y={RowY(4) + 36} w={600} start={wf(scene, 2, 'out')} />
      <Label x={60} y={RowY(4) + 96} center={false} size={50} color={RED} start={wf(scene, 2, 'eighteen')}>no 18° turns</Label>
      <Label x={60} y={RowY(4) + 160} center={false} size={50} color={RED} start={wf(scene, 3, 'bigger')} end={at(scene, 5)}>X ≥ 6 → Y &lt; 0</Label>
      {/* working for the first row */}
      <EqSplit x={80} y={420} size={56} end={L2} parts={[[T`4 + ${YG} = 20`, wf(scene, 0, 'four plus')], [T`\to ${YG} = 16`, wf(scene, 0, 'is sixteen')]]} />
      <EqSplit x={80} y={520} size={56} end={L2} parts={[[T`1 + 16 =`, wf(scene, 0, 'one plus sixteen')], [T`17`, wf(scene, 0, 'seventeen')]]} lastColor={OK} />
      {/* glow on the sides column */}
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 440, top: RowY(0) - 8, width: 180, height: 4 * 86 + 6, borderRadius: 24, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.12)' }} />
      </Win>
      {/* polygons */}
      {keys.map((k, i) => (
        <Poly key={k} k={k} at={PA} s={0.7} start={ps[i]} end={i < 3 ? ps[i + 1] : fifty - 6} dur={46} />
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <Poly k={keys[i]} at={[1180 + i * 150, 705]} s={0.15} start={ps[i + 1]} end={fifty - 6} dur={2} arcs={false} thick={4} />
          <Label x={1180 + i * 150} y={745} start={ps[i + 1]} end={fifty - 6} size={48} color={C.muted}>{ROWS[i][2]}</Label>
        </div>
      ))}
      {/* the sum */}
      <EqSplit x={60} y={745} size={68} parts={[[T`17`, sum[0]], [T`+ 14`, sum[1]], [T`+ 11`, sum[2]], [T`+ 8`, sum[3]], [T`=`, sum[3] + 20], [T`50`, fifty]]} lastColor={OK} />
      <ChoiceRow x={960} y={735} size={52} start={L6} greenAt={wf(scene, 6, 'choice')} />
      <Confetti x={1470} y={400} start={fifty} seed={11} />
      <Badge x={1470} y={400} value="50" start={fifty} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: trade small turns for big ones ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const vals = [20, 17, 14, 11, 8, 5];
  const cs = sq(scene, 3, 'twenty seventeen fourteen eleven eight five', 'three sides');
  const chipX = (i: number) => 260 + i * 270;
  const tgt = [0, 600, 840, 1080, 1320, 0];
  const mv = ease(f, L6, 26);
  const posX = (i: number) => (i >= 1 && i <= 4 ? lerp(chipX(i), tgt[i], mv) : chipX(i));
  const CY = 300;
  // L3 wedges
  const merge = ease(f, wf(scene, 2, 'one big turn'), 22);
  const g = 9 * (1 - merge);
  const WC: P = [1380, 600];
  const WR = 250;
  const span = 72 + 3 * g;
  const sa = -90 - span / 2;
  const dir = (a: number): P => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  const wApp = wf(scene, 2, 'four small turns');
  const pairArc = (a: number, b: number, h: number) => `M${posX(a)} ${CY - 6} Q ${(posX(a) + posX(b)) / 2} ${CY - h} ${posX(b)} ${CY - 6}`;
  return (
    <>
      {/* L1-L2 */}
      <Poly k="regular-20" at={[1430, 440]} s={0.8} start={wf(scene, 0, 'start with')} end={L3} dur={50} />
      <Chip x={80} y={200} start={wf(scene, 0, 'one hundred sixty two')} end={L3} color={GRN} soft size={54}>every corner 162°</Chip>
      <EqSplit x={80} y={320} size={84} end={L3} parts={[[T`18`, wf(scene, 1, 'eighteen')], [T`\times 20 =`, wf(scene, 1, 'times')], [T`360`, wf(scene, 1, 'three hundred sixty')]]} />
      <Chip x={80} y={470} start={wf(scene, 1, 'twenty sides')} end={L3} color={OK} size={58}>20 sides</Chip>
      {/* L3: four small turns -> one big */}
      {f >= wApp && f < L4 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={ease(f, wApp, 8) * (1 - ease(f, L4 - 7, 7))}>
          {[0, 1, 2, 3].map((i) => {
            const a0 = sa + i * (18 + g);
            const u = ease(f, wApp + i * 9, 14);
            return (
              <g key={i} opacity={u * (1 - merge)}>
                <path d={wedge(WC, dir(a0), dir(a0 + 18), WR)} fill={GRN} fillOpacity={0.4} stroke="#fff" strokeWidth={4} />
                <path d={arcOnly(WC, dir(a0), dir(a0 + 18), WR)} fill="none" stroke={GRN} strokeWidth={9} />
              </g>
            );
          })}
          <g opacity={merge}>
            <path d={wedge(WC, dir(-126), dir(-54), WR)} fill={VIO} fillOpacity={0.4} />
            <path d={arcOnly(WC, dir(-126), dir(-54), WR)} fill="none" stroke={VIO} strokeWidth={10} />
          </g>
        </svg>
      )}
      <EqSplit x={80} y={320} size={84} end={L4} parts={[[T`4 \times 18 =`, wf(scene, 2, 'four times eighteen')], [vc('72'), wf(scene, 2, 'seventy two')]]} />
      <Label x={WC[0]} y={WC[1] + 40} start={wf(scene, 2, 'seventy two')} end={L4} size={60} weight={900} color={VIO}>one big turn: 72°</Label>
      {/* L4-L7: the chain */}
      <Win from={L4} to={L7}>
        {vals.map((v, i) => {
          if (i === 0) return null;
          const lx = chipX(i - 1) + 85, rx = chipX(i) - 85;
          if (i >= 1 && f >= L6) return null;
          const u = ease(f, cs[i] - 8, 12);
          return (
            <g key={i}>
              <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={u}>
                <line x1={lx} y1={CY + 55} x2={rx - 14} y2={CY + 55} stroke={MET} strokeWidth={8} strokeLinecap="round" />
                <polygon points={`${rx},${CY + 55} ${rx - 22},${CY + 40} ${rx - 22},${CY + 70}`} fill={MET} />
              </svg>
              <div style={{ position: 'absolute', left: (lx + rx) / 2 - 60, top: CY - 25, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: RED, opacity: u }}>−3</div>
            </g>
          );
        })}
      </Win>
      {f >= L4 && vals.map((v, i) => {
        const red = f >= L5 && (i === 0 || i === 5);
        const gone = f >= L6 && (i === 0 || i === 5);
        const u = i === 0 ? ease(f, L4, 10) : pop(f, cs[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: posX(i) - 75, top: CY, width: 150, height: 110, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `7px solid ${red ? RED : i === 0 || i === 5 ? VIO : OK}`, color: red ? RED : C.ink, fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, u) * (gone ? 1 - ease(f, L6, 14) : 1), transform: `scale(${Math.min(1, u)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
            {v}
          </div>
        );
      })}
      <Label x={960} y={500} start={wf(scene, 3, 'four corners')} end={L5} size={60} weight={900} color={GRN}>4 corners → 1</Label>
      {/* L5 */}
      <Strike x={chipX(0) - 80} y={CY + 52} w={160} start={wf(scene, 4, 'both')} end={L6} />
      <Strike x={chipX(5) - 80} y={CY + 52} w={160} start={wf(scene, 4, 'both')} end={L6} />
      <Poly k="regular-20" at={[chipX(0), 640]} s={0.26} start={wf(scene, 4, 'twenty sided')} end={L6} dur={30} arcs={false} thick={5} />
      <Poly k="regular-5" at={[chipX(5), 640]} s={0.3} start={wf(scene, 4, 'five sided')} end={L6} dur={30} arcs={false} thick={5} />
      <Label x={chipX(0)} y={760} start={wf(scene, 4, 'seventy two')} end={L6} size={50} color={RED}>no 72° turns</Label>
      <Label x={chipX(5)} y={760} start={wf(scene, 4, 'eighteen')} end={L6} size={50} color={RED}>no 18° turns</Label>
      {/* L7: pair them */}
      {f >= L7 - 2 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g opacity={ease(f, wf(scene, 5, 'pair them'), 10)}>
            <path d={pairArc(1, 4, 230)} fill="none" stroke={GRN} strokeWidth={9} />
            <path d={pairArc(2, 3, 120)} fill="none" stroke={VIO} strokeWidth={9} />
          </g>
        </svg>
      )}
      <EqSplit x={200} y={560} size={76} parts={[[T`17 + 8 =`, wf(scene, 6, 'seventeen')], [gc('25'), wf(scene, 6, 'twenty five')]]} />
      <EqSplit x={1000} y={560} size={76} parts={[[T`14 + 11 =`, wf(scene, 6, 'fourteen')], [vc('25'), wf(scene, 6, 'twenty five', 0, 0, 1)]]} />
      <EqSplit x={960} y={690} size={92} center parts={[[T`25 + 25 =`, wf(scene, 6, 'two')], [T`50`, wf(scene, 6, 'fifty')]]} lastColor={OK} />
    </>
  );
};

// ---------- check the 8-sided shape ----------
const Check: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const PA: P = [480, 430];
  return (
    <>
      <Poly k="main-8" at={PA} s={0.72} start={0} dur={30} labels={{ 0: '162°', 5: '108°' }} labSize={50} labIn />
      <Label x={PA[0]} y={690} start={wf(scene, 0, 'eight sided')} size={54} weight={900} color={C.ink}>8 sides</Label>
      <EqSplit x={880} y={240} size={64} parts={[[T`4 \times 108 + 4 \times 162`, wf(scene, 0, 'four times one hundred eight')]]} />
      <EqSplit x={880} y={330} size={64} parts={[[T`= 1080`, wf(scene, 0, 'one thousand eighty')]]} lastColor={OK} />
      <EqSplit x={880} y={470} size={64} parts={[[T`(8 - 2) \times 180`, wf(scene, 1, 'six times one hundred eighty', 0, -20)]]} end={INF} />
      <EqSplit x={880} y={560} size={64} parts={[[T`= 6 \times 180 = 1080`, wf(scene, 1, 'six times one hundred eighty', 0, 6)], [<span key="c" style={{ color: OK, fontSize: 64, fontWeight: 900 }}>✓</span>, wf(scene, 1, 'too')]]} lastColor={OK} />
      <Chip x={1230} y={715} center start={L3 + 8} color={VIO} size={52}>when to use it: 18 divides 72 evenly</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const s75 = sq(scene, 0, 'fifty twenty five', 'too');
  const s42 = sq(scene, 4, 'seventeen fourteen eleven');
  const hdr = (val: string, x: number, s: number, e: number, strikeAt: number) => (
    <>
      <Chip x={x} y={185} start={s} end={e} color={RED} size={64}>{val}</Chip>
      <Strike x={x - 6} y={225} w={val.length * 38 + 66} start={strikeAt} end={e} />
    </>
  );
  return (
    <>
      <Card x={100} y={165} w={1720} h={650} start={0} />
      {hdr('75', 150, wf(scene, 0, 'seventy five'), L3, wf(scene, 1, 'one hundred sixty two', 0, 12))}
      <EqSplit x={150} y={320} end={L3} parts={[[T`50`, s75[0]], [T`+ 20`, s75[1]], [T`+ 5`, s75[2]], [T`= 75`, s75[2] + 10]]} />
      <Poly k="regular-20" at={[480, 580]} s={0.3} start={wf(scene, 1, 'twenty sided')} end={L3} dur={30} thick={6} />
      <Poly k="regular-5" at={[1300, 580]} s={0.36} start={wf(scene, 1, 'five sided')} end={L3} dur={30} thick={6} />
      <Label x={480} y={725} start={wf(scene, 1, 'one hundred eight')} end={L3} size={50} color={RED}>no 108° corner</Label>
      <Label x={1300} y={725} start={wf(scene, 1, 'one hundred sixty two')} end={L3} size={50} color={RED}>no 162° corner</Label>
      {hdr('70', 150, wf(scene, 2, 'seventy'), L5, lineEnd(scene, 2) - 14)}
      {hdr('55', 960, wf(scene, 3, 'fifty five'), L5, lineEnd(scene, 3) - 14)}
      <EqSplit x={150} y={330} end={L5} parts={[[T`50 + 20 = 70`, wf(scene, 2, 'twenty sided')]]} />
      <Label x={150} y={430} center={false} start={wf(scene, 2, 'twenty sided')} end={L5} size={50} color={C.muted}>added the 20-sided one too</Label>
      <Poly k="regular-20" at={[330, 640]} s={0.24} start={wf(scene, 2, 'twenty sided')} end={L5} dur={30} thick={6} arcs={false} />
      <EqSplit x={960} y={330} end={L5} parts={[[T`50 + 5 = 55`, wf(scene, 3, 'five sided')]]} />
      <Label x={960} y={430} center={false} start={wf(scene, 3, 'five sided')} end={L5} size={50} color={C.muted}>added the 5-sided one too</Label>
      <Poly k="regular-5" at={[1160, 650]} s={0.3} start={wf(scene, 3, 'five sided')} end={L5} dur={30} thick={6} arcs={false} />
      {hdr('42', 150, wf(scene, 4, 'forty two'), INF, wf(scene, 5, 'eight sided'))}
      <EqSplit x={150} y={320} parts={[[T`17`, s42[0]], [T`+ 14`, s42[1]], [T`+ 11`, s42[2]], [T`= 42`, s42[2] + 10]]} end={INF} />
      <Poly k="main-17" at={[260, 600]} s={0.2} start={s42[0]} dur={20} thick={5} arcs={false} />
      <Poly k="main-14" at={[540, 600]} s={0.2} start={s42[1]} dur={20} thick={5} arcs={false} />
      <Poly k="main-11" at={[820, 600]} s={0.2} start={s42[2]} dur={20} thick={5} arcs={false} />
      <Poly k="main-8" at={[1250, 520]} s={0.4} start={wf(scene, 5, 'four corners')} dur={34} thick={7} />
      <Chip x={1250} y={680} center start={wf(scene, 5, 'eight sided')} color={OK} size={56}>4 + 4 = 8 sides ✓</Chip>
    </>
  );
};

// ---------- variant ----------
const VAC: P = [75, -140];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={54}>Your turn!</Chip>
    <QCard x={60} y={280} w={1180} sz={50} a="90" b="150" m2={wf(scene, 0, 'ninety')} m3={wf(scene, 1, 'both sizes')} m4={wf(scene, 1, 'sum of all')} start={wf(scene, 0, 'every inside angle', 0, -6)} />
    <Frag id="v1" pts={VP} corners={VARC(wf(scene, 0, 'ninety'), wf(scene, 0, 'one hundred fifty'))} anchor={VAC} at={[1580, 520]} s={1.0} labSize={54} lab={90} stub={110} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1180} sz={48} a="90" b="150" />
    <Frag id="v2" pts={VP} corners={VARC(0, 0)} anchor={VAC} at={[1000, 670]} s={0.6} labSize={50} lab={72} stub={60} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const q2 = sq(scene, 1, 'ninety plus thirty three');
  const s2 = [q2[0], q2[1], q2[2], q2[2] + 16, q2[3]];
  const dv = wf(scene, 1, 'divide by thirty');
  const RX = 940;
  const xs = sq(scene, 2, 'one two three');
  const ys = sq(scene, 2, 'nine six three', 'or three');
  const sd = sq(scene, 3, 'ten eight six');
  const sd2 = [wf(scene, 3, 'ten', 0, 0, 1), wf(scene, 3, 'eight', 0, 0, 1), wf(scene, 3, 'six', 0, 0, 1)];
  const TX = [150, 330, 560];
  const TY = (k: number) => 395 + k * 84;
  const vk = ['variant-10', 'variant-8', 'variant-6'];
  const vals = [[1, 9, 10], [2, 6, 8], [3, 3, 6]];
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={80} y={240} size={80} parts={[[T`180 - 90 =`, wf(scene, 0, 'one hundred eighty')], [vc('90^\\circ'), wf(scene, 0, 'ninety', 0, 0, 1)]]} />
        <EqSplit x={80} y={370} size={80} parts={[[T`180 - 150 =`, wf(scene, 0, 'one hundred eighty', 0, 0, 1)], [gc('30^\\circ'), wf(scene, 0, 'thirty')]]} />
        <TermRow x={RX} y={500} cells={[T`90${XV}`, T`+`, T`30${YG}`, T`=`, T`360`]} starts={s2} />
      </Win>
      <Win from={wf(scene, 1, 'ninety')} to={L3}>
        {[0, 2, 4].map((i) => {
          const cx0 = RX + CELLW.slice(0, i).reduce((a, b) => a + b, 0) + CELLW[i] / 2;
          return <Label key={i} x={cx0} y={600} start={dv + i * 3} size={50} color={AMB}>↓ ÷ 30</Label>;
        })}
      </Win>
      <TermRow x={RX} y={690} cells={[T`3${XV}`, T`+`, T`${YG}`, T`=`, T`12`]} starts={((q) => [q[0], q[1], q[1] + 10, q[2], q[3]])(sq(scene, 1, 'three plus equals twelve', 'divide by thirty'))} end={L3} />
      <Win from={L3} to={INF}>
        <Eq x={80} y={165} start={0} tex={T`3${XV} + ${YG} = 12`} size={64} />
        <Cell x={TX[0]} y={285} start={0} color={VIO} size={56}><i>X</i></Cell>
        <Cell x={TX[1]} y={285} start={0} color={GRN} size={56}><i>Y</i></Cell>
      </Win>
      {[0, 1, 2].map((k) => (
        <div key={k}>
          <Cell x={TX[0]} y={TY(k)} start={xs[k]} color={VIO}>{k + 1}</Cell>
          <Cell x={TX[1]} y={TY(k)} start={ys[k]} color={GRN}>{[9, 6, 3][k]}</Cell>
        </div>
      ))}
      <Cell x={TX[0]} y={TY(3)} start={wf(scene, 2, 'is four')} color={RED}>4</Cell>
      <Cell x={TX[1]} y={TY(3)} start={wf(scene, 2, 'zero')} color={RED}>0</Cell>
      <Strike x={90} y={TY(3) + 36} w={380} start={wf(scene, 2, 'zero', 0, 8)} />
      <Cell x={TX[2]} y={285} start={L4} size={56}>sides</Cell>
      {vals.map((v, k) => (
        <div key={k}>
          <Cell x={TX[2]} y={TY(k)} start={sd[k]}>{v[2]}</Cell>
          <Poly k={vk[k]} at={[1220 + k * 270, 370]} s={0.4} start={sd[k]} dur={34} thick={7} />
          <Label x={1220 + k * 270} y={500} start={sd[k]} size={54} weight={900}>{v[2]}</Label>
        </div>
      ))}
      <EqSplit x={80} y={745} size={72} parts={[[T`10`, sd2[0]], [T`+ 8`, sd2[1]], [T`+ 6`, sd2[2]], [T`=`, sd2[2] + 14], [T`24`, wf(scene, 4, 'twenty four')]]} lastColor={OK} />
      <Confetti x={1500} y={735} start={wf(scene, 4, 'twenty four')} seed={13} />
      <Badge x={1500} y={735} value="24" start={wf(scene, 4, 'twenty four')} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={260} start={wf(scene, 0, 'one trip')} end={L2} size={72} weight={900}>One trip around a convex shape</Label>
      <Label x={960} y={380} start={wf(scene, 0, 'one full turn')} end={L2} size={72} weight={900} color={VIO}>= one full turn, 360°</Label>
      <Label x={960} y={240} start={wf(scene, 1, 'count the turns')} end={L3 + 400} size={68} weight={900}>Count the turns of each size</Label>
      <Label x={960} y={350} start={wf(scene, 1, 'list every')} end={L3 + 400} size={68} weight={900} color={GRN}>→ list every whole-number mix</Label>
      <Label x={960} y={460} start={wf(scene, 1, 'add the side counts')} end={L3 + 400} size={68} weight={900} color={VIO}>→ add the side counts</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Take care!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-turns': Turns,
  'sol1-equation': Equation,
  'sol1-list': List,
  sol2: Sol2,
  'sol2-check': Check,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the open chain with its two labelled corners and a "?" in the opening. No closed polygon, no answer.
export const Thumb: React.FC = () => {
  const m = mapper(FO, [300, 270], 0.85);
  const sp = FP.map(m);
  const n = sp.length;
  const u0 = unit(sp[1], sp[0]);
  const uN = unit(sp[n - 2], sp[n - 1]);
  const e0: P = [sp[0][0] + u0[0] * 90, sp[0][1] + u0[1] * 90];
  const eN: P = [sp[n - 1][0] + uN[0] * 90, sp[n - 1][1] + uN[1] * 90];
  const R = 46;
  const corner = (i: number, deg: number) => {
    const v = sp[i];
    const a = unit(v, sp[i - 1]);
    const b = unit(v, sp[i + 1]);
    const col = colOf(deg);
    const bis = norm([a[0] + b[0], a[1] + b[1]]);
    return (
      <g key={i}>
        <path d={wedge(v, a, b, R)} fill={col} fillOpacity={0.35} />
        <path d={arcOnly(v, a, b, R)} fill="none" stroke={col} strokeWidth={9} />
        {(i === 1 || i === 2) && (
          <text x={v[0] - bis[0] * 90} y={v[1] - bis[1] * 90} textAnchor="middle" dominantBaseline="middle" fontSize={78} fontWeight={900} fill={col} stroke="#f6f7fb" strokeWidth={12} paintOrder="stroke">{deg}°</text>
        )}
      </g>
    );
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Count the', <span key="u" style={{ color: RED }}>Sides?</span>]}>
      <svg width={660} height={620} viewBox="0 0 660 620">
        <defs>
          <linearGradient id="ta" gradientUnits="userSpaceOnUse" x1={sp[0][0]} y1={sp[0][1]} x2={e0[0]} y2={e0[1]}><stop offset="0" stopColor={C.ink} stopOpacity="0.8" /><stop offset="1" stopColor={C.ink} stopOpacity="0" /></linearGradient>
          <linearGradient id="tb" gradientUnits="userSpaceOnUse" x1={sp[n - 1][0]} y1={sp[n - 1][1]} x2={eN[0]} y2={eN[1]}><stop offset="0" stopColor={C.ink} stopOpacity="0.8" /><stop offset="1" stopColor={C.ink} stopOpacity="0" /></linearGradient>
        </defs>
        <line x1={sp[0][0]} y1={sp[0][1]} x2={e0[0]} y2={e0[1]} stroke="url(#ta)" strokeWidth={12} strokeDasharray="18 14" strokeLinecap="round" />
        <line x1={sp[n - 1][0]} y1={sp[n - 1][1]} x2={eN[0]} y2={eN[1]} stroke="url(#tb)" strokeWidth={12} strokeDasharray="18 14" strokeLinecap="round" />
        <polyline points={sp.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
        {corner(1, 108)}
        {corner(2, 162)}
        {corner(3, 162)}
        {corner(4, 162)}
        <text x={110} y={290} textAnchor="middle" dominantBaseline="middle" fontSize={260} fontWeight={900} fill={VIO}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
