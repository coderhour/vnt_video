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

export const SLUG = '2026-11-29-repdigit-product';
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
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WCACHE = new Map<string, [string, number][]>();
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  let v = WCACHE.get(key);
  if (!v) {
    v = [];
    for (const [w, f] of (WORDS as unknown as Words)[key]) for (const p of w.split('-')) v.push([p, f]);
    WCACHE.set(key, v);
  }
  return v;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

// ---------- tex helpers ----------
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ov = (s: string) => T`\overline{\textcolor{#7b61ff}{${s}}}`;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');
const D_ = vc('D');
const E_ = vc('E');
const AB = ov('AB');
const CD = ov('CD');
const DDD = ov('DDD');
const EEE = ov('EEE');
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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet, on a pale purple tile. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900, background: VT, borderRadius: 8, padding: '0 8px' }}>{children}</span>
);
/** The 37 bubble. */
const Bub: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <span style={{ display: 'inline-block', background: AMB, color: '#fff', borderRadius: 999, padding: '0 24px', fontWeight: 900, fontSize: size, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(245,159,10,0.4)' }}>37</span>
);

// ---------- the letter-tile equation ----------
const TW = 130, TH = 150, TF = 100, OPW = 84;
const OPS = ['×', '=', '≠'];
const isLetter = (t: string) => /^[A-Z?]$/.test(t);
const EQ = ['A', 'B', '×', 'C', '=', 'D', 'D', 'D'];
const EQ2 = ['A', 'B', '×', 'C', 'D', '=', 'E', 'E', 'E'];
const eqW = (tiles: string[], s: number) => tiles.reduce((a, t) => a + (OPS.includes(t) ? OPW * s : TW * s), 0) + (tiles.length - 1) * 10 * s;
type Ring = [string, number, number?];
const TileEq: React.FC<{ tiles?: string[]; cx: number; y: number; s?: number; start?: number; end?: number; rings?: Record<number, Ring>; shimmer?: boolean; q?: boolean }> = ({
  tiles = EQ, cx, y, s = 1, start = 0, end = INF, rings = {}, shimmer = false, q = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = eqW(tiles, s);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: TH * s, display: 'flex', gap: 10 * s, alignItems: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((t, i) => {
        if (OPS.includes(t)) return <div key={i} style={{ width: OPW * s, textAlign: 'center', fontSize: 90 * s, fontWeight: 900, color: C.ink, lineHeight: 1 }}>{t}</div>;
        const letter = isLetter(t);
        const r = rings[i];
        const on = !!r && f >= r[1] && (r[2] === undefined || f < r[2]);
        const glow = shimmer && letter ? 8 + 10 * Math.sin(f / 6 + i) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: TW * s, height: TH * s, boxSizing: 'border-box', borderRadius: 22 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: TF * s, fontWeight: 900,
            background: letter ? VT : NEU, color: letter ? VIO : C.ink, fontStyle: letter ? 'italic' : 'normal',
            border: `${Math.max(4, 6 * s)}px solid ${on ? r[0] : letter ? VIO : '#cfd4e2'}`, boxShadow: on ? `0 0 0 ${Math.max(4, 6 * s)}px ${r[0]}44` : letter ? `0 0 ${glow}px ${VIO}` : 'none' }}>
            {t}
            {q && letter && (
              <div style={{ position: 'absolute', right: -14, top: -20, width: 56, height: 56, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, fontStyle: 'normal', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.9 + 0.1 * Math.sin(f / 5 + i)})` }}>?</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five value chips (no letters: A, B, C, D are the puzzle's digits) ----------
const INFV = INF;
const mk = (on: number, children: React.ReactNode) => (on >= INFV ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In {mk(m1, <Tex tex={T`${AB} \times ${C_} = ${DDD}`} size={sz} />)}, each letter stands for a digit. {mk(m2, 'Different letters stand for different digits')}, and {mk(m3, <>no number starts with <Tex tex="0" size={sz} /></>)}. How many ways can digits be chosen for <V>A</V>, <V>B</V>, <V>C</V> and <V>D</V>?
    </div>
  );
};
const CHOICES = ['2', '3', '4', '5', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- digit chips ----------
const DR = 32;
const DigRow: React.FC<{ x: number; y: number; digits: number[]; starts: number[]; color: string; end?: number }> = ({ x, y, digits, starts, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {digits.map((d, i) => {
        if (f < starts[i]) return null;
        const p = pop(f, starts[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (2 * DR + 14), top: y, width: 2 * DR + 8, height: 2 * DR + 8, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)),
            background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

/** Pills with a colour that changes at given frames (the two-digit options of the variant). */
const Pills: React.FC<{ x: number; y: number; items: { label: string; start: number; marks: [number, string][] }[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        if (f < it.start) return null;
        let col = VIO;
        for (const [mf, mc] of it.marks) if (f >= mf) col = mc;
        const p = pop(f, it.start);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 140, top: y, transform: `scale(${Math.min(1, p)})`, opacity: ease(f, it.start, 6), background: '#fff', border: `5px solid ${col}`, color: col, borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900 }}>
            {it.label}
          </div>
        );
      })}
    </>
  );
};

/** An arrow that draws itself, can change colour and can break (a red cross in the middle). */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; recolor?: [number, string][]; breakAt?: number }> = ({ x1, y1, x2, y2, start, recolor = [], breakAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  let col = '#8d9ab3';
  for (const [rf, rc] of recolor) if (f >= rf) col = rc;
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  const ex = x1 + dx * p, ey = y1 + dy * p;
  const broke = f >= breakAt;
  const seg = (a: number, b: number) => `M ${x1 + dx * a} ${y1 + dy * a} L ${x1 + dx * b} ${y1 + dy * b}`;
  const mx = x1 + dx * 0.5, my = y1 + dy * 0.5;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={broke ? seg(0, Math.min(p, 0.4)) + (p > 0.6 ? seg(0.6, p) : '') : seg(0, p)} stroke={col} strokeWidth={10} strokeLinecap="round" fill="none" />
      {p > 0.97 && !broke && <polygon points={`${ex},${ey} ${ex - ux * 30 - uy * 16},${ey - uy * 30 + ux * 16} ${ex - ux * 30 + uy * 16},${ey - uy * 30 - ux * 16}`} fill={col} />}
      {broke && (
        <g transform={`translate(${mx} ${my}) scale(${pop(f, breakAt)})`}>
          <circle r={34} fill="#fff" />
          <path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <TileEq cx={960} y={270} s={1} shimmer q />
    <Chip x={960} y={560} center start={wf(scene, 0, 'how many ways')} color={VIO} size={72}>How many ways?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 3, 'two three four five six', 'the digits');
  return (
    <>
      <TileEq cx={960} y={270 - 160 * k} s={1 - 0.45 * k} />
      <QCard y={215} w={1800} sz={52} m1={wf(scene, 1, 'two digit number')} m2={wf(scene, 2, 'different letters')} m3={wf(scene, 2, 'no number starts')} />
      <ChoiceRow x={120} y={600} size={64} pulses={pulses} start={12} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const d = wf(scene, 0, 'd d d');
  const e = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={410} size={48} />
      <TileEq cx={500} y={570} s={0.7} rings={{ 5: [AMB, d, e], 6: [AMB, d, e], 7: [AMB, d, e] }} />
      <Label x={980} y={495} center={false} size={56} color={GRN} start={d}>What we know</Label>
      <EqSplit x={980} y={575} size={66} parts={[[T`${DDD} =`, d], [W('three matching digits'), wf(scene, 0, 'three matching digits')]]} />
      <Chip x={980} y={700} start={wf(scene, 0, 'one hundred eleven')} color={GRN} soft size={56}>111</Chip>
      <Chip x={1230} y={700} start={wf(scene, 0, 'nine hundred ninety nine')} color={GRN} soft size={56}>999</Chip>
      <TileEq tiles={['A', '≠', 'B', '≠', 'C', '≠', 'D']} cx={350} y={730} s={0.55} start={wf(scene, 1, 'a b c and d')} />
      <Label x={600} y={737} center={false} size={52} color={VIO} start={wf(scene, 1, 'four different digits')}>all different</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: find the thirty-seven ----------
const Factor: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const L4 = at(scene, 3);
  const bx = 1330, by = 270;
  const abx = 1150, cx = 1620, ty = 530;
  const cant = wf(scene, 4, "can't fit");
  const ab5 = wf(scene, 4, 'so a b');
  return (
    <>
      <TileEq cx={960} y={110} s={0.55} rings={{ 5: [AMB, 6, L2], 6: [AMB, 6, L2], 7: [AMB, 6, L2] }} />
      {/* L1 */}
      <Label x={100} y={250} center={false} size={64} color={C.ink} start={4} end={L2}>Look inside <V>DDD</V></Label>
      {/* L2 */}
      <EqSplit x={100} y={250} parts={[[T`${DDD} = ${D_} \times`, wf(scene, 1, 'three matching digits')], [T`111`, wf(scene, 1, 'one hundred eleven')]]} />
      <EqSplit x={100} y={350} parts={[[T`222 =`, wf(scene, 1, 'two hundred twenty two')], [T`2 \times`, wf(scene, 1, 'is two times', 1)], [T`111`, wf(scene, 1, 'one hundred eleven', 0, 0, 1)]]} />
      {/* L3 */}
      <EqSplit x={100} y={470} parts={[[T`111 =`, wf(scene, 2, 'one hundred eleven')], [T`3 \times`, wf(scene, 2, 'is three times', 1)], [<Bub key="b" />, wf(scene, 2, 'thirty seven')]]} />
      <EqSplit x={100} y={580} parts={[[T`${DDD} = 3 \times`, wf(scene, 2, 'so d d d')], [<Bub key="b" />, wf(scene, 2, 'thirty seven', 0, 0, 1)], [T`\times ${D_}`, wf(scene, 2, 'times d')]]} />
      {/* L4: the 37 and two arrows */}
      <Chip x={bx - 70} y={by - 62} start={L4} color={AMB} size={84}>37</Chip>
      <Chip x={bx + 110} y={by - 40} start={wf(scene, 3, 'is prime')} color={AMB} soft size={52}>37 is prime</Chip>
      <TileEq tiles={['A', 'B']} cx={abx} y={ty} s={0.7} start={L4 + 4} />
      <TileEq tiles={['C']} cx={cx} y={ty} s={0.7} start={L4 + 4} />
      <Arrow x1={bx - 20} y1={by + 66} x2={abx + 20} y2={ty - 8} start={wf(scene, 3, 'land inside')} recolor={[[ab5, OK]]} />
      <Arrow x1={bx + 20} y1={by + 66} x2={cx - 10} y2={ty - 8} start={wf(scene, 3, 'land inside')} recolor={[[cant, RED]]} breakAt={cant} />
      {/* L5 */}
      <Label x={cx} y={645} size={64} color={RED} start={wf(scene, 4, 'at most nine')}>≤ 9</Label>
      <Chip x={1380} y={725} center start={wf(scene, 4, 'multiple')} color={OK} soft size={52}><Tex tex={T`${AB} \text{ is a multiple of } 37`} size={52} color={OK} /></Chip>
    </>
  );
};

const AbOptions: SceneComponent = ({ scene }) => {
  const t74 = wf(scene, 1, 'seventy four');
  return (
    <>
      <TileEq cx={960} y={110} s={0.55} />
      <EqSplit x={100} y={250} parts={[[T`1 \times 37 = 37`, wf(scene, 0, 'of thirty seven', 1)]]} />
      <EqSplit x={100} y={350} parts={[[T`2 \times 37 =`, wf(scene, 0, 'two times thirty seven')], [T`74`, wf(scene, 0, 'seventy four')]]} />
      <EqSplit x={100} y={450} parts={[[T`3 \times 37 =`, wf(scene, 0, 'three times is')], [T`111`, wf(scene, 0, 'one hundred eleven')]]} />
      <Label x={680} y={462} center={false} size={52} color={RED} start={wf(scene, 0, 'too big')}>3 digits, too big</Label>
      <Card x={1030} y={290} w={400} h={140} start={wf(scene, 1, 'thirty seven')} color={GRN} />
      <EqSplit x={1230} y={310} center parts={[[T`${AB} = 37`, wf(scene, 1, 'thirty seven')]]} size={64} />
      <Card x={1470} y={290} w={400} h={140} start={t74} color={GRN} />
      <EqSplit x={1670} y={310} center parts={[[T`${AB} = 74`, t74]]} size={64} />
    </>
  );
};

const List: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L5 = at(scene, 4);
  const XL = 100, XR = 1000;
  const cl = sq(scene, 0, 'three six nine', 'three times d');
  const cr = sq(scene, 2, 'three six nine', 'again c is');
  const rl = (i: number, k: number) => 600 + k * 80 + 0 * i;
  return (
    <>
      <TileEq cx={960} y={110} s={0.55} />
      {/* left: AB = 37 */}
      <EqSplit x={XL} y={240} size={64} parts={[[T`${AB} = 37`, wf(scene, 0, 'with thirty seven')]]} lastColor={GRN} />
      <EqSplit x={XL} y={330} end={L5} size={56} parts={[[T`37 \times ${C_} =`, wf(scene, 0, 'thirty seven times c')], [T`3 \times 37 \times ${D_}`, wf(scene, 0, 'three times thirty seven')]]} />
      <EqSplit x={XL} y={420} end={L5} size={56} parts={[[T`${C_} =`, wf(scene, 0, 'so c is')], [T`3 \times ${D_}`, wf(scene, 0, 'three times d')]]} />
      <DigRow x={XL} y={510} digits={[3, 6, 9]} starts={cl} color={GRN} end={L5} />
      <EqSplit x={XL} y={rl(0, 0)} size={56} parts={[[T`37 \times 3 =`, wf(scene, 1, 'thirty seven times three')], [T`111`, wf(scene, 1, 'one hundred eleven')]]} />
      <EqSplit x={XL} y={rl(0, 1)} size={56} parts={[[T`37 \times 6 =`, wf(scene, 1, 'times six')], [T`222`, wf(scene, 1, 'two hundred twenty two')]]} />
      <EqSplit x={XL} y={rl(0, 2)} size={56} parts={[[T`37 \times 9 =`, wf(scene, 1, 'times nine')], [T`333`, wf(scene, 1, 'three hundred thirty three')]]} />
      {/* right: AB = 74 */}
      <EqSplit x={XR} y={240} size={64} parts={[[T`${AB} = 74`, wf(scene, 2, 'seventy four is')]]} lastColor={VIO} />
      <EqSplit x={XR} y={330} end={L5} size={56} parts={[[T`74 =`, wf(scene, 2, 'seventy four is')], [T`2 \times 37`, wf(scene, 2, 'two times thirty seven')]]} />
      <EqSplit x={XR} y={420} end={L5} size={56} parts={[[T`2 \times ${C_} =`, wf(scene, 2, 'two times c')], [T`3 \times ${D_}`, wf(scene, 2, 'three times d')]]} />
      <DigRow x={XR} y={510} digits={[3, 6, 9]} starts={cr} color={VIO} end={L5} />
      <EqSplit x={XR} y={rl(1, 0)} size={56} parts={[[T`74 \times 3 =`, wf(scene, 3, 'seventy four times three')], [T`222`, wf(scene, 3, 'two hundred twenty two')]]} />
      <EqSplit x={XR} y={rl(1, 1)} size={56} parts={[[T`74 \times 6 =`, wf(scene, 3, 'times six')], [T`444`, wf(scene, 3, 'four hundred forty four')]]} />
      <EqSplit x={XR} y={rl(1, 2)} size={56} parts={[[T`74 \times 9 =`, wf(scene, 3, 'times nine')], [T`666`, wf(scene, 3, 'six hundred sixty six')]]} />
      {/* L5 */}
      <Chip x={960} y={380} center start={wf(scene, 4, 'six equations')} color={GRN} size={72}>6 equations</Chip>
      <Chip x={960} y={500} center start={wf(scene, 4, 'different digits')} color={RED} soft size={60}>different digits?</Chip>
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const CXL = 480, CXR = 1440;
  const S = 0.55;
  const RY = [330, 440, 550];
  const rowsL = [['3', '7', '×', '3', '=', '1', '1', '1'], ['3', '7', '×', '6', '=', '2', '2', '2'], ['3', '7', '×', '9', '=', '3', '3', '3']];
  const rowsR = [['7', '4', '×', '3', '=', '2', '2', '2'], ['7', '4', '×', '6', '=', '4', '4', '4'], ['7', '4', '×', '9', '=', '6', '6', '6']];
  const o = (i: number) => wf(scene, i, 'out');
  const sv = sq(scene, 3, 'six three nine', 'survivors');
  const w = eqW(EQ, S);
  return (
    <>
      <TileEq cx={CXL} y={225} s={S} />
      <TileEq cx={CXR} y={225} s={S} />
      {/* survivor frames (behind the rows) */}
      <Card x={CXL - w / 2 - 20} y={RY[1] - 14} w={w + 40} h={TH * S + 28} start={sv[0]} color={OK} />
      <Card x={CXR - w / 2 - 20} y={RY[0] - 14} w={w + 40} h={TH * S + 28} start={sv[1]} color={OK} />
      <Card x={CXR - w / 2 - 20} y={RY[2] - 14} w={w + 40} h={TH * S + 28} start={sv[2]} color={OK} />
      {rowsL.map((t, k) => (
        <TileEq key={`l${k}`} tiles={t} cx={CXL} y={RY[k]} s={S}
          rings={k === 0 ? { 3: [RED, wf(scene, 0, 'c is three')], 0: [RED, wf(scene, 0, 'so is a')] } : k === 2 ? { 5: [RED, wf(scene, 1, 'd is three')], 0: [RED, wf(scene, 1, 'the same as a')] } : {}} />
      ))}
      {rowsR.map((t, k) => (
        <TileEq key={`r${k}`} tiles={t} cx={CXR} y={RY[k]} s={S}
          rings={k === 1 ? { 5: [RED, wf(scene, 2, 'd is four')], 1: [RED, wf(scene, 2, 'the same as b')] } : {}} />
      ))}
      <Strike x={CXL - w / 2 - 10} y={RY[0] + 36} w={w + 20} start={o(0)} />
      <Label x={30} y={RY[0] + 14} center={false} size={56} color={RED} start={o(0)}>Out!</Label>
      <Strike x={CXL - w / 2 - 10} y={RY[2] + 36} w={w + 20} start={o(1)} />
      <Label x={30} y={RY[2] + 14} center={false} size={56} color={RED} start={o(1)}>Out!</Label>
      <Strike x={CXR - w / 2 - 10} y={RY[1] + 36} w={w + 20} start={o(2)} />
      <Label x={1745} y={RY[1] + 14} center={false} size={56} color={RED} start={o(2)}>Out!</Label>
      <ChoiceRow x={650} y={690} size={56} greenAt={end} />
      <Confetti x={960} y={480} start={end} seed={4} />
      <Badge x={960} y={480} value="3" sub="ways" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: work backwards ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 5);
  const X0 = 100, CW = 570, CH = 156;
  const cellX = (k: number) => X0 + (k % 3) * 590;
  const cellY = (k: number) => 215 + Math.floor(k / 3) * 166;
  const nums = ['one hundred eleven', 'two hundred twenty two', 'three hundred thirty three', 'four hundred forty four', 'five hundred fifty five', 'six hundred sixty six', 'seven hundred seventy seven', 'eight hundred eighty eight', 'nine hundred ninety nine'];
  const lines = [1, 1, 2, 2, 3, 2, 3, 3, 3];
  const said = nums.map((p, k) => wf(scene, lines[k], p));
  const nine = wf(scene, 0, 'nine different numbers');
  const nop = wf(scene, 3, "can't be a");
  const f = useCurrentFrame();
  const sv = wf(scene, 4, 'survive');
  const cr = wf(scene, 4, 'cross out');
  // factor items: [cell k, centre x offset, tex, spoken frame, clash?]
  const fac: [number, number, string, number, boolean][] = [
    [0, 285, T`37 \times 3`, wf(scene, 1, 'thirty seven times three'), true],
    [1, 170, T`37 \times 6`, wf(scene, 1, 'thirty seven times six'), false],
    [1, 400, T`74 \times 3`, wf(scene, 1, 'seventy four times three'), false],
    [2, 285, T`37 \times 9`, wf(scene, 2, 'thirty seven times nine'), true],
    [3, 285, T`74 \times 6`, wf(scene, 2, 'seventy four times six'), true],
    [5, 285, T`74 \times 9`, wf(scene, 2, 'seventy four times nine'), false],
  ];
  return (
    <>
      <TileEq cx={960} y={110} s={0.55} />
      {nums.map((n, k) => {
        const lit = f >= said[k];
        const dead = k === 4 || k >= 6;
        const grey = dead && f >= nop;
        return (
          <div key={k} style={{ position: 'absolute', left: cellX(k), top: cellY(k), width: CW, height: CH, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${grey ? '#cfd4e2' : lit ? VIO : '#dfe3ee'}`, opacity: ease(f, nine + k * 2, 8) * (lit ? 1 : 0.45), boxShadow: lit ? '0 4px 14px rgba(30,40,80,0.08)' : 'none' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 6, textAlign: 'center', fontSize: 60, fontWeight: 900, color: grey ? C.muted : C.ink, lineHeight: 1.2 }}>{n.slice(0, 0) + String((k + 1) * 111)}</div>
            {grey && <div style={{ position: 'absolute', left: 0, right: 0, top: 84, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, nop, 10) }}>not AB × C</div>}
          </div>
        );
      })}
      {fac.map(([k, dx, tex, sf, clash], i) => {
        const col = f >= sv ? (clash ? RED : OK) : C.ink;
        const x = cellX(k) + dx - 110;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: cellY(k) + 82, width: 220, textAlign: 'center', opacity: ease(f, sf, 8) }}><Tex tex={tex} size={56} color={col} /></div>
            {clash && <Strike x={x + 25} y={cellY(k) + 108} w={170} start={cr} />}
          </div>
        );
      })}
      <Chip x={960} y={735} center start={sv} end={L6} color={OK} size={56}>3 survive</Chip>
      <Chip x={960} y={735} center start={wf(scene, 5, 'only be a handful')} color={VIO} soft size={52}>The answer side can only be a few numbers (here 9)</Chip>
    </>
  );
};

// ---------- traps ----------
const TCX = [60, 520, 980, 1440];
const TY = 230, TWD = 440, THT = 610;
const TrapCard: React.FC<{ k: number; value: string; start: number; dimAt?: number; strikeAt?: number; children?: React.ReactNode }> = ({ k, value, start, dimAt = INF, strikeAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const o = ease(f, start, 10) * (1 - 0.62 * ease(f, dimAt, 10));
  const x = TCX[k];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Card x={x} y={TY} w={TWD} h={THT} start={0} color={RED} />
      <div style={{ position: 'absolute', left: x + 30, top: TY + 14, background: C.card, border: `5px solid ${RED}`, borderRadius: 18, padding: '0 30px', fontSize: 72, fontWeight: 900, lineHeight: 1.2, color: RED }}>{value}</div>
      <Strike x={x + 14} y={TY + 62} w={140} start={strikeAt} />
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const rows = [T`37 \times 3 = 111`, T`37 \times 6 = 222`, T`37 \times 9 = 333`, T`74 \times 3 = 222`, T`74 \times 6 = 444`, T`74 \times 9 = 666`];
  const rs = wf(scene, 0, 'all six');
  const clash = wf(scene, 1, 'three of them');
  const ry = (k: number) => 350 + k * 62;
  const x0 = TCX[0] + 30;
  const x2 = TCX[1] + 30, x3 = TCX[2] + 30, x4 = TCX[3] + 30;
  return (
    <>
      <TrapCard k={0} value="6" start={4} dimAt={L3}>
        {rows.map((r, k) => {
          const bad = k === 0 || k === 2 || k === 4;
          return <EqSplit key={k} x={x0} y={ry(k)} size={56} color={bad && f >= clash ? RED : C.ink} parts={[[r, rs + k * 4]]} />;
        })}
        <FlashRows start={clash} ys={[ry(0), ry(2), ry(4)]} x={x0 - 12} />
        <Label x={x0} y={745} center={false} size={48} color={VIO} start={wf(scene, 0, 'may share')}>repeats allowed?</Label>
      </TrapCard>
      <TrapCard k={1} value="5" start={L3 + 4} dimAt={L4}>
        <EqSplit x={x2} y={350} size={56} parts={[[T`37 \times 9 = 333`, wf(scene, 2, 'three hundred thirty three')]]} color={AMB} />
        <EqSplit x={x2} y={412} size={56} parts={[[T`74 \times 6 = 444`, wf(scene, 2, 'four hundred forty four')]]} color={AMB} />
        <Label x={x2} y={505} center={false} size={52} color={AMB} start={wf(scene, 2, 'check d')}>D not checked</Label>
      </TrapCard>
      <TrapCard k={2} value="4" start={L4 + 4} dimAt={L5}>
        <EqSplit x={x3} y={350} size={56} parts={[[T`37 \times 3 = 111`, wf(scene, 3, 'one hundred eleven')]]} color={AMB} />
        <Label x={x3} y={440} center={false} size={52} color={AMB} start={wf(scene, 3, 'forgot c')}>C not checked</Label>
        <EqSplit x={x3} y={530} size={56} parts={[[T`${C_} = ${A_} = 3`, wf(scene, 3, 'both three')]]} />
      </TrapCard>
      <TrapCard k={3} value="2" start={L5 + 4} strikeAt={wf(scene, 5, 'not products')}>
        <Chip x={x4} y={350} start={wf(scene, 4, 'two hundred twenty two')} end={L6} color={VIO} soft size={56}>222</Chip>
        <Chip x={x4 + 190} y={350} start={wf(scene, 4, 'six hundred sixty six')} end={L6} color={VIO} soft size={56}>666</Chip>
        <EqSplit x={x4} y={370} size={56} parts={[[T`37 \times 6 = 222`, wf(scene, 5, 'two equations')]]} />
        <EqSplit x={x4} y={440} size={56} parts={[[T`74 \times 3 = 222`, wf(scene, 5, 'two equations', 0, 12)]]} />
        <Label x={x4} y={530} center={false} size={52} color={OK} start={wf(scene, 5, 'different digits')}>different digits</Label>
      </TrapCard>
    </>
  );
};
const FlashRows: React.FC<{ start: number; ys: number[]; x: number }> = ({ start, ys, x }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a = 0.5 + 0.5 * Math.sin((f - start) / 4);
  return (
    <>
      {ys.map((y, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y - 6, width: 420, height: 70, borderRadius: 16, border: `4px solid ${RED}`, background: 'rgba(239,67,67,0.10)', opacity: 0.4 + 0.6 * a * ease(f, start, 6) }} />
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <TileEq tiles={EQ2} cx={960} y={290} s={0.9} />
    <Chip x={960} y={540} center start={wf(scene, 0, 'five different digits')} color={VIO} soft size={64}>5 different digits</Chip>
    <Chip x={600} y={670} center start={wf(scene, 1, 'smaller')} color={VIO} soft size={64}><Tex tex={T`${AB} < ${CD}`} size={64} /></Chip>
    <Chip x={1320} y={670} center start={wf(scene, 1, 'how many ways')} color={VIO} size={64}>How many ways?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <TileEq tiles={EQ2} cx={640} y={320} s={0.7} />
    <Chip x={640} y={520} center start={0} color={VIO} soft size={56}>5 different digits</Chip>
    <Chip x={640} y={630} center start={0} color={VIO} soft size={56}><Tex tex={T`${AB} < ${CD}`} size={56} /></Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const a1 = sq(scene, 0, 'a b c d', 'goes into');
  const brk = w(1, 'under thirty seven');
  const big = w(1, 'the bigger one');
  const pl = sq(scene, 2, 'twelve fifteen eighteen one four seven', 'c d is thirty seven');
  const pv = ['12', '15', '18', '21', '24', '27'];
  const t15 = w(3, 'fifteen makes');
  const t21 = w(3, 'twenty one');
  const t27 = w(3, 'twenty seven');
  const wk = w(3, 'work');
  const marks: [number, string][][] = [
    [[wk - 20, OK]], // 12
    [[w(3, 'fifteen makes'), RED]], // 15
    [[wk - 12, OK]], // 18
    [[w(3, 'twenty one'), RED]], // 21
    [[wk - 4, OK]], // 24
    [[t27, RED]], // 27
  ];
  const S = 0.55;
  const bx = 1300, by = 290;
  const abx = 1080, cdx = 1560, ty = 520;
  return (
    <>
      <TileEq tiles={EQ2} cx={960} y={110} s={S} />
      <Win from={0} to={L3}>
        <EqSplit x={100} y={250} size={60} parts={[[T`${EEE} =`, w(0, 'e e e is')], [T`3 \times`, w(0, 'is three times', 1)], [<Bub key="b" />, w(0, 'thirty seven')], [T`\times ${E_}`, w(0, 'times e')]]} />
        <Chip x={bx - 70} y={by - 62} start={w(0, 'thirty seven')} color={AMB} size={84}>37</Chip>
        <TileEq tiles={['A', 'B']} cx={abx} y={ty} s={0.7} start={a1[0] - 6} />
        <TileEq tiles={['C', 'D']} cx={cdx} y={ty} s={0.7} start={a1[2] - 6} />
        <Arrow x1={bx - 20} y1={by + 66} x2={abx + 20} y2={ty - 8} start={a1[0]} recolor={[[big, '#8d9ab3']]} breakAt={brk} />
        <Arrow x1={bx + 20} y1={by + 66} x2={cdx - 20} y2={ty - 8} start={a1[2]} recolor={[[big, OK]]} />
        <EqSplit x={100} y={400} size={60} parts={[[T`\text{other} \le 3 \times 9 =`, w(1, 'three times nine')], [T`27 <`, w(1, 'twenty seven')], [T`37`, w(1, 'under thirty seven', 1)]]} />
        <Label x={cdx} y={650} size={52} color={OK} start={big}>bigger one</Label>
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={100} y={240} size={60} parts={[[T`${CD} = 37`, w(2, 'c d is thirty seven')]]} lastColor={GRN} />
        <EqSplit x={100} y={320} size={60} parts={[[T`${AB} = 3 \times ${E_}`, w(2, 'a b is three times')]]} />
        <Pills x={100} y={420} items={pv.map((label, k) => ({ label, start: pl[k], marks: marks[k] }))} />
        <TileEq tiles={['1', '5', '×', '3', '7']} cx={100 + eqW(['1', '5', '×', '3', '7'], S) / 2} y={540} s={S} start={t15} rings={{ 1: [RED, w(3, 'repeated five')] }} />
        <EqSplit x={100 + eqW(['1', '5', '×', '3', '7'], S) + 20} y={550} size={60} parts={[[T`= 55\textcolor{#ef4343}{5}`, w(3, 'five hundred fifty five')]]} />
        <TileEq tiles={['2', '1', '×', '3', '7']} cx={100 + eqW(['2', '1', '×', '3', '7'], S) / 2} y={640} s={S} start={t21} rings={{ 4: [RED, w(3, 'repeat the seven')] }} />
        <Label x={100 + eqW(['2', '1', '×', '3', '7'], S) + 30} y={655} center={false} size={50} color={RED} start={w(3, 'repeat the seven')}>7 repeats</Label>
        <TileEq tiles={['2', '7', '×', '3', '7']} cx={100 + eqW(['2', '7', '×', '3', '7'], S) / 2} y={740} s={S} start={t27} rings={{ 1: [RED, w(3, 'repeat the seven')], 4: [RED, w(3, 'repeat the seven')] }} />
        <Label x={100 + eqW(['2', '7', '×', '3', '7'], S) + 30} y={755} center={false} size={50} color={RED} start={t27 + 6}>7 repeats</Label>
        {/* CD = 74 */}
        <EqSplit x={1000} y={240} size={60} parts={[[T`${CD} = 74`, w(4, 'c d is seventy four')]]} lastColor={VIO} />
        <EqSplit x={1000} y={320} size={60} parts={[[T`${AB} = \dfrac{3 \times ${E_}}{2}`, w(4, 'a b is half')]]} />
        <EqSplit x={1000} y={470} size={60} parts={[[T`12 \times 74 =`, w(4, 'twelve times seventy four')], [T`888`, w(4, 'eight hundred eighty eight')]]} lastColor={OK} />
        <EqSplit x={1000} y={620} size={80} parts={[[T`3 +`, w(5, 'three plus one')], [T`1`, w(5, 'plus one', 1)]]} />
        <Confetti x={1560} y={720} start={end} seed={9} />
        <Badge x={1560} y={740} value="4" sub="ways" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={160} y={230} w={1600} h={170} start={wf(scene, 0, 'the big idea')} end={L2} color={GRN} />
      <EqSplit x={960} y={270} center end={L2} size={72} parts={[[T`${DDD} = ${D_} \times`, wf(scene, 0, 'three matching digits')], [T`111`, wf(scene, 0, 'one hundred eleven')], [T`= ${D_} \times 3 \times 37`, wf(scene, 0, 'three times thirty seven')]]} />
      <Chip x={960} y={300} center start={wf(scene, 1, 'find where')} end={L3 + 400} color={GRN} size={62}>Find where the big prime goes</Chip>
      <Chip x={960} y={430} center start={wf(scene, 1, 'list the')} end={L3 + 400} color={VIO} soft size={62}>List the few options</Chip>
      <Chip x={960} y={560} center start={wf(scene, 1, 'check the')} end={L3 + 400} color={AMB} soft size={62}>Check different digits last</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy multiplying!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-factor': Factor,
  'sol1-ab': AbOptions,
  'sol1-list': List,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the tile equation with "?" marks. No answer, no choices.
const ThumbTile: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ position: 'relative', width: 120, height: 150, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, fontStyle: 'italic', background: VT, color: VIO, border: `7px solid ${VIO}` }}>
    {t}
    <div style={{ position: 'absolute', right: -16, top: -24, width: 60, height: 60, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, fontStyle: 'normal', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
  </div>
);
const ThumbOp: React.FC<{ t: string }> = ({ t }) => <div style={{ fontSize: 100, fontWeight: 900, color: C.ink, width: 80, textAlign: 'center', lineHeight: 1 }}>{t}</div>;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Crack', <span key="u" style={{ color: RED }}>the Code?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ThumbTile t="A" /><ThumbTile t="B" /><ThumbOp t="×" /><ThumbTile t="C" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ThumbOp t="=" /><ThumbTile t="D" /><ThumbTile t="D" /><ThumbTile t="D" />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
