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

export const SLUG = '2026-12-24-powers-with-thirty-divisors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const INK = C.ink;
const GREY = '#8a91a0';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word `skip` of it); throws when the phrase isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** The value that is current at frame f in a timeline of [from, value] pairs. */
const seqv = <V,>(f: number, items: [number, V][], d: V): V => items.reduce((a, [t, v]) => (f >= t ? v : a), d);
const pulse = (f: number, t0: number, dur = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t0) / dur)));

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const c = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: c }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={c} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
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

const Ans: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <>
      <Chime start={start} />
      <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
        {children}
      </div>
    </>
  );
};

// ---------- the figure: a base with an exponent slot ----------
const COLX = [480, 960, 1440];
const BASES = ['2', '3', '5'];
const Base: React.FC<{ cx: number; y: number; b: string; k?: number; val?: string; glow?: number; start?: number }> = ({ cx, y, b, k = 1, val, glow = 0, start = -99 }) => {
  const f = useCurrentFrame();
  const w = 240 * k;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: 170 * k, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 14 * k, top: 22 * k, fontSize: 150 * k, fontWeight: 900, lineHeight: 1, color: INK }}>{b}</div>
      <div style={{ position: 'absolute', left: 118 * k, top: 0, width: 112 * k, height: 112 * k, boxSizing: 'border-box', borderRadius: 22 * k, border: `6px ${val ? 'solid' : 'dashed'} ${VIO}`, background: val ? VT : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(60, 76 * k), fontWeight: 900, color: VIO, transform: `scale(${1 + 0.16 * glow})`, boxShadow: glow > 0.05 ? `0 0 ${28 * glow}px ${VIO}` : 'none' }}>{val}</div>
    </div>
  );
};
type Row3 = [string | undefined, string | undefined, string | undefined];
const Bases: React.FC<{ y: number; xs?: number[]; vals?: Row3; glows?: [number, number, number]; start?: number }> = ({ y, xs = COLX, vals = [undefined, undefined, undefined], glows = [0, 0, 0], start = -99 }) => (
  <>
    {BASES.map((b, i) => <Base key={b} cx={xs[i]} y={y} b={b} val={vals[i]} glow={glows[i]} start={start} />)}
  </>
);

/** A green "plus-one" box under a base; `val` joins the text at valAt. */
const PBox: React.FC<{ cx: number; y: number; start: number; tex: string; val?: string; valAt?: number; end?: number }> = ({ cx, y, start, tex, val, valAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 190, top: y, width: 380, height: 100, boxSizing: 'border-box', borderRadius: 24, background: 'rgba(33,196,93,0.14)', border: `6px solid ${OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>
      <Tex tex={val !== undefined && f >= valAt ? `${tex} = ${val}` : tex} size={64} />
    </div>
  );
};

/** A round number tile that sits at (x0, y0) from `appear`, then flies to (x1, y1) at `flyAt`. */
const Fly: React.FC<{ x0: number; y0: number; x1: number; y1: number; appear: number; flyAt: number; v: string }> = ({ x0, y0, x1, y1, appear, flyAt, v }) => {
  const f = useCurrentFrame();
  const t = ease(f, flyAt, 18);
  if (f < appear || t >= 1) return null;
  const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
  return (
    <div style={{ position: 'absolute', left: x - 55, top: y - 55, width: 110, height: 110, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, appear, 8), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{v}</div>
  );
};

/** A power card (1, 2 or 4). */
const PCard: React.FC<{ x: number; y: number; v: string; start: number; dim?: number }> = ({ x, y, v, start, dim = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 60, top: y, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `6px solid ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.10)', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - 0.72 * ease(f, dim, 10)) }}>{v}</div>
  );
};

// ---------- the question card and the five choices ----------
const FORM = T`2^{a} \cdot 3^{b} \cdot 5^{c}`;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many numbers of the form {mk(m1, <Tex tex={FORM} size={76} />)}, where <Tex tex="a" size={sz} />, <Tex tex="b" size={sz} /> and <Tex tex="c" size={sz} /> are {mk(m2, 'positive integers')}, have {mk(m3, 'exactly 30 positive divisors')}?
    </div>
  );
};
const VALS = ['3', '4', '6', '8', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[] }> = ({ x, y, size = 56, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i], 26);
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Bases y={290} start={0} />
    <Chip x={960} y={580} center start={wf(scene, 0, 'exactly')} color={VIO} soft size={64}>divisors: ?</Chip>
    <Chip x={960} y={722} center start={wf(scene, 0, 'thirty')} color={OK} size={64}>target: 30</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} m1={wf(scene, 1, 'take')} m2={wf(scene, 2, 'positive')} m3={wf(scene, 3, 'exactly')} />
    <ChoiceRow x={60} y={470} pulses={sq(scene, 4, 'three four six eight twelve')} />
    <Bases y={640} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [tTen, tFour, w1, w2, w5, wTen] = sq(scene, 0, 'ten four one two five ten');
  const one = wf(scene, 1, 'at least one', 2); // the 10 stays readable until here
  const ge = one + 6;
  const all = wf(scene, 1, 'all three');
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={436} size={52} />
      <Label x={90} y={565} center={false} start={tTen} end={one} size={110} weight={900}>10</Label>
      {[[w1, '1'], [w2, '2'], [w5, '5'], [wTen, '10']].map(([t, v], i) => (
        <Chip key={i} x={330 + i * 190} y={575} start={t as number} end={one} color={VIO} soft size={72}>{v}</Chip>
      ))}
      <Chip x={1180} y={575} start={tFour} end={one} color={OK} size={60}>4 divisors</Chip>
      <Bases y={620} start={one} />
      <Win from={ge} to={INF}>
        <SlotGe cxs={COLX} y={620} start={ge} all={all} />
      </Win>
    </>
  );
};
/** Slots showing "≥ 1" (drawn over the empty ones) with a glow when "all three" is said. */
const SlotGe: React.FC<{ cxs: number[]; y: number; start: number; all: number }> = ({ cxs, y, start, all }) => {
  const f = useCurrentFrame();
  const g = pulse(f, all, 30);
  return (
    <>
      {cxs.map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 120 + 118, top: y, width: 112, height: 112, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${VIO}`, background: VT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: VIO, opacity: ease(f, start + i * 4, 8), transform: `scale(${1 + 0.16 * g})`, boxShadow: g > 0.05 ? `0 0 ${28 * g}px ${VIO}` : 'none' }}>≥1</div>
      ))}
    </>
  );
};

// ---------- pause ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={520} size={52} />
    <Bases y={660} xs={[260, 680, 1100]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the recipe ----------
const Recipe: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const tF = wf(scene, 0, 'forty');
  const w0 = sq(scene, 0, 'two two two five', 'forty');
  const [z0, z1, z2, z3] = sq(scene, 1, 'zero one two three', 'divisor');
  const tIn = wf(scene, 1, 'in or out');
  const tOut = wf(scene, 1, 'in or out', 2);
  const e = sq(scene, 2, 'four two eight');
  const g = sq(scene, 2, 'one two four five eight ten twenty forty', 'divisors');
  return (
    <>
      <EqSplit x={100} y={160} size={76} end={L3} parts={[[T`40 =`, tF], [T`2`, w0[0]], [T`\times 2`, w0[1]], [T`\times 2`, w0[2]], [T`\times 5`, w0[3]]]} />
      <Label x={100} y={320} center={false} start={z0 - 20} end={g[0] - 6} size={56}>number of 2s</Label>
      {[z0, z1, z2, z3].map((t, i) => (
        <Chip key={i} x={560 + i * 140} y={316} start={t} end={g[0] - 6} color={VIO} soft size={60}>{i}</Chip>
      ))}
      <Chip x={1150} y={316} start={wf(scene, 1, 'four options')} end={g[0] - 6} color={OK} size={60}>4 options</Chip>
      <Label x={100} y={470} center={false} start={tIn - 20} end={g[0] - 6} size={56}>number of 5s</Label>
      <Chip x={560} y={466} start={tOut} end={g[0] - 6} color={VIO} soft size={60}>0</Chip>
      <Chip x={700} y={466} start={tIn} end={g[0] - 6} color={VIO} soft size={60}>1</Chip>
      <Chip x={850} y={466} start={wf(scene, 1, 'two options')} end={g[0] - 6} color={OK} size={60}>2 options</Chip>
      <EqSplit x={100} y={620} size={84} parts={[[T`4`, e[0]], [T`\times 2`, e[1]], [T`= 8`, e[2]]]} lastColor={OK} />
      <Win from={g[0] - 6}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const v = ['1', '2', '4', '8', '5', '10', '20', '40'][i];
          const t = [g[0], g[1], g[2], g[4], g[3], g[5], g[6], g[7]][i];
          return <DCell key={v} x={100 + (i % 4) * 190} y={330 + Math.floor(i / 4) * 120} v={v} t={t} row={Math.floor(i / 4)} />;
        })}
      </Win>
      <EqSplit x={100} y={160} size={76} parts={[[T`2^{3} \cdot 5^{1}`, wf(scene, 3, 'recipe')], [T`\to (3+1)(1+1)`, wf(scene, 3, 'add')], [T`= 8`, wf(scene, 3, 'multiply')]]} lastColor={OK} end={INF} />
    </>
  );
};
const DCell: React.FC<{ x: number; y: number; v: string; t: number; row: number }> = ({ x, y, v, t, row }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 170, height: 96, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${row === 0 ? VIO : GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, t, 8), transform: `scale(${Math.min(1.1, pop(f, t))})` }}>{v}</div>
  );
};

// ---------- solution 1: split the thirty ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 0, 'a plus'), tB = wf(scene, 0, 'b plus'), tC = wf(scene, 0, 'c plus'), t30 = wf(scene, 0, 'thirty');
  const ge = wf(scene, 1, 'at least two', 0, 0, 0);
  const p = sq(scene, 2, 'thirty two three five');
  const tPrime = wf(scene, 3, 'prime');
  const fl = sq(scene, 3, 'two three five', 'exactly');
  const m1 = wf(scene, 4, 'take one');
  const pw = sq(scene, 4, 'one two four', 'powers');
  const ts = [tA, tB, tC];
  const vals = ['2', '3', '5'];
  const slot: Row3 = [0, 1, 2].map((i) => (f >= pw[i] ? ['1', '2', '4'][i] : undefined)) as Row3;
  return (
    <>
      <EqSplit x={960} y={150} center size={84} parts={[[T`(a+1)`, tA], [T`(b+1)`, tB], [T`(c+1)`, tC], [T`= 30`, t30]]} />
      <Bases y={290} vals={slot} glows={[0, 1, 2].map((i) => pulse(f, pw[i])) as [number, number, number]} />
      {COLX.map((cx, i) => (
        <PBox key={i} cx={cx} y={485} start={ts[i]} tex={['a+1', 'b+1', 'c+1'][i]} val={vals[i]} valAt={fl[i] + 14} />
      ))}
      {COLX.map((cx, i) => (
        <Chip key={i} x={cx} y={600} center start={ge + i * 6} end={tPrime} color={VIO} soft size={56}>≥ 2</Chip>
      ))}
      <EqSplit x={960} y={715} center size={80} end={tPrime} parts={[[T`30 =`, p[0]], [T`2`, p[1]], [T`\times 3`, p[2]], [T`\times 5`, p[3]]]} />
      {COLX.map((cx, i) => (
        <Fly key={i} x0={780 + i * 180} y0={770} x1={cx} y1={535} appear={tPrime} flyAt={fl[i]} v={vals[i]} />
      ))}
      <Chip x={960} y={725} center start={wf(scene, 3, 'some order')} color={VIO} soft size={52}>one example order</Chip>
      {COLX.map((cx, i) => (
        <Chip key={i} x={cx} y={600} center start={m1 + i * 6} color={RED} soft size={56}>− 1</Chip>
      ))}
    </>
  );
};

// ---------- solution 1: the orders ----------
const Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [tPow] = sq(scene, 0, 'powers');
  const [tTake, tAny, tThem] = sq(scene, 0, 'take any them', 'prime two can');
  const t3c = wf(scene, 0, 'three choices');
  const tTakes = wf(scene, 1, 'takes');
  const tOf = wf(scene, 1, 'of the two', 2);
  const tLeft = wf(scene, 1, 'left over');
  const t2c = wf(scene, 1, 'two left');
  const tFive = wf(scene, 1, 'five gets');
  const tLast = wf(scene, 1, 'last one');
  const v1 = seqv<string | undefined>(f, [[tTake, '1'], [tAny, '2'], [tThem, '4'], [t3c + 8, '2']], undefined);
  const v2 = seqv<string | undefined>(f, [[tTakes, '1'], [tOf, '4'], [tLeft, '1']], undefined);
  const v3 = seqv<string | undefined>(f, [[tLast, '4']], undefined);
  const s3 = sq(scene, 2, 'three two one');
  const t6 = wf(scene, 3, 'six');
  return (
    <>
      <Bases y={210} vals={[v1, v2, v3]} glows={[pulse(f, tTake), pulse(f, tTakes), pulse(f, tLast)]} />
      <PCard x={810} y={520} v="1" start={tPow} dim={tLeft} />
      <PCard x={960} y={520} v="2" start={tPow + 4} dim={t3c + 8} />
      <PCard x={1110} y={520} v="4" start={tPow + 8} dim={tLast} />
      <Chip x={COLX[0]} y={405} center start={t3c} color={OK} size={56}>3 choices</Chip>
      <Chip x={COLX[1]} y={405} center start={t2c} color={OK} size={56}>2 choices</Chip>
      <Chip x={COLX[2]} y={405} center start={tFive} color={OK} size={56}>1 choice</Chip>
      <Label x={1480} y={540} start={tLeft} size={48} color={GREY}>one example order</Label>
      <EqSplit x={780} y={690} center size={92} lastColor={OK} parts={[[T`3`, s3[0]], [T`\times 2`, s3[1]], [T`\times 1`, s3[2]], [T`= 6`, t6]]} />
      <Ans x={1640} y={750} start={lineEnd(scene, 4)}>C ✓</Ans>
    </>
  );
};

// ---------- solution 2: the table ----------
const COLS2 = [70, 275, 430, 830];
const PX = 1040; // right panel of the table scene
const TRow: React.FC<{ y: number; a: [string, number]; rest: [string, number]; splits?: Part[]; ways?: [string, number]; bad?: [string, number] }> = ({ y, a, rest, splits, ways, bad }) => (
  <>
    <EqSplit x={COLS2[0]} y={y} size={60} parts={[[a[0], a[1]]]} />
    <EqSplit x={COLS2[1]} y={y} size={60} parts={[[rest[0], rest[1]]]} />
    {splits && <EqSplit x={COLS2[2]} y={y} size={60} parts={splits} />}
    {ways && <Label x={COLS2[3] + 60} y={y} start={ways[1]} color={OK} size={60} weight={900}>{ways[0]}</Label>}
    {bad && <Label x={COLS2[2]} y={y + 4} center={false} start={bad[1]} color={RED} size={54} weight={900}>{bad[0]}</Label>}
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const [tA] = sq(scene, 0, 'plus');
  const tAtLeast = wf(scene, 0, 'at least two');
  const r2 = sq(scene, 1, 'two fifteen three five five three');
  const r3 = sq(scene, 2, 'three ten two five five two');
  const r5 = sq(scene, 3, 'five six two three three two');
  const r6 = sq(scene, 4, 'six ten fifteen prime');
  const r30 = sq(scene, 5, 'thirty one fails');
  const eq6 = sq(scene, 5, 'three two six', 'fails');
  const tSm = wf(scene, 6, 'smallest');
  const tOth = wf(scene, 6, 'these numbers');
  const f720 = sq(scene, 6, 'sixteen nine five seven', 'is');
  const Y = (i: number) => 236 + i * 84;
  return (
    <>
      <EqSplit x={COLS2[0]} y={150} size={60} parts={[[T`a+1`, tA]]} />
      <EqSplit x={COLS2[1]} y={150} size={60} parts={[[T`\text{rest}`, r2[0]]]} />
      <EqSplit x={COLS2[3]} y={150} size={60} parts={[[T`\text{ways}`, r2[0]]]} />
      <Chip x={PX} y={132} start={tAtLeast} color={VIO} soft size={60}>a + 1 ≥ 2</Chip>
      <EqSplit x={PX} y={256} size={60} parts={[[T`\text{rest} = (b+1)(c+1)`, r2[1]]]} />
      <TRow y={Y(0)} a={['2', r2[0]]} rest={['15', r2[1]]} splits={[[T`3 \times 5`, r2[2]], [T`,\; 5`, r2[4]], [T`\times 3`, r2[5]]]} ways={['2', r2[5] + 14]} />
      <TRow y={Y(1)} a={['3', r3[0]]} rest={['10', r3[1]]} splits={[[T`2 \times 5`, r3[2]], [T`,\; 5`, r3[4]], [T`\times 2`, r3[5]]]} ways={['2', r3[5] + 14]} />
      <TRow y={Y(2)} a={['5', r5[0]]} rest={['6', r5[1]]} splits={[[T`2 \times 3`, r5[2]], [T`,\; 3`, r5[4]], [T`\times 2`, r5[5]]]} ways={['2', r5[5] + 14]} />
      <TRow y={Y(3)} a={['6', r6[0]]} rest={['5', r6[3]]} bad={['prime ✗', r6[3] + 4]} />
      <TRow y={Y(4)} a={['10', r6[1]]} rest={['3', r6[3] + 10]} bad={['prime ✗', r6[3] + 14]} />
      <TRow y={Y(5)} a={['15', r6[2]]} rest={['2', r6[3] + 20]} bad={['prime ✗', r6[3] + 24]} />
      <TRow y={Y(6)} a={['30', r30[0]]} rest={['1', r30[1]]} bad={['✗', r30[2]]} />
      <EqSplit x={PX} y={350} size={76} lastColor={OK} parts={[[T`3`, eq6[0]], [T`\times 2`, eq6[1]], [T`= 6`, eq6[2]]]} />
      <EqSplit x={PX} y={470} size={80} parts={[[T`2^{4} \times 3^{2} \times 5`, tSm]]} />
      <EqSplit x={PX} y={580} size={76} lastColor={OK} parts={[[T`16`, f720[0]], [T`\times 9`, f720[1]], [T`\times 5`, f720[2]], [T`= 720`, f720[3]]]} />
      <Label x={PX} y={690} center={false} start={tOth} size={48} color={GREY}>the other five:</Label>
      <div style={{ position: 'absolute', left: PX, top: 750, display: 'flex', gap: 10, whiteSpace: 'nowrap' }}>
        {['1200', '1620', '4050', '7500', '11250'].map((v, i) => <Mini key={v} t={tOth + 6 + i * 5} v={v} />)}
      </div>
    </>
  );
};
const Mini: React.FC<{ t: number; v: string }> = ({ t, v }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, t, 8), background: '#fff', border: `4px solid ${GREY}`, borderRadius: 14, padding: '2px 10px', fontSize: 48, fontWeight: 800, color: INK }}>{v}</span>;
};

// ---------- traps ----------
const TrapChip: React.FC<{ letter: string; v: string; start: number; end: number; strikeAt: number }> = ({ letter, v, start, end, strikeAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = ease(f, strikeAt, 10);
  return (
    <div style={{ position: 'absolute', left: 120, top: 150, borderRadius: 24, border: `6px solid ${RED}`, background: '#fff', padding: '6px 34px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ color: RED }}>{letter}</span> {v}
      <div style={{ position: 'absolute', left: 14, top: '50%', height: 8, width: `${s * 100 - 8}%`, background: RED, borderRadius: 4 }} />
    </div>
  );
};
const ORDERS = ['1, 2, 4', '1, 4, 2', '2, 1, 4', '2, 4, 1', '4, 1, 2', '4, 2, 1'];
const OCell: React.FC<{ i: number; start: number; solidAt?: number }> = ({ i, start, solidAt = start }) => {
  const f = useCurrentFrame();
  const solid = f >= solidAt;
  return (
    <div style={{ position: 'absolute', left: 280 + (i % 3) * 460, top: 290 + Math.floor(i / 3) * 130, width: 400, height: 110, boxSizing: 'border-box', borderRadius: 22, background: solid ? '#fff' : 'transparent', border: `6px ${solid ? 'solid' : 'dashed'} ${solid ? VIO : GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: solid ? INK : GREY, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, solid ? solidAt : start))})` }}>
      {solid ? ORDERS[i] : '?'}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const E = [0, 1, 2, 3, 4].map((i) => lineEnd(scene, i));
  // A: the 4 visits each base, then the other two powers swap
  const a4 = [wf(scene, 0, 'chose'), wf(scene, 0, 'prime'), wf(scene, 0, 'power')];
  const swap = wf(scene, 1, 'swap');
  const A: Row3 = f < L[1]
    ? seqv<Row3>(f, [[a4[0], ['4', undefined, undefined]], [a4[1], [undefined, '4', undefined]], [a4[2], [undefined, undefined, '4']]], [undefined, undefined, undefined])
    : f < L[2] ? seqv<Row3>(f, [[L[1], ['4', '1', '2']], [swap, ['4', '2', '1']]], ['4', '1', '2'])
    : ['1', '2', '4'];
  const gl: [number, number, number] = f < L[1] ? [pulse(f, a4[0]), pulse(f, a4[1]), pulse(f, a4[2])] : [0, pulse(f, swap), pulse(f, swap)];
  const d3 = sq(scene, 2, 'multiplied the powers one');
  const ords = sq(scene, 3, 'list missed', 'your');
    const dbl = wf(scene, 4, 'doubled');
  const already = wf(scene, 4, 'already');
  return (
    <>
      <TrapChip letter="A" v="3" start={L[0]} end={L[2]} strikeAt={E[1] - 20} />
      <TrapChip letter="D" v="8" start={L[2]} end={L[3]} strikeAt={E[2] - 20} />
      <TrapChip letter="B" v="4" start={L[3]} end={L[4]} strikeAt={E[3] - 20} />
      <TrapChip letter="E" v="12" start={L[4]} end={INF} strikeAt={E[4] - 20} />
      <Win from={L[0]} to={L[3]}>
        <Bases y={320} vals={A} glows={gl} />
      </Win>
      <Chip x={960} y={580} center start={wf(scene, 1, 'each of those')} end={L[2]} color={OK} size={56}>each choice: 2 numbers</Chip>
      <EqSplit x={960} y={600} center size={84} end={L[3]} parts={[[T`1`, d3[0]], [T`\times 2`, d3[1]], [T`\times 4`, d3[2]], [T`= 8`, d3[3]]]} />
      <Win from={L[3]}>
        <Label x={960} y={175} start={L[3]} size={52} color={GREY}>powers on 2, 3, 5</Label>
        {[0, 1, 2, 3].map((i) => <OCell key={i} i={i} start={wf(scene, 3, 'your list') + i * 8} />)}
        {[4, 5].map((i) => <OCell key={i} i={i} start={ords[1] + (i - 4) * 8} solidAt={dbl} />)}
      </Win>
      <Chip x={960} y={590} center start={wf(scene, 3, 'two orders')} end={L[4]} color={RED} soft size={60}>missed 2</Chip>
      <EqSplit x={960} y={580} center size={84} parts={[[T`6`, dbl], [f < already ? T`\times 2` : T`\cancel{\times 2}`, dbl + 6]]} />
      <Label x={960} y={720} start={already} size={56} color={OK}>every order is already here</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Same form: {mk(m1, <Tex tex={FORM} size={76} />)}, with <Tex tex="a" size={sz} />, <Tex tex="b" size={sz} /> and <Tex tex="c" size={sz} /> positive integers. How many have {mk(m2, 'exactly 18 positive divisors')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1800} sz={54} m1={wf(scene, 0, 'same form')} m2={wf(scene, 1, 'eighteen')} />
    <Bases y={520} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} sz={50} />
    <Bases y={560} xs={[260, 680, 1100]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const e = sq(scene, 0, 'eighteen two three three');
  const tPlus = wf(scene, 0, 'plus');
  const pw = sq(scene, 1, 'one two two', 'powers');
  const tTake = wf(scene, 1, 'take one');
  const tSwap = wf(scene, 2, 'swapping');
  const tNo = wf(scene, 2, 'nothing');
  const c = sq(scene, 3, 'choose gets one', 'just');
  const t3 = wf(scene, 4, 'three');
  const end = lineEnd(scene, 4);
  const states: Row3[] = [['1', '2', '2'], ['2', '1', '2'], ['2', '2', '1']];
  const vals: Row3 = f < L[1] ? [undefined, undefined, undefined]
    : f < L[3] ? [f >= pw[0] ? '1' : undefined, f >= pw[1] ? '2' : undefined, f >= pw[2] ? '2' : undefined]
    : f < L[4] ? seqv<Row3>(f, [[c[0], states[0]], [c[1], states[1]], [c[2], states[2]]], states[0])
    : states[2];
  const gl: [number, number, number] = f < L[3] ? [0, pulse(f, tSwap), pulse(f, tSwap)] : [pulse(f, c[0]), pulse(f, c[1]), pulse(f, c[2])];
  return (
    <>
      <EqSplit x={960} y={150} center size={84} parts={[[T`18 =`, e[0]], [T`2`, e[1]], [T`\times 3`, e[2]], [T`\times 3`, e[3]]]} />
      <Bases y={290} vals={vals} glows={gl} />
      {COLX.map((cx, i) => (
        <PBox key={i} cx={cx} y={500} start={tPlus + i * 6} tex={['a+1', 'b+1', 'c+1'][i]} val={String(Number(vals[i] ?? ['1', '2', '2'][i]) + 1)} valAt={tPlus + i * 6 + 8} />
      ))}
      {COLX.map((cx, i) => (
        <Chip key={i} x={cx} y={622} center start={tTake + i * 6} end={L[2]} color={RED} soft size={56}>− 1</Chip>
      ))}
      <Label x={1200} y={330} start={tSwap} end={L[3]} size={96} weight={900} color={VIO}>⇄</Label>
      <Chip x={960} y={630} center start={tNo} end={L[3]} color={OK} size={56}>nothing changes</Chip>
      <EqSplit x={960} y={630} center size={92} lastColor={OK} parts={[[T`3 \text{ numbers}`, t3]]} />
      <Confetti x={1400} y={620} start={t3} seed={13} />
      <Chime start={end} />
      {[['450', 0], ['300', 1], ['180', 2]].map(([v, i]) => (
        <Chip key={v} x={960 + ((i as number) - 1) * 300} y={770} center start={end + 4 + (i as number) * 6} color={GREY} soft size={52}>{v}</Chip>
      ))}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = sq(scene, 0, 'add each multiply divisor');
  const tSplit = wf(scene, 1, 'split');
  const tOrd = wf(scene, 1, 'orders');
  return (
    <>
      <EqSplit x={960} y={200} center size={84} parts={[[T`(a+1)`, a[0]], [T`(b+1)`, a[1] + 10], [T`(c+1)`, a[2]], [T`= \text{divisors}`, a[3]]]} />
      <EqSplit x={960} y={400} center size={80} parts={[[T`30 = 2 \times 3 \times 5`, tSplit]]} />
      <EqSplit x={960} y={540} center size={80} parts={[[T`3 \times 2 \times 1 = 6`, tOrd]]} lastColor={OK} />
      <Chip x={960} y={700} center start={wf(scene, 2, 'twenty')} color={VIO} soft size={64}>20 divisors?</Chip>
      <SignOff start={at(scene, 2, 0.5)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-recipe': Recipe,
  'sol1-split': Split,
  'sol1-orders': Orders,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the bases 2, 3, 5 with an empty "?" exponent slot each. No powers, no count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fill the', <span key="p" style={{ color: RED }}>Powers</span>]}>
    <div style={{ position: 'relative', width: 660, height: 220 }}>
      {BASES.map((b, i) => (
        <div key={b} style={{ position: 'absolute', left: i * 225, top: 0 }}>
          <ThumbBase b={b} />
        </div>
      ))}
    </div>
  </ThumbFrame>
);
const ThumbBase: React.FC<{ b: string }> = ({ b }) => (
  <div style={{ position: 'relative', width: 200, height: 210 }}>
    <div style={{ position: 'absolute', left: 0, top: 48, fontSize: 156, fontWeight: 900, lineHeight: 1, color: INK }}>{b}</div>
    <div style={{ position: 'absolute', left: 100, top: 0, width: 108, height: 108, boxSizing: 'border-box', borderRadius: 22, border: `7px dashed ${VIO}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: VIO }}>?</div>
  </div>
);

export type { Scene };
