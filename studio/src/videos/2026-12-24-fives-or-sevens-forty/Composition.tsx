import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-fives-or-sevens-forty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
// One meaning per colour: 5 = blue, 7 = violet, count = brand green, works = success green; variant: 3 = amber, 8 = pink.
const BLU = C.blue, VIO = C.violet, AMB = C.amber, PNK = '#d9469a', CNT = C.primary, OK = C.green, RED = C.red;
const col = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth time a phrase is spoken in line i. Hyphenated words are one token ("thirty-five"). */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i), toks = phrase.split(' ');
  for (let k = 0, seen = 0; k + toks.length <= ws.length; k++)
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i), l = s.lines[i];
  return Math.min(l.from + l.frames - 4, l.from + ws[ws.length - 1][1] + 14);
};
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---------- building blocks ----------
const vis = (f: number, start: number, end = INF) => ease(f, start, 8) * (end >= INF ? 1 : 1 - ease(f, end - 8, 8));

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 64, center, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: vis(f, -99, end) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), fontSize: Math.max(48, size * 0.85), fontWeight: 800 }}>{typeof t === 'string' ? <Tex tex={t} size={size} /> : t}</span>
      ))}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; right?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end, size = 52, color = C.ink, center, right, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : right ? '-100%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: o }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; size?: number; center?: boolean; solid?: boolean; pulse?: number; children: React.ReactNode }> = ({ x, y, start = -99, end, color, size = 52, center, solid, pulse = INF, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (f < start || o <= 0) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start) * (1 + 0.1 * p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: o, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <div style={{ position: 'absolute', inset: 0, opacity: vis(f, from, to) }}>{children}</div>;
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** Count badge: shows the last value whose frame has come; a red value means past the target, a green one means on it. */
const Count: React.FC<{ x: number; y: number; vals: [string, number, string?][]; pulses?: number[] }> = ({ x, y, vals, pulses = [] }) => {
  const f = useCurrentFrame();
  const past = vals.filter(([, a]) => f >= a);
  if (!past.length) return null;
  const [v, a, c = CNT] = past[past.length - 1];
  const bump = [a, ...pulses].reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 18)))), 0);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `scale(${1 + 0.1 * bump})`, transformOrigin: '0 50%', background: '#fff', border: `6px solid ${c}`, color: c, borderRadius: 24, padding: '4px 28px', fontSize: 60, fontWeight: 900 }}>count: {v}</div>;
};

// ---------- tiles ----------
type Kind = 'ph' | 'plain' | 'skip' | 'five' | 'seven' | 'both' | 'three' | 'eight' | 'both38';
const k57 = (n: number): Kind => (n % 35 === 0 ? 'both' : n % 5 === 0 ? 'five' : n % 7 === 0 ? 'seven' : 'skip');
const k38 = (n: number): Kind => (n % 24 === 0 ? 'both38' : n % 3 === 0 ? 'three' : n % 8 === 0 ? 'eight' : 'skip');
const TINT: Record<Kind, string[]> = { ph: [C.muted], plain: ['#cfd4e2'], skip: ['#cfd4e2'], five: [BLU], seven: [VIO], both: [BLU, VIO], three: [AMB], eight: [PNK], both38: [AMB, PNK] };

/** Number tile. `kinds` = [kind, frame] steps, the last one reached wins; "ph" is a dashed "?" tile. */
const Tile: React.FC<{ n?: number; x: number; y: number; w?: number; h?: number; kinds: [Kind, number][]; ring?: [string, number, number?]; pulses?: number[]; blank?: boolean }> = ({ n, x, y, w = 100, h = 80, kinds, ring, pulses = [], blank }) => {
  const f = useCurrentFrame();
  const past = kinds.filter(([, a]) => f >= a);
  if (!past.length) return null;
  const [k, a] = past[past.length - 1];
  const c = TINT[k];
  const hot = !['ph', 'plain', 'skip'].includes(k);
  const bump = [...(hot && a > 0 ? [a] : []), ...pulses].reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 18)))), 0);
  const g = (s: string) => (c.length > 1 ? `linear-gradient(135deg, ${c[0]}${s} 50%, ${c[1]}${s} 50%)` : `linear-gradient(${c[0]}${s}, ${c[0]}${s})`);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: a <= 0 ? 1 : k === 'plain' || k === 'skip' ? 0.35 + 0.65 * ease(f, a, 8) : 1, transform: `scale(${1 + 0.14 * bump})`, zIndex: bump > 0.01 ? 2 : undefined }}>
      {k === 'ph' ? (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `4px dashed ${C.muted}`, opacity: 0.5, boxSizing: 'border-box' }} />
      ) : (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: hot ? g('') : c[0] }}>
          <div style={{ position: 'absolute', inset: hot ? 5 : 4, borderRadius: 10, background: hot ? `${g('38')}, #fff` : '#fff' }} />
        </div>
      )}
      {!blank && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: hot ? C.ink : C.muted }}>{k === 'ph' ? '?' : n}</div>}
      {ring && f >= ring[1] && <div style={{ position: 'absolute', inset: -10, borderRadius: 22, border: `7px solid ${ring[0]}`, opacity: vis(f, ring[1], ring[2]) }} />}
    </div>
  );
};
/** The strip 1-14 of the question, already coloured. */
const Small: React.FC<{ x: number; y: number; step: number; h?: number }> = ({ x, y, step, h }) => (
  <>{range(1, 14).map((n) => <Tile key={n} n={n} x={x + (n - 1) * step} y={y} w={step - 10} h={h} kinds={[[k57(n), 0]]} />)}</>
);

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [INF, INF, INF, INF] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4 }}>
    For <Mark on={m[0]}>how many whole numbers <Tex tex="N" size={sz} /></Mark> are <Mark on={m[1]}>exactly 40</Mark> of the&nbsp;numbers <Mark on={m[2]}>from 1 to <Tex tex="N" size={sz} /></Mark> <Mark on={m[3]}>multiples of <span style={{ color: BLU }}>5</span> or <span style={{ color: VIO }}>7</span></Mark>?
  </div>
);
const Choices: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; red?: Record<number, [number, number]>; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, red = {}, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {[1, 2, 3, 4, 5].map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const g = i === 3 && f >= greenAt;
        const r = red[i] && f >= red[i][0] && f < red[i][1];
        return (
          <div key={v} style={{ whiteSpace: 'nowrap', background: g ? OK : r ? '#fde3e3' : C.card, color: g ? '#fff' : r ? RED : C.ink, border: `5px solid ${g ? OK : r ? RED : p > 0.05 ? VIO : '#e3e6ee'}`, borderRadius: 18, padding: '6px 28px', fontSize: size, fontWeight: 900, transform: `scale(${(1 + 0.1 * p) * (g ? pop(f, greenAt) : r ? 1.06 : 1)})` }}>
            <span style={{ color: g ? '#fff' : r ? RED : C.muted }}>{'ABCDE'[i]}</span>&nbsp; {v}{g ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Stop sign whose pole tip is at (x, y). */
const Stop: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 92 }) => {
  const pts = range(0, 7).map((i) => { const a = ((22.5 + 45 * i) * Math.PI) / 180; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(' ');
  return (
    <svg style={{ position: 'absolute', left: x - r - 10, top: y, overflow: 'visible' }} width={2 * r + 20} height={2 * r + 60}>
      <g transform={`translate(${r + 10} ${r + 34})`}>
        <polygon points={`-18,${-r - 6} 18,${-r - 6} 0,${-r - 32}`} fill={RED} />
        <polygon points={pts} fill={RED} stroke="#fff" strokeWidth={7} />
        <text textAnchor="middle" dominantBaseline="central" fontSize={r * 0.54} fontWeight={900} fill="#fff" y={3}>STOP</text>
      </g>
    </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, wf(scene, 0, 'where') - 20, 60);
  return (
    <>
      <Count x={120} y={170} vals={[['?', -99]]} />
      <Label x={1800} y={176} right start={wf(scene, 0, 'forty')} size={64} color={CNT}>target: 40</Label>
      <Chip x={680} y={300} center start={wf(scene, 0, 'five')} color={BLU}>multiples of 5</Chip>
      <Chip x={1240} y={300} center start={wf(scene, 0, 'seven')} color={VIO}>multiples of 7</Chip>
      <Small x={125} y={440} step={120} h={96} />
      <Stop x={180 + 120 * (2 + 9 * p)} y={550} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={150} w={1700} sz={64} m={[wf(scene, 1, 'how many'), wf(scene, 2, 'exactly'), wf(scene, 2, 'from'), wf(scene, 2, 'multiples')]} />
    <Choices x={110} y={460} size={64} pulses={['one', 'two', 'three', 'four', 'five'].map((w) => wf(scene, 3, w))} />
    <Small x={125} y={660} step={120} h={90} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nx = (n: number) => 600 + (n - 5) * 36;
  const yB = 460, yV = 640, yM = 550;
  const t35 = at(scene, 1), mg = wf(scene, 1, 'we count');
  const p = ease(f, mg, 22);
  const so = wf(scene, 0, 'and so');
  const five: [number, number][] = [[5, wf(scene, 0, 'five', 1)], [10, wf(scene, 0, 'ten')], [15, wf(scene, 0, 'fifteen')], [20, so], [25, so + 8], [30, so + 16]];
  const seven: [number, number][] = [[7, wf(scene, 0, 'seven', 1)], [14, wf(scene, 0, 'fourteen')], [21, wf(scene, 0, 'twenty-one')], [28, t35 - 6]];
  return (
    <>
      <QCard x={60} y={125} w={1800} sz={48} />
      <Choices x={60} y={330} />
      <Label x={120} y={yB + 10} start={wf(scene, 0, 'multiples')} color={BLU}>multiples of 5:</Label>
      <Label x={120} y={yV + 10} start={wf(scene, 0, 'multiples', 1)} color={VIO}>multiples of 7:</Label>
      {five.map(([n, a]) => <Tile key={n} n={n} x={nx(n)} y={yB} kinds={[['five', a]]} />)}
      {seven.map(([n, a]) => <Tile key={n} n={n} x={nx(n)} y={yV} kinds={[['seven', a]]} />)}
      {p < 1 ? (
        <>
          <Tile n={35} x={nx(35)} y={yB + (yM - yB) * p} kinds={[['five', t35]]} />
          <Tile n={35} x={nx(35)} y={yV + (yM - yV) * p} kinds={[['seven', t35]]} />
        </>
      ) : <Tile n={35} x={nx(35)} y={yM} kinds={[['both', mg + 22]]} ring={[CNT, mg + 22]} />}
      <Label x={nx(35) - 34} y={yM + 10} right start={wf(scene, 1, 'once')} color={CNT}>count once</Label>
      <Chip x={600} y={745} center start={wf(scene, 2, 'how many')} color={C.ink}>How many N?</Chip>
      <Chip x={1200} y={745} center start={wf(scene, 2, 'count')} color={CNT}>count = 40</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1200} sz={54} />
    <Choices x={60} y={450} size={54} />
    <Small x={60} y={640} step={94} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const BX = [110, 540, 970, 1400], BW = 410;
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 5);
  const wr = wf(scene, 0, 'write');
  const t5 = wf(scene, 1, 'seven'), t7 = wf(scene, 1, 'five');
  const RX = 960;
  const never = wf(scene, 3, 'never');
  return (
    <>
      <Win to={L5}>
        {range(1, 35).map((n) => {
          const k = k57(n), c = (n - 1) % 7, r = Math.floor((n - 1) / 7);
          const kinds: [Kind, number][] = [['ph', -99], ['plain', wr + n * 1.5]];
          if (n % 5 === 0) kinds.push(['five', t5 + (n / 5) * 5]);
          if (n % 7 === 0) kinds.push([k, t7 + (n / 7) * 5]);
          const pulses = k === 'skip' ? [] : [never + n];
          if (n === 35) pulses.push(wf(scene, 2, 'counted'), wf(scene, 2, 'twice'));
          return <Tile key={n} n={n} x={110 + c * 112} y={150 + r * 94} kinds={kinds} pulses={pulses} ring={n === 35 ? [RED, wf(scene, 2, 'thirty-five'), at(scene, 3)] : undefined} />;
        })}
        <Label x={RX} y={190} start={wf(scene, 0, 'look')} end={at(scene, 1)} size={64}>Look for a pattern</Label>
        <Eq x={RX} y={145} parts={[[<span style={{ color: BLU }}>multiples of 5:</span>, t5 - 4], [col(BLU, 7), t5]]} />
        <Eq x={RX} y={235} parts={[[<span style={{ color: VIO }}>multiples of 7:</span>, t7 - 4], [col(VIO, 5), t7]]} />
        <Eq x={RX} y={345} size={72} parts={[[col(BLU, 7), wf(scene, 2, 'seven')], [T`+\,${col(VIO, 5)}`, wf(scene, 2, 'plus')], [T`= 12`, wf(scene, 2, 'twelve')]]} />
        <Eq x={RX} y={440} size={72} parts={[[T`12 - ${col(RED, 1)}`, wf(scene, 2, 'twice')], [T`= ${col(CNT, 11)}`, wf(scene, 2, 'eleven')]]} />
        <Label x={1450} y={456} start={wf(scene, 2, 'twice')} color={RED}>35 is in both</Label>
        <Eq x={RX} y={560} size={72} parts={[[T`35 = ${col(BLU, 5)} \times ${col(VIO, 7)}`, wf(scene, 3, 'both')]]} />
        <Chip x={RX} y={665} start={wf(scene, 3, 'adding')} color={C.ink}>+ 35 → same colors</Chip>
        <Eq x={110} y={760} parts={[['every block of 35', wf(scene, 4, 'every')], ['→', wf(scene, 4, 'holds')], [<span style={{ color: CNT }}>11 counted</span>, wf(scene, 4, 'eleven')]].map(([t, a]) => [<span>{t as React.ReactNode}</span>, a as number])} />
      </Win>
      <Win from={L5}>
        {[0, 1, 2, 3].map((i) => {
          const a = i < 3 ? L5 + i * 6 : wf(scene, 5, 'four');
          if (f < a) return null;
          const g = i === 3;
          return (
            <div key={i} style={{ position: 'absolute', left: BX[i], top: 220, width: BW, height: 190, boxSizing: 'border-box', borderRadius: 24, border: `6px ${g ? 'dashed' : 'solid'} ${g ? RED : CNT}`, background: g ? '#fff' : '#e2f8ef', opacity: ease(f, a, 8), textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.3, paddingTop: 20 }}>
              <div>35 numbers</div>
              <div style={{ color: g ? RED : CNT }}>11 counted</div>
            </div>
          );
        })}
        <Eq x={150} y={530} size={76} parts={[[T`3 \times 11`, wf(scene, 5, 'three')], [T`= ${col(CNT, 33)}`, wf(scene, 5, 'thirty-three')]]} />
        <Eq x={150} y={650} size={76} parts={[[T`4 \times 11`, wf(scene, 5, 'four')], [T`= ${col(RED, 44)}`, wf(scene, 5, 'forty-four')], [<span style={{ color: RED }}>too many</span>, wf(scene, 5, 'too')]]} />
        <Eq x={1020} y={530} size={76} parts={[[T`3 \times 35`, wf(scene, 6, 'three')], [T`= 105`, wf(scene, 6, 'one')]]} />
        <Eq x={1020} y={650} size={76} parts={[[T`40 - 33`, wf(scene, 6, 'we')], [T`= 7`, wf(scene, 6, 'seven')], ['more', wf(scene, 6, 'more')]].map(([t, a], i) => [i === 2 ? <span>more</span> : t, a] as Part)} />
        <Label x={BX[2] + BW} y={420} center start={wf(scene, 6, 'end')} size={48} color={C.muted}>▲</Label>
        <Label x={BX[2] + BW + 36} y={425} start={wf(scene, 6, 'one')} color={C.muted}>105</Label>
      </Win>
    </>
  );
};

// strip 106-131 in two rows of 13
const sx = (n: number) => 76 + ((n - 106) % 13) * 136;
const Walk: SceneComponent = ({ scene }) => {
  const hits: [number, number, number][] = [ // number, tile frame, ordinal frame
    [110, wf(scene, 0, 'one hundred ten'), 0], [112, wf(scene, 0, 'one hundred twelve'), 0],
    [115, wf(scene, 1, 'one hundred fifteen'), 0], [119, wf(scene, 1, 'one hundred nineteen'), 0], [120, wf(scene, 1, 'one hundred twenty'), 0],
    [125, wf(scene, 2, 'one hundred twenty-five'), wf(scene, 2, 'six')], [126, wf(scene, 2, 'one hundred twenty-six'), wf(scene, 2, 'seven')],
  ].map(([n, a, b]) => [n, a, b || a + 12]);
  const y = (n: number) => (n < 119 ? 290 : 480);
  const t = wf(scene, 3, 'one hundred');
  return (
    <>
      <Count x={76} y={140} vals={[['33', -99], ...hits.map(([n, , o], i): [string, number, string?] => (n === 126 ? ['40', wf(scene, 2, 'forty'), OK] : [String(34 + i), o]))]} />
      <Label x={480} y={152} color={C.muted}>after 105, need 7 more</Label>
      {range(106, 131).map((n) => {
        const h = hits.find(([m]) => m === n);
        return <Tile key={n} n={n} x={sx(n)} y={y(n)} w={124} h={88} kinds={n > 126 ? [['ph', -99]] : [['skip', -99], ...(h ? [[k57(n), h[1]] as [Kind, number]] : [])]} ring={n === 126 ? [OK, t] : undefined} />;
      })}
      {hits.map(([n, , o], i) => <Label key={n} x={sx(n) + 62} y={y(n) + 98} center start={o} color={CNT}>{i + 1}</Label>)}
      <Chip x={620} y={690} center start={t} color={OK} size={64}>N = 126 ✓</Chip>
      <Chip x={1200} y={690} center start={wf(scene, 3, 'not')} color={RED} size={64} solid>Not yet!</Chip>
    </>
  );
};

const Stay: SceneComponent = ({ scene }) => {
  const t: Record<number, number> = { 127: wf(scene, 0, 'one hundred'), 128: wf(scene, 1, 'one hundred'), 129: wf(scene, 1, 'one hundred', 1), 130: wf(scene, 2, 'one hundred') };
  const ok: [number, number][] = [[126, -99], [127, wf(scene, 0, 'forty')], [128, wf(scene, 1, 'still')], [129, wf(scene, 1, 'still') + 10]];
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const y = 290;
  return (
    <>
      <Win to={L[3]}><Count x={76} y={140} vals={[['40', -99, OK], ['41', wf(scene, 2, 'forty-one'), RED]]} pulses={[wf(scene, 0, 'stays'), wf(scene, 1, 'still')]} /></Win>
      <Label x={76} y={150} start={L[3]} size={60} color={OK}>count = 40 at each ✓</Label>
      {range(119, 131).map((n) => <Tile key={n} n={n} x={sx(n)} y={y} w={124} h={88} kinds={n > 130 ? [['ph', -99]] : n > 126 ? [['ph', -99], [k57(n), t[n]]] : [[k57(n), -99]]} pulses={n === 127 || n === 128 || n === 129 ? [t[n]] : []} />)}
      {ok.map(([n, a]) => <Label key={n} x={sx(n) + 62} y={y + 100} center start={a} size={60} color={OK}>✓</Label>)}
      <Label x={sx(130) + 62} y={y + 100} center start={wf(scene, 2, 'forty-one')} size={60} color={RED}>✗</Label>
      <Label x={960} y={550} center start={wf(scene, 0, "isn't")} end={L[1]} size={64}>127: not a multiple of <span style={{ color: BLU }}>5</span> or <span style={{ color: VIO }}>7</span></Label>
      <Label x={960} y={550} center start={t[129]} end={L[2]} size={64}>128 and 129: not multiples either</Label>
      <Label x={960} y={550} center start={wf(scene, 2, 'multiple')} end={L[3]} size={64}>130 is a multiple of <span style={{ color: BLU }}>5</span></Label>
      <Label x={960} y={660} center start={wf(scene, 2, 'never')} end={L[3]} size={64} color={RED}>the count never goes back down</Label>
      {[0, 1, 2, 3].map((i) => <Chip key={i} x={76 + i * 350} y={520} start={wf(scene, 3, 'one hundred', i)} pulse={L[4] + i * 4} color={OK} size={60}>N = {126 + i}</Chip>)}
      <Choices x={76} y={690} size={64} start={L[4]} greenAt={wf(scene, 4, 'choice')} />
      <Dot x={1660} y={660} value="4" start={L[4]} />
      <Confetti x={1660} y={660} start={L[4]} seed={5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// big strip 125-131 (solution 2 and traps)
const gx = (n: number) => 300 + (n - 125) * 190;
const Strip7: React.FC<{ y: number; rings?: [number, string, number, number?][] }> = ({ y, rings = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(125, 131).map((n) => {
        const r = rings.filter(([m, , a, b = INF]) => m === n && f >= a && f < b).pop();
        return <Tile key={n} n={n} x={gx(n)} y={y} w={160} h={96} kinds={[[k57(n), -99]]} ring={r && [r[1], r[2], r[3]]} />;
      })}
    </>
  );
};
const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const el = wf(scene, 0, 'eleven');
  const t126 = wf(scene, 4, 'one hundred'), below = wf(scene, 4, 'go'), up = wf(scene, 5, 'up'), wall = wf(scene, 5, 'one hundred');
  const pos = 127 - ease(f, t126 - 26, 24) - ease(f, below, 20) + 3 * ease(f, up, 40) + ease(f, wall, 20);
  const from = wf(scene, 5, 'one hundred', 1), to = wf(scene, 5, 'one hundred', 2);
  const mx = gx(125) + 80 + (pos - 125) * 190;
  return (
    <>
      <Win to={L[2]}>
        {range(1, 35).map((n) => <Tile key={n} blank x={85 + (n - 1) * 50} y={170} w={44} h={70} kinds={[['skip', -99], ...(k57(n) === 'skip' ? [] : [[k57(n), el + n] as [Kind, number]])]} />)}
        <Eq x={960} y={290} center end={L[1]} parts={[[<span style={{ color: CNT }}>11 counted</span>, el], [<span>out of every 35</span>, wf(scene, 0, 'out')]]} size={76} />
        <Eq x={960} y={320} center size={80} parts={[[T`\dfrac{${col(CNT, 11)}}{35}`, wf(scene, 1, 'eleven')], [T`\times\, N`, wf(scene, 1, 'n')], [T`\approx 40`, wf(scene, 1, 'about')]]} />
        <Eq x={960} y={560} center size={80} parts={[[T`N \approx 40 \times 35 \div 11`, wf(scene, 1, 'makes')], [T`\approx 127`, wf(scene, 1, 'one hundred')]]} />
      </Win>
      <Win from={L[2]} to={L[4]}>
        <Chip x={200} y={150} start={wf(scene, 2, 'one hundred')} color={C.ink} size={60}>1 to 127</Chip>
        <Eq x={200} y={270} size={72} parts={[[<span style={{ color: BLU }}>multiples of 5:</span>, wf(scene, 2, 'twenty-five') - 4], [col(BLU, 25), wf(scene, 2, 'twenty-five')]]} />
        <Eq x={200} y={370} size={72} parts={[[<span style={{ color: VIO }}>multiples of 7:</span>, wf(scene, 2, 'eighteen') - 4], [col(VIO, 18), wf(scene, 2, 'eighteen')]]} />
        <Eq x={800} y={270} size={72} parts={[[T`5 \times 25 = 125`, wf(scene, 2, 'twenty-five') + 10]]} />
        <Eq x={800} y={370} size={72} parts={[[T`7 \times 18 = 126`, wf(scene, 2, 'eighteen') + 10]]} />
        <Eq x={200} y={510} size={80} parts={[[col(BLU, 25), wf(scene, 3, 'twenty-five')], [T`+\,${col(VIO, 18)}`, wf(scene, 3, 'plus')], [T`= 43`, wf(scene, 3, 'forty-three')]]} />
        <Eq x={200} y={640} size={80} parts={[[T`43`, wf(scene, 3, 'take')], [T`-\,${col(RED, 3)}`, wf(scene, 3, 'three')], [T`= ${col(CNT, 40)}`, wf(scene, 3, 'forty')]]} />
        {[35, 70, 105].map((n, i) => <Tile key={n} n={n} x={1120 + i * 170} y={520} w={140} h={96} kinds={[['both', wf(scene, 3, 'multiples') + i * 8]]} />)}
        <Label x={1360} y={650} center start={wf(scene, 3, 'multiples')} color={RED}>counted twice</Label>
      </Win>
      <Win from={L[4]}>
        <Count x={300} y={150} vals={[['40', L[4], OK], ['39', wf(scene, 4, 'thirty-nine'), RED], ['40', up + 12, OK]]} />
        <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080}>
          <polygon points={`${mx - 30},300 ${mx + 30},300 ${mx},346`} fill={C.ink} />
          <rect x={gx(130) - 20} y={310} width={10} height={210 * ease(f, wall, 14)} rx={5} fill={RED} />
        </svg>
        <Strip7 y={370} rings={[[126, OK, t126], [129, OK, to], [127, OK, to + 10], [128, OK, to + 10]]} />
        <Eq x={960} y={560} center end={L[5]} size={80} parts={[[T`126`, t126], [T`= ${col(VIO, 7)}`, wf(scene, 4, 'seven')], [T`\times\, 18`, wf(scene, 4, 'times')]]} />
        <Label x={960} y={690} center start={below} end={L[5]} size={56} color={RED}>go below it: lose 126</Label>
        <Label x={960} y={570} center start={wall} end={wf(scene, 5, 'n')} size={64}>130 is counted: stop before it</Label>
        <Eq x={620} y={560} center size={80} parts={[[<span><Tex tex="N" size={80} /> =</span>, wf(scene, 5, 'n')], [T`126`, from], [<span>to</span>, wf(scene, 5, 'to')], [T`129`, to]]} />
        <Eq x={1230} y={565} center size={80} parts={[[<span style={{ color: OK, fontSize: 76 }}>4 values</span>, L[6]]]} />
        <Chip x={960} y={710} center start={wf(scene, 6, 'pick')} color={AMB}>Long list? Estimate, then slide.</Chip>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const st = wf(scene, 3, 'steps'), n126 = wf(scene, 0, 'hundred'), c5 = wf(scene, 5, 'count');
  const good = f >= L[5];
  return (
    <>
      <Choices x={300} y={138} size={56} red={{ 0: [wf(scene, 0, 'choice'), L[1]], 4: [L[1], L[2]], 2: [L[2], L[4]], 1: [L[4], L[5]] }} />
      <Strip7 y={290} rings={[
        [126, RED, n126, L[1]], [130, RED, wf(scene, 1, 'one hundred'), L[2]],
        [129, RED, wf(scene, 2, 'one hundred'), L[3]], [126, RED, wf(scene, 2, 'one hundred', 1), L[3]],
        [127, RED, wf(scene, 4, 'in between'), L[5]], [128, RED, wf(scene, 4, 'in between') + 6, L[5]],
        [126, OK, L[5]], [129, OK, L[5] + 6], [127, OK, wf(scene, 5, 'write')], [128, OK, wf(scene, 5, 'write') + 6],
      ]} />
      <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080}>
        {f < L[4] && [0, 1, 2].map((i) => {
          const x1 = gx(126 + i) + 80 + 10, x2 = gx(127 + i) + 80 - 10, p = ease(f, st + i * 10, 10);
          return p > 0 && (
            <g key={i}>
              <path d={`M ${x1} 396 Q ${(x1 + x2) / 2} 470 ${x2} 396`} fill="none" stroke={RED} strokeWidth={8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="round" />
              {p > 0.95 && <polygon points={`${x2 + 6},388 ${x2 - 26},404 ${x2 + 2},422`} fill={RED} />}
            </g>
          );
        })}
      </svg>
      {[1, 2, 3, 4].map((k) => <Label key={k} x={gx(125 + k) + 80} y={398} center start={c5 + (k - 1) * 11} size={56} color={OK}>{k}</Label>)}
      <div style={{ position: 'absolute', left: 300, top: 480, width: 1300, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${good ? OK : RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, wf(scene, 0, 'stops') - 8, 8) }} />
      <Label x={950} y={530} center start={wf(scene, 0, 'stops')} end={L[1]} size={64}>stops at the first N: 1 value</Label>
      <Label x={950} y={660} center start={wf(scene, 0, 'works')} end={L[1]} size={64} color={RED}>not the only N that works</Label>
      <Label x={950} y={530} center start={wf(scene, 1, 'also')} end={L[2]} size={64}>counts 130 too</Label>
      <Eq x={950} y={650} center end={L[2]} size={72} parts={[[<span>N = 130 → count</span>, wf(scene, 1, 'there')], [<span style={{ color: RED }}>41</span>, wf(scene, 1, 'forty-one')]]} />
      <Eq x={950} y={520} center end={L[4]} size={80} parts={[[T`129`, wf(scene, 2, 'one hundred')], [T`-\,126`, wf(scene, 2, 'minus')], [T`= ${col(RED, 3)}`, wf(scene, 2, 'one hundred', 1) + 20], [<span style={{ color: RED }}>steps</span>, st]]} />
      <Eq x={950} y={660} center end={L[4]} size={80} parts={[[T`3 + 1`, wf(scene, 3, 'needs')], [T`= ${col(OK, 4)}`, wf(scene, 3, 'count')], [<span style={{ color: OK }}>numbers</span>, wf(scene, 3, 'count')]]} />
      <Label x={950} y={530} center start={wf(scene, 4, 'what')} end={L[5]} size={64}>only the numbers in between</Label>
      <Label x={950} y={660} center start={wf(scene, 4, 'without')} end={L[5]} size={64} color={RED}>126 and 129 left out</Label>
      <Label x={950} y={530} center start={L[5]} size={64} color={OK}>Both ends work!</Label>
      <Label x={950} y={660} center start={wf(scene, 5, 'write')} size={64}>Write them out, count one by one.</Label>
    </>
  );
};

const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t1: number; t2: number }> = ({ x, y, w, sz, t1, t2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${AMB}`, borderRadius: 32, padding: '30px 48px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
      <div style={{ fontSize: sz * 1.25, fontWeight: 900, opacity: ease(f, t1, 10) }}>Count the multiples of <span style={{ color: AMB }}>3</span> or <span style={{ color: PNK }}>8</span>.</div>
      <div style={{ marginTop: 20, opacity: ease(f, t2, 10) }}>For how many whole numbers <Tex tex="N" size={sz} /> are exactly 35 of the numbers from 1 to <Tex tex="N" size={sz} /> counted?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={110} y={160} color={CNT} size={64} solid>Your turn!</Chip>
    <VCard x={110} y={310} w={1700} sz={64} t1={wf(scene, 0, 'this')} t2={at(scene, 1)} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} color={CNT} size={56} solid>Your turn!</Chip>
    <VCard x={60} y={290} w={1240} sz={56} t1={-99} t2={-99} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const e = wf(scene, 0, 'eight'), t = wf(scene, 0, 'three multiples');
  const vx = (n: number) => 60 + (n - 73) * 120;
  const hits: [number, number][] = [[75, wf(scene, 2, 'seventy-five')], [78, wf(scene, 2, 'seventy-eight')], [80, wf(scene, 2, 'eighty')], [81, wf(scene, 2, 'eighty-one')], [84, wf(scene, 2, 'eighty-four')]];
  const late: Record<number, number> = { 85: wf(scene, 3, 'eighty-five'), 86: wf(scene, 3, 'eighty-six'), 87: wf(scene, 3, 'eighty-seven') };
  const c36 = late[87];
  return (
    <>
      {range(1, 24).map((n) => {
        const kinds: [Kind, number][] = [['ph', -99], ['skip', wf(scene, 0, 'block') + n]];
        if (n % 3 === 0) kinds.push(['three', e + (n / 3) * 4]);
        if (n % 8 === 0) kinds.push([k38(n), t + (n / 8) * 6]);
        return <Tile key={n} n={n} x={60 + ((n - 1) % 12) * 112} y={140 + (n > 12 ? 94 : 0)} kinds={kinds} pulses={n === 24 ? [wf(scene, 0, 'twenty-four', 1), wf(scene, 0, 'both')] : []} />;
      })}
      <Eq x={1420} y={195} size={56} parts={[[col(AMB, 8), e], [T`+\,${col(PNK, 3)}`, t], [T`-\,${col(RED, 1)}`, wf(scene, 0, 'both')], [T`= ${col(CNT, 10)}`, wf(scene, 0, 'ten')]]} />
      <Eq x={60} y={365} size={68} parts={[[T`3 \times 24`, wf(scene, 1, 'three')], [T`= 72`, wf(scene, 1, 'seventy-two')]]} />
      <Eq x={660} y={365} size={68} parts={[[T`3 \times ${col(CNT, 10)}`, wf(scene, 1, 'with')], [T`= 30`, wf(scene, 1, 'thirty')]]} />
      <Eq x={1260} y={365} size={68} parts={[[T`35 - 30`, wf(scene, 1, 'we')], [T`= 5`, wf(scene, 1, 'five')]]} />
      <Win from={L[2] - 10}>
        {range(73, 87).map((n) => {
          const h = hits.find(([m]) => m === n);
          return <Tile key={n} n={n} x={vx(n)} y={490} w={108} h={86} kinds={n > 84 ? [['ph', -99], [k38(n), late[n]]] : [['skip', -99], ...(h ? [[k38(n), h[1]] as [Kind, number]] : [])]} />;
        })}
        {[[84, wf(scene, 2, 'thirty-five')], [85, wf(scene, 3, 'skipped')], [86, wf(scene, 3, 'skipped') + 8]].map(([n, a]) => <Label key={n} x={vx(n) + 54} y={584} center start={a} size={60} color={OK}>✓</Label>)}
        <Label x={vx(87) + 54} y={584} center start={c36} size={60} color={RED}>✗</Label>
        <Win to={L[4]}><Count x={60} y={690} vals={[['30', -99], ...hits.map(([n, a], i): [string, number, string?] => (n === 84 ? ['35', wf(scene, 2, 'thirty-five'), OK] : [String(31 + i), a + 10])), ['36', c36, RED]]} /></Win>
        <Label x={60} y={704} start={L[4]} size={60} color={OK}>count = 35:</Label>
      </Win>
      {[84, 85, 86].map((n, i) => <Chip key={n} x={480 + i * 340} y={690} start={wf(scene, 4, ['eighty-four', 'eighty-five', 'eighty-six'][i])} pulse={L[5] + i * 4} color={OK} size={60}>N = {n}</Chip>)}
      <Dot x={1690} y={740} value="3" start={L[5]} size={160} />
      <Confetti x={1690} y={740} start={L[5]} seed={8} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = (y: number, a: number, text: string) => <div style={{ position: 'absolute', left: 150, top: y, width: 1620, height: 270, boxSizing: 'border-box', background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '30px 50px', fontSize: 64, fontWeight: 900, ...fadeUp(f, a, 12) }}>{text}</div>;
  const bl = wf(scene, 0, 'full'), co = wf(scene, 0, 'then'), st = wf(scene, 1, 'stays'), nx = wf(scene, 1, 'next'), ev = wf(scene, 1, 'every');
  return (
    <>
      {card(150, 0, 'Full blocks first, then count on.')}
      {[0, 1, 2].map((i) => f >= bl + i * 6 && <div key={i} style={{ position: 'absolute', left: 200 + i * 320, top: 300, width: 300, height: 76, borderRadius: 16, border: `5px solid ${CNT}`, background: '#e2f8ef', boxSizing: 'border-box', textAlign: 'center', fontSize: 48, fontWeight: 900, color: CNT, opacity: ease(f, bl + i * 6, 8) }}>block</div>)}
      {(['skip', 'five', 'skip', 'seven'] as Kind[]).map((k, i) => <Tile key={i} blank x={1170 + i * 90} y={298} w={78} h={80} kinds={[[k, co + i * 8]]} />)}
      {f >= at(scene, 1) && card(460, at(scene, 1), 'The count waits for the next counted number.')}
      <Tile blank x={200} y={608} w={78} h={80} kinds={[['seven', at(scene, 1) + 6]]} ring={[OK, ev]} />
      <Tile blank x={300} y={608} w={78} h={80} kinds={[['skip', st]]} ring={[OK, ev + 6]} />
      <Label x={400} y={610} start={st} size={56} color={C.muted}>…</Label>
      <Tile blank x={480} y={608} w={78} h={80} kinds={[['skip', st + 8]]} ring={[OK, ev + 12]} />
      <Tile blank x={600} y={608} w={78} h={80} kinds={[['five', nx]]} />
      <Label x={760} y={616} start={ev} size={56} color={OK}>every stop here works</Label>
      <SignOff start={at(scene, 2)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, blocks: Blocks, walk: Walk, stay: Stay, overlap: Overlap, traps: Traps,
  variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: rows 1-10, then one wide "?" before the stop sign (one tile, so no count leaks). No choices, no 126-130.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Can You', <span key="s" style={{ color: RED }}>Stop?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 150, top: 10, border: `7px solid ${CNT}`, color: CNT, background: '#fff', borderRadius: 26, padding: '2px 34px', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap' }}>count: 40</div>
      {range(1, 10).map((n) => <Tile key={n} n={n} x={10 + ((n - 1) % 5) * 126} y={160 + (n > 5 ? 112 : 0)} w={114} h={98} kinds={[[k57(n), -99]]} />)}
      <div style={{ position: 'absolute', left: 10, top: 410, width: 366, height: 150, boxSizing: 'border-box', borderRadius: 20, border: `6px dashed ${C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: C.muted }}>?</div>
      <Stop x={514} y={378} r={104} />
    </div>
  </ThumbFrame>
);
