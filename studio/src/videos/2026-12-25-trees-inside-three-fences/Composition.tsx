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

export const SLUG = '2026-12-25-trees-inside-three-fences';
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

// ---------- grids and dot sets ----------
type G = (x: number, y: number) => Pt;
const mk = (X0: number, Y0: number, U: number): G => (x, y) => [X0 + U * x, Y0 - U * y];
const PK = mk(150, 800, 18);
const VK = mk(150, 800, 52);
const CORN: Pt[] = [[0, 0], [12, 24], [27, 9]];
const VCORN: Pt[] = [[0, 0], [3, 9], [8, 4]];
const pts = (n: number, f: (x: number, y: number) => boolean): Pt[] => {
  const o: Pt[] = [];
  for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) if (f(x, y)) o.push([x, y]);
  return o;
};
const FR = pts(36, (x, y) => x >= 1 && y >= 1 && x + y <= 35); // friendly dots
const LEFT = FR.filter(([x, y]) => y >= 2 * x);
const RIGHT = FR.filter(([x, y]) => x >= 3 * y);
const INS = FR.filter(([x, y]) => y < 2 * x && x < 3 * y);
const EDGE = pts(36, (x, y) => y <= 2 * x && x <= 3 * y && x + y <= 36 && !(y < 2 * x && x < 3 * y && x + y < 36));
const VFR = pts(12, (x, y) => x >= 1 && y >= 1 && x + y <= 11);
const VL = VFR.filter(([x, y]) => y >= 3 * x);
const VR = VFR.filter(([x, y]) => x >= 2 * y);
const VIN = VFR.filter(([x, y]) => y < 3 * x && x < 2 * y);
const VEDGE = pts(12, (x, y) => y <= 3 * x && x <= 2 * y && x + y <= 12 && !(y < 3 * x && x < 2 * y && x + y < 12));
const col = (list: Pt[], x: number) => list.filter((p) => p[0] === x);
const row = (list: Pt[], y: number) => list.filter((p) => p[1] === y);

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
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: 'rgba(255,255,255,0.93)', color, borderRadius: 14, padding: '0 12px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.25 }}>{children}</div>
  </A>
);
/** A maths row in the right panel. */
const Rw: React.FC<{ y: number; tex: string; s: number; o?: number; x?: number; size?: number; color?: string }> = ({ y, tex, s, o, x = 900, size = 62, color = C.ink }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>
  </A>
);
const Chip: React.FC<{ x: number; y: number; color: string; s: number; o?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, s, o, size = 48, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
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
      <text x={ex + 34} y={oy + 16} fontSize={44} fontWeight={800} stroke="none" textAnchor="middle">x</text>
      <text x={ox - 34} y={ey + 8} fontSize={44} fontWeight={800} stroke="none" textAnchor="middle">y</text>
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
const Hi: React.FC<{ g: G; a: Pt; b: Pt; color: string; s: number; o?: number; pad?: number }> = ({ g, a, b, color, s, o = NEVER, pad = 11 }) => {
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
    <span style={{ background: `rgba(123,97,255,${0.16 * p})`, borderRadius: 10, padding: '0 8px', whiteSpace: 'nowrap', display: 'inline-block', outline: p > 0.5 ? `3px solid ${FENCE}` : 'none' }}><Tex tex={tex} size={52} /></span>
  );
};
const QText: React.FC<{ variant?: boolean; lits?: number[]; marks?: number[]; size?: number }> = ({ variant, lits = [-9999, -9999, -9999], marks, size = 52 }) => {
  const e1 = variant ? 'y = 3x' : 'y = 2x';
  const e2 = variant ? 'x = 2y' : 'x = 3y';
  const e3 = variant ? 'x + y = 12' : 'x + y = 36';
  const m = marks ?? [-9999, -9999];
  const ic = marks ? <Mark on={m[0]}>integer coordinates</Mark> : <>integer coordinates</>;
  const si = marks ? <Mark on={m[1]}>strictly inside</Mark> : <>strictly inside</>;
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5, color: C.ink }}>
      How many points with {ic}{marks ? <br /> : ' '}lie {si} the triangle bounded by {variant ? '' : 'the lines '}
      {eq(e1, lits[0])}, {eq(e2, lits[1])}, and {eq(e3, lits[2])}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: number; size?: number }> = ({ x, y, start, lit = -1, size = 46 }) => {
  const f = useCurrentFrame();
  const items = ['234', '235', '252', '253', '270'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {items.map((c, i) => {
        const p = ease(f, start(i), 10);
        return (
          <div key={i} style={{ transform: `translateY(${(1 - p) * 20}px)`, opacity: p, background: i === lit ? C.violetSoft : C.card, border: `5px solid ${i === lit ? FENCE : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)'}}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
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
  const g = mk(582, 800, 28);
  const trees: Pt[] = [[8, 13], [12, 14], [14, 7], [10, 17], [17, 9], [6, 9]];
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
      <Tx x={1560} y={280} w={500} size={420} color={RED} s={t(1, 0.55)} weight={900}>?</Tx>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = mk(1270, 700, 14);
  const f = useCurrentFrame();
  const w = (a: number, b: number) => (f >= a && f < b ? 13 : 6);
  const lits = [t(0, 0.3), t(0, 0.55), t(0, 0.82)];
  return (
    <>
      <Stage>
        <Park g={g} c={CORN} s={-30} w={6} />
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={w(lits[0], lits[1])} />
        <Ln g={g} a={CORN[2]} b={CORN[0]} color={FENCE} w={w(lits[1], lits[2])} />
        <Ln g={g} a={CORN[1]} b={CORN[2]} color={FENCE} w={w(lits[2], t(1, 0))} />
      </Stage>
      <Card x={60} y={120} w={1130} h={330} s={-20}>
        <div style={{ padding: '26px 36px' }}><QText lits={lits} marks={[t(1, 0.55), t(1, 0.8)]} size={50} /></div>
      </Card>
      <ChoiceRow x={60} y={510} start={(i) => t(2, 0.05 + 0.17 * i)} size={46} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const [px, py] = g(5, 6);
  return (
    <>
      <Stage>
        <Axes g={g} n={36} s={-20} />
        <Park g={g} c={CORN} s={-30} />
        <Dts g={g} list={INS} r={4} fill={NEUT} />
        <Dts g={g} list={EDGE} r={4} fill={NEUT} />
        <Ln g={g} a={[5, 6]} b={[5, 0]} color={C.ink} w={3} dash s={t(0, 0.4)} />
        <Ln g={g} a={[5, 6]} b={[0, 6]} color={C.ink} w={3} dash s={t(0, 0.55)} />
        <Dts g={g} list={[[5, 6]]} r={9} fill={PARK} s={t(0, 0.1)} />
        <Ring g={g} p={[5, 6]} s={t(0, 0.1)} o={t(1, 0)} color={PARK} r={16} />
        <Dts g={g} list={EDGE} r={9} fill={RED} s={t(1, 0.2)} hollow />
        <Dts g={g} list={EDGE} r={4.5} fill="#fff" s={t(1, 0.2)} />
      </Stage>
      <Tg x={px + 120} y={py - 40} s={t(0, 0.2)}>(5, 6)</Tg>
      <Tg x={px} y={832} s={t(0, 0.55)} size={44}>5</Tg>
      <Tg x={100} y={py} s={t(0, 0.7)} size={44}>6</Tg>
      <Tg x={218} y={430} s={-20} color={FENCE} size={44}>y = 2x</Tg>
      <Tg x={500} y={745} s={-20} color={FENCE} size={44}>x = 3y</Tg>
      <Tg x={640} y={440} s={-20} color={FENCE} size={44}>x + y = 36</Tg>
      <Tx x={1380} y={330} w={900} size={60} s={t(0, 0.3)} o={t(1, 0)}>a grid dot:<br />whole-number x and y</Tx>
      <Tx x={1380} y={430} w={900} size={64} color={RED} s={t(1, 0.3)}>on a fence: not counted</Tx>
    </>
  );
};

// ============================== pause cards ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={110} w={1800} h={220} s={-20}><div style={{ padding: '14px 36px' }}><QText size={46} /></div></Card>
    <Countdown scene={scene} seconds={5} x={960} y={595} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={110} w={1800} h={220} s={-20}><div style={{ padding: '14px 36px' }}><QText variant size={46} /></div></Card>
    <Countdown scene={scene} seconds={5} x={960} y={595} tick={TICK} />
  </>
);

// ============================== sol1-big ==============================
const Big: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const f = useCurrentFrame();
  const s0 = t(3, 0.15);
  const span = t(3, 0.9) - s0;
  const cur = ci(Math.floor(((f - s0) / span) * 34) + 1, 1, 34);
  const cols = Array.from({ length: 34 }, (_, i) => i + 1);
  return (
    <>
      <Stage>
        <Axes g={g} n={36} />
        <Park g={g} c={CORN} w={4} fo={0.08} />
        <Poly pts={[g(0, 0), g(36, 0), g(0, 36)]} progress={ease(f, t(0, 0.3), 24)} color="#9aa3ad" width={5} dashed />
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={12} s={t(1, 0.1)} o={t(2, 0)} />
        <Ln g={g} a={CORN[0]} b={CORN[2]} color={FENCE} w={12} s={t(1, 0.2)} o={t(2, 0)} />
        <Ln g={g} a={[36, 0]} b={[0, 36]} color={FENCE} w={12} s={t(2, 0.1)} o={t(3, 0)} />
        <Dts g={g} list={FR} r={5} fill={NEUT} s={t(2, 0.45)} st={0.03} />
        {cols.map((x) => <Dts key={x} g={g} list={col(FR, x)} r={6} fill={PARK} s={s0 + ((x - 1) / 34) * span} />)}
      </Stage>
      {f >= s0 && f < t(4, 0) && <Tg x={g(cur, 0)[0]} y={g(0, 35 - cur)[1] - 40} size={48} color={PARK}>{35 - cur}</Tg>}
      <Rw y={230} tex="x \ge 1,\ y \ge 1" s={t(1, 0.5)} />
      <Rw y={360} tex="x + y < 36 \Rightarrow x + y \le 35" s={t(2, 0.55)} size={58} />
      <Rw y={520} tex="1 + 2 + \cdots + 34 = \dfrac{34 \times 35}{2} = 595" s={t(4, 0.45)} size={50} />
      <Tx x={1380} y={680} w={700} size={56} color={PARK} s={t(4, 0.7)}>friendly dots</Tx>
    </>
  );
};

// ============================== sol1-left / right ==============================
const BaseDots: React.FC<{ g: G }> = ({ g }) => (
  <>
    <Axes g={g} n={36} />
    <Park g={g} c={CORN} w={3} fo={0.05} op={0.7} />
    <Poly pts={[g(0, 0), g(36, 0), g(0, 36)]} color="#9aa3ad" width={4} dashed />
    <Dts g={g} list={FR} r={5} fill={NEUT} />
  </>
);
const Left: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  return (
    <>
      <Stage>
        <BaseDots g={g} />
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={9} s={t(0, 0.2)} o={t(1, 0)} />
        <Dts g={g} list={LEFT} r={6} fill={BLUE} s={t(0, 0.45)} st={0.1} />
        <Hi g={g} a={[1, 2]} b={[1, 34]} color={BLUE} s={t(1, 0.15)} />
        <Hi g={g} a={[2, 4]} b={[2, 33]} color={BLUE} s={t(1, 0.62)} />
        <Step a={g(1, 2)} b={g(2, 4)} label="+2" color={RED} opacity={ease(useCurrentFrame(), t(2, 0.25), 10)} dx={80} dy={42} />
        <Step a={g(1, 34)} b={g(2, 33)} label="−1" color={RED} opacity={ease(useCurrentFrame(), t(2, 0.5), 10)} dx={48} dy={-34} />
      </Stage>
      <Tg x={105} y={g(1, 2)[1]} s={t(1, 0.2)} size={48} color={BLUE}>2</Tg>
      <Tg x={105} y={g(1, 34)[1] + 20} s={t(1, 0.3)} size={48} color={BLUE}>34</Tg>
      <Tg x={262} y={g(2, 4)[1]} s={t(1, 0.66)} size={48} color={BLUE}>4</Tg>
      <Tg x={g(2, 33)[0] + 62} y={g(2, 33)[1] - 4} s={t(1, 0.75)} size={48} color={BLUE}>33</Tg>
      <Rw y={200} tex="34 - 2 + 1 = 33" s={t(1, 0.3)} o={t(2, 0)} color={BLUE} />
      <Rw y={320} tex="33 - 4 + 1 = 30" s={t(1, 0.7)} o={t(2, 0)} color={BLUE} />
      <Rw y={200} tex="\text{bottom: } +2" s={t(2, 0.3)} o={t(3, 0)} size={60} color={RED} />
      <Rw y={320} tex="\text{top: } -1" s={t(2, 0.55)} o={t(3, 0)} size={60} color={RED} />
      <Rw y={440} tex="\text{so } -3 \text{ dots}" s={t(2, 0.8)} o={t(3, 0)} size={60} color={RED} />
      <Rw y={200} tex="33 + 30 + 27 + \cdots + 3" s={t(3, 0.1)} o={t(4, 0)} color={BLUE} />
      <Chip x={1380} y={330} color={BLUE} s={t(3, 0.4)} o={t(4, 0)}>11 columns</Chip>
      <Tx x={1380} y={450} w={800} size={54} color={C.muted} s={t(3, 0.7)} o={t(4, 0)}>column 12: y from 24 to 23, none</Tx>
      <Rw y={200} tex="3 \times (1 + 2 + \cdots + 11)" s={t(4, 0.3)} size={58} color={BLUE} />
      <Rw y={320} tex="= 3 \times 66 = 198" s={t(4, 0.6)} size={58} color={BLUE} />
    </>
  );
};
const Right: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <BaseDots g={g} />
        <Ln g={g} a={CORN[2]} b={CORN[0]} color={FENCE} w={9} s={t(0, 0.2)} o={t(1, 0)} />
        <Dts g={g} list={RIGHT} r={6} fill={ORG} s={t(0, 0.45)} st={0.1} />
        <Hi g={g} a={[3, 1]} b={[34, 1]} color={ORG} s={t(1, 0.15)} />
        <Hi g={g} a={[6, 2]} b={[33, 2]} color={ORG} s={t(1, 0.62)} />
        <Step a={g(3, 1)} b={g(6, 2)} label="+3" color={RED} opacity={ease(f, t(2, 0.25), 10)} dx={-60} dy={-60} />
        <Step a={g(34, 1)} b={g(33, 2)} label="−1" color={RED} opacity={ease(f, t(2, 0.5), 10)} dx={46} dy={-30} />
      </Stage>
      <Tg x={g(3, 1)[0]} y={832} s={t(1, 0.2)} size={44} color={ORG}>3</Tg>
      <Tg x={g(34, 1)[0]} y={832} s={t(1, 0.3)} size={44} color={ORG}>34</Tg>
      <Tg x={g(6, 2)[0] - 8} y={g(6, 2)[1] - 52} s={t(1, 0.66)} size={44} color={ORG}>6</Tg>
      <Tg x={g(33, 2)[0] + 8} y={g(33, 2)[1] - 52} s={t(1, 0.75)} size={44} color={ORG}>33</Tg>
      <Rw y={200} tex="34 - 3 + 1 = 32" s={t(1, 0.3)} o={t(2, 0)} color={ORG} />
      <Rw y={320} tex="33 - 6 + 1 = 28" s={t(1, 0.7)} o={t(2, 0)} color={ORG} />
      <Rw y={200} tex="\text{left end: } +3" s={t(2, 0.3)} o={t(3, 0)} size={60} color={RED} />
      <Rw y={320} tex="\text{right end: } -1" s={t(2, 0.55)} o={t(3, 0)} size={60} color={RED} />
      <Rw y={440} tex="\text{so } -4 \text{ dots}" s={t(2, 0.8)} o={t(3, 0)} size={60} color={RED} />
      <Rw y={200} tex="32 + 28 + 24 + \cdots + 4" s={t(3, 0.1)} o={t(4, 0)} color={ORG} />
      <Chip x={1380} y={330} color={ORG} s={t(3, 0.4)} o={t(4, 0)}>8 rows</Chip>
      <Tx x={1380} y={450} w={800} size={54} color={C.muted} s={t(3, 0.7)} o={t(4, 0)}>row 9: x from 27 to 26, none</Tx>
      <Rw y={200} tex="4 \times (1 + 2 + \cdots + 8)" s={t(4, 0.3)} size={58} color={ORG} />
      <Rw y={320} tex="= 4 \times 36 = 144" s={t(4, 0.6)} size={58} color={ORG} />
    </>
  );
};

// ============================== sol1-answer ==============================
const AnswerS: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  return (
    <>
      <Stage>
        <Axes g={g} n={36} />
        <Park g={g} c={CORN} w={3} fo={0.05} op={0.7} />
        <Poly pts={[g(0, 0), g(36, 0), g(0, 36)]} color="#9aa3ad" width={4} dashed />
        <Dts g={g} list={INS} r={5.5} fill={NEUT} />
        <Dts g={g} list={INS} r={6} fill={PARK} s={t(2, 0.1)} />
        <Slide s={t(1, 0.15)} dx={-120} dy={0}><Dts g={g} list={LEFT} r={6} fill={BLUE} /></Slide>
        <Slide s={t(1, 0.15)} dx={0} dy={40}><Dts g={g} list={RIGHT} r={6} fill={ORG} /></Slide>
        <Ln g={g} a={[0, 0]} b={[18, 18]} color="#9aa3ad" w={4} dash s={t(0, 0.3)} o={t(1, 0.1)} />
      </Stage>
      <Tg x={g(5, 29)[0]} y={g(5, 29)[1]} s={t(0, 0.35)} o={t(1, 0.1)} color={BLUE} size={54}>y {'>'} x</Tg>
      <Tg x={g(24, 5)[0]} y={g(24, 5)[1] - 6} s={t(0, 0.6)} o={t(1, 0.1)} color={ORG} size={54}>x {'>'} y</Tg>
      <Rw y={230} tex="595 - 198 - 144 = \,?" s={t(1, 0.3)} o={t(2, 0.1)} />
      <Rw y={230} tex="595 - 198 - 144 = 253" s={t(2, 0.12)} />
      <Answer x={1380} y={560} value="253" start={t(2, 0.8)} chime={CHIME} />
      <Chip x={1380} y={720} color={C.green} s={t(2, 0.8)} size={54}>D) 253</Chip>
    </>
  );
};

// ============================== sol2-corners ==============================
const Corners: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  return (
    <>
      <Stage>
        <Axes g={g} n={36} />
        <Park g={g} c={CORN} w={6} />
        <Dts g={g} list={INS} r={3.5} fill={NEUT} op={0.5} />
        <Dts g={g} list={EDGE} r={3.5} fill={NEUT} op={0.5} />
        {CORN.map((p, i) => <Ring key={i} g={g} p={p} s={t(0, 0.3 + 0.15 * i)} o={t(1, 0)} color={FENCE} r={18} />)}
        <Dts g={g} list={CORN} r={9} fill={FENCE} s={t(0, 0.3)} />
      </Stage>
      <Tg x={g(12, 24)[0] + 120} y={g(12, 24)[1] - 30} s={t(0, 0.35)} o={t(1, 0.35)} color={FENCE} size={64}>?</Tg>
      <Tg x={g(27, 9)[0] + 70} y={g(27, 9)[1] - 10} s={t(0, 0.5)} o={t(2, 0.35)} color={FENCE} size={64}>?</Tg>
      <Tg x={110} y={832} s={t(0, 0.65)} o={t(3, 0.2)} color={FENCE} size={64}>?</Tg>
      <Rw x={960} y={190} tex="x + 2x = 36" s={t(1, 0.2)} size={58} />
      <Rw x={960} y={285} tex="3x = 36" s={t(1, 0.45)} size={58} />
      <Rw x={960} y={380} tex="x = 12,\ y = 24" s={t(1, 0.7)} size={58} />
      <Tg x={g(12, 24)[0] + 120} y={g(12, 24)[1] - 30} s={t(1, 0.72)} color={FENCE}>(12, 24)</Tg>
      <Rw x={960} y={510} tex="3y + y = 36" s={t(2, 0.2)} size={58} />
      <Rw x={960} y={605} tex="4y = 36" s={t(2, 0.45)} size={58} />
      <Rw x={960} y={700} tex="y = 9,\ x = 27" s={t(2, 0.7)} size={58} />
      <Tg x={g(27, 9)[0] + 105} y={g(27, 9)[1] - 10} s={t(2, 0.72)} color={FENCE}>(27, 9)</Tg>
      <Tg x={105} y={832} s={t(3, 0.1)} color={FENCE}>(0, 0)</Tg>
      <Icon x={g(12, 24)[0] + 255} y={g(12, 24)[1] - 30} s={t(3, 0.35)} d={52} />
      <Icon x={g(27, 9)[0] + 240} y={g(27, 9)[1] - 10} s={t(3, 0.5)} d={52} />
      <Icon x={225} y={832} s={t(3, 0.65)} d={52} />
    </>
  );
};

// ============================== sol2-area ==============================
const Area: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const f = useCurrentFrame();
  const big: Pt[] = [[0, 0], [36, 0], [0, 36]];
  return (
    <>
      <Stage>
        <Axes g={g} n={36} />
        <Poly pts={big.map((p) => g(p[0], p[1]))} progress={ease(f, t(0, 0.1), 20)} color="#9aa3ad" width={5} fill="#9aa3ad" fillOpacity={0.14} />
        <Poly pts={[g(0, 0), g(0, 36), g(12, 24)]} progress={ease(f, t(1, 0.1), 20)} color={BLUE} width={5} fill={BLUE} fillOpacity={0.3} />
        <Poly pts={[g(0, 0), g(36, 0), g(27, 9)]} progress={ease(f, t(2, 0.1), 20)} color={ORG} width={5} fill={ORG} fillOpacity={0.3} />
        <Poly pts={CORN.map((p) => g(p[0], p[1]))} progress={ease(f, t(3, 0.3), 20)} color={FENCE} width={6} fill={PARK} fillOpacity={0.4} />
        <Ln g={g} a={[0, 0]} b={[0, 36]} color={BLUE} w={11} s={t(1, 0.15)} o={t(2, 0)} />
        <Ln g={g} a={[0, 24]} b={[12, 24]} color={C.ink} w={4} dash s={t(1, 0.45)} />
        <Ln g={g} a={[0, 0]} b={[36, 0]} color={ORG} w={11} s={t(2, 0.15)} o={t(3, 0)} />
        <Ln g={g} a={[27, 0]} b={[27, 9]} color={C.ink} w={4} dash s={t(2, 0.45)} />
      </Stage>
      <Tg x={100} y={476} s={t(0, 0.4)} size={52}>36</Tg>
      <Tg x={474} y={826} s={t(0, 0.5)} size={46}>36</Tg>
      <Tg x={g(6, 24)[0]} y={g(6, 24)[1] - 40} s={t(1, 0.5)} color={BLUE} size={52}>12</Tg>
      <Tg x={g(27, 4.5)[0] + 44} y={g(27, 4.5)[1]} s={t(2, 0.5)} color={ORG} size={52}>9</Tg>
      <Tg x={g(14, 12)[0]} y={g(14, 12)[1]} s={t(3, 0.55)} color={C.green} size={54}>area 270</Tg>
      <Rw y={130} tex="\dfrac{36 \times 36}{2} = 648" s={t(0, 0.55)} size={56} />
      <Rw y={310} tex="\dfrac{36 \times 12}{2} = 216" s={t(1, 0.6)} color={BLUE} size={56} />
      <Rw y={490} tex="\dfrac{36 \times 9}{2} = 162" s={t(2, 0.6)} color={ORG} size={56} />
      <Rw y={700} tex="648 - 216 - 162 = 270" s={t(3, 0.2)} color={C.green} size={56} />
    </>
  );
};

// ============================== sol2-edge ==============================
const FA: Pt[] = Array.from({ length: 13 }, (_, k) => [k, 2 * k]);
const FB: Pt[] = Array.from({ length: 16 }, (_, j) => [12 + j, 24 - j]);
const FC: Pt[] = Array.from({ length: 10 }, (_, i) => [27 - 3 * i, 9 - i]);
const Stair: React.FC<{ x: number; y: number; dx: number; dy: number; s: number; o?: number; label: string; fall?: boolean }> = ({ x, y, dx, dy, s, o, label, fall }) => {
  const U = 64;
  return (
    <A s={s} o={o}>
      <svg style={{ position: 'absolute', left: x, top: y }} width={420} height={260} viewBox="0 0 420 260" overflow="visible">
        <path d={fall ? `M 20 20 L ${20 + dx * U} 20 L ${20 + dx * U} ${20 + dy * U}` : `M 20 ${20 + dy * U} L ${20 + dx * U} ${20 + dy * U} L ${20 + dx * U} 20`} fill="none" stroke={FENCE} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={20} cy={fall ? 20 : 20 + dy * U} r={10} fill={FENCE} />
        <circle cx={20 + dx * U} cy={fall ? 20 + dy * U : 20} r={10} fill={FENCE} />
        <text x={210} y={20 + dy * U + 62} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle">{label}</text>
      </svg>
    </A>
  );
};
const Edge: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const f = useCurrentFrame();
  const leg = (path: Pt[], line: number) => {
    const a = t(line, 0.05);
    const b = t(line, 0.8);
    const n = path.length - 1;
    const hop = Math.round(ease(f, a, b - a) * n);
    return { hop, shown: f >= a ? path.slice(0, hop + 1) : [], cur: path[hop], on: f >= a && f < t(line + 1, 0) };
  };
  const legs = [leg(FA, 0), leg(FB, 1), leg(FC, 2)];
  return (
    <>
      <Stage>
        <Axes g={g} n={36} />
        <Park g={g} c={CORN} w={5} />
        <Dts g={g} list={EDGE} r={4} fill={NEUT} op={0.6} />
        {legs.map((l, i) => <Dts key={i} g={g} list={l.shown} r={7} fill={FENCE} />)}
        {legs.map((l, i) => {
          if (!l.on || f > t(i, 0.85) + 20) return null;
          const [cx, cy] = g(l.cur[0], l.cur[1]);
          return <circle key={i} cx={cx} cy={cy} r={13} fill={ORG} stroke="#fff" strokeWidth={3} />;
        })}
      </Stage>
      <Tg x={g(6, 12)[0] - 70} y={g(6, 12)[1] - 40} s={t(0, 0.85)} color={FENCE} size={54}>12</Tg>
      <Tg x={g(19.5, 16.5)[0] + 70} y={g(19.5, 16.5)[1] - 20} s={t(1, 0.85)} color={FENCE} size={54}>15</Tg>
      <Tg x={g(13.5, 4.5)[0]} y={g(13.5, 4.5)[1] + 60} s={t(2, 0.85)} color={FENCE} size={54}>9</Tg>
      <Stair x={1000} y={210} dx={1} dy={2} s={t(0, 0.1)} o={t(1, 0)} label="1 across, 2 up" />
      <Stair x={1000} y={210} dx={1} dy={1} fall s={t(1, 0.1)} o={t(2, 0)} label="1 across, 1 down" />
      <Stair x={1000} y={210} dx={3} dy={1} s={t(2, 0.1)} o={t(3, 0)} label="3 left, 1 down" />
      <Rw y={470} tex="12 + 15 + 9 = 36" s={t(3, 0.45)} color={FENCE} />
      <Tx x={1380} y={600} w={700} size={56} color={FENCE} s={t(3, 0.6)}>edge dots</Tx>
    </>
  );
};

// ============================== sol2-pick ==============================
const Pick: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  return (
    <>
      <Stage>
        <Axes g={g} n={36} />
        <Park g={g} c={CORN} w={5} />
        <Dts g={g} list={INS} r={5} fill={PARK} />
        <Dts g={g} list={EDGE} r={6} fill={FENCE} />
      </Stage>
      <Rw y={200} tex="\text{inside} = \text{area} - \dfrac{\text{edge}}{2} + 1" s={t(0, 0.35)} o={t(2, 0)} size={58} />
      <Chip x={1380} y={372} color={FENCE} s={t(0, 0.65)} o={t(2, 0)} size={46}>corners on grid dots</Chip>
      <Rw y={450} tex="\dfrac{36}{2} = 18" s={t(1, 0.1)} o={t(2, 0)} size={58} />
      <Rw y={610} tex="270 - 18 = 252" s={t(1, 0.3)} o={t(2, 0)} size={58} />
      <Rw y={730} tex="252 + 1 = 253" s={t(1, 0.76)} o={t(2, 0)} size={58} color={C.green} />
      <Icon x={1640} y={750} s={t(1, 0.98)} o={t(2, 0)} />
      <Sequence from={t(1, 0.98)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Card x={900} y={190} w={960} h={250} s={t(2, 0.2)} color={FENCE}>
        <div style={{ padding: '24px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>Corners on dots:<br /><span style={{ color: FENCE }}>Pick's theorem</span></div>
      </Card>
      <Card x={900} y={500} w={960} h={250} s={t(2, 0.55)} color={ORG}>
        <div style={{ padding: '24px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>Corner off the dots:<br /><span style={{ color: ORG }}>slice and count</span></div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const UnitSquare: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o }) => (
  <A s={s} o={o}>
    <svg style={{ position: 'absolute', left: x, top: y }} width={420} height={300} viewBox="0 0 420 300">
      <rect x={90} y={50} width={120} height={120} fill={BLUE} fillOpacity={0.3} stroke={BLUE} strokeWidth={5} />
      {[90, 210].flatMap((px) => [50, 170].map((py) => <circle key={`${px}${py}`} cx={px} cy={py} r={11} fill={C.ink} />))}
      <circle cx={330} cy={110} r={11} fill={C.ink} />
      <text x={150} y={110} fontSize={36} fontWeight={800} fill={BLUE} textAnchor="middle" dominantBaseline="middle">1</text>
      <text x={210} y={250} fontSize={44} fontWeight={800} fill={C.ink} textAnchor="middle">a square is not a dot</text>
    </svg>
  </A>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const lit = f < t(1, 0) ? 4 : f < t(2, 0) ? 2 : f < t(3, 0) ? 1 : 0;
  return (
    <>
      <ChoiceRow x={330} y={125} start={() => -20} lit={lit} size={52} />
      <Rw x={640} y={340} tex="\text{area} = 270" s={t(0, 0.3)} o={t(1, 0)} color={RED} size={80} />
      <UnitSquare x={760} y={500} s={t(0, 0.5)} o={t(1, 0)} />
      <Rw x={560} y={340} tex="270 - 18 = 252" s={t(1, 0.3)} o={t(2, 0)} color={RED} size={80} />
      <A s={t(1, 0.55)} o={t(2, 0)}>
        <div style={{ position: 'absolute', left: 760, top: 520, border: `5px dashed ${RED}`, borderRadius: 18, padding: '4px 30px' }}><Tex tex="+\ 1" size={80} color={RED} /></div>
      </A>
      <Tx x={960} y={680} w={900} size={52} color={RED} s={t(1, 0.6)} o={t(2, 0)}>the + 1 is missing</Tx>
      <Rw x={480} y={340} tex="270 - 36 + 1 = 235" s={t(2, 0.3)} o={t(3, 0)} color={RED} size={80} />
      <Tx x={960} y={560} w={900} size={56} color={RED} s={t(2, 0.55)} o={t(3, 0)}>36, not 18</Tx>
      <Rw x={560} y={340} tex="270 - 36 = 234" s={t(3, 0.25)} color={RED} size={80} />
      <Tx x={960} y={520} w={1200} size={54} color={RED} s={t(3, 0.45)}>slip 1: all 36 edge dots, not 18</Tx>
      <Tx x={960} y={610} w={1200} size={54} color={RED} s={t(3, 0.65)}>slip 2: no + 1</Tx>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = mk(1180, 800, 52);
  return (
    <>
      <Stage>
        <Park g={g} c={VCORN} s={t(1, 0.3)} w={8} />
      </Stage>
      <Card x={60} y={130} w={1060} h={380} s={-20}><div style={{ padding: '30px 40px' }}><QText variant size={50} /></div></Card>
    </>
  );
};

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = VK;
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Axes g={g} n={12} />
        <Park g={g} c={VCORN} w={5} fo={0.08} />
        <Poly pts={[g(0, 0), g(12, 0), g(0, 12)]} progress={ease(f, t(0, 0.2), 20)} color="#9aa3ad" width={4} dashed />
        <Dts g={g} list={VFR} r={9} fill={NEUT} s={t(0, 0.3)} st={0.5} o={t(3, 0.3)} />
        <Dts g={g} list={VIN} r={9} fill={NEUT} s={t(3, 0.3)} />
        <Dts g={g} list={VL} r={10} fill={BLUE} s={t(1, 0.3)} o={t(3, 0.3)} />
        <Dts g={g} list={VR} r={10} fill={ORG} s={t(2, 0.3)} o={t(3, 0.3)} />
        <Slide s={t(3, 0.3)} dx={-80} dy={0}><Dts g={g} list={VL} r={10} fill={BLUE} s={t(1, 0.3)} /></Slide>
        <Slide s={t(3, 0.3)} dx={0} dy={40}><Dts g={g} list={VR} r={10} fill={ORG} s={t(2, 0.3)} /></Slide>
        <Dts g={g} list={VIN} r={10} fill={PARK} s={t(4, 0.1)} />
        <Dts g={g} list={VEDGE} r={9} fill={FENCE} s={t(5, 0.3)} />
        <Hi g={g} a={[1, 3]} b={[1, 10]} color={BLUE} s={t(1, 0.35)} o={t(3, 0.3)} pad={14} />
        <Hi g={g} a={[2, 6]} b={[2, 9]} color={BLUE} s={t(1, 0.6)} o={t(3, 0.3)} pad={14} />
        <Hi g={g} a={[2, 1]} b={[10, 1]} color={ORG} s={t(2, 0.15)} o={t(3, 0.3)} pad={14} />
        <Hi g={g} a={[4, 2]} b={[9, 2]} color={ORG} s={t(2, 0.4)} o={t(3, 0.3)} pad={14} />
        <Hi g={g} a={[6, 3]} b={[8, 3]} color={ORG} s={t(2, 0.65)} o={t(3, 0.3)} pad={14} />
      </Stage>
      <Rw y={200} tex="10 + 9 + \cdots + 1 = 55" s={t(0, 0.6)} o={t(5, 0)} size={58} />
      <Rw y={310} tex="8 + 4 = 12" s={t(1, 0.7)} o={t(5, 0)} color={BLUE} size={58} />
      <Rw y={420} tex="9 + 6 + 3 = 18" s={t(2, 0.75)} o={t(5, 0)} color={ORG} size={58} />
      <Rw y={540} tex="55 - 12 - 18 = \,?" s={t(3, 0.2)} o={t(4, 0.1)} size={58} />
      <Rw y={540} tex="55 - 12 - 18 = 25" s={t(4, 0.12)} o={t(5, 0)} size={58} color={C.green} />
      <Answer x={1560} y={720} value="25" start={t(4, 0.85)} chime={CHIME} />
      <Tg x={g(0, 0)[0] - 10} y={g(0, 0)[1] + 38} s={t(5, 0.1)} color={FENCE} size={44}>(0, 0)</Tg>
      <Tg x={g(3, 9)[0] - 100} y={g(3, 9)[1] - 10} s={t(5, 0.1)} color={FENCE} size={44}>(3, 9)</Tg>
      <Tg x={g(8, 4)[0] + 95} y={g(8, 4)[1] - 12} s={t(5, 0.1)} color={FENCE} size={44}>(8, 4)</Tg>
      <Rw y={200} tex="\text{area} = 72 - 18 - 24 = 30" s={t(5, 0.2)} size={56} />
      <Rw y={310} tex="3 + 5 + 4 = 12\ \text{edge dots}" s={t(5, 0.5)} size={56} color={FENCE} />
      <Rw y={420} tex="30 - 6 + 1 = 25" s={t(5, 0.75)} size={56} color={C.green} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  return (
    <>
      <Stage>
        <Axes g={g} n={36} />
        <Park g={g} c={CORN} w={5} fo={0.1} />
        <Poly pts={[g(0, 0), g(36, 0), g(0, 36)]} color="#9aa3ad" width={4} dashed opacity={1} />
        <Dts g={g} list={INS} r={6} fill={PARK} />
        <Slide s={t(0, 0.5)} dx={-120} dy={0}><Dts g={g} list={LEFT} r={6} fill={BLUE} /></Slide>
        <Slide s={t(0, 0.5)} dx={0} dy={40}><Dts g={g} list={RIGHT} r={6} fill={ORG} /></Slide>
      </Stage>
      <Rw y={260} tex="\text{inside} = \text{area} - \dfrac{\text{edge}}{2} + 1" s={t(1, 0.3)} size={58} />
      <Chip x={1380} y={450} color={FENCE} s={t(1, 0.6)} size={46}>corners on grid dots</Chip>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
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
  'sol1-right': Right,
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => {
  const g = mk(30, 520, 20);
  const P = CORN.map((p) => g(p[0], p[1]));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Plant them', <span key="a" style={{ color: RED }}>all?</span>]}>
      <svg width={600} height={560} viewBox="0 0 600 560">
        <path d={`M ${P.map((p) => p.join(' ')).join(' L ')} Z`} fill={PARK} fillOpacity={0.18} stroke={FENCE} strokeWidth={14} strokeLinejoin="round" />
        {INS.filter(([x, y]) => x % 2 === 0 && y % 2 === 0).map(([x, y], i) => /* every 4th tree: all of them would be the answer */ <circle key={i} cx={g(x, y)[0]} cy={g(x, y)[1]} r={8} fill={PARK} />)}
      </svg>
    </ThumbFrame>
  );
};
