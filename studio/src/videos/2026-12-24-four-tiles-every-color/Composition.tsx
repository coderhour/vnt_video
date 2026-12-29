import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-tiles-every-color';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;

// ---------- word timing ----------
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth spoken `phrase` in line i, `skip` words into it. Throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let k = -1;
  return words.split(' ').map((w) => {
    k = ws.findIndex(([x], j) => j > k && x === w);
    if (k < 0) throw new Error(`word "${w}" not in line ${i} of ${s.id}`);
    return s.lines[i].from + ws[k][1];
  });
};
/** Just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the rows, built from the rules ----------
type Col = 'R' | 'W' | 'B';
type TC = Col | '?' | '★';
const COLS: Col[] = ['R', 'W', 'B'];
const PAIRS = COLS.flatMap((a) => COLS.filter((b) => b !== a).map((b): [Col, Col] => [a, b]));
/** All 24 rows with different neighbors: one column per first two tiles, the row that takes turns on top. */
const GRID24 = PAIRS.map(([a, b]) => {
  const c = COLS.find((x) => x !== a && x !== b) as Col;
  return [[a, b, a, b], [a, b, a, c], [a, b, c, a], [a, b, c, b]] as Col[][];
});
const APART = [[0, 2], [0, 3], [1, 3]];
const TOUCH = [[0, 1], [1, 2], [2, 3]];
const Q4: TC[] = ['?', '?', '?', '?'];
const Q5: TC[] = [...Q4, '?'];

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const FILL: Record<TC, string> = { R: '#ef4343', W: '#ffffff', B: '#3b82f6', '?': '#e9ecf3', '★': VIO };
const INKS: Record<TC, string> = { R: '#fff', W: '#333', B: '#fff', '?': C.muted, '★': '#fff' };
const EDGE: Record<TC, string> = { R: '#ef4343', W: '#333', B: '#3b82f6', '?': '#cfd4e2', '★': VIO };

/** One tile (SVG). The letter is never under 48 px. */
const Tile: React.FC<{ x: number; y: number; sz: number; c: TC; o?: number }> = ({ x, y, sz, c, o = 1 }) => {
  const fs = Math.max(48, sz * 0.5);
  return (
    <g opacity={o}>
      <rect x={x + 2} y={y + 2} width={sz - 4} height={sz - 4} rx={sz * 0.16} fill={FILL[c]} stroke={EDGE[c]} strokeWidth={4} />
      <text x={x + sz / 2} y={y + sz / 2 + fs * 0.355} textAnchor="middle" fontSize={fs} fontWeight={900} fill={INKS[c]}>{c}</text>
    </g>
  );
};
/** Row of tiles: `cols` is what's there at first, `set` = [tile, color, frame] changes it. */
const Tiles: React.FC<{ x: number; y: number; sz: number; gap: number; cols: TC[]; set?: [number, TC, number][] }> = ({ x, y, sz, gap, cols, set = [] }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {cols.map((c0, i) => {
        const last = set.filter(([k, , t]) => k === i && f >= t).sort((a, b) => a[2] - b[2]).pop();
        const s = last ? 0.85 + 0.15 * pop(f, last[2]) : 1;
        const cx = x + i * (sz + gap) + sz / 2;
        return (
          <g key={i} transform={`translate(${cx} ${y + sz / 2}) scale(${s})`}>
            <Tile x={-sz / 2} y={-sz / 2} sz={sz} c={last ? last[1] : c0} />
          </g>
        );
      })}
    </g>
  );
};
const rowW = (n: number, sz: number, gap: number) => n * sz + (n - 1) * gap;

/** A paint dot with its letter; `cross` strikes it out. */
const Dot: React.FC<{ x: number; y: number; r?: number; c: Col; start?: number; cross?: number; pulse?: number }> = ({ x, y, r = 46, c, start = -99, cross = INF, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = ease(f, cross, 8);
  const pv = f >= pulse && f < pulse + 24 ? Math.sin((Math.PI * (f - pulse)) / 24) : 0;
  const fs = Math.max(48, r);
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start) * (1 + 0.2 * pv)})`}>
      <g opacity={1 - 0.65 * k}>
        <circle r={r} fill={FILL[c]} stroke={EDGE[c]} strokeWidth={4} />
        <text y={fs * 0.355} textAnchor="middle" fontSize={fs} fontWeight={900} fill={INKS[c]}>{c}</text>
      </g>
      {k > 0 && <path d={`M${-r} ${r} L${-r + 2 * r * k} ${r - 2 * r * k}`} stroke="#333" strokeWidth={8} strokeLinecap="round" />}
    </g>
  );
};
const Paints: React.FC<{ x: number; y: number; r?: number; step?: number; starts?: number[]; pulses?: number[] }> = ({ x, y, r = 46, step = 124, starts = [], pulses = [] }) => (
  <g>{COLS.map((c, i) => <Dot key={c} x={x + i * step} y={y} r={r} c={c} start={starts[i]} pulse={pulses[i]} />)}</g>
);

/** Round number badge. */
const Num: React.FC<{ x: number; y: number; v: string; start: number; color?: string }> = ({ x, y, v, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`}>
      <circle r={44} fill={color} />
      <text y={21} textAnchor="middle" fontSize={60} fontWeight={900} fill="#fff">{v}</text>
    </g>
  );
};
/** Tick or cross in a circle. */
const Sign: React.FC<{ x: number; y: number; r?: number; ok?: boolean; start: number }> = ({ x, y, r = 34, ok = false, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${(r / 27) * pop(f, start)})`}>
      <circle r={27} fill={ok ? OK : RED} stroke="#fff" strokeWidth={4} />
      <path d={ok ? 'M-12 1 L-3 10 L13 -8' : 'M-10 -10 L10 10 M10 -10 L-10 10'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const Lock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${1.5 * pop(f, start)}) translate(-28 -30)`}>
      <path d="M14 26 V18 A14 14 0 0 1 42 18 V26" fill="none" stroke="#444" strokeWidth={7} strokeLinecap="round" />
      <rect x={6} y={26} width={44} height={30} rx={7} fill="#444" />
      <circle cx={28} cy={40} r={5} fill="#fff" />
    </g>
  );
};

const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, size = 56, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>
  );
};
/** Pill; grey until `lit`. */
const Chip: React.FC<{ x: number; y: number; start?: number; lit?: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start = -99, lit = -99, end = INF, color = VIO, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${0.8 + 0.2 * pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', lineHeight: 1.25, background: f >= lit ? color : '#e3e6ee', color: f >= lit ? '#fff' : '#6b7280', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};
/** Equation parts on one line, centred, each fading in when it is said. */
type Part = [string, number, string?];
const Eq: React.FC<{ y: number; parts: Part[]; size?: number; x?: number; end?: number }> = ({ y, parts, size = 88, x = 960, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: size * 0.28, whiteSpace: 'nowrap', lineHeight: 1.1, fontSize: size, fontWeight: 900, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, col], i) => <span key={i} style={{ color: col ?? C.ink, opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * pop(f, s)})` }}>{t}</span>)}
    </div>
  );
};

const VALS = [18, 24, 36, 48, 81];
const Choices: React.FC<{ y: number; x?: number; size?: number; gap?: number; pulses?: number[]; right?: number }> = ({ y, x = 960, size = 60, gap = 34, pulses = [], right = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap }}>
      {VALS.map((v, i) => {
        const p = pulses[i];
        const pv = p !== undefined && f >= p && f < p + 24 ? Math.sin((Math.PI * (f - p)) / 24) : 0;
        const on = i === 0 && f >= right;
        return (
          <div key={v} style={{ background: on ? OK : '#fff', color: on ? '#fff' : C.ink, borderRadius: 20, padding: `6px ${size * 0.55}px`, lineHeight: 1.25, fontSize: size, fontWeight: 900, border: `5px solid ${on ? OK : pv > 0.01 ? VIO : '#dfe3ec'}`, transform: `scale(${1 + 0.14 * pv + (on ? 0.1 * Math.min(1, pop(f, right)) : 0)})` }}>{v}</div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ n: string; w?: number; size?: number; marks?: [number, number, number, number] }> = ({ n, w = 1700, size = 50, marks = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 110, top: 124, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '18px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.28, ...fadeUp(f, -8) }}>
      <Mark on={marks[0]}>{n} tiles are in a row.</Mark> Each tile is <Mark on={marks[1]}>red, white or blue</Mark>, and tiles next to each other <Mark on={marks[2]}>must be different colors</Mark>. How many rows use <Mark on={marks[3]}>all three colors</Mark>?
    </div>
  );
};
const RuleChips: React.FC<{ y?: number; a?: number; b?: number; litB?: number }> = ({ y = 128, a, b, litB }) => (
  <>
    <Chip x={610} y={y} start={a}>neighbors differ</Chip>
    <Chip x={1310} y={y} start={b} lit={litB}>all 3 colors used</Chip>
  </>
);

/** All 24 rows; the six on top take turns. `mark` rings them, `drop` strikes them. */
const GX = 119;
const GSZ = 62;
const GSTEP = 285;
const All24: React.FC<{ y: number; mark?: number; drop?: number }> = ({ y, mark = INF, drop = INF }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {GRID24.map((col, i) => col.map((row, j) => {
        const x = GX + i * GSTEP;
        const yy = y + j * 84;
        const m = j === 0 ? ease(f, mark + i * 3, 8) : 0;
        const d = j === 0 ? ease(f, drop + i * 3, 8) : 0;
        return (
          <g key={`${i}${j}`}>
            <g opacity={1 - 0.6 * d}><Tiles x={x} y={yy} sz={GSZ} gap={2} cols={row} /></g>
            {m > 0 && <rect x={x - 8} y={yy - 8} width={270} height={GSZ + 16} rx={16} fill="none" stroke={RED} strokeWidth={6} opacity={m} />}
            {d > 0 && <line x1={x - 6} y1={yy + GSZ / 2} x2={x - 6 + 266 * d} y2={yy + GSZ / 2} stroke={RED} strokeWidth={9} strokeLinecap="round" />}
          </g>
        );
      }))}
    </g>
  );
};
/** The six rows that take turns, n tiles long, 3 across. */
const Six: React.FC<{ y: number; n: number; sz: number; start: number }> = ({ y, n, sz, start }) => {
  const f = useCurrentFrame();
  const w = rowW(n, sz, 6);
  const x0 = 960 - (3 * w + 2 * 70) / 2;
  return (
    <g>
      {PAIRS.map((p, i) => (
        <g key={i} opacity={ease(f, start + i * 4, 8)}>
          <Tiles x={x0 + Math.floor(i / 2) * (w + 70)} y={y + (i % 2) * (sz + 36)} sz={sz} gap={6} cols={range(n).map((k) => p[k % 2])} />
        </g>
      ))}
    </g>
  );
};
/** Small rows with the twins (★) in the given spots. */
const TwinRows: React.FC<{ y: number; spots: number[][]; starts: number[]; cross?: number }> = ({ y, spots, starts, cross = INF }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {spots.map((p, i) => {
        const x = 120 + i * 464;
        const k = ease(f, cross + i * 5, 8);
        return f < starts[i] ? null : (
          <g key={i} opacity={ease(f, starts[i], 8)}>
            <g opacity={1 - 0.5 * k}><Tiles x={x} y={y} sz={96} gap={8} cols={Q4.map((c, j) => (p.includes(j) ? '★' : c))} /></g>
            <Sign x={x + p[1] * 104 - 4} y={y + 48} start={cross + i * 5} />
          </g>
        );
      })}
    </g>
  );
};

// big row used in the solution scenes
const SZ = 180;
const GAP = 64;
const BX = 960 - rowW(4, SZ, GAP) / 2;
const bc = (i: number) => BX + i * (SZ + GAP) + SZ / 2; // centre of big tile i
const SZ5 = 160;
const GAP5 = 60;
const BX5 = 960 - rowW(5, SZ5, GAP5) / 2;
const bc5 = (i: number) => BX5 + i * (SZ5 + GAP5) + SZ5 / 2;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const every = wf(s, 0, 'every color');
  return (
    <>
      <Stage>
        <Tiles x={960 - rowW(4, 220, 30) / 2} y={190} sz={220} gap={30} cols={Q4} />
        <Paints x={800} y={530} r={60} step={160} starts={range(3).map((i) => wf(s, 0, 'three colors') + i * 5)} pulses={range(3).map((i) => every + i * 9)} />
      </Stage>
      <Label x={960} y={660} size={90} color={VIO} start={wf(s, 0, 'must show')}>How many rows?</Label>
    </>
  );
};

const QX = 170;
const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const ne = wf(s, 2, 'must be different');
  const all = wf(s, 3, 'all three colors');
  return (
    <>
      <QCard n="Four" size={54} marks={[wf(s, 1, 'four tiles'), wf(s, 1, 'red white'), ne, all]} />
      <Win from={wf(s, 1, 'four tiles')}>
        <Stage>
          <Tiles x={QX} y={460} sz={160} gap={80} cols={Q4} />
          {range(3).map((i) => {
            const p = pop(f, ne + i * 6);
            return f < ne + i * 6 ? null : <text key={i} x={QX + 160 + i * 240 + 40} y={562} textAnchor="middle" fontSize={76 * p} fontWeight={900} fill={RED}>≠</text>;
          })}
          <Paints x={1300} y={540} r={62} step={170} starts={sq(s, 1, 'red white blue')} pulses={range(3).map((i) => all + i * 8)} />
        </Stage>
      </Win>
      <Choices y={705} size={66} pulses={sq(s, 4, 'eighteen twenty thirty forty eighty')} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const good = sq(s, 1, 'red white red blue');
  const badAt = sq(s, 1, 'good red white red white').slice(1);
  const set = (cols: Col[], fr: number[]): [number, TC, number][] => cols.map((c, i) => [i, c, fr[i]]);
  return (
    <>
      <QCard n="Four" size={48} />
      <RuleChips y={398} a={wf(s, 0, 'neighbors')} b={wf(s, 0, 'no color')} />
      <Stage>
        <Tiles x={170} y={530} sz={128} gap={16} cols={Q4} set={set(['R', 'W', 'R', 'B'], good)} />
        <Sign x={790} y={594} ok start={wf(s, 1, 'good row')} />
        <Tiles x={920} y={530} sz={128} gap={16} cols={Q4} set={set(['R', 'W', 'R', 'W'], badAt)} />
        <Sign x={1540} y={594} start={wf(s, 1, "isn't")} />
      </Stage>
      <Label x={1600} y={560} center={false} color={RED} start={wf(s, 1, "isn't")}>no blue</Label>
      <Choices y={712} size={58} />
    </>
  );
};

const Try1: SceneComponent = ({ scene: s }) => (
  <>
    <QCard n="Four" w={1120} size={52} />
    <Stage>
      <Tiles x={120} y={540} sz={120} gap={14} cols={Q4} />
      <Paints x={760} y={600} step={116} />
    </Stage>
    <Choices x={670} y={716} size={56} gap={24} />
    <Countdown scene={s} seconds={5} x={1550} y={470} tick={TICK} />
  </>
);

const Sol1All: SceneComponent = ({ scene: s }) => {
  const any = wf(s, 1, 'any');
  const copy = wf(s, 2, "can't copy");
  const [n1, n2, n3, n4, tot] = sq(s, 3, 'three two two two twenty');
  const set: [number, TC, number][] = [[0, 'W', any], [0, 'B', any + 9], [0, 'R', any + 18], [1, 'W', copy + 14], [2, 'R', copy + 32], [3, 'B', copy + 50]];
  const row: Col[] = ['R', 'W', 'R', 'B'];
  const two = wf(s, 2, 'two choices');
  return (
    <>
      <RuleChips a={0} b={0} litB={INF} />
      <Stage>
        <Tiles x={BX} y={250} sz={SZ} gap={GAP} cols={Q4} set={set} />
        {range(4).map((i) => COLS.map((c, k) => (
          <Dot key={`${i}${c}`} x={bc(i) + (k - 1) * 74} y={490} r={33} c={c} start={i === 0 ? any + k * 9 : copy + (i - 1) * 18} cross={i > 0 && c === row[i - 1] ? copy + (i - 1) * 18 + 6 : INF} />
        )))}
        <Num x={bc(0)} y={590} v="3" start={wf(s, 1, 'three')} />
        {range(3).map((i) => <Num key={i} x={bc(i + 1)} y={590} v="2" start={two + i * 8} />)}
      </Stage>
      <Eq y={690} parts={[['3', n1], ['× 2', n2], ['× 2', n3], ['× 2', n4], ['= 24 rows', tot, VIO]]} />
    </>
  );
};

const Sol1Bad: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const turns = sq(s, 2, 'red white red white');
  const first = wf(s, 3, 'three choices');
  const second = wf(s, 3, 'two choices');
  const forced = wf(s, 3, 'after that');
  const bad = wf(s, 2, 'bad row');
  const minus = wf(s, 5, 'minus six') + 10; // '6 bad rows' stays 2 s
  const six = wf(s, 5, 'six');
  const [b1, b2, b3] = sq(s, 4, 'three two six');
  const win = wf(s, 6, 'eighteen');
  const match = wf(s, 1, 'neighbors would match');
  return (
    <>
      <RuleChips litB={wf(s, 0, 'miss a color')} />
      <Win to={L(1)}><Stage><All24 y={270} /></Stage><Label x={960} y={650} size={64} color={VIO}>24 rows: neighbors differ</Label></Win>
      <Win from={L(1)} to={bad}>
        <Stage>
          <Tiles x={BX} y={330} sz={SZ} gap={GAP} cols={Q4} set={range(4).map((i) => [i, 'R', wf(s, 1, 'one color') + i * 4])} />
          {range(3).map((i) => <Sign key={i} x={bc(i) + (SZ + GAP) / 2} y={420} r={40} start={match + i * 5} />)}
        </Stage>
        <Label x={960} y={600} size={64} color={RED} start={match}>neighbors match</Label>
      </Win>
      <Win from={bad} to={b3}>
        <Stage>
          <Tiles x={BX} y={330} sz={SZ} gap={GAP} cols={Q4} set={(['R', 'W', 'R', 'W'] as Col[]).map((c, i) => [i, c, turns[i]])} />
          <Num x={bc(0)} y={590} v="3" start={first} />
          <Num x={bc(1)} y={590} v="2" start={second} />
          <Lock x={bc(2)} y={590} start={forced} />
          <Lock x={bc(3)} y={590} start={forced + 8} />
        </Stage>
        <Chip x={960} y={600} size={60} color={RED} start={wf(s, 2, 'exactly two colors')} end={L(3)}>bad row = exactly 2 colors</Chip>
        <Label x={(bc(2) + bc(3)) / 2} y={246} start={forced}>no choice left</Label>
      </Win>
      <Win from={b3} to={minus}><Stage><Six y={270} n={4} sz={110} start={b3} /></Stage></Win>
      <Eq y={680} size={96} end={minus} parts={[['3', b1], ['× 2', b2], ['= 6 bad rows', b3, RED]]} />
      <Win from={minus}>
        <Stage><All24 y={240} drop={six} /></Stage>
        <Confetti x={960} y={600} start={win} seed={11} />
        <Eq y={588} size={96} parts={[['24', minus], ['−', minus], ['6', six], ['=', wf(s, 5, 'so the')]]} x={860} />
        <Final x={1146} y={588} at={win} v="18" from={wf(s, 5, 'so the')} />
        <Choices y={726} size={58} right={lineEnd(s, 6)} />
      </Win>
      <Chime start={lineEnd(s, 6)} />
    </>
  );
};
/** "?" that turns into the green answer when it is said. */
const Final: React.FC<{ x: number; y: number; at: number; v: string; from?: number }> = ({ x, y, at: t, v, from = -99 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const on = f >= t;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${on ? 0.8 + 0.4 * pop(f, t) : 1})`, fontSize: 96, lineHeight: 1.1, fontWeight: 900, color: on ? OK : VIO }}>{on ? v : '?'}</div>;
};

const S2 = 150;
const G2 = 54;
const X2 = 190;
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const tw = wf(s, 1, 'the twins');
  const ways = [wf(s, 2, 'first and third'), wf(s, 2, 'first and last'), wf(s, 2, 'second and last')];
  const touch = wf(s, 3, 'three pairs touch');
  const any = wf(s, 4, 'any of three');
  const fill = wf(s, 4, 'fill the');
  const ord = wf(s, 4, 'two orders');
  const row2 = wf(s, 5, 'each other');
  const p6 = [wf(s, 6, 'three ways'), wf(s, 6, 'three colors'), wf(s, 6, 'two orders')];
  const win = wf(s, 6, 'eighteen');
  const use = wf(s, 7, "when there's");
  const more = wf(s, 7, 'one more tile');
  const cx = (i: number) => X2 + i * (S2 + G2);
  const twin = f >= any + 32 ? 'R' : f >= any + 20 ? 'B' : f >= any + 8 ? 'W' : '★';
  return (
    <>
      <Win to={ways[0]}>
        <Stage>
          <Tiles x={BX} y={250} sz={SZ} gap={GAP} cols={Q4} set={[[0, '★', tw], [2, '★', tw + 6]]} />
          {f >= tw && <path d={`M${bc(0)} 242 V214 H${bc(2)} V242`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, tw, 10)} />}
          <Paints x={800} y={560} r={58} step={160} starts={range(3).map((i) => wf(s, 0, 'three colors') + i * 5)} pulses={range(3).map((i) => wf(s, 0, 'all of them') + i * 8)} />
        </Stage>
        <Label x={960} y={650} size={64} start={wf(s, 0, 'three colors')} end={L(1)}>4 tiles, 3 colors</Label>
        <Label x={960} y={650} size={64} start={wf(s, 1, 'exactly one color')} end={wf(s, 1, "they can't")}>one color shows up twice</Label>
        <Chip x={bc(1)} y={126} start={tw}>twins</Chip>
        <Label x={960} y={650} size={64} color={RED} start={wf(s, 1, "they can't")}>twins can't touch</Label>
      </Win>
      <Win from={ways[0]} to={any}>
        <Stage>
          <TwinRows y={220} spots={APART} starts={ways} />
          <TwinRows y={490} spots={TOUCH} starts={range(3).map((i) => wf(s, 3, 'six pairs') + i * 5)} cross={touch} />
        </Stage>
        {['1st and 3rd', '1st and last', '2nd and last'].map((t, i) => <Label key={t} x={324 + i * 464} y={330} size={50} start={ways[i]}>{t}</Label>)}
        <Label x={1510} y={230} center={false} size={72} color={OK} start={wf(s, 2, 'three ways')}>3 ways</Label>
        <Label x={1510} y={500} center={false} size={72} color={RED} start={touch}>3 touch</Label>
        <Label x={786} y={690} size={64} color={VIO} start={wf(s, 3, 'six pairs')}>4 spots make 6 pairs</Label>
      </Win>
      <Win from={any} to={L(6)}>
        <Stage>
          <Tiles x={X2} y={200} sz={S2} gap={G2} cols={[twin, '?', twin, '?']} set={[[1, 'W', fill], [3, 'B', fill + 8]]} />
          {f >= ord && <g opacity={ease(f, ord, 8)}><Tiles x={X2} y={440} sz={S2} gap={G2} cols={['R', 'B', 'R', 'W']} /></g>}
          {[0, 1].map((r) => range(3).map((i) => <Sign key={`${r}${i}`} ok r={30} x={cx(i) + S2 + G2 / 2} y={275 + r * 240} start={row2 + i * 6 + r * 10} />))}
        </Stage>
        <Label x={1130} y={240} center={false} size={64} color={VIO} start={wf(s, 4, 'any of three', 2)}>3 colors for the twins</Label>
        <Label x={1130} y={480} center={false} size={64} color={VIO} start={ord}>2 orders for the rest</Label>
        <Label x={960} y={660} size={64} color={OK} start={wf(s, 5, 'or the twins')}>no neighbors match</Label>
      </Win>
      <Win from={L(6)} to={use}>
        {['places', 'colors', 'orders'].map((t, i) => (
          <div key={t}>
            <Label x={330 + i * 330} y={290} size={150} start={p6[i]}>{i === 2 ? '2' : '3'}</Label>
            <Label x={330 + i * 330} y={480} size={60} color={C.muted} start={p6[i]}>{t}</Label>
            {i > 0 && <Label x={165 + i * 330} y={320} size={110} color={C.muted} start={p6[i]}>×</Label>}
          </div>
        ))}
        <Label x={1330} y={290} size={150} color={OK} start={win}>= 18</Label>
        <Choices y={680} right={lineEnd(s, 6)} />
      </Win>
      <Chime start={lineEnd(s, 6)} />
      <Win from={use}>
        <Chip x={960} y={150} size={60} start={use}>When to use it</Chip>
        <Stage>
          <Tiles x={BX} y={290} sz={SZ} gap={GAP} cols={Q4} />
          {COLS.map((c, i) => <Dot key={c} x={bc(i)} y={560} r={58} c={c} start={use + i * 4} />)}
          {f >= more && <rect x={bc(3) - SZ / 2 - 12} y={278} width={SZ + 24} height={SZ + 24} rx={38} fill="none" stroke={VIO} strokeWidth={9} opacity={ease(f, more, 8)} />}
        </Stage>
        <Label x={960} y={670} size={68} color={VIO} start={more}>just 1 more tile than colors</Label>
      </Win>
    </>
  );
};

const TRAPS = [24, 81, 36, 48];
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const p36 = wf(s, 3, "what you'd");
  const p48 = L(5) + 10; // 'half of the pairs touch' stays 2 s
  const p3222 = wf(s, 6, 'come after'); // same for 'one doubling too many'
  const from = [0, L(2), L(3), L(5)];
  const cur = from.filter((t) => f >= t).length - 1;
  const e81 = sq(s, 2, 'eighty three three three three');
  const same = wf(s, 2, 'that lets');
  const tt = wf(s, 3, 'colors but');
  const e36 = sq(s, 4, 'six three two thirty');
  const dbl = wf(s, 5, 'doubled');
  const twos = wf(s, 6, 'only three twos');
  return (
    <>
      {TRAPS.map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: 435 + i * 270, top: 124, width: 240, boxSizing: 'border-box', textAlign: 'center', borderRadius: 24, border: `6px solid ${RED}`, background: i === cur ? RED : '#fff', color: i === cur ? '#fff' : RED, opacity: i === cur ? 1 : 0.35, fontSize: 64, lineHeight: 1.25, fontWeight: 900 }}>{v}</div>
      ))}
      <Win to={L(2)}>
        <Stage><All24 y={270} mark={wf(s, 1, 'six rows')} /></Stage>
        <Chip x={560} y={650} color={OK} start={wf(s, 0, 'neighbors differ')} end={L(1)}>neighbors differ ✓</Chip>
        <Chip x={1310} y={650} color={RED} start={wf(s, 0, 'forgets')} end={L(1)}>all 3 colors: forgotten</Chip>
        <Label x={960} y={650} size={64} color={RED} start={wf(s, 1, 'six rows')}>these 6 use only 2 colors</Label>
      </Win>
      <Win from={L(2)} to={p36}>
        <Eq y={290} size={100} end={L(3)} parts={[['81 =', e81[0]], ['3', e81[1]], ['× 3', e81[2]], ['× 3', e81[3]], ['× 3', e81[4]]]} />
        <Stage>
          <Tiles x={960 - rowW(4, 150, 50) / 2} y={470} sz={150} gap={50} cols={Q4} set={(['R', 'R', 'W', 'B'] as Col[]).map((c, i) => [i, c, e81[4] + i * 4])} />
          <Sign x={760} y={545} r={38} start={same} />
        </Stage>
        <Label x={960} y={670} size={64} color={RED} start={same}>neighbors match</Label>
      </Win>
      <Win from={p36} to={L(4)}>
        <Stage>
          <Tiles x={BX} y={330} sz={SZ} gap={GAP} cols={Q4} set={[...(['R', 'R', 'W', 'B'] as Col[]).map((c, i): [number, TC, number] => [i, c, wf(s, 3, 'all three colors') + i * 6])]} />
          <Sign x={(bc(0) + bc(1)) / 2} y={420} r={40} start={tt} />
        </Stage>
        <Chip x={560} y={600} color={OK} start={wf(s, 3, 'all three colors')}>all 3 colors ✓</Chip>
        <Chip x={1310} y={600} color={RED} start={tt}>twins touch</Chip>
      </Win>
      <Win from={L(4)} to={p48}>
        <Stage>
          <TwinRows y={270} spots={APART} starts={range(3).map((i) => e36[0] + i * 3)} />
          <TwinRows y={420} spots={TOUCH} starts={range(3).map((i) => e36[0] + 9 + i * 3)} cross={wf(s, 4, 'but half')} />
        </Stage>
        <Label x={1510} y={352} center={false} size={72} color={VIO} start={e36[0]}>6 pairs</Label>
        <Eq y={600} size={100} parts={[['6', e36[0]], ['× 3', e36[1]], ['× 2', e36[2]], ['= 36', e36[3]]]} />
        <Label x={960} y={735} size={56} color={RED} start={wf(s, 4, 'but half')}>half of the pairs touch</Label>
      </Win>
      <Win from={p48} to={p3222}>
        <Eq y={400} size={130} parts={[['48', p48], ['= 24 × 2', dbl]]} />
        <Label x={960} y={600} size={64} color={RED} start={dbl}>one doubling too many</Label>
      </Win>
      <Win from={p3222}>
        <Stage>
          <Tiles x={BX} y={270} sz={SZ} gap={GAP} cols={Q4} />
          <Num x={bc(0)} y={515} v="3" start={p3222 + 4} />
          {range(3).map((i) => <Num key={i} x={bc(i + 1)} y={515} v="2" start={p3222 + 10 + i * 7} />)}
        </Stage>
        <Eq y={630} size={100} parts={[['3', p3222 + 4], ['× 2', p3222 + 10], ['× 2', p3222 + 17], ['× 2', p3222 + 24]]} x={860} />
        <Win from={p3222 + 4}>
          <div style={{ position: 'absolute', left: 1240, top: 630, fontSize: 100, lineHeight: 1.1, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
            × 2
            <div style={{ position: 'absolute', left: -12, top: 52, height: 12, borderRadius: 6, background: RED, width: 180 * ease(f, twos, 10) }} />
          </div>
        </Win>
      </Win>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <QCard n="Five" size={54} marks={[wf(s, 0, 'five tiles'), wf(s, 0, 'red white'), wf(s, 0, 'neighbors still differ'), wf(s, 1, 'all three colors')]} />
    <Stage>
      <Tiles x={170} y={460} sz={160} gap={24} cols={Q5} />
      <Paints x={1300} y={540} r={62} step={170} starts={sq(s, 0, 'red white blue')} pulses={range(3).map((i) => wf(s, 1, 'all three colors') + i * 8)} />
    </Stage>
    <RuleChips y={710} a={wf(s, 0, 'neighbors still differ')} b={wf(s, 1, 'all three colors')} />
  </>
);
const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <QCard n="Five" w={1120} size={52} />
    <Stage>
      <Tiles x={120} y={560} sz={130} gap={14} cols={Q5} />
      <Paints x={900} y={625} step={116} />
    </Stage>
    <Countdown scene={s} seconds={5} x={1550} y={470} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const e = sq(s, 0, 'three two two two two forty');
  const pick = wf(s, 1, 'pick the first two');
  const forced = wf(s, 1, 'and the rest');
  const [b1, b2, b3] = sq(s, 2, 'three two six');
  const still = wf(s, 2, 'so there');
  const win = wf(s, 4, 'forty');
  return (
    <>
      <RuleChips litB={wf(s, 1, 'take away')} />
      <Win to={pick}>
        <Stage>
          <Tiles x={BX5} y={290} sz={SZ5} gap={GAP5} cols={Q5} />
          {range(5).map((i) => <Num key={i} x={bc5(i)} y={530} v={i ? '2' : '3'} start={e[i]} />)}
        </Stage>
        <Eq y={650} size={100} parts={[['3', e[0]], ['× 2', e[1]], ['× 2', e[2]], ['× 2', e[3]], ['× 2', e[4]], ['= 48', e[5], VIO]]} />
      </Win>
      <Win from={pick} to={still}>
        <Stage>
          <Tiles x={BX5} y={290} sz={SZ5} gap={GAP5} cols={Q5} set={[[0, 'R', pick], [1, 'W', pick + 12], [2, 'R', forced], [3, 'W', forced + 6], [4, 'R', forced + 12]]} />
          <Num x={bc5(0)} y={530} v="3" start={b1} />
          <Num x={bc5(1)} y={530} v="2" start={b2} />
          {range(3).map((i) => <Lock key={i} x={bc5(i + 2)} y={530} start={forced + i * 6} />)}
        </Stage>
        <Chip x={960} y={650} size={60} color={RED} start={pick}>just 2 colors: take turns</Chip>
      </Win>
      <Win from={still}>
        <Confetti x={960} y={450} start={win} seed={23} />
        <Stage><Six y={245} n={5} sz={98} start={still} /></Stage>
        <Eq y={510} size={80} parts={[['3', still], ['× 2', still], ['= 6', b3, RED]]} />
        <Eq y={650} size={96} x={860} parts={[['48', L(3)], ['−', wf(s, 3, 'minus')], ['6', wf(s, 3, 'six')], ['=', wf(s, 3, 'so the')]]} />
        <Final x={1146} y={650} at={win} v="42" from={wf(s, 3, 'so the')} />
      </Win>
      <Chime start={lineEnd(s, 4)} />
    </>
  );
};

const RecapCard: React.FC<{ y: number; start: number; color: string; n: string; big: string; children: React.ReactNode }> = ({ y, start, color, n, big, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 200, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 40, padding: '0 50px', background: '#fff', borderRadius: 32, border: `6px solid ${color}`, ...fadeUp(f, start) }}>
      <div style={{ width: 96, height: 96, borderRadius: 48, background: color, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
      <div style={{ flex: 1, fontSize: 64, fontWeight: 900 }}>{children}</div>
      <div style={{ fontSize: 100, fontWeight: 900, color }}>{big}</div>
    </div>
  );
};
const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <RecapCard y={210} start={wf(s, 0, 'count every')} color={VIO} n="1" big="24">Count all that fit one rule</RecapCard>
    <RecapCard y={470} start={wf(s, 0, 'take away')} color={RED} n="2" big="− 6">Take away those missing a color</RecapCard>
    <SignOff start={at(s, 1)} text="See you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-all': Sol1All, 'sol1-bad': Sol1Bad, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Use', <span key="e" style={{ color: VIO }}>Every</span>, 'Color!']}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <Tiles x={10} y={140} sz={156} gap={12} cols={['R', '?', '?', '?']} />
      {COLS.map((c, i) => <g key={c}><circle cx={180 + i * 160} cy={430} r={62} fill={FILL[c]} stroke={EDGE[c]} strokeWidth={5} /><text x={180 + i * 160} y={452} textAnchor="middle" fontSize={62} fontWeight={900} fill={INKS[c]}>{c}</text></g>)}
    </svg>
  </ThumbFrame>
);
