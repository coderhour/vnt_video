import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-diagonal-29-around-82';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const GREY = '#8a91a0';
const INK = C.ink;

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const xx = vc('x');
const yy = vc('y');
const W = (t: string, color: string = INK) => <span style={{ fontSize: 52, fontWeight: 800, color }}>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; from?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX row that swaps to the next step at each frame (steps share a layout via \phantom). */
const EqSteps: React.FC<{ x: number; y: number; steps: [string, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, steps, size = 60, center = false, color = INK, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < steps[0][1] || f >= end) return null;
  let cur = 0;
  steps.forEach(([, s], i) => { if (f >= s) cur = i; });
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})`, ...fadeUp(f, steps[0][1], 10), opacity: ease(f, steps[0][1], 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={steps[cur][0]} size={size} color={color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; dim?: number; end?: number }> = ({ x, y, w, h, start, color = '#cfd4e2', dim = 1, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim * (1 - ease(f, end - 7, 7)) }} />;
};


/** Frame near the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;
const fr = (s: Scene, i: number, t: number) => at(s, i, t);

// ---------- the rectangle ----------
const GRNF = 'rgba(12,194,129,';
const Rc: React.FC<{
  cx: number; cy: number; w: number; h: number;
  trace?: [number, number]; diag?: number; hotDiag?: number; hotOut?: number; fillAt?: number; triAt?: number; qAt?: number; sideQ?: number;
  right?: number; opacity?: number; xy?: [number, number]; triFill?: number;
}> = ({ cx, cy, w, h, trace, diag = INF, hotDiag = INF, hotOut = INF, fillAt = INF, triAt = INF, qAt = INF, sideQ = INF, right = INF, opacity = 1, xy, triFill = 0.4 }) => {
  const f = useCurrentFrame();
  const l = cx - w / 2, r = cx + w / 2, t = cy - h / 2, b = cy + h / 2;
  const per = 2 * (w + h);
  const tr = trace ? ease(f, trace[0], trace[1]) : 1;
  const dp = ease(f, diag, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      {f >= fillAt && <rect x={l} y={t} width={w} height={h} fill={`${GRNF}${0.3 * ease(f, fillAt, 14)})`} />}
      {f >= triAt && <polygon points={`${l},${t} ${r},${t} ${r},${b}`} fill={`rgba(123,97,255,${triFill * ease(f, triAt, 12)})`} />}
      <rect x={l} y={t} width={w} height={h} fill={trace || f < fillAt ? `${GRNF}0.12)` : 'none'} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={per * (1 - tr)} />
      {f >= diag && <line x1={l} y1={t} x2={l + (r - l) * dp} y2={t + (b - t) * dp} stroke={GREY} strokeWidth={5} strokeDasharray="16 12" />}
      {f >= hotDiag && <line x1={l} y1={t} x2={r} y2={b} stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={ease(f, hotDiag, 8)} />}
      {f >= hotOut && <rect x={l} y={t} width={w} height={h} fill="none" stroke={AMB} strokeWidth={12} strokeLinejoin="round" opacity={ease(f, hotOut, 8)} />}
      {f >= right && <polyline points={`${r - 34},${t} ${r - 34},${t + 34} ${r},${t + 34}`} fill="none" stroke={INK} strokeWidth={5} opacity={ease(f, right, 8)} />}
      {f >= qAt && <text x={cx} y={cy + 22} fontSize={72} fontWeight={900} fill={VIO} textAnchor="middle" opacity={ease(f, qAt, 10)}>?</text>}
      {f >= sideQ && (
        <g fontSize={64} fontWeight={900} fill={VIO} textAnchor="middle" opacity={ease(f, sideQ, 10)}>
          <text x={cx} y={t - 18}>?</text>
          <text x={r + 44} y={cy + 22}>?</text>
        </g>
      )}
      {xy && f >= xy[0] && (
        <g fontSize={64} fontWeight={900} fill={VIO} fontStyle="italic" textAnchor="middle" opacity={ease(f, xy[0], 10)}>
          <text x={cx} y={t - 18}>x</text>
          <text x={r + 44} y={cy + 22} opacity={f >= xy[1] ? 1 : 0}>y</text>
        </g>
      )}
    </svg>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ br?: boolean; x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ br = false, x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A rectangle has a {mk(m1, 'diagonal of 29')} and a {mk(m2, 'perimeter of 82')}.{br ? <br /> : ' '}What is its {mk(m3, 'area')}?
    </div>
  );
};
const CHOICES = [['A', '210'], ['B', '420'], ['C', '441'], ['D', '840'], ['E', '1681']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; redAt?: Record<number, number>; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, redAt = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const gp = green ? pop(f, greenAt) : red ? pop(f, redAt[i]) : 1;
        const hot = green || red;
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: hot ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: hot ? '#fff' : VIO, marginRight: 14 }}>{l}</span>{v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- area model: square of side x + y ----------
const XW = 200, YW = 130, SD = XW + YW;
type PieceOpts = { cut?: number; show?: number[]; flash?: number; fadeSq?: number; dimXY?: number; fadeOne?: number; red?: number[]; green?: number[]; labels?: boolean };
const SqModel: React.FC<{ ox: number; oy: number; o: PieceOpts }> = ({ ox, oy, o }) => {
  const f = useCurrentFrame();
  const { cut = 0, show = [INF, INF, INF], fadeSq = INF, fadeOne = INF, red = [], green = [], dimXY = INF } = o;
  const pieces = [
    { x: 0, y: 0, w: YW, h: YW, tex: T`y^2`, k: 'sq', t: show[0] },
    { x: YW, y: 0, w: XW, h: YW, tex: T`xy`, k: 'xy', t: show[1] },
    { x: 0, y: YW, w: YW, h: XW, tex: T`xy`, k: 'xy', t: show[1] },
    { x: YW, y: YW, w: XW, h: XW, tex: T`x^2`, k: 'sq', t: show[2] },
  ];
  const sqOp = 1 - ease(f, fadeSq, 14) * 0.85;
  return (
    <>
      <div style={{ position: 'absolute', left: ox, top: oy, width: SD, height: SD, border: `6px solid ${INK}`, boxSizing: 'content-box', marginLeft: -6, marginTop: -6, borderRadius: 4, opacity: ease(f, cut, 12) }} />
      {f >= cut && (
        <div style={{ opacity: ease(f, cut + 8, 10) }}>
          <div style={{ position: 'absolute', left: ox, top: oy - 84, width: YW, textAlign: 'center' }}><Tex tex={T`y`} size={56} color={VIO} /></div>
          <div style={{ position: 'absolute', left: ox + YW, top: oy - 84, width: XW, textAlign: 'center' }}><Tex tex={T`x`} size={56} color={VIO} /></div>
          <div style={{ position: 'absolute', left: ox - 70, top: oy + YW / 2 - 36, width: 50, textAlign: 'center' }}><Tex tex={T`y`} size={56} color={VIO} /></div>
          <div style={{ position: 'absolute', left: ox - 70, top: oy + YW + XW / 2 - 36, width: 50, textAlign: 'center' }}><Tex tex={T`x`} size={56} color={VIO} /></div>
        </div>
      )}
      {pieces.map((p, i) => {
        if (f < p.t) return null;
        const isRed = red.includes(i) || (p.k === 'sq' && red.includes(-1));
        const isGreen = green.includes(i);
        const bg = isRed ? 'rgba(239,67,67,0.25)' : isGreen ? 'rgba(33,196,93,0.32)' : p.k === 'sq' ? 'rgba(245,159,10,0.22)' : 'rgba(123,97,255,0.22)';
        const col = isRed ? RED : isGreen ? OK : p.k === 'sq' ? '#b8760a' : VIO;
        const op = p.k === 'sq' ? sqOp : i === 2 ? 1 - ease(f, fadeOne, 14) * 0.85 : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: ox + p.x, top: oy + p.y, width: p.w, height: p.h, boxSizing: 'border-box', border: `3px solid ${INK}`, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, p.t, 10) * op, transform: `scale(${0.85 + 0.15 * ease(f, p.t, 12)})` }}>
            <Tex tex={p.tex} size={56} color={col} />
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Rc cx={960} cy={420} w={600} h={180} trace={[0, 40]} diag={fr(scene, 0, 0.4)} qAt={fr(scene, 0, 0.72)} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [0, 0.2, 0.4, 0.6, 0.8].map((t) => fr(scene, 3, t));
  return (
    <>
      <Rc cx={960} cy={420 - 230 * k} w={600 - 190 * k} h={180 - 56 * k} diag={0} />
      <Chip x={380} y={64} start={fr(scene, 1, 0.55)} color={VIO} soft size={52}>diagonal 29</Chip>
      <Chip x={1330} y={166} start={fr(scene, 1, 0.8)} color={AMB} size={52}>perimeter 82</Chip>
      <QCard br y={320} w={1800} sz={50} m1={fr(scene, 1, 0.5)} m2={fr(scene, 1, 0.78)} m3={fr(scene, 2, 0.3)} />
      <Chip x={960} y={510} center start={fr(scene, 2, 0.3)} color={VIO} size={72}>Area = ?</Chip>
      <ChoiceRow x={120} y={650} size={56} pulses={pulses} start={fr(scene, 3, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Rc cx={500} cy={380} w={600} h={180} diag={0} hotDiag={fr(scene, 0, 0.12)} hotOut={fr(scene, 0, 0.55)} sideQ={fr(scene, 1, 0.05)} fillAt={fr(scene, 1, 0.55)} />
    <Label x={1020} y={190} center={false} start={0} size={58} weight={900} color={GRN}>What we know</Label>
    <EqSplit x={1020} y={290} parts={[[W('diagonal ='), fr(scene, 0, 0.1)], [W('29', VIO), fr(scene, 0, 0.12)]]} />
    <EqSplit x={1020} y={390} parts={[[W('perimeter ='), fr(scene, 0, 0.5)], [W('82', VIO), fr(scene, 0, 0.52)]]} />
    <EqSplit x={1020} y={510} parts={[[W('sides = ? and ?', VIO), fr(scene, 1, 0.05)]]} />
    <EqSplit x={1020} y={610} parts={[[W('Goal: the area', GRN), fr(scene, 1, 0.5)]]} />
    <ChoiceRow x={100} y={730} size={52} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={150} />
    <ChoiceRow x={60} y={350} size={48} />
    <Rc cx={520} cy={600} w={600} h={180} diag={0} />
    <Chip x={850} y={560} start={0} color={VIO} soft size={50}>diagonal 29</Chip>
    <Chip x={520} y={730} center start={0} color={AMB} size={50}>perimeter 82</Chip>
    <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Facts: SceneComponent = ({ scene }) => (
  <>
    <Rc cx={500} cy={420} w={480} h={320} diag={fr(scene, 2, 0.1)} triAt={fr(scene, 2, 0.35)} right={fr(scene, 2, 0.4)} xy={[fr(scene, 0, 0.4), fr(scene, 0, 0.55)]} />
    <Label x={500} y={620} start={fr(scene, 2, 0.5)} size={52} color={INK}>legs x, y</Label>
    <EqSteps x={1000} y={230} steps={[[T`x + y = \dfrac{82}{2}`, fr(scene, 1, 0.35)], [T`x + y = 41`, fr(scene, 1, 0.78)]]} size={64} />
    <EqSplit x={1000} y={430} parts={[[T`x^2 + y^2 = 29^2`, fr(scene, 3, 0.1)]]} size={64} />
    <EqSplit x={1000} y={560} parts={[[T`29^2 = 841`, fr(scene, 3, 0.62)]]} size={64} />
  </>
);

const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox = 1250, oy = 250;
  const L2 = fr(scene, 2, 0), L3 = fr(scene, 3, 0), L4 = fr(scene, 4, 0), L5 = fr(scene, 5, 0), L6 = fr(scene, 6, 0);
  const pk = (a: number, b: number) => ({ x: ox + a, y: oy + b });
  const pa = pk(YW, 0), pb = pk(0, YW);
  const tf = Math.min(1, Math.max(0, (f - L2) / (scene.lines[2].frames * 0.9)));
  const half = tf < 0.5;
  const q = ease01(half ? tf * 2 : tf * 2 - 1);
  // tile centres: it lands flat on the top-right xy piece, then turns 90 degrees onto the lower-left one
  const c = (p: { x: number; y: number }, w: number, h: number) => ({ x: p.x + w / 2, y: p.y + h / 2 });
  const from = { x: 760 + XW / 2, y: 330 + YW / 2 };
  const ca = c(pa, XW, YW), cb = c(pb, YW, XW);
  const dst = half ? ca : cb;
  const src = half ? from : ca;
  const gx = src.x + (dst.x - src.x) * q, gy = src.y + (dst.y - src.y) * q;
  const rot = half ? 0 : 90 * q;
  const end6 = lineEnd(scene, 6);
  return (
    <>
      <SqModel ox={ox} oy={oy} o={{ cut: 0, show: [fr(scene, 1, 0.45), fr(scene, 1, 0.8), fr(scene, 1, 0.3)], fadeSq: L4 + 10, green: f >= L2 ? [1, 2] : [] }} />
      {f >= L2 && f < L3 + 10 && (
        <div style={{ position: 'absolute', left: gx - XW / 2, top: gy - YW / 2, transform: `rotate(${rot}deg)`, width: XW, height: YW, boxSizing: 'border-box', border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.3)', borderRadius: 6, opacity: ease(f, L2, 8) * (1 - ease(f, L3, 10)) }} />
      )}
      <EqSplit x={100} y={250} parts={[[T`41 \times 41 =`, fr(scene, 3, 0.2)], [T`1681`, fr(scene, 3, 0.62)]]} size={64} />
      <EqSplit x={100} y={370} parts={[[T`1681 - 841 =`, fr(scene, 4, 0.1)], [T`840`, fr(scene, 4, 0.82)]]} size={64} />
      <EqSteps x={100} y={490} steps={[[T`840 \div 2 = \;?`, fr(scene, 5, 0.5)], [T`840 \div 2 = ${gc(420)}`, L6 + 8]]} size={64} />
      <Chip x={100} y={600} start={L6 + 8} color={OK} size={64}>Area = 420</Chip>
      <Confetti x={520} y={720} start={L6 + 8} seed={5} />
      <ChoiceRow x={100} y={740} size={52} greenAt={L6 + 8} />
      <Chime start={end6} />
    </>
  );
};
const ease01 = (t: number) => t * t * (3 - 2 * t);

// ---------- solution 2 ----------
const PAIRS: [number, number][] = [[1, 40], [5, 36], [10, 31], [15, 26], [20, 21]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = fr(scene, 3, 0), L4 = fr(scene, 4, 0), L5 = fr(scene, 5, 0);
  const tot = (p: [number, number]) => p[0] * p[0] + p[1] * p[1];
  return (
    <>
      <Label x={100} y={140} center={false} start={0} size={58} weight={900} color={GRN}>A smart guess</Label>
      <EqSplit x={100} y={240} parts={[[T`x + y = 41`, fr(scene, 1, 0.3)]]} size={60} />
      <EqSplit x={100} y={340} parts={[[T`x^2 + y^2 = 841`, fr(scene, 1, 0.65)]]} size={60} />
      <EqSplit x={100} y={470} parts={[[T`1^2 + 40^2 = 1 + 1600 = `, fr(scene, 2, 0.3)], [T`1601`, fr(scene, 2, 0.8)]]} size={54} lastColor={RED} />
      <EqSplit x={100} y={590} parts={[[T`20^2 + 21^2 = 400 + 441 = `, fr(scene, 4, 0.05)], [T`841`, fr(scene, 4, 0.45)]]} size={54} lastColor={OK} />
      <EqSplit x={100} y={710} parts={[[T`20 \times 21 = `, fr(scene, 5, 0.1)], [T`420`, fr(scene, 5, 0.6)]]} size={60} lastColor={OK} />
      <Win from={L3 - 4} to={L4 - 6}>
        <Label x={1330} y={150} start={L3} size={52} color={GREY}>total of the squares</Label>
        {PAIRS.map((p, i) => {
          const s = L3 + i * 14;
          const y = 230 + i * 96;
          const bw = (tot(p) / 1601) * 520;
          const grow = ease(f, s, 14);
          return (
            <div key={i} style={{ position: 'absolute', left: 1000, top: y + (1 - grow) * -30, opacity: grow, display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ width: 230, fontSize: 48, fontWeight: 800, color: i === 0 || i === 4 ? INK : GREY, whiteSpace: 'nowrap' }}>{i === 0 ? '1 and 40' : i === 4 ? '20 and 21' : '…'}</div>
              <div style={{ width: bw, height: 56, borderRadius: 12, background: i === 4 ? OK : i === 0 ? RED : VIO, opacity: i === 0 || i === 4 ? 1 : 0.5 }} />
            </div>
          );
        })}
      </Win>
      <Win from={L4} to={INF}>
        <Rc cx={1400} cy={420} w={380} h={399} />
        <Label x={1400} y={130} start={L4 + 4} size={60} color={VIO}>20</Label>
        <Label x={1690} y={400} start={L4 + 4} size={60} color={VIO}>21</Label>
      </Win>
      <Chip x={1000} y={660} start={fr(scene, 6, 0.1)} color={VIO} soft size={46}>Guess: sides look whole</Chip>
      <Chip x={1000} y={750} start={fr(scene, 6, 0.62)} color={GRN} size={46}>Square the sum: always works</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => fr(scene, i, 0);
  return (
    <>
      <ChoiceRow x={100} y={735} size={52} redAt={{ 3: L(0) + 4, 0: L(1) + 4, 4: L(2) + 4, 2: L(4) + 4 }} />
      {/* D: two copies, one crossed out */}
      <Win from={L(0)} to={L(1)}>
        <Rc cx={560} cy={300} w={420} h={160} />
        <Rc cx={560} cy={540} w={420} h={160} />
        <Strike x={330} y={530} w={460} start={fr(scene, 0, 0.7)} />
        <EqSplit x={1020} y={300} parts={[[T`2 \times 420 = 840`, fr(scene, 0, 0.2)]]} size={64} />
        <Label x={1020} y={440} center={false} start={fr(scene, 0, 0.62)} size={52} color={RED}>we want just one</Label>
      </Win>
      {/* A: half the rectangle */}
      <Win from={L(1)} to={L(2)}>
        <Rc cx={560} cy={420} w={520} h={200} diag={L(1) + 10} triAt={fr(scene, 1, 0.55)} triFill={0.5} />
        <EqSplit x={1020} y={340} parts={[[T`420 \div 2 = 210`, fr(scene, 1, 0.2)]]} size={64} />
        <Label x={1020} y={460} center={false} start={fr(scene, 1, 0.55)} size={52} color={RED}>only a triangle</Label>
      </Win>
      {/* E: the whole big square */}
      <Win from={L(2)} to={L(4)}>
        <SqModel ox={1250} oy={250} o={{ cut: 0, show: [0, 0, 0], red: [-1, 2], green: [1] }} />
        <EqSplit x={100} y={260} parts={[[T`41 \times 41 = 1681`, fr(scene, 2, 0.4)]]} size={64} />
        <EqSplit x={100} y={390} parts={[[T`1681 = 841 + 420 + {}`, fr(scene, 3, 0.2)], [T`420`, fr(scene, 3, 0.7)]]} size={64} lastColor={RED} />
        <Label x={100} y={520} center={false} start={fr(scene, 3, 0.7)} size={50} color={RED}>one copy too many</Label>
      </Win>
      {/* C: 21 by 21 */}
      <Win from={L(4)} to={INF}>
        <div style={{ position: 'absolute', left: 300, top: 220, width: 360, height: 360, boxSizing: 'border-box', border: `6px solid ${INK}`, background: 'rgba(239,67,67,0.18)', borderRadius: 6 }} />
        <Label x={480} y={150} start={L(4) + 6} size={60} color={VIO}>21</Label>
        <Label x={720} y={380} start={L(4) + 6} size={60} color={VIO}>21</Label>
        <EqSplit x={900} y={250} parts={[[T`21 \times 21 = 441`, fr(scene, 4, 0.55)]]} size={64} />
        <EqSplit x={900} y={380} parts={[[T`21 + 21 = `, fr(scene, 5, 0.1)], [T`42`, fr(scene, 5, 0.3)]]} size={64} lastColor={RED} />
        <EqSplit x={900} y={510} parts={[[T`\text{our sides: } x + y = `, fr(scene, 5, 0.55)], [T`41`, fr(scene, 5, 0.7)]]} size={64} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Rc cx={960} cy={440} w={500} h={300} diag={fr(scene, 0, 0.3)} qAt={fr(scene, 1, 0.3)} />
    <Chip x={960} y={745} center start={fr(scene, 0, 0.75)} color={AMB} size={56}>perimeter 20</Chip>
    <Chip x={1230} y={410} start={fr(scene, 0, 0.5)} color={VIO} soft size={56}>diagonal 8</Chip>
    <Chip x={1380} y={250} start={fr(scene, 1, 0.2)} color={VIO} size={72}>Area = ?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Rc cx={560} cy={420} w={500} h={300} diag={0} />
    <Chip x={840} y={400} start={0} color={VIO} soft size={52}>diagonal 8</Chip>
    <Chip x={560} y={640} center start={0} color={AMB} size={52}>perimeter 20</Chip>
    <Countdown scene={scene} seconds={5} x={1480} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const rev = fr(scene, 3, 0.1);
  const px = (v: number) => 1050 + (v - 16) * 130;
  const nl = fr(scene, 5, 0.1);
  return (
    <>
      <EqSplit x={100} y={160} parts={[[T`20 \div 2 =`, fr(scene, 0, 0.2)], [T`10`, fr(scene, 0, 0.4)]]} size={60} />
      <EqSplit x={100} y={260} parts={[[T`10^2 =`, fr(scene, 0, 0.6)], [T`100`, fr(scene, 0, 0.8)]]} size={60} />
      <EqSplit x={100} y={360} parts={[[T`8^2 =`, fr(scene, 1, 0.1)], [T`64`, fr(scene, 1, 0.3)]]} size={60} />
      <EqSplit x={100} y={460} parts={[[T`100 - 64 =`, fr(scene, 1, 0.5)], [T`36`, fr(scene, 1, 0.8)]]} size={60} />
      <EqSteps x={100} y={560} steps={[[T`36 \div 2 = \;?`, fr(scene, 2, 0.4)], [T`36 \div 2 = ${gc(18)}`, rev]]} size={60} />
      <Chip x={100} y={690} start={rev} color={OK} size={80}>Area = 18</Chip>
      <Confetti x={520} y={760} start={rev} seed={7} />
      <Chime start={lineEnd(scene, 3)} />
      <EqSplit x={1000} y={170} parts={[[T`2 \times 8 = 16`, fr(scene, 4, 0.3)]]} size={60} />
      <EqSplit x={1000} y={270} parts={[[T`3 \times 7 = 21`, fr(scene, 4, 0.7)]]} size={60} />
      <Win from={nl} to={INF}>
        <div style={{ position: 'absolute', left: px(16), top: 520, width: px(21) - px(16), height: 8, background: INK, borderRadius: 4 }} />
        {[16, 21].map((v) => <div key={v}><div style={{ position: 'absolute', left: px(v) - 14, top: 508, width: 28, height: 28, borderRadius: 14, background: GREY }} /><Label x={px(v)} y={560} start={nl} size={56} color={INK}>{v}</Label></div>)}
        <div style={{ position: 'absolute', left: px(18) - 20, top: 500, width: 40, height: 40, borderRadius: 20, background: OK }} />
        <Label x={px(18)} y={440} start={nl + 10} size={64} color={OK} weight={900}>18</Label>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = fr(scene, 1, 0), L2 = fr(scene, 2, 0);
  return (
    <>
      <SqModel ox={1200} oy={260} o={{ cut: 0, show: [0, 0, 0], fadeSq: L1 + 6, fadeOne: L1 + 40, green: [1, 2] }} />
      <Win from={0} to={L2}>
        <EqSplit x={100} y={300} parts={[[T`(x + y)^2`, fr(scene, 0, 0.3)]]} size={72} />
        <EqSplit x={100} y={440} parts={[[T`- \text{diagonal}^2`, fr(scene, 0, 0.7)]]} size={72} />
        <EqSplit x={100} y={580} parts={[[T`\div \, 2`, fr(scene, 1, 0.6)], [T`= \text{area}`, fr(scene, 1, 0.8)]]} size={72} lastColor={OK} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy measuring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-facts': Facts,
  'sol1-square': Square,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale rectangle with its diagonal and perimeter. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Two Clues', <span key="u" style={{ color: RED }}>Only</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <svg width={660} height={260} viewBox="0 0 660 260">
        <rect x={30} y={60} width={600} height={180} fill="rgba(12,194,129,0.28)" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <line x1={30} y1={60} x2={630} y2={240} stroke={GREY} strokeWidth={7} strokeDasharray="18 12" />
        <text x={300} y={130} fontSize={84} fontWeight={900} fill={VIO} textAnchor="middle" stroke="#fff" strokeWidth={10} paintOrder="stroke">29</text>
      </svg>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>82 around</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void BLU;
