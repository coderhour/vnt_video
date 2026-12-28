import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nine-lights-even-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const NEVER = 1e9;
const AMBER = '#f07f13';
const FREE = '#a695ff'; // violet that reads on the dark panel
const PANEL = '#2b3142';
const X = 830; // left edge of the right-hand column

// ---------- word timing ----------
type Ws = [string, number][];
const WS = (s: Scene, i: number): Ws =>
  (WORDS as unknown as Record<string, Ws>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth time a phrase is spoken in line i; throws when it isn't there. */
const cues = (s: Scene) => (i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++)
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1] + off;
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type Cell = [number, number];
type Geo = { ox: number; oy: number; cs: number; gp: number; rows: number; cols: number };
const G0: Geo = { ox: 130, oy: 190, cs: 170, gp: 6, rows: 3, cols: 3 };
const GV: Geo = { ox: 130, oy: 240, cs: 130, gp: 6, rows: 3, cols: 5 };
const cp = (g: Geo, r: number, c: number): [number, number] => [g.ox + c * (g.cs + g.gp), g.oy + r * (g.cs + g.gp)];
const cc = (g: Geo, r: number, c: number): [number, number] => { const [x, y] = cp(g, r, c); return [x + g.cs / 2, y + g.cs / 2]; };
const bump = (f: number, s: number, d = 14) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const has = (list: Cell[]) => (r: number, c: number) => list.some(([a, b]) => a === r && b === c);

// worked example: block on on / on off, forced the rest -> 110 / 101 / 011
const EX = [[1, 1, 0], [1, 0, 1], [0, 1, 1]] as Bulb[][];
const BLOCK: Cell[] = [[0, 0], [0, 1], [1, 0], [1, 1]];
const FORCED: Cell[] = [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]];

type Timed<T> = { v: T; t: number } | null;
const seq = <T,>(f: number, steps: [number, T][]): Timed<T> => {
  let out: Timed<T> = null;
  for (const [t, v] of steps) if (f >= t) out = { v, t };
  return out;
};

// ---------- svg pieces ----------
type Bulb = 0 | 1 | 2; // off, on, not decided yet ("?")
type Pick = (r: number, c: number) => Bulb;
const OFF: Pick = () => 0;
const ASK: Pick = () => 2;
const exPick: Pick = (r, c) => EX[r][c];

/** The dark panel with round bulbs. A bulb switches in one step, never half lit. */
const Panel: React.FC<{ g: Geo; pick?: Pick; dim?: (r: number, c: number) => number; big?: (r: number, c: number) => number; op?: number }> = ({ g, pick = OFF, dim = () => 0, big = () => 0, op = 1 }) => {
  if (op <= 0) return null;
  const pad = Math.max(5, g.cs * 0.08);
  const w = g.cols * (g.cs + g.gp) - g.gp, h = g.rows * (g.cs + g.gp) - g.gp;
  return (
    <g opacity={op}>
      <rect x={g.ox - pad} y={g.oy - pad} width={w + 2 * pad} height={h + 2 * pad} rx={g.cs * 0.2} fill={PANEL} />
      {range(g.rows).map((r) => range(g.cols).map((c) => {
        const [x, y] = cc(g, r, c);
        const s = pick(r, c), R = g.cs * 0.35 * (1 + 0.12 * big(r, c));
        return (
          <g key={`${r}-${c}`} opacity={1 - 0.82 * dim(r, c)}>
            {s === 1 && <circle cx={x} cy={y} r={R * 1.27} fill="#ffd75e" opacity={0.35} />}
            <circle cx={x} cy={y} r={R} fill={s === 1 ? '#f5b82e' : s === 0 ? '#d5d9e0' : '#5a6278'} />
            {s === 1 && <circle cx={x - R * 0.3} cy={y - R * 0.3} r={R * 0.24} fill="#fff" opacity={0.75} />}
            {s === 2 && <text x={x} y={y + g.cs * 0.02} fontFamily={NUNITO} fontWeight={900} fontSize={g.cs * 0.42} fill="#fff" textAnchor="middle" dominantBaseline="middle">?</text>}
          </g>
        );
      }))}
    </g>
  );
};

/** Outline around the cells (r0, c0) to (r1, c1). */
const Frame: React.FC<{ g: Geo; r0: number; c0: number; r1: number; c1: number; color?: string; op?: number; w?: number; pad?: number }> = ({ g, r0, c0, r1, c1, color = FREE, op = 1, w = 9, pad = 0 }) => {
  if (op <= 0) return null;
  const [x0, y0] = cp(g, r0, c0);
  const [x1, y1] = cp(g, r1, c1);
  return <rect x={x0 - pad} y={y0 - pad} width={x1 + g.cs - x0 + 2 * pad} height={y1 + g.cs - y0 + 2 * pad} rx={g.cs * 0.16} fill={color} fillOpacity={0.05} stroke={color} strokeWidth={w} opacity={op} />;
};

/** Forced light: amber dashed ring outside the bulb, plus a padlock once it is settled. */
const Forced: React.FC<{ g: Geo; r: number; c: number; dash?: number; lock?: number }> = ({ g, r, c, dash = 1, lock = 0 }) => {
  const [x, y] = cp(g, r, c);
  const [mx, my] = cc(g, r, c);
  const s = g.cs * 0.23;
  const lx = x + g.cs - s - g.cs * 0.02, ly = y + g.cs * 0.01;
  return (
    <g>
      {dash > 0 && <circle cx={mx} cy={my} r={g.cs * 0.46} fill="none" stroke={AMBER} strokeWidth={Math.max(3, g.cs * 0.035)} strokeDasharray={`${g.cs * 0.09} ${g.cs * 0.055}`} opacity={dash} />}
      {lock > 0 && (
        <g opacity={lock}>
          <path d={`M ${lx + s * 0.2} ${ly + s * 0.5} V ${ly + s * 0.35} a ${s * 0.3} ${s * 0.3} 0 0 1 ${s * 0.6} 0 V ${ly + s * 0.5}`} fill="none" stroke={AMBER} strokeWidth={s * 0.15} strokeLinecap="round" />
          <rect x={lx} y={ly + s * 0.45} width={s} height={s * 0.68} rx={s * 0.14} fill={AMBER} stroke="#fff" strokeWidth={s * 0.06} />
        </g>
      )}
    </g>
  );
};

const Tick: React.FC<{ x: number; y: number; s: number; color?: string; w?: number }> = ({ x, y, s, color = '#fff', w = 5 }) => (
  <path d={`M ${x - 0.17 * s} ${y} L ${x - 0.05 * s} ${y + 0.12 * s} L ${x + 0.18 * s} ${y - 0.13 * s}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
const XMark: React.FC<{ x: number; y: number; d: number; color?: string; w?: number }> = ({ x, y, d, color = '#fff', w = 5 }) => (
  <g stroke={color} strokeWidth={w} strokeLinecap="round"><line x1={x - d} y1={y - d} x2={x + d} y2={y + d} /><line x1={x + d} y1={y - d} x2={x - d} y2={y + d} /></g>
);

type BS = { v: string; k: 'ok' | 'bad' | 'q' } | null;
const ok = (v: string): BS => ({ v, k: 'ok' }); // ok('') = just a tick
const bad = (v: string): BS => ({ v, k: 'bad' });
const Q: BS = { v: '?', k: 'q' };
const BR = 39; // badge radius: its digit is 48 px

const Badge: React.FC<{ x: number; y: number; b: Timed<BS>; extra?: number }> = ({ x, y, b, extra = 1 }) => {
  const f = useCurrentFrame();
  if (!b || !b.v) return null;
  const { v, k } = b.v;
  const r = BR;
  const col = k === 'ok' ? C.green : k === 'bad' ? C.red : '#9aa1b0';
  const sc = (0.5 + 0.5 * ease(f, b.t, 6)) * (1 + 0.2 * bump(f, b.t, 12)) * extra;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc}) translate(${-x} ${-y})`} opacity={ease(f, b.t, 4)}>
      <circle cx={x} cy={y} r={r} fill={col} stroke="#fff" strokeWidth={3} />
      {v ? <text x={x} y={y + 3} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff" textAnchor="middle" dominantBaseline="middle">{v}</text> : <Tick x={x} y={y} s={90} w={9} />}
      {k !== 'q' && v && (
        <g>
          <circle cx={x + r * 0.78} cy={y - r * 0.78} r={r * 0.42} fill="#fff" stroke={col} strokeWidth={3} />
          {k === 'ok' ? <Tick x={x + r * 0.78} y={y - r * 0.78} s={r * 1.2} color={col} w={4} /> : <XMark x={x + r * 0.78} y={y - r * 0.78} d={r * 0.16} color={col} w={4} />}
        </g>
      )}
    </g>
  );
};
const RowBadge: React.FC<{ g: Geo; r: number; b: Timed<BS>; extra?: number }> = ({ g, r, b, extra }) => (
  <Badge x={g.ox + g.cols * (g.cs + g.gp) + 60} y={cc(g, r, 0)[1]} b={b} extra={extra} />
);
const ColBadge: React.FC<{ g: Geo; c: number; b: Timed<BS>; extra?: number }> = ({ g, c, b, extra }) => (
  <Badge x={cc(g, 0, c)[0]} y={g.oy + g.rows * (g.cs + g.gp) + 60} b={b} extra={extra} />
);

/** Small panel for lists of patterns. */
const Mini: React.FC<{ x: number; y: number; on: Cell[]; cs?: number; rows?: number; cols?: number; op?: number }> = ({ x, y, on, cs = 30, rows = 3, cols = 3, op = 1 }) => {
  const pk = has(on);
  return <Panel g={{ ox: x, oy: y, cs, gp: 3, rows, cols }} pick={(r, c) => (pk(r, c) ? 1 : 0)} op={op} />;
};
const Strip: React.FC<{ x: number; y: number; on: number[]; cs?: number; op?: number }> = ({ x, y, on, cs = 90, op = 1 }) => (
  <Panel g={{ ox: x, oy: y, cs, gp: 6, rows: 1, cols: 3 }} pick={(_, c) => (on.includes(c) ? 1 : 0)} op={op} />
);

// ---------- html pieces ----------
/** Parts on one baseline; each keeps its place and fades in at its own frame. Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; size?: number; color?: string; out?: number }> = ({ x, y, parts, size = 64, color = C.ink, out = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: size * 0.24, whiteSpace: 'nowrap', opacity: 1 - ease(f, out, 8) }}>
      {parts.map(([p, t], i) => <span key={i} style={{ opacity: ease(f, t, 6) }}>{typeof p === 'string' ? <Tex tex={p} size={size} color={color} /> : p}</span>)}
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, w = 1000, out = NEVER, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 8);
  return (
    <Text x={x} y={y} w={w} size={size} weight={900} color={color} style={{ ...s, opacity: (s.opacity as number) * (1 - ease(f, out, 8)), whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; start?: number; out?: number; children?: React.ReactNode }> = ({ x, y, w, h, border, start = -100, out = NEVER, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return s <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, s)})`, opacity: 1 - ease(f, out, 8) }}>
      {children}
    </div>
  );
};

/** Empty dashed box that fills with its value at `t`. */
const Slot: React.FC<{ value: string; t: number; w?: number; h?: number; size?: number; strong?: boolean }> = ({ value, t, w = 110, h = 70, size = 54, strong }) => {
  const f = useCurrentFrame();
  const on = f >= t;
  return (
    <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 16, border: `5px ${on ? 'solid' : 'dashed'} ${on ? (strong ? C.green : C.violet) : '#b9bfcc'}`, background: on && strong ? C.green : C.card, color: strong ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${1 + (strong ? 0.22 : 0.12) * bump(f, t, 16)})` }}>
      {on ? value : ''}
    </div>
  );
};

type Hi = { kind: 'ok' | 'bad'; from: number };
const VALS = ['8', '16', '32', '64', '512'];
const ChoiceRow: React.FC<{ x: number; y: number; beat?: (i: number) => number; hi?: Record<number, Hi>; start?: number }> = ({ x, y, beat = () => NEVER, hi = {}, start = -100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {VALS.map((v, i) => {
        const h = hi[i];
        const p = h ? ease(f, h.from, 8) : 0;
        const good = h?.kind === 'ok' && p > 0.5;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), position: 'relative' }}>
            <div style={{ background: good ? C.green : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', fontSize: 56, fontWeight: 800, border: `5px solid ${p > 0 ? (h.kind === 'ok' ? C.green : C.red) : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${1 + 0.12 * bump(f, beat(i), 18)})` }}>
              <span style={{ fontSize: 48, marginRight: 12, opacity: 0.6 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
            {h?.kind === 'bad' && p > 0 && (
              <svg width={48} height={48} viewBox="0 0 44 44" style={{ position: 'absolute', right: -14, top: -20, opacity: p }}>
                <circle cx={22} cy={22} r={20} fill={C.red} />
                <XMark x={22} y={22} d={8} w={6} />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const QCard: React.FC<{ x: number; y: number; w: number; m?: { g: number; o: number; e: number; z: number } }> = ({ x, y, w, m }) => (
  <Card x={x} y={y} w={w} h={310}>
    <div style={{ width: w - 70, fontSize: 48, fontWeight: 600, lineHeight: 1.32 }}>
      A <Mark on={m?.g ?? NEVER}>3 by 3 panel</Mark> has 9 lights. Each light is <Mark on={m?.o ?? NEVER}>on or off</Mark>. How many patterns have an <Mark on={m?.e ?? NEVER}>even number of lights on in every row and in every column</Mark>? <Mark on={m?.z ?? NEVER}>(Zero counts as even.)</Mark>
    </div>
  </Card>
);

// pattern lists: 1 with no lit row, 9 with two, 6 with three
const PATS: Cell[][] = range(16).map((i) => BLOCK.filter((_, k) => (i >> k) & 1));
const PAIRS: [number, number][] = [[0, 1], [0, 2], [1, 2]];
const NINE: Cell[][] = PAIRS.flatMap((rp) => PAIRS.map((cols) => rp.flatMap((r) => cols.map((c) => [r, c] as Cell))));
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const SIX: Cell[][] = PERMS.map((p) => range(3).flatMap((r) => range(3).filter((c) => p[r] !== c).map((c) => [r, c] as Cell)));
const ALL: Cell[][] = [[], ...NINE, ...SIX];

/** All good panels, 8 per row, in groups that appear when their count is spoken. */
const Board: React.FC<{ t0: number; t2: number; t3?: number }> = ({ t0, t2, t3 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ALL.map((p, i) => {
        const t = i === 0 ? t0 : i < 10 ? t2 + (i - 1) * 2 : t3 + (i - 10) * 3;
        return <Mini key={i} x={X + 8 + (i % 8) * 128} y={595 + Math.floor(i / 8) * 128} cs={31} on={p} op={ease(f, t, 5)} />;
      })}
    </>
  );
};

/** Tally: how many panels have 0, 1, 2, 3 lit rows. */
const Tally: React.FC<{ start?: number; t: [number, number, number, number] }> = ({ start, t }) => (
  <Card x={1470} y={140} w={390} h={400} start={start}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {t.map((v, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 320, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' }}>
          <span>{i} {i === 1 ? 'row' : 'rows'}</span>
          <Slot value={['1', '0', '9', '6'][i]} t={v} />
        </div>
      ))}
    </div>
  </Card>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const offT: Record<string, number> = { '01': 0, '12': 1, '21': 2, '20': 3 };
  const pick: Pick = (r, c) => {
    const k = offT[`${r}${c}`];
    return f >= 2 + (r * 3 + c) * 5 && !(k !== undefined && f >= w(0, 'switches') + k * 9) ? 1 : 0;
  };
  return (
    <>
      <Stage>
        <Panel g={G0} pick={pick} />
        {range(3).map((i) => <RowBadge key={`r${i}`} g={G0} r={i} b={seq(f, [[w(0, 'row') + i * 4, Q]])} />)}
        {range(3).map((i) => <ColBadge key={`c${i}`} g={G0} c={i} b={seq(f, [[w(0, 'column') + i * 4, Q]])} />)}
      </Stage>
      <Lab x={900} y={250} start={w(0, 'nine')} size={110}>9 lights</Lab>
      <Lab x={900} y={400} start={w(0, 'nine', 1)} size={110}>9 switches</Lab>
      <Lab x={900} y={550} start={w(0, 'every')} size={110} color={C.primary}>and a rule…</Lab>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const tn = w(1, 'nine');
  const pick: Pick = (r, c) => (r === 1 && c === 1 && f >= w(1, 'on') && f < w(1, 'off') ? 1 : 0);
  const names = ['eight', 'sixteen', 'thirty two', 'sixty four', 'five hundred'];
  return (
    <>
      <Stage>
        <Panel g={G0} pick={pick} big={(r, c) => bump(f, tn + (r * 3 + c) * 3, 14)} />
        {range(3).map((i) => <RowBadge key={`r${i}`} g={G0} r={i} b={seq(f, [[w(2, 'row') + i * 4, Q]])} />)}
        {range(3).map((i) => <ColBadge key={`c${i}`} g={G0} c={i} b={seq(f, [[w(2, 'column') + i * 4, Q]])} />)}
      </Stage>
      <QCard x={X} y={150} w={1040} m={{ g: w(1, 'three by three'), o: w(1, 'on'), e: w(2, 'even'), z: w(2, 'zero') }} />
      <ChoiceRow x={X} y={500} start={2} beat={(i) => w(3, names[i])} />
      <Lab x={X} y={650} start={w(2, 'zero')} size={56} color={C.primary}>0 is even</Lab>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const strips: [number[], BS, number][] = [
    [[], ok('0'), w(0, 'zero')],
    [[0, 2], ok('2'), w(0, 'two')],
    [[1], bad('1'), w(0, 'one')],
    [[0, 1, 2], bad('3'), w(0, 'three', 1)],
  ];
  const out = at(scene, 2);
  const zero = w(2, 'zero');
  const badge = (t: number, i: number) => seq<BS>(f, [[t, Q], [zero + i * 3, ok('0')]]);
  return (
    <>
      <Stage>
        <Panel g={G0} />
        {range(3).map((i) => <RowBadge key={`r${i}`} g={G0} r={i} b={badge(w(1, 'rows') + i * 5, i)} />)}
        {range(3).map((i) => <ColBadge key={`c${i}`} g={G0} c={i} b={badge(w(1, 'columns') + i * 5, i + 3)} />)}
        <g opacity={1 - ease(f, out, 8)}>
          {strips.map(([on, b, t], i) => {
            const x = X + 8 + Math.floor(i / 2) * 530, y = 625 + (i % 2) * 118;
            return (
              <g key={i}>
                <Strip x={x} y={y} on={on} op={ease(f, t, 4)} />
                <Badge x={x + 340} y={y + 45} b={f >= t ? { v: b, t } : null} />
              </g>
            );
          })}
        </g>
      </Stage>
      <QCard x={X} y={150} w={1040} />
      <ChoiceRow x={X} y={490} />
      <Lab x={X + 400} y={676} start={w(0, 'even')} size={54} color={C.green} out={out}>even</Lab>
      <Lab x={X + 930} y={676} start={w(0, 'odd')} size={54} color={C.red} out={out}>odd</Lab>
      <Lab x={X} y={660} start={w(2, 'every')} size={60} out={NEVER}>every light off: <span style={{ color: C.green, opacity: ease(f, w(2, 'counts'), 6) }}>counts!</span></Lab>
    </>
  );
};

const VCard: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <Card x={x} y={y} w={w} h={h}>
    <div style={{ width: w - 70, fontSize: 48, fontWeight: 600, lineHeight: 1.35 }}>
      Now the panel has <b>3 rows of 5 lights</b>. Every row and every column still needs an even number of lights on. How many patterns are there?
    </div>
  </Card>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={140} w={1150} />
    <ChoiceRow x={110} y={480} />
    <Stage><Panel g={{ ox: 570, oy: 620, cs: 66, gp: 4, rows: 3, cols: 3 }} /></Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={140} w={1150} h={290} />
    <Stage><Panel g={{ ox: 425, oy: 485, cs: 100, gp: 5, rows: 3, cols: 5 }} /></Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

// ---- Solution 1 ----

const Free: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const tb = w(1, 'like this');
  const setT: Record<string, number> = {
    '00': tb, '01': tb + 8, '10': tb + 16, '11': tb + 24,
    '02': w(2, 'off'), '12': w(3, 'on', 1), '20': w(4, 'off'), '21': w(4, 'on', 1), '22': w(5, 'on', 1),
  };
  const pick: Pick = (r, c) => (f >= setT[`${r}${c}`] ? EX[r][c] : 2);
  const dash = ease(f, at(scene, 2), 8);
  // [line looked at, what it has, when, what follows, when]
  const steps: [string, string, number, string, number][] = [
    ['row 1:', '2 on', w(2, 'two'), 'off', setT['02']],
    ['row 2:', '1 on', w(3, 'one'), 'on', setT['12']],
    ['column 1:', '2 on', w(4, 'two'), 'off', setT['20']],
    ['column 2:', '1 on', w(4, 'one', 1), 'on', setT['21']],
    ['row 3:', '1 on', w(5, 'one'), 'on', setT['22']],
  ];
  const lineOn = (k: number, from: number) => ease(f, from, 6) * (1 - ease(f, steps[k][4] + 22, 6));
  return (
    <>
      <Stage>
        <Panel g={G0} pick={pick} />
        <Frame g={G0} r0={0} c0={0} r1={1} c1={1} op={ease(f, w(1, 'block'), 8)} />
        <Frame g={G0} r0={0} c0={0} r1={0} c1={2} color="#fff" w={5} op={lineOn(0, w(2, 'top'))} />
        <Frame g={G0} r0={1} c0={0} r1={1} c1={2} color="#fff" w={5} op={lineOn(1, w(3, 'second'))} />
        <Frame g={G0} r0={0} c0={0} r1={2} c1={0} color="#fff" w={5} op={lineOn(2, w(4, 'column'))} />
        <Frame g={G0} r0={0} c0={1} r1={2} c1={1} color="#fff" w={5} op={lineOn(3, w(4, 'column', 1))} />
        <Frame g={G0} r0={2} c0={0} r1={2} c1={2} color="#fff" w={5} op={lineOn(4, w(5, 'bottom'))} />
        {FORCED.map(([r, c]) => <Forced key={`${r}${c}`} g={G0} r={r} c={c} dash={dash} lock={ease(f, setT[`${r}${c}`], 5)} />)}
        <RowBadge g={G0} r={0} b={seq<BS>(f, [[steps[0][2], ok('2')]])} />
        <RowBadge g={G0} r={1} b={seq<BS>(f, [[steps[1][2], bad('1')], [w(3, 'two'), ok('2')]])} />
        <RowBadge g={G0} r={2} b={seq<BS>(f, [[steps[4][2], bad('1')], [setT['22'] + 5, ok('2')]])} />
        <ColBadge g={G0} c={0} b={seq<BS>(f, [[steps[2][2], ok('2')]])} />
        <ColBadge g={G0} c={1} b={seq<BS>(f, [[steps[3][2], bad('1')], [setT['21'] + 5, ok('2')]])} />
        <g opacity={ease(f, w(0, 'freely'), 8)}><rect x={X + 6} y={192} width={58} height={58} rx={12} fill={C.violetSoft} stroke={C.violet} strokeWidth={8} /></g>
        <g opacity={ease(f, w(0, 'forced'), 8)}><circle cx={X + 425} cy={221} r={30} fill="none" stroke={AMBER} strokeWidth={7} strokeDasharray="14 9" /></g>
      </Stage>
      <Lab x={X + 90} y={184} start={w(0, 'freely')} size={56} color={C.violet}>free</Lab>
      <Lab x={X + 480} y={184} start={w(0, 'forced')} size={56} color={AMBER}>forced</Lab>
      {steps.map(([name, val, t, res, tr], i) => (
        <div key={name}>
          <Lab x={X} y={310 + i * 96} start={t} size={56}>{name}</Lab>
          <Lab x={X + 290} y={310 + i * 96} start={t} size={56}>{val},</Lab>
          <Lab x={X + 460} y={310 + i * 96} start={tr} size={56} color={AMBER}>last light: {res}</Lab>
        </div>
      ))}
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const out = at(scene, 3);
  const even3 = w(2, 'even', 1);
  const col3 = seq<BS>(f, [[0, Q], [even3, ok('2')]]);
  const cols = w(2, 'columns');
  const pair = (y: number, t: number, block: Cell[], full: Cell[]) => (
    <g opacity={ease(f, t, 8)}>
      <Mini x={X + 90} y={y + 28} cs={60} rows={2} cols={2} on={block} />
      <text x={X + 330} y={y + 95} fontFamily={NUNITO} fontWeight={900} fontSize={90} fill={C.ink} textAnchor="middle" dominantBaseline="middle">⇄</text>
      <Mini x={X + 470} y={y} cs={60} on={full} />
    </g>
  );
  const exOn = range(9).map((k): Cell => [Math.floor(k / 3), k % 3]).filter(([r, c]) => EX[r][c] === 1);
  return (
    <>
      <Stage>
        <Panel g={G0} pick={exPick} />
        <Frame g={G0} r0={0} c0={0} r1={1} c1={1} />
        {FORCED.map(([r, c]) => <Forced key={`${r}${c}`} g={G0} r={r} c={c} lock={1} />)}
        <Frame g={G0} r0={0} c0={2} r1={2} c1={2} op={ease(f, w(0, 'right'), 6) * (1 - ease(f, at(scene, 1), 8))} color="#ff7a7a" />
        {range(3).map((i) => <RowBadge key={i} g={G0} r={i} b={{ v: ok('2'), t: -100 }} extra={1 + 0.25 * bump(f, w(1, 'rows') + i * 5)} />)}
        <ColBadge g={G0} c={0} b={{ v: ok('2'), t: -100 }} extra={1 + 0.25 * bump(f, w(2, 'one'))} />
        <ColBadge g={G0} c={1} b={{ v: ok('2'), t: -100 }} extra={1 + 0.25 * bump(f, w(2, 'two'))} />
        <ColBadge g={G0} c={2} b={col3} />
        {pair(320, w(3, 'exactly'), [[0, 0], [0, 1], [1, 0]], exOn)}
        {pair(580, w(3, 'each', 1), [[0, 0]], [[0, 0], [0, 2], [2, 0], [2, 2]])}
      </Stage>
      <Lab x={X} y={200} start={w(0, 'right')} size={64} color={C.red} out={at(scene, 1)}>Is column 3 always even?</Lab>
      <Lab x={X} y={200} start={w(1, 'three')} size={60} out={out}>rows 1, 2, 3: all even</Lab>
      <Lab x={X} y={300} start={w(1, 'even', 1)} size={60} color={C.primary} out={out}>so the total is even</Lab>
      <Lab x={X} y={440} start={cols} size={60} out={out}>take away columns 1 and 2:</Lab>
      <Lab x={X} y={520} start={w(2, 'even')} size={60} out={out}>both even</Lab>
      <Lab x={X} y={660} start={w(2, 'left')} size={60} out={out}>left over: column 3, <span style={{ color: C.green, opacity: ease(f, even3, 6) }}>even too!</span></Lab>
      <Lab x={X + 30} y={200} start={w(3, 'block')} size={60} color={C.violet}>1 block</Lab>
      <Lab x={X + 440} y={200} start={w(3, 'good')} size={60} color={C.green}>1 good panel</Lab>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const ans = w(2, 'sixteen');
  const bulbs: Geo = { ox: X + 12, oy: 195, cs: 120, gp: 10, rows: 1, cols: 2 };
  return (
    <>
      <Stage>
        <Panel g={G0} pick={ASK} dim={(r, c) => (r < 2 && c < 2 ? 0 : 0.55)} big={(r, c) => (r < 2 && c < 2 ? bump(f, w(0, 'four') + (r * 2 + c) * 5) : 0)} />
        <Frame g={G0} r0={0} c0={0} r1={1} c1={1} />
        {FORCED.map(([r, c]) => <Forced key={`${r}${c}`} g={G0} r={r} c={c} lock={1} />)}
        <Panel g={bulbs} pick={(_, c) => (c === 0 ? 1 : 0)} op={ease(f, w(0, 'on'), 6)} />
        {PATS.map((p, i) => <Mini key={i} x={X + 8 + (i % 8) * 126} y={610 + Math.floor(i / 8) * 124} cs={46} rows={2} cols={2} on={p} op={ease(f, ans + i, 5)} />)}
      </Stage>
      <Lab x={X + 300} y={180} start={w(0, 'on')} size={56} color={C.violet}>on or off:</Lab>
      <Lab x={X + 300} y={255} start={w(0, 'two')} size={56} color={C.violet}>2 choices for each light</Lab>
      <Parts x={X} y={380} size={76} parts={[
        ['2', w(1, 'two')], [T`\times`, w(1, 'times')], ['2', w(1, 'two', 1)], [T`\times`, w(1, 'times', 1)],
        ['2', w(1, 'two', 2)], [T`\times`, w(1, 'times', 2)], ['2', w(1, 'two', 3)], ['=', w(1, 'makes')],
        [<Slot key="s" value="16" t={ans} w={170} h={110} size={80} strong />, w(1, 'makes')],
      ]} />
      <Lab x={X + 805} y={402} start={w(2, 'choice')} size={52} color={C.green} w={240}>Choice B</Lab>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---- Solution 2 ----

const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const same: Cell[] = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const set = seq<Cell[]>(f, [
    [0, []],
    [w(3, 'one'), [[0, 0], [0, 1]]],
    [w(4, 'light'), same],
    [w(4, 'some'), [[0, 0], [0, 1], [1, 0], [1, 2]]],
    [at(scene, 5), same],
  ]);
  const badges = (i: number) => seq<BS>(f, [
    [w(1, 'every'), ok('0')],
    [at(scene, 2), null],
    [w(3, 'one', 1), i < 2 ? bad('1') : null],
    [at(scene, 4), null],
    [w(4, 'same'), ok(i < 2 ? '2' : '0')],
    [w(4, 'some'), null],
    [w(4, 'just'), i === 0 ? ok('2') : bad('1')],
    [at(scene, 5), ok(i < 2 ? '2' : '0')],
  ]);
  const strips: [number[], number, number][] = [[[0, 1], 2, w(2, 'lights')], [[0, 2], 1, w(2, 'one')], [[1, 2], 0, w(2, 'its')]];
  const o2 = at(scene, 3), o3 = at(scene, 4), o4 = at(scene, 5);
  const ring = ease(f, w(2, 'leaves'), 6);
  return (
    <>
      <Stage>
        <Panel g={G0} pick={(r, c) => (has(set?.v ?? [])(r, c) ? 1 : 0)} />
        {range(3).map((c) => <ColBadge key={c} g={G0} c={c} b={badges(c)} />)}
        <g opacity={1 - ease(f, o2, 8)}>
          {strips.map(([on, off, t], i) => (
            <g key={i} opacity={ease(f, t, 5)}>
              <Strip x={X + 8} y={245 + i * 104} on={on} cs={80} />
              <circle cx={X + 8 + off * 86 + 40} cy={245 + i * 104 + 40} r={36} fill="none" stroke={AMBER} strokeWidth={6} opacity={ring} />
            </g>
          ))}
        </g>
        <Frame g={G0} r0={2} c0={0} r1={2} c1={2} color={AMBER} op={ease(f, w(5, 'leave'), 6)} />
        <Frame g={G0} r0={0} c0={2} r1={2} c1={2} color={AMBER} op={ease(f, w(5, 'same'), 6)} />
        <Board t0={w(1, 'one')} t2={w(5, 'nine')} />
      </Stage>
      <Tally start={w(0, 'how')} t={[w(1, 'one'), w(3, 'fails'), w(5, 'nine'), NEVER]} />
      <Lab x={X} y={160} start={w(0, 'sort')} size={56} color={C.violet} out={at(scene, 1)}>count the lit rows</Lab>
      <Lab x={X} y={160} start={w(1, 'no')} size={56} color={C.violet} out={at(scene, 2)}>0 lit rows</Lab>
      <Lab x={X} y={250} start={w(1, 'every')} size={56} out={at(scene, 2)}>every light off</Lab>
      <Lab x={X} y={160} start={w(2, 'exactly')} size={56} color={C.violet} out={o2}>a lit row: 2 on</Lab>
      <Lab x={X + 310} y={310} start={w(2, 'leaves')} size={52} color={AMBER} out={o2}>leave 1 out</Lab>
      <Lab x={X + 310} y={390} start={w(2, 'three', 1)} size={56} out={o2}>3 ways</Lab>
      <Lab x={X} y={160} start={w(3, 'one')} size={56} color={C.violet} out={o3}>1 lit row</Lab>
      <Lab x={X} y={260} start={w(3, 'one', 1)} size={56} color={C.red} out={o3}>1 on in a column</Lab>
      <Lab x={X} y={340} start={w(3, 'is')} size={56} color={C.red} out={o3}>1 is odd</Lab>
      <Lab x={X} y={160} start={w(4, 'two')} size={56} color={C.violet} out={o4}>2 lit rows</Lab>
      <Lab x={X} y={260} start={w(4, 'same')} size={56} color={C.green} out={w(4, 'or')}>same 2 columns</Lab>
      <Lab x={X} y={260} start={w(4, 'some')} size={56} color={C.red} out={o4}>different columns:</Lab>
      <Lab x={X} y={340} start={w(4, 'just')} size={56} color={C.red} out={o4}>some have just 1</Lab>
      <Lab x={X} y={160} start={w(5, 'pick')} size={56} color={C.violet}>pick 2 rows: <span style={{ opacity: ease(f, w(5, 'three'), 6) }}>3 ways</span></Lab>
      <Lab x={X} y={260} start={w(5, 'same')} size={56} color={C.violet}>2 columns: 3 ways</Lab>
      <Parts x={X} y={380} size={76} parts={[['3', w(5, 'three', 1)], [T`\times`, w(5, 'times')], ['3', w(5, 'three', 2)], ['=', w(5, 'is')], ['9', w(5, 'nine')]]} />
    </>
  );
};

const ThreeRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const o1 = at(scene, 1), o2 = at(scene, 2), o3 = at(scene, 3), o4 = at(scene, 4);
  // the off light steps through its open spots: 3 in the top row, 2 in the next, 1 in the last
  const spots = [
    seq<number>(f, [[w(2, 'which'), 0], [w(2, 'off'), 1], [w(2, 'three'), 2]]),
    seq<number>(f, [[w(2, 'next'), 0], [w(2, 'two'), 1]]),
    seq<number>(f, [[w(2, 'last'), 0]]),
  ];
  const lit = w(0, 'rows');
  const pick: Pick = (r, c) => {
    if (f < o2) return f >= lit + r * 6 ? EX[r][c] : 0;
    const s = spots[r];
    return s ? (s.v === c ? 0 : 1) : 2;
  };
  const offs: Cell[] = [[0, 2], [1, 1], [2, 0]];
  const six = w(3, 'six');
  const sum = w(4, 'sixteen');
  const colB = (i: number) => seq<BS>(f, [[w(0, 'column') + i * 4, Q], [w(1, 'two') + i * 4, ok('2')], [o2, null], [o3, ok('2')]]);
  const rowB = (i: number) => seq<BS>(f, [[w(0, 'two') + i * 4, ok('2')], [o2, null], [o3, ok('2')]]);
  return (
    <>
      <Stage>
        <Panel g={G0} pick={pick} />
        {range(3).map((i) => <RowBadge key={`r${i}`} g={G0} r={i} b={rowB(i)} />)}
        {range(3).map((i) => <ColBadge key={`c${i}`} g={G0} c={i} b={colB(i)} />)}
        {offs.map(([r, c]) => {
          const [x, y] = cc(G0, r, c);
          return <circle key={r} cx={x} cy={y} r={76} fill="none" stroke={AMBER} strokeWidth={8} opacity={ease(f, w(1, 'one') + r * 5, 5) * (1 - ease(f, o2, 4))} />;
        })}
        {spots.map((s, r) => {
          if (!s) return null;
          const [x, y] = cc(G0, r, s.v);
          return <circle key={r} cx={x} cy={y} r={76} fill="none" stroke={AMBER} strokeWidth={8} />;
        })}
        <Board t0={-100} t2={-100} t3={six} />
      </Stage>
      <Tally t={[-100, -100, -100, six]} />
      <Lab x={X} y={160} start={w(0, 'three')} size={56} color={C.violet} out={o4}>3 lit rows</Lab>
      <Parts x={X} y={250} size={64} out={o2} parts={[['3', w(0, 'three', 1)], [T`\times`, w(0, 'of')], ['2', w(0, 'two')], ['=', w(0, 'is')], ['6', w(0, 'six')], [<span key="l" style={{ fontSize: 56, fontWeight: 900 }}>lights on</span>, w(0, 'six')]]} />
      <Lab x={X} y={370} start={w(0, 'zero')} size={56} out={o1}>column: 0<span style={{ opacity: ease(f, w(0, 'two', 1), 6) }}> or 2</span></Lab>
      <Lab x={X} y={450} start={w(0, 'three', 2)} size={56} color={C.red} out={o1}>not 3, it's odd</Lab>
      <Lab x={X} y={345} start={w(1, 'column')} size={56} color={C.green} out={o2}>each column: 2 on</Lab>
      <Lab x={X} y={430} start={w(1, 'one')} size={56} color={AMBER} out={o2}>1 off in each row</Lab>
      <Lab x={X} y={502} start={w(1, 'one')} size={56} color={AMBER} out={o2}>and each column</Lab>
      <Lab x={X} y={240} start={w(2, 'top')} size={56} out={o4}>top row: <span style={{ color: AMBER, opacity: ease(f, w(2, 'three'), 5) }}>3 spots</span></Lab>
      <Lab x={X} y={318} start={w(2, 'next')} size={56} out={o4}>next row: <span style={{ color: AMBER, opacity: ease(f, w(2, 'two'), 5) }}>2 left</span></Lab>
      <Lab x={X} y={396} start={w(2, 'last')} size={56} out={o4}>last row: <span style={{ color: AMBER, opacity: ease(f, w(2, 'one'), 5) }}>1 left</span></Lab>
      <Parts x={X} y={476} size={76} out={o4} parts={[['3', w(3, 'three')], [T`\times`, w(3, 'times')], ['2', w(3, 'two')], [T`\times`, w(3, 'times', 1)], ['1', w(3, 'one')], ['=', six], ['6', six]]} />
      <Parts x={X} y={190} size={72} parts={[['1', w(4, 'one')], ['+', w(4, 'plus')], ['9', w(4, 'nine')], ['+', w(4, 'plus', 1)], ['6', w(4, 'six')], ['=', w(4, 'is')], [<Slot key="s" value="16" t={sum} w={140} h={96} size={70} strong />, w(4, 'is')]]} />
      <Lab x={X} y={350} start={w(5, 'when')} size={56} color={C.primary}>When? <span style={{ color: C.ink, opacity: ease(f, w(5, 'small'), 6) }}>A small grid,</span></Lab>
      <Lab x={X} y={430} start={w(5, 'see')} size={56}>to see every shape</Lab>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---- traps ----

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const L = (i: number) => at(scene, i);
  const during = (i: number, t: number) => ease(f, t, 6) * (1 - ease(f, L(i + 1), 6));
  const chips = [w(0, 'eight'), 0, w(1, 'thirty two'), w(2, 'sixty four'), w(4, 'five hundred')];
  const hi = Object.fromEntries([0, 2, 3, 4].map((i) => [i, { kind: 'bad', from: chips[i] } as Hi]));
  const full = w(3, 'full');
  const three = w(0, 'three');
  const [mx, my] = cc(G0, 1, 1);
  const twos = (n: number) => Array(n).fill('2').join(T` \times `);
  return (
    <>
      <Stage>
        <Panel g={G0} pick={(r) => (f >= full && f < L(4) && r === 0 ? 1 : 2)} />
        <Frame g={G0} r0={0} c0={0} r1={0} c1={1} op={during(0, three)} />
        <Frame g={G0} r0={1} c0={0} r1={1} c1={0} op={during(0, three)} />
        <g opacity={during(0, w(0, 'four'))}><circle cx={mx} cy={my} r={76} fill="none" stroke="#ff6b6b" strokeWidth={8} strokeDasharray="16 10" /></g>
        <Frame g={G0} r0={0} c0={0} r1={0} c1={2} op={during(1, w(1, 'top'))} />
        <Frame g={G0} r0={0} c0={0} r1={2} c1={0} op={during(1, w(1, 'left'))} />
        <Frame g={G0} r0={0} c0={0} r1={1} c1={2} op={during(2, w(2, 'top'))} />
        <Frame g={G0} r0={0} c0={0} r1={2} c1={2} op={during(4, w(4, 'nine'))} />
        <RowBadge g={G0} r={0} b={seq<BS>(f, [[w(3, 'never'), bad('3')], [L(4), null]])} />
      </Stage>
      <ChoiceRow x={X} y={150} hi={hi} />
      <Card x={X} y={310} w={1030} h={380} border={C.red} start={chips[0]} />
      <Lab x={X + 50} y={370} start={three} size={56} out={L(1)}>only 3 of the 4 free lights</Lab>
      <Parts x={X + 50} y={510} size={76} out={L(1)} parts={[[twos(3), w(0, 'two')]]} />
      <Lab x={X + 50} y={370} start={w(1, 'top')} size={56} out={L(2)}>top row + left column: <span style={{ opacity: ease(f, w(1, 'five'), 6) }}>5 lights</span></Lab>
      <Parts x={X + 50} y={510} size={76} out={L(2)} parts={[[twos(5), w(1, 'five', 1)]]} />
      <Lab x={X + 50} y={370} start={w(2, 'top')} size={56} out={L(3)}>top 2 rows: <span style={{ opacity: ease(f, w(2, 'six'), 6) }}>6 lights</span></Lab>
      <Parts x={X + 50} y={510} size={76} out={L(3)} parts={[[twos(6), w(2, 'six', 1)]]} />
      <Lab x={X + 50} y={370} start={full} size={56} out={L(4)}>a full row or column:</Lab>
      <Lab x={X + 50} y={450} start={w(3, 'never')} size={56} color={C.red} out={L(4)}>never free</Lab>
      <Lab x={X + 50} y={550} start={w(3, 'has')} size={56} out={L(4)}>it has to be even itself</Lab>
      <Lab x={X + 50} y={360} start={w(4, 'nine')} size={56}>all 9 lights free</Lab>
      <Parts x={X + 50} y={440} size={92} parts={[['2^9', w(4, 'nine', 1)]]} />
      <Lab x={X + 50} y={580} start={w(4, 'skips')} size={56} color={C.red}>skips the even rule</Lab>
    </>
  );
};

// ---- variant ----

const VW = GV.cols * (GV.cs + GV.gp) - GV.gp, VH = GV.rows * (GV.cs + GV.gp) - GV.gp;

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const x = GV.ox + VW + 24, by = GV.oy + VH + 24;
  return (
    <>
      <Stage>
        <Panel g={GV} />
        <g stroke={C.muted} strokeWidth={5} fill="none" strokeLinecap="round">
          <path opacity={ease(f, w(0, 'three rows'), 6)} d={`M ${x} ${GV.oy} h 14 V ${GV.oy + VH} h -14`} />
          <path opacity={ease(f, w(0, 'five'), 6)} d={`M ${GV.ox} ${by} v 14 H ${GV.ox + VW} v -14`} />
        </g>
      </Stage>
      <Lab x={x + 30} y={GV.oy + VH / 2 - 34} start={w(0, 'three rows')} size={52} w={200}>3 rows</Lab>
      <Lab x={GV.ox + VW / 2 - 90} y={by + 24} start={w(0, 'five')} size={52} w={300}>5 lights</Lab>
      <VCard x={1080} y={190} w={790} h={480} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const VX = 960;
  const out = at(scene, 3);
  const tr = w(1, 'force'), tc = w(1, 'force', 1);
  const lockT: Record<string, number> = { '04': tr, '14': tr + 8, '20': tc, '21': tc + 5, '22': tc + 10, '23': tc + 15, '24': w(2, 'corner') };
  const ans = w(4, 'two hundred');
  return (
    <>
      <Stage>
        <Panel g={GV} pick={ASK} big={(r, c) => (r < 2 && c < 4 ? bump(f, w(3, 'eight') + (r * 4 + c) * 3) : 0)} />
        <Frame g={GV} r0={0} c0={0} r1={1} c1={3} op={ease(f, w(0, 'block'), 8)} />
        {Object.entries(lockT).map(([k, t]) => <Forced key={k} g={GV} r={+k[0]} c={+k[1]} dash={ease(f, t, 5)} lock={ease(f, t, 5)} />)}
        <RowBadge g={GV} r={0} b={seq<BS>(f, [[tr + 4, ok('')]])} />
        <RowBadge g={GV} r={1} b={seq<BS>(f, [[tr + 12, ok('')]])} />
        <RowBadge g={GV} r={2} b={seq<BS>(f, [[w(2, 'row'), ok('')]])} />
        {range(4).map((c) => <ColBadge key={c} g={GV} c={c} b={seq<BS>(f, [[tc + 4 + c * 5, ok('')]])} />)}
        <ColBadge g={GV} c={4} b={seq<BS>(f, [[lockT['24'], Q], [w(2, 'even', 1), ok('')]])} />
      </Stage>
      <Lab x={VX} y={190} start={w(0, 'free')} size={56} color={C.violet}>free block:</Lab>
      <Parts x={VX} y={275} size={72} parts={[['2', w(0, 'two')], [T`\times`, w(0, 'by')], ['4', w(0, 'four')], ['=', w(0, 'eight')], ['8', w(0, 'eight')], [<span key="l" style={{ fontSize: 56, fontWeight: 900 }}>free lights</span>, w(0, 'eight')]]} />
      <Lab x={VX} y={420} start={tr} size={56} color={AMBER} out={out}>rows force their last lights</Lab>
      <Lab x={VX} y={500} start={tc} size={56} color={AMBER} out={out}>columns force the bottom</Lab>
      <Lab x={VX} y={580} start={w(2, 'corner')} size={56} color={AMBER} out={out}>corner fixes the bottom row</Lab>
      <Lab x={VX} y={660} start={w(2, 'even')} size={56} color={C.green} out={out}>even total: <span style={{ opacity: ease(f, w(2, 'right'), 6) }}>last column even</span></Lab>
      <Lab x={VX} y={420} start={w(3, 'two')} size={56} color={C.violet}>2 choices each</Lab>
      <Parts x={VX} y={520} size={100} parts={[['2^8', w(3, 'twos')], ['=', w(3, 'make')], [<Slot key="s" value="256" t={ans} w={260} h={140} size={104} strong />, w(3, 'make')]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---- recap ----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const end = at(scene, 2, 0.1);
  const out = fadeTo(f, end);
  const a: Geo = { ox: 1430, oy: 160, cs: 90, gp: 5, rows: 3, cols: 3 };
  const b: Geo = { ...a, oy: 510 };
  const greyRow = ease(f, w(1, 'row'), 6), greyCol = ease(f, w(1, 'column'), 6);
  return (
    <>
      <div style={{ opacity: out }}>
        <Card x={130} y={150} w={1200} h={290} start={w(0, 'find')} border={C.primary}>
          <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.35, width: 1080 }}>
            <div>Find the lights you can set <span style={{ color: C.violet }}>freely</span>.</div>
            <div style={fadeUp(f, w(0, 'check'))}>Check the <span style={{ color: AMBER }}>forced</span> ones always work.</div>
          </div>
        </Card>
        <Card x={130} y={500} w={1200} h={290} start={w(1, 'free')} border={C.violet}>
          <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.35, width: 1080 }}>
            <div><span style={{ color: C.violet }}>Free</span> with this even rule: everything</div>
            <div style={fadeUp(f, w(1, 'except'))}>except one row and one column.</div>
          </div>
        </Card>
      </div>
      <Stage>
        <g opacity={out}>
          <Panel g={a} pick={exPick} />
          <Frame g={a} r0={0} c0={0} r1={1} c1={1} w={6} op={ease(f, w(0, 'freely'), 6)} />
          {FORCED.map(([r, c]) => <Forced key={`${r}${c}`} g={a} r={r} c={c} dash={ease(f, w(0, 'forced'), 6)} lock={ease(f, w(0, 'forced'), 6)} />)}
        </g>
        <g opacity={out * ease(f, w(1, 'free'), 8)}>
          <Panel g={b} dim={(r, c) => Math.max(r === 2 ? greyRow : 0, c === 2 ? greyCol : 0)} />
          <Frame g={b} r0={0} c0={0} r1={1} c1={1} w={6} op={greyCol} />
        </g>
      </Stage>
      <SignOff start={end} text="Lights out, good night!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  free: Free,
  check: Check,
  count: Count,
  rows: Rows,
  'three-rows': ThreeRows,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb` → poster.jpg): three bulbs on, the rest undecided. No free block, no finished panel, no numbers.
export const Thumb: React.FC = () => {
  const g: Geo = { ox: 16, oy: 16, cs: 158, gp: 6, rows: 3, cols: 3 };
  const on = has([[0, 0], [1, 1], [1, 2]]);
  const tag = (x: number, y: number) => (
    <g>
      <rect x={x - 80} y={y - 38} width={160} height={76} rx={38} fill={C.primary} />
      <text x={x} y={y + 3} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill="#fff" textAnchor="middle" dominantBaseline="middle">even?</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['On or', <span key="o" style={{ color: C.red }}>Off?</span>]}>
      <svg viewBox="0 0 690 600" style={{ width: '100%', height: '100%' }}>
        <Panel g={g} pick={(r, c) => (on(r, c) ? 1 : 2)} />
        {tag(604, cc(g, 1, 0)[1])}
        {tag(cc(g, 0, 1)[0], 560)}
      </svg>
    </ThumbFrame>
  );
};
