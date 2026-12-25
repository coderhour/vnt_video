import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-three-boxes-smallest-first';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const V = -99; // already visible
const PUR = '#7b61ff';
const RING = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#94a3b8';
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; toY?: number; moveAt?: number }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false, toY, moveAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const top = toY === undefined ? y : y + (toY - y) * ease(f, moveAt, 24);
  return (
    <div style={{ position: 'absolute', left: x, top, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; opacity?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 44, center = true, soft = false, opacity = 1, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * opacity, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', ...style }}>
      {children}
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; rot?: number; color?: string }> = ({ x, y, w, start, rot = -2, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; dash?: boolean }> = ({ x1, y1, x2, y2, start, end = INF, color = C.ink, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 22;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={dash ? '4 16' : undefined} />
      {p > 0.9 && <path d={`M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} M${x2} ${y2} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)}`} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" />}
    </svg>
  );
};

// ---------- balls and boxes ----------
const CX = [220, 520, 820];
const home = (n: number): [number, number] => [120 + 100 * (n - 1), 230];
const slot = (b: number, k: number): [number, number] => [CX[b] + ((k % 3) - 1) * 84, 476 + 84 * Math.floor(k / 3)];
type Key = { at: number; to: [number, number]; dur?: number };
type BallSpec = { n: number; keys?: Key[]; ring?: [number, number?]; home?: [number, number]; ghost?: boolean };

const Ball: React.FC<BallSpec> = ({ n, keys = [], ring, home: hm, ghost = true }) => {
  const f = useCurrentFrame();
  const h = hm ?? home(n);
  let [px, py] = h;
  for (const k of keys) {
    if (f < k.at) break;
    const t = ease(f, k.at, k.dur ?? 16);
    const [sx, sy] = [px, py];
    // each key travels from where the previous key ended
    px = sx + (k.to[0] - sx) * t;
    py = sy + (k.to[1] - sy) * t;
    if (t < 1) break;
  }
  const away = Math.abs(px - h[0]) + Math.abs(py - h[1]) > 4;
  const ringOn = ring && f >= ring[0] && f < (ring[1] ?? INF);
  return (
    <>
      {ghost && away && <div style={{ position: 'absolute', left: h[0] - 36, top: h[1] - 36, width: 72, height: 72, borderRadius: '50%', boxSizing: 'border-box', border: '4px dashed #c9cfe0', opacity: 0.7 }} />}
      <div style={{ position: 'absolute', left: px - 36, top: py - 36, width: 72, height: 72, borderRadius: '50%', background: PUR, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
        boxShadow: ringOn ? `0 0 0 5px #fff, 0 0 0 11px ${RING}` : '0 3px 8px rgba(30,40,80,0.2)' }}>
        {n}
      </div>
    </>
  );
};

/** Keys that carry the previous positions: sequence of destinations. */
const seq = (...ks: Key[]) => ks;
const go = (at: number, to: [number, number], dur?: number): Key => ({ at, to, dur });
type Groups = number[][];
/** Keys that drop each ball of `groups` into its slot at `atFn(n)`. */
const into = (groups: Groups, atFn: (n: number, b: number, k: number) => number): Record<number, Key[]> => {
  const out: Record<number, Key[]> = {};
  groups.forEach((g, b) => g.forEach((n, k) => { out[n] = [go(atFn(n, b, k), slot(b, k))]; }));
  return out;
};
const EX: Groups = [[1, 3, 6], [2, 8], [4, 5, 7]];
const SPLIT2: Groups = [[1, 2, 5, 7], [3, 8], [4, 6]];

const Box: React.FC<{ b: number; blink?: [number, number]; label?: string }> = ({ b, blink, label }) => {
  const f = useCurrentFrame();
  const on = blink && f >= blink[0] && f < blink[1] && Math.floor((f - blink[0]) / 8) % 2 === 0;
  return (
    <div style={{ position: 'absolute', left: CX[b] - 135, top: 410, width: 270, height: 300, boxSizing: 'border-box', background: 'rgba(255,255,255,0.7)', border: `10px solid ${on ? RED : '#aab2c5'}`, borderTop: 'none', borderRadius: '0 0 28px 28px' }}>
      {blink && f >= blink[0] && f < blink[1] && label && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: RED, opacity: on ? 1 : 0.5 }}>{label}</div>}
    </div>
  );
};

const Board: React.FC<{ x?: number; y?: number; scale?: number; balls: BallSpec[]; letters?: number; blinks?: Record<number, [number, number]>; blinkLabel?: string; children?: React.ReactNode }> = ({
  x = 0, y = 0, scale = 1, balls, letters = V, blinks = {}, blinkLabel = 'empty', children,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${x}px, ${y}px) scale(${scale})`, transformOrigin: '0 0' }}>
      {[0, 1, 2].map((b) => <Box key={b} b={b} blink={blinks[b]} label={blinkLabel} />)}
      {[0, 1, 2].map((b) => (
        <div key={b} style={{ position: 'absolute', left: CX[b] - 60, top: 722, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink, opacity: ease(f, letters, 12) }}>{'ABC'[b]}</div>
      ))}
      {balls.map((s) => <Ball key={s.n} {...s} />)}
      {children}
    </div>
  );
};

const mkBalls = (nMax: number, keys: Record<number, Key[]> = {}, rings: Record<number, [number, number?]> = {}, extra: Record<number, Partial<BallSpec>> = {}): BallSpec[] =>
  Array.from({ length: nMax }, (_, i) => ({ n: i + 1, keys: keys[i + 1], ring: rings[i + 1], ...extra[i + 1] }));

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; variant?: boolean }> = ({ x, y, w, size = 46, marks = [INF, INF, INF, INF, INF], variant = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '28px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {variant ? (
      <>Balls numbered 1 to 6 go into boxes A, B and C. No box is empty. The smallest number in A is less than the smallest in B. <Mark on={V}>In how many ways can this be done?</Mark></>
    ) : (
      <>
        Balls numbered 1 to 8 are put into <Mark on={marks[0]}>three boxes labeled A, B and C</Mark>. Every box gets <Mark on={marks[1]}>at least one ball</Mark>, and <Mark on={marks[2]}>the smallest number in box A is less than the smallest number in box B</Mark>, which is <Mark on={marks[3]}>less than the smallest number in box C</Mark>. <Mark on={marks[4]}>In how many ways can this be done?</Mark>
      </>
    )}
  </div>
);

const Choice: React.FC<{ x: number; y: number; start: number; k: number; v: string }> = ({ x, y, start, k, v }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10), background: '#fff', borderRadius: 18, padding: '10px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
      <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[k]}</span>
      {v}
    </div>
  );
};

// ---------- rule chips (parked in the corner while the rule is dropped) ----------
const RuleChips: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const m = ease(f, at(s, 0, 0.55), 24);
  const x = 1380 + (1020 - 1380) * m;
  const y = 400 + (120 - 400) * m;
  const size = 56 - 20 * m;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${-50 * (1 - m)}%)`, opacity: ease(f, 0, 8) * (1 - 0.6 * m), whiteSpace: 'nowrap', background: PUR, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>smallest: A &lt; B &lt; C</div>
      <Chip x={1020} y={180} start={at(s, 0, 0.7)} color={C.primary} size={36} center={false}>at least one ball</Chip>
    </>
  );
};
const ParkedChips: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 1020, top: 120, opacity: 0.4, whiteSpace: 'nowrap', background: PUR, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 36, fontWeight: 900 }}>smallest: A &lt; B &lt; C</div>
    <Chip x={1020} y={180} start={V} color={C.primary} size={36} center={false}>at least one ball</Chip>
  </>
);

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board balls={mkBalls(8)} />
      <Label x={1440} y={300} start={4} size={230} weight={900}>5796</Label>
      <Strike x={1220} y={420} w={440} start={L(1, 0.1)} rot={-6} />
      <Chip x={1440} y={600} start={L(1, 0.3)} color={RED} size={80}>?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board x={-30} y={40} scale={0.6} balls={mkBalls(8)} />
      <QCard x={640} y={120} w={1220} marks={[L(0, 0.55), L(1, 0.45), L(2, 0.3), L(3, 0.05), L(3, 0.6)]} />
      <Choice x={80} y={600} k={0} v="301" start={L(4, 0.0)} />
      <Choice x={400} y={600} k={1} v="966" start={L(4, 0.35)} />
      <Choice x={720} y={600} k={2} v="1932" start={L(4, 0.7)} />
      <Choice x={1060} y={600} k={3} v="5796" start={L(5, 0.0)} />
      <Choice x={1400} y={600} k={4} v="6561" start={L(5, 0.5)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const k = into(EX, (n) => {
    const t: Record<number, number> = { 1: L(0, 0.35), 3: L(0, 0.45), 6: L(0, 0.55), 2: L(0, 0.7), 8: L(0, 0.85), 4: L(1, 0.05), 5: L(1, 0.12), 7: L(1, 0.2) };
    return t[n];
  });
  // two balls of C swap slots and swap back
  k[4] = [...k[4], go(L(1, 0.65), slot(2, 1), 14), go(L(1, 0.8), slot(2, 0), 14)];
  k[5] = [...k[5], go(L(1, 0.65), slot(2, 0), 14), go(L(1, 0.8), slot(2, 1), 14)];
  const rings = { 1: [L(2, 0.4)], 2: [L(2, 0.55)], 4: [L(2, 0.7)] } as Record<number, [number]>;
  return (
    <>
      <Board balls={mkBalls(8, k, rings)} />
      <Label x={820} y={340} start={L(1, 0.65)} end={L(1, 1.0)} size={52} color={C.muted}>same way</Label>
      <Eq x={1440} y={470} start={L(2, 0.75)} tex={T`1 < 2 < 4`} size={96} center />
      <Label x={1440} y={620} start={L(2, 0.85)} size={64} color={OK}>✓ fits the rule</Label>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <QCard x={60} y={135} w={1180} size={50} variant={variant} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

const Free: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hv: [number, number] = [520, 320];
  return (
    <>
      <Board balls={mkBalls(8, { 8: [go(L(1, 0.0), hv)] })} />
      <RuleChips s={scene} />
      <Arrow x1={520} y1={366} x2={240} y2={404} start={L(1, 0.2)} />
      <Arrow x1={520} y1={366} x2={520} y2={404} start={L(1, 0.25)} />
      <Arrow x1={520} y1={366} x2={800} y2={404} start={L(1, 0.3)} />
      <Label x={1080} y={300} start={L(1, 0.35)} size={60} center={false} color={C.muted}>3 choices for each ball</Label>
      <Eq x={1080} y={400} start={L(1, 0.55)} tex={T`3^8 = 6561`} size={104} />
      <Label x={1080} y={540} start={L(1, 0.75)} size={52} center={false} color={C.muted}>all ways</Label>
    </>
  );
};

const Token: React.FC<{ x0: number; x1: number; y: number; start: number; moveAt: number; fadeAt: number; color: string; fades?: boolean; children: React.ReactNode }> = ({ x0, x1, y, start, moveAt, fadeAt, color, fades = true, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x = x0 + (x1 - x0) * ease(f, moveAt, 20);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, start))})`, opacity: fades ? 1 - ease(f, fadeAt, 10) : 1, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900 }}>{children}</div>
  );
};

const Empty: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const F1: Groups = [[], [1, 4, 5, 8], [2, 3, 6, 7]];
  const hv: [number, number] = [670, 320];
  const keys = into(F1, (n) => L(0, 0.05 + 0.08 * n));
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
    keys[n] = [...keys[n], go(L(1, 0.0), home(n))];
  }
  keys[8] = [...keys[8], go(L(1, 0.3), hv), go(L(3, 0.0), home(8))];
  // all pour into A
  const pour = into([[1, 2, 3, 4, 5, 6, 7, 8]], (n) => L(4, 0.05 + 0.08 * n));
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) keys[n] = [...keys[n].slice(0, n === 8 ? 4 : 2), ...pour[n]];
  // lid: A, then hops to B, then C
  const lx = f < L(2, 0.3) ? CX[0] : f < L(2, 0.65) ? CX[1] : CX[2];
  const lidOn = f >= L(1, 0.1) && f < L(3, 0.0);
  return (
    <>
      <Board balls={mkBalls(8, keys)} blinks={{ 0: [L(0, 0.45), L(1, 0.0)], 1: [L(4, 0.55), L(6, 0.0)], 2: [L(4, 0.55), L(6, 0.0)] }}>
        {lidOn && <div style={{ position: 'absolute', left: lx - 150, top: 392 + (1 - ease(f, L(1, 0.1), 10)) * -30, width: 300, height: 26, borderRadius: 10, background: '#6b7690', transition: 'none' }} />}
      </Board>
      <ParkedChips />
      {[[240, 540, 800, L(1, 0.5), L(2, 0.3)], [240, 240, 800, L(2, 0.3), L(2, 0.65)], [240, 240, 540, L(2, 0.65), L(3, 0)]].map(([, a, b, st, en], i) => (
        <g key={i}>
          <Arrow x1={670} y1={366} x2={a} y2={404} start={st} end={en} />
          <Arrow x1={670} y1={366} x2={b} y2={404} start={st + 2} end={en} />
        </g>
      ))}
      <Label x={1080} y={250} start={L(0, 0.5)} end={L(1, 0.0)} size={52} center={false} color={RED}>A is empty: not allowed</Label>
      <Eq x={1080} y={290} start={L(1, 0.7)} end={L(4, 0)} tex={T`2^8 = 256`} size={72} />
      <Eq x={1080} y={390} start={L(2, 0.6)} end={L(4, 0)} tex={T`3 \times 256 = 768`} size={72} />
      <Eq x={1080} y={490} start={L(3, 0.0)} tex={T`6561 - 768 = 5793`} size={72} toY={250} moveAt={L(4, 0)} />
      {/* L4 and L5: all in A, so B and C are both empty */}
      <Token x0={520} x1={150} y={290} start={L(5, 0.12)} moveAt={L(5, 0.4)} fadeAt={L(5, 0.72)} color={RED} fades={false}>−1</Token>
      <Token x0={820} x1={260} y={290} start={L(5, 0.22)} moveAt={L(5, 0.42)} fadeAt={L(5, 0.72)} color={RED}>−1</Token>
      <Token x0={205} x1={205} y={352} start={L(5, 0.55)} moveAt={INF} fadeAt={L(5, 0.72)} color={OK}>+1</Token>
      <Label x={1440} y={420} start={L(5, 0.7)} end={L(6, 0.0)} size={56} color={C.muted}>out once</Label>
      <Win from={L(6, 0.0)}>
        {['A', 'B', 'C'].map((b, i) => (
          <div key={b} style={{ position: 'absolute', left: 1030 + i * 280, top: 350, width: 250, height: 110, boxSizing: 'border-box', background: '#fff', border: `5px solid ${OK}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 40, fontWeight: 800, opacity: ease(f, L(6, 0.1 + 0.2 * i), 10) }}>
            all in {b} <span style={{ color: OK, fontSize: 48, fontWeight: 900 }}>+1</span>
          </div>
        ))}
      </Win>
      <Eq x={1080} y={510} start={L(6, 0.65)} tex={T`5793 + 3 = 5796`} size={84} />
      <Label x={1080} y={640} start={L(6, 0.8)} size={52} center={false} color={C.muted}>no empty box</Label>
    </>
  );
};

const ROWS3 = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
const Divide: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const k = into(EX, () => V);
  const k2 = into(SPLIT2, (n) => L(4, 0.1 + 0.03 * n));
  const keys: Record<number, Key[]> = {};
  for (let n = 1; n <= 8; n++) keys[n] = [...k[n], ...k2[n]];
  const rings: Record<number, [number, number?]> = {
    1: [L(2, 0.15)], 2: [L(2, 0.3), L(4, 0.1)], 4: [L(2, 0.45)], 3: [L(4, 0.55)],
  };
  const chipM = ease(f, 0, 20);
  return (
    <>
      <Board balls={mkBalls(8, keys, rings)} letters={L(3, 0.45)} />
      <div style={{ position: 'absolute', left: 1060, top: 110 + (1 - chipM) * 10, opacity: 0.4 + 0.6 * chipM, whiteSpace: 'nowrap', background: PUR, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>smallest: A &lt; B &lt; C</div>
      <Eq x={1060} y={185} start={L(1, 0.5)} tex={T`3 \times 2 \times 1 = 6`} size={64} />
      <Label x={1060} y={265} start={L(1, 0.65)} size={38} center={false} color={C.muted}>letters for the groups with smallest 1, 2, 4:</Label>
      {ROWS3.map((r, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 1080 + col * 330;
        const y = 325 + row * 76;
        const st = L(1, 0.7 + 0.05 * i);
        const lit = i === 0;
        const dim = f >= L(3, 0.1) && !lit ? 0.25 : 1;
        return (
          <div key={r}>
            <Label x={x} y={y} start={st} size={56} weight={900} center={false} color={lit && f >= L(3, 0.1) ? OK : C.ink}><span style={{ opacity: dim }}>{r}</span></Label>
            <Label x={x + 130} y={y} start={L(2, 0.4 + 0.05 * i)} end={L(3, 0.1)} size={56} center={false} color={C.muted}>?</Label>
          </div>
        );
      })}
      <Label x={1220} y={325} start={L(3, 0.15)} size={56} center={false} color={OK}>✓</Label>
      <Label x={1080} y={565} start={L(4, 0.6)} size={52} center={false} color={C.muted}>every split: 1 in 6</Label>
      <Eq x={1060} y={640} start={L(5, 0.3)} tex={T`5796 \div 6 = 966`} size={84} />
      <Chip x={1060} y={760} start={L(5, 0.7)} color={OK} size={52} center={false}>B  966</Chip>
      <Chime start={lineEnd(scene, 5) + 8} />
    </>
  );
};

const Start2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hv: [number, number] = [370, 320];
  const keys: Record<number, Key[]> = {
    1: [go(L(2, 0.45), slot(0, 0))],
    2: [go(L(3, 0.0), hv)],
  };
  return (
    <>
      <Board balls={mkBalls(8, keys, { 1: [L(2, 0.8)] })} />
      <Label x={1440} y={260} start={L(1, 0.35)} size={96} weight={900}>A → B → C</Label>
      <Label x={1440} y={390} start={L(1, 0.55)} size={52} color={C.muted}>start in this order</Label>
      <Arrow x1={370} y1={366} x2={240} y2={404} start={L(3, 0.2)} color={OK} />
      <Arrow x1={370} y1={366} x2={500} y2={404} start={L(3, 0.45)} color={PUR} dash />
      <Label x={150} y={330} start={L(3, 0.25)} size={44} color={OK}>join</Label>
      <Label x={640} y={330} start={L(3, 0.5)} size={44} color={PUR}>start next</Label>
      <Label x={820} y={380} start={L(3, 0.7)} size={44} color={C.muted}>not yet</Label>
      <Label x={820} y={450} start={L(3, 0.7)} size={190} weight={900} color={GREY}><span style={{ opacity: 0.35 }}>✕</span></Label>
    </>
  );
};

// ---------- the table ----------
const COLX = [1090, 1300, 1530, 1770];
const rowY = (n: number) => 180 + 70 * (n - 1);
type Cell = { c: number; r: number; v: string; at: number; lit?: [number, number]; green?: boolean };
const TableView: React.FC<{ base: number; cells: Cell[]; rowsAt?: (n: number) => number }> = ({ base, cells, rowsAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['balls', '1 box', '2 boxes', '3 boxes'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: COLX[i], top: 110, transform: 'translateX(-50%)', fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, base, 12) }}>{h}</div>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: COLX[0], top: rowY(i + 1), transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, rowsAt ? rowsAt(i) : base, 10) }}>{i + 1}</div>
      ))}
      {cells.map((c, i) => {
        const lit = c.lit && f >= c.lit[0] && f < c.lit[1];
        return (
          <div key={i} style={{ position: 'absolute', left: COLX[c.c], top: rowY(c.r) - 4, transform: `translateX(-50%) scale(${Math.min(1.15, pop(f, c.at))})`, opacity: ease(f, c.at, 6), minWidth: 110, textAlign: 'center', boxSizing: 'border-box', padding: '0 14px', borderRadius: 16, fontSize: 48, fontWeight: 900, color: c.green ? '#fff' : c.v === '–' ? GREY : C.ink, background: c.green ? OK : lit ? 'rgba(12,194,129,0.18)' : 'transparent', border: `4px solid ${lit ? RING : 'transparent'}` }}>{c.v}</div>
        );
      })}
    </>
  );
};
const Working: React.FC<{ tex: string; start: number; end: number }> = ({ tex, start, end }) => <Eq x={1090} y={755} start={start} end={end} tex={tex} size={56} />;

const TWO = ['0', '1', '3', '7', '15', '31', '63'];
const THREE = ['0', '0', '1', '6', '25', '90', '301', '966'];
const oneCells = (st: (r: number) => number): Cell[] => Array.from({ length: 8 }, (_, i) => ({ c: 1, r: i + 1, v: '1', at: st(i) }));
const twoCells = (st: (i: number) => number): Cell[] => TWO.map((v, i) => ({ c: 2, r: i + 1, v, at: st(i) }));

const Table1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hv: [number, number] = [370, 320];
  const keys: Record<number, Key[]> = { 1: [go(V, slot(0, 0))], 2: [go(L(2, 0.0), slot(1, 0)), go(L(3, 0.0), slot(0, 1))], 3: [go(L(2, 0.0), hv), go(L(3, 0.45), slot(1, 0))] };
  const cells: Cell[] = [...oneCells((i) => L(1, 0.1 + 0.09 * i))];
  // 2-box column: row 1 shows 0 first, then rows 2-7 one per spoken number
  const t4 = [0.0, 0.34, 0.44, 0.53, 0.65, 0.78, 0.92];
  cells.push(...twoCells((i) => L(4, t4[i])));
  cells.push({ c: 2, r: 8, v: '–', at: L(4, 0.97) });
  const work = [T`2 \times 0 + 1`, T`2 \times 1 + 1`, T`2 \times 3 + 1`, T`2 \times 7 + 1`, T`2 \times 15 + 1`, T`2 \times 31 + 1`];
  return (
    <>
      <Board balls={mkBalls(8, keys, { 1: [V], 2: [L(2, 0.0), L(3, 0.0)], 3: [L(3, 0.7)] })} />
      <TableView base={L(0, 0.05)} rowsAt={(i) => L(0, 0.3 + 0.07 * i)} cells={cells} />
      <Arrow x1={1415} y1={240} x2={1415} y2={600} start={L(2, 0.3)} end={L(3, 0.0)} color={PUR} />
      <Label x={1415} y={640} start={L(2, 0.45)} end={L(3, 0.0)} size={56} color={PUR}>× 2</Label>
      <Arrow x1={1330} y1={250} x2={1480} y2={320} start={L(3, 0.35)} end={L(4, 0.0)} color={OK} />
      <Label x={1470} y={235} start={L(3, 0.5)} end={L(4, 0.0)} size={52} color={OK}>+ 1</Label>
      <Arrow x1={370} y1={366} x2={240} y2={404} start={L(2, 0.35)} end={L(3, 0.4)} color={OK} />
      <Arrow x1={370} y1={366} x2={500} y2={404} start={L(2, 0.4)} end={L(3, 0.4)} color={OK} />
      {work.map((w, i) => <Working key={i} tex={w} start={L(4, t4[i + 1])} end={L(4, [0.44, 0.53, 0.65, 0.78, 0.92, 1.0][i]) + (i === 5 ? 30 : 0)} />)}
    </>
  );
};

const Fill2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hv: [number, number] = [520, 320];
  const keys: Record<number, Key[]> = { 1: [go(V, slot(0, 0))], 2: [go(V, slot(1, 0))], 3: [go(V, slot(2, 0)), go(L(1, 0.0), slot(0, 1)), go(L(2, 0.0), slot(2, 0))], 4: [go(L(0, 0.0), hv), go(L(1, 0.2), slot(2, 0)), go(L(2, 0.0), home(4))] };
  const cells: Cell[] = [...oneCells(() => V), ...twoCells(() => V), { c: 2, r: 8, v: '–', at: V }];
  const c3 = (r: number, at: number, lit?: [number, number], green?: boolean): Cell => ({ c: 3, r, v: THREE[r - 1], at, lit, green });
  cells.push(c3(1, L(2, 0.0)), c3(2, L(2, 0.0)));
  cells.push(c3(3, L(2, 0.35)), c3(4, L(2, 0.7)));
  cells.push(c3(5, L(3, 0.35)), c3(6, L(3, 0.6)), c3(7, L(3, 0.85)));
  cells.push(c3(8, L(4, 0.55), undefined, true));
  // source cells lit while their row is worked out
  const lits: Cell[] = [
    { c: 3, r: 2, v: '0', at: V, lit: [L(2, 0.3), L(2, 0.7)] }, { c: 2, r: 2, v: '1', at: V, lit: [L(2, 0.3), L(2, 0.7)] },
    { c: 3, r: 3, v: '1', at: V, lit: [L(2, 0.65), L(3, 0.0)] }, { c: 2, r: 3, v: '3', at: V, lit: [L(2, 0.65), L(3, 0.0)] },
    { c: 3, r: 7, v: '301', at: V, lit: [L(4, 0.2), L(4, 0.6)] }, { c: 2, r: 7, v: '63', at: V, lit: [L(4, 0.2), L(4, 0.6)] },
  ];
  const cardY = 320;
  return (
    <>
      <Board balls={mkBalls(8, keys, { 1: [V], 2: [V], 3: [V, L(1, 0.0)], 4: [L(1, 0.2), L(2, 0.0)] })} />
      <TableView base={V} cells={cells} />
      {lits.map((c, i) => <LitCell key={i} {...c} />)}
      <Arrow x1={1655} y1={240} x2={1655} y2={600} start={L(0, 0.3)} end={L(1, 0.0)} color={PUR} />
      <Label x={1655} y={640} start={L(0, 0.45)} end={L(1, 0.0)} size={56} color={PUR}>× 3</Label>
      <Arrow x1={1580} y1={250} x2={1720} y2={320} start={L(1, 0.3)} end={L(2, 0.0)} color={OK} />
      <Label x={1700} y={235} start={L(1, 0.45)} end={L(2, 0.0)} size={52} color={OK}>+</Label>
      <Arrow x1={520} y1={366} x2={240} y2={404} start={L(0, 0.3)} end={L(1, 0.0)} color={OK} />
      <Arrow x1={520} y1={366} x2={520} y2={404} start={L(0, 0.35)} end={L(1, 0.0)} color={OK} />
      <Arrow x1={520} y1={366} x2={800} y2={404} start={L(0, 0.4)} end={L(1, 0.0)} color={OK} />
      <Working tex={T`3 \times 0 + 1 = 1`} start={L(2, 0.35)} end={L(2, 0.7)} />
      <Working tex={T`3 \times 1 + 3 = 6`} start={L(2, 0.7)} end={L(3, 0.2)} />
      <Working tex={T`3 \times 6 + 7 = 25`} start={L(3, 0.35)} end={L(3, 0.6)} />
      <Working tex={T`3 \times 25 + 15 = 90`} start={L(3, 0.6)} end={L(3, 0.85)} />
      <Working tex={T`3 \times 90 + 31 = 301`} start={L(3, 0.85)} end={L(4, 0.2)} />
      <Working tex={T`3 \times 301 + 63 = 966`} start={L(4, 0.2)} end={L(5, 0.0)} />
      <Chime start={lineEnd(scene, 4) + 8} />
      <Chip x={60} y={cardY} start={L(5, 0.35)} color={PUR} size={44} center={false}>1: powers</Chip>
      <Chip x={420} y={cardY} start={L(5, 0.65)} color={C.primary} size={44} center={false}>2: build it up</Chip>
    </>
  );
};
const LitCell: React.FC<Cell> = ({ c, r, v, lit }) => {
  const f = useCurrentFrame();
  const on = lit && f >= lit[0] && f < lit[1];
  if (!on) return null;
  return <div style={{ position: 'absolute', left: COLX[c], top: rowY(r) - 4, transform: 'translateX(-50%)', minWidth: 110, boxSizing: 'border-box', padding: '0 14px', textAlign: 'center', borderRadius: 16, fontSize: 48, fontWeight: 900, border: `4px solid ${RING}`, background: 'rgba(12,194,129,0.18)', color: C.ink }}>{v}</div>;
};

const TrapCard: React.FC<{ from: number; to: number; tag: string; children: React.ReactNode }> = ({ from, to, tag, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
    <Panel x={200} y={135} w={1520} h={615} start={from} end={to} />
    <div style={{ position: 'absolute', left: 250, top: 160, fontSize: 60, fontWeight: 900, color: RED }}>{tag}</div>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const circ = ease(f, L(2, 0.6), 12);
  return (
    <>
      <TrapCard from={L(0, 0)} to={L(1, 0)} tag="Choice D · 5796">
        <Eq x={260} y={330} start={L(0, 0.35)} tex={T`6561 - 768 + 3 = 5796`} size={84} />
        <div style={{ position: 'absolute', left: 1180, top: 480, width: 340, height: 130, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(0, 0.65), 12) }}>
          <Tex tex={T`\div 6`} size={80} color={RED} />
        </div>
        <Label x={1350} y={625} start={L(0, 0.7)} size={44} color={RED}>missing step</Label>
      </TrapCard>
      <TrapCard from={L(1, 0)} to={L(2, 0)} tag="Choice E · 6561">
        <Eq x={260} y={310} start={L(1, 0.3)} tex={T`3^8 = 6561`} size={96} />
        <Chip x={260} y={500} start={L(1, 0.5)} color={C.primary} size={48} center={false}>at least one ball</Chip>
        <Chip x={800} y={500} start={L(1, 0.6)} color={PUR} size={48} center={false}>smallest: A &lt; B &lt; C</Chip>
        <Strike x={240} y={532} w={470} start={L(1, 0.7)} rot={0} color={C.ink} />
        <Strike x={780} y={532} w={530} start={L(1, 0.8)} rot={0} color={C.ink} />
      </TrapCard>
      <TrapCard from={L(2, 0)} to={L(3, 0)} tag="Choice C · 1932">
        <Eq x={260} y={300} start={L(2, 0.25)} tex={T`5796 \div 3 = 1932`} size={80} />
        <div style={{ position: 'absolute', left: 260, top: 470, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, L(2, 0.45), 12) }}>
          <span style={{ display: 'inline-flex', width: 96, height: 96, borderRadius: '50%', boxSizing: 'border-box', border: `${6 * circ}px solid ${RED}`, alignItems: 'center', justifyContent: 'center' }}><Tex tex="3" size={72} /></span>
          <Tex tex={T`\times 2 \times 1 = 6`} size={72} />
        </div>
        <Label x={260} y={600} start={L(2, 0.7)} size={44} color={C.muted} center={false}>3 labels shuffle 6 ways</Label>
      </TrapCard>
      <TrapCard from={L(3, 0)} to={INF} tag="Choice A · 301">
        <div style={{ position: 'absolute', left: 260, top: 280, display: 'flex', gap: 40, alignItems: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, L(3, 0.2), 12) }}>
          <span style={{ color: C.muted, fontSize: 52 }}>7 balls</span>
          <span style={{ background: 'rgba(12,194,129,0.18)', border: `4px solid ${RING}`, borderRadius: 16, padding: '0 20px' }}>301</span>
        </div>
        <div style={{ position: 'absolute', left: 260, top: 420, display: 'flex', gap: 40, alignItems: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, L(3, 0.5), 12) }}>
          <span style={{ color: C.muted, fontSize: 52 }}>8 balls</span>
          <span style={{ color: C.muted }}>?</span>
        </div>
        <Label x={760} y={425} start={L(3, 0.6)} size={52} center={false} color={RED}>← one more ball</Label>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board balls={mkBalls(6)} />
      <QCard x={1000} y={110} w={860} size={46} variant />
      <Chip x={1430} y={560} start={L(0, 0.6)} color={C.primary} size={44}>no box empty</Chip>
      <Chip x={370} y={322} start={L(1, 0.45)} color={PUR} size={40}>smallest: A &lt; B</Chip>
      <Label x={1430} y={680} start={L(2, 0.1)} size={64} weight={900}>How many ways?</Label>
    </>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const V1: Groups = [[2, 5], [1, 6], [3, 4]];
  const keys = into(V1, (n) => L(2, 0.03 + 0.03 * n));
  keys[2].push(go(L(2, 0.55), slot(1, 0)));
  keys[5].push(go(L(2, 0.55), slot(1, 1)));
  keys[1].push(go(L(2, 0.55), slot(0, 0)));
  keys[6].push(go(L(2, 0.55), slot(0, 1)));
  const card = (x: number, a: string, b: string, cmp: string, good: boolean, st: number) => (
    <div style={{ position: 'absolute', left: x, top: 470, width: 400, height: 170, boxSizing: 'border-box', background: '#fff', border: `5px solid ${good ? OK : RED}`, borderRadius: 24, opacity: ease(f, st, 10), padding: '12px 20px', fontSize: 40, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
      <div>A: {a} · B: {b}</div>
      <div style={{ fontSize: 56, color: good ? OK : RED, fontWeight: 900 }}>{good ? '✓' : '✗'} {cmp}</div>
    </div>
  );
  return (
    <>
      <Board balls={mkBalls(6, keys)} />
      <Eq x={1050} y={190} start={L(0, 0.45)} tex={T`3^6 = 729`} size={64} />
      <Eq x={1050} y={280} start={L(1, 0.3)} tex={T`3 \times 2^6 = 192`} size={64} />
      <Eq x={1050} y={370} start={L(1, 0.7)} tex={T`729 - 192 + 3 = 540`} size={64} />
      {card(1030, '2, 5', '1, 6', '2 > 1', false, L(3, 0.1))}
      {card(1450, '1, 6', '2, 5', '1 < 2', true, L(3, 0.3))}
      <Label x={1450} y={660} start={L(3, 0.5)} size={52} center={false} color={C.muted}>1 in 2</Label>
      <Chip x={1815} y={375} start={L(3, 0.7)} color={PUR} size={44}>÷ 2</Chip>
      <Eq x={1050} y={740} start={L(4, 0.1)} tex={T`540 \div 2 = 270`} size={84} />
      <Chime start={lineEnd(scene, 4) + 8} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lift = ease(f, L(0, 0.35), 24);
  return (
    <>
      <Win from={0} to={L(1, 0.0)}>
        <div style={{ position: 'absolute', left: 960, top: 420 - 180 * lift, transform: 'translateX(-50%)', opacity: 1 - 0.2 * lift, whiteSpace: 'nowrap', background: PUR, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 72, fontWeight: 900 }}>A &lt; B &lt; C</div>
        <Label x={960} y={400} start={L(0, 0.55)} size={200} weight={900}>5796</Label>
      </Win>
      <Win from={L(1, 0.0)} to={L(2, 0.0)}>
        <Eq x={960} y={200} start={L(1, 0.05)} tex={T`5796 \div 6 = 966`} size={104} center />
        <Label x={960} y={340} start={L(1, 0.3)} size={52} color={C.muted}>shuffle 3 boxes: 6</Label>
        <Eq x={960} y={470} start={L(1, 0.5)} tex={T`540 \div 2 = 270`} size={104} center />
        <Label x={960} y={610} start={L(1, 0.7)} size={52} color={C.muted}>shuffle 2 boxes: 2</Label>
      </Win>
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-free': Free,
  'sol1-empty': Empty,
  'sol1-divide': Divide,
  'sol2-start': Start2,
  'sol2-table': Table1,
  'sol2-fill': Fill2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the row of balls 1-8 over three big empty boxes with "<" between. No ball in a box, no numbers from the choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Smallest', 'Goes', <span key="f" style={{ color: RED }}>First</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 6 + i * 80, top: 60, width: 64, height: 64, borderRadius: '50%', background: PUR, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
      ))}
      {[0, 1, 2].map((b) => (
        <div key={b}>
          <div style={{ position: 'absolute', left: b * 245, top: 220, width: 170, height: 250, boxSizing: 'border-box', border: '12px solid #aab2c5', borderTop: 'none', borderRadius: '0 0 30px 30px', background: 'rgba(255,255,255,0.7)' }} />
          <div style={{ position: 'absolute', left: b * 245, top: 485, width: 170, textAlign: 'center', fontSize: 84, fontWeight: 900 }}>{'ABC'[b]}</div>
          {b < 2 && <div style={{ position: 'absolute', left: b * 245 + 170, top: 280, width: 75, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.muted }}>&lt;</div>}
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
