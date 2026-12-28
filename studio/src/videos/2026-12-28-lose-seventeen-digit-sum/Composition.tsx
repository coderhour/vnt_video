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
import WORDS from './words.json';

export const SLUG = '2026-12-28-lose-seventeen-digit-sum';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const VIO = '#7b61ff';
const RED = '#ef4343';
const SOFT = 'rgba(239, 67, 67, 0.12)';
const CHOICES = ['72', '81', '89', '90', '99'];
const M = '−'; // minus sign

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if it is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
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
const PlusArrow: React.FC<{ n: number; from: number; cx?: number }> = ({ n, from, cx = OCX }) => {
  const f = useCurrentFrame();
  const ax = xsOf(n, cx)[0] - 50;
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
    <div style={{ position: 'absolute', left: 1570, top: cy - 70, width: 280, height: 140, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${col}`, background: good ? C.primarySoft : SOFT, color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, opacity: o }}>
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
        <div key={i} style={{ position: 'absolute', left: 40, top: 190 + i * 84, width: 410, height: 68, boxSizing: 'border-box', borderRadius: 16, background: C.card, border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, letterSpacing: -1.2, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, it.from, 10) }}>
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
    How many positive integers{' '}
    <span style={{ whiteSpace: 'nowrap' }}>
      <Mark on={hl1}>
        <Tex tex="n \le 10{,}000" size={50} />
      </Mark>
    </span>{' '}
    satisfy{' '}
    <span style={{ whiteSpace: 'nowrap' }}>
      <Mark on={hl2}>
        <Tex tex={`S(n+1) = S(n) ${M} 17`} size={50} />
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
      <Cells cells={d('599')} y={Y1} />
      <Cells cells={d('600')} y={Y2} />
      <PlusArrow n={3} from={0} />
      <SumPill y={P1} text="S = 23" from={0} />
      <SumPill y={P2} text="S = 6" from={0} />
      <DropChip text={`${M}17`} from={wf(scene, 0, 'down')} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={145} w={1700} size={54} weight={700} style={fadeUp(f, at(scene, 0, 0.2), 12)}>
        <QText hl1={wf(scene, 2, 'ten thousand')} hl2={wf(scene, 3, 'equals')} />
      </Text>
      <Show from={wf(scene, 1, 'sum')} up>
        <T x={110} y={360} tex={DEF} size={64} />
      </Show>
      <Choices x={380} y={640} start={(i) => at(scene, 0, 0.2) + 4 * i} items={CHOICES} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const xs0 = xsOf(3)[0];
  return (
    <>
      <Cells cells={q(3)} y={Y1} />
      <Cells cells={q(3)} y={Y2} />
      <PlusArrow n={3} from={wf(scene, 0, 'add one')} />
      <Show from={wf(scene, 0, 'add')}>
        <T x={xs0 - 100} y={Y1 + 34} tex="n" size={72} center />
        <T x={xs0 - 190} y={Y2 + 34} tex="n + 1" size={64} center />
      </Show>
      <SumPill y={P1} text="S(n)" from={wf(scene, 0, 'compare')} />
      <SumPill y={P2} text="S(n+1)" from={wf(scene, 0, 'two digit sums')} />
      <Show from={wf(scene, 1, 'we want')} up>
        <T x={OCX} y={632} tex={`S(n+1) = S(n) ${M} 17`} size={76} center />
        <Text x={OCX} y={742} w={900} size={54} weight={800} align="center" color={C.muted}>
          goes <Mark on={wf(scene, 1, 'down')}><span style={{ color: RED }}>DOWN</span></Mark> by 17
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
  const xs = xsOf(2);
  const t23 = wf(scene, 1, 'twenty three');
  const t24 = wf(scene, 1, 'twenty four');
  const t29 = wf(scene, 2, 'twenty nine');
  const t30 = wf(scene, 2, 'thirty');
  const now = wf(scene, 2, 'now');
  const l4 = wf(scene, 4, 'turns');
  const carryAt = wf(scene, 5, 'carry');
  const l5c = carryAt + 22;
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
      <PlusArrow n={2} from={t23} />
      {/* 23 -> 24 */}
      <SumPill y={P1} text="S = 5" from={wf(scene, 1, 'five')} to={now} />
      <SumPill y={P2} text="S = 6" from={wf(scene, 1, 'six')} to={now} />
      <DropChip text="+1" good from={wf(scene, 1, 'up by one')} to={now} />
      <Show from={wf(scene, 2, 'usual')} to={now} up>
        <div style={{ position: 'absolute', left: 1610, top: 500, width: 200, textAlign: 'center', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 0', fontSize: 50, fontWeight: 900 }}>usual</div>
      </Show>
      <Hist items={[{ a: '23 → 24', delta: '+1', good: true, from: now }]} />
      {/* 29 -> 30 */}
      <SumPill y={P1} text="S = 11" from={wf(scene, 3, 'eleven')} />
      <SumPill y={P2} text="S = 3" from={wf(scene, 3, 'three')} />
      <DropChip text={`${M}8`} from={wf(scene, 3, 'down by eight')} />
      <Under x={ones} text={`${M}9`} color={RED} from={wf(scene, 4, 'nine lost')} />
      <Carry x0={ones} x1={tens} from={carryAt} to={carryAt + 30} />
      <Under x={tens} text="+1" color={GREEN} from={l5c + 4} />
      <Show from={wf(scene, 5, 'gain one')} up>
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
  const eq = wf(scene, 2, 'lose nine');
  const l3 = a(3, 0);
  const l4 = a(4, 0);
  const carryAt = wf(scene, 2, 'gain');
  const carryTo = carryAt + 26;
  const r1_3: Cell[] = f < wf(scene, 0, 'ninety nine') ? [] : [null, { v: '9', k: f >= eq ? 'red' : 'n' }, { v: '9', k: f >= eq ? 'red' : 'n' }];
  const r2_3: Cell[] = f < wf(scene, 0, 'one hundred') ? [] : [{ v: '1', k: f >= carryTo ? 'grn' : 'n' }, { v: '0', k: f >= eq ? 'red' : 'n' }, { v: '0', k: f >= eq ? 'red' : 'n' }];
  const r1_4: Cell[] = [null, { v: '9' }, { v: '9' }, { v: '9' }];
  const r2_4: Cell[] = f < wf(scene, 3, 'one thousand') ? [] : [{ v: '1' }, { v: '0' }, { v: '0' }, { v: '0' }];
  const loses = wf(scene, 4, 'loses');
  const carries = wf(scene, 4, 'adds one');
  const r1_x: Cell[] = [{ v: '4' }, { v: '5' }, { v: '9', k: f >= loses ? 'red' : 'n' }, { v: '9', k: f >= loses ? 'red' : 'n' }];
  const carried = f >= wf(scene, 4, 'carry');
  const r2_x: Cell[] = f < loses ? [] : [carried ? { v: '4' } : null, !carried ? null : { v: '6', k: f >= carries ? 'grn' : 'n' }, { v: '0', k: f >= loses ? 'red' : 'n' }, { v: '0', k: f >= loses ? 'red' : 'n' }];
  const phase = f < l3 - 4 ? 0 : f < wf(scene, 4, 'end') - 4 ? 1 : 2;
  const odoOut = 1 - ease(f, wf(scene, 5, 'two nines') - 10, 10);
  return (
    <>
      <div style={{ opacity: odoOut }}>
        {phase === 0 && (
          <>
            <Cells cells={r1_3} y={Y1} />
            <Cells cells={r2_3} y={Y2} />
            <PlusArrow n={3} from={wf(scene, 0, 'plus')} />
            <SumPill y={P1} text="S = 18" from={wf(scene, 1, 'eighteen')} />
            <SumPill y={P2} text="S = 1" from={wf(scene, 1, 'to one', 1)} />
            <DropChip text={`${M}17`} from={wf(scene, 1, 'seventeen')} />
            <Under x={x3[2] + W / 2} text={`${M}9`} color={RED} from={eq} />
            <Under x={x3[1] + W / 2} text={`${M}9`} color={RED} from={wf(scene, 2, 'twice')} />
            <Carry x0={x3[1] + W / 2} x1={x3[0] + W / 2} from={carryAt} to={carryTo} dur={26} />
            <Under x={x3[0] + W / 2} text="+1" color={GREEN} from={carryTo + 2} />
            <Show from={carryAt} up>
              <T x={150} y={725} tex={`${cl(RED, `${M}9 ${M} 9`)} + ${cl(GREEN, '1')} = ${cl(RED, `${M}17`)}`} size={72} />
            </Show>
            <Show from={wf(scene, 2, 'eighteen')} up>
              <T x={1020} y={725} tex={`18 ${M} 1 = 17`} size={72} />
            </Show>
          </>
        )}
        {phase === 1 && (
          <>
            <Cells cells={r1_4} y={Y1} />
            <Cells cells={r2_4} y={Y2} />
            <PlusArrow n={4} from={0} />
            <SumPill y={P1} text="S = 27" from={wf(scene, 3, 'twenty seven')} />
            <SumPill y={P2} text="S = 1" from={wf(scene, 3, 'to one', 1)} />
            <DropChip text={`${M}26`} from={wf(scene, 3, 'twenty six')} />
          </>
        )}
        {phase === 2 && (
          <>
            <Cells cells={r1_x} y={Y1} />
            <Cells cells={r2_x} y={Y2} />
            <PlusArrow n={4} from={0} />
            <Under x={x4[2] + W / 2} text={`${M}9`} color={RED} from={loses} />
            <Under x={x4[3] + W / 2} text={`${M}9`} color={RED} from={loses + 4} />
            <Under x={x4[1] + W / 2} text="+1" color={GREEN} from={carries} />
            <Show from={wf(scene, 4, 'nothing')} up>
              <Text x={x4[0] + W / 2} y={Y1 - 66} w={200} size={52} weight={800} color={C.muted} align="center">same</Text>
            </Show>
          </>
        )}
      </div>
      <Hist
        items={[
          { a: '23 → 24', delta: '+1', good: true, from: 0 },
          { a: '29 → 30', delta: `${M}8`, from: 0 },
          { a: '99 → 100', delta: `${M}17`, from: l3 },
          { a: '999 → 1000', delta: `${M}26`, from: l4 },
        ]}
      />
      {/* rule card */}
      <Show from={wf(scene, 5, 'two nines')} up>
        <div style={{ position: 'absolute', left: 500, top: 215, fontSize: 90, fontWeight: 900, color: C.muted }}>…</div>
        <Box x={640} y={190} v="9" k="grn" />
        <Box x={790} y={190} v="9" k="grn" />
        <Text x={970} y={225} w={600} size={56} weight={900} color={GREEN}>two 9s ✓</Text>
      </Show>
      <Show from={wf(scene, 5, 'but not')} up>
        <div style={{ position: 'absolute', left: 500, top: 445, fontSize: 90, fontWeight: 900, color: C.muted }}>…</div>
        <Box x={640} y={420} v="9" k="red" />
        <Box x={790} y={420} v="9" k="red" />
        <Box x={940} y={420} v="9" k="red" />
        <Text x={1120} y={455} w={650} size={56} weight={900} color={RED}>three 9s ✗</Text>
      </Show>
      <Show from={wf(scene, 5, 'but not')} up>
        <Text x={OCX + 100} y={670} w={1100} size={66} weight={900} align="center">
          ends in <span style={{ color: GREEN }}>99</span>, but not in <span style={{ color: RED }}>999</span>
        </Text>
      </Show>
    </>
  );
};

// ---------- counting grid ----------

const GX0 = 310;
const GP = 140;
const GY0 = 140;
const GRP = 70;
const rowY = (r: number) => GY0 + r * GRP;
const slotX = (t: number) => GX0 + t * GP;
const lerp = (a: number, b: number, u: number) => Math.round(a + (b - a) * u);

const Slot: React.FC<{ r: number; t: number; from: number; bad?: boolean; badFrom?: number; ghost?: boolean; flash?: [number, number] }> = ({ r, t, from, bad, badFrom = from, ghost, flash }) => {
  const f = useCurrentFrame();
  const n = 1000 * r + 100 * t + 99;
  const p = ease(f, from, 8);
  const isBad = bad && f >= badFrom;
  const col = isBad ? RED : GREEN;
  const fl = flash !== undefined && f >= flash[0] && f < flash[1];
  return (
    <>
      {ghost && <div style={{ position: 'absolute', left: slotX(t), top: rowY(r), width: GP - 10, height: 58, boxSizing: 'border-box', border: `3px dashed ${C.line}`, borderRadius: 14 }} />}
      {p > 0 && (
        <div style={{ position: 'absolute', left: slotX(t), top: rowY(r), width: GP - 10, height: 58, boxSizing: 'border-box', border: `4px solid ${col}`, background: isBad ? SOFT : C.primarySoft, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: p, transform: `scale(${(0.85 + 0.15 * p) * (fl ? 1.12 : 1)})` }}>
          {fl ? (
            <span>
              <span style={{ color: C.muted }}>0</span>
              {n}
            </span>
          ) : (
            n
          )}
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
    <div style={{ position: 'absolute', left: 20, top: rowY(r) - 2, width: 280, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: '62px', whiteSpace: 'nowrap', ...fadeUp(f, from, 8) }}>{text}</div>
  );
};

const RowEnd: React.FC<{ r: number; from: number }> = ({ r, from }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 1722, top: rowY(r) - 2, fontSize: 52, fontWeight: 900, color: VIO, lineHeight: '62px', ...fadeUp(f, from, 8) }}>9</div>;
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const eqIn = wf(scene, 6, 'ten times');
  const gridOut = 1 - ease(f, eqIn, 10);
  const L = (r: number) => `${1000 * r}–${1000 * r + 999}`;
  const o1: K = f < wf(scene, 7, "it's out", 1) ? 'n' : 'dim';
  // row 0: slot h = 0 at the first "ninety-nine", h = 1..8 spread between "one hundred ninety-nine" and "eight hundred ninety-nine"
  const z0 = wf(scene, 1, 'ninety nine');
  const z1 = wf(scene, 1, 'one hundred ninety nine');
  const z8 = wf(scene, 1, 'eight hundred ninety nine');
  const t0 = (h: number) => (h === 0 ? z0 : lerp(z1, z8, (h - 1) / 7));
  const y0 = wf(scene, 4, 'one thousand ninety nine');
  const y8 = wf(scene, 4, 'eight hundred ninety nine');
  const r1From = wf(scene, 4, 'next block');
  const nineMore = wf(scene, 4, 'nine more');
  const s5a = wf(scene, 5, 'works');
  const s5b = wf(scene, 5, 'thousands');
  const l5 = (r: number) => lerp(s5a, s5b, (r - 2) / 7);
  const flashA = wf(scene, 2, 'zero');
  const flashB = wf(scene, 2, 'it runs');
  const out999 = wf(scene, 3, 'is out', 1);
  const nineNums = wf(scene, 2, 'nine numbers');
  const ans = wf(scene, 8, 'ninety');
  const fin = lineEnd(scene, 8);
  return (
    <>
      <div style={{ opacity: gridOut }}>
        {/* row 0 */}
        <RowLabel r={0} text="1–999" from={wf(scene, 0, 'block')} />
        {range(10).map((t) => (
          <Slot key={t} r={0} t={t} ghost from={t < 9 ? t0(t) : out999} bad={t === 9} flash={t === 0 ? [flashA, flashB] : undefined} />
        ))}
        <RowEnd r={0} from={nineNums} />
        <Show from={wf(scene, 2, 'eight')} to={wf(scene, 3, 'three nines') - 10} up>
          <Text x={GX0} y={rowY(0) + 66} w={1100} size={50} weight={800} color={VIO}>
            hundreds digit 0 to 8: 9 numbers
          </Text>
        </Show>
        <Show from={wf(scene, 3, 'three nines')} to={a(4, 0)} up>
          <Text x={slotX(9) - 40} y={rowY(0) + 62} w={220} size={50} weight={800} color={RED} align="center">three 9s</Text>
        </Show>
        {/* row 1 */}
        <RowLabel r={1} text={L(1)} from={r1From} />
        {range(10).map((t) => (
          <Slot key={t} r={1} t={t} ghost={f >= r1From} from={t < 9 ? lerp(y0, y8, t / 8) : nineMore} bad={t === 9} />
        ))}
        <RowEnd r={1} from={nineMore} />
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
      </div>
      <Show from={eqIn} to={a(7, 0)} up>
        <T x={560} y={300} tex="10 \times 9" size={120} />
      </Show>
      <Show from={wf(scene, 6, 'ninety')} to={a(7, 0)} up>
        <T x={1010} y={300} tex={`= ${cl(GREEN, '90')}`} size={120} />
      </Show>
      {/* 10000 -> 10001 */}
      <Show from={a(7, 0.0)} to={ans - 10}>
        <T x={700} y={735} tex={`10 \\times 9 = ${cl(GREEN, '90')}`} size={72} center />
        <Cells cells={d('10000', o1).slice(0, f >= wf(scene, 7, 'ten thousand') ? 5 : 0)} y={Y1} cx={700} />
        <Cells cells={f >= wf(scene, 7, 'thousand one', 1) ? [{ v: '1' }, { v: '0' }, { v: '0' }, { v: '0' }, { v: '1', k: 'grn' }] : []} y={Y2} cx={700} />
        <PlusArrow n={5} cx={700} from={wf(scene, 7, 'becomes')} />
        <SumPill y={P1} text="S = 1" from={wf(scene, 7, 'digit sum')} />
        <SumPill y={P2} text="S = 2" from={wf(scene, 7, 'goes up')} />
        <DropChip text="+1" good from={wf(scene, 7, 'up by one', 2)} />
        <Text x={700} y={634} w={1000} size={64} weight={900} color={RED} align="center" style={{ opacity: ease(f, wf(scene, 7, "it's out", 1), 10) }}>10000 is out</Text>
      </Show>
      {/* answer */}
      <Show from={ans} up>
        <T x={OCX + 60} y={230} tex={`10 \\times 9 = ${cl('#21c45d', '90')}`} size={110} center />
      </Show>
      <ChoiceRow hl={3} from={wf(scene, 8, 'choice')} show={ans} />
      <Confetti x={OCX + 60} y={560} start={fin} seed={7} />
      <Answer x={OCX + 60} y={500} value="90" start={fin} chime={CHIME} />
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
  const isHun = wf(scene, 2, 'is');
  const isBlocks = wf(scene, 5, 'so ten');
  return (
    <>
      <Show from={wf(scene, 0, 'count')} up>
        <Text x={140} y={145} w={1500} size={60} weight={900} color={VIO}>count too many, then remove</Text>
      </Show>
      <Show from={wf(scene, 1, 'ninety nine')} to={isHun} up>
        <T x={140} y={245} tex={`\\text{ends in } 99\\text{: } 99,\\ 199,\\ \\ldots`} size={64} />
      </Show>
      <Show from={isHun} up>
        <T x={140} y={245} tex={`\\text{ends in } 99\\text{: } ${cl(GREEN, '100')}`} size={64} />
      </Show>
      <Show from={wf(scene, 2, 'ten thousand')} up>
        <T x={1000} y={245} tex={`10{,}000 \\div 100`} size={64} />
      </Show>
      <Show from={isHun} up>
        <T x={1446} y={245} tex="= 100" size={64} />
      </Show>
      <Show from={wf(scene, 3, 'twenty six')} up>
        <Text x={140} y={365} w={1500} size={50} weight={800} color={RED}>ends in 999: drop of 26 or more</Text>
      </Show>
      <Show from={wf(scene, 4, 'end at')} to={isBlocks} up>
        <T x={140} y={435} tex={`\\text{ends in } 999\\text{: } 999,\\ 1999,\\ \\ldots,\\ 9999`} size={64} />
      </Show>
      <Show from={isBlocks} up>
        <T x={140} y={435} tex={`\\text{ends in } 999\\text{: } ${cl(RED, '10')}`} size={64} />
      </Show>
      <Show from={isBlocks} up>
        <T x={800} y={435} tex={`1 \\text{ per block} \\times 10 \\text{ blocks} = 10`} size={64} />
      </Show>
      <Show from={wf(scene, 6, 'is')} up>
        <T x={140} y={550} tex={`100 ${M} 10 = ${cl('#21c45d', '90')}`} size={92} />
      </Show>
      <Check x={900} y={580} start={wf(scene, 6, 'same')}>
        <span style={{ color: GREEN, fontWeight: 900, fontSize: 48 }}>same answer</span>
      </Check>
      <Show from={wf(scene, 7, 'when the')} up>
        <div style={{ position: 'absolute', left: 140, top: 710, padding: '12px 34px', borderRadius: 24, background: C.card, border: `4px solid ${VIO}`, fontSize: 48, fontWeight: 900, color: VIO, boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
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
    <div style={{ position: 'absolute', left: 40, top: y, width: 900, height: 140, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `5px solid ${RED}`, boxShadow: '0 6px 20px rgba(239,67,67,0.14)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', ...fadeUp(f, start, 12) }}>
      <div style={{ fontSize: 84, fontWeight: 900, color: RED, width: 150, flexShrink: 0 }}>{num}</div>
      <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.15 }}>{text}</div>
    </div>
  );
};

/** `x × y = result` with a label under each factor. */
const Prod: React.FC<{ dx: number; y: number; a: string; la: string; b: string; lb: string; res: string; tA: number; tB: number; tR: number }> = ({ dx, y, a, la, b, lb, res, tA, tB, tR }) => (
  <>
    <Show from={tA} up>
      <T x={dx - 210} y={y} tex={a} size={100} center />
      <Text x={dx - 210} y={y + 130} w={360} size={48} weight={800} color={VIO} align="center" style={{ whiteSpace: 'nowrap' }}>{la}</Text>
    </Show>
    <Show from={Math.min(tA, tB)} up>
      <T x={dx} y={y + 8} tex="\times" size={80} center />
    </Show>
    <Show from={tB} up>
      <T x={dx + 210} y={y} tex={b} size={100} center />
      <Text x={dx + 210} y={y + 130} w={360} size={48} weight={800} color={VIO} align="center" style={{ whiteSpace: 'nowrap' }}>{lb}</Text>
    </Show>
    <Show from={tR} up>
      <T x={dx} y={y + 200} tex={`= ${cl(RED, res)}`} size={100} center />
    </Show>
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const dx = 1420;
  const smalls = ['99', '199', '299', '399', '499', '599', '699', '799', '899'];
  const c0 = wf(scene, 5, 'ninety nine');
  const c1 = wf(scene, 5, 'eight hundred');
  return (
    <>
      <TrapCard y={150} num="99" text="removed only 999" start={wf(scene, 0, 'choice e')} />
      <TrapCard y={310} num="89" text="forgot 99" start={wf(scene, 2, 'choice c')} />
      <TrapCard y={470} num="81" text="only four-digit numbers" start={wf(scene, 3, 'choice b')} />
      <TrapCard y={630} num="72" text="also skipped hundreds 0" start={wf(scene, 6, 'choice a')} />
      {/* E */}
      <Show from={wf(scene, 0, 'ninety nine')} to={a(1, 0)} up>
        <T x={dx} y={230} tex={`100 ${M} 1 = ${cl(RED, '99')}`} size={104} center />
        <Text x={dx} y={390} w={800} size={48} weight={800} color={RED} align="center">removed only 999</Text>
      </Show>
      <Show from={wf(scene, 1, 'ends')} to={a(2, 0)} up>
        <T x={dx} y={230} tex={`1999 \\to 2000\\text{: }${cl(RED, `${M}26`)}`} size={68} center />
      </Show>
      <Show from={wf(scene, 1, 'all ten')} to={a(2, 0)} up>
        <Text x={dx} y={360} w={800} size={52} weight={800} color={RED} align="center">all 10 must go</Text>
      </Show>
      {/* C */}
      <Show from={wf(scene, 2, 'eighty nine')} to={a(3, 0)} up>
        <T x={dx} y={220} tex={`90 ${M} 1 = ${cl(RED, '89')}`} size={104} center />
        <Text x={dx} y={380} w={800} size={48} weight={800} color={RED} align="center">forgot 99</Text>
      </Show>
      {/* B */}
      <Show from={wf(scene, 3, 'eighty one')} to={a(4, 0)} up>
        {range(4).map((i) => (
          <Box key={i} x={dx - 310 + i * 150} y={240} v="?" k="dim" w={130} h={150} />
        ))}
        <Text x={dx} y={420} w={800} size={48} weight={800} color={C.muted} align="center">four-digit numbers only</Text>
      </Show>
      <Show from={a(4, 0)} to={a(6, 0)}>
        <Prod dx={dx} y={160} a="9" la="thousands 1–9" b="9" lb="hundreds 0–8" res="81" tA={wf(scene, 4, 'nine thousands')} tB={wf(scene, 4, 'hundreds')} tR={wf(scene, 4, 'eighty one')} />
      </Show>
      <Show from={a(5, 0)} to={a(6, 0)}>
        {smalls.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: 1020 + (i % 5) * 162, top: 560 + Math.floor(i / 5) * 80, width: 150, height: 68, boxSizing: 'border-box', border: `4px solid ${GREEN}`, background: C.primarySoft, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: GREEN, opacity: ease(f, lerp(c0, c1, i / 8), 8) }}>{v}</div>
        ))}
        <Text x={dx} y={725} w={800} size={48} weight={800} color={GREEN} align="center" style={{ opacity: ease(f, wf(scene, 5, 'small'), 10) }}>the small ones we missed</Text>
      </Show>
      {/* A */}
      <Show from={wf(scene, 6, 'seventy two')} to={a(7, 0)} up>
        <Text x={dx} y={240} w={800} size={54} weight={800} color={C.muted} align="center">four-digit numbers only</Text>
        <Text x={dx} y={340} w={800} size={54} weight={800} color={RED} align="center" style={{ opacity: ease(f, wf(scene, 6, 'skipped'), 10) }}>hundreds digit 0 skipped</Text>
      </Show>
      <Show from={a(7, 0)} to={a(8, 0)}>
        <Prod dx={dx} y={160} a="9" la="thousands 1–9" b="8" lb="hundreds 1–8" res="72" tA={a(7, 0.05)} tB={wf(scene, 7, 'eight')} tR={wf(scene, 7, 'nine times')} />
      </Show>
      <Show from={wf(scene, 8, 'one thousand')} up>
        <T x={dx} y={170} tex={`1099 \\to 1100`} size={84} center />
      </Show>
      <Show from={wf(scene, 8, 'nineteen')} up>
        <T x={dx} y={290} tex={`S\\!: 19 \\to 2`} size={84} center />
      </Show>
      <Show from={wf(scene, 8, 'drops')} up>
        <T x={dx} y={410} tex={`${M}17`} size={100} center />
        <div style={{ position: 'absolute', left: dx - 230, top: 560, display: 'flex', alignItems: 'center', gap: 22 }}>
          <svg width={54} height={54} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={C.primary} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontSize: 52, fontWeight: 900, color: GREEN }}>1099 counts</span>
        </div>
      </Show>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={130} w={1700} size={58} weight={800} style={fadeUp(f, 4)}>
        Positive integers <Tex tex="n \le 50{,}000" size={54} />
      </Text>
      <Show from={wf(scene, 1, 'digit sum')} up>
        <T x={960} y={330} tex={`S(n+1) = S(n) ${M} ${cl(RED, '26')}`} size={120} center />
      </Show>
      <Show from={wf(scene, 1, 'how')} up>
        <Text x={960} y={560} w={1200} size={72} weight={900} color={VIO} align="center">How many <Tex tex="n" size={72} />?</Text>
      </Show>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={90} y={130} w={1040} size={54} weight={800} style={fadeUp(f, 4)}>
        Positive integers <Tex tex="n \le 50{,}000" size={50} />: how many have <Tex tex={`S(n+1) = S(n) ${M} 26`} size={50} />?
      </Text>
      <T x={90} y={400} tex={DEF} size={54} />
      <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const odoOut = 1 - ease(f, wf(scene, 1, 'ends') - 10, 10);
  const rolls = wf(scene, 0, 'roll over');
  const gain = wf(scene, 0, 'gain');
  const xs = xsOf(4, OCX - 100);
  const chips = ['9999', '19999', '29999', '39999', '49999'];
  const fin = lineEnd(scene, 4);
  const crossAt = wf(scene, 3, 'out');
  const c0 = wf(scene, 3, 'end');
  return (
    <>
      <div style={{ opacity: odoOut }}>
        <Cells cells={[{ v: '…', k: 'dim' }, ...d('999', f >= rolls ? 'red' : 'n')]} y={Y1} cx={OCX - 100} />
        <Cells cells={f < rolls ? [{ v: '…', k: 'dim' }, ...q(3)] : [{ v: '…', k: f >= gain ? 'grn' : 'dim' }, ...d('000', 'red')]} y={Y2} cx={OCX - 100} />
        <PlusArrow n={4} from={0} cx={OCX - 100} />
        {[1, 2, 3].map((i) => (
          <Under key={i} x={xs[i] + W / 2} text={`${M}9`} color={RED} from={wf(scene, 0, 'lose nine') + 6 * i} />
        ))}
        <Under x={xs[0] + W / 2} text="+1" color={GREEN} from={gain} />
        <Show from={gain} up>
          <T x={OCX - 100} y={725} tex={`${cl(RED, `${M}9 ${M} 9 ${M} 9`)} + ${cl(GREEN, '1')} = ${cl(RED, `${M}26`)}`} size={80} center />
        </Show>
      </div>
      <Show from={wf(scene, 1, 'ends')} up>
        <Text x={960} y={150} w={1500} size={64} weight={900} align="center">
          ends in <span style={{ color: GREEN }}>999</span>, but not in <span style={{ color: RED }}>9999</span>
        </Text>
      </Show>
      <Show from={wf(scene, 2, 'numbers')} up>
        <T x={960} y={250} tex="999,\ 1999,\ 2999,\ \ldots,\ 49999" size={72} center />
      </Show>
      <Show from={wf(scene, 2, 'one in each')} up>
        <T x={960} y={350} tex="50{,}000 \div 1000 = 50" size={72} center />
      </Show>
      {chips.map((c, i) => {
        const out = f >= crossAt;
        return (
          <div key={i} style={{ position: 'absolute', left: 310 + i * 260, top: 500, width: 230, height: 86, boxSizing: 'border-box', border: `5px solid ${RED}`, borderRadius: 18, background: out ? SOFT : C.violetSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: RED, ...fadeUp(f, c0 + 6 * i, 10) }}>
            {c}
            {out && (
              <svg width={230} height={86} style={{ position: 'absolute', left: -5, top: -5 }}>
                <line x1={14} y1={76} x2={216} y2={10} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
      <Show from={wf(scene, 4, 'minus')} up>
        <T x={880} y={635} tex={`50 ${M} 5 =`} size={110} />
      </Show>
      <Confetti x={1560} y={700} start={fin} seed={5} />
      <Answer x={1560} y={710} value="45" start={fin} chime={CHIME} />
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
  const flip = f >= wf(scene, 0, 'rolls');
  return (
    <>
      <Cells cells={d('399')} y={y1} cx={cx} h={140} />
      <Cells cells={[{ v: '4', k: flip ? 'grn' : 'n' }, { v: flip ? '0' : '?', k: flip ? 'red' : 'dim' }, { v: flip ? '0' : '?', k: flip ? 'red' : 'dim' }]} y={y2} cx={cx} h={140} />
      <Stage>
        <path d={`M ${xsOf(3, cx)[0] - 50} ${y1 + 150} V ${y2 - 30}`} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
        <polygon points={`${xsOf(3, cx)[0] - 50},${y2 - 6} ${xsOf(3, cx)[0] - 70},${y2 - 38} ${xsOf(3, cx)[0] - 30},${y2 - 38}`} fill={VIO} />
      </Stage>
      <div style={{ position: 'absolute', left: xsOf(3, cx)[0] - 170, top: (y1 + y2 + 140) / 2 - 36, width: 90, textAlign: 'right', fontSize: 60, fontWeight: 900, color: VIO }}>+1</div>
      <Show from={wf(scene, 1, 'each')} up>
        <div style={{ position: 'absolute', left: 210, top: 560, width: 1500, minHeight: 190, boxSizing: 'border-box', padding: '20px 40px', borderRadius: 28, background: C.card, border: `5px solid ${GREEN}`, boxShadow: '0 8px 28px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.25 }}>
          <span>
            each <span style={{ color: RED }}>9</span> at the end loses 9, the carry adds <span style={{ color: GREEN }}>1</span> back
            <br />
            <span style={{ color: VIO, opacity: ease(f, wf(scene, 1, 'so count'), 10) }}>so count the 9s at the end!</span>
          </span>
        </div>
      </Show>
      <SignOff start={a(2, 0.1)} text="See you at the next one!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): n + 1, a big digit-sum drop. No answer.
export const Thumb: React.FC = () => {
  const bw = 96;
  const box = (x: number, y: number) => (
    <g>
      <rect x={x} y={y} width={bw} height={170} rx={24} fill="rgba(138, 145, 160, 0.14)" stroke={C.muted} strokeWidth={8} />
      <text x={x + bw / 2} y={y + 88} fontSize={96} fontWeight={900} fill={C.muted} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">?</text>
    </g>
  );
  const pill = (y: number, t: string) => (
    <g>
      <rect x={490} y={y} width={190} height={84} rx={42} fill={VIO} />
      <text x={585} y={y + 44} fontSize={46} fontWeight={900} fill="#fff" fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['The Big', <span key="d"><span style={{ color: C.red }}>Drop</span></span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {range(4).map((i) => box(20 + i * 112, 40))}
        {range(4).map((i) => box(20 + i * 112, 380))}
        <path d="M 50 232 V 360" stroke={VIO} strokeWidth={9} strokeLinecap="round" fill="none" />
        <polygon points="50,374 28,340 72,340" fill={VIO} />
        <text x={80} y={300} fontSize={64} fontWeight={900} fill={VIO} fontFamily={NUNITO} dominantBaseline="central">+1</text>
        {pill(83, 'S(n)')}
        {pill(423, 'S(n+1)')}
        <path d="M 585 190 V 400" stroke={RED} strokeWidth={14} strokeLinecap="round" fill="none" />
        <polygon points="585,420 555,376 615,376" fill={RED} />
        <text x={540} y={300} fontSize={84} fontWeight={900} fill={RED} fontFamily={NUNITO} textAnchor="end" dominantBaseline="central">{`${M}17`}</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
