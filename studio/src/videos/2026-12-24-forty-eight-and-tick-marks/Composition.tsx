import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-forty-eight-and-tick-marks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const TEAL = C.primary;
const INK = C.ink;
const PBLUE = '#5b6b8c'; // p
const GRN = '#12a05c'; // 48°
const RAD = Math.PI / 180;

// ---------- geometry ----------
type P = { x: number; y: number };
type Pts = { A: P; B: P; C: P; D: P; E: P; s: number };
type K = 'A' | 'B' | 'C' | 'D' | 'E';
const BASE = { A: { x: 700, y: 249.8 }, B: { x: 200, y: 700 }, C: { x: 1200, y: 700 }, D: { x: 795.7, y: 700 }, E: { x: 1041.9, y: 557.8 } };
const place = (s: number, bx: number, by: number): Pts => {
  const m = (q: P): P => ({ x: bx + (q.x - 200) * s, y: by + (q.y - 700) * s });
  return { A: m(BASE.A), B: m(BASE.B), C: m(BASE.C), D: m(BASE.D), E: m(BASE.E), s };
};
const deg = (a: P, b: P) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
const dist = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y);
/** Start angle and signed sweep (deg, screen coords) of the angle at v between rays to p1 and p2. */
const span = (g: Pts, v: K, p1: K, p2: K) => {
  const a1 = deg(g[v], g[p1]);
  const d = ((deg(g[v], g[p2]) - a1 + 540) % 360) - 180;
  return { a1, d };
};
/** Point at distance r from v along the middle of the angle p1-v-p2. */
const mid = (g: Pts, v: K, p1: K, p2: K, r: number): P => {
  const { a1, d } = span(g, v, p1, p2);
  const m = (a1 + d / 2) * RAD;
  return { x: g[v].x + r * Math.cos(m), y: g[v].y + r * Math.sin(m) };
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

// ---------- building blocks ----------
const tx = (t: string) => <span style={{ fontStyle: 'italic' }}>{t}</span>;

/** A floating label centred on (x, y): fades in at `at`, out at `end`. */
const Tag: React.FC<{ x: number; y: number; at: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, at: s, end = INF, color = VIO, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, s))})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, s, 6) * (1 - ease(f, end - 6, 6)), textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>
      {children}
    </div>
  );
};

/** An angle at vertex v between rays to p1, p2: arc (and optional wedge fill) at radius r, plus a tag at the middle. */
const Ang: React.FC<{
  g: Pts; v: K; p1: K; p2: K; r: number; start: number; end?: number; color?: string; fill?: string; tag?: React.ReactNode; tagR?: number; tagAt?: number; size?: number; pulse?: [number, number]; noArc?: boolean; dx?: number; dy?: number;
}> = ({ g, v, p1, p2, r, start, end = INF, color = VIO, fill, tag, tagR, tagAt, size = 56, pulse, noArc = false, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const { a1, d } = span(g, v, p1, p2);
  const V = g[v];
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const pp = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[0]) / (pulse[1] - pulse[0])))) : 0;
  const pt = (a: number): [number, number] => [V.x + r * Math.cos(a * RAD), V.y + r * Math.sin(a * RAD)];
  const [x0, y0] = pt(a1);
  const [x1, y1] = pt(a1 + d);
  const arc = `A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x1} ${y1}`;
  const tp = mid(g, v, p1, p2, tagR ?? r * 1.9);
  return (
    <>
      <Svg>
        <g opacity={o}>
          {fill && <path d={`M ${V.x} ${V.y} L ${x0} ${y0} ${arc} Z`} fill={fill} />}
          {!noArc && <path d={`M ${x0} ${y0} ${arc}`} fill="none" stroke={pulse && pp > 0.02 ? AMB : color} strokeWidth={6 + 4 * pp} strokeLinecap="round" />}
        </g>
      </Svg>
      {tag !== undefined && (
        <Tag x={tp.x + dx} y={tp.y + dy} at={tagAt ?? start} end={end} color={color} size={size * (1 + 0.25 * pp)}>{tag}</Tag>
      )}
    </>
  );
};

/** A label that glides from one point to another and then disappears. */
const Mover: React.FC<{ from: P; to: P; start: number; dur?: number; color?: string; children: React.ReactNode }> = ({ from, to, start, dur = 26, color = VIO, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur + 4) return null;
  const p = ease(f, start, dur);
  return (
    <Tag x={from.x + (to.x - from.x) * p} y={from.y + (to.y - from.y) * p} at={start - 1} end={start + dur + 4} color={color}>{children}</Tag>
  );
};

const Eq: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), padding: '10px 30px', fontSize: 50, fontWeight: 800, color: INK, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff6e5', border: `4px solid ${AMB}`, color: '#8a5600', borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 800, opacity: ease(f, start, 10) }}>
      Figure not drawn to scale
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

// ---------- the figure ----------
type TickId = 'ab' | 'ac' | 'ad' | 'ae';
const TICKS: Record<TickId, [K, K, number, number]> = { ab: ['A', 'B', 0.5, 2], ac: ['A', 'C', 0.86, 2], ad: ['A', 'D', 0.5, 1], ae: ['A', 'E', 0.5, 1] };
const ALLT: TickId[] = ['ab', 'ac', 'ad', 'ae'];
type Sty = { sw: number; tl: number; tg: number; tw: number; lab: number };
const STY: Sty = { sw: 5, tl: 28, tg: 11, tw: 4, lab: 52 };

const TickMarks: React.FC<{ g: Pts; id: TickId; sty: Sty; color: string; w: number }> = ({ g, id, sty, color, w }) => {
  const [p, q, t, n] = TICKS[id];
  const L = dist(g[p], g[q]);
  const ux = (g[q].x - g[p].x) / L;
  const uy = (g[q].y - g[p].y) / L;
  const cx = g[p].x + (g[q].x - g[p].x) * t;
  const cy = g[p].y + (g[q].y - g[p].y) * t;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * sty.tg;
        const mx = cx + ux * o;
        const my = cy + uy * o;
        return <line key={i} x1={mx - (uy * sty.tl) / 2} y1={my + (ux * sty.tl) / 2} x2={mx + (uy * sty.tl) / 2} y2={my - (ux * sty.tl) / 2} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </>
  );
};

const Figure: React.FC<{
  g: Pts;
  tickAt?: Partial<Record<TickId, number>>; // frame the tick appears (default: always)
  flash?: Partial<Record<TickId, [number, number]>>;
  ring?: Partial<Record<'D' | 'E', [number, number]>>;
  sty?: Sty;
  bare?: boolean;
  labels?: boolean;
}> = ({ g, tickAt = {}, flash = {}, ring = {}, sty = STY, bare = false, labels = true }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E } = g;
  const lab = Math.max(48, sty.lab * g.s);
  const body = (
    <>
      <polyline points={`${A.x},${A.y} ${B.x},${B.y} ${Cc.x},${Cc.y} ${A.x},${A.y}`} fill="none" stroke={INK} strokeWidth={sty.sw} strokeLinejoin="round" strokeLinecap="round" />
      <line x1={A.x} y1={A.y} x2={D.x} y2={D.y} stroke={INK} strokeWidth={sty.sw} strokeLinecap="round" />
      <line x1={D.x} y1={D.y} x2={E.x} y2={E.y} stroke={INK} strokeWidth={sty.sw} strokeLinecap="round" />
      {ALLT.map((id) => {
        const t0 = tickAt[id] ?? -999;
        if (f < t0) return null;
        const fl = flash[id];
        const h = fl ? ease(f, fl[0], 8) * (1 - ease(f, fl[1] - 8, 8)) : 0;
        return <TickMarks key={id} g={g} id={id} sty={sty} color={h > 0.5 ? AMB : INK} w={h > 0.5 ? sty.tw * 2 : sty.tw} />;
      })}
      {(['D', 'E'] as const).map((k) => {
        const r = ring[k];
        if (!r || f < r[0] || f >= r[1]) return null;
        const p = (f - r[0]) / (r[1] - r[0]);
        return <circle key={k} cx={g[k].x} cy={g[k].y} r={14 + 34 * p} fill="none" stroke={AMB} strokeWidth={6} opacity={1 - p * 0.5} />;
      })}
      {labels && (
        <g fontFamily="inherit" fontWeight={800} fill={INK} fontSize={lab}>
          <text x={A.x} y={A.y - lab * 0.45} textAnchor="middle">A</text>
          <text x={B.x - lab * 0.3} y={B.y + lab * 0.95} textAnchor="end">B</text>
          <text x={Cc.x + lab * 0.3} y={Cc.y + lab * 0.95} textAnchor="start">C</text>
          <text x={D.x} y={D.y + lab * 1.15} textAnchor="middle">D</text>
          <text x={E.x + lab * 0.35} y={E.y - lab * 0.15} textAnchor="start">E</text>
        </g>
      )}
    </>
  );
  return bare ? body : <Svg>{body}</Svg>;
};

// the angle pieces (all take the placed figure and a start frame)
const A48 = (g: Pts, start: number, extra: Partial<React.ComponentProps<typeof Ang>> = {}) => (
  <Ang g={g} v="A" p1="B" p2="D" r={80 * g.s} tagR={215 * g.s} start={start} color={GRN} tag="48°" {...extra} />
);
const AX = (g: Pts, start: number, extra: Partial<React.ComponentProps<typeof Ang>> = {}) => (
  <Ang g={g} v="D" p1="E" p2="C" r={78 * g.s} tagR={150 * g.s} start={start} color={VIO} tag={tx('x')} {...extra} />
);
const AP = (g: Pts, v: 'B' | 'C', start: number, tag: React.ReactNode, extra: Partial<React.ComponentProps<typeof Ang>> = {}) => (
  <Ang g={g} v={v} p1={v === 'B' ? 'C' : 'A'} p2={v === 'B' ? 'A' : 'B'} r={78 * g.s} tagR={175 * g.s} start={start} color={PBLUE} tag={tag} {...extra} />
);

// ---------- choices and prompt ----------
const CH = ['12°', '24°', '32°', '42°', '48°'];
const Chips: React.FC<{ x: number; y: number; start?: number; pulses?: number[] }> = ({ x, y, start = 0, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: INK, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      In triangle <NB>ABC,</NB> {mk(m1, <NB>AB = AC</NB>)}. Point <NB>D</NB> is on side <NB>BC</NB> and point <NB>E</NB> is on side <NB>AC</NB> so that {mk(m2, <NB>AD = AE</NB>)}, and {mk(m3, <NB>∠BAD = 48°</NB>)}. What is {mk(m4, <NB>x = ∠EDC</NB>)}?
    </div>
  );
};

// the placed figures
const G_INTRO = place(1, 460, 740);
const G_Q = place(0.7, 110, 760);
const G_ASK = place(0.85, 110, 760);
const G_TRY = place(0.5, 110, 775);
const G_SOL = place(0.85, 110, 770);
const G_TRAP = place(0.85, 80, 770);
const G_REC = place(0.7, 110, 765);

const QX = 870;
const RX = 990;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Figure g={G_INTRO} />
    {A48(G_INTRO, at(scene, 0, 0.22), { pulse: [at(scene, 0, 0.22), at(scene, 0, 0.22) + 40] })}
    {AX(G_INTRO, at(scene, 0, 0.62), { pulse: [at(scene, 0, 0.62), at(scene, 0, 0.62) + 40] })}
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const ab = at(scene, 1, 0.5);
  const ad = at(scene, 2, 0.45);
  const p = [at(scene, 4, 0.08), at(scene, 4, 0.3), at(scene, 4, 0.5), at(scene, 4, 0.66), at(scene, 4, 0.84)];
  return (
    <>
      <Figure
        g={g}
        tickAt={{ ab, ac: ab, ad, ae: ad }}
        flash={{ ab: [ab, ab + 60], ac: [ab, ab + 60], ad: [ad, ad + 50], ae: [ad, ad + 50] }}
        ring={{ D: [at(scene, 2, 0.2), at(scene, 2, 0.2) + 40], E: [at(scene, 2, 0.35), at(scene, 2, 0.35) + 40] }}
      />
      {A48(g, at(scene, 3, 0.1), { tagR: 215 * g.s })}
      {AX(g, at(scene, 3, 0.62), { tagR: 140 * g.s })}
      <QCard x={QX} y={135} w={990} sz={48} m1={ab} m2={ad} m3={at(scene, 3, 0.1)} m4={at(scene, 3, 0.62)} />
      <Chips x={QX} y={560} start={at(scene, 4)} pulses={p} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = G_ASK;
  const L2 = at(scene, 1);
  const o1 = at(scene, 0, 0.25);
  const o2 = at(scene, 0, 0.6);
  return (
    <>
      <Figure g={g} />
      <Win from={o1} to={INF}>
        <Svg>
          <polygon points={`${g.A.x},${g.A.y} ${g.B.x},${g.B.y} ${g.C.x},${g.C.y}`} fill="none" stroke={TEAL} strokeWidth={11} strokeLinejoin="round" opacity={0.85} />
        </Svg>
      </Win>
      <Win from={o2} to={INF}>
        <Svg>
          <polygon points={`${g.A.x},${g.A.y} ${g.D.x},${g.D.y} ${g.E.x},${g.E.y}`} fill="rgba(123,97,255,0.28)" stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
        </Svg>
      </Win>
      {A48(g, -999)}
      {AX(g, -999)}
      <Label x={RX} y={170} start={o1} size={52} weight={900} color={TEAL}>Big triangle ABC: AB = AC</Label>
      <Label x={RX} y={270} start={o2} size={52} weight={900} color={VIO}>Inside triangle ADE: AD = AE</Label>
      <Ang g={g} v="B" p1="C" p2="A" r={78 * g.s} tagR={175 * g.s} start={L2} color={PBLUE} tag="?" />
      <Ang g={g} v="C" p1="A" p2="B" r={78 * g.s} tagR={175 * g.s} start={L2 + 8} color={PBLUE} tag="?" />
      <Label x={RX} y={400} start={at(scene, 1, 0.1)} size={52} weight={900}>Angles B and C: not given</Label>
      <Note x={RX} y={500} start={at(scene, 1, 0.55)} />
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={48} />
    <Chips x={60} y={385} />
    <Figure g={G_TRY} sty={{ ...STY, sw: 4 }} />
    {A48(G_TRY, -999, { tagR: 255 * G_TRY.s, size: 48 })}
    {AX(G_TRY, -999, { tagR: 190 * G_TRY.s, size: 48 })}
    <Note x={640} y={690} start={-999} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const RY = [250, 360, 470, 580, 690];
const SolBase: React.FC<{ g: Pts }> = ({ g }) => (
  <>
    <Figure g={g} />
    {A48(g, -999)}
    {AX(g, -999)}
  </>
);

const SolName: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const sw = at(scene, 0, 0.62);
  return (
    <>
      <SolBase g={g} />
      <Ang g={g} v="B" p1="C" p2="A" r={78 * g.s} tagR={175 * g.s} start={-999} end={sw} color={PBLUE} tag="?" />
      <Ang g={g} v="C" p1="A" p2="B" r={78 * g.s} tagR={175 * g.s} start={-999} end={sw} color={PBLUE} tag="?" />
      {AP(g, 'B', sw, tx('p'))}
      {AP(g, 'C', sw + 8, tx('p'))}
      <Eq x={RX} y={RY[0]} parts={[[T`AB = AC`, at(scene, 0, 0.1)]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`\angle B = \angle C = p`, sw]]} />
      <Note x={RX} y={150} start={-999} />
    </>
  );
};

const SolE: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const a = at(scene, 1, 0.3);
  const tpE = mid(g, 'E', 'A', 'D', 112 * g.s);
  const tpC = mid(g, 'C', 'A', 'B', 175 * g.s);
  const tpD = mid(g, 'D', 'E', 'C', 150 * g.s);
  return (
    <>
      <SolBase g={g} />
      <Win from={at(scene, 0, 0.1)} to={L3}>
        <Svg>
          <polygon points={`${g.E.x},${g.E.y} ${g.D.x},${g.D.y} ${g.C.x},${g.C.y}`} fill="rgba(123,97,255,0.2)" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
        </Svg>
      </Win>
      {AP(g, 'B', -999, tx('p'))}
      {AP(g, 'C', -999, tx('p'), { pulse: [at(scene, 0, 0.3), at(scene, 0, 0.3) + 40] })}
      <Mover from={tpC} to={{ x: tpE.x - 5, y: tpE.y + 55 }} start={a} color={PBLUE}>{tx('p')}</Mover>
      <Mover from={tpD} to={{ x: tpE.x + 25, y: tpE.y + 55 }} start={a + 6}>{tx('x')}</Mover>
      <Ang g={g} v="E" p1="A" p2="D" r={60 * g.s} tagR={150 * g.s} start={a + 30} end={L3} color={VIO} fill="rgba(123,97,255,0.22)" tag={<>{tx('p')} + {tx('x')}</>} size={52} />
      <Ang g={g} v="D" p1="A" p2="E" r={60 * g.s} tagR={140 * g.s} start={at(scene, 2, 0.4)} color={VIO} fill="rgba(123,97,255,0.22)" tag={<>{tx('p')} + {tx('x')}</>} size={52} />
      <Eq x={RX} y={RY[0]} parts={[[T`\text{outside } \angle AED = p + x`, at(scene, 1, 0.7)]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`\angle ADE = \angle AED`, at(scene, 2, 0.2)]]} />
      <Eq x={RX} y={RY[2]} parts={[[T`\angle ADE = p + x`, at(scene, 2, 0.5)]]} />
      <Note x={RX} y={150} start={-999} />
      {void L2}
    </>
  );
};

const SolD: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const tpB = mid(g, 'B', 'C', 'A', 175 * g.s);
  const tpA = mid(g, 'A', 'B', 'D', 215 * g.s);
  const tpD = mid(g, 'D', 'A', 'C', 150 * g.s);
  const fly = at(scene, 2, 0.35);
  return (
    <>
      <SolBase g={g} />
      {AP(g, 'B', -999, tx('p'))}
      {AP(g, 'C', -999, tx('p'))}
      <Ang g={g} v="D" p1="A" p2="C" r={95 * g.s} start={at(scene, 0, 0.35)} end={L2 + 20} color={AMB} fill="rgba(245,158,11,0.25)" tag="∠ADC" tagR={165 * g.s} size={48} dx={5} dy={-35} />
      <Ang g={g} v="D" p1="A" p2="E" r={60 * g.s} tagR={140 * g.s} start={L2 + 14} end={L3} color={VIO} fill="rgba(123,97,255,0.22)" tag={<>{tx('p')} + {tx('x')}</>} size={48} />
      <Win from={at(scene, 2, 0.05)} to={INF}>
        <Svg>
          <polygon points={`${g.A.x},${g.A.y} ${g.B.x},${g.B.y} ${g.D.x},${g.D.y}`} fill="rgba(12,194,129,0.18)" stroke={TEAL} strokeWidth={7} strokeLinejoin="round" />
        </Svg>
      </Win>
      <Mover from={tpB} to={{ x: tpD.x - 50, y: tpD.y - 27 }} start={fly} color={PBLUE}>{tx('p')}</Mover>
      <Mover from={tpA} to={{ x: tpD.x + 30, y: tpD.y - 27 }} start={fly + 6} color={GRN}>48°</Mover>
      <Ang g={g} v="D" p1="A" p2="C" r={95 * g.s} start={at(scene, 2, 0.62)} color={AMB} fill="rgba(245,158,11,0.22)" tag={<>{tx('p')} + 48°</>} tagR={170 * g.s} size={48} dx={5} dy={-35} />
      <Eq x={RX} y={RY[0]} parts={[[T`\angle ADC`, at(scene, 0, 0.45)], [T`= \;?`, at(scene, 0, 0.6)]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`\angle ADC = p + x + x`, at(scene, 1, 0.7)]]} />
      <Eq x={RX} y={RY[2]} parts={[[T`\angle ADC = p + 48°`, at(scene, 2, 0.75)]]} />
      <Note x={RX} y={150} start={-999} />
    </>
  );
};

const SolClose: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const L2 = at(scene, 1);
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const bx = RX;
  const by = 585;
  const bw = 480;
  return (
    <>
      <SolBase g={g} />
      {AP(g, 'B', -999, tx('p'), { end: L2 + 6 })}
      {AP(g, 'C', -999, tx('p'), { end: L2 + 6 })}
      <Eq x={RX} y={RY[0]} end={L2} parts={[[T`p + 2x = p + 48°`, at(scene, 0, 0.45)]]} />
      <Eq x={RX} y={RY[0]} parts={[[T`\textcolor{#ef4343}{\cancel{p}} + 2x = \textcolor{#ef4343}{\cancel{p}} + 48°`, L2 + 4]]} />
      <Eq x={RX} y={RY[1] + 30} parts={[[T`2x = 48°`, at(scene, 1, 0.7)]]} />
      <Win from={at(scene, 2, 0.25)} to={INF}>
        <div style={{ position: 'absolute', left: bx, top: by, width: bw, height: 70, borderRadius: 14, background: 'rgba(18,160,92,0.22)', border: `5px solid ${GRN}`, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: bx + bw / 2 - 2, top: by - 6, width: 4, height: 82, background: INK, opacity: ease(useCurrentFrame(), at(scene, 2, 0.5), 10) }} />
        <Label x={bx} y={by - 70} start={0} size={48} weight={900} color={GRN}>48°</Label>
        <Label x={bx + bw / 4 - 14} y={by + 6} start={at(scene, 2, 0.55)} size={52} weight={900} color={VIO}>{tx('x')}</Label>
        <Label x={bx + (3 * bw) / 4 - 14} y={by + 6} start={at(scene, 2, 0.55)} size={52} weight={900} color={VIO}>{tx('x')}</Label>
      </Win>
      <Eq x={1100} y={690} size={84} parts={[[T`x =`, L4], [T`24°`, L4]]} lastColor={OK} />
      <Win from={L4 + 8} to={INF}>
        <div style={{ position: 'absolute', left: 1500, top: 702, whiteSpace: 'nowrap', background: OK, color: '#fff', borderRadius: 18, padding: '6px 24px', fontSize: 52, fontWeight: 900 }}>B ✓</div>
      </Win>
      <Confetti x={1500} y={740} start={L4} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowsEnd = L(6);
  const Y = [335, 420, 505, 590, 675];
  const tpA = g.A;
  return (
    <>
      <SolBase g={g} />
      <Note x={RX} y={125} start={-999} />
      <Card x={RX} y={228} w={560} h={96} start={L(0, 0.4)} end={rowsEnd} color={VIO}><Tex tex={T`\text{try } \angle C = 50°`} size={50} /></Card>
      {AP(g, 'B', L(1, 0.15), '50°', { size: 48 })}
      {AP(g, 'C', L(1, 0.3), '50°', { size: 48 })}
      <Tag x={tpA.x + 230} y={tpA.y - 70} at={L(1, 0.7)} end={L(2, 0.3)} color={INK} size={48}>∠A = 80°</Tag>
      <Ang g={g} v="A" p1="D" p2="E" r={90 * g.s} tagR={190 * g.s} start={L(2, 0.5)} color={AMB} fill="rgba(245,158,11,0.22)" tag="32°" size={48} />
      <Ang g={g} v="D" p1="A" p2="E" r={50 * g.s} tagR={92 * g.s} start={L(3, 0.55)} color={VIO} tag="74°" size={48} dx={38} dy={-4} />
      <Ang g={g} v="E" p1="A" p2="D" r={50 * g.s} tagR={130 * g.s} start={L(3, 0.75)} color={VIO} tag="74°" size={48} />
      <Eq x={RX} y={Y[0]} end={rowsEnd} size={52} parts={[[T`180° - 100° = 80°`, L(1, 0.6)]]} />
      <Eq x={RX} y={Y[1]} end={rowsEnd} size={52} parts={[[T`80° - 48° = 32°`, L(2, 0.3)]]} />
      <Eq x={RX} y={Y[2]} end={rowsEnd} size={52} parts={[[T`180° - 32° = 148°`, L(3, 0.15)], [T`\to 74° \text{ each}`, L(3, 0.55)]]} />
      <Eq x={RX} y={Y[3]} end={rowsEnd} size={52} parts={[[T`50° + 48° = 98°`, L(4, 0.45)]]} />
      <Eq x={RX} y={Y[4]} end={rowsEnd} size={52} parts={[[T`98° - 74° =`, L(5, 0.3)], [T`24°`, L(5, 0.5)]]} lastColor={OK} />
      <Eq x={RX} y={300} size={60} end={L(7)} parts={[[T`\textcolor{#ef4343}{\cancel{p}} + 2x = \textcolor{#ef4343}{\cancel{p}} + 48°`, L(6, 0.55)]]} />
      <Card x={RX} y={400} w={880} h={230} start={L(7, 0.15)} color={TEAL}>
        <div>Tip: a number is missing, but the question has one answer?</div>
        <div style={{ color: TEAL }}>Pick a number and test it.</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const g = G_TRAP;
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = L(6);
  const X = 990;
  const W = 870;
  const ib = { x: 1610, y: 545 };
  const ic = { x: 1830, y: 545 };
  const ia = { x: 1720, y: 430 };
  const f = useCurrentFrame();
  return (
    <>
      <Figure g={g} />
      {A48(g, -999, { pulse: [L(0, 0.15), L(0, 0.15) + 40] })}
      {AX(g, -999, { pulse: [L(6, 0.4), L(6, 0.4) + 50] })}
      <Ang g={g} v="A" p1="D" p2="E" r={90 * g.s} tagR={190 * g.s} start={L(5, 0.3)} end={e} color={AMB} fill="rgba(245,158,11,0.22)" tag="32°" size={48} />
      <Card x={X} y={150} w={W} h={100} start={L(0)} end={e}>E · 48°: the given ∠BAD</Card>
      <Card x={X} y={265} w={W} h={100} start={L(1)} end={e}>A · 12°: 48° halved twice</Card>
      <Card x={X} y={380} w={W} h={190} start={L(2)} end={e}>
        <div>D · 42° = 90° − 48°</div>
        <div style={{ fontSize: 48, color: C.muted }}>that is ∠B, if AD ⟂ BC</div>
      </Card>
      <Card x={X} y={585} w={W} h={170} start={L(4)} end={e}>
        <div>C · 32°: 2 × 32 = 64 ≠ 48</div>
        {f >= L(5) && <div style={{ fontSize: 48, color: C.muted }}>32° was ∠DAE, not x</div>}
      </Card>
      <Win from={L(3)} to={e}>
        <Svg>
          <polygon points={`${ia.x},${ia.y} ${ib.x},${ib.y} ${ic.x},${ic.y}`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <line x1={ia.x} y1={ia.y} x2={ia.x} y2={ib.y} stroke={INK} strokeWidth={5} />
          <path d={`M ${ia.x - 28} ${ib.y} L ${ia.x - 28} ${ib.y - 28} L ${ia.x} ${ib.y - 28}`} fill="none" stroke={RED} strokeWidth={5} />
        </Svg>
      </Win>
      <Card x={X} y={330} w={W} h={400} start={L(6)} color={TEAL}>
        <div style={{ textAlign: 'center', paddingTop: 70 }}>
          <div>Finger on the angle</div>
          <div style={{ color: TEAL }}>the question wants.</div>
        </div>
      </Card>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ g: Pts; q: number; ans?: number }> = ({ g, q, ans = INF }) => (
  <>
    <Figure g={g} />
    <Ang g={g} v="D" p1="E" p2="C" r={78 * g.s} tagR={150 * g.s} start={-999} color={VIO} tag={tx('17°')} />
    <Ang g={g} v="A" p1="B" p2="D" r={80 * g.s} tagR={215 * g.s} start={q} end={ans} color={GRN} tag="?" />
    <Ang g={g} v="A" p1="B" p2="D" r={80 * g.s} tagR={215 * g.s} start={ans} color={OK} tag="34°" />
  </>
);
const VarCard: React.FC<{ s1: number; s2: number; s3?: number }> = ({ s1, s2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 990, top: 222, width: 470, whiteSpace: 'nowrap', boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '6px 36px', lineHeight: 1 }}>
      {f >= s1 && <div style={{ height: 76, ...fadeUp(f, s1, 10) }}><Tex tex={T`x = 17°`} size={60} /></div>}
      {f >= s2 && <div style={{ height: 76, ...fadeUp(f, s2, 10) }}><Tex tex={T`\angle BAD = \,?`} size={60} color={GRN} /></div>}
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  return (
    <>
      <VarFig g={g} q={at(scene, 1, 0.3)} />
      <VarCard s1={at(scene, 0, 0.5)} s2={at(scene, 1, 0.3)} />
      <Note x={RX} y={125} start={at(scene, 0, 0.1)} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  return (
    <>
      <VarFig g={g} q={-999} />
      <VarCard s1={-999} s2={-999} />
      <Note x={RX} y={125} start={-999} />
      <Countdown scene={scene} seconds={5} x={1640} y={650} tick={TICK} />
    </>
  );
};

const VY = [180, 270, 360, 450, 545];
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 2);
  const rowsEnd = L(3);
  const a = L(2, 0.1);
  return (
    <>
      <Figure g={g} />
      <Ang g={g} v="D" p1="E" p2="C" r={78 * g.s} tagR={150 * g.s} start={-999} color={VIO} tag={tx('17°')} />
      <Ang g={g} v="A" p1="B" p2="D" r={80 * g.s} tagR={215 * g.s} start={-999} end={a} color={GRN} tag="?" />
      <Ang g={g} v="A" p1="B" p2="D" r={80 * g.s} tagR={215 * g.s} start={a} color={OK} tag="34°" />
      <Eq x={RX} y={VY[0]} end={rowsEnd} parts={[[T`\angle ADC = p + 2x`, L(0, 0.15)]]} />
      <Eq x={RX} y={VY[1]} end={rowsEnd} parts={[[T`\angle ADC = p + \angle BAD`, L(0, 0.6)]]} />
      <Eq x={RX} y={VY[2]} end={rowsEnd} parts={[[T`\textcolor{#ef4343}{\cancel{p}} + 2x = \textcolor{#ef4343}{\cancel{p}} + \angle BAD`, L(1, 0.05)]]} />
      <Eq x={RX} y={VY[3]} end={rowsEnd} parts={[[T`\angle BAD = 2 \times 17°`, L(1, 0.55)]]} />
      <Eq x={RX} y={VY[4]} end={rowsEnd} size={84} parts={[[T`\angle BAD =`, a], [T`34°`, a]]} lastColor={OK} />
      <Confetti x={1500} y={VY[4] + 40} start={a} seed={5} />
      <Chime start={end} />
      <Win from={L(3)} to={INF}>
        <div style={{ position: 'absolute', left: RX, top: 400, display: 'flex', gap: 24, alignItems: 'center', whiteSpace: 'nowrap', fontSize: 72, fontWeight: 900 }}>
          <span style={{ color: VIO }}>17°</span>
          <span style={{ color: C.muted }}>→</span>
          <span style={{ background: '#fff', border: `5px solid ${VIO}`, borderRadius: 20, padding: '0 20px' }}>×2</span>
          <span style={{ color: C.muted }}>→</span>
          <span style={{ color: OK }}>34°</span>
        </div>
        <div style={{ position: 'absolute', left: RX, top: 520, fontSize: 52, fontWeight: 800, color: INK }}>x → ×2 → ∠BAD</div>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G_REC;
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(1);
  const L3 = L(2);
  return (
    <>
      <Win from={0} to={L3}>
        <Figure g={g} />
        {A48(g, -999, { size: 48 })}
        {AX(g, -999, { size: 48, tagR: 160 * g.s })}
        {AP(g, 'B', -999, tx('p'), { end: L2 + 8, size: 48 })}
        {AP(g, 'C', -999, tx('p'), { end: L2 + 8, size: 48 })}
        <Ang g={g} v="D" p1="A" p2="C" r={95 * g.s} start={L(0, 0.2)} color={AMB} fill="rgba(245,158,11,0.22)" noArc />
        <Card x={820} y={160} w={1040} h={120} start={0} color={VIO}>One angle, two ways: set them equal.</Card>
        <Eq x={850} y={320} parts={[[T`\angle ADC = p + 2x`, L(0, 0.4)]]} />
        <Eq x={850} y={430} parts={[[T`\angle ADC = p + 48°`, L(0, 0.65)]]} />
        <Eq x={850} y={560} parts={[[T`2x = 48°`, L(1, 0.4)]]} lastColor={OK} />
        <Label x={850} y={680} start={L(1, 0.15)} size={52} weight={900} color={TEAL}>The unknown angle cancels!</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy chasing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-name': SolName,
  'sol1-e': SolE,
  'sol1-d': SolD,
  'sol1-close': SolClose,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with its tick marks, the 48° angle and a big x. No p, no answer.
const TS: Sty = { sw: 11, tl: 54, tg: 20, tw: 8, lab: 96 };
const TG = place(1, 200, 700);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Name That', <span key="u" style={{ color: RED }}>Angle?</span>]}>
    <svg width={690} height={420} viewBox="130 190 1180 640" style={{ overflow: 'visible' }}>
      <Figure g={TG} sty={TS} bare labels={false} />
      {(() => {
        const a = span(TG, 'A', 'B', 'D');
        const r = 150;
        const pt = (ang: number) => `${TG.A.x + r * Math.cos(ang * RAD)} ${TG.A.y + r * Math.sin(ang * RAD)}`;
        const m = mid(TG, 'A', 'B', 'D', 270);
        const b = span(TG, 'D', 'E', 'C');
        const r2 = 120;
        const q = (ang: number) => `${TG.D.x + r2 * Math.cos(ang * RAD)} ${TG.D.y + r2 * Math.sin(ang * RAD)}`;
        const m2 = mid(TG, 'D', 'E', 'C', 215);
        return (
          <>
            <path d={`M ${pt(a.a1)} A ${r} ${r} 0 0 ${a.d > 0 ? 1 : 0} ${pt(a.a1 + a.d)}`} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
            <text x={m.x} y={m.y + 30} textAnchor="middle" fontSize={96} fontWeight={900} fill={GRN} fontFamily="inherit">48°</text>
            <path d={`M ${q(b.a1)} A ${r2} ${r2} 0 0 ${b.d > 0 ? 1 : 0} ${q(b.a1 + b.d)}`} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" />
            <text x={m2.x + 10} y={m2.y + 40} textAnchor="middle" fontSize={140} fontWeight={900} fontStyle="italic" fill={VIO} fontFamily="inherit">x</text>
          </>
        );
      })()}
    </svg>
  </ThumbFrame>
);

export type { Scene };
