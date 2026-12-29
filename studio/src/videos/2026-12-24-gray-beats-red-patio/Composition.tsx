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

export const SLUG = '2026-12-24-gray-beats-red-patio';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const RT = '#f47c7c'; // red tile (lighter than the error red of the trap cards)
const GT = '#9ca3af'; // gray tile
const GTX = '#6b7280'; // gray as text

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 20, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Rd: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: RED }}>{children}</span>;
const Gy: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GTX }}>{children}</span>;

// ---------- the patio ----------
/** n × n patio, top-left corner (x, y) with the ring in place. `lift` pushes the ring outward, `tint` 0 = still uncoloured. */
const Patio: React.FC<{ n: number; x: number; y: number; cell: number; op?: number; lift?: number; tint?: [number, number]; cellO?: (c: number, r: number) => number; extra?: boolean }> = ({
  n, x, y, cell, op = 1, lift = 0, tint = [1, 1], cellO, extra = false,
}) => {
  const out: React.ReactNode[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const outer = c === 0 || r === 0 || c === n - 1 || r === n - 1;
    // extra: the outermost ring is the wrongly added one, so the true patio starts one tile further in
    const red = extra ? !outer && (c === 1 || r === 1 || c === n - 2 || r === n - 2) : outer;
    const dx = red ? (c === 0 ? -lift : c === n - 1 ? lift : 0) : 0, dy = red ? (r === 0 ? -lift : r === n - 1 ? lift : 0) : 0;
    const box = { x: c * cell + dx + 1.5, y: r * cell + dy + 1.5, width: cell - 3, height: cell - 3, rx: cell * 0.08 };
    const o = cellO ? cellO(c, r) : 1;
    if (o <= 0) continue;
    if (extra && outer) { out.push(<rect key={`${c}-${r}`} {...box} fill="rgba(239,67,67,0.12)" stroke={RED} strokeWidth={3} strokeDasharray="8 6" />); continue; }
    out.push(
      <g key={`${c}-${r}`} opacity={o}>
        <rect {...box} fill="#dfe3ec" />
        <rect {...box} fill={red ? RT : GT} opacity={tint[red ? 0 : 1]} />
      </g>,
    );
  }
  return op <= 0 ? null : <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: op }} width={n * cell} height={n * cell}>{out}</svg>;
};
const SAMPLE = 6; // the patio drawn before the pause: red is ahead there and 36 is no choice (asserted in verify.py)
const Sample: React.FC<{ x: number; y: number }> = ({ x, y }) => <Label x={x} y={y} start={0} size={48} color={C.muted}>sample, not the real size</Label>;

/** Dimension line with end ticks, under or beside a figure. */
const Dim: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string }> = ({ x1, x2, y, start, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }} width={1920} height={1080}>
      <path d={`M ${x1 + 3} ${y - 14} V ${y + 14} M ${x1 + 3} ${y} H ${x2 - 3} M ${x2 - 3} ${y - 14} V ${y + 14}`} stroke={color} strokeWidth={6} strokeLinecap="round" fill="none" />
    </svg>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ m?: number[] }> = ({ m = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  const sz = 48;
  return (
    <div style={{ position: 'absolute', left: 60, top: 135, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      A {mk(0, 'square patio')} is made of <Tex tex="1" size={sz} />-foot square tiles.<br />The tiles along the {mk(1, 'edge are red')}, and all {mk(2, <>the<br />others are gray</>)}. There are {mk(3, <><Tex tex="56" size={sz} /> more gray tiles<br />than red tiles</>)}. {mk(4, 'How many tiles are there in all?')}
    </div>
  );
};
const VAL = ['100', '121', '144', '169', '196'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 50, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.08, 0.85 + 0.15 * pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tH = wf(scene, 0, 'how many');
  return (
    <>
      <Patio n={SAMPLE} x={220} y={170} cell={96} op={ease(f, -6, 8)} tint={[ease(f, wf(scene, 0, 'red'), 12), ease(f, wf(scene, 0, 'gray'), 12)]} />
      <Sample x={508} y={764} />
      <Label x={1360} y={300} start={tH} size={120} weight={900}>How many</Label>
      <Label x={1360} y={440} start={wf(scene, 0, 'tiles')} size={120} weight={900} color={VIO}>tiles?</Label>
    </>
  );
};

const FX = 1318, FY = 150, FC = 84; // the figure next to the question card
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t56 = wf(scene, 3, 'fifty-six');
  const pulses = [wf(scene, 4, 'one hundred'), wf(scene, 4, 'one hundred', 0, 0, 1), wf(scene, 4, 'one hundred', 0, 0, 2), wf(scene, 4, 'one hundred', 0, 0, 3), wf(scene, 4, 'one hundred', 0, 0, 4)];
  return (
    <>
      <QCard m={[wf(scene, 1, 'square patio'), wf(scene, 2, 'edge'), wf(scene, 2, 'the others'), t56, wf(scene, 3, 'how many')]} />
      <Patio n={SAMPLE} x={FX} y={FY} cell={FC} op={ease(f, 0, 8)} tint={[ease(f, wf(scene, 2, 'red'), 12), ease(f, wf(scene, 2, 'gray'), 12)]} />
      <Sample x={FX + 252} y={672} />
      <EqSplit x={650} y={540} center size={72} parts={[[<><Gy>gray</Gy> − <Rd>red</Rd> = 56</>, t56]]} />
      <ChoiceRow x={60} y={680} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, wf(scene, 0, 'ring'), 24);
  return (
    <>
      <QCard />
      <Patio n={SAMPLE} x={FX + 252 - 216} y={FY + 252 - 216} cell={72} lift={36 * up} />
      <Sample x={FX + 252} y={672} />
      <EqSplit x={80} y={545} size={68} parts={[[<><Gy>gray</Gy> − <Rd>red</Rd> = 56</>, wf(scene, 1, 'how far apart')]]} />
      <EqSplit x={680} y={545} size={68} parts={[[<><Rd>red</Rd> + <Gy>gray</Gy> = ?</>, wf(scene, 1, 'whole patio')]]} />
      <ChoiceRow x={60} y={680} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Patio n={SAMPLE} x={80} y={570} cell={43} />
    <Sample x={690} y={590} />
    <ChoiceRow x={380} y={705} />
    <Countdown scene={scene} seconds={5} x={1585} y={400} tick={TICK} />
  </>
);

// ---------- solution 1: a small patio ----------
const Ring: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 150, Y = 150, U = 88;
  const tEnd = wf(scene, 1, 'one tile');
  const tSix = wf(scene, 1, 'six minus');
  const tG = wf(scene, 1, 'four by four');
  const endO = ease(f, tEnd, 8);
  const tB = wf(scene, 3, 'red');
  const bar = (y: number, k: number, col: string, txt: string) => (
    <div style={{ position: 'absolute', left: 880, top: y, width: k * 38 * ease(f, tB, 20), height: 78, borderRadius: 14, background: col, overflow: 'hidden', whiteSpace: 'nowrap', color: '#fff', fontSize: 52, fontWeight: 900, lineHeight: '78px', boxSizing: 'border-box', paddingLeft: 24 }}>{txt}</div>
  );
  return (
    <>
      <Patio n={6} x={X} y={Y} cell={U} op={ease(f, 0, 8)} />
      <Dim x1={X} x2={X + 6 * U} y={712} start={wf(scene, 0, 'six tiles')} />
      <Label x={X + 3 * U} y={730} start={wf(scene, 0, 'six tiles')} size={56}>6 tiles</Label>
      {f >= tEnd && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: endO }} width={1920} height={1080}>
          {[0, 5].map((c) => <rect key={c} x={X + c * U + 3} y={Y + 2 * U + 3} width={U - 6} height={U - 6} rx={8} fill="none" stroke={INK} strokeWidth={7} />)}
          <path d={`M ${X - 62} ${Y + 2.5 * U} h 46 m -16 -14 l 16 14 l -16 14 M ${X + 6 * U + 62} ${Y + 2.5 * U} h -46 m 16 -14 l -16 14 l 16 14`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {f >= tG && <rect x={X + U} y={Y + U} width={4 * U} height={4 * U} rx={10} fill="none" stroke={VIO} strokeWidth={9} opacity={ease(f, tG, 8)} />}
        </svg>
      )}
      <Chip x={X + 3 * U} y={Y + 3 * U + 10} center start={tG} color={VIO} soft size={56}>4 × 4</Chip>
      <EqSplit x={880} y={150} size={72} parts={[[T`6 - 2`, tSix], [T`= 4`, wf(scene, 1, 'is four')]]} />
      <EqSplit x={880} y={265} size={72} parts={[[T`4 \times 4 =`, wf(scene, 2, "that's")], [<Gy key="g">16 gray</Gy>, wf(scene, 2, 'sixteen')]]} />
      <EqSplit x={880} y={380} size={72} parts={[[T`6 \times 6 =`, wf(scene, 2, 'whole patio')], [W('36 in all'), wf(scene, 2, 'thirty-six')]]} />
      <EqSplit x={880} y={495} size={72} parts={[[T`36 - 16 =`, wf(scene, 2, 'so the other')], [<Rd key="r">20 red</Rd>, wf(scene, 2, 'twenty')]]} />
      {f >= tB && bar(620, 20, RED, 'red 20')}
      {f >= tB && bar(712, 16, GTX, 'gray 16')}
      <Label x={1520} y={715} center={false} start={wf(scene, 3, 'bigger')} size={52} color={VIO}>go bigger!</Label>
    </>
  );
};

// ---------- solution 1: the table ----------
const COL = [150, 400, 650, 930];
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const rows: { v: number[]; t: number[] }[] = [
    { v: [8, 36, 28, 8], t: [wf(scene, 0, 'side eight'), wf(scene, 0, 'thirty-six'), wf(scene, 0, 'twenty-eight'), wf(scene, 0, 'by eight', 1)] },
    { v: [10, 64, 36, 28], t: [wf(scene, 1, 'side ten'), wf(scene, 1, 'sixty-four', 0, -12), wf(scene, 1, 'thirty-six'), wf(scene, 1, 'by twenty-eight', 1)] },
    { v: [11, 81, 40, 41], t: [wf(scene, 2, 'side eleven'), wf(scene, 2, 'eighty-one'), wf(scene, 2, 'forty red'), wf(scene, 2, 'by forty-one', 1)] },
    { v: [12, 100, 44, 56], t: [wf(scene, 3, 'side twelve'), wf(scene, 3, 'one hundred'), wf(scene, 3, 'forty-four'), wf(scene, 3, 'fifty-six')] },
  ];
  const k = f >= L[3] ? 3 : f >= L[2] ? 2 : f >= L[1] ? 1 : 0;
  const n = rows[k].v[0], U = 50, PX = 1230, PY = 140;
  const ry = (i: number) => 222 + i * 92;
  const win = rows[3].t[3];
  const t4 = wf(scene, 4, 'four red'), tG = wf(scene, 4, 'a lot more');
  const tQ = wf(scene, 5, 'twelve times'), tA = L[6];
  /** Curved arrow from row i to row i + 1, on the right of column c. */
  const step = (c: number, i: number, t: number, col: string) => <path key={`${c}${i}`} d={`M ${COL[c] + 70} ${ry(i) + 46} q 34 38 4 76 m -2 -20 l 0 20 l 20 -4`} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, t + (i - 1) * 6, 8)} />;
  return (
    <>
      <Patio n={n} x={PX} y={PY} cell={U} />
      <Confetti x={1530} y={440} start={tA} seed={7} />
      <Label key={k} x={PX + (n * U) / 2} y={PY + n * U + 8} start={rows[k].t[0]} size={52}>side {n}</Label>
      <Chip key={`g${k}`} x={PX + (n * U) / 2} y={PY + (n * U) / 2 - 47} center start={k === 0 ? wf(scene, 0, 'six by six') : rows[k].t[1]} color={GTX} soft size={52}>{n - 2} × {n - 2}</Chip>
      <div style={{ position: 'absolute', left: 50, top: ry(3) - 4, width: 1040, height: 88, borderRadius: 20, background: 'rgba(33,196,93,0.20)', border: `5px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, win, 10) }} />
      {[W('side'), <Gy key="g">gray</Gy>, <Rd key="r">red</Rd>, W('gray lead')].map((h, i) => <Label key={i} x={COL[i]} y={142} start={0} size={52} weight={900} color={i === 3 ? VIO : INK}>{h}</Label>)}
      {rows.map((r, i) => r.v.map((v, j) => <Label key={`${i}-${j}`} x={COL[j]} y={ry(i)} start={r.t[j]} size={62} weight={900} color={[INK, GTX, RED, VIO][j]}>{v}</Label>))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[1, 2].map((i) => step(2, i, t4, RED))}
        {[1, 2].map((i) => step(1, i, tG, GTX))}
      </svg>
      {[1, 2].map((i) => <Label key={i} x={COL[2] + 142} y={ry(i) + 32} start={t4 + (i - 1) * 6} size={48} color={RED} weight={900}>+4</Label>)}
      <Label x={570} y={630} start={wf(scene, 4, 'each step')} end={L[5]} size={50}>one step up: <Rd>4 more red</Rd>, <Gy>many more gray</Gy></Label>
      <Label x={570} y={630} start={wf(scene, 5, 'lead keeps')} end={tQ} size={56} color={VIO}>the lead keeps growing</Label>
      <EqSplit x={570} y={602} center size={84} lastColor={f >= tA ? OK : INK} parts={[[T`12 \times 12 =`, tQ], [f >= tA ? '144' : '?', wf(scene, 5, 'is')]]} />
      <ChoiceRow x={60} y={728} start={tQ} greenAt={tA} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: cancel ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const U = 46, GX = 190, GY = 215, N = 10, GAP = 26;
  const tN = wf(scene, 0, 'n tiles');
  const tStrip = wf(scene, 1, 'red strip'), tCor = wf(scene, 1, 'four red corners', 1);
  const tS = wf(scene, 2, 'strips'), tC = wf(scene, 4, 'cancel'), tBack = wf(scene, 5, 'plus four');
  const tTen = wf(scene, 6, 'ten and six'), tFull = wf(scene, 7, 'ring back');
  const land = (i: number) => tS + i * 14;
  const colO = (i: number) => 1 - ease(f, land(i) + 28, 10); // strip i and gray column 6 + i vanish together
  const corT = (i: number) => tC + i * 9;
  const corO = (i: number) => 1 - ease(f, corT(i) + 24, 8);
  const mid = (N * U) / 2;
  const off = GAP + U / 2;
  // homes: left, bottom, top, right; targets: gray columns 6, 7, 8, 9
  const home = [[GX - off, GY + mid, 0], [GX + mid, GY + N * U + off, 90], [GX + mid, GY - off, 90], [GX + N * U + off, GY + mid, 0]];
  const cor = [[GX - off, GY + N * U + off], [GX - off, GY - off], [GX + N * U + off, GY - off], [GX + N * U + off, GY + N * U + off]];
  const cellO = (c: number, r: number) => (c >= 6 ? colO(c - 6) : c === 5 && r >= 6 ? Math.max(corO(r - 6), ease(f, tBack, 10)) : 1);
  const sq10 = Array.from({ length: N * N }, (_, i) => [i % N, Math.floor(i / N)]);
  const full = ease(f, tFull, 16);
  const box = (cx: number, cy: number) => ({ x: cx - U / 2 + 1.5, y: cy - U / 2 + 1.5, width: U - 3, height: U - 3, rx: 4 });
  const RX = 880;
  return (
    <>
      {full < 1 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, 0, 8) }} width={1920} height={1080}>
          {f >= tS && [0, 1, 2, 3].map((i) => <rect key={i} x={GX + (6 + i) * U + 3} y={GY + 3} width={U - 6} height={N * U - 6} rx={6} fill="none" stroke="#c4c9d6" strokeWidth={3} strokeDasharray="10 8" opacity={1 - colO(i)} />)}
          {f >= tC && [0, 1, 2, 3].map((i) => <rect key={i} {...box(GX + 5.5 * U, GY + (6.5 + i) * U)} fill="none" stroke="#c4c9d6" strokeWidth={3} strokeDasharray="8 6" opacity={1 - corO(i)} />)}
          {sq10.map(([c, r]) => <rect key={`${c}-${r}`} {...box(GX + (c + 0.5) * U, GY + (r + 0.5) * U)} fill={GT} opacity={cellO(c, r)} />)}
          {f >= tBack && [0, 1, 2, 3].map((i) => <rect key={i} {...box(GX + 5.5 * U, GY + (6.5 + i) * U)} fill="none" stroke={VIO} strokeWidth={6} opacity={ease(f, tBack, 10)} />)}
          {f >= tStrip && home.map(([hx, hy, a], i) => {
            const p = ease(f, land(i), 24);
            const x = hx + (GX + (6.5 + i) * U - hx) * p, y = hy + (GY + mid - hy) * p;
            return (
              <g key={i} opacity={ease(f, tStrip + i * 6, 8) * colO(i)}>
                <g transform={`translate(${x} ${y}) rotate(${a * (1 - p)})`}>
                  {Array.from({ length: N }, (_, k) => <rect key={k} {...box(0, (k - 4.5) * U)} fill={RT} />)}
                </g>
                <circle cx={x} cy={y} r={34} fill="#fff" stroke={RED} strokeWidth={4} />
                <text x={x} y={y - 3} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fontStyle="italic" fill={RED}>n</text>
              </g>
            );
          })}
          {f >= tCor && cor.map(([hx, hy], i) => {
            const p = ease(f, corT(i), 22);
            return <rect key={i} {...box(hx + (GX + 5.5 * U - hx) * p, hy + (GY + (6.5 + i) * U - hy) * p)} fill={RED} opacity={ease(f, tCor, 8) * corO(i)} />;
          })}
        </svg>
      )}
      <Patio n={12} x={GX - U} y={GY - U} cell={U} op={full} />
      {/* side labels */}
      <Label x={GX - 48} y={GY + mid - 42} start={tN} end={tStrip} size={64}><Tex tex="n" size={64} /></Label>
      <Label x={GX + mid} y={GY + N * U + 6} start={tN} end={tStrip} size={64}><Tex tex="n" size={64} /></Label>
      <Label x={GX - 48} y={GY + mid - 42} start={wf(scene, 3, 'n tall')} end={tTen + 7} size={64}><Tex tex="n" size={64} /></Label>
      <Label x={GX + 3 * U} y={GY + N * U + 6} start={wf(scene, 3, 'n minus four')} end={wf(scene, 6, 'and six', 1, 7)} size={60}><Tex tex="n - 4" size={60} /></Label>
      <Label x={GX - 48} y={GY + mid - 38} start={tTen} end={tFull} size={60} color={VIO} weight={900}>10</Label>
      <Label x={GX + 3 * U} y={GY + N * U + 6} start={wf(scene, 6, 'and six', 1)} end={tFull} size={60} color={VIO} weight={900}>6</Label>
      <Label x={GX + mid} y={GY + 11 * U + 6} start={wf(scene, 7, 'twelve')} size={60} color={VIO} weight={900}>12</Label>
      <Chip x={GX + 2.5 * U} y={GY + 90} center start={wf(scene, 4, 'fifty-six')} end={wf(scene, 5, 'sixty', 0, 7)} color={GTX} soft size={48}>56 left</Chip>
      <Chip x={GX + 3 * U} y={GY + 90} center start={wf(scene, 5, 'sixty')} end={tFull} color={VIO} soft size={52}>60</Chip>
      {/* the working */}
      <EqSplit x={RX} y={140} size={66} parts={[[<>gray side = <Tex tex="n" size={60} /></>, tN]]} />
      <EqSplit x={RX} y={240} size={66} parts={[[<Rd key="a">red = 4 strips</Rd>, wf(scene, 1, 'four strips')], [<Rd key="b">+ 4 corners</Rd>, tCor]]} />
      <EqSplit x={RX} y={340} size={66} parts={[[W('gray left:'), wf(scene, 3, 'gray rectangle')], [T`n \times (n - 4)`, wf(scene, 3, 'n tall')], [T`= 60`, wf(scene, 6, 'multiply')]]} />
      <EqSplit x={RX} y={440} size={66} parts={[[T`56 + 4`, wf(scene, 5, 'fifty-six')], [T`= 60`, wf(scene, 5, 'sixty')]]} />
      <EqSplit x={RX} y={540} size={66} parts={[[T`10 \times 6 = 60`, tTen]]} />
      <Chip x={RX + 500} y={538} start={wf(scene, 6, 'so n')} color={VIO} size={52}><Tex tex="n = 10" size={56} /></Chip>
      <EqSplit x={RX} y={645} size={66} parts={[[T`10 + 2 =`, wf(scene, 7, 'one tile')], [T`12`, wf(scene, 7, 'twelve')]]} />
      <EqSplit x={RX + 500} y={645} size={66} lastColor={OK} parts={[[T`12 \times 12 =`, wf(scene, 7, 'one hundred', 0, -24)], [T`144`, wf(scene, 7, 'one hundred', 0, -18)]]} />
      <Chip x={RX} y={750} start={wf(scene, 8, 'when the lead')} color={GRN} size={50}>Pick it when the lead is big</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const CX = 1400, CY = 432, U = 42;
  const cards: { v: string; r: string; on: number; to: number; rt: number }[] = [
    { v: '100', r: 'gray only', on: L[0], to: L[1], rt: wf(scene, 0, 'only') },
    { v: '121', r: 'one end only', on: L[1], to: L[3], rt: wf(scene, 1, 'just one end') },
    { v: '196', r: 'ring added twice', on: L[3], to: L[4], rt: wf(scene, 3, 'added') },
    { v: '169', r: 'lead 73, too big', on: L[4], to: INF, rt: wf(scene, 5, 'seventy-three') },
  ];
  const P = (n: number, o: number, props: Partial<React.ComponentProps<typeof Patio>> = {}) => <Patio n={n} x={CX - (n * U) / 2} y={CY - (n * U) / 2} cell={U} op={o} {...props} />;
  // 100: the ring goes pale, then comes back; 121: only the right and bottom sides of the ring, then all four
  const pale = ease(f, wf(scene, 0, 'only'), 10) * (1 - ease(f, wf(scene, 0, 'all of them'), 10));
  const both = ease(f, wf(scene, 2, 'both ends'), 12);
  const cellO = (c: number, r: number) => {
    const ring = c === 0 || r === 0 || c === 11 || r === 11;
    if (f < L[1]) return ring ? 1 - 0.85 * pale : 1;
    return c === 0 || r === 0 ? both : 1;
  };
  const eqY = 738;
  return (
    <>
      {cards.map((c, i) => {
        const on = f >= c.on && f < c.to;
        return (
          <div key={i} style={{ position: 'absolute', left: 60, top: 140 + i * 172, width: 860, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${on ? RED : '#f3c4c4'}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 36, padding: '0 36px', opacity: on ? 1 : 0.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 76, fontWeight: 900, color: RED, textDecoration: f >= c.rt ? 'line-through' : 'none' }}>{c.v}</span>
            <span style={{ fontSize: 56, fontWeight: 800, opacity: ease(f, c.rt, 8) }}>{c.r}</span>
          </div>
        );
      })}
      {f < L[3] && P(12, 1, { cellO })}
      {f >= L[3] && f < L[4] && P(14, 1, { extra: true })}
      {f >= L[4] && P(13, 1)}
      <EqSplit x={CX} y={eqY} center size={64} end={L[1]} parts={[[T`100 + 44 = 144`, wf(scene, 0, 'question')]]} />
      {([[1, 11, 121, wf(scene, 1, 'if you added')], [3, 14, 196, wf(scene, 3, 'found twelve')], [4, 13, 169, wf(scene, 4, 'has one hundred', 1)]] as const).map(([i, n, v, end]) => (
        <EqSplit key={n} x={CX} y={eqY} center size={64} end={end} parts={[[T`${n} \times ${n} = ${v}`, L[i]]]} />
      ))}
      <EqSplit x={CX} y={eqY} center size={64} end={wf(scene, 2, 'both ends', 0, 7)} parts={[[T`10 + 1 = 11`, wf(scene, 1, 'if you added')]]} />
      <EqSplit x={CX} y={eqY} center size={64} end={L[3]} parts={[[T`10 + 2 = 12`, wf(scene, 2, 'both ends')]]} />
      <EqSplit x={CX} y={eqY} center size={64} end={L[4]} parts={[[T`12 + 2 = 14`, wf(scene, 3, 'found twelve')]]} />
      <EqSplit x={CX} y={eqY} center size={64} end={L[5]} parts={[[<Gy key="g">121 gray,</Gy>, wf(scene, 4, 'has one hundred', 1)], [<Rd key="r">48 red</Rd>, wf(scene, 4, 'forty-eight')]]} />
      <EqSplit x={CX} y={eqY} center size={64} parts={[[T`121 - 48 =`, L[5]], [T`73`, wf(scene, 5, 'seventy-three')]]} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ t: [number, number, number] }> = ({ t }) => (
  <>
    <Card x={60} y={235} w={1180} h={300} start={0} color="#cfd4e2" />
    <Label x={104} y={258} center={false} start={t[0]} size={56}>Square patio, <Rd>red edge</Rd>, <Gy>gray middle</Gy></Label>
    <Label x={104} y={346} center={false} start={t[1]} size={56}><span style={{ color: VIO }}>136</span> more gray tiles than red</Label>
    <Label x={104} y={434} center={false} start={t[2]} size={56} weight={900}>How many tiles in all?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wf(scene, 1, 'one hundred');
  return (
    <>
      <Chip x={60} y={135} start={0} color={GRN} size={50}>Your turn!</Chip>
      <VCard t={[0, t, wf(scene, 1, 'how many')]} />
      <Patio n={SAMPLE} x={FX} y={FY} cell={FC} op={ease(f, 0, 8)} />
      <Sample x={FX + 252} y={672} />
      <EqSplit x={650} y={610} center size={84} parts={[[<><Gy>gray</Gy> − <Rd>red</Rd> = 136</>, t]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={-20} color={GRN} size={50}>Your turn!</Chip>
    <VCard t={[-20, -20, -20]} />
    <Patio n={SAMPLE} x={80} y={565} cell={43} />
    <Sample x={690} y={660} />
    <Countdown scene={scene} seconds={5} x={1585} y={440} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const tS = wf(scene, 0, 'strips'), tC = wf(scene, 0, 'corners');
  const t14 = wf(scene, 1, 'fourteen'), t10 = wf(scene, 1, 'and ten', 1);
  const t16 = wf(scene, 2, 'sixteen'), tA = L[3];
  // plain shapes, no tile lines: the side can't be counted before it is spoken
  const X = 200, Y = 170, S = 500, B = 52;
  const full = ease(f, t16, 16);
  const s = ease(f, tS, 14), c = ease(f, tC, 14), back = ease(f, wf(scene, 0, 'plus'), 10); // the 4 cancelled tiles come back for the + 4
  const RX = 920;
  return (
    <>
      {full < 1 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, -6, 8) }} width={1920} height={1080}>
          <rect x={X} y={Y} width={S - 4 * B} height={S} rx={8} fill={GT} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={X + S - (4 - i) * B + 3} y={Y + 3} width={B - 6} height={S - 6} rx={8} fill={RT} opacity={0.75 * (1 - s)} />
              <rect x={X + S - (4 - i) * B + 3} y={Y + 3} width={B - 6} height={S - 6} rx={8} fill="none" stroke="#b9bfce" strokeWidth={4} strokeDasharray="12 9" />
              <rect x={X + S - 5 * B + 3} y={Y + S - (4 - i) * B + 3} width={B - 6} height={B - 6} rx={6} fill={RED} stroke="#fff" strokeWidth={3} opacity={ease(f, tS + 14, 8) * (1 - c * 0.999)} />
              <rect x={X + S - 5 * B + 3} y={Y + S - (4 - i) * B + 3} width={B - 6} height={B - 6} rx={6} fill={C.bg} stroke="#b9bfce" strokeWidth={4} strokeDasharray="9 7" opacity={c * (1 - back)} />
              <rect x={X + S - 5 * B + 3} y={Y + S - (4 - i) * B + 3} width={B - 6} height={B - 6} rx={6} fill="none" stroke={VIO} strokeWidth={6} opacity={back} />
            </g>
          ))}
        </svg>
      )}
      <Patio n={16} x={150} y={150} cell={35} op={full} />
      <Confetti x={430} y={430} start={tA} seed={9} />
      <Label x={X - 48} y={Y + S / 2 - 46} start={wf(scene, 0, 'rectangle')} end={t14 + 7} size={64}><Tex tex="n" size={64} /></Label>
      <Label x={X + (S - 4 * B) / 2} y={Y + S + 8} start={wf(scene, 0, 'rectangle')} end={t10 + 7} size={60}><Tex tex="n - 4" size={60} /></Label>
      <Label x={X - 56} y={Y + S / 2 - 42} start={t14} end={t16} size={60} weight={900} color={VIO}>14</Label>
      <Label x={X + (S - 4 * B) / 2} y={Y + S + 8} start={t10} end={t16} size={60} weight={900} color={VIO}>10</Label>
      <Label x={430} y={720} start={wf(scene, 2, 'sixteen')} size={60} weight={900} color={VIO}>side 16</Label>
      <EqSplit x={RX} y={140} size={68} parts={[[T`136`, wf(scene, 0, 'one hundred')], [T`+\,4`, wf(scene, 0, 'plus')], [T`= 140`, wf(scene, 0, 'or one hundred', 1)]]} />
      <EqSplit x={RX} y={245} size={68} parts={[[T`n \times (n - 4) = 140`, wf(scene, 1, 'multiply')]]} />
      <EqSplit x={RX} y={350} size={68} parts={[[T`14`, t14], [T`\times\,10 = 140`, t10]]} />
      <EqSplit x={RX} y={455} size={68} parts={[[T`14 + 2 =`, wf(scene, 2, 'patio')], [T`16`, wf(scene, 2, 'sixteen')]]} />
      <EqSplit x={RX} y={560} size={84} lastColor={f >= tA ? OK : INK} parts={[[T`16 \times 16 =`, wf(scene, 2, 'sixteen times')], [f >= tA ? '256' : '?', wf(scene, 2, 'is', 0, 0, 1)]]} />
      <EqSplit x={RX} y={690} size={68} parts={[[<Gy key="g">196 gray</Gy>, wf(scene, 4, 'one hundred', 0, -20)], [<Rd key="r">− 60 red</Rd>, wf(scene, 4, 'minus')], [<>= 136 ✓</>, wf(scene, 4, 'is')]]} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tE = wf(scene, 0, 'edge'), tM = wf(scene, 0, 'middle'), tD = wf(scene, 0, 'difference'), tT = wf(scene, 0, 'tells');
  const ring = (c: number, r: number) => c === 0 || r === 0 || c === 5 || r === 5;
  const U = 70;
  return (
    <>
      <Patio n={6} x={150} y={170} cell={U} op={ease(f, 0, 8)} cellO={(c, r) => (ring(c, r) ? 1 - 0.85 * ease(f, tE, 10) : 1)} />
      <Patio n={6} x={800} y={170} cell={U} op={ease(f, tE, 10)} cellO={(c, r) => (ring(c, r) ? 1 : 0)} />
      <Label x={360} y={610} start={tM} size={64} weight={900} color={GTX}>middle</Label>
      <Label x={1010} y={610} start={tE} size={64} weight={900} color={RED}>edge</Label>
      <Label x={685} y={300} start={tD} size={130} weight={900}>−</Label>
      {f >= tT && <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, tT, 8) }} width={1920} height={1080}><path d="M 1270 380 h 110 m -34 -34 l 34 34 l -34 34" stroke={VIO} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      <Chip x={1610} y={325} center start={tT} color={VIO} size={72}>the side</Chip>
      <SignOff start={at(scene, 1, 0.4)} text="Keep counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ring': Ring,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: one corner of the patio, running off the frame, so its side can't be counted.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="e" style={{ color: RED }}>Edge</span>, 'vs', <span key="m" style={{ color: GTX }}>Middle</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Patio n={10} x={20} y={10} cell={122} />
    </div>
  </ThumbFrame>
);
