import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Choices, Confetti, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-11-16-digit-sum-drop-8';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const VIO = '#7b61ff';
const RED = '#ef4343';
const SOFT = 'rgba(239, 67, 67, 0.12)';
const CHOICES = ['81', '89', '90', '99', '100'];
const M = '−'; // minus sign
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- helpers ----------

/** Fades a layer in at `from` (and out at `to`). */
const Show: React.FC<{ from: number; to?: number; dur?: number; up?: boolean; children: React.ReactNode }> = ({ from, to, dur = 10, up, children }) => {
  const f = useCurrentFrame();
  const pin = ease(f, from, dur);
  const p = pin * (to === undefined ? 1 : 1 - ease(f, to, dur));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p, transform: up ? `translateY(${(1 - pin) * 20}px)` : undefined, pointerEvents: 'none' }}>
      {children}
    </div>
  );
};

/** KaTeX at a pixel position. */
const T: React.FC<{ x: number; y: number; tex: string; size?: number; center?: boolean }> = ({ x, y, tex, size = 64, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} />
  </div>
);

// ---------- digit-box odometer ----------

type K = 'n' | 'red' | 'grn' | 'dim';
type Cell = { v: string; k?: K; o?: number; s?: number } | null;
const KC: Record<K, [string, string]> = {
  n: [VIO, C.violetSoft],
  red: [RED, SOFT],
  grn: [GREEN, C.primarySoft],
  dim: [C.muted, 'rgba(138, 145, 160, 0.14)'],
};
const W = 130;
const H = 150;
const GAP = 16;
const OCX = 900;
const Y1 = 200;
const Y2 = 470;
const q = (n: number): Cell[] => range(n).map(() => ({ v: '?', k: 'dim' as K }));
const d = (s: string, k?: K): Cell[] => s.split('').map((v): Cell => ({ v, k }));

const xsOf = (n: number, cx = OCX, w = W, gap = GAP) => range(n).map((i) => cx - (n * w + (n - 1) * gap) / 2 + i * (w + gap));

const Box: React.FC<{ x: number; y: number; v: string; k?: K; w?: number; h?: number; o?: number; s?: number; dashed?: boolean }> = ({ x, y, v, k = 'n', w = W, h = H, o = 1, s = 1, dashed }) => {
  const [col, soft] = KC[k];
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px ${dashed ? 'dashed' : 'solid'} ${col}`, background: dashed ? 'transparent' : soft, borderRadius: 22,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(h * 0.58), fontWeight: 900, color: col, opacity: o, transform: s === 1 ? undefined : `scale(${s})`,
      }}
    >
      {v}
    </div>
  );
};

const Cells: React.FC<{ cells: Cell[]; y: number; cx?: number; w?: number; h?: number; gap?: number }> = ({ cells, y, cx = OCX, w = W, h = H, gap = GAP }) => {
  const xs = xsOf(cells.length, cx, w, gap);
  return (
    <>
      {cells.map((c, i) => (c ? <Box key={i} x={xs[i]} y={y} v={c.v} k={c.k ?? 'n'} w={w} h={h} o={c.o ?? 1} s={c.s ?? 1} /> : null))}
    </>
  );
};

/** The "+1" arrow between the two rows. */
const PlusArrow: React.FC<{ n: number; from: number }> = ({ n, from }) => {
  const f = useCurrentFrame();
  const ax = xsOf(n)[0] - 50;
  const o = ease(f, from, 10);
  return (
    <div style={{ opacity: o }}>
      <Stage>
        <path d={`M ${ax} ${Y1 + H + 16} V ${Y2 - 36}`} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
        <polygon points={`${ax},${Y2 - 12} ${ax - 20},${Y2 - 44} ${ax + 20},${Y2 - 44}`} fill={VIO} />
      </Stage>
      <div style={{ position: 'absolute', left: ax - 120, top: (Y1 + H + Y2) / 2 - 36, width: 90, textAlign: 'right', fontSize: 60, fontWeight: 900, color: VIO }}>+1</div>
    </div>
  );
};

const SumPill: React.FC<{ y: number; text: string; from: number; to?: number }> = ({ y, text, from, to }) => (
  <Show from={from} to={to} up>
    <div style={{ position: 'absolute', left: 1210, top: y, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
  </Show>
);
const P1 = Y1 + (H - 80) / 2;
const P2 = Y2 + (H - 80) / 2;

/** Big signed chip between the two sums. */
const DropChip: React.FC<{ text: string; good?: boolean; from: number; to?: number; cy?: number }> = ({ text, good, from, to, cy = (Y1 + Y2 + H) / 2 }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  const o = 1 - (to === undefined ? 0 : ease(f, to, 10));
  if (s <= 0 || o <= 0) return null;
  const col = good ? GREEN : RED;
  return (
    <div style={{ position: 'absolute', left: 1590, top: cy - 70, width: 280, height: 140, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${col}`, background: good ? C.primarySoft : SOFT, color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, opacity: o }}>
      {text}
    </div>
  );
};

/** Small "−9" / "+1" label under a box. */
const Under: React.FC<{ x: number; text: string; color: string; from: number; to?: number; y?: number }> = ({ x, text, color, from, to, y = Y2 + H + 14 }) => (
  <Show from={from} to={to} up>
    <div style={{ position: 'absolute', left: x - 90, top: y, width: 180, textAlign: 'center', fontSize: 62, fontWeight: 900, color }}>{text}</div>
  </Show>
);

/** Green "+1" carry chip travelling from box x0 to box x1 (centres). */
const Carry: React.FC<{ x0: number; x1: number; from: number; to: number; dur?: number }> = ({ x0, x1, from, to, dur = 22 }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, dur);
  const o = ease(f, from - 6, 6) * (1 - ease(f, to, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * p - 50, top: Y2 - 92 - 34 * Math.sin(Math.PI * p), width: 100, height: 66, borderRadius: 33, background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: o, boxShadow: '0 6px 16px rgba(12,194,129,0.35)' }}>
      +1
    </div>
  );
};

type HistItem = { a: string; delta: string; good?: boolean; from: number };
const Hist: React.FC<{ items: HistItem[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => (
        <div key={i} style={{ position: 'absolute', left: 30, top: 190 + i * 84, width: 420, height: 68, boxSizing: 'border-box', borderRadius: 16, background: C.card, border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, ...fadeUp(f, it.from, 10) }}>
          <span>
            {it.a}: <span style={{ color: it.good ? GREEN : RED, fontWeight: 900 }}>{it.delta}</span>
          </span>
        </div>
      ))}
    </>
  );
};

const QText: React.FC<{ hl1?: number; hl2?: number }> = ({ hl1 = 99999, hl2 = 99999 }) => (
  <>
    For how many whole numbers <Tex tex="n" size={50} /> <span style={{ whiteSpace: 'nowrap' }}><Mark on={hl1}>from 1 to 1000</Mark></span> is{' '}
    <span style={{ whiteSpace: 'nowrap' }}>
      <Tex tex="S(n) - S(n+1)" size={50} />{' '}
      <Mark on={hl2}>
        <Tex tex="= 8" size={50} />
      </Mark>
      ?
    </span>
  </>
);
const DEF = 'S(n) = \\text{sum of the digits of } n';

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <Cells cells={d('29')} y={Y1} />
      <Cells cells={d('30')} y={Y2} />
      <PlusArrow n={2} from={0} />
      <SumPill y={P1} text="S = 11" from={0} />
      <SumPill y={P2} text="S = 3" from={0} />
      <DropChip text={`${M}8`} from={at(scene, 0, 0.62)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={120} w={1700} size={54} weight={700} style={fadeUp(f, at(scene, 0, 0.2), 12)}>
        <QText hl1={at(scene, 2, 0.1)} hl2={at(scene, 3, 0.5)} />
      </Text>
      <Show from={at(scene, 1, 0.1)} up>
        <T x={110} y={340} tex={DEF} size={64} />
      </Show>
      <Choices x={380} y={640} start={(i) => at(scene, 4, 0.25 + 0.14 * i)} items={CHOICES} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const xs0 = xsOf(3)[0];
  return (
    <>
      <Cells cells={q(3)} y={Y1} />
      <Cells cells={q(3)} y={Y2} />
      <PlusArrow n={3} from={at(scene, 0, 0.05)} />
      <Show from={at(scene, 0, 0.1)}>
        <T x={xs0 - 100} y={Y1 + 34} tex="n" size={72} center />
        <T x={xs0 - 190} y={Y2 + 34} tex="n + 1" size={64} center />
      </Show>
      <SumPill y={P1} text="S(n)" from={at(scene, 0, 0.5)} />
      <SumPill y={P2} text="S(n+1)" from={at(scene, 0, 0.7)} />
      <Show from={at(scene, 1, 0.1)} up>
        <T x={OCX} y={655} tex={`S(n+1) = S(n) ${M} 8`} size={76} center />
        <Text x={OCX} y={775} w={900} size={54} weight={800} align="center" color={C.muted}>
          goes <Mark on={at(scene, 1, 0.3)}><span style={{ color: RED }}>DOWN</span></Mark> by 8
        </Text>
      </Show>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={90} y={130} w={1040} size={52} weight={700} style={fadeUp(f, 4)}>
        <QText />
      </Text>
      <T x={90} y={400} tex={DEF} size={54} />
      <Choices x={90} y={620} start={() => 0} items={CHOICES} />
      <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
    </>
  );
};

const Explore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const xs = xsOf(2);
  const t23 = a(1, 0.05);
  const t24 = a(1, 0.3);
  const t29 = a(2, 0.42);
  const t30 = a(2, 0.75);
  const l4 = a(4, 0.15);
  const l5c = a(5, 0.3);
  const ph2 = f >= t29;
  const tensPulse = 1 + 0.12 * Math.sin(Math.PI * ease(f, l5c, 12));
  const r1: Cell[] = f < t23 ? q(2) : ph2 ? [{ v: '2' }, { v: '9', k: f >= l4 ? 'red' : 'n' }] : d('23');
  const r2: Cell[] =
    f < t24 ? q(2) : !ph2 ? d('24') : f < t30 ? q(2) : [{ v: '3', k: f >= l5c ? 'grn' : 'n', s: tensPulse }, { v: '0', k: f >= l4 ? 'red' : 'n' }];
  const ones = xs[1] + W / 2;
  const tens = xs[0] + W / 2;
  return (
    <>
      <Cells cells={r1} y={Y1} />
      <Cells cells={r2} y={Y2} />
      <PlusArrow n={2} from={a(1, 0.0)} />
      {/* 23 -> 24 */}
      <SumPill y={P1} text="S = 5" from={a(1, 0.5)} to={a(2, 0.3)} />
      <SumPill y={P2} text="S = 6" from={a(1, 0.62)} to={a(2, 0.3)} />
      <DropChip text="+1" good from={a(1, 0.8)} to={a(2, 0.3)} />
      <Show from={a(2, 0.0)} to={a(2, 0.38)} up>
        <div style={{ position: 'absolute', left: 1630, top: 500, width: 200, textAlign: 'center', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 0', fontSize: 50, fontWeight: 900 }}>usual</div>
      </Show>
      <Hist items={[{ a: '23 → 24', delta: '+1', good: true, from: a(2, 0.3) }]} />
      {/* 29 -> 30 */}
      <SumPill y={P1} text="S = 11" from={a(3, 0.12)} />
      <SumPill y={P2} text="S = 3" from={a(3, 0.4)} />
      <DropChip text={`${M}8`} from={a(3, 0.75)} />
      <Under x={ones} text={`${M}9`} color={RED} from={a(4, 0.5)} />
      <Carry x0={ones} x1={tens} from={a(5, 0.08)} to={a(5, 0.34)} />
      <Under x={tens} text="+1" color={GREEN} from={l5c + 4} />
      <Show from={a(5, 0.58)} up>
        <T x={OCX} y={720} tex={`${cl(RED, `${M}9`)} + ${cl(GREEN, '1')} = ${cl(RED, `${M}8`)}`} size={84} center />
      </Show>
    </>
  );
};

const More: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const x3 = xsOf(3);
  const x4 = xsOf(4);
  const eq = a(2, 0.15);
  const l3 = a(3, 0);
  const carryTo = a(2, 0.7);
  const r1_3: Cell[] = f < a(0, 0.05) ? [] : [null, { v: '9', k: f >= eq ? 'red' : 'n' }, { v: '9', k: f >= eq ? 'red' : 'n' }];
  const r2_3: Cell[] = f < a(0, 0.5) ? [] : [{ v: '1', k: f >= carryTo ? 'grn' : 'n' }, { v: '0', k: f >= eq ? 'red' : 'n' }, { v: '0', k: f >= eq ? 'red' : 'n' }];
  const r1_4: Cell[] = [null, { v: '9' }, { v: '9' }, { v: '9' }];
  const r2_4: Cell[] = [{ v: '1' }, { v: '0' }, { v: '0' }, { v: '0' }];
  const three = f < l3 - 4;
  const odoOut = 1 - ease(f, a(4, 0.0), 10);
  return (
    <>
      <div style={{ opacity: odoOut }}>
        {three ? (
          <>
            <Cells cells={r1_3} y={Y1} />
            <Cells cells={r2_3} y={Y2} />
            <PlusArrow n={3} from={0} />
            <SumPill y={P1} text="S = 18" from={a(1, 0.15)} />
            <SumPill y={P2} text="S = 1" from={a(1, 0.5)} />
            <DropChip text={`${M}17`} from={a(1, 0.75)} />
            <Under x={x3[2] + W / 2} text={`${M}9`} color={RED} from={a(2, 0.2)} />
            <Under x={x3[1] + W / 2} text={`${M}9`} color={RED} from={a(2, 0.38)} />
            <Carry x0={x3[1] + W / 2} x1={x3[0] + W / 2} from={a(2, 0.5)} to={a(2, 0.76)} dur={26} />
            <Under x={x3[0] + W / 2} text="+1" color={GREEN} from={carryTo + 2} />
            <Show from={a(2, 0.62)} up>
              <T x={150} y={725} tex={`${cl(RED, `${M}9`)} ${M} 9 + ${cl(GREEN, '1')} = ${cl(RED, `${M}17`)}`} size={72} />
            </Show>
            <Show from={a(2, 0.84)} up>
              <T x={1020} y={725} tex={`18 ${M} 1 = 17`} size={72} />
            </Show>
          </>
        ) : (
          <>
            <Cells cells={r1_4} y={Y1} />
            <Cells cells={r2_4} y={Y2} />
            <PlusArrow n={4} from={0} />
            <SumPill y={P1} text="S = 27" from={a(3, 0.45)} />
            <SumPill y={P2} text="S = 1" from={a(3, 0.62)} />
            <DropChip text={`${M}26`} from={a(3, 0.8)} />
          </>
        )}
      </div>
      <Hist
        items={[
          { a: '23 → 24', delta: '+1', good: true, from: 0 },
          { a: '29 → 30', delta: `${M}8`, from: 0 },
          { a: '99 → 100', delta: `${M}17`, from: a(3, 0) },
          { a: '999 → 1000', delta: `${M}26`, from: a(4, 0) },
        ]}
      />
      {/* rule card */}
      <Show from={a(4, 0.1)} up>
        <Box x={640} y={190} v="" k="dim" dashed w={130} h={150} />
        <Box x={790} y={190} v="9" k="grn" />
        <div style={{ position: 'absolute', left: 560, top: 215, fontSize: 90, fontWeight: 900, color: C.muted }}>…</div>
        <Text x={1120} y={225} w={600} size={56} weight={900} color={GREEN}>one 9 ✓</Text>
        <div style={{ position: 'absolute', left: 560, top: 445, fontSize: 90, fontWeight: 900, color: C.muted }}>…</div>
        <Box x={640} y={420} v="9" k="red" />
        <Box x={790} y={420} v="9" k="red" />
        <Text x={1120} y={455} w={600} size={56} weight={900} color={RED}>two 9s ✗</Text>
      </Show>
      <Show from={a(4, 0.5)} up>
        <Text x={OCX + 100} y={670} w={1100} size={66} weight={900} align="center">
          ends in <span style={{ color: GREEN }}>9</span>, but not in <span style={{ color: RED }}>99</span>
        </Text>
      </Show>
    </>
  );
};

// ---------- counting grid ----------

const GX0 = 310;
const GP = 118;
const GY0 = 140;
const GRP = 70;
const rowY = (r: number) => GY0 + r * GRP;
const slotX = (t: number) => GX0 + t * GP;

const Slot: React.FC<{ r: number; t: number; from: number; bad?: boolean; badFrom?: number; ghost?: boolean }> = ({ r, t, from, bad, badFrom = from, ghost }) => {
  const f = useCurrentFrame();
  const n = 100 * r + 10 * t + 9;
  const p = ease(f, from, 8);
  const isBad = bad && f >= badFrom;
  const col = isBad ? RED : GREEN;
  return (
    <>
      {ghost && <div style={{ position: 'absolute', left: slotX(t), top: rowY(r), width: GP - 10, height: 58, boxSizing: 'border-box', border: `3px dashed ${C.line}`, borderRadius: 14 }} />}
      {p > 0 && (
        <div style={{ position: 'absolute', left: slotX(t), top: rowY(r), width: GP - 10, height: 58, boxSizing: 'border-box', border: `4px solid ${col}`, background: isBad ? SOFT : C.primarySoft, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: col, opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>
          {n}
          {isBad && (
            <svg width={GP - 10} height={58} style={{ position: 'absolute', left: -4, top: -4 }}>
              <line x1={10} y1={50} x2={GP - 24} y2={8} stroke={RED} strokeWidth={7} strokeLinecap="round" />
            </svg>
          )}
        </div>
      )}
    </>
  );
};

const RowLabel: React.FC<{ r: number; text: string; from: number }> = ({ r, text, from }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 30, top: rowY(r) - 2, width: 260, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: '62px', ...fadeUp(f, from, 8) }}>{text}</div>
  );
};

const RowEnd: React.FC<{ r: number; from: number }> = ({ r, from }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: slotX(10) + 4, top: rowY(r) - 2, fontSize: 52, fontWeight: 900, color: VIO, lineHeight: '62px', ...fadeUp(f, from, 8) }}>9</div>;
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const gridOut = 1 - ease(f, a(7, 0), 10);
  const l5 = (r: number) => a(5, 0.04 + (r - 2) * 0.1);
  const L = (r: number) => `${100 * r}–${100 * r + 99}`;
  const o1: K = f < a(7, 0.88) ? 'n' : 'dim';
  return (
    <>
      <div style={{ opacity: gridOut }}>
        {/* row 0 */}
        <RowLabel r={0} text="1–99" from={a(0, 0.25)} />
        {range(10).map((t) => (
          <Slot key={t} r={0} t={t} ghost from={t < 9 ? a(1, 0.12 + 0.07 * t) : a(3, 0.3)} bad={t === 9} />
        ))}
        <RowEnd r={0} from={a(2, 0.7)} />
        <Show from={a(2, 0.15)} to={a(3, 0.05)} up>
          <Text x={GX0} y={rowY(0) + 66} w={1100} size={50} weight={800} color={VIO}>
            tens digit 0 → 8 = 9 numbers
          </Text>
        </Show>
        <Show from={a(3, 0.35)} to={a(4, 0)} up>
          <Text x={slotX(9) - 40} y={rowY(0) + 62} w={220} size={50} weight={800} color={RED} align="center">two 9s</Text>
        </Show>
        {/* row 1 */}
        <RowLabel r={1} text={L(1)} from={a(4, 0.02)} />
        {range(10).map((t) => (
          <Slot key={t} r={1} t={t} ghost={f >= a(4, 0.02)} from={t < 9 ? a(4, 0.18 + 0.06 * t) : a(4, 0.72)} bad={t === 9} />
        ))}
        <RowEnd r={1} from={a(4, 0.88)} />
        {/* rows 2-9 */}
        {range(8).map((k) => {
          const r = k + 2;
          return (
            <div key={r}>
              <RowLabel r={r} text={L(r)} from={l5(r)} />
              {range(10).map((t) => (
                <Slot key={t} r={r} t={t} from={l5(r) + 2 + t} bad={t === 9} />
              ))}
              <RowEnd r={r} from={l5(r) + 14} />
            </div>
          );
        })}
        {/* brace */}
        <Show from={a(6, 0.08)}>
          <Stage>
            <path d={`M 1590 ${rowY(0)} h 22 V ${rowY(9) + 58} h -22 M 1612 ${(rowY(0) + rowY(9) + 58) / 2} h 22`} stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Stage>
        </Show>
        <Show from={a(6, 0.2)} up>
          <Text x={1648} y={330} w={250} size={50} weight={800} color={C.muted}>10 rows</Text>
        </Show>
        <Show from={a(6, 0.42)} up>
          <Text x={1648} y={410} w={250} size={76} weight={900} color={VIO}>× 9</Text>
        </Show>
        <Show from={a(6, 0.75)} up>
          <Text x={1648} y={510} w={250} size={96} weight={900} color={GREEN}>= 90</Text>
        </Show>
      </div>
      {/* 1000 -> 1001 */}
      <Show from={a(7, 0.0)} to={a(8, 0) - 4}>
        <Cells cells={[{ v: '1', k: o1 }, { v: '0', k: o1 }, { v: '0', k: o1 }, { v: '0', k: o1 }].slice(0, f >= a(7, 0.08) ? 4 : 0)} y={Y1} />
        <Cells cells={f >= a(7, 0.32) ? [{ v: '1' }, { v: '0' }, { v: '0' }, { v: '1', k: 'grn' }] : []} y={Y2} />
        <PlusArrow n={4} from={a(7, 0.06)} />
        <SumPill y={P1} text="S = 1" from={a(7, 0.5)} />
        <SumPill y={P2} text="S = 2" from={a(7, 0.6)} />
        <DropChip text="+1" good from={a(7, 0.68)} />
        <Text x={OCX} y={700} w={1000} size={64} weight={900} color={RED} align="center" style={{ opacity: ease(f, a(7, 0.88), 10) }}>1000 is out</Text>
      </Show>
      {/* answer */}
      <Show from={a(8, 0.5)} up>
        <T x={OCX + 60} y={230} tex={`10 \\times 9 = ${cl('#21c45d', '90')}`} size={110} center />
      </Show>
      <ChoiceRow hl={2} from={a(8, 0.78)} show={a(8, 0.2)} />
      <Confetti x={OCX + 60} y={560} start={a(8, 0.96)} seed={7} />
      <Answer x={OCX + 60} y={500} value="90" start={a(8, 0.94)} chime={CHIME} />
    </>
  );
};

/** Choices with one highlighted from `from`. */
const ChoiceRow: React.FC<{ hl: number; from: number; show: number }> = ({ hl, from, show }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, 10);
  return (
    <div style={{ position: 'absolute', left: 380, top: 720, display: 'flex', gap: 22, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const on = i === hl;
        return (
          <div key={i} style={{ background: on ? `rgba(33,196,93,${0.16 * p})` : C.card, border: `5px solid ${on ? `rgba(33,196,93,${p})` : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: on ? `scale(${1 + 0.08 * p})` : undefined }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- solution 2 ----------

const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Show from={a(0, 0.1)} up>
        <Text x={140} y={140} w={1500} size={60} weight={900} color={VIO}>count too many, then remove</Text>
      </Show>
      <Show from={a(1, 0.3)} to={a(2, 0.78)} up>
        <T x={140} y={215} tex={`\\text{ends in } 9\\text{: } 9,\\ 19,\\ \\ldots,\\ 999`} size={64} />
      </Show>
      <Show from={a(2, 0.78)} up>
        <T x={140} y={215} tex={`\\text{ends in } 9\\text{: } ${cl(GREEN, '100')}`} size={64} />
      </Show>
      <Show from={a(2, 0.4)} up>
        <T x={140} y={295} tex={`1000 \\div 10 = 100`} size={64} />
      </Show>
      <Show from={a(3, 0.3)} up>
        <Text x={140} y={375} w={1500} size={50} weight={800} color={RED}>ends in 99: drops 17 or more</Text>
      </Show>
      <Show from={a(4, 0.4)} to={a(5, 0.78)} up>
        <T x={140} y={440} tex={`\\text{ends in } 99\\text{: } 99,\\ 199,\\ \\ldots,\\ 999`} size={64} />
      </Show>
      <Show from={a(5, 0.78)} up>
        <T x={140} y={440} tex={`\\text{ends in } 99\\text{: } ${cl(RED, '10')}`} size={64} />
      </Show>
      <Show from={a(5, 0.4)} up>
        <T x={140} y={520} tex={`1 \\text{ per block} \\times 10 \\text{ blocks} = 10`} size={64} />
      </Show>
      <Show from={a(6, 0.3)} up>
        <T x={140} y={600} tex={`100 ${M} 10 = ${cl('#21c45d', '90')}`} size={92} />
      </Show>
      <Check x={900} y={615} start={a(6, 0.6)}>
        <span style={{ color: GREEN, fontWeight: 900 }}>same answer</span>
      </Check>
      <Show from={a(7, 0.3)} up>
        <div style={{ position: 'absolute', left: 140, top: 735, padding: '12px 34px', borderRadius: 24, background: C.card, border: `4px solid ${VIO}`, fontSize: 48, fontWeight: 900, color: VIO, boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
          best for huge ranges, like 1 to 1,000,000
        </div>
      </Show>
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ y: number; num: string; text: string; start: number }> = ({ y, num, text, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 840, height: 140, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `5px solid ${RED}`, boxShadow: '0 6px 20px rgba(239,67,67,0.14)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', ...fadeUp(f, start, 12) }}>
      <div style={{ fontSize: 84, fontWeight: 900, color: RED, width: 200 }}>{num}</div>
      <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.2 }}>{text}</div>
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <svg width={w} height={h} style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <line x1={4} y1={h - 4} x2={w - 4} y2={4} stroke={RED} strokeWidth={8} strokeLinecap="round" />
  </svg>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const dx = 1420;
  return (
    <>
      <TrapCard y={150} num="100" text="nothing removed" start={a(0, 0.05)} />
      <TrapCard y={310} num="99" text="removed only 999" start={a(1, 0.1)} />
      <TrapCard y={470} num="89" text="removed 999 twice" start={a(3, 0.1)} />
      <TrapCard y={630} num="81" text="only 3-digit numbers" start={a(6, 0.1)} />
      {/* E */}
      <Show from={a(0, 0.3)} to={a(1, 0)} up>
        <T x={dx} y={230} tex={`\\text{ends in } 9 = 100`} size={68} center />
        <Text x={dx} y={350} w={800} size={48} weight={800} color={RED} align="center">forgot to remove 99, 199, …</Text>
      </Show>
      {/* D */}
      <Show from={a(1, 0.3)} to={a(2, 0)} up>
        <T x={dx} y={220} tex={`100 ${M} 1 = ${cl(RED, '99')}`} size={104} center />
        <Text x={dx} y={380} w={800} size={48} weight={800} color={RED} align="center">removed only 999</Text>
      </Show>
      {/* 99, 199 */}
      <Show from={a(2, 0.05)} to={a(3, 0)} up>
        <T x={dx} y={200} tex={`99 \\to 100: ${cl(RED, `${M}17`)}`} size={68} center />
        <T x={dx} y={310} tex={`199 \\to 200: ${cl(RED, `${M}17`)}`} size={68} center />
        <Text x={dx} y={430} w={800} size={48} weight={800} color={RED} align="center">they are out too</Text>
      </Show>
      {/* B */}
      <Show from={a(3, 0.3)} to={a(6, 0)} up>
        <T x={dx} y={170} tex={`100 ${M} 10 ${M} 1 = ${cl(RED, '89')}`} size={84} center />
        <div style={{ position: 'absolute', left: dx - 360, top: 310, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, a(4, 0.1), 10) }}>
          <div style={{ width: 150, textAlign: 'center', borderRadius: 16, border: `4px solid ${VIO}`, background: C.violetSoft, padding: '2px 0' }}>
            <Tex tex={`${M}10`} size={64} />
          </div>
          <div style={{ fontSize: 48, fontWeight: 800 }}>includes 999</div>
        </div>
        <div style={{ position: 'absolute', left: dx - 360, top: 420, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, a(3, 0.7), 10) }}>
          <div style={{ width: 150, textAlign: 'center', borderRadius: 16, border: `4px solid ${RED}`, background: SOFT, padding: '2px 0' }}>
            <Tex tex={`${M}1`} size={64} />
          </div>
          <div style={{ fontSize: 48, fontWeight: 800 }}>999 again</div>
        </div>
        <Show from={a(5, 0.05)}>
          <Cross x={dx - 380} y={420} w={640} h={80} />
          <Text x={dx} y={540} w={800} size={48} weight={800} color={VIO} align="center">999 is already one of the 10</Text>
        </Show>
      </Show>
      {/* A */}
      <Show from={a(6, 0.3)} to={a(7, 0.0)} up>
        {range(3).map((i) => (
          <Box key={i} x={dx - 220 + i * 150} y={240} v="?" k="dim" w={130} h={150} />
        ))}
        <Text x={dx} y={420} w={800} size={48} weight={800} color={C.muted} align="center">three-digit numbers only</Text>
      </Show>
      <Show from={a(7, 0.1)} up>
        <div style={{ position: 'absolute', left: dx - 480, top: 180, display: 'flex', alignItems: 'flex-start', gap: 6, whiteSpace: 'nowrap' }}>
          <div style={{ width: 270, textAlign: 'center' }}>
            <Tex tex="9" size={100} />
            <div style={{ fontSize: 44, fontWeight: 800, color: VIO }}>hundreds 1–9</div>
          </div>
          <div style={{ paddingTop: 8 }}><Tex tex="\times" size={80} /></div>
          <div style={{ width: 220, textAlign: 'center' }}>
            <Tex tex="9" size={100} />
            <div style={{ fontSize: 46, fontWeight: 800, color: VIO }}>tens 0–8</div>
          </div>
          <div style={{ paddingTop: 8 }}><Tex tex={`= ${cl(RED, '81')}`} size={100} /></div>
        </div>
      </Show>
      <Show from={a(8, 0.35)} up>
        <div style={{ position: 'absolute', left: dx - 450, top: 430, display: 'flex', gap: 20, alignItems: 'center' }}>
          {['9', '19', '…', '89'].map((v, i) => (
            <div key={i} style={{ width: i === 2 ? 80 : 130, height: 70, boxSizing: 'border-box', border: `4px solid ${i === 2 ? 'transparent' : GREEN}`, background: i === 2 ? 'transparent' : C.primarySoft, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: GREEN, opacity: ease(f, a(8, 0.35 + 0.1 * i), 8) }}>{v}</div>
          ))}
        </div>
        <Text x={dx} y={530} w={800} size={46} weight={800} color={GREEN} align="center">the small ones we missed</Text>
      </Show>
      <Show from={a(9, 0.1)} up>
        <div style={{ position: 'absolute', left: dx - 410, top: 680, width: 820, padding: '14px 0', textAlign: 'center', borderRadius: 999, background: VIO, color: '#fff', fontSize: 50, fontWeight: 900, boxShadow: '0 8px 24px rgba(123,97,255,0.3)' }}>
          Try small numbers first
        </div>
      </Show>
    </>
  );
};

// ---------- variant ----------

const VQ = (
  <>
    From 1 to 1000, for how many <Tex tex="n" size={50} /> is <Tex tex={`S(n) ${M} S(n+1) = 17`} size={50} />?
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={130} w={1700} size={58} weight={800} style={fadeUp(f, 4)}>{VQ}</Text>
      <Show from={at(scene, 0, 0.55)} up>
        <T x={960} y={380} tex={`S(n) ${M} S(n+1) = ${cl(RED, '17')}`} size={120} center />
      </Show>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={90} y={130} w={1040} size={54} weight={800} style={fadeUp(f, 4)}>{VQ}</Text>
      <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const odoOut = 1 - ease(f, a(1, 0), 10);
  const chips = ['99', '199', '299', '399', '499', '599', '699', '799', '899', '999'];
  const x0 = 250;
  const px = 260;
  return (
    <>
      <div style={{ opacity: odoOut }}>
        <Cells cells={[{ v: '…', k: 'dim' }, ...d('99')]} y={Y1} cx={OCX - 100} />
        <Cells cells={[{ v: '…', k: 'dim' }, ...d('00', 'red')]} y={Y2} cx={OCX - 100} />
        <Show from={a(0, 0.55)} up>
          <T x={OCX - 100} y={725} tex={`${cl(RED, `${M}9`)} ${M} 9 + ${cl(GREEN, '1')} = ${cl(RED, `${M}17`)}`} size={80} center />
        </Show>
      </div>
      <Show from={a(1, 0.15)} up>
        <Text x={960} y={150} w={1500} size={64} weight={900} align="center">
          ends in <span style={{ color: GREEN }}>99</span>, but not in <span style={{ color: RED }}>999</span>
        </Text>
      </Show>
      {chips.map((c, i) => {
        const row = Math.floor(i / 5);
        const col = i % 5;
        const out = i === 9 && f >= a(3, 0.05);
        const good = i < 9 && f >= a(4, 0.15 + 0.07 * i);
        const border = out ? RED : good ? GREEN : VIO;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + col * px + (row ? 0 : 0), top: 290 + row * 110, width: 230, height: 86, boxSizing: 'border-box', border: `5px solid ${border}`, borderRadius: 18, background: out ? SOFT : good ? C.primarySoft : C.violetSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: border, ...fadeUp(f, a(2, 0.15 + 0.06 * i), 10) }}>
            {c}
            {out && (
              <svg width={230} height={86} style={{ position: 'absolute', left: -5, top: -5 }}>
                <line x1={14} y1={76} x2={216} y2={10} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
      <Show from={a(2, 0.7)} up>
        <Text x={x0 + 5 * px - 10} y={316} w={340} size={52} weight={900} color={VIO} style={{ whiteSpace: 'nowrap' }}>10 numbers</Text>
      </Show>
      <Show from={a(3, 0.1)} up>
        <Text x={x0 + 4 * px - 15} y={512} w={260} size={60} weight={900} color={RED} align="center">{`${M}26`}</Text>
      </Show>
      <Show from={a(3, 0.5)} up>
        <T x={250} y={620} tex={`10 ${M} 1 = ${cl('#21c45d', '9')}`} size={110} />
      </Show>
      <Confetti x={1560} y={680} start={a(3, 0.96)} seed={5} />
      <Answer x={1560} y={690} value="9" start={a(3, 0.94)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cx = 900;
  const y1 = 130;
  const y2 = 330;
  const flip = f >= a(0, 0.45);
  return (
    <>
      <Cells cells={d('399')} y={y1} cx={cx} h={140} />
      <Cells cells={[{ v: '4', k: flip ? 'grn' : 'n' }, { v: flip ? '0' : '?', k: flip ? 'red' : 'dim' }, { v: flip ? '0' : '?', k: flip ? 'red' : 'dim' }]} y={y2} cx={cx} h={140} />
      <Stage>
        <path d={`M ${xsOf(3, cx)[0] - 50} ${y1 + 150} V ${y2 - 30}`} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
        <polygon points={`${xsOf(3, cx)[0] - 50},${y2 - 6} ${xsOf(3, cx)[0] - 70},${y2 - 38} ${xsOf(3, cx)[0] - 30},${y2 - 38}`} fill={VIO} />
      </Stage>
      <div style={{ position: 'absolute', left: xsOf(3, cx)[0] - 170, top: (y1 + y2 + 140) / 2 - 36, width: 90, textAlign: 'right', fontSize: 60, fontWeight: 900, color: VIO }}>+1</div>
      <Show from={a(1, 0.2)} up>
        <div style={{ position: 'absolute', left: 210, top: 560, width: 1500, minHeight: 190, boxSizing: 'border-box', padding: '20px 40px', borderRadius: 28, background: C.card, border: `5px solid ${GREEN}`, boxShadow: '0 8px 28px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.25 }}>
          <span>
            each end-<span style={{ color: RED }}>9</span> loses 9, the carry adds <span style={{ color: GREEN }}>1</span> back → count the nines at the end
          </span>
        </div>
      </Show>
      <SignOff start={a(2, 0.1)} text="Watch out for the nines!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-explore': Explore,
  'sol1-more': More,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): 29 + 1 = 30, the digit sum falls. No answer.
export const Thumb: React.FC = () => {
  const box = (x: number, y: number, v: string, col: string, soft: string) => (
    <g>
      <rect x={x} y={y} width={140} height={170} rx={26} fill={soft} stroke={col} strokeWidth={8} />
      <text x={x + 70} y={y + 88} fontSize={120} fontWeight={900} fill={col} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{v}</text>
    </g>
  );
  const pill = (y: number, t: string) => (
    <g>
      <rect x={470} y={y} width={190} height={84} rx={42} fill={VIO} />
      <text x={565} y={y + 44} fontSize={54} fontWeight={900} fill="#fff" fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['+1 makes', <span key="d">it <span style={{ color: C.red }}>DROP?</span></span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {box(40, 40, '2', VIO, C.violetSoft)}
        {box(200, 40, '9', VIO, C.violetSoft)}
        {box(40, 380, '3', VIO, C.violetSoft)}
        {box(200, 380, '0', RED, SOFT)}
        <path d="M 130 232 V 360" stroke={VIO} strokeWidth={9} strokeLinecap="round" fill="none" />
        <polygon points="130,374 108,340 152,340" fill={VIO} />
        <text x={150} y={300} fontSize={64} fontWeight={900} fill={VIO} fontFamily={NUNITO} dominantBaseline="central">+1</text>
        {pill(83, 'S = 11')}
        {pill(423, 'S = 3')}
        <path d="M 565 190 V 400" stroke={RED} strokeWidth={14} strokeLinecap="round" fill="none" />
        <polygon points="565,420 535,376 595,376" fill={RED} />
        <text x={520} y={300} fontSize={84} fontWeight={900} fill={RED} fontFamily={NUNITO} textAnchor="end" dominantBaseline="central">{`${M}8`}</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
