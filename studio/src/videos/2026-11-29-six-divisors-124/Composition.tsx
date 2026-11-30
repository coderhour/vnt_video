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

export const SLUG = '2026-11-29-six-divisors-124';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). Tokens split on spaces only (hyphenated numbers are one token). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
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
/** Per-line shorthand: w(i)(phrase, skip, off, nth). */
const mkW = (s: Scene) => (i: number) => (p: string, sk = 0, off = 0, nth = 0) => wf(s, i, p, sk, off, nth);

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
/** Colour every p and q violet (only for plain formula strings). */
const pv = (s: string) => s.replace(/[pq]/g, (m) => vc(m));
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number, number?];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, h], i) => { const t3 = (_k: number, ff: number) => h !== undefined && ff >= h; return (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink, borderRadius: 16, padding: '0 10px', outline: t3(i, f) ? `5px solid ${AMB}` : 'none' }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ); })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- six "?" divisor tiles + total ----------
const TW = 150, TG = 64;
const Tiles: React.FC<{ x: number; y: number; scale?: number; total: string; totalAt: number; shimmer?: boolean }> = ({ x, y, scale = 1, total, totalAt, shimmer = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', transformOrigin: '0 0', transform: `scale(${scale})`, whiteSpace: 'nowrap' }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ width: TW, height: TW, boxSizing: 'border-box', borderRadius: 24, background: VT, border: `6px solid ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, boxShadow: `0 0 ${shimmer ? 8 + 10 * Math.sin(f / 6 + i) : 0}px ${VIO}` }}>?</div>
          {i < 5 && <div style={{ width: TG, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.muted }}>+</div>}
        </div>
      ))}
      <div style={{ marginLeft: 18, fontSize: 110, fontWeight: 900, opacity: ease(f, totalAt, 10), transform: `translateX(${(1 - ease(f, totalAt, 12)) * 20}px)` }}>= {total}</div>
    </div>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; n?: number; nTot?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, n = 6, nTot = '124' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A number has {mk(m1, `exactly ${n} positive divisors`)}, and they {mk(m2, `add up to ${nTot}`)}. {mk(m3, 'What is the number?')}
    </div>
  );
};
const CHOICES = ['45', '48', '75', '92', '98'];
const Cross: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, lineHeight: 1 }}>✗</div>
);
/** The five choice chips. marks: index -> [kind, frame] puts a red ✗ / green ✓ on a chip. */
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; marks?: Record<number, ['x' | 'ok', number]>; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, marks = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const m = marks[i];
        const bad = m && m[0] === 'x' && f >= m[1];
        const good = m && m[0] === 'ok' && f >= m[1];
        const hot = green || good;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', background: hot ? OK : C.card, color: hot ? '#fff' : C.ink, border: `4px solid ${hot ? OK : bad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, opacity: bad ? 0.75 : 1 }}>
            <span style={{ color: hot ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{hot ? ' ✓' : ''}{bad ? <span style={{ marginLeft: 12 }}><Cross size={52} /></span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the divisor grid ----------
type DGProps = {
  x: number; y: number; cs?: number; g?: number; hw?: number; hh?: number; hs?: number;
  rows: string[]; cols: string[]; cells: string[][];
  rowAt?: number[]; colAt?: number[]; cellAt?: number[][]; glowAt?: number[][];
  tint?: (c: number) => string; border?: (c: number) => string; end?: number; boxes?: [number, string, number][]; cellSize?: number;
};
const colTint = (c: number) => (c === 0 ? GT : VT);
const colBorder = (c: number) => (c === 0 ? GRN : VIO);
const DGrid: React.FC<DGProps> = ({ x, y, cs = 130, g = 8, hw = 110, hh = 90, hs = 56, rows, cols, cells, rowAt = [], colAt = [], cellAt = [], glowAt = [], tint = colTint, border = colBorder, end = INF, boxes = [], cellSize }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cx = (c: number) => x + hw + c * (cs + g);
  const cy = (r: number) => y + hh + r * (cs + g);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {cols.map((t, c) => (
        <div key={`c${c}`} style={{ position: 'absolute', left: cx(c), top: y, width: cs, height: hh, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, colAt[c] ?? INF, 8) }}>
          {t && <Tex tex={t} size={hs} color={colBorder(c)} />}
        </div>
      ))}
      {rows.map((t, r) => (
        <div key={`r${r}`} style={{ position: 'absolute', left: x, top: cy(r), width: hw - 8, height: cs, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, rowAt[r] ?? INF, 8) }}>
          {t && <Tex tex={t} size={hs} color={VIO} />}
        </div>
      ))}
      {cells.map((row, r) => row.map((t, c) => {
        const s = cellAt[r]?.[c] ?? INF;
        if (f < s) return null;
        const gl = glowAt[r]?.[c] ?? INF;
        const hot = f >= gl;
        return (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: cx(c), top: cy(r), width: cs, height: cs, boxSizing: 'border-box', borderRadius: 14, background: hot ? 'rgba(245,159,10,0.22)' : tint(c), border: `5px solid ${hot ? AMB : border(c)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6) }}>
            {t && <Tex tex={t} size={cellSize ?? (cs >= 120 ? 60 : 48)} color={C.ink} />}
          </div>
        );
      }))}
      {boxes.map(([c, col, s], k) => (
        f >= s ? <div key={k} style={{ position: 'absolute', left: cx(c) - 12, top: cy(0) - 12, width: cs + 24, height: rows.length * (cs + g) - g + 24, boxSizing: 'border-box', borderRadius: 22, border: `7px solid ${col}`, opacity: ease(f, s, 10) }} /> : null
      ))}
    </div>
  );
};
const blank = (r: number, c: number) => Array.from({ length: r }, () => Array.from({ length: c }, () => ''));
const blankAt = (r: number, c: number, t: number) => Array.from({ length: r }, () => Array.from({ length: c }, () => t));
const empties = (n: number) => Array.from({ length: n }, () => '');
const mkTint = (col: string) => () => col;
const GBORD = () => OK;
const GFILL = () => 'rgba(33,196,93,0.18)';

/** A numbered divisor tile (sorted list, odd factors, ...). */
const Num: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; color?: string; ring?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, end = INF, w = 110, color = GRN, ring = INF, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${f >= ring ? AMB : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: f >= ring ? `0 0 18px ${AMB}` : '0 3px 10px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode; bad?: boolean }> = ({ x, y, start, size = 60, children, bad = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {bad ? <Cross size={54} /> : (
        <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      )}
      {children}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = mkW(scene)(0);
  return (
    <>
      <Chip x={100} y={185} start={w('six')} color={VIO} soft size={56}>6 divisors</Chip>
      <Tiles x={100} y={300} total="124" totalAt={w('hundred')} shimmer />
      <Chip x={960} y={590} center start={4} color={VIO} size={64}>Which number?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const w1 = mkW(scene)(1), w2 = mkW(scene)(2);
  const pulses = [w2('forty-five'), w2('forty-eight'), w2('seventy-five'), w2('ninety-two'), w2('ninety-eight')];
  return (
    <>
      <Tiles x={100 - 40 * k} y={290 - 160 * k} scale={1 - 0.5 * k} total="124" totalAt={0} />
      <QCard y={245} w={1800} sz={50} m1={w1('exactly')} m2={w1('add up')} m3={w2('what')} />
      <ChoiceRow x={120} y={470} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w0 = mkW(scene)(0), w1 = mkW(scene)(1);
  return (
    <>
      <QCard w={1800} sz={48} y={125} />
      <ChoiceRow x={60} y={330} size={48} />
      <Label x={100} y={440} center={false} size={56} color={VIO} start={4}>What we know</Label>
      <Chip x={100} y={525} start={w0('a divisor')} color={GRN} soft size={48}>Divisor: divides with nothing left over</Chip>
      <Chip x={100} y={615} start={w0('one and', 0)} color={GRN} soft size={48}>1 and the number itself count</Chip>
      <Chip x={100} y={715} start={w1('exactly six')} color={VIO} size={48}>exactly 6 divisors</Chip>
      <Label x={670} y={722} center={false} size={52} color={C.muted} start={w1('and')}>AND</Label>
      <Chip x={830} y={715} start={w1('a total')} color={VIO} size={48}>total = 124</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={450} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the divisor grid ----------
const SolGrid: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const w0 = mkW(scene)(0), w1 = mkW(scene)(1), w2 = mkW(scene)(2), w3 = mkW(scene)(3), w4 = mkW(scene)(4);
  const [h1, h2, h4] = sq(scene, 1, 'one two four', 'rows');
  const [c1, c3] = sq(scene, 1, 'one three', 'columns');
  const ea = w1('each cell');
  const cellAt = [[ea, ea + 16], [ea + 32, ea + 48], [ea + 64, ea + 80]];
  const [t1, t2, t3, t4, t6, t12] = sq(scene, 2, 'one two three four six twelve', 'of twelve');
  const lift = [[t1, t3], [t2, t6], [t4, t12]];
  const nums = ['1', '2', '3', '4', '6', '12'];
  const times = [t1, t2, t3, t4, t6, t12];
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={100} y={185} parts={[[T`12 =`, w0('twelve')], [T`2`, w0('two')], [T`{}\times 2`, w0('two', 0, 0, 1)], [T`{}\times 3`, w0('three')]]} size={64} />
        <Chip x={1000} y={190} start={w0('six divisors')} color={VIO} soft size={52}>6 divisors</Chip>
        <DGrid x={100} y={290} rows={['1', '2', '4']} cols={['1', '3']} rowAt={[h1, h2, h4]} colAt={[c1, c3]}
          cells={[['1', '3'], ['2', '6'], ['4', '12']]} cellAt={cellAt} glowAt={lift} />
        <Label x={700} y={430} center={false} size={52} color={C.muted} start={w1('multiplies')} end={L3}>cell = row × column</Label>
        <EqSplit x={700} y={310} parts={[[T`3 \text{ rows}`, w2('three')], [T`{}\times 2 \text{ columns}`, w2('times')], [T`= 6 \text{ cells}`, w2('six')]]} size={60} />
        {nums.map((n, i) => <Num key={n} x={700 + i * 128} y={470} start={times[i]} color={GRN}>{n}</Num>)}
        <Label x={700} y={590} center={false} size={56} color={GRN} start={w2('of twelve', 1)}>divisors of 12</Label>
      </Win>
      <Win from={L4} to={INF}>
        <Label x={393} y={165} size={60} start={w3('three by')}><Tex tex={T`3 \times 2`} size={60} /></Label>
        <DGrid x={300} y={250} cs={90} g={6} hw={0} hh={0} rows={empties(3)} cols={empties(2)} cells={blank(3, 2)} cellAt={blankAt(3, 2, w3('three by'))} />
        <Label x={850} y={125} size={60} start={w3('one long')}><Tex tex={T`1 \times 6`} size={60} /></Label>
        <DGrid x={800} y={200} cs={90} g={6} hw={0} hh={0} rows={empties(6)} cols={['']} cells={blank(6, 1)} cellAt={blankAt(6, 1, w3('one long'))} tint={mkTint(NEU)} border={() => '#8d9ab3'} />
        <Label x={1150} y={185} center={false} size={56} color={C.muted} start={w3('third')}>a third prime</Label>
        <Eq x={1150} y={265} start={w3('third', 0, 12)} tex={T`2 \times 2 \times 2`} size={64} />
        <Eq x={1150} y={345} start={w3('eight')} tex={T`= 8 \text{ cells}`} size={64} />
        <Chip x={1150} y={450} start={w3('cells', 0, 6, 1)} color={RED} size={56}>too many</Chip>
        <Label x={393} y={570} size={54} start={w4('prime squared')} color={VIO} w={560}>prime<sup style={{ fontSize: '0.75em' }}>2</sup> × another prime</Label>
        <Label x={910} y={420} center={false} size={64} start={w4('to the fifth')} color={VIO}>prime<sup style={{ fontSize: '0.75em' }}>5</sup></Label>
      </Win>
    </>
  );
};

const SolStrip: SceneComponent = ({ scene }) => {
  const w0 = mkW(scene)(0), w1 = mkW(scene)(1);
  const cellAt = [sq(scene, 0, 'one two four eight sixteen thirty-two', 'fifth')];
  return (
    <>
      <Eq x={100} y={185} start={w0('fifth')} tex={T`2^5`} size={72} />
      <DGrid x={100} y={290} cs={120} g={10} hw={0} hh={0} rows={['']} cols={empties(6)} cells={[['1', '2', '4', '8', '16', '32']]} cellAt={cellAt}
        tint={mkTint(NEU)} border={() => '#8d9ab3'} />
      <EqSplit x={100} y={470} parts={[[T`1 + 2 + 4 + 8 + 16 + 32`, w0('they')], [T`= 63`, w0('sixty-three')]]} size={60} />
      <Chip x={100} y={575} start={w0('sixty-three', 0, 10)} color={RED} soft size={52}><Tex tex={T`63 \ne 124`} size={56} color={RED} /></Chip>
      <EqSplit x={100} y={690} parts={[[T`3^5`, w1('three')], [T`= 243`, w1('forty-three')], [T`> 124`, w1('past')]]} size={60} />
      <Strike x={90} y={352} w={790} start={w1('so')} />
      <DGrid x={1450} y={250} cs={100} g={8} hw={0} hh={0} rows={empties(3)} cols={empties(2)} cells={blank(3, 2)} cellAt={blankAt(3, 2, w1('so'))} tint={GFILL} border={GBORD} />
      <Label x={1560} y={600} size={56} color={OK} start={w1('so', 0, 8)}>it's this one</Label>
      <Strike x={100} y={505} w={950} start={w1('so')} />
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const w0 = mkW(scene)(0), w1 = mkW(scene)(1), w2 = mkW(scene)(2), w3 = mkW(scene)(3);
  const [r1, rp, rp2] = sq(scene, 0, 'one p squared', 'are');
  const [c1, cq] = sq(scene, 0, 'one q', 'columns');
  const cellAt = [[c1 + 4, cq + 2], [c1 + 10, cq + 8], [c1 + 16, cq + 14]];
  return (
    <>
      <DGrid x={100} y={250} rows={['1', pv('p'), pv('p^2')]} cols={['1', pv('q')]} rowAt={[r1, rp, rp2]} colAt={[c1, cq]}
        cells={[['1', pv('q')], [pv('p'), pv('pq')], [pv('p^2'), pv('p^2 q')]]} cellAt={cellAt}
        boxes={[[0, GRN, w1('first column')], [1, VIO, w1('second column')]]} />
      <Eq x={620} y={280} start={w1('plus')} tex={pv(T`1 + p + p^2`)} size={64} color={GRN} />
      <Eq x={620} y={410} start={w1('times')} tex={pv(T`q(1 + p + p^2)`)} size={64} color={VIO} />
      <EqSplit x={960} y={135} center size={64} parts={[[pv(T`(1 + p + p^2)`), w2('one')], [T`(1 + q)`, w2('one', 0, 0, 1)], [T`= 124`, w2('hundred', 0, -6)]]} />
      <EqSplit x={620} y={540} size={60} parts={[[T`(1 + 2 + 4)(1 + 3)`, w3('check')], [T`= 7`, w3('seven')], [T`{}\times 4`, w3('four')], [T`= 28`, w3('twenty-eight')]]} />
      <EqSplit x={620} y={650} size={60} parts={[[T`1 + 2 + 3 + 4 + 6 + 12`, w3('divisors')], [T`= 28`, w3('twenty-eight', 0, 0, 1)]]} />
      <Tick x={1590} y={660} start={w3('too')}>{null}</Tick>
    </>
  );
};

// ---------- solution 1: solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = mkW(scene);
  const w0 = w(0), w1 = w(1), w2 = w(2), w3 = w(3), w4 = w(4), w5 = w(5);
  const end = lineEnd(scene, 6);
  return (
    <>
      <Eq x={960} y={135} center start={0} tex={pv(T`(1 + p + p^2)(1 + q) = 124`)} size={64} />
      <Win from={0} to={L4}>
        <EqSplit x={200} y={250} size={64} parts={[[T`124 =`, w0('twenty-four')], [T`2`, w0('two')], [T`{}\times 2`, w0('two', 0, 0, 1)], [T`{}\times`, w0('thirty-one', 0, -6)], [T`31`, w0('thirty-one'), w2('thirty-one')]]} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={200} y={370} size={64} parts={[[pv(T`p^2 + p`), w1('p squared')], [pv(T`= p \times (p + 1)`), w1('times')]]} />
        <Chip x={200} y={480} start={w1('two neighbors')} color={VIO} soft size={52}>neighbors: one is even</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={200} y={370} size={64} parts={[[pv(T`1 + p + p^2`), w2('one', 0, 0, 1)], [T`= \text{odd}`, w2('odd')]]} />
        <Label x={200} y={480} center={false} size={52} start={w2('odd', 0, 0, 1)}>odd factors of 124:</Label>
        <Num x={760} y={465} w={100} start={w2('one', 0, 0, 3)} color={VIO}>1</Num>
        <Num x={880} y={465} w={120} start={w2('thirty-one')} color={VIO}>31</Num>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={200} y={230} size={64} parts={[[T`1`, w3('one')]]} />
        <Strike x={190} y={262} w={80} start={w3('too')} />
        <Label x={320} y={235} center={false} size={52} color={RED} start={w3('too')}>too small</Label>
        <EqSplit x={200} y={330} size={64} parts={[[pv(T`1 + p + p^2 = 31`), w3('thirty-one')]]} />
        <EqSplit x={200} y={430} size={64} parts={[[pv(T`p^2 + p = 30`), w3('thirty')]]} />
        <EqSplit x={200} y={530} size={64} parts={[[T`5 \times 6`, w3('five')], [T`= 30`, w3('thirty', 0, 0, 1)]]} />
        <Chip x={200} y={640} start={w3('p', 0, 0, 2)} color={VIO} size={64}><Tex tex={T`p = 5`} size={64} color="#fff" /></Chip>
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={200} y={300} size={64} parts={[[pv(T`1 + q`), w4('one')], [T`= \dfrac{124}{31}`, w4('hundred')], [T`= 4`, w4('four')]]} />
        <Chip x={200} y={520} start={w4('q', 0, 0, 1)} color={VIO} size={64}><Tex tex={T`q = 3`} size={64} color="#fff" /></Chip>
      </Win>
      <Win from={L6} to={INF}>
        <Eq x={200} y={250} end={L7} start={w5('five')} tex={T`5^2 \times 3 = ?`} size={84} />
        <Eq x={200} y={250} start={L7} tex={T`5^2 \times 3 = 75`} size={84} color={OK} />
        <ChoiceRow x={200} y={400} size={54} greenAt={L7} />
        <DGrid x={200} y={540} cs={100} g={8} hw={0} hh={0} rows={empties(3)} cols={empties(2)} cells={[['1', '3'], ['5', '15'], ['25', '75']]}
          cellAt={[[L7 + 4, L7 + 8], [L7 + 12, L7 + 16], [L7 + 20, L7 + 24]]} />
        <Confetti x={1500} y={400} start={L7} seed={5} />
        <Badge x={1500} y={400} value="75" start={L7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: test the choices ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = mkW(scene);
  const w0 = w(0), w1 = w(1), w2 = w(2), w3 = w(3), w4 = w(4);
  const marks: Record<number, ['x' | 'ok', number]> = { 0: ['x', w2('seventy-eight')], 1: ['x', w1('out')], 3: ['x', w2('sixty-eight')], 4: ['x', w2('seventy-one')], 2: ['ok', w3('twenty-four')] };
  const rowsH = [1, 2, 4, 8, 16].map(String);
  return (
    <>
      <ChoiceRow x={380} y={150} size={54} marks={marks} />
      <Label x={960} y={300} size={72} color={GRN} weight={900} start={w0('count')} end={L2}>count first, then add</Label>
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={260} size={64} parts={[[T`48`, w1('forty-eight')], [T`= 2^4`, w1('two')], [T`{}\times 3`, w1('times')]]} />
        <DGrid x={100} y={365} cs={72} g={6} hw={90} hh={80} hs={48} rows={rowsH} cols={['1', '3']} rowAt={rowsH.map(() => w1('five'))} colAt={[w1('five'), w1('five')]}
          cells={blank(5, 2)} cellAt={rowsH.map((_, r) => [w1('rows', 0, r * 4), w1('rows', 0, r * 4 + 2)])} />
        <EqSplit x={620} y={430} size={64} parts={[[T`5`, w1('five')], [T`{}\times 2`, w1('two', 0, 0, 1)], [T`= 10`, w1('ten')], [W('divisors'), w1('divisors')]]} />
        <Chip x={620} y={560} start={w1('out')} color={RED} size={64}>Out!</Chip>
      </Win>
      <Win from={L3} to={L4}>
        {[['45', '78', 'forty-five', 'seventy-eight'], ['92', '168', 'ninety-two', 'sixty-eight'], ['98', '171', 'ninety-eight', 'seventy-one']].map(([n, t, nw, tw], k) => (
          <div key={n}>
            <Eq x={100} y={270 + k * 140} start={w2(nw)} tex={n} size={72} />
            <Eq x={290} y={284 + k * 140} start={w2(nw)} tex={['3^2\\times5', '2^2\\times23', '2\\times7^2'][k]} size={48} color={C.muted} />
            <Chip x={560} y={278 + k * 140} start={w2('six', 0, k * 6)} color={VIO} soft size={52}>6 divisors</Chip>
            <EqSplit x={1000} y={270 + k * 140} size={64} parts={[[W('total'), w2('totals')], [t, w2(tw)], [rc(T`\ne 124`), w2(tw, 0, 6)]]} />
          </div>
        ))}
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={960} y={300} center start={w3('seventy-five')} tex={T`75`} size={80} />
        <EqSplit x={960} y={420} center size={64} parts={[[T`1 + 3 + 5`, w3('one')], [T`{}+ 15`, w3('fifteen')], [T`{}+ 25`, w3('twenty-five')], [T`{}+ 75`, w3('seventy-five', 0, 0, 1)], [T`= 124`, w3('hundred')]]} />
        <Tick x={760} y={560} start={w3('twenty-four')}>adds up!</Tick>
      </Win>
      <Win from={L5} to={INF}>
        <Chip x={960} y={300} center start={w4('when would')} color={VIO} soft size={64}>When to use it</Chip>
        <Chip x={960} y={430} center start={w4('the choices')} color={GRN} size={56}>choices are small and quick to factor</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = mkW(scene);
  const w0 = w(0), w1 = w(1), w2 = w(2), w3 = w(3), w4 = w(4), w5 = w(5), w6 = w(6);
  const divs48 = ['1', '2', '3', '4', '6', '8', '12', '16', '24', '48'];
  const dT = sq(scene, 1, 'one two three four six eight twelve sixteen twenty-four forty-eight');
  const dimD = f >= L7 ? 0.5 : 1;
  const dimE = f >= L7 ? 1 : 0.45;
  return (
    <>
      {/* B: 48 */}
      <Win from={0} to={L4}>
        <Card x={60} y={140} w={1800} h={690} start={0} />
        <Label x={100} y={160} center={false} size={72} weight={900} color={RED} start={w0('forty-eight')}>B  48</Label>
        {divs48.map((d, i) => <Num key={d} x={100 + i * 126} y={290} w={112} start={dT[i]} color={GRN} size={52}>{d}</Num>)}
        <EqSplit x={100} y={410} size={64} parts={[[W('sum'), w1('one hundred', 0, -10)], [T`= 124`, w1('twenty-four')]]} lastColor={OK} />
        <Tick x={640} y={410} start={w1('too')} size={56}>same sum!</Tick>
        <Chip x={100} y={540} start={w2('ten')} color={RED} size={60}>10 divisors</Chip>
        <Chip x={560} y={540} start={w2('not six')} color={VIO} soft size={60}>need 6</Chip>
        <Tick x={1040} y={525} start={w2('sum')}>sum</Tick>
        <Tick x={1040} y={625} start={w2('ten')} bad>count</Tick>
      </Win>
      {/* A: 45 */}
      <Win from={L4} to={L6}>
        <Card x={60} y={140} w={1800} h={690} start={L4} />
        <Label x={100} y={160} center={false} size={72} weight={900} color={RED} start={w3('forty-five')}>A  45</Label>
        <EqSplit x={150} y={300} size={64} parts={[[T`45 = 3^2 \times 5`, w3('forty-five', 0, 6)]]} />
        <EqSplit x={1000} y={300} size={64} parts={[[T`75 = 5^2 \times 3`, w3('same')]]} />
        <Label x={960} y={430} size={56} color={RED} start={w3('squared')} weight={900}>⇄  squared the wrong one</Label>
        <EqSplit x={150} y={570} size={60} parts={[[T`(1 + 3 + 9)(1 + 5)`, w4('three')], [T`= 13`, w4('thirteen')], [T`{}\times 6`, w4('six')], [T`= 78`, w4('seventy-eight')]]} />
        <Chip x={150} y={690} start={w4('seventy-eight', 0, 10)} color={RED} soft size={56}><Tex tex={T`78 \ne 124`} size={56} color={RED} /></Chip>
      </Win>
      {/* D and E */}
      <Win from={L6} to={INF}>
        <div style={{ opacity: dimD }}>
          <Card x={60} y={140} w={880} h={690} start={L6} />
          <Label x={100} y={160} center={false} size={72} weight={900} color={RED} start={w5('ninety-two')}>D  92</Label>
          <EqSplit x={100} y={300} size={60} parts={[[T`92 \div 2`, w5('half')], [T`= 46`, w5('forty-six')]]} />
          <EqSplit x={100} y={430} size={56} parts={[[T`92`, w5('ninety-two', 0, 0, 1)], [T`{}+ 46`, w5('forty-six')], [T`= 138`, w5('thirty-eight')], [T`> 124`, w5('thirty-eight', 0, 12)]]} />
          <div style={{ position: 'absolute', left: 740, top: 170, opacity: ease(f, w5('thirty-eight', 0, 14), 8) }}><Cross size={90} /></div>
        </div>
        <div style={{ opacity: dimE }}>
          <Card x={980} y={140} w={880} h={690} start={L6} />
          <Label x={1020} y={160} center={false} size={72} weight={900} color={RED} start={w5('ninety-eight')}>E  98</Label>
          <EqSplit x={1020} y={430} size={56} parts={[[T`98`, w6('ninety-eight')], [T`{}+ 49`, w6('forty-nine')], [T`= 147`, w6('forty-seven')], [T`> 124`, w6('twenty-four')]]} />
          <div style={{ position: 'absolute', left: 1660, top: 170, opacity: ease(f, w6('twenty-four', 0, 6), 8) }}><Cross size={90} /></div>
        </div>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = mkW(scene)(0);
  return (
    <>
      <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Chip x={620} y={130} start={w('six')} color={VIO} soft size={52}>6 divisors</Chip>
      <Tiles x={100} y={300} total="84" totalAt={w('eighty-four')} shimmer />
      <QCard x={60} y={560} w={1800} sz={50} n={6} nTot="84" />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={225} w={1240} sz={48} nTot="84" />
    <Tiles x={60} y={560} scale={0.5} total="84" totalAt={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = mkW(scene);
  const w0 = w(0), w1 = w(1), w2 = w(2), w3 = w(3), w4 = w(4);
  const end = lineEnd(scene, 5);
  const [o1, o3, o7, o21] = sq(scene, 1, 'one three seven twenty-one', 'factors');
  const odd7 = w2('only seven', 1);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={100} y={230} size={64} parts={[[T`2^5`, w0('two')], [T`{}\to 63`, w0('sixty-three')], [T`< 84`, w0('too')]]} />
        <EqSplit x={100} y={360} size={64} parts={[[T`3^5`, w0('three')], [T`= 243`, w0('is', 0, 0, 1)], [T`> 84`, w0('big')]]} />
        <Strike x={90} y={265} w={620} start={w0('so')} />
        <Strike x={90} y={395} w={620} start={w0('so', 0, 8)} />
        <DGrid x={1300} y={230} cs={100} g={8} hw={0} hh={0} rows={empties(3)} cols={empties(2)} cells={blank(3, 2)} cellAt={blankAt(3, 2, w0('grid'))} tint={GFILL} border={GBORD} />
      </Win>
      <Win from={L2} to={L4}>
        <EqSplit x={100} y={230} size={64} parts={[[T`84 =`, w1('eighty-four')], [T`2`, w1('two')], [T`{}\times 2`, w1('two', 0, 0, 1)], [T`{}\times 3`, w1('three')], [T`{}\times 7`, w1('seven')]]} />
        <Label x={100} y={350} center={false} size={56} start={w1('odd')}>odd factors:</Label>
        <Num x={500} y={338} w={100} start={o1}>1</Num>
        <Num x={620} y={338} w={100} start={o3}>3</Num>
        <Num x={740} y={338} w={100} start={o7} ring={odd7}>7</Num>
        <Num x={860} y={338} w={120} start={o21}>21</Num>
      </Win>
      <Win from={w2('one')} to={L4}>
        <Eq x={100} y={510} start={w2('one')} tex={pv(T`1 + p + p^2`)} size={56} />
        <Num x={500} y={500} w={100} start={w2('seven')} ring={odd7}>7</Num>
        <Num x={620} y={500} w={110} start={w2('thirteen')} color={VIO}>13</Num>
        <Num x={750} y={500} w={110} start={w2('thirty-one')} color={VIO}>31</Num>
        <Label x={500} y={600} center={false} size={48} start={w2('seven')} color={C.muted}>p=2</Label>
        <Label x={620} y={600} center={false} size={48} start={w2('thirteen')} color={C.muted}>p=3</Label>
        <Label x={750} y={600} center={false} size={48} start={w2('thirty-one')} color={C.muted}>p=5</Label>
        <Label x={880} y={570} center={false} size={48} start={w2('so on')} color={C.muted}>(p prime)</Label>
        <Label x={880} y={505} center={false} size={56} start={w2('so on')} color={C.muted}>…</Label>
        <Chip x={1100} y={500} start={w2('p', 0, 0, 2)} color={VIO} size={64}><Tex tex={T`p = 2`} size={64} color="#fff" /></Chip>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={200} y={300} size={64} parts={[[pv(T`1 + q`), w3('one')], [T`= \dfrac{84}{7}`, w3('eighty-four')], [T`= 12`, w3('twelve')]]} />
        <Chip x={200} y={520} start={w3('eleven')} color={VIO} size={64}><Tex tex={T`q = 11`} size={64} color="#fff" /></Chip>
      </Win>
      <Win from={L5} to={INF}>
        <Eq x={200} y={300} end={L6} start={w4('two')} tex={T`2^2 \times 11 = ?`} size={84} />
        <Eq x={200} y={300} start={L6} tex={T`2^2 \times 11 = 44`} size={84} color={OK} />
        <Confetti x={1500} y={400} start={L6} seed={7} />
        <Badge x={1500} y={400} value="44" start={L6} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = mkW(scene);
  const w0 = w(0), w1 = w(1), w2 = w(2);
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={200} y={160} w={1520} h={650} start={0} color={GRN} />
        <EqSplit x={300} y={210} size={64} parts={[[T`6 \text{ divisors} \to`, w0('six divisors')]]} />
        <EqSplit x={300} y={380} size={72} parts={[[pv(T`p^2 \times q`), w0('prime squared')]]} />
        <DGrid x={1000} y={330} cs={62} g={6} hw={0} hh={0} rows={empties(3)} cols={empties(2)} cells={blank(3, 2)} cellAt={blankAt(3, 2, w0('prime squared'))} />
        <Label x={300} y={580} center={false} size={56} color={C.muted} start={w0('or a')}>or</Label>
        <EqSplit x={420} y={565} size={72} parts={[[pv(T`p^5`), w0('fifth')]]} />
        <DGrid x={1000} y={600} cs={62} g={6} hw={0} hh={0} rows={['']} cols={empties(6)} cells={blank(1, 6)} cellAt={[Array.from({ length: 6 }, () => w0('fifth'))]} tint={mkTint(NEU)} border={() => '#8d9ab3'} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={330} center size={80} parts={[[pv(T`(1 + p + p^2)`), w1('one')], [T`(1 + q)`, w1('one', 0, 0, 1)]]} />
        <Chip x={960} y={500} center start={w1('target')} color={GRN} size={64}>= the target</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Tick x={500} y={260} start={w2('count')} size={72}>count</Tick>
        <Tick x={500} y={380} start={w2('sum')} size={72}>sum</Tick>
        <Chip x={500} y={530} start={w2('forty-eight')} color={RED} soft size={60}>48: ✗ count</Chip>
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="Happy factoring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grid': SolGrid,
  'sol1-strip': SolStrip,
  'sol1-sum': SolSum,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): six "?" divisor tiles, "= 124". No answer, no choices, no grid.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Guess It', <span key="u" style={{ color: VIO }}>First!</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 38px', fontSize: 56, fontWeight: 900 }}>6 divisors</div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 82, height: 100, boxSizing: 'border-box', borderRadius: 16, background: VT, border: `5px solid ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900 }}>?</div>
            {i < 5 && <div style={{ width: 28, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.muted }}>+</div>}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 150, fontWeight: 900, color: C.ink, lineHeight: 1 }}>= 124</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void Audio;
void Sequence;
