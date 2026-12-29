import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-integers-total-thousand';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const GRN = C.primary, OK = C.green, VIO = C.violet, RED = C.red, GREY = '#8d9ab3';

// ---------- word timing ----------
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; `nth` picks a later occurrence. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ >= nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
/** Visible from `from` to `to`, with short fades. */
const vis = (f: number, from: number, to = INF) => ease(f, from, 8) * (1 - ease(f, to - 8, 8));
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <div style={{ position: 'absolute', inset: 0, opacity: vis(f, from, to) }}>{children}</div>;
};
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; left?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, size = 56, color = C.ink, left, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${left ? '0' : '-50%'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: vis(f, start, end) }}>{children}</div>;
};
/** KaTeX pieces on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; color?: string }> = ({ x, y, parts, end = INF, size = 72, color }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={color} /></span>)}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; start?: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, w, start = -99, end = INF, color, size = 56, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `5px solid ${color ?? 'transparent'}`, borderRadius: 26, padding: '14px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, textAlign: center ? 'center' : 'left', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end) }}>{children}</div>;
};
const Icon: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 58 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle', marginRight: 18 }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- number tiles ----------
type Kind = 'p' | 'z' | 'n' | 'q'; // positive, zero, negative, unknown
type Tile = { t: string; k: Kind; at?: number; dim?: number; relit?: number; glow?: number };
const COL: Record<Kind, [string, string]> = { p: [GRN, '#d9f5ea'], z: [GREY, '#e8ebf2'], n: [VIO, '#e9e5ff'], q: ['#cfd4e2', '#ffffff'] };
const face = (k: Kind, w: number, h: number): React.CSSProperties => ({ width: w, height: h, boxSizing: 'border-box', border: `5px solid ${COL[k][0]}`, background: COL[k][1], borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' });
const tx = (cx: number, n: number, pitch: number, i: number) => cx + (i - (n - 1) / 2) * pitch;

/** A row of tiles, biggest on the left. An arc joins a number and its opposite; both dim but stay in the list. */
const Strip: React.FC<{ cx?: number; y: number; w: number; pitch: number; h?: number; size?: number; tiles: Tile[]; arcs?: [number, number, number, number][] }> = ({ cx = 960, y, w, pitch, h = 110, size = 54, tiles, arcs = [] }) => {
  const f = useCurrentFrame();
  const X = (i: number) => tx(cx, tiles.length, pitch, i);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {arcs.map(([i, j, s, lift], k) => (
          <path key={k} d={`M ${X(i)} ${y - 8} Q ${(X(i) + X(j)) / 2} ${y - 8 - 2 * lift} ${X(j)} ${y - 8}`} fill="none" stroke={C.amber} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, s, 14)} opacity={f >= s ? 1 : 0} />
        ))}
      </svg>
      {tiles.map(({ t, k, at: a = -99, dim = INF, relit = INF, glow = INF }, i) => {
        if (f < a) return null;
        const g = ease(f, glow, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: X(i) - w / 2, top: y, ...face(k, w, h), opacity: ease(f, a, 6) * (1 - 0.7 * ease(f, dim, 12) * (1 - ease(f, relit, 10))), transform: `translateY(${(1 - ease(f, a, 10)) * -26}px) scale(${1 + 0.1 * g})`, boxShadow: `0 0 0 ${8 * g}px rgba(245,159,10,0.75)` }}>
            {t === '…' ? <Tex tex="\cdots" size={size} /> : <Tex tex={t} size={size} color={k === 'q' ? VIO : C.ink} />}
          </div>
        );
      })}
    </>
  );
};
/** The unknown list: "?" tiles running off both sides (says nothing about signs or how many). */
const QStrip: React.FC<{ y: number; w?: number; h?: number; size?: number; appear?: boolean }> = ({ y, w = 110, h = 76, size = 52, appear }) => {
  const f = useCurrentFrame();
  const n = 2 * Math.ceil(960 / (w + 14)) + 1;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: h, overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)' }}>
      {range(n).map((i) => {
        const d = Math.abs(i - (n - 1) / 2);
        return <div key={i} style={{ position: 'absolute', left: tx(960, n, w + 14, i) - w / 2, top: 0, ...face('q', w, h), opacity: appear && d > 1 ? ease(f, d * 5, 8) : 1, fontSize: size, fontWeight: 900, color: VIO }}>?</div>;
      })}
    </div>
  );
};
/** The "total" and "how many" counters; each shows the last value whose frame has come. */
type Vals = [string, number][];
const Counter: React.FC<{ x: number; y: number; w?: number; label: string; vals: Vals; good?: number }> = ({ x, y, w = 540, label, vals, good = INF }) => {
  const f = useCurrentFrame();
  const [v, a] = [...vals].reverse().find(([, s]) => f >= s) ?? vals[0];
  const g = f >= good;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 104, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `5px solid ${g ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <span style={{ color: C.muted }}>{label} =</span>
      <span style={{ opacity: ease(f, a, 6) }}>{v === '?' ? <b style={{ fontSize: 66, color: VIO }}>?</b> : <Tex tex={v} size={66} color={g ? OK : C.ink} />}</span>
    </div>
  );
};
const Counters: React.FC<{ y?: number; total: Vals; many: Vals; tGood?: number; mGood?: number }> = ({ y = 712, total, many, tGood, mGood }) => (
  <>
    <Counter x={390} y={y} label="total" vals={total} good={tGood} />
    <Counter x={970} y={y} label="how many" vals={many} good={mGood} />
  </>
);

// ---------- question, choices ----------
/** Highlighter that keeps the font weight (lib Mark turns bold and re-wraps the card). */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18) * 100;
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const Q: React.FC<{ total?: string; size: number; m?: number[] }> = ({ total = '1000', size, m = [INF, INF, INF] }) => (
  <>
    A list of consecutive integers <Mark on={m[0]}>adds up to <Tex tex={total} size={size} /></Mark>. The list <Mark on={m[1]}>may include zero and negative numbers</Mark>. What is the <Mark on={m[2]}>largest possible number of integers</Mark> in the list?
  </>
);
const VAL = [25, 1000, 1001, 1999, 2000];
/** Chips never change size, so the row cannot shift. `bad` = [index, from, to] turns a chip red. */
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: [number, number][]; bad?: [number, number, number][] }> = ({ x, y, start = -99, pulses = [], bad = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const t = pulses[i] === undefined ? 0 : (f - pulses[i][0]) / pulses[i][1];
        const p = t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
        const b = bad.some(([k, a, z]) => k === i && f >= a && f < z);
        return (
          <div key={i} style={{ background: b ? RED : C.card, color: b ? '#fff' : C.ink, border: `5px solid ${b ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: b ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- opening scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <QStrip y={270} w={170} h={170} size={110} appear />
    <Counter x={330} y={560} w={600} label="total" vals={[['?', -99], ['1000', wf(scene, 0, 'one thousand')]]} />
    <Counter x={990} y={560} w={600} label="how many" vals={[['?', -99]]} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const five = wf(scene, 2, 'five');
  // words.json bunches the five choices, so these are [start, length] of their speech segments (question:5:segs)
  const pulses = [[0, 28], [52, 28], [98, 38], [160, 66], [242, 28]].map(([o, n]): [number, number] => [at(scene, 5) + o, n]);
  return (
    <>
      <QStrip y={136} />
      <Card x={120} y={240} w={1680} start={4} center={false} size={58}>
        <Q size={58} m={[wf(scene, 1, 'adds up'), wf(scene, 3, 'may include'), wf(scene, 4, 'largest')]} />
      </Card>
      <ChoiceRow x={340} y={545} start={10} pulses={pulses} />
      <Win from={wf(scene, 2, 'in a row')} to={at(scene, 4)}>
        <Label x={420} y={710} left>in a row, no gaps:</Label>
        <Strip cx={1170} y={690} w={110} pitch={130} tiles={['five', 'six', 'seven'].map((w, i) => ({ t: String(5 + i), k: 'p', at: i ? wf(scene, 2, w) : five }))} />
      </Win>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QStrip y={136} />
    <Card x={120} y={235} w={1680} center={false} size={50}><Q size={50} /></Card>
    <ChoiceRow x={340} y={500} />
    <Card x={170} y={670} w={760} start={wf(scene, 0, 'biggest')} color={RED}><Icon ok={false} />the biggest number</Card>
    <Card x={990} y={670} w={760} start={wf(scene, 0, 'most')} color={OK}><Icon ok />the most numbers</Card>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QStrip y={136} />
    <Card x={60} y={260} w={1270} center={false} size={54}><Q size={54} /></Card>
    <ChoiceRow x={60} y={670} />
    <Countdown scene={scene} seconds={5} x={1625} y={570} tick={TICK} />
  </>
);

// ---------- solution 1: tiny version ----------
const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), pairEnd = wf(scene, 2, 'four');
  const m1 = wf(scene, 1, 'negative one'), p1 = wf(scene, 1, 'one', 1);
  const c = [wf(scene, 3, 'three cancels'), wf(scene, 3, 'two cancels'), wf(scene, 3, 'one cancels')];
  const tiles: Tile[] = [
    { t: '4', k: 'p', at: wf(scene, 2, 'four'), glow: wf(scene, 4, 'four') },
    ...['three', 'two', 'one'].map((w, i): Tile => ({ t: String(3 - i), k: 'p', at: wf(scene, 2, w), dim: c[i] + 14 })),
    { t: '0', k: 'z', at: wf(scene, 2, 'zero') },
    ...['negative one', 'negative two', 'negative three'].map((w, i): Tile => ({ t: String(-1 - i), k: 'n', at: wf(scene, 2, w), dim: c[2 - i] + 14 })),
  ];
  const tick = wf(scene, 4, 'this list'), eight = wf(scene, 4, 'eight');
  return (
    <>
      <Win to={L1 + 8}><QStrip y={400} h={110} /></Win>
      <Win from={L1} to={pairEnd}>
        <Label x={600} y={430} start={L1 + 2} color={VIO} size={60}>negative</Label>
        <Label x={1320} y={430} start={wf(scene, 1, 'positive')} color={GRN} size={60}>positive</Label>
        <Strip y={410} w={110} pitch={190} tiles={[{ t: f >= m1 ? '-1' : '', k: 'n', at: L1, dim: wf(scene, 1, 'zero') }, { t: f >= p1 ? '1' : '', k: 'p', at: wf(scene, 1, 'positive'), dim: wf(scene, 1, 'zero') }]} arcs={[[0, 1, p1 + 6, 50]]} />
      </Win>
      <Eq x={960} y={190} size={84} end={wf(scene, 2, 'three')} parts={[['-1', m1], ['+', wf(scene, 1, 'plus')], ['1', p1], ['= 0', wf(scene, 1, 'zero')]]} />
      <Strip y={410} w={110} pitch={136} tiles={tiles} arcs={[[1, 7, c[0], 200], [2, 6, c[1], 130], [3, 5, c[2], 60]]} />
      {range(8).map((i) => (
        <Label key={i} x={tx(960, 8, 136, i)} y={545} start={Math.round(tick + ((eight - tick) * i) / 7)} size={52} color={OK}>{i + 1}</Label>
      ))}
      {f >= tick && <Label x={330} y={545} start={tick} size={52} color={OK}>count:</Label>}
      <Counters total={[['1000', -99], ['4', wf(scene, 0, 'four')]]} many={[['?', -99], ['8', eight]]} tGood={wf(scene, 4, 'total is')} mGood={eight} />
    </>
  );
};

// ---------- solution 1 and the variant: the big list ----------
/** The list n, n−1, …, 1, 0, −1, …, −(n−1): it lands, cancels, then is counted by kind. */
const Big: React.FC<{ n: number; top: number; down: number; low: number; arcs: [number, number, number]; dim: number; only: number; count: [number, number, number]; makes: number; ans: number }> = ({ n, top, down, low, arcs, dim, only, count, makes, ans }) => {
  const f = useCurrentFrame();
  const [neg, zero, pos] = count;
  const step = (i: number) => down + i * 5;
  const tiles: Tile[] = [
    { t: `${n}`, k: 'p', at: top, glow: f < pos ? only : INF },
    { t: `${n - 1}`, k: 'p', at: step(0), dim, relit: pos },
    { t: '…', k: 'p', at: step(1), dim, relit: pos },
    { t: '1', k: 'p', at: step(2), dim, relit: pos },
    { t: '0', k: 'z', at: step(3) },
    { t: '-1', k: 'n', at: step(4), dim, relit: neg },
    { t: '…', k: 'n', at: step(5), dim, relit: neg },
    { t: `${1 - n}`, k: 'n', at: low, dim, relit: neg },
  ];
  const col = (x: number, s: number, v: string, name: string, color: string) => (
    <>
      <Eq x={x} y={478} size={84} parts={[[v, s]]} color={color} />
      <Label x={x} y={588} start={s} size={52} color={color}>{name}</Label>
    </>
  );
  return (
    <>
      <Confetti x={1500} y={530} start={ans} seed={7} />
      <Strip y={330} w={156} pitch={180} size={48} tiles={tiles} arcs={[[3, 5, arcs[0], 55], [2, 6, arcs[1], 100], [1, 7, arcs[2], 150]]} />
      {col(430, neg, `${n - 1}`, 'negatives', VIO)}
      <Eq x={600} y={478} size={84} parts={[['+', zero]]} />
      {col(740, zero, '1', 'zero', '#66728c')}
      <Eq x={880} y={478} size={84} parts={[['+', pos]]} />
      {col(1060, pos, `${n}`, 'positives', '#07935f')}
      <Eq x={1240} y={478} size={84} parts={[['=', makes]]} />
      {f < ans ? <Label x={1430} y={470} start={makes} size={96} color={VIO}>?</Label> : (
        <div style={{ position: 'absolute', left: 1480, top: 462, transform: `translateX(-50%) scale(${pop(f, ans)})` }}><Tex tex={`\\mathbf{${2 * n}}`} size={110} color={OK} /></div>
      )}
    </>
  );
};
const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = wf(scene, 0, 'one thousand'), ans = at(scene, 3), pick = wf(scene, 3, 'choice');
  return (
    <>
      <Win to={top + 8}>
        <Strip y={410} w={110} pitch={136} tiles={[4, 3, 2, 1, 0, -1, -2, -3].map((v) => ({ t: String(v), k: v > 0 ? 'p' : v ? 'n' : 'z' }))} />
      </Win>
      <Big n={1000} top={top} down={wf(scene, 0, 'stretch down')} low={wf(scene, 0, 'negative nine')} arcs={[wf(scene, 1, 'one to'), wf(scene, 1, 'to nine'), wf(scene, 1, 'nine hundred')]} dim={wf(scene, 1, 'cancels')} only={wf(scene, 1, 'only one')} count={[wf(scene, 2, 'nine hundred'), wf(scene, 2, 'one zero'), wf(scene, 2, 'one thousand')]} makes={wf(scene, 2, 'makes')} ans={ans} />
      <Counters total={[['4', -99], ['1000', top]]} many={[['8', -99], ['?', top], ['2000', ans]]} tGood={wf(scene, 1, 'only one')} mGood={ans} />
      {f >= pick && (
        <div style={{ position: 'absolute', left: 1526, top: 716, background: OK, color: '#fff', borderRadius: 18, padding: '10px 26px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', transform: `scale(${pop(f, pick)})` }}>E&nbsp; 2000 ✓</div>
      )}
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 1: why nothing is longer ----------
const NX = (v: number) => 960 + v * 0.65; // number line, x of value v
const Bar: React.FC<{ a: number; b: number; y?: number; start: number; dur?: number; color: string; dash?: boolean; from?: number }> = ({ a, b, y = 272, start, dur = 24, color, dash, from = a }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const l = from + (a - from) * p, r = from + (b - from) * p;
  return <div style={{ position: 'absolute', left: l, top: y, width: r - l, height: 44, boxSizing: 'border-box', borderRadius: 12, background: dash ? 'transparent' : color, border: `5px ${dash ? 'dashed' : 'solid'} ${color}` }} />;
};
const Wall: React.FC<{ v: number; start: number }> = ({ v, start }) => {
  const f = useCurrentFrame();
  return f < start ? null : (
    <>
      <div style={{ position: 'absolute', left: NX(v) - 7 + (v > 0 ? 7 : -7), top: 225, width: 14, height: 170 * ease(f, start, 10), borderRadius: 7, background: RED }} />
      <Eq x={NX(v)} y={138} size={64} parts={[[String(v), start]]} color={RED} />
    </>
  );
};
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const only = wf(scene, 0, 'only'), top = wf(scene, 1, 'top number'), cap = wf(scene, 1, 'be more');
  const wallR = wf(scene, 1, 'one thousand'), L2 = wallR + 48;
  const reach = Math.max(L2 + 12, wf(scene, 2, 'reach')), zero = wf(scene, 2, 'total'), wallL = wf(scene, 3, 'negative nine');
  const ours = wf(scene, 4, 'uses');
  const g = ease(f, top, 10);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={600}>
        <path d="M 150 330 H 1770 M 960 312 V 348" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <path d="M 172 312 L 150 330 L 172 348 M 1748 312 L 1770 330 L 1748 348" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Label x={960} y={352} size={56}>0</Label>
      <Win to={only}>
        <Bar a={NX(-999)} b={NX(1000)} start={-99} color={GRN} />
        <Label x={960} y={190} size={56} color="#07935f">our list</Label>
        <Bar a={230} b={1690} y={450} from={960} start={wf(scene, 0, 'another')} color={VIO} dash />
        <Label x={960} y={520} size={60} start={wf(scene, 0, 'longer')} color={VIO}>a longer list?</Label>
      </Win>
      <Win from={only - 8} to={L2 + 8}>
        <Label x={960} y={450} size={56}>after canceling: only <span style={{ color: '#07935f' }}>positive</span> numbers left</Label>
        {range(3).map((i) => <div key={i} style={{ position: 'absolute', left: 480 + i * 210, top: 560, ...face('p', 120, 110), fontSize: 64, fontWeight: 900, color: '#07935f', transform: `scale(${i ? 1 : 1 + 0.1 * g})`, boxShadow: i ? 'none' : `0 0 0 ${8 * g}px rgba(245,159,10,0.75)` }}>?</div>)}
        {range(2).map((i) => <Eq key={i} x={645 + i * 210} y={574} size={72} parts={[['+', -99]]} />)}
        <Eq x={1200} y={574} size={72} parts={[['= 1000', wf(scene, 0, 'one thousand')]]} />
        <Label x={540} y={700} size={52} start={top} color={C.amber}>top number</Label>
        <Eq x={1180} y={696} size={64} parts={[['\\text{top number} \\le 1000', cap]]} />
      </Win>
      <Win from={L2} to={wallL + 8}>
        <Bar a={960} b={1400} start={L2} dur={14} color={GRN} />
        <Label x={1400} y={196} size={52} start={L2 + 6} color="#07935f">top</Label>
        <Bar a={520} b={960} from={960} start={reach} color={VIO} />
        <Label x={520} y={196} size={52} start={reach + 14} color={VIO}>just as far down?</Label>
        <Label x={960} y={480} size={60} start={wf(scene, 2, 'top')}>then every number cancels</Label>
        <Label x={960} y={590} size={68} start={zero} color={RED}><Icon ok={false} />total = 0, not positive</Label>
      </Win>
      {f >= wallL && <div style={{ position: 'absolute', left: NX(-999), top: 260, width: NX(1000) - NX(-999), height: 68, background: C.primarySoft, opacity: ease(f, wallL, 14) }} />}
      <Bar a={NX(-999)} b={NX(1000)} start={ours} dur={40} color={GRN} />
      <Wall v={1000} start={wallR} />
      <Wall v={-999} start={wallL} />
      <Label x={960} y={460} size={60} start={wallL}>a list with total 1000 stays between the walls</Label>
      <Label x={960} y={570} size={60} start={ours} color="#07935f">our list uses every integer in there</Label>
      <Label x={960} y={690} size={68} start={wf(scene, 4, 'nothing')} color={OK}><Icon ok />nothing is longer</Label>
    </>
  );
};

// ---------- solution 2 ----------
const SX = (i: number) => tx(960, 7, 176, i);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hits = wf(scene, 5, 'our list'), endRows = wf(scene, 6, 'when you') - 4;
  const fwd = [-999, -998, -997, null, 998, 999, 1000];
  const row = (y: number, start: number, back: boolean) => range(7).map((i) => {
    const v = fwd[back ? 6 - i : i];
    const on = f >= hits; // the general list turns into ours
    const known = on && v !== null;
    const val = v === null ? null : back ? [1000, 999, 998, 0, -997, -998, -999][i] : v;
    const end = i === 0 || i === 6;
    const s = start + i * 4;
    return (
      <div key={`${y}-${i}`} style={{ position: 'absolute', left: SX(i) - 78, top: y, ...face(known ? (val! > 0 ? 'p' : 'n') : 'q', 156, 96), fontSize: 52, fontWeight: 800, color: C.muted, opacity: ease(f, s, 8) }}>
        {val === null ? <Tex tex="\cdots" size={54} color={C.ink} /> : known ? <Tex tex={String(val)} size={48} color={C.ink} /> : end ? ((i === 0) !== back ? 'first' : 'last') : ''}
      </div>
    );
  });
  const steps = (y: number, up: boolean, start: number) => range(6).filter((i) => i !== 2 && i !== 3).map((i) => {
    const a = SX(i) + 20, b = SX(i + 1) - 20, c = up ? '#07935f' : VIO, d = up ? -1 : 1, s = start + i * 4;
    return (
      <g key={`${y}-${i}`} opacity={ease(f, s, 8)}>
        <path d={`M ${a} ${y} Q ${(a + b) / 2} ${y + d * 34} ${b} ${y}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${b - 20} ${y + d * 20} L ${b} ${y} L ${b - 25} ${y - d * 1}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <text x={(a + b) / 2} y={up ? y - 26 : y + 62} textAnchor="middle" fontSize={48} fontWeight={900} fill={c}>{up ? '+1' : '−1'}</text>
      </g>
    );
  });
  const ring = wf(scene, 2, 'column'), mul = wf(scene, 3, 'columns');
  const whole = wf(scene, 4, 'whole');
  const one = wf(scene, 5, 'is one');
  return (
    <>
      <Label x={60} y={236} left size={52} start={wf(scene, 0, 'write')} color={C.muted}>forward</Label>
      <Label x={60} y={376} left size={52} start={wf(scene, 0, 'backward')} color={C.muted}>backward</Label>
      {row(220, 4, false)}
      {row(360, wf(scene, 0, 'once backward'), true)}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {steps(200, true, wf(scene, 1, 'top row'))}
        {steps(476, false, wf(scene, 1, 'bottom row'))}
        {range(7).filter((i) => i !== 3).map((i) => <rect key={i} x={SX(i) - 86} y={212} width={172} height={252} rx={26} fill="none" stroke={C.amber} strokeWidth={7} opacity={ease(f, ring + i * 4, 8)} />)}
      </svg>
      <Label x={1600} y={236} left size={52} start={wf(scene, 0, 'write')} end={hits} color={C.muted}>any list</Label>
      {f >= hits && <Label x={1600} y={236} left size={52} color="#07935f">our list</Label>}
      <Label x={960} y={580} size={60} start={wf(scene, 0, 'write')} end={wf(scene, 2, 'two copies')}>any list that adds up to 1000</Label>
      <Label x={1600} y={300} left size={52} start={wf(scene, 2, 'same sum')} color={C.amber}>same sum</Label>
      <Eq x={960} y={566} size={56} end={whole + 6} parts={[['1000 + 1000', wf(scene, 2, 'two copies')], ['= 2000', wf(scene, 2, 'two thousand')]]} />
      <Eq x={960} y={566} size={56} end={hits + 20} parts={[['\\text{column sum: whole number}', whole], ['\\text{above } 0', wf(scene, 4, 'above')]]} />
      <Eq x={960} y={566} size={60} end={endRows} parts={[['-999 + 1000', wf(scene, 5, 'negative nine')], ['= 1', one]]} color="#07935f" />
      <Eq x={960} y={646} size={56} end={one + 8} parts={[['\\text{columns}', mul], ['\\times \\; \\text{column sum}', wf(scene, 3, 'times')], ['= 2000', wf(scene, 3, 'two thousand')]]} />
      <Eq x={960} y={646} size={56} end={endRows} parts={[['2000 \\text{ columns} \\times 1 = 2000', one]]} color="#07935f" />
      <Eq x={620} y={726} size={56} end={endRows} parts={[['\\text{column sum} \\ge 1', wf(scene, 4, 'at least')]]} />
      <Eq x={1310} y={726} size={56} end={endRows} parts={[['\\text{columns} \\le 2000', wf(scene, 5, 'at most')]]} />
      <Card x={360} y={600} w={1200} start={endRows - 8} color={VIO} size={60}>
        <span style={{ color: VIO }}>Pick this one when</span><br />you must be sure nothing longer exists
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = wf(scene, 0, 'one thousand'), forgot = wf(scene, 0, 'forgot'), back = at(scene, 1);
  const b = wf(scene, 2, 'one thousand'), c = wf(scene, 2, 'one thousand one'), zero = wf(scene, 2, 'zero');
  const far = wf(scene, 3, 'far more'), a = wf(scene, 4, 'twenty five');
  const gone = ease(f, forgot, 14) * (1 - ease(f, back, 12));
  const eqAt = wf(scene, 0, 'is what');
  const lowAt = wf(scene, 4, 'twenty eight'), highAt = wf(scene, 4, 'fifty two');
  const slot = (x: number, s: number, e: number) => f >= s && f < e && <div style={{ position: 'absolute', left: x - 78, top: 330, width: 156, height: 110, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 20 }} />;
  const shoot = ease(f, far, 30);
  return (
    <>
      <ChoiceRow x={340} y={150} bad={[[3, d, b], [1, b, c], [2, c, a], [0, a, INF]]} />
      {f < b + 8 && (
        <Win to={b + 8}>
          {slot(960 + 90, forgot, back + 6)}
          <Strip y={330} w={156} pitch={180} size={48} tiles={[['1000', 'p'], ['999', 'p'], ['…', 'p'], ['1', 'p']].map(([t, k]): Tile => ({ t, k: k as Kind })).concat([{ t: '', k: 'q', at: INF }, { t: '-1', k: 'n' }, { t: '…', k: 'n' }, { t: '-999', k: 'n' }])} />
          <div style={{ position: 'absolute', left: 1050 - 78, top: 330, ...face('z', 156, 110), opacity: 1 - gone, transform: `translateY(${gone * 60}px)` }}><Tex tex="0" size={54} /></div>
          <Eq x={960} y={510} size={84} parts={[['999 + 1000', eqAt], ['= 1999', eqAt + 8]]} />
          <Label x={960} y={650} size={56} start={forgot} color={RED}>zero was not counted</Label>
          <Label x={960} y={740} size={56} start={wf(scene, 1, 'adds')}>
            0 adds nothing to the total, <span style={{ color: '#07935f', opacity: ease(f, wf(scene, 1, 'still'), 10) }}>but it is in the list!</span>
          </Label>
        </Win>
      )}
      <Win from={b} to={a + 8}>
        <Strip y={330} w={156} pitch={180} size={48} tiles={[{ t: '1000', k: 'p' }, { t: '999', k: 'p' }, { t: '…', k: 'p' }, { t: '2', k: 'p' }, { t: '1', k: 'p' }, { t: '0', k: 'z', at: zero }]} />
        {slot(960 + 450, c, zero + 8)}
        <Label x={960} y={500} start={wf(scene, 2, 'listed')} end={c} size={60}>1 to 1000: 1000 numbers</Label>
        <Label x={960} y={500} start={zero} size={60}>0 to 1000: 1001 numbers</Label>
        <Win from={at(scene, 3)}>
          <Label x={300} y={632} left size={56}>total</Label>
          <div style={{ position: 'absolute', left: 480, top: 640, width: 120 + 1180 * shoot, height: 60, borderRadius: 12, background: RED }} />
          <div style={{ position: 'absolute', left: 480 + 118 + 1180 * shoot, top: 622, borderLeft: `56px solid ${RED}`, borderTop: '48px solid transparent', borderBottom: '48px solid transparent' }} />
          <div style={{ position: 'absolute', left: 760, top: 606, width: 10, height: 128, background: C.ink, borderRadius: 5 }} />
          <Label x={765} y={738} size={56}><Tex tex="1000" size={56} /></Label>
          <Label x={1300} y={738} size={56} start={wf(scene, 3, 'they need')} color={VIO}>no negatives to cancel</Label>
        </Win>
      </Win>
      <Win from={a}>
        <Strip y={330} w={156} pitch={180} size={48} tiles={[{ t: f >= highAt ? '52' : '', k: 'p' }, { t: f >= highAt ? '51' : '', k: 'p' }, { t: '…', k: 'p' }, { t: f >= lowAt ? '29' : '', k: 'p' }, { t: f >= lowAt ? '28' : '', k: 'p' }]} />
        <Label x={960} y={500} size={60} start={wf(scene, 4, 'longest')}>only positive numbers: 25 of them</Label>
        <Label x={960} y={610} size={60} start={wf(scene, 5, 'works')} color="#07935f"><Icon ok />total = 1000, so it works</Label>
        <Label x={960} y={720} size={60} start={wf(scene, 5, 'much longer')} color={RED}><Icon ok={false} />but it is not the longest</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QStrip y={136} />
    <Card x={120} y={270} w={1680} center={false} size={62}>
      <Q total="300" size={62} m={[wf(scene, 0, 'adds up'), wf(scene, 0, 'zero'), wf(scene, 1, 'largest')]} />
    </Card>
    <Counters y={640} total={[['300', -99]]} many={[['?', -99]]} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QStrip y={136} />
    <Card x={60} y={300} w={1270} center={false} size={58}><Q total="300" size={58} /></Card>
    <Countdown scene={scene} seconds={5} x={1625} y={570} tick={TICK} />
  </>
);
const VA: SceneComponent = ({ scene }) => {
  const top = wf(scene, 0, 'three hundred'), can = wf(scene, 1, 'cancels'), ans = at(scene, 3);
  return (
    <>
      <Win to={top + 8}><QStrip y={330} h={110} /></Win>
      <Big n={300} top={top} down={wf(scene, 0, 'stretch down')} low={wf(scene, 0, 'negative two')} arcs={[at(scene, 1), at(scene, 1) + 6, at(scene, 1) + 12]} dim={can} only={wf(scene, 1, 'three hundred')} count={[wf(scene, 2, 'two hundred'), wf(scene, 2, 'one zero'), wf(scene, 2, 'three hundred')]} makes={wf(scene, 2, 'makes')} ans={ans} />
      <Counters total={[['300', -99]]} many={[['?', -99], ['600', ans]]} tGood={wf(scene, 1, 'three hundred')} mGood={ans} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = wf(scene, 0, 'opposites'), only = wf(scene, 0, 'only'), cross = wf(scene, 1, 'zero'), L2 = wf(scene, 2, 'your');
  const lit = wf(scene, 1, 'crosses');
  const tiles = [4, 3, 2, 1, 0, -1, -2, -3].map((v): Tile => ({
    t: String(v), k: v > 0 ? 'p' : v ? 'n' : 'z',
    dim: v && v !== 4 ? o + 14 + 6 * Math.abs(v) : INF, relit: lit, glow: v === 4 && f < lit ? only : v === 0 ? cross : INF,
  }));
  return (
    <>
      <Win to={L2 + 8}>
        <Win to={lit + 8}><Strip y={410} w={110} pitch={136} tiles={tiles.map((t) => ({ ...t, at: INF }))} arcs={[[3, 5, o, 60], [2, 6, o + 6, 130], [1, 7, o + 12, 200]]} /></Win>
        <Strip y={410} w={110} pitch={136} tiles={tiles} />
        <Label x={960} y={600} size={64} start={wf(scene, 0, 'cancel')} end={only + 8}>opposites cancel</Label>
        <Label x={960} y={600} size={64} start={only} end={lit + 8} color="#07935f">only the total is left</Label>
        <Label x={tx(960, 8, 136, 4)} y={600} size={64} start={wf(scene, 1, 'count')} color={C.amber}>count me too!</Label>
      </Win>
      <Win from={L2}>
        <QStrip y={330} h={110} />
        <Card x={460} y={540} w={1000} color={GRN} size={64}>your own total = <span style={{ color: VIO }}>?</span></Card>
      </Win>
      <SignOff start={wf(scene, 2, 'past zero') + 24} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-small': Small, 'sol1-big': SolBig, 'sol1-why': Why,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VA, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['The', 'Longest', <span key="l" style={{ color: RED }}>List?</span>]}>
    <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%', maskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)' }}>
      {range(5).map((i) => (
        <g key={i}>
          <rect x={-85 + i * 170} y={130} width={150} height={150} rx={26} fill="#fff" stroke={VIO} strokeWidth={8} />
          <text x={-10 + i * 170} y={242} textAnchor="middle" fontSize={110} fontWeight={900} fill={VIO}>?</text>
        </g>
      ))}
      <text x={330} y={390} textAnchor="middle" fontSize={70} fontWeight={800} fill={C.muted}>total</text>
      <text x={330} y={530} textAnchor="middle" fontSize={170} fontWeight={900} fill={C.ink}>1000</text>
    </svg>
  </ThumbFrame>
);
