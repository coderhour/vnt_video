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

export const SLUG = '2026-12-24-marbles-half-each-turn';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const ORG = '#f08c1f';
const INK = C.ink;
const MUT = '#8a91a0';
const COL = [GRN, VIO, ORG];
const NAMES = ['Ann', 'Ben', 'Cy'];
const VNAMES = ['Dan', 'Eve', 'Fay'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if it isn't there. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = INK, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(56, size), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Tick: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '30px 30px' }} width={60} height={60} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={GRN} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- the trays (one per friend) ----------
const CX = [660, 1140, 1620];
const BIG = { cy: 300, r: 95 };
const SMALL = { cy: 235, r: 62 };
const Marble: React.FC<{ x: number; y: number; d: number; c: string }> = ({ x, y, d, c }) => (
  <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.8) 0, rgba(255,255,255,0) 30%), ${c}`, border: '3px solid rgba(30,40,80,0.28)', boxSizing: 'border-box' }} />
);

type Vals = [number, string][];
const Tray: React.FC<{ i: number; cx?: number; cy: number; r: number; names?: string[]; below?: boolean; vals?: Vals; from?: number; rings?: [number, number][]; deco?: boolean; nameAlt?: [number, string][] }> = ({
  i, cx = CX[i], cy, r, names = NAMES, below = false, vals = [], from = 0, rings = [], deco = false, nameAlt = [],
}) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 8);
  if (o <= 0) return null;
  const act = vals.filter(([s]) => f >= s);
  const cur = act.length ? act[act.length - 1] : undefined;
  const txt = cur ? cur[1] : '?';
  const ringOn = rings.some(([a, b]) => f >= a && f < b);
  const pv = cur ? Math.min(1.12, pop(f, cur[0])) : 1;
  const alt = nameAlt.filter(([s]) => f >= s);
  const name = alt.length ? alt[alt.length - 1][1] : names[i];
  const fs = Math.max(48, Math.round(r * 0.8));
  return (
    <div style={{ opacity: o }}>
      {ringOn && <div style={{ position: 'absolute', left: cx - r - 14, top: cy - r - 14, width: 2 * r + 28, height: 2 * r + 28, borderRadius: '50%', border: `8px solid ${COL[i]}`, opacity: 0.45 }} />}
      <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `8px solid ${COL[i]}`, boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }} />
      <div style={{ position: 'absolute', left: cx - r, top: cy - (deco ? r * 0.62 : r) + (deco ? 0 : 0), width: 2 * r, height: deco ? r * 1.0 : 2 * r, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: txt === '?' ? MUT : INK, transform: `scale(${pv})` }}>{txt}</div>
      {deco && [-1, 0, 1].map((k) => <Marble key={k} x={cx + k * r * 0.5} y={cy + r * 0.5} d={r * 0.4} c={COL[i]} />)}
      {below ? (
        <div style={{ position: 'absolute', left: cx - 200, width: 400, textAlign: 'center', top: cy + r + 12, fontSize: 52, fontWeight: 900, color: COL[i], whiteSpace: 'nowrap' }}>{name}</div>
      ) : (
        <div style={{ position: 'absolute', left: cx - r - 28 - 340, width: 340, textAlign: 'right', top: cy - 32, fontSize: 52, fontWeight: 900, color: COL[i], whiteSpace: 'nowrap' }}>{name}</div>
      )}
    </div>
  );
};

type Trays = { cy: number; r: number; below?: boolean };
const TrayRow: React.FC<{ g: Trays; names?: string[]; vals?: Vals[]; from?: number; rings?: [number, number][][]; deco?: boolean; nameAlt?: [number, string][][]; cxs?: number[] }> = ({ g, names, vals = [], from = 0, rings = [], deco, nameAlt = [], cxs = CX }) => (
  <>
    {[0, 1, 2].map((i) => <Tray key={i} i={i} cx={cxs[i]} cy={g.cy} r={g.r} below={g.below} names={names} vals={vals[i]} from={from + i * 4} rings={rings[i]} deco={deco} nameAlt={nameAlt[i]} />)}
  </>
);

/** Arcs from the giver's tray to the other two (gift arrows). `lab` puts a label chip on each arc. */
const Arrows: React.FC<{ g: number; cy: number; r: number; start: number; end?: number; lab?: React.ReactNode; labAt?: number }> = ({ g, cy, r, start, end = INF, lab, labAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const top = cy - r;
  const col = COL[g];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[0, 1, 2].filter((j) => j !== g).map((j) => {
          const dir = j > g ? 1 : -1;
          const x1 = CX[g] + dir * 24, y1 = top - 4, x2 = CX[j] - dir * 30, y2 = top - 12;
          const h = Math.abs(CX[j] - CX[g]) > 600 ? 78 : 48;
          const cxm = (x1 + x2) / 2, cym = top - 2 * h;
          const p = ease(f, start, 16);
          const tx = x2 - cxm, ty = y2 - cym, tl = Math.hypot(tx, ty);
          const ux = tx / tl, uy = ty / tl;
          return (
            <g key={j}>
              <path d={`M ${x1} ${y1} Q ${cxm} ${cym} ${x2} ${y2}`} pathLength={1} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
              {p > 0.9 && <polygon points={`${x2 + ux * 16},${y2 + uy * 16} ${x2 - uy * 14 - ux * 8},${y2 + ux * 14 - uy * 8} ${x2 + uy * 14 - ux * 8},${y2 - ux * 14 - uy * 8}`} fill={col} />}
            </g>
          );
        })}
      </svg>
      {lab !== undefined && f >= labAt && [0, 1, 2].filter((j) => j !== g).map((j) => {
        const h = Math.abs(CX[j] - CX[g]) > 600 ? 78 : 48;
        return (
          <div key={j} style={{ position: 'absolute', left: (CX[g] + CX[j]) / 2, top: top - h - 4 - 38, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, labAt))})`, background: '#fff', border: `4px solid ${col}`, borderRadius: 18, padding: '0 14px', lineHeight: '68px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{lab}</div>
        );
      })}
    </div>
  );
};

/** A gift: sits at `a` from `rs`, flies to `b` from `s` (arc), vanishes on landing. n = number on the gift (none = a few marbles). */
const Gift: React.FC<{ a: [number, number]; b: [number, number]; s: number; rs?: number; dur?: number; n?: string; color: string; h?: number; hideAfter?: boolean }> = ({ a, b, s, rs, dur = 22, n, color, h = 70, hideAfter = false }) => {
  const f = useCurrentFrame();
  const r0 = rs ?? s;
  if (f < r0 || (f >= s + dur + 4 && !hideAfter) || (hideAfter && f >= s + dur)) return null;
  const p = ease(f, s, dur);
  const x = a[0] + (b[0] - a[0]) * p;
  const y = a[1] + (b[1] - a[1]) * p - 4 * h * p * (1 - p);
  const sz = 96;
  return (
    <div style={{ position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, r0))})`, opacity: 1 - ease(f, s + dur - 2, 6), boxShadow: '0 6px 18px rgba(30,40,80,0.20)', border: '4px solid #fff' }}>
      {n ?? (
        <svg width={64} height={56} viewBox="0 0 64 56">
          {[[18, 38], [46, 38], [32, 14]].map(([cx, cy], k) => <circle key={k} cx={cx} cy={cy} r={11} fill="#fff" fillOpacity={0.9} />)}
        </svg>
      )}
    </div>
  );
};
const rest = (i: number): [number, number] => [CX[i], BIG.cy - BIG.r - 55];
const mid = (i: number): [number, number] => [CX[i], BIG.cy];
/** gifts of n marbles from each of the two others, resting on their trays from `rs`, flying to `to` from `s`. */
const Gifts: React.FC<{ to: number; rs: number; s: number; n?: string }> = ({ to, rs, s, n }) => (
  <>
    {[0, 1, 2].filter((j) => j !== to).map((j) => <Gift key={j} a={rest(j)} b={mid(to)} rs={rs} s={s} n={n} color={COL[to]} h={90} />)}
  </>
);
const Out: React.FC<{ from: number; rs: number; s: number; n?: string }> = ({ from, rs, s, n }) => <Gifts to={from} rs={rs} s={s} n={n} />;

// ---------- the history table (fills from the bottom up) ----------
type Cell = { r: number; c: number; t: string; at: number; end?: number; ok?: boolean };
const ROWS = ['start', 'after Ann', 'after Ben', 'after Cy'];
const Y0 = 480, STEP = 62, RH = 56;
const Table: React.FC<{ cells: Cell[]; rows?: string[]; y0?: number; step?: number; rh?: number; fs?: number; rings?: [number, number, number, number?][]; names?: string[] }> = ({ cells, rows = ROWS, y0 = Y0, step = STEP, rh = RH, fs = 52, rings = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((lab, r) => {
        const first = Math.min(INF, ...cells.filter((c) => c.r === r).map((c) => c.at));
        if (f < first) return null;
        return <div key={r} style={{ position: 'absolute', left: 60, top: y0 + r * step + (rh - 56) / 2, fontSize: 48, fontWeight: 800, color: MUT, whiteSpace: 'nowrap', opacity: ease(f, first, 8), lineHeight: '56px' }}>{lab}</div>;
      })}
      {rows.flatMap((_, r) => [0, 1, 2].map((c) => {
        const act = cells.filter((q) => q.r === r && q.c === c && f >= q.at && (q.end === undefined || f < q.end));
        if (!act.length) return null;
        const q = act[act.length - 1];
        const ps = Math.min(1.1, pop(f, q.at));
        return (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: CX[c] - 140, top: y0 + r * step, width: 280, height: rh, boxSizing: 'border-box', borderRadius: 14, background: q.ok ? OK : '#fff', border: `4px solid ${q.ok ? OK : COL[c]}`, color: q.ok ? '#fff' : q.t === '?' ? MUT : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${ps})`, boxShadow: '0 3px 8px rgba(30,40,80,0.08)' }}>{q.t}</div>
        );
      }))}
      {rings.map(([r, c, a, e], k) => {
        if (f < a || (e !== undefined && f >= e)) return null;
        const whole = c < 0;
        const w = whole ? CX[2] - CX[0] + 340 : 330;
        const x = whole ? CX[0] - 170 : CX[c] - 165;
        return <div key={k} style={{ position: 'absolute', left: x, top: y0 + r * step - 9, width: w, height: rh + 18, boxSizing: 'border-box', borderRadius: 22, border: `7px solid ${RED}`, opacity: ease(f, a, 8), transform: `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, (f - a) / 24))})` }} />;
      })}
    </>
  );
};

// ---------- the question card + choices ----------
const Q = (i: number, sz: number, mk: number[], a: boolean[]) => ({ i, sz, mk, a });
void Q;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; marks?: number[] }> = ({ x = 60, y = 325, w, sz, marks = [] }) => {
  const f = useCurrentFrame();
  const mk = (k: number, c: React.ReactNode) => (marks[k] === undefined ? <span>{c}</span> : <Mark on={marks[k]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Ann, Ben and Cy have some marbles. {mk(0, 'First, Ann gives away half of her marbles, split equally between Ben and Cy.')} {mk(1, 'Then Ben does the same with half of his marbles, and then Cy does the same with half of hers.')} {mk(2, 'Now each of them has 16 marbles.')} {mk(3, 'How many marbles did Ann have at the start?')}
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['4', '8', '14', '16', '26'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; mark?: Record<number, 'x' | 'ok'>; marked?: Record<number, number>; start?: number; center?: boolean }> = ({ x, y, size = 52, pulses = [], mark = {}, marked = {}, start = 0, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, width: center ? 1920 : undefined, justifyContent: center ? 'center' : undefined, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const m = mark[i];
        const on = m && f >= (marked[i] ?? INF);
        const ok = m === 'ok' && on;
        const bad = m === 'x' && on;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: ok ? OK : C.card, color: ok ? '#fff' : bad ? MUT : INK, border: `4px solid ${ok ? OK : bad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (on ? Math.min(1.1, pop(f, marked[i])) : 1)})`, textDecoration: bad ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: 5 }}>
            <span style={{ color: ok ? '#fff' : VIO }}>{LET[i]}</span> {v}{ok ? ' ✓' : bad ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Rewind: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 150 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 100 100">
      <circle cx={50} cy={50} r={48} fill={GRN} />
      <polygon points="50,28 50,72 22,50" fill="#fff" />
      <polygon points="78,28 78,72 50,50" fill="#fff" />
    </svg>
  );
};

/** "kept 16" / "gave 16" style note lines in the free top-left area. */
const Note: React.FC<{ y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ y, start, end = INF, color, children }) => (
  <Label x={50} y={y} start={start} end={end} center={false} size={58} weight={900} color={color}>{children}</Label>
);

// ---------- intro ----------
const ICX = [560, 960, 1360];
const Intro: SceneComponent = ({ scene }) => {
  const g = { cy: 440, r: 140, below: true };
  const pairs: [number, number][] = [[0, 1], [1, 2], [2, 0], [0, 2], [2, 1], [1, 0]];
  const tStart = wf(scene, 0, 'start');
  return (
    <>
      <TrayRow g={g} cxs={ICX} deco />
      {pairs.map(([a, b], k) => (
        <Gift key={k} a={[ICX[a], 300]} b={[ICX[b], 300]} s={12 + k * 22} dur={26} color={COL[a]} h={110} hideAfter />
      ))}
      <Label x={960} y={700} start={tStart} size={72} color={VIO}>start = ?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const t16 = wf(scene, 4, 'sixteen');
  const L = [2, 3, 4, 5].map((i) => at(scene, i));
  const tBen = wf(scene, 3, 'then'), tCy = wf(scene, 3, 'cy');
  const tA = wf(scene, 2, 'ann'), tAe = at(scene, 3);
  const pulses = ['four', 'eight', 'fourteen', 'sixteen', 'twenty'].map((w) => wf(scene, 6, w));
  const v = [0, 1, 2].map((): Vals => [[t16, '16']]);
  return (
    <>
      <TrayRow g={SMALL} vals={v} rings={[[[tA, tAe]], [[tBen, tCy]], [[tCy, at(scene, 4)]]]} nameAlt={[[[tA, 'Ann gives ½'], [tAe, 'Ann']], [[tBen, 'Ben gives ½'], [tCy, 'Ben']], [[tCy, 'Cy gives ½'], [at(scene, 4), 'Cy']]]} />
      <Arrows g={0} cy={SMALL.cy} r={SMALL.r} start={tA} end={tAe} />
      <Arrows g={1} cy={SMALL.cy} r={SMALL.r} start={tBen} end={tCy} />
      <Arrows g={2} cy={SMALL.cy} r={SMALL.r} start={tCy} end={at(scene, 4)} />
      <Label x={60} y={185} start={wf(scene, 5, 'start')} center={false} size={56} color={VIO}>start = ?</Label>
      <QCard w={1800} sz={48} marks={[L[0], tBen, L[2], L[3]]} />
      <ChoiceRow x={60} y={650} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t16 = wf(scene, 0, 'sixteen');
  const tBeg = wf(scene, 0, 'beginning');
  const L1 = at(scene, 1);
  const tHalf = wf(scene, 1, 'half');
  const tEq = wf(scene, 1, 'equal');
  const v = [0, 1, 2].map((): Vals => [[t16, '16'], [L1, '?']]);
  return (
    <>
      <TrayRow g={SMALL} vals={v} rings={[[[tBeg, L1]], [], []]} nameAlt={[[[tHalf, 'Ann keeps ½']], [], []]} />
      <Arrows g={0} cy={SMALL.cy} r={SMALL.r} start={tEq - 20} lab="¼" labAt={tEq} />
      <Label x={60} y={185} start={tBeg} end={L1} center={false} size={56} color={VIO}>start = ?</Label>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={650} />
    </>
  );
};

const MiniTrays: React.FC<{ vals: Vals[]; names?: string[] }> = ({ vals, names }) => (
  <>
    {[0, 1, 2].map((i) => (
      <Tray key={i} i={i} cx={1500 + i * 150} cy={190} r={48} below names={names} vals={vals[i]} />
    ))}
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <MiniTrays vals={[[[0, '16']], [[0, '16']], [[0, '16']]]} />
    <QCard x={60} y={140} w={1300} sz={48} />
    <ChoiceRow x={60} y={720} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: undo each turn ----------
const T16: Vals[] = [[[0, '16']], [[0, '16']], [[0, '16']]];
const cellsEnd = (a = -99): Cell[] => [0, 1, 2].map((c) => ({ r: 3, c, t: '16', at: a }));

const Idea: SceneComponent = ({ scene }) => {
  const tEnd = wf(scene, 0, 'ending');
  const tBack = wf(scene, 0, 'backwards');
  const tHand = wf(scene, 1, 'hand');
  const L1 = at(scene, 1);
  const v = [0, 1, 2].map((): Vals => [[tEnd, '16']]);
  return (
    <>
      <TrayRow g={{ ...BIG, below: true }} vals={v} />
      <Table cells={cellsEnd(tEnd)} />
      <Rewind x={170} y={230} start={tBack} />
      <Label x={170} y={330} start={tBack + 6} size={56} color={GRN}>undo</Label>
      <Gift a={mid(0)} b={mid(2)} s={tHand + 4} n={undefined} color={COL[2]} h={110} />
      <Gift a={mid(1)} b={mid(2)} s={tHand + 4} n={undefined} color={COL[2]} h={90} />
      <div style={{ display: 'none' }}>{L1}</div>
    </>
  );
};

const CyScene: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const [k1, k2] = sq(scene, 0, 'sixteen sixteen');
  const tE = wf(scene, 0, 'eight');
  const tCy = wf(scene, 0, 'cy');
  const tDrop = wf(scene, 1, 'eight');
  const tTh = wf(scene, 1, 'thirty');
  const [e1, e2, e3, e4] = sq(scene, 3, 'eight eight thirty forty');
  const [m1, m2, m3] = sq(scene, 3, 'three sixteen forty', 'and');
  const tMatch = wf(scene, 3, 'matches');
  const vals: Vals[] = [[[0, '16'], [tDrop, '8']], [[0, '16'], [tDrop, '8']], [[0, '16'], [tTh, '32']]];
  return (
    <>
      <TrayRow g={{ ...BIG, below: true }} vals={vals} rings={[[], [], [[tCy, L1]]]} />
      <Table cells={[...cellsEnd(), { r: 2, c: 0, t: '8', at: tDrop }, { r: 2, c: 1, t: '8', at: tDrop }, { r: 2, c: 2, t: '32', at: tTh }]} />
      <Note y={150} start={k1} end={L2} color={COL[2]}>kept 16</Note>
      <Note y={230} start={k2} end={L2} color={RED}>gave 16</Note>
      <Gift a={[CX[0], BIG.cy - BIG.r - 55]} b={mid(2)} rs={tE} s={Math.max(L1 + 4, tDrop - 22)} n="8" color={COL[2]} h={90} />
      <Gift a={[CX[1], BIG.cy - BIG.r - 55]} b={mid(2)} rs={tE} s={Math.max(L1 + 4, tDrop - 22)} n="8" color={COL[2]} h={90} />
      <Label x={960} y={750} start={L2} end={L3} size={60} color={VIO}>total stays the same</Label>
      <EqSplit x={960} y={742} center parts={[[T`8`, e1], [T`+\,8`, e2], [T`+\,32`, e3], [T`=\,48`, e4]]} size={60} />
      <EqSplit x={50} y={150} parts={[[T`3`, m1], [T`\times\,16`, m2], [T`=\,48`, m3]]} size={60} />
      <Tick x={1260} y={745} start={tMatch} />
    </>
  );
};

const BenScene: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const [k1, k2] = sq(scene, 0, 'eight eight');
  const tFour = wf(scene, 0, 'four');
  const tUndo = wf(scene, 0, 'undo');
  const tA = wf(scene, 1, 'four');
  const tB = wf(scene, 1, 'sixteen');
  const tC = wf(scene, 1, 'twenty');
  const vals: Vals[] = [[[0, '8'], [tA, '4']], [[0, '8'], [tB, '16']], [[0, '32'], [tC, '28']]];
  const fly = Math.max(L1 + 4, tA - 22);
  return (
    <>
      <TrayRow g={{ ...BIG, below: true }} vals={vals} rings={[[], [[tUndo, L1]], []]} />
      <Table cells={[...cellsEnd(), { r: 2, c: 0, t: '8', at: -99 }, { r: 2, c: 1, t: '8', at: -99 }, { r: 2, c: 2, t: '32', at: -99 }, { r: 1, c: 0, t: '4', at: tA }, { r: 1, c: 1, t: '16', at: tB }, { r: 1, c: 2, t: '28', at: tC }]} />
      <Note y={150} start={k1} end={L1} color={COL[1]}>kept 8</Note>
      <Note y={230} start={k2} end={L1} color={RED}>gave 8</Note>
      <Gift a={rest(0)} b={mid(1)} rs={tFour} s={fly} n="4" color={COL[1]} h={90} />
      <Gift a={rest(2)} b={mid(1)} rs={tFour} s={fly} n="4" color={COL[1]} h={90} />
    </>
  );
};

const AnnScene: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const [k1, k2] = sq(scene, 0, 'four four');
  const tTwo = wf(scene, 0, 'two');
  const tUndo = wf(scene, 0, 'undo');
  const tHad = wf(scene, 1, 'had');
  const tPlus = wf(scene, 1, 'plus');
  const tEight = wf(scene, 2, 'eight');
  const [tBen, tFo, tCy, tTw] = sq(scene, 4, 'ben fourteen cy twenty');
  const tTot = wf(scene, 4, 'total');
  const tForty = wf(scene, 4, 'forty');
  const vals: Vals[] = [[[0, '4'], [tHad, '?'], [tEight, '8']], [[0, '16'], [tHad, '?'], [tFo, '14']], [[0, '28'], [tHad, '?'], [tTw, '26']]];
  const cells: Cell[] = [
    ...cellsEnd(), { r: 2, c: 0, t: '8', at: -99 }, { r: 2, c: 1, t: '8', at: -99 }, { r: 2, c: 2, t: '32', at: -99 },
    { r: 1, c: 0, t: '4', at: -99 }, { r: 1, c: 1, t: '16', at: -99 }, { r: 1, c: 2, t: '28', at: -99 },
    { r: 0, c: 0, t: '4 + 4 = ?', at: tPlus }, { r: 0, c: 0, t: '8', at: tEight, ok: true },
    { r: 0, c: 1, t: '?', at: tHad }, { r: 0, c: 1, t: '14', at: tFo }, { r: 0, c: 2, t: '?', at: tHad }, { r: 0, c: 2, t: '26', at: tTw },
  ];
  const fly = Math.max(L1 + 4, tHad - 22);
  return (
    <>
      <TrayRow g={{ ...BIG, below: true }} vals={vals} rings={[[[tUndo, L1]], [], []]} />
      <Table cells={cells} />
      <Note y={150} start={k1} end={L1} color={COL[0]}>kept 4</Note>
      <Note y={230} start={k2} end={L1} color={RED}>gave 4</Note>
      <Gift a={rest(1)} b={mid(0)} rs={tTwo} s={fly} n="2" color={COL[0]} h={90} />
      <Gift a={rest(2)} b={mid(0)} rs={tTwo} s={fly} n="2" color={COL[0]} h={90} />
      <Badge x={290} y={270} value="B" start={L3} />
      <Confetti x={290} y={270} start={L2} seed={5} />
      <EqSplit x={960} y={742} center parts={[[T`8`, tBen], [T`+\,14`, tFo], [T`+\,26`, tTw], [T`=\,48`, tForty]]} size={60} />
      <Label x={960} y={742} start={tTot} end={tBen} size={60} color={VIO}>total</Label>
      <Tick x={1260} y={745} start={lineEnd(scene, 4) - 6} />
      <Chime start={lineEnd(scene, 2)} />
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- solution 2: follow Ann's marbles ----------
const UN = 90, BX = 300;
const Piece: React.FC<{ x: number; y: number; u: number; color: string; start: number; label: string; num?: string; numAt?: number; hl?: number }> = ({ x, y, u, color, start, label, num, numAt = INF, hl = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const pv = f >= hl ? Math.sin(Math.PI * Math.min(1, (f - hl) / 26)) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: u * UN * p, height: 90, boxSizing: 'border-box', borderRadius: 14, background: color, border: '5px solid #fff', boxShadow: pv > 0.05 ? `0 0 ${26 * pv}px ${color}` : '0 3px 8px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900, overflow: 'hidden' }}>
        {f >= numAt && num}
      </div>
      <div style={{ position: 'absolute', left: x, top: y + 98, width: u * UN, textAlign: 'center', fontSize: 48, fontWeight: 800, color, opacity: ease(f, start + 4, 8), whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const t16 = wf(scene, 0, 'sixteen');
  const [pk, pb, pc] = sq(scene, 1, 'kept ben cy');
  const tCy8 = wf(scene, 2, 'eight');
  const tB = wf(scene, 3, 'final');
  const [b16] = sq(scene, 3, 'sixteen');
  const [b8a, b8b, b4] = sq(scene, 3, 'eight eight four', 'holds');
  const [q16, q8a, q4a, q4b] = sq(scene, 4, 'sixteen eight four four');
  const [h4, h8] = [wf(scene, 5, 'half'), wf(scene, 5, 'started', 0, 0)];
  const e8 = sq(scene, 5, 'eight', 'started')[0];
  const tSame = wf(scene, 5, 'same');
  const tTip = wf(scene, 6, 'pick');
  const yA = 190, yB = 450;
  return (
    <>
      <Label x={60} y={yA + 14} start={0} center={false} size={52} color={COL[0]}>Ann</Label>
      <Label x={BX + 8 * UN} y={yA - 94} start={t16} size={56}>16</Label>
      <div style={{ position: 'absolute', left: BX, top: yA - 12, width: 16 * UN, height: 6, background: INK, opacity: ease(useCurrentFrame(), t16, 8) }} />
      <div style={{ position: 'absolute', left: BX, top: yA, width: 16 * UN, height: 90, boxSizing: 'border-box', borderRadius: 14, border: `4px dashed ${MUT}`, opacity: 1 - ease(useCurrentFrame(), pc + 4, 8) }} />
      <Piece x={BX} y={yA} u={4} color={COL[0]} start={pk} label="kept" num="4" numAt={q4b} />
      <Piece x={BX + 4 * UN} y={yA} u={4} color={COL[1]} start={pb} label="from Ben" num="4" numAt={b4} hl={b4} />
      <Piece x={BX + 8 * UN} y={yA} u={8} color={COL[2]} start={pc} label="from Cy" num="8" numAt={tCy8} hl={tCy8} />
      <Label x={60} y={yB + 14} start={tB} center={false} size={52} color={COL[1]}>Ben</Label>
      <Label x={BX + 8 * UN} y={yB - 94} start={b16} size={56}>16</Label>
      <div style={{ position: 'absolute', left: BX, top: yB - 12, width: 16 * UN, height: 6, background: INK, opacity: ease(useCurrentFrame(), b16, 8) }} />
      <Piece x={BX} y={yB} u={8} color={COL[1]} start={b8a} label="kept" num="8" numAt={b8b} />
      <Piece x={BX + 8 * UN} y={yB} u={8} color={COL[2]} start={b8a} label="from Cy" num="8" numAt={b8a} />
      <EqSplit x={640} y={648} center parts={[[T`16`, q16], [T`-\,8`, q8a], [T`-\,4`, q4a], [T`=\,4`, q4b]]} size={60} />
      <EqSplit x={1320} y={648} center parts={[[T`4\times 2`, h4], [T`=\,8`, e8]]} size={60} />
      <Tick x={1520} y={653} start={tSame} />
      <Label x={960} y={742} start={tTip} size={56} color={VIO}>Need one person's number? Follow their marbles.</Label>
      <Chime start={lineEnd(scene, 5)} />
      <div style={{ display: 'none' }}>{L3 + h8}</div>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const tA = wf(scene, 0, 'choice');
  const tAfter = wf(scene, 0, 'after');
  const tC = wf(scene, 1, 'fourteen');
  const tE = wf(scene, 1, 'twenty');
  const tD = wf(scene, 2, 'sixteen');
  const hist: Cell[] = [
    { r: 0, c: 0, t: '8', at: -99 }, { r: 0, c: 1, t: '14', at: -99 }, { r: 0, c: 2, t: '26', at: -99 },
    { r: 1, c: 0, t: '4', at: -99 }, { r: 1, c: 1, t: '16', at: -99 }, { r: 1, c: 2, t: '28', at: -99 },
    { r: 2, c: 0, t: '8', at: -99 }, { r: 2, c: 1, t: '8', at: -99 }, { r: 2, c: 2, t: '32', at: -99 },
    { r: 3, c: 0, t: '16', at: -99 }, { r: 3, c: 1, t: '16', at: -99 }, { r: 3, c: 2, t: '16', at: -99 },
  ];
  return (
    <>
      {[0, 1, 2].map((c) => <div key={c} style={{ position: 'absolute', left: CX[c] - 200, width: 400, textAlign: 'center', top: 150, fontSize: 56, fontWeight: 900, color: COL[c] }}>{NAMES[c]}</div>)}
      <Table cells={hist} y0={235} step={92} rh={76} fs={60} rings={[[1, 0, tAfter], [0, 1, tC], [0, 2, tE], [3, -1, tD]]} />
      <ChoiceRow x={960} y={650} center mark={{ 0: 'x', 1: 'ok', 2: 'x', 3: 'x', 4: 'x' }} marked={{ 0: tA + 20, 1: 0, 2: tC, 3: tD, 4: tE }} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t: number[] }> = ({ x, y, w, sz, t }) => {
  const f = useCurrentFrame();
  const s = (k: number, c: string) => <span style={{ opacity: ease(f, t[k], 8) }}>{c} </span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, t[0], 8) }}>
      {s(0, 'Dan, Eve and Fay take turns, in that order.')}{s(1, 'Each gives away half of their marbles, split equally between the other two.')}{s(2, 'Now Dan has 13, Eve has 10, and Fay has 8.')}{s(3, 'How many marbles did Dan have at the start?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [d, e, fy] = sq(scene, 0, 'dan eve fay');
  const [t13, t10, t8] = sq(scene, 2, 'thirteen ten eight');
  const vals: Vals[] = [[[t13, '13']], [[t10, '10']], [[t8, '8']]];
  return (
    <>
      <TrayRow g={SMALL} names={VNAMES} vals={vals} />
      {[d, e, fy].map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: CX[i] + SMALL.r + 28, top: SMALL.cy - 36, width: 72, height: 72, borderRadius: '50%', background: COL[i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, s, 6), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{i + 1}</div>
      ))}
      <VCard x={60} y={325} w={1800} sz={50} t={[0, at(scene, 1), at(scene, 2), at(scene, 3)]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <MiniTrays names={VNAMES} vals={[[[0, '13']], [[0, '10']], [[0, '8']]]} />
    <VCard x={60} y={140} w={1300} sz={50} t={[0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const tFay = wf(scene, 0, 'fay');
  const tFour = wf(scene, 0, 'four');
  const [t9, t6] = sq(scene, 0, 'nine six', 'before');
  const [u6, u6b] = sq(scene, 1, 'six six');
  const tEve = wf(scene, 1, 'eve');
  const tThree = wf(scene, 1, 'three');
  const tPlus = wf(scene, 2, 'plus');
  const t12 = wf(scene, 3, 'twelve');
  const tRest = lineEnd(scene, 3);
  const vals: Vals[] = [[[0, '13'], [t9, '9'], [u6b, '6'], [tPlus, '?'], [t12, '12']], [[0, '10'], [t6, '6'], [u6b, '12'], [tPlus, '?'], [tRest, '9']], [[0, '8'], [t6, '16'], [u6b, '13'], [tPlus, '?'], [tRest, '10']]];
  const cells: Cell[] = [
    { r: 3, c: 0, t: '13', at: -99 }, { r: 3, c: 1, t: '10', at: -99 }, { r: 3, c: 2, t: '8', at: -99 },
    { r: 2, c: 0, t: '9', at: t9 }, { r: 2, c: 1, t: '6', at: t6 }, { r: 2, c: 2, t: '16', at: t6 },
    { r: 1, c: 0, t: '6', at: u6b }, { r: 1, c: 1, t: '12', at: u6b }, { r: 1, c: 2, t: '13', at: u6b },
    { r: 0, c: 0, t: '6 + 6 = ?', at: tPlus }, { r: 0, c: 0, t: '12', at: t12, ok: true },
    { r: 0, c: 1, t: '?', at: tPlus }, { r: 0, c: 1, t: '9', at: tRest }, { r: 0, c: 2, t: '?', at: tPlus }, { r: 0, c: 2, t: '10', at: tRest },
  ];
  void u6;
  return (
    <>
      <TrayRow g={{ ...BIG, below: true }} names={VNAMES} vals={vals} rings={[[[L2, L3]], [[L1, L2]], [[tFay - 30, L1]]]} />
      <Table cells={cells} rows={['start', 'after Dan', 'after Eve', 'after Fay']} />
      <Gift a={rest(0)} b={mid(2)} rs={tFour} s={Math.max(at(scene, 0) + 40, t9 - 22)} n="4" color={COL[2]} h={90} />
      <Gift a={rest(1)} b={mid(2)} rs={tFour} s={t6 - 22} n="4" color={COL[2]} h={90} />
      <Gift a={rest(0)} b={mid(1)} rs={tThree} s={Math.max(L1 + 4, u6b - 22)} n="3" color={COL[1]} h={90} />
      <Gift a={rest(2)} b={mid(1)} rs={tThree} s={Math.max(L1 + 4, u6b - 22)} n="3" color={COL[1]} h={90} />
      <Badge x={290} y={270} value="12" start={t12} size={230} />
      <Confetti x={290} y={270} start={t12} seed={7} />
      <Chime start={lineEnd(scene, 3)} />
      <div style={{ display: 'none' }}>{tEve}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <Rewind x={960} y={250} start={0} size={190} />
      <Label x={960} y={380} start={wf(scene, 0, 'know')} end={L2 + 400} size={76} weight={900}>Know the end? Undo the turns.</Label>
      <Label x={960} y={480} start={wf(scene, 0, 'reverse')} end={L2 + 400} size={64} color={GRN}>Last turn first.</Label>
      <Label x={960} y={610} start={wf(scene, 1, 'check')} end={L2 + 400} size={68} color={VIO}>Check: the total never changes.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-idea': Idea,
  'sol1-cy': CyScene,
  'sol1-ben': BenScene,
  'sol1-ann': AnnScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three trays of 16, gift arrows between them, a "?" over Ann's. No answer.
export const Thumb: React.FC = () => {
  const cx = [105, 325, 545];
  const arc = (a: number, b: number, h: number, col: string) => {
    const x1 = cx[a] + (b > a ? 40 : -40), x2 = cx[b] + (b > a ? -40 : 40);
    const deg = (Math.atan2(2 * h, (x2 - x1) / 2) * 180) / Math.PI;
    return (
      <g key={`${a}${b}`}>
        <path d={`M ${x1} 190 Q ${(x1 + x2) / 2} ${190 - 2 * h} ${x2} 190`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" />
        <polygon points="14,0 -20,-18 -20,18" transform={`translate(${x2} 190) rotate(${deg})`} fill={col} />
      </g>
    );
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Rewind', <span key="u" style={{ color: RED }}>It!</span>]}>
      <svg width={650} height={520} viewBox="0 0 650 520">
        {arc(0, 1, 60, GRN)}
        {arc(0, 2, 120, GRN)}
        {cx.map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={320} r={95} fill="#fff" stroke={COL[i]} strokeWidth={12} />
            <text x={x} y={320} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill={INK}>16</text>
            <text x={x} y={466} textAnchor="middle" fontSize={50} fontWeight={900} fill={COL[i]}>{NAMES[i]}</text>
          </g>
        ))}
        <text x={cx[0]} y={96} textAnchor="middle" fontSize={120} fontWeight={900} fill={RED}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
