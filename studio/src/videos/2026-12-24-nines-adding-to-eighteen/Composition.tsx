import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  AMB, Big, Card, Chime, ChoiceRow, DT, ERR, Fx, GB, GREY, GRN, OK, Rw, SLUG, Strike, TICK, VIO,
} from './parts';
import WORDS from './words.json';

export { SLUG };

const INF = 1e9;
const T = String.raw;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);
const tc = (col: string, s: string | number) => T`\textcolor{${col}}{${s}}`;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). A missing phrase throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const W_ = (s: Scene) => (i: number, phrase: string, skip = 0, nth = 0) => wf(s, i, phrase, skip, nth);
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string, number, number?];
/** Tex parts on one baseline, each fading in at its own frame (and out at an optional third). */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; c?: boolean; color?: string; rel?: boolean }> = ({ x, y, parts, size = 60, c, color = C.ink, rel }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1) return null;
  return (
    <div style={{ position: rel ? 'relative' : 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: rel ? undefined : `translate(${c ? '-50%' : '0'}, -50%)` }}>
      {parts.map(([t, s, e], i) => (
        <span key={i} style={{ display: e !== undefined && f >= e + 8 ? 'none' : 'inline-block', opacity: ease(f, s, 8) * (e === undefined ? 1 : 1 - ease(f, e, 8)), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

/** A group shown from `from` to `to` (fade in and out). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  const o = (from < 0 ? 1 : ease(f, from, 10)) * (1 - ease(f, to - 8, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; c?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, c = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${c ? '-50%' : '0'}, -50%) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A number such as 189: hundreds digit violet, the rest ink. */
const Num: React.FC<{ n: string; x: number; y: number; start: number; end?: number; size?: number; color?: string; strike?: number }> = ({ n, x, y, start, end = INF, size = 60, color = C.ink, strike }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ color: VIO }}>{n[0]}</span>
      <span style={{ color }}>{n.slice(1)}</span>
      {s > 0 && <span style={{ position: 'absolute', left: -8, top: '52%', height: 6, width: `calc(${s * 100}% + ${s * 16}px)`, background: ERR, borderRadius: 3 }} />}
    </div>
  );
};

// ---------- the question card and figure ----------
const Prompt: React.FC<{ a?: number; b?: number; c?: number; three?: boolean }> = ({ a = INF, b = INF, c = INF, three }) => (
  <>
    How many <Mark on={a}>three-digit</Mark> <Mark on={b}>multiples of {three ? 3 : 9}</Mark>
    <br />
    have a digit sum of <Mark on={c}>exactly {three ? 21 : 18}</Mark>?
  </>
);

const QCard: React.FC<{ start?: number; marks?: { a?: number; b?: number; c?: number }; three?: boolean; y?: number }> = ({ start = -99, marks = {}, three, y = 140 }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 54, fontWeight: 600, lineHeight: 1.3 }}>
    <Prompt {...marks} three={three} />
  </Card>
);

/** Three empty tiles (hundreds digit violet) with the two facts about the number. */
const FigQ: React.FC<{ cx: number; y: number; three?: boolean; start?: number; end?: number }> = ({ cx, y, three, start = -99, end }) => (
  <>
    {[0, 1, 2].map((i) => (
      <DT key={i} x={cx + (i - 1) * 174} y={y} w={140} h={150} size={90} t="?" color={i === 0 ? VIO : GB} border={i === 0 ? VIO : GB} dashed o={0.75} start={start} end={end} />
    ))}
    <Rw x={cx} y={y + 130} c gap={20}>
      <Fx start={start} end={end}>
        <span style={{ background: GB, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 50, fontWeight: 800 }}>multiple of {three ? 3 : 9}</span>
      </Fx>
      <Fx start={start} end={end}>
        <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 50, fontWeight: 800 }}>digit sum {three ? 21 : 18}</span>
      </Fx>
    </Rw>
  </>
);

/** The three bins of multiples of 9, sorted by digit sum. `cnt[i]` = [text, frame]; the 18 bin is green. */
const Bins: React.FC<{ y: number; cnt?: ([string, number] | null)[]; start?: number; starts?: number[]; glow?: number; h?: number }> = ({ y, cnt = [null, null, null], start = -99, starts, glow, h = 116 }) => {
  const f = useCurrentFrame();
  const defs: [string, string, number][] = [['sum 9', GB, 380], ['sum 18', GRN, 960], ['sum 27', GB, 1540]];
  return (
    <>
      {defs.map(([lab, col, cx], i) => {
        const c = cnt[i];
        const on = c && f >= c[1];
        const g = i === 1 && glow !== undefined && f >= glow;
        return (
          <div key={lab} style={{ position: 'absolute', left: cx - 260, top: y - h / 2, width: 520, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', opacity: ease(f, starts ? starts[i] : start, 12), boxShadow: g ? `0 0 0 8px rgba(12,194,129,0.30), 0 6px 20px rgba(30,40,80,0.10)` : '0 6px 20px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: 56, fontWeight: 800, color: col }}>{lab}</span>
            <span style={{ fontSize: 76, fontWeight: 900, color: on ? col : '#c4cad6', transform: on ? `scale(${Math.min(1.12, pop(f, c![1]))})` : undefined }}>{on ? c![0] : '?'}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = W_(scene);
  const ds = ['8', '9', '1'];
  return (
    <Bg>
      {ds.map((d, i) => (
        <DT key={i} x={960 + (i - 1) * 260} y={380} w={210} h={250} size={160} t={d} color={i === 0 ? VIO : C.ink} start={-99} />
      ))}
      <Eq x={960} y={640} c size={72} parts={[[T`891 = 9 \times 99`, w(0, 'nine divides')]]} />
      <Eq x={960} y={770} c size={72} parts={[['8', w(0, 'its digits')], ['+\\, 9', w(0, 'digits add', 1)], ['+\\, 1', w(0, 'add to', 1)], [T`= ${tc(GRN, 18)}`, w(0, 'eighteen')]]} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = W_(scene);
  return (
    <Bg>
      <QCard marks={{ a: w(2, 'three digit'), b: w(2, 'multiples of nine'), c: w(2, 'exactly eighteen') }} />
      <ChoiceRow cx={960} y={350} size={52} pulse={[w(3, 'forty five'), w(3, 'fifty two'), w(3, 'fifty four'), w(3, 'fifty five'), w(3, 'one hundred')]} />
      <FigQ cx={960} y={600} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = W_(scene);
  return (
    <Bg>
      <QCard />
      <ChoiceRow cx={960} y={350} size={52} />
      <FigQ cx={960} y={600} end={l(0, 0.03)} />
      <Win from={l(0, 0.02)} to={l(1, 0)}>
        {['8', '9', '1'].map((d, i) => (
          <DT key={i} x={960 + (i - 1) * 174} y={600} w={140} h={150} size={96} t={d} color={i === 0 ? VIO : C.ink} start={[w(0, 'eight'), w(0, 'nine'), w(0, 'one')][i]} />
        ))}
        <Eq x={960} y={760} c size={64} parts={[['8', w(0, 'eight')], ['+\\, 9', w(0, 'nine')], ['+\\, 1', w(0, 'one')], [T`= ${tc(GRN, 18)}`, w(0, 'eighteen')]]} />
        <Pill x={1530} y={760} start={w(0, 'so eight')} color={OK} size={52}>✓</Pill>
      </Win>
      <Win from={l(1, 0)}>
        {['1', '0', '8'].map((d, i) => (
          <DT key={i} x={960 + (i - 1) * 174} y={600} w={140} h={150} size={96} t={d} color={i === 0 ? VIO : C.ink} start={-99} />
        ))}
        <Eq x={960} y={760} c size={64} parts={[['1', w(1, 'digits add')], ['+\\, 0', w(1, 'add to')], ['+\\, 8', w(1, 'add to', 1)], [T`= ${tc(ERR, 9)}`, w(1, 'only nine', 1)]]} />
        <Pill x={1530} y={760} start={w(1, 'out')} color={ERR} size={52}>✗</Pill>
      </Win>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard start={0} />
    <ChoiceRow cx={700} y={350} size={52} starts={4} />
    <FigQ cx={620} y={600} start={4} />
    <Countdown scene={scene} seconds={5} x={1540} y={590} tick={TICK} />
  </Bg>
);

// ---------- solution 1: how many multiples ----------
const Sol1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = W_(scene);
  const dimAt = w(2, 'nine up to');
  const chips: [string, number, boolean][] = [['9', w(0, 'first'), true], ['18', w(0, 'first') + 6, true], ['27', w(0, 'first') + 12, true], ['…', w(0, 'first') + 18, true], ['99', w(0, 'first') + 24, true], ['108', w(0, 'first') + 30, false], ['…', w(0, 'first') + 36, false], ['999', w(1, 'ninety nine', 0), false]];
  return (
    <Bg>
      <Rw x={960} y={290} c gap={20}>
        {chips.map(([t, s, short], i) => {
          const dim = short && f >= dimAt ? ease(f, dimAt, 12) : 0;
          return (
            <span key={i} style={{ opacity: ease(f, s, 10) * (1 - 0.65 * dim), transform: `translateY(${(1 - ease(f, s, 12)) * 14}px)` }}>
              <span style={{ display: 'inline-block', minWidth: 120, textAlign: 'center', background: '#fff', border: `5px solid ${short ? (dim > 0.5 ? GREY : GB) : t === '999' ? AMB : GB}`, borderRadius: 20, padding: '4px 20px', fontSize: 60, fontWeight: 900, color: t === '999' ? AMB : short && dim > 0.5 ? GREY : C.ink }}>{t}</span>
            </span>
          );
        })}
      </Rw>
      <Eq x={420} y={520} size={72} parts={[[T`9 \times 111`, w(1, 'one hundred eleven')], [T`= ${tc(AMB, 999)}`, w(1, 'ninety nine')]]} />
      <Pill x={1480} y={520} start={w(1, 'one hundred eleven', 0, 1)} color={VIO} size={52}>111 multiples</Pill>
      <Eq x={960} y={700} c size={72} parts={[['111', l(2, 0)], [T`- \, 11`, w(2, 'eleven')], [T`= 100`, w(2, 'one hundred')]]} />
    </Bg>
  );
};

const Sol1Sums: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = W_(scene);
  return (
    <Bg>
      <Win to={l(1, 0)}>
        <Lab x={420} y={330} start={w(0, 'a number')} color={C.ink}>number: multiple of 9</Lab>
        <Lab x={960} y={330} start={w(0, 'exactly when')} color={GRN} size={120}>↔</Lab>
        <Lab x={1500} y={330} start={w(0, 'digit sum')} color={C.ink}>digit sum: multiple of 9</Lab>
      </Win>
      <Win from={l(1, 0)} to={l(2, 0)}>
        <Eq x={960} y={340} c size={72} parts={[['9', w(1, 'three digits')], ['+\\, 9', w(1, 'add to')], ['+\\, 9', w(1, 'at most')], [T`= 27`, w(1, 'twenty seven')]]} />
      </Win>
      <Win from={l(2, 0)}>
        <Eq x={960} y={340} c size={64} parts={[[T`\text{sum } 18 = 100`, l(2, 0)], [T`- \, (\text{sum } 9)`, w(2, 'sum nine', 1)], [T`- \, (\text{sum } 27)`, w(2, 'twenty seven')]]} />
      </Win>
      <Bins y={640} starts={[w(1, 'is nine', 1), w(1, 'eighteen'), w(1, 'twenty seven', 0, 1)]} />
    </Bg>
  );
};

const Sol1Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = W_(scene);
  const ways = [9, 8, 7, 6, 5, 4, 3, 2, 1];
  const chipAt: number[] = [l(3, 0), w(3, 'eight ways'), w(3, 'seven ways'), ...[0, 1, 2, 3, 4].map((k) => w(3, 'and so on') + 4 * k), w(4, 'one way')];
  const slot = (cx: number, y: number, t: string, col: string, start: number, end?: number) => (
    <DT x={cx} y={y} w={120} h={130} size={84} t={t} color={col} border={t === '_' ? '#c4cad6' : undefined} dashed={t === '_'} start={start} end={end} />
  );
  return (
    <Bg>
      {/* 0: 999 */}
      <Win to={l(1, 0)}>
        {[0, 1, 2].map((i) => <DT key={i} x={760 + i * 200} y={290} w={150} h={170} size={110} t="9" color={GB} start={w(0, 'three nines') + 6 * i} />)}
        <Big x={960} y={500} s="999" start={w(0, 'ninety nine')} size={96} />
      </Win>
      {/* 1-3: slots */}
      <Win from={l(1, 0)} to={l(4, 0)}>
        {slot(800, 250, '1', VIO, w(1, 'digit is one', 2), l(3, 0))}
        {slot(800, 250, '2', VIO, w(3, 'is two', 1))}
        {[0, 1].map((i) => <span key={i}>{slot(960 + i * 160, 250, '_', GB, w(1, 'hundreds digit'))}</span>)}
        <Eq x={730} y={400} size={72} parts={[[T`\square + \square`, w(1, 'two digits'), l(3, 0)], [T`= 8`, w(1, 'eight'), l(3, 0)], [T`\square + \square`, w(3, 'others add'), INF], [T`= 7`, w(3, 'to seven', 1)]]} />
      </Win>
      {/* 2: pairs */}
      <Win from={l(2, 0)} to={l(3, 0)}>
        {Array.from({ length: 9 }, (_, k) => {
          const x = 960 + (k - 4) * 150;
          const tens = w(2, 'zero up to') + Math.round(k * 3.4);
          const ones = w(2, 'ones digit') + 6 + k * 2;
          return (
            <div key={k} style={{ position: 'absolute', left: x - 62, top: 530 - 42, width: 124, height: 84, boxSizing: 'border-box', background: '#fff', border: `4px solid ${GB}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, tens, 8) }}>
              <span>{k}</span>
              <span style={{ marginLeft: 20, color: f >= ones ? GB : '#c4cad6' }}>{f >= ones ? 8 - k : '_'}</span>
            </div>
          );
        })}
        <Pill x={960} y={640} start={w(2, 'nine ways')} color={VIO} size={52}>9 ways</Pill>
      </Win>
      {/* 3-5: rows by hundreds digit */}
      <Win from={l(3, 0)}>
        {ways.map((n, k) => {
          const s = chipAt[k];
          const x = 120 + 190 * k + 80;
          return (
            <div key={k} style={{ position: 'absolute', left: x - 87, top: 530 - 42, width: 174, height: 84, boxSizing: 'border-box', background: '#fff', border: `4px solid ${VIO}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>
              <span style={{ color: VIO }}>{k + 1}</span>
              <span style={{ margin: '0 5px', color: C.muted }}>→</span>
              <span>{n}</span>
            </div>
          );
        })}
      </Win>
      <Win from={l(4, 0)} to={l(5, 0)}>
        {slot(760, 250, '9', VIO, w(4, 'is nine', 1))}
        {slot(920, 250, '0', GB, w(4, 'nine hundred', 1))}
        {slot(1080, 250, '0', GB, w(4, 'nine hundred', 1))}
        <Pill x={960} y={400} start={w(4, 'one way')} color={VIO} size={52}>1 way</Pill>
      </Win>
      <Win from={l(5, 0)}>
        <Eq x={960} y={290} c size={72} parts={[['9', l(5, 0)], ['+\\, 8', w(5, 'eight')], ['+\\, 7', w(5, 'seven')], [T`+ \, \dots`, w(5, 'all the way')], ['+\\, 1', w(5, 'down to', 2)], [T`= ${tc(GB, 45)}`, w(5, 'forty five')]]} />
      </Win>
      <Bins y={760} h={110} start={l(0, 0.3)} cnt={[['45', w(5, 'forty five')], null, ['1', w(0, 'ninety nine')]]} />
    </Bg>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = W_(scene);
  const done = l(1, 0);
  const f = useCurrentFrame();
  return (
    <Bg>
      <ChoiceRow cx={960} y={160} size={52} lit={2} litAt={w(1, 'choice c', 1)} />
      <Eq x={960} y={400} c size={96} parts={[['100', l(0, 0)], [T`- \, 45`, w(0, 'forty five')], [T`- \, 1`, w(0, 'the one', 1)], [T`= \; ?`, w(0, 'is'), done], [T`= ${tc(GRN, 54)}`, done]]} />
      <Bins y={640} cnt={[['45', 0], ['54', done], ['1', 0]]} glow={done} />
      <Pill x={1500} y={400} start={w(1, 'choice c', 1)} color={OK} size={80}>C</Pill>
      {f >= done + 8 && <Confetti x={1500} y={460} start={done + 10} seed={7} />}
      <Chime at={lineEnd(scene, 1) - 10} />
    </Bg>
  );
};

// ---------- the staircase (solution 2 and the variant) ----------
const SY = (h: number) => 190 + 66 * (h - 1);
const SX0 = 290;
type SRow = { h: number; tile: number; dots: number[]; label?: number; grey?: number; hot?: number };
const Stairs: React.FC<{ rows: SRow[]; ways: (h: number) => number }> = ({ rows, ways }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r) => {
        const g = r.grey !== undefined ? ease(f, r.grey, 12) : 0;
        const hot = r.hot !== undefined && f >= r.hot && f < r.hot + 30;
        return (
          <div key={r.h} style={{ opacity: 1 - 0.65 * g }}>
            <DT x={170} y={SY(r.h)} w={76} h={58} size={48} t={r.h} color={g > 0.5 ? GREY : VIO} border={hot ? GRN : g > 0.5 ? GREY : VIO} start={r.tile} />
            {r.dots.map((d, k) => {
              const p = f >= d ? Math.min(1.1, pop(f, d)) : 0;
              return p > 0 ? <div key={k} style={{ position: 'absolute', left: SX0 + 62 * k - 22, top: SY(r.h) - 22, width: 44, height: 44, borderRadius: '50%', background: GRN, transform: `scale(${p})`, boxShadow: hot ? `0 0 0 6px rgba(12,194,129,0.35)` : undefined }} /> : null;
            })}
            {r.label !== undefined && (
              <div style={{ position: 'absolute', left: 930, top: SY(r.h), transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, r.label))})`, opacity: ease(f, r.label, 8), fontSize: 52, fontWeight: 900, color: GRN }}>{ways(r.h)}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = W_(scene);
  const ways = (h: number) => h + 1;
  const dotsAt = (h: number, at0: number[]) => at0.slice(0, ways(h));
  const grow = [3, 4, 5, 6, 7, 8].map((h) => l(3, 0.3) + 9 * (h - 3));
  const nine = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => w(4, 'zero to nine') + Math.round(k * 2.6));
  const rows: SRow[] = [
    { h: 1, tile: w(1, 'hundreds digit'), dots: [w(1, 'eight and nine', 2), w(1, 'nine and eight', 2)], label: w(1, 'two ways') },
    { h: 2, tile: w(2, "it's two", 1), dots: [w(2, 'seven and nine', 2), w(2, 'eight and eight', 2), w(2, 'nine and seven', 2)], label: w(2, 'three ways') },
    ...[3, 4, 5, 6, 7, 8].map((h, i) => ({ h, tile: grow[i], dots: Array.from({ length: ways(h) }, (_, k) => grow[i] + 2 * k), label: grow[i] + 14, hot: h === 5 ? w(6, 'the middle') : undefined })),
    { h: 9, tile: w(4, "it's nine", 1), dots: dotsAt(9, nine), label: w(4, 'ten ways') },
  ];
  const arcs: [number, number, number, number][] = [
    [1, 9, w(5, 'two and ten'), w(5, 'twelve')],
    [2, 8, w(5, 'three and nine'), w(5, 'three and nine', 2)],
    [3, 7, w(6, 'four and eight'), w(6, 'four and eight', 2)],
    [4, 6, w(6, 'five and seven'), w(6, 'five and seven', 2)],
  ];
  return (
    <Bg>
      <Win to={l(1, 0)}>
        <Card x={260} y={300} w={1400} start={w(0, 'another way')} style={{ textAlign: 'center', fontSize: 64, fontWeight: 800, padding: '26px 30px' }}>
          digit sum <span style={{ color: GRN }}>18</span> <Fx start={w(0, 'a multiple')}>→ multiple of 9</Fx>
        </Card>
      </Win>
      <Stairs rows={rows} ways={ways} />
      {/* info panel: the pairs that make the number */}
      <Win from={l(1, 0)} to={l(2, 0)}>
        <Eq x={1060} y={210} size={64} parts={[[T`\square + \square = 17`, w(1, 'add to seventeen', 2)]]} />
        <Num n="189" x={1180} y={320} start={w(1, 'eight and nine', 2)} />
        <Num n="198" x={1420} y={320} start={w(1, 'nine and eight', 2)} />
      </Win>
      <Win from={l(2, 0)} to={l(3, 0)}>
        <Eq x={1060} y={210} size={64} parts={[[T`\square + \square = 16`, w(2, 'add to sixteen', 2)]]} />
        <Num n="279" x={1160} y={320} start={w(2, 'seven and nine', 2)} />
        <Num n="288" x={1400} y={320} start={w(2, 'eight and eight', 2)} />
        <Num n="297" x={1640} y={320} start={w(2, 'nine and seven', 2)} />
      </Win>
      <Win from={l(3, 0)} to={l(4, 0)}>
        {['189', '279', '369'].map((n, i) => <Num key={n} n={n} x={1160 + 220 * i} y={250} start={w(3, 'the tens') + 14 * i} />)}
        <Lab x={1790} y={250} start={w(3, 'the tens') + 42} size={56}>…</Lab>
        <Pill x={1450} y={420} start={w(3, 'one more way')} color={GRN} size={56}>+1 way each row</Pill>
      </Win>
      <Win from={l(4, 0)} to={l(5, 0)}>
        <Eq x={1060} y={210} size={64} parts={[[T`\square + \square = 9`, w(4, 'add to nine', 2)]]} />
        <Lab x={1060} y={320} start={w(4, 'zero to nine')} size={56} c={false} color={C.ink}>tens digit: 0 to 9</Lab>
      </Win>
      {/* line 5-6: pair the counts */}
      {arcs.map(([a, b, s, t], i) => {
        const y1 = SY(a), y2 = SY(b);
        const bulge = 100 * (4 - i) + 100;
        const p = ease(f, s, 14);
        const d = `M 1010 ${y1} Q ${1010 + 2 * bulge} ${(y1 + y2) / 2} 1010 ${y2}`;
        return (
          <Win key={i} from={s} to={l(7, 0)}>
            <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
              <path d={d} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            </svg>
            <Lab x={1010 + bulge + 50} y={(y1 + y2) / 2 + 0} start={t} color={VIO} size={52}>12</Lab>
          </Win>
        );
      })}
      <Win from={l(5, 0)} to={l(6, 0)}>
        <Eq x={1400} y={775} c size={60} parts={[['2', w(5, 'two')], ['+\\, 3', w(5, 'three')], ['+\\, 4', w(5, 'four')], [T`+ \, \dots \, + \, 10`, w(5, 'ten')]]} />
      </Win>
      <Win from={l(6, 0)} to={l(7, 0)}>
        <Eq x={1400} y={775} c size={60} parts={[[T`4 \times 12`, w(6, 'four twelves')], [T`= 48`, w(6, 'forty eight')]]} />
      </Win>
      <Pill x={780} y={SY(5)} start={w(6, 'plus the six', 2)} color={VIO} size={52}>+ 6</Pill>
      <Win from={l(7, 0)}>
        <Eq x={1370} y={540} c size={72} parts={[[T`48 + 6 = ${tc(GRN, 54)}`, l(7, 0)]]} />
        <Pill x={1710} y={540} start={l(7, 0.05)} color={OK} size={56}>✓</Pill>
        <Card x={1040} y={210} w={800} start={w(7, 'pick this way')} color={GRN} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, padding: '20px 24px', lineHeight: 1.25 }}>
          Want ONE digit sum?
          <br />
          Count it directly.
        </Card>
      </Win>
      <Chime at={l(7, 0.14)} />
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; strike: number; chip: string; children: React.ReactNode }> = ({ x, y, start, strike, chip, children }) => (
  <Card x={x} y={y} w={850} start={start} color={ERR} style={{ height: 310, padding: '14px 30px', display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div style={{ fontSize: 60, fontWeight: 900, color: ERR, lineHeight: 1.1 }}>
      <Strike at={strike}>{chip}</Strike>
    </div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = W_(scene);
  const b0 = w(2, 'nine hundred');
  const blink = f >= b0 && f < b0 + 70 ? 0.55 + 0.45 * Math.abs(Math.cos((f - b0) / 6)) : 1;
  return (
    <Bg>
      <TrapCard x={60} y={150} start={l(0, 0.05)} strike={w(0, 'skips')} chip="E 100">
        <Eq x={0} y={0} rel parts={[[T`45 + 54 + 1 = 100`, w(0, 'every three')]]} size={56} />
        <div style={{ fontSize: 48, fontWeight: 800, color: C.ink }}>all three bins together</div>
      </TrapCard>
      <TrapCard x={1010} y={150} start={l(1, 0.02)} strike={w(1, 'instead')} chip="A 45">
        <div style={{ fontSize: 52, fontWeight: 800, color: GB, marginTop: 10 }}>counted: digit sum 9</div>
        <div style={{ fontSize: 52, fontWeight: 800, color: GRN }}>asked for: digit sum 18</div>
      </TrapCard>
      <TrapCard x={60} y={490} start={l(2, 0.02)} strike={w(2, 'forgot')} chip="D 55">
        <Eq x={0} y={0} rel parts={[[T`100 - 45 = 55`, w(2, 'took away')]]} size={56} />
        <div style={{ opacity: blink, alignSelf: 'flex-start' }}>
          <Big inline s="999" start={w(2, 'nine hundred')} size={48} />
        </div>
      </TrapCard>
      <TrapCard x={1010} y={490} start={l(3, 0.02)} strike={w(3, 'missed')} chip="B 52">
        <Eq x={0} y={0} rel parts={[[T`54 - 2 = 52`, w(3, 'fifty two')]]} size={56} />
        <div style={{ position: 'relative', height: 70 }}>
          <Num n="189" x={160} y={34} start={w(3, 'one hundred')} color={ERR} strike={w(3, 'one hundred') + 14} />
          <Num n="198" x={420} y={34} start={w(3, 'ninety eight')} color={ERR} strike={w(3, 'ninety eight') + 14} />
        </div>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = W_(scene);
  return (
    <Bg>
      <QCard three start={w(0, 'how many')} marks={{ a: w(0, 'three digit'), b: w(0, 'multiples of three'), c: w(0, 'exactly twenty one') }} />
      <FigQ cx={960} y={480} three start={w(0, 'how many')} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard three start={0} />
    <FigQ cx={620} y={480} three start={4} />
    <Countdown scene={scene} seconds={5} x={1540} y={590} tick={TICK} />
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = W_(scene);
  const ways = (h: number) => h - 2;
  const g = [5, 6, 7, 8].map((h, i) => [24, 36, 48, 60][i] + l(3, 0));
  const dots9 = [w(3, 'three and nine', 2), ...[0, 1, 2, 3, 4].map((k) => w(3, 'three and nine', 2) + 8 + 10 * k), w(3, 'nine and three', 2)];
  const rows: SRow[] = [
    { h: 1, tile: w(1, 'hundreds digit'), dots: [], grey: w(1, 'at least') },
    { h: 2, tile: w(1, 'hundreds digit'), dots: [], grey: w(1, 'at least') },
    { h: 3, tile: w(1, 'hundreds digit'), dots: [w(2, 'nine and nine', 2)], label: w(2, 'one way') },
    { h: 4, tile: w(1, 'hundreds digit'), dots: [w(2, 'seventeen') + 8, w(2, 'seventeen') + 24], label: w(2, 'two ways') },
    ...[5, 6, 7, 8].map((h, i) => ({ h, tile: w(1, 'hundreds digit'), dots: Array.from({ length: ways(h) }, (_, k) => g[i] + 2 * k), label: g[i] + 12 })),
    { h: 9, tile: w(1, 'hundreds digit'), dots: dots9, label: w(3, 'seven ways') },
  ];
  const done = l(5, 0);
  return (
    <Bg>
      <Win to={l(1, 0)}>
        <Eq x={960} y={330} c size={96} parts={[['21', l(0, 0)], [T`= 3 \times 7`, w(0, 'a multiple of three', 3)]]} />
        <Card x={260} y={520} w={1400} start={w(0, 'every number')} color={GRN} style={{ textAlign: 'center', fontSize: 60, fontWeight: 800, padding: '24px 30px' }}>
          digit sum 21 → multiple of 3
        </Card>
      </Win>
      <Win from={l(1, 0)}>
        <Stairs rows={rows} ways={ways} />
      </Win>
      <Win from={l(1, 0)} to={l(2, 0)}>
        <Eq x={1060} y={330} size={72} parts={[['9', w(1, 'add to', 1)], ['+\\, 9', w(1, 'at most', 0)], [T`= 18`, w(1, 'eighteen')]]} />
      </Win>
      <Win from={l(2, 0)} to={l(3, 0)}>
        <Eq x={1060} y={210} size={64} parts={[[T`\square + \square = 18`, w(2, 'eighteen more', 0)]]} />
        <Num n="399" x={1160} y={330} start={w(2, 'nine and nine', 2)} />
        <Eq x={1060} y={440} size={64} parts={[[T`\square + \square = 17`, w(2, 'seventeen')]]} />
        <Num n="489" x={1160} y={550} start={w(2, 'seventeen') + 8} />
        <Num n="498" x={1400} y={550} start={w(2, 'seventeen') + 24} />
      </Win>
      <Win from={l(3, 0)} to={l(4, 0)}>
        <Eq x={1060} y={210} size={64} parts={[[T`\square + \square = 12`, w(3, 'twelve more', 0)]]} />
        <Num n="939" x={1160} y={330} start={dots9[0]} />
        <Lab x={1420} y={330} start={dots9[1]} size={56} color={C.ink}>…</Lab>
        <Num n="993" x={1640} y={330} start={dots9[6]} />
      </Win>
      <Win from={l(4, 0)}>
        <Eq x={1060} y={222} size={56} parts={[['1', l(4, 0)], ['+\\, 2', w(4, 'two')], ['+\\, 3', w(4, 'three')], [T`+ \, \dots \, + \, 7`, w(4, 'seven')], [T`= \; ?`, w(4, 'is'), done], [T`= ${tc(GRN, 28)}`, done]]} />
      </Win>
      <Pill x={1430} y={400} start={done} color={OK} size={72}>28</Pill>
      {f >= done && <Confetti x={1430} y={460} start={done + 4} seed={3} />}
      <Chime at={lineEnd(scene, 5) - 4} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = W_(scene);
  return (
    <Bg>
      <Bins y={330} start={w(0, 'sort the')} glow={w(1, 'group')} cnt={[['45', w(0, 'each digit sum', 2)], ['54', w(0, 'its own', 1)], ['1', w(0, 'count')]]} />
      <Win from={l(1, 0)} to={l(2, 0)}>
        <Eq x={960} y={560} c size={80} parts={[['100', w(1, 'take the')], [T`- \, 45`, w(1, 'other groups')], [T`- \, 1`, w(1, 'other groups', 1)]]} />
        <Lab x={960} y={700} start={w(1, 'only the group')} size={56} color={GRN}>count only the group you want</Lab>
      </Win>
      <SignOff start={l(2, 0.1)} text="Bye for now!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-all': Sol1All,
  'sol1-sums': Sol1Sums,
  'sol1-nine': Sol1Nine,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Nine's</span>, <span key="b">Secret</span>, <span key="c" style={{ color: ERR }}>Groups</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      {[0, 1, 2].map((i) => (
        <DT key={i} x={320 + (i - 1) * 190} y={190} w={170} h={210} size={120} t="?" color={i === 0 ? VIO : GB} border={i === 0 ? VIO : GB} dashed />
      ))}
      <div style={{ position: 'absolute', left: 160, top: 340, transform: 'translateX(-50%)', background: GB, color: '#fff', borderRadius: 999, padding: '0 40px', fontSize: 72, fontWeight: 900, lineHeight: '96px', whiteSpace: 'nowrap' }}>÷ 9</div>
      <div style={{ position: 'absolute', left: 460, top: 340, transform: 'translateX(-50%)', background: GRN, color: '#fff', borderRadius: 999, padding: '0 40px', fontSize: 72, fontWeight: 900, lineHeight: '96px', whiteSpace: 'nowrap' }}>sum 18</div>
    </div>
  </ThumbFrame>
);
