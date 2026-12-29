import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-mystery-angle-above-e';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const AMB = C.amber;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const MUT = C.muted;
const GRY = '#8d9ab3';
const deg = (n: number | string) => T`${n}^\circ`;

// ---------- the figure: square ABCD, apex E, everything drawn from one parameter set ----------
type V = [number, number];
type FP = { s: number; ox: number; oy: number; h: number }; // square side, bottom-left corner (screen), height of E above AB (negative = below)
const FQ: FP = { s: 500, ox: 170, oy: 745, h: 400 }; // off-scale: true is 433
const FS: FP = { s: 560, ox: 150, oy: 755, h: 485 }; // true scale
const FVO: FP = { s: 315, ox: 207, oy: 515, h: -182.3 }; // variant, off-scale: true is 272.8
const FVT: FP = { s: 315, ox: 207, oy: 515, h: -272.8 };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpFP = (a: FP, b: FP, t: number): FP => ({ s: lerp(a.s, b.s, t), ox: lerp(a.ox, b.ox, t), oy: lerp(a.oy, b.oy, t), h: lerp(a.h, b.h, t) });
const PT = (p: FP): Record<string, V> => ({
  A: [p.ox, p.oy], B: [p.ox + p.s, p.oy], C: [p.ox + p.s, p.oy - p.s], D: [p.ox, p.oy - p.s], E: [p.ox + p.s / 2, p.oy - p.h],
  T: [p.ox + p.s / 2, p.oy - p.s], U: [p.ox + p.s / 2, p.oy],
});
const RAD = Math.PI / 180;
const nrm = (a: number) => ((((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;

type Seg = { a: string; b: string; color?: string; w?: number; dash?: boolean; start: number; end?: number; pulse?: number };
type Tk = { a: string; b: string; n: number; color?: string; start: number; end?: number };
type Ag = { v: string; p: string; q: string; txt?: string; color: string; start: number; end?: number; r?: number; lr?: number; lp?: V; fill?: boolean; pulse?: number };
type Tint = { ps: string[]; color: string; start: number; end?: number; stroke?: boolean };
type Rt = { v: string; p: string; q: string; start: number; end?: number; color?: string };
type FigProps = { fp: FP; sq?: number; lab?: number; e?: number; tri?: number; segs?: Seg[]; tks?: Tk[]; angs?: Ag[]; tints?: Tint[]; rts?: Rt[] };

const halo = { paintOrder: 'stroke' as const, stroke: '#fff', strokeWidth: 10, strokeLinejoin: 'round' as const };
const vis = (f: number, s: number, e = INF) => ease(f, s, 8) * (1 - ease(f, e - 7, 7));

const Fig: React.FC<FigProps> = ({ fp, sq = INF, lab = INF, e = INF, tri = INF, segs = [], tks = [], angs = [], tints = [], rts = [] }) => {
  const f = useCurrentFrame();
  const P = PT(fp);
  const below = fp.h < 0;
  const poly = (ks: string[]) => ks.map((k) => P[k].join(',')).join(' ');
  const L = (k: string, dx: number, dy: number, t: string) => (
    <text x={P[k][0] + dx} y={P[k][1] + dy} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={INK} {...halo} opacity={ease(f, lab, 8)}>{t}</text>
  );
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {tints.map((t, i) => f >= t.start - 1 && f < (t.end ?? INF) && (
        <polygon key={i} points={poly(t.ps)} fill={t.color} fillOpacity={0.2} stroke={t.stroke ? t.color : 'none'} strokeWidth={6} strokeLinejoin="round" opacity={vis(f, t.start, t.end)} />
      ))}
      {f >= sq - 1 && <polygon points={poly(['A', 'B', 'C', 'D'])} fill="none" stroke="#333" strokeWidth={7} strokeLinejoin="round" opacity={ease(f, sq, 8)} />}
      {f >= tri - 1 && <polygon points={poly(['A', 'B', 'E'])} fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth={7} strokeLinejoin="round" opacity={ease(f, tri, 8)} />}
      {segs.map((s, i) => {
        if (f < s.start - 1 || f >= (s.end ?? INF)) return null;
        const pv = s.pulse !== undefined && f >= s.pulse && f < s.pulse + 26 ? Math.sin((Math.PI * (f - s.pulse)) / 26) : 0;
        return <line key={i} x1={P[s.a][0]} y1={P[s.a][1]} x2={P[s.b][0]} y2={P[s.b][1]} stroke={s.color ?? INK} strokeWidth={(s.w ?? 6) * (1 + 1.2 * pv)} strokeLinecap="round" strokeDasharray={s.dash ? '16 14' : undefined} opacity={vis(f, s.start, s.end)} />;
      })}
      {tks.map((t, i) => {
        if (f < t.start - 1 || f >= (t.end ?? INF)) return null;
        const [ax, ay] = P[t.a], [bx, by] = P[t.b];
        const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        return (
          <g key={i} opacity={vis(f, t.start, t.end)} stroke={t.color ?? GRN} strokeWidth={7} strokeLinecap="round">
            {Array.from({ length: t.n }, (_, k) => {
              const o = (k - (t.n - 1) / 2) * 16;
              const cx = mx + ux * o, cy = my + uy * o;
              return <line key={k} x1={cx - uy * 17} y1={cy + ux * 17} x2={cx + uy * 17} y2={cy - ux * 17} />;
            })}
          </g>
        );
      })}
      {rts.map((r, i) => {
        if (f < r.start - 1 || f >= (r.end ?? INF)) return null;
        const v = P[r.v], p = P[r.p], q = P[r.q], k = 40;
        const l1 = Math.hypot(p[0] - v[0], p[1] - v[1]), l2 = Math.hypot(q[0] - v[0], q[1] - v[1]);
        const u1: V = [((p[0] - v[0]) / l1) * k, ((p[1] - v[1]) / l1) * k], u2: V = [((q[0] - v[0]) / l2) * k, ((q[1] - v[1]) / l2) * k];
        return <polyline key={i} points={`${v[0] + u1[0]},${v[1] + u1[1]} ${v[0] + u1[0] + u2[0]},${v[1] + u1[1] + u2[1]} ${v[0] + u2[0]},${v[1] + u2[1]}`} fill="none" stroke={r.color ?? INK} strokeWidth={6} opacity={vis(f, r.start, r.end)} />;
      })}
      {angs.map((g, i) => {
        if (f < g.start - 1 || f >= (g.end ?? INF)) return null;
        const v = P[g.v], p = P[g.p], q = P[g.q];
        const a1 = Math.atan2(p[1] - v[1], p[0] - v[0]);
        const d = nrm(Math.atan2(q[1] - v[1], q[0] - v[0]) - a1);
        const r = g.r ?? 70;
        const pt = (a: number, rr: number): V => [v[0] + rr * Math.cos(a), v[1] + rr * Math.sin(a)];
        const s0 = pt(a1, r), s1 = pt(a1 + d, r);
        const arc = `A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${s1[0]} ${s1[1]}`;
        const am = a1 + d / 2;
        const lpos: V = g.lp ? [v[0] + g.lp[0], v[1] + g.lp[1]] : pt(am, g.lr ?? r + 55);
        const pl = g.pulse !== undefined && f >= g.pulse && f < g.pulse + 26 ? Math.sin((Math.PI * (f - g.pulse)) / 26) : 0;
        const o = vis(f, g.start, g.end);
        const m = pt(am, r);
        return (
          <g key={i} opacity={o}>
            {g.fill && <path d={`M ${v[0]} ${v[1]} L ${s0[0]} ${s0[1]} ${arc} Z`} fill={g.color} fillOpacity={0.22} />}
            <path d={`M ${s0[0]} ${s0[1]} ${arc}`} fill="none" stroke={g.color} strokeWidth={7 + 5 * pl} strokeLinecap="round" />
            {g.lp && <line x1={m[0]} y1={m[1]} x2={lpos[0] - (lpos[0] - m[0]) * 0.28} y2={lpos[1] - (lpos[1] - m[1]) * 0.28} stroke={g.color} strokeWidth={4} strokeDasharray="2 8" strokeLinecap="round" />}
            {g.txt && <text x={lpos[0]} y={lpos[1]} textAnchor="middle" dominantBaseline="central" fontSize={52 + 8 * pl} fontWeight={900} fill={g.color} {...halo}>{g.txt}</text>}
          </g>
        );
      })}
      {f >= lab - 1 && (
        <>
          {L('A', below ? -52 : -48, below ? 6 : 50, 'A')}
          {L('B', below ? 52 : 48, below ? 6 : 50, 'B')}
          {L('C', 48, -34, 'C')}
          {L('D', -48, -34, 'D')}
        </>
      )}
      {f >= e - 1 && (
        <g opacity={ease(f, e, 8)}>
          <circle cx={P.E[0]} cy={P.E[1]} r={32} fill="#fff" stroke={INK} strokeWidth={5} />
          <text x={P.E[0]} y={P.E[1] + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={INK}>E</text>
        </g>
      )}
    </svg>
  );
};

// ---------- full-turn pie ----------
type Wedge = { a1: number; a2: number; color: string; start: number; txt?: string; tstart?: number; tend?: number; tcolor?: string };
const Pie: React.FC<{ cx: number; cy: number; R: number; wedges: Wedge[]; ring: number; center?: [string, number]; end?: number }> = ({ cx, cy, R, wedges, ring, center, end = INF }) => {
  const f = useCurrentFrame();
  if (f < ring - 1 || f >= end) return null;
  const pt = (a: number, r: number): V => [cx + r * Math.cos(a * RAD), cy + r * Math.sin(a * RAD)];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, ring, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke="#cfd4e2" strokeWidth={6} />
      {wedges.map((w, i) => {
        if (f < w.start - 1) return null;
        const s = pt(w.a1, R), e2 = pt(w.a2, R);
        const big = w.a2 - w.a1 > 180 ? 1 : 0;
        const m = pt((w.a1 + w.a2) / 2, R * 0.74);
        return (
          <g key={i}>
            <path d={`M ${cx} ${cy} L ${s[0]} ${s[1]} A ${R} ${R} 0 ${big} 1 ${e2[0]} ${e2[1]} Z`} fill={w.color} fillOpacity={0.3 * ease(f, w.start, 10)} stroke={w.color} strokeWidth={6} strokeLinejoin="round" />
            {w.txt && w.tstart !== undefined && f >= w.tstart && f < (w.tend ?? INF) && (
              <text x={m[0]} y={m[1]} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={w.tcolor ?? INK} {...halo} opacity={ease(f, w.tstart, 6)}>{w.txt}</text>
            )}
          </g>
        );
      })}
      {center && f >= center[1] && <text x={cx} y={cy + 4} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={INK} {...halo} opacity={ease(f, center[1], 8)}>{center[0]}</text>}
    </svg>
  );
};


const Strike: React.FC<{ on: number; color?: string }> = ({ on, color = RED }) => {
  const f = useCurrentFrame();
  return <span style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 9, borderRadius: 5, background: color, transformOrigin: '0 50%', transform: `scaleX(${ease(f, on, 10)})` }} />;
};
const Struck: React.FC<{ tex: string; size: number; color?: string; on: number }> = ({ tex, size, color = RED, on }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}><Tex tex={tex} size={size} color={color} /><Strike on={on} /></span>
);

// ---------- question card + choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 760, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'ABCD is a square')}, and {mk(m2, 'point E inside it')} makes {mk(m3, 'triangle ABE equilateral')}. What is the {mk(m4, <>value of <Tex tex="x" size={sz} /></>)}?
    </div>
  );
};
const VAL = ['105°', '120°', '135°', '150°', '165°'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; pulses?: number[]; start?: number }> = ({ x, y, size, w, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>{v}</div>
        );
      })}
    </div>
  );
};
const XChip: React.FC<{ end?: number }> = ({ end = INF }) => <Chip x={980} y={135} start={0} end={end} color={AMB} soft size={52}>x = ∠DEC</Chip>;
const NTS = 'not to scale';

const TK3 = (s: number, end?: number): Tk[] => [['A', 'B'], ['B', 'E'], ['E', 'A']].map(([a, b]) => ({ a, b, n: 1, color: GRN, start: s, end }));
const EDEC = (s: number): Seg[] => [{ a: 'E', b: 'D', start: s }, { a: 'E', b: 'C', start: s }];
const XARC = (s: number, txt?: string): Ag => ({ v: 'E', p: 'D', q: 'C', txt, color: AMB, start: s, r: 48, lr: 76, fill: true });
const Note: React.FC<{ start: number }> = ({ start }) => <Label x={420} y={152} start={start} size={48} color={MUT}>{NTS}</Label>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tTri = wf(scene, 0, 'triangle'), tMys = wf(scene, 0, 'mystery'), tHow = wf(scene, 0, 'how wide');
  return (
    <>
      <Fig fp={FQ} sq={-10} lab={-10} e={tTri} tri={tTri} segs={EDEC(tMys)} angs={[XARC(tMys + 8, '?')]} />
      <Note start={tTri} />
      <Label x={1300} y={420} start={tHow} size={110} weight={900} color={AMB}>How wide?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const tABCD = wf(scene, 0, 'a b c d'), tE = wf(scene, 1, 'point e', 1), tTri = wf(scene, 1, 'triangle a b e'), tEq = wf(scene, 1, 'equilateral');
  const tX = wf(scene, 2, 'x');
  const pulses = ['one hundred five', 'twenty', 'thirty five', 'fifty', 'sixty five'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Fig fp={FQ} sq={-10} lab={tABCD} e={tE} tri={tTri} tks={TK3(tEq)} segs={EDEC(tX)} angs={[XARC(tX + 4, 'x')]} />
      <Note start={tTri} />
      <QCard w={1120} sz={50} m1={tABCD} m2={wf(scene, 1, 'point e')} m3={tTri} m4={tX} />
      <ChoiceRow x={760} y={470} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tFour = wf(scene, 0, 'four equal sides'), t90 = wf(scene, 0, 'ninety'), tCorner = wf(scene, 0, 'corner');
  const tThree = wf(scene, 1, 'three sides'), tAll = wf(scene, 1, 'all three sides'), t60 = wf(scene, 1, 'sixty');
  const sq4: Tk[] = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(([a, b]) => ({ a, b, n: 2, color: INK, start: tFour, end: L1 }));
  const rts: Rt[] = [['A', 'B', 'D'], ['B', 'A', 'C'], ['C', 'B', 'D'], ['D', 'A', 'C']].map(([v, p, q]) => ({ v, p, q, start: tCorner, end: L1 }));
  const a60 = (v: string, p: string, q: string, lr: number): Ag => ({ v, p, q, txt: '60°', color: VIO, start: t60, r: 60, lr });
  return (
    <>
      <Fig fp={FQ} sq={-10} lab={-10} e={-10} tri={-10}
        tks={[...sq4, ...TK3(tAll)]} rts={rts}
        segs={[{ a: 'E', b: 'D', start: -10, pulse: wf(scene, 2, 'e d') }, { a: 'E', b: 'C', start: -10, pulse: wf(scene, 2, 'e c') }]}
        angs={[XARC(-10, 'x'), a60('A', 'B', 'E', 175), a60('B', 'A', 'E', 175), a60('E', 'A', 'B', 135)]} />
      <QCard w={1120} sz={50} />
      <ChoiceRow x={760} y={470} size={56} />
      <Chip x={760} y={610} start={tFour} end={L1} color={INK} soft size={56}>4 equal sides</Chip>
      <Chip x={760} y={730} start={t90} end={L1} color={INK} soft size={56}>every corner = 90°</Chip>
      <Chip x={760} y={610} start={tThree} color={VIO} soft size={56}>3 equal sides</Chip>
      <Chip x={760} y={730} start={t60} color={VIO} soft size={56}>every angle = 60°</Chip>
      <Note start={-10} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig fp={FQ} sq={-10} lab={-10} e={-10} tri={-10} tks={TK3(-10)} segs={EDEC(-10)} angs={[XARC(-10, 'x')]} />
    <QCard w={560} sz={48} />
    <ChoiceRow x={760} y={570} size={52} w={600} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    <Note start={-10} />
  </>
);

// ---------- solution 1, part 1: triangle EBC ----------
const Bar180: React.FC<{ x: number; y: number; w: number; t1: number; t2: number; t3: number; t4: number; end: number }> = ({ x, y, w, t1, t2, t3, t4, end }) => {
  const f = useCurrentFrame();
  const h = 100;
  const blk = w / 6;
  const lab = (cx: number, s: number, t: string, c: string) => f >= s && (
    <div style={{ position: 'absolute', left: cx - 80, top: y, width: 160, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: c, opacity: ease(f, s, 6) }}>{t}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, t1 - 6, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w / 2 - 3, height: h, boxSizing: 'border-box', background: 'rgba(12,194,129,0.2)', border: `5px solid ${GRN}`, borderRadius: 14 }} />
      <div style={{ position: 'absolute', left: x + w / 2 + 3, top: y, width: w / 2 - 3, height: h, boxSizing: 'border-box', background: 'rgba(12,194,129,0.2)', border: `5px solid ${GRN}`, borderRadius: 14 }} />
      {f >= t3 && <div style={{ position: 'absolute', left: x + w / 2 - blk / 2, top: y - 8, width: blk, height: h + 16, boxSizing: 'border-box', background: AMB, borderRadius: 12, opacity: ease(f, t3, 8) }} />}
      {lab(x + w / 4 - blk / 4, t1, '90°', INK)}
      {lab(x + (3 * w) / 4 + blk / 4, t2, '90°', INK)}
      {lab(x + w / 2, t3, '30°', '#fff')}
      {f >= t4 && (<><div style={{ position: 'absolute', left: x + w / 2 - 2, top: y - 40, width: 4, height: 32, background: INK, opacity: ease(f, t4, 6) }} /><div style={{ position: 'absolute', left: x + w / 2 - 2, top: y + h + 8, width: 4, height: 32, background: INK, opacity: ease(f, t4, 6) }} /></>)}
    </div>
  );
};

const Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fp = lerpFP(FQ, FS, ease(f, 4, 45));
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tEBC = wf(scene, 0, 'triangle e b c');
  const t90 = wf(scene, 1, 'ninety'), t60 = wf(scene, 1, 'sixty'), t30 = wf(scene, 1, 'thirty');
  const tBE = wf(scene, 2, 'b e'), tAB = wf(scene, 2, 'a b'), tBC = wf(scene, 2, 'b c');
  const tIso = wf(scene, 3, 'isosceles'), tE = wf(scene, 3, 'at e'), tC = wf(scene, 3, 'at c');
  const s75 = wf(scene, 5, 'seventy five');
  const t180 = wf(scene, 4, 'one hundred eighty'), t90b = wf(scene, 5, 'ninety'); // results stay up into the next line
  const eq = (y: number, parts: Part[], from: number, to: number, size = 64) => (
    <Win from={from} to={to}><EqSplit x={980} y={y} parts={parts} size={size} end={to} /></Win>
  );
  return (
    <>
      <Fig fp={fp} sq={-10} lab={-10} e={-10} tri={-10}
        segs={EDEC(-10)}
        tints={[{ ps: ['E', 'B', 'C'], color: GRN, start: tEBC, stroke: true }]}
        rts={[{ v: 'B', p: 'A', q: 'C', start: t90 }]}
        tks={[
          { a: 'B', b: 'E', n: 1, color: GRN, start: tBE }, { a: 'A', b: 'B', n: 1, color: GRN, start: tAB }, { a: 'B', b: 'C', n: 1, color: GRN, start: tBC },
        ]}
        angs={[
          XARC(-10),
          { v: 'B', p: 'A', q: 'E', txt: '60°', color: VIO, start: t60, r: 70, lr: 135 },
          { v: 'B', p: 'E', q: 'C', txt: '30°', color: GRN, start: t30, r: 90, lr: 232 },
          { v: 'E', p: 'B', q: 'C', txt: '?', color: GRN, start: tE, end: s75, r: 60, lp: [100, 50] },
          { v: 'C', p: 'E', q: 'B', txt: '?', color: GRN, start: tC, end: s75, r: 60, lp: [-70, 80] },
          { v: 'E', p: 'B', q: 'C', txt: '75°', color: GRN, start: s75, r: 60, lp: [100, 50] },
          { v: 'C', p: 'E', q: 'B', txt: '75°', color: GRN, start: s75, r: 60, lp: [-70, 80] },
        ]} />
      <XChip />
      {eq(290, [[deg(90), t90], [T`-\ 60^\circ`, t60], [T`=\ 30^\circ`, t30]], L[1], L[2])}
      {eq(290, [['BE', tBE], [T`=\ AB`, tAB], [T`=\ BC`, tBC]], L[2], tIso)}
      <Win from={L[3]} to={t180}>
        <Chip x={980} y={290} start={tIso} color={GRN} soft size={56}>isosceles</Chip>
        <EqSplit x={980} y={420} parts={[[T`\angle E`, tE], [T`=\ \angle C`, tC]]} size={64} end={t180} />
      </Win>
      <Win from={t180} to={t90b}>
        <EqSplit x={980} y={280} parts={[[deg(180), t180], [T`=\ 90^\circ + 90^\circ`, wf(scene, 4, 'two')]]} size={64} end={t90b} />
        <EqSplit x={980} y={390} parts={[[deg(30), wf(scene, 4, 'thirty')], [T`=\ 15^\circ + 15^\circ`, wf(scene, 4, 'fifteen')]]} size={64} end={t90b} />
        <Bar180 x={980} y={560} w={840} t1={wf(scene, 4, 'two')} t2={wf(scene, 4, 'nineties')} t3={wf(scene, 4, 'thirty')} t4={wf(scene, 4, 'fifteen')} end={t90b} />
      </Win>
      {eq(290, [[deg(90), t90b], [T`-\ 15^\circ`, wf(scene, 5, 'fifteen')], [T`=\ 75^\circ`, s75]], t90b, INF)}
    </>
  );
};

// ---------- solution 1, part 2: a full turn at E ----------
const PIE = { cx: 1300, cy: 442, R: 190 };
const Turn: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const tMir = wf(scene, 0, 'mirror'), tAED = wf(scene, 0, 'angle a e d'), t75 = wf(scene, 0, 'seventy five');
  const tStand = wf(scene, 1, 'stand at e'), tAll = wf(scene, 1, 'all the angles'), t360 = wf(scene, 1, 'three hundred sixty');
  const s60 = wf(scene, 2, 'sixty'), s75a = wf(scene, 2, 'seventy five', 0, 0, 0), s75b = wf(scene, 2, 'seventy five', 0, 0, 1), s210 = wf(scene, 2, 'two hundred ten');
  const tX = wf(scene, 3, 'x'), t360b = wf(scene, 3, 'three hundred sixty');
  const tAns = wf(scene, 4, 'one hundred fifty');
  const wedges: Wedge[] = [
    { a1: 60, a2: 120, color: VIO, start: tAll, txt: '60°', tstart: s60 },
    { a1: -15, a2: 60, color: GRN, start: tAll, txt: '75°', tstart: s75a },
    { a1: 120, a2: 195, color: GRN, start: tAll, txt: '75°', tstart: s75b },
    { a1: 195, a2: 345, color: AMB, start: tAll, txt: '?', tstart: tX, tend: L4 },
  ];
  return (
    <>
      <Fig fp={FS} sq={-10} lab={-10} e={-10} tri={-10} segs={[...EDEC(-10), { a: 'T', b: 'U', color: GRY, w: 5, dash: true, start: tMir }]}
        tints={[{ ps: ['E', 'B', 'C'], color: GRN, start: -10, stroke: true }, { ps: ['E', 'A', 'D'], color: GRN, start: tAED, stroke: true }]}
        angs={[
          XARC(-10),
          { v: 'E', p: 'B', q: 'C', txt: '75°', color: GRN, start: -10, r: 70, lr: 128 },
          { v: 'E', p: 'A', q: 'D', txt: '75°', color: GRN, start: t75, r: 70, lr: 128 },
          { v: 'E', p: 'A', q: 'B', txt: '60°', color: VIO, start: s60, r: 70, lr: 130 },
        ]} />
      <XChip />
      <Chip x={980} y={290} start={tMir} end={tStand} color={GRN} soft size={56}>mirror image</Chip>
      <Pie {...PIE} wedges={wedges} ring={tStand} center={['360°', t360]} />
      {/* answer wedge label */}
      <Win from={tAns} to={INF}><Label x={PIE.cx} y={PIE.cy - 190 * 0.74 - 34} start={tAns} size={52} color={OK}>150°</Label></Win>
      <EqSplit x={980} y={665} parts={[[deg(60), s60], [T`+\ 75^\circ`, s75a], [T`+\ 75^\circ`, s75b], [T`=\ 210^\circ`, s210]]} size={64} />
      <EqSplit x={980} y={750} parts={[[deg(360), t360b], [T`-\ 210^\circ`, t360b + 12], [T`=\ 150^\circ`, tAns]]} size={64} lastColor={OK} />
      <Chip x={1560} y={360} start={tAns} color={OK} size={60}>150° ✓</Chip>
      <Confetti x={1660} y={340} start={tAns} seed={3} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: triangle DEC ----------
const FlatTri: React.FC<{ x0: number; y0: number; w: number; start: number; tL?: number; tD: number; tC: number; pulseC?: number; tx?: number; tAns?: number; xs?: number }> = ({ x0, y0, w, start, tL = INF, tD, tC, pulseC, tx = INF, tAns = INF, xs = 56 }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const D: V = [x0, y0], Cc: V = [x0 + w, y0], E: V = [x0 + w / 2, y0 + (w / 2) * Math.tan(15 * RAD)];
  const r = w * 0.21;
  const T15 = Math.tan(15 * RAD);
  void T15;
  const arcD = `M ${D[0] + r} ${D[1]} A ${r} ${r} 0 0 1 ${D[0] + r * Math.cos(15 * RAD)} ${D[1] + r * Math.sin(15 * RAD)}`;
  const arcC = `M ${Cc[0] - r} ${Cc[1]} A ${r} ${r} 0 0 0 ${Cc[0] - r * Math.cos(15 * RAD)} ${Cc[1] + r * Math.sin(15 * RAD)}`;
  const pc = pulseC !== undefined && f >= pulseC && f < pulseC + 26 ? Math.sin((Math.PI * (f - pulseC)) / 26) : 0;
  const tx_ = (x: number, y: number, t: string, c: string, s: number, o: number) => <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={s} fontWeight={900} fill={c} {...halo} opacity={o}>{t}</text>;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <polygon points={`${D.join(',')} ${Cc.join(',')} ${E.join(',')}`} fill={AMB} fillOpacity={0.15 * ease(f, start, 10)} stroke={AMB} strokeWidth={7} strokeLinejoin="round" opacity={ease(f, start, 10)} />
      {f >= tL && (
        <>
          {tx_(D[0], D[1] - 62, 'D', INK, 56, ease(f, tL, 8))}
          {tx_(Cc[0], Cc[1] - 62, 'C', INK, 56, ease(f, tL, 8))}
          {tx_(E[0], E[1] + 60, 'E', INK, 56, ease(f, tL, 8))}
        </>
      )}
      {f >= tD && (<><path d={arcD} fill="none" stroke={GRN} strokeWidth={7} opacity={ease(f, tD, 8)} />{tx_(D[0] + r, D[1] - 58, '15°', GRN, 52, ease(f, tD, 8))}</>)}
      {f >= tC && (<><path d={arcC} fill="none" stroke={GRN} strokeWidth={7 + 5 * pc} opacity={ease(f, tC, 8)} />{tx_(Cc[0] - r, Cc[1] - 58, '15°', GRN, 52 + 8 * pc, ease(f, tC, 8))}</>)}
      {f >= tx && f < tAns && tx_(E[0], E[1] - 52, 'x', AMB, xs, ease(f, tx, 8))}
      {f >= tAns && tx_(E[0], E[1] - 52, '150°', OK, 56, ease(f, tAns, 6))}
    </svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tFlat = wf(scene, 0, 'flat triangle'), tZoom = wf(scene, 0, 'zoom in'), tDEC = wf(scene, 0, 'd e c');
  const t90 = wf(scene, 1, 'ninety'), t75 = wf(scene, 1, 'seventy five'), t15 = wf(scene, 1, 'fifteen');
  const tMir = wf(scene, 2, 'mirror'), tAtD = wf(scene, 2, 'at d'), t15d = wf(scene, 2, 'fifteen');
  const t180 = wf(scene, 3, 'one hundred eighty'), f1 = wf(scene, 3, 'fifteen', 0, 0, 0), f2 = wf(scene, 3, 'fifteen', 0, 0, 1);
  const tAns = wf(scene, 4, 'one hundred fifty');
  return (
    <>
      <Fig fp={FS} sq={-10} lab={-10} e={-10} tri={-10}
        segs={[...EDEC(-10), { a: 'D', b: 'C', color: AMB, w: 10, start: tFlat }, { a: 'E', b: 'D', color: AMB, w: 10, start: tFlat }, { a: 'E', b: 'C', color: AMB, w: 10, start: tFlat }, { a: 'T', b: 'U', color: GRY, w: 5, dash: true, start: tMir }]}
        tints={[{ ps: ['D', 'E', 'C'], color: AMB, start: tFlat }, { ps: ['E', 'B', 'C'], color: GRN, start: wf(scene, 1, 'b c e') }]}
        rts={[{ v: 'C', p: 'D', q: 'B', start: t90 }]}
        angs={[
          { v: 'C', p: 'B', q: 'E', txt: '75°', color: GRN, start: t75, r: 70, lr: 125 },
          { v: 'C', p: 'E', q: 'D', color: AMB, start: t15, r: 130 },
          { v: 'D', p: 'C', q: 'E', color: AMB, start: tAtD, r: 130 },
        ]} />
      <XChip />
      <FlatTri x0={1000} y0={360} w={800} start={tZoom} tL={tDEC} tD={t15d} tC={t15} pulseC={f2} tx={tDEC} tAns={tAns} />
      <Win from={L[1]} to={L[3]}>
        <EqSplit x={980} y={590} parts={[[deg(90), t90], [T`-\ 75^\circ`, t75], [T`=\ 15^\circ`, t15]]} size={64} end={L[3]} />
      </Win>
      <Win from={L[3]} to={L[5]}>
        <EqSplit x={980} y={590} parts={[[deg(180), t180], [T`-\ 15^\circ`, f1], [T`-\ 15^\circ`, f2], [T`=\ 150^\circ`, tAns]]} size={64} end={L[5]} lastColor={OK} />
      </Win>
      <Win from={L[5]} to={INF}>
        <Card x={960} y={560} w={920} h={250} start={L[5]} color={GRN} />
        <Label x={1000} y={580} center={false} start={L[5] + 4} size={52} w={840} weight={800}>Pick this way when your angle sits in a triangle whose other angles you can find.</Label>
      </Win>
      <Confetti x={1400} y={470} start={tAns} seed={5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ from: number; to: number; h: number; value: string; chipStrike: number; children?: React.ReactNode }> = ({ from, to, h, value, chipStrike, children }) => (
  <Win from={from} to={to}>
    <Card x={960} y={160} w={920} h={h} start={from} end={to} color={RED} />
    <Chip x={1000} y={180} start={from + 2} end={to} color={RED} soft size={64}>
      <span style={{ position: 'relative', display: 'inline-block' }}>{value}<Strike on={chipStrike} /></span>
    </Chip>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const t90a = wf(scene, 0, 'ninety'), tWhole = wf(scene, 1, 'whole corner'), t75b = wf(scene, 1, 'seventy five'), tOnly = wf(scene, 1, 'only');
  const t90c = wf(scene, 2, 'ninety'), tBoth = wf(scene, 2, 'on both');
  const tMinus = wf(scene, 3, 'one hundred eighty'), t75d = wf(scene, 3, 'seventy five');
  const tLine = wf(scene, 4, 'straight line'), tBends = wf(scene, 4, 'the path');
  const tTop = wf(scene, 5, 'top triangle'), tOne = wf(scene, 5, 'one fifteen'), tTwo = wf(scene, 5, 'has two', 1);
  const P = PT(FS);
  const dx = P.E[0] - P.D[0], dy = P.E[1] - P.D[1];
  const kx = (P.B[0] - P.D[0]) / dx; // D -> E extended until it meets the right side
  return (
    <>
      <Fig fp={FS} sq={-10} lab={-10} e={-10} tri={-10} tks={[]} segs={[
        ...EDEC(-10),
        { a: 'E', b: 'D', color: AMB, w: 12, start: tBends, end: L[5] }, { a: 'E', b: 'B', color: AMB, w: 12, start: tBends, end: L[5] },
      ]}
      rts={[{ v: 'C', p: 'B', q: 'D', start: tWhole, end: L[2], color: RED }]}
      angs={[
        XARC(-10),
        { v: 'E', p: 'B', q: 'C', txt: '75°', color: GRN, start: t75b, end: L[3], r: 70, lr: 128 },
        { v: 'E', p: 'A', q: 'D', txt: '75°', color: GRN, start: t75b, end: L[3], r: 70, lr: 128 },
        { v: 'E', p: 'B', q: 'C', txt: '75°', color: GRN, start: t75d, end: L[5], r: 70, lp: [124, 94] },
      ]} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {/* trap 105: the straight line D-E carried on misses B */}
        <Dash x1={P.D[0]} y1={P.D[1]} x2={P.D[0] + dx * kx} y2={P.D[1] + dy * kx} start={tLine} end={L[5]} />
      </svg>
      <TCard from={L[0]} to={L[2]} h={330} value="135°" chipStrike={tOnly}>
        <EqSplit x={1000} y={300} parts={[[T`360^\circ-60^\circ-75^\circ`, t90a], [rc('-'), t90a + 6], [<Struck key="s" tex={deg(90)} size={64} on={tWhole} />, t90a + 6]]} size={64} />
        <Label x={1000} y={405} center={false} start={t75b} size={56} color={OK}>75° on each side</Label>
      </TCard>
      <TCard from={L[2]} to={L[3]} h={330} value="120°" chipStrike={tBoth}>
        <EqSplit x={1000} y={300} parts={[[T`360^\circ-60^\circ`, t90c], [rc('-'), t90c + 4], [<Struck key="a" tex={deg(90)} size={64} on={tBoth} />, t90c + 4], [rc('-'), t90c + 8], [<Struck key="b" tex={deg(90)} size={64} on={tBoth} />, t90c + 8]]} size={64} />
        <Label x={1000} y={405} center={false} start={L[2]} size={56} color={OK}>75° on each side</Label>
      </TCard>
      <TCard from={L[3]} to={L[5]} h={330} value="105°" chipStrike={wf(scene, 4, 'bends')}>
        <EqSplit x={1000} y={300} parts={[[deg(180), tMinus], [T`-\ 75^\circ`, t75d]]} size={64} />
        <Label x={1000} y={405} center={false} start={tBends} size={56} color={RED}>D → E → B is bent</Label>
      </TCard>
      <TCard from={L[5]} to={INF} h={560} value="165°" chipStrike={tTwo + 4}>
        <EqSplit x={1000} y={290} parts={[[T`180^\circ-15^\circ`, tOne]]} size={64} />
        <FlatTri x0={1060} y0={520} w={720} start={tTop} tD={tTop + 8} tC={tTwo} pulseC={tTwo} />
      </TCard>
    </>
  );
};
const Dash: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end: number }> = ({ x1, y1, x2, y2, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={RED} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />;
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t1?: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <span style={{ color: GRN, fontWeight: 900 }}>Your turn!</span> The equilateral triangle ABE is now outside the square, just below side AB. What is angle DEC?
    </div>
  );
};
const VARC = (s: number, txt?: string): Ag => ({ v: 'E', p: 'D', q: 'C', txt, color: AMB, start: s, r: 75, lr: 125, fill: true });
const Variant: SceneComponent = ({ scene }) => {
  const tTri = wf(scene, 0, 'triangle'), tDEC = wf(scene, 1, 'd e c');
  return (
    <>
      <Fig fp={FVO} sq={-10} lab={-10} e={tTri} tri={tTri} segs={EDEC(tDEC)} angs={[VARC(tDEC + 4, '?')]} />
      <VCard x={740} y={150} w={1140} sz={54} />
      <Label x={760} y={600} center={false} start={tTri} size={52} color={MUT}>{NTS}</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig fp={FVO} sq={-10} lab={-10} e={-10} tri={-10} segs={EDEC(-10)} angs={[VARC(-10, '?')]} />
    <VCard x={760} y={150} w={560} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
    <Label x={760} y={700} center={false} start={0} size={52} color={MUT}>{NTS}</Label>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fp = lerpFP(FVO, FVT, ease(f, 4, 40));
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t90 = wf(scene, 0, 'ninety'), t60 = wf(scene, 0, 'sixty'), tEBC = wf(scene, 0, 'angle e b c'), t150 = wf(scene, 0, 'one hundred fifty');
  const tBE = wf(scene, 1, 'b e'), tBC = wf(scene, 1, 'b c'), tOther = wf(scene, 1, 'other two angles'), tF = wf(scene, 1, 'fifteen'), t180 = wf(scene, 1, 'one hundred eighty');
  const tMir = wf(scene, 2, 'mirror'), tF2 = wf(scene, 2, 'fifteen');
  const tSix = wf(scene, 3, 'sixty'), tOne = wf(scene, 3, 'one'), tEach = wf(scene, 3, 'each'), tLeaves = wf(scene, 3, 'leaves');
  const tAns = wf(scene, 4, 'thirty');
  const eq = (y: number, parts: Part[], from: number, to: number) => <Win from={from} to={to}><EqSplit x={980} y={y} parts={parts} size={64} end={to} /></Win>;
  return (
    <>
      <Fig fp={fp} sq={-10} lab={-10} e={-10} tri={-10}
        segs={[...EDEC(-10), { a: 'E', b: 'T', color: GRY, w: 5, dash: true, start: tMir }]}
        rts={[{ v: 'B', p: 'A', q: 'C', start: t90 }]}
        tks={[{ a: 'B', b: 'E', n: 1, color: GRN, start: tBE }, { a: 'B', b: 'C', n: 1, color: GRN, start: tBC }]}
        angs={[
          { v: 'B', p: 'A', q: 'E', color: VIO, start: t60, end: L[3], r: 60 },
          { v: 'B', p: 'E', q: 'C', color: AMB, start: tEBC, r: 95 },
          { v: 'E', p: 'B', q: 'C', color: GRN, start: tOther, r: 90 },
          { v: 'E', p: 'B', q: 'C', txt: '15°', color: GRN, start: tF, r: 90, lp: [230, -170] },
          { v: 'C', p: 'E', q: 'B', color: GRN, start: tOther, r: 90 },
          { v: 'C', p: 'E', q: 'B', txt: '15°', color: GRN, start: tF, r: 90, lp: [130, 110] },
          { v: 'E', p: 'A', q: 'D', color: GRN, start: tF2, r: 90 },
          { v: 'E', p: 'A', q: 'D', txt: '15°', color: GRN, start: tF2, r: 90, lp: [-215, -170] },
          { v: 'E', p: 'A', q: 'B', color: VIO, start: tSix, r: 150 },
          { v: 'E', p: 'D', q: 'C', txt: '?', color: AMB, start: tLeaves, end: tAns, r: 60, lr: 105, fill: true },
          { v: 'E', p: 'D', q: 'C', txt: '30°', color: OK, start: tAns, r: 60, lp: [0, -215], fill: true },
        ]} />
      {eq(290, [[deg(90), t90], [T`+\ \textcolor{#7b61ff}{60^\circ}`, t60], [T`=\ \textcolor{#f59f0a}{150^\circ}`, t150]], L[0], tOther)}
      {eq(290, [[T`\textcolor{#f59f0a}{150^\circ}`, tOther], [T`+\ 15^\circ`, tF], [T`+\ 15^\circ`, tF + 12], [T`=\ 180^\circ`, t180]], tOther, L[3])}
      {eq(290, [[T`\textcolor{#7b61ff}{60^\circ}`, tSix], [T`-\ 15^\circ`, tOne], [T`-\ 15^\circ`, tEach], [T`=\ \textcolor{#21c45d}{30^\circ}`, tAns]], L[3], INF)}
      <Win from={L[4]} to={INF}>
        <Badge x={1400} y={570} value="30°" start={tAns} size={260} />
        <Confetti x={1400} y={570} start={tAns} seed={11} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1) + 28; // the pie's 360° stays up 2 s
  const tAround = wf(scene, 0, 'angles around'), t360 = wf(scene, 0, 'three hundred sixty'), tShare = wf(scene, 1, 'share a side'), tNew = wf(scene, 1, 'new triangles');
  const wedges: Wedge[] = [
    { a1: 60, a2: 120, color: VIO, start: tAround },
    { a1: -15, a2: 60, color: GRN, start: tAround + 6 },
    { a1: 120, a2: 195, color: GRN, start: tAround + 12 },
    { a1: 195, a2: 345, color: AMB, start: tAround + 18 },
  ];
  return (
    <>
      <Pie cx={960} cy={480} R={210} wedges={wedges} ring={tAround - 6} center={['360°', t360]} end={L1 - 4} />
      <Label x={960} y={160} start={wf(scene, 0, 'angles around')} end={L1 - 4} size={64}>Angles around a point</Label>
      <Fig fp={FS} sq={L1} lab={L1} e={L1} tri={L1}
        tks={[{ a: 'A', b: 'B', n: 1, color: GRN, start: tShare }, { a: 'B', b: 'E', n: 1, color: GRN, start: tShare }, { a: 'B', b: 'C', n: 1, color: GRN, start: tShare }]}
        tints={[{ ps: ['E', 'B', 'C'], color: GRN, start: tNew, stroke: true }]} segs={EDEC(L1)} />
      <Label x={980} y={330} center={false} start={tNew} size={60} w={860} weight={800}>Shapes with equal sides share a side?<br />Look for new triangles with two equal sides.</Label>
      <SignOff start={wf(scene, 2, 'keep')} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-iso': Iso,
  'sol1-turn': Turn,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the square with the apex E and the amber "x" angle. No values, no answer.
const ThumbFig: React.FC = () => {
  const A: V = [50, 520], B: V = [500, 520], C: V = [500, 70], D: V = [50, 70], E: V = [275, 520 - 345];
  const pl = (...p: V[]) => p.map((q) => q.join(',')).join(' ');
  const r = 44;
  const aD = Math.atan2(D[1] - E[1], D[0] - E[0]), aC = Math.atan2(C[1] - E[1], C[0] - E[0]);
  const s0: V = [E[0] + r * Math.cos(aD), E[1] + r * Math.sin(aD)], s1: V = [E[0] + r * Math.cos(aC), E[1] + r * Math.sin(aC)];
  const lt = (x: number, y: number, t: string) => <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={60} fontWeight={900} fill={INK}>{t}</text>;
  return (
    <svg width={640} height={640} viewBox="-20 0 600 620">
      <polygon points={pl(A, B, E)} fill="rgba(123,97,255,0.16)" stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
      <polygon points={pl(A, B, C, D)} fill="none" stroke="#333" strokeWidth={10} strokeLinejoin="round" />
      <line x1={E[0]} y1={E[1]} x2={D[0]} y2={D[1]} stroke={INK} strokeWidth={8} />
      <line x1={E[0]} y1={E[1]} x2={C[0]} y2={C[1]} stroke={INK} strokeWidth={8} />
      <path d={`M ${E[0]} ${E[1]} L ${s0[0]} ${s0[1]} A ${r} ${r} 0 0 1 ${s1[0]} ${s1[1]} Z`} fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={9} />
      <text x={E[0]} y={E[1] - 74} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill={AMB}>x</text>
      <circle cx={E[0]} cy={E[1]} r={30} fill="#fff" stroke={INK} strokeWidth={6} />
      <text x={E[0]} y={E[1] + 2} textAnchor="middle" dominantBaseline="central" fontSize={42} fontWeight={900} fill={INK}>E</text>
      {lt(A[0] - 6, A[1] + 44, 'A')}{lt(B[0] + 6, B[1] + 44, 'B')}{lt(C[0] + 10, C[1] - 36, 'C')}{lt(D[0] - 10, D[1] - 36, 'D')}
      <text x={275} y={566} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={MUT}>{NTS}</text>
    </svg>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How', <span key="w" style={{ color: RED }}>Wide?</span>]}>
    <ThumbFig />
  </ThumbFrame>
);

export type { Scene };
