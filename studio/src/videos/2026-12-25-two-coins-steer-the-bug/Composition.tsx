import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  Arr, Arrows4, BARS, BLUE, Bug, Card, CaseTable, Chime, ChipRow, ChipsRow, CoinSvg, Compass, Diags, Eq, Flag, G0, GRN, GREY, GridDots,
  H1, Heat, House, Lbl, ORG, PUR, Pillx, RED, Ring, SLUG, Strip, stripCx, TEAL, TICK, Txt, posAt, px, walkPts, type Cd, type G,
} from './parts';

export { SLUG };
const QTEXT = (f: number, m: number[]) => (
  <>
    A bug starts at the <Mark on={m[0]}>origin</Mark> of a grid. Each second it moves <Mark on={m[1]}>one unit north, south, east, or west</Mark>, each with probability <Mark on={m[2]}>1/4</Mark>,{' '}
    <Mark on={m[3]}>independently</Mark>. What is the probability that the bug is <Mark on={m[4]}>back at the origin</Mark> after <Mark on={m[5]}>8 seconds</Mark>?
    <span style={{ display: 'none' }}>{f}</span>
  </>
);
const HOME: Pt = px(G0, 0, 0);
const COMPASS: Pt = [890, 620];
const trail = (g: G, route: string, t: number, color = C.ink, o = 0.35) => {
  const p = walkPts(route).map(([x, y]) => px(g, x, y));
  const k = Math.min(route.length, Math.floor(t));
  const cur = posAt(route, t);
  const cp = px(g, cur[0], cur[1]);
  const pts = [...p.slice(0, k + 1), cp];
  return <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};
const CELL = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const g: G = { ox: 960, oy: 450, u: 120 };
  const R = 'ENNWWNWS'; // all 8 steps, ends away from home on a reachable dot
  const t = interpolate(f, [c(0, 0.05), c(0, 0.85)], [0, 8], clamp);
  const heat = ease(f, c(1, 0.05), 24);
  const bp = posAt(R, t);
  const bs = px(g, bp[0], bp[1]);
  return (
    <>
      <Stage>
        <GridDots g={g} />
        <Heat g={g} o={heat} />
        {trail(g, R, t)}
        <House p={px(g, 0, 0)} />
        <Ring p={px(g, 0, 0)} f={f} start={c(1, 0.3)} r={50} />
        <Bug p={bs} o={1 - heat * 0.0} />
        <Lbl p={[bs[0] - 56, bs[1]]} text="?" color={RED} size={72} o={ease(f, c(0, 0.88), 8)} />
        <Compass c={[1560, 250]} />
      </Stage>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const g = G0;
  return (
    <>
      <Card x={900} y={120} w={960} start={0}>
        <div style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.4 }}>{QTEXT(f, [c(0, 0.3), c(0, 0.6), c(1, 0.2), c(1, 0.6), c(2, 0.45), c(2, 0.8)])}</div>
      </Card>
      <Stage>
        <GridDots g={g} x0={-2} x1={2} y0={-2} y1={2} />
        <House p={HOME} />
        <Arrows4 g={g} at={[0, 0]} f={f} start={c(0, 0.62)} lo={c(1, 0.3)} len={0.75} />
        <Bug p={HOME} />
        <Compass c={[150, 330]} />
      </Stage>
      <ChipRow x={60} y={716} start={(i) => [c(3, 0.4), c(4, 0.4), c(5, 0.4), c(6, 0.15), c(6, 0.55)][i]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const g = G0;
  const R = 'NSEENWWS';
  const m = interpolate(f, [c(1, 0.5), c(1, 0.62)], [0, 1], clamp);
  const A: Pt = [1 + m, 1];
  const t = interpolate(f, [c(2, 0.05), c(2, 0.9)], [0, 8], clamp);
  const bp = f < c(2, 0) ? (f < c(1, 0) ? ([0, 0] as Pt) : A) : posAt(R, t);
  const sec = Math.max(1, Math.min(8, Math.ceil(t)));
  const early = t >= 2 && t < 8;
  return (
    <>
      <Stage>
        <GridDots g={g} />
        <House p={HOME} />
        {f >= c(2, 0) && trail(g, R, t)}
        {f >= c(1, 0) && f < c(2, 0) && <g opacity={1 - ease(f, c(1, 0.45), 8)}><Arrows4 g={g} at={[1, 1]} f={f} start={c(1, 0.08)} lo={c(1, 0.12)} len={0.7} /></g>}
        {f >= c(1, 0.62) && f < c(2, 0) && <Arrows4 g={g} at={[2, 1]} f={f} start={c(1, 0.66)} lo={c(1, 0.68)} len={0.7} />}
        <Ring p={HOME} f={f} start={c(2, 0.9)} r={40} />
        <Bug p={px(g, bp[0], bp[1])} />
        <Compass c={COMPASS} />
      </Stage>
      <Txt x={1000} y={150} start={c(2, 0.02)} w={820} size={56} color={C.muted}>second</Txt>
      <div style={{ position: 'absolute', left: 1000, top: 190, fontSize: 150, fontWeight: 900, color: PUR, opacity: ease(f, c(2, 0.02), 10), lineHeight: 1 }}>{f >= c(2, 0) ? sec : ''}</div>
      <Txt x={1000} y={420} start={c(2, 0.3)} end={c(2, 0.55)} w={820} size={46} color={C.muted}>home early, that's fine</Txt>
      <Txt x={1000} y={420} start={c(2, 0.62)} w={820} size={46} color={GRN}>home again after second 8</Txt>
      <div style={{ position: 'absolute', left: 1000, top: 500, fontSize: 40, fontWeight: 800, color: C.muted, opacity: early ? 1 : 0 }}>{''}</div>
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Countdown scene={scene} seconds={5} x={480} y={560} tick={TICK} />
      <Card x={900} y={110} w={960} start={0}>
        <div style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.35 }}>{QTEXT(f, [0, 0, 0, 0, 0, 0])}</div>
      </Card>
      <ChipRow x={900} y={525} w={960} start={() => 0} />
    </>
  );
};

// ---------- sol1-balance ----------
const Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const X = 100;
  const W = 108, GAP = 22;
  const sc = (i: number) => stripCx(X, i, W, GAP);
  const route = H1.split('');
  const col = (l: string) => (l === 'N' || l === 'S' ? PUR : TEAL);
  const cards: Cd[] = range(8).map((i) => (f >= c(2, 0.05 + 0.03 * i) ? { l: route[i], col: col(route[i]), start: c(2, 0.05 + 0.03 * i) } : null));
  const links: [number, number, string, number, number][] = [
    [1, 5, PUR, c(2, 0.45), 100],
    [0, 3, TEAL, c(2, 0.75), 70],
    [2, 6, PUR, c(3, 0.15), 130],
    [7, 4, TEAL, c(3, 0.3), 90],
  ];
  const Y0 = 270;
  return (
    <>
      <Strip x={X} y={140} cards={f >= c(2, 0) ? cards : range(8).map(() => null)} w={W} gap={GAP}
        under={(i) => (
          <div style={{ opacity: ease(f, c(0, 0.2 + 0.05 * i), 8) * (1 - ease(f, c(2, 0), 10)) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.ink, lineHeight: 1 }}>4</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: C.muted }}>choices</div>
          </div>
        )} />
      <Stage>
        {links.map(([a, b, color, st, d], i) => {
          const x1 = sc(a), x2 = sc(b);
          const p = ease(f, st, 14);
          return p > 0 ? (
            <path key={i} d={`M ${x1} ${Y0} C ${x1} ${Y0 + d} ${x2} ${Y0 + d} ${x2} ${Y0}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
          ) : null;
        })}
      </Stage>
      <Eq x={1190} y={140} start={c(0, 0.5)} end={c(1, 0.1)} tex={'4^8'} size={110} color={PUR} />
      <Eq x={1190} y={155} start={c(1, 0.15)} end={c(2, 0.05)} tex={'4^8 = 65536'} size={80} />
      <Txt x={1190} y={155} start={c(3, 0.45)} w={650} size={56} color={C.ink}>8 moves = 4 pairs</Txt>
      <CaseTable x={160} y={390} w={1500} rowH={60} heads={['north-south pairs', 'east-west pairs', 'routes home']} vals={[null, null, null, null, null]} show={c(3, 0.55)} rowAppear={range(5).map((r) => c(3, 0.6 + 0.07 * r))} fs={50} hs={38} />
    </>
  );
};

// ---------- sol1-cases ----------
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const X = 60;
  const items: Cd[] = range(8).map(() => null);
  const set = (i: number, l: string, col: string, st: number) => { if (f >= st) items[i] = { l, col, start: st }; };
  const L = (i: number) => c(i, 0);
  if (f < L(1)) {
    range(8).forEach((i) => set(i, i < 4 ? 'E' : 'W', TEAL, c(0, 0.15 + 0.05 * i)));
  } else if (f < L(3)) {
    [0, 2, 3, 5].forEach((i, k) => set(i, 'E', TEAL, c(1, 0.12 + 0.12 * k)));
  } else if (f < L(6)) {
    set(1, 'N', PUR, c(3, 0.15));
    set(5, 'S', PUR, c(3, 0.45));
    [0, 3, 7].forEach((i, k) => set(i, 'E', TEAL, c(4, 0.3 + 0.08 * k)));
    [2, 4, 6].forEach((i, k) => set(i, 'W', TEAL, c(4, 0.7 + 0.05 * k)));
  } else if (f < L(9)) {
    [0, 2, 5, 6].forEach((i, k) => set(i, '', PUR, c(6, 0.15 + 0.15 * k)));
    [[0, 'N'], [5, 'N'], [2, 'S'], [6, 'S']].forEach(([i, l], k) => set(i as number, l as string, PUR, c(7, 0.2 + 0.05 * k)));
    [[1, 'E'], [4, 'E'], [3, 'W'], [7, 'W']].forEach(([i, l], k) => set(i as number, l as string, TEAL, c(7, 0.6 + 0.06 * k)));
  }
  const stripO = 1 - ease(f, L(9), 10);
  const NUMS = [70, 1120, 2520, 1120, 70];
  const vals: (number | null)[] = [c(2, 0.7), c(5, 0.5), c(8, 0.5), c(9, 0.5), c(9, 0.8)];
  const hl = f < L(3) ? 0 : f < L(6) ? 1 : f < L(9) ? 2 : f < c(9, 0.7) ? 3 : 4;
  void NUMS;
  // quarter turn of the small grid (L9)
  const rot = 90 * ease(f, c(9, 0.2), 40);
  const sg: G = { ox: 400, oy: 560, u: 70 };
  const sgO = ease(f, c(9, 0.02), 10);
  const link = (r1: number, r2: number, st: number) => {
    const y1 = 200 + r1 * 96 + 48, y2 = 200 + r2 * 96 + 48;
    const p = ease(f, st, 14);
    return <path d={`M 1000 ${y1} C 940 ${y1} 940 ${y2} 1000 ${y2}`} fill="none" stroke={C.muted} strokeWidth={4} strokeLinecap="round" strokeDasharray="1" pathLength={1} strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />;
  };
  const lab = ['N', 'E', 'S', 'W'];
  return (
    <>
      <div style={{ opacity: stripO }}>
        <Strip x={X} y={120} cards={items} />
      </div>
      {/* working, left */}
      <Eq x={60} y={300} start={c(1, 0.5)} end={c(3, 0)} tex={'8 \\times 7 \\times 6 \\times 5 = 1680'} size={64} />
      <Txt x={60} y={400} start={c(2, 0.15)} end={c(3, 0)} w={800} size={46} color={C.muted}>same four, 24 orders</Txt>
      <Eq x={60} y={455} start={c(2, 0.3)} end={c(3, 0)} tex={'4 \\times 3 \\times 2 \\times 1 = 24'} size={60} />
      <Eq x={60} y={570} start={c(2, 0.62)} end={c(3, 0)} tex={'\\dfrac{1680}{24} = 70'} size={72} color={GRN} />
      <Eq x={60} y={300} start={c(3, 0.55)} end={c(6, 0)} tex={'8 \\times 7 = 56'} size={64} />
      <Txt x={60} y={390} start={c(4, 0.1)} end={c(6, 0)} w={800} size={46} color={C.muted}>3 easts, 6 orders</Txt>
      <Eq x={60} y={470} start={c(4, 0.35)} end={c(6, 0)} tex={'\\dfrac{6 \\times 5 \\times 4}{6} = 20'} size={64} color={TEAL} />
      <Eq x={60} y={665} start={c(5, 0.1)} end={c(6, 0)} tex={'56 \\times 20 = 1120'} size={68} color={GRN} />
      <Txt x={60} y={290} start={c(6, 0.4)} end={c(9, 0)} w={800} size={52} color={PUR}>pick 4 of 8: 70</Txt>
      <Eq x={60} y={380} start={c(7, 0.1)} end={c(9, 0)} tex={'\\dfrac{4 \\times 3}{2} = 6'} size={64} color={PUR} />
      <Eq x={560} y={380} start={c(7, 0.55)} end={c(9, 0)} tex={'\\dfrac{4 \\times 3}{2} = 6'} size={64} color={TEAL} />
      <Eq x={60} y={600} start={c(8, 0.3)} end={c(9, 0)} tex={'70 \\times 6 \\times 6 = 2520'} size={68} color={GRN} />
      <CaseTable x={1010} y={120} w={850} rowH={96} heads={['N-S pairs', 'E-W pairs', 'routes home']} vals={vals} hl={hl} show={0} fs={56} hs={36} />
      <Stage>
        {link(3, 1, c(9, 0.55))}
        {link(4, 0, c(9, 0.85))}
        <g opacity={sgO}>
          <GridDots g={sg} x0={-2} x1={2} y0={-2} y1={2} r={7} />
          <g transform={`rotate(${rot} ${sg.ox} ${sg.oy})`}>
            <Arr a={px(sg, 0, 0)} b={px(sg, 0, 1.6)} color={PUR} w={7} />
            <Arr a={px(sg, 0, 0)} b={px(sg, 1.6, 0)} color={TEAL} w={7} />
          </g>
          {lab.map((l, i) => {
            const a = ((i * 90 + rot) * Math.PI) / 180;
            return <Lbl key={l} p={[sg.ox + 170 * Math.sin(a), sg.oy - 170 * Math.cos(a)]} text={l} color={C.ink} size={44} />;
          })}
        </g>
      </Stage>
    </>
  );
};

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  return (
    <>
      <Eq x={120} y={120} start={c(0, 0.3)} tex={'70 + 1120 + 2520 + 1120 + 70 = 4900'} size={72} />
      <Eq x={120} y={265} start={c(1, 0.45)} tex={'\\dfrac{4900}{65536}'} size={76} />
      <Pillx x={470} y={250} start={c(2, 0.15)} color={PUR} size={40}>÷ 4</Pillx>
      <Pillx x={470} y={370} start={c(2, 0.15)} color={PUR} size={40}>÷ 4</Pillx>
      <Eq x={640} y={265} start={c(2, 0.3)} tex={'= \\dfrac{1225}{16384}'} size={76} color={GRN} />
      <Eq x={120} y={500} start={c(3, 0.45)} tex={'4900 = 70 \\times 70'} size={72} />
      <div style={{ position: 'absolute', left: 840, top: 470, fontSize: 110, fontWeight: 900, color: PUR, ...fadeUp(f, c(3, 0.75)) }}>?</div>
      <ChipRow x={120} y={660} start={() => 0} green={1} greenAt={c(2, 0.9)} />
      <Chime at={c(2, 0.93)} />
    </>
  );
};

// ---------- sol2-coins ----------
const G2: G = { ox: 560, oy: 460, u: 260 };
const Coins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const g = G2;
  const P = (x: number, y: number) => px(g, x, y);
  const roof = (via: Pt, to: Pt, a: number, b: number, o = 1) => (
    <>
      <Arr a={P(0, 0)} b={P(via[0], via[1])} color={BLUE} w={12} p={ease(f, a, 12)} o={o} />
      <Arr a={P(via[0], via[1])} b={P(to[0], to[1])} color={ORG} w={12} p={ease(f, b, 12)} o={o} />
    </>
  );
  const roofs: [Pt, Pt][] = [[[0.5, 0.5], [0, 1]], [[-0.5, -0.5], [0, -1]], [[-0.5, -0.5], [-1, 0]]];
  const o2 = (k: number) => 1 - 0.5 * ease(f, c(2, 0.1 + 0.28 * (k + 1)), 10);
  const cellO = (k: number) => ease(f, c(4, 0.1 + 0.2 * k), 10);
  const cell = (ri: number, ci: number, word: string, k: number) => (
    <div key={word} style={{ position: 'absolute', left: 1190 + ci * 330, top: 260 + ri * 225, width: 320, height: 215, boxSizing: 'border-box', border: `4px solid ${C.line}`, borderRadius: 20, background: C.card, opacity: cellO(k), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: GRN }}>{word}</div>
      <Tex tex={'\\dfrac12 \\times \\dfrac12 = \\dfrac14'} size={48} />
    </div>
  );
  const hdr = (txt: string, x: number, y: number, w: number, color: string) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', fontSize: 48, fontWeight: 900, color, opacity: ease(f, c(4, 0), 10) }}>{txt}</div>
  );
  return (
    <>
      <Stage>
        <Diags g={g} n={1.1} o={ease(f, 0, 14)} w={5} />
        {[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y], i) => <circle key={i} cx={P(x, y)[0]} cy={P(x, y)[1]} r={12} fill={GREY} />)}
        {[[0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]].map(([x, y], i) => <circle key={i} cx={P(x, y)[0]} cy={P(x, y)[1]} r={7} fill="none" stroke={GREY} strokeWidth={4} />)}
        <House p={P(0, 0)} s={0.8} />
        <Arr a={P(0, 0)} b={P(1, 0)} color={GREY} w={12} p={ease(f, c(0, 0.2), 14)} />
        {[[0, 1], [0, -1], [-1, 0]].map(([x, y], k) => <Arr key={k} a={P(0, 0)} b={P(x, y)} color={GREY} w={12} p={ease(f, c(2, 0.1 + 0.28 * k), 10)} o={0.5} />)}
        {roof([0.5, 0.5], [1, 0], c(1, 0.2), c(1, 0.5), f < c(2, 0) ? 1 : 0.5)}
        {roofs.map(([v, t], k) => (
          <g key={k}>{roof(v, t, c(2, 0.1 + 0.28 * k), c(2, 0.17 + 0.28 * k), o2(k))}</g>
        ))}
        <Lbl p={[P(0.2, 0.62)[0] - 150, P(0.2, 0.62)[1] - 10]} text="½ diagonal" color={BLUE} size={48} o={ease(f, c(1, 0.45), 10) * (1 - ease(f, c(2, 0), 10))} />
        <Lbl p={[P(0.8, 0.62)[0] + 120, P(0.8, 0.62)[1] - 10]} text="½ diagonal" color={ORG} size={48} o={ease(f, c(1, 0.7), 10) * (1 - ease(f, c(2, 0), 10))} />
        <CoinSvg p={[1300, 300]} color={BLUE} top="NE ↗" bottom="SW ↙" r={130} size={50} o={ease(f, c(3, 0.2), 12) * (1 - ease(f, c(4, 0), 10))} />
        <CoinSvg p={[1680, 300]} color={ORG} top="NW ↖" bottom="SE ↘" r={130} size={50} o={ease(f, c(3, 0.5), 12) * (1 - ease(f, c(4, 0), 10))} />
      </Stage>
      <Txt x={1300} y={470} start={c(3, 0.25)} end={c(4, 0)} w={300} size={46} color={BLUE} align="center">blue coin</Txt>
      <Txt x={1680} y={470} start={c(3, 0.55)} end={c(4, 0)} w={300} size={46} color={ORG} align="center">orange coin</Txt>
      {hdr('NW ↖', 1190, 175, 320, ORG)}
      {hdr('SE ↘', 1520, 175, 320, ORG)}
      {hdr('NE ↗', 1040, 337, 140, BLUE)}
      {hdr('SW ↙', 1040, 562, 140, BLUE)}
      {cell(0, 0, 'north', 1)}
      {cell(0, 1, 'east', 0)}
      {cell(1, 0, 'west', 2)}
      {cell(1, 1, 'south', 3)}
    </>
  );
};

// ---------- sol2-home ----------
const Home2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const g = G0;
  const mv = (a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
  const s1 = ease(f, c(0, 0.3), 24), s2 = ease(f, c(0, 0.65), 24);
  const bpos: Pt = f < c(1, 0) ? [s1 + s2, s1 - s2] : [0, 0];
  void mv;
  const heat = ease(f, c(6, 0.05), 20);
  const flip = 1 - ease(f, c(6, 0), 10);
  const BL = ['NE', 'NE', 'NE', 'SW', 'SW', 'SW', 'SW', 'NE'];
  const OR = ['SE', 'NW', 'NW', 'NW', 'NW', 'SE', 'SE', 'SE'];
  const mid = 4;
  return (
    <>
      <Stage>
        <GridDots g={g} />
        <Diags g={g} n={3} o={0.55} w={6} />
        <Heat g={g} o={heat} />
        <House p={HOME} />
        <Arr a={px(g, 0, 0)} b={px(g, 1, 1)} color={BLUE} w={10} p={ease(f, c(0, 0.15), 14)} o={f < c(1, 0) ? 1 : 0} />
        <Arr a={px(g, 1, 1)} b={px(g, 2, 0)} color={ORG} w={10} p={ease(f, c(0, 0.5), 14)} o={f < c(1, 0) ? 1 : 0} />
        <Ring p={HOME} f={f} start={c(6, 0.6)} r={46} />
        <Ring p={HOME} f={f} start={c(5, 0.5)} r={46} />
        <Bug p={px(g, bpos[0], bpos[1])} />
        <Compass c={COMPASS} />
        {/* bars: one coin */}
        {range(9).map((k) => {
          const h = BARS[k] * 4.4;
          const x = 1000 + k * 96;
          const o = ease(f, c(6, 0.3 + 0.03 * k), 10);
          return (
            <g key={k} opacity={o}>
              <rect x={x} y={700 - h * o} width={70} height={h * o} rx={8} fill={k === mid ? GRN : BLUE} fillOpacity={k === mid ? 1 : 0.55} />
              <Lbl p={[x + 35, 700 - h * o - 32]} text={`${BARS[k]}`} size={44} color={k === mid ? GRN : C.ink} />
              <Lbl p={[x + 35, 745]} text={`${k}`} size={44} color={C.muted} />
            </g>
          );
        })}
        <Lbl p={[1400, 810]} text="blue coin: how many NE out of 8" size={40} color={C.muted} o={ease(f, c(6, 0.5), 10)} />
        {f >= c(6, 0.55) && <rect x={1000 + mid * 96 - 10} y={700 - BARS[mid] * 4.4 - 70} width={90} height={BARS[mid] * 4.4 + 95} rx={14} fill="none" stroke={GRN} strokeWidth={6} />}
      </Stage>
      <div style={{ opacity: flip }}>
        <Txt x={1000} y={150} start={c(0, 0.3)} end={c(1, 0)} w={860} size={48} color={BLUE}>Blue moves slide along the blue line.</Txt>
        <Txt x={1000} y={240} start={c(0, 0.6)} end={c(1, 0)} w={860} size={48} color={ORG}>Orange moves slide along the orange line.</Txt>
        <Txt x={1000} y={380} start={c(0, 0.85)} end={c(1, 0)} w={860} size={48}>They can never cancel each other.</Txt>
        <div style={{ position: 'absolute', left: 1000, top: 150, opacity: 0 }} />
        {/* tallies */}
        <Txt x={1000} y={146} start={c(1, 0.05)} end={c(2, 0)} w={150} size={44} color={BLUE}>blue</Txt>
        <ChipsRow x={1160} y={140} items={BL} color={BLUE} start={(i) => c(1, 0.1 + 0.03 * i)} w={80} gap={6} end={c(2, 0)} />
        <Txt x={1000} y={246} start={c(1, 0.1)} end={c(2, 0)} w={150} size={44} color={ORG}>orange</Txt>
        <ChipsRow x={1160} y={240} items={OR} color={ORG} start={(i) => c(1, 0.15 + 0.03 * i)} w={80} gap={6} end={c(2, 0)} />
        <Txt x={1000} y={350} start={c(1, 0.55)} end={c(2, 0)} w={860} size={52} color={BLUE}>blue: 4 NE, 4 SW</Txt>
        <Txt x={1000} y={430} start={c(1, 0.75)} end={c(2, 0)} w={860} size={52} color={ORG}>orange: 4 NW, 4 SE</Txt>
        {/* L2-L5 */}
        <Txt x={1000} y={136} start={c(2, 0.1)} end={c(6, 0)} w={150} size={44} color={BLUE}>blue</Txt>
        <ChipsRow x={1160} y={130} items={range(8).map(() => '?')} color={BLUE} start={(i) => c(2, 0.1 + 0.03 * i)} w={80} gap={6} end={c(6, 0)} />
        <Eq x={1000} y={205} start={c(2, 0.35)} end={c(6, 0)} tex={'2^8 = 256'} size={60} />
        <Eq x={1000} y={300} start={c(2, 0.62)} end={c(6, 0)} tex={'\\dfrac{8 \\times 7 \\times 6 \\times 5}{4 \\times 3 \\times 2 \\times 1} = 70'} size={50} color={BLUE} />
        <Eq x={1000} y={470} start={c(3, 0.25)} end={c(6, 0)} tex={'\\dfrac{70}{256} = \\dfrac{35}{128}'} size={56} color={BLUE} />
        <Pillx x={1030} y={618} start={c(3, 0.55)} end={c(4, 0)} color={PUR} size={38}>÷ 2</Pillx>
        <Eq x={1480} y={470} start={c(4, 0.25)} end={c(6, 0)} tex={'\\dfrac{70}{256} = \\dfrac{35}{128}'} size={56} color={ORG} />
        <Txt x={1060} y={620} start={c(4, 0.6)} end={c(5, 0.1)} w={860} size={48} color={PUR}>independent → multiply</Txt>
        <Eq x={1000} y={680} start={c(5, 0.25)} end={c(6, 0)} tex={'\\dfrac{35}{128} \\times \\dfrac{35}{128} = \\dfrac{1225}{16384}'} size={54} color={GRN} />
        <Txt x={1590} y={695} start={c(5, 0.75)} end={c(6, 0)} w={290} size={40} color={GRN}>✓ same as Solution 1</Txt>
      </div>
      <Pillx x={1000} y={150} start={c(7, 0.15)} color={GRN} size={44}>N, S, E, W equally likely → two coins</Pillx>
      <Chime at={c(5, 0.95)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ scene: Scene; i: number; letter: string; v: string; children: React.ReactNode }> = ({ scene, i, letter, v, children }) => {
  const f = useCurrentFrame();
  const a = at(scene, i, 0);
  const b = i < 3 ? at(scene, i + 1, 0) : undefined;
  return (
    <Card x={260} y={130} w={1400} h={690} start={a} end={b} border={RED}>
      <div style={{ position: 'absolute', left: 24, top: 18, display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(239,67,67,0.12)', borderRadius: 20, padding: '6px 20px' }}>
        <span style={{ fontSize: 48, fontWeight: 900, color: RED }}>{letter}</span>
        <Tex tex={v} size={48} color={RED} />
      </div>
      <span style={{ display: 'none' }}>{f}</span>
      {children}
    </Card>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const gE: G = { ox: 1050, oy: 380, u: 90 };
  const rel = (x: number, y: number) => ({ position: 'absolute' as const, left: x, top: y, whiteSpace: 'nowrap' as const });
  return (
    <>
      <TrapCard scene={scene} i={0} letter="E" v={'\\dfrac{35}{128}'}>
        <div style={rel(40, 240)}><Tex tex={'\\dfrac{70}{256} = \\dfrac{35}{128}'} size={64} /></div>
        <div style={{ ...rel(40, 420), fontSize: 48, fontWeight: 900, color: BLUE, opacity: ease(f, c(0, 0.45), 10) }}>blue balanced ✓</div>
        <div style={{ ...rel(40, 500), fontSize: 48, fontWeight: 900, color: ORG, opacity: ease(f, c(0, 0.7), 10) }}>orange not ✗</div>
      </TrapCard>
      <TrapCard scene={scene} i={1} letter="D" v={'\\dfrac{1225}{8192}'}>
        <div style={{ ...rel(40, 230), display: 'flex', alignItems: 'center', gap: 40 }}>
          <Tex tex={'{\\color{#ef4343}2 \\times}\\ \\dfrac{1225}{16384} = \\dfrac{1225}{8192}'} size={64} />
          <span style={{ fontSize: 90, fontWeight: 900, color: RED, opacity: ease(f, c(1, 0.78), 8) }}>✗</span>
        </div>
        <div style={{ ...rel(40, 470), fontSize: 50, fontWeight: 900, color: C.ink, opacity: ease(f, c(1, 0.5), 10) }}>blue AND orange → multiply</div>
      </TrapCard>
      <TrapCard scene={scene} i={2} letter="C" v={'\\dfrac{175}{2048}'}>
        <div style={rel(40, 220)}><Tex tex={'\\dfrac{70}{256} \\times \\dfrac{20}{64} = \\dfrac{175}{2048}'} size={64} /></div>
        <div style={{ ...rel(40, 440), fontSize: 46, fontWeight: 900, color: ORG, opacity: ease(f, c(2, 0.15), 10) }}>orange: only 6 flips? 20 of 2<sup style={{ fontSize: 34, lineHeight: 0 }}>6</sup> = 64 balance</div>
        <div style={{ ...rel(40, 510), display: 'flex', gap: 10, opacity: ease(f, c(2, 0.45), 10) }}>
          {range(8).map((k) => (
            <div key={k} style={{ width: 80, height: 80, boxSizing: 'border-box', borderRadius: 40, border: `6px ${k < 6 ? 'solid' : 'dashed'} ${k < 6 ? ORG : C.muted}`, background: k < 6 ? `${ORG}33` : 'transparent' }} />
          ))}
        </div>
        <div style={{ ...rel(790, 530), fontSize: 46, fontWeight: 900, color: C.ink, opacity: ease(f, c(2, 0.75), 10) }}>8 flips each</div>
      </TrapCard>
      <TrapCard scene={scene} i={3} letter="A" v={'\\dfrac{35}{512}'}>
        <div style={rel(40, 220)}><Tex tex={'\\dfrac{70}{256} \\times \\dfrac14 = \\dfrac{35}{512}'} size={64} /></div>
        <div style={{ ...rel(40, 440), opacity: ease(f, c(3, 0.45), 10) }}><Tex tex={'\\dfrac14 = \\dfrac{64}{256} < \\dfrac{70}{256}'} size={64} /></div>
      </TrapCard>
      <Stage>
        {f >= c(0, 0) && f < c(1, 0) && (
          <g opacity={ease(f, c(0, 0.3), 12)}>
            <GridDots g={{ ox: 1260, oy: 440, u: 90 }} x0={-2} x1={2} y0={-2} y1={2} r={7} />
            <Diags g={{ ox: 1260, oy: 440, u: 90 }} n={2} o={0.6} w={5} />
            <House p={[1260, 440]} s={0.7} />
            <Bug p={px({ ox: 1260, oy: 440, u: 90 }, -1, 1)} s={0.9} />
            <Lbl p={[1260 - 90 - 10, 440 - 90 - 50]} text="(-1, 1)" size={40} color={ORG} />
          </g>
        )}
      </Stage>
      {void gE}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  return (
    <>
      <Stage>
        <GridDots g={G0} />
        <House p={HOME} />
        <Bug p={HOME} />
        <Flag p={px(G0, 2, 0)} o={ease(f, c(1, 0.3), 10)} />
        <Compass c={COMPASS} />
      </Stage>
      <Pillx x={1000} y={150} start={c(0, 0.5)} color={PUR} size={52}>4 steps</Pillx>
      <Txt x={1000} y={290} start={c(1, 0.05)} w={860} size={52} weight={700}>What is the probability that it ends exactly 2 units east of the origin?</Txt>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <GridDots g={G0} />
      <House p={HOME} />
      <Bug p={HOME} />
      <Flag p={px(G0, 2, 0)} />
      <Compass c={COMPASS} />
    </Stage>
    <Txt x={1000} y={150} start={0} w={860} size={44} weight={700}>4 steps. What is the probability it ends 2 units east of the origin?</Txt>
    <Countdown scene={scene} seconds={5} x={1430} y={630} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const g: G = { ox: 250, oy: 560, u: 150 };
  const P = (x: number, y: number) => px(g, x, y);
  const bl = ['NE', 'NE', 'NE', 'SW'];
  const orr = ['SE', 'SE', 'SE', 'NW'];
  const o0 = (a: number) => ease(f, a, 12);
  return (
    <>
      <Stage>
        <GridDots g={g} x0={-1} x1={3} y0={-1} y1={1} r={10} />
        <House p={P(0, 0)} s={1} />
        <Flag p={P(2, 0)} />
        <Arr a={P(0, 0)} b={P(1, 0)} color={GREY} w={9} p={o0(c(0, 0.1))} />
        <Arr a={P(1, 0)} b={P(2, 0)} color={GREY} w={9} p={o0(c(0, 0.2))} />
        {[0, 1].map((k) => (
          <g key={k}>
            <Arr a={P(k, 0)} b={P(k + 0.5, 0.5)} color={BLUE} w={9} p={o0(c(0, 0.4 + 0.1 * k))} />
            <Arr a={P(k + 0.5, 0.5)} b={P(k + 1, 0)} color={ORG} w={9} p={o0(c(0, 0.55 + 0.1 * k))} />
          </g>
        ))}
        <Lbl p={P(0.5, 0.85)} text="2 NE" color={BLUE} size={48} o={o0(c(0, 0.75))} />
        <Lbl p={P(1.5, 0.85)} text="2 SE" color={ORG} size={48} o={o0(c(0, 0.85))} />
        <Compass c={[135, 280]} />
      </Stage>
      {/* blue column */}
      <Txt x={980} y={130} start={c(1, 0.05)} w={400} size={44} color={BLUE}>blue coins</Txt>
      <ChipsRow x={980} y={185} items={bl} color={BLUE} start={(i) => c(1, 0.3 + 0.08 * i)} w={92} />
      <Eq x={980} y={265} start={c(1, 0.3)} tex={'3 - 1 = 2'} size={56} color={BLUE} />
      {range(4).map((r) => (
        <ChipsRow key={r} x={980} y={365 + r * 76} items={range(4).map((k) => (k === r ? 'SW' : 'NE'))} color={BLUE} start={() => c(2, 0.1 + 0.15 * r)} w={92} dim={range(4).map((k) => k !== r)} />
      ))}
      <Eq x={1420} y={455} start={c(2, 0.65)} tex={'2^4 = 16'} size={56} />
      <Eq x={980} y={680} start={c(2, 0.75)} tex={'\\dfrac{4}{16} = \\dfrac14'} size={60} color={BLUE} />
      {/* orange column */}
      <Txt x={1420} y={130} start={c(3, 0.05)} w={440} size={44} color={ORG}>orange coins</Txt>
      <ChipsRow x={1420} y={185} items={orr} color={ORG} start={(i) => c(3, 0.2 + 0.08 * i)} w={92} />
      <Eq x={1420} y={285} start={c(3, 0.55)} tex={'\\dfrac14'} size={60} color={ORG} />
      <Eq x={1420} y={570} start={c(4, 0.3)} tex={'\\dfrac14 \\times \\dfrac14 = \\dfrac{1}{16}'} size={60} color={GRN} />
      <Txt x={1420} y={745} start={c(4, 0.6)} w={440} size={40} color={C.muted}>check: 16 of 256 routes ✓</Txt>
      <Chime at={c(4, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CELL(scene);
  const g = G0;
  const dirs: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  return (
    <>
      <Stage>
        <GridDots g={g} />
        <Diags g={g} n={3} o={ease(f, c(0, 0.4), 12) * 0.7} />
        <House p={HOME} />
        {dirs.map(([x, y], i) => <Arr key={i} a={HOME} b={px(g, x, y)} color={C.ink} w={9} p={ease(f, c(0, 0.1 + 0.06 * i), 10)} />)}
        <Bug p={HOME} />
        <CoinSvg p={[1250, 300]} color={BLUE} top="NE ↗" bottom="SW ↙" r={120} size={46} o={ease(f, c(0, 0.6), 12)} />
        <CoinSvg p={[1600, 300]} color={ORG} top="NW ↖" bottom="SE ↘" r={120} size={46} o={ease(f, c(0, 0.75), 12)} />
        <Compass c={COMPASS} />
      </Stage>
      <Txt x={1000} y={500} start={c(1, 0.1)} w={860} size={58} color={PUR}>one coin, then multiply</Txt>
      <Eq x={1090} y={600} start={c(1, 0.4)} tex={'\\left(\\dfrac{35}{128}\\right)^2'} size={84} color={GRN} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-balance': Balance,
  'sol1-cases': Cases,
  'sol1-total': Total,
  'sol2-coins': Coins,
  'sol2-home': Home2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "Lost for Good?", a dot grid with the house and a bug away from home. No numbers.
export const Thumb: React.FC = () => {
  const g: G = { ox: 0, oy: 0, u: 92 };
  const route = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 1]];
  const bug = px(g, 2, 1);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<><span style={{ color: RED }}>Lost</span> for</>, 'Good?']}>
      <svg viewBox="-330 -310 660 620" style={{ width: '100%', height: '100%' }}>
        <GridDots g={g} r={11} />
        <polyline points={route.map(([x, y]) => px(g, x, y).join(',')).join(' ')} fill="none" stroke={PUR} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
        {[[0, 1], [1, 0], [0, -1], [-1, 0]].map(([dx, dy], i) => <Arr key={i} a={bug} b={[bug[0] + dx * 70, bug[1] - dy * 70]} color={C.muted} w={9} />)}
        <House p={px(g, 0, 0)} s={1.5} />
        <Bug p={bug} s={1.5} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
