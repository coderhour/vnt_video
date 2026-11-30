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

export const SLUG = '2026-11-29-round-trip-roads';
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
const GREY = '#bbbbbb';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textAlign: center && w ? 'center' : undefined }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round count badge (a number beside a group of roads). `pulse` = frame it first flashes. */
const Count: React.FC<{ x: number; y: number; n: string; start: number; color?: string }> = ({ x, y, n, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / 30)));
  return (
    <div style={{ position: 'absolute', left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, start)) * (1 + 0.2 * p)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>{n}</div>
  );
};

/** A town letter in running text: bold, violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontWeight: 900 }}>{children}</span>;

// ---------- the map ----------
type Pt = [number, number];
type Road = { id: string; a: Pt; b: Pt; c?: Pt };
const PA: Pt = [200, 720];
const PB: Pt = [600, 340];
const PC: Pt = [1000, 720];
const MAP1: Road[] = [
  { id: 'AB0', a: PA, b: PB, c: [338, 465] },
  { id: 'AB1', a: PA, b: PB },
  { id: 'AB2', a: PA, b: PB, c: [462, 595] },
  { id: 'BC0', a: PB, b: PC, c: [848, 479] },
  { id: 'BC1', a: PB, b: PC, c: [752, 581] },
  { id: 'AC0', a: PA, b: PC },
];
const MAP2: Road[] = [
  { id: 'AB0', a: PA, b: PB, c: [366, 495] },
  { id: 'AB1', a: PA, b: PB, c: [434, 565] },
  { id: 'BC0', a: PB, b: PC, c: [848, 479] },
  { id: 'BC1', a: PB, b: PC },
  { id: 'BC2', a: PB, b: PC, c: [752, 581] },
  { id: 'AC0', a: PA, b: PC },
  { id: 'AC1', a: PA, b: PC, c: [600, 800] },
];
const dOf = (r: Road, rev = false) => {
  const [p, q] = rev ? [r.b, r.a] : [r.a, r.b];
  return r.c ? `M ${p[0]} ${p[1]} Q ${r.c[0]} ${r.c[1]} ${q[0]} ${q[1]}` : `M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`;
};
const midOf = (r: Road): Pt => (r.c ? [0.25 * r.a[0] + 0.5 * r.c[0] + 0.25 * r.b[0], 0.25 * r.a[1] + 0.5 * r.c[1] + 0.25 * r.b[1]] : [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2]);
const ptOf = (r: Road, t: number, rev = false): Pt => {
  const tt = rev ? 1 - t : t;
  if (!r.c) return [r.a[0] + (r.b[0] - r.a[0]) * tt, r.a[1] + (r.b[1] - r.a[1]) * tt];
  const u = 1 - tt;
  return [u * u * r.a[0] + 2 * u * tt * r.c[0] + tt * tt * r.b[0], u * u * r.a[1] + 2 * u * tt * r.c[1] + tt * tt * r.b[1]];
};

type Layer = { c: string; p: number; rev?: boolean; w?: number; o?: number };
type Layers = Record<string, Layer[]>;
const addL = (L: Layers, id: string, l: Layer) => { (L[id] = L[id] || []).push(l); };
const G = (p: number, rev = false): Layer => ({ c: GRN, p, rev, w: 14 });
const P = (p: number, rev = false): Layer => ({ c: VIO, p, rev, w: 7 });
const sw = (f: number, s: number, d = 16) => ease(f, s, d);

const RoadMap: React.FC<{ map?: 1 | 2; x: number; y: number; s: number; layers?: Layers; closed?: Record<string, number>; marks?: Record<string, number>; fill?: number; opacity?: number; tw?: number; r?: number; fs?: number; w?: number; h?: number }> = ({
  map = 1, x, y, s, layers = {}, closed = {}, marks = {}, fill = 0, opacity = 1, tw = 6, r = 44, fs = Math.ceil(48 / s), w = 1920, h = 1080,
}) => {
  const roads = map === 1 ? MAP1 : MAP2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={w} height={h}>
      <g transform={`translate(${x},${y}) scale(${s})`}>
        {fill > 0 && <polygon points={`${PA.join(',')} ${PB.join(',')} ${PC.join(',')}`} fill={GRN} opacity={0.08 * fill} />}
        {roads.map((rd) => {
          const cl = closed[rd.id] ?? 0;
          const mk = Math.max(cl, marks[rd.id] ?? 0);
          const m = midOf(rd);
          return (
            <g key={rd.id}>
              <path d={dOf(rd)} fill="none" stroke="#333333" strokeWidth={tw} strokeLinecap="round" opacity={1 - cl} />
              {cl > 0 && <path d={dOf(rd)} pathLength={1} fill="none" stroke={GREY} strokeWidth={tw} strokeDasharray="0.03 0.025" opacity={cl} />}
              {(layers[rd.id] || []).map((l, i) => l.p > 0.001 && (
                <path key={i} d={dOf(rd, l.rev)} pathLength={1} fill="none" stroke={l.c} strokeWidth={l.w ?? 12} strokeDasharray={`${l.p} 2`} opacity={(l.o ?? 1) * (1 - cl)} />
              ))}
              {mk > 0.02 && (
                <g transform={`translate(${m[0]},${m[1]}) scale(${mk})`} stroke={RED} strokeWidth={10} strokeLinecap="round">
                  <line x1={-20} y1={-20} x2={20} y2={20} />
                  <line x1={20} y1={-20} x2={-20} y2={20} />
                </g>
              )}
            </g>
          );
        })}
        {[[PA, 'A'], [PB, 'B'], [PC, 'C']].map(([p, t]) => (
          <g key={t as string}>
            <circle cx={(p as Pt)[0]} cy={(p as Pt)[1]} r={r} fill="#fff" stroke="#333333" strokeWidth={tw} />
            <text x={(p as Pt)[0]} y={(p as Pt)[1] + 2} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill="#333333" style={{ fontFamily: 'inherit' }}>{t as string}</text>
          </g>
        ))}
      </g>
    </svg>
  );
};

type Frame = { x: number; y: number; s: number };
const sc = (m: Frame, p: Pt): Pt => [m.x + m.s * p[0], m.y + m.s * p[1]];
const ROAD1 = (id: string) => MAP1.find((r) => r.id === id) as Road;
const ROAD2 = (id: string) => MAP2.find((r) => r.id === id) as Road;

/** The six B-routes of the main map as [A-B road, B-C road]. */
const BR1: [string, string][] = [['AB0', 'BC0'], ['AB0', 'BC1'], ['AB1', 'BC0'], ['AB1', 'BC1'], ['AB2', 'BC0'], ['AB2', 'BC1']];
const BR2: [string, string][] = [['AB0', 'BC0'], ['AB0', 'BC1'], ['AB0', 'BC2'], ['AB1', 'BC0'], ['AB1', 'BC1'], ['AB1', 'BC2']];
/** Flash the six B-routes in turn (a route draws A->B->C, or C->B->A when rev), `per` frames each, from `start`. */
const cycle = (L: Layers, f: number, start: number, routes: [string, string][], mk: (p: number, rev: boolean) => Layer, rev = false, per = 12) => {
  routes.forEach(([ab, bc], i) => {
    const s0 = start + i * per;
    if (f < s0 || f >= s0 + per) return;
    const k = (f - s0) / (per - 2);
    if (!rev) {
      addL(L, ab, mk(Math.min(1, k * 2), false));
      addL(L, bc, mk(Math.max(0, Math.min(1, k * 2 - 1)), false));
    } else {
      addL(L, bc, mk(Math.min(1, k * 2), true));
      addL(L, ab, mk(Math.max(0, Math.min(1, k * 2 - 1)), true));
    }
  });
};

// ---------- the five choices (values only: A, B, C are the towns) ----------
const CH = ['18', '24', '36', '42', '49'];
const Chips: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Zoe travels {mk(m1, <>from <V>A</V> to <V>C</V> and then back to <V>A</V></>)} along the roads shown. On each trip she {mk(m2, 'visits no town twice')}, and she {mk(m3, 'never uses the same road twice in the whole journey')}. {mk(m4, 'How many different journeys are possible?')}
    </div>
  );
};

// ---------- the 2x2 case grid (rows = trip there, columns = trip home) ----------
const CaseGrid: React.FC<{ ox?: number; oy?: number; cw?: number; ch?: number; heads?: boolean; vsize?: number; start?: number; vals?: string[]; valAt?: number[]; active?: number; green?: number[]; dim?: number[]; only?: number[]; end?: number }> = ({
  ox = 1270, oy = 255, cw = 300, ch = 160, heads = true, vsize = 84, start = 0, vals = ['0', '6', '6', '12'], valAt = [INF, INF, INF, INF], active = -1, green = [], dim = [], only, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const gap = 10;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {heads && (
        <>
          <div style={{ position: 'absolute', left: ox + cw + gap / 2, top: oy - 127, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>home trip →</div>
          <div style={{ position: 'absolute', left: ox - 150, top: oy - 65, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>there ↓</div>
          {['straight', 'through B'].map((t, c) => (
            <div key={t} style={{ position: 'absolute', left: ox + c * (cw + gap) + cw / 2, top: oy - 68, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>{t}</div>
          ))}
          {['straight', 'through B'].map((t, r) => (
            <div key={t} style={{ position: 'absolute', left: ox - 16, top: oy + r * (ch + gap) + ch / 2, transform: 'translate(-100%, -50%)', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>{t}</div>
          ))}
        </>
      )}
      {[0, 1, 2, 3].map((i) => {
        if (only && !only.includes(i)) return null;
        const r = i >> 1, c = i & 1;
        const g = green.includes(i);
        const a = active === i;
        const shown = f >= valAt[i];
        const vp = shown ? Math.min(1.1, pop(f, valAt[i])) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: ox + c * (cw + gap), top: oy + r * (ch + gap), width: cw, height: ch, boxSizing: 'border-box', borderRadius: 24, background: g ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${g ? OK : a ? VIO : '#cfd4e2'}`, opacity: dim.includes(i) ? 0.35 : 1, boxShadow: a ? '0 0 18px rgba(123,97,255,0.45)' : 'none' }}>
            <div style={{ position: 'absolute', left: 14, top: 6, fontSize: 48, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>case {i + 1}</div>
            <div style={{ position: 'absolute', right: 20, bottom: 4, fontSize: vsize, fontWeight: 900, color: g ? OK : C.ink, transform: `scale(${vp})`, transformOrigin: '100% 100%' }}>{vals[i]}</div>
          </div>
        );
      })}
    </div>
  );
};

const FS: Frame = { x: 40, y: 40, s: 0.9 }; // the solution map (left half)
const TagAt: React.FC<{ m: Frame; p: Pt; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ m, p, start, end, color = VIO, size = 52, children }) => {
  const [x, y] = sc(m, p);
  return <Label x={x} y={y - 30} start={start} end={end} color={color} size={size}>{children}</Label>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m: Frame = { x: 360, y: 0, s: 1 };
  const t0 = wf(scene, 0, "can't");
  const t1 = wf(scene, 0, 'road');
  const p1 = ease(f, t0, 18), p2 = ease(f, t0 + 18, 18);
  const used = ease(f, t1 + 4, 10) * (1 - ease(f, t1 + 36, 10));
  const reset = 1 - ease(f, t1 + 36, 8);
  const L: Layers = { AB0: [G(p1 * reset)], BC0: [G(p2 * reset)] };
  const back = f >= t1 + 40;
  const pos = back ? PA : f < t0 + 18 ? ptOf(ROAD1('AB0'), p1) : ptOf(ROAD1('BC0'), p2);
  const park = Math.min(1, (1 - ease(f, t0, 10)) + ease(f, t1 + 40, 10));
  const [dx0, dy0] = sc(m, pos);
  const dx = dx0 - 70 * park, dy = dy0 + 50 * park;
  return (
    <>
      <RoadMap x={m.x} y={m.y} s={m.s} layers={L} closed={{ AB0: used, BC0: used }} />
      <div style={{ position: 'absolute', left: dx - 24, top: dy - 24, width: 48, height: 48, borderRadius: '50%', background: GRN, border: '6px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.3)', opacity: ease(f, 0, 8) }} />
      <Chip x={960} y={150} center start={wf(scene, 0, 'how many')} color={VIO} size={64}>How many?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const m: Frame = { x: 30, y: 100, s: 0.75 };
  const pulses = [wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty-four'), wf(scene, 3, 'thirty-six'), wf(scene, 3, 'forty-two'), wf(scene, 3, 'forty-nine')];
  return (
    <>
      <RoadMap x={m.x} y={m.y} s={m.s} />
      <QCard x={880} y={130} w={1000} sz={50} m1={wf(scene, 1, 'from')} m2={wf(scene, 2, 'visits')} m3={wf(scene, 2, 'never')} m4={wf(scene, 3, 'how')} />
      <Chips x={880} y={705} size={56} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m: Frame = { x: 40, y: 60, s: 0.85 };
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const n3 = wf(scene, 0, 'three'), n2 = wf(scene, 0, 'two'), n1 = wf(scene, 0, 'one');
  const fl = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 30)));
  const L: Layers = {};
  ['AB0', 'AB1', 'AB2'].forEach((id) => addL(L, id, { c: VIO, p: fl(n3) > 0.02 ? 1 : 0, w: 12, o: fl(n3) }));
  ['BC0', 'BC1'].forEach((id) => addL(L, id, { c: VIO, p: fl(n2) > 0.02 ? 1 : 0, w: 12, o: fl(n2) }));
  addL(L, 'AC0', { c: VIO, p: fl(n1) > 0.02 ? 1 : 0, w: 12, o: fl(n1) });
  // L2: the two kinds of trip (shown until line 3)
  if (f >= L2 && f < L3) {
    addL(L, 'AC0', G(sw(f, wf(scene, 1, 'straight'))));
    addL(L, 'AB1', G(sw(f, wf(scene, 1, 'passes'))));
    addL(L, 'BC0', G(sw(f, wf(scene, 1, 'passes', 0, 16))));
  }
  // L3: a used road is closed for the ride home
  const closeAt = wf(scene, 2, 'closed');
  const cl = ease(f, closeAt, 12);
  if (f >= L3) {
    addL(L, 'AB0', G(sw(f, wf(scene, 2, 'used'))));
    addL(L, 'BC0', G(sw(f, wf(scene, 2, 'going', 0, 4))));
  }
  const RX = 1000;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>How many journeys are possible?</div>
      <Chips x={1000} y={138} size={48} />
      <RoadMap x={m.x} y={m.y} s={m.s} layers={L} closed={{ AB0: cl, BC0: cl }} />
      <Count x={sc(m, [321, 447])[0]} y={sc(m, [321, 447])[1]} n="3" start={n3} />
      <Count x={sc(m, [874, 452])[0]} y={sc(m, [874, 452])[1]} n="2" start={n2} />
      <Count x={sc(m, [600, 800])[0]} y={sc(m, [600, 800])[1]} n="1" start={n1} />
      <Label x={RX} y={265} start={wf(scene, 0, "let's")} center={false} size={52} color={VIO} weight={900}>What we know</Label>
      <Label x={RX} y={340} start={n3} center={false} size={52}>3 roads: A to B</Label>
      <Label x={RX} y={410} start={n2} center={false} size={52}>2 roads: B to C</Label>
      <Label x={RX} y={480} start={n1} center={false} size={52}>1 road: A to C</Label>
      <Label x={RX} y={550} start={wf(scene, 1, 'each')} end={L3} center={false} size={52} w={860} color={GRN} weight={900}>Each trip: straight, or through B once</Label>
      <Label x={RX} y={550} start={wf(scene, 2, 'no')} center={false} size={52} w={860} color={RED} weight={900}>No road twice in the WHOLE journey</Label>
      <Label x={RX} y={690} start={closeAt} center={false} size={52} w={860}>A used road is closed for the ride home</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = () => (
  <>
    <QCard w={1300} sz={48} y={130} />
    <RoadMap x={-34} y={352} s={0.6} fs={80} r={60} tw={10} />
    <Chips x={660} y={560} size={52} />
    <Label x={660} y={670} w={700} start={0} center={false} size={48} color={C.muted}>3 roads A to B, 2 roads B to C, 1 road A to C</Label>
  </>
);
const PauseCount: SceneComponent = ({ scene }) => <Countdown scene={scene} seconds={5} x={1630} y={590} tick={TICK} />;
const Try1: SceneComponent = (p) => (<><Pause {...p} /><PauseCount {...p} /></>);

// ---------- solution 1: one trip ----------
const Trips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = FS;
  const L: Layers = {};
  const L3 = at(scene, 2);
  const stF = wf(scene, 1, 'straight');
  if (f >= stF && f < L3) addL(L, 'AC0', G(sw(f, stF)));
  // L2: each A-B road flashes in turn, then each B-C road
  const abS = wf(scene, 1, 'three');
  ['AB0', 'AB1', 'AB2'].forEach((id, i) => {
    const s0 = abS + i * 13;
    if (f >= s0 && f < s0 + 14 && f < L3) addL(L, id, G(Math.min(1, (f - s0) / 8)));
  });
  const bcS = wf(scene, 1, 'then');
  ['BC0', 'BC1'].forEach((id, i) => {
    const s0 = bcS + 6 + i * 22;
    if (f >= s0 && f < s0 + 20 && f < L3) addL(L, id, G(Math.min(1, (f - s0) / 8)));
  });
  // L3: all seven ways, one after another (flash)
  const RX = 1010;
  return (
    <>
      <RoadMap x={m.x} y={m.y} s={m.s} layers={L} />
      <Label x={RX} y={150} start={wf(scene, 0, 'count')} center={false} size={64} weight={900} color={VIO}>One trip: A → C</Label>
      <EqSplit x={RX} y={270} parts={[[W('straight:'), wf(scene, 1, 'straight')], [T`1`, wf(scene, 1, 'one')]]} lastColor={GRN} />
      <EqSplit x={RX} y={370} parts={[[W('through B:'), wf(scene, 1, 'through')], [T`3`, wf(scene, 1, 'three')], [T`\times\; 2`, wf(scene, 1, 'two')], [T`= 6`, wf(scene, 1, 'six')]]} lastColor={GRN} />
      <EqSplit x={RX} y={530} size={76} parts={[[T`1`, wf(scene, 2, 'one', 0, 0, 1)], [T`+ 6`, wf(scene, 2, 'plus')], [T`= 7`, wf(scene, 2, 'seven')], [W('ways'), wf(scene, 2, 'ways')]]} lastColor={GRN} />
      <EqSplit x={RX} y={670} size={64} parts={[[W('home: C → A'), wf(scene, 2, 'home')], [T`7`, wf(scene, 2, 'seven', 0, 0, 1)], [W('ways'), wf(scene, 2, 'seven', 0, 8, 1)]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: four cases ----------
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = FS;
  const L: Layers = {};
  const closed: Record<string, number> = {};
  const marks: Record<string, number> = {};
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const v = [wf(scene, 1, 'zero'), wf(scene, 2, 'six'), wf(scene, 3, 'six', 0, 0, 1), INF];
  // case 1: straight there, the same road back
  if (f >= L2 && f < L3) {
    addL(L, 'AC0', G(sw(f, wf(scene, 1, 'straight'))));
    addL(L, 'AC0', P(sw(f, wf(scene, 1, 'straight', 0, 0, 1))));
    marks.AC0 = ease(f, wf(scene, 1, 'repeats'), 10);
  }
  // case 2: straight there, through B home (the six routes flash)
  if (f >= L3 && f < L4) {
    addL(L, 'AC0', G(1));
    cycle(L, f, wf(scene, 2, 'through'), BR1, P, true, 14);
  }
  // case 3: through B there (the six routes flash), then the free straight road home
  if (f >= L4) {
    cycle(L, f, wf(scene, 3, 'through'), BR1, G, false, 12);
    const sH = wf(scene, 3, 'straight', 0, 0, 0);
    if (f >= sH + 20) { addL(L, 'AB0', G(1)); addL(L, 'BC0', G(1)); }
    addL(L, 'AC0', P(sw(f, wf(scene, 3, 'home'))));
  }
  const act = f >= L4 ? 2 : f >= L3 ? 1 : f >= L2 ? 0 : -1;
  return (
    <>
      <RoadMap x={m.x} y={m.y} s={m.s} layers={L} closed={closed} marks={marks} />
      <CaseGrid start={wf(scene, 0, 'now')} vals={['0', '6', '6', '12']} valAt={v} active={act} green={f >= v[2] ? [] : []} />
      <Label x={1575} y={640} start={wf(scene, 0, 'four')} size={56} weight={900} color={VIO}>4 cases</Label>
      <TagAt m={m} p={[600, 790]} start={wf(scene, 1, 'repeats')} end={L3} color={RED}>same road: repeat</TagAt>
      <TagAt m={m} p={[600, 790]} start={wf(scene, 3, 'straight', 0, 0, 1)} color={GRN}>straight road still free</TagAt>
    </>
  );
};

// ---------- solution 1: case 4 ----------
const BothB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = FS;
  const L: Layers = {};
  const closed: Record<string, number> = {};
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const abAt = wf(scene, 0, 'top', 0, 0, 0), bcAt = wf(scene, 0, 'top', 0, 0, 1);
  addL(L, 'AB0', G(sw(f, abAt)));
  addL(L, 'BC0', G(sw(f, bcAt)));
  closed.BC0 = ease(f, wf(scene, 1, 'used'), 12);
  if (f >= L2) addL(L, 'BC1', { c: VIO, p: sw(f, wf(scene, 1, 'only')), rev: true, w: 14 });
  closed.AB0 = ease(f, wf(scene, 2, 'used'), 12);
  if (f >= L3) { addL(L, 'AB1', { c: VIO, p: sw(f, wf(scene, 2, 'two')), rev: true, w: 14 }); addL(L, 'AB2', { c: VIO, p: sw(f, wf(scene, 2, 'two', 0, 6)), rev: true, w: 14 }); }
  const RX = 1010;
  return (
    <>
      <RoadMap x={m.x} y={m.y} s={m.s} layers={L} closed={closed} />
      <Label x={RX} y={150} start={wf(scene, 0, 'four')} center={false} size={56} weight={900} color={VIO}>Case 4: through B both ways</Label>
      <Label x={RX} y={250} start={wf(scene, 0, 'takes')} center={false} size={52} color={GRN} weight={900}>There: A → B → C</Label>
      <Label x={RX} y={340} start={wf(scene, 1, 'only')} center={false} size={52} weight={900} color={VIO}>C → B: 1 road left</Label>
      <Label x={RX} y={430} start={wf(scene, 2, 'two')} center={false} size={52} weight={900} color={VIO}>B → A: 2 roads left</Label>
      <TagAt m={m} p={[970, 520]} start={wf(scene, 1, 'one', 0, 0, 0)} end={L3 + 60}>1 left</TagAt>
      <TagAt m={m} p={[480, 640]} start={wf(scene, 2, 'two')}>2 left</TagAt>
      <EqSplit x={RX} y={540} size={72} parts={[[T`1`, wf(scene, 3, 'one')], [T`\times\; 2`, wf(scene, 3, 'times')], [T`= 2`, wf(scene, 3, 'is')], [W('ways home'), wf(scene, 3, 'ways')]]} />
      <EqSplit x={RX} y={670} size={84} parts={[[T`6`, wf(scene, 3, 'six')], [T`\times\; 2`, wf(scene, 3, 'times', 0, 0, 1)], [T`= 12`, wf(scene, 3, 'twelve')]]} lastColor={OK} />
      <Label x={RX} y={775} start={wf(scene, 3, 'ways', 0, 0, 1)} center={false} size={48} color={MET}>↑ ways there</Label>
    </>
  );
};

// ---------- solution 1: the total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const zero = wf(scene, 0, 'zero'), s1 = wf(scene, 0, 'six'), s2 = wf(scene, 0, 'six', 0, 0, 1), tw = wf(scene, 0, 'twelve');
  const act = f >= tw ? 3 : f >= s2 ? 2 : f >= s1 ? 1 : f >= zero ? 0 : -1;
  return (
    <>
      <EqSplit x={80} y={300} size={88} parts={[[T`0`, zero], [T`+ 6`, s1], [T`+ 6`, s2], [T`+ 12`, tw], [T`=`, wf(scene, 0, 'the', 0, 0, 1)], [T`24`, at(scene, 1)]]} lastColor={OK} />
      <Chips x={80} y={560} size={60} start={0} greenAt={end} />
      <CaseGrid vals={['0', '6', '6', '12']} valAt={[0, 0, 0, 0]} active={f < at(scene, 1) ? act : -1} green={f >= end ? [0, 1, 2, 3] : []} />
      <Confetti x={1435} y={725} start={end} seed={4} />
      <Badge x={1435} y={725} value="24" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the loops ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = FS;
  const L: Layers = {};
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  let fill = 0;
  // L1: one whole journey as a closed loop
  if (f < L2) {
    addL(L, 'AB0', G(sw(f, wf(scene, 0, 'journey'))));
    addL(L, 'BC0', G(sw(f, wf(scene, 0, 'one', 0, 6))));
    addL(L, 'AC0', P(sw(f, wf(scene, 0, 'starts'), 22), true));
  }
  // L2-L3: a triangle loop
  if (f >= L2 && f < L4) {
    addL(L, 'AB0', G(sw(f, wf(scene, 1, 'road'))));
    addL(L, 'BC0', G(sw(f, wf(scene, 1, 'road', 0, 0, 1))));
    addL(L, 'AC0', G(sw(f, wf(scene, 1, 'straight'))));
    fill = ease(f, wf(scene, 1, 'straight', 0, 14), 16);
  }
  // L4-L6: through B both ways, different roads each time
  if (f >= L4 && f < L7) {
    addL(L, 'AB0', G(sw(f, wf(scene, 3, 'through', 0, 0))));
    addL(L, 'BC0', G(sw(f, wf(scene, 3, 'both', 0, -6))));
    addL(L, 'BC1', { c: VIO, p: sw(f, wf(scene, 3, 'on')), rev: true, w: 8 });
    addL(L, 'AB1', { c: VIO, p: sw(f, wf(scene, 3, 'different')), rev: true, w: 8 });
  }
  const RX = 1010;
  const dirAt = wf(scene, 2, 'two', 0, 0, 1);
  return (
    <>
      <RoadMap x={m.x} y={m.y} s={m.s} layers={L} fill={fill} />
      <Label x={RX} y={150} start={wf(scene, 0, 'loop')} end={L2} center={false} size={64} weight={900} color={VIO}>One journey = one loop</Label>
      <Label x={RX} y={150} start={wf(scene, 1, 'triangles')} end={L4} center={false} size={64} weight={900} color={GRN}>Triangles</Label>
      <EqSplit x={RX} y={250} end={L4} size={72} parts={[[T`3`, wf(scene, 2, 'three')], [T`\times\; 2`, wf(scene, 2, 'times')], [T`= 6`, wf(scene, 2, 'six')], [W('triangles'), wf(scene, 2, 'triangles')]]} lastColor={GRN} />
      <Label x={RX} y={380} start={dirAt + 6} end={L4} center={false} size={96} weight={900} color={VIO}>↻ ↺</Label>
      <Label x={RX + 230} y={405} start={wf(scene, 2, 'directions')} end={L4} center={false} size={52} weight={800}>2 directions</Label>
      <EqSplit x={RX} y={530} end={L4} size={80} parts={[[T`6`, dirAt - 6], [T`\times\; 2`, dirAt + 4], [T`= 12`, wf(scene, 2, 'twelve')]]} lastColor={OK} />
      <Chip x={RX} y={150} start={L4} soft color={GRN} size={56}>Triangles: 12</Chip>
      <Label x={RX} y={270} start={wf(scene, 3, 'through')} end={L6} center={false} size={60} weight={900} color={VIO}>Through B both ways</Label>
      <Label x={RX} y={360} start={wf(scene, 4, 'roads')} end={L6} center={false} size={52} weight={800}>A–B roads, in order:</Label>
      <EqSplit x={RX} y={425} end={L6} size={72} parts={[[T`3`, wf(scene, 4, 'three')], [T`\times\; 2`, wf(scene, 4, 'times')], [T`= 6`, wf(scene, 4, 'six')]]} lastColor={GRN} />
      <Label x={RX} y={545} start={wf(scene, 4, 'roads', 0, 0, 1)} end={L6} center={false} size={52} weight={800}>B–C roads, in order:</Label>
      <EqSplit x={RX} y={610} end={L6} size={72} parts={[[T`2`, wf(scene, 4, 'two', 0, 0, 1)], [T`\times\; 1`, wf(scene, 4, 'times', 0, 0, 1)], [T`= 2`, wf(scene, 4, 'two', 0, 0, 2)]]} lastColor={GRN} />
      <EqSplit x={RX} y={380} end={L7} size={84} parts={[[T`6`, wf(scene, 5, 'six')], [T`\times\; 2`, wf(scene, 5, 'times')], [T`= 12`, wf(scene, 5, 'twelve')]]} />
      <EqSplit x={RX} y={520} end={L7} size={84} parts={[[T`12`, wf(scene, 5, 'twelve', 0, 0, 1)], [T`+ 12`, wf(scene, 5, 'plus')], [T`= 24`, wf(scene, 5, 'twenty-four')]]} lastColor={OK} />
      <Card x={1000} y={250} w={860} h={470} start={L7} color={VIO} />
      <Label x={1030} y={290} start={L7 + 6} center={false} size={60} weight={900}>When to use it</Label>
      <Label x={1030} y={400} start={wf(scene, 6, 'a')} center={false} size={56} weight={800} color={VIO} w={800}>A trip there and back that can’t reuse roads</Label>
      <Label x={1030} y={570} start={wf(scene, 6, 'think')} center={false} size={64} weight={900} color={GRN} w={800}>→ think of one loop</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m: Frame = { x: 30, y: 90, s: 0.8 };
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const L: Layers = {};
  const marks: Record<string, number> = {};
  let tag: [Pt, string, number][] = [];
  // 49: straight there and straight back
  if (f >= L1 && f < L2) {
    addL(L, 'AC0', G(sw(f, wf(scene, 1, 'straight'))));
    addL(L, 'AC0', P(sw(f, wf(scene, 1, 'straight', 0, 0, 1))));
    marks.AC0 = ease(f, wf(scene, 1, 'reuse'), 10);
    tag = [[[600, 790], 'reused', wf(scene, 1, 'reuse')]];
  }
  // 42: the top road to B is used both ways
  if (f >= L3 && f < L4) {
    addL(L, 'AB0', G(sw(f, wf(scene, 3, 'even'))));
    addL(L, 'BC0', G(sw(f, wf(scene, 3, 'one'))));
    addL(L, 'BC1', { c: VIO, p: sw(f, wf(scene, 3, 'breaks')), rev: true, w: 8 });
    addL(L, 'AB0', { c: VIO, p: sw(f, wf(scene, 3, 'the', 0, 0, 1)), rev: true, w: 8 });
    marks.AB0 = ease(f, wf(scene, 3, 'top'), 10);
    tag = [[[200, 520], 'shared', wf(scene, 3, 'top')]];
  }
  // 36: the straight road forgotten, a used road ridden again
  if (f >= L5 && f < L6) {
    const fg = wf(scene, 5, 'straight');
    const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - fg) / 36)));
    addL(L, 'AC0', { c: RED, p: pl > 0.02 ? 1 : 0, w: 14, o: 0.3 + 0.7 * pl });
    addL(L, 'AB0', G(sw(f, wf(scene, 5, 'rides'))));
    addL(L, 'AB0', { c: VIO, p: sw(f, wf(scene, 5, 'home')), rev: true, w: 8 });
    marks.AB0 = ease(f, wf(scene, 5, 'already'), 10);
    tag = [[[600, 790], 'forgotten', wf(scene, 5, 'road')], [[200, 520], 'repeat', wf(scene, 5, 'already')]];
  }
  // 18 trap (L8): straight first, or through B first
  if (f >= L7) {
    const s1 = wf(scene, 7, 'straight');
    const s2 = wf(scene, 7, 'through');
    if (f < s2 - 4) {
      addL(L, 'AC0', G(sw(f, s1)));
      addL(L, 'BC0', { c: VIO, p: sw(f, wf(scene, 7, 'first')), rev: true, w: 8 });
      addL(L, 'AB0', { c: VIO, p: sw(f, wf(scene, 7, 'first', 0, 10)), rev: true, w: 8 });
    } else {
      addL(L, 'AB1', G(sw(f, s2)));
      addL(L, 'BC1', G(sw(f, s2 + 8)));
      addL(L, 'AC0', P(sw(f, wf(scene, 7, 'first', 0, 0, 1)), true));
    }
  }
  const CX = 990;
  const active = f >= L6 ? 3 : f >= L4 ? 2 : f >= L2 ? 1 : 0;
  const vals = ['49', '42', '36', '18'];
  const at4 = [0, wf(scene, 2, 'forty-two'), wf(scene, 4, 'thirty-six'), wf(scene, 6, 'eighteen')];
  const gl = f >= L7 ? [1, 2] : [];
  return (
    <>
      <RoadMap x={m.x} y={m.y} s={m.s} layers={L} marks={marks} />
      {tag.map(([p, t, s], i) => <TagAt key={i} m={m} p={p} start={s} color={RED}>{t}</TagAt>)}
      {vals.map((v, i) => {
        const o = ease(f, at4[i], 8) * (i === active ? 1 : 0.3);
        return (
          <div key={v} style={{ position: 'absolute', left: CX + i * 150, top: 130, opacity: o, background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>{v}</div>
        );
      })}
      <Card x={CX} y={230} w={890} h={340} start={0} end={L6} />
      <Card x={CX} y={230} w={890} h={590} start={L6} />
      {/* 49 */}
      <EqSplit x={CX + 40} y={265} end={L2} parts={[[T`7`, wf(scene, 0, 'seven')], [T`\times\; 7`, wf(scene, 0, 'seven', 0, 0, 1)], [T`= 49`, wf(scene, 0, 'back')]]} size={76} />
      <Label x={CX + 40} y={390} start={wf(scene, 0, 'ignore')} end={L2} center={false} size={50} w={800} color={RED} weight={800}>the road rule ignored: roads may repeat</Label>
      {/* 42 */}
      <EqSplit x={CX + 40} y={265} end={L4} parts={[[T`7`, wf(scene, 2, 'seven')], [T`\times\; 6`, wf(scene, 2, 'six')], [T`= 42`, wf(scene, 2, 'back')]]} size={76} />
      <Label x={CX + 40} y={390} start={wf(scene, 2, 'rule')} end={L4} center={false} size={50} w={800} color={RED} weight={800}>only the exact same way back is ruled out</Label>
      {/* 36 */}
      <EqSplit x={CX + 40} y={265} end={L6} parts={[[T`6`, wf(scene, 4, 'six')], [T`\times\; 6`, wf(scene, 4, 'six', 0, 0, 1)], [T`= 36`, wf(scene, 4, 'six', 0, 12, 1)]]} size={76} />
      <Label x={CX + 40} y={390} start={wf(scene, 4, 'only')} end={L6} center={false} size={50} w={800} color={RED} weight={800}>through B only, roads may repeat</Label>
      {/* 18 */}
      <EqSplit x={CX + 40} y={265} end={INF} parts={[[T`12`, wf(scene, 6, 'twelve')], [T`+ 6`, wf(scene, 6, 'six')], [T`= 18`, wf(scene, 6, 'six', 0, 12)]]} size={76} />
      <Label x={CX + 40} y={365} start={wf(scene, 6, 'only')} center={false} size={50} w={820} color={RED} weight={800}>case 4 and only one mixed case</Label>
      <CaseGrid ox={CX + 240} oy={500} cw={200} ch={140} heads={false} vsize={60} start={wf(scene, 6, 'case')} vals={['0', '6', '6', '12']} valAt={[INF, wf(scene, 6, 'six'), wf(scene, 7, 'through'), wf(scene, 6, 'twelve')]}
        green={gl} dim={f < L7 ? [0, 2] : [0, 3]} />
      <Label x={CX + 40} y={425} start={wf(scene, 7, 'both')} center={false} size={52} w={500} color={OK} weight={900}>both count</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const m = FS;
  const RX = 1010;
  const q = (p: Pt) => sc(m, p);
  return (
    <>
      <RoadMap map={2} x={m.x} y={m.y} s={m.s} />
      <Count x={q([335, 462])[0]} y={q([335, 462])[1]} n="2" start={wf(scene, 0, 'two')} />
      <Count x={q([874, 452])[0]} y={q([874, 452])[1]} n="3" start={wf(scene, 0, 'three')} />
      <Count x={q([600, 830])[0]} y={q([600, 830])[1]} n="2" start={wf(scene, 0, 'two straight')} />
      <Label x={RX} y={170} start={wf(scene, 0, 'two')} center={false} size={56}>2 roads: A to B</Label>
      <Label x={RX} y={250} start={wf(scene, 0, 'three')} center={false} size={56}>3 roads: B to C</Label>
      <Label x={RX} y={330} start={wf(scene, 0, 'two straight')} center={false} size={56}>2 roads: A to C</Label>
      <Label x={RX} y={470} start={wf(scene, 1, 'no town')} center={false} size={52} color={GRN} weight={900}>No town twice on each trip</Label>
      <Label x={RX} y={550} start={wf(scene, 1, 'no road')} center={false} size={52} color={RED} weight={900}>No road twice in the journey</Label>
      <Chip x={RX} y={680} start={wf(scene, 1, 'how')} color={VIO} size={64}>How many journeys?</Chip>
    </>
  );
};
const Try2: SceneComponent = (p) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 130, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Now 2 roads join <V>A</V> and <V>B</V>, 3 roads join <V>B</V> and <V>C</V>, and 2 roads join <V>A</V> and <V>C</V>. No town twice on each trip, and no road twice in the journey. How many journeys?
    </div>
    <RoadMap map={2} x={-34} y={300} s={0.6} fs={80} r={60} tw={10} />
    <PauseCount {...p} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = FS;
  const L: Layers = {};
  const closed: Record<string, number> = {};
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const RX = 1040;
  const v = [wf(scene, 1, 'two', 0, 0, 1), wf(scene, 2, 'twelve'), wf(scene, 2, 'twelve', 0, 0, 1), wf(scene, 3, 'twelve')];
  const act = f >= L4 ? 3 : f >= wf(scene, 2, 'plus') ? 2 : f >= L3 ? 1 : f >= L2 ? 0 : -1;
  // L1: straight across (2 roads) and through B (2 x 3 routes)
  if (f < L2) {
    const s0 = wf(scene, 0, 'straight');
    addL(L, 'AC0', G(sw(f, s0)));
    addL(L, 'AC1', G(sw(f, s0 + 30)));
    cycle(L, f, wf(scene, 0, 'through'), BR2, G, false, 12);
  }
  // L2: both straight, one road there, the other back
  if (f >= L2 && f < L3) {
    addL(L, 'AC0', G(sw(f, wf(scene, 1, 'road'))));
    addL(L, 'AC1', P(sw(f, wf(scene, 1, 'other'), 22), true));
  }
  // L3: straight + through B, then through B + straight
  if (f >= L3 && f < L4) {
    const b = wf(scene, 2, 'plus');
    if (f < b) {
      addL(L, 'AC0', G(sw(f, wf(scene, 2, 'straight'))));
      cycle(L, f, wf(scene, 2, 'through'), BR2, P, true, 12);
    } else {
      cycle(L, f, wf(scene, 2, 'six', 0, 0, 1), BR2, G, false, 12);
      addL(L, 'AC1', P(sw(f, wf(scene, 2, 'times', 0, 0, 1), 22), true));
    }
  }
  // L4: through B both ways
  if (f >= L4 && f < L5) {
    addL(L, 'AB0', G(sw(f, wf(scene, 3, 'six'))));
    addL(L, 'BC0', G(sw(f, wf(scene, 3, 'there'))));
    closed.BC0 = ease(f, wf(scene, 3, 'then'), 12);
    closed.AB0 = ease(f, wf(scene, 3, 'and'), 12);
    addL(L, 'BC1', P(sw(f, wf(scene, 3, 'two')), true));
    addL(L, 'BC2', P(sw(f, wf(scene, 3, 'two', 0, 4)), true));
    addL(L, 'AB1', P(sw(f, wf(scene, 3, 'one')), true));
  }
  const showAll = (n: number, e: number) => [n, e];
  void showAll;
  return (
    <>
      <RoadMap map={2} x={m.x} y={m.y} s={m.s} layers={L} closed={closed} />
      <CaseGrid start={0} vals={['2', '12', '12', '12']} valAt={v} active={f < L5 ? act : -1} green={f >= L5 ? [0, 1, 2, 3] : []} />
      {/* L1 */}
      <EqSplit x={RX} y={630} end={L2} size={72} parts={[[W('straight:'), wf(scene, 0, 'straight')], [T`2`, wf(scene, 0, 'two')]]} lastColor={GRN} />
      <EqSplit x={RX} y={720} end={L2} size={72} parts={[[W('through B:'), wf(scene, 0, 'through')], [T`2`, wf(scene, 0, 'two', 0, 0, 1)], [T`\times\; 3`, wf(scene, 0, 'three')], [T`= 6`, wf(scene, 0, 'six')]]} lastColor={GRN} />
      {/* L2 */}
      <EqSplit x={RX} y={650} end={L3} size={84} parts={[[T`2`, wf(scene, 1, 'two')], [T`\times\; 1`, wf(scene, 1, 'times')], [T`= 2`, wf(scene, 1, 'two', 0, 0, 1)]]} lastColor={GRN} />
      {/* L3 */}
      <EqSplit x={RX} y={620} end={L4} size={76} parts={[[T`2`, wf(scene, 2, 'two')], [T`\times\; 6`, wf(scene, 2, 'times')], [T`= 12`, wf(scene, 2, 'twelve')]]} lastColor={GRN} />
      <EqSplit x={RX} y={730} end={L4} size={76} parts={[[T`6`, wf(scene, 2, 'six', 0, 0, 1)], [T`\times\; 2`, wf(scene, 2, 'times', 0, 0, 1)], [T`= 12`, wf(scene, 2, 'twelve', 0, 0, 1)]]} lastColor={GRN} />
      {/* L4 */}
      <TagAt m={m} p={[970, 520]} start={wf(scene, 3, 'two')} end={L5}>2 left</TagAt>
      <TagAt m={m} p={[560, 540]} start={wf(scene, 3, 'one')} end={L5}>1 left</TagAt>
      <EqSplit x={RX} y={650} end={L5} size={84} parts={[[T`6`, wf(scene, 3, 'six', 0, 0, 1)], [T`\times\; 2`, wf(scene, 3, 'times')], [T`= 12`, wf(scene, 3, 'twelve')]]} lastColor={GRN} />
      {/* L5-L6 */}
      <EqSplit x={RX} y={620} size={72} parts={[[T`2`, wf(scene, 4, 'two')], [T`+ 12`, wf(scene, 4, 'twelve')], [T`+ 12`, wf(scene, 4, 'twelve', 0, 0, 1)], [T`+ 12`, wf(scene, 4, 'twelve', 0, 0, 2)], [T`= 38`, at(scene, 5)]]} lastColor={OK} />
      <Chip x={RX + 150} y={765} start={end} color={OK} size={64}>38 journeys</Chip>
      <Confetti x={RX + 400} y={770} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'split')} end={L2} size={72} weight={900}>Split the round trip into cases</Label>
      <Label x={960} y={350} start={wf(scene, 0, 'by')} end={L2} size={60} weight={800} color={C.muted}>by which roads each trip uses</Label>
      <Chip x={960} y={500} center start={wf(scene, 0, 'cases')} end={L2} color={GRN} size={62}>case by case</Chip>
      <Label x={960} y={240} start={wf(scene, 1, 'count')} end={L3 + 400} size={72} weight={900} color={GRN}>Count each case</Label>
      <Label x={960} y={350} start={wf(scene, 1, 'crossing')} end={L3 + 400} size={60} weight={800}>cross off the roads already used</Label>
      <Chip x={960} y={500} center start={wf(scene, 1, 'add')} end={L3 + 400} color={VIO} soft size={62}>then add the cases up</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Safe travels!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-trips': Trips,
  'sol1-cases': Cases,
  'sol1-both-b': BothB,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the map with one trip out and a different road home. No answer, no choices, no counts.
export const Thumb: React.FC = () => {
  const L: Layers = { AB0: [{ c: GRN, p: 1, w: 24 }], BC0: [{ c: GRN, p: 1, w: 24 }], AB2: [{ c: VIO, p: 1, rev: true, w: 24 }], BC1: [{ c: VIO, p: 1, rev: true, w: 24 }] };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Journeys?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <RoadMap x={-85} y={-70} s={0.7} w={660} h={560} layers={L} closed={{ AC0: 1 }} tw={11} r={54} fs={66} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void gc;
