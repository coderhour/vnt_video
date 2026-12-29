import React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-question-quiz-points';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const { violet: VIO, green: OK, red: RED, primary: GRN } = C;
const GREY = '#6f7787';
/** Tile colour by point value. */
const VAL: Record<string, string> = { 5: C.red, 4: VIO, 3: C.blue, 2: GRN, 1: C.amber };

// ---------- word cues ----------
const words = (s: Scene, i: number) => (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
/** Scene-relative frame of the nth time a phrase is spoken in line i. Throws when not found. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = words(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, searched from frame `from` on (other words in between are skipped). */
const sq = (s: Scene, i: number, run: string, from = 0) => {
  const ws = words(s, i);
  let k = -1;
  return run.split(' ').map((w) => {
    k = ws.findIndex(([v, t], j) => j > k && v === w && s.lines[i].from + t >= from);
    if (k < 0) throw new Error(`word "${w}" of "${run}" not in line ${i} of ${s.id}`);
    return s.lines[i].from + ws[k][1];
  });
};
const L = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = words(s, i);
  return Math.min(L(s, i) + s.lines[i].frames - 4, L(s, i) + ws[ws.length - 1][1] + 16);
};
const bump = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- building blocks ----------
type LabelP = { x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; w?: number; chip?: boolean; children: React.ReactNode };
/** Text (or a filled chip) that fades in at `start` and out at `end`. */
const Label: React.FC<LabelP> = ({ x, y, start = -99, end = INF, size = 52, color = C.ink, center = false, w, chip, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color: chip ? '#fff' : color,
      ...(chip && { background: color, borderRadius: 999, padding: '10px 34px' }),
      transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)) }}>{children}</div>
  );
};

/** Maths in parts on one line; each part shows from its own frame (and is replaced at its optional end). */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, number?][]; size?: number; color?: string; lastColor?: string }> = ({ x, y, parts, size = 76, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.24, alignItems: 'center', whiteSpace: 'nowrap', fontWeight: 800 }}>
      {parts.map(([t, s, e = INF], i) => (f >= e ? null : (
        <span key={i} style={{ opacity: ease(f, s, 6) }}><Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /></span>
      )))}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start?: number; color?: string }> = ({ x, y, w, h, start = -99, color = C.line }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** Red ✕ in a disc, centred on (x, y). */
const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={30} fill={RED} /><path d="M 19 19 L 41 41 M 41 19 L 19 41" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </svg>
  );
};

/** One point value in a box; `seq` = values from given frames on (a 3 that turns into a 1). */
const Tile: React.FC<{ x: number; y: number; s?: number; start?: number; seq: [string, number][]; ring?: number; color?: string }> = ({ x, y, s = 92, start = -99, seq, ring = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = Math.max(0, seq.filter(([, t]) => f >= t).length - 1);
  const v = seq[k][0];
  const c = color ?? VAL[v] ?? '#b9c0cf';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, border: `6px solid ${c}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(50, s * 0.62), fontWeight: 900, color: C.ink,
      opacity: ease(f, start, 6), transform: `scale(${1 + (k ? 0.16 * bump(f, seq[k][1], 14) : 0)})`, boxShadow: f >= ring ? `0 0 0 7px ${c}55` : 'none' }}>
      <div style={{ position: 'absolute', inset: 0, background: c, opacity: 0.16 }} />
      {v}
    </div>
  );
};
/** A pattern such as "4311" in a row of tiles; `at` = one frame for all, or one per tile. */
const Pat: React.FC<{ v: string; x: number; y: number; s?: number; gap?: number; at?: number | number[]; ring?: Record<number, number> }> = ({ v, x, y, s = 92, gap = 12, at = -99, ring = {} }) => (
  <>{[...v].map((d, i) => <Tile key={i} x={x + i * (s + gap)} y={y} s={s} start={Array.isArray(at) ? at[i] : at} seq={[[d, -99]]} ring={ring[i]} />)}</>
);

/** The quiz as a row of boxes, "Q1 …" above each. `vals[i]` = the box's value history. */
const Strip: React.FC<{ x: number; y: number; n?: number; s?: number; gap?: number; vals?: [string, number][][]; start?: number }> = ({ x, y, n = 4, s = 120, gap = 34, vals, start = -99 }) => (
  <>
    {range(n).map((i) => (
      <React.Fragment key={i}>
        <Label x={x + i * (s + gap) + s / 2} y={y} center size={48} color={GREY} start={start}>Q{i + 1}</Label>
        <Tile x={x + i * (s + gap)} y={y + 62} s={s} start={start} seq={vals?.[i] ?? [['?', -99]]} />
      </React.Fragment>
    ))}
  </>
);

/** The quiz as a sheet of paper: one row per question, an empty points box, the total at the bottom. */
const Sheet: React.FC<{ x: number; y: number; n: number; total: number; totalAt?: number; start?: number; pulse?: number }> = ({ x, y, n, total, totalAt = -99, start = -99, pulse = INF }) => {
  const f = useCurrentFrame();
  const h = 116 + n * 112 + 100;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 500, height: h, opacity: ease(f, start, 8), background: C.card, borderRadius: 26, border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 10px 32px rgba(30,40,80,0.12)' }}>
      <div style={{ margin: '14px 34px 0', fontSize: 60, fontWeight: 900, color: VIO, borderBottom: `5px solid ${VIO}`, height: 84 }}>Quiz</div>
      {range(n).map((i) => (
        <div key={i} style={{ position: 'absolute', top: 116 + i * 112, left: 34, right: 34, height: 100, display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, fontWeight: 800 }}>
          <span style={{ width: 80 }}>Q{i + 1}</span>
          <span style={{ width: 100, height: 90, boxSizing: 'border-box', border: `5px dashed ${VIO}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: VIO, transform: `scale(${1 + 0.12 * bump(f, pulse + 6 * i)})` }}>?</span>
          <span style={{ color: GREY }}>points</span>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 34, bottom: 14, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, totalAt, 8) }}>Total: {total} points</div>
    </div>
  );
};

// ---------- points and dividers ----------
const Dot: React.FC<{ x: number; y: number; start?: number; r?: number; color?: string }> = ({ x, y, start = -99, r = 26, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: color, transform: `scale(${pop(f, start)})` }} />;
};
const Bar: React.FC<{ x: number; y: number; start?: number; h?: number }> = ({ x, y, start = -99, h = 110 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 9, top: y - h / 2, width: 18, height: h, borderRadius: 9, background: GRN, transform: `scaleY(${ease(f, start, 10)})` }} />;
};
/** Points and dividers in a line, centred spots `pitch` apart, "o" = point. */
const Shares: React.FC<{ seq: string; x: number; y: number; pitch: number; dotsAt: number; barsAt: number }> = ({ seq, x, y, pitch, dotsAt, barsAt }) => (
  <>{[...seq].map((c, i) => (c === 'o' ? <Dot key={i} x={x + i * pitch} y={y} start={dotsAt + 2 * i} r={34} /> : <Bar key={i} x={x + i * pitch} y={y} start={barsAt + 2 * i} />))}</>
);

// ---------- question card and choices ----------
const QCard: React.FC<{ w?: number; sz?: number; children: React.ReactNode }> = ({ w = 1180, sz = 50, children }) => (
  <div style={{ position: 'absolute', left: 60, top: 145, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4 }}>{children}</div>
);
const CH: [string, string][] = [['A', '20'], ['B', '40'], ['C', '44'], ['D', '68'], ['E', '84']];
const ChoiceRow: React.FC<{ x?: number; y: number; size?: number; pulses?: number[]; hiAt?: number; start?: number }> = ({ x = 60, y, size = 56, pulses, hiAt = INF, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, whiteSpace: 'nowrap', opacity: ease(f, start, 8) }}>
      {CH.map(([l, v], i) => {
        const p = pulses ? bump(f, pulses[i]) : 0;
        const hi = l === 'C' && f >= hiAt;
        return (
          <div key={l} style={{ background: hi ? '#d9f5e3' : C.card, border: `5px solid ${hi ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: VIO, marginRight: 14 }}>{l}</span>{v}
          </div>
        );
      })}
    </div>
  );
};
const QText: React.FC<{ on?: number[] }> = ({ on = [INF, INF, INF, INF] }) => (
  <>A quiz has <Mark on={on[0]}>4 questions</Mark> worth <Mark on={on[1]}>10 points in total</Mark>. Each question is worth a whole number of points <Mark on={on[2]}>from 1 to 4</Mark>. <Mark on={on[3]}>In how many ways can the points be set?</Mark></>
);

// ---------- the question ----------
const Intro: SceneComponent = ({ scene }) => {
  const how = wf(scene, 0, 'how many ways');
  return (
    <>
      <Sheet x={380} y={140} n={4} total={10} totalAt={wf(scene, 0, 'ten')} pulse={wf(scene, 0, 'four')} />
      <Label x={1290} y={310} center chip color={VIO} size={92} start={wf(scene, 0, 'ten')}>10 points</Label>
      <Label x={1290} y={500} center size={84} start={how}>How many ways?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard sz={56}><QText on={[wf(scene, 1, 'four questions'), wf(scene, 1, 'ten points'), wf(scene, 2, 'from one'), wf(scene, 3, 'in how many')]} /></QCard>
    <ChoiceRow y={650} size={62} pulses={sq(scene, 4, 'twenty forty forty-four sixty-eight eighty-four')} />
    <Sheet x={1320} y={145} n={4} total={10} pulse={wf(scene, 3, 'points be set')} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const a = sq(scene, 0, 'four three two one');
  const b = sq(scene, 0, 'one two three four', wf(scene, 0, 'from'));
  const hist = (vs: string, t: number[]) => [...vs].map((v, i): [string, number][] => [['?', -99], [v, t[i]]]);
  const zero = wf(scene, 1, 'zero');
  const five = wf(scene, 1, 'five');
  return (
    <>
      <QCard><QText /></QCard>
      <ChoiceRow y={490} />
      <Strip x={1290} y={140} s={116} gap={30} vals={hist('4321', a)} />
      <Label x={1567} y={345} center size={60} color={VIO} start={wf(scene, 0, 'different quiz')}>a different quiz</Label>
      <Strip x={1290} y={440} s={116} gap={30} vals={hist('1234', b)} />
      {['0', '1', '2', '3', '4', '5+'].map((v, i) => (
        <Tile key={v} x={150 + i * 170} y={675} s={110} start={L(scene, 1) + 3 * i} seq={[[v, -99]]} color={v === '0' || v === '5+' ? '#b9c0cf' : undefined} />
      ))}
      <Cross x={260} y={680} start={zero} />
      <Cross x={150 + 5 * 170 + 110} y={680} start={five} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard><QText /></QCard>
    <ChoiceRow y={490} />
    <Strip x={60} y={625} s={116} />
    <Label x={690} y={710} size={64}>= 10 points</Label>
    <Countdown scene={scene} seconds={5} x={1580} y={500} tick={TICK} />
  </>
);

// ---------- solution 1: the list ----------
const PX = [380, 860];
const RY = [225, 350, 475, 635];
const RowName: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => <Label x={60} y={y + 14} size={54} color={GREY} start={start}>{children}</Label>;

const SolList: SceneComponent = ({ scene }) => {
  const s = scene;
  const that = wf(s, 3, "that's");
  const orr = wf(s, 3, 'or');
  const one5 = wf(s, 5, 'one');
  const diff = wf(s, 5, 'two different');
  const twos = sq(s, 5, 'two two', diff + 20);
  const four3 = wf(s, 4, 'four threes');
  return (
    <>
      <Eq x={380} y={118} size={68} parts={[['? + ? + ? + ?', wf(s, 0, 'four numbers')], ['= 10', wf(s, 0, 'ten')]]} />
      <Label x={1000} y={125} size={52} color={GREY} start={wf(s, 0, 'from one')}>each from 1 to 4, any order</Label>

      <RowName y={RY[0]} start={wf(s, 1, 'three fours')}>three 4s</RowName>
      <Pat v="444" x={PX[0]} y={RY[0]} at={wf(s, 1, 'three fours')} />
      <Eq x={720} y={RY[0]} size={68} parts={[['= 12', wf(s, 1, 'twelve')]]} />
      <Label x={940} y={RY[0] + 12} size={56} color={RED} start={wf(s, 1, 'too many')}>too many</Label>
      <Cross x={1300} y={RY[0] + 46} start={wf(s, 1, 'too many')} />

      <RowName y={RY[1]} start={wf(s, 2, 'two fours')}>two 4s</RowName>
      <Pat v="4411" x={PX[0]} y={RY[1]} at={[wf(s, 2, 'two fours'), wf(s, 2, 'fours'), wf(s, 2, 'one'), wf(s, 2, 'one', 1)]} />
      <Label x={1340} y={RY[1] + 14} start={wf(s, 2, 'eight')}>4 + 4 = 8</Label>
      <Label x={1600} y={RY[1] + 14} color={VIO} start={wf(s, 2, 'two points')}>2 left</Label>

      <RowName y={RY[2]} start={wf(s, 3, 'one four')}>one 4</RowName>
      <Pat v="4321" x={PX[0]} y={RY[2]} at={[wf(s, 3, 'one four'), ...sq(s, 3, 'three two one', that)]} />
      <Pat v="4222" x={PX[1]} y={RY[2]} at={[orr, ...sq(s, 3, 'two two two', orr)]} />
      <Label x={1340} y={RY[2] - 12} start={wf(s, 3, 'at most')}>others: at most 3,</Label>
      <Label x={1340} y={RY[2] + 48} start={wf(s, 3, 'add to six')}>adding to 6</Label>

      <RowName y={RY[3]} start={wf(s, 4, 'no fours')}>no 4s</RowName>
      {range(4).map((i) => (
        <React.Fragment key={i}>
          <Tile x={PX[0] + i * 104} y={RY[3]} start={four3 + 3 * i} seq={i === 3 ? [['3', -99], ['1', one5]] : [['3', -99]]} />
          <Tile x={PX[1] + i * 104} y={RY[3]} start={diff} seq={i > 1 ? [['3', -99], ['2', twos[i - 2]]] : [['3', -99]]} />
        </React.Fragment>
      ))}
      <Label x={1340} y={RY[3] - 12} start={wf(s, 4, 'twelve')}>four 3s = 12</Label>
      <Label x={1340} y={RY[3] + 48} color={RED} start={wf(s, 4, 'take off')}>take off 2</Label>
      <Label x={PX[0] + 3 * 104 + 46} y={RY[3] + 104} center color={RED} start={wf(s, 5, 'same three')}>−2</Label>
      <Label x={PX[1] + 2 * 104 + 46} y={RY[3] + 104} center color={RED} start={diff + 10}>−1</Label>
      <Label x={PX[1] + 3 * 104 + 46} y={RY[3] + 104} center color={RED} start={diff + 16}>−1</Label>
    </>
  );
};

// ---------- solution 1: the orders ----------
const ROWS = ['4411', '3322', '4222', '3331', '4321'];
const WAYS = ['6', '6', '4', '4', '24'];
const OY = (k: number) => 225 + k * 122;
const X0 = 860; // the working panel

const SolOrders: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const l = (i: number) => L(s, i);
  const eachT = wf(s, 4, 'four ways');
  const wayT = [wf(s, 1, 'six ways'), wf(s, 3, 'six more'), eachT, eachT + 6, wf(s, 5, 'twenty-four')];
  const active = [[l(1), l(3)], [l(3), l(4)], [wf(s, 4, 'four two'), l(5)], [wf(s, 4, 'three three'), l(5)], [l(5), l(6)]];
  const pick = wf(s, 1, 'pick two');
  const v411 = sq(s, 1, 'fours', pick)[0];
  const t33 = sq(s, 3, 'three three two two');
  const fact = sq(s, 5, 'four three two one', wf(s, 5, 'different'));
  const times = sq(s, 5, 'times times times');
  const sum = sq(s, 6, 'six six four four twenty-four');
  const ans = l(7);
  const end = lineEnd(s, 7);
  const go = wf(s, 4, 'go in');
  const sameRun = sq(s, 1, 'four times three over two six', wf(s, 1, 'four times'));
  const hist: [string, number][][] = [0, 1, 2, 3].map((i) => [['?', -99], [i < 2 ? '4' : '1', i < 2 ? v411 + 8 * i : v411 + 26], [i < 2 ? '3' : '2', t33[i]]]);
  return (
    <>
      <Label x={60} y={140} size={56} color={GREY} start={wf(s, 0, 'five patterns')}>5 patterns</Label>
      <Label x={540} y={140} size={56} color={GREY} start={wf(s, 0, 'orders')}>orders</Label>
      {ROWS.map((r, k) => {
        const on = f >= active[k][0] && f < active[k][1];
        return (
          <React.Fragment key={r}>
            {on && <div style={{ position: 'absolute', left: 42, top: OY(k) - 12, width: 740, height: 116, borderRadius: 24, background: C.violetSoft, opacity: ease(f, active[k][0], 8) }} />}
            <Pat v={r} x={60} y={OY(k)} at={3 * k} ring={k === 2 ? { 0: wf(s, 4, 'stands alone') } : k === 3 ? { 3: wf(s, 4, 'stands alone') } : {}} />
            <Label x={540} y={OY(k) + 10} size={58} color={OK} start={wayT[k]}>{WAYS[k]} ways</Label>
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: 810, top: 150, width: 4, height: 680, background: C.line }} />

      <Win from={l(1)} to={l(4)}>
        <Strip x={X0 + 120} y={150} s={130} gap={50} vals={hist} />
        <Eq x={X0 + 100} y={385} size={96} lastColor={OK} parts={[['4', sameRun[0]], [T`\times`, sameRun[1]], ['3', sameRun[2]], [T`\div\;2`, sameRun[3]], ['= 6', sameRun[5]]]} />
        <Win to={l(2)}>
          <Label x={X0 + 40} y={580} color={VIO} start={wf(s, 1, 'four questions')}>first 4: choose from 4 questions</Label>
          <Label x={X0 + 40} y={660} color={VIO} start={wf(s, 1, 'three')}>second 4: 3 questions are left</Label>
        </Win>
        <Win from={l(2)}>
          <Label x={X0 + 40} y={580} size={60} color={VIO} start={wf(s, 2, 'question one')}>Q1, then Q2</Label>
          <Label x={X0 + 480} y={580} size={60} color={OK} start={wf(s, 2, 'same')}>=</Label>
          <Label x={X0 + 590} y={580} size={60} color={VIO} start={wf(s, 2, 'two then one')}>Q2, then Q1</Label>
          <Label x={X0 + 40} y={690} size={60} color={OK} start={wf(s, 2, 'two then one') + 20}>same quiz, so divide by 2</Label>
        </Win>
      </Win>

      <Win from={l(4)} to={l(5)}>
        {['4222', '3331'].map((r, c) => {
          const lone = c ? '1' : '4';
          const rest = c ? '3' : '2';
          const x = X0 + 20 + c * 530;
          return (
            <React.Fragment key={r}>
              {range(4).map((i) => {
                const place = c ? 3 - i : i;
                return <Pat key={i} v={range(4).map((j) => (j === place ? lone : rest)).join('')} x={x} y={230 + i * 122} at={i ? go + 14 * i : wf(s, 4, c ? 'three three' : 'four two')} ring={{ [place]: wf(s, 4, 'stands alone') }} />;
              })}
              <Label x={x + 202} y={730} center size={64} color={OK} start={wf(s, 4, 'four places')}>4 places</Label>
            </React.Fragment>
          );
        })}
      </Win>

      <Win from={l(5)} to={l(6)}>
        <Label x={X0 + 500} y={165} center size={60} color={VIO} start={wf(s, 5, 'different')}>4, 3, 2, 1: all different</Label>
        {range(4).map((i) => (
          <React.Fragment key={i}>
            <Box x={X0 + 20 + i * 250} y={275} w={225} h={270} color={VIO} start={fact[i]} />
            <Label x={X0 + 132 + i * 250} y={292} center color={GREY} start={fact[i]}>Q{i + 1}</Label>
            <Label x={X0 + 132 + i * 250} y={345} center size={96} start={fact[i]}>{4 - i}</Label>
            <Label x={X0 + 132 + i * 250} y={465} center size={48} color={GREY} start={fact[i]}>{i ? 'left' : 'choices'}</Label>
          </React.Fragment>
        ))}
        <Eq x={X0 + 60} y={620} size={100} lastColor={OK} parts={[['4', fact[0]], [T`\times`, times[0]], ['3', fact[1]], [T`\times`, times[1]], ['2', fact[2]], [T`\times`, times[2]], ['1', fact[3]], ['= 24', wayT[4]]]} />
      </Win>

      <Win from={l(6)}>
        <Eq x={X0} y={185} size={88} parts={[['6', sum[0]], ['+\\,6', sum[1]], ['+\\,4', sum[2]], ['+\\,4', sum[3]], ['+\\,24', sum[4]]]} />
        <Eq x={X0} y={330} size={130} color={OK} parts={[['=\\,?', wf(s, 6, 'that'), ans], ['= 44', ans]]} />
        <ChoiceRow x={X0} y={735} size={52} start={ans} hiAt={end} />
        <Confetti x={1560} y={540} start={end} seed={7} />
        <Answer x={1560} y={540} value="C" start={end} chime={CHIME} />
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const LX = 330; // first spot of the nine
const LP = 150;
const LINE = 'oo|o|ooo|';
const PERMS = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'];

const Sol2: SceneComponent = ({ scene }) => {
  const s = scene;
  const l = (i: number) => L(s, i);
  const bx = (i: number) => 420 + i * 290; // the four question boxes
  const boxes = (
    <>
      {range(4).map((i) => (
        <React.Fragment key={i}>
          <Label x={bx(i) + 115} y={150} center size={56} color={GREY}>Q{i + 1}</Label>
          <Box x={bx(i)} y={225} w={230} h={210} color="#b9c0cf" />
        </React.Fragment>
      ))}
    </>
  );
  const mul = sq(s, 2, 'nine times eight times seven five', wf(s, 2, 'nine times'));
  const shares = wf(s, 1, 'cut the');
  const pick5 = wf(s, 5, 'pick three');
  const give = wf(s, 4, 'four extra');
  // Each picture runs on into the next line, so its last result stays up for 2 s.
  const c1 = wf(s, 1, 'for a');
  const c3 = wf(s, 3, 'six orders');
  const c4 = wf(s, 4, 'cases');
  const c5 = wf(s, 5, 'and three');
  const c6 = wf(s, 6, 'go over');
  const c7 = wf(s, 7, 'when the');
  return (
    <>
      <Win to={c1}>
        {boxes}
        {range(4).map((i) => <Dot key={i} x={bx(i) + 115} y={330} start={wf(s, 0, 'one point') + 5 * i} />)}
        {range(6).map((i) => <Dot key={i} x={620 + i * 90} y={570} r={32} start={wf(s, 0, 'six points') + 3 * i} />)}
        <Label x={1160} y={535} size={60} color={VIO} start={wf(s, 0, 'left')}>6 left</Label>
        <Label x={960} y={690} center size={68} start={wf(s, 0, 'at most')}>at most 3 more for each question</Label>
      </Win>

      <Win from={c1} to={c4}>
        <Label x={960} y={135} center size={56} color={GREY} start={c1} end={l(2)}>no limit for now</Label>
        <Shares seq={LINE} x={LX} y={300} pitch={LP} dotsAt={wf(s, 1, 'six points')} barsAt={wf(s, 1, 'three dividers')} />
        <Win to={l(2)}>
          {/* centres of the four shares: 2, 1, 3 and 0 points */}
          {[[0.5, 2], [3, 1], [6, 3], [9, 0]].map(([p, n], i) => (
            <React.Fragment key={i}>
              <Label x={LX + p * LP} y={410} center size={56} color={GREY} start={shares + 5 * i}>Q{i + 1}</Label>
              <Label x={LX + p * LP} y={485} center size={72} color={VIO} start={shares + 5 * i}>+{n}</Label>
            </React.Fragment>
          ))}
          <Label x={960} y={660} center size={60} start={shares + 10}>one share for each question</Label>
        </Win>
        <Win from={l(2)}>
          {range(9).map((i) => <Label key={i} x={LX + i * LP} y={390} center size={56} color={LINE[i] === '|' ? GRN : GREY} start={wf(s, 2, 'nine spots') + 3 * i}>{i + 1}</Label>)}
        </Win>
        <Win from={l(2)} to={c3}>
          <Label x={960} y={500} center size={60} color={GRN} start={wf(s, 2, 'pick three')}>9 spots, pick 3 for the dividers</Label>
          <Eq x={560} y={630} size={104} parts={[['9', mul[0]], [T`\times`, mul[1]], ['8', mul[2]], [T`\times`, mul[3]], ['7', mul[4]], ['= 504', mul[5]]]} />
        </Win>
        <Win from={c3}>
          <Label x={960} y={490} center size={56} color={GREY} start={c3}>6 orders of dividers a, b, c: same quiz</Label>
          {PERMS.map((p, i) => <Label key={p} x={450 + i * 204} y={575} center size={60} color={GRN} start={c3 + 5 * i}>{p}</Label>)}
          <Eq x={620} y={668} size={104} lastColor={OK} parts={[['504', wf(s, 3, 'five hundred')], [T`\div\;6`, wf(s, 3, 'six', 1)], ['= 84', wf(s, 3, 'eighty-four')]]} />
        </Win>
      </Win>

      <Win from={c4} to={c5}>
        {boxes}
        <Label x={60} y={300} size={64} color={OK}>84 so far</Label>
        {range(4).map((i) => <Dot key={i} x={bx(i) + 115} y={i ? 330 : 395} />)}
        {range(4).map((i) => <Dot key={i} x={bx(0) + 70 + 90 * (i % 2)} y={270 + 62 * Math.floor(i / 2)} color={RED} start={give + 6 * i} />)}
        <Label x={bx(0) + 115} y={450} center size={60} color={RED} start={give + 30}>1 + 4 = 5: over!</Label>
        {range(2).map((i) => <Dot key={i} x={860 + i * 90} y={620} r={32} start={wf(s, 4, 'two') + 4 * i} />)}
        <Label x={1020} y={585} size={60} color={VIO} start={wf(s, 4, 'two')}>only 2 left to share</Label>
      </Win>

      <Win from={c5} to={c6}>
        <Shares seq="o|o||" x={660} y={225} pitch={LP} dotsAt={c5} barsAt={wf(s, 5, 'three dividers')} />
        {range(5).map((i) => <Label key={i} x={660 + i * LP} y={300} center size={56} color={GREY} start={wf(s, 5, 'five spots') + 3 * i}>{i + 1}</Label>)}
        <Eq x={560} y={420} size={96} lastColor={OK} parts={[[T`5 \times 4 \times 3 \div 6`, pick5], ['= 10', wf(s, 5, 'ten ways')]]} />
        <Label x={1510} y={450} size={60} color={GREY} start={wf(s, 5, 'ten ways')}>ways</Label>
        <Eq x={560} y={600} size={96} lastColor={RED} parts={[[T`4 \times 10`, wf(s, 5, 'four questions')], ['= 40', wf(s, 5, 'forty')]]} />
        <Label x={1165} y={628} size={60} color={RED} start={wf(s, 5, 'remove')}>to remove</Label>
      </Win>

      <Win from={c6} to={c7}>
        <Label x={960} y={135} center size={60} color={GREY}>84 so far, 40 to remove</Label>
        <Label x={960} y={245} center size={64} start={c6}>Two questions both over?</Label>
        <Eq x={600} y={335} size={92} lastColor={RED} parts={[['4 + 4 = 8', wf(s, 6, 'eight extra')], ['> 6', wf(s, 6, 'points')]]} />
        <Cross x={1320} y={390} start={wf(s, 6, 'points') + 10} size={76} />
        <Eq x={526} y={510} size={130} lastColor={OK} parts={[['84', wf(s, 6, 'eighty-four')], [T`-\;40`, wf(s, 6, 'minus')], ['= 44', wf(s, 6, 'forty-four')]]} />
        <Label x={960} y={720} center chip size={60} color={OK} start={wf(s, 6, 'same')}>same answer: C</Label>
      </Win>

      <Win from={c7}>
        <Box x={260} y={260} w={1400} h={380} color={VIO} />
        <Label x={960} y={320} center size={76} color={VIO} start={c7}>Too many patterns to list?</Label>
        <Label x={960} y={480} center size={76} start={wf(s, 7, 'patterns')}>Share, then remove.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 890, height: 330 }}>
      <Box x={0} y={0} w={890} h={330} start={start} color={RED} />
      <Label x={36} y={18} size={76} color={RED} start={start}>{head}</Label>
      <Cross x={315} y={66} start={start + 12} />
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const s = scene;
  const five = wf(s, 0, 'five');
  return (
    <>
      <Trap x={60} y={140} start={L(s, 0)} head="E · 84">
        <Label x={36} y={130} size={56} start={wf(s, 0, 'forgets')}>forgets the top limit of 4</Label>
        <Pat v="5311" x={36} y={217} at={five} />
        <Label x={480} y={230} size={56} color={RED} start={five + 8}>5 is over 4</Label>
      </Trap>
      <Trap x={970} y={140} start={L(s, 1)} head="D · 68">
        <Eq x={400} y={16} size={64} parts={[[T`84 - 4 \times 4`, wf(s, 1, 'only four')]]} />
        <Label x={36} y={130} size={56} start={wf(s, 1, 'only four')}>4 cases each, not 10</Label>
        {range(2).map((i) => <Dot key={i} x={80 + i * 58} y={262} start={wf(s, 1, 'last two')} />)}
        <Label x={200} y={228} size={56} color={RED} start={wf(s, 1, 'together')}>2 points can split up</Label>
      </Trap>
      <Trap x={60} y={484} start={L(s, 2)} head="B · 40">
        <Eq x={400} y={16} size={64} parts={[['44 - 4', wf(s, 2, 'missed')]]} />
        <Label x={36} y={130} size={56} start={wf(s, 2, 'missed')}>misses a 4-order pattern</Label>
        <Pat v="4222" x={36} y={217} at={wf(s, 2, 'four two')} />
        <Label x={480} y={230} size={56} color={RED} start={wf(s, 2, 'four two') + 12}>4 ways</Label>
      </Trap>
      <Trap x={970} y={484} start={L(s, 3)} head="A · 20">
        <Eq x={400} y={16} size={64} parts={[['44 - 24', wf(s, 3, 'twenty-four')]]} />
        <Label x={36} y={130} size={56} start={wf(s, 3, 'missed')}>misses this pattern</Label>
        <Pat v="4321" x={36} y={217} at={sq(s, 3, 'four three two one', wf(s, 3, 'missed'))} />
        <Label x={480} y={230} size={56} color={RED} start={wf(s, 3, 'twenty-four')}>24 ways</Label>
      </Trap>
    </>
  );
};

// ---------- your turn ----------
const VText: React.FC<{ on?: number[] }> = ({ on = [INF, INF, INF, INF] }) => (
  <>A quiz has <Mark on={on[0]}>3 questions</Mark> worth <Mark on={on[1]}>8 points in total</Mark>. Each question is worth a whole number of points <Mark on={on[2]}>from 1 to 4</Mark>. <Mark on={on[3]}>In how many ways can the points be set?</Mark></>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard sz={56}><VText on={[wf(scene, 0, 'three questions'), wf(scene, 0, 'eight points'), wf(scene, 1, 'one to four'), wf(scene, 1, 'in how many')]} /></QCard>
    <Sheet x={1320} y={145} n={3} total={8} pulse={wf(scene, 1, 'points be set')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard sz={54}><VText /></QCard>
    <Strip x={100} y={580} n={3} s={130} />
    <Label x={630} y={675} size={68}>= 8 points</Label>
    <Countdown scene={scene} seconds={5} x={1580} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const s = scene;
  const Y = [165, 335, 505];
  const three3 = wf(s, 2, 'three threes');
  const last = wf(s, 2, 'two');
  const pair = wf(s, 3, 'three orders');
  const add = wf(s, 3, 'add');
  const twelve = wf(s, 4, 'twelve');
  const end = lineEnd(s, 4);
  return (
    <>
      <RowName y={Y[0]} start={wf(s, 0, 'two fours')}>two 4s</RowName>
      <Pat v="44" x={360} y={Y[0]} s={100} at={wf(s, 0, 'two fours')} />
      <Eq x={730} y={Y[0] + 2} size={68} parts={[['4 + 4 = 8', wf(s, 0, 'eight')]]} />
      <Tile x={584} y={Y[0]} s={100} seq={[['0', -99]]} start={wf(s, 0, 'nothing')} color="#b9c0cf" />
      <Cross x={684} y={Y[0]} start={wf(s, 0, 'nothing') + 8} />
      <Label x={1130} y={Y[0] + 20} size={56} color={RED} start={wf(s, 0, 'nothing')}>nothing left for Q3</Label>

      <RowName y={Y[1]} start={wf(s, 1, 'one four')}>one 4</RowName>
      <Pat v="431" x={360} y={Y[1]} s={100} at={[wf(s, 1, 'one four'), ...sq(s, 1, 'three one', wf(s, 1, 'three'))]} />
      <Pat v="422" x={1080} y={Y[1]} s={100} at={[wf(s, 1, 'or'), ...sq(s, 1, 'two two', wf(s, 1, 'or'))]} />
      <Label x={730} y={Y[1] + 16} size={56} color={OK} start={wf(s, 3, 'six orders')}>6 orders</Label>
      <Label x={730} y={Y[1] + 80} size={48} color={GREY} start={wf(s, 3, 'six orders')}>3 × 2 × 1</Label>
      <Label x={1450} y={Y[1] + 16} size={56} color={OK} start={pair}>3 orders</Label>
      <Label x={1450} y={Y[1] + 80} size={48} color={GREY} start={pair}>the 4: 3 places</Label>

      <RowName y={Y[2]} start={wf(s, 2, 'no fours')}>no 4s</RowName>
      {range(3).map((i) => <Tile key={i} x={360 + i * 112} y={Y[2]} s={100} start={three3 + 4 * i} seq={i === 2 ? [['3', -99], ['2', last]] : [['3', -99]]} />)}
      <Label x={360 + 224 + 50} y={Y[2] + 108} center color={RED} start={wf(s, 2, 'take one off')} end={add}>−1</Label>
      <Label x={730} y={Y[2] + 16} size={56} start={wf(s, 2, 'nine')} end={L(s, 3)}>3 + 3 + 3 = 9, one too many</Label>
      <Label x={730} y={Y[2] + 16} size={56} color={OK} start={pair + 6}>3 orders</Label>
      <Label x={730} y={Y[2] + 80} size={48} color={GREY} start={pair + 6}>the 2: 3 places</Label>

      <Eq x={360} y={665} size={110} lastColor={OK} parts={[['6 + 3 + 3', add], ['=\\,?', add + 10, twelve], ['= 12', twelve]]} />
      <Confetti x={1640} y={690} start={end} seed={11} />
      <Answer x={1640} y={690} value="12" start={end} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Box x={160} y={160} w={1600} h={310} color={VIO} />
      <Label x={960} y={200} center size={76} color={VIO} start={wf(s, 0, 'list the patterns')}>1. List the patterns in order</Label>
      <Label x={960} y={335} center size={76} start={wf(s, 0, 'count the orders')}>2. Count the orders of each</Label>
      <Box x={160} y={510} w={1600} h={310} color={GRN} start={L(s, 1)} />
      <Label x={960} y={550} center size={72} color={GRN} start={wf(s, 1, 'share')}>Or share the points freely,</Label>
      <Label x={960} y={680} center size={72} start={wf(s, 1, 'remove')}>then remove the cases over the limit</Label>
      <SignOff start={L(s, 2)} text="Full points for sticking with it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-list': SolList, 'sol1-orders': SolOrders, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the empty quiz sheet. No filled boxes, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fill the', <span key="p" style={{ color: RED }}>Boxes!</span>]}>
    <div style={{ position: 'relative', width: 500, height: 664 }}><Sheet x={0} y={0} n={4} total={10} /></div>
  </ThumbFrame>
);
