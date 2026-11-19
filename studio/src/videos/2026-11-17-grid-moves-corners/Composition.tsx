import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import {
  B, BL, BR, CC, CORNERS, Card, Cell, Chime, Choices, Diag, Domino, EDGES, ERR, GEO, GREENS, GRN, Grid, L, OK, Plus, R, SLUG, Say, Svg, T, TICK, TL, TR, Tag, VIO, Vis, ccenter, cpos, st,
  type ChipMark, type Geo,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const X0 = 860; // right panel
const NEVER = 1e9;
const G_ = '#21c45d';
const green = (s: string) => String.raw`\textcolor{#21c45d}{${s}}`;

type V = number | '?' | undefined;
const cv = (v: V): Cell => (v === '?' ? { unk: true } : v === undefined ? {} : { v });
/** Puzzle state: corners 1,2,3,4 clockwise from the top left, center 7, edges unknown. */
const PUZ: V[] = [1, '?', 2, '?', 7, '?', 4, '?', 3];
const puz = (): Cell[] => PUZ.map(cv);

/** One labelled equation row on the right panel. */
const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; label?: string; lc?: string; tex: string; size?: number; extra?: React.ReactNode }> = ({ x = X0, y, start, end, label, lc = C.ink, tex, size = 56, extra }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      {label && <div style={{ fontSize: 48, fontWeight: 800, color: lc }}>{label}</div>}
      <Tex tex={tex} size={size} />
      {extra}
    </div>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; m?: number[] }> = ({ x, y, w, size, start, m = [] }) => {
  const k = (i: number) => m[i] ?? NEVER;
  return (
    <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      A <Mark on={k(0)}>3 × 3 grid</Mark> has <Mark on={k(1)}>0 in every square</Mark>. A move <Mark on={k(2)}>adds 1 to each of two squares that share a side</Mark>. After some moves, the four corner squares show <Mark on={k(3)}>1, 2, 3, 4</Mark> and the center square shows <Mark on={k(4)}>7</Mark>. What is the <Mark on={k(5)}>sum of the other four squares</Mark>?
    </Card>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    Same grid and moves, starting from all 0s. The corners show 2, 3, 5, 6, and the four edge squares add up to 30. What number is in the center?
  </Card>
);

const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    {children}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1690px 470px' }}>
      <Countdown scene={scene} seconds={5} x={1690} y={470} tick={TICK} />
    </div>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Lf = scene.lines[0].frames;
  const order = [TL, TR, BR, BL, CC];
  const cells = puz();
  order.forEach((ci, k) => {
    const s = Lf * (0.1 + k * 0.08);
    if (f >= s && f < s + 14) cells[ci] = { ...cells[ci], ring: GRN };
  });
  const lock = Lf * 0.55;
  if (f >= lock) EDGES.forEach((ci) => (cells[ci] = { ...cells[ci], ring: C.ink }));
  return (
    <Bg>
      <Grid cells={cells} />
      <Card x={X0} y={330} w={900} start={Math.round(lock)} style={{ display: 'flex', justifyContent: 'center' }}>
        <span style={{ fontSize: 66, fontWeight: 900 }}>? + ? + ? + ? = total</span>
      </Card>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const target = [1, 0, 2, 0, 7, 0, 4, 0, 3];
  const fillAt = (ci: number) => [a(2, 0.2), a(2, 0.32), a(2, 0.44), a(2, 0.56)][[TL, TR, BR, BL].indexOf(ci)];
  const zero = a(0, 0.55);
  const demoOn = a(1, 0.3);
  const demoOff = a(1, 0.8);
  const cells: Cell[] = Array.from({ length: 9 }, (_, i) => {
    let v: V = PUZ[i];
    if (i === CC) return cv(st<V>(f, 7, [[zero, 0], [a(2, 0.8), 7]]));
    if (CORNERS.includes(i)) {
      const keys: [number, V][] = [[zero, 0]];
      if (i === TL) keys.push([demoOn, 1], [demoOff, 0]);
      keys.push([fillAt(i), target[i]]);
      v = st<V>(f, PUZ[i], keys);
    } else {
      const keys: [number, V][] = [[zero, 0]];
      if (i === T) keys.push([demoOn, 1], [demoOff, 0]);
      keys.push([a(2, 0.85), '?']);
      v = st<V>(f, '?', keys);
    }
    return cv(v);
  });
  const dom = ease(f, demoOn - 4, 8) * (1 - ease(f, demoOff, 8));
  const items = [a(3, 0.5), a(3, 0.6), a(3, 0.7), a(3, 0.8), a(3, 0.9)];
  return (
    <Bg>
      <Grid cells={cells} />
      <Domino a={TL} b={T} o={dom} />
      <QCard x={X0} y={170} w={1000} size={48} start={4} m={[a(0, 0.3), a(0, 0.62), a(1, 0.25), a(2, 0.3), a(2, 0.75), a(3, 0.1)]} />
      <Choices x={X0} y={640} start={(i) => items[i]} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cells = puz();
  if (f >= a(1, 0.25)) EDGES.forEach((ci, k) => (cells[ci] = { ...cells[ci], ring: C.ink, label: f >= a(1, 0.25 + k * 0.12) ? 'edge' : undefined }));
  const l1end = a(1, 0);
  return (
    <Bg>
      <Grid cells={cells} />
      <Vis b={l1end}>
        <Domino a={CC} b={R} o={ease(f, a(0, 0.2), 10)} />
        <Plus i={CC} start={a(0, 0.3)} />
        <Plus i={R} start={a(0, 0.3)} />
        <Tag x={X0} y={260} start={a(0, 0.35)} color={GRN} size={48}>2 squares side by side: +1 each</Tag>
        <Diag a={TL} b={CC} start={a(0, 0.65)} />
        <Tag x={X0} y={370} start={a(0, 0.7)} color={ERR} size={48}>touching at a corner: not a move</Tag>
      </Vis>
      <Say x={X0} y={260} start={a(1, 0.5)} size={64} weight={900}>4 edge squares</Say>
      <Card x={X0} y={380} w={800} start={a(2, 0.3)} color={GRN} style={{ display: 'flex', justifyContent: 'center' }}>
        <span style={{ fontSize: 66, fontWeight: 900 }}>edge total = ?</span>
      </Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Pause scene={scene}>
      <Grid cells={puz()} />
      <QCard x={830} y={150} w={660} size={44} start={0} />
      <Choices x={830} y={750} start={() => 0} />
    </Pause>
  </Bg>
);

// ---------- example ----------
const Example: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  // move keyframes
  const m1 = [a(2, 0.4)];
  const m2 = [a(3, 0.35), a(3, 0.65)];
  const m3 = [0.12, 0.24, 0.36].map((t) => a(4, t));
  const m4 = [0.5, 0.6, 0.7, 0.8].map((t) => a(4, t));
  const m5 = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82].map((t) => a(5, t));
  const cnt = (ks: number[]) => ks.filter((k) => f >= k).length;
  const vals: number[] = [
    cnt(m1), // TL
    cnt(m1) + cnt(m2), // T
    cnt(m2), // TR
    0, // L
    cnt(m5), // C
    0, // R
    cnt(m4), // BL
    cnt(m3) + cnt(m4) + cnt(m5), // B
    cnt(m3), // BR
  ];
  const goals = [1, undefined, 2, undefined, 7, undefined, 4, undefined, 3];
  const gAt = [a(1, 0.2), 0, a(1, 0.4), 0, a(1, 0.9), 0, a(1, 0.8), 0, a(1, 0.6)];
  const cells: Cell[] = vals.map((v, i) => ({ v, goal: goals[i] !== undefined && f >= gAt[i] ? goals[i] : undefined }));
  // pulses
  if (f >= a(6, 0.2) && f < a(7, 0)) [L, R].forEach((ci) => (cells[ci] = { ...cells[ci], ring: C.amber }));
  if (f >= a(7, 0.15) && f < a(7, 0.5)) cells[T] = { ...cells[T], ring: GRN };
  if (f >= a(7, 0.55)) cells[B] = { ...cells[B], ring: GRN };
  const doms: { a: number; b: number; ks: number[] }[] = [
    { a: TL, b: T, ks: m1 },
    { a: TR, b: T, ks: m2 },
    { a: BR, b: B, ks: m3 },
    { a: BL, b: B, ks: m4 },
    { a: CC, b: B, ks: m5 },
  ];
  let active = -1;
  doms.forEach((d, i) => {
    if (f >= d.ks[0] - 6) active = i;
  });
  const fadeAll = 1 - ease(f, a(6, 0), 10);
  const log = [
    ['top left + top: 1 move', a(2, 0.35)],
    ['top right + top: 2 moves', a(3, 0.3)],
    ['bottom right + bottom: 3 moves', a(4, 0.1)],
    ['bottom left + bottom: 4 moves', a(4, 0.5)],
    ['center + bottom: 7 moves', a(5, 0.08)],
  ] as [string, number][];
  const arrow = (x1: number, y1: number, x2: number, y2: number, s: number) => {
    const p = ease(f, s, 14);
    const hx = x1 + (x2 - x1) * p;
    const hy = y1 + (y2 - y1) * p;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    return (
      <g opacity={fadeAll * (1 - ease(f, a(2, 0), 10))}>
        {p > 0.02 && <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={VIO} strokeWidth={8} strokeLinecap="round" />}
        {p > 0.9 && <path d={`M${x2} ${y2} l${-24 * Math.cos(ang - 0.5)} ${-24 * Math.sin(ang - 0.5)} M${x2} ${y2} l${-24 * Math.cos(ang + 0.5)} ${-24 * Math.sin(ang + 0.5)}`} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />}
      </g>
    );
  };
  return (
    <Bg>
      <Grid cells={cells} />
      <Svg>
        {arrow(310, 166, 650, 166, a(1, 0.28))}
        {arrow(774, 270, 774, 640, a(1, 0.48))}
        {arrow(650, 742, 310, 742, a(1, 0.68))}
      </Svg>
      {doms.map((d, i) => {
        const started = f >= d.ks[0] - 6;
        if (!started) return null;
        const o = (i === active ? 1 : 0.35) * fadeAll;
        return <Domino key={i} a={d.a} b={d.b} o={o} n={i === active ? cnt(d.ks) : undefined} />;
      })}
      <Plus i={TL} start={m1[0]} />
      <Plus i={T} start={m1[0]} />
      <Say x={X0} y={180} start={a(0, 0.2)} size={64} weight={900}>Build one example</Say>
      <Tag x={X0} y={280} start={a(1, 0.25)} end={a(2, 0)} size={44}>clockwise from top left</Tag>
      {log.map(([t, s], i) => (
        <Say key={i} x={X0} y={280 + i * 76} start={s} end={a(7, 0)} size={50}>{t}</Say>
      ))}
      <Tag x={X0} y={700} start={a(6, 0.3)} end={a(7, 0)} color={C.amber} size={44}>never moved</Tag>
      <Eq y={300} start={a(7, 0.15)} label="top:" tex="1 + 2 = 3" />
      <Eq y={400} start={a(7, 0.55)} label="bottom:" tex="3 + 4 + 7 = 14" />
      <Eq y={540} start={a(8, 0.1)} tex={String.raw`3 + 14 + 0 + 0 =\;`} size={62} extra={<Pop at={a(8, 0.72)}><Tex tex={green('17')} size={74} /></Pop>} />
      <Chime at={a(8, 0.88)} />
    </Bg>
  );
};

const Pop: React.FC<{ at: number; children: React.ReactNode }> = ({ at: s, children }) => {
  const f = useCurrentFrame();
  const p = f >= s ? pop(f, s) : 0;
  return <div style={{ transform: `scale(${p})`, transformOrigin: 'left center', opacity: Math.min(1, p * 2) }}>{children}</div>;
};

// ---------- shift ----------
const Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const nC = f >= a(1, 0.5) ? 6 : 7;
  const bVal = f >= a(2, 0.15) ? 13 : 14;
  const lVal = f >= a(2, 0.4) ? 1 : 0;
  const cells: Cell[] = [1, 3, 2, lVal, 7, 0, 4, bVal, 3].map((v) => ({ v }));
  const domOn = ease(f, a(0, 0.3), 10);
  return (
    <Bg>
      <Grid cells={cells} />
      <Domino a={CC} b={B} o={domOn} n={nC} />
      <Domino a={L} b={CC} o={ease(f, a(1, 0.5), 10)} n={1} />
      <Plus i={L} start={a(2, 0.4)} />
      <Tag x={X0} y={200} start={a(0, 0.2)} size={52}>different moves?</Tag>
      <Eq y={330} start={a(2, 0.6)} tex="3 + 13 + 1 + 0 = 17" size={62} />
      <Tag x={X0} y={460} start={a(2, 0.7)} color={OK} size={52}>still 17!</Tag>
      <Tag x={X0} y={580} start={a(2, 0.9)} color={VIO} size={52}>why?</Tag>
    </Bg>
  );
};

// ---------- color ----------
const PAIRS: [number, number][] = [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8]];
const Legend: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const row = (y: number, s: number, col: string, text: string) => (
    <div style={{ position: 'absolute', left: X0, top: y, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, s, 12), fontSize: 48, fontWeight: 800 }}>
      <div style={{ width: 54, height: 54, borderRadius: 12, background: col, border: '3px solid #c9ced6' }} />
      {text}
    </div>
  );
  return (
    <>
      {row(180, a, '#bde7cf', 'green = corners + center')}
      {row(255, b, '#d3cff8', 'purple = edge squares')}
    </>
  );
};
const Pill: React.FC<{ x: number; y: number; color: string; label: string; value: string | number; start: number; end?: number }> = ({ x, y, color, label, value, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, background: color, color: '#fff', borderRadius: 999, padding: '8px 12px 8px 32px', fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', opacity: o }}>
      {label}
      <span style={{ background: '#fff', color, borderRadius: 999, minWidth: 74, textAlign: 'center', padding: '0 14px', fontWeight: 900 }}>{value}</span>
    </div>
  );
};

const Color: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const swap = f >= a(6, 0.35);
  const corner = swap ? [3, 1, 4, 2] : [1, 2, 3, 4]; // TL, TR, BR, BL
  const tpG = ease(f, a(0, 0.3), 14);
  const tpP = ease(f, a(0, 0.65), 14);
  const cells: Cell[] = Array.from({ length: 9 }, (_, i) => {
    const base: Cell = i === TL ? { v: corner[0] } : i === TR ? { v: corner[1] } : i === BR ? { v: corner[2] } : i === BL ? { v: corner[3] } : i === CC ? { v: 7 } : { unk: true };
    const isG = GREENS.includes(i);
    return { ...base, tint: isG ? 'g' : 'p', tp: isG ? tpG : tpP };
  });
  // L2: walk the pairs
  const L2 = scene.lines[1].frames;
  const step = Math.max(4, Math.floor((L2 * 0.62) / 12));
  const w0 = a(1, 0.18);
  const k = Math.floor((f - w0) / step);
  const walking = f >= w0 && k >= 0 && k < 12;
  // L5 sum lights
  const sumOrder = [TL, TR, BR, BL, CC];
  sumOrder.forEach((ci, j) => {
    const s = a(4, 0.14 + j * 0.13);
    if (f >= s && f < s + 14) cells[ci] = { ...cells[ci], ring: GRN };
  });
  // L6 edges fly to the purple pill
  const flyP = ease(f, a(5, 0.3), 18);
  const pillX = X0;
  const pillY = 490;
  const hideQ = f >= a(5, 0.3);
  if (hideQ) EDGES.forEach((ci) => (cells[ci] = { ...cells[ci], unk: false, v: undefined }));
  const chipMark = (i: number): ChipMark | undefined => (i === 2 ? { at: a(5, 0.9), kind: 'ok' } : undefined);
  const row5End = a(6, 0.3);
  return (
    <Bg>
      <Grid cells={cells} />
      <Legend a={a(0, 0.3)} b={a(0, 0.65)} />
      {walking && <Domino a={PAIRS[k][0]} b={PAIRS[k][1]} o={1} />}
      <Tag x={X0} y={350} start={a(1, 0.3)} end={a(2, 0)} size={44}>every side pair: 1 green + 1 purple</Tag>
      <Vis a={a(2, 0)} b={a(3, 0)}>
        <Domino a={TR} b={R} />
        <Pill x={X0} y={360} color={G_} label="green total" value="+1" start={a(2, 0.3)} />
        <Pill x={X0} y={460} color={VIO} label="purple total" value="+1" start={a(2, 0.4)} />
      </Vis>
      <Plus i={TR} start={a(2, 0.3)} />
      <Plus i={R} start={a(2, 0.3)} color={VIO} />
      {/* L4 equal totals */}
      {(() => {
        const n = st(f, 0, [[a(3, 0.4), 1], [a(3, 0.52), 2], [a(3, 0.64), 3]]);
        return (
          <>
            <Pill x={X0} y={380} color={G_} label="green total" value={n} start={a(3, 0.05)} end={a(4, 0)} />
            <Say x={1290} y={382} start={a(3, 0.05)} end={a(4, 0)} size={60} weight={900}>=</Say>
            <Pill x={1360} y={380} color={VIO} label="purple total" value={n} start={a(3, 0.05)} end={a(4, 0)} />
            <Tag x={X0} y={500} start={a(3, 0.75)} end={a(4, 0)} color={OK} size={48}>always equal</Tag>
          </>
        );
      })()}
      <Eq y={350} start={a(4, 0.1)} end={row5End} label="green:" lc={G_} tex="1 + 2 + 3 + 4 + 7 = 17" />
      <Eq y={350} start={row5End} end={a(7, 0.1)} label="green:" lc={G_} tex="3 + 1 + 4 + 2 + 7 = 17" />
      <Pill x={pillX} y={pillY} color={VIO} label="purple total" value={17} start={a(5, 0.5)} end={a(7, 0.1)} />
      {/* flying ?s */}
      {f >= a(5, 0.3) && f < a(5, 0.62) &&
        EDGES.map((ci) => {
          const [cx, cy] = ccenter(GEO, ci);
          const x = cx + (pillX + 160 - cx) * flyP;
          const y = cy + (pillY + 36 - cy) * flyP;
          return <div key={ci} style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, background: VIO, color: '#fff', fontSize: 44, fontWeight: 900, textAlign: 'center', lineHeight: '60px', opacity: 1 - ease(f, a(5, 0.5), 8) }}>?</div>;
        })}
      <Choices x={X0} y={740} start={() => a(5, 0.05)} mark={chipMark} />
      <Chime at={a(5, 0.9)} />
      <Tag x={X0} y={600} start={a(6, 0.4)} end={a(7, 0)} size={44}>placement doesn't matter</Tag>
      <Card x={X0} y={400} w={980} start={a(7, 0.2)} color={GRN} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
        Each move touches two squares? Look for two groups that grow together.
      </Card>
    </Bg>
  );
};

// ---------- parity ----------
const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cells = puz();
  [TL, TR, BR, BL, CC].forEach((ci, j) => {
    const s = a(3, 0.1 + j * 0.1);
    if (f >= s && f < s + 14) cells[ci] = { ...cells[ci], ring: GRN };
  });
  const mark = (i: number): ChipMark | undefined => (i === 2 ? { at: a(5, 0.5), kind: 'ok', tag: 'odd' } : { at: a(5, 0.1 + i * 0.06), kind: 'bad', tag: 'even' });
  return (
    <Bg>
      <Grid cells={cells} />
      <Choices x={X0} y={190} start={() => a(0, 0.3)} mark={mark} />
      <Vis b={a(3, 0)}>
        <Domino a={TL} b={T} o={ease(f, a(1, 0.2), 8)} />
        <Plus i={TL} start={a(1, 0.3)} />
        <Plus i={T} start={a(1, 0.3)} />
        <Say x={X0} y={360} start={a(1, 0.55)} size={56}>grid total: +2</Say>
        <Say x={X0} y={440} start={a(2, 0.35)} size={56}>grid total: 0, 2, 4, 6, …</Say>
        <Tag x={X0} y={525} start={a(2, 0.6)} color={VIO} size={46}>always even</Tag>
      </Vis>
      <Eq y={360} start={a(3, 0.3)} end={a(6, 0)} tex="1 + 2 + 3 + 4 + 7 = 17" />
      <Tag x={1580} y={366} start={a(3, 0.7)} end={a(6, 0)} color={C.amber} size={44}>odd</Tag>
      <Say x={X0} y={450} start={a(4, 0.2)} end={a(6, 0)} size={52}>17 + edge squares = even</Say>
      <Say x={X0} y={525} start={a(4, 0.6)} end={a(6, 0)} size={52}>edge squares = odd</Say>
      <Tag x={X0} y={380} start={a(6, 0.3)} color={C.amber} size={46}>only rules choices out</Tag>
      <Say x={X0} y={470} start={a(6, 0.6)} size={46} color={C.muted}>no choices? use the coloring</Say>
      <Tag x={X0} y={580} start={a(7, 0.2)} color={VIO} size={46}>timed test: fast double check</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cells = puz();
  if (f >= a(0, 0.3) && f < a(2, 0)) CORNERS.forEach((ci) => (cells[ci] = { ...cells[ci], ring: C.amber }));
  if (f >= a(1, 0.55) && f < a(2, 0)) cells[CC] = { ...cells[CC], ring: ERR };
  if (f >= a(2, 0.4) && f < a(4, 0)) cells[TL] = { ...cells[TL], strike: true };
  const mark = (i: number): ChipMark | undefined => {
    const at_ = [a(0, 0), a(2, 0), 0, a(4, 0), a(6, 0)][i];
    if (i === 2) return undefined;
    return { at: at_, kind: 'bad', tag: 'even', tagAt: a(7, 0.2 + 0.1 * [0, 1, 2, 3, 4][i]) };
  };
  return (
    <Bg>
      <Grid cells={cells} />
      <Choices x={X0} y={190} start={() => 0} mark={mark} />
      <Vis b={a(2, 0)}>
        <Tag x={X0} y={340} start={a(0, 0.3)} color={C.amber} size={46}>corners only</Tag>
        <Eq y={440} start={a(1, 0.15)} tex="1 + 2 + 3 + 4 = 10" />
        <Tag x={X0} y={540} start={a(1, 0.6)} color={ERR} size={44}>forgot the center's 7 moves</Tag>
      </Vis>
      <Vis a={a(2, 0)} b={a(4, 0)}>
        <Tag x={X0} y={340} start={a(2, 0.4)} color={ERR} size={46}>skipped the corner showing 1</Tag>
        <Eq y={440} start={a(3, 0.2)} tex="2 + 3 + 4 + 7 = 16" />
      </Vis>
      <Vis a={a(4, 0)} b={a(6, 0)}>
        <Domino a={TL} b={T} o={ease(f, a(4, 0.3), 10) * (1 - ease(f, a(5, 0.45), 8))} />
        <Domino a={TL} b={L} o={ease(f, a(4, 0.4), 10) * (1 - ease(f, a(5, 0.45), 8))} />
        <Domino a={TL} b={T} o={ease(f, a(5, 0.5), 10)} />
        <Plus i={TL} start={a(5, 0.55)} />
        <Plus i={T} start={a(5, 0.55)} />
        <Tag x={X0} y={340} start={a(4, 0.45)} color={C.amber} size={46}>touches 2 edge squares</Tag>
        <Tag x={X0} y={420} start={a(4, 0.7)} color={ERR} size={46}>doubling the corners</Tag>
        <Eq y={520} start={a(5, 0.1)} tex={String.raw`10 \times 2 = 20`} />
        <Tag x={X0} y={620} start={a(5, 0.6)} color={ERR} size={42}>1 move: only ONE edge square gets +1</Tag>
      </Vis>
      <Vis a={a(6, 0)}>
        <Eq y={340} start={a(6, 0.3)} tex={String.raw`17 \times 2 = 34`} />
        <Say x={X0} y={440} start={a(6, 0.6)} size={42}>
          whole grid total: <span style={{ color: G_ }}>green 17</span> + <span style={{ color: VIO }}>purple 17</span>
        </Say>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VGEO: Geo = GEO;
const vState = (f: number, a: (i: number, t?: number) => number): Cell[] => {
  const corner = [2, 3, 5, 6]; // TL, TR, BR, BL
  const ci = [TL, TR, BR, BL];
  return Array.from({ length: 9 }, (_, i) => {
    const sc = ease(f, a(0, 0.1 + i * 0.07), 10);
    const j = ci.indexOf(i);
    if (j >= 0) return { sc, v: st<number>(f, 0, [[a(1, 0.28 + j * 0.14), corner[j]]]) };
    if (i === CC) return { sc, ...(f >= a(1, 0.12) ? { unk: true, ucolor: C.amber } : { v: 0 }) };
    return { sc, v: f >= a(1, 0.12) ? undefined : 0 };
  });
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cells = vState(f, a);
  if (f >= a(1, 0.8)) EDGES.forEach((ci) => (cells[ci] = { ...cells[ci], ring: C.ink }));
  if (f >= a(2, 0.2) && f < a(2, 0.2) + 14) cells[CC] = { ...cells[CC], ring: C.amber };
  return (
    <Bg>
      <Grid g={VGEO} cells={cells} />
      <VCard x={X0} y={170} w={1000} size={48} start={a(0, 0.3)} />
      <Tag x={X0} y={560} start={a(1, 0.8)} color={C.ink} size={52}>4 edge squares add up to 30</Tag>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => {
  const cells: Cell[] = [2, undefined, 3, undefined, undefined, undefined, 6, undefined, 5].map((v, i) => (i === CC ? { unk: true, ucolor: C.amber } : EDGES.includes(i) ? { ring: C.ink } : { v }));
  return (
    <Bg>
      <Pause scene={scene}>
        <Grid cells={cells} />
        <VCard x={830} y={160} w={660} size={44} start={0} />
        <Tag x={830} y={640} start={0} color={C.ink} size={44}>4 edge squares add up to 30</Tag>
      </Pause>
    </Bg>
  );
};

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tp = ease(f, a(0, 0.2), 14);
  const cv_: Cell[] = Array.from({ length: 9 }, (_, i) => {
    const isG = GREENS.includes(i);
    const base: Cell = i === TL ? { v: 2 } : i === TR ? { v: 3 } : i === BR ? { v: 5 } : i === BL ? { v: 6 } : i === CC ? (f >= a(3, 0.55) ? { v: 14, vc: G_ } : { unk: true, ucolor: C.amber }) : {};
    return { ...base, tint: isG ? 'g' : 'p', tp };
  });
  [TL, TR, BR, BL].forEach((ci, j) => {
    const s = a(1, 0.2 + j * 0.12);
    if (f >= s && f < s + 14) cv_[ci] = { ...cv_[ci], ring: GRN };
  });
  return (
    <Bg>
      <Grid cells={cv_} />
      <Pill x={X0} y={190} color={VIO} label="purple total" value={30} start={a(0, 0.5)} />
      <Eq y={310} start={a(1, 0.15)} label="corners:" lc={G_} tex="2 + 3 + 5 + 6 = 16" />
      <Eq y={410} start={a(1, 0.7)} label="green:" lc={G_} tex={String.raw`16 + \mathrm{center}`} />
      <Eq y={510} start={a(2, 0.5)} tex={String.raw`16 + \mathrm{center} = 30`} />
      <Eq y={610} start={a(3, 0.3)} tex={String.raw`\mathrm{center} = 30 - 16 = ${green('14')}`} size={62} />
      <Chime at={a(3, 0.9)} />
      <Eq y={720} start={a(4, 0.35)} tex="16 + 14 + 30 = 60" />
      <Tag x={1570} y={726} start={a(4, 0.7)} color={OK} size={44}>even ✓</Tag>
    </Bg>
  );
};

// ---------- recap ----------
const MG: Geo = { x: 0, y: 0, cell: 70, gap: 5 };
const MiniGrid: React.FC<{ tinted?: boolean; domino?: boolean }> = ({ tinted, domino }) => {
  const cells: Cell[] = Array.from({ length: 9 }, (_, i) => ({ tint: GREENS.includes(i) ? 'g' : 'p', tp: tinted ? 1 : 0 }));
  return (
    <div style={{ position: 'relative', width: 3 * 70 + 10, height: 3 * 70 + 10 }}>
      <Grid g={MG} cells={cells} />
      {domino && <Domino g={MG} a={TR} b={R} />}
    </div>
  );
};
const RecapRow: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode }> = ({ y, start, icon, children }) => (
  <Card x={130} y={y} w={1660} start={start} style={{ display: 'flex', alignItems: 'center', gap: 36, padding: '26px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>
    <div style={{ flex: '0 0 300px', display: 'flex', justifyContent: 'center' }}>{icon}</div>
    <div>{children}</div>
  </Card>
);
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow y={150} start={at(scene, 0, 0.1)} icon={<MiniGrid tinted domino />}>
      Color it like a checkerboard: every move adds 1 to each color.
    </RecapRow>
    <RecapRow
      y={470}
      start={at(scene, 1, 0.1)}
      icon={
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 40, fontWeight: 900, color: '#fff' }}>
          <span style={{ background: G_, borderRadius: 999, padding: '4px 20px' }}>green</span><span style={{ color: C.ink }}>=</span><span style={{ background: VIO, borderRadius: 999, padding: '4px 20px' }}>purple</span>
        </div>
      }
    >
      So the two color totals stay equal. Know one, know the other.
    </RecapRow>
    <SignOff start={at(scene, 2, 0.1)} text="Keep hunting for patterns!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  example: Example,
  shift: Shift,
  color: Color,
  parity: Parity,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the grid, corners 1-4, center 7, purple ? on the edges, one +1 +1 move ----------
export const Thumb: React.FC = () => {
  const g: Geo = { x: 0, y: 0, cell: 190, gap: 10 };
  const cells: Cell[] = PUZ.map((v, i) => (v === '?' ? { unk: true, ucolor: VIO } : { v, vc: undefined, ...(i === CC ? {} : {}) }));
  return (
    <ThumbFrame
      chip="AMC 8 Practice"
      lines={[<span key="a">Find the</span>, <span key="b" style={{ color: VIO }}>hidden</span>, <span key="c">sum</span>]}
    >
      <div style={{ position: 'relative', width: 3 * 190 + 20, height: 3 * 190 + 20 }}>
        <Grid g={g} cells={cells} />
        <Domino g={g} a={TR} b={R} />
        <div style={{ position: 'absolute', left: cpos(g, TR)[0] + 20, top: cpos(g, TR)[1] - 34, background: GRN, color: '#fff', borderRadius: 999, padding: '0 20px', height: 56, lineHeight: '56px', fontSize: 46, fontWeight: 900 }}>+1</div>
        <div style={{ position: 'absolute', left: cpos(g, R)[0] + 20, top: cpos(g, R)[1] + 150, background: GRN, color: '#fff', borderRadius: 999, padding: '0 20px', height: 56, lineHeight: '56px', fontSize: 46, fontWeight: 900 }}>+1</div>
      </div>
    </ThumbFrame>
  );
};
