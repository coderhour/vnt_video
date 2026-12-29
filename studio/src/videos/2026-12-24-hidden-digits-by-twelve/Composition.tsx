import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hidden-digits-by-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // digit A
const VIO = C.violet; // digit B
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const ac = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const bc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const A_ = ac('A');
const B_ = bc('B');

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene frame of word number `skip` of the `nth` match of a spoken phrase in line i. Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- building blocks ----------
/** Visible from..to, straight cuts: no blank frame and no two layouts on top of each other. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -20, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
};

type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean }> = ({ x, y, parts, size = 68, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.24, alignItems: 'center', transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={C.ink} /></span>)}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start?: number; size?: number; color?: string; center?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start = -20, size = 52, color = C.ink, center, strike = INF, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8), transform: center ? 'translateX(-50%)' : undefined }}>
      {children}
      {f >= strike && <div style={{ position: 'absolute', left: -8, top: '50%', height: 8, width: `calc(${ease(f, strike, 12) * 100}% + 16px)`, borderRadius: 4, background: RED }} />}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -20, color, size = 52, center, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${0.85 + 0.15 * ease(f, start, 10)})`, opacity: ease(f, start, 8), whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start?: number; color?: string }> = ({ x, y, w, h, start = -20, color = C.line }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.07)', opacity: ease(f, start, 8) }} />;
};

type Kind = 'n' | 'a' | 'b';
const KC = { n: C.ink, a: GRN, b: VIO };
/** A digit tile. Letters and "?" are soft tiles with a coloured edge; a filled-in A or B digit is solid. `hop` = a small bounce, `ring` = amber edge. */
const Dig: React.FC<{ x: number; y: number; w: number; h?: number; k: Kind; v: string | number; start?: number; op?: number; hop?: number; ring?: number }> = ({ x, y, w, h = w, k, v, start = -20, op = 1, hop = INF, ring = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const soft = k === 'n' || /[A-Z?]/.test(String(v));
  const p = f >= hop && f < hop + 20 ? Math.sin((Math.PI * (f - hop)) / 20) : 0;
  const bg = k === 'n' ? '#e8eaf1' : soft ? (k === 'a' ? C.primarySoft : C.violetSoft) : KC[k];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: w * 0.17, display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, border: `5px solid ${f >= ring ? AMB : k === 'n' ? '#cfd4e2' : KC[k]}`, boxShadow: f >= ring ? `0 0 0 6px ${AMB}` : undefined, color: soft ? KC[k] : '#fff', fontStyle: /[A-Z]/.test(String(v)) ? 'italic' : 'normal', fontSize: Math.min(w, h) * 0.7, fontWeight: 900, lineHeight: 1, opacity: op * ease(f, start, 6), transform: `scale(${1 + 0.13 * p})` }}>
      {v}
    </div>
  );
};

const numW = (w: number) => 4.24 * w;
/** The four-digit number as tiles, centred on cx. `at4` = frame each tile appears (a dashed slot before that). `last2` frames the last two tiles. */
const Num: React.FC<{ v: (string | number)[]; cx: number; y: number; w: number; h?: number; at4?: number[]; last2?: number; blurKnown?: boolean }> = ({ v, cx, y, w, h = w * 1.2, at4, last2 = INF, blurKnown }) => {
  const f = useCurrentFrame();
  const x0 = cx - numW(w) / 2;
  const kinds: Kind[] = ['n', 'a', 'n', 'b'];
  return (
    <>
      {v.map((d, i) => (
        <div key={i} style={{ filter: blurKnown && kinds[i] === 'n' ? 'blur(16px)' : undefined }}>
          {at4 && f < at4[i] + 6 && <div style={{ position: 'absolute', left: x0 + i * w * 1.08, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: w * 0.17, border: '5px dashed #c3c9d8' }} />}
          <Dig x={x0 + i * w * 1.08} y={y} w={w} h={h} k={kinds[i]} v={d} start={at4?.[i]} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: x0 + 2.09 * w, top: y - 0.07 * w, width: 2.22 * w, height: h + 0.14 * w, boxSizing: 'border-box', borderRadius: w * 0.26, border: `6px solid ${AMB}`, opacity: ease(f, last2, 8) }} />
    </>
  );
};

/** Ten cells p0..p9; the multiples of 4 light up at their own frames and the others grey out from the first one. */
const Decade: React.FC<{ p: number; y: number; h: number; start: number; lit: Record<number, number> }> = ({ p, y, h, start, lit }) => {
  const f = useCurrentFrame();
  const first = Math.min(...Object.values(lit));
  return (
    <>
      {range(10).map((d) => {
        const on = lit[d] !== undefined && f >= lit[d];
        return (
          <div key={d} style={{ position: 'absolute', left: 120 + d * 170, top: y, width: 150, height: h, boxSizing: 'border-box', borderRadius: 22, background: on ? C.violetSoft : C.card, border: `6px solid ${on ? VIO : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, start + d * 2, 8) * (on ? 1 : 1 - 0.6 * ease(f, first, 12)) }}>
            {p}<span style={{ color: VIO }}>{d}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- question card and choices ----------
const mk = (on: number | undefined, f: number, t: string) => (on === undefined || f < on ? t : <Mark on={on}>{t}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m?: number; start?: number }> = ({ x = 60, y, w, sz, m, start = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      The four-digit number <Tex tex={T`7${A_}2${B_}`} size={sz} /> has digits <Tex tex={A_} size={sz} /> and <Tex tex={B_} size={sz} />. For how many choices of the pair <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`(${A_}, ${B_})`} size={sz} /></span> is the number {mk(m, f, 'a multiple of 12')}?
    </div>
  );
};
const CHOICES = [3, 4, 9, 10, 12];
/** Choice letters sit in round badges (A and B also name the hidden digits). Fixed-width chips: nothing shifts. `hot` = [index, from, to] marks a trap. */
const Choices: React.FC<{ x: number; y: number; size: number; start?: number; pulses?: number[]; greenAt?: number; hot?: [number, number, number][] }> = ({ x, y, size, start = -20, pulses, greenAt = INF, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const t = pulses ? (f - pulses[i]) / 26 : -1;
        const p = t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
        const green = i === 3 && f >= greenAt;
        const red = hot.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ width: size * 3.4, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${p > 0.02 ? VIO : 'transparent'}`, borderRadius: 20, padding: '6px 0', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ width: 66, height: 66, borderRadius: '50%', background: green || red ? 'rgba(255,255,255,0.28)' : '#eceef4', color: green || red ? '#fff' : '#6d7588', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800 }}>{green ? '✓' : 'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** One case: B tile, the digit sum so far + A, the A digits that work, the count. */
type Case = { b: number; sum: number; as: number[]; t: { b: number; sum: number; as: number[]; n: number } };
const CaseRow: React.FC<{ y: number; c: Case }> = ({ y, c }) => (
  <>
    <Say x={120} y={y + 18} size={60} color={VIO} start={c.t.b}><i>B</i> =</Say>
    <Dig x={255} y={y} w={108} k="b" v={c.b} start={c.t.b} />
    <Eq x={425} y={y + 14} parts={[[T`${c.sum} + ${A_}`, c.t.sum]]} />
    <Say x={800} y={y + 18} size={60} color={GRN} start={c.t.as[0]}><i>A</i> =</Say>
    {c.as.map((a, i) => <Dig key={a} x={930 + i * 124} y={y} w={108} k="a" v={a} start={c.t.as[i]} />)}
    <Say x={1490} y={y + 16} size={64} start={c.t.n}>{c.as.length} ways</Say>
  </>
);
const NW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen'];
/** Cues of a spoken case line: "If B is b, the sum is s plus A. So A is … N ways." */
const mkCase = (s: Scene, i: number, b: number, sum: number, as: number[]): Case => {
  const first = wf(s, i, `so a is ${NW[as[0]]}`, 3);
  return { b, sum, as, t: { b: wf(s, i, `b is ${NW[b]}`, 2), sum: wf(s, i, NW[sum]), n: wf(s, i, `${NW[as.length]} ways`),
    as: as.map((a, k) => { // the same digit may be said earlier in the line, so take the first one from "so A is" on
      for (let n = 0; ; n++) { const t = wf(s, i, NW[a], 0, n); if (t >= first) return k ? t : first; }
    }) } };
};

// ---------- intro + question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ transform: `translateY(${-8 * Math.sin(f / 9)}px)` }}><Num v={['7', '?', '2', '?']} cx={960} y={260} w={210} blurKnown /></div>
      <Chip x={960} y={620} center start={wf(scene, 0, 'how many ways')} color={VIO} size={72}>How many ways?</Chip>
    </>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Num v={['7', 'A', '2', 'B']} cx={960} y={135} w={150} at4={[wf(s, 1, 'seven'), wf(s, 1, 'mystery digit a', 2), wf(s, 1, 'two'), wf(s, 1, 'mystery digit b', 2)]} />
      <QCard y={365} w={1800} sz={54} start={30} m={wf(s, 2, 'a multiple of twelve')} />
      <Choices x={270} y={650} size={76} start={40} pulses={CHOICES.map((c) => wf(s, 3, NW[c]))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const z = wf(s, 0, 'zero'), n = wf(s, 0, 'nine');
  const st = (d: number) => Math.round(z + ((n - z) * d) / 9);
  const one = wf(s, 1, 'one digit'), two = wf(s, 1, 'one digit', 0, 1);
  return (
    <>
      <QCard y={125} w={1800} sz={50} />
      <Choices x={60} y={325} size={58} />
      <Num v={['7', 'A', '2', 'B']} cx={1530} y={318} w={90} h={96} />
      {(['a', 'b'] as const).map((k, r) => (
        <div key={k}>
          <Dig x={60} y={460 + r * 118} w={98} k={k} v={k.toUpperCase()} />
          <Say x={176} y={476 + r * 118} color={KC[k]} size={56}>=</Say>
          {range(10).map((d) => <Dig key={d} x={232 + d * 92} y={466 + r * 118} w={84} k={k} v={d} start={st(d)} />)}
        </div>
      ))}
      <Chip x={620} y={712} center start={wf(s, 0, 'same digit')} color={AMB}>same digit is OK</Chip>
      <Dig x={1330} y={490} w={130} k="a" v="A" start={one} />
      <div style={{ position: 'absolute', left: 1460, top: 549, width: 140 * ease(f, two, 10), height: 12, background: C.ink }} />
      <Dig x={1600} y={490} w={130} k="b" v="B" start={two} />
      <Say x={1530} y={650} center size={64} start={wf(s, 1, 'for b')}>1 pair</Say>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1240} sz={52} />
    <Choices x={60} y={426} size={62} />
    <Num v={['7', 'A', '2', 'B']} cx={680} y={595} w={165} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
/** The two tests as cards: 4 on the left, 3 on the right. */
const Gates: React.FC<{ y: number; h: number; t4: number; t3: number; children?: React.ReactNode }> = ({ y, h, t4, t3, children }) => (
  <>
    <Box x={100} y={y} w={830} h={h} start={t4} color={VIO} />
    <Say x={515} y={y + 26} center size={64} color={VIO} start={t4}>Test for 4</Say>
    <Box x={990} y={y} w={830} h={h} start={t3} color={GRN} />
    <Say x={1405} y={y + 26} center size={64} color={GRN} start={t3}>Test for 3</Say>
    {children}
  </>
);
const Tests: SceneComponent = ({ scene: s }) => (
  <>
    <Num v={['7', 'A', '2', 'B']} cx={960} y={130} w={130} last2={wf(s, 2, 'last two digits')} />
    <Eq x={300} y={330} size={80} parts={[['12', wf(s, 0, 'twelve')], ['=', wf(s, 0, 'three times')], ['3', wf(s, 0, 'three times')], [T`\times\, 4`, wf(s, 0, 'times four')]]} />
    <Say x={860} y={348} size={56} color={C.muted} start={wf(s, 0, 'share no factor')}>no shared factor bigger than 1</Say>
    <Gates y={470} h={360} t4={wf(s, 1, 'four and three')} t3={wf(s, 1, 'four and three', 2)}>
      <Dig x={403} y={590} w={104} k="n" v="2" start={wf(s, 2, 'last two digits')} />
      <Dig x={523} y={590} w={104} k="b" v="B" start={wf(s, 2, 'last two digits')} />
      <Say x={515} y={726} center size={60} start={wf(s, 2, 'multiple of four')}>multiple of 4</Say>
      <Eq x={1405} y={598} center size={76} parts={[[T`7 + ${A_} + 2 + ${B_}`, wf(s, 3, 'all the digits')]]} />
      <Say x={1405} y={726} center size={60} start={wf(s, 3, 'multiple of three')}>multiple of 3</Say>
    </Gates>
  </>
);
const Four: SceneComponent = ({ scene: s }) => {
  const b = wf(s, 1, 'so b is', 1);
  return (
    <>
      <Num v={['7', 'A', '2', 'B']} cx={960} y={150} w={150} last2={wf(s, 0, 'last two digits')} />
      <Decade p={2} y={410} h={140} start={wf(s, 0, 'number in the twenties')} lit={{ 0: wf(s, 1, 'twenty'), 4: wf(s, 1, 'twenty four'), 8: wf(s, 1, 'twenty eight') }} />
      <Say x={620} y={645} size={90} color={VIO} start={b}><i>B</i> =</Say>
      {['zero', 'four', 'eight'].map((w, i) => (
        <Dig key={w} x={830 + i * 170} y={625} w={150} k="b" v={[0, 4, 8][i]} start={i ? wf(s, 1, i === 1 ? 'four or eight' : 'or eight', i === 1 ? 0 : 1) : wf(s, 1, 'zero')} />
      ))}
    </>
  );
};
const Three: SceneComponent = ({ scene: s }) => {
  const cs = [mkCase(s, 1, 0, 9, [0, 3, 6, 9]), mkCase(s, 2, 4, 13, [2, 5, 8]), mkCase(s, 3, 8, 17, [1, 4, 7])];
  const ten = wf(s, 5, 'ten');
  return (
    <>
      <Confetti x={1700} y={690} start={ten} seed={5} />
      <Num v={['7', 'A', '2', 'B']} cx={350} y={130} w={110} />
      <Eq x={720} y={150} size={76} parts={[['7', wf(s, 0, 'seven')], ['+\\,2', wf(s, 0, 'and two')], ['{=}\\,9', wf(s, 0, 'nine')]]} />
      <Say x={1180} y={166} size={56} color={C.muted} start={wf(s, 0, 'three')}>sum = multiple of 3</Say>
      {cs.map((c, i) => <CaseRow key={i} y={300 + i * 132} c={c} />)}
      <Win from={s.lines[4].from}><Choices x={50} y={727} size={56} greenAt={ten} /></Win>
      <Eq x={1110} y={735} size={64} parts={[['4', wf(s, 4, 'four')], ['+\\,3', wf(s, 4, 'plus three')], ['+\\,3', wf(s, 4, 'plus three', 0, 1)], ['=', wf(s, 4, 'makes')]]} />
      <Chip x={1500} y={727} start={ten} color={OK} size={60}>10 pairs</Chip>
      <Chime start={lineEnd(s, 5)} />
    </>
  );
};

// ---------- solution 2 ----------
/** Remainders 0, 1, 2 on a ring; the lit slot is this number's remainder. */
const Dial: React.FC<{ cx: number; cy: number; r: number; start: number; lit: number }> = ({ cx, cy, r, start, lit }) => {
  const f = useCurrentFrame();
  const pos = (k: number) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3; return [cx + 82 * Math.cos(a), cy + 82 * Math.sin(a)]; };
  // the light arrives from the slot before; the first number has none before it, so its light starts in place
  const p = lit === start ? 1 : ease(f, lit, 14);
  const ang = -Math.PI / 2 + ((r - 1 + p) * 2 * Math.PI) / 3;
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: cx - 82, top: cy - 82, width: 164, height: 164, boxSizing: 'border-box', borderRadius: '50%', border: '8px solid #d5dae6' }} />
      {range(3).map((k) => { const [x, y] = pos(k); return <div key={k} style={{ position: 'absolute', left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: '50%', background: '#e8eaf1' }} />; })}
      {f >= lit && <div style={{ position: 'absolute', left: cx + 82 * Math.cos(ang) - 42, top: cy + 82 * Math.sin(ang) - 42, width: 84, height: 84, borderRadius: '50%', background: AMB }} />}
      {range(3).map((k) => { const [x, y] = pos(k); return <div key={k} style={{ position: 'absolute', left: x - 38, top: y - 38, width: 76, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>{k}</div>; })}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const five = wf(s, 0, 'five');
  const any = wf(s, 0, 'any digit');
  const L1 = s.lines[1].from;
  const ends = [wf(s, 1, 'twenty'), wf(s, 1, 'twenty four'), wf(s, 1, 'twenty eight')];
  const cx = [360, 960, 1560];
  const sw = wf(s, 5, 'every a');
  const plus = wf(s, 2, 'four');
  const dial = [wf(s, 2, 'remainder'), wf(s, 2, 'moves'), wf(s, 2, 'by one')];
  const rem = [2, 0, 1];
  const remAt = [wf(s, 3, 'two'), wf(s, 3, 'zero'), wf(s, 3, 'one and two')];
  const only = wf(s, 3, 'exactly one number');
  const ten = wf(s, 5, 'ten choices'), oneB = wf(s, 5, 'one b'), fin = wf(s, 5, 'ten pairs');
  return (
    <>
      <Win to={L1}>
        <Num v={['7', f >= five ? '5' : 'A', '2', 'B']} cx={960} y={190} w={190} />
        <Say x={120} y={600} size={76} color={GRN} start={any}><i>A</i> =</Say>
        {range(10).map((d) => <Dig key={d} x={290 + d * 150} y={580} w={130} k="a" v={d} start={any + d * 2} hop={d === 5 ? five : INF} op={d === 5 ? 1 : 1 - 0.7 * ease(f, five, 10)} />)}
      </Win>
      <Win from={L1} to={sw}>
        {cx.map((c, i) => (
          <div key={c}>
            <Num v={['7', '5', '2', f >= ends[i] ? [0, 4, 8][i] : 'B']} cx={c} y={225} w={100} last2={f < wf(s, 2, 'divide') ? wf(s, 1, 'test for four') : INF} />
            <Chip x={c} y={122} center start={ends[i]} color={VIO} size={48}>÷ 4 ✓</Chip>
            <Dial cx={c} cy={490} r={rem[i]} start={dial[0]} lit={dial[i]} />
            <Say x={c} y={622} center size={54} start={remAt[i]}>remainder {rem[i]}</Say>
          </div>
        ))}
        {[660, 1260].map((x) => (
          <div key={x} style={{ opacity: ease(f, plus, 8) }}>
            <Say x={x} y={206} center size={60} color={AMB}>+4</Say>
            <svg style={{ position: 'absolute', left: x - 60, top: 280 }} width={120} height={50}><path d="M8 25 H104 M84 8 L106 25 L84 42" fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        ))}
        <Win to={wf(s, 2, 'divide')}><Say x={960} y={480} center size={76} start={wf(s, 1, 'three numbers')}>3 numbers for each <i style={{ color: GRN }}>A</i></Say></Win>
        <Win to={wf(s, 4, 'its digits')}><Eq x={960} y={735} center size={76} parts={[['4 = 3 + 1', plus + 8], [T`\Rightarrow\ \text{remainder } {+}1`, dial[1]]]} /></Win>
        <Win from={wf(s, 2, 'divide')} to={dial[0]}><Say x={960} y={450} center size={72}>÷ 3 = ?</Say></Win>
        <div style={{ position: 'absolute', left: 725, top: 210, width: 470, height: 490, boxSizing: 'border-box', border: `8px solid ${OK}`, borderRadius: 34, opacity: ease(f, only, 8) }} />
        <Eq x={960} y={735} center size={76} parts={[[T`7 + ${ac(5)} + 2 + ${bc(4)}`, wf(s, 4, 'its digits')], ['{=}\\,18', wf(s, 4, 'eighteen')]]} />
      </Win>
      <Win from={sw}>
        <Say x={60} y={210} size={70} color={GRN}><i>A</i></Say>
        <Say x={60} y={440} size={70} color={VIO} start={oneB}><i>B</i></Say>
        {range(10).map((d) => (
          <div key={d}>
            <Dig x={150 + d * 166} y={185} w={136} k="a" v={d} hop={ten + d * 3} />
            <div style={{ position: 'absolute', left: 213 + d * 166, top: 321, width: 10, height: 94 * ease(f, oneB + d * 3, 8), background: '#c3c9d8' }} />
            <Dig x={150 + d * 166} y={415} w={136} k="b" v={[0, 8, 4][d % 3]} start={oneB + d * 3} />
          </div>
        ))}
        <Eq x={960} y={660} center size={100} parts={[['10', ten], [T`\times\, 1`, oneB], [T`{=}\,\textcolor{#21c45d}{10}`, fin]]} />
      </Win>
      <Chime start={lineEnd(s, 5)} />
    </>
  );
};

// ---------- traps: one table of all the pairs, lit differently for each wrong idea ----------
const TB = [0, 4, 8], TA = [[0, 3, 6, 9], [2, 5, 8], [1, 4, 7]];
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = s.lines.map((l) => l.from);
  const phase = f < L[1] ? 0 : f < L[2] ? 1 : f < L[4] ? 2 : 3;
  const b4 = wf(s, 1, 'four or eight'), b8 = wf(s, 1, 'or eight', 1);
  const spoken0 = ['zero three', 'three six', 'six and', 'and nine'].map((p, i) => wf(s, 3, p, i === 3 ? 1 : 0));
  const four = wf(s, 3, 'four choices');
  const e4 = wf(s, 5, 'four'), e8 = wf(s, 5, 'eight'), only = wf(s, 5, 'only three choices');
  const rowOp = (r: number) => (phase === 1 && r > 0 ? 0.2 + 0.8 * ease(f, r === 1 ? b4 : b8, 8) : 1);
  const aOp = (r: number, i: number) => {
    if (phase === 0) return 0.2;
    if (phase === 2 && r === 0 && i === 3) return 0.2 + 0.8 * ease(f, four, 8);
    return rowOp(r);
  };
  const idea = (value: string, vAt: number, text: React.ReactNode, tAt: number, strike: number, eq?: Part[]) => (
    <>
      <Say x={1420} y={285} center size={130} color={RED} start={vAt}>{value}</Say>
      {eq && <Eq x={1420} y={455} center size={84} parts={eq} />}
      <Say x={1420} y={eq ? 590 : 500} center size={58} start={tAt} strike={strike}>{text}</Say>
    </>
  );
  return (
    <>
      <Choices x={345} y={132} size={66} hot={[[0, L[0], L[1]], [1, L[1], L[2]], [2, L[2], L[4]], [4, L[4], INF]]} />
      <Box x={80} y={255} w={1760} h={580} />
      {TB.map((b, r) => (
        <div key={b}>
          <div style={{ opacity: rowOp(r) }}><Say x={120} y={302 + r * 180} size={68} color={VIO}><i>B</i> =</Say></div>
          <Dig x={260} y={280 + r * 180} w={120} k="b" v={b} op={rowOp(r)} hop={r === 0 ? wf(s, 1, 'zero') : phase === 1 ? (r === 1 ? b4 : b8) : r === 1 ? e4 : e8} />
          {TA[r].map((a, i) => <Dig key={a} x={450 + i * 138} y={280 + r * 180} w={120} k="a" v={a} op={aOp(r, i)} hop={r === 0 ? spoken0[i] : INF} ring={r === 0 && i === 3 && phase === 2 ? four : INF} />)}
          {phase === 3 && r > 0 && (
            <div style={{ position: 'absolute', left: 864, top: 280 + r * 180, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 20, border: `6px dashed ${RED}`, color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, lineHeight: 1, opacity: ease(f, L[4], 8) }}>{f >= only ? '✗' : '?'}</div>
          )}
        </div>
      ))}
      <Win to={L[1]}>{idea('3', wf(s, 0, 'three'), <>counts only <i style={{ color: VIO }}>B</i></>, wf(s, 0, 'counted only'), INF)}</Win>
      <Win from={L[1]} to={L[2]}>{idea('4', wf(s, 1, 'four'), 'stops after 1 case', wf(s, 1, 'stops after'), wf(s, 1, 'but'))}</Win>
      <Win from={L[2]} to={L[4]}>{idea('9', wf(s, 2, 'nine'), <>3 choices of <i style={{ color: GRN }}>A</i> each time</>, wf(s, 2, 'three choices'), wf(s, 3, 'four choices'), [['3', wf(s, 2, 'three times')], [T`\times\, 3`, wf(s, 2, 'times three')]])}</Win>
      <Win from={L[4]}>{idea('12', wf(s, 4, 'twelve'), <>4 choices of <i style={{ color: GRN }}>A</i> each time</>, wf(s, 4, 'four choices'), only, [['3', wf(s, 4, 'three times')], [T`\times\, 4`, wf(s, 4, 'times four')]])}</Win>
      <Chip x={1420} y={700} center start={wf(s, 5, 'count each case')} color={OK} size={56}>Count each case</Chip>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ y: number; x: number; w: number; start?: number }> = ({ y, x, w, start = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 8) }}>
      For how many choices of the pair <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`(${A_}, ${B_})`} size={56} /></span> is <Tex tex={T`5${A_}3${B_}`} size={56} /> <span style={{ whiteSpace: 'nowrap' }}>a multiple of 12?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <Chip x={960} y={140} center color={GRN} size={64}>Your turn!</Chip>
    <Num v={['5', 'A', '3', 'B']} cx={960} y={280} w={190} at4={[wf(s, 0, 'five'), wf(s, 0, 'then a', 1), wf(s, 0, 'three'), wf(s, 0, 'then b', 1)]} />
    <VQ x={210} y={590} w={1500} start={s.lines[1].from} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Num v={['5', 'A', '3', 'B']} cx={680} y={210} w={190} />
    <VQ x={60} y={520} w={1240} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene: s }) => {
  const c2 = mkCase(s, 2, 2, 10, [2, 5, 8]), c6 = mkCase(s, 3, 6, 14, [1, 4, 7]);
  // the B tiles land in L1 already ("So B is two or six")
  c2.t.b = wf(s, 0, 'b is two', 2);
  c6.t.b = wf(s, 0, 'or six', 1);
  const six = wf(s, 5, 'six');
  return (
    <>
      <Confetti x={1450} y={690} start={six} seed={9} />
      <Num v={['5', 'A', '3', 'B']} cx={350} y={135} w={110} last2={wf(s, 0, 'last two digits')} />
      <Eq x={760} y={155} size={76} parts={[['5', wf(s, 1, 'five')], ['+\\,3', wf(s, 1, 'three')], ['{=}\\,8', wf(s, 1, 'eight')]]} />
      <Decade p={3} y={305} h={104} start={wf(s, 0, 'thirties')} lit={{ 2: wf(s, 0, 'thirty two'), 6: wf(s, 0, 'thirty six') }} />
      <CaseRow y={440} c={c2} />
      <CaseRow y={576} c={c6} />
      <Eq x={960} y={728} size={76} parts={[['3', wf(s, 4, 'three')], ['+\\,3', wf(s, 4, 'plus three')], ['=', wf(s, 4, 'makes')]]} />
      <Chip x={1300} y={720} start={six} color={OK} size={72}>6 pairs</Chip>
      <Chime start={lineEnd(s, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const hide = wf(s, 2, 'hide');
  return (
    <>
      <Win to={hide}>
        <Num v={['7', 'A', '2', 'B']} cx={480} y={150} w={140} />
        <Eq x={1000} y={175} size={100} parts={[['12', wf(s, 0, 'twelve')], ['{=}\\,4', wf(s, 0, 'four')], [T`\times\, 3`, wf(s, 0, 'three')]]} />
        <Gates y={400} h={340} t4={wf(s, 0, 'four')} t3={wf(s, 0, 'three')}>
          <Say x={330} y={568} size={64} start={wf(s, 1, 'finds b')}>finds</Say>
          <Dig x={525} y={535} w={150} k="b" v="B" start={wf(s, 1, 'finds b', 1)} />
          <Say x={1130} y={568} size={64} start={wf(s, 1, 'finds a')}>then finds</Say>
          <Dig x={1480} y={535} w={150} k="a" v="A" start={wf(s, 1, 'finds a', 1)} />
        </Gates>
        <Say x={960} y={752} center size={60} color={C.muted} start={wf(s, 1, 'one case')}>one case at a time</Say>
      </Win>
      <Win from={hide}><Num v={['6', '?', '1', '?']} cx={960} y={330} w={210} /></Win>
      <SignOff start={wf(s, 2, 'happy')} text="Happy sleuthing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tests': Tests,
  'sol1-four': Four,
  'sol1-three': Three,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the tiles with "?" gaps and a "÷ 12" lock. No digits in the gaps, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Crack the', <span key="n" style={{ color: VIO }}>Number</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <svg style={{ position: 'absolute', left: 170, top: 10 }} width={300} height={230}><path d="M50 230 V120 A100 100 0 0 1 250 120 V230" fill="none" stroke="#8d9ab3" strokeWidth={38} /></svg>
      <div style={{ position: 'absolute', left: 0, top: 210, width: 640, height: 370, boxSizing: 'border-box', borderRadius: 50, background: AMB }} />
      {[1, 3].map((i) => <div key={i} style={{ position: 'absolute', left: 320 - numW(135) / 2 + i * 145.8, top: 245, width: 135, height: 162, borderRadius: 23, background: '#fff' }} />)}
      <Num v={['7', '?', '2', '?']} cx={320} y={245} w={135} />
      <div style={{ position: 'absolute', left: 0, top: 432, width: 640, textAlign: 'center', fontSize: 110, lineHeight: 1.1, fontWeight: 900, color: '#fff' }}>÷ 12</div>
    </div>
  </ThumbFrame>
);
