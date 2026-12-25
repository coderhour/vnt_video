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
import { Answer, Check, Confetti, Mark, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-digit-sum-25-to-17';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const VIO = '#7b61ff';
const RED = '#ef4343';
const SOFT = 'rgba(239, 67, 67, 0.12)';
const CHOICES = ['52', '59', '62', '66', '69'];
const M = '−'; // minus sign
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- word timing (words.json) ----------

/** Scene-relative frame of a spoken word in line i; throws when it is not there. */
const wf = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const hit = ws?.filter(([w]) => w === word)[nth];
  if (!hit || !s.lines[i]) throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
  return s.lines[i].from + hit[1];
};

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
        <div key={i} style={{ position: 'absolute', left: 40, top: 190 + i * 84, width: 420, height: 68, boxSizing: 'border-box', borderRadius: 16, background: C.card, border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, ...fadeUp(f, it.from, 10) }}>
          <span>
            {it.a}: <span style={{ color: it.good ? GREEN : RED, fontWeight: 900 }}>{it.delta}</span>
          </span>
        </div>
      ))}
    </>
  );
};

// ---------- question pieces ----------

const QText: React.FC<{ hl1?: number; hl2?: number }> = ({ hl1 = 99999, hl2 = 99999 }) => (
  <>
    How many four-digit numbers <Tex tex="n" size={52} /> have{' '}
    <span style={{ whiteSpace: 'nowrap' }}>
      <Mark on={hl1}>
        <Tex tex="S(n) = 25" size={52} />
      </Mark>
    </span>{' '}
    and{' '}
    <span style={{ whiteSpace: 'nowrap' }}>
      <Mark on={hl2}>
        <Tex tex="S(n+1) = 17" size={52} />
      </Mark>
      ?
    </span>
  </>
);
const DEF = 'S(n) = \\text{sum of the digits of } n';

/** Answer choices; `hl` is highlighted from `from`, `pulse(i)` bumps a choice as it is read. */
const ChoiceRow: React.FC<{ x?: number; y?: number; show?: number; hl?: number; from?: number; pulse?: number[] }> = ({ x = 260, y = 720, show = 0, hl = -1, from = 0, pulse }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: show ? ease(f, show, 10) : 1 }}>
      {CHOICES.map((c, i) => {
        const on = i === hl;
        const s = 1 + (on ? 0.08 * p : 0) + (pulse ? 0.12 * Math.sin(Math.PI * ease(f, pulse[i], 14)) : 0);
        return (
          <div key={i} style={{ background: on ? `rgba(33,196,93,${0.16 * p})` : C.card, border: `5px solid ${on ? `rgba(33,196,93,${p})` : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${s})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A rounded number card; red + struck from `bad`, green from `good`. */
const Num: React.FC<{ x: number; y: number; v: React.ReactNode; from: number; bad?: number; good?: number; w?: number }> = ({ x, y, v, from, bad, good, w = 210 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const isBad = bad !== undefined && f >= bad;
  const isGood = good !== undefined && f >= good;
  const col = isBad ? RED : isGood ? GREEN : VIO;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', border: `5px solid ${col}`, borderRadius: 18, background: isBad ? SOFT : isGood ? C.primarySoft : C.violetSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: col, ...fadeUp(f, from, 10) }}>
      {v}
      {isBad && (
        <svg width={w} height={90} style={{ position: 'absolute', left: -5, top: -5 }}>
          <line x1={14} y1={80} x2={w - 14} y2={10} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** Text or KaTeX that appears at `from`. */
const Say: React.FC<{ x: number; y: number; from: number; to?: number; w?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, from, to, w = 800, size = 52, color = C.ink, center, children }) => (
  <Show from={from} to={to} up>
    <Text x={x} y={y} w={w} size={size} weight={900} color={color} align={center ? 'center' : 'left'}>
      {children}
    </Text>
  </Show>
);
const Eq: React.FC<{ x: number; y: number; tex: string; from: number; to?: number; size?: number; center?: boolean }> = ({ x, y, tex, from, to, size = 64, center }) => (
  <Show from={from} to={to} up>
    <T x={x} y={y} tex={tex} size={size} center={center} />
  </Show>
);

// ---------- scenes ----------

const Intro: SceneComponent = () => (
  <>
    <Cells cells={q(4)} y={Y1} />
    <Cells cells={q(4)} y={Y2} />
    <PlusArrow n={4} from={0} />
    <SumPill y={P1} text="sum 25" from={0} />
    <SumPill y={P2} text="sum 17" from={0} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={140} w={1700} size={58} weight={700} style={fadeUp(f, 4, 12)}>
        <QText hl1={wf(scene, 2, 'twenty-five')} hl2={wf(scene, 2, 'seventeen')} />
      </Text>
      <Show from={wf(scene, 1, 's')} up>
        <T x={110} y={420} tex={DEF} size={64} />
      </Show>
      <ChoiceRow y={650} show={30} pulse={['fifty-two', 'fifty-nine', 'sixty-two', 'sixty-six', 'sixty-nine'].map((w) => wf(scene, 3, w))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const xs0 = xsOf(4)[0];
  return (
    <>
      <Cells cells={q(4)} y={Y1} />
      <Cells cells={q(4)} y={Y2} />
      <PlusArrow n={4} from={wf(scene, 0, 'add')} />
      <T x={xs0 - 100} y={Y1 + 34} tex="n" size={72} center />
      <Show from={wf(scene, 0, 'add')}>
        <T x={xs0 - 230} y={Y2 + 34} tex="n + 1" size={64} center />
      </Show>
      <SumPill y={P1} text="S(n) = 25" from={wf(scene, 0, 'twenty-five')} />
      <SumPill y={P2} text="S(n+1) = 17" from={wf(scene, 0, 'seventeen')} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={90} y={150} w={1200} size={56} weight={700} style={fadeUp(f, 4)}>
        <QText />
      </Text>
      <T x={90} y={450} tex={DEF} size={56} />
      <ChoiceRow x={90} y={650} />
      <Countdown scene={scene} seconds={5} x={1600} y={420} tick={TICK} />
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
  const eq = a(2, 0.15);
  const carryTo = a(2, 0.7);
  const r1: Cell[] = f < a(0, 0.05) ? [] : [null, { v: '9', k: f >= eq ? 'red' : 'n' }, { v: '9', k: f >= eq ? 'red' : 'n' }];
  const r2: Cell[] = f < a(0, 0.5) ? [] : [{ v: '1', k: f >= carryTo ? 'grn' : 'n' }, { v: '0', k: f >= eq ? 'red' : 'n' }, { v: '0', k: f >= eq ? 'red' : 'n' }];
  const l3 = a(3, 0);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l3 - 4, 10) }}>
        <Cells cells={r1} y={Y1} />
        <Cells cells={r2} y={Y2} />
        <PlusArrow n={3} from={0} />
        <SumPill y={P1} text="S = 18" from={a(1, 0.15)} />
        <SumPill y={P2} text="S = 1" from={a(1, 0.5)} />
        <DropChip text={`${M}17`} from={wf(scene, 1, 'seventeen')} />
        <Under x={x3[2] + W / 2} text={`${M}9`} color={RED} from={a(2, 0.2)} />
        <Under x={x3[1] + W / 2} text={`${M}9`} color={RED} from={a(2, 0.38)} />
        <Carry x0={x3[1] + W / 2} x1={x3[0] + W / 2} from={a(2, 0.5)} to={a(2, 0.76)} dur={26} />
        <Under x={x3[0] + W / 2} text="+1" color={GREEN} from={carryTo + 2} />
        <Show from={a(2, 0.62)} up>
          <T x={150} y={725} tex={`${cl(RED, `${M}9 ${M} 9`)} + ${cl(GREEN, '1')} = ${cl(RED, `${M}17`)}`} size={72} />
        </Show>
        <Show from={wf(scene, 2, 'eighteen')} up>
          <T x={1020} y={725} tex={`18 ${M} 1 = 17`} size={72} />
        </Show>
      </div>
      <Hist
        items={[
          { a: '23 → 24', delta: '+1', good: true, from: 0 },
          { a: '29 → 30', delta: `${M}8`, from: 0 },
          { a: '99 → 100', delta: `${M}17`, from: l3 },
        ]}
      />
      {/* 25 -> 17 and the rule */}
      <Eq x={1100} y={160} tex={`25 ${M} 17 \\phantom{{} = 8}`} from={wf(scene, 3, 'seventeen')} to={wf(scene, 3, 'eight')} size={84} center />
      <Eq x={1100} y={160} tex={`25 ${M} 17 = ${cl(RED, '8')}`} from={wf(scene, 3, 'eight')} size={84} center />
      <Show from={wf(scene, 3, 'nine')} up>
        <div style={{ position: 'absolute', left: 540, top: 325, fontSize: 90, fontWeight: 900, color: C.muted }}>…</div>
        <Box x={640} y={300} v="" k="dim" dashed />
        <Box x={790} y={300} v="9" k="grn" />
        <Text x={1010} y={340} w={700} size={60} weight={900} color={GREEN}>one 9 ✓</Text>
      </Show>
      <Show from={wf(scene, 3, 'two')} up>
        <div style={{ position: 'absolute', left: 540, top: 525, fontSize: 90, fontWeight: 900, color: C.muted }}>…</div>
        <Box x={640} y={500} v="9" k="red" />
        <Box x={790} y={500} v="9" k="red" />
        <Text x={1010} y={540} w={700} size={60} weight={900} color={RED}>two 9s ✗</Text>
      </Show>
      <Say x={1050} y={720} w={1300} size={66} center from={wf(scene, 3, 'not')}>
        ends in <span style={{ color: GREEN }}>9</span>, but not in <span style={{ color: RED }}>99</span>
      </Say>
    </>
  );
};

// ---------- digit slots ----------

const SW = 130;
const SCX = 640;
const SX = xsOf(4, SCX, SW);
/** [a][b][c][d] with a bracket and label over the first `span` boxes. */
const Slots: React.FC<{ cells: Cell[]; brace?: string; braceFrom?: number; span?: number; y?: number }> = ({ cells, brace, braceFrom = 0, span = 3, y = 240 }) => (
  <>
    <Cells cells={cells} y={y} cx={SCX} h={130} />
    {brace && (
      <Show from={braceFrom} up>
        <Stage>
          <path d={`M ${SX[0]} ${y - 10} v -20 H ${SX[span - 1] + SW} v 20`} stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" />
        </Stage>
        <Text x={(SX[0] + SX[span - 1] + SW) / 2} y={y - 105} w={500} size={54} weight={900} color={VIO} align="center">{brace}</Text>
      </Show>
    )}
  </>
);
const NINE: Cell = { v: '9', k: 'grn' };
const slot = (v: string, k: K = 'dim'): Cell => ({ v, k });

// ---------- per-first-digit table ----------

const TX = 330;
const TP = 135;
const Table: React.FC<{ y: number; counts: number[]; head: number; from: number[] }> = ({ y, counts, head, from }) => {
  const f = useCurrentFrame();
  if (f < head) return null;
  return (
    <div style={fadeUp(f, head, 10)}>
      <Text x={90} y={y + 8} w={230} size={52} weight={900} color={C.muted}>first</Text>
      <Text x={90} y={y + 98} w={230} size={52} weight={900} color={C.muted}>count</Text>
      {counts.map((c, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: TX + i * TP, top: y, width: TP - 14, height: 76, borderRadius: 16, background: C.card, border: `3px solid ${C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.ink }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: TX + i * TP, top: y + 90, width: TP - 14, height: 90, borderRadius: 16, background: C.primarySoft, border: `4px solid ${GREEN}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: GREEN, opacity: ease(f, from[i], 8) }}>{c}</div>
        </div>
      ))}
    </div>
  );
};

// ---------- solution 1 ----------

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wf(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const first = f >= w(2, 'one') && f < w(4, 'two') ? '1' : f >= w(4, 'two') && f < w(5, 'one') ? '2' : 'a';
  const sum = w(0, 'sixteen');
  const cnt = [
    w(5, 'three'), w(5, 'four'), w(5, 'five'), w(5, 'five') + 4, w(5, 'five') + 8, w(5, 'up', 1), w(5, 'nine'),
    w(6, 'nine'), w(6, 'eight', 2),
  ];
  const t7 = [w(7, 'forty-two'), w(7, 'nine', 1), w(7, 'eight')];
  const reveal = w(8, 'fifty-nine');
  return (
    <>
      <Slots cells={[slot(first, first === 'a' ? 'dim' : 'n'), slot('b'), slot('c'), NINE]} brace="sum 16" braceFrom={sum} />
      <Eq x={1100} y={220} tex={`25 ${M} 9`} from={w(0, 'minus')} to={sum} size={80} />
      <Eq x={1100} y={220} tex={`25 ${M} 9 = ${cl(VIO, '16')}`} from={sum} to={L(2)} size={80} />
      <Under x={SX[0] + SW / 2} y={385} text="not 0" color={RED} from={w(1, 'zero')} to={L(2)} />
      <Under x={SX[2] + SW / 2} y={385} text="not 9" color={RED} from={w(1, 'nine')} to={L(2)} />
      <Eq x={1100} y={250} tex={`b + c = 15`} from={w(2, 'fifteen')} to={L(4)} size={80} />
      <Eq x={1100} y={250} tex={`b + c = 14`} from={w(4, 'fourteen')} to={w(5, 'one')} size={80} />
      {f < w(4, 'two') && (
        <>
          <Num x={220} y={480} v="1969" from={w(3, 'six')} good={w(3, 'six')} />
          <Num x={460} y={480} v="1879" from={w(3, 'seven')} good={w(3, 'seven')} />
          <Num x={700} y={480} v="1789" from={w(3, 'eight', 1)} good={w(3, 'eight', 1)} />
          <Num x={940} y={480} v="1699" from={w(3, 'six', 1)} bad={w(3, 'out')} />
          <Say x={1250} y={490} from={w(3, 'three')} size={60} color={GREEN}>3 numbers</Say>
        </>
      )}
      {f >= w(4, 'two') && f < w(5, 'one') && (
        <>
          {['2959', '2869', '2779', '2689'].map((v, i) => {
            const t = w(4, 'five') + Math.round((i * (w(4, 'eight') - w(4, 'five'))) / 3);
            return <Num key={v} x={220 + i * 240} y={480} v={v} from={t} good={t} />;
          })}
          <Say x={1250} y={490} from={w(4, 'four')} size={60} color={GREEN}>4 numbers</Say>
        </>
      )}
      <Table y={430} counts={[3, 4, 5, 6, 7, 8, 9, 9, 8]} head={w(5, 'one')} from={cnt} />
      <Say x={1100} y={190} from={w(6, 'eight')} to={L(7)} size={56}>first 8: <Tex tex="b + c = 8" size={60} /></Say>
      <Say x={1100} y={290} from={w(6, 'nine', 1)} to={L(7)} size={56}>first 9: <Tex tex="b + c = 7" size={60} /></Say>
      <Eq x={330} y={630} tex={`3 + 4 + \\ldots + 9 = 42`} from={t7[0]} to={t7[1]} size={72} />
      <Eq x={330} y={630} tex={`42 + 9`} from={t7[1]} to={t7[2]} size={72} />
      <Eq x={330} y={630} tex={`42 + 9 + 8`} from={t7[2]} to={reveal} size={72} />
      <Eq x={330} y={630} tex={`42 + 9 + 8 = ${cl('#21c45d', '59')}`} from={reveal} size={72} />
      <ChoiceRow hl={1} from={w(8, 'b')} show={L(8)} y={745} />
      <Confetti x={1700} y={520} start={reveal} seed={7} />
      <Answer x={1720} y={500} value="59" start={reveal} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wf(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const two = f >= L(5);
  const c2 = [w(2, 'four'), w(2, 'five'), w(2, 'six'), w(2, 'six') + 8, w(2, 'six') + 16, w(2, 'up'), w(2, 'ten')];
  return (
    <>
      <Say x={960} y={400} w={1400} center from={w(0, 'count')} to={L(1)} color={VIO} size={80}>count too many, then remove</Say>
      <Show from={L(1)} up>
        <Slots cells={two ? [slot('a'), slot('b'), { v: '9', k: 'red' }, { v: '9', k: 'red' }] : [slot('a'), slot('b'), { v: 'c', k: 'n' }, NINE]} />
      </Show>
      <Say x={SX[2] + SW / 2} y={385} w={360} center from={w(1, 'anything')} to={L(2)} color={VIO}>any digit</Say>
      <Eq x={1060} y={250} tex={`a + b + c = 16`} from={w(1, 'sixteen')} to={L(4)} size={72} />
      <Show from={L(2)} to={L(5)}>
        <Table y={420} counts={[4, 5, 6, 7, 8, 9, 10, 9, 8]} head={L(2)} from={[...c2, w(3, 'nine', 1), w(3, 'eight', 1)]} />
      </Show>
      <Eq x={330} y={650} tex={`4 + 5 + \\ldots + 10 = 49`} from={w(2, 'forty-nine')} to={w(3, 'sixty-six')} size={72} />
      <Eq x={330} y={650} tex={`49 + 9 + 8 = ${cl(VIO, '66')}`} from={w(3, 'sixty-six')} to={L(5)} size={72} />
      <Say x={1060} y={270} w={830} from={w(4, 'drop')} to={L(5)} color={RED} size={54}>…99 drops 17 or more</Say>
      <Eq x={1010} y={250} tex={`a + b = 16 ${M} 9 = 7`} from={w(5, 'seven')} size={72} />
      {['1699', '2599', '3499', '4399', '5299', '6199', '7099'].map((v, i) => (
        <Num key={v} x={130 + i * 240} y={420} v={v} from={w(5, 'one') + i * 8} bad={w(5, 'numbers')} />
      ))}
      <Say x={130} y={525} from={w(5, 'numbers')} color={RED}>7 numbers to remove</Say>
      <Eq x={330} y={590} tex={`66`} from={w(6, 'sixty-six')} to={w(6, 'seven')} size={96} />
      <Eq x={330} y={590} tex={`66 ${M} 7`} from={w(6, 'seven')} to={w(6, 'fifty-nine')} size={96} />
      <Eq x={330} y={590} tex={`66 ${M} 7 = ${cl('#21c45d', '59')}`} from={w(6, 'fifty-nine')} size={96} />
      <Check x={1000} y={615} start={w(6, 'same')}>
        <span style={{ color: GREEN, fontWeight: 900 }}>same answer</span>
      </Check>
      <Show from={w(7, 'numbers')} up>
        <div style={{ position: 'absolute', left: 330, top: 722, padding: '12px 34px', borderRadius: 24, background: C.card, border: `4px solid ${VIO}`, fontSize: 50, fontWeight: 900, color: VIO, boxShadow: '0 6px 20px rgba(30,40,80,0.1)', whiteSpace: 'nowrap' }}>
          best when the unwanted ones are easy to count
        </div>
      </Show>
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ y: number; num: string; letter: string; text: string; start: number }> = ({ y, num, letter, text, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 860, height: 145, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `5px solid ${RED}`, boxShadow: '0 6px 20px rgba(239,67,67,0.14)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', ...fadeUp(f, start, 12) }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.muted, width: 40 }}>{letter}</div>
      <div style={{ position: 'relative', fontSize: 80, fontWeight: 900, color: RED, width: 120, textAlign: 'center' }}>
        {num}
        <Cross x={0} y={10} w={120} h={90} o={ease(f, start + 20, 8)} />
      </div>
      <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.15, flex: 1 }}>{text}</div>
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <svg width={w} height={h} style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <line x1={4} y1={h - 4} x2={w - 4} y2={4} stroke={RED} strokeWidth={8} strokeLinecap="round" />
  </svg>
);

const DX = 1420;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wf(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  return (
    <>
      <TrapCard y={160} letter="D" num="66" text="kept the …99 numbers" start={L(0) + 4} />
      <TrapCard y={325} letter="E" num="69" text="also let first digit be 0" start={L(2) + 4} />
      <TrapCard y={490} letter="C" num="62" text="left the three 0… in" start={L(4) + 4} />
      <TrapCard y={655} letter="A" num="52" text="removed the 7 twice" start={L(5) + 4} />
      {/* D */}
      <Show from={w(0, 'second')} to={L(1)} up>
        <Box x={DX - 290} y={300} v="a" k="dim" />
        <Box x={DX - 144} y={300} v="b" k="dim" />
        <Box x={DX + 2} y={300} v="9" k="red" />
        <Box x={DX + 148} y={300} v="9" k="grn" />
        <Text x={DX} y={500} w={800} size={52} weight={900} color={RED} align="center">a second 9 slipped in</Text>
      </Show>
      {/* 1699 -> 1700 */}
      <Show from={w(1, 'one')} to={w(2, 'is')}>
        <Cells cells={d('1699')} y={180} cx={1300} w={110} h={130} gap={14} />
        <Show from={w(1, 'add')} up>
          <Cells cells={d('1700')} y={450} cx={1300} w={110} h={130} gap={14} />
          <Text x={1300} y={340} w={200} size={64} weight={900} color={VIO} align="center">+1 ↓</Text>
        </Show>
        <Say x={1575} y={210} w={300} from={w(1, 'twenty-five')} color={VIO} size={60}>sum 25</Say>
        <Say x={1575} y={480} w={300} from={w(1, 'eight')} color={RED} size={60}>sum 8</Say>
        <Say x={DX} y={650} center from={w(1, 'eight')} color={RED} size={64}>a drop of 17, not 8</Say>
      </Show>
      {/* E */}
      <Show from={w(2, 'is') + 6} to={L(3)} up>
        <Text x={DX} y={260} w={800} size={52} weight={900} color={RED} align="center">all 66, plus the 0… ones</Text>
      </Show>
      <Eq x={DX} y={380} tex={`66 + 3 = ${cl(RED, '69')}`} from={w(2, 'let')} to={L(3)} size={104} center />
      {/* 0889 */}
      <Show from={L(3)} to={L(4)}>
        {(['889', '799', '979'] as const).map((v, i) => (
          <Num key={v} x={990 + i * 290} y={300} w={260} from={[w(3, 'eight'), w(3, 'seven'), w(3, 'nine', 1)][i]} v={<span><span style={{ position: 'relative', color: f >= w(3, 'zero') ? RED : VIO }}>0<Cross x={0} y={12} w={36} h={46} o={ease(f, w(3, 'zero'), 8)} /></span>{v}</span>} />
        ))}
        <Say x={DX} y={480} center from={w(3, 'none')} color={RED} size={56}>not four-digit numbers</Say>
      </Show>
      {/* C */}
      <Show from={L(4)} to={L(5)}>
        <Say x={DX} y={240} center from={w(4, 'removed')} color={VIO}>removed only the seven</Say>
        <Eq x={DX} y={360} tex={`69 ${M} 7 = ${cl(RED, '62')}`} from={w(4, 'seven')} size={104} center />
        <Say x={DX} y={540} center from={w(4, 'left')} color={RED}>0889, 0799, 0979 still in</Say>
      </Show>
      {/* A */}
      <Show from={w(5, 'removed')} up>
        <Eq x={DX} y={300} tex={`66 ${M} 7 ${M} 7 = ${cl(RED, '52')}`} from={w(5, 'removed')} size={96} center />
        <Cross x={DX + 5} y={300} w={140} h={120} o={ease(f, w(5, 'twice'), 8)} />
        <Say x={DX} y={480} center from={w(5, 'twice')} color={RED}>the same seven, twice</Say>
      </Show>
    </>
  );
};

// ---------- variant ----------

const VQ = (
  <>
    How many three-digit numbers <Tex tex="n" size={56} /> have <span style={{ whiteSpace: 'nowrap' }}><Tex tex="S(n) = 19" size={56} /></span> and{' '}
    <span style={{ whiteSpace: 'nowrap' }}><Tex tex="S(n+1) = 11" size={56} />?</span>
  </>
);

const VFig: React.FC = () => (
  <>
    <Cells cells={q(3)} y={420} cx={760} h={130} />
    <Cells cells={q(3)} y={640} cx={760} h={130} />
    <Text x={760} y={560} w={200} size={60} weight={900} color={VIO} align="center">+1 ↓</Text>
    <Text x={1040} y={450} w={300} size={60} weight={900} color={VIO}>sum 19</Text>
    <Text x={1040} y={670} w={300} size={60} weight={900} color={VIO}>sum 11</Text>
  </>
);

const Variant: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={150} w={1700} size={60} weight={800} style={fadeUp(f, 4)}>{VQ}</Text>
      <VFig />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={150} w={1700} size={60} weight={800} style={fadeUp(f, 4)}>{VQ}</Text>
      <VFig />
      <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wf(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const chips = ['199', '289', '379', '469', '559', '649', '739', '829', '919'];
  const t0 = w(2, 'one');
  const t1 = w(2, 'nine', 1);
  const reveal = w(4, 'eight');
  return (
    <>
      <Show from={w(0, 'nine')} up>
        <Cells cells={[slot('a'), slot('b'), NINE]} y={180} cx={520} h={130} />
      </Show>
      <Eq x={960} y={140} tex={`19 ${M} 11 = ${cl(RED, '8')}`} from={w(0, 'eight')} size={72} />
      <Eq x={960} y={240} tex={`19 ${M} 9 = 10`} from={w(1, 'ten')} size={72} />
      <Eq x={960} y={325} tex={`a + b = ${cl(VIO, '10')}`} from={w(1, 'ten', 1)} size={72} />
      {chips.map((v, i) => (
        <Num key={v} x={250 + (i % 5) * 240} y={450 + Math.floor(i / 5) * 115} v={v} from={t0 + Math.round((i * (t1 - t0)) / 8)} bad={i === 0 ? w(3, 'take') : undefined} good={i > 0 ? w(3, 'out') + i * 3 : undefined} />
      ))}
      <Say x={1460} y={460} w={420} from={w(2, 'numbers')} to={w(3, 'take')} color={VIO} size={60}>9 so far</Say>
      <Say x={250} y={700} w={900} from={w(3, 'two')} color={RED} size={56}>199 ends in two 9s</Say>
      <Eq x={1200} y={690} tex={`9 ${M} 1 = ${cl('#21c45d', '8')}`} from={reveal} size={84} />
      <Confetti x={1700} y={560} start={reveal} seed={5} />
      <Answer x={1720} y={540} value="8" start={reveal} chime={CHIME} />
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

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): +1 and the digit sum falls. No answer.
export const Thumb: React.FC = () => {
  const box = (x: number, y: number) => (
    <g>
      <rect x={x} y={y} width={100} height={150} rx={22} fill={C.violetSoft} stroke={VIO} strokeWidth={8} />
      <text x={x + 50} y={y + 78} fontSize={90} fontWeight={900} fill={VIO} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">?</text>
    </g>
  );
  const pill = (y: number, t: string, col: string) => (
    <g>
      <rect x={490} y={y} width={180} height={104} rx={52} fill={col} />
      <text x={580} y={y + 55} fontSize={68} fontWeight={900} fill="#fff" fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['+1, but', <span key="d" style={{ color: C.red }}>smaller?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {range(4).map((i) => (
          <g key={i}>
            {box(20 + i * 112, 50)}
            {box(20 + i * 112, 390)}
          </g>
        ))}
        <path d="M 150 222 V 350" stroke={VIO} strokeWidth={10} strokeLinecap="round" fill="none" />
        <polygon points="150,370 126,332 174,332" fill={VIO} />
        <text x={190} y={296} fontSize={76} fontWeight={900} fill={VIO} fontFamily={NUNITO} dominantBaseline="central">+1</text>
        {pill(73, '25', VIO)}
        {pill(413, '17', RED)}
        <path d="M 580 205 V 370" stroke={RED} strokeWidth={14} strokeLinecap="round" fill="none" />
        <polygon points="580,394 550,350 610,350" fill={RED} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
