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

export const SLUG = '2026-12-28-double-scores-a-point';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // S step: x2, +1 point
const VIO = C.violet; // Q step: x2+1, +0
const RED = C.red; // traps only
const OK = C.green;
const GREY = '#9aa3b5';
const tG = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const tV = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const tR = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const tex = (t: string, col: string) => (col === GRN ? tG(t) : col === VIO ? tV(t) : t);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase). Throws if absent. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), ...style }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each appearing at its own frame (strings are KaTeX). Centered on x unless `left`. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; left?: boolean; end?: number }> = ({ x, y, parts, size = 64, left = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${left ? '0' : '-50%'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} /> : t}
        </span>
      ))}
    </div>
  );
};

const NodeC: React.FC<{ x: number; y: number; n: number | string; start: number; end?: number; s?: number; ring?: string; fill?: string }> = ({ x, y, n, start, end = INF, s = 1, ring, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const wide = String(n).length >= 3;
  const r = (wide ? 60 : 54) * s;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: fill, border: `${ring ? 7 : 4}px solid ${ring ?? C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: (wide ? 52 : 56) * s, fontWeight: 900, color: C.ink, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {n}
    </div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number; r?: number; pulse?: number; dur?: number }> = ({
  x1, y1, x2, y2, color, start, end = INF, r = 54, pulse = INF, dur = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const sx = x1 + ux * (r + 4), sy = y1 + uy * (r + 4);
  const fx = x2 - ux * (r + 6), fy = y2 - uy * (r + 6);
  const p = ease(f, start, dur);
  const ex = sx + (fx - sx) * p, ey = sy + (fy - sy) * p;
  const bump = f >= pulse && f < pulse + 24 ? Math.sin(((f - pulse) / 24) * Math.PI) : 0;
  const w = 8 + bump * 8;
  const hs = 26 + bump * 8;
  const nx = -uy, ny = ux;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={sx} y1={sy} x2={ex - ux * hs * 0.6} y2={ey - uy * hs * 0.6} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {p > 0.15 && <polygon points={`${ex},${ey} ${ex - ux * hs + nx * hs * 0.55},${ey - uy * hs + ny * hs * 0.55} ${ex - ux * hs - nx * hs * 0.55},${ey - uy * hs - ny * hs * 0.55}`} fill={color} />}
    </svg>
  );
};

/** S (green) / Q (purple) tile, centered on (x, y). `dim`: [replay starts, lights up] dims it in between. */
const StepTile: React.FC<{ x: number; y: number; k: string; start: number; size?: number; dim?: [number, number]; end?: number }> = ({ x, y, k, start, size = 90, dim, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let o = 1, sc = pop(f, start);
  if (dim) {
    if (f >= dim[0] && f < dim[1]) o = 0.28;
    if (f >= dim[1]) sc = 1 + 0.25 * Math.max(0, Math.sin(Math.min(1, (f - dim[1]) / 14) * Math.PI));
  }
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size * 0.22, background: k === 'S' ? GRN : VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.68, fontWeight: 900, transform: `scale(${sc})`, opacity: o * ease(f, start, 6), boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>
      {k}
    </div>
  );
};

/** Binary digit tile: lead = grey 1, 0 = green (score), 1 = purple (quiet). */
const DigitTile: React.FC<{ x: number; y: number; d: string; start: number; lead?: boolean; w?: number; h?: number; end?: number }> = ({ x, y, d, start, lead = false, w = 100, h = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = lead ? GREY : d === '0' ? GRN : VIO;
  const bg = lead ? '#eceef3' : d === '0' ? '#dcf7ee' : '#ece8ff';
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: bg, border: `6px solid ${col}`, color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: h * 0.62, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {d}
    </div>
  );
};

/** A row of binary digits ("1" first = leading). Returns tiles centered on cx. */
const Digits: React.FC<{ cx: number; y: number; bits: string; starts: number[]; w?: number; h?: number; gap?: number; end?: number }> = ({ cx, y, bits, starts, w = 100, h = 120, gap = 10, end = INF }) => {
  const n = bits.length, step = w + gap, x0 = cx - ((n - 1) * step) / 2;
  return (
    <>
      {bits.split('').map((d, i) => (
        <DigitTile key={i} x={x0 + i * step} y={y} d={d} lead={i === 0} start={starts[i]} w={w} h={h} end={end} />
      ))}
    </>
  );
};

/** An open place for a digit (dashed box), centered on (x, y). */
const Slot: React.FC<{ x: number; y: number; start: number; w?: number; h?: number; color?: string; end?: number }> = ({ x, y, start, w = 100, h = 120, color = C.line, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', border: `5px dashed ${color}`, borderRadius: 20, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; radius?: number; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', radius = 30, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: radius, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', fontWeight: 900 }}>
      {children}
    </div>
  );
};

// ---------- board (intro, question, asked) ----------
const Board: React.FC<{ cx: number; cy: number; s?: number; chips?: boolean; long?: boolean; pulseG?: number; pulseP?: number; two?: number; three?: number; start?: number }> = ({ cx, cy, s = 1, chips = true, long = true, pulseG = INF, pulseP = INF, two = INF, three = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const dx = 240 * s, dy = 260 * s, r = 54 * s;
  const n1: [number, number] = [cx, cy], n2: [number, number] = [cx - dx, cy + dy], n3: [number, number] = [cx + dx, cy + dy];
  const pill = (x: number, y: number, txt: string, key: string, st: number) => (
    f >= st ? (
      <div key={key} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, st)})`, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{txt}</div>
    ) : null
  );
  return (
    <>
      <Arrow x1={n1[0]} y1={n1[1]} x2={n2[0]} y2={n2[1]} color={GRN} start={start} r={r} pulse={pulseG} />
      <Arrow x1={n1[0]} y1={n1[1]} x2={n3[0]} y2={n3[1]} color={VIO} start={start} r={r} pulse={pulseP} />
      <NodeC x={n1[0]} y={n1[1]} n={1} start={start} s={s} />
      <NodeC x={n2[0]} y={n2[1]} n={2} start={start} s={s} />
      <NodeC x={n3[0]} y={n3[1]} n={3} start={start} s={s} />
      {chips && (
        <>
          <Chip x={(n1[0] + n2[0]) / 2 - (long ? 215 : 190) * s} y={(n1[1] + n2[1]) / 2} start={start + 4} color={GRN} size={52}>{long ? '×2: +1 point' : '×2'}</Chip>
          <Chip x={(n1[0] + n3[0]) / 2 + (long ? 205 : 190) * s} y={(n1[1] + n3[1]) / 2} start={start + 4} color={VIO} size={52}>{long ? '×2+1: +0' : '×2+1'}</Chip>
          {pill(n1[0], n1[1] - r - 56, 'f = 0', 'a', start + 8)}
          {pill(n2[0], n2[1] + r + 56, f >= two ? 'f = 1' : 'f = ?', 'b', start + 8)}
          {pill(n3[0], n3[1] + r + 56, f >= three ? 'f = 0' : 'f = ?', 'c', start + 8)}
        </>
      )}
    </>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ starts: number[]; marks?: [number, number]; says?: number[]; variant?: boolean; y?: number }> = ({ starts, marks = [INF, INF], says = [INF, INF, INF], variant = false, y = 130 }) => {
  const f = useCurrentFrame();
  const row = (i: number, el: React.ReactNode) => (
    <div style={{ ...fadeUp(f, starts[i], 12), whiteSpace: 'nowrap', marginBottom: 6 }}>{el}</div>
  );
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, starts[0], 10) }}>
      {row(0, <Mark on={says[0]}><Tex tex={T`f(1)=0`} size={62} /></Mark>)}
      {row(1, <Mark on={says[1]}><Tex tex={tG(T`f(2n)=f(n)+1`)} size={62} /></Mark>)}
      {row(2, <Mark on={says[2]}><Tex tex={tV(T`f(2n+1)=f(n)`)} size={62} /></Mark>)}
      <div style={{ ...fadeUp(f, starts[3], 12), fontSize: 50, fontWeight: 700, lineHeight: 1.45, marginTop: 6 }}>
        {variant ? 'Same f. For how many ' : 'For how many integers '}
        <Tex tex={T`n`} size={52} /> with{' '}
        <Mark on={marks[0]}><Tex tex={variant ? T`1\le n\le255` : T`1\le n\le63`} size={52} /></Mark> is{' '}
        <Mark on={marks[1]}><Tex tex={variant ? T`f(n)=5` : T`f(n)=2`} size={52} /></Mark>?
      </div>
    </div>
  );
};

const VALS = ['10', '15', '20', '21', '35'];
const ChoiceRow: React.FC<{ cx: number; y: number; starts: number[]; hl?: { i: number; from: number; to?: number; color: string }; check?: number; size?: number; says?: number[] }> = ({ cx, y, starts, hl, check = INF, size = 50, says }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 700, width: 1400, top: y, display: 'flex', justifyContent: 'center', gap: 22 }}>
      {VALS.map((v, i) => {
        const lit = hl && hl.i === i && f >= hl.from && f < (hl.to ?? INF);
        const ok = i === 2 && f >= check;
        const said = says && f >= says[i] && f < (says[i + 1] ?? says[i] + 40);
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: ok ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${ok ? OK : lit ? hl!.color : said ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', color: lit ? hl!.color : C.ink, transform: `scale(${ok ? 1 + 0.12 * Math.max(0, Math.sin(Math.min(1, (f - check) / 16) * Math.PI)) : 1})` }}>
            <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.7) }}>{'ABCDE'[i]}</span>
            {v}
            {ok && <span style={{ color: OK }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const allAt = (n: number, s = 0) => Array.from({ length: n }, () => s);

// ---------- group cards ----------
const XS = [300, 740, 1180, 1620];
const GroupCards: React.FC<{ y?: number; titles: string[]; counts: string[]; fills: number[]; lit?: boolean[]; color?: string; start?: number; xs?: number[] }> = ({ y = 700, titles, counts, fills, lit, color = GRN, start = 0, xs = XS }) => {
  const f = useCurrentFrame();
  return (
    <>
      {titles.map((t, i) => {
        const on = !lit || lit[i];
        const col = lit ? (on ? color : GREY) : color;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 190, top: y - 100, width: 380, height: 200, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${col}`, opacity: ease(f, start, 10) * (on ? 1 : 0.4), boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 50, fontWeight: 800, color: col, marginBottom: 4 }}>{t}</div>
            {f >= fills[i] ? (
              <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1, color: C.ink, transform: `scale(${pop(f, fills[i])})` }}>{counts[i]}</div>
            ) : (
              <div style={{ width: 120, height: 92, border: `5px dashed ${C.line}`, borderRadius: 18 }} />
            )}
          </div>
        );
      })}
    </>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <Board cx={960} cy={300} s={1} start={0} pulseG={wf(scene, 0, 'win a point')} pulseP={wf(scene, 0, 'win nothing')} />
      </Win>
      <Win from={L2} to={INF}>
        <Board cx={1555} cy={250} s={0.75} chips={false} start={L2} />
        <QCard starts={allAt(4, L2)} marks={[wf(scene, 1, 'up to'), wf(scene, 1, 'exactly two')]} />
        <ChoiceRow cx={650} y={680} starts={allAt(5, L2 + 8)} />
      </Win>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <Board cx={1555} cy={250} s={0.75} chips={false} start={-30} />
      <QCard starts={allAt(4, -30)} says={[wf(scene, 1, 'f of one'), L2, wf(scene, 2, 'plus one', 0, 0, 1) - 24]} marks={[wf(scene, 3, 'from one'), wf(scene, 3, 'equal to')]} />
      <ChoiceRow cx={650} y={680} starts={allAt(5, -30)} says={[wf(scene, 4, 'ten'), wf(scene, 4, 'fifteen'), wf(scene, 4, 'twenty'), wf(scene, 4, 'twenty one'), wf(scene, 4, 'thirty five')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const [L0, L1, L2, L3] = [0, 1, 2, 3].map((i) => at(scene, i));
  const ruleG = wf(scene, 0, 'doubling');
  const ruleP = wf(scene, 0, 'doubling plus one');
  return (
    <>
      <Board cx={380} cy={300} s={0.8} long={false} start={0} two={wf(scene, 1, 'is one', 1, 0, 1)} three={wf(scene, 2, 'zero')} />
      <Win from={L0} to={INF}>
        <Eq x={850} y={170} left parts={[[tG(T`\times2:\ +1\text{ point}`), ruleG]]} size={64} />
        <Eq x={850} y={270} left parts={[[tV(T`\times2+1:\ +0\text{ points}`), ruleP]]} size={64} />
      </Win>
      <Win from={L1} to={INF}>
        <Eq x={850} y={400} left parts={[[T`2=2\times1\ \Rightarrow\ ` + tG(T`f(2)=0+1=1`), L1 + 6]]} size={56} />
      </Win>
      <Win from={L2} to={INF}>
        <Eq x={850} y={500} left parts={[[T`3=2\times1+1\ \Rightarrow\ ` + tV(T`f(3)=f(1)=0`), L2 + 6]]} size={56} />
      </Win>
      <Win from={L3} to={INF}>
        <Chip x={1180} y={730} start={L3 + 4} color={GRN} soft size={52}>
          <Tex tex={T`n=1,2,\dots,63\ \text{with}\ f(n)=2`} size={56} />
        </Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard starts={allAt(4)} />
    <ChoiceRow cx={650} y={680} starts={allAt(5)} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: walk the steps ----------
const PX = [260, 620, 980, 1340, 1700];
const PY = 360;
const PN = [1, 2, 5, 11, 22];
const PK = ['S', 'Q', 'Q', 'S'];

const SolPath: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const nodeAt = [at(scene, 3, 0.55), at(scene, 3, 0.05), at(scene, 2, 0.3), at(scene, 1, 0.3), 0];
  const arrAt = [at(scene, 3, 0.5), at(scene, 3, 0.1), at(scene, 2, 0.35), at(scene, 1, 0.35)];
  const rowAt = [L2 + 8, L3 + 8, at(scene, 3, 0.02) + 4, at(scene, 3, 0.5) + 4];
  const rowTex = [T`22=2\times11`, T`11=2\times5+1`, T`5=2\times2+1`, T`2=2\times1`];
  const rowCol = [GRN, VIO, VIO, GRN];
  const lit = [wf(scene, 4, 'score'), wf(scene, 4, 'quiet'), wf(scene, 4, 'eleven'), wf(scene, 4, 'then score', 1)];
  const chip = [wf(scene, 5, 'zero'), at(scene, 5, 0.3), at(scene, 5, 0.4), at(scene, 5, 0.5), wf(scene, 5, 'is two', 1)];
  const dotP = ease(f, L5 + 4, Math.max(10, L6 - L5 - 14));
  const dotX = PX[0] + (PX[4] - PX[0]) * dotP;
  return (
    <>
      {PX.slice(0, 4).map((x, i) => (
        <Arrow key={`a${i}`} x1={x} y1={PY} x2={PX[i + 1]} y2={PY} color={PK[i] === 'S' ? GRN : VIO} start={arrAt[i]} />
      ))}
      {PX.map((x, i) => (
        <NodeC key={`n${i}`} x={x} y={PY} n={PN[i]} start={nodeAt[i]} ring={f >= chip[4] && i === 4 ? OK : undefined} />
      ))}
      {PX.slice(0, 4).map((x, i) => (
        <StepTile key={`t${i}`} x={(x + PX[i + 1]) / 2} y={PY} k={PK[i]} start={arrAt[i] + 8} dim={[L5, lit[i]]} />
      ))}
      {PX.slice(0, 4).map((x, i) => (
        <Label key={`l${i}`} x={(x + PX[i + 1]) / 2} y={PY + 52} start={arrAt[i] + 12} size={48} color={PK[i] === 'S' ? GRN : VIO}>
          {PK[i] === 'S' ? '×2' : '×2+1'}
        </Label>
      ))}
      <Win from={L2} to={L5}>
        {rowTex.map((t, i) => (
          <Eq key={i} x={200} y={500 + i * 82} left parts={[[tex(t, rowCol[i]), rowAt[i]]]} size={62} />
        ))}
      </Win>
      {f >= L5 + 4 && f < L6 && (
        <div style={{ position: 'absolute', left: dotX - 18, top: PY - 118, width: 36, height: 36, borderRadius: '50%', background: C.amber, boxShadow: '0 4px 12px rgba(245,159,10,0.5)' }} />
      )}
      {PX.map((x, i) => (
        <Chip key={`c${i}`} x={x} y={PY + 150} start={chip[i]} color={i === 4 ? OK : C.ink} soft={i !== 4} size={48}>
          {i === 4 ? 'f(22)=2' : ['0', '1', '1', '1'][i]}
        </Chip>
      ))}
      <Eq x={960} y={560} end={L7} parts={[[T`0`, chip[0]], [tG(T`+1`), chip[1]], [tV(T`+0`), chip[2]], [tV(T`+0`), chip[3]], [tG(T`+1`), chip[3] + 10], [T`=2`, chip[4]]]} size={72} />
      <Eq x={960} y={650} parts={[[T`22\to11\to5\to2\to1`, L7 + 14]]} size={70} />
      <Label x={960} y={750} start={L7 + 30} size={52} color={C.muted}>÷2, drop the remainder</Label>
    </>
  );
};

// ---------- solution 1: the rule ----------
const CHAIN = [1, 3, 7, 15, 31, 63];
const SolRule: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const ct = sq(scene, 2, 'one three seven fifteen thirty sixty');
  const sTwo = wf(scene, 0, 'exactly two', 1);
  const quiet = wf(scene, 0, 'other steps');
  return (
    <>
      <Win from={0} to={L2}>
        <Eq x={960} y={150} parts={[[T`f(n)=` + tG(T`\text{number of S steps}`), 4]]} size={80} />
        <StepTile x={560} y={400} k="S" start={sTwo} />
        <StepTile x={670} y={400} k="S" start={sTwo + 12} />
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ opacity: 0.3 }}>
            <StepTile x={820 + i * 110} y={400} k="Q" start={quiet + i * 4} />
          </div>
        ))}
        <Label x={1200} y={372} start={quiet + 12} size={56} color={C.muted} center={false}>the rest</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={140} start={L2 + 4} size={56} color={C.muted}>how many steps fit up to 63?</Label>
        <Eq x={960} y={270} parts={[[T`1\to2\to4\to\cdots`, wf(scene, 1, 'at least') - 20]]} size={90} />
        <Chip x={960} y={510} start={wf(scene, 1, 'at least')} color={C.amber} size={64}>at least ×2</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Label x={960} y={190} start={L3 + 6} size={56} color={VIO}>five quiet steps in a row</Label>
        {CHAIN.slice(0, 5).map((x, i) => (
          <Arrow key={`ca${i}`} x1={260 + i * 280} y1={360} x2={260 + (i + 1) * 280} y2={360} color={VIO} start={ct[i + 1] - 4} />
        ))}
        {CHAIN.map((n, i) => (
          <NodeC key={`cn${i}`} x={260 + i * 280} y={360} n={n} start={i === 0 ? L3 + 4 : ct[i]} ring={i === 5 && f >= ct[5] + 10 ? OK : undefined} />
        ))}
        <Chip x={1660} y={500} start={ct[5] + 10} color={OK} soft size={52}>✓ ≤ 63</Chip>
      </Win>
      <Win from={L4} to={L5}>
        <Card x={960} y={300} w={1000} h={130} start={wf(scene, 3, 'at least')} color={RED}>
          <Tex tex={T`6\text{ steps: at least }2^6=64`} size={64} />
        </Card>
        <Label x={960} y={390} start={wf(scene, 3, 'too big')} size={52} color={RED}>too big</Label>
        <Chip x={960} y={550} start={wf(scene, 3, 'at most')} color={GRN} size={56}>at most 5 steps</Chip>
      </Win>
      <GroupCards titles={['2 steps', '3 steps', '4 steps', '5 steps']} counts={['', '', '', '']} fills={[INF, INF, INF, INF]} start={L5 + 4} />
      <Label x={960} y={340} start={L5 + 14} size={64}>count the paths with 2, 3, 4 or 5 steps</Label>
    </>
  );
};

// ---------- solution 1: counting ----------
const CSTR = ['SSQQ', 'SQSQ', 'SQQS', 'QSSQ', 'QSQS', 'QQSS'];
const CNUM = [19, 21, 22, 25, 26, 28];
const StrRow: React.FC<{ cx: number; y: number; s: string; start: number; size?: number; end?: number }> = ({ cx, y, s, start, size = 72, end = INF }) => (
  <>
    {s.split('').map((k, i) => (
      <StepTile key={i} x={cx + (i - (s.length - 1) / 2) * (size + 8)} y={y} k={k} size={size} start={start + i * 2} end={end} />
    ))}
  </>
);
const SolCount: SceneComponent = ({ scene }) => {
  const [L0, L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const fills = [wf(scene, 0, 'one number'), wf(scene, 1, 'three ways', 1), wf(scene, 2, 'six ways', 1), wf(scene, 5, 'ten ways', 1)];
  const gx = [400, 960, 1520];
  const n012 = sq(scene, 0, 'one two four');
  const n3 = sq(scene, 1, 'nine ten twelve');
  const n4 = sq(scene, 3, 'nineteen one two five six eight');
  const sc = sq(scene, 6, 'one three six ten');
  const sumAt = wf(scene, 6, 'twenty');
  const chimeAt = lineEnd(scene, 6);
  const tickAt = wf(scene, 6, 'choice');
  const circleAt = n4[2] + 10;
  const sumNode = <span style={{ display: 'inline-block', width: 92 }}><Tex tex={f >= sumAt ? tG(T`20`) : T`?`} size={90} /></span>;
  return (
    <>
      <GroupCards titles={['2 steps', '3 steps', '4 steps', '5 steps']} counts={['1', '3', '6', '10']} fills={fills} start={0} />
      <Win from={0} to={L1}>
        {[560, 960, 1360].map((x, i) => (
          <NodeC key={x} x={x} y={330} n={[1, 2, 4][i]} start={n012[i]} />
        ))}
        {[0, 1].map((i) => (
          <Arrow key={i} x1={[560, 960][i]} y1={330} x2={[960, 1360][i]} y2={330} color={GRN} start={n012[i + 1] - 4} />
        ))}
        {[0, 1].map((i) => (
          <StepTile key={i} x={[760, 1160][i]} y={330} k="S" size={80} start={n012[i + 1] + 6} />
        ))}
        <Label x={960} y={470} start={wf(scene, 0, 'both must')} size={56} color={C.muted}>both steps score</Label>
      </Win>
      <Win from={L1} to={L2}>
        {['SSQ', 'SQS', 'QSS'].map((s, i) => (
          <div key={s}>
            <StrRow cx={gx[i]} y={250} s={s} start={wf(scene, 1, 'quiet step') + i * 8} size={86} />
            <Label x={gx[i]} y={315} start={n3[i]} size={64} style={{ fontWeight: 900 }}>{[9, 10, 12][i]}</Label>
          </div>
        ))}
      </Win>
      <Win from={L2} to={L4}>
        {CSTR.map((s, i) => {
          const cx = gx[i % 3], y = i < 3 ? 190 : 400;
          return (
            <div key={i}>
              <StrRow cx={cx} y={y} s={s} start={wf(scene, 2, 'are quiet') + i * 8} />
              <Label x={cx} y={y + 52} start={n4[i]} size={60} color={CNUM[i] === 22 && f >= n4[i] ? GRN : C.ink} style={{ fontWeight: 900 }}>
                {CNUM[i]}
              </Label>
              {CNUM[i] === 22 && f >= circleAt && (
                <div style={{ position: 'absolute', left: cx - 62, top: y + 44, width: 124, height: 80, border: `6px solid ${GRN}`, borderRadius: 40, boxSizing: 'border-box' }} />
              )}
            </div>
          );
        })}
      </Win>
      <Win from={L4} to={L5}>
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 960 + (i - 2) * 130;
          const filled = [1, 3].indexOf(i);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: x - 50, top: 250, width: 100, height: 100, boxSizing: 'border-box', border: `5px dashed ${C.line}`, borderRadius: 22 }} />
              {filled >= 0 && <StepTile x={x} y={300} k="S" size={100} start={wf(scene, 4, 'two of the five') + filled * 14} />}
            </div>
          );
        })}
        <Label x={960} y={400} start={wf(scene, 4, 'pick two')} size={56}>choose 2 of the 5 spots for S</Label>
      </Win>
      <Win from={L5} to={L6}>
        <Eq x={960} y={170} parts={[[T`\dfrac{5\times4}{2}`, wf(scene, 5, 'five times four')], [T`=10`, fills[3] - 2]]} size={84} />
        <Label x={960} y={400} start={wf(scene, 5, 'order')} size={56} color={C.muted}>
          swapping the two S: same pair
        </Label>
      </Win>
      <Win from={L6} to={INF}>
        <ChoiceRow cx={960} y={130} starts={allAt(5, L6 + 10)} check={tickAt} size={56} />
        <Eq x={960} y={290} parts={[[T`1`, sc[0]], [T`+\,3`, sc[1]], [T`+\,6`, sc[2]], [T`+\,10`, sc[3]], [T`=`, sc[3] + 8], [sumNode, sc[3] + 8]]} size={90} />
        {sc.map((c, i) => (
          <Arrow key={i} x1={XS[i]} y1={590} x2={[572, 744, 916, 1113][i]} y2={420} color={C.muted} start={c - 4} r={0} />
        ))}
        <Confetti x={1660} y={330} start={tickAt} seed={20} />
      </Win>
      <Chime start={chimeAt} />
    </>
  );
};

// ---------- solution 2: base two ----------
const Sol2: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7, L8, L9] = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const slide = (start: number) => (1 - ease(f, start, 18)) * 90;
  const TX = (i: number) => 790 + i * 110;
  const d22 = sq(scene, 3, 'one zero one one zero');
  const cs = sq(scene, 4, 'score quiet quiet score');
  const sx = (k: number) => 960 + (k - 2) * 110;
  const t6 = (n: number) => 560 + (n - 1) * 94 + 42;
  const zeros64 = wf(scene, 6, 'six zeros');
  const rows = sq(scene, 8, 'two three four five');
  const ways = sq(scene, 8, 'one three six ten');
  const twentyAt = wf(scene, 8, 'twenty again');
  const tipAt = wf(scene, 9, 'when a'); // keeps the 20 up for 2 s+
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={340} start={4} size={140} color={VIO}>base 2</Label>
      </Win>
      <Win from={L2} to={L4}>
        <Eq x={572} y={180} left parts={[[T`5=`, L2 + 4]]} size={72} />
        <Digits cx={TX(1)} y={225} bits="101" starts={[L2 + 8, L2 + 12, L2 + 16]} />
        <Label x={TX(3) - 38} y={236} start={L2 + 16} size={48} color={C.muted} center={false}>two</Label>
        <Eq x={536} y={340} left parts={[[T`10=`, at(scene, 1, 0.3)]]} size={72} />
        <Digits cx={TX(1)} y={385} bits="101" starts={[at(scene, 1, 0.3), at(scene, 1, 0.3), at(scene, 1, 0.3)]} />
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${slide(wf(scene, 1, 'puts a zero'))}px)` }}>
          <DigitTile x={TX(3)} y={385} d="0" start={wf(scene, 1, 'puts a zero')} />
        </div>
        <Label x={TX(4) - 38} y={396} start={wf(scene, 1, 'puts a zero')} size={48} color={C.muted} center={false}>two</Label>
        <Chip x={1600} y={385} start={wf(scene, 1, 'times ten')} color={C.amber} soft size={52}>
          <Tex tex={T`37\times10=37` + tG(T`0`)} size={56} />
        </Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={536} y={500} left parts={[[T`11=`, L3 + 4]]} size={72} />
        <Digits cx={TX(1)} y={545} bits="101" starts={[L3 + 8, L3 + 8, L3 + 8]} />
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${slide(wf(scene, 2, 'puts a one'))}px)` }}>
          <DigitTile x={TX(3)} y={545} d="1" start={wf(scene, 2, 'puts a one')} />
        </div>
        <Label x={TX(4) - 38} y={556} start={wf(scene, 2, 'puts a one')} size={48} color={C.muted} center={false}>two</Label>
      </Win>
      <Win from={L4} to={L6}>
        <Eq x={430} y={500} left parts={[[T`22=`, L4 + 4]]} size={80} />
        <Digits cx={960} y={560} bits="10110" starts={d22} gap={10} />
        <Label x={960 + 55} y={650} start={wf(scene, 3, 'after the leading')} size={48} color={C.muted}>after the leading 1</Label>
        <div style={{ position: 'absolute', left: 960 - 275 + 110 - 4, top: 624, width: 440 + 16, height: 10, borderRadius: 6, background: C.line, opacity: ease(f, wf(scene, 3, 'after the leading'), 8) }} />
      </Win>
      <Win from={L5} to={L6}>
        {PX.slice(0, 4).map((_, i) => {
          const x0 = 360 + i * 300;
          return <Arrow key={i} x1={x0} y1={250} x2={x0 + 300} y2={250} color={PK[i] === 'S' ? GRN : VIO} start={L5 + 2} />;
        })}
        {[0, 1, 2, 3, 4].map((i) => (
          <NodeC key={i} x={360 + i * 300} y={250} n={PN[i]} start={L5 + 2} />
        ))}
        {PK.map((k, i) => (
          <StepTile key={i} x={510 + i * 300} y={250} k={k} start={L5 + 6} />
        ))}
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          {PK.map((k, i) => {
            const p = ease(f, cs[i], 12);
            const x1 = 510 + i * 300, y1 = 300, x2 = sx(i + 1), y2 = 500;
            return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={k === 'S' ? GRN : VIO} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />;
          })}
        </svg>
        <Chip x={560} y={780} start={cs[0] + 14} color={GRN} size={52}>0 = score</Chip>
        <Chip x={1100} y={780} start={cs[1] + 14} color={VIO} size={52}>1 = quiet</Chip>
      </Win>
      <Win from={L6} to={L7}>
        <Card x={960} y={400} w={1500} h={300} start={L6 + 4} color={GRN} radius={40}>
          <Tex tex={T`f(n)=\text{number of }` + tG(T`0`) + T`\text{s in base 2}`} size={92} />
          <div style={{ fontSize: 56, color: C.muted, marginTop: 14 }}>each 0 is one scoring step</div>
        </Card>
      </Win>
      <Win from={L7} to={L8}>
        <Eq x={350} y={190} left parts={[[T`64=`, L7 + 4]]} size={72} />
        <Digits cx={t6(1) + 3 * 94} y={235} bits="1000000" starts={[wf(scene, 6, 'a one'), ...[0, 1, 2, 3, 4, 5].map((i) => zeros64 + i * 5)]} w={84} h={104} gap={10} />
        <Eq x={350} y={370} left parts={[[T`63=`, zeros64 + 40]]} size={72} />
        <Digits cx={t6(1) + 2.5 * 94} y={415} bits="111111" starts={[0, 1, 2, 3, 4, 5].map((i) => zeros64 + 44 + i * 4)} w={84} h={104} gap={10} />
        <Chip x={960} y={640} start={wf(scene, 6, 'at most six')} color={VIO} size={64}>at most 6 digits</Chip>
      </Win>
      <Win from={L8} to={L9}>
        <DigitTile x={960 + -2.5 * 110} y={210} d="1" lead start={wf(scene, 7, 'first digit')} />
        {[1, 2, 3, 4, 5].map((i) => (
          <Slot key={i} x={960 + (i - 2.5) * 110} y={210} start={wf(scene, 7, 'both zeros')} />
        ))}
        <Label x={960 - 2.5 * 110} y={310} start={wf(scene, 7, 'always a one')} size={52} color={C.muted}>always 1</Label>
        <Label x={960} y={440} start={wf(scene, 7, 'both zeros')} size={60}>both 0s go in the 5 open places</Label>
      </Win>
      <Win from={L9} to={tipAt}>
        {[2, 3, 4, 5].map((k, i) => {
          const y = 190 + i * 140;
          return (
            <div key={k}>
              <DigitTile x={150} y={y} d="1" lead start={rows[i]} w={80} h={100} />
              {Array.from({ length: k }, (_, j) => (
                <Slot key={j} x={150 + (j + 1) * 90} y={y} start={rows[i] + 4} w={80} h={100} />
              ))}
              <Chip x={760} y={y} start={ways[i]} color={GRN} soft size={64}>{[1, 3, 6, 10][i]}</Chip>
            </div>
          );
        })}
        <Eq x={960} y={330} left parts={[[T`1`, ways[0]], [T`+\,3`, ways[1]], [T`+\,6`, ways[2]], [T`+\,10`, ways[3]], [tG(T`=\,20`), twentyAt]]} size={80} />
      </Win>
      <Win from={tipAt} to={INF}>
        <Card x={960} y={400} w={1300} h={300} start={tipAt + 4} color={VIO} radius={40}>
          <Tex tex={T`2n\ \ \text{and}\ \ 2n+1`} size={96} />
          <div style={{ fontSize: 76, color: VIO, marginTop: 14 }}>→ think base 2</div>
        </Card>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapsTop: React.FC<{ scene: Scene }> = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const segs: [number, number, number][] = [[0, 0, 1], [1, 1, 3], [3, 3, 4], [4, 4, 9]];
  return (
    <>
      {segs.map(([ci, a, b], k) => {
        const from = L[a], to = b > 4 ? INF : L[b];
        return (
          <Win key={k} from={from - 2} to={to}>
            <ChoiceRow cx={960} y={140} starts={allAt(5)} hl={{ i: ci, from, to, color: RED }} check={INF} size={54} />
          </Win>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const [L0, L1, L2, L3, L4] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const cross = wf(scene, 2, 'zero');
  const tens = sq(scene, 1, 'six places');
  return (
    <>
      <TrapsTop scene={scene} />
      <Win from={L0} to={L1}>
        <GroupCards y={420} titles={['2 steps', '3 steps', '4 steps', '5 steps']} counts={['1', '3', '6', '10']} fills={allAt(4, L0 + 4)} lit={[false, false, false, true]} color={RED} start={L0 + 2} />
        <Label x={960} y={580} start={wf(scene, 0, 'five steps')} size={60} color={RED}>only the 5-step group: 10</Label>
      </Win>
      <Win from={L1} to={L2}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Slot key={i} x={960 + (i - 2.5) * 110} y={346} start={tens[0] + i * 3} color={i === 0 ? RED : C.line} />
        ))}
        <Label x={960} y={428} start={wf(scene, 1, 'even the first')} size={54} color={RED}>even the first place</Label>
        <Eq x={960} y={520} parts={[[T`\dfrac{6\times5}{2}=` + tR(T`15`), wf(scene, 1, 'fifteen')]]} size={90} />
      </Win>
      <Win from={L2} to={L3}>
        <Digits cx={960} y={340} bits="011011" starts={allAt(6, wf(scene, 2, 'first digit'))} w={90} h={110} />
        {f >= cross && (
          <div style={{ position: 'absolute', left: 960 - 2.5 * 100 - 56, top: 338, width: 112, height: 8, background: RED, borderRadius: 4, transform: 'rotate(-35deg)' }} />
        )}
        <Digits cx={960} y={520} bits="10011" starts={allAt(5, wf(scene, 2, 'shorter'))} w={90} h={110} />
        <Label x={960} y={620} start={wf(scene, 2, 'fewer')} size={56} color={RED}>only 4 places after the 1</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={960} y={290} parts={[[T`20+1=` + tR(T`21`), wf(scene, 3, 'also')]]} size={96} />
        <NodeC x={760} y={520} n={1} start={wf(scene, 3, 'n equals one')} />
        <Chip x={1040} y={520} start={wf(scene, 3, 'its score')} color={C.ink} soft size={56}>f(1) = 0</Chip>
        <Label x={960} y={680} start={wf(scene, 3, 'n equals one')} size={60} color={RED} style={{ textDecoration: f >= wf(scene, 3, 'zero') ? 'line-through' : 'none' }}>count n = 1</Label>
      </Win>
      <Win from={L4} to={INF}>
        <GroupCards y={500} titles={['2 steps', '3 steps', '4 steps', '5 steps']} counts={['1', '3', '6', '10']} fills={allAt(4, L4 + 4)} start={L4 + 2} />
        <Eq x={960} y={262} parts={[[T`20+15=` + tR(T`35`), wf(scene, 4, 'added')]]} size={90} />
        <Card x={960} y={695} w={640} h={130} start={wf(scene, 4, 'six steps')} color={RED}>
          <div style={{ fontSize: 60, color: RED, textDecoration: f >= wf(scene, 4, 'pass') ? 'line-through' : 'none' }}>6 steps: 15</div>
        </Card>
        <Label x={960} y={775} start={wf(scene, 4, 'pass')} size={52} color={RED}>64 or more</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return <QCard starts={[4, 8, 12, L2 - 6]} variant marks={[wf(scene, 0, 'from one'), wf(scene, 1, 'equal to')]} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard starts={allAt(4)} variant />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [L0, L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const fills = [wf(scene, 2, 'one way', 1), wf(scene, 3, 'six ways', 1), wf(scene, 4, 'twenty one', 1)];
  const sc = sq(scene, 5, 'one six one');
  const end = wf(scene, 5, 'twenty eight', 1);
  const nodes = [1, 2, 4, 8, 16, 32];
  const nx = (i: number) => 330 + i * 250;
  const qStart = wf(scene, 3, 'pick its spot');
  const qi = f < qStart ? 0 : Math.min(5, Math.floor((f - qStart) / 8));
  const n32 = sq(scene, 2, 'one way');
  return (
    <>
      <GroupCards xs={[480, 960, 1440]} y={730} titles={['5 steps', '6 steps', '7 steps']} counts={['1', '6', '21']} fills={fills} start={L1 + 4} />
      <Win from={0} to={L1}>
        <Card x={960} y={300} w={1100} h={130} start={wf(scene, 0, 'at least')} color={RED}>
          <Tex tex={T`8\text{ steps: at least }2^8=256`} size={72} />
        </Card>
        <Chip x={960} y={500} start={wf(scene, 0, 'at most')} color={GRN} size={64}>at most 7 steps</Chip>
      </Win>
      <Win from={L1} to={L2}>
        {[0, 1, 2, 3, 4].map((i) => (
          <StepTile key={i} x={560 + i * 110} y={250} k="S" start={wf(scene, 1, 'five steps') + i * 4} />
        ))}
        <Label x={780} y={380} start={wf(scene, 1, 'score')} size={56} color={GRN}>5 steps must score</Label>
        <StepTile x={1400} y={250} k="Q" start={wf(scene, 1, 'quiet')} />
        <StepTile x={1510} y={250} k="Q" start={wf(scene, 1, 'quiet') + 6} />
        <Label x={1500} y={380} start={wf(scene, 1, 'quiet')} size={56} color={VIO}>quiet ones to place</Label>
      </Win>
      <Win from={L2} to={L3}>
        {nodes.slice(0, 5).map((_, i) => (
          <Arrow key={i} x1={nx(i)} y1={330} x2={nx(i + 1)} y2={330} color={GRN} start={L2 + 8 + i * 5} />
        ))}
        {nodes.map((n, i) => (
          <NodeC key={n} x={nx(i)} y={330} n={n} start={i === 5 ? n32[0] : L2 + 6 + i * 5} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <StepTile key={i} x={nx(i) + 113} y={330} k="S" size={80} start={L2 + 12 + i * 5} />
        ))}
      </Win>
      <Win from={L3} to={L4}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <StepTile key={i} x={960 + (i - 2.5) * 130} y={300} k={i === qi ? 'Q' : 'S'} size={100} start={L3 + 6} />
        ))}
        <Label x={960} y={440} start={qStart} size={56}>pick the spot for the quiet step</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={960} y={200} parts={[[T`\dfrac{7\times6}{2}`, wf(scene, 4, 'seven times six')], [T`=21`, fills[2] - 2]]} size={92} />
        <Label x={960} y={480} start={wf(scene, 4, 'two are quiet')} size={54} color={C.muted}>choose 2 of the 7 spots for Q</Label>
      </Win>
      <Win from={L5} to={INF}>
        <Eq x={500} y={230} left parts={[[T`1`, sc[0]], [T`+\,6`, sc[1]], [T`+\,21`, sc[2]], [T`=\,28`, end]]} size={88} />
        <Confetti x={1600} y={330} start={end} seed={28} />
        {f >= end && (
          <div style={{ position: 'absolute', left: 1480, top: 210, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, end)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            28
          </div>
        )}
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const [L1, L2, L3] = [0, 1, 2].map((i) => at(scene, i));
  return (
    <>
      <Win from={0} to={L2}>
        <Chip x={500} y={200} start={at(scene, 0, 0.25)} color={GRN} size={72}>×2</Chip>
        <Label x={760} y={160} start={at(scene, 0, 0.28)} size={72} center={false}>writes a</Label>
        <DigitTile x={1100} y={200} d="0" start={at(scene, 0, 0.3)} w={90} h={110} />
        <Chip x={500} y={390} start={at(scene, 0, 0.5)} color={VIO} size={72}>×2+1</Chip>
        <Label x={760} y={350} start={at(scene, 0, 0.53)} size={72} center={false}>writes a</Label>
        <DigitTile x={1100} y={390} d="1" start={at(scene, 0, 0.55)} w={90} h={110} />
        <Eq x={562} y={540} left parts={[[T`22=`, at(scene, 0, 0.75)]]} size={64} />
        <Digits cx={960} y={585} bits="10110" starts={[0.76, 0.79, 0.82, 0.85, 0.88].map((t) => at(scene, 0, t))} w={80} h={96} gap={10} />
      </Win>
      <Win from={L2} to={L3}>
        {['number', 'path', 'count the paths'].map((t, i) => {
          const xs = [360, 940, 1560];
          const cols = [C.ink, VIO, GRN];
          return (
            <div key={t}>
              <Card x={xs[i]} y={400} w={i === 2 ? 580 : 380} h={150} start={at(scene, 1, 0.1 + i * 0.25)} color={cols[i]} radius={36}>
                <div style={{ fontSize: 58, color: cols[i] }}>{t}</div>
              </Card>
              {i < 2 && <Label x={i === 0 ? 650 : 1200} y={360} start={at(scene, 1, 0.2 + i * 0.25)} size={80} color={C.muted}>→</Label>}
            </div>
          );
        })}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-path': SolPath,
  'sol1-rule': SolRule,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the doubling tree, numbers only. No scores, binary, answer or choices.
const TN: [number, number, number][] = [
  [1, 310, 60],
  [2, 160, 270],
  [3, 460, 270],
  [4, 85, 480],
  [5, 235, 480],
  [6, 385, 480],
  [7, 535, 480],
];
const TE: [number, number, string][] = [[1, 2, GRN], [1, 3, VIO], [2, 4, GRN], [2, 5, VIO], [3, 6, GRN], [3, 7, VIO]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Double or', <span key="u" style={{ color: RED }}>Nothing?</span>]}>
    <svg width={620} height={620} viewBox="0 0 620 620">
      {TE.map(([a, b, col]) => {
        const A = TN[a - 1], B = TN[b - 1];
        const dx = B[1] - A[1], dy = B[2] - A[2], len = Math.hypot(dx, dy);
        return <line key={`${a}${b}`} x1={A[1] + (dx / len) * 48} y1={A[2] + (dy / len) * 48} x2={B[1] - (dx / len) * 48} y2={B[2] - (dy / len) * 48} stroke={col} strokeWidth={12} strokeLinecap="round" />;
      })}
      {TN.map(([n, x, y]) => (
        <g key={n}>
          <circle cx={x} cy={y} r={44} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <text x={x} y={y + 2} fontSize={50} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{n}</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
