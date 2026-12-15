import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-backwards-same-product';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');
const D_ = vc('D');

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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- flip tiles: a number is two square digit tiles; "flip" = the tiles trade places along an arc ----------
const isLetter = (t: string) => /^[A-Z]$/.test(t);
const Tile: React.FC<{ x: number; y: number; s: number; t: string; o?: number; sc?: number; empty?: boolean }> = ({ x, y, s, t, o = 1, sc = 1, empty = false }) => {
  const letter = isLetter(t);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.66, fontWeight: 900, opacity: o, transform: `scale(${sc})`,
      background: empty ? 'transparent' : letter ? VT : NEU, color: letter ? VIO : C.ink, fontStyle: letter ? 'italic' : 'normal',
      border: `${Math.max(4, s * 0.05)}px ${empty ? 'dashed' : 'solid'} ${letter ? VIO : '#cfd4e2'}` }}>
      {empty ? '' : t}
    </div>
  );
};
/** Two tiles centred on cx; at `flipAt` they swap places (digits keep their shape). `ghost`: empty slots before `start`. */
const FlipNum: React.FC<{ cx: number; y: number; a: string; b: string; s?: number; start: number; flipAt?: number; end?: number; ghost?: boolean; fixedFlip?: number }> = ({
  cx, y, a, b, s = 110, start, flipAt = INF, end = INF, ghost = false, fixedFlip,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const on = f >= start;
  if (!on && !ghost) return null;
  const gap = 8;
  const p = flipAt >= INF ? (fixedFlip ?? 0) : ease(f, flipAt, 16);
  const arc = Math.sin(Math.PI * p) * s * 0.5;
  const left = cx - s - gap / 2;
  const right = cx + gap / 2;
  const pp = on ? Math.min(1, pop(f, start)) : 1;
  const o = (on ? ease(f, start, 6) : 0.5) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <Tile x={left + p * (s + gap)} y={y - arc} s={s} t={a} o={o} sc={pp} empty={!on} />
      <Tile x={right - p * (s + gap)} y={y + arc} s={s} t={b} o={o} sc={pp} empty={!on} />
    </>
  );
};
const Times: React.FC<{ x: number; y: number; start: number; size?: number; end?: number; ch?: string }> = ({ x, y, start, size = 80, end = INF, ch = '×' }) => (
  <Label x={x} y={y} start={start} end={end} size={size} weight={900} color={C.muted}>{ch}</Label>
);

// ---------- question card (verbatim) and the five value chips (no letters: A-D are the puzzle's digits) ----------
const ul = (a: string, b: string) => T`\underline{${vc(a)}}\,\underline{${vc(b)}}`;
const AB = ul('A', 'B'), CD = ul('C', 'D'), BA = ul('B', 'A'), DC = ul('D', 'C');
const EQN = T`${AB} \times ${CD} = ${BA} \times ${DC}`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two {mk(m1, 'two-digit numbers')} <Tex tex={AB} size={sz} /> and <Tex tex={CD} size={sz} /> have all four digits {mk(m2, 'nonzero')} ({mk(m3, 'digits may repeat')}). For how many ordered pairs of such numbers is {mk(m4, <Tex tex={EQN} size={sz} />)}?
    </div>
  );
};
const CHOICES = ['81', '161', '209', '217', '243'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
/** The intro rows, small, in the question scene. */
const MiniRow: React.FC<{ y: number; s: number }> = ({ y, s }) => {
  const w = 2 * s + 8;
  const g = 64;
  const x1 = 960 - 1.5 * (w + g) - 0;
  const cx = (k: number) => 960 + (k - 1.5) * (w + g) + (k < 2 ? -0 : 0);
  void x1;
  return (
    <>
      <FlipNum cx={cx(0)} y={y} a="1" b="2" s={s} start={0} />
      <Times x={(cx(0) + cx(1)) / 2 + 0} y={y - 4} start={0} size={56} />
      <FlipNum cx={cx(1)} y={y} a="6" b="3" s={s} start={0} />
      <Times x={(cx(1) + cx(2)) / 2} y={y - 4} start={0} size={56} ch="=" />
      <FlipNum cx={cx(2)} y={y} a="2" b="1" s={s} start={0} />
      <Times x={(cx(2) + cx(3)) / 2} y={y - 4} start={0} size={56} />
      <FlipNum cx={cx(3)} y={y} a="3" b="6" s={s} start={0} />
    </>
  );
};

// ---------- times-table grid ----------
const GCOL: Record<number, string> = { 1: '#b0b7c3', 2: 'rgba(12, 194, 129, 0.45)', 3: '#f5a524', 4: '#7b61ff' };
const GTXT: Record<number, string> = { 1: '#7d8696', 2: '#0cc281', 3: '#f5a524', 4: '#7b61ff' };
const cellCount = (n: number) => {
  const m: Record<number, number> = {};
  for (let a = 1; a <= n; a++) for (let c = 1; c <= n; c++) m[a * c] = (m[a * c] ?? 0) + 1;
  return m;
};
const CNT9 = cellCount(9);
const CNT6 = cellCount(6);
type CellFn<T> = (a: number, c: number, f: number) => T | undefined;
const Grid: React.FC<{ n: number; cell: number; x: number; y: number; start: number; end?: number; fill?: CellFn<string>; ring?: CellFn<string>; label?: CellFn<React.ReactNode>; dim?: CellFn<number>; nums?: boolean; font?: number; hfont?: number; letters?: boolean }> = ({
  n, cell, x, y, start, end = INF, fill, ring, label, dim, nums = true, font = 30, hfont = 30, letters = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const hdr = Math.round(cell * 0.8);
  const idx = Array.from({ length: n }, (_, i) => i + 1);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7) }}>
      {letters && <div style={{ position: 'absolute', left: x, top: y, width: hdr, height: hdr, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: hfont, fontWeight: 900, color: VIO, fontStyle: 'italic', opacity: ease(f, start, 8) }}>A\C</div>}
      {idx.map((k) => (
        <div key={`h${k}`}>
          <div style={{ position: 'absolute', left: x + hdr + (k - 1) * cell, top: y, width: cell, height: hdr, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: hfont, fontWeight: 800, color: C.muted, opacity: ease(f, start + k, 8) }}>{k}</div>
          <div style={{ position: 'absolute', left: x, top: y + hdr + (k - 1) * cell, width: hdr, height: cell, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: hfont, fontWeight: 800, color: C.muted, opacity: ease(f, start + k, 8) }}>{k}</div>
        </div>
      ))}
      {idx.map((a) => idx.map((c) => {
        const fl = fill?.(a, c, f);
        const rg = ring?.(a, c, f);
        const lb = label?.(a, c, f);
        const dm = dim?.(a, c, f) ?? 1;
        const o = ease(f, start + 4 + (a + c) * 2, 10) * dm;
        return (
          <div key={`${a}-${c}`} style={{ position: 'absolute', left: x + hdr + (c - 1) * cell + 2, top: y + hdr + (a - 1) * cell + 2, width: cell - 4, height: cell - 4, boxSizing: 'border-box', borderRadius: cell * 0.14, opacity: o,
            background: fl ?? '#fff', border: `${rg ? 6 : 2}px solid ${rg ?? '#dfe3ec'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 800, color: fl === GCOL[4] || fl === GCOL[3] ? '#fff' : C.ink }}>
            {lb ?? (nums ? a * c : '')}
          </div>
        );
      }))}
    </div>
  );
};
const cellXY = (n: number, cell: number, x: number, y: number, a: number, c: number): [number, number] => {
  const hdr = Math.round(cell * 0.8);
  return [x + hdr + (c - 0.5) * cell, y + hdr + (a - 0.5) * cell];
};
/** A curved link between two grid cells (drawn from `start`); both ends get an arrowhead when `both`. */
const GridArc: React.FC<{ g: { n: number; cell: number; x: number; y: number }; from: [number, number]; to: [number, number]; start: number; color: string; end?: number; bend?: number; both?: boolean }> = ({ g, from, to, start, color, end = INF, bend = 70, both = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = cellXY(g.n, g.cell, g.x, g.y, from[0], from[1]);
  const [x2, y2] = cellXY(g.n, g.cell, g.x, g.y, to[0], to[1]);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / L) * bend, cy = my + (dx / L) * bend;
  const p = ease(f, start, 16);
  const head = (px: number, py: number, qx: number, qy: number) => {
    const ang = Math.atan2(py - qy, px - qx);
    const h = 18;
    return `${px},${py} ${px - h * Math.cos(ang - 0.45)},${py - h * Math.sin(ang - 0.45)} ${px - h * Math.cos(ang + 0.45)},${py - h * Math.sin(ang + 0.45)}`;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.95 && <polygon points={head(x2, y2, cx, cy)} fill={color} />}
      {both && p > 0.95 && <polygon points={head(x1, y1, cx, cy)} fill={color} />}
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = wf(scene, 0, 'backwards');
  const same = wf(scene, 0, 'same');
  const t12 = wf(scene, 0, 'twelve'), t63 = wf(scene, 0, 'sixty-three');
  const t21 = wf(scene, 0, 'twenty-one'), t36 = wf(scene, 0, 'thirty-six');
  const X1 = 700, X2 = 1220;
  return (
    <>
      <Chip x={960} y={140} center start={0} color={VIO} soft size={52}>Juniper</Chip>
      {/* row 1: 12 x 63, typed forwards */}
      <FlipNum cx={X1} y={250} a="1" b="2" s={120} start={t12} ghost />
      <Times x={960} y={265} start={0} />
      <FlipNum cx={X2} y={250} a="6" b="3" s={120} start={t63} ghost />
      {/* row 2: the same digits typed backwards */}
      <FlipNum cx={X1} y={520} a="1" b="2" s={120} start={back} flipAt={t21 - 8} />
      <Times x={960} y={535} start={back} />
      <FlipNum cx={X2} y={520} a="6" b="3" s={120} start={back} flipAt={t36 - 8} />
      {f >= same && (
        <div style={{ position: 'absolute', left: 960 - 55, top: 372, width: 110, height: 110, borderRadius: '50%', background: OK, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, same))})` }}>=</div>
      )}
      <Chip x={1520} y={396} center start={same} color={OK} size={54}>Same answer!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'eighty-one'), wf(scene, 3, 'sixty-one'), wf(scene, 3, 'nine'), wf(scene, 3, 'seventeen'), wf(scene, 3, 'forty-three')];
  return (
    <>
      <MiniRow y={136} s={76} />
      <QCard y={262} w={1800} sz={50} m1={wf(scene, 1, 'two-digit')} m2={wf(scene, 1, 'zero')} m3={wf(scene, 1, 'may repeat')} m4={wf(scene, 2, 'flipping')} />
      <ChoiceRow x={300} y={590} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const twelve = wf(scene, 0, 'twelve'), twenty1 = wf(scene, 0, 'twenty-one');
  const pc = (x: number, a: string, b: string, s: number) => (
    <Chip x={x} y={560} start={s} color={VIO} soft size={64}>({a}, {b})</Chip>
  );
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={400} size={48} />
      <FlipNum cx={380} y={540} a="1" b="2" s={120} start={twelve} flipAt={twenty1 - 6} />
      <Chip x={560} y={575} start={wf(scene, 0, 'two digits')} end={L2} color={GRN} soft size={50}>2 digits</Chip>
      {pc(800, '12', '63', wf(scene, 1, 'twelve'))}
      {pc(1180, '63', '12', wf(scene, 1, 'sixty-three', 0, 0, 1))}
      <Chip x={1180} y={690} start={wf(scene, 1, 'two pairs', 0)} color={GRN} size={56}>2 pairs</Chip>
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={160} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: expand and cancel ----------
/** One box of the area model. */
const Box: React.FC<{ x: number; y: number; w: number; h: number; tex: string; start: number; glow?: number; cross?: number; end?: number }> = ({ x, y, w, h, tex, start, glow = INF, cross = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const g = f >= glow ? 0.6 + 0.4 * Math.sin((f - glow) / 5) : 0;
  const cp = ease(f, cross, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: f >= glow ? 'rgba(245,159,10,0.18)' : '#fff', border: `5px solid ${f >= glow ? AMB : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: g ? `0 0 ${16 * g}px ${AMB}` : 'none' }}>
      {f >= start && <div style={{ opacity: ease(f, start, 8) * (1 - 0.65 * cp), transform: `scale(${0.85 + 0.15 * ease(f, start, 10)})`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={56} color={C.ink} /></div>}
      {cp > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h}>
          <line x1={14} y1={h - 14} x2={14 + (w - 28) * cp} y2={h - 14 - (h - 28) * cp} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
const Model: React.FC<{ x0: number; y0: number; cols: [string, string]; rows: [string, string]; cells: string[]; starts: number[]; title: string; titleAt: number; glow?: number; cross?: number; end?: number; start: number }> = ({
  x0, y0, cols, rows, cells, starts, title, titleAt, glow = INF, cross = INF, end = INF, start,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const BW = 240, BH = 170;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Eq x={x0 + BW} y={y0 - 168} center start={titleAt} tex={title} size={56} />
      {cols.map((c, i) => <Eq key={c} x={x0 + i * BW + BW / 2} y={y0 - 84} center start={start} tex={c} size={56} />)}
      {rows.map((r, i) => <Eq key={r} x={x0 - 70} center y={y0 + i * BH + BH / 2 - 36} start={start} tex={r} size={56} color={C.ink} />)}
      {cells.map((t, i) => (
        <Box key={i} x={x0 + (i % 2) * BW} y={y0 + Math.floor(i / 2) * BH} w={BW} h={BH} tex={t} start={starts[i]} glow={i === 1 || i === 2 ? glow : INF} cross={i === 1 || i === 2 ? cross : INF} />
      ))}
    </div>
  );
};
const Expand: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const tb = wf(scene, 0, 'b');
  const td = wf(scene, 0, 'd');
  const fl = wf(scene, 1, 'flipped');
  const c1 = sq(scene, 3, 'c d c d');
  const c2 = sq(scene, 4, 'd c d c');
  const m1x = 270, m2x = 1230, my = 330;
  const cellsL = [T`100${A_}${C_}`, T`10${A_}${D_}`, T`10${B_}${C_}`, T`${B_}${D_}`];
  const cellsR = [T`100${B_}${D_}`, T`10${B_}${C_}`, T`10${A_}${D_}`, T`${A_}${C_}`];
  return (
    <>
      {/* L1, L2: digits and the two numbers */}
      <Win from={0} to={L3}>
        <FlipNum cx={190} y={190} a="A" b="B" s={100} start={tb} />
        <FlipNum cx={1010} y={190} a="C" b="D" s={100} start={td} />
        <Eq x={330} y={205} start={wf(scene, 0, 'ten')} tex={T`= 10${A_} + ${B_}`} size={60} />
        <Eq x={1150} y={205} start={wf(scene, 1, 'ten', 0, 0, 1)} tex={T`= 10${C_} + ${D_}`} size={60} />
        <FlipNum cx={190} y={350} a="B" b="A" s={100} start={fl} />
        <FlipNum cx={1010} y={350} a="D" b="C" s={100} start={wf(scene, 1, 'flip')} />
        <Eq x={330} y={365} start={wf(scene, 1, 'ten')} tex={T`= 10${B_} + ${A_}`} size={60} />
        <Eq x={1150} y={365} start={wf(scene, 1, 'ten', 0, 0, 2)} tex={T`= 10${D_} + ${C_}`} size={60} />
        <Label x={190} y={500} size={48} color={C.muted} start={fl}>flipped</Label>
        <Label x={1010} y={500} size={48} color={C.muted} start={wf(scene, 1, 'flip')}>flipped</Label>
      </Win>
      {/* L3-L6: area models */}
      <Model x0={m1x} y0={my} cols={[T`10${C_}`, `${D_}`]} rows={[T`10${A_}`, `${B_}`]} cells={cellsL} starts={[c1[0] + 0, c1[1], c1[2], c1[3]]} title={T`(10${A_} + ${B_})(10${C_} + ${D_})`} titleAt={L3 + 6} start={L3}
        glow={wf(scene, 5, 'match')} cross={wf(scene, 5, 'cross')} end={at(scene, 6)} />
      <Chip x={m1x + 240} y={750} center start={wf(scene, 2, 'four')} end={at(scene, 6)} color={GRN} soft size={52}>4 boxes</Chip>
      <Model x0={m2x} y0={my} cols={[T`10${D_}`, `${C_}`]} rows={[T`10${B_}`, `${A_}`]} cells={cellsR} starts={[c2[0], c2[1], c2[2], c2[3]]} title={T`(10${B_} + ${A_})(10${D_} + ${C_})`} titleAt={at(scene, 4) + 4} start={at(scene, 4)}
        glow={wf(scene, 5, 'match')} cross={wf(scene, 5, 'cross')} end={at(scene, 6)} />
      {/* L7: what is left */}
      <EqSplit x={960} y={250} center size={76} parts={[[T`100${A_}${C_}`, wf(scene, 6, 'c', 0, 0, 0)], [T`+ ${B_}${D_}`, wf(scene, 6, 'd')], [T`= 100${B_}${D_}`, wf(scene, 6, 'd', 0, 0, 1)], [T`+ ${A_}${C_}`, wf(scene, 6, 'c', 0, 0, 1)]]} />
      {/* L8 */}
      <EqSplit x={960} y={400} center size={66} parts={[[T`100${A_}${C_} - ${A_}${C_}`, wf(scene, 7, 'c')], [T`= 100${B_}${D_} - ${B_}${D_}`, wf(scene, 7, 'd')]]} />
      <EqSplit x={960} y={520} center size={76} parts={[[T`99${A_}${C_}`, wf(scene, 7, 'ninety-nine')], [T`= 99${B_}${D_}`, wf(scene, 7, 'ninety-nine', 0, 0, 1)]]} />
      <Card x={560} y={650} w={800} h={150} start={wf(scene, 7, 'so')} color={OK} />
      <EqSplit x={960} y={676} center size={84} parts={[[T`${A_} \times ${C_}`, wf(scene, 7, 'times')], [T`= ${B_} \times ${D_}`, wf(scene, 7, 'equals', 0, 0, 1)]]} />
    </>
  );
};

// ---------- solution 1: the times table ----------
const col = (k: number, t: string | number) => T`\textcolor{${GTXT[k]}}{${t}}`;
const AnsBox: React.FC<{ at: number; text: string; size?: number }> = ({ at: a, text, size = 72 }) => {
  const f = useCurrentFrame();
  const on = f >= a;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: size * 1.9, height: size * 1.15, boxSizing: 'border-box', borderRadius: 18, border: `5px ${on ? 'solid' : 'dashed'} ${on ? OK : C.muted}`, background: on ? 'rgba(33,196,93,0.14)' : 'transparent', fontSize: size, fontWeight: 900, color: OK, transform: `scale(${on ? Math.min(1.04, pop(f, a)) : 1})`, marginLeft: 14 }}>
      {on ? text : ''}
    </span>
  );
};
const GRID9 = { n: 9, cell: 64, x: 70, y: 140 };
const Table: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const greyP = [1, 25, 49, 64, 81], amberP = [4, 9, 16, 36], purP = [6, 8, 12, 18, 24];
  const gT = sq(scene, 3, 'one twenty-five forty-nine sixty-four eighty-one', 'cell');
  const aT = sq(scene, 4, 'four nine sixteen thirty-six', 'squares');
  const pT = sq(scene, 5, 'six eight twelve eighteen twenty-four', 'cells');
  const tealAt = wf(scene, 5, 'twenty-two');
  const START: Record<number, number> = {};
  greyP.forEach((p, i) => { START[p] = gT[i]; });
  amberP.forEach((p, i) => { START[p] = aT[i]; });
  purP.forEach((p, i) => { START[p] = pT[i]; });
  const fill: CellFn<string> = (a, c, f) => {
    const p = a * c;
    if (f < L(3)) {
      if (p === 6 && f >= wf(scene, 1, 'four')) return 'rgba(123, 97, 255, 0.3)';
      return undefined;
    }
    const k = CNT9[p];
    if (k === 2) return f >= tealAt ? GCOL[2] : undefined;
    return START[p] !== undefined && f >= START[p] ? GCOL[k] : undefined;
  };
  const ring: CellFn<string> = (a, c, f) => {
    const p = a * c;
    if (f < L(1)) {
      if (p !== 8) return undefined;
      if (a === 2 && c === 4) return f >= wf(scene, 0, 'cell') ? VIO : undefined;
      return f >= wf(scene, 0, 'same product') ? AMB : undefined;
    }
    if (f < L(3)) return p === 6 && f >= wf(scene, 1, 'four') ? VIO : undefined;
    if (f >= wf(scene, 4, 'sixteen', 0, 0, 1) && f < L(5) && p === 16) return RED;
    return undefined;
  };
  const lab: CellFn<React.ReactNode> = (a, c, f) => {
    void a; void c; void f;
    return undefined;
  };
  const SX = 780;
  const pill = (x: number, y: number, s: number, e: number, color: string, node: React.ReactNode, size = 54) => (
    <Chip x={x} y={y} start={s} end={e} color={color} soft size={size}>{node}</Chip>
  );
  const L7 = L(7), L9 = L(9);
  const ansAt = L9 + 6;
  const end9 = lineEnd(scene, 9);
  const rows7: [number, string, number][] = [
    [1, T`5 \times 1`, wf(scene, 7, 'ones')], [2, T`22 \times 4`, wf(scene, 7, 'fours')], [3, T`4 \times 9`, wf(scene, 7, 'nines')], [4, T`5 \times 16`, wf(scene, 7, 'sixteens')],
  ];
  const res8 = ['5', '88', '36', '80'];
  const t8 = [wf(scene, 8, 'five'), wf(scene, 8, 'eighty-eight'), wf(scene, 8, 'thirty-six'), wf(scene, 8, 'eighty')];
  return (
    <>
      <Grid {...GRID9} start={wf(scene, 0, 'use')} fill={fill} ring={ring} label={lab} />
      {/* L1 */}
      <Label x={SX} y={170} center={false} size={56} weight={900} start={wf(scene, 0, 'nine')} end={L(1)}>9 × 9 times table</Label>
      {pill(SX, 300, wf(scene, 0, 'pick'), L(1), VIO, <><V>A</V>, <V>C</V></>)}
      {pill(SX, 410, wf(scene, 0, 'd'), L(1), AMB, <><V>B</V>, <V>D</V></>)}
      {/* L2: six */}
      <Label x={SX} y={190} center={false} size={56} weight={900} start={wf(scene, 1, 'four')} end={L(2)}>6 fills 4 cells</Label>
      {[['1', '6', wf(scene, 1, 'six', 0, 0, 1), 0], ['2', '3', wf(scene, 1, 'three'), 1], ['3', '2', wf(scene, 1, 'two', 0, 0, 1), 2], ['6', '1', wf(scene, 1, 'one', 0, 0, 1), 3]].map(([a, b, s, k]) => (
        <Chip key={String(k)} x={SX + (Number(k) % 2) * 300} y={320 + Math.floor(Number(k) / 2) * 120} start={Number(s)} end={L(2)} color={VIO} soft size={64}>{a} × {b}</Chip>
      ))}
      {/* L3: four times four */}
      {pill(SX, 250, wf(scene, 2, 'four'), L(3), VIO, <><V>A</V>, <V>C</V>: 4 cells</>, 52)}
      {pill(SX, 360, wf(scene, 2, 'four', 0, 0, 1), L(3), VIO, <><V>B</V>, <V>D</V>: 4 cells</>, 52)}
      <EqSplit x={SX} y={490} size={76} end={L(3)} parts={[[T`4 \times 4 =`, wf(scene, 2, 'four', 0, 0, 3)], [T`16`, wf(scene, 2, 'sixteen')]]} lastColor={OK} />
      <Chip x={SX + 420} y={500} start={wf(scene, 2, 'pairs')} end={L(3)} color={OK} size={56}>16 pairs</Chip>
      {/* L4-L6: the groups */}
      <EqSplit x={SX} y={190} size={64} end={L(6)} color={GTXT[1]} parts={[[W('1 cell:'), wf(scene, 3, 'only')], [T`1,`, gT[0]], [T`25,`, gT[1]], [T`49,`, gT[2]], [T`64,`, gT[3]], [T`81`, gT[4]]]} />
      <EqSplit x={SX} y={290} size={64} end={L(6)} color="#d98a00" parts={[[W('3 cells:'), wf(scene, 4, 'cells')], [T`4,`, aT[0]], [T`9,`, aT[1]], [T`16,`, aT[2]], [T`36`, aT[3]]]} />
      <EqSplit x={SX} y={390} size={64} end={L(6)} color={VIO} parts={[[W('4 cells:'), wf(scene, 5, 'cells')], [T`6,`, pT[0]], [T`8,`, pT[1]], [T`12,`, pT[2]], [T`18,`, pT[3]], [T`24`, pT[4]]]} />
      {[['2 × 8', wf(scene, 4, 'eight'), 0], ['4 × 4', wf(scene, 4, 'four', 0, 0, 2), 1], ['8 × 2', wf(scene, 4, 'two', 0, 0, 1), 2]].map(([t, s, k]) => (
        <Chip key={String(k)} x={SX + Number(k) * 300} y={500} start={Number(s)} end={L(5)} color={AMB} soft size={60}>{t}</Chip>
      ))}
      <Chip x={SX} y={500} start={tealAt} end={L(6)} color={GRN} soft size={56}>22 products</Chip>
      <Chip x={SX + 430} y={500} start={wf(scene, 5, 'two')} end={L(6)} color={GRN} soft size={56}>2 cells each</Chip>
      {/* L7: check */}
      <EqSplit x={SX} y={240} size={76} end={L7} parts={[[col(1, 5), wf(scene, 6, 'five')], [T`+ ${col(2, 44)}`, wf(scene, 6, 'forty-four')], [T`+ ${col(3, 12)}`, wf(scene, 6, 'twelve')], [T`+ ${col(4, 20)}`, wf(scene, 6, 'twenty')], [T`= 81`, wf(scene, 6, 'eighty-one')], [W('cells'), wf(scene, 6, 'cells')]]} />
      {[[1, '5 × 1', 'five', 0], [2, '22 × 2', 'forty-four', 1], [3, '4 × 3', 'twelve', 2], [4, '5 × 4', 'twenty', 3]].map(([k, t, w, i]) => (
        <Chip key={String(k)} x={SX + Number(i) * 280} y={490} start={wf(scene, 6, String(w))} end={L7} color={[GTXT[1], GRN, '#d98a00', VIO][Number(i)]} soft size={52}>{t}</Chip>
      ))}
      <Chip x={SX} y={380} start={wf(scene, 6, 'nothing')} end={L7} color={OK} size={56}>✓ Nothing missed!</Chip>
      {/* L8-L9: square and add */}
      {rows7.map(([k, tex, s], i) => (
        <EqSplit key={k} x={SX} y={190 + i * 105} size={70} end={L9} parts={[[T`${col(k, '\\bullet')}\;${tex}`, s], [T`= ${col(k, res8[i])}`, t8[i]]]} />
      ))}
      <EqSplit x={SX} y={625} size={70} parts={[[col(1, 5), t8[0]], [T`+ ${col(2, 88)}`, t8[1]], [T`+ ${col(3, 36)}`, t8[2]], [T`+ ${col(4, 80)}`, t8[3]], [T`=`, wf(scene, 8, 'makes')], [<AnsBox key="b" at={ansAt} text="209" />, wf(scene, 8, 'makes')]]} />
      <ChoiceRow x={SX} y={745} size={54} start={L9} greenAt={end9} />
      <Confetti x={1620} y={400} start={end9} seed={3} />
      <Badge x={1620} y={400} value="209" start={end9} />
      <Chime start={end9} />
    </>
  );
};

// ---------- solution 2: obvious pairs and surprises ----------
const G2 = { n: 9, cell: 64, x: 70, y: 140 };
const PairCard: React.FC<{ s: number; e?: number; n1: [string, string]; n2: [string, string]; s1: number; s2: number; flipAt?: number }> = ({ s, e = INF, n1, n2, s1, s2, flipAt = INF }) => (
  <>
    <Card x={830} y={190} w={700} h={200} start={s} end={e} color={VIO} />
    <FlipNum cx={1000} y={240} a={n1[0]} b={n1[1]} s={96} start={s1} end={e} flipAt={flipAt} />
    <Label x={1180} y={236} size={72} weight={900} color={C.muted} start={s2} end={e}>&amp;</Label>
    <FlipNum cx={1360} y={240} a={n2[0]} b={n2[1]} s={96} start={s2} end={e} flipAt={flipAt} />
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const X = 840;
  const six = (a: number, c: number) => a * c === 6;
  const sixteen = (a: number, c: number) => a * c === 16 && (a === 2 || a === 4 || a === 8);
  const t63 = wf(scene, 3, 'sixty-three');
  const fill: CellFn<string> = (a, c, f) => {
    if (f >= L(3) && f < L(5)) {
      if (a === 1 && c === 6 && f >= t63) return 'rgba(123, 97, 255, 0.55)';
      if (a === 2 && c === 3 && f >= t63) return 'rgba(245, 159, 10, 0.6)';
      return undefined;
    }
    if (f >= L(5) && f < L(6)) return six(a, c) && f >= wf(scene, 5, 'four-cell') ? 'rgba(123, 97, 255, 0.4)' : undefined;
    if (f >= L(6) && f < L(7)) return sixteen(a, c) && f >= wf(scene, 6, 'sixteen') ? 'rgba(245, 159, 10, 0.6)' : undefined;
    return undefined;
  };
  const lab: CellFn<React.ReactNode> = (a, c, f) => {
    const x = <span style={{ color: RED, fontSize: 48, fontWeight: 900 }}>✕</span>;
    if (a === 6 && c === 1) {
      if (f >= wf(scene, 4, 'not') && f < L(5)) return x;
      if (f >= wf(scene, 5, "aren't") && f < L(6)) return x;
    }
    return undefined;
  };
  const dim: CellFn<number> = (a, c, f) => (a === 6 && c === 1 && f >= wf(scene, 4, 'not') && f < L(6) ? 0.55 : 1);
  return (
    <>
      <Grid {...G2} start={0} fill={fill} label={lab} dim={dim} hfont={28} letters={false} end={INF} />
      {/* L1 copies */}
      <PairCard s={0} e={L(1)} n1={['3', '3']} n2={['7', '7']} s1={wf(scene, 0, 'thirty-three')} s2={wf(scene, 0, 'seventy-seven')} flipAt={wf(scene, 0, 'when')} />
      <EqSplit x={X} y={420} size={72} end={L(1)} parts={[[W('Copies:'), wf(scene, 0, 'copies')], [T`9 \times 9 =`, wf(scene, 0, 'nine', 0, 0, 1)], [T`81`, wf(scene, 0, 'eighty-one')]]} />
      <Label x={X} y={520} center={false} size={48} weight={800} color={C.muted} start={wf(scene, 0, 'nine', 0, 0, 1)} end={L(1)}>AA: 9 ways · CC: 9 ways</Label>
      {/* L2 swaps */}
      <PairCard s={L(1)} e={L(2)} n1={['4', '7']} n2={['7', '4']} s1={wf(scene, 1, 'forty-seven')} s2={wf(scene, 1, 'seventy-four')} flipAt={wf(scene, 1, 'flipped')} />
      <EqSplit x={X} y={420} size={72} end={L(2)} parts={[[W('Swaps:'), wf(scene, 1, 'another')], [T`81`, wf(scene, 1, 'eighty-one')]]} />
      <Label x={X} y={520} center={false} size={48} weight={800} color={C.muted} start={wf(scene, 1, 'another')} end={L(2)}>pick AB freely: 81</Label>
      {/* L3 both */}
      <PairCard s={L(2)} e={L(3)} n1={['2', '2']} n2={['2', '2']} s1={wf(scene, 2, 'twenty-two')} s2={wf(scene, 2, 'twenty-two', 0, 0, 1)} flipAt={INF} />
      <Win from={wf(scene, 2, 'nine')} to={L(3)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={1010} cy={590} r={105} fill="rgba(12, 194, 129, 0.22)" stroke={GRN} strokeWidth={5} />
          <circle cx={1150} cy={590} r={105} fill="rgba(123, 97, 255, 0.22)" stroke={VIO} strokeWidth={5} />
        </svg>
        <Label x={950} y={425} start={0} size={48} color={GRN}>Copies 81</Label>
        <Label x={1215} y={425} start={0} size={48} color={VIO}>Swaps 81</Label>
        <Label x={1080} y={560} start={0} size={60} weight={900}>9</Label>
      </Win>
      <EqSplit x={X} y={715} size={72} end={L(3)} parts={[[T`81`, wf(scene, 2, 'eighty-one')], [T`+ 81`, wf(scene, 2, 'eighty-one', 0, 0, 1)], [T`- 9`, wf(scene, 2, 'nine', 0, 0, 1)], [T`= 153`, wf(scene, 2, 'fifty-three')]]} lastColor={OK} />
      {/* L4-L5 surprises */}
      <PairCard s={L(3)} e={L(5)} n1={['1', '2']} n2={['6', '3']} s1={wf(scene, 3, 'twelve')} s2={t63} />
      <Chip x={X} y={420} start={wf(scene, 3, 'surprises')} end={L(5)} color={VIO} size={56}>surprises</Chip>
      <GridArc g={G2} from={[1, 6]} to={[2, 3]} start={wf(scene, 3, 'pair')} end={L(5)} color={VIO} bend={-70} />
      <Chip x={X} y={540} start={wf(scene, 4, 'different')} end={L(5)} color={VIO} soft size={56}>2 different boxes</Chip>
      <Chip x={X} y={650} start={wf(scene, 4, 'mirror')} end={L(5)} color={RED} soft size={56}>not mirror images</Chip>
      {/* L6 four-cell */}
      <Chip x={X} y={200} start={wf(scene, 5, 'four-cell')} end={L(6)} color={VIO} soft size={56}>4 cells</Chip>
      <Chip x={X} y={310} start={wf(scene, 5, 'eight')} end={L(6)} color={VIO} size={56}>8 surprises</Chip>
      <Chip x={X} y={420} start={wf(scene, 5, 'two')} end={L(6)} color={GRN} soft size={56}>2 partners each</Chip>
      <GridArc g={G2} from={[1, 6]} to={[2, 3]} start={wf(scene, 5, 'two')} end={L(6)} color={GRN} bend={-60} both={false} />
      <GridArc g={G2} from={[1, 6]} to={[3, 2]} start={wf(scene, 5, 'two', 0, 10)} end={L(6)} color={GRN} bend={-80} both={false} />
      <EqSplit x={X} y={540} size={76} end={L(6)} parts={[[T`4 \times 2 =`, wf(scene, 5, "aren't")], [T`8`, wf(scene, 5, "aren't", 0, 12)]]} lastColor={OK} />
      {/* L7 three-cell */}
      <Chip x={X} y={200} start={wf(scene, 6, 'sixteen')} end={L(7)} color={AMB} soft size={56}>16: 3 cells</Chip>
      <Chip x={X} y={310} start={wf(scene, 6, 'four')} end={L(7)} color={VIO} size={56}>4 surprises</Chip>
      <Chip x={X} y={420} start={wf(scene, 6, 'eight')} end={L(7)} color={AMB} soft size={60}>2 × 8</Chip>
      <Chip x={X + 300} y={420} start={wf(scene, 6, 'two', 0, 0, 1)} end={L(7)} color={AMB} soft size={60}>8 × 2</Chip>
      <Chip x={X + 600} y={420} start={wf(scene, 6, 'four', 0, 0, 2)} end={L(7)} color={AMB} soft size={60}>4 × 4</Chip>
      <GridArc g={G2} from={[2, 8]} to={[4, 4]} start={wf(scene, 6, 'each')} end={L(7)} color={AMB} bend={55} />
      <GridArc g={G2} from={[8, 2]} to={[4, 4]} start={wf(scene, 6, 'each', 0, 12)} end={L(7)} color={AMB} bend={55} />
      <Label x={X} y={530} center={false} size={56} weight={800} color={C.muted} start={wf(scene, 6, 'both')} end={L(7)}>↔ both ways</Label>
      {/* L8 add up */}
      <EqSplit x={X} y={230} size={80} parts={[[T`5 \times 8`, wf(scene, 7, 'eight')], [T`+ 4 \times 4`, wf(scene, 7, 'four', 0, 0, 1)], [T`= 56`, wf(scene, 7, 'fifty-six')]]} end={L(8)} />
      <EqSplit x={X} y={380} size={80} parts={[[T`153`, wf(scene, 7, 'hundred')], [T`+ 56`, wf(scene, 7, 'fifty-six', 0, 0, 1)], [T`= 209`, wf(scene, 7, 'hundred', 0, 0, 1)]]} end={L(8)} lastColor={OK} />
      {/* L9 */}
      <Chip x={X} y={300} start={wf(scene, 8, 'second')} color={VIO} soft size={60}>second count = check</Chip>
    </>
  );
};

// ---------- traps ----------
const GRIDT = { n: 9, cell: 56, x: 1180, y: 225 };
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const tFill: CellFn<string> = (a, c, f) => {
    const p = a * c;
    if (f >= L(2) && f < L(3)) {
      if (p === 6 && f >= wf(scene, 2, 'six')) return GCOL[4];
      if (p === 25 && f >= wf(scene, 2, 'twenty-five')) return GCOL[1];
      return undefined;
    }
    if (f >= L(3) && f < L(4)) {
      if (p === 12 && f >= wf(scene, 3, 'twelve')) return GCOL[4];
      if (p === 18 && f >= wf(scene, 3, 'eighteen')) return GCOL[4];
      if (p === 24 && f >= wf(scene, 3, 'twenty-four')) return GCOL[4];
    }
    return undefined;
  };
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('81', 0, L(1))}
      {hdr('243', L(1), L(3))}
      {hdr('161', L(3), L(4))}
      {hdr('217', L(4), INF)}
      {/* 81 */}
      <Label x={150} y={330} center={false} size={56} weight={800} start={wf(scene, 0, 'added')} end={L(1)}>81 cells: added, not squared</Label>
      <Label x={150} y={440} center={false} size={56} weight={800} color={RED} start={wf(scene, 0, 'forgetting')} end={L(1)}><V>B</V>, <V>D</V> never chose</Label>
      {/* 243 */}
      <Chip x={150} y={320} start={wf(scene, 1, 'eighty-one')} end={L(3)} color={C.ink} soft size={52}>81 cells</Chip>
      <Chip x={150} y={420} start={wf(scene, 1, 'three')} end={L(3)} color={AMB} soft size={52}>3 matches each</Chip>
      <Strike x={140} y={458} w={440} start={wf(scene, 2, 'four')} end={L(3)} />
      <EqSplit x={150} y={520} size={70} end={L(2)} parts={[[T`81 \times 3`, wf(scene, 1, 'times')], [T`= 243`, wf(scene, 1, 'three', 0, 0, 1)]]} />
      <Chip x={150} y={620} start={wf(scene, 2, 'six')} end={L(3)} color={VIO} soft size={56}>6: 4 cells</Chip>
      <Chip x={620} y={620} start={wf(scene, 2, 'twenty-five')} end={L(3)} color={C.muted} soft size={56}>25: 1 cell</Chip>
      <Grid {...GRIDT} start={L(2)} end={L(4)} fill={tFill} hfont={28} letters={false} />
      {/* 161 */}
      {[['12', 'twelve', 150], ['18', 'eighteen', 330], ['24', 'twenty-four', 510]].map(([n, w, x]) => (
        <Chip key={n} x={Number(x)} y={320} start={wf(scene, 3, String(w))} end={L(4)} color={VIO} soft size={56}>{n}</Chip>
      ))}
      {[150, 330, 510].map((x) => <Strike key={x} x={x - 10} y={356} w={150} start={wf(scene, 3, 'which')} end={L(4)} />)}
      <Label x={150} y={450} center={false} size={56} weight={800} color={RED} start={wf(scene, 3, 'no')} end={L(4)}>no 1 × pair</Label>
      {/* 217 */}
      <Chip x={150} y={320} start={wf(scene, 4, 'eight')} color={RED} soft size={56}>8 surprises, counted twice</Chip>
      <Label x={150} y={440} center={false} size={52} weight={800} color={C.muted} start={wf(scene, 4, 'eight')}>209 + 8 = 217</Label>
      <Chip x={150} y={560} start={wf(scene, 5, 'eighty-one')} color={OK} soft size={56}>✓ 81 cells</Chip>
      <Label x={150} y={680} center={false} size={52} weight={800} color={C.muted} start={wf(scene, 5, 'nothing')}>nothing counted twice</Label>
    </>
  );
};

// ---------- variant ----------
const Die: React.FC<{ x: number; y: number; s: number; start: number }> = ({ x, y, s, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pip = s * 0.12;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: '#fff', border: `6px solid ${C.ink}`, transform: `scale(${Math.min(1.1, pop(f, start))}) rotate(-6deg)`, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr 1fr', padding: s * 0.14, justifyItems: 'center', alignItems: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.15)' }}>
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ width: pip, height: pip, borderRadius: '50%', background: C.ink }} />)}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={960} y={300} start={wf(scene, 0, 'same')} size={64} weight={900} color={C.muted}>Same puzzle</Label>
    <Eq x={960} y={400} center start={wf(scene, 0, 'puzzle')} tex={EQN} size={84} />
    <Label x={780} y={590} start={wf(scene, 0, 'one')} size={72} weight={900} color={VIO}>every digit 1 to 6</Label>
    <Die x={1260} y={540} s={170} start={wf(scene, 0, 'die')} />
    <Chip x={960} y={750} center start={wf(scene, 1, 'how')} color={GRN} size={60}>How many ordered pairs?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Eq x={60} y={320} start={0} tex={EQN} size={72} />
    <Die x={60} y={520} s={170} start={0} />
    <Label x={290} y={570} center={false} size={64} weight={900} color={VIO} start={0}>every digit 1 to 6</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const G6 = { n: 6, cell: 80, x: 70, y: 190 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const SX = 720;
  const gT = sq(scene, 1, 'one nine sixteen twenty-five thirty-six', 'cell');
  const greyP = [1, 9, 16, 25, 36];
  const aAt = wf(scene, 2, 'four');
  const pT = sq(scene, 2, 'six twelve', 'cells');
  const tealAt = wf(scene, 2, 'ten');
  const fill: CellFn<string> = (a, c, f) => {
    const p = a * c;
    const k = CNT6[p];
    if (k === 1) { const i = greyP.indexOf(p); return f >= gT[i] ? GCOL[1] : undefined; }
    if (k === 3) return f >= aAt ? GCOL[3] : undefined;
    if (k === 4) return f >= (p === 6 ? pT[0] : pT[1]) ? GCOL[4] : undefined;
    return f >= tealAt ? GCOL[2] : undefined;
  };
  const end = lineEnd(scene, 4);
  return (
    <>
      <Grid {...G6} start={wf(scene, 0, 'six')} fill={fill} font={36} hfont={30} />
      <EqSplit x={SX} y={250} size={84} end={L(3)} parts={[[T`${A_} \times ${C_}`, wf(scene, 0, 'c')], [T`= ${B_} \times ${D_}`, wf(scene, 0, 'd')]]} />
      <Label x={SX} y={400} center={false} size={56} weight={900} start={wf(scene, 0, 'six')} end={L(3)}>6 × 6 times table</Label>
      <EqSplit x={SX} y={480} size={64} end={L(3)} color={GTXT[1]} parts={[[W('1 cell:'), wf(scene, 1, 'cell')], ...greyP.map((p, i) => [T`${p}${i < 4 ? ',' : ''}`, gT[i]] as [string, number])]} />
      <Chip x={SX} y={590} start={wf(scene, 1, 'three', 0, 0, 1)} end={L(2)} color={C.muted} soft size={60}>3 × 3</Chip>
      <Chip x={SX + 300} y={590} start={wf(scene, 1, 'four', 0, 0, 1)} end={L(2)} color={C.muted} soft size={60}>4 × 4</Chip>
      <EqSplit x={SX} y={590} size={64} end={L(3)} color="#d98a00" parts={[[W('3 cells:'), wf(scene, 2, 'cells')], [T`4`, aAt]]} />
      <EqSplit x={SX} y={680} size={64} end={L(3)} color={VIO} parts={[[W('4 cells:'), wf(scene, 2, 'cells', 0, 0, 1)], [T`6,`, pT[0]], [T`12`, pT[1]]]} />
      <Chip x={SX + 420} y={585} start={tealAt} end={L(3)} color={GRN} soft size={56}>10 products</Chip>
      <Chip x={SX + 420} y={675} start={wf(scene, 2, 'two')} end={L(3)} color={GRN} soft size={56}>2 cells each</Chip>
      {[['5 × 1', 'five', 0, GTXT[1]], ['1 × 9', 'nine', 1, '#d98a00'], ['2 × 16', 'thirty-two', 2, VIO], ['10 × 4', 'forty', 3, GRN]].map(([t, w, i, c]) => (
        <Chip key={String(t)} x={SX + Number(i) * 290} y={420} start={wf(scene, 3, String(w))} color={String(c)} soft size={52}>{t}</Chip>
      ))}
      <EqSplit x={SX} y={300} size={76} parts={[[col(1, 5), wf(scene, 3, 'five')], [T`+ ${col(3, 9)}`, wf(scene, 3, 'nine')], [T`+ ${col(4, 32)}`, wf(scene, 3, 'thirty-two')], [T`+ ${col(2, 40)}`, wf(scene, 3, 'forty')], [T`=`, wf(scene, 3, 'makes')], [<AnsBox key="b" at={L(4) + 4} text="86" size={76} />, wf(scene, 3, 'makes')]]} />
      <Confetti x={1560} y={700} start={end} seed={7} />
      <Badge x={1560} y={700} value="86" start={end} />
      <Chime start={end} />
    </>
  );
};
// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={260} y={200} w={1400} h={190} start={wf(scene, 0, 'cancel')} color={VIO} />
    <EqSplit x={960} y={245} center size={64} parts={[[W('Cancel what matches'), wf(scene, 0, 'cancel')], [W('→'), wf(scene, 0, 'matches')], [T`${A_} \times ${C_} = ${B_} \times ${D_}`, wf(scene, 0, 'matches', 0, 10)]]} />
    <Card x={260} y={450} w={1400} h={190} start={wf(scene, 0, 'three')} color={GRN} />
    <EqSplit x={960} y={495} center size={64} parts={[[W('3 cells'), wf(scene, 0, 'three')], [W('→'), wf(scene, 0, 'gives')], [T`3 \times 3`, wf(scene, 0, 'times')], [W('pairs'), wf(scene, 0, 'pairs')]]} />
    <SignOff start={at(scene, 1, 0.1)} text="Have fun flipping!" />
  </>
);
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-expand': Expand,
  'sol1-table': Table,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 12 × 63 over its backwards twin 21 × 36, a swap arrow on each number. No answer, no choices.
const ThumbRow: React.FC<{ y: number; a: [string, string]; b: [string, string]; arrows?: boolean }> = ({ y, a, b, arrows = false }) => {
  const s = 96;
  const num = (cx: number, t: [string, string]) => (
    <div style={{ position: 'absolute', left: cx - s - 4, top: y, display: 'flex', gap: 8 }}>
      {t.map((d, i) => <div key={i} style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: 20, background: NEU, border: '6px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: C.ink }}>{d}</div>)}
      {arrows && (
        <svg style={{ position: 'absolute', left: 0, top: -64 }} width={2 * s + 8} height={70} viewBox="0 0 208 70">
          <path d="M 30 62 Q 104 -14 178 62" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <polygon points="178,62 156,50 190,40" fill={VIO} />
          <polygon points="30,62 52,50 18,40" fill={VIO} />
        </svg>
      )}
    </div>
  );
  return (
    <>
      {num(150, a)}
      <div style={{ position: 'absolute', left: 272, top: y + 8, fontSize: 80, fontWeight: 900, color: C.muted }}>×</div>
      {num(430, b)}
    </>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Backwards,', <span key="u" style={{ color: RED }}>Same Answer?</span>]}>
    <div style={{ position: 'relative', width: 580, height: 560 }}>
      <ThumbRow y={70} a={['1', '2']} b={['6', '3']} />
      <div style={{ position: 'absolute', left: 245, top: 226, width: 100, height: 100, borderRadius: '50%', background: OK, color: '#fff', fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(33,196,93,0.4)' }}>=</div>
      <ThumbRow y={410} a={['2', '1']} b={['3', '6']} arrows />
    </div>
  </ThumbFrame>
);
export type { Scene };
void interpolate;
void clamp;
