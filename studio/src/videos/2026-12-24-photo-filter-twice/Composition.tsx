import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-photo-filter-twice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
type M = (x: number, y: number) => Pt;
const GREEN = C.primary; // the graph
const PUR = C.violet; // lines and u
const RED = C.red;
const OK = C.green;
const GREY = '#b8bfcc';
const SOFT = '#8a91a0';
const DARK = '#2b2f3a';
const GROUP = [C.blue, '#f97316', '#c026d3', '#0891b2']; // u = 2, 3 - root 7, 3 + root 7, 4

// ---------- the functions: SAME formulas as verify.py ----------
const S7 = Math.sqrt(7);
const F = (x: number) => Math.abs((x - 3) ** 2 - 4);
const G = (x: number) => Math.abs((x - 2) ** 2 - 5);
/** All x with |(x-c)^2 - d| = h, sorted, deduplicated (a tangent gives ONE). */
const hitsOf = (c: number, d: number, h: number): number[] => {
  if (h < -1e-9) return [];
  const r: number[] = [];
  const a = Math.sqrt(d + h);
  r.push(c - a, c + a);
  if (h <= d + 1e-9) {
    const b = Math.sqrt(Math.max(0, d - h));
    r.push(c - b, c + b);
  }
  r.sort((u, v) => u - v);
  return r.filter((v, i) => i === 0 || Math.abs(v - r[i - 1]) > 1e-9);
};
const hitsF = (h: number) => hitsOf(3, 4, h);
const hitsG = (h: number) => hitsOf(2, 5, h);
const UV = [2, 3 - S7, 3 + S7, 4]; // the order the count scene walks through
const UTEX = ['2', '3-\\sqrt7', '3+\\sqrt7', '4'];
const CNT = [4, 4, 2, 3];

const mk = (ox: number, oy: number, sx: number, sy: number): M => (x, y) => [ox + x * sx, oy - y * sy];
const MM = mk(160, 780, 110, 95); // main plot
const WM = { xl: -0.3, xr: 6.3, yb: -0.12, yt: 6.8 };
const PANEL = 940;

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

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p: pt, color = DARK, r = 14, o = 1 }) =>
  o <= 0 ? null : <circle cx={pt[0]} cy={pt[1]} r={r} fill={color} stroke="#fff" strokeWidth={r < 8 ? 2.5 : 4} opacity={o} />;

const Ring: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p: pt, color = RED, o = 1, r = 30 }) =>
  o <= 0 ? null : <circle cx={pt[0]} cy={pt[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const HLine: React.FC<{ m: M; y: number; xl: number; xr: number; color?: string; o?: number; w?: number; dash?: boolean }> = ({ m, y, xl, xr, color = PUR, o = 1, w = 6, dash = true }) =>
  o <= 0 ? null : <line x1={m(xl, y)[0]} y1={m(xl, y)[1]} x2={m(xr, y)[0]} y2={m(xr, y)[1]} stroke={color} strokeWidth={w} strokeDasharray={dash ? '18 12' : undefined} opacity={o} />;

type Win = { xl: number; xr: number; yb: number; yt: number };

/** Axes with tick labels. `children` are clipped to the window, `over` is not. Axis names are drawn by the caller. */
const Gr: React.FC<{ m: M; id: string; win: Win; xticks: number[]; yticks: number[]; tickO?: number; lab?: number; children?: React.ReactNode; over?: React.ReactNode }> = ({
  m, id, win, xticks, yticks, tickO = 1, lab = 30, children, over,
}) => {
  const [x0, y0] = m(win.xl, win.yt);
  const [x1, y1] = m(win.xr, win.yb);
  const [ox, oy] = m(0, 0);
  return (
    <g>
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
          <Lbl p={[ox - lab * 0.9, m(0, v)[1]]} text={String(v).replace('-', '−')} size={lab} color={C.muted} />
        </g>
      ))}
      {over}
    </g>
  );
};

const AxisNames: React.FC<{ m: M; win: Win; xName: string; yName?: string; o?: number; pulse?: number }> = ({ m, win, xName, yName = 'y', o = 1, pulse = 0 }) => {
  const [x1] = m(win.xr, win.yb);
  const [ox, oy] = m(0, 0);
  const [, y0] = m(win.xl, win.yt);
  return (
    <>
      <Lbl p={[x1 + 20, oy + 30]} text={xName} size={44 + pulse * 10} color={xName === 'u' ? PUR : C.ink} anchor="start" o={o} />
      <Lbl p={[ox + 16, y0 + 22]} text={yName} size={44} color={C.ink} anchor="start" o={o} />
    </>
  );
};

const Wcurve: React.FC<{ m: M; fn?: (x: number) => number; a: number; b: number; extra?: number[]; color?: string; w?: number; o?: number; dash?: string }> = ({ m, fn = F, a, b, extra = [1, 5], color = GREEN, w = 11, o = 1, dash }) =>
  o <= 0 ? null : <path d={pathD(m, fn, a, b, 260, extra)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;

/** KaTeX centred on a pixel position. */
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; o?: number }> = ({ x, y, tex, size = 48, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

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

const Card: React.FC<{ x: number; y: number; w: number; h?: number; o?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, o = 1, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

// ---------- the photo-filter pipeline: tile -> f -> tile -> f -> tile ----------
type PipeProps = { x: number; y: number; s?: number; name?: string; labels: [string, string, string]; midBlank?: boolean; glow?: number; pulse?: [number, number, number, number, number]; hot?: boolean[] };
const Tile: React.FC<{ x: number; y: number; s: number; label: string; tint?: string; blank?: boolean; pulse?: number; hot?: boolean }> = ({ x, y, s, label, tint, blank, pulse = 0, hot }) => {
  const T = 200 * s;
  const k = 1 + 0.14 * pulse;
  const fs = Math.max(26, 48 * s);
  return (
    <g transform={`translate(${x + T / 2} ${y + T / 2}) scale(${k}) translate(${-T / 2} ${-T / 2})`}>
      {blank ? (
        <rect width={T} height={T} rx={26 * s} fill="#fff" stroke={GREY} strokeWidth={4} strokeDasharray="14 10" />
      ) : (
        <>
          <rect width={T} height={T} rx={26 * s} fill="#cfe9ff" stroke={hot ? GREEN : '#fff'} strokeWidth={hot ? 7 : 5} />
          <circle cx={T * 0.72} cy={T * 0.28} r={T * 0.11} fill="#ffd45e" />
          <path d={`M 0 ${T * 0.78} Q ${T * 0.3} ${T * 0.42} ${T * 0.62} ${T * 0.7} Q ${T * 0.82} ${T * 0.58} ${T} ${T * 0.74} L ${T} ${T - 24 * s} Q ${T} ${T} ${T - 26 * s} ${T} L ${26 * s} ${T} Q 0 ${T} 0 ${T - 26 * s} Z`} fill="#6cc48a" />
          {tint && <rect width={T} height={T} rx={26 * s} fill={tint} />}
        </>
      )}
      {label && (
        <>
          <rect x={T * 0.5 - Math.max(46, 62 * s)} y={T * 0.62} width={Math.max(92, 124 * s)} height={Math.max(40, 64 * s)} rx={16 * s} fill="#fff" opacity={0.93} />
          <text x={T / 2} y={T * 0.62 + Math.max(40, 64 * s) / 2 + 1} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={C.ink}>{label}</text>
        </>
      )}
    </g>
  );
};
const Pipe: React.FC<PipeProps> = ({ x, y, s = 1, name = 'f', labels, midBlank, glow, pulse = [0, 0, 0, 0, 0], hot = [] }) => {
  const T = 200 * s;
  const B = 130 * s;
  const A = 60 * s;
  const xs = [0, T + A, T + A + B + A, 2 * T + 2 * A + B + A, 2 * T + 2 * A + B + A + B + A].map((v) => x + v);
  // tile, filter, tile, filter, tile
  const items = [xs[0], xs[1], xs[2], xs[3], xs[4]];
  const arrow = (ax: number) => (
    <path d={`M ${ax + 8 * s} ${y + T / 2} L ${ax + A - 14 * s} ${y + T / 2} M ${ax + A - 30 * s} ${y + T / 2 - 14 * s} L ${ax + A - 12 * s} ${y + T / 2} L ${ax + A - 30 * s} ${y + T / 2 + 14 * s}`} fill="none" stroke={SOFT} strokeWidth={Math.max(4, 6 * s)} strokeLinecap="round" strokeLinejoin="round" />
  );
  const total = 3 * T + 2 * B + 4 * A;
  const filt = (fx: number, p: number, h?: boolean) => {
    const k = 1 + 0.14 * p;
    return (
      <g transform={`translate(${fx + B / 2} ${y + T / 2}) scale(${k}) translate(${-B / 2} ${-B / 2})`}>
        <rect width={B} height={B} rx={26 * s} fill={PUR} stroke={h ? GREEN : PUR} strokeWidth={6} />
        <text x={B / 2} y={B / 2 + 4 * s} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontStyle="italic" fontSize={Math.max(34, 78 * s)} fill="#fff">{name}</text>
      </g>
    );
  };
  return (
    <>
      <Tile x={items[0]} y={y} s={s} label={labels[0]} pulse={pulse[0]} hot={hot[0]} />
      {arrow(items[0] + T)}
      {filt(items[1], pulse[1], hot[1])}
      {arrow(items[1] + B)}
      <Tile x={items[2]} y={y} s={s} label={labels[1]} blank={midBlank} tint="rgba(245,159,10,0.28)" pulse={pulse[2]} hot={hot[2]} />
      {arrow(items[2] + T)}
      {filt(items[3], pulse[3], hot[3])}
      {arrow(items[3] + B)}
      <Tile x={items[4]} y={y} s={s} label={labels[2]} tint="rgba(123,97,255,0.26)" pulse={pulse[4]} hot={hot[4]} />
      {glow !== undefined && glow > 0 && glow < 1 && (
        <>
          <defs>
            <linearGradient id="glow-g" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor={GREEN} stopOpacity={0} />
              <stop offset="0.5" stopColor={GREEN} stopOpacity={0.5} />
              <stop offset="1" stopColor={GREEN} stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect x={x - 100 * s + (total + 200 * s) * glow} y={y - 10} width={200 * s} height={T + 20} fill="url(#glow-g)" />
        </>
      )}
    </>
  );
};
const pulseAt = (f: number, start: number, dur = 18) => (f < start || f > start + dur ? 0 : Math.sin(((f - start) / dur) * Math.PI));

// ---------- reusable question card ----------
const QTEX = 'f(x)=\\left|\\,x^2-6x+5\\,\\right|';
const CHOICES = ['9', '12', '13', '14', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; items: string[] }> = ({ x, y, items }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
    {items.map((c, i) => (
      <div key={c} style={{ background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <span style={{ opacity: 0.55, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
        {c}
      </div>
    ))}
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = (f - at(scene, 0, 0.15)) / (at(scene, 0, 0.8) - at(scene, 0, 0.15));
  return (
    <Stage>
      <Pipe x={410} y={290} labels={['x = ?', '', '3']} midBlank glow={glow} pulse={[pulseAt(f, at(scene, 1, 0.1), 30), 0, 0, 0, pulseAt(f, at(scene, 0, 0.82), 22)]} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <Stage>
        <Pipe x={410} y={610} s={1} labels={['x', '', '3']} midBlank />
      </Stage>
      <Card x={100} y={140} w={1000}>
        <div style={{ fontSize: 48, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 22 }}>
          <Mark on={at(scene, 1, 0.3)}>Let <Tex tex={QTEX} size={54} /></Mark>
        </div>
        <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.5, marginTop: 18 }}>
          How many <Mark on={at(scene, 2, 0.15)}>distinct real numbers</Mark> x make <Mark on={at(scene, 2, 0.5)}><Tex tex="f(f(x))=3" size={56} /></Mark> ?
        </div>
      </Card>
      <ChoiceRow x={100} y={470} items={CHOICES} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const midLab = f >= at(scene, 0, 0.45) ? 'u' : '';
  const hot0 = f >= at(scene, 0, 0.05) && f < at(scene, 1, 0);
  return (
    <>
      <Stage>
        <Pipe x={410} y={140} labels={['x', midLab, '3']} midBlank={!midLab}
          pulse={[pulseAt(f, at(scene, 2, 0.25), 30), 0, pulseAt(f, at(scene, 0, 0.45)), 0, 0]} hot={[hot0, hot0, f >= at(scene, 1, 0), f >= at(scene, 1, 0.1), f >= at(scene, 1, 0.5)]} />
      </Stage>
      <Eq x={560} y={430} start={at(scene, 1, 0.05)} tex="f(x)=u" size={64} />
      <Eq x={1050} y={430} start={at(scene, 1, 0.4)} tex="f(u)=3" size={64} />
      <Pill x={620} y={600} color={PUR} style={{ ...fadeUp(f, at(scene, 2, 0.3)), fontSize: 50 }}>count every x</Pill>
    </>
  );
};

const makePause = (prompt: React.ReactNode, small: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 140, width: 1000, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4) }}>{prompt}</div>
      {small}
      <Countdown scene={scene} seconds={5} x={1480} y={520} tick={TICK} />
    </>
  );
};
const Try1 = makePause(
  <>
    <Tex tex={QTEX} size={54} />
    <div style={{ marginTop: 6 }}>
      <Tex tex="f(f(x))=3" size={56} /> <span style={{ color: C.muted }}>how many x?</span>
    </div>
  </>,
  <Stage><Pipe x={110} y={470} s={1} labels={['x', '', '3']} midBlank /></Stage>,
);

// ---- Solution 1 ----
const DM = mk(160, 540, 110, 60); // dip plot
const WD = { xl: -0.3, xr: 6.3, yb: -4.4, yt: 6.5 };
const p0 = (x: number) => (x - 3) ** 2 - 4;

const SolShape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, at(scene, 2, 0.12), 45);
  const draw = ease(f, at(scene, 1, 0.05), 40);
  const pd = (x: number) => (x > 1 && x < 5 ? p0(x) * (1 - 2 * t) : Math.abs(p0(x)));
  const dot = ease(f, at(scene, 1, 0.65), 10);
  const bump = ease(f, at(scene, 2, 0.7), 14);
  const a = WD.xl;
  const b = a + (WD.xr - a) * draw;
  return (
    <>
      <Stage>
        <Gr m={DM} id="sh-clip" win={WD} xticks={[1, 2, 3, 4, 5, 6]} yticks={[-4]} lab={30}>
          {t > 0 && <path d={pathD(DM, p0, a, WD.xr, 200, [1, 5])} fill="none" stroke={GREY} strokeWidth={7} strokeDasharray="16 12" opacity={t * 0.9} />}
          {draw > 0 && t === 0 && <path d={pathD(DM, p0, a, b, 200, [1, 5])} fill="none" stroke={GREEN} strokeWidth={11} strokeLinecap="round" />}
          {t > 0 && <path d={pathD(DM, pd, a, WD.xr, 260, [1, 5])} fill="none" stroke={GREEN} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}
        </Gr>
        <AxisNames m={DM} win={WD} xName="x" yName="y" />
        <Dot p={DM(3, -4)} color={PUR} o={dot * (1 - t)} r={15} />
        <Lbl p={[DM(3, -4)[0] + 40, DM(3, -4)[1] + 4]} text="(3, −4)" size={38} color={PUR} anchor="start" o={dot * (1 - t)} />
        <line x1={DM(3, 0)[0]} y1={DM(3, 0)[1]} x2={DM(3, 4)[0]} y2={DM(3, 4)[1]} stroke={PUR} strokeWidth={6} opacity={bump} />
        <Dot p={DM(3, 4)} color={PUR} o={bump} r={13} />
        <Lbl p={[DM(3, 2)[0] + 20, DM(3, 2)[1]]} text="4" size={50} color={PUR} anchor="start" o={bump} />
      </Stage>
      <Eq x={PANEL} y={150} start={at(scene, 0, 0.1)} tex="x^2-6x+5" size={56} />
      <Eq x={PANEL} y={255} start={at(scene, 0, 0.42)} tex="=(x^2-6x+9)-4" size={56} />
      <Eq x={PANEL} y={360} start={at(scene, 0, 0.75)} tex="=(x-3)^2-4" size={60} color={GREEN} />
      <Eq x={PANEL} y={520} start={at(scene, 2, 0.1)} tex={'f(x)=\\left|(x-3)^2-4\\right|'} size={56} />
      <Pill x={PANEL} y={650} color={GREEN} style={{ ...fadeUp(f, at(scene, 2, 0.85)), fontSize: 42 }}>a W with a bump</Pill>
    </>
  );
};

const SolOuter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, 0, 26);
  const m = mk(160, 540 + 240 * e, 110, 60 + 35 * e);
  const win = { ...WM, yb: -0.12 };
  const t = (i: number, x = 0) => at(scene, i, x);
  const lineO = ease(f, t(0, 0.4), 10);
  const dotO = (i: number) => ease(f, t(1, 0.3 + i * 0.1), 6);
  const guideO = ease(f, t(1, 0.62), 10);
  const hs = hitsF(3);
  const [ox, oy] = m(0, 0);
  const fillIn = ease(f, t(4, 0.6), 8);
  const fillOut = ease(f, t(5, 0.6), 8);
  const tickO = 1 - 0.8 * ease(f, t(1, 0.6), 10);
  const labY = oy + 38;
  const uTex: (string | null)[] = ['3-\\sqrt7', '2', '4', '3+\\sqrt7'];
  const uShow = [fillOut, fillIn, fillIn, fillOut];
  return (
    <>
      <Stage>
        <Gr m={m} id="so-clip" win={win} xticks={[1, 2, 3, 4, 5, 6]} yticks={[1, 2, 3, 4, 5, 6]} tickO={tickO}>
          <Wcurve m={m} a={win.xl} b={win.xr} />
          <HLine m={m} y={3} xl={win.xl} xr={win.xr} o={lineO} />
          {hs.map((x, i) => <Dot key={i} p={m(x, 3)} o={dotO(i)} />)}
        </Gr>
        <AxisNames m={m} win={win} xName="u" o={ease(f, t(0, 0.1), 10)} />
        <Lbl p={[m(6.3, 3)[0] + 26, m(6.3, 3)[1]]} text="3" size={52} color={PUR} o={lineO} />
        {hs.map((x, i) => {
          const [px, py] = m(x, 3);
          return <line key={i} x1={px} y1={py + 14} x2={px} y2={oy} stroke={PUR} strokeWidth={4} strokeDasharray="8 8" opacity={guideO * dotO(i)} />;
        })}
        {hs.map((x, i) => <circle key={i} cx={m(x, 0)[0]} cy={oy} r={8} fill={PUR} opacity={guideO * dotO(i)} />)}
        {hs.map((x, i) => <Lbl key={i} p={[m(x, 0)[0] + (i === 0 ? -8 : 0), labY]} text="?" size={50} color={PUR} o={guideO * dotO(i) * (1 - uShow[i])} />)}
        {guideO > 0 && <Ox />}
      </Stage>
      {hs.map((x, i) => <TexAt key={i} x={m(x, 0)[0] + (i === 0 ? -8 : 0)} y={labY} tex={uTex[i] as string} size={48} color={PUR} o={uShow[i]} />)}
      <Pill x={PANEL} y={125} color={PUR} style={{ ...fadeUp(f, t(1, 0.6)), fontSize: 42 }}>four hits: four u’s</Pill>
      <Eq x={PANEL} y={220} start={t(2, 0.1)} tex={'(u-3)^2-4=3\\ \\text{ or }\\ -3'} size={54} />
      <Eq x={PANEL} y={325} start={t(3, 0.3)} tex={'(u-3)^2=7\\ \\text{ or }\\ 1'} size={54} />
      <Eq x={PANEL} y={430} start={t(4, 0.1)} tex={'u-3=\\pm1'} size={54} />
      <Eq x={PANEL} y={535} start={t(5, 0.1)} tex={'u-3=\\pm\\sqrt7'} size={54} />
      <Eq x={PANEL} y={640} start={t(6, 0.1)} tex={'\\sqrt4<\\sqrt7<\\sqrt9'} size={52} />
      <Eq x={PANEL} y={735} start={t(6, 0.55)} tex={'3-\\sqrt7\\approx0.35>0'} size={52} color={GREEN} />
    </>
  );
};
const Ox: React.FC = () => null;

// right-panel table (height u | hits)
const TBL_Y = 250;
const CountTable: React.FC<{ rowAt: number[]; f: number; cur: number }> = ({ rowAt, f, cur }) => (
  <>
    <div style={{ position: 'absolute', left: PANEL, top: TBL_Y - 4, display: 'flex', gap: 60, fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
      <span style={{ width: 260 }}>height u</span><span>hits</span>
    </div>
    <div style={{ position: 'absolute', left: PANEL, top: TBL_Y + 52, width: 560, height: 4, background: C.line }} />
    {UV.map((_, i) => (
      <div key={i} style={{ position: 'absolute', left: PANEL, top: TBL_Y + 72 + i * 84, display: 'flex', alignItems: 'center', gap: 60, whiteSpace: 'nowrap', opacity: ease(f, rowAt[i], 10), background: cur === i ? C.violetSoft : 'transparent', borderRadius: 16, padding: '0 14px', marginLeft: -14, height: 74 }}>
        <span style={{ width: 246, display: 'inline-block' }}><Tex tex={UTEX[i]} size={54} color={PUR} /></span>
        <span style={{ fontSize: 60, fontWeight: 900, color: GROUP[i] }}>{CNT[i]}</span>
      </div>
    ))}
  </>
);

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MM;
  const win = WM;
  const t = (i: number, x = 0) => at(scene, i, x);
  const steps: [number, number][] = [[t(2, 0.02), 0], [t(3, 0.02), 1], [t(4, 0.02), 2], [t(5, 0.02), 3]];
  let cur = -1;
  let cf = 0;
  for (const [fr, k] of steps) if (f >= fr) { cur = k; cf = fr; }
  const h = cur >= 0 ? UV[cur] : 3;
  const hs = cur >= 0 ? hitsF(h) : [];
  const r = cur === 1 ? 6 : 14;
  const lab = ease(f, t(1, 0.3), 10);
  const labPulse = pulseAt(f, t(1, 0.3), 16);
  const rowAt = [t(2, 0.7), t(3, 0.8), t(4, 0.7), t(5, 0.75)];
  const strip0 = ease(f, t(0, 0.1), 10);
  const inset = cur === 1 ? ease(f, cf + 20, 10) : 0;
  const bumpGlow = cur === 2 ? ease(f, cf + 8, 14) : 0;
  const touch = cur === 3 ? pulseAt(f, cf + 30, 22) : 0;
  const lineLabel = (hh: number) => (hh === 3 ? '3' : '');
  const [ox, oy] = m(0, 0);
  // inset (x4 zoom) around the tip (1, 0): x 0.8..1.2, y 0..0.6
  const IX = PANEL;
  const IY = 560;
  const IW = 176;
  const IH = 228;
  const mI: M = (x, y) => [IX + (x - 0.8) * 440, IY + IH - y * 380];
  void lineLabel;
  return (
    <>
      <Stage>
        <Gr m={m} id="sc-clip" win={win} xticks={[1, 2, 3, 4, 5, 6]} yticks={[1, 2, 3, 4, 5, 6]}>
          <Wcurve m={m} a={win.xl} b={win.xr} />
          {bumpGlow > 0 && <Wcurve m={m} a={1} b={5} color={OK} w={30} o={0.3 * bumpGlow} />}
          {(cur < 0 ? [] : steps.slice(0, cur)).map(([, k], i) => <HLine key={i} m={m} y={UV[k]} xl={win.xl} xr={win.xr} o={0.18} />)}
          {cur < 0 && <HLine m={m} y={3} xl={win.xl} xr={win.xr} o={0.45} />}
          {cur >= 0 && <HLine m={m} y={h} xl={win.xl} xr={win.xr} />}
          {hs.map((x, i) => <Dot key={i} p={m(x, h)} r={r * (0.6 + 0.4 * ease(f, cf + 4 + i * 2, 6))} />)}
          {inset > 0 && <rect x={m(0.8, 0.6)[0]} y={m(0.8, 0.6)[1]} width={m(1.2, 0)[0] - m(0.8, 0)[0]} height={m(0, 0)[1] - m(0, 0.6)[1]} fill="none" stroke={PUR} strokeWidth={3} opacity={inset} />}
          {touch > 0 && <Ring p={m(3, 4)} color={PUR} r={20 + 14 * touch} o={0.9} />}
        </Gr>
        <AxisNames m={m} win={win} xName={f < t(1, 0.3) ? 'u' : 'x'} pulse={labPulse} />
        {cur < 0 && <Lbl p={[m(6.3, 3)[0] + 26, m(6.3, 3)[1]]} text="3" size={52} color={PUR} o={1 - lab} />}
        {cur < 0 && <Lbl p={[m(6.3, 3)[0] + 26, m(6.3, 3)[1]]} text="u" size={56 + 8 * labPulse} color={PUR} o={lab} />}
        {cur >= 0 && <Lbl p={[m(6.3, h)[0] + 26, m(6.3, h)[1]]} text="u" size={52} color={PUR} />}
        <rect x={IX - 6} y={IY - 6} width={IW + 12} height={IH + 12} rx={14} fill="#fff" stroke={PUR} strokeWidth={3} opacity={inset} />
        <g opacity={inset}>
          <clipPath id="insetclip"><rect x={IX} y={IY} width={IW} height={IH} /></clipPath>
          <g clipPath="url(#insetclip)">
            <line x1={IX} y1={mI(0, 0)[1]} x2={IX + IW} y2={mI(0, 0)[1]} stroke={GREY} strokeWidth={3} />
            <path d={pathD(mI, F, 0.8, 1.2, 80, [1])} fill="none" stroke={GREEN} strokeWidth={8} strokeLinecap="round" />
            <line x1={IX} y1={mI(0, 3 - S7)[1]} x2={IX + IW} y2={mI(0, 3 - S7)[1]} stroke={PUR} strokeWidth={4} strokeDasharray="12 8" />
            <Dot p={mI(0.913, 3 - S7)} r={9} />
            <Dot p={mI(1.091, 3 - S7)} r={9} />
          </g>
        </g>
        <Lbl p={[IX + IW + 60, IY + 60]} text="zoom ×4" size={36} color={PUR} anchor="start" o={inset} />
        <Lbl p={[IX + IW + 60, IY + 118]} text="same at x = 5" size={36} color={C.muted} anchor="start" o={inset} />
        <Lbl p={[IX + IW + 60, IY + 176]} text="two close hits" size={36} color={C.muted} anchor="start" o={inset} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 120, display: 'flex', alignItems: 'center', gap: 22, opacity: strip0, whiteSpace: 'nowrap' }}>
        {[['x', C.card, C.ink], ['f', PUR, '#fff'], ['u', C.card, PUR]].map(([lab2, bg, fg], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            {i > 0 && <span style={{ fontSize: 46, color: C.muted, fontWeight: 900 }}>→</span>}
            <div style={{ width: 92, height: 92, borderRadius: i === 1 ? 22 : 46, background: bg, color: fg, border: `4px solid ${i === 1 ? PUR : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, fontStyle: i === 1 ? 'italic' : 'normal' }}>{lab2}</div>
          </div>
        ))}
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginLeft: 10, opacity: ease(f, t(1, 0.2), 10) }}>f(x) = u</span>
      </div>
      <CountTable rowAt={rowAt} f={f} cur={cur} />
      <div style={{ position: 'absolute', left: ox, top: oy }} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MM;
  const win = WM;
  const t = (i: number, x = 0) => at(scene, i, x);
  const g0 = (i: number) => ease(f, t(0, 0.1 + i * 0.17), 10);
  const sumO = ease(f, t(1, 0.05), 10);
  return (
    <>
      <Stage>
        <Gr m={m} id="sa-clip" win={win} xticks={[1, 2, 3, 4, 5, 6]} yticks={[1, 2, 3, 4, 5, 6]}>
          <Wcurve m={m} a={win.xl} b={win.xr} />
          {UV.map((u, i) => <HLine key={i} m={m} y={u} xl={win.xl} xr={win.xr} o={0.22 * g0(i)} />)}
          {UV.map((u, i) => hitsF(u).map((x, j) => <Dot key={`${i}-${j}`} p={m(x, u)} color={GROUP[i]} o={g0(i)} r={14} />))}
        </Gr>
        <AxisNames m={m} win={win} xName="x" />
      </Stage>
      {UV.map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: PANEL, top: 150 + i * 105, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', opacity: g0(i) }}>
          <span style={{ width: 330, display: 'inline-block' }}><Tex tex={`u=${UTEX[i]}`} size={52} color={GROUP[i]} /></span>
          <span style={{ display: 'flex', gap: 12 }}>
            {range(CNT[i]).map((j) => <span key={j} style={{ width: 34, height: 34, borderRadius: 17, background: GROUP[i], display: 'inline-block', border: '4px solid #fff', boxShadow: '0 0 0 2px ' + GROUP[i] }} />)}
          </span>
        </div>
      ))}
      <Pill x={PANEL} y={590} color={PUR} style={{ ...fadeUp(f, t(0, 0.62)), fontSize: 44 }}>one x → one u</Pill>
      <div style={{ position: 'absolute', left: PANEL, top: 590, opacity: sumO }}>
        <div style={{ background: C.bg, width: 700, height: 80 }} />
      </div>
      <Eq x={PANEL} y={590} start={t(1, 0.08)} tex={'\\textcolor{#0891b2}{}\\textcolor{#3c83f6}{4}+\\textcolor{#f97316}{4}+\\textcolor{#c026d3}{2}+\\textcolor{#0891b2}{3}'} size={68} color={C.ink} />
      <Eq x={PANEL} y={590} start={t(1, 0.62)} tex={'\\phantom{4+4+2+3}=13'} size={68} color={C.ink} />
      <Answer x={1750} y={740} value="C" chime={CHIME} start={t(1, 0.93)} />
      <Pill x={PANEL} y={700} color={OK} style={{ ...fadeUp(f, t(1, 0.93)), fontSize: 50 }}>Choice C</Pill>
      <Confetti x={1750} y={740} start={t(1, 0.93)} seed={13} />
    </>
  );
};

// ---- Solution 2 ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const X = 100;
  const rows = [
    { u: '2', p: '6', q: '4-2=2', n: '2', fin: '2' },
    { u: '3-\\sqrt7', p: '7-\\sqrt7', q: '4-(3-\\sqrt7)=1+\\sqrt7', n: '2', fin: '2' },
    { u: '4', p: '8', q: '4-4=0', n: '2', fin: '1 (x=3)' },
    { u: '3+\\sqrt7', p: '7+\\sqrt7', q: '4-(3+\\sqrt7)=1-\\sqrt7<0', n: '2', fin: '0' },
  ];
  const RY = 470;
  const ry = (i: number) => RY + i * 70;
  const col = { u: 120, p: 360, pn: 590, q: 740, qn: 1540 };
  const tableO = ease(f, t(3, 0.45), 12);
  const finStart = [t(5, 0.3), t(6, 0.55), t(7, 0.45), t(8, 0.65)];
  const qStart = [t(5, 0.05), t(6, 0.2), t(7, 0.1), t(8, 0.25)];
  const hot = (a: number, b: number) => f >= a && f < b;
  const rowHi = [hot(t(5, 0), t(6, 0)), hot(t(6, 0), t(7, 0)), hot(t(7, 0), t(8, 0)), hot(t(8, 0), t(9, 0))];
  return (
    <>
      <Text x={X} y={125} w={1200} size={60} weight={800} color={PUR} style={{ ...fadeUp(f, t(0, 0.2)), opacity: ease(f, t(0, 0.2), 12) * (1 - ease(f, t(1, 0), 10)) }}>no graph: count the square roots</Text>
      <Eq x={X} y={125} start={t(1, 0.1)} tex={'(x-3)^2-4=u\\ \\text{ or }\\ -u'} size={54} />
      <Eq x={X} y={225} start={t(2, 0.25)} tex={'(x-3)^2=4+u\\ \\text{ or }\\ 4-u'} size={54} />
      {/* key */}
      {[['positive → 2', OK], ['zero → 1', PUR], ['negative → 0', RED]].map(([lab, col2], i) => (
        <Pill key={i} x={X + i * 390 - (i === 2 ? 10 : 0)} y={318} color={col2} style={{ ...fadeUp(f, t(3, 0.1 + i * 0.18)), fontSize: 40, opacity: ease(f, t(3, 0.1 + i * 0.18), 10) * (1 - ease(f, t(9, 0.0), 10)) }}>{lab}</Pill>
      ))}
      <Pill x={X} y={318} color={PUR} style={{ fontSize: 40, opacity: ease(f, t(10, 0.05), 10) }}>see it → graph</Pill>
      <Pill x={X + 480} y={318} color={GREEN} style={{ fontSize: 40, opacity: ease(f, t(10, 0.45), 10) }}>check it → squares</Pill>
      {/* table */}
      <div style={{ position: 'absolute', left: col.u, top: RY - 70, fontSize: 40, fontWeight: 800, color: C.muted, opacity: tableO, whiteSpace: 'nowrap' }}>u</div>
      <div style={{ position: 'absolute', left: col.p, top: RY - 70, opacity: tableO }}><Tex tex="4+u" size={48} color={C.muted} /></div>
      <div style={{ position: 'absolute', left: col.q, top: RY - 70, opacity: tableO }}><Tex tex="4-u" size={48} color={C.muted} /></div>
      {[col.pn, col.qn].map((cx) => <div key={cx} style={{ position: 'absolute', left: cx, top: RY - 52, fontSize: 30, fontWeight: 800, color: C.muted, opacity: tableO, whiteSpace: 'nowrap' }}>x values</div>)}
      <div style={{ position: 'absolute', left: col.u - 20, top: RY - 8, width: 1640, height: 4, background: C.line, opacity: tableO }} />
      {rows.map((r, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: col.u - 20, top: ry(i) + 6, width: 1640, height: 70, borderRadius: 14, background: rowHi[i] ? C.violetSoft : 'transparent' }} />
          <div style={{ position: 'absolute', left: col.u, top: ry(i), opacity: tableO }}><Tex tex={r.u} size={52} color={PUR} /></div>
          <div style={{ position: 'absolute', left: col.p, top: ry(i), opacity: ease(f, t(4, 0.12 + i * 0.16), 10), whiteSpace: 'nowrap' }}><Tex tex={r.p} size={52} /></div>
          <div style={{ position: 'absolute', left: col.pn, top: ry(i) + 6, fontSize: 44, fontWeight: 900, color: OK, opacity: ease(f, t(4, 0.2 + i * 0.16), 10), whiteSpace: 'nowrap' }}>2</div>
          <div style={{ position: 'absolute', left: col.q, top: ry(i), opacity: ease(f, qStart[i], 10), whiteSpace: 'nowrap' }}><Tex tex={r.q} size={52} color={i === 3 ? RED : C.ink} /></div>
          <div style={{ position: 'absolute', left: col.qn, top: ry(i) + 4, fontSize: 48, fontWeight: 900, color: i === 3 ? RED : OK, opacity: ease(f, finStart[i], 10), whiteSpace: 'nowrap' }}>{r.fin}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: col.pn - 10, top: ry(4) + 6, fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, t(4, 0.8), 10), whiteSpace: 'nowrap' }}>8</div>
      <Eq x={1080} y={125} start={t(9, 0.1)} tex={'2+2+1+0=5'} size={56} />
      <Eq x={1080} y={225} start={t(9, 0.5)} tex={'8+5=13'} size={64} color={OK} />
    </>
  );
};

// ---- traps ----
const TM = mk(100, 640, 66, 57);
const WT = { xl: -0.3, xr: 6.3, yb: -0.12, yt: 6.8 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = TM;
  const win = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));
  const wE = win(0, t(1, 0));
  const wD = win(t(1, 0), t(2, 0));
  const wB = win(t(2, 0), t(4, 0));
  const wA = ease(f, t(4, 0), 8);
  const X = 620;
  const Head: React.FC<{ letter: string; val: string; o: number }> = ({ letter, val, o }) => (
    <div style={{ position: 'absolute', left: X, top: 130, opacity: o }}>
      <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 56, fontWeight: 900 }}>Choice {letter}: {val}</div>
    </div>
  );
  // line height in the D card: 3.6 -> 3.9 -> 4 (the only line that moves between non-listed heights)
  const dh = f >= t(1, 0.6) ? 4 : f >= t(1, 0.38) ? 3.9 : 3.6;
  const dFr = f >= t(4, 0) ? t(4, 0) : f >= t(1, 0.6) ? t(1, 0.6) : f >= t(1, 0.38) ? t(1, 0.38) : t(1, 0.1);
  const showD = f >= t(1, 0.1) && f < t(2, 0);
  const lineH = f >= t(4, 0) ? 3 - S7 : wD > 0 || f >= t(2, 0) ? (f < t(2, 0) ? dh : 4) : null;
  const dHits = f >= t(4, 0) ? hitsF(3 - S7) : showD || f >= t(2, 0) ? hitsF(f >= t(2, 0) ? 4 : dh) : [];
  const hlO = f >= t(1, 0.1) ? 1 : 0;
  const ringB = f >= t(2, 0.35) && f < t(3, 0) ? 1 : 0;
  const hotE = (i: number) => ease(f, t(0, 0.2 + i * 0.2), 8) * wE;
  return (
    <>
      <Stage>
        <Gr m={m} id="tr-clip" win={WT} xticks={[1, 2, 3, 4, 5, 6]} yticks={[1, 2, 3, 4, 5, 6]} lab={26}>
          <Wcurve m={m} a={WT.xl} b={WT.xr} w={9} />
          {lineH !== null && hlO > 0 && <HLine m={m} y={lineH} xl={WT.xl} xr={WT.xr} o={hlO} w={5} />}
          {f >= t(1, 0.38) && f < t(1, 0.6) && <HLine m={m} y={3.6} xl={WT.xl} xr={WT.xr} o={0.2} w={5} />}
          {f >= t(1, 0.6) && f < t(2, 0) && <HLine m={m} y={3.9} xl={WT.xl} xr={WT.xr} o={0.2} w={5} />}
          {hlO > 0 && lineH !== null && dHits.map((x, i) => <Dot key={`${lineH}-${i}`} p={m(x, lineH)} r={(f >= t(4, 0) ? 5 : 9) * (0.6 + 0.4 * ease(f, dFr + 3, 5))} />)}
          {ringB > 0 && <Ring p={m(3, 4)} color={RED} r={20} o={ringB} />}
        </Gr>
        <AxisNames m={m} win={WT} xName="x" />
        {hlO > 0 && lineH !== null && <Lbl p={[m(6.3, lineH)[0] + 8, m(6.3, lineH)[1] - 28]} text="" size={30} />}
      </Stage>
      {/* E */}
      <Head letter="E" val="16" o={wE} />
      <Eq x={X} y={260} start={t(0, 0.35)} tex={'4\\times4=16'} size={72} end={t(1, 0)} />
      <div style={{ position: 'absolute', left: X, top: 380, display: 'flex', gap: 22, opacity: wE * ease(f, t(0, 0.6), 10) }}>
        {CNT.map((n, i) => (
          <div key={i} style={{ width: 96, height: 96, borderRadius: 24, background: GROUP[i], color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: hotE(i) > 0 ? 1 : 0.9 }}>{n}</div>
        ))}
      </div>
      <Text x={X} y={510} w={1200} size={44} weight={800} color={RED} style={{ opacity: wE * ease(f, t(0, 0.8), 10) }}>not every height gets 4 hits</Text>
      {/* D */}
      <Head letter="D" val="14" o={wD} />
      <div style={{ position: 'absolute', left: X, top: 260, display: 'flex', alignItems: 'center', opacity: wD * ease(f, t(1, 0.05), 10) }}>
        <Tex tex={'4+4+2+\\textcolor{#ef4343}{4}=14'} size={72} />
      </div>
      <Text x={X} y={390} w={1200} size={44} weight={800} color={C.muted} style={{ opacity: wD * ease(f, t(1, 0.35), 10) }}>
        {dh === 3.6 ? 'height 3.6: inner hits 3 ± 0.632' : dh === 3.9 ? 'height 3.9: inner hits 3 ± 0.316' : 'height 4: the two hits meet'}
      </Text>
      <Text x={X} y={470} w={1200} size={46} weight={900} color={RED} style={{ opacity: wD * ease(f, t(1, 0.7), 10) }}>4 hits become 3</Text>
      {/* B */}
      <Head letter="B" val="12" o={wB} />
      <div style={{ position: 'absolute', left: X, top: 260, opacity: wB * ease(f, t(2, 0.1), 10) }}>
        <Tex tex={'4+4+2+\\textcolor{#ef4343}{2}=12'} size={72} />
      </div>
      <Text x={X} y={390} w={1200} size={44} weight={800} color={RED} style={{ opacity: wB * ease(f, t(2, 0.35), 10) }}>forgets the touch at (3, 4)</Text>
      <div style={{ position: 'absolute', left: X, top: 480, whiteSpace: 'nowrap', opacity: wB * ease(f, t(3, 0.1), 10) }}>
        <Tex tex={'3\\to4\\to3'} size={64} color={PUR} />
      </div>
      <div style={{ position: 'absolute', left: X, top: 580, whiteSpace: 'nowrap', opacity: wB * ease(f, t(3, 0.3), 10) }}>
        <Tex tex={'f(3)=|9-18+5|=4'} size={56} />
      </div>
      <div style={{ position: 'absolute', left: X, top: 670, whiteSpace: 'nowrap', opacity: wB * ease(f, t(3, 0.6), 10) }}>
        <Tex tex={'f(4)=|16-24+5|=3\\ \\checkmark'} size={56} color={OK} />
      </div>
      {/* A */}
      <Head letter="A" val="9" o={wA} />
      <div style={{ position: 'absolute', left: X, top: 250, opacity: wA * ease(f, t(4, 0.1), 10) }}>
        <Tex tex={'4+2+3=9'} size={72} />
      </div>
      {UV.map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: X, top: 370 + i * 76, display: 'flex', alignItems: 'center', gap: 40, whiteSpace: 'nowrap', opacity: wA * ease(f, t(4, 0.2 + i * 0.1), 10) }}>
          <span style={{ width: 220, display: 'inline-block' }}><Tex tex={UTEX[i]} size={50} color={i === 1 ? RED : PUR} /></span>
          <span style={{ fontSize: 52, fontWeight: 900, color: i === 1 ? RED : GROUP[i] }}>{CNT[i]}</span>
          {i === 1 && <span style={{ position: 'absolute', left: -10, top: 36, width: 340, height: 7, background: RED, borderRadius: 4, opacity: ease(f, t(4, 0.45), 8) }} />}
        </div>
      ))}
      <div style={{ position: 'absolute', left: X + 440, top: 395, opacity: wA * ease(f, t(4, 0.6), 10), whiteSpace: 'nowrap' }}>
        <Tex tex={'3=\\sqrt9>\\sqrt7'} size={52} />
      </div>
      <div style={{ position: 'absolute', left: X + 440, top: 480, opacity: wA * ease(f, t(4, 0.75), 10), whiteSpace: 'nowrap' }}>
        <Tex tex={'3-\\sqrt7>0'} size={52} color={OK} />
      </div>
    </>
  );
};

// ---- variant ----
const VTEX = 'g(x)=\\left|\\,x^2-4x-1\\,\\right|';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={140} w={1500}>
        <div style={{ fontSize: 48, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 22 }}>
          Now <Tex tex={VTEX} size={54} />
        </div>
        <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.5, marginTop: 18 }}>
          How many distinct real x make <Mark on={at(scene, 1, 0.4)}><Tex tex="g(g(x))=4" size={56} /></Mark> ?
        </div>
      </Card>
      <Stage><Pipe x={300} y={420} s={0.7} name="g" labels={['x', '', '4']} midBlank /></Stage>
      <Pill x={1130} y={580} color={PUR} style={{ ...fadeUp(f, at(scene, 2, 0.1)), fontSize: 56 }}>new twist!</Pill>
    </>
  );
};
const Try2 = makePause(
  <>
    <Tex tex={VTEX} size={54} />
    <div style={{ marginTop: 6 }}><Tex tex="g(g(x))=4" size={56} /> <span style={{ color: C.muted }}>how many x?</span></div>
  </>,
  <Stage><Pipe x={110} y={470} s={1} name="g" labels={['x', '', '4']} midBlank /></Stage>,
);

const VM = mk(300, 690, 100, 85);
const WV = { xl: -1.3, xr: 5.3, yb: -1.1, yt: 6 };
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = VM;
  const [, oy] = m(0, 0);
  const bump = ease(f, t(0, 0.65), 14);
  // line steps (one at a time): [frame, height]
  const steps: [number, number][] = [[t(4, 0.08), 5], [t(4, 0.38), 3], [t(4, 0.68), 1]];
  let h: number | null = null;
  let hf = 0;
  const prev: number[] = [];
  for (const [fr, hv] of steps) if (f >= fr) { if (h !== null) prev.push(h); h = hv; hf = fr; }
  const red = ease(f, t(3, 0.1), 12);
  const hs = h === null ? [] : hitsG(h);
  const strike = f >= t(3, 0.25);
  const chips = [['5', 3], ['3', 4], ['1', 4]] as const;
  return (
    <>
      <Stage>
        <Gr m={m} id="vs-clip" win={WV} xticks={[1, 2, 3, 4, 5]} yticks={[1, 2, 3, 4, 5].filter((v) => !(h === 1 && v === 1))} over={hs.map((x, i) => <Dot key={`${h}-${i}`} p={m(x, h as number)} r={14 * (0.6 + 0.4 * ease(f, hf + 3 + i * 2, 6))} />)}>
          <Wcurve m={m} fn={G} a={WV.xl} b={WV.xr} extra={[2 - Math.sqrt(5), 2 + Math.sqrt(5)]} />
          {red > 0 && <HLine m={m} y={-1} xl={WV.xl} xr={WV.xr} color={RED} o={red} />}
          {prev.map((v, i) => <HLine key={i} m={m} y={v} xl={WV.xl} xr={WV.xr} o={0.18} />)}
          {h !== null && <HLine m={m} y={h} xl={WV.xl} xr={WV.xr} />}
        </Gr>
        <AxisNames m={m} win={WV} xName="x" />
        <line x1={m(2, 0)[0]} y1={m(2, 0)[1]} x2={m(2, 5)[0]} y2={m(2, 5)[1]} stroke={PUR} strokeWidth={6} opacity={bump} />
        <Dot p={m(2, 5)} color={PUR} r={12} o={bump} />
        <Lbl p={[m(2, 2.5)[0] + 18, m(2, 2.5)[1]]} text="5" size={50} color={PUR} anchor="start" o={bump} />
        <Lbl p={[m(2, -1)[0], m(2, -1)[1] + 38]} text="0 hits" size={42} color={RED} o={red} />
        {h !== null && <Lbl p={[m(5.3, h)[0] + 24, m(5.3, h)[1]]} text={String(h)} size={52} color={PUR} />}
      </Stage>
      <Eq x={PANEL} y={125} start={t(0, 0.1)} tex={'(x-2)^2-5'} size={58} color={GREEN} />
      <Eq x={PANEL} y={225} start={t(1, 0.1)} tex={'(u-2)^2-5=\\pm4'} size={54} />
      <Eq x={PANEL} y={320} start={t(1, 0.5)} tex={'(u-2)^2=9\\ \\text{ or }\\ 1'} size={54} />
      <Eq x={PANEL} y={425} start={t(2, 0.1)} tex={'u=2\\pm3=5,\\ ' + (strike ? '\\textcolor{#ef4343}{\\cancel{-1}}' : '-1')} size={54} />
      <Eq x={PANEL} y={520} start={t(2, 0.55)} tex={'u=2\\pm1=3,\\ 1'} size={54} />
      <div style={{ position: 'absolute', left: PANEL, top: 610, display: 'flex', gap: 24, whiteSpace: 'nowrap' }}>
        {chips.map(([u, n], i) => (
          <div key={i} style={{ background: C.card, borderRadius: 20, padding: '8px 24px', fontSize: 46, fontWeight: 900, color: PUR, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, steps[i][0] + 18, 10) }}>
            {u} → <span style={{ color: OK }}>{n}</span>
          </div>
        ))}
      </div>
      <Eq x={PANEL} y={715} start={t(5, 0.08)} tex={'3+4+4'} size={72} color={OK} />
      <Eq x={PANEL} y={715} start={t(5, 0.65)} tex={'\\phantom{3+4+4}=11'} size={72} color={OK} />
      <Answer x={1700} y={730} value="11" chime={CHIME} start={t(5, 0.9)} />
      <Confetti x={1700} y={730} start={t(5, 0.9)} seed={11} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MM;
  const out = fadeTo(f, at(scene, 2, 0.0));
  const pulse = pulseAt(f, at(scene, 1, 0.5), 28);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Gr m={m} id="rc-clip" win={WM} xticks={[1, 2, 3, 4, 5, 6]} yticks={[1, 2, 3, 4, 5, 6]}>
            <Wcurve m={m} a={WM.xl} b={WM.xr} />
            {UV.map((u, i) => <HLine key={i} m={m} y={u} xl={WM.xl} xr={WM.xr} o={ease(f, at(scene, 0, 0.3 + i * 0.1), 10) * 0.8} />)}
            {pulse > 0 && <Ring p={m(3, 4)} color={PUR} r={20 + 16 * pulse} o={0.9} />}
          </Gr>
          <AxisNames m={m} win={WM} xName="x" />
          <Pipe x={PANEL} y={130} s={0.55} labels={['x', 'u', '3']} hot={[false, false, f >= at(scene, 0, 0.3), false, false]} />
        </Stage>
        <Card x={PANEL} y={330} w={900} style={fadeUp(f, at(scene, 0, 0.1))}>
          <div style={{ fontSize: 50, fontWeight: 900 }}><span style={{ color: PUR }}>1</span>  work backwards: find u first</div>
        </Card>
        <Card x={PANEL} y={500} w={900} style={fadeUp(f, at(scene, 1, 0.1))}>
          <div style={{ fontSize: 50, fontWeight: 900 }}><span style={{ color: PUR }}>2</span>  count the hits at each height</div>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-shape': SolShape,
  'sol1-outer': SolOuter,
  'sol1-count': SolCount,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-photo-filter-twice-thumb`): the big W, one purple line touching the bump top. No answer.
export const Thumb: React.FC = () => {
  const m = mk(57, 600, 92, 80);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Count the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Solutions</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
          <clipPath id="th-clip"><rect x={0} y={80} width={660} height={540} /></clipPath>
          <line x1={20} y1={600} x2={650} y2={600} stroke={GREY} strokeWidth={4} />
          <g clipPath="url(#th-clip)">
            <path d={pathD(m, F, -0.4, 6.4, 220, [1, 5])} fill="none" stroke={GREEN} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
            <line x1={20} y1={m(0, 4)[1]} x2={650} y2={m(0, 4)[1]} stroke={PUR} strokeWidth={12} strokeDasharray="24 16" />
          </g>
          <circle cx={m(3, 4)[0]} cy={m(3, 4)[1]} r={16} fill={DARK} stroke="#fff" strokeWidth={5} />
          <text x={m(3, 4)[0] + 56} y={m(3, 4)[1] - 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={110} fill={PUR}>?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};
