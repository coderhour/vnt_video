import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-mia-ends-at-ninety-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;
const EDGE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 28,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>{t}</span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the chain: [pick ?] -> + a -> x ? -> - b -> [end] ----------
type Boxes = { l: number; w: number; c: number }[];
const dims = (compact: boolean) => (compact ? { pw: 230, ow: 150, ew: 170, gap: 60, h: 96, fs: 52 } : { pw: 270, ow: 200, ew: 230, gap: 88, h: 112, fs: 60 });
const boxes = (compact: boolean, x0?: number): Boxes => {
  const d = dims(compact);
  const ws = [d.pw, d.ow, d.ow, d.ow, d.ew];
  let x = x0 ?? (compact ? 60 : (1920 - (d.pw + 3 * d.ow + d.ew + 4 * d.gap)) / 2);
  return ws.map((w) => {
    const b = { l: x, w, c: x + w / 2 };
    x += w + d.gap;
    return b;
  });
};
type ChainT = { pick: number; plus: number; mul: number; minus: number; end: number };
const SHOWN: ChainT = { pick: -99, plus: -99, mul: -99, minus: -99, end: -99 };
const Chain: React.FC<{ y: number; compact?: boolean; name: string; add: number; sub: number; endV: number; t?: ChainT; pulses?: [number, number][]; glow?: number; blank?: boolean }> = ({
  y, compact = false, name, add, sub, endV, t = SHOWN, pulses = [], glow = INF, blank = false,
}) => {
  const f = useCurrentFrame();
  const d = dims(compact);
  const B = boxes(compact);
  const ts = [t.pick, t.plus, t.mul, t.minus, t.end];
  const q = <span style={{ color: VIO }}>?</span>;
  const txt: React.ReactNode[] = blank
    ? [q, '', q, '', String(endV)]
    : [<span>{name} {q}</span>, `+ ${add}`, <span>× {q}</span>, `− ${sub}`, String(endV)];
  return (
    <>
      {B.map((b, i) => {
        const s = ts[i];
        if (f < s - 1) return null;
        const pl = pulses.find(([k, a]) => k === i && f >= a && f < a + 26);
        const pv = pl ? Math.sin((Math.PI * (f - pl[1])) / 26) : 0;
        const isQ = i === 0 || i === 2;
        const gl = i === 4 && f >= glow ? 0.5 + 0.5 * Math.sin((f - glow) / 6) : 0;
        return (
          <div key={i}>
            {i > 0 && (
              <div style={{ position: 'absolute', left: B[i - 1].l + B[i - 1].w, top: y, width: d.gap, height: d.h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: MET, opacity: ease(f, s, 8) }}>→</div>
            )}
            <div style={{ position: 'absolute', left: b.l, top: y, width: b.w, height: d.h, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: d.fs, fontWeight: 900, color: INK,
              background: isQ ? VT : '#fff', border: `${i === 4 ? 6 : 5}px solid ${isQ ? VIO : i === 4 ? OK : EDGE}`, opacity: ease(f, s, 8), transform: `scale(${(i === 4 ? 1 : Math.min(1.08, pop(f, s))) * (1 + 0.12 * pv)})`,
              boxShadow: gl > 0 ? `0 0 ${18 + 26 * gl}px ${OK}` : '0 4px 12px rgba(30,40,80,0.08)' }}>
              {txt[i]}
            </div>
          </div>
        );
      })}
    </>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => (
  <Chip x={x} y={y} center start={start} end={end} color={VIO} soft size={48}>{children}</Chip>
);

/** The way back: from the end box down, left, an arrow into a chip with the value before the last step. */
const BackArrow: React.FC<{ b: Boxes; y: number; yy: number; start: number; label: string; value: string; vstart: number; end?: number }> = ({ b, y, yy, start, label, value, vstart, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gx = (b[2].l + b[2].w + b[3].l) / 2;
  const xs = b[4].c, xe = gx + 90;
  const p = ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${xs} ${y} L ${xs} ${yy} L ${xe} ${yy}`} pathLength={1} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
        {p > 0.95 && <polygon points={`${xe - 4},${yy} ${xe + 20},${yy - 15} ${xe + 20},${yy + 15}`} fill={VIO} />}
      </svg>
      <Label x={(xs + xe) / 2 + 40} y={yy - 78} start={start + 10} size={56} color={VIO}>{label}</Label>
      <Chip x={gx} y={yy - 40} center start={vstart} color={VIO} size={56}>{value}</Chip>
    </div>
  );
};

// ---------- pair tiles ----------
type NS = { c?: string; strike?: boolean; ring?: string; dash?: boolean };
const PCOL = [400, 960, 1520];
const PairTile: React.FC<{ i: number; y: number; a: number; b: number; start: number; ns?: (f: number, k: 0 | 1) => NS; ts?: (f: number) => NS; end?: number; sz?: number }> = ({ i, y, a, b, start, ns, ts, end = INF, sz = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = ts ? ts(f) : {};
  const cell = (n: number, k: 0 | 1) => {
    const s = ns ? ns(f, k) : {};
    return (
      <span style={{ color: s.c ?? INK, textDecoration: s.strike ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 7, padding: '0 12px', borderRadius: 14, border: `4px ${s.dash ? 'dashed' : 'solid'} ${s.ring ?? 'transparent'}` }}>{n}</span>
    );
  };
  return (
    <div style={{ position: 'absolute', left: PCOL[i % 3] - 220, top: y, width: 440, height: 80, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `5px ${t.dash ? 'dashed' : 'solid'} ${t.ring ?? EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: sz, fontWeight: 900, whiteSpace: 'nowrap',
      opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 16}px)` }}>
      {cell(a, 0)}<span style={{ color: MET }}>×</span>{cell(b, 1)}
    </div>
  );
};
const P96: [number, number][] = [[1, 96], [2, 48], [3, 32], [4, 24], [6, 16], [8, 12]];
const P72: [number, number][] = [[1, 72], [2, 36], [3, 24], [4, 18], [6, 12], [8, 9]];

// ---------- the question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Mia picks {mk(m1, 'a positive whole number')}. She adds 6, then multiplies by {mk(m2, 'a whole number greater than 1')}, then subtracts 4. She gets 92. How many different numbers could Mia have picked?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['4', '5', '6', '7', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; bad?: [number, number][]; greenAt?: number }> = ({ x, y, size, pulses = [], bad = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const b = bad.find(([k, a]) => k === i && f >= a);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : b ? RED : C.card, color: green || b ? '#fff' : C.ink, border: `4px solid ${green ? OK : b ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green || b ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : b ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tMia = wf(scene, 0, 'mia');
  const tTwo = wf(scene, 0, 'two');
  const tEnd = wf(scene, 0, 'ninety');
  return (
    <>
      <Chip x={960} y={280} center start={tMia} color={GRN} size={60}>Mia</Chip>
      <Chain y={440} name="" add={6} sub={4} endV={92} blank t={{ pick: tTwo, plus: 6, mul: tTwo + 10, minus: 10, end: tEnd }} glow={tEnd + 6} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['four', 'five', 'six', 'seven', 'eight'].map((w) => wf(scene, 3, w));
  const t: ChainT = { pick: wf(scene, 1, 'picks'), plus: wf(scene, 1, 'adds six', 1), mul: wf(scene, 2, 'multiplies'), minus: wf(scene, 2, 'subtracts four', 1), end: wf(scene, 2, 'ninety') };
  return (
    <>
      <QCard y={200} w={1800} sz={48} m1={wf(scene, 1, 'positive')} m2={wf(scene, 2, 'whole number')} />
      <Chain y={500} name="Pick" add={6} sub={4} endV={92} t={t} />
      <Tag x={boxes(false)[2].c} y={630} start={wf(scene, 2, 'greater than one', 2)}>more than 1</Tag>
      <ChoiceRow x={150} y={740} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const B = boxes(false);
  return (
    <>
      <QCard y={200} w={1800} sz={48} />
      <Chain y={500} name="Pick" add={6} sub={4} endV={92} pulses={[[0, wf(scene, 0, 'picked')], [2, wf(scene, 0, 'multiplied')]]} />
      <Tag x={B[0].c} y={630} start={wf(scene, 1, 'at least one', 2)}>at least 1</Tag>
      <Tag x={B[2].c} y={630} start={wf(scene, 1, 'at least two', 2)}>at least 2</Tag>
      <ChoiceRow x={150} y={740} size={56} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <Chain y={500} compact name="Pick" add={6} sub={4} endV={92} />
    <ChoiceRow x={60} y={660} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: undo ----------
const Undo: SceneComponent = ({ scene }) => {
  const B = boxes(false);
  return (
    <>
      <Chain y={170} name="Pick" add={6} sub={4} endV={92} pulses={[[3, wf(scene, 0, 'last one')]]} />
      <BackArrow b={B} y={282} yy={400} start={wf(scene, 1, 'just before')} label="+ 4" value="96" vstart={wf(scene, 1, 'had ninety six', 1)} />
      <EqSplit x={960} y={520} center size={64} parts={[[W('(pick + 6)'), wf(scene, 2, 'pick plus six')], [W('× multiplier'), wf(scene, 2, 'times the multiplier')], [W('= 96'), wf(scene, 2, 'multiplier')]]} />
      <Label x={960} y={650} start={wf(scene, 3, 'factor')} size={64} color={VIO}>pick + 6 is a factor of 96</Label>
      <Label x={960} y={740} start={wf(scene, 3, 'nothing left')} size={56} color={INK}>divides 96 with nothing left over</Label>
    </>
  );
};

// ---------- solution 1: list the pairs ----------
const List: SceneComponent = ({ scene }) => {
  const n3 = sq(scene, 2, 'five seven nine');
  const tiles = [
    wf(scene, 0, 'one and ninety six'), wf(scene, 0, 'two and forty eight'), wf(scene, 0, 'three and thirty two'),
    wf(scene, 1, 'four and twenty four'), wf(scene, 1, 'six and sixteen'), wf(scene, 1, 'eight and twelve'),
  ];
  return (
    <>
      <Label x={960} y={160} start={wf(scene, 0, 'factors')} size={60} color={VIO}>factor pairs of 96</Label>
      {P96.map(([a, b], i) => <PairTile key={i} i={i} y={i < 3 ? 260 : 370} a={a} b={b} start={tiles[i]} />)}
      {[5, 7, 9].map((n, i) => (
        <Chip key={n} x={470 + i * 190} y={510} center start={n3[i]} color={MET} soft size={56}><span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 7 }}>{n}</span></Chip>
      ))}
      <Label x={1330} y={520} start={wf(scene, 2, "don't divide")} size={56} color={RED}>don't divide 96</Label>
      <Label x={960} y={650} start={wf(scene, 2, 'from ten')} size={60} color={VIO}>from 10 on, the pairs repeat</Label>
      <Label x={960} y={735} start={wf(scene, 2, 'pairs just')} size={52}>10 × 10 = 100, already past 96</Label>
    </>
  );
};

// ---------- solution 1: which ones fit ----------
const FAC = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 96];
const fx = (i: number) => 160 + 135 * i + 67;
const Fit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const crossLow = sq(scene, 0, 'one two three four six', 'cross out');
  const t96 = wf(scene, 1, 'ninety');
  const keep = sq(scene, 2, 'eight twelve sixteen twenty thirty forty');
  const picks = sq(scene, 4, 'two six ten eighteen twenty forty', 'picked');
  const crossAt = (n: number) => (n === 96 ? t96 : crossLow[[1, 2, 3, 4, 6].indexOf(n)]);
  const keepIdx = [8, 12, 16, 24, 32, 48];
  const L4 = at(scene, 3), L6 = at(scene, 5);
  const test = sq(scene, 5, 'two eight ninety ninety', 'smallest pick');
  return (
    <>
      <Label x={960} y={116} start={0} size={50} color={VIO}>factors of 96, in order</Label>
      {FAC.map((n, i) => {
        const cr = n === 96 || n < 7 ? crossAt(n) : INF;
        const crossed = f >= cr;
        const kp = keepIdx.indexOf(n);
        const kept = kp >= 0 && f >= keep[kp];
        return (
          <div key={n} style={{ position: 'absolute', left: fx(i) - 60, top: 190, width: 120, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900,
            color: crossed ? MET : INK, background: kept ? 'rgba(33,196,93,0.2)' : '#fff', border: `5px solid ${kept ? OK : crossed ? '#e3e6ee' : EDGE}`, opacity: crossed ? 0.55 : 1, textDecoration: crossed ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 7, ...fadeUp(f, 0, 8) }}>{n}</div>
        );
      })}
      <Label x={640} y={300} start={wf(scene, 0, 'at least seven', 2)} end={L4} size={56} color={VIO}>pick + 6 is at least 7</Label>
      <Label x={fx(11)} y={300} start={wf(scene, 1, 'one') } end={L4} size={56} color={RED}>× 1</Label>
      {keepIdx.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: fx(5 + i) - 60, top: 430, width: 120, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#fff', background: VIO, opacity: ease(f, picks[i], 8), transform: `scale(${Math.min(1.1, pop(f, picks[i]))})` }}>{n - 6}</div>
      ))}
      <Label x={680} y={440} start={picks[0] - 20} size={56} color={VIO}>− 6 each</Label>
      <Win from={L4} to={L6}>
        <Badge x={420} y={650} value="6" start={L4} size={220} />
        <Label x={420} y={770} start={L4 + 8} size={52} color={OK}>possible picks</Label>
        <Confetti x={420} y={650} start={L4} seed={3} />
      </Win>
      <EqSplit x={960} y={640} center size={64} parts={[[W('2 + 6 = 8'), test[1]], [W('8 × 12 = 96'), test[2]], [W('96 − 4 = 92'), test[3]]]} lastColor={OK} gap={90} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: try each multiplier ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const a = sq(scene, 1, 'two forty three thirty four twenty');
  const b = sq(scene, 2, 'six sixteen eight twelve twelve eight');
  const rows: [number, number, number, number][] = [
    [2, 48, a[0], a[1]], [3, 32, a[2], a[3]], [4, 24, a[4], a[5]], [6, 16, b[0], b[1]], [8, 12, b[2], b[3]], [12, 8, b[4], b[5]],
  ];
  const bad = sq(scene, 3, 'five seven nine ten eleven');
  const MUL = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const good = [2, 3, 4, 6, 8, 12];
  const tg = (m: number) => rows[good.indexOf(m)][2];
  const tb = (m: number) => bad[[5, 7, 9, 10, 11].indexOf(m)];
  const t16 = wf(scene, 4, 'sixteen');
  const t6 = wf(scene, 4, 'gives six', 1);
  const all = wf(scene, 6, 'six multipliers');
  const rowY = (i: number) => 340 + i * 70;
  const cell = (x: number, w: number, y: number, txt: string, s: number, col: string, bg: string, bd: string) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 66, boxSizing: 'border-box', borderRadius: 14, background: bg, border: `4px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: col, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>{txt}</div>
  );
  return (
    <>
      {MUL.map((m, i) => {
        const g = good.includes(m);
        const s = g ? tg(m) : tb(m);
        const on = f >= s;
        return (
          <div key={m} style={{ position: 'absolute', left: 230 + i * 130 - 50, top: 170, width: 100, height: 80, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900,
            color: on && !g ? MET : INK, background: on && g ? 'rgba(33,196,93,0.2)' : '#fff', border: `5px solid ${on ? (g ? OK : '#e3e6ee') : EDGE}`, opacity: on && !g ? 0.5 : 1, textDecoration: on && !g ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 7, ...fadeUp(f, wf(scene, 0, 'multipliers'), 8) }}>{m}</div>
        );
      })}
      <Label x={310} y={266} start={wf(scene, 0, 'divide')} size={52} color={VIO}>multiplier</Label>
      <Label x={720} y={266} start={wf(scene, 0, 'divide')} size={52} color={VIO}>96 ÷ multiplier</Label>
      {rows.map(([m, r, s1, s2], i) => {
        const hot = f >= all;
        const bd = hot ? OK : EDGE;
        const bg = hot ? 'rgba(33,196,93,0.18)' : '#fff';
        return (
          <div key={m}>
            {cell(160, 300, rowY(i), String(m), s1, INK, bg, bd)}
            {cell(480, 480, rowY(i), String(r), s2, INK, bg, bd)}
          </div>
        );
      })}
      {cell(160, 300, rowY(6), '16', t16, RED, '#fff', RED)}
      {cell(480, 480, rowY(6), '6', t6, RED, '#fff', RED)}
      <Label x={1020} y={400} center={false} start={wf(scene, 2, 'at least seven', 2)} end={L[4]} size={56} color={OK} w={820}>each result is at least 7</Label>
      <Label x={1020} y={rowY(6) - 6} center={false} start={wf(scene, 4, 'zero')} size={56} color={RED} w={820}>pick + 6 = 6, so pick = 0</Label>
      <Label x={1020} y={520} center={false} start={wf(scene, 5, 'bigger')} size={56} color={VIO} w={820}>bigger multiplier: less than 6</Label>
      <Label x={1020} y={640} center={false} start={all} size={60} color={OK} w={820}>6 multipliers, 6 picks</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = INF;
  const t = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const t96 = t(0, 'ninety');
  const t2_96 = t(1, 'ninety');
  const t2_6 = t(1, 'also six', 1);
  const tBig = t(2, 'bigger number');
  const tDrop = t(2, 'dropped ninety six', 1);
  const t8 = t(3, 'eight');
  const tNever = t(4, 'never found');
  const hdr = (s: string, a: number, b: number) => <Chip x={140} y={363} start={a} end={b} color={RED} size={56}>{s} ✗</Chip>;
  const ns = (ti: number) => (f: number, k: 0 | 1): NS => {
    if (ti === 0 && k === 1 && f < L[4]) {
      if (f >= tDrop) return { c: MET, strike: true, ring: RED };
      if (f >= tBig) return { ring: VIO };
      if (f >= t2_96 && f < L[2]) return { c: RED, ring: RED };
      if (f >= t96 && f < L[1]) return { c: RED, ring: RED };
    }
    if (ti === 4 && k === 0 && f >= t2_6 && f < L[2]) return { c: RED, ring: RED };
    if (ti > 0 && k === 1 && f >= tBig && f < L[4]) return { ring: VIO };
    if (ti === 5 && k === 0 && f >= t8 && f < L[4]) return { c: RED, ring: RED, dash: true };
    return {};
  };
  const ts = (ti: number) => (f: number): NS => (ti === 5 && f >= tNever ? { ring: RED, dash: true } : {});
  return (
    <>
      {P96.map(([a, b], i) => <PairTile key={i} i={i} y={i < 3 ? 165 : 255} a={a} b={b} start={-99} ns={ns(i)} ts={ts(i)} sz={56} />)}
      <Card x={100} y={350} w={1720} h={350} start={0} />
      {hdr('D · 7', L[0], L[1])}
      {hdr('E · 8', L[1], L[2])}
      {hdr('B · 5', L[2], L[4])}
      {hdr('A · 4', L[4], end)}
      <Label x={170} y={467} center={false} start={t(0, 'multiplying by one')} end={L[1]} size={56} color={RED}>96 → multiplier 1</Label>
      <Label x={170} y={552} center={false} start={t(0, 'multiplier must be')} end={L[1]} size={56} color={INK}>the multiplier must be more than 1</Label>
      <Label x={170} y={467} center={false} start={t2_96} end={L[2]} size={56} color={RED}>96 → multiplier 1</Label>
      <Label x={170} y={540} center={false} start={t2_6} end={L[2]} size={56} color={RED}>6 → pick + 6 = 6, so pick = 0</Label>
      <Label x={170} y={613} center={false} start={t(1, "zero isn't")} end={L[2]} size={56} color={INK}>0 isn't positive</Label>
      <Label x={170} y={467} center={false} start={tBig} end={L[4]} size={56} color={VIO}>only the bigger number of each pair</Label>
      <Label x={170} y={540} center={false} start={tDrop} end={L[4]} size={56} color={RED}>and 96 dropped</Label>
      <Label x={170} y={613} center={false} start={t(3, 'loses')} end={L[4]} size={56} color={RED}>loses 8, which is at least 7</Label>
      <Label x={170} y={467} center={false} start={t(4, 'stopped')} size={56} color={INK}>stopped at 6 × 16</Label>
      <Label x={170} y={540} center={false} start={tNever} size={56} color={RED}>never found 8 × 12</Label>
      <ChoiceRow x={150} y={724} size={48} greenAt={0} bad={[[3, L[0]], [4, L[1]], [1, L[2]], [0, L[4]]]} />
    </>
  );
};

// ---------- variant: Leo ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t: [number, number, number] }> = ({ x, y, w, sz, t }) => {
  const f = useCurrentFrame();
  const par = (s: number, txt: string) => <div style={{ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>{txt}</div>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${EDGE}`, borderRadius: 30, padding: '16px 40px', fontSize: sz, fontWeight: 700, lineHeight: 1.4, minHeight: sz * 4.4 }}>
      {par(t[0], 'Leo picks a positive whole number and adds 4.')}
      {par(t[1], 'He multiplies by a whole number greater than 1, then subtracts 5. He\u00a0gets\u00a067.')}
      {par(t[2], 'How many different numbers could Leo have\u00a0picked?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const t: ChainT = { pick: wf(scene, 0, 'picks'), plus: wf(scene, 0, 'adds four', 1), mul: wf(scene, 1, 'multiplies'), minus: wf(scene, 1, 'subtracts five', 1), end: wf(scene, 1, 'sixty') };
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={120} y={250} w={1680} sz={48} t={[wf(scene, 0, 'leo'), at(scene, 1), at(scene, 2)]} />
      <Chain y={620} name="Leo" add={4} sub={5} endV={67} t={t} />
      <Tag x={boxes(false)[2].c} y={748} start={wf(scene, 1, 'greater than one', 2)}>more than 1</Tag>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={250} w={1240} sz={48} t={[0, 0, 0]} />
    <Chain y={670} compact name="Leo" add={4} sub={5} endV={67} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const B = boxes(false);
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tl = [
    wf(scene, 1, 'one and seventy two'), wf(scene, 1, 'two and thirty six'), wf(scene, 1, 'three and twenty four'),
    wf(scene, 2, 'four and eighteen'), wf(scene, 2, 'six and twelve'), wf(scene, 2, 'eight and nine'),
  ];
  const nd = sq(scene, 2, 'five seven', 'nine');
  const out = sq(scene, 3, 'one two three four', 'so');
  const t72 = wf(scene, 3, 'seventy two is out');
  const keep = sq(scene, 4, 'six eight nine twelve eighteen twenty thirty');
  // keep time for each number: 6,8,9,12,18,24,36
  const kt: Record<number, number> = { 6: keep[0], 8: keep[1], 9: keep[2], 12: keep[3], 18: keep[4], 24: keep[5], 36: keep[6] };
  const ns = (ti: number) => (fr: number, k: 0 | 1): NS => {
    const n = P72[ti][k];
    if (k === 0 && n < 5 && fr >= out[n - 1]) return { c: MET, strike: true };
    if (n === 72 && fr >= t72) return { c: MET, strike: true };
    if (kt[n] !== undefined && fr >= kt[n]) return { ring: OK, c: INK };
    return {};
  };
  const ty = (i: number) => (i < 3 ? 330 : 430);
  return (
    <>
      <Chain y={170} name="Leo" add={4} sub={5} endV={67} />
      <BackArrow b={B} y={282} yy={400} start={wf(scene, 0, 'plus five')} end={L[1]} label="+ 5" value="72" vstart={wf(scene, 0, 'is seventy two', 1)} />
      <Label x={960} y={540} start={wf(scene, 0, 'factor')} end={L[1]} size={60} color={VIO}>pick + 4 is a factor of 72</Label>
      {P72.map(([a, b], i) => <PairTile key={i} i={i} y={ty(i)} a={a} b={b} start={tl[i]} ns={ns(i)} />)}
      {[5, 7].map((n, i) => (
        <Chip key={n} x={300 + i * 190} y={545} center start={nd[i]} color={MET} soft size={56}><span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 7 }}>{n}</span></Chip>
      ))}
      <Label x={600} y={555} center={false} start={wf(scene, 2, "don't divide")} size={56} color={RED}>don't divide 72</Label>
      <Label x={1100} y={555} center={false} start={wf(scene, 3, 'at least five', 2)} size={56} color={VIO}>pick + 4 is at least 5</Label>
      <Label x={1100} y={635} center={false} start={t72} size={56} color={RED}>72 → multiplier 1</Label>
      <Win from={L[5]} to={INF}>
        <Badge x={620} y={745} value="7" start={L[5]} size={180} />
        <Label x={760} y={715} center={false} start={L[5] + 8} size={60} color={OK}>possible picks</Label>
        <Confetti x={620} y={745} start={L[5]} seed={7} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const B = boxes(false);
  const L2 = at(scene, 1);
  const tiles = ['pairs'].map((w) => wf(scene, 0, w));
  const ns = (): NS => ({});
  return (
    <>
      <Chain y={170} name="Pick" add={6} sub={4} endV={92} />
      <BackArrow b={B} y={282} yy={450} start={wf(scene, 0, 'undo')} label="+ 4" value="96" vstart={wf(scene, 0, 'product')} />
      {P96.map(([a, b], i) => <PairTile key={i} i={i} y={i < 3 ? 560 : 650} a={a} b={b} start={tiles[0] + i * 4} ns={ns} sz={52} />)}
      <Tag x={B[0].c} y={310} start={wf(scene, 1, 'every rule')}>at least 1</Tag>
      <Tag x={B[2].c} y={310} start={wf(scene, 1, 'every rule', 0, 8)}>more than 1</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Try this trick on a friend!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-undo': Undo,
  'sol1-list': List,
  'sol1-fit': Fit,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the chain with two secret "?" and 92 at the end. No answer, no choices.
const TB: React.FC<{ t: string; q?: boolean; end?: boolean; w: number }> = ({ t, q, end, w }) => (
  <div style={{ width: w, height: 150, boxSizing: 'border-box', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: q ? VIO : INK, background: q ? VT : '#fff', border: `7px solid ${q ? VIO : end ? OK : EDGE}`, boxShadow: end ? `0 0 40px ${OK}` : 'none' }}>{t}</div>
);
const TA = () => <div style={{ fontSize: 70, fontWeight: 900, color: MET }}>→</div>;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Crack Her', 'Secret', <span key="u" style={{ color: VIO }}>Number</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <TB t="?" q w={150} /><TA /><TB t="+ 6" w={170} /><TA /><TB t="× ?" q w={170} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <TA /><TB t="− 4" w={170} /><TA /><TB t="92" end w={220} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
