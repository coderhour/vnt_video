import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-w-inside-a-w';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
type M = (x: number, y: number) => Pt;
const GREEN = C.primary; // the W curve
const PUR = C.violet; // level line / k line
const RED = C.red;
const GOLD = C.amber; // the y = 0 hit
const OK = C.green;
const BLUE = C.blue;
const ORG = '#f97316';
const GREY = '#b8bfcc';
const SOFT = '#8a91a0';

// ---------- the function: SAME formula as verify.py ----------
const p = (x: number) => 2 * (x - 3) ** 2 - 7;
const F = (x: number) => Math.abs(p(x));
const G = (y: number) => Math.abs((y - 5) ** 2 - 11); // the variant
const Z1 = 3 - Math.sqrt(3.5);
const Z2 = 3 + Math.sqrt(3.5);
const V1 = 5 - Math.sqrt(11);
const V2 = 5 + Math.sqrt(11);

/** All y with F(y) = h (c = 2, a = 3, b = 7): the outer pair, plus the inner pair when h <= 7. Deduplicated, sorted. */
const xsOf = (h: number): number[] => {
  const r: number[] = [];
  const a = Math.sqrt((7 + h) / 2);
  r.push(3 - a, 3 + a);
  if (h <= 7 + 1e-9) {
    const b = Math.sqrt(Math.max(0, (7 - h) / 2));
    r.push(3 - b, 3 + b);
  }
  r.sort((u, v) => u - v);
  return r.filter((v, i) => i === 0 || Math.abs(v - r[i - 1]) > 1e-9);
};
/** How many x's give f(x) = y (the 4 / 3 / 2 table). */
const N = (y: number) => (y < -1e-9 ? 0 : Math.abs(y) < 1e-9 ? 2 : y < 7 - 1e-9 ? 4 : Math.abs(y - 7) < 1e-9 ? 3 : 2);
const colorOf = (y: number) => (Math.abs(y) < 1e-9 ? GOLD : y < 7 - 1e-9 ? OK : Math.abs(y - 7) < 1e-9 ? BLUE : ORG);

const mk = (ox: number, oy: number, sx: number, sy: number): M => (x, y) => [ox + x * sx, oy - y * sy];

// the W graph shared by every Solution 1 scene (the input is x in layer 1, y in layer 2: same picture, renamed)
const M1 = mk(272, 722, 95, 44);
const W1 = { xl: -1.5, xr: 7.5, yb: -1.4, yt: 13.3 };

// ---------- drawing helpers ----------
const pathD = (m: M, fn: (x: number) => number, a: number, b: number, n = 240, extra: number[] = []) => {
  const xs = [...range(n + 1).map((i) => a + ((b - a) * i) / n), ...extra.filter((e) => e > a && e < b)].sort((u, v) => u - v);
  return 'M ' + xs.map((x) => m(x, fn(x)).join(' ')).join(' L ');
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end'; weight?: number }> = ({ p: pt, text, color = C.ink, size = 38, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={pt[0]} y={pt[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p: pt, color = GREEN, r = 15, o = 1 }) =>
  o <= 0 ? null : <circle cx={pt[0]} cy={pt[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;

const Ring: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p: pt, color = RED, o = 1, r = 30 }) =>
  o <= 0 ? null : <circle cx={pt[0]} cy={pt[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const HLine: React.FC<{ m: M; y: number; xl: number; xr: number; color?: string; o?: number; w?: number; dash?: boolean }> = ({ m, y, xl, xr, color = PUR, o = 1, w = 6, dash = true }) =>
  o <= 0 ? null : <line x1={m(xl, y)[0]} y1={m(xl, y)[1]} x2={m(xr, y)[0]} y2={m(xr, y)[1]} stroke={color} strokeWidth={w} strokeDasharray={dash ? '18 12' : undefined} opacity={o} />;

type Win = { xl: number; xr: number; yb: number; yt: number };

/** Axes with tick labels (always drawn: x and y scales differ). `children` are clipped to the window, `over` is not. */
const Gr: React.FC<{ m: M; id: string; win: Win; xticks: number[]; yticks: number[]; xName: string; yName: string; tickO?: number; lab?: number; o?: number; ylab?: number; children?: React.ReactNode; over?: React.ReactNode }> = ({
  m, id, win, xticks, yticks, xName, yName, tickO = 1, lab = 34, o = 1, ylab, children, over,
}) => {
  const [x0, y0] = m(win.xl, win.yt);
  const [x1, y1] = m(win.xr, win.yb);
  const [ox, oy] = m(0, 0);
  return (
    <g opacity={o}>
      <clipPath id={id}><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} /></clipPath>
      <line x1={x0} y1={oy} x2={x1} y2={oy} stroke={GREY} strokeWidth={3} />
      <line x1={ox} y1={y0} x2={ox} y2={y1} stroke={GREY} strokeWidth={3} />
      <g clipPath={`url(#${id})`}>{children}</g>
      {xticks.map((v) => (
        <g key={`x${v}`}>
          <line x1={m(v, 0)[0]} y1={oy - 7} x2={m(v, 0)[0]} y2={oy + 7} stroke={SOFT} strokeWidth={3} />
          <Lbl p={[m(v, 0)[0], oy + lab * 1.3]} text={String(v)} size={lab} color={C.muted} o={tickO} />
        </g>
      ))}
      {yticks.filter((v) => v !== 0).map((v) => (
        <g key={`y${v}`}>
          <line x1={ox - 7} y1={m(0, v)[1]} x2={ox + 7} y2={m(0, v)[1]} stroke={SOFT} strokeWidth={3} />
          <Lbl p={[ylab === undefined ? ox - lab * 0.9 : m(ylab, 0)[0], m(0, v)[1]]} text={String(v).replace('-', '−')} size={lab} color={C.muted} />
        </g>
      ))}
      <Lbl p={[x1 - 10, oy - 34]} text={xName} size={40} color={C.ink} anchor="end" />
      <Lbl p={[ox + 16, y0 + 22]} text={yName} size={40} color={C.ink} anchor="start" />
      {over}
    </g>
  );
};

const Wcurve: React.FC<{ m: M; fn?: (x: number) => number; a: number; b: number; extra?: number[]; color?: string; w?: number; o?: number; dash?: string }> = ({ m, fn = F, a, b, extra = [Z1, Z2], color = GREEN, w = 11, o = 1, dash }) =>
  o <= 0 ? null : <path d={pathD(m, fn, a, b, 260, extra)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;

/** A maths line on a panel. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number; end?: number }> = ({ x, y, tex, start, size = 54, color = C.ink, opacity = 1, end }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity * out }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const KChip: React.FC<{ x: number; y: number; w?: number; h?: number; label: string; state?: 'idle' | 'ok' | 'bad' | 'gold' | 'dash' | 'counted'; o?: number; size?: number }> = ({ x, y, w = 54, h = 56, label, state = 'idle', o = 1, size = 32 }) => {
  if (o <= 0) return null;
  const bg = state === 'ok' ? OK : state === 'bad' ? RED : state === 'gold' ? GOLD : state === 'counted' ? C.violetSoft : state === 'dash' ? 'transparent' : C.card;
  const fg = state === 'ok' || state === 'bad' || state === 'gold' ? '#fff' : state === 'counted' ? PUR : C.muted;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, background: bg, color: fg, border: state === 'dash' ? `3px dashed ${GREY}` : `2px solid ${state === 'idle' ? C.line : state === 'counted' ? PUR : 'transparent'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: o, boxShadow: state === 'idle' ? 'none' : '0 4px 12px rgba(30,40,80,0.10)' }}>
      {label}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; o?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, o = 1, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const Hatch: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <pattern id={id} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={16} height={16} fill="#eceef4" />
      <line x1={0} y1={0} x2={0} y2={16} stroke="#aab1c0" strokeWidth={5} />
    </pattern>
  </defs>
);

const FFX = 'f(f(x))=k';
const QTEX = 'f(x)=\\left|\\,2x^2-12x+11\\,\\right|';
const CHOICES = ['8', '10', '11', '12', '25'];

// ---------- small W graphs for the question scenes ----------
const MiniW: React.FC<{ m: M; id: string; fn?: (x: number) => number; win: Win; xticks: number[]; yticks: number[]; extra?: number[]; children?: React.ReactNode; draw?: number; o?: number }> = ({ m, id, fn = F, win, xticks, yticks, extra = [Z1, Z2], children, draw = 1, o = 1 }) => (
  <Stage>
    <Gr m={m} id={id} win={win} xticks={xticks} yticks={yticks} xName="x" yName="y" o={o} lab={30}>
      <Wcurve m={m} fn={fn} a={win.xl + (win.xr - win.xl) * (1 - draw)} b={win.xr} extra={extra} w={9} />
      {children}
    </Gr>
  </Stage>
);
const MQ = mk(1190, 500, 80, 28);
const WQ: Win = { xl: -0.6, xr: 6.6, yb: -0.6, yt: 13.3 };

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const win = { xl: -0.6, xr: 6.6, yb: -1, yt: 13.3 };
  const l1 = at(scene, 1, 0.0);
  const hh = interpolate(f, [l1, l1 + 35, l1 + 70, l1 + 90], [2, 9.5, 4.2, 6], clamp); // slides up and down, no numbers on it
  const lo = ease(f, l1 - 6, 8);
  const drop = ease(f, at(scene, 0, 0.3), 14);
  const cross = ease(f, at(scene, 0, 0.78), 10);
  return (
    <>
      <Stage>
        <Gr m={m} id="in-clip" win={win} xticks={[0, 1, 2, 3, 4, 5, 6]} yticks={[0, 5, 10]} xName="x" yName="y">
          <Wcurve m={m} a={win.xl} b={win.xr} />
          <HLine m={m} y={hh} xl={win.xl} xr={win.xr} o={lo} />
        </Gr>
        <Lbl p={[m(6.5, hh)[0] - 10, m(6.5, hh)[1] - 30]} text="k" size={48} color={PUR} o={lo} anchor="end" />
      </Stage>
      <div style={{ position: 'absolute', left: 1090, top: 120, whiteSpace: 'nowrap', ...fadeUp(f, 4) }}>
        <Tex tex={FFX} size={96} />
      </div>
      <Text x={1090} y={250} w={760} size={46} weight={800} color={C.muted} style={fadeUp(f, 14)}>at least 6 solutions?</Text>
      <div style={{ position: 'absolute', left: 1230, top: 360, opacity: drop, transform: `translateY(${(1 - drop) * -60}px)`, fontSize: 230, fontWeight: 900, color: C.ink, lineHeight: 1 }}>11</div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <line x1={1200} y1={400} x2={1200 + 280 * cross} y2={400 + 220 * cross} stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={cross > 0 ? 1 : 0} />
        <line x1={1480} y1={400} x2={1480 - 280 * cross} y2={400 + 220 * cross} stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={cross > 0 ? 1 : 0} />
      </svg>
    </>
  );
};

const QTitle: React.FC<{ scene: Scene; second?: boolean }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Card x={100} y={140} w={1000} style={fadeUp(f, 0)}>
      <div style={{ ...fadeUp(f, 0), fontSize: 48, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 22 }}>
        Let <Tex tex={QTEX} size={54} />
      </div>
      <div style={{ ...fadeUp(f, 4), fontSize: 48, fontWeight: 600, lineHeight: 1.5, marginTop: 18 }}>
        For how many integers k does <Tex tex={FFX} size={56} /> have at least six different real solutions?
      </div>
    </Card>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; items: string[] }> = ({ x, y, start, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {items.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ opacity: 0.55, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = at(scene, 0, 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 680, ...fadeUp(f, hi + 4) }} />
      <QTitle scene={scene} />
      <ChoiceRow x={100} y={560} start={(i) => at(scene, 3, 0.1 + i * 0.17)} items={CHOICES} />
      <MiniW m={MQ} id="q-clip" win={WQ} xticks={[0, 2, 4, 6]} yticks={[0, 5, 10]} draw={ease(f, 10, 30)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={140} w={1000}>
        <div style={{ fontSize: 48, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 22 }}>
          Let <Tex tex={QTEX} size={54} />
        </div>
        <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.5, marginTop: 18 }}>
          For how many <Mark on={at(scene, 0, 0.3)}>integers k</Mark> does <Mark on={at(scene, 0, 0.6)}><Tex tex={FFX} size={56} /></Mark> have <Mark on={at(scene, 1, 0.2)}>at least six</Mark> different real solutions?
        </div>
      </Card>
      <Pill x={110} y={590} color={PUR} style={{ ...fadeUp(f, at(scene, 1, 0.5)), fontSize: 46 }}>≥ 6 different x’s</Pill>
      <MiniW m={MQ} id="a-clip" win={WQ} xticks={[0, 2, 4, 6]} yticks={[0, 5, 10]} />
    </>
  );
};

const PM = mk(300, 760, 100, 20);
const makePause = (prompt: React.ReactNode, id: string, fn: (x: number) => number, win: Win, m: M, xticks: number[], yticks: number[], extra: number[]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 140, width: 1000, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4) }}>{prompt}</div>
      <Stage>
        <Gr m={m} id={id} win={win} xticks={xticks} yticks={yticks} xName="x" yName="y" lab={30}>
          <Wcurve m={m} fn={fn} a={win.xl} b={win.xr} extra={extra} w={9} />
        </Gr>
      </Stage>
      <Countdown scene={scene} seconds={5} x={1480} y={520} tick={TICK} />
    </>
  );
};

const Try1 = makePause(
  <>
    <Tex tex={QTEX} size={54} />
    <div style={{ marginTop: 6 }}>
      <Tex tex={FFX} size={56} /> <span style={{ color: C.muted }}>how many k give <span style={{ whiteSpace: 'nowrap' }}>≥ 6 solutions?</span></span>
    </div>
  </>,
  'try1-clip', F, { xl: -0.6, xr: 6.6, yb: -0.6, yt: 13.3 }, PM, [0, 2, 4, 6], [0, 5, 10], [Z1, Z2],
);

const SolShape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const MS = mk(272, 540, 95, 30);
  const win = { xl: -1.5, xr: 7.5, yb: -8.4, yt: 13.5 };
  const PANEL = 1090;
  const t = ease(f, at(scene, 2, 0.45), 45);
  const dashDraw = ease(f, at(scene, 0, 0.15), 45);
  const pd = (x: number) => (x > Z1 && x < Z2 ? p(x) * (1 - 2 * t) : Math.abs(p(x)));
  const solid = ease(f, at(scene, 2, 0.4), 6);
  const bumpO = ease(f, at(scene, 2, 0.88), 10);
  const vert = ease(f, at(scene, 2, 0.12), 8);
  return (
    <>
      <Stage>
        <Gr m={MS} id="sh-clip" win={win} xticks={[0, 1, 2, 3, 4, 5, 6]} yticks={[-7, 0, 7]} xName="x" yName="y" lab={32}>
          <path d={pathD(MS, p, win.xl, win.xl + (win.xr - win.xl) * dashDraw, 200)} fill="none" stroke={t > 0.5 ? GREY : SOFT} strokeWidth={8} strokeDasharray="16 12" opacity={1 - t * 0.7} />
          {solid > 0 && <path d={pathD(MS, pd, win.xl, win.xr, 260, [Z1, Z2])} fill="none" stroke={GREEN} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={solid} />}
        </Gr>
        <Dot p={MS(3, -7)} color={PUR} o={vert * (1 - t)} />
        <Lbl p={[MS(3, -7)[0] + 24, MS(3, -7)[1] + 6]} text="(3, −7)" size={36} color={PUR} anchor="start" o={vert * (1 - t)} />
        <line x1={MS(3, 0)[0]} y1={MS(3, 0)[1]} x2={MS(3, 7)[0]} y2={MS(3, 7)[1]} stroke={PUR} strokeWidth={6} opacity={bumpO} />
        <Dot p={MS(3, 7)} color={PUR} o={bumpO} />
        <Lbl p={[MS(3, 3.5)[0] + 18, MS(3, 3.5)[1]]} text="7 high" size={42} color={PUR} anchor="start" o={bumpO} />
      </Stage>
      <Eq x={PANEL} y={140} start={at(scene, 0, 0.1)} tex={QTEX} size={54} />
      <Eq x={PANEL} y={250} start={at(scene, 0, 0.6)} tex="2x^2-12x+11" size={52} />
      <Eq x={PANEL} y={340} start={at(scene, 1, 0.04)} tex="=2(x^2-6x)+11" size={52} />
      <Eq x={PANEL} y={430} start={at(scene, 1, 0.34)} tex="=2(x-3)^2-18+11" size={52} />
      <Eq x={PANEL} y={520} start={at(scene, 1, 0.62)} tex={'=2(x-3)^2-7'} size={58} color={GREEN} />
      <Eq x={PANEL} y={640} start={at(scene, 2, 0.1)} tex={'f(x)=\\left|\\,2(x-3)^2-7\\,\\right|'} size={54} />
      <Pill x={PANEL} y={750} color={GREEN} style={{ ...fadeUp(f, at(scene, 2, 0.9)), fontSize: 40 }}>the W: bars flip the dip up</Pill>
    </>
  );
};

const TABLE = [
  { tex: '0<y<7', n: 4, c: OK },
  { tex: 'y=7', n: 3, c: BLUE },
  { tex: 'y>7', n: 2, c: ORG },
  { tex: 'y=0', n: 2, c: GOLD },
  { tex: 'y<0', n: 0, c: GREY },
];

const Layer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const win = W1;
  const PANEL = 1090;
  // the line STEPS between heights (never tweened); [frame, height]
  const steps: [number, number][] = [
    [at(scene, 0, 0.45), 2.5], [at(scene, 0, 0.62), 9], [at(scene, 0, 0.8), 5.5],
    [at(scene, 1, 0.0), 4], [at(scene, 2, 0.0), 7], [at(scene, 3, 0.0), 10], [at(scene, 4, 0.0), 0], [at(scene, 4, 0.52), -1],
  ];
  let h: number | null = null;
  let hf = 0;
  for (const [fr, hv] of steps) if (f >= fr) { h = hv; hf = fr; }
  const rowAt = [at(scene, 1, 0.55), at(scene, 2, 0.6), at(scene, 3, 0.55), at(scene, 4, 0.3), at(scene, 4, 0.78)];
  const counted = [f >= at(scene, 1, 0.25), f >= at(scene, 2, 0.2), f >= at(scene, 3, 0.2), f >= at(scene, 4, 0.1), f >= at(scene, 4, 0.55)];
  const ci = counted.lastIndexOf(true);
  const showCount = f >= at(scene, 1, 0.25) && h !== null;
  const xs = h === null || h < 0 ? [] : xsOf(h);
  const r = 15 * (0.55 + 0.45 * ease(f, hf, 6));
  return (
    <>
      <Stage>
        <Gr m={m} id="l1-clip" win={win} xticks={[0, 1, 2, 3, 4, 5, 6]} yticks={[0, 4, 7, 10]} xName="x" yName="y" ylab={-1.3} tickO={h !== null && h < 0 ? 0.15 : 1}>
          <Wcurve m={m} a={win.xl} b={win.xr} />
          {h !== null && <HLine m={m} y={h} xl={-0.95} xr={win.xr} />}
          {xs.map((x, i) => <Dot key={i} p={m(x, h as number)} color={h === 0 ? GOLD : OK} r={r} />)}
          {h === 7 && <Ring p={m(3, 7)} color={BLUE} o={ease(f, hf + 6, 8)} r={30} />}
        </Gr>
        {h !== null && <Lbl p={[m(-0.9, h)[0], m(-0.9, h)[1] - 30]} text="y" size={46} color={PUR} anchor="start" />}
        {h !== null && h < 0 && <Lbl p={[m(3, -1)[0], m(3, -1)[1] + 36]} text="no hits" size={38} color={SOFT} />}
      </Stage>
      <Text x={PANEL} y={130} w={760} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.1))}>how many x’s with f(x) = y ?</Text>
      <div style={{ position: 'absolute', left: PANEL, top: 205, fontSize: 60, fontWeight: 900, color: PUR, opacity: showCount ? 1 : 0 }}>
        hits: {ci >= 0 ? TABLE[ci].n : ''}
      </div>
      {TABLE.map((row, i) => (
        <div key={i} style={{ position: 'absolute', left: PANEL, top: 310 + i * 100, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, rowAt[i]), whiteSpace: 'nowrap' }}>
          <Tex tex={row.tex} size={56} color={C.ink} />
          <span style={{ fontSize: 50, color: C.muted }}>→</span>
          <span style={{ fontSize: 66, fontWeight: 900, color: row.c === GREY ? SOFT : row.c, minWidth: 40 }}>{row.n}</span>
        </div>
      ))}
    </>
  );
};

const Box: React.FC<{ x: number; y: number; label: string; kind: 'val' | 'fn'; o: number; hot?: boolean }> = ({ x, y, label, kind, o, hot }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 96, borderRadius: kind === 'val' ? 48 : 20, background: kind === 'fn' ? PUR : C.card, color: kind === 'fn' ? '#fff' : C.ink, border: `4px solid ${hot ? GREEN : kind === 'fn' ? PUR : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, fontStyle: kind === 'fn' ? 'italic' : 'normal', opacity: o, boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>
    {label}
  </div>
);

const Layer2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const win = W1;
  const PANEL = 1090;
  const toY = f >= at(scene, 2, 0);
  const forb = ease(f, at(scene, 2, 0.55), 18);
  const dot = ease(f, at(scene, 3, 0.35), 10);
  const chain = [['x', 'val'], ['f', 'fn'], ['y', 'val'], ['f', 'fn'], ['k', 'val']] as const;
  const stamp = ease(f, at(scene, 1, 0.62), 10);
  return (
    <>
      <Stage>
        <Hatch id="hatch-l2" />
        <rect x={m(win.xl, win.yt)[0]} y={m(win.xl, win.yt)[1]} width={m(0, 0)[0] - m(win.xl, 0)[0]} height={m(0, win.yb)[1] - m(0, win.yt)[1]} fill="url(#hatch-l2)" opacity={forb * 0.9} />
        <Gr m={m} id="l2-clip" win={win} xticks={[0, 1, 2, 3, 4, 5, 6, 7]} yticks={[0, 7]} ylab={-1.3} xName={toY ? 'y' : 'x'} yName={toY ? 'f(y)' : 'f(x)'}>
          <Wcurve m={m} a={win.xl} b={0} o={1 - forb * 0.65} color={forb > 0.5 ? SOFT : GREEN} />
          <Wcurve m={m} a={0} b={win.xr} />
        </Gr>
        <line x1={m(0, win.yt)[0]} y1={m(0, win.yt)[1]} x2={m(0, win.yb)[0]} y2={m(0, win.yb)[1]} stroke={C.ink} strokeWidth={9} opacity={forb} />
        <Dot p={m(0, 11)} color={PUR} o={dot} r={17} />
        <Lbl p={[m(0, 11)[0] + 28, m(0, 11)[1] - 4]} text="f(0) = 11" size={44} color={PUR} anchor="start" o={dot} />
        <Lbl p={[m(-0.75, 9.5)[0], m(-0.75, 9.5)[1]]} text="no y < 0" size={30} color={SOFT} o={forb} />
      </Stage>
      {chain.map(([lab, kind], i) => (
        <Box key={i} x={PANEL + i * 150} y={150} label={lab} kind={kind} o={ease(f, at(scene, 0, 0.15 + i * 0.1), 10)} hot={(i === 2 && f >= at(scene, 0, 0.55)) || (i === 4 && f >= at(scene, 1, 0.0))} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Text key={i} x={PANEL + 96 + i * 150 - 4} y={160} w={58} size={54} weight={900} color={C.muted} style={{ opacity: ease(f, at(scene, 0, 0.2 + i * 0.1), 10) }}>→</Text>
      ))}
      <Eq x={PANEL} y={300} start={at(scene, 0, 0.6)} tex="y=f(x)" size={60} />
      <Eq x={PANEL} y={410} start={at(scene, 1, 0.05)} tex="f(y)=k" size={60} />
      <div style={{ position: 'absolute', left: PANEL, top: 540, opacity: stamp, transform: `rotate(-4deg) scale(${1.4 - 0.4 * stamp})`, transformOrigin: 'left center' }}>
        <div style={{ display: 'inline-block', border: `8px solid ${RED}`, color: RED, borderRadius: 22, padding: '6px 34px', fontSize: 84, fontWeight: 900 }}>
          y ≥ 0
        </div>
      </div>
      <Text x={PANEL} y={700} w={760} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.75))}>f is an absolute value</Text>
    </>
  );
};

// ---------- the sweep ----------
const sumTex = (k: number) => {
  const ys = xsOf(k).filter((y) => y > -1e-9);
  const terms = ys.map((y) => ({ n: N(y), gold: Math.abs(y) < 1e-9 }));
  const total = terms.reduce((s, t) => s + t.n, 0);
  const str = terms.map((t) => (t.gold ? `\\textcolor{#f59f0a}{${t.n}}` : String(t.n))).join('+');
  return terms.length === 1 ? str : `${str}=${total}`;
};
const totalOf = (k: number) => xsOf(k).filter((y) => y > -1e-9).reduce((s, y) => s + N(y), 0);

const Sweep: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const win = W1;
  const PANEL = 1090;
  const t = (i: number, x = 0) => at(scene, i, x);
  const KS: [number, number][] = [
    [t(2, 0.08), 0], [t(3, 0.0), 1], [t(3, 0.16), 2], [t(3, 0.3), 3], [t(3, 0.68), 4], [t(3, 0.8), 5], [t(3, 0.9), 6],
    [t(4, 0.08), 7], [t(5, 0.0), 8], [t(5, 0.36), 9], [t(5, 0.68), 10], [t(6, 0.1), 11], [t(8, 0.1), 12],
  ];
  let k: number | null = f >= t(1, 0.45) ? 0 : null;
  let kf = t(1, 0.45);
  for (const [fr, kk] of KS) if (f >= fr) { k = kk; kf = fr; }
  const dotsOn = f >= t(2, 0.08) && k !== null;
  const CT = [t(2, 0.6), t(3, 0.1), t(3, 0.26), t(3, 0.4), t(3, 0.78), t(3, 0.88), t(3, 0.96), t(4, 0.55), t(5, 0.12), t(5, 0.46), t(5, 0.8), t(7, 0.4), t(8, 0.6)];
  const cardOn = dotsOn && !(k === 11 && f < t(7, 0)) && !(k === 12 && f < t(8, 0.3));
  const ghost = ease(f, t(1, 0.62), 8) * (1 - ease(f, t(1, 0.96), 8));
  const l9 = t(9, 0);
  const out9 = 1 - ease(f, l9 + 4, 12);
  const ys = k === null ? [] : xsOf(k);
  const r = 15 * (0.55 + 0.45 * ease(f, kf, 6));
  const bandO = (a: number) => ease(f, a, 10);
  const b0 = bandO(t(0, 0.1));
  const b1 = bandO(t(0, 0.45));
  const b2 = bandO(t(0, 0.7));
  const b3 = bandO(t(0, 0.82));
  const [ax0, ay0] = m(0, 0);
  const pulse = k === 11 && f >= t(6, 0.35) ? 30 + 7 * Math.sin((f - t(6, 0.35)) / 4) : 0;
  const chipX = (i: number) => PANEL + i * 58;
  const bracket = ease(f, t(9, 0.12), 24);
  return (
    <>
      <Stage>
        <Hatch id="hatch-sw" />
        <rect x={m(win.xl, win.yt)[0]} y={m(win.xl, win.yt)[1]} width={m(0, 0)[0] - m(win.xl, 0)[0]} height={m(0, win.yb)[1] - m(0, win.yt)[1]} fill="url(#hatch-sw)" opacity={0.9} />
        <Gr m={m} id="sw-clip" win={win} xticks={[0, 1, 2, 3, 4, 5, 6, 7]} yticks={[0, 5, 10]} ylab={-1.3} xName="y" yName="f(y)" tickO={1 - 0.85 * ghost}
          over={
            <>
              {/* colour the y-axis by how many x's each y brings */}
              <line x1={ax0} y1={ay0} x2={m(7, 0)[0]} y2={ay0} stroke={OK} strokeWidth={16} opacity={0.6 * b1} strokeLinecap="butt" />
              <line x1={m(7, 0)[0]} y1={ay0} x2={m(7.5, 0)[0]} y2={ay0} stroke={ORG} strokeWidth={16} opacity={0.7 * b3} />
              <line x1={m(7, 0)[0]} y1={ay0 - 18} x2={m(7, 0)[0]} y2={ay0 + 18} stroke={BLUE} strokeWidth={9} opacity={b2} />
              <circle cx={ax0} cy={ay0} r={14} fill={GOLD} stroke="#fff" strokeWidth={4} opacity={b0} />
              <Lbl p={[ax0, ay0 + 92]} text="×2" size={42} color={GOLD} o={b0} />
              <Lbl p={[m(3.5, 0)[0], ay0 + 92]} text="×4" size={46} color={OK} o={b1} />
              <Lbl p={[m(6.7, 0)[0], ay0 - 52]} text="×3" size={42} color={BLUE} o={b2} />
              <Lbl p={[m(7.3, 0)[0] + 18, ay0 + 92]} text="×2" size={42} color={ORG} o={b3} />
            </>
          }>
          <Wcurve m={m} a={win.xl} b={0} o={0.35} color={SOFT} />
          <Wcurve m={m} a={0} b={win.xr} />
          {k !== null && f < l9 + 40 && <HLine m={m} y={k} xl={-0.95} xr={win.xr} o={out9} />}
          {ghost > 0 && <HLine m={m} y={-1} xl={-0.95} xr={win.xr} color={SOFT} o={ghost} />}
          {dotsOn && out9 > 0 && ys.map((y, i) => {
            const bad = y < -1e-9;
            const q = m(y, k as number);
            return (
              <g key={i} opacity={out9}>
                {!bad && <line x1={q[0]} y1={q[1]} x2={q[0]} y2={ay0} stroke={colorOf(y)} strokeWidth={5} strokeDasharray="10 8" />}
                {bad ? <circle cx={q[0]} cy={q[1]} r={r} fill={C.bg} stroke={SOFT} strokeWidth={6} /> : <circle cx={q[0]} cy={q[1]} r={r} fill={colorOf(y)} stroke="#fff" strokeWidth={4} />}
                {!bad && <circle cx={q[0]} cy={ay0} r={9} fill={colorOf(y)} />}
              </g>
            );
          })}
          {k !== null && k >= 8 && k <= 10 && <Ring p={m(3, 7)} color={BLUE} r={26} o={0.9} />}
          
        </Gr>
        <line x1={m(0, win.yt)[0]} y1={m(0, win.yt)[1]} x2={m(0, win.yb)[0]} y2={m(0, win.yb)[1]} stroke={C.ink} strokeWidth={7} opacity={0.8} />
        {pulse > 0 && out9 > 0 && <circle cx={m(0, 11)[0]} cy={m(0, 11)[1]} r={pulse} fill="none" stroke={GOLD} strokeWidth={7} />}
        {k !== null && f < l9 + 40 && <Lbl p={[m(-0.9, k)[0], m(-0.9, k)[1] - 30]} text="k" size={46} color={PUR} anchor="start" o={out9} />}
        {ghost > 0.3 && <Lbl p={[m(3.5, -1)[0], m(3.5, -1)[1] + 4]} text="k = −1: no hits" size={34} color={SOFT} o={ghost} />}
        {k === 8 || k === 9 || k === 10 ? <Lbl p={[m(3, 5.2)[0], m(3, 5.2)[1]]} text="bump" size={30} color={BLUE} /> : null}
        {k === 12 && f >= t(8, 0.3) && out9 > 0 && <Lbl p={[m(-0.08, 12)[0] - 14, m(-0.08, 12)[1] + 44]} text="−0.08 ✗" size={34} color={RED} anchor="end" />}
      </Stage>
      <div style={{ opacity: out9 }}>
        {k !== null && f >= t(1, 0.45) && (
          <div style={{ position: 'absolute', left: PANEL, top: 120, ...fadeUp(f, t(1, 0.45)) }}>
            <Tex tex={`k=${k}`} size={80} color={PUR} />
          </div>
        )}
        {dotsOn && cardOn && k !== null && (
          <div style={{ position: 'absolute', left: PANEL, top: 250, width: 40, fontSize: 34, whiteSpace: 'nowrap', color: C.muted, fontWeight: 700 }}>
            y ≈ {ys.map((y) => y.toFixed(3).replace(/\.?0+$/, '').replace('-', '−')).join(',  ')}
          </div>
        )}
        {dotsOn && cardOn && k !== null && (
          <Card x={PANEL} y={320} w={760} h={150} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', whiteSpace: 'nowrap' }}>
            <Tex tex={sumTex(k)} size={64} />
            <div style={{ marginLeft: 'auto', width: 74, height: 74, borderRadius: 37, background: totalOf(k) >= 6 ? OK : RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{totalOf(k) >= 6 ? '✓' : '✗'}</div>
          </Card>
        )}
      </div>
      {/* k chips, no running total */}
      <div style={{ position: 'absolute', left: PANEL, top: 505, fontSize: 34, fontWeight: 800, color: C.muted, opacity: ease(f, t(1, 0.5), 10) }}>k =</div>
      {range(13).map((i) => (
        <KChip key={i} x={chipX(i)} y={560} label={String(i)} state={f >= CT[i] ? (i === 12 ? 'bad' : 'ok') : 'idle'} o={ease(f, t(1, 0.5) + i * 2, 8)} />
      ))}
      {bracket > 0 && (
        <>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <path d={`M ${chipX(0)} 636 L ${chipX(0)} 664 L ${chipX(0) + (chipX(11) + 54 - chipX(0)) * bracket} 664 L ${chipX(0) + (chipX(11) + 54 - chipX(0)) * bracket} 636`} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ position: 'absolute', left: PANEL, top: 690, fontSize: 44, fontWeight: 900, color: OK, opacity: ease(f, t(9, 0.3), 10) }}>k = 0 to 11</div>
        </>
      )}
      <Answer x={PANEL + 190} y={330} value="12" chime={CHIME} start={t(9, 0.72)} />
      <Pill x={PANEL + 360} y={290} color={OK} style={{ ...fadeUp(f, t(9, 0.78)), fontSize: 50 }}>Choice D</Pill>
      <Confetti x={PANEL + 190} y={330} start={t(9, 0.72)} seed={12} />
    </>
  );
};

// ---------- solution 2 ----------
const SM = mk(1310, 470, 60, 1);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const X = 100;
  const sx = (v: number) => SM(v, 0)[0];
  const sy = SM(0, 0)[1];
  const stripO = ease(f, t(3, 0.1), 14);
  const ab = ease(f, t(3, 0.35), 14);
  const kk = Math.round(interpolate(f, [t(7, 0.15), t(7, 0.75)], [0, 11], clamp));
  const slide = f >= t(6, 0.3) && f < t(8, 0.0);
  const yl = 3 - Math.sqrt((7 + kk) / 2);
  const wallO = ease(f, t(6, 0.2), 12);
  const k11 = ease(f, t(8, 0.1), 10);
  return (
    <>
      <Eq x={X} y={125} start={t(0, 0.2)} tex="f(y)=k" size={68} end={t(1, 0)} />
      <Pill x={X} y={250} color={PUR} style={{ ...fadeUp(f, t(0, 0.45)), fontSize: 40, opacity: ease(f, t(0, 0.45), 12) * (1 - ease(f, t(1, 0), 10)) }}>the algebra way</Pill>
      <Eq x={X} y={125} start={t(1, 0.05)} tex="|\,2(y-3)^2-7\,|=k" size={48} end={t(3, 0)} />
      <Eq x={X} y={205} start={t(1, 0.4)} tex="2(y-3)^2-7=k\ \text{ or }\ -k" size={48} end={t(3, 0)} />
      <Eq x={X} y={285} start={t(1, 0.72)} tex={'(y-3)^2=\\dfrac{7+k}{2}\\ \\text{ or }\\ \\dfrac{7-k}{2}'} size={48} end={t(3, 0)} />
      <Eq x={X} y={445} start={t(2, 0.22)} tex={'y=3\\pm\\sqrt{\\dfrac{7+k}{2}}'} size={52} end={t(6, 0)} />
      <Text x={X + 600} y={500} w={400} size={38} weight={800} color={PUR} style={{ opacity: ease(f, t(2, 0.3), 12) * (1 - ease(f, t(6, 0), 10)) }}>outer pair</Text>
      <Eq x={X} y={610} start={t(2, 0.62)} tex={'y=3\\pm\\sqrt{\\dfrac{7-k}{2}}'} size={52} end={t(5, 0)} />
      <Text x={X + 600} y={665} w={480} size={38} weight={800} color={GREEN} style={{ opacity: ease(f, t(2, 0.7), 12) * (1 - ease(f, t(5, 0), 10)) }}>inner pair (k ≤ 7)</Text>
      {/* l3, l4 */}
      <Eq x={X} y={125} start={t(3, 0.1)} tex={'k\\le7:\\ 3-\\sqrt7\\le y\\le3+\\sqrt7'} size={48} end={t(5, 0)} />
      <Text x={X + 100} y={205} w={600} size={36} weight={700} color={C.muted} style={{ opacity: ease(f, t(3, 0.45), 12) * (1 - ease(f, t(5, 0), 10)) }}>≈ 0.35 … 5.65</Text>
      <Eq x={X} y={285} start={t(4, 0.2)} tex={'4\\text{ x’s each}\\times\\text{ at least }2\\ y\\text{’s}\\ \\ge 8'} size={46} end={t(5, 0)} />
      {/* l5: the upper end */}
      <Eq x={X} y={125} start={t(5, 0.2)} tex={'3+\\sqrt{\\dfrac{7+k}{2}}<7'} size={50} end={t(6, 0)} />
      <Eq x={X} y={285} start={t(5, 0.6)} tex={'\\dfrac{7+k}{2}<16\\iff k<25'} size={50} end={t(6, 0)} />
      {/* l6, l7: the wall */}
      <Eq x={X} y={125} start={t(6, 0.1)} tex={'3-\\sqrt{\\dfrac{7+k}{2}}\\ge0'} size={50} end={t(8, 0)} />
      <Eq x={X} y={285} start={t(6, 0.6)} tex={'\\sqrt{\\dfrac{7+k}{2}}\\le3'} size={50} end={t(8, 0)} />
      <Eq x={X} y={445} start={t(7, 0.1)} tex={'\\dfrac{7+k}{2}\\le9\\iff k\\le11'} size={50} end={t(8, 0)} />
      {/* l8: k = 11 */}
      <Eq x={X} y={125} start={t(8, 0.1)} tex={'k=11:\\ y=3\\pm3=0,\\ 6'} size={52} end={t(9, 0.1)} />
      <Eq x={X} y={245} start={t(8, 0.45)} tex={'\\textcolor{#f59f0a}{2}+4=6'} size={64} end={t(9, 0.1)} />
      <div style={{ position: 'absolute', left: X + 330, top: 252, width: 66, height: 66, borderRadius: 33, background: OK, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t(8, 0.7), 10) * (1 - ease(f, t(9, 0.1), 10)) }}>✓</div>
      {/* l9 */}
      <Eq x={X} y={125} start={t(9, 0.18)} tex={'k=0,1,2,\\dots,11'} size={56} />
      <Eq x={X} y={245} start={t(9, 0.5)} tex={'12\\text{ integers}'} size={56} color={GREEN} />
      <Answer x={X + 160} y={520} value="12" chime={CHIME} start={t(9, 0.8)} />
      <Pill x={X + 330} y={485} color={OK} style={{ ...fadeUp(f, t(9, 0.84)), fontSize: 46 }}>Choice D</Pill>
      {/* l10 */}
      <Card x={1200} y={620} w={640} o={ease(f, t(10, 0.15), 12)} style={{ fontSize: 40, fontWeight: 800, color: PUR }}>
        Pick this when you want the exact cut-off.
      </Card>
      {/* the y strip */}
      <Stage>
        <Hatch id="hatch-s2" />
        <g opacity={stripO}>
          <rect x={sx(-1.2)} y={sy - 34} width={sx(0) - sx(-1.2)} height={68} fill="url(#hatch-s2)" opacity={wallO} />
          <line x1={sx(-1.2)} y1={sy} x2={sx(8)} y2={sy} stroke={GREY} strokeWidth={4} />
          <line x1={sx(0)} y1={sy} x2={sx(7)} y2={sy} stroke={OK} strokeWidth={16} opacity={0.55} />
          <line x1={sx(0)} y1={sy - 40} x2={sx(0)} y2={sy + 40} stroke={C.ink} strokeWidth={wallO > 0 ? 9 : 4} />
          {[0, 3, 7].map((v) => <Lbl key={v} p={[sx(v), sy + 60]} text={String(v)} size={36} color={C.muted} />)}
          <Lbl p={[sx(8), sy - 40]} text="y" size={42} color={C.ink} anchor="end" />
          <Lbl p={[sx(0.3), sy - 78]} text="0 < y < 7: ×4" size={34} color={OK} anchor="start" o={ease(f, t(3, 0.3), 10)} />
        </g>
        {/* l3: the interval */}
        <g opacity={ab * (1 - ease(f, t(5, 0), 10))}>
          <line x1={sx(3 - Math.sqrt(7))} y1={sy + 100} x2={sx(3 + Math.sqrt(7))} y2={sy + 100} stroke={PUR} strokeWidth={9} strokeLinecap="round" />
          <Dot p={[sx(3 - Math.sqrt(7)), sy + 100]} color={PUR} r={13} />
          <Dot p={[sx(3 + Math.sqrt(7)), sy + 100]} color={PUR} r={13} />
          <Lbl p={[sx(3), sy + 148]} text="all y’s here" size={34} color={PUR} />
        </g>
        {/* l5: upper end at 7 */}
        <g opacity={ease(f, t(5, 0.3), 10) * (1 - ease(f, t(6, 0), 10))}>
          <Dot p={[sx(7), sy]} color={BLUE} r={15} />
          <Lbl p={[sx(7), sy + 108]} text="k = 25: y = 7" size={34} color={BLUE} />
        </g>
        {/* l6-l7: the wall test, left root slides toward 0 */}
        {slide && <Dot p={[sx(yl), sy]} color={kk === 11 ? GOLD : PUR} r={15} />}
        {slide && <Lbl p={[sx(1.6), sy + 150]} text={`k = ${kk}`} size={44} color={PUR} />}
        {/* l8: k = 11 */}
        <g opacity={k11 * (1 - ease(f, t(9, 0.5), 10))}>
          <Dot p={[sx(0), sy]} color={GOLD} r={16} />
          <Dot p={[sx(6), sy]} color={OK} r={16} />
          <Lbl p={[sx(0), sy + 108]} text="y=0: ×2" size={34} color={GOLD} />
          <Lbl p={[sx(6), sy + 108]} text="y=6: ×4" size={34} color={OK} />
        </g>
      </Stage>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const win = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));
  const wA = win(0, t(2, 0));
  const wB = win(t(2, 0), t(4, 0));
  const wC = win(t(4, 0), t(5, 0));
  const wE = ease(f, t(5, 0), 8);
  const X0 = 150;
  const W = 110;
  const slot = (i: number) => X0 + i * W;
  const Head: React.FC<{ letter: string; val: string; o: number; note: string }> = ({ letter, val, o, note }) => (
    <div style={{ position: 'absolute', left: 120, top: 130, display: 'flex', alignItems: 'center', gap: 26, opacity: o }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 56, fontWeight: 900 }}>Choice {letter}: {val}</div>
      <div style={{ fontSize: 42, fontWeight: 800, color: C.muted }}>{note}</div>
    </div>
  );
  const cnt = (a: number, n: number, d = 2.4) => (i: number) => ease(f, a + i * d, 8) * (i < n ? 1 : 0);
  return (
    <>
      {/* A: 0..7 */}
      <Head letter="A" val="8" o={wA} note="k = 0 … 7" />
      {range(8).map((i) => <KChip key={`a${i}`} x={slot(i)} y={300} w={90} h={90} size={46} label={String(i)} state="counted" o={wA * ease(f, t(0, 0.3) + i * 4, 8)} />)}
      {[8, 9, 10, 11].map((v, j) => (
        <div key={v} style={{ opacity: wA * ease(f, t(1, 0.15 + j * 0.15), 8) }}>
          <KChip x={slot(v)} y={300} w={90} h={90} size={46} label={String(v)} state="ok" />
          <Text x={slot(v) - 20} y={405} w={130} size={52} weight={900} color={v === 11 ? GOLD : OK} align="center" style={{ left: slot(v) + 45 - 65 }}>{[8, 8, 8, 6][j]}</Text>
        </div>
      ))}
      <Text x={slot(8) - 10} y={490} w={520} size={38} weight={800} color={C.muted} style={{ opacity: wA * ease(f, t(1, 0.3), 8) }}>solutions for k = 8 … 11</Text>
      <Text x={120} y={520} w={900} size={42} weight={800} color={RED} style={{ opacity: wA * ease(f, t(1, 0.55), 8) }}>…so the count stops too early.</Text>
      {/* B: 1..10 */}
      <Head letter="B" val="10" o={wB} note="k = 1 … 10" />
      {range(12).map((i) => (i >= 1 && i <= 10 ? <KChip key={`b${i}`} x={slot(i)} y={300} w={90} h={90} size={46} label={String(i)} state="counted" o={wB * ease(f, t(2, 0.2) + i * 4, 8)} /> : null))}
      {[0, 11].map((v) => (
        <div key={v}>
          <KChip x={slot(v)} y={300} w={90} h={90} size={46} label={String(v)} state={f >= t(3, v === 0 ? 0.35 : 0.65) ? 'ok' : 'dash'} o={wB} />
          <Text x={0} y={405} w={240} size={40} weight={900} color={OK} align="center" style={{ left: slot(v) + 45 - 120, opacity: wB * ease(f, t(3, v === 0 ? 0.4 : 0.7), 8) }}>{v === 0 ? '8 solutions' : 'exactly 6'}</Text>
        </div>
      ))}
      <Text x={120} y={520} w={1200} size={42} weight={800} color={RED} style={{ opacity: wB * ease(f, t(3, 0.8), 8) }}>Both ends count, so ten is too few.</Text>
      {/* C: 1..11 or 0..10 */}
      <Head letter="C" val="11" o={wC} note="drops one end" />
      {range(12).map((i) => (
        <KChip key={`c1${i}`} x={slot(i)} y={260} w={90} h={80} size={42} label={String(i)} state={i === 0 ? 'dash' : 'counted'} o={wC * ease(f, t(4, 0.08) + i * 3, 8)} />
      ))}
      {range(12).map((i) => (
        <KChip key={`c2${i}`} x={slot(i)} y={380} w={90} h={80} size={42} label={String(i)} state={i === 11 ? 'dash' : 'counted'} o={wC * ease(f, t(4, 0.32) + i * 3, 8)} />
      ))}
      <Text x={120} y={475} w={1600} size={40} weight={800} color={C.muted} style={{ opacity: wC * ease(f, t(4, 0.5), 8) }}>1 … 11 misses k = 0.  0 … 10 misses k = 11.</Text>
      <div style={{ position: 'absolute', left: 120, top: 580, opacity: wC * ease(f, t(4, 0.7), 10), fontSize: 50, fontWeight: 900, color: OK, display: 'flex', alignItems: 'center', gap: 18 }}>
        <Tex tex={'\\ge 6'} size={64} color={OK} /> includes 6
      </div>
      {/* E: 1..25 */}
      <Head letter="E" val="25" o={wE} note="k = 1 … 25" />
      {range(25).map((i) => {
        const v = i + 1;
        const row = v <= 13 ? 0 : 1;
        const col = v <= 13 ? i : i - 13;
        const turn = f >= t(6, 0.25);
        return <KChip key={`e${v}`} x={150 + col * 100} y={270 + row * 100} w={84} h={80} size={40} label={String(v)} state={turn ? (v <= 11 ? 'ok' : 'bad') : 'counted'} o={wE * ease(f, t(5, 0.08) + i * 2, 8)} />;
      })}
      <div style={{ position: 'absolute', left: 120, top: 500, opacity: wE * ease(f, t(5, 0.55), 10), fontSize: 50, fontWeight: 900, color: PUR }}>
        <Tex tex={'f(7)=25'} size={60} color={PUR} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 600, opacity: wE * ease(f, t(6, 0.35), 10), fontSize: 46, fontWeight: 900, color: RED }}>
        past 11: one y, so at most 4 solutions
      </div>
    </>
  );
};

// ---------- variant ----------
const VAR_TEX = 'f(x)=\\left|\\,x^2-10x+14\\,\\right|';
const VM = mk(1117, 740, 58, 36);
const VW: Win = { xl: -1.5, xr: 11.5, yb: -1.4, yt: 16.3 };
const VQ = (scene: Scene, f: number) => (
  <>
    <Card x={100} y={140} w={1000} style={fadeUp(f, 0)}>
      <div style={{ fontSize: 48, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 22 }}>
        Now <Tex tex={VAR_TEX} size={54} />
      </div>
      <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.5, marginTop: 18, ...fadeUp(f, at(scene, 1, 0.02)) }}>
        How many integers k give <Tex tex={FFX} size={56} /> at least six real solutions?
      </div>
    </Card>
    <Pill x={110} y={520} color={PUR} style={{ ...fadeUp(f, 6), fontSize: 40 }}>a new f</Pill>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VQ(scene, f)}
      <Stage>
        <Gr m={mk(1180, 600, 52, 24)} id="v-clip" win={{ xl: -1, xr: 10.2, yb: -0.8, yt: 15.5 }} xticks={[0, 2, 4, 6, 8, 10]} yticks={[0, 5, 10]} xName="x" yName="y" lab={30}>
          <Wcurve m={mk(1180, 600, 52, 24)} fn={G} a={-1} b={10.2} extra={[V1, V2]} w={9} />
        </Gr>
      </Stage>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 140, width: 1000, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4) }}>
        <Tex tex={VAR_TEX} size={54} />
        <div style={{ marginTop: 6 }}>
          <Tex tex={FFX} size={56} /> <span style={{ color: C.muted }}>how many k give <span style={{ whiteSpace: 'nowrap' }}>≥ 6 solutions?</span></span>
        </div>
      </div>
      <Stage>
        <Gr m={mk(300, 760, 70, 17)} id="t2-clip" win={{ xl: -1, xr: 10.2, yb: -0.8, yt: 15.5 }} xticks={[0, 2, 4, 6, 8, 10]} yticks={[0, 5, 10]} xName="x" yName="y" lab={30}>
          <Wcurve m={mk(300, 760, 70, 17)} fn={G} a={-1} b={10.2} extra={[V1, V2]} w={9} />
        </Gr>
      </Stage>
      <Countdown scene={scene} seconds={5} x={1480} y={520} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = VM;
  const X = 100;
  const [ax0, ay0] = m(0, 0);
  const draw = ease(f, t(0, 0.05), 40);
  const forb = ease(f, t(1, 0.05), 14);
  const k15 = f >= t(2, 0.0) && f < t(2, 0.42);
  const k = f >= t(2, 0.0) ? (f < t(2, 0.42) ? 15 : null) : f >= t(1, 0.3) ? 14 : null;
  const kfr = f >= t(2, 0.0) ? t(2, 0.0) : t(1, 0.3);
  const ys = k === null ? [] : [5 - Math.sqrt(11 + k), 5 + Math.sqrt(11 + k)].filter((v, i, a) => i === 0 || Math.abs(v - a[0]) > 1e-9);
  const ysAll = k === null ? [] : k === 14 ? [0, 10] : ys;
  const NV = (y: number) => (y < -1e-9 ? 0 : Math.abs(y) < 1e-9 ? 2 : y < 11 - 1e-9 ? 4 : Math.abs(y - 11) < 1e-9 ? 3 : 2);
  const r = 15 * (0.55 + 0.45 * ease(f, kfr, 6));
  const bandO = ease(f, t(0, 0.7), 12);
  const chipsO = f >= t(2, 0.45);
  const bracket = ease(f, t(2, 0.55), 24);
  const chipX = (i: number) => X + i * 62;
  return (
    <>
      <Eq x={X} y={130} start={t(0, 0.1)} tex="x^2-10x+14=(x-5)^2-25+14" size={46} />
      <Eq x={X} y={225} start={t(0, 0.4)} tex="=(x-5)^2-11" size={56} color={GREEN} />
      <Text x={X} y={320} w={900} size={40} weight={800} color={PUR} style={fadeUp(f, t(0, 0.75))}>bump 11 high, zeros ≈ 1.683 and 8.317</Text>
      <Eq x={X} y={400} start={t(1, 0.35)} tex={'k=14:\\ y=5\\pm\\sqrt{11+14}'} size={48} end={t(2, 0.42)} />
      <Eq x={X + 150} y={480} start={t(1, 0.5)} tex={'=5\\pm5=0,\\ 10'} size={48} end={t(2, 0.42)} />
      <Eq x={X} y={575} start={t(1, 0.66)} tex={'\\textcolor{#f59f0a}{2}+4=6'} size={62} end={t(2, 0.42)} />
      <div style={{ position: 'absolute', left: X + 380, top: 575, width: 62, height: 62, borderRadius: 31, background: OK, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t(1, 0.8), 10) * (1 - ease(f, t(2, 0.42), 10)) }}>✓</div>
      {/* l2 */}
      <Eq x={X} y={400} start={t(2, 0.05)} tex={'k=15:\\ 5-\\sqrt{26}<0'} size={48} end={t(2, 0.45)} />
      <Text x={X} y={480} w={900} size={44} weight={900} color={RED} style={{ opacity: ease(f, t(2, 0.2), 10) * (1 - ease(f, t(2, 0.45), 10)) }}>left y falls into the forbidden zone</Text>
      {chipsO && range(15).map((i) => <KChip key={i} x={chipX(i)} y={420} w={56} h={60} size={30} label={String(i)} state="ok" o={ease(f, t(2, 0.45) + i * 2, 8)} />)}
      {bracket > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d={`M ${chipX(0)} 500 L ${chipX(0)} 528 L ${chipX(0) + (chipX(14) + 56 - chipX(0)) * bracket} 528 L ${chipX(0) + (chipX(14) + 56 - chipX(0)) * bracket} 500`} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Text x={X} y={555} w={800} size={46} weight={900} color={OK} style={{ opacity: ease(f, t(2, 0.7), 10) }}>k = 0 to 14: 15 integers</Text>
      <Answer x={X + 640} y={720} value="15" chime={CHIME} start={t(2, 0.8)} />
      <Stage>
        <Hatch id="hatch-v" />
        <rect x={m(VW.xl, VW.yt)[0]} y={m(VW.xl, VW.yt)[1]} width={ax0 - m(VW.xl, 0)[0]} height={m(0, VW.yb)[1] - m(0, VW.yt)[1]} fill="url(#hatch-v)" opacity={forb * 0.9} />
        <Gr m={m} id="va-clip" win={VW} xticks={[0, 2, 4, 6, 8, 10]} yticks={[0, 5, 10]} xName="y" yName="f(y)" lab={30}
          over={
            <>
              <line x1={ax0} y1={ay0} x2={m(11, 0)[0]} y2={ay0} stroke={OK} strokeWidth={16} opacity={0.6 * bandO} />
              <Lbl p={[m(5.5, 0)[0], ay0 + 78]} text="0 < y < 11: ×4" size={34} color={OK} o={bandO} />
            </>
          }>
          <Wcurve m={m} fn={G} a={VW.xl} b={VW.xr} extra={[V1, V2]} o={draw} />
          {k !== null && <HLine m={m} y={k} xl={VW.xl} xr={VW.xr} />}
          {ysAll.map((y, i) => {
            const bad = y < -1e-9;
            const q = m(y, k as number);
            const col = Math.abs(y) < 1e-9 ? GOLD : OK;
            return (
              <g key={i}>
                {!bad && <line x1={q[0]} y1={q[1]} x2={q[0]} y2={ay0} stroke={col} strokeWidth={5} strokeDasharray="10 8" />}
                <circle cx={q[0]} cy={q[1]} r={r} fill={bad ? C.bg : col} stroke={bad ? SOFT : '#fff'} strokeWidth={bad ? 6 : 4} />
              </g>
            );
          })}
        </Gr>
        <line x1={ax0} y1={m(0, VW.yt)[1]} x2={ax0} y2={m(0, VW.yb)[1]} stroke={C.ink} strokeWidth={9} opacity={forb} />
        <Dot p={m(0, 14)} color={PUR} r={16} o={ease(f, t(1, 0.1), 10)} />
        <Lbl p={[m(0, 14)[0] + 26, m(0, 14)[1] + 44]} text="f(0) = 14" size={40} color={PUR} anchor="start" o={ease(f, t(1, 0.1), 10)} />
        <Lbl p={[m(5, 11)[0], m(5, 11)[1] - 36]} text="bump 11" size={34} color={PUR} o={ease(f, t(0, 0.6), 10)} />
        {k !== null && <Lbl p={[m(5, k)[0], m(5, k)[1] - 30]} text={`k = ${k}`} size={40} color={PUR} anchor="middle" />}
        {k15 && <Lbl p={[m(-0.1, 15)[0] - 8, m(-0.1, 15)[1] - 40]} text="✗" size={40} color={RED} anchor="end" />}
      </Stage>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.0));
  return (
    <>
      <div style={{ opacity: out }}>
        <Card x={140} y={140} w={1640} style={fadeUp(f, at(scene, 0, 0.1))}>
          <div style={{ fontSize: 58, fontWeight: 900 }}><span style={{ color: PUR }}>1</span>  Count how many x’s each inside value y brings.</div>
          <div style={{ display: 'flex', gap: 28, marginTop: 20, alignItems: 'center', ...fadeUp(f, at(scene, 0, 0.5)) }}>
            {TABLE.slice(0, 4).map((r, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: C.bg, borderRadius: 20, padding: '8px 22px', whiteSpace: 'nowrap' }}>
                <Tex tex={r.tex} size={44} />
                <span style={{ fontSize: 40, color: C.muted }}>→</span>
                <span style={{ fontSize: 50, fontWeight: 900, color: r.c }}>{r.n}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card x={140} y={430} w={1640} style={fadeUp(f, at(scene, 1, 0.1))}>
          <div style={{ fontSize: 58, fontWeight: 900 }}><span style={{ color: PUR }}>2</span>  Find the y’s. Throw out any y that f can never output.</div>
          <div style={{ display: 'flex', gap: 28, marginTop: 20, alignItems: 'center', ...fadeUp(f, at(scene, 1, 0.55)) }}>
            <div style={{ background: 'repeating-linear-gradient(45deg,#eceef4,#eceef4 8px,#cfd4df 8px,#cfd4df 12px)', borderRadius: 16, padding: '8px 26px', fontSize: 46, fontWeight: 900, color: SOFT }}>y &lt; 0 ✗</div>
            <span style={{ fontSize: 42, fontWeight: 800, color: C.muted }}>|…| is never negative</span>
          </div>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Try the variant without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-shape': SolShape,
  'sol1-layer1': Layer1,
  'sol1-layer2': Layer2,
  'sol1-sweep': Sweep,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-w-inside-a-w-thumb`): the big W and a purple level line. No answer.
export const Thumb: React.FC = () => {
  const m = mk(57, 600, 92, 40);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think It’s</span>, <span key="b" style={{ color: RED }}>11?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
          <clipPath id="th-clip"><rect x={0} y={60} width={660} height={560} /></clipPath>
          <line x1={20} y1={600} x2={650} y2={600} stroke={GREY} strokeWidth={4} />
          <g clipPath="url(#th-clip)">
            <path d={pathD(m, F, -0.4, 6.4, 220, [Z1, Z2])} fill="none" stroke={GREEN} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
            <line x1={20} y1={m(0, 9.5)[1]} x2={650} y2={m(0, 9.5)[1]} stroke={PUR} strokeWidth={10} strokeDasharray="24 16" />
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 150, top: 70, whiteSpace: 'nowrap' }}>
          <Tex tex={FFX} size={60} />
        </div>
      </div>
    </ThumbFrame>
  );
};
