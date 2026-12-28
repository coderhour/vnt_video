import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Poly, Stage, Step, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Mark, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-dots-inside-mirror-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PARK = '#0cc281';
const FENCE = '#7b61ff';
const NEUT = '#c9ced6';
const BLUE = '#3c9cf6';
const ORG = '#f59e0b';
const RED = '#ef4343';
const NEVER = 1e9;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const ci = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene frame of a spoken phrase in line i (throws when it is not there). */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (nth ${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const ws_ = (scene: Scene) => (i: number, phrase: string, off = 0, nth = 0) => wf(scene, i, phrase, off, nth);

// ---------- grids and dot sets ----------
type G = (x: number, y: number) => Pt;
const mk = (X0: number, Y0: number, U: number): G => (x, y) => [X0 + U * x, Y0 - U * y];
const PK = mk(150, 765, 20);
const VK = mk(150, 800, 39);
const CORN: Pt[] = [[0, 0], [10, 20], [20, 10]];
const VCORN: Pt[] = [[0, 0], [4, 12], [12, 4]];
const pts = (n: number, f: (x: number, y: number) => boolean): Pt[] => {
  const o: Pt[] = [];
  for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) if (f(x, y)) o.push([x, y]);
  return o;
};
const FR = pts(30, (x, y) => x >= 1 && y >= 1 && x + y <= 29); // friendly dots
const LEFT = FR.filter(([x, y]) => y >= 2 * x);
const RIGHT = FR.filter(([x, y]) => x >= 2 * y);
const INS = FR.filter(([x, y]) => y < 2 * x && x < 2 * y);
const EDGE = pts(30, (x, y) => y <= 2 * x && x <= 2 * y && x + y <= 30 && !(y < 2 * x && x < 2 * y && x + y < 30));
const VFR = pts(16, (x, y) => x >= 1 && y >= 1 && x + y <= 15);
const VL = VFR.filter(([x, y]) => y >= 3 * x);
const VR = VFR.filter(([x, y]) => x >= 3 * y);
const VIN = VFR.filter(([x, y]) => y < 3 * x && x < 3 * y);
const VEDGE = pts(16, (x, y) => y <= 3 * x && x <= 3 * y && x + y <= 16 && !(y < 3 * x && x < 3 * y && x + y < 16));
const col = (list: Pt[], x: number) => list.filter((p) => p[0] === x);

// ---------- HTML primitives ----------
const A: React.FC<{ s?: number; o?: number; dy?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};
/** Centred text. */
const Tx: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; s?: number; o?: number; weight?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 60, color = C.ink, s = 0, o, weight = 800, children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={w} align="center" size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);
/** A tag on the figure: white pill centred on (x, y). */
const Tg: React.FC<{ x: number; y: number; s?: number; o?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, s = 0, o, color = C.ink, size = 48, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: 'rgba(255,255,255,0.93)', color, borderRadius: 14, padding: '0 12px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.25 }}>{children}</div>
  </A>
);
/** A maths row whose parts each fade in when their words are spoken. Strings are KaTeX. */
type Part = [string, number];
const Parts: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x = 900, y, parts, size = 58, color = C.ink, lastColor, end = NEVER }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const c = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={/^[+-]/.test(t) ? `{}${t}` : t} size={Math.max(56, size)} color={c} />
          </span>
        );
      })}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; color: string; s: number; o?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, s, o, size = 48, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </A>
);
const Mk: React.FC<{ ok: boolean; d?: number }> = ({ ok, d = 54 }) => (
  <svg width={d} height={d} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const Icon: React.FC<{ x: number; y: number; s: number; o?: number; ok?: boolean; d?: number }> = ({ x, y, s, o, ok = true, d = 64 }) => {
  const f = useCurrentFrame();
  return <A s={s} o={o}><div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${Math.min(pop(f, s), 1.15)})` }}><Mk ok={ok} d={d} /></div></A>;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : 'none', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);

// ---------- SVG primitives (inside <Stage>) ----------
/** Dots on a grid; `st` staggers their appearance, `hollow` draws rings. */
const Dts: React.FC<{ g: G; list: Pt[]; r: number; fill: string; s?: number; o?: number; op?: number; st?: number; hollow?: boolean }> = ({ g, list, r, fill, s = 0, o = NEVER, op = 1, st = 0, hollow }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {list.map(([x, y], i) => {
        const a = ease(f, s + i * st, 10) * (1 - ease(f, o, 10)) * op;
        if (a < 0.01) return null;
        const [cx, cy] = g(x, y);
        return hollow ? <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={fill} strokeWidth={4} opacity={a} /> : <circle key={i} cx={cx} cy={cy} r={r} fill={fill} opacity={a} />;
      })}
    </g>
  );
};
/** A segment that draws itself on. */
const Ln: React.FC<{ g: G; a: Pt; b: Pt; color: string; w?: number; s?: number; o?: number; dash?: boolean; dur?: number }> = ({ g, a, b, color, w = 4, s = 0, o = NEVER, dash, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur);
  const op = 1 - ease(f, o, 10);
  if (p <= 0 || op <= 0) return null;
  const [x1, y1] = g(a[0], a[1]);
  const [x2, y2] = g(b[0], b[1]);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '10 10' : undefined} opacity={op} />;
};
const Axes: React.FC<{ g: G; n: number; s?: number; o?: number }> = ({ g, n, s = 0, o }) => {
  const f = useCurrentFrame();
  const op = ease(f, s, 12) * (1 - ease(f, o ?? NEVER, 10));
  const [ox, oy] = g(0, 0);
  const [ex] = g(n, 0);
  const [, ey] = g(0, n);
  return (
    <g opacity={op} stroke="#9aa3ad" strokeWidth={3} fill="#9aa3ad">
      <line x1={ox} y1={oy} x2={ex} y2={oy} />
      <line x1={ox} y1={oy} x2={ox} y2={ey} />
      <text x={ex + 34} y={oy + 16} fontSize={48} fontWeight={800} stroke="none" textAnchor="middle">x</text>
      <text x={ox - 34} y={ey + 8} fontSize={48} fontWeight={800} stroke="none" textAnchor="middle">y</text>
    </g>
  );
};
/** The park triangle: fill + three fences. */
const Park: React.FC<{ g: G; c: Pt[]; s?: number; w?: number; fill?: string; fo?: number; op?: number }> = ({ g, c, s = 0, w = 5, fill = PARK, fo = 0.14, op = 1 }) => {
  const f = useCurrentFrame();
  return <Poly pts={c.map((p) => g(p[0], p[1]))} progress={ease(f, s, 20)} color={FENCE} width={w} fill={fill} fillOpacity={fo} opacity={op} />;
};
/** Pulse ring on a point. */
const Ring: React.FC<{ g: G; p: Pt; s: number; o?: number; color?: string; r?: number }> = ({ g, p, s, o = NEVER, color = RED, r = 16 }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 8) * (1 - ease(f, o, 8));
  if (a <= 0) return null;
  const [cx, cy] = g(p[0], p[1]);
  const k = 1 + 0.35 * Math.sin(((f - s) / 30) * Math.PI * 2) ** 2;
  return <circle cx={cx} cy={cy} r={r * k} fill="none" stroke={color} strokeWidth={6} opacity={a} />;
};
/** Rounded box round a run of dots (a column or a row of the slices). */
const Hi: React.FC<{ g: G; a: Pt; b: Pt; color: string; s: number; o?: number; pad?: number }> = ({ g, a, b, color, s, o = NEVER, pad = 9 }) => {
  const f = useCurrentFrame();
  const op = ease(f, s, 10) * (1 - ease(f, o, 10));
  if (op <= 0) return null;
  const [x1, y1] = g(a[0], a[1]);
  const [x2, y2] = g(b[0], b[1]);
  return <rect x={Math.min(x1, x2) - pad} y={Math.min(y1, y2) - pad} width={Math.abs(x2 - x1) + 2 * pad} height={Math.abs(y2 - y1) + 2 * pad} rx={pad} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={4} opacity={op} />;
};
/** Slides its children off (dx, dy) and fades them. */
const Slide: React.FC<{ s: number; dx: number; dy: number; dur?: number; children: React.ReactNode }> = ({ s, dx, dy, dur = 40, children }) => {
  const f = useCurrentFrame();
  const e = ease(f, s, dur);
  return <g transform={`translate(${dx * e} ${dy * e})`} opacity={1 - e}>{children}</g>;
};
const Tree: React.FC<{ cx: number; cy: number; s: number; k?: number }> = ({ cx, cy, s, k = 1 }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0.01) return null;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${p * k})`}>
      <rect x={-4} y={-4} width={8} height={22} fill="#8b5a2b" />
      <circle cx={0} cy={-18} r={17} fill="#0a9d68" />
      <circle cx={-9} cy={-8} r={11} fill="#0cc281" />
      <circle cx={9} cy={-8} r={11} fill="#0cc281" />
    </g>
  );
};

// ---------- question card ----------
const eq = (tex: string, lit: number) => {
  const f = useCurrentFrame();
  const p = ease(f, lit, 10);
  return (
    <span style={{ background: `rgba(123,97,255,${0.16 * p})`, borderRadius: 10, padding: '9px 10px', whiteSpace: 'nowrap', display: 'inline-block', outline: p > 0.5 ? `3px solid ${FENCE}` : 'none' }}><Tex tex={tex} size={56} /></span>
  );
};
const QText: React.FC<{ variant?: boolean; lits?: number[]; marks?: number[]; size?: number }> = ({ variant, lits = [-9999, -9999, -9999], marks, size = 52 }) => {
  const e1 = variant ? 'y = 3x' : 'y = 2x';
  const e2 = variant ? 'y = \\dfrac{x}{3}' : 'y = \\dfrac{x}{2}';
  const e3 = variant ? 'x + y = 16' : 'x + y = 30';
  const m = marks ?? [-9999, -9999];
  const ic = marks ? <Mark on={m[0]}><b style={{ fontWeight: 700 }}>integer coordinates</b></Mark> : <>integer coordinates</>;
  const si = marks ? <Mark on={m[1]}><b style={{ fontWeight: 700 }}>strictly inside</b></Mark> : <>strictly inside</>;
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5, color: C.ink }}>
      The lines {eq(e1, lits[0])}, {eq(e2, lits[1])} and {eq(e3, lits[2])} bound a triangle.<br />
      How many points with {ic} lie {si} it?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: number; size?: number }> = ({ x, y, start, lit = -1, size = 48 }) => {
  const f = useCurrentFrame();
  const items = ['121', '130', '136', '150', '166'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {items.map((c, i) => {
        const p = ease(f, start(i), 10);
        return (
          <div key={i} style={{ transform: `translateY(${(1 - p) * 20}px)`, opacity: p, background: i === lit ? C.violetSoft : C.card, border: `5px solid ${i === lit ? FENCE : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.7), marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = mk(700, 800, 30);
  const trees: Pt[] = [[6, 9], [8, 10], [12, 8], [10, 14], [14, 9], [9, 6]];
  return (
    <>
      <Stage>
        <Park g={g} c={CORN} s={-30} w={12} fo={0.16} />
        <Dts g={g} list={INS} r={6} fill={NEUT} />
        <Dts g={g} list={INS} r={6.5} fill={PARK} s={t(1, 0.5)} st={0.04} />
        {trees.map(([x, y], i) => {
          const [cx, cy] = g(x, y);
          return <Tree key={i} cx={cx} cy={cy} s={t(1, 0.08 + 0.07 * i)} />;
        })}
      </Stage>
      <Tx x={1600} y={280} w={500} size={420} color={RED} s={w(1, 'how many')} weight={900}>?</Tx>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = mk(1330, 760, 20);
  const f = useCurrentFrame();
  const wd = (a: number, b: number) => (f >= a && f < b ? 13 : 6);
  const lits = [w(0, 'y equals two x'), w(0, 'y equals x over two'), w(0, 'x plus y equals thirty')];
  const cs = [0, 1, 2, 3, 4].map((i) => w(2, 'hundred', -10, i));
  const lit = cs.reduce((m, c, i) => (f >= c ? i : m), -1);
  return (
    <>
      <Stage>
        <Park g={g} c={CORN} s={-30} w={6} />
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={wd(lits[0], lits[1])} />
        <Ln g={g} a={CORN[2]} b={CORN[0]} color={FENCE} w={wd(lits[1], lits[2])} />
        <Ln g={g} a={CORN[1]} b={CORN[2]} color={FENCE} w={wd(lits[2], t(1, 0))} />
      </Stage>
      <Card x={60} y={135} w={1130} h={430} s={-20}>
        <div style={{ padding: '26px 36px' }}><QText lits={lits} marks={[w(1, 'integer coordinates'), w(1, 'strictly inside')]} size={50} /></div>
      </Card>
      <ChoiceRow x={60} y={595} start={() => -20} lit={lit} size={48} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  const [px, py] = g(5, 6);
  const s0 = w(0, 'five');
  const s1 = w(1, 'right');
  return (
    <>
      <Stage>
        <Axes g={g} n={30} s={-20} />
        <Park g={g} c={CORN} s={-30} w={3} />
        <Dts g={g} list={INS} r={4} fill={NEUT} />
        <Dts g={g} list={EDGE} r={4} fill={NEUT} />
        <Ln g={g} a={[5, 6]} b={[5, 0]} color={C.ink} w={3} dash s={s0 + 10} />
        <Ln g={g} a={[5, 6]} b={[0, 6]} color={C.ink} w={3} dash s={s0 + 18} />
        <Dts g={g} list={[[5, 6]]} r={9} fill={PARK} s={s0 - 6} />
        <Ring g={g} p={[5, 6]} s={s0 - 6} o={t(1, 0)} color={PARK} r={16} />
        <Dts g={g} list={EDGE} r={9} fill={RED} s={s1} hollow />
        <Dts g={g} list={EDGE} r={4.5} fill="#fff" s={s1} />
      </Stage>
      <Tg x={px + 115} y={py - 78} s={s0 - 4}>(5, 6)</Tg>
      <Tg x={px} y={800} s={s0 + 12} size={48}>5</Tg>
      <Tg x={100} y={py} s={s0 + 20} size={48}>6</Tg>
      <Tg x={236} y={400} s={-20} color={FENCE} size={48}>y = 2x</Tg>
      <Tg x={625} y={685} s={-20} color={FENCE} size={48}><Tex tex="y = \dfrac{x}{2}" size={56} color={FENCE} /></Tg>
      <Tg x={650} y={430} s={-20} color={FENCE} size={48}>x + y = 30</Tg>
      <Tx x={1380} y={330} w={900} size={60} s={s0} o={t(1, 0)}>a grid dot:<br />whole-number x and y</Tx>
      <Tx x={1380} y={430} w={900} size={64} color={RED} s={s1 + 8}>on a fence: not counted</Tx>
    </>
  );
};

// ============================== pause cards ==============================
const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <Card x={60} y={130} w={1800} h={256} s={-20}><div style={{ padding: '14px 36px' }}><QText variant={variant} size={48} /></div></Card>
    {!variant && <ChoiceRow x={60} y={410} start={() => -20} size={48} />}
    <Stage>
      <Park g={variant ? mk(380, 835, 28) : mk(380, 835, 16)} c={variant ? VCORN : CORN} s={-30} w={7} />
    </Stage>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.84)', transformOrigin: '1400px 840px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={608} tick={TICK} />
    </div>
  </>
);
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

// ============================== sol1-big ==============================
const Big: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  const f = useCurrentFrame();
  const s0 = w(3, 'holds');
  const span = w(3, 'dot') - s0;
  const cur = ci(Math.floor(((f - s0) / span) * 28) + 1, 1, 28);
  const cols = Array.from({ length: 28 }, (_, i) => i + 1);
  return (
    <>
      <Stage>
        <Axes g={g} n={30} />
        <Park g={g} c={CORN} w={4} fo={0.08} />
        <Poly pts={[g(0, 0), g(30, 0), g(0, 30)]} progress={ease(f, t(0, 0.3), 24)} color="#9aa3ad" width={5} dashed />
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={12} s={t(1, 0.1)} o={t(2, 0)} />
        <Ln g={g} a={CORN[0]} b={CORN[2]} color={FENCE} w={12} s={t(1, 0.2)} o={t(2, 0)} />
        <Ln g={g} a={[30, 0]} b={[0, 30]} color={FENCE} w={12} s={t(2, 0.1)} o={t(3, 0)} />
        <Dts g={g} list={FR} r={5} fill={NEUT} s={t(2, 0.45)} st={0.03} />
        {cols.map((x) => <Dts key={x} g={g} list={col(FR, x)} r={6} fill={PARK} s={s0 + ((x - 1) / 28) * span} />)}
      </Stage>
      {f >= s0 && f < t(4, 0) && <Tg x={g(cur, 0)[0]} y={g(0, 29 - cur)[1] - 40} size={48} color={PARK}>{29 - cur}</Tg>}
      <Parts y={230} parts={[['x \\ge 1,\\ y \\ge 1', t(1, 0.5)]]} />
      <Parts y={360} parts={[['x + y < 30 \\Rightarrow x + y \\le 29', t(2, 0.55)]]} size={58} />
      <Parts y={500} parts={[['1 + 2 + \\cdots + 28 =', w(4, 'add')]]} />
      <Parts y={605} parts={[['\\dfrac{28 \\times 29}{2}', w(4, 'twenty', 0, 1)], ['= 406', w(4, 'four hundred six')]]} />
      <Tx x={1380} y={765} w={700} size={56} color={PARK} s={w(4, 'four hundred six', 20)}>friendly dots</Tx>
    </>
  );
};

// ============================== sol1-left / twin ==============================
const BaseDots: React.FC<{ g: G }> = ({ g }) => (
  <>
    <Axes g={g} n={30} />
    <Park g={g} c={CORN} w={3} fo={0.05} op={0.7} />
    <Poly pts={[g(0, 0), g(30, 0), g(0, 30)]} color="#9aa3ad" width={4} dashed />
    <Dts g={g} list={FR} r={5} fill={NEUT} />
  </>
);
const Left: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  const f = useCurrentFrame();
  const n21 = w(3, 'twenty seven');
  return (
    <>
      <Stage>
        <BaseDots g={g} />
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={9} s={w(0, 'above', -20)} o={t(1, 0)} />
        <Dts g={g} list={LEFT} r={6} fill={BLUE} s={w(0, 'above')} st={0.1} />
        <Hi g={g} a={[1, 2]} b={[1, 28]} color={BLUE} s={w(1, 'column')} />
        <Hi g={g} a={[2, 4]} b={[2, 27]} color={BLUE} s={w(1, 'column', 0, 1)} />
        <Step a={g(1, 2)} b={g(2, 4)} label="+2" color={RED} opacity={ease(f, w(2, 'starts'), 10)} dx={80} dy={42} />
        <Step a={g(1, 28)} b={g(2, 27)} label="−1" color={RED} opacity={ease(f, w(2, 'ends'), 10)} dx={48} dy={-34} />
      </Stage>
      <Tg x={105} y={g(1, 2)[1]} s={w(1, 'two')} size={48} color={BLUE}>2</Tg>
      <Tg x={105} y={g(1, 28)[1] + 20} s={w(1, 'twenty eight')} size={48} color={BLUE}>28</Tg>
      <Tg x={g(2, 4)[0] + 70} y={g(2, 4)[1]} s={w(1, 'four')} size={48} color={BLUE}>4</Tg>
      <Tg x={g(2, 27)[0] + 62} y={g(2, 27)[1] - 4} s={w(1, 'twenty seven', 0, 1)} size={48} color={BLUE}>27</Tg>
      <Parts y={200} parts={[['y \\ge 2x', w(0, 'above')]]} color={BLUE} end={t(1, 0)} />
      <Parts y={200} parts={[['28 - 2 + 1', w(1, 'twenty eight')], ['= 27', w(1, 'twenty seven')]]} color={BLUE} end={t(2, 0)} />
      <Parts y={320} parts={[['27 - 4 + 1', w(1, 'twenty seven', 0, 1)], ['= 24', w(1, 'twenty four')]]} color={BLUE} end={t(2, 0)} />
      <Parts y={200} parts={[['\\text{bottom: } {+2}', w(2, 'starts')]]} size={60} color={RED} end={t(3, 0)} />
      <Parts y={320} parts={[['\\text{top: } {-1}', w(2, 'ends')]]} size={60} color={RED} end={t(3, 0)} />
      <Parts y={440} parts={[['\\text{so } {-3} \\text{ dots}', w(2, 'loses')]]} size={60} color={RED} end={t(3, 0)} />
      <Parts y={200} parts={[['27', n21], ['+ 24', w(3, 'twenty four')], ['+ 21', w(3, 'twenty one')], ['+ \\cdots + 3', w(3, 'down')]]} color={BLUE} end={t(4, 0)} />
      <Chip x={1380} y={330} color={BLUE} s={w(3, 'nine')} o={t(4, 0)}>9 columns</Chip>
      <Tx x={1380} y={450} w={800} size={54} color={C.muted} s={w(3, 'ten')} o={t(4, 0)}>column 10: y from 20 to 19, none</Tx>
      <Parts y={200} parts={[['3 \\times (1 + 2 + \\cdots + 9)', w(4, 'multiples')]]} size={58} color={BLUE} />
      <Parts y={320} parts={[['= 3 \\times 45', w(4, 'forty five')], ['= 135', w(4, 'one hundred thirty five')]]} size={58} color={BLUE} />
    </>
  );
};
const Twin: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  const f = useCurrentFrame();
  const mir = w(1, 'swapped');
  const p2 = w(2, 'every');
  return (
    <>
      <Stage>
        <BaseDots g={g} />
        <Dts g={g} list={LEFT} r={6} fill={BLUE} s={-20} />
        <Ln g={g} a={CORN[2]} b={CORN[0]} color={FENCE} w={9} s={w(0, 'below', -20)} o={t(1, 0)} />
        <Dts g={g} list={RIGHT} r={6} fill={ORG} s={w(0, 'below')} st={0.1} />
        <Ln g={g} a={[0, 0]} b={[15, 15]} color="#9aa3ad" w={4} dash s={mir} o={t(3, 0)} />
        <Hi g={g} a={[1, 2]} b={[1, 28]} color={BLUE} s={w(2, 'twin')} o={p2} />
        <Hi g={g} a={[2, 1]} b={[28, 1]} color={ORG} s={w(2, 'twin', 14)} o={p2} />
        <Hi g={g} a={[2, 4]} b={[2, 27]} color={BLUE} s={p2} o={t(3, 0)} />
        <Hi g={g} a={[4, 2]} b={[27, 2]} color={ORG} s={p2 + 14} o={t(3, 0)} />
        <Hi g={g} a={[1, 2]} b={[1, 28]} color={BLUE} s={t(3, 0)} />
        <Hi g={g} a={[2, 1]} b={[28, 1]} color={ORG} s={t(3, 0.02)} />
      </Stage>
      <Parts y={200} parts={[['y = \\dfrac{x}{2}', w(0, 'below')]]} color={ORG} end={t(1, 0)} />
      <Parts y={330} parts={[['2y = x', w(0, 'double')]]} color={ORG} end={t(1, 0)} />
      <Parts y={200} parts={[['y = 2x \\;\\leftrightarrow\\; x = 2y', w(1, 'just')]]} size={60} end={t(2, 0)} />
      <Parts y={330} parts={[['x + y = 30 \\;\\leftrightarrow\\; y + x = 30', w(1, 'swapping')]]} size={60} end={t(2, 0)} />
      <Tx x={1380} y={470} w={900} size={56} color="#6b7280" s={mir} o={t(2, 0)}>mirror line y = x</Tx>
      <Tx x={1380} y={330} w={900} size={60} s={w(2, 'twin')} o={t(3, 0)}>column <span style={{ color: BLUE }}>↔</span> row</Tx>
      <Tg x={g(2, 1)[0]} y={800} s={w(3, 'two')} size={48} color={ORG}>2</Tg>
      <Tg x={g(28, 1)[0]} y={800} s={w(3, 'twenty eight')} size={48} color={ORG}>28</Tg>
      <Parts y={200} parts={[['28 - 2 + 1', w(3, 'x runs')], ['= 27', w(3, 'twenty seven')]]} color={ORG} end={t(4, 0)} />
      <Tg x={100} y={g(1, 15)[1]} s={w(3, 'just like')} size={48} color={BLUE}>27</Tg>
      <Parts y={200} parts={[['\\text{twin slice: } 135', w(4, 'one hundred thirty five')]]} color={ORG} />
      <Tg x={g(21, 4)[0]} y={g(21, 4)[1]} s={w(4, 'one hundred thirty five')} color={ORG} size={54}>135</Tg>
      <Tg x={g(5, 22)[0]} y={g(5, 22)[1]} s={w(4, 'one hundred thirty five')} color={BLUE} size={54}>135</Tg>
    </>
  );
};

// ============================== sol1-answer ==============================
const AnswerS: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  const end = lineEnd(scene, 2);
  const sl = w(1, 'minus');
  const spoken = w(2, 'one hundred thirty six');
  return (
    <>
      <Stage>
        <Axes g={g} n={30} />
        <Park g={g} c={CORN} w={3} fo={0.05} op={0.7} />
        <Poly pts={[g(0, 0), g(30, 0), g(0, 30)]} color="#9aa3ad" width={4} dashed />
        <Dts g={g} list={INS} r={5.5} fill={NEUT} />
        <Dts g={g} list={INS} r={6} fill={PARK} s={spoken} />
        <Slide s={sl} dx={-120} dy={0}><Dts g={g} list={LEFT} r={6} fill={BLUE} /></Slide>
        <Slide s={sl} dx={0} dy={40}><Dts g={g} list={RIGHT} r={6} fill={ORG} /></Slide>
        <Ln g={g} a={[0, 0]} b={[15, 15]} color="#9aa3ad" w={4} dash s={w(0, 'no')} o={sl} />
      </Stage>
      <Tg x={g(4, 22)[0]} y={g(4, 22)[1]} s={w(0, 'first')} o={sl} color={BLUE} size={54}>y {'>'} x</Tg>
      <Tg x={g(21, 4)[0]} y={g(21, 4)[1]} s={w(0, 'second')} o={sl} color={ORG} size={54}>x {'>'} y</Tg>
      <Parts y={230} parts={[['406', w(1, 'four')], ['- 135', w(1, 'minus')], ['- 135', w(1, 'minus', 0, 1)], ['= \\,?', w(1, 'holds')]]} end={spoken} />
      <Parts y={230} parts={[['406 - 135 - 135', spoken - 4], ['= 136', spoken]]} lastColor={C.green} />
      <Answer x={1380} y={560} value="136" start={end} chime={CHIME} />
      <Chip x={1380} y={720} color={C.green} s={end} size={54}>C) 136</Chip>
    </>
  );
};

// ============================== sol2-corners ==============================
const Corners: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  const p0 = g(10, 20);
  const p1 = g(20, 10);
  const mir = w(2, 'swap');
  return (
    <>
      <Stage>
        <Axes g={g} n={30} />
        <Park g={g} c={CORN} w={6} />
        <Dts g={g} list={INS} r={3.5} fill={NEUT} op={0.5} />
        <Dts g={g} list={EDGE} r={3.5} fill={NEUT} op={0.5} />
        {CORN.map((p, i) => <Ring key={i} g={g} p={p} s={w(0, 'corners') + 12 * i} o={t(1, 0)} color={FENCE} r={18} />)}
        <Dts g={g} list={CORN} r={9} fill={FENCE} s={w(0, 'corners')} />
        <Ln g={g} a={[0, 0]} b={[17, 17]} color="#9aa3ad" w={5} dash s={mir} o={t(3, 0)} />
      </Stage>
      <Tg x={p0[0] + 120} y={p0[1] - 30} s={w(0, 'corners')} o={w(1, 'put')} color={FENCE} size={64}>?</Tg>
      <Tg x={p1[0] + 70} y={p1[1] - 10} s={w(0, 'corners', 10)} o={mir} color={FENCE} size={64}>?</Tg>
      <Tg x={110} y={800} s={w(0, 'corners', 20)} o={w(3, 'zero')} color={FENCE} size={64}>?</Tg>
      <Parts x={960} y={190} parts={[['x + 2x = 30', w(1, 'into')]]} size={58} />
      <Parts x={960} y={285} parts={[['3x = 30', w(1, 'three')]]} size={58} />
      <Parts x={960} y={380} parts={[['x = 10,', w(1, 'ten')], ['y = 20', w(1, 'twenty')]]} size={58} />
      <Tg x={p0[0] + 120} y={p0[1] - 30} s={w(1, 'twenty')} color={FENCE}>(10, 20)</Tg>
      <Parts x={960} y={510} parts={[['x = 20,', w(2, 'twenty')], ['y = 10', w(2, 'ten')]]} size={58} />
      <Parts x={960} y={610} parts={[['10 = \\dfrac{20}{2},\\ 20 + 10 = 30', w(2, 'ten', 24)]]} size={58} />
      <Tg x={p1[0] + 105} y={p1[1] - 10} s={w(2, 'twenty')} color={FENCE}>(20, 10)</Tg>
      <Tg x={105} y={800} s={w(3, 'zero')} color={FENCE}>(0, 0)</Tg>
      <Icon x={p0[0] + 255} y={p0[1] - 30} s={w(3, 'all three')} d={52} />
      <Icon x={p1[0] + 240} y={p1[1] - 10} s={w(3, 'all three', 10)} d={52} />
      <Icon x={225} y={800} s={w(3, 'all three', 20)} d={52} />
    </>
  );
};

// ============================== sol2-area ==============================
const Area: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  const f = useCurrentFrame();
  const big: Pt[] = [[0, 0], [30, 0], [0, 30]];
  const all = w(3, 'three equal');
  return (
    <>
      <Stage>
        <Axes g={g} n={30} />
        <Poly pts={big.map((p) => g(p[0], p[1]))} progress={ease(f, t(0, 0.1), 20)} color="#9aa3ad" width={5} fill="#9aa3ad" fillOpacity={0.14} />
        <Poly pts={[g(0, 0), g(0, 30), g(10, 20)]} progress={ease(f, w(1, 'left'), 20)} color={BLUE} width={5} fill={BLUE} fillOpacity={0.3} />
        <Poly pts={[g(0, 0), g(30, 0), g(20, 10)]} progress={ease(f, w(2, 'bottom'), 20)} color={ORG} width={5} fill={ORG} fillOpacity={0.3} />
        <Poly pts={CORN.map((p) => g(p[0], p[1]))} progress={ease(f, w(3, 'take'), 20)} color={FENCE} width={6} fill={PARK} fillOpacity={0.4} />
        <Ln g={g} a={[0, 0]} b={[0, 30]} color={BLUE} w={11} s={w(1, 'base')} o={t(2, 0)} />
        <Ln g={g} a={[0, 20]} b={[10, 20]} color={C.ink} w={4} dash s={w(1, 'height')} />
        <Ln g={g} a={[0, 0]} b={[30, 0]} color={ORG} w={11} s={w(2, 'bottom')} o={t(3, 0)} />
        <Ln g={g} a={[20, 0]} b={[20, 10]} color={C.ink} w={4} dash s={w(2, 'twin')} />
      </Stage>
      <Tg x={100} y={g(0, 15)[1]} s={w(0, 'legs')} size={52}>30</Tg>
      <Tg x={g(15, 0)[0]} y={800} s={w(0, 'legs', 10)} size={52}>30</Tg>
      <Tg x={g(5, 20)[0]} y={g(5, 20)[1] - 40} s={w(1, 'height')} color={BLUE} size={52}>10</Tg>
      <Tg x={g(20, 5)[0] + 44} y={g(20, 5)[1]} s={w(2, 'twin')} color={ORG} size={52}>10</Tg>
      <Tg x={g(4, 17)[0]} y={g(4, 17)[1]} s={all} color={BLUE} size={52}>150</Tg>
      <Tg x={g(16, 3)[0]} y={g(16, 3)[1]} s={all} color={ORG} size={52}>150</Tg>
      <Tg x={g(10, 10)[0]} y={g(10, 10)[1]} s={w(3, 'one hundred fifty')} color={C.green} size={54}>150</Tg>
      <Parts y={130} parts={[['\\dfrac{30 \\times 30}{2}', w(0, 'its')], ['= 450', w(0, 'four hundred fifty')]]} size={58} />
      <Parts y={310} parts={[['\\dfrac{30 \\times 10}{2}', w(1, 'its')], ['= 150', w(1, 'one hundred fifty')]]} color={BLUE} size={58} />
      <Parts y={490} parts={[['\\dfrac{30 \\times 10}{2}', w(2, 'its')], ['= 150', w(2, 'one hundred fifty')]]} color={ORG} size={58} />
      <Parts y={700} parts={[['450 - 150 - 150', w(3, 'take')], ['= 150', w(3, 'one hundred fifty')]]} color={C.green} size={58} />
    </>
  );
};

// ============================== sol2-edge ==============================
const FA: Pt[] = Array.from({ length: 11 }, (_, k) => [k, 2 * k]);
const FB: Pt[] = Array.from({ length: 11 }, (_, j) => [10 + j, 20 - j]);
const FC: Pt[] = Array.from({ length: 11 }, (_, i) => [20 - 2 * i, 10 - i]);
const Stair: React.FC<{ x: number; y: number; dx: number; dy: number; s: number; o?: number; label: string; fall?: boolean }> = ({ x, y, dx, dy, s, o, label, fall }) => {
  const U = 64;
  return (
    <A s={s} o={o}>
      <svg style={{ position: 'absolute', left: x, top: y }} width={520} height={260} viewBox="0 0 520 260" overflow="visible">
        <path d={fall ? `M 20 20 L ${20 + dx * U} 20 L ${20 + dx * U} ${20 + dy * U}` : `M 20 ${20 + dy * U} L ${20 + dx * U} ${20 + dy * U} L ${20 + dx * U} 20`} fill="none" stroke={FENCE} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={20} cy={fall ? 20 : 20 + dy * U} r={10} fill={FENCE} />
        <circle cx={20 + dx * U} cy={fall ? 20 + dy * U : 20} r={10} fill={FENCE} />
        <text x={20 + (dx * U) / 2} y={20 + dy * U + 62} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle">{label}</text>
      </svg>
    </A>
  );
};
const Edge: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  const f = useCurrentFrame();
  const leg = (path: Pt[], line: number) => {
    const a = w(line, 'hop');
    const b = w(line, 'ten');
    const n = path.length - 1;
    const hop = Math.round(ease(f, a, b - a) * n);
    return { hop, b, shown: f >= a ? path.slice(0, hop + 1) : [], cur: path[hop], on: f >= a && f < t(line + 1, 0) };
  };
  const legs = [leg(FA, 0), leg(FB, 1), leg(FC, 2)];
  return (
    <>
      <Stage>
        <Axes g={g} n={30} />
        <Park g={g} c={CORN} w={5} />
        <Dts g={g} list={EDGE} r={4} fill={NEUT} op={0.6} />
        {legs.map((l, i) => <Dts key={i} g={g} list={l.shown} r={7} fill={FENCE} />)}
        {legs.map((l, i) => {
          if (!l.on || f > l.b + 20) return null;
          const [cx, cy] = g(l.cur[0], l.cur[1]);
          return <circle key={i} cx={cx} cy={cy} r={13} fill={ORG} stroke="#fff" strokeWidth={3} />;
        })}
      </Stage>
      <Tg x={g(5, 10)[0] - 58} y={g(5, 10)[1] - 40} s={legs[0].b} color={FENCE} size={54}>10</Tg>
      <Tg x={g(15, 15)[0] + 70} y={g(15, 15)[1] - 20} s={legs[1].b} color={FENCE} size={54}>10</Tg>
      <Tg x={g(10, 5)[0]} y={g(10, 5)[1] + 60} s={legs[2].b} color={FENCE} size={54}>10</Tg>
      <Stair x={1328} y={210} dx={1} dy={2} s={w(0, 'hop')} o={t(1, 0)} label="1 across, 2 up" />
      <Stair x={1328} y={210} dx={1} dy={1} fall s={w(1, 'hop')} o={t(2, 0)} label="1 across, 1 down" />
      <Stair x={1296} y={210} dx={2} dy={1} s={w(2, 'hop')} o={t(3, 0)} label="2 left, 1 down" />
      <Parts y={470} parts={[['10', w(3, 'ten')], ['+ 10', w(3, 'ten', 0, 1)], ['+ 10', w(3, 'ten', 0, 2)], ['= 30', w(3, 'thirty')]]} color={FENCE} />
      <Tx x={1380} y={600} w={700} size={56} color={FENCE} s={w(3, 'edge')}>edge dots</Tx>
    </>
  );
};

// ============================== sol2-pick ==============================
const Pick: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  const done = lineEnd(scene, 1);
  return (
    <>
      <Stage>
        <Axes g={g} n={30} />
        <Park g={g} c={CORN} w={5} />
        <Dts g={g} list={INS} r={5} fill={PARK} />
        <Dts g={g} list={EDGE} r={6} fill={FENCE} />
      </Stage>
      <Parts y={200} parts={[['\\text{inside} = \\text{area} - \\dfrac{\\text{edge}}{2} + 1', w(0, 'inside')]]} end={t(2, 0)} />
      <Chip x={1380} y={362} color={FENCE} s={w(0, 'half')} o={t(2, 0)} size={48}>corners on grid dots</Chip>
      <Parts y={460} parts={[['\\dfrac{30}{2}', w(1, 'one')], ['= 15', w(1, 'fifteen')]]} end={t(2, 0)} />
      <Parts y={632} parts={[['150 - 15', w(1, 'minus')], ['= 135', w(1, 'hundred thirty five')]]} end={t(2, 0)} />
      <Parts y={745} parts={[['135 + 1', w(1, 'plus')], ['= 136', w(1, 'hundred thirty six')]]} end={t(2, 0)} lastColor={C.green} />
      <Icon x={1410} y={786} s={done} o={t(2, 0)} />
      <Sequence from={done} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Card x={900} y={190} w={960} h={190} s={w(2, 'pick')} color={FENCE}>
        <div style={{ padding: '24px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>Corners on dots:<br /><span style={{ color: FENCE }}>Pick's theorem</span></div>
      </Card>
      <Card x={900} y={430} w={960} h={190} s={w(2, 'if')} color={ORG}>
        <div style={{ padding: '24px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>Corner off the dots:<br /><span style={{ color: ORG }}>slice and count</span></div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const UnitSquare: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o }) => (
  <A s={s} o={o}>
    <svg style={{ position: 'absolute', left: x, top: y }} width={520} height={300} viewBox="0 0 520 300">
      <rect x={140} y={50} width={120} height={120} fill={BLUE} fillOpacity={0.3} stroke={BLUE} strokeWidth={5} />
      {[140, 260].flatMap((px) => [50, 170].map((py) => <circle key={`${px}${py}`} cx={px} cy={py} r={11} fill={C.ink} />))}
      <circle cx={380} cy={110} r={11} fill={C.ink} />
      <text x={200} y={110} fontSize={48} fontWeight={800} fill={BLUE} textAnchor="middle" dominantBaseline="middle">1</text>
      <text x={260} y={250} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle">a square is not a dot</text>
    </svg>
  </A>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const f = useCurrentFrame();
  const lit = f < t(1, 0) ? 3 : f < t(2, 0) ? 4 : f < t(3, 0) ? 0 : 1;
  const g = mk(1330, 700, 14);
  return (
    <>
      <ChoiceRow x={430} y={145} start={() => -20} lit={lit} size={52} />
      <Parts x={735} y={340} parts={[['\\text{area} = 150', w(0, 'one hundred fifty')]]} end={t(1, 0)} color={RED} size={80} />
      <UnitSquare x={700} y={500} s={w(0, 'squares')} o={t(1, 0)} />
      <Parts x={540} y={340} parts={[['166', w(1, 'one hundred sixty six')], ['= 150', w(1, 'added')], ['+ 15', w(1, 'half')], ['+ 1', w(1, 'edge')]]} end={t(2, 0)} color={RED} size={80} />
      <Tx x={960} y={600} w={900} size={56} color={RED} s={w(1, 'instead')} o={t(2, 0)}>+ 15 should be − 15</Tx>
      <Parts x={540} y={340} parts={[['121', w(2, 'one hundred twenty one')], ['= 150 - 30', w(2, 'took')], ['+ 1', w(2, 'edge')]]} end={t(3, 0)} color={RED} size={80} />
      <Tx x={960} y={560} w={900} size={56} color={RED} s={w(2, 'not')} o={t(3, 0)}>30, not 15</Tx>
      <Parts x={400} y={340} parts={[['130', w(3, 'one hundred thirty')], ['= 150 - 10', w(3, 'took')], ['- 10', w(3, 'two')]]} color={RED} size={80} />
      <Tx x={560} y={500} w={800} size={54} color={RED} s={w(3, 'stopped', -20)}>no third fence</Tx>
      <Tx x={560} y={590} w={800} size={54} color={RED} s={w(3, 'stopped')}>no half</Tx>
      <Tx x={560} y={680} w={800} size={54} color={RED} s={w(3, 'stopped', 20)}>no + 1</Tx>
      <Stage>
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={8} s={w(3, 'two')} />
        <Ln g={g} a={CORN[2]} b={CORN[0]} color={FENCE} w={8} s={w(3, 'two', 10)} />
        <Ln g={g} a={CORN[1]} b={CORN[2]} color="#9aa3ad" w={5} dash s={w(3, 'two', 20)} />
      </Stage>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = () => {
  const g = mk(1180, 800, 39);
  return (
    <>
      <Stage>
        <Park g={g} c={VCORN} s={-20} w={8} />
      </Stage>
      <Card x={60} y={135} w={1060} h={440} s={-20}><div style={{ padding: '30px 40px' }}><QText variant size={50} /></div></Card>
    </>
  );
};

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = VK;
  const f = useCurrentFrame();
  const l1 = [w(1, 'twelve'), w(1, 'eight'), w(1, 'four')];
  const l2 = w(2, 'slice');
  const sl = t(3, 0.3);
  const fifty = w(4, 'fifty');
  return (
    <>
      <Stage>
        <Axes g={g} n={16} />
        <Park g={g} c={VCORN} w={5} fo={0.08} />
        <Poly pts={[g(0, 0), g(16, 0), g(0, 16)]} progress={ease(f, t(0, 0.2), 20)} color="#9aa3ad" width={4} dashed />
        <Dts g={g} list={VFR} r={8} fill={NEUT} s={t(0, 0.3)} st={0.5} o={sl} />
        <Dts g={g} list={VIN} r={8} fill={NEUT} s={sl} />
        <Dts g={g} list={VL} r={9} fill={BLUE} s={w(1, 'on')} o={sl} />
        <Dts g={g} list={VR} r={9} fill={ORG} s={l2} o={sl} />
        <Slide s={sl} dx={-80} dy={0}><Dts g={g} list={VL} r={9} fill={BLUE} s={w(1, 'on')} /></Slide>
        <Slide s={sl} dx={0} dy={40}><Dts g={g} list={VR} r={9} fill={ORG} s={l2} /></Slide>
        <Dts g={g} list={VIN} r={8} fill={PARK} s={fifty} />
        <Dts g={g} list={VEDGE} r={8} fill={FENCE} s={w(5, 'half')} />
        <Ln g={g} a={[0, 0]} b={[8, 8]} color="#9aa3ad" w={4} dash s={l2} o={sl} />
        <Hi g={g} a={[1, 3]} b={[1, 14]} color={BLUE} s={l1[0]} o={sl} pad={14} />
        <Hi g={g} a={[2, 6]} b={[2, 13]} color={BLUE} s={l1[1]} o={sl} pad={14} />
        <Hi g={g} a={[3, 9]} b={[3, 12]} color={BLUE} s={l1[2]} o={sl} pad={14} />
        <Hi g={g} a={[3, 1]} b={[14, 1]} color={ORG} s={l2 + 8} o={sl} pad={14} />
        <Hi g={g} a={[6, 2]} b={[13, 2]} color={ORG} s={l2 + 22} o={sl} pad={14} />
        <Hi g={g} a={[9, 3]} b={[12, 3]} color={ORG} s={l2 + 36} o={sl} pad={14} />
      </Stage>
      <Parts y={200} parts={[['14 + 13 + \\cdots + 1', w(0, 'fourteen')], ['= 105', w(0, 'one hundred five')]]} size={58} end={t(5, 0)} />
      <Parts y={310} parts={[['12', l1[0]], ['+ 8', l1[1]], ['+ 4', l1[2]], ['= 24', w(1, 'twenty four')]]} color={BLUE} size={58} end={t(5, 0)} />
      <Parts y={420} parts={[['\\text{twin: } 24', w(2, 'twenty four')]]} color={ORG} size={58} end={t(5, 0)} />
      <Parts y={520} parts={[['105 - 24 - 24', w(3, 'one')], ['= \\,?', w(3, 'leaves')]]} size={58} end={t(4, 0)} />
      <Parts y={520} parts={[['105 - 24 - 24', t(4, 0)], ['= 57', fifty]]} size={58} lastColor={C.green} end={t(5, 0)} />
      <Answer x={1620} y={700} value="57" start={lineEnd(scene, 4)} chime={CHIME} />
      <Tg x={g(0, 0)[0] - 10} y={g(0, 0)[1] + 30} s={w(5, 'agrees')} color={FENCE} size={48}>(0, 0)</Tg>
      <Tg x={g(4, 12)[0]} y={g(4, 12)[1] - 50} s={w(5, 'agrees')} color={FENCE} size={48}>(4, 12)</Tg>
      <Tg x={g(12, 4)[0] + 100} y={g(12, 4)[1] - 12} s={w(5, 'agrees')} color={FENCE} size={48}>(12, 4)</Tg>
      <Parts y={200} parts={[['\\text{area} = 128 - 32 - 32', w(5, 'area')], ['= 64', w(5, 'sixty four')]]} size={56} />
      <Parts y={310} parts={[['4 + 8 + 4', w(5, 'half')], ['= 16\\ \\text{edge dots}', w(5, 'sixteen')]]} size={56} color={FENCE} />
      <Parts y={420} parts={[['64', w(5, 'minus')], ['- 8', w(5, 'sixteen', 10)], ['+ 1', w(5, 'plus')], ['= 57', w(5, 'plus one', 18)]]} size={56} color={C.green} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = ws_(scene);
  const g = PK;
  return (
    <>
      <Stage>
        <Axes g={g} n={30} />
        <Park g={g} c={CORN} w={5} fo={0.1} />
        <Poly pts={[g(0, 0), g(30, 0), g(0, 30)]} color="#9aa3ad" width={4} dashed opacity={1} />
        <Dts g={g} list={INS} r={6} fill={PARK} />
        <Slide s={w(0, 'slice')} dx={-120} dy={0}><Dts g={g} list={LEFT} r={6} fill={BLUE} /></Slide>
        <Slide s={w(0, 'slice')} dx={0} dy={40}><Dts g={g} list={RIGHT} r={6} fill={ORG} /></Slide>
      </Stage>
      <Parts y={230} parts={[['\\text{park} = \\text{big triangle} - \\text{extras}', w(0, 'slice')]]} size={58} />
      <Parts y={390} parts={[['\\text{inside} = \\text{area} - \\dfrac{\\text{edge}}{2} + 1', w(1, 'inside')]]} size={58} />
      <Chip x={1380} y={570} color={FENCE} s={w(1, 'corners')} size={48}>corners on grid dots</Chip>
      <SignOff start={t(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-big': Big,
  'sol1-left': Left,
  'sol1-twin': Twin,
  'sol1-answer': AnswerS,
  'sol2-corners': Corners,
  'sol2-area': Area,
  'sol2-edge': Edge,
  'sol2-pick': Pick,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => {
  const g = mk(40, 545, 25);
  const P = CORN.map((p) => g(p[0], p[1]));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Fill this', <span key="a" style={{ color: RED }}>park</span>]}>
      <svg width={600} height={560} viewBox="0 0 600 560">
        <path d={`M ${P.map((p) => p.join(' ')).join(' L ')} Z`} fill={PARK} fillOpacity={0.18} stroke={FENCE} strokeWidth={14} strokeLinejoin="round" />
        {INS.filter(([x, y]) => x % 2 === 0 && y % 2 === 0).map(([x, y], i) => /* a sample of the trees: all of them would be the answer */ <circle key={i} cx={g(x, y)[0]} cy={g(x, y)[1]} r={8} fill={PARK} />)}
      </svg>
    </ThumbFrame>
  );
};
