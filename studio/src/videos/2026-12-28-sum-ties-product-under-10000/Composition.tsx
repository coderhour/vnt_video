import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import { W, endV, sq } from './kit';
import { CHIME, Card, ChoiceChip, ChoiceRow, ERR, Eq, EqRev, Fade, MarkIcon, OK, SLUG, Strike, TICK, Tag, VIO, Say } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const AMB = C.amber;
const PROD = C.violet; // product rows and bars
const SUM = C.primary; // sum rows and bars
const NEVER = 1e6;

// ---------- digit tiles ----------
type Kind = 'plain' | 'hi' | 'amber' | 'blue' | 'ok' | 'bad';
const KS: Record<Kind, { bg: string; bd: string; fg: string }> = {
  plain: { bg: '#fff', bd: '#c4cad6', fg: C.ink },
  hi: { bg: C.violet, bd: C.violet, fg: '#fff' },
  amber: { bg: '#fff3d6', bd: AMB, fg: C.ink },
  blue: { bg: '#e3eeff', bd: C.blue, fg: C.ink },
  ok: { bg: '#e6f8ec', bd: C.green, fg: C.ink },
  bad: { bg: '#fde8e8', bd: ERR, fg: C.ink },
};

const DT: React.FC<{ ch: string; x: number; y: number; size?: number; o?: number; kind?: Kind; s?: number }> = ({ ch, x, y, size = 110, o = 1, kind = 'plain', s = 1 }) => {
  if (o < 0.01) return null;
  const k = KS[kind];
  const q = ch === '?';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: k.bg, border: `${Math.max(3, size * 0.04)}px solid ${k.bd}`, color: q && kind !== 'hi' ? C.muted : q ? '#fff' : k.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.64, fontWeight: 900, lineHeight: 1, opacity: o, transform: `scale(${s})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {ch}
    </div>
  );
};

/** A row of tiles. `reveal[i]` = frame where tile i shows its digit (before: "?"); `reset` turns them back to "?". */
const Tiles: React.FC<{ x: number; y: number; size?: number; gap?: number; chars: string[]; kinds?: Kind[]; at?: number; end?: number; reveal?: number[]; reset?: number }> = ({ x, y, size = 110, gap = 18, chars, kinds, at: a = -1, end, reveal, reset }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <>
      {chars.map((c, i) => {
        const shown = !reveal || (f >= reveal[i] && (reset === undefined || f < reset));
        const sc = reveal && shown && c !== '?' ? 0.86 + 0.14 * Math.min(1, pop(f, reveal[i])) : 1;
        return <DT key={i} ch={shown ? c : '?'} x={x + i * (size + gap)} y={y + (1 - o) * 14} size={size} o={o} kind={kinds?.[i] ?? 'plain'} s={sc} />;
      })}
    </>
  );
};

const Sym: React.FC<{ x: number; y: number; start: number; end?: number; sym: string; color: string; size?: number }> = ({ x, y, start, end, sym, color, size = 110 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, transform: `scale(${s})` }}>
      {sym}
    </div>
  );
};

/** A number as big digits. */
const Num: React.FC<{ s: string; x: number; y: number; size?: number; start: number; end?: number }> = ({ s, x, y, size = 64, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 12, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, letterSpacing: 4, opacity: o }}>{s}</div>;
};

/** Equation that ends in "?" and turns into its result on the word. */
const EqQ: React.FC<{ x: number; y: number; start: number; revAt: number; pre: string; post: string; size?: number }> = ({ x, y, start, revAt, pre, post, size = 80 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const r = ease(f, revAt, 10);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={pre} size={size} />
      <div style={{ position: 'relative', width: size * 1.6, height: size * 1.2 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - r }}>
          <Tex tex="?" size={size} color={C.muted} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: r, transform: `scale(${0.9 + 0.1 * r})`, transformOrigin: 'left center' }}>
          <Tex tex={post} size={size} color={OK} />
        </div>
      </div>
    </div>
  );
};

const SQ = '\\square';
const QTEXT = 'How many positive integers less than 10,000 have the sum of their digits equal to the product of their digits?';
const CHOICES = ['16', '19', '28', '40', '46'];

/** Two result boxes: the figure of the question (no fixed count of digits). */
const ResBoxes: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.01) return null;
  const box = (c: string): React.CSSProperties => ({ border: `5px solid ${c}`, borderRadius: 24, padding: '8px 28px', fontSize: 52, fontWeight: 800, background: C.card, whiteSpace: 'nowrap' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 40, opacity: o }}>
      <div style={box(SUM)}>
        digits added = <span style={{ color: C.muted }}>?</span>
      </div>
      <div style={box(PROD)}>
        digits multiplied = <span style={{ color: C.muted }}>?</span>
      </div>
    </div>
  );
};

/** The question and the choices, small, on top (asked scene). */
const QStrip: React.FC = () => (
  <>
    <Card x={100} y={150} w={1700} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '16px 36px' }}>
      {QTEXT}
    </Card>
    <ChoiceRow x={100} y={322} items={CHOICES} size={52} start={() => -5} />
  </>
);

// ---------- tally of lengths ----------
const TV = [9, 1, 6, 12];
/** Four slots "1 digit | …"; fills[i] = frame where slot i shows its count (NEVER = empty), grey[i] = frame it greys out. */
const Tally: React.FC<{ a: number; b?: number; fills: number[]; grey?: number[] }> = ({ a, b, fills, grey = [NEVER, NEVER, NEVER, NEVER] }) => {
  const f = useCurrentFrame();
  return (
    <Fade a={a} b={b}>
      {range(4).map((i) => {
        const on = f >= fills[i];
        const g = ease(f, grey[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 430, top: 715, width: 410, height: 100, boxSizing: 'border-box', borderRadius: 24, border: on ? `5px solid ${C.primary}` : `4px dashed ${C.muted}`, background: on ? '#e8f8f1' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontSize: 48, fontWeight: 800, opacity: 1 - 0.65 * g }}>
            <span>
              {i + 1} digit{i ? 's' : ''}
            </span>
            <span style={{ fontSize: 64, fontWeight: 900, color: C.primary, opacity: on ? 1 : 0 }}>{TV[i]}</span>
          </div>
        );
      })}
      {range(4).map((i) => (
        <Strike key={i} x={130 + i * 430} y={765} w={350} start={grey[i]} color={C.ink} />
      ))}
    </Fade>
  );
};

// ---------- intro ----------
const QBox: React.FC<{ x: number; y: number; w: number; start: number; k: number }> = ({ x, y, w, start, k }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.01) return null;
  const beat = 1 + 0.07 * Math.max(0, Math.sin((f - start - k * 7) / 6)) ** 2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, boxSizing: 'border-box', borderRadius: 30, border: `6px dashed ${C.muted}`, color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, opacity: o, transform: `scale(${beat})` }}>
      ?
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const tQ = W(scene, 0, 'which other');
  const f4b = W(scene, 0, 'four', 0, 1);
  return (
    <Bg>
      <EqRev x={300} y={190} start={W(scene, 0, 'two times')} revAt={W(scene, 0, 'four')} pre={'2 \\times 2 ='} post={'4'} size={110} color={PROD} />
      <EqRev x={300} y={470} start={W(scene, 0, 'two plus')} revAt={f4b} pre={'2 + 2 ='} post={'4'} size={110} color={SUM} />
      <Sym x={510} y={400} start={f4b + 6} sym="=" color={OK} size={110} />
      {[150, 240, 330].map((w, k) => (
        <QBox key={k} x={960 + [0, 174, 438][k]} y={320} w={w} start={tQ} k={k} />
      ))}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const key = ['sixteen', 'nineteen', 'twenty-eight', 'forty', 'forty-six'];
  return (
    <Bg>
      <Card x={100} y={160} w={1560} start={-10} style={{ fontSize: 62, fontWeight: 600, lineHeight: 1.3, padding: '24px 40px' }}>
        {QTEXT}
      </Card>
      <ChoiceRow x={110} y={520} items={CHOICES} size={64} start={() => -5} pulse={(i) => W(scene, 1, key[i])} />
      <ResBoxes x={110} y={700} start={-5} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tr = sq(scene, 0, 'one two three one', 'number');
  const tMul = W(scene, 0, 'multiply');
  const tAdd = W(scene, 0, 'add them');
  const tReset = W(scene, 1, 'our job');
  return (
    <Bg>
      <QStrip />
      <Tiles x={300} y={455} size={110} chars={['1', '2', '3', '1']} reveal={tr} reset={tReset} end={tReset} at={-1} />
      <EqRev x={300} y={585} start={tMul} revAt={W(scene, 0, 'six')} end={tReset} pre={'1 \\times 2 \\times 3 \\times 1 ='} post={'6'} size={64} color={PROD} />
      <EqRev x={300} y={675} start={tAdd} revAt={W(scene, 0, 'seven')} end={tReset} pre={'1 + 2 + 3 + 1 ='} post={'7'} size={64} color={SUM} />
      <Sym x={1120} y={655} start={W(scene, 0, 'so close')} end={tReset} sym="≠" color={ERR} size={100} />
      <Tag x={1210} y={625} start={W(scene, 0, 'so close')} end={tReset} color={AMB} size={52}>
        so close!
      </Tag>
      <Card x={200} y={500} w={1500} start={tReset + 4} color={C.primary} style={{ fontSize: 58, fontWeight: 700, textAlign: 'center', lineHeight: 1.3 }}>
        Count every positive number below 10,000
        <br />
        with product = sum.
      </Card>
    </Bg>
  );
};

// ---------- try1 / try2 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={170} w={1150} start={-10} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      {QTEXT}
    </Card>
    <ChoiceRow x={100} y={460} items={CHOICES} size={56} start={() => -5} />
    <ResBoxes x={100} y={620} start={-5} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </Bg>
);

// ---------- sol1-one ----------
const One: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const tNine = W(scene, 2, 'nine numbers');
  const lens = sq(scene, 1, 'one two three four', 'means');
  const [t1, tEnd] = [W(scene, 2, 'one to'), W(scene, 2, 'all work')];
  const t7s = W(scene, 2, 'sum is');
  const t7p = W(scene, 2, 'the product');
  return (
    <Bg>
      <Fade a={-1} b={l1 - 4}>
        <DT ch="0" x={300} y={170} size={130} kind="bad" />
        <Eq x={300} y={350} start={W(scene, 0, 'the product')} tex={'\\text{product} = 0'} size={68} color={PROD} />
        <Eq x={300} y={470} start={W(scene, 0, 'but the sum')} tex={'\\text{sum} \\ge 1'} size={68} color={SUM} />
        <Sym x={880} y={500} start={W(scene, 0, 'but the sum') + 14} sym="≠" color={ERR} />
        <Tag x={300} y={620} start={W(scene, 0, 'no digit')} color={ERR} size={52}>
          No zeros
        </Tag>
      </Fade>
      <Fade a={l1} b={l2 - 4}>
        {range(4).map((k) => (
          <Tiles key={k} x={300} y={160 + k * 100} size={84} gap={14} chars={range(k + 1).map(() => '?')} at={lens[k]} />
        ))}
      </Fade>
      <Fade a={l2}>
        {range(9).map((k) => {
          const t = t1 + ((tEnd - t1) * k) / 9;
          return (
            <div key={k}>
              <Tiles x={300 + 146 * k} y={240} size={120} gap={0} chars={[String(k + 1)]} at={t} />
              <MarkIcon ok x={300 + 146 * k + 33} y={375} start={t + 8} />
            </div>
          );
        })}
        <Eq x={700} y={450} start={t7s} tex="7" size={96} color={SUM} center />
        <Say x={860} y={440} start={t7p} size={96} color={C.muted} center>
          =
        </Say>
        <Eq x={1020} y={450} start={t7p} tex="7" size={96} color={PROD} center />
        <Tag x={700} y={590} start={t7s} color={SUM} size={52} center>
          sum
        </Tag>
        <Tag x={1020} y={590} start={t7p} color={PROD} size={52} center>
          product
        </Tag>
      </Fade>
      <Tally a={W(scene, 1, 'one length')} fills={[tNine, NEVER, NEVER, NEVER]} />
    </Bg>
  );
};

// ---------- sol1-two ----------
const Two: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const tTwo = W(scene, 3, 'so d is');
  return (
    <Bg>
      <Fade a={-1} b={l1 - 4}>
        <Tiles x={300} y={165} size={120} chars={['?', '?', 'd']} kinds={['plain', 'plain', 'hi']} at={-1} />
        <Say x={300} y={300} start={W(scene, 0, 'smallest')} size={48} color={C.muted}>
          smallest
        </Say>
        <Say x={560} y={300} start={W(scene, 0, 'to biggest')} size={48} color={C.muted}>
          biggest
        </Say>
        <Tag x={800} y={185} start={W(scene, 0, 'call the biggest')} color={VIO} size={52}>
          d = biggest
        </Tag>
      </Fade>
      <Tiles x={300} y={165} size={120} chars={['a', 'd']} kinds={['plain', 'hi']} at={l1} />
      <EqRev x={300} y={340} start={W(scene, 1, 'the sum')} revAt={W(scene, 1, 'two times')} pre={'\\text{sum} \\le d + d ='} post={'2d'} size={60} color={SUM} />
      <Eq x={300} y={440} start={W(scene, 1, 'the product')} tex={'\\text{product} = a \\times d'} size={60} color={PROD} />
      <Card x={920} y={165} w={340} start={W(scene, 2, 'one or two')} color={VIO} style={{ padding: '6px 30px', textAlign: 'center' }}>
        <Tex tex={'a \\le 2'} size={64} />
      </Card>
      <Eq x={920} y={300} start={W(scene, 2, "if it's one")} tex={'a = 1:\\; d = d + 1'} size={56} />
      <MarkIcon ok={false} x={1455} y={310} start={W(scene, 2, 'never')} />
      <Tag x={1535} y={298} start={W(scene, 2, 'never')} color={ERR} size={52}>
        never
      </Tag>
      <EqRev x={920} y={430} start={W(scene, 3, 'two d equals')} revAt={tTwo} pre={'a = 2:\\; 2d = d + 2'} post={'\\Rightarrow d = 2'} size={56} />
      <MarkIcon ok x={1785} y={440} start={W(scene, 3, "that's just")} />
      <Tiles x={920} y={560} size={110} chars={['2', '2']} kinds={['ok', 'ok']} at={tTwo + 10} />
      <Tally a={-1} fills={[-1, W(scene, 3, 'one number'), NEVER, NEVER]} />
    </Bg>
  );
};

// ---------- sol1-three ----------
const Three: SceneComponent = ({ scene }) => {
  const l3 = at(scene, 3, 0);
  const tA = W(scene, 3, 'three choices');
  const tB = W(scene, 3, 'six numbers');
  const nums = ['123', '132', '213', '231', '312', '321'];
  return (
    <Bg>
      <Fade a={-1} b={l3 - 4}>
        <Tiles x={300} y={160} size={110} chars={['a', 'b', 'd']} kinds={['plain', 'plain', 'hi']} at={-1} />
        <Eq x={300} y={300} start={W(scene, 0, 'the sum')} tex={'\\text{sum} \\le 3d'} size={64} color={SUM} />
        <Eq x={300} y={400} start={W(scene, 0, 'the other two')} tex={'\\text{product} = a \\times b \\times d'} size={56} color={PROD} />
        <Card x={300} y={510} w={520} start={W(scene, 0, 'three or less')} color={VIO} style={{ padding: '6px 30px', textAlign: 'center' }}>
          <Tex tex={'a \\times b \\le 3'} size={64} />
        </Card>
        <Eq x={920} y={170} start={W(scene, 1, 'one one')} tex={'(1,1):\\; d = d + 2'} size={56} />
        <MarkIcon ok={false} x={1460} y={182} start={W(scene, 1, 'never')} />
        <Tag x={1540} y={170} start={W(scene, 1, 'never')} color={ERR} size={52}>
          never
        </Tag>
        <EqRev x={920} y={290} start={W(scene, 1, 'one two')} revAt={W(scene, 1, 'so d is')} pre={'(1,2):\\; 2d = d + 3'} post={'\\Rightarrow d = 3'} size={56} />
        <MarkIcon ok x={1770} y={302} start={W(scene, 1, 'is three')} />
        <EqRev x={920} y={410} start={W(scene, 2, 'one three')} revAt={W(scene, 2, 'so d is')} pre={'(1,3):\\; 3d = d + 4'} post={'\\Rightarrow d = 2'} size={56} />
        <Tag x={920} y={530} start={W(scene, 2, 'but the biggest')} color={AMB} size={52}>
          <Tex tex={'d \\ge 3'} size={56} color="#fff" />
        </Tag>
        <MarkIcon ok={false} x={1770} y={422} start={W(scene, 2, 'that fails')} />
      </Fade>
      <Tiles x={300} y={170} size={110} chars={['1', '2', '3']} kinds={['ok', 'ok', 'ok']} at={W(scene, 3, 'the digits')} />
      {nums.map((n, k) => (
        <Num key={n} s={n} x={300 + (k % 3) * 240} y={330 + Math.floor(k / 3) * 90} size={72} start={tA + ((tB - tA) * k) / 6} />
      ))}
      <EqRev x={300} y={550} start={tA} revAt={tB} pre={'3 \\times 2 \\times 1 ='} post={'6'} size={80} postColor={OK} />
      <Tally a={-1} fills={[-1, -1, tB, NEVER]} />
    </Bg>
  );
};

// ---------- sol1-four ----------
const TRIOS: { trio: string[]; tex: string; post?: string; note?: React.ReactNode; ok: boolean; needle: [number, string]; eqAt: number; resAt: [number, string]; postAt?: string }[] = [
  { trio: ['1', '1', '1'], tex: 'd = d + 3', note: 'never', ok: false, needle: [1, 'one one one'], eqAt: 3, resAt: [3, 'never'] },
  { trio: ['1', '1', '2'], tex: '2d = d + 4', post: '\\Rightarrow d = 4', ok: true, needle: [1, 'one one two'], eqAt: 4, resAt: [4, 'so d is four'], postAt: 'so d is' },
  { trio: ['1', '1', '3'], tex: '3d = d + 5', post: '\\Rightarrow d = 2.5', note: 'not a digit', ok: false, needle: [1, 'one one three'], eqAt: 5, resAt: [5, 'not a digit'], postAt: 'then d is' },
  { trio: ['1', '1', '4'], tex: '4d = d + 6', post: '\\Rightarrow d = 2', note: <Tex tex="d \ge 4" size={56} />, ok: false, needle: [2, 'one one four'], eqAt: 6, resAt: [6, 'at least four'], postAt: 'then d is' },
  { trio: ['1', '2', '2'], tex: '4d = d + 5', note: 'not whole', ok: false, needle: [2, 'one two two'], eqAt: 7, resAt: [7, 'not a whole'] },
];

const Four: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const t8 = W(scene, 8, 'so only');
  const tSet = W(scene, 8, 'one one two four');
  return (
    <Bg>
      <Fade a={-1} b={l1 - 4}>
        <Tiles x={300} y={165} size={110} chars={['a', 'b', 'c', 'd']} kinds={['plain', 'plain', 'plain', 'hi']} at={-1} />
        <Eq x={300} y={310} start={W(scene, 0, 'the sum')} tex={'\\text{sum} \\le 4d'} size={64} color={SUM} />
        <Card x={300} y={430} w={760} start={W(scene, 0, 'the other three')} color={VIO} style={{ padding: '6px 30px', textAlign: 'center' }}>
          <Tex tex={`${SQ} \\times ${SQ} \\times ${SQ} \\le 4`} size={64} />
        </Card>
      </Fade>
      <Fade a={l1} b={t8 - 6}>
        {TRIOS.map((r, k) => {
          const y = 175 + k * 128;
          const tChip = W(scene, r.needle[0], r.needle[1]);
          const tEq = at(scene, r.eqAt, 0.04);
          const tRes = W(scene, r.resAt[0], r.resAt[1]);
          const tPost = r.post ? W(scene, r.eqAt, r.postAt ?? 'so d is') : 0;
          return (
            <div key={k}>
              <Tiles x={100} y={y} size={84} gap={10} chars={r.trio} at={tChip} />
              {r.post ? <EqRev x={420} y={y + 4} start={tEq} revAt={tPost} pre={r.tex} post={r.post} size={56} /> : <Eq x={420} y={y + 4} start={tEq} tex={r.tex} size={56} />}
              <MarkIcon ok={r.ok} x={1110} y={y + 14} start={tRes} />
              {r.note && (
                <Say x={1185} y={y + 8} start={tRes + 2} size={48} color={r.ok ? OK : ERR}>
                  {r.note}
                </Say>
              )}
            </div>
          );
        })}
      </Fade>
      <Tiles x={300} y={170} size={150} chars={['1', '1', '2', '4']} kinds={['ok', 'ok', 'ok', 'ok']} reveal={[tSet, tSet + 14, tSet + 28, tSet + 42]} at={t8} />
      <EqRev x={300} y={440} start={tSet + 42} revAt={W(scene, 8, 'product eight')} pre={'1 \\times 1 \\times 2 \\times 4 ='} post={'8'} size={76} color={PROD} />
      <EqRev x={300} y={570} start={tSet + 42} revAt={W(scene, 8, 'sum eight')} pre={'1 + 1 + 2 + 4 ='} post={'8'} size={76} color={SUM} />
      <Sym x={1100} y={535} start={W(scene, 8, 'sum eight')} sym="=" color={OK} />
      <Tally a={-1} b={l1 - 4} fills={[-1, -1, -1, NEVER]} />
    </Bg>
  );
};

// ---------- sol1-count ----------
const SX = (i: number) => 330 + i * 240;
const interp = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = W(scene, 0, 'it has');
  const b0 = at(scene, 0, 0.97);
  const a1 = W(scene, 1, 'picks');
  const b1 = W(scene, 1, 'the matching');
  const c1 = W(scene, 1, 'in just one way');
  const idx4 = f < a0 || f >= b0 ? 0 : Math.min(3, Math.floor(interp(f, a0, b0) * 4));
  const seen4 = f < a0 ? 0 : f >= b0 ? 3 : idx4;
  const idx2 = f < a1 || f >= b1 ? 1 : 1 + Math.min(2, Math.floor(interp(f, a1, b1) * 3));
  const seen2 = f < a1 ? 0 : f >= b1 ? 2 : idx2 - 1;
  const t12 = W(scene, 2, 'twelve');
  const t28 = W(scene, 3, 'twenty eight');
  const tEnd = endV(scene, 3);
  return (
    <Bg>
      {range(4).map((i) => (
        <div key={i} style={{ position: 'absolute', left: SX(i), top: 190, width: 150, height: 150, boxSizing: 'border-box', borderRadius: 30, border: `4px dashed ${C.muted}` }} />
      ))}
      {range(4).map((i) => (f >= a0 && f < b0 && i <= seen4 && i !== idx4 ? <DT key={i} ch="4" x={SX(i)} y={190} size={150} kind="hi" o={0.22} /> : null))}
      {f >= a0 && f < b0 && <DT ch="4" x={SX(idx4)} y={190} size={150} kind="hi" />}
      {f >= b0 && <DT ch="4" x={SX(0)} y={190} size={150} kind="hi" />}
      {range(3).map((i) => (f >= a1 && f < b1 && i < seen2 + 1 && 1 + i !== idx2 ? <DT key={i} ch="2" x={SX(1 + i)} y={190} size={150} kind="amber" o={0.25} /> : null))}
      {f >= a1 && f < b1 && <DT ch="2" x={SX(idx2)} y={190} size={150} kind="amber" />}
      {f >= b1 && <DT ch="2" x={SX(1)} y={190} size={150} kind="amber" />}
      {f >= b1 && <DT ch="1" x={SX(2)} y={190 - 40 * (1 - ease(f, b1, 10))} size={150} o={ease(f, b1, 10)} />}
      {f >= b1 && <DT ch="1" x={SX(3)} y={190 - 40 * (1 - ease(f, b1, 10))} size={150} o={ease(f, b1, 10)} />}
      <Tag center x={SX(0) + 75} y={365} start={W(scene, 0, 'four spots')} color={VIO} size={48}>
        4 spots
      </Tag>
      <Tag center x={SX(1) + 75} y={365} start={W(scene, 1, 'three spots')} color={AMB} size={48}>
        3 spots
      </Tag>
      <Tag center x={SX(2) + 195} y={365} start={c1} color={OK} size={48}>
        1 way
      </Tag>
      <EqRev x={330} y={455} start={at(scene, 2, 0)} revAt={t12} pre={'4 \\times 3 ='} post={'12'} size={76} />
      <EqQ x={150} y={560} start={W(scene, 2, 'now add')} revAt={t28} pre={'9 + 1 + 6 + 12 ='} post={'28'} size={80} />
      <ChoiceChip x={1060} y={582} letter="C" value="28" start={W(scene, 3, 'choice c')} color={OK} />
      <Confetti x={1650} y={520} start={tEnd - 8} seed={5} />
      <Answer x={1650} y={520} value="28" start={tEnd - 8} chime={CHIME} />
      <Tally a={-1} fills={[-1, -1, -1, t12]} />
    </Bg>
  );
};

// ---------- bars: a pair of digits, product vs sum ----------
const U = 60;
const X0 = 700;
type PT = { ch: string; slot: number; at?: number; kind?: Kind };
const Pair: React.FC<{ y: number; tiles: PT[]; prod: number; sum: number; a: number; b?: number; blocks?: number; blockAt?: number; blockLabel?: number; prodLabel?: number; sumLabel?: number; gapAt?: number; icon?: { ok: boolean; at: number } }> = ({
  y, tiles, prod, sum, a, b, blocks = 0, blockAt = NEVER, blockLabel = NEVER, prodLabel = NEVER, sumLabel = NEVER, gapAt = NEVER, icon,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  const g = ease(f, a + 4, 22);
  const nb = f >= blockAt ? blocks : 0;
  const lx = X0 + Math.max(prod, sum + blocks) * U + 24;
  const bar = (top: number, w: number, c: string): React.CSSProperties => ({ position: 'absolute', left: X0, top, width: w * U * g, height: 60, borderRadius: 14, background: c });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {tiles.map((t, i) => (
        <DT key={i} ch={t.ch} x={100 + t.slot * 134} y={y + 10} size={120} kind={t.kind ?? 'plain'} o={t.at === undefined ? 1 : ease(f, t.at, 10)} />
      ))}
      <div style={bar(y, prod, PROD)} />
      <div style={bar(y + 80, sum, SUM)} />
      {range(blocks).map((j) => (
        <div key={j} style={{ position: 'absolute', left: X0 + (sum + j) * U, top: y + 80, width: U, height: 60, boxSizing: 'border-box', borderRadius: 14, background: '#fff3d6', border: `4px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, blockAt + j * 8, 8), color: C.ink }}>
          <span style={{ opacity: ease(f, blockLabel, 8) }}>1</span>
        </div>
      ))}
      {prod > sum + nb && (
        <div style={{ position: 'absolute', left: X0 + (sum + nb) * U, top: y + 80, width: (prod - sum - nb) * U, height: 60, boxSizing: 'border-box', borderRadius: 14, border: `5px dashed ${AMB}`, opacity: ease(f, gapAt, 10) }} />
      )}
      <div style={{ position: 'absolute', left: lx, top: y - 8, opacity: ease(f, prodLabel, 10) }}>
        <Tex tex={String(prod)} size={64} color={PROD} />
      </div>
      <div style={{ position: 'absolute', left: lx, top: y + 72, opacity: ease(f, sumLabel, 10) }}>
        <Tex tex={String(sum + nb)} size={64} color={SUM} />
      </div>
      {icon && <MarkIcon ok={icon.ok} size={64} x={lx + 130} y={y + 38} start={icon.at} />}
    </div>
  );
};

// ---------- sol2 ----------
const Fill: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const l6 = at(scene, 6, 0);
  const l7 = at(scene, 7, 0);
  const tAdd = W(scene, 0, 'adding');
  const tRaise = W(scene, 0, 'raises the sum');
  const t3 = W(scene, 3, 'one extra');
  const t4 = W(scene, 4, 'use two ones');
  const t5 = W(scene, 5, 'a gap of three');
  const t5b = W(scene, 5, 'that makes');
  const tTot = W(scene, 7, 'twenty eight');
  return (
    <Bg>
      {/* L0-L1: adding a 1 raises the sum, the product stays; the 1 fills the gap */}
      <Pair y={250} a={tAdd} b={l2 - 4} prod={6} sum={5} blocks={1} blockAt={tRaise} blockLabel={W(scene, 1, 'ones')} tiles={[{ ch: '2', slot: 0 }, { ch: '3', slot: 1 }, { ch: '1', slot: 2, kind: 'amber', at: W(scene, 0, 'a digit one') }]} />
      <Fade a={W(scene, 1, 'big digits')} b={l3 - 4}>
        <Tag x={100} y={430} start={W(scene, 1, 'big digits')} color={VIO} size={52}>
          big digit = 2 or more
        </Tag>
      </Fade>
      <Fade a={W(scene, 1, 'fill the gap')} b={l2 - 4}>
        <Tag x={880} y={420} start={W(scene, 1, 'fill the gap')} color={AMB} size={52}>
          gap filler
        </Tag>
      </Fade>
      {/* L2: single digit, then 2 and 2 */}
      <Pair y={250} a={W(scene, 2, 'a single')} b={W(scene, 2, 'two and two') - 4} prod={7} sum={7} prodLabel={W(scene, 2, 'no gap')} sumLabel={W(scene, 2, 'no gap')} tiles={[{ ch: '7', slot: 0 }]} />
      <Pair y={250} a={W(scene, 2, 'two and two')} b={l3 - 4} prod={4} sum={4} prodLabel={W(scene, 2, 'no gap either')} sumLabel={W(scene, 2, 'no gap either')} tiles={[{ ch: '2', slot: 0 }, { ch: '2', slot: 1 }]} />
      <Fade a={l2} b={W(scene, 2, 'two and two') - 4}>
        <Tag x={700} y={430} start={W(scene, 2, 'nine numbers')} color={OK} size={52}>
          9 numbers
        </Tag>
      </Fade>
      <Fade a={W(scene, 2, 'twenty two')} b={l3 - 4}>
        <Tag x={700} y={430} start={W(scene, 2, 'twenty two')} color={OK} size={52}>
          22
        </Tag>
      </Fade>
      {/* L3: 2 and 3 */}
      <Pair y={250} a={l3} b={l4 - 4} prod={6} sum={5} blocks={1} blockAt={t3} blockLabel={t3} prodLabel={W(scene, 3, 'product six')} sumLabel={W(scene, 3, 'sum five')} gapAt={W(scene, 3, 'sum five') + 12} tiles={[{ ch: '2', slot: 1 }, { ch: '3', slot: 2 }, { ch: '1', slot: 0, kind: 'amber', at: t3 }]} />
      {/* L4: 2 and 4 */}
      <Pair y={250} a={l4} b={l5 - 4} prod={8} sum={6} blocks={2} blockAt={t4} blockLabel={t4} prodLabel={W(scene, 4, 'product eight')} sumLabel={W(scene, 4, 'sum six')} gapAt={W(scene, 4, 'sum six') + 12} tiles={[{ ch: '2', slot: 2 }, { ch: '4', slot: 3 }, { ch: '1', slot: 0, kind: 'amber', at: t4 }, { ch: '1', slot: 1, kind: 'amber', at: t4 + 8 }]} />
      {/* L5: 2,5 and 3,3 need three ones: five digits */}
      <Pair y={170} a={W(scene, 5, 'two and five')} b={l6 - 4} prod={10} sum={7} blocks={3} blockAt={t5b} blockLabel={t5b} prodLabel={t5} sumLabel={t5} gapAt={t5} tiles={[{ ch: '2', slot: 0 }, { ch: '5', slot: 1 }]} />
      <Pair y={360} a={W(scene, 5, 'three and three')} b={l6 - 4} prod={9} sum={6} blocks={3} blockAt={t5b} blockLabel={t5b} prodLabel={t5} sumLabel={t5} gapAt={t5} tiles={[{ ch: '3', slot: 0 }, { ch: '3', slot: 1 }]} />
      <Fade a={W(scene, 5, 'that makes')} b={l6 - 4}>
        <Eq x={500} y={540} start={W(scene, 5, 'that makes')} tex={'2 \\text{ big} + 3 \\text{ ones} = 5 \\text{ digits}'} size={64} />
        <MarkIcon ok={false} size={64} x={1420} y={552} start={W(scene, 5, 'too long')} />
      </Fade>
      {/* L6: bigger groups need five digits or more */}
      <Fade a={l6} b={l7 - 4}>
        {[['2 \\cdot 6', 'bigger pairs'], ['3 \\cdot 4', 'bigger pairs'], ['2 \\cdot 2 \\cdot 2', 'three big']].map(([t, n], k) => (
          <Card key={k} x={300 + k * 480} y={250} w={400} start={W(scene, 6, n, k === 1 ? 20 : 0)} color={ERR} style={{ textAlign: 'center' }}>
            <Tex tex={t} size={72} />
          </Card>
        ))}
        <Tag center x={980} y={450} start={W(scene, 6, 'at least five')} color={ERR} size={56}>
          5 or more digits
        </Tag>
      </Fade>
      {/* L7: the total */}
      <Fade a={l7}>
        <EqRev x={260} y={170} start={l7 + 4} revAt={tTot} pre={'9 + 1 + 6 + 12 ='} post={'28'} size={104} postColor={OK} />
      </Fade>
      {/* L8: when to pick which */}
      <Card x={200} y={370} w={1500} start={W(scene, 8, 'when would')} color={VIO} style={{ fontSize: 58, fontWeight: 800, textAlign: 'center' }}>
        Solution 1: test each case
      </Card>
      <Card x={200} y={550} w={1500} start={W(scene, 8, 'when the numbers')} color={C.primary} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>
        Solution 2: fill in the ones, good for long numbers
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i, 0);
  const orders = ['1133', '1313', '1331', '3113', '3131', '3311'];
  const tOrd = W(scene, 4, 'the six orders');
  const grey1 = W(scene, 0, 'left out');
  const grey4 = W(scene, 1, 'if you missed');
  return (
    <Bg>
      {/* L0: B 19 */}
      <Fade a={-1} b={l(1) - 2}>
        <ChoiceChip x={100} y={170} letter="B" value="19" start={W(scene, 0, 'choice b')} />
        <Eq x={100} y={330} start={grey1} tex={'1 + 6 + 12 = 19'} size={96} />
      </Fade>
      {/* L1: A 16 */}
      <Fade a={l(1)} b={l(2) - 4}>
        <ChoiceChip x={100} y={170} letter="A" value="16" start={W(scene, 1, 'choice a')} />
        <Eq x={100} y={330} start={grey4} tex={'9 + 1 + 6 = 16'} size={96} />
      </Fade>
      <Tally a={-1} b={l(1) - 2} fills={[-1, -1, -1, -1]} grey={[grey1, NEVER, NEVER, NEVER]} />
      <Tally a={l(1)} b={l(2) - 4} fills={[-1, -1, -1, -1]} grey={[NEVER, NEVER, NEVER, grey4]} />
      {/* L2-L3: D 40 */}
      <Fade a={l(2)} b={l(4) - 2}>
        <ChoiceChip x={100} y={170} letter="D" value="40" start={W(scene, 2, 'choice d')} />
        <Strike x={100} y={226} w={190} start={W(scene, 3, 'counted twice')} color={C.ink} />
        <Tiles x={100} y={290} size={100} gap={16} chars={['1', '1', '2', '4']} kinds={['amber', 'blue', 'plain', 'plain']} at={W(scene, 2, 'one one two four')} />
        <EqRev x={100} y={420} start={W(scene, 2, 'counted twenty four')} revAt={W(scene, 2, 'twenty four')} pre={'4 \\times 3 \\times 2 \\times 1 ='} post={'24'} size={72} />
        <Eq x={100} y={525} start={W(scene, 2, 'orders')} tex={'9 + 1 + 6 + 24 = 40'} size={72} />
        <Fade a={W(scene, 3, 'swapping')}>
          <Say center x={614} y={275} start={W(scene, 3, 'swapping')} size={90} color={C.muted}>
            =
          </Say>
          <Tiles x={680} y={290} size={100} gap={16} chars={['1', '1', '2', '4']} kinds={['blue', 'amber', 'plain', 'plain']} at={W(scene, 3, 'swapping')} />
        </Fade>
        <EqRev x={100} y={650} start={W(scene, 3, 'twenty four over')} revAt={W(scene, 3, 'is twelve')} pre={'24 \\div 2 ='} post={'12'} size={80} />
      </Fade>
      {/* L4-L5: E 46 */}
      <Fade a={l(4)}>
        <ChoiceChip x={100} y={170} letter="E" value="46" start={W(scene, 4, 'choice e')} />
        <Strike x={100} y={226} w={190} start={W(scene, 5, 'only eight')} color={C.ink} />
        <Tiles x={420} y={160} size={100} gap={14} chars={['1', '1', '3', '3']} kinds={['amber', 'blue', 'plain', 'plain']} at={tOrd} />
        <Tag x={980} y={165} start={W(scene, 4, 'same slip')} color={AMB} size={52}>
          same slip: 40, not 28
        </Tag>
        <EqRev x={420} y={330} start={W(scene, 5, 'its product')} revAt={W(scene, 5, 'is nine')} pre={'1 \\times 1 \\times 3 \\times 3 ='} post={'9'} size={68} color={PROD} />
        <EqRev x={420} y={440} start={W(scene, 5, 'its sum')} revAt={W(scene, 5, 'only eight')} pre={'1 + 1 + 3 + 3 ='} post={'8'} size={68} color={SUM} />
        <Sym x={1150} y={430} start={W(scene, 5, 'only eight') + 8} sym="≠" color={ERR} size={100} />
        {orders.map((n, k) => (
          <Num key={n} s={n} x={1270 + (k % 3) * 185} y={340 + Math.floor(k / 3) * 85} size={60} start={tOrd + 8 + k * 6} />
        ))}
        <Tag x={1270} y={530} start={tOrd + 8 + 6 * 6} color={C.primary} size={52}>
          6 orders
        </Tag>
        <Eq x={420} y={600} start={W(scene, 4, 'one one three three')} tex={'40 + 6 = 46'} size={88} />
      </Fade>
    </Bg>
  );
};

// ---------- variant / try2 ----------
const VQ: React.FC<{ w: number }> = ({ w }) => (
  <>
    <Card x={100} y={170} w={w} start={-10} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      How many positive integers less than 1000 have a digit product exactly one more than their digit sum?
    </Card>
    <Eq x={100} y={470} start={-10} tex={'\\text{product} = \\text{sum} + 1'} size={80} color={PROD} />
  </>
);
const Variant: SceneComponent = () => (
  <Bg>
    <VQ w={1560} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VQ w={1150} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const t6 = endV(scene, 6);
  const n6 = ['124', '142', '214', '241', '412', '421'];
  const tOrd = W(scene, 5, 'six orders');
  const tBoth = W(scene, 1, 'both are out');
  const t2 = W(scene, 1, 'and so do');
  return (
    <Bg>
      <Eq x={100} y={165} start={W(scene, 0, 'the product must')} end={l5 - 4} tex={'\\text{product} = \\text{sum} + 1'} size={64} color={PROD} />
      {/* L1: ties and extra ones are out */}
      <Pair y={290} a={W(scene, 1, 'one digit')} b={l2 - 4} prod={7} sum={7} prodLabel={W(scene, 1, 'alone ties')} sumLabel={W(scene, 1, 'alone ties')} icon={{ ok: false, at: tBoth }} tiles={[{ ch: '7', slot: 0 }]} />
      <Pair y={470} a={t2} b={l2 - 4} prod={4} sum={4} blocks={1} blockAt={W(scene, 1, 'extra ones')} blockLabel={W(scene, 1, 'extra ones')} prodLabel={t2 + 10} sumLabel={t2 + 10} icon={{ ok: false, at: tBoth }} tiles={[{ ch: '2', slot: 0 }, { ch: '2', slot: 1 }]} />
      {/* L2: 2 and 3 */}
      <Pair y={290} a={l2} b={l3 - 4} prod={6} sum={5} prodLabel={W(scene, 2, 'six is')} sumLabel={W(scene, 2, 'than five')} gapAt={W(scene, 2, 'one more')} icon={{ ok: true, at: W(scene, 2, "that's twenty") }} tiles={[{ ch: '2', slot: 1 }, { ch: '3', slot: 2 }]} />
      <Fade a={l2} b={l4 - 4}>
        <Num s="23" x={700} y={490} size={72} start={W(scene, 2, 'twenty three')} />
        <Num s="32" x={900} y={490} size={72} start={W(scene, 2, 'thirty two')} />
        <Tag x={1110} y={495} start={W(scene, 2, 'thirty two') + 16} color={OK} size={52}>
          2 numbers
        </Tag>
      </Fade>
      {/* L3: 2 and 4 with one 1 */}
      <Pair y={290} a={l3} b={l4 - 4} prod={8} sum={6} blocks={1} blockAt={W(scene, 3, 'a single one')} blockLabel={W(scene, 3, 'a single one')} prodLabel={W(scene, 3, 'product eight')} sumLabel={W(scene, 3, 'sum six')} gapAt={W(scene, 3, 'sum six') + 12} icon={{ ok: true, at: W(scene, 3, 'that works') }} tiles={[{ ch: '2', slot: 1 }, { ch: '4', slot: 2 }, { ch: '1', slot: 0, kind: 'amber', at: W(scene, 3, 'a single one') }]} />
      {/* L4: other groups are too long */}
      <Fade a={l4} b={l5 - 4}>
        {['2 \\cdot 5', '3 \\cdot 3', '2 \\cdot 2 \\cdot 2'].map((t, k) => (
          <div key={k}>
            <Card x={300 + k * 480} y={330} w={400} start={W(scene, 4, 'any other') + k * 8} color={ERR} style={{ textAlign: 'center' }}>
              <Tex tex={t} size={72} />
            </Card>
            <MarkIcon ok={false} size={64} x={300 + k * 480 + 336} y={290} start={W(scene, 4, 'too long')} />
          </div>
        ))}
        <Tag center x={980} y={530} start={W(scene, 4, 'at least four')} color={ERR} size={56}>
          4 or more digits
        </Tag>
      </Fade>
      {/* L5-L6: six orders, then 2 + 6 */}
      <Tiles x={1290} y={165} size={110} chars={['1', '2', '4']} kinds={['amber', 'plain', 'plain']} at={l5} />
      {n6.map((n, k) => (
        <Num key={n} s={n} x={300 + (k % 3) * 260} y={190 + Math.floor(k / 3) * 100} size={80} start={tOrd + ((W(scene, 5, 'and two plus') - tOrd) * k) / 6} />
      ))}
      <Tag x={300} y={420} start={tOrd + 10} color={C.primary} size={52}>
        6 numbers
      </Tag>
      <EqQ x={300} y={540} start={W(scene, 5, 'and two plus')} revAt={W(scene, 6, 'eight')} pre={'2 + 6 ='} post={'8'} size={90} />
      <Confetti x={1500} y={450} start={t6 - 8} seed={9} />
      <Answer x={1500} y={450} value="8" start={t6 - 8} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const pairs: [string[], number, number][] = [[['2', '2'], 4, 4], [['2', '3'], 6, 5], [['2', '4'], 8, 6]];
  return (
    <Bg>
      {pairs.map(([c, p, s], k) => (
        <Pair key={k} y={165 + k * 175} a={at(scene, 0, 0.1 + 0.12 * k)} b={l1 - 4} prod={p} sum={s} tiles={c.map((ch, i) => ({ ch, slot: i }))} />
      ))}
      <Tag x={700} y={690} start={at(scene, 0, 0.55)} end={l1 - 4} color={PROD} size={52}>
        products outgrow sums
      </Tag>
      <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-one': One,
  'sol1-two': Two,
  'sol1-three': Three,
  'sol1-four': Four,
  'sol1-count': Count,
  sol2: Fill,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Parameters<typeof Explainer>[0]['timeline'] | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: 2 + 2 and 2 x 2 both give 4, "=" between, a "?" tile ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Add or', <span key="m" style={{ color: ERR }}>Multiply?</span>]}>
    <svg viewBox="0 0 680 620" style={{ width: '100%', height: '100%' }}>
      <text x={20} y={150} fontSize={120} fontWeight={900} fill={SUM}>2 + 2 = 4</text>
      <circle cx={150} cy={310} r={62} fill={OK} />
      <text x={150} y={352} textAnchor="middle" fontSize={110} fontWeight={900} fill="#fff">=</text>
      <text x={20} y={560} fontSize={120} fontWeight={900} fill={PROD}>2 × 2 = 4</text>
      <rect x={470} y={240} width={170} height={170} rx={34} fill="#fff" stroke="#c4cad6" strokeWidth={8} />
      <text x={555} y={365} textAnchor="middle" fontSize={130} fontWeight={900} fill={C.muted}>?</text>
    </svg>
  </ThumbFrame>
);
