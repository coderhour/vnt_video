import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-robot-home-six-turns';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const GREY = '#c9cfdd';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- the plane (maths coordinates, y up) ----------
type Pl = { ox: number; oy: number; s: number };
const PLN: Pl = { ox: 160, oy: 780, s: 600 };
const X = (u: number, p: Pl = PLN) => p.ox + p.s * u;
const Y = (v: number, p: Pl = PLN) => p.oy - p.s * v;
const px = (u: number) => X(u);
const py = (v: number) => Y(v);
/** Corner points of f applied n times: 2^n pieces, heights 0 (even k) / 1 (odd k). */
const zigPts = (n: number, p: Pl = PLN): [number, number][] => Array.from({ length: 2 ** n + 1 }, (_, k) => [X(k / 2 ** n, p), Y(k % 2 === 0 ? 0 : 1, p)]);
const toD = (pts: [number, number][]) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join(' ');
const ZIG = (n: number, p: Pl = PLN) => toD(zigPts(n, p));
const DIAG = (p: Pl = PLN) => `M${X(0, p)},${Y(0, p)} L${X(1, p)},${Y(1, p)}`;
const F3X = [0, 2 / 9, 2 / 7, 4 / 9, 4 / 7, 2 / 3, 6 / 7, 8 / 9];

const AxesP: React.FC<{ p?: Pl; ylab?: boolean }> = ({ p = PLN, ylab = true }) => {
  const lab: React.CSSProperties = { position: 'absolute', fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.1 };
  return (
    <>
      <Ov>
        <line x1={X(0, p) - 12} y1={Y(0, p)} x2={X(1, p) + 26} y2={Y(0, p)} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        <line x1={X(0, p)} y1={Y(0, p) + 12} x2={X(0, p)} y2={Y(1, p) - 26} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        {[0.5, 1].map((u) => <line key={u} x1={X(u, p)} y1={Y(0, p)} x2={X(u, p)} y2={Y(0, p) + 14} stroke={C.muted} strokeWidth={5} />)}
        {[0.5, 1].map((v) => <line key={v} x1={X(0, p) - 14} y1={Y(v, p)} x2={X(0, p)} y2={Y(v, p)} stroke={C.muted} strokeWidth={5} />)}
      </Ov>
      <div style={{ ...lab, left: X(0, p) - 14, top: Y(0, p) + 18 }}>0</div>
      <div style={{ ...lab, left: X(0.5, p) - 36, top: Y(0, p) + 18 }}>1/2</div>
      <div style={{ ...lab, left: X(1, p) - 12, top: Y(0, p) + 18 }}>1</div>
      {ylab && <div style={{ ...lab, left: X(0, p) - 112, top: Y(0.5, p) - 26, width: 90, textAlign: 'right' }}>1/2</div>}
      {ylab && <div style={{ ...lab, left: X(0, p) - 112, top: Y(1, p) - 26, width: 90, textAlign: 'right' }}>1</div>}
    </>
  );
};

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

/** A polyline that draws itself (or fades in, when dashed). */
const PathD: React.FC<{ d: string; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; op?: number; dimAt?: number; dim?: number }> = ({
  d, start, dur = 22, end = INF, color, w = 9, dash, op = 1, dimAt = INF, dim = 0.3,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  if (p <= 0) return null;
  const o = op * (1 - ease(f, end - 7, 7)) * (1 - (1 - dim) * ease(f, dimAt, 14));
  return (
    <Ov>
      {dash ? (
        <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" opacity={o * p} />
      ) : (
        <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
      )}
    </Ov>
  );
};

const Dot: React.FC<{ x: number; y: number; r?: number; color: string; start: number; end?: number; hollow?: boolean }> = ({ x, y, r = 7, color, start, end = INF, hollow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <Ov>
      <circle cx={x} cy={y} r={r * s} fill={hollow ? 'none' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 4 : 2.5} opacity={1 - ease(f, end - 7, 7)} />
    </Ov>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** Bracket above (up) or below a span, with a label. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label: React.ReactNode }> = ({ x1, x2, y, start, end = INF, color = C.ink, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xe = lerp(x1, x2, ease(f, start, 14));
  return (
    <>
      <Ov>
        <path d={`M${x1},${y + 14} L${x1},${y} L${xe},${y} M${xe},${y + 14} L${xe},${y}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" opacity={fade(f, start, end)} />
      </Ov>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 10, transform: 'translate(-50%, -100%)', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: fade(f, start + 4, end) }}>{label}</div>
    </>
  );
};

const PCard: React.FC<{ x: number; y: number; w: number; start?: number; children: React.ReactNode }> = ({ x, y, w, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, start, 10) }}>
      {children}
    </div>
  );
};

// ---------- the question card ----------
const TX: React.FC<{ t: string }> = ({ t }) => <Tex tex={t} size={50} />;
const F6 = T`f(f(f(f(f(f(x))))))=x`;
const NE = T`f(x)\ne x,\ f(f(x))\ne x,\ f(f(f(x)))\ne x`;
const QCard: React.FC<{ m6?: number; mNe?: number; w?: number }> = ({ m6 = INF, mNe = INF, w = 1290 }) => {
  const f = useCurrentFrame();
  const wrap = (m: number, k: React.ReactNode) => (m >= INF ? k : <Mark on={m}>{k}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: 120, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.6, ...fadeUp(f, 0, 10) }}>
      <div><TX t={T`f(x)=2x`} /> for <TX t={T`0\le x\le\dfrac12`} /></div>
      <div><TX t={T`f(x)=2-2x`} /> for <TX t={T`\dfrac12\le x\le1`} /></div>
      <div>How many <TX t={T`x\in[0,1]`} /> make {wrap(m6, <TX t={F6} />)}</div>
      <div>but {wrap(mNe, <TX t={NE} />)}</div>
    </div>
  );
};
const CH = ['52', '54', '56', '60', '62'];
const Chips: React.FC<{ x: number; y: number; start?: (i: number) => number; greenAt?: number }> = ({ x, y, start = () => 0, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => {
        const green = i === 1 && f >= greenAt;
        const gp = green ? Math.min(1.14, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `${fadeUp(f, start(i), 10).transform} scale(${gp})` }}>
            <span style={{ fontSize: 40, fontWeight: 700, color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const PX = 940; // right panel x

// ---------- robot + track ----------
const Robot: React.FC<{ x: number; y: number; ghost?: boolean; o?: number }> = ({ x, y, ghost = false, o = 1 }) => (
  <g opacity={o}>
    <rect x={x - 38} y={y - 76} width={76} height={72} rx={20} fill={ghost ? 'none' : GRN} stroke={ghost ? GRN : '#fff'} strokeWidth={ghost ? 6 : 4} strokeDasharray={ghost ? '12 9' : undefined} />
    {!ghost && (
      <>
        <circle cx={x - 14} cy={y - 48} r={10} fill="#fff" />
        <circle cx={x + 14} cy={y - 48} r={10} fill="#fff" />
        <circle cx={x - 12} cy={y - 47} r={5} fill={C.ink} />
        <circle cx={x + 16} cy={y - 47} r={5} fill={C.ink} />
        <line x1={x} y1={y - 76} x2={x} y2={y - 94} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
        <circle cx={x} cy={y - 98} r={7} fill={AMB} />
      </>
    )}
  </g>
);
const TR = { x0: 200, W: 1100, y: 330 };
const trx = (u: number) => TR.x0 + TR.W * u;
const Track: React.FC = () => (
  <>
    <Ov>
      <line x1={TR.x0} y1={TR.y} x2={trx(1)} y2={TR.y} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
      {[0, 0.5, 1].map((u) => <line key={u} x1={trx(u)} y1={TR.y - 4} x2={trx(u)} y2={TR.y + 22} stroke={C.ink} strokeWidth={6} />)}
      <rect x={trx(1) + 2} y={TR.y - 130} width={26} height={170} rx={6} fill={C.ink} />
    </Ov>
    {[['0', 0], ['1/2', 0.5], ['1', 1]].map(([t, u]) => (
      <div key={t as string} style={{ position: 'absolute', left: trx(u as number), top: TR.y + 30, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted }}>{t}</div>
    ))}
  </>
);
const hop = (f: number, a: number, b: number, u0: number, u1: number, h = 70): [number, number] => {
  const p = ease(f, a, b - a);
  return [lerp(u0, u1, p), -h * Math.sin(Math.PI * p)];
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  let u = 0.3, dy = 0;
  // fast hook (L1 ≈ 2.8 s): ×2 hop, then the bounce off the wall
  if (f < 8) { u = 0.3; }
  else if (f < 36) { [u, dy] = hop(f, 8, 26, 0.3, 0.6); }
  else if (f < 52) { [u, dy] = hop(f, 36, 52, 0.6, 1.0, 50); }
  else if (f < 56) { u = 1.0; }
  else { [u, dy] = hop(f, 56, 76, 1.0, 0.8, 40); }
  if (f >= 76) u = 0.8;
  const ghostO = ease(f, 42, 8) * (1 - ease(f, 80, 12));
  const rx = trx(u), ry = TR.y + dy;
  const t2 = S(1, 0);
  return (
    <>
      <Track />
      <Ov>
        <Robot x={trx(1.2)} y={TR.y} ghost o={ghostO} />
        <path d={`M${trx(1)},${TR.y - 110} C${trx(1) + 80},${TR.y - 140} ${trx(1.2) + 10},${TR.y - 140} ${trx(1.2)},${TR.y - 110}`} fill="none" stroke={AMB} strokeWidth={6} strokeDasharray="10 8" opacity={ghostO} />
        <Robot x={rx} y={ry} />
      </Ov>
      <Label x={trx(0.45)} y={TR.y - 200} center start={14} end={46} color={GRN} size={64}>×2</Label>
      <Label x={trx(1.12)} y={TR.y - 230} center start={46} end={96} color={AMB} size={64}>bounce!</Label>
      {/* L1: home flag and the six turns */}
      <Ov>
        {f >= t2 && (
          <g opacity={ease(f, t2, 10)}>
            <line x1={trx(0.3)} y1={TR.y} x2={trx(0.3)} y2={TR.y - 110} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <polygon points={`${trx(0.3)},${TR.y - 110} ${trx(0.3) + 62},${TR.y - 90} ${trx(0.3)},${TR.y - 70}`} fill={RED} />
          </g>
        )}
      </Ov>
      <Label x={trx(0.3) - 20} y={TR.y - 200} center start={t2} size={56} color={RED}>home</Label>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Chip key={i} x={200 + (i - 1) * 270} y={520} start={S(1, 0.15 + i * 0.07)} color={i === 6 ? OK : i <= 3 ? RED : C.muted} soft={i !== 6} size={50}>turn {i}{i === 6 ? ' ✓' : ''}</Chip>
      ))}
      <Brace x1={200} x2={200 + 2 * 270 + 205} y={700} start={S(1, 0.75)} color={RED} label="not sooner" />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const pl: Pl = { ox: 1490, oy: 580, s: 360 };
  return (
    <>
      <QCard m6={S(2, 0.5)} mNe={S(3, 0.35)} />
      <Win from={S(0, 0.3)}>
        <AxesP p={pl} />
        <PathD d={`M${X(0, pl)},${Y(0, pl)} L${X(0.5, pl)},${Y(1, pl)}`} start={S(0, 0.5)} dur={30} color={GRN} w={10} />
        <PathD d={`M${X(0.5, pl)},${Y(1, pl)} L${X(1, pl)},${Y(0, pl)}`} start={S(1, 0.2)} dur={30} color={AMB} w={10} />
      </Win>
      <Chips x={60} y={680} start={(i) => S(4, 0.05 + i * 0.17)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const loop: [number, number][] = [[2 / 7, 4 / 7], [4 / 7, 6 / 7], [6 / 7, 2 / 7]];
  const tx = (u: number) => 960 + 780 * u;
  return (
    <>
      <AxesP />
      <PathD d={`M${px(0)},${py(0)} L${px(0.5)},${py(1)}`} start={-99} color={GRN} w={10} />
      <PathD d={`M${px(0.5)},${py(1)} L${px(1)},${py(0)}`} start={-99} color={AMB} w={10} />
      {/* L0 */}
      <Win from={S(0, 0.05)} to={S(1, 0)}>
        <Eq x={PX} y={190} tex="2x" start={S(0, 0.1)} size={64} color={GRN} />
        <Label x={PX} y={290} start={S(0, 0.25)} color={GRN} size={56}>doubling: ×2 each turn</Label>
        <Eq x={PX} y={400} tex={T`2-2x`} start={S(0, 0.5)} size={64} color={AMB} />
        <Label x={PX} y={500} start={S(0, 0.65)} color={AMB} size={56}>bounce: past 1, it folds back</Label>
      </Win>
      {/* L1 */}
      <Win from={S(1, 0)}>
        <div style={{ position: 'absolute', left: PX, top: 150 }}><Mark on={S(1, 0.25)}><Tex tex={F6} size={54} /></Mark></div>
        <Chip x={PX} y={250} start={S(1, 0.5)} color={OK} size={50}>home after 6 turns</Chip>
      </Win>
      {/* L2 */}
      <Win from={S(2, 0)}>
        <div style={{ position: 'absolute', left: PX, top: 340 }}><Mark on={S(2, 0.25)}><Tex tex={T`f(x)\ne x,\ f(f(x))\ne x,`} size={54} /></Mark></div>
        <div style={{ position: 'absolute', left: PX, top: 415 }}><Mark on={S(2, 0.25)}><Tex tex={T`f(f(f(x)))\ne x`} size={54} /></Mark></div>
        <Chip x={PX} y={510} start={S(2, 0.45)} color={RED} size={50}>not home after 1, 2, 3</Chip>
        <Ov>
          <line x1={tx(0)} y1={760} x2={tx(1)} y2={760} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        </Ov>
        {[2 / 7, 4 / 7, 6 / 7].map((u, i) => <Dot key={i} x={tx(u)} y={760} r={14} color={RED} start={S(2, 0.5 + i * 0.1)} />)}
        <Ov>
          {loop.map(([a, b], i) => f2(i, a, b, S(2, 0.6 + i * 0.1), tx))}
        </Ov>
        <Label x={tx(2 / 7)} y={778} center start={S(2, 0.5)} size={48}>2/7</Label>
        <Label x={tx(4 / 7)} y={778} center start={S(2, 0.6)} size={48}>4/7</Label>
        <Label x={tx(6 / 7)} y={778} center start={S(2, 0.7)} size={48}>6/7</Label>
        <Label x={PX} y={590} start={S(2, 0.75)} size={46} color={RED}>✗ 2/7 is back after 3 turns: too soon</Label>
      </Win>
    </>
  );
};
const f2 = (i: number, a: number, b: number, start: number, tx: (u: number) => number) => (
  <ArcP key={i} x1={tx(a)} x2={tx(b)} start={start} />
);
const ArcP: React.FC<{ x1: number; x2: number; start: number }> = ({ x1, x2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const mx = (x1 + x2) / 2;
  const h = 30 + Math.abs(x2 - x1) * 0.1;
  return <path d={`M${x1},748 Q${mx},${748 - 2 * h} ${x2},748`} fill="none" stroke={RED} strokeWidth={6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinecap="round" />;
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Chips x={60} y={680} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);
const PauseV: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the zigzag and its crossings ----------
const CrossDots: React.FC<{ xs: number[]; start: (i: number) => number; r?: number; end?: number }> = ({ xs, start, r = 9, end = INF }) => (
  <>{xs.map((x, i) => <Dot key={i} x={px(x)} y={py(x)} r={r} color={VIO} start={start(i)} end={end} />)}</>
);

const ZigAt: React.FC<{ n: number; from: number; to?: number; w?: number; color?: string }> = ({ n, from, to = INF, w = 8, color = GRN }) => (
  <PathD d={ZIG(n)} start={from} end={to} dur={1} color={color} w={w} />
);
const Sol1Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  // L3 slider: x sweeps 0 -> 1/2, f(x) = 2x sweeps 0 -> 1
  const u3 = interpolate(f, [S(3, 0.3), S(3, 0.85)], [0, 0.5], clamp);
  const v3 = 2 * u3;
  // L5 steps
  const tN = [0.2, 0.34, 0.48, 0.62, 0.76, 0.9].map((t) => S(5, t));
  const stepN = tN.filter((t) => f >= t).length; // 0..6
  const n5 = 2 ** Math.max(1, stepN);
  const tEnd5 = S(6, 0);
  const comb = f >= S(8, 0) - 2;
  const eight = f >= S(6, 0) - 2 && f < S(8, 0) - 2;
  return (
    <>
      <AxesP />
      <PathD d={DIAG()} start={S(0, 0.15)} dur={30} color={VIO} w={7} dash="22 14" />
      <Label x={px(1) + 20} y={py(1) - 30} start={S(0, 0.5)} color={VIO} size={52}>y = x</Label>
      {/* L1: one crossing */}
      <Win from={S(1, 0.1)} to={S(2, 0)}>
        <Ov>
          <line x1={px(0.5)} y1={py(0.5)} x2={px(0.5)} y2={py(0)} stroke={BLU} strokeWidth={5} strokeDasharray="10 8" />
          <line x1={px(0)} y1={py(0.5)} x2={px(0.5)} y2={py(0.5)} stroke={BLU} strokeWidth={5} strokeDasharray="10 8" />
        </Ov>
        <Dot x={px(0.5)} y={py(0.5)} r={13} color={VIO} start={S(1, 0.15)} />
        <Label x={PX} y={250} start={S(1, 0.3)} size={56} color={BLU}>input = output</Label>
        <Label x={PX} y={340} start={S(1, 0.5)} size={56} color={OK}>→ robot is home</Label>
      </Win>
      {/* L2: the tent */}
      <PathD d={`M${px(0)},${py(0)} L${px(0.5)},${py(1)}`} start={S(2, 0.1)} end={S(4, 0)} dur={26} color={GRN} w={11} />
      <PathD d={`M${px(0.5)},${py(1)} L${px(1)},${py(0)}`} start={S(2, 0.3)} end={S(4, 0)} dur={26} color={AMB} w={11} />
      <Win from={S(2, 0.1)} to={S(3, 0)}>
        <Label x={px(0.12) - 30} y={py(0.55)} center start={S(2, 0.5)} color={GRN} size={64}>A</Label>
        <Label x={px(0.88) + 30} y={py(0.55)} center start={S(2, 0.6)} color={AMB} size={64}>B</Label>
        <Label x={PX} y={250} start={S(2, 0.4)} size={56} w={900}>two straight pieces, A and B</Label>
      </Win>
      {/* L3: slider */}
      <Win from={S(3, 0.05)} to={S(4, 0)}>
        <Ov>
          <line x1={px(0)} y1={py(0)} x2={px(u3)} y2={py(0)} stroke={BLU} strokeWidth={14} strokeLinecap="round" />
          <line x1={px(u3)} y1={py(v3)} x2={px(0)} y2={py(v3)} stroke={BLU} strokeWidth={4} strokeDasharray="10 8" opacity={0.8} />
          <circle cx={px(u3)} cy={py(0)} r={14} fill={BLU} stroke="#fff" strokeWidth={4} />
          <circle cx={px(u3)} cy={py(v3)} r={13} fill={BLU} stroke="#fff" strokeWidth={4} />
          <rect x={PX + 20} y={250} width={20} height={400} rx={10} fill={C.line} />
          <rect x={PX + 20} y={650 - 400 * v3} width={20} height={400 * v3} rx={10} fill={BLU} />
          <circle cx={PX + 30} cy={650 - 400 * v3} r={17} fill={BLU} stroke="#fff" strokeWidth={4} />
        </Ov>
        <Eq x={PX + 80} y={250} tex={T`x:\ 0\to1/2`} start={S(3, 0.25)} color={BLU} />
        <Eq x={PX + 80} y={380} tex={T`f(x):\ 0\to1`} start={S(3, 0.4)} color={BLU} />
        <Label x={PX + 80} y={520} start={S(3, 0.55)} size={52} color={BLU} w={760}>one piece sweeps 0 to 1</Label>
      </Win>
      {/* L4: f(f(x)) */}
      <PathD d={ZIG(2)} start={S(4, 0.1)} end={S(5, 0)} dur={40} color={GRN} w={11} />
      <Chip x={PX} y={260} start={S(4, 0.5)} end={S(5, 0)} color={GRN} size={64}>4 pieces</Chip>
      {/* L5: doubling */}
      <Win from={S(5, 0)} to={tEnd5}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <ZigAt key={n} n={n} from={n === 1 ? S(5, 0) : tN[n - 1]} to={n === 6 ? INF : tN[n]} w={[0, 11, 10, 8, 5, 4, 3][n]} />
        ))}
        <div style={{ position: 'absolute', left: PX, top: 200, display: 'flex', alignItems: 'baseline', gap: 24, whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 150, fontWeight: 900, color: GRN, lineHeight: 1, minWidth: 260, textAlign: 'right' }}>{stepN === 0 ? 2 : n5}</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>pieces</div>
        </div>
        <Label x={PX} y={420} start={S(5, 0.05)} size={52} w={900} color={C.muted}>each turn doubles the pieces</Label>
      </Win>
      {/* L6: one crossing per piece, shown on f applied 3 times */}
      {eight && <ZigAt n={3} from={-99} w={8} />}
      <Win from={S(6, 0)} to={S(7, 0)}>
        <PathD d={toD(zigPts(3).slice(2, 4))} start={S(6, 0.05)} dur={10} color={AMB} w={16} />
        <Dot x={px(0.25)} y={py(0)} r={13} color={RED} start={S(6, 0.2)} />
        <Dot x={px(0.375)} y={py(1)} r={13} color={BLU} start={S(6, 0.35)} />
        <Label x={PX} y={200} start={S(6, 0.2)} size={52} color={RED} w={900}>bottom end: below the line</Label>
        <Label x={PX} y={340} start={S(6, 0.35)} size={52} color={BLU} w={900}>top end: above the line</Label>
        <Label x={PX} y={480} start={S(6, 0.55)} size={56} color={OK} w={900}>it must cross: one dot per piece</Label>
      </Win>
      {f >= S(6, 0.55) && f < S(8, 0) && <CrossDots xs={F3X} start={(i) => S(6, 0.58 + i * 0.04)} end={S(8, 0)} />}
      {/* L7: corners */}
      <Win from={S(7, 0)} to={S(8, 0)}>
        {Array.from({ length: 8 }, (_, k) => k + 1).map((k) => (
          <Dot key={k} x={px(k / 8)} y={py(k % 2 === 0 ? 0 : 1)} r={15} color={AMB} hollow start={S(7, 0.1 + k * 0.04)} />
        ))}
        <Label x={PX} y={250} start={S(7, 0.2)} size={52} w={900}>every corner is at height 0 or 1</Label>
        <Label x={PX} y={400} start={S(7, 0.55)} size={52} w={900} color={VIO}>only the corner (0, 0) touches the line</Label>
      </Win>
      {f >= S(7, 0) - 1 && f < S(8, 0) && <Dot x={px(0)} y={py(0)} r={14} color={OK} start={S(7, 0.5)} />}
      {/* L8: the comb of 64 pieces */}
      {comb && <ZigAt n={6} from={-99} w={3} />}
      <Win from={S(8, 0)} to={S(9, 0)}>
        <Eq x={PX} y={200} tex={T`f^{6}(x)=x:`} start={S(8, 0.1)} size={72} />
        <Label x={PX + 560} y={198} start={S(8, 0.4)} size={110} color={GRN} weight={900}>64</Label>
        <Label x={PX} y={380} start={S(8, 0.3)} size={48} w={920} color={C.muted}>f⁶ means f applied 6 times (not a power)</Label>
        <Label x={PX} y={500} start={S(8, 0.5)} size={56} w={920} color={VIO}>64 pieces → 64 crossings</Label>
      </Win>
      {/* no dots on the comb: its 64 crossings sit in near-touching pairs (k/63 and (k+1)/65) and would read as 32 */}
      {/* L9: table */}
      <Win from={S(9, 0)}>
        {[['6 turns', '64', '2^6'], ['3 turns', '8', '2^3'], ['2 turns', '4', '2^2'], ['1 turn', '2', '2^1']].map(([a, b, c], i) => (
          <div key={i} style={{ position: 'absolute', left: PX, top: 200 + i * 130, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, S(9, 0.05 + i * 0.12), 10) }}>
            <div style={{ fontSize: 56, fontWeight: 800, width: 240 }}>{a}</div>
            <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>→</div>
            <div style={{ fontSize: 80, fontWeight: 900, color: GRN, width: 150, textAlign: 'right' }}>{b}</div>
            <Tex tex={c} size={48} color={C.muted} />
          </div>
        ))}
      </Win>
    </>
  );
};

// ---------- the Venn diagram ----------
const LC = { x: 640, y: 520, r: 230 };
const RC = { x: 880, y: 520, r: 200 };
/** Each set's total is a title above its circle; inside are the true region counts (left only | both | right only). */
type VennP = { box: string; lTitle: string; lIn: string; rTitle: string; rIn: string; lensTop: string; lensNum: string; tBox: number; tR: number; tL: number; tLens: number; redAt?: number; glowAt?: number };
const Venn: React.FC<VennP> = ({ box, lTitle, lIn, rTitle, rIn, lensTop, lensNum, tBox, tR, tL, tLens, redAt = INF, glowAt = INF }) => {
  const f = useCurrentFrame();
  const red = ease(f, redAt, 10) * (1 - 0.35 * ease(f, redAt + 24, 20));
  const flash = redAt < INF ? 1 + 0.06 * Math.sin(Math.min(1, Math.max(0, (f - redAt) / 24)) * Math.PI) : 1;
  const glow = ease(f, glowAt, 12) * (0.3 + 0.1 * Math.sin(Math.max(0, f - glowAt) / 6));
  const mix = (base: string) => (red > 0 ? RED : base);
  const tIn = (t: number) => Math.max(t, tLens); // a crescent's own count only makes sense once the lens is split off
  return (
    <>
      <div style={{ position: 'absolute', left: 300, top: 110, width: 880, height: 700, boxSizing: 'border-box', border: `6px solid ${GRN}`, borderRadius: 36, background: '#fff', opacity: ease(f, tBox, 10) }} />
      <Label x={332} y={122} start={tBox} size={54} color={GRN} weight={900}>{box}</Label>
      <Ov>
        <defs><clipPath id="lclip"><circle cx={LC.x} cy={LC.y} r={LC.r} /></clipPath></defs>
        <g opacity={ease(f, tL, 12)} transform={`translate(${LC.x} ${LC.y}) scale(${flash}) translate(${-LC.x} ${-LC.y})`}>
          <circle cx={LC.x} cy={LC.y} r={LC.r} fill={mix(BLU)} fillOpacity={0.18 + 0.1 * red} stroke={mix(BLU)} strokeWidth={7} />
        </g>
        <g opacity={ease(f, tR, 12)} transform={`translate(${RC.x} ${RC.y}) scale(${flash}) translate(${-RC.x} ${-RC.y})`}>
          <circle cx={RC.x} cy={RC.y} r={RC.r} fill={mix(AMB)} fillOpacity={0.18 + 0.1 * red} stroke={mix(AMB)} strokeWidth={7} />
        </g>
        {f >= Math.min(tL, tR) && <circle cx={RC.x} cy={RC.y} r={RC.r} fill={VIO} fillOpacity={0.3 * Math.min(ease(f, tL, 12), ease(f, tR, 12))} clipPath="url(#lclip)" />}
        {glow > 0 && <circle cx={RC.x} cy={RC.y} r={RC.r} fill={VIO} fillOpacity={glow} clipPath="url(#lclip)" />}
      </Ov>
      <Label x={500} y={210} center start={tL} size={52} color={mix(BLU)} weight={900}>{lTitle}</Label>
      <Label x={1010} y={210} center start={tR} size={52} color={mix(AMB)} weight={900}>{rTitle}</Label>
      <Label x={545} y={LC.y - 56} center start={tIn(tL)} size={92} color={C.ink} weight={900}>{lIn}</Label>
      <Label x={978} y={RC.y - 56} center start={tIn(tR)} size={92} color={C.ink} weight={900}>{rIn}</Label>
      <Label x={775} y={LC.y - 84} center start={tLens} size={48} color="#4a2fd0">{lensTop}</Label>
      <Label x={775} y={LC.y - 28} center start={tLens} size={92} color={C.ink} weight={900}>{lensNum}</Label>
    </>
  );
};

/** A chip that flies from (x0,y0) to (x1,y1) between a and b, then vanishes. */
const Fly: React.FC<{ x0: number; y0: number; x1: number; y1: number; a: number; b: number; color: string; children: React.ReactNode }> = ({ x0, y0, x1, y1, a, b, color, children }) => {
  const f = useCurrentFrame();
  if (f < a - 12 || f > b + 8) return null;
  const p = ease(f, a, b - a);
  return (
    <div style={{ position: 'absolute', left: lerp(x0, x1, p), top: lerp(y0, y1, p), transform: `translate(-50%,-50%) scale(${lerp(1, 0.7, p)})`, opacity: ease(f, a - 12, 10) * (1 - ease(f, b - 2, 8)), background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

const Sol1Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const tl = S(5, 0);
  return (
    <>
      <Venn box="home after 6 turns: 64" lTitle="3 turns: 8" lIn="6" rTitle="2 turns: 4" rIn="2" lensTop="1 turn" lensNum="2"
        tBox={S(0, 0.2)} tR={S(1, 0.35)} tL={S(2, 0.3)} tLens={S(1, 0.85)} redAt={S(3, 0.45)} glowAt={S(4, 0.1)} />
      <Fly x0={1480} y0={300} x1={775} y1={LC.y} a={S(1, 0.45)} b={S(1, 0.85)} color={VIO}>1 turn: 2</Fly>
      <Label x={1230} y={300} start={S(1, 0.1)} end={S(1, 0.9)} size={52} color={VIO}>home after 1 turn: 2</Label>
      <Label x={1230} y={380} start={S(1, 0.9)} end={S(3, 0)} size={52} color={C.muted} w={640}>those 2 are inside the 4</Label>
      <Win from={S(2, 0.25)} to={S(3, 0)}>
        <Label x={1230} y={470} start={0} size={50} w={640}>2 turns → 4 and 6 turns</Label>
        <Label x={1230} y={550} start={S(2, 0.5) - S(2, 0.25)} size={50} w={640}>3 turns → 6 turns</Label>
      </Win>
      <Eq x={1230} y={150} tex={T`64-8-4`} start={S(3, 0.4)} end={S(7, 0)} size={64} />
      {/* L5: timeline */}
      <Win from={S(5, 0)} to={S(6, 0.4)}>
        <Label x={1230} y={280} start={S(5, 0.1)} size={50} w={640} color={AMB}>home at turn 2</Label>
        <Label x={1230} y={380} start={S(5, 0.35)} size={50} w={640}>turn 3 starts like turn 1</Label>
        <Label x={1230} y={480} start={S(5, 0.6)} size={50} w={640} color={VIO}>home at turn 1</Label>
        <Eq x={1230} y={580} tex={T`3-2=1`} start={S(5, 0.75)} size={60} color={VIO} />
      </Win>
      {/* L6 */}
      <Win from={S(6, 0.05)} to={S(7, 0)}>
        <Chip x={1230} y={320} start={S(6, 0.1)} color={RED} size={54}>−2 twice</Chip>
        <Chip x={1230} y={440} start={S(6, 0.55)} color={OK} size={54}>+2 back</Chip>
      </Win>
      <Eq x={1230} y={150} tex={T`64-8-4+2`} start={S(7, 0.15)} end={INF} size={64} />
      <Badge x={1540} y={520} value="54" start={S(8, 0.05)} r={120} />
      <Label x={1540} y={660} center start={S(8, 0.25)} size={60} color={OK} weight={900}>Choice B ✓</Label>
      <Chime start={S(8, 0.9)} />
    </>
  );
};

// ---------- solution 2: sort by first return ----------
const Ring: React.FC<{ cx: number; cy: number; r: number; k: number; start: number; end?: number; labels?: string[]; labelR?: number; color?: string }> = ({ cx, cy, r, k, start, end = INF, labels, labelR = r + 70, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pos = (i: number) => [cx + r * Math.sin((2 * Math.PI * i) / k), cy - r * Math.cos((2 * Math.PI * i) / k)];
  const o = fade(f, start, end);
  return (
    <>
      <Ov>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.line} strokeWidth={10} opacity={o} />
        {Array.from({ length: k }, (_, i) => { const [x, y] = pos(i); return <circle key={i} cx={x} cy={y} r={16} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />; })}
      </Ov>
      {labels && labels.map((t, i) => {
        const a = (2 * Math.PI * i) / k;
        return <div key={i} style={{ position: 'absolute', left: cx + labelR * Math.sin(a), top: cy - labelR * Math.cos(a), transform: 'translate(-50%,-50%)', fontSize: 50, fontWeight: 800, color: C.ink, opacity: o, whiteSpace: 'nowrap' }}><Tex tex={t} size={50} /></div>;
      })}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  // robot circling a 3-step loop (L1)
  const orbit = interpolate(f, [S(1, 0.15), S(1, 0.95)], [0, 6], clamp);
  const oi = Math.floor(orbit);
  const op = orbit - oi;
  const a = ((oi + ease(op * 30, 0, 18)) * 2 * Math.PI) / 3;
  const cx = 520, cy = 500, r = 190;
  const rows = [
    { k: '1', y: 300, at: S(4, 0) },
    { k: '2', y: 410, at: S(5, 0) },
    { k: '3', y: 520, at: S(6, 0) },
    { k: '6', y: 710, at: S(7, 0) },
  ];
  return (
    <>
      <Label x={960} y={150} center start={S(0, 0.1)} end={S(3, 0)} size={64} weight={900}>first home after <i>k</i> turns</Label>
      <Ring cx={cx} cy={cy} r={r} k={3} start={S(1, 0.05)} end={S(3, 0)} />
      {f >= S(1, 0.15) && f < S(3, 0) && (
        <Ov>
          <g opacity={fade(f, S(1, 0.15), S(3, 0))}>
            <Robot x={cx + r * Math.sin(a)} y={cy - r * Math.cos(a) + 38} />
          </g>
        </Ov>
      )}
      <Label x={cx} y={cy - 30} center start={S(1, 0.1)} end={S(3, 0)} size={56} color={C.muted}>loop of <i>k</i> = 3</Label>
      <Win from={S(2, 0)} to={S(3, 0)}>
        <Label x={1080} y={280} start={S(2, 0.05)} size={56} w={780}>turns that are home:</Label>
        <Eq x={1080} y={380} tex={T`k,\ 2k,\ 3k,\dots`} start={S(2, 0.25)} size={72} color={OK} />
        <Eq x={1080} y={520} tex={T`3,\ 6,\ 9,\dots`} start={S(2, 0.5)} size={64} color={C.muted} />
        <Label x={1080} y={650} start={S(2, 0.7)} size={52} w={780} color={RED}>never at other turns</Label>
      </Win>
      {/* L3: which k can work */}
      <Win from={S(3, 0)} to={S(9, 0)}>
        {[1, 2, 3, 4, 5, 6].map((k) => {
          const yes = k === 1 || k === 2 || k === 3 || k === 6;
          return <Chip key={k} x={300 + (k - 1) * 220} y={140} start={S(3, 0.1 + k * 0.05)} color={yes ? OK : C.muted} soft size={52}>k = {k}</Chip>;
        })}
        {[4, 5].map((k) => <Strike key={k} x={300 + (k - 1) * 220 + 6} y={166} w={180} start={S(3, 0.62 + (k - 4) * 0.08)} />)}
        <Label x={960} y={238} center start={S(3, 0.7)} size={48} color={C.muted}><i>k</i> must divide 6</Label>
      </Win>
      {rows.map((rw, i) => (
        <Win key={i} from={rw.at - 20} to={S(9, 0)}>
          <Chip x={100} y={rw.y + 10} start={rw.at - 20} color={VIO} size={52}>first home: {rw.k}</Chip>
        </Win>
      ))}
      {/* row 1 */}
      <Eq x={560} y={rows[0].y} tex={T`0,\ 2/3`} start={S(4, 0.2)} end={S(9, 0)} size={60} />
      <Label x={900} y={rows[0].y + 10} start={S(4, 0.5)} end={S(9, 0)} size={56} color={C.muted}>2 spots</Label>
      {/* row 2 */}
      <Eq x={560} y={rows[1].y} tex={T`4-2=2`} start={S(5, 0.15)} end={S(9, 0)} size={60} />
      <Eq x={900} y={rows[1].y} tex={T`2/5\leftrightarrow4/5`} start={S(5, 0.55)} end={S(9, 0)} size={60} color={AMB} />
      {/* row 3 */}
      <Eq x={560} y={rows[2].y} tex={T`8-2=6`} start={S(6, 0.1)} end={S(9, 0)} size={60} />
      <Eq x={900} y={rows[2].y} tex={T`2/9\to4/9\to8/9\to2/9`} start={S(6, 0.4)} end={S(9, 0)} size={56} color={BLU} />
      <Eq x={900} y={rows[2].y + 90} tex={T`2/7\to4/7\to6/7\to2/7`} start={S(6, 0.7)} end={S(9, 0)} size={56} color={AMB} />
      {/* row 6 */}
      <Eq x={560} y={rows[3].y} tex={T`64-2-2-6`} start={S(7, 0.2)} end={S(9, 0)} size={60} />
      <Eq x={1080} y={rows[3].y} tex={T`=54`} start={S(8, 0.1)} end={S(9, 0)} size={72} color={OK} />
      <Win from={S(8, 0.1)} to={S(9, 0)}>
        <Ov>
          <circle cx={1370} cy={rows[3].y + 34} r={32} fill={GRN} />
          <path d={`M${1370 - 13},${rows[3].y + 34} l9,10 l17,-20`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Ov>
      </Win>
      <Chime start={S(8, 0.8)} />
      {/* L9: a 6-loop as a ring */}
      <Ring cx={600} cy={490} r={210} k={6} start={S(9, 0.05)} labels={['2/63', '4/63', '8/63', '16/63', '32/63', '62/63']} labelR={300} />
      <Eq x={1180} y={300} tex={T`54=9\times6`} start={S(9, 0.55)} end={S(10, 0)} size={80} color={OK} />
      <Label x={1180} y={440} start={S(9, 0.7)} end={S(10, 0)} size={52} w={700} color={C.muted}>nine loops of six</Label>
      <Chip x={1100} y={380} start={S(10, 0.35)} color={VIO} size={54}>Pick this when:</Chip>
      <Label x={1100} y={490} start={S(10, 0.5)} size={56} w={780}>many shorter loops</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; strikeAt: number; letter: string; tex: string; note: string; dimAt: number }> = ({ x, y, w, h, start, strikeAt, letter, tex, note, dimAt }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.55 * ease(f, dimAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: dim }}>
      <Card x={0} y={0} w={w} h={h} start={start} />
      <Chip x={30} y={26} start={start + 4} color={RED} size={52}>{letter}</Chip>
      <Eq x={260} y={20} tex={tex} start={start + 8} size={58} />
      {note && <Label x={32} y={118} start={start + 12} size={44} weight={700} w={w - 64} color={C.muted}>{note}</Label>}
      <Strike x={250} y={44} w={note ? w - 300 : 520} start={strikeAt} />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const dimAt = S(5, 0);
  const lens = { cx: 470, cy: 440 };
  const lt = S(1, 0.1);
  return (
    <>
      <TrapCard x={60} y={130} w={860} h={660} start={S(0, 0.1)} strikeAt={S(1, 0.9)} letter="A  52" tex={T`64-8-4=52`} note="" dimAt={dimAt} />
      <Ov>
        <g opacity={ease(f, S(0, 0.3), 10) * (1 - 0.55 * ease(f, dimAt, 14))}>
          <circle cx={lens.cx - 80} cy={lens.cy} r={170} fill={BLU} fillOpacity={0.18} stroke={BLU} strokeWidth={6} />
          <circle cx={lens.cx + 100} cy={lens.cy} r={150} fill={AMB} fillOpacity={0.18} stroke={AMB} strokeWidth={6} />
          <clipPath id="tl"><circle cx={lens.cx - 80} cy={lens.cy} r={170} /></clipPath>
          <circle cx={lens.cx + 100} cy={lens.cy} r={150} fill={RED} fillOpacity={0.25 + 0.3 * ease(f, lt, 10)} clipPath="url(#tl)" />
        </g>
      </Ov>
      <Label x={lens.cx - 140} y={lens.cy - 30} center start={S(0, 0.35)} size={60} color={BLU}>8</Label>
      <Label x={lens.cx + 160} y={lens.cy - 30} center start={S(0, 0.35)} size={60} color={AMB}>4</Label>
      <Label x={lens.cx + 10} y={lens.cy + 200} center start={S(1, 0.15)} size={52} color={RED}>lens: −2 −2</Label>
      <Label x={lens.cx + 10} y={lens.cy + 265} center start={S(1, 0.5)} size={52} color={OK}>should be: −2 +2</Label>
      <TrapCard x={980} y={130} w={880} h={200} start={S(2, 0.1)} strikeAt={S(2, 0.9)} letter="C  56" tex={T`64-8=56`} note="two-turn spots like 2/5 stay in" dimAt={INF} />
      <TrapCard x={980} y={355} w={880} h={200} start={S(3, 0.1)} strikeAt={S(3, 0.9)} letter="D  60" tex={T`64-4=60`} note="three-turn spots like 2/7 stay in" dimAt={INF} />
      <TrapCard x={980} y={580} w={880} h={200} start={S(4, 0.1)} strikeAt={S(4, 0.9)} letter="E  62" tex={T`64-2=62`} note="spots like 2/5 and 2/7 stay in" dimAt={INF} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ m1?: number; m2?: number }> = ({ m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const wrap = (m: number, k: React.ReactNode) => (m >= INF ? k : <Mark on={m}>{k}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: 120, width: 1290, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.55, ...fadeUp(f, 0, 10) }}>
      <div>Same robot. How many starts are</div>
      <div>{wrap(m1, <>home after 10 turns:</>)} <TX t={T`f^{10}(x)=x`} /></div>
      <div>but {wrap(m2, <>NOT home after 1, 2 or 5:</>)}</div>
      <div><TX t={T`f(x),\ f^{2}(x),\ f^{5}(x)\ne x`} /></div>
      <div style={{ fontSize: 44, color: C.muted, fontWeight: 600 }}>f<sup>n</sup> means f applied n times (not a power)</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard m1={S(0, 0.55)} m2={S(1, 0.3)} />
      <Ov><Robot x={1580} y={420} /></Ov>
      <Label x={1580} y={460} center start={S(0, 0.5)} size={56} color={GRN} weight={900}>10 turns</Label>
      <Label x={1580} y={250} center start={S(1, 0.6)} size={56} color={RED} weight={900}>not sooner!</Label>
    </>
  );
};

// ---------- variant answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Venn box="home after 10 turns: 1024" lTitle="5 turns: 32" lIn="30" rTitle="2 turns: 4" rIn="2" lensTop="1 turn" lensNum="2"
        tBox={S(0, 0.2)} tR={S(1, 0.5)} tL={S(1, 0.2)} tLens={S(2, 0.5)} redAt={S(3, 0.3)} />
      <Eq x={1230} y={150} tex={T`2^{10}=1024`} start={S(0, 0.3)} end={S(3, 0.2)} size={64} />
      <Chip x={1230} y={300} start={S(1, 0.25)} end={S(2, 0)} color={BLU} size={52}>5 turns: 32</Chip>
      <Chip x={1230} y={410} start={S(1, 0.55)} end={S(2, 0)} color={AMB} size={52}>2 turns: 4</Chip>
      <Win from={S(2, 0.1)} to={S(3, 0.2)}>
        <Eq x={1230} y={300} tex={T`5-2-2=1`} start={S(2, 0.4)} size={64} color={VIO} />
        <Label x={1230} y={420} start={S(2, 0.55)} size={50} w={640}>so the overlap is the 2 one-turn spots</Label>
      </Win>
      <Eq x={1230} y={150} tex={T`1024-32-4+2`} start={S(3, 0.35)} size={60} />
      <Badge x={1540} y={470} value="990" start={S(4, 0.05)} r={130} />
      <Eq x={1230} y={650} tex={T`990=99\times10`} start={S(4, 0.4)} size={60} color={OK} />
      <Chime start={S(4, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={S(1, 0)}>
        <AxesP />
        <PathD d={DIAG()} start={S(0, 0.05)} dur={20} color={VIO} w={7} dash="22 14" />
        <PathD d={ZIG(3)} start={S(0, 0.1)} dur={40} color={GRN} w={8} />
        <CrossDots xs={F3X} start={(i) => S(0, 0.45 + i * 0.05)} />
        <Label x={PX} y={250} start={S(0, 0.25)} size={56} color={GRN} w={900}><i>N</i> pieces, bottom to top</Label>
        <Label x={PX} y={400} start={S(0, 0.6)} size={60} color={VIO} weight={900} w={900}>→ <i>N</i> crossings</Label>
      </Win>
      <Win from={S(1, 0)} to={S(2, 0.1)}>
        <Ov>
          <rect x={300} y={150} width={880} height={620} rx={36} fill="#fff" stroke={GRN} strokeWidth={6} />
          <circle cx={620} cy={460} r={190} fill={RED} fillOpacity={0.16} stroke={RED} strokeWidth={6} />
          <circle cx={850} cy={460} r={160} fill={RED} fillOpacity={0.16} stroke={RED} strokeWidth={6} />
          <clipPath id="rc"><circle cx={620} cy={460} r={190} /></clipPath>
          <circle cx={850} cy={460} r={160} fill={OK} fillOpacity={0.55} clipPath="url(#rc)" />
        </Ov>
        <Label x={740} y={175} center start={S(1, 0.05)} size={56} color={GRN} weight={900}>all the spots</Label>
        <Label x={540} y={430} center start={S(1, 0.2)} size={56} color={RED}>early</Label>
        <Label x={915} y={430} center start={S(1, 0.3)} size={56} color={RED}>early</Label>
        <Label x={735} y={690} center start={S(1, 0.55)} size={52} color={OK} weight={900}>overlap</Label>
        <Chip x={1260} y={300} start={S(1, 0.2)} color={RED} size={56}>− early returns</Chip>
        <Chip x={1260} y={430} start={S(1, 0.6)} color={OK} size={56}>+ overlap once</Chip>
      </Win>
      <SignOff start={S(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-graph': Sol1Graph,
  'sol1-overlap': Sol1Overlap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the robot on its track bouncing off the wall, and the 8-piece zigzag with its crossings. No answer.
export const Thumb: React.FC = () => {
  const X0 = 50, Y0 = 590, W = 570, H = 300;
  const tx = (u: number) => X0 + W * u, ty = (v: number) => Y0 - H * v;
  const pts: [number, number][] = Array.from({ length: 9 }, (_, k) => [tx(k / 8), ty(k % 2 === 0 ? 0 : 1)]);
  const TY = 170, T0 = 40, TW = 470;
  const rt = (u: number) => T0 + TW * u;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Home in', <span key="u"><span style={{ color: GRN }}>6</span> Turns?</span>]}>
      <svg width={660} height={640} viewBox="0 0 660 640">
        <line x1={T0} y1={TY} x2={rt(1)} y2={TY} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        <rect x={rt(1) + 2} y={TY - 90} width={26} height={120} rx={6} fill={C.ink} />
        <rect x={rt(0.7) - 46} y={TY - 98} width={92} height={90} rx={24} fill={GRN} stroke="#fff" strokeWidth={5} />
        <circle cx={rt(0.7) - 17} cy={TY - 64} r={13} fill="#fff" /><circle cx={rt(0.7) + 17} cy={TY - 64} r={13} fill="#fff" />
        <circle cx={rt(0.7) - 14} cy={TY - 62} r={6} fill={C.ink} /><circle cx={rt(0.7) + 20} cy={TY - 62} r={6} fill={C.ink} />
        <path d={`M${rt(1) - 20},${TY - 122} C${rt(1) + 90},${TY - 190} ${rt(1) + 90},${TY - 60} ${rt(1) - 8},${TY - 40}`} fill="none" stroke={AMB} strokeWidth={13} strokeLinecap="round" strokeDasharray="22 14" />
        <polygon points={`${rt(1) - 40},${TY - 64} ${rt(1) + 6},${TY - 20} ${rt(1) - 4},${TY - 62}`} fill={AMB} transform="translate(-4 4)" />
        <line x1={X0 - 10} y1={Y0} x2={tx(1) + 16} y2={Y0} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
        <line x1={X0} y1={Y0 + 12} x2={X0} y2={ty(1) - 16} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
        <path d={toD(pts)} fill="none" stroke={GRN} strokeWidth={9} strokeLinejoin="round" />
        <line x1={tx(0)} y1={ty(0)} x2={tx(1)} y2={ty(1)} stroke={VIO} strokeWidth={9} strokeDasharray="22 14" strokeLinecap="round" />
        {F3X.map((u, i) => <circle key={i} cx={tx(u)} cy={ty(u)} r={13} fill={AMB} stroke="#fff" strokeWidth={4} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
