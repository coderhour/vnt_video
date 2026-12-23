import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-four-equal-links';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
void clamp;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth occurrence of a spoken phrase (space-separated tokens, exactly as in words.json) in line i. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (x = 17 chain, see brief.md; the figure is NOT to scale for 100 degrees) ----------
type Pt = [number, number];
const PT: Record<string, Pt> = { A: [1135.0, 401.9], B: [160, 700], C: [1014.6, 700], D: [748.0, 520.2], E: [481.5, 700] };
const SEG: Record<string, [string, string]> = { EB: ['E', 'B'], DE: ['D', 'E'], DC: ['D', 'C'], CA: ['C', 'A'], AD: ['A', 'D'], DB: ['D', 'B'], AB: ['A', 'B'], BC: ['B', 'C'] };
const FILL: Record<string, { pts: string[]; color: string }> = {
  BED: { pts: ['B', 'E', 'D'], color: '#0cc281' },
  DEC: { pts: ['D', 'E', 'C'], color: '#7b61ff' },
  ACD: { pts: ['A', 'C', 'D'], color: '#f59f0a' },
};
type TagKey = 'B' | 'EDB' | 'BED' | 'DEC' | 'DCE' | 'EDC' | 'ADC' | 'A' | 'ACD';
type TagDef = { v: string; r: [string, string]; rad: number; pos?: Pt; inside?: number };
const TAGS: Record<TagKey, TagDef> = {
  B: { v: 'B', r: ['C', 'A'], rad: 120, pos: [240, 590] },
  EDB: { v: 'D', r: ['B', 'E'], rad: 130, pos: [640, 410] },
  BED: { v: 'E', r: ['B', 'D'], rad: 70, pos: [400, 470] },
  DEC: { v: 'E', r: ['D', 'C'], rad: 100, pos: [590, 815] },
  DCE: { v: 'C', r: ['D', 'E'], rad: 100, pos: [1045, 815] },
  EDC: { v: 'D', r: ['E', 'C'], rad: 80, pos: [748, 655] },
  ADC: { v: 'D', r: ['A', 'C'], rad: 110, pos: [905, 395] },
  A: { v: 'A', r: ['C', 'D'], rad: 110, pos: [1230, 480] },
  ACD: { v: 'C', r: ['A', 'D'], rad: 120, inside: 165 },
};
type Tag = { k: TagKey; text: string; start: number; end?: number; color?: string };
const tg = (k: TagKey, text: string, start: number, color?: string, end?: number): Tag => ({ k, text, start, end, color });
const rich = (t: string, col: string) => {
  const parts = t.split(/(x)/);
  return parts.map((p, i) => (p === 'x' ? <tspan key={i} fontStyle="italic" fill={col}>x</tspan> : <tspan key={i}>{p}</tspan>));
};

type Fill = { k: 'BED' | 'DEC' | 'ACD'; start: number; end?: number };
type Hi = { seg: string; start: number; end?: number; color?: string };
type Disc = { at: 'E' | 'D'; start: number; end?: number };

const useW = (f: number, start: number, end?: number, fade = 8) => ease(f, start, fade) * (end === undefined ? 1 : 1 - ease(f, end - 6, 6));

/** The figure. Everything is drawn in figure coordinates (B = 160,700) inside one transformed group; `s` scales it, (ox, oy) is where B lands. */
const Fig: React.FC<{
  s: number; ox: number; oy: number;
  tags?: Tag[]; fills?: Fill[]; hi?: Hi[]; discs?: Disc[]; pulses?: Partial<Record<TagKey, number[]>>;
  arc?: { text: string; start: number; ok?: number } | null; tickFlash?: { seg: string; at: number }[];
  sw?: number; lab?: number; tagPx?: number; labels?: boolean; thumb?: boolean;
  children?: (u: (n: number) => number) => React.ReactNode;
}> = ({ s, ox, oy, tags = [], fills = [], hi = [], discs = [], pulses = {}, arc = { text: '100°', start: -20 }, tickFlash = [], sw = 5, lab = 52, tagPx = 50, labels = true, thumb = false, children }) => {
  const f = useCurrentFrame();
  const u = (n: number) => n / s;
  const P = (k: string) => PT[k];
  const pl = (ks: string[]) => ks.map((k) => PT[k].join(',')).join(' ');
  const tick = (a: string, b: string, k = 0, col = INK, w = 3.5, hh = 0) => {
    const [p, q] = [PT[a], PT[b]];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const L = Math.hypot(dx, dy);
    const nx = -dy / L, ny = dx / L;
    const h = hh || 15 + k * 5;
    return <line key={a + b} x1={mx - nx * h} y1={my - ny * h} x2={mx + nx * h} y2={my + ny * h} stroke={col} strokeWidth={u(w + k * 3)} strokeLinecap="round" />;
  };
  const arcPath = (V: Pt, p: Pt, q: Pt, r: number) => {
    const a1 = Math.atan2(p[1] - V[1], p[0] - V[0]);
    const a2 = Math.atan2(q[1] - V[1], q[0] - V[0]);
    const d = ((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    return { a1, a2, d, mid: a1 + d / 2, sweep: d > 0 ? 1 : 0, p1: [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)] as Pt, p2: [V[0] + r * Math.cos(a2), V[1] + r * Math.sin(a2)] as Pt };
  };
  const sector = (key: TagKey) => {
    const t = TAGS[key];
    const V = PT[t.v];
    const a = arcPath(V, PT[t.r[0]], PT[t.r[1]], t.rad);
    return { V, a, t };
  };
  const lbl: Record<string, Pt> = { A: [1190, 372], B: [100, 748], C: [1075, 752], D: [696, 478], E: [481.5, 770] };
  const arcA = arcPath(PT.C, PT.A, PT.B, 130);
  const labx = thumb ? 1245 : 1185, laby = 592;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, fontFamily: 'inherit' }}>
      <g transform={`translate(${ox - 160 * s} ${oy - 700 * s}) scale(${s})`}>
        {fills.map((fl, i) => (
          <polygon key={i} points={pl(FILL[fl.k].pts)} fill={FILL[fl.k].color} opacity={0.2 * useW(f, fl.start, fl.end, 12)} />
        ))}
        {discs.map((d, i) => {
          const o = useW(f, d.start, d.end, 10);
          if (d.at === 'E') {
            return <path key={i} d={`M ${PT.E[0] - 95} ${PT.E[1]} A 95 95 0 0 1 ${PT.E[0] + 95} ${PT.E[1]} Z`} fill={AMB} opacity={0.22 * o} stroke={AMB} strokeWidth={u(4)} />;
          }
          const th = Math.atan2(PT.A[1] - PT.B[1], PT.A[0] - PT.B[0]);
          const r = 115, D = PT.D;
          return <path key={i} d={`M ${D[0] + r * Math.cos(th)} ${D[1] + r * Math.sin(th)} A ${r} ${r} 0 0 1 ${D[0] - r * Math.cos(th)} ${D[1] - r * Math.sin(th)} Z`} fill={AMB} opacity={0.22 * o} stroke={AMB} strokeWidth={u(4)} />;
        })}
        {/* sectors for tags */}
        {tags.map((tag, i) => {
          const { V, a, t } = sector(tag.k);
          const col = tag.color ?? VIO;
          const o = useW(f, tag.start, tag.end);
          const pu = (pulses[tag.k] ?? []).reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 30)))), 0);
          return (
            <path key={'s' + i} d={`M ${V[0]} ${V[1]} L ${a.p1[0]} ${a.p1[1]} A ${t.rad} ${t.rad} 0 0 ${a.sweep} ${a.p2[0]} ${a.p2[1]} Z`} fill={col} opacity={(0.3 + 0.35 * pu) * o} stroke={col} strokeWidth={u(3)} />
          );
        })}
        {/* the figure */}
        <polyline points={pl(['A', 'B', 'C', 'A'])} fill="none" stroke={INK} strokeWidth={u(sw)} strokeLinejoin="round" />
        <polyline points={pl(['C', 'D', 'E'])} fill="none" stroke={INK} strokeWidth={u(sw)} strokeLinejoin="round" />
        {hi.map((h, i) => {
          const [p, q] = SEG[h.seg];
          const o = useW(f, h.start, h.end);
          return <line key={'h' + i} x1={PT[p][0]} y1={PT[p][1]} x2={PT[q][0]} y2={PT[q][1]} stroke={h.color ?? GRN} strokeWidth={u(sw + 8)} strokeLinecap="round" opacity={0.8 * o} />;
        })}
        {[['E', 'B'], ['D', 'E'], ['C', 'D'], ['C', 'A']].map(([a, b]) => {
          const fl = tickFlash.find((t) => SEG[t.seg].join('') === a + b || SEG[t.seg].join('') === b + a);
          const pu = fl ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - fl.at) / 28))) : 0;
          return pu > 0.02 ? <g key={a + b}>{tick(a, b, 1, AMB, 5)}</g> : tick(a, b, 0, INK, thumb ? 10 : 3.5, thumb ? 22 : 0);
        })}
        {/* 100 degree arc (or 116) */}
        {arc && (
          <g opacity={useW(f, arc.start, undefined)}>
            <path d={`M ${arcA.p1[0]} ${arcA.p1[1]} A 130 130 0 0 ${arcA.sweep} ${arcA.p2[0]} ${arcA.p2[1]}`} fill="none" stroke={INK} strokeWidth={u(5)} />
            <line x1={labx - (thumb ? 120 : 70)} y1={laby} x2={arcA.p1[0] + 4} y2={arcA.p1[1] + 12} stroke={INK} strokeWidth={u(3)} />
          </g>
        )}
        {arc && arc.text && (
          <g>
            <text x={labx} y={laby + u(lab) * 0.35} textAnchor="middle" fontSize={u(lab)} fontWeight={900} fill={INK} opacity={useW(f, arc.start, undefined)} stroke="#f6f7fb" strokeWidth={u(10)} paintOrder="stroke">{arc.text}</text>
            {arc.ok !== undefined && (
              <text x={labx} y={laby + 90 + u(lab) * 0.35} textAnchor="middle" fontSize={u(lab + 8)} fontWeight={900} fill={OK} opacity={ease(f, arc.ok, 8)} transform={`translate(${labx} ${laby + 90}) scale(${Math.min(1, pop(f, arc.ok))}) translate(${-labx} ${-(laby + 90)})`}>✓</text>
            )}
          </g>
        )}
        {/* tags */}
        {tags.map((tag, i) => {
          const { V, a, t } = sector(tag.k);
          const col = tag.color ?? VIO;
          const o = useW(f, tag.start, tag.end);
          const pu = (pulses[tag.k] ?? []).reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 30)))), 0);
          const hw = u(tagPx) * 0.3 * tag.text.length + 4;
          const mid: Pt = [V[0] + t.rad * Math.cos(a.mid), V[1] + t.rad * Math.sin(a.mid)];
          let cx: number, cy: number;
          let leader: React.ReactNode = null;
          if (t.inside) {
            cx = V[0] + t.inside * Math.cos(a.mid);
            cy = V[1] + t.inside * Math.sin(a.mid);
          } else {
            [cx, cy] = t.pos!;
            const hh = u(tagPx) * 0.62;
            const sx = cx + Math.max(-hw, Math.min(hw, mid[0] - cx));
            const sy = cy + (mid[1] > cy ? hh : -hh);
            leader = <line x1={sx} y1={sy} x2={mid[0]} y2={mid[1]} stroke={col} strokeWidth={u(3.5)} strokeDasharray={`${u(9)} ${u(6)}`} />;
          }
          const k = 1 + 0.28 * pu;
          return (
            <g key={'t' + i} opacity={o}>
              {leader}
              <text x={cx} y={cy + u(tagPx) * 0.35} textAnchor="middle" fontSize={u(tagPx)} fontWeight={900} fill={col} stroke="#f6f7fb" strokeWidth={u(11)} paintOrder="stroke"
                transform={`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`}>{rich(tag.text, col)}</text>
            </g>
          );
        })}
        {labels && Object.entries(lbl).map(([k, p]) => (
          <text key={k} x={p[0]} y={p[1] + u(lab) * 0.35} textAnchor="middle" fontSize={u(lab)} fontWeight={900} fill={INK} fontStyle="italic">{k}</text>
        ))}
        {children?.(u)}
      </g>
    </svg>
  );
  void P;
};

// ---------- building blocks (same look as the reference builds) ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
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
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** A note that the picture is not drawn to scale. */
const NotScale: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Label x={x} y={y} start={start} size={48} weight={700} color={C.muted}>(figure not to scale)</Label>;

// ---------- question card and choices ----------
const CH = [15, 20, 25, 30, 40];
const LET = 'ABCDE';
const Q: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[]; deg?: string; degAt?: number; ask?: string }> = ({ x = 60, y = 135, w, sz = 48, m = [], deg = '100°', degAt = -1, ask = '∠ABC in degrees' }) => {
  const f = useCurrentFrame();
  const mk = (i: number, ch: React.ReactNode) => (m[i] === undefined ? <span>{ch}</span> : <Mark on={m[i]}>{ch}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      In triangle ABC, point {mk(0, 'D is on AB')} and {mk(1, 'E is on BC')}, with {mk(2, 'AC = CD = DE = EB')}. If{' '}
      {mk(3, <>∠ACB = <span style={{ opacity: degAt < 0 ? 1 : ease(f, degAt, 8) }}>{deg}</span></>)}, what is {ask}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; reds?: Record<number, number>; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, reds = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green || red ? '#fff' : C.muted, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const RX = 1010; // right column in solution scenes
const SOL = { s: 0.8, ox: 90, oy: 720 };
const NS = { x: 60, y: 108 };

// colors for tags
const x1 = (st: number) => tg('B', 'x', st);
const edb = (st: number) => tg('EDB', 'x', st);
const bed = (st: number) => tg('BED', '180° − 2x', st);
const dec = (st: number) => tg('DEC', '2x', st);
const dce = (st: number) => tg('DCE', '2x', st);
const edc = (st: number) => tg('EDC', '180° − 4x', st);
const adc = (st: number) => tg('ADC', '3x', st);
const ang = (st: number) => tg('A', '3x', st);
const ALL_FILLS: Fill[] = [{ k: 'BED', start: -20 }, { k: 'DEC', start: -20 }, { k: 'ACD', start: -20 }];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = wf(scene, 0, 'hiding'), g1 = g0 + 60;
  const gp = ease(f, g0, 60);
  const go = ease(f, g0, 8) * (1 - ease(f, g1 - 8, 8));
  return (
    <>
      <Fig s={1} ox={160} oy={700} tags={[tg('B', '?', -20)]} sw={6} lab={56} tagPx={60}>
        {() => (
          <g opacity={go} transform={`translate(${260 + gp * 760} ${680 - gp * 260})`}>
            <circle r={62} fill="rgba(245,159,10,0.15)" stroke={AMB} strokeWidth={9} />
            <line x1={44} y1={44} x2={96} y2={96} stroke={AMB} strokeWidth={12} strokeLinecap="round" />
          </g>
        )}
      </Fig>
      <Chip x={1300} y={300} start={wf(scene, 0, 'forty')} color={RED} size={90}>Ike: 40°</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 1 - 0.25 * k;
  const dpul = (st: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - st) / 30)));
  const dP = wf(scene, 1, 'd is on'), eP = wf(scene, 1, 'e is on');
  const fl = [wf(scene, 2, 'a c'), wf(scene, 2, 'c d'), wf(scene, 2, 'd e'), wf(scene, 2, 'e b')];
  const pulses = [wf(scene, 4, 'fifteen'), wf(scene, 4, 'twenty'), wf(scene, 4, 'twenty-five'), wf(scene, 4, 'thirty'), wf(scene, 4, 'forty')];
  return (
    <>
      <Fig s={s} ox={160 - 60 * k} oy={700 + 20 * k} tags={[tg('B', '?', -20)]} pulses={{ B: [wf(scene, 3, 'what is')] }} tickFlash={[{ seg: 'CA', at: fl[0] }, { seg: 'DC', at: fl[1] }, { seg: 'DE', at: fl[2] }, { seg: 'EB', at: fl[3] }]}>
        {(u) => (
          <>
            {[['D', dP], ['E', eP]].map(([n, st]) => (
              <circle key={n as string} cx={PT[n as string][0]} cy={PT[n as string][1]} r={30 + 40 * dpul(st as number)} fill="none" stroke={VIO} strokeWidth={u(6)} opacity={dpul(st as number) > 0.02 ? 1 : 0} />
            ))}
          </>
        )}
      </Fig>
      <Q x={960} y={135} w={920} m={[dP, eP, wf(scene, 2, 'a c'), wf(scene, 3, 'angle a c b')]} />
      <ChoiceRow x={960} y={470} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ['b', 'e', 'd', 'c', 'a'].map((l) => wf(scene, 0, l, 0));
  const tb = wf(scene, 0, 'from b');
  const path = ['B', 'E', 'D', 'C', 'A'];
  const times = [tb + 6, t[1], t[2], t[3], t[4]];
  // dot position along the chain
  let pos = PT.B;
  for (let i = 0; i < 4; i++) {
    const p = Math.min(1, Math.max(0, (f - times[i]) / Math.max(1, times[i + 1] - times[i])));
    const a = PT[path[i]], b = PT[path[i + 1]];
    if (f >= times[i]) pos = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  }
  const L2 = at(scene, 1);
  return (
    <>
      <Q w={1800} />
      <ChoiceRow x={60} y={300} />
      <Fig s={0.8} ox={110} oy={770} tags={[tg('B', '?', -20)]} sw={5}>
        {(u) => (
          <>
            {[0, 1, 2, 3].map((i) => {
              const a = PT[path[i]], b = PT[path[i + 1]];
              const p = Math.min(1, Math.max(0, (f - times[i]) / Math.max(1, times[i + 1] - times[i])));
              return p > 0 ? <line key={i} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={GRN} strokeWidth={u(14)} strokeLinecap="round" opacity={0.85} /> : null;
            })}
            {f >= tb && <circle cx={pos[0]} cy={pos[1]} r={u(15)} fill={VIO} stroke="#fff" strokeWidth={u(4)} />}
          </>
        )}
      </Fig>
      <Chip x={110} y={440} start={L2 + 4} color={VIO} soft size={52}>Goal: ∠B</Chip>
      <NotScale x={1130} y={640} start={wf(scene, 1, 'not drawn')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Q w={1800} />
    <ChoiceRow x={60} y={300} />
    <Fig s={0.62} ox={90} oy={790} tags={[tg('B', '?', -20)]} lab={56} tagPx={56} />
    <NotScale x={780} y={730} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolName: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xa = wf(scene, 0, 'x');
  const tw = wf(scene, 1, 'two equal sides');
  const ar = wf(scene, 1, 'angles across');
  return (
    <>
      <Fig {...SOL} tags={[tg('B', '?', -20, VIO, xa), x1(xa)]} pulses={{ B: [xa] }} />
      <NotScale {...NS} start={-20} />
      <Card x={RX} y={170} w={870} h={470} start={at(scene, 1)} color={VIO} />
      <Label x={RX + 36} y={196} w={800} size={52} weight={900} start={at(scene, 1) + 6}>Two equal sides → the angles across from them are equal</Label>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {(() => {
          const ap: Pt = [1445, 400], bl: Pt = [1325, 600], br: Pt = [1565, 600];
          const o = ease(f, tw, 10);
          const mx = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          const tk = (a: Pt, b: Pt) => {
            const m = mx(a, b); const dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy);
            return <line x1={m[0] - (-dy / L) * 14} y1={m[1] - (dx / L) * 14} x2={m[0] + (-dy / L) * 14} y2={m[1] + (dx / L) * 14} stroke={AMB} strokeWidth={7} strokeLinecap="round" />;
          };
          const ao = ease(f, ar, 10);
          return (
            <g opacity={o}>
              <polygon points={`${ap} ${bl} ${br}`} fill="rgba(123,97,255,0.10)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              {tk(ap, bl)}{tk(ap, br)}
              <g opacity={ao}>
                <path d={`M ${bl[0] + 70} ${bl[1]} A 70 70 0 0 0 ${bl[0] + 70 * Math.cos(1.1)} ${bl[1] - 70 * Math.sin(1.1)}`} fill="none" stroke={VIO} strokeWidth={8} />
                <path d={`M ${br[0] - 70} ${br[1]} A 70 70 0 0 1 ${br[0] - 70 * Math.cos(1.1)} ${br[1] - 70 * Math.sin(1.1)}`} fill="none" stroke={VIO} strokeWidth={8} />
              </g>
            </g>
          );
        })()}
      </svg>
    </>
  );
};

const SolBed: SceneComponent = ({ scene }) => {
  const b1 = wf(scene, 0, 'b e d');
  const l2 = (p: string, n = 0) => wf(scene, 1, p, n);
  const lc = (p: string, n = 0) => wf(scene, 2, p, n);
  const x0 = wf(scene, 0, 'x', 0);
  void x0;
  const edbAt = wf(scene, 0, 'is');
  const xs = wf(scene, 0, 'x');
  const two = l2('two x');
  const dc = lc('two x');
  return (
    <>
      <Fig {...SOL} fills={[{ k: 'BED', start: b1 }]} hi={[{ seg: 'EB', start: wf(scene, 0, 'e b'), end: wf(scene, 0, 'so') }, { seg: 'DE', start: wf(scene, 0, 'e d', 1), end: wf(scene, 0, 'so') }, { seg: 'BC', start: lc('one straight line'), color: AMB, end: at(scene, 2) + 400 }]}
        discs={[{ at: 'E', start: lc('one straight line') }]}
        tags={[x1(-20), tg('EDB', 'x', xs), tg('BED', '180° − 2x', two), tg('DEC', '2x', dc)]} pulses={{ EDB: [xs], BED: [two], DEC: [dc] }} />
      <NotScale {...NS} start={-20} />
      <EqSplit x={RX} y={200} parts={[[T`\angle EDB =`, edbAt], [T`x`, xs]]} />
      <EqSplit x={RX} y={310} parts={[[T`\angle BED =`, wf(scene, 1, 'third')], [T`180^\circ`, l2('one hundred eighty')], [T`- 2x`, two]]} />
      <EqSplit x={RX} y={420} parts={[[T`\angle DEC =`, lc('so')], [T`2x`, dc]]} />
      <Label x={RX} y={540} size={52} color={C.muted} start={lc('one straight line')}>B, E, C: a straight line</Label>
    </>
  );
};

const SolDec: SceneComponent = ({ scene }) => {
  const d1 = wf(scene, 0, 'd e c');
  const two = wf(scene, 0, 'two x');
  const four = wf(scene, 1, 'four x');
  return (
    <>
      <Fig {...SOL} fills={[{ k: 'BED', start: -20 }, { k: 'DEC', start: d1 }]}
        hi={[{ seg: 'DE', start: wf(scene, 0, 'd e', 1), end: wf(scene, 0, 'so') }, { seg: 'DC', start: wf(scene, 0, 'd c'), end: wf(scene, 0, 'so') }]}
        tags={[x1(-20), edb(-20), bed(-20), dec(-20), tg('DCE', '2x', two), tg('EDC', '180° − 4x', four)]} pulses={{ DCE: [two], EDC: [four] }} />
      <NotScale {...NS} start={-20} />
      <EqSplit x={RX} y={200} parts={[[T`\angle DCE =`, wf(scene, 0, 'angle')], [T`2x`, two]]} />
      <EqSplit x={RX} y={310} parts={[[T`\angle EDC =`, wf(scene, 1, 'angle')], [T`180^\circ`, wf(scene, 1, 'one hundred eighty')], [T`- 4x`, four]]} />
    </>
  );
};

const SolAdc: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const t3 = w(2, 'three x');
  const a3 = w(3, 'three x');
  const tags = [x1(-20), edb(-20), bed(-20), dec(-20), dce(-20), edc(-20), tg('ADC', '3x', t3), tg('A', '3x', a3)];
  const lad = [w(4, 'x', 1), w(4, 'two x'), w(4, 'three x')];
  const chip = (i: number, label: string, col: string) => (
    <Chip key={i} x={RX + i * 330} y={640} start={lad[i]} color={col} size={72}>{label}</Chip>
  );
  return (
    <>
      <Fig {...SOL} fills={[{ k: 'BED', start: -20 }, { k: 'DEC', start: -20 }, { k: 'ACD', start: w(3, 'a c d') }]}
        discs={[{ at: 'D', start: 0, end: L(2) }]}
        hi={[{ seg: 'AB', start: 0, end: L(2), color: AMB }, { seg: 'CA', start: w(3, 'c a'), end: w(3, 'so') }, { seg: 'DC', start: w(3, 'c d'), end: w(3, 'so') }]}
        tags={tags} pulses={{ B: [lad[0]], EDB: [lad[0]], DEC: [lad[1]], DCE: [lad[1]], ADC: [lad[2]], A: [lad[2]] }}/>
      <NotScale {...NS} start={-20} />
      <EqSplit x={RX} y={180} end={L(2)} parts={[[T`A,\ D,\ B:\ 180^\circ`, w(0, 'one hundred eighty')]]} />
      <Label x={RX} y={270} size={52} color={C.muted} start={w(0, 'straight line')} end={L(2)}>straight line, 3 angles at D</Label>
      <EqSplit x={60} y={350} size={56} parts={[[T`\angle ADC`, w(1, 'angle')], [T`+\,(180^\circ`, w(1, 'one hundred eighty')], [T`-\,4x)`, w(1, 'minus')], [T`+\,x`, w(1, 'plus', 1)], [T`=\,180^\circ`, w(1, 'makes')]]} />
      <EqSplit x={RX} y={440} parts={[[T`\angle ADC =`, w(2, 'so')], [T`3x`, t3]]} />
      <EqSplit x={RX} y={530} parts={[[T`\angle A =`, w(3, 'angle', 0)], [T`3x`, a3]]} />
      {chip(0, 'x', VIO)}
      {chip(1, '2x', VIO)}
      {chip(2, '3x', VIO)}
      <Label x={RX + 150} y={650} size={56} color={C.muted} start={lad[1]}>→</Label>
      <Label x={RX + 480} y={650} size={56} color={C.muted} start={lad[2]}>→</Label>
    </>
  );
};

const SolClose: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3);
  return (
    <>
      <Fig {...SOL} fills={ALL_FILLS}
        hi={[{ seg: 'AB', start: w(0, 'big triangle'), color: AMB }, { seg: 'BC', start: w(0, 'big triangle'), color: AMB }, { seg: 'CA', start: w(0, 'big triangle'), color: AMB }]}
        tags={[x1(-20), edb(-20), bed(-20), dec(-20), dce(-20), edc(-20), adc(-20), ang(-20)]} pulses={{ A: [w(0, 'its three')], B: [w(0, 'its three')] }}
        arc={{ text: '100°', start: -20 }} />
      <NotScale {...NS} start={-20} />
      <EqSplit x={RX} y={170} size={56} parts={[[T`\angle A + \angle B + \angle C`, w(0, 'a b c')], [T`=\,180^\circ`, w(0, 'one hundred eighty')]]} />
      <EqSplit x={RX} y={265} parts={[[T`3x`, w(1, 'three x')], [T`+\,x`, w(1, 'plus')], [T`+\,100^\circ`, w(1, 'one hundred')], [T`=\,180^\circ`, w(1, 'equals')]]} />
      <EqSplit x={RX} y={360} parts={[[T`4x`, w(2, 'four')], [T`=\,80^\circ`, w(2, 'eighty')]]} />
      <EqSplit x={RX} y={450} size={110} parts={[[T`x = 20^\circ`, L4]]} lastColor={OK} />
      <ChoiceRow x={RX} y={690} greenAt={end} start={L4} />
      <Confetti x={1700} y={560} start={end} seed={7} />
      <Badge x={1700} y={560} value="20°" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L7 = at(scene, 6);
  const tw = [w(1, 'twenty'), w(1, 'twenty', 1)];
  const fo = w(1, 'forty');
  const sx = w(1, 'sixty');
  const l3 = w(2, 'sixty', 2);
  const aha = w(3, 'three');
  const okAt = w(4, 'it matches');
  const tags: Tag[] = [
    tg('B', '20°', tw[0]), tg('EDB', '20°', tw[1]), tg('DEC', '40°', fo), tg('DCE', '40°', fo),
    tg('ADC', '60°', sx), tg('A', '60°', sx), tg('ACD', '60°', l3),
  ];
  return (
    <>
      <Fig {...SOL} fills={[{ k: 'ACD', start: aha }]} tags={tags} pulses={{ ADC: [aha], A: [aha], ACD: [aha] }} arc={{ text: '100°', start: -20, ok: okAt }} />
      <NotScale {...NS} start={-20} />
      <Win from={0} to={L7}>
        <Card x={RX} y={150} w={870} h={190} start={0} color={VIO} />
        <Label x={RX + 30} y={168} w={810} size={52} weight={900} start={6}>Pick a choice → build forward → check ∠C</Label>
        <Chip x={RX} y={365} start={tw[0]} color={VIO} size={60}>Test: ∠B = 20°</Chip>
        <EqSplit x={RX} y={470} parts={[[T`\angle ACD =`, w(2, 'angle')], [T`60^\circ`, l3]]} />
        <Chip x={RX} y={560} start={w(3, 'equilateral')} color={GRN} size={60}>equilateral!</Chip>
        <EqSplit x={RX} y={655} parts={[[T`\angle C =`, w(4, 'angle')], [T`60^\circ`, w(4, 'sixty')], [T`+\,40^\circ`, w(4, 'forty')], [T`=\,100^\circ`, w(4, 'one hundred')]]} />
        <EqSplit x={RX} y={750} color={VIO} parts={[[T`\angle C = 180^\circ - 4 \times \angle B`, w(5, 'angle')]]} />
      </Win>
      <Card x={RX} y={250} w={870} h={330} start={L7} color={GRN} />
      <Label x={RX + 36} y={282} w={800} size={60} weight={900} start={w(6, 'when', 1)}>Pick this when checking a choice is quicker than solving.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const reds: Record<number, number> = { 4: w(0, 'forty'), 2: w(1, 'twenty-five'), 0: w(3, 'fifteen'), 3: w(4, 'thirty') };
  const CX = 1000, CW = 880;
  const L6 = L(5);
  const squash = (() => {
    const p = ease(f, w(4, 'flattens'), 70);
    const C0 = PT.C;
    const th0 = Math.atan2(PT.A[1] - C0[1], PT.A[0] - C0[0]);
    const thD = Math.atan2(PT.D[1] - C0[1], PT.D[0] - C0[0]);
    const R = Math.hypot(PT.D[0] - C0[0], PT.D[1] - C0[1]);
    const th = th0 + (thD - th0) * p;
    return [C0[0] + R * Math.cos(th), C0[1] + R * Math.sin(th)] as Pt;
  })();
  const ic = (p: Pt): Pt => [1700 + (p[0] - PT.C[0]) * 0.55, 660 + (p[1] - PT.C[1]) * 0.55];
  return (
    <>
      <Fig {...SOL} tags={[
        tg('DCE', '40°', w(0, 'angle d c e'), RED, L(1)), tg('B', '20°', w(0, 'not angle'), OK, L(1)),
      ]} arc={{ text: '100°', start: -20 }} />
      <NotScale {...NS} start={-20} />
      <ChoiceRow x={CX} y={150} reds={reds} />
      {/* L1 */}
      <Card x={CX} y={260} w={CW} h={500} start={0} end={L6} />
      <EqSplit x={CX + 30} y={300} end={L(1)} size={56} parts={[[T`40^\circ`, w(0, 'forty')], [T`=\,\angle DCE`, w(0, 'angle d c e')], [T`=\,2x`, w(0, 'two x')]]} />
      <Label x={CX + 30} y={420} size={52} color={RED} start={w(0, 'not angle')} end={L(1)}>not ∠B!</Label>
      {/* L2 */}
      <EqSplit x={CX + 30} y={300} end={w(1, 'instead', 0, 0)} size={56} parts={[[T`\textcolor{#ef4343}{4x =}`, w(1, 'four x')], [T`\textcolor{#ef4343}{100^\circ}`, w(1, 'one hundred')], [T`\textcolor{#ef4343}{\to\ x = 25^\circ}`, w(1, 'one hundred', 0, 6)]]} />
      <EqSplit x={CX + 30} y={300} end={L(2)} size={56} parts={[[T`4x =`, w(1, 'instead')], [T`\textcolor{#ef4343}{\cancel{100^\circ}}`, w(1, 'instead')], [T`\to\ x = 25^\circ`, w(1, 'instead')]]} />
      <Label x={CX + 30} y={420} size={52} color={RED} start={w(1, 'eighty')} end={L(2)}>should be 80°</Label>
      {/* L3 */}
      <Chip x={CX + 30} y={300} start={w(2, 'twenty-five')} end={L(3)} color={RED} soft size={52}>x = 25°</Chip>
      <EqSplit x={CX + 30} y={400} end={L(3)} size={56} parts={[[T`\angle C =`, w(2, 'angle')], [T`180^\circ`, w(2, 'one hundred eighty')], [T`-\,100^\circ`, w(2, 'minus')], [T`=\,80^\circ`, w(2, 'eighty')]]} />
      <Label x={CX + 30} y={510} size={52} color={RED} start={w(2, 'not')} end={L(3)}>80° ≠ 100°</Label>
      {/* L4 */}
      <EqSplit x={CX + 30} y={330} end={L(4)} size={56} parts={[[T`\angle C =`, w(3, 'angle')], [T`180^\circ`, w(3, 'one hundred eighty')], [T`-\,60^\circ`, w(3, 'sixty')], [T`=\,120^\circ`, w(3, 'one hundred twenty')]]} />
      <Label x={CX + 30} y={450} size={52} color={RED} start={w(3, 'too')} end={L(4)}>too big</Label>
      {/* L5 */}
      <EqSplit x={CX + 30} y={300} end={L6} size={56} parts={[[T`\angle ADC =`, w(4, 'angle')], [T`90^\circ`, w(4, 'ninety')]]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(4, 'then'), 10) * (1 - ease(f, L6 - 7, 7)) }}>
        <polygon points={[squash, PT.C, PT.D].map((p) => ic(p).join(',')).join(' ')} fill="rgba(245,159,10,0.25)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[['A', squash], ['C', PT.C], ['D', PT.D]].map(([n, p]) => {
          const q = ic(p as Pt);
          const off: Record<string, Pt> = { A: [30, -20], C: [30, 40], D: [-45, -10] };
          return <text key={n as string} x={q[0] + off[n as string][0]} y={q[1] + off[n as string][1]} fontSize={48} fontWeight={900} fill={INK} fontStyle="italic" textAnchor="middle">{n as string}</text>;
        })}
      </svg>
      {/* L6 */}
      <Card x={CX} y={260} w={CW} h={300} start={L6} color={GRN} />
      <Label x={CX + 36} y={290} w={CW - 70} size={60} weight={900} start={w(5, 'write')}>Write each angle on the picture as you find it.</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'sixteen');
  return (
    <>
      <Chip x={RX} y={540} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig {...SOL} tags={[tg('B', '?', -20)]} arc={{ text: f >= q ? '116°' : '', start: -20 }} />
      <NotScale {...NS} start={-20} />
      <Card x={RX} y={170} w={870} h={330} start={0} color={VIO} />
      <div style={{ position: 'absolute', left: RX + 34, top: 186, width: 800, fontSize: 52, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
        AC = CD = DE = EB,<br />∠ACB = <span style={{ opacity: ease(f, q, 8) }}>116°</span>.<br />∠ABC = <span style={{ color: VIO }}>?</span>
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Q w={1800} deg="116°" ask="∠ABC" />
    <Fig s={0.62} ox={90} oy={790} tags={[tg('B', '?', -20)]} arc={{ text: '116°', start: -20 }} lab={56} tagPx={56} />
    <NotScale x={780} y={730} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Fig {...SOL} tags={[tg('A', '3x', w(0, 'three x')), tg('B', 'x', w(0, 'so'))]} arc={{ text: '116°', start: -20 }} />
      <NotScale {...NS} start={-20} />
      <EqSplit x={RX} y={200} size={56} parts={[[T`x`, w(0, 'x', 1)], [T`+\,3x`, w(0, 'three', 1)], [T`+\,116^\circ`, w(0, 'one')], [T`=\,180^\circ`, w(0, 'is', 1)]]} />
      <EqSplit x={RX} y={320} parts={[[T`4x`, w(1, 'four')], [T`=\,64^\circ`, w(1, 'sixty-four')]]} />
      <EqSplit x={RX} y={450} size={110} parts={[[T`x = 16^\circ`, at(scene, 2)]]} lastColor={OK} />
      <Confetti x={1700} y={640} start={end} seed={11} />
      <Badge x={1700} y={640} value="16°" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const lp = ease(f, w(1, 'angle sum'), 40);
  const lad = [w(1, 'x'), w(1, 'two x'), w(1, 'three x')];
  return (
    <>
      <Fig {...SOL} fills={ALL_FILLS} tags={[x1(-20), edb(-20), dec(-20), dce(-20), adc(-20), ang(-20)]} arc={{ text: '100°', start: -20 }}>
        {(u) => (
          <g opacity={ease(f, w(1, 'angle sum'), 10)}>
            <path d={`M ${PT.B[0]} ${PT.B[1]} L ${PT.C[0]} ${PT.C[1]} L ${PT.A[0]} ${PT.A[1]} Z`} fill="none" stroke={GRN} strokeWidth={u(8)} strokeLinejoin="round" strokeDasharray="2000" strokeDashoffset={2000 * (1 - lp)} />
          </g>
        )}
      </Fig>
      <NotScale {...NS} start={-20} />
      <Card x={RX} y={170} w={870} h={330} start={0} end={L3} color={VIO} />
      <Label x={RX + 36} y={196} w={800} size={56} weight={900} start={w(0, 'name')} end={L3}>Name the unknown angle. Pass it along each triangle with two equal sides.</Label>
      {['x', '2x', '3x'].map((t, i) => (
        <Chip key={t} x={RX + i * 300} y={600} start={lad[i]} end={L3} color={VIO} size={72}>{t}</Chip>
      ))}
      <Label x={RX} y={730} size={60} weight={900} color={GRN} start={w(1, 'angle sum')} end={L3}>angle sum: 180°</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Name each angle as you chase!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-name': SolName,
  'sol1-bed': SolBed,
  'sol1-dec': SolDec,
  'sol1-adc': SolAdc,
  'sol1-close': SolClose,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure, a big purple "?" at B. No answer, no 40, no choices, no captions.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", <span key="b" style={{ color: VIO }}>at B?</span>]}>
    <Fig s={0.56} ox={590} oy={560} tags={[tg('B', '?', -20)]} sw={9} lab={70} tagPx={140} thumb />
  </ThumbFrame>
);

export type { Scene };
