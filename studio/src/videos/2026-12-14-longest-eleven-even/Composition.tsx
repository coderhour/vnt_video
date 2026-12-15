import { Audio, Sequence, interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-longest-eleven-even';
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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

/** Frame of the nth spoken `w` (hyphenated words are one token, e.g. 'thirty-six') in line i, scene-relative. */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [t, fr] of ws) {
    if (t === w && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" (#${nth}) not in line ${i} of ${s.id}`);
};

const SH = T`\textcolor{#7b61ff}{\text{short}}`;
const MD = T`\textcolor{#0cc281}{\text{middle}}`;
const QM = T`\textcolor{#f59f0a}{?}`;
const GREY = '#7d8498';

// ---------- the hero triangle (off-scale on purpose) ----------
const Tri: React.FC<{ cx: number; cy: number; s: number; base?: string; flat?: number; red?: number; qFrom?: number; fs?: number; noQ?: boolean }> = ({
  cx, cy, s, base = '11', flat = 0, red = 0, qFrom = 0, fs = 56, noQ = false,
}) => {
  const f = useCurrentFrame();
  const P = (x: number, y: number): [number, number] => [cx + s * (x - 960), cy + s * (y - 530)];
  const BL = P(520, 700), BR = P(1400, 700), AP = P(760, 360 + flat * 340);
  const md = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const mL = md(BL, AP), mR = md(AP, BR), mB = md(BL, BR);
  const q = (c: string, m: number[], nx: number, ny: number) => (
    <div style={{ position: 'absolute', left: m[0] + nx * 50 - 60, top: m[1] + ny * 50 - fs * 0.62, width: 120, textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: 1.2, color: c, opacity: (1 - flat) * ease(f, qFrom, 8) }}>?</div>
  );
  const pts = `${BL.join(',')} ${BR.join(',')} ${AP.join(',')}`;
  const sw = Math.max(8, 12 * s);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points={pts} fill="rgba(12,194,129,0.07)" stroke="none" />
        <line x1={BL[0]} y1={BL[1]} x2={AP[0]} y2={AP[1]} stroke={VIO} strokeWidth={sw} strokeLinecap="round" />
        <line x1={AP[0]} y1={AP[1]} x2={BR[0]} y2={BR[1]} stroke={GRN} strokeWidth={sw} strokeLinecap="round" />
        <line x1={BL[0]} y1={BL[1]} x2={BR[0]} y2={BR[1]} stroke="#333" strokeWidth={sw} strokeLinecap="round" />
        {red > 0 && <polygon points={pts} fill={`rgba(239,67,67,${0.25 * red})`} stroke={RED} strokeOpacity={red} strokeWidth={sw + 2} strokeLinejoin="round" />}
      </svg>
      <div style={{ position: 'absolute', left: mB[0] - 80, top: mB[1] + 12, width: 160, textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: 1.2, color: '#333' }}>{base}</div>
      {!noQ && q(VIO, mL, -0.817, -0.576)}
      {!noQ && q(GRN, mR, 0.469, -0.883)}
    </>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A triangle has whole-number side lengths. Its {mk(m1, 'longest side is 11')}, and its {mk(m2, 'perimeter is even')}. {mk(m3, 'The other sides may also be 11.')} How many such triangles are there? (Triangles with the same three side lengths count as one.)
    </div>
  );
};
const CHOICES = ['12', '15', '18', '21', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; glow?: Record<number, [number, number]> }> = ({ x, y, size, pulses = [], greenAt = INF, glow = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const g = glow[i] ? ease(f, glow[i][0], 8) * (1 - ease(f, glow[i][1] - 8, 8)) : 0;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : g > 0.05 ? 'rgba(239,67,67,0.15)' : C.card, color: green ? '#fff' : g > 0.05 ? RED : C.ink, border: `4px solid ${green ? OK : g > 0.05 ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: g > 0.05 ? '0 0 26px rgba(239,67,67,0.55)' : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * Math.max(p, g)) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : g > 0.05 ? RED : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the staircase grid (short side across, middle side down) ----------
type Cell = { a: number; b: number; tl: [number, string][]; txt?: string; tc?: string; dashed?: boolean; end?: number };
type Head = { from: number; to?: number; text: (a: number) => string; color: (a: number) => string };
type Cnt = { b: number; txt: string; at: number; end?: number; color?: string };
const Grid: React.FC<{ x0: number; y0: number; pw: number; ph: number; cols: number; rows: number[]; cells: Cell[]; heads?: Head[]; rowLab?: number; cnts?: Cnt[]; fs?: number }> = ({
  x0, y0, pw, ph, cols, rows, cells, heads = [], rowLab = 0, cnts = [], fs = 48,
}) => {
  const f = useCurrentFrame();
  const L = (a: number) => x0 + (a - 1) * pw;
  const Tp = (b: number) => y0 + rows.indexOf(b) * ph;
  return (
    <>
      {rows.map((b) => Array.from({ length: cols }, (_, k) => k + 1).map((a) => (
        <div key={`${a}-${b}`} style={{ position: 'absolute', left: L(a) + 2, top: Tp(b) + 2, width: pw - 4, height: ph - 4, borderRadius: 12, boxSizing: 'border-box', background: a > b ? '#e9ebf2' : '#fff', border: a > b ? 'none' : '3px solid #d9dcea' }} />
      )))}
      {rows.map((b) => (
        <div key={b} style={{ position: 'absolute', left: x0 - 100, top: Tp(b), width: 84, height: ph, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: fs, fontWeight: 900, color: GRN, opacity: ease(f, rowLab, 8) }}>{b}</div>
      ))}
      {heads.map((h, hi) => {
        const o = ease(f, h.from, 8) * (h.to === undefined ? 1 : 1 - ease(f, h.to - 8, 8));
        return o > 0 ? Array.from({ length: cols }, (_, k) => k + 1).map((a) => (
          <div key={`${hi}-${a}`} style={{ position: 'absolute', left: L(a), top: y0 - 64, width: pw, textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: 1.2, color: h.color(a), opacity: o }}>{h.text(a)}</div>
        )) : null;
      })}
      {cells.map((c, i) => {
        const t0 = c.tl[0][0];
        if (f < t0) return null;
        let cur = c.tl[0][1];
        let prev = cur;
        let tc = t0;
        for (const [t, col] of c.tl) if (f >= t) { prev = cur; cur = col; tc = t; }
        const col = tc === t0 ? cur : interpolateColors(ease(f, tc, 8), [0, 1], [prev, cur]);
        const fade = c.end === undefined ? 1 : 1 - ease(f, c.end - 8, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: L(c.a) + 2, top: Tp(c.b) + 2, width: pw - 4, height: ph - 4, boxSizing: 'border-box', borderRadius: 12, background: c.dashed ? 'rgba(239,67,67,0.08)' : col, border: c.dashed ? `4px dashed ${RED}` : 'none', color: c.tc ?? '#fff', fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.15, pop(f, t0))})`, opacity: fade }}>
            {c.txt}
          </div>
        );
      })}
      {cnts.map((c, i) => (f < c.at ? null : (
        <div key={i} style={{ position: 'absolute', left: L(cols) + pw + 16, top: Tp(c.b), height: ph, display: 'flex', alignItems: 'center', fontSize: 56, fontWeight: 900, color: c.color ?? OK, transform: `scale(${Math.min(1.2, pop(f, c.at))})`, transformOrigin: '0 50%', opacity: c.end === undefined ? 1 : 1 - ease(f, c.end - 8, 8) }}>{c.txt}</div>
      )))}
    </>
  );
};
const NOW = -100;
const G1 = { x0: 420, y0: 262, pw: 70, ph: 72 };
const R1 = [11, 10, 9, 8, 7, 6];
const GREENS = (a: number, b: number, at: number, txt = true): Cell => ({ a, b, tl: [[at, GRN]], txt: txt ? String(a) : undefined });
/** Valid (short, middle) cells with longest side 11 and even perimeter, by middle side. */
const OK11: Record<number, number[]> = { 11: [2, 4, 6, 8, 10], 10: [3, 5, 7, 9], 9: [4, 6, 8], 8: [5, 7], 7: [6] };
const okCells = (): Cell[] => Object.entries(OK11).flatMap(([b, as]) => as.map((a) => GREENS(a, Number(b), NOW)));
const axisLabels = (start: number) => (
  <>
    <Label x={250} y={G1.y0 - 66} start={start} size={48} color={VIO} weight={900}>short →</Label>
    <Label x={104} y={G1.y0 - 4} start={start} size={48} color={GRN} weight={900} center={false}>middle ↓</Label>
  </>
);

const Pill = ({ x, y, start, children, color = '#7d8498', size = 48, center = true }: { x: number; y: number; start: number; children: React.ReactNode; color?: string; size?: number; center?: boolean }) => (
  <Chip x={x} y={y} start={start} color={color} size={size} center={center}>{children}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pillAt = wd(scene, 0, 'thirty-six');
  return (
    <>
      <Tri cx={960} cy={470} s={1} />
      <div style={{ position: 'absolute', left: 1040, top: 270, opacity: ease(f, pillAt, 10), transform: `scale(${0.9 + 0.1 * ease(f, pillAt, 12)})`, background: RED, color: '#fff', borderRadius: 999, padding: '6px 38px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(239,67,67,0.3)' }}>Tom: 36?</div>
      <Pill x={960} y={735} start={4}>perimeter: even</Pill>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 2, 'twelve'), wd(scene, 2, 'fifteen'), wd(scene, 2, 'eighteen'), wd(scene, 2, 'twenty-one'), wd(scene, 2, 'thirty-six')];
  return (
    <>
      <Tri cx={960 + 580 * k} cy={500 - 130 * k} s={1 - 0.45 * k} fs={56} />
      <QCard w={1130} sz={48} m1={wd(scene, 0, 'longest')} m2={wd(scene, 0, 'perimeter')} m3={wd(scene, 1, 'other')} />
      <ChoiceRow x={60} y={690} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sT = wd(scene, 0, 'short'), mT = wd(scene, 0, 'middle');
  return (
    <>
      <QCard w={1800} sz={48} y={120} />
      <ChoiceRow x={60} y={380} size={48} />
      <Tri cx={800} cy={620} s={0.5} qFrom={sT} fs={56} />
      <Label x={420} y={555} start={sT} size={48} color={VIO} weight={900}>short side</Label>
      <Label x={420} y={615} start={sT + 6} size={48} color={VIO} weight={900}>≤ 11</Label>
      <Label x={940} y={500} start={mT} size={48} color={GRN} weight={900} center={false}>middle side</Label>
      <Label x={940} y={560} start={mT + 6} size={48} color={GRN} weight={900} center={false}>≤ 11</Label>
      <Chip x={1300} y={560} start={wd(scene, 1, 'real')} color={GRN} soft size={52}>① real triangle</Chip>
      <Chip x={1300} y={660} start={wd(scene, 1, 'even')} color={VIO} soft size={52}>② even perimeter</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} sz={48} y={130} />
    <ChoiceRow x={60} y={520} size={48} />
    <Tri cx={520} cy={690} s={0.38} fs={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the two rules ----------
const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L3 = at(scene, 2), L5 = at(scene, 4), L4 = at(scene, 3);
  const sq1 = w(1, 'lie'), fl = w(1, 'flat');
  const back = 1 - ease(f, L3 - 24, 18);
  const flat = ease(f, sq1, 30) * back;
  const red = Math.min(ease(f, fl, 6), back);
  const nA = w(5, 'eleven'), nB = nA + 14, nC = w(5, 'thirteen');
  return (
    <>
      <Tri cx={1480} cy={440} s={0.62} flat={flat} red={red} fs={56} />
      <Label x={1480} y={640} start={fl} end={L3 - 10} size={56} color={RED} weight={900}>= 11 → flat</Label>
      <Win from={0} to={L3}>
        <EqSplit x={80} y={190} size={64} parts={[[T`${SH} + ${MD}`, w(0, 'shorter')], [T`> 11`, w(0, 'more')]]} />
      </Win>
      <Win from={L3} to={L5}>
        <EqSplit x={80} y={190} size={64} parts={[[T`11 +`, w(2, 'eleven')], [T`${SH} + ${MD}`, w(2, 'shorter')], [T`= \text{even}`, w(2, 'even')]]} />
        <EqSplit x={80} y={300} size={64} parts={[[T`\text{odd} +`, w(3, 'odd', 1)], [T`${QM} =`, w(3, 'something')], [T`\text{even}`, w(3, 'even')]]} />
        <EqSplit x={80} y={410} size={64} lastColor={GRN} parts={[[T`${QM} =`, w(3, 'only')], [T`\text{odd}`, w(3, 'odd', 2)]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={80} y={170} size={64} parts={[[T`${SH} + ${MD}`, w(4, 'add')], [T`= \text{odd}`, w(4, 'odd')]]} />
        <EqSplit x={80} y={265} size={64} parts={[[T`${SH} + ${MD}`, w(4, 'bigger')], [T`> 11`, w(4, 'than')]]} />
      </Win>
      {[[11, nA, 140], [12, nB, 340], [13, nC, 540]].map(([v, st, x]) => (
        <Box key={v} x={x} y={400} v={v} start={st} bad={v === 12 ? w(5, 'is') : INF} good={v === 13 ? nC + 6 : INF} />
      ))}
      <Eq x={140} y={570} size={72} start={w(5, 'least')} tex={T`\text{sum} \ge 13`} color={C.ink} />
    </>
  );
};
const Box: React.FC<{ x: number; y: number; v: number; start: number; bad: number; good: number }> = ({ x, y, v, start, bad, good }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const b = ease(f, bad, 10), g = pop(f, good);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 170, height: 120, boxSizing: 'border-box', borderRadius: 24, background: good < INF && f >= good ? 'rgba(33,196,93,0.18)' : '#fff', border: `6px solid ${good < INF && f >= good ? OK : b > 0 ? RED : '#c9cddd'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: b > 0 ? '#b9bdcb' : C.ink, opacity: ease(f, start, 8), transform: `scale(${good < INF && f >= good ? 1 + 0.12 * Math.min(1, g) : 1})` }}>
      {v}
      {b > 0 && <div style={{ position: 'absolute', left: 10, top: 52, width: 150 * b, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-12deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

// ---------- solution 1: the list ----------
const List1: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const cells: Cell[] = [
    ...[2, 4, 6, 8, 10].map((a, k) => GREENS(a, 11, w(1, ['two', 'four', 'six', 'eight', 'ten'][k]))),
    ...[3, 5, 7, 9].map((a, k) => GREENS(a, 10, k === 0 ? w(2, 'three', 1) : w(2, ['', 'five', 'seven', 'nine'][k]))),
    ...[4, 6, 8].map((a, k) => GREENS(a, 9, k === 0 ? w(3, 'four', 1) : w(3, ['', 'six', 'eight'][k]))),
    ...[5, 7].map((a, k) => GREENS(a, 8, w(4, ['five', 'seven'][k]))),
    GREENS(6, 7, w(5, 'six')),
    { a: 7, b: 6, tl: [[w(6, 'seven'), RED]], dashed: true, txt: '7', tc: RED },
  ];
  const cnts: Cnt[] = [
    { b: 11, txt: '5', at: w(1, 'five') }, { b: 10, txt: '4', at: w(2, 'four') }, { b: 9, txt: '3', at: w(3, 'three') },
    { b: 8, txt: '2', at: w(4, 'two') }, { b: 7, txt: '1', at: w(5, 'one') },
  ];
  return (
    <>
      <Grid {...G1} cols={11} rows={R1} cells={cells} cnts={cnts} rowLab={w(0, 'middle')} heads={[{ from: w(0, 'list'), text: (a) => String(a), color: () => VIO }]} />
      {axisLabels(w(0, 'list'))}
      <Label x={1360} y={262} start={w(0, 'list')} size={52} center={false} color={C.ink}>short + middle:</Label>
      <Label x={1360} y={330} start={w(0, 'list', 0, 8)} size={52} center={false} color={GRN} weight={900}>odd and ≥ 13</Label>
      {[[<>11 + even = odd</>, 1], [<>10 + odd = odd<br />10 + 3 = 13</>, 2], [<>9 + even = odd<br />9 + 4 = 13</>, 3]].map(([t, i]) => (
        <Label key={i} x={1360} y={400} start={at(scene, Number(i))} end={at(scene, Number(i) + 1)} size={48} center={false} color="#6b7088">{t}</Label>
      ))}
      <Chip x={1360} y={520} start={w(6, 'stop')} color={RED} size={60}>stop</Chip>
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const end = lineEnd(scene, 1);
  const cells = okCells();
  const cnts: Cnt[] = [[11, '5'], [10, '4'], [9, '3'], [8, '2'], [7, '1']].map(([b, t]) => ({ b: Number(b), txt: String(t), at: NOW }));
  const st = w(0, 'staircase');
  const P = (a: number, b: number, dx: number, dy: number) => `${G1.x0 + (a - 1) * G1.pw + dx},${G1.y0 + R1.indexOf(b) * G1.ph + dy}`;
  const f = useCurrentFrame();
  return (
    <>
      <Grid {...G1} cols={11} rows={R1} cells={cells} cnts={cnts} rowLab={NOW} heads={[{ from: NOW, text: (a) => String(a), color: () => VIO }]} />
      {axisLabels(NOW)}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, st, 12) }}>
        <polygon points={`${P(2, 11, -60, -14)} ${P(10, 11, G1.pw + 60, -14)} ${P(6, 7, G1.pw + 60, G1.ph + 8)} ${P(6, 7, -60, G1.ph + 8)}`} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="18 12" strokeLinejoin="round" />
      </svg>
      <EqSplit x={1300} y={262} size={56} parts={[[T`5`, w(0, 'five')], [T`{}+ 4`, w(0, 'four')], [T`{}+ 3`, w(0, 'three')], [T`{}+ 2`, w(0, 'two')], [T`{}+ 1`, w(0, 'one')]]} />
      <Confetti x={1600} y={560} start={end} seed={15} />
      <Badge x={1600} y={560} value="15" start={w(1, 'fifteen')} />
      <Chime start={end} />
      <ChoiceRow x={60} y={725} size={54} greenAt={w(2, 'b')} />
    </>
  );
};

// ---------- solution 2 ----------
const G2 = { x0: 420, y0: 262, pw: 70, ph: 72 };
const TINT = 'rgba(123,97,255,0.30)';
const EVT = 'rgba(60,131,246,0.38)';
const ODT = 'rgba(245,159,10,0.45)';
const GRNT = 'rgba(33,196,93,0.85)';
const DIMT = 'rgba(180,186,204,0.28)';
const ALL: [number, number][] = [];
for (let b = 11; b >= 6; b--) for (let a = 12 - b; a <= b; a++) ALL.push([a, b]);
const TROWS = (): [number, number][] => [[12, 6], [13, 5], [14, 5], [15, 4], [16, 4], [17, 3], [18, 3], [19, 2], [20, 2], [21, 1], [22, 1]];
const TPOS = (k: number): [number, number] => (k < 6 ? [1320, 200 + k * 72] : [1600, 200 + (k - 6) * 72]);

/** One row of the sum table; color/visibility keyed to frames. */
const TRow: React.FC<{ k: number; sumAt: number; cntAt: number; faint?: boolean; hi?: number; dim?: number }> = ({ k, sumAt, cntAt, faint = false, hi = INF, dim = INF }) => {
  const f = useCurrentFrame();
  const [s, n] = TROWS()[k];
  const [x, y] = TPOS(k);
  const col = f >= hi ? OK : f >= dim ? '#b3b8c8' : faint ? '#a3a9b9' : C.ink;
  const show = ease(f, sumAt, 8);
  if (show <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, opacity: show * (faint && f < hi ? 0.55 : 1) }}>
      <Tex tex={T`${s} \to`} size={56} color={col} />
      <span style={{ opacity: ease(f, cntAt, 8) }}><Tex tex={T`${n}`} size={56} color={col} /></span>
    </div>
  );
};

const sumColor = (s: number) => (s % 2 ? ODT : EVT);
const All2: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const rowStart: Record<number, number> = { 11: w(0, 'one'), 10: w(1, 'nine'), 9: w(1, 'seven'), 8: w(1, 'five'), 7: w(1, 'three'), 6: w(1, 'one') };
  const rec = w(3, 'sort');
  const cells: Cell[] = ALL.map(([a, b]) => {
    const base = rowStart[b] + (b === 11 ? (a - 1) * 4 : (a - (12 - b)) * 3);
    return { a, b, tl: [[base, TINT], [rec, sumColor(a + b)]] };
  });
  const cnts: Cnt[] = [[11, '11', w(1, 'eleven')], [10, '9', w(1, 'nine')], [9, '7', w(1, 'seven')], [8, '5', w(1, 'five')], [7, '3', w(1, 'three')], [6, '1', w(1, 'one')]].map(([b, t, at]) => ({ b: Number(b), txt: String(t), at: Number(at), end: rec }));
  const sumAts = [[0, 'twelve', 'six'], [1, 'thirteen', 'five'], [2, 'fourteen', 'five'], [3, 'fifteen', 'four']] as const;
  return (
    <>
      <Grid {...G2} cols={11} rows={R1} cells={cells} cnts={cnts} rowLab={w(0, 'middle')}
        heads={[{ from: w(0, 'one'), to: w(3, 'sums'), text: (a) => String(a), color: () => VIO }, { from: w(3, 'sums'), text: (a) => String(a + 11), color: (a) => ((a + 11) % 2 ? '#c27a00' : '#2f6fd6') }]} />
      <Label x={250} y={G2.y0 - 66} start={w(0, 'one')} end={w(3, 'sums')} size={48} color={VIO} weight={900}>short →</Label>
      <Label x={250} y={G2.y0 - 66} start={w(3, 'sums')} size={48} color={C.ink} weight={900}>sum →</Label>
      <Label x={104} y={G2.y0 - 4} start={w(0, 'one')} size={48} color={GRN} weight={900} center={false}>middle ↓</Label>
      <Label x={1330} y={300} start={w(2, 'thirty-six')} end={rec} size={120} weight={900} color={C.ink} center={false}>36</Label>
      {sumAts.map(([k, a, b]) => <TRow key={k} k={k} sumAt={w(4, a)} cntAt={w(4, b, k === 2 ? 1 : 0)} />)}
      {[4, 5, 6, 7, 8, 9, 10].map((k) => <TRow key={k} k={k} sumAt={w(4, 'so')} cntAt={w(4, 'so', 0, 4)} faint />)}
    </>
  );
};

const Odd2: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const dimAt = w(0, 'odd');
  const oddAt: Record<number, number> = { 13: w(0, 'thirteen'), 15: w(0, 'fifteen'), 17: w(0, 'seventeen'), 19: w(0, 'nineteen'), 21: w(0, 'twenty-one') };
  const cells: Cell[] = ALL.map(([a, b]) => {
    const s = a + b;
    return { a, b, tl: [[NOW, sumColor(s)], ...(s % 2 ? [[oddAt[s], GRNT] as [number, string]] : [[dimAt, DIMT] as [number, string]])] };
  });
  const end = lineEnd(scene, 1);
  return (
    <>
      <Grid {...G2} cols={11} rows={R1} cells={cells} rowLab={NOW} heads={[{ from: NOW, text: (a) => String(a + 11), color: (a) => ((a + 11) % 2 ? '#c27a00' : '#2f6fd6') }]} />
      <Label x={250} y={G2.y0 - 66} start={NOW} size={48} color={C.ink} weight={900}>sum →</Label>
      <Label x={104} y={G2.y0 - 4} start={NOW} size={48} color={GRN} weight={900} center={false}>middle ↓</Label>
      {TROWS().map(([s], k) => <TRow key={k} k={k} sumAt={NOW} cntAt={NOW} hi={s % 2 ? oddAt[s] : INF} dim={s % 2 ? INF : dimAt} />)}
      <EqSplit x={1320} y={650} end={at(scene, 2)} size={60} parts={[[T`5`, w(1, 'five')], [T`{}+ 4`, w(1, 'four')], [T`{}+ 3`, w(1, 'three')], [T`{}+ 2`, w(1, 'two')], [T`{}+ 1`, w(1, 'one')]]} />
      <Eq x={1320} y={715} size={80} end={at(scene, 2)} start={w(1, 'fifteen')} tex={T`= 15`} color={OK} />
      <Chime start={end} />
      <Chip x={420} y={722} start={w(2, 'check')} color={VIO} soft size={52}>check a list</Chip>
      <Chip x={800} y={722} start={w(2, 'where')} color={GRN} soft size={52}>explain the choices</Chip>
    </>
  );
};

// ---------- common traps ----------
const MiniGrid: React.FC<{ x: number; y: number; rows: number[]; lit: number[]; fill: string; start: number; unlit?: boolean; cs?: number; only?: (a: number, b: number) => boolean }> = ({ x, y, rows, lit, fill, start, unlit = false, cs = 52, only }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((b, ri) => Array.from({ length: b - (12 - b) + 1 }, (_, k) => 12 - b + k).map((a) => {
        if (only && !only(a, b)) return null;
        const on = lit.includes(b);
        const s = start + ri * 5 + (a - (12 - b)) * 1.5;
        return (
          <div key={`${a}-${b}`} style={{ position: 'absolute', left: x + (a - 1) * cs, top: y + ri * cs, width: cs - 4, height: cs - 4, borderRadius: 8, boxSizing: 'border-box', background: on ? fill : '#fff', border: on ? 'none' : '3px solid #d9dcea', opacity: unlit || on ? ease(f, s, 8) : ease(f, start, 8), transform: `scale(${on ? Math.min(1.1, pop(f, s)) : 1})` }} />
        );
      }))}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const end = (i: number) => (i === 3 ? INF : L[i + 1]);
  const glow: Record<number, [number, number]> = { 4: [L[0], end(0)], 3: [L[1], end(1)], 2: [L[2], end(2)], 0: [L[3], end(3)] };
  const card = (i: number) => <Card x={120} y={150} w={1680} h={530} start={L[i]} end={end(i)} />;
  return (
    <>
      {[0, 1, 2, 3].map((i) => <div key={i}>{card(i)}</div>)}
      <ChoiceRow x={60} y={740} size={54} glow={glow} />
      {/* E: 36 */}
      <Win from={L[0]} to={end(0)}>
        <MiniGrid x={200} y={260} rows={[11, 10, 9, 8, 7, 6]} lit={[11, 10, 9, 8, 7, 6]} fill="rgba(239,67,67,0.45)" start={w(0, 'every') } />
        <Label x={1020} y={230} center={false} start={w(0, 'thirty-six')} size={130} color={RED} weight={900}>36</Label>
        <Label x={1020} y={400} center={false} start={w(0, 'every')} size={56} weight={800}>every triangle</Label>
        <Chip x={1020} y={500} start={w(0, 'even')} color={RED} size={56}>even rule dropped</Chip>
      </Win>
      {/* D: 21 */}
      <Win from={L[1]} to={end(1)}>
        <Label x={200} y={220} center={false} start={w(1, 'twenty-one')} size={130} color={RED} weight={900}>21</Label>
        <EqSplit x={200} y={420} size={64} color={C.ink} parts={[[T`6`, w(1, 'even')], [T`{}+ 5`, w(1, 'even', 0, 6)], [T`{}+ 4`, w(1, 'even', 0, 12)], [T`{}+ 3`, w(1, 'sums', 0, 0)], [T`{}+ 2`, w(1, 'sums', 0, 6)], [T`{}+ 1`, w(1, 'sums', 0, 12)]]} />
        <Label x={200} y={540} center={false} start={w(1, 'kept')} size={56} weight={800}>kept the even sums</Label>
        <Chip x={1020} y={250} start={w(1, 'odd')} color={RED} size={56}>odd perimeter</Chip>
      </Win>
      {/* C: 18 */}
      <Win from={L[2]} to={end(2)}>
        <Label x={200} y={220} center={false} start={w(2, 'eighteen')} size={130} color={RED} weight={900}>18</Label>
        <Label x={620} y={270} center={false} start={w(2, 'split')} size={60} weight={800}>split 36 in half</Label>
        <Strike x={610} y={310} w={560} start={w(2, 'half')} />
        <Bar x={240} y={470} w={1320} h={90} start={w(2, 'but')} cut={21} total={36} a={w(2, 'twenty-one')} b={w(2, 'fifteen')} />
      </Win>
      {/* A: 12 */}
      <Win from={L[3]} to={end(3)}>
        <MiniGrid x={200} y={250} rows={[11, 10, 9, 8, 7]} lit={[11, 10, 9]} fill="rgba(239,67,67,0.45)" start={w(3, 'stopped')} unlit only={(a, b) => (a + b) % 2 === 1} />
        <Label x={1020} y={230} center={false} start={w(3, 'twelve')} size={130} color={RED} weight={900}>12</Label>
        <Label x={1020} y={400} center={false} start={w(3, 'stopped')} size={56} weight={800}>stopped at middle side 9</Label>
        <EqSplit x={1020} y={500} size={64} parts={[[T`5`, w(3, 'five')], [T`{}+ 4`, w(3, 'four')], [T`{}+ 3`, w(3, 'three')]]} />
      </Win>
    </>
  );
};
const Bar: React.FC<{ x: number; y: number; w: number; h: number; start: number; cut: number; total: number; a: number; b: number }> = ({ x, y, w, h, start, cut, total, a, b }) => {
  const f = useCurrentFrame();
  const wa = (w * cut) / total;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: wa * ease(f, a, 14), height: h, borderRadius: '16px 0 0 16px', background: AMB, opacity: ease(f, start, 8) }} />
      <div style={{ position: 'absolute', left: x + wa, top: y, width: (w - wa) * ease(f, b, 14), height: h, borderRadius: '0 16px 16px 0', background: OK }} />
      <div style={{ position: 'absolute', left: x, top: y - 70, width: wa, textAlign: 'center', fontSize: 60, fontWeight: 900, color: '#c27a00', opacity: ease(f, a, 8) }}>21</div>
      <div style={{ position: 'absolute', left: x + wa, top: y - 70, width: w - wa, textAlign: 'center', fontSize: 60, fontWeight: 900, color: OK, opacity: ease(f, b, 8) }}>15</div>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; s: [number, number, number, number]; size?: number }> = ({ x, y, w, s, size = 60 }) => {
  const f = useCurrentFrame();
  const rows: [string, React.ReactNode][] = [['Longest side', <b key="a" style={{ color: GRN }}>13</b>], ['Perimeter', <b key="b" style={{ color: VIO }}>odd</b>], ['Other sides may be', <b key="c" style={{ color: GRN }}>13</b>], ['How many?', <></>]];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 800, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      {rows.map(([t, v], i) => (
        <div key={i} style={{ opacity: ease(f, s[i], 8), display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>{t} {v}</div>
      ))}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={80} y={170} w={1000} s={[wd(scene, 0, 'longest'), wd(scene, 0, 'odd'), wd(scene, 1, 'other'), wd(scene, 1, 'how')]} />
    <Tri cx={1500} cy={470} s={0.62} base="13" qFrom={wd(scene, 0, 'longest')} fs={56} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard x={60} y={250} w={800} s={[0, 0, 0, 0]} />
    <Tri cx={1130} cy={600} s={0.4} base="13" fs={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const G3 = { x0: 300, y0: 262, pw: 64, ph: 64 };
const R3 = [13, 12, 11, 10, 9, 8, 7];
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 5);
  const row13: [number, number][] = [[1, w(2, 'one')], [3, w(2, 'three')], [5, w(2, 'five')], [7, w(2, 'so', 0, 4)], [9, w(2, 'so', 0, 14)], [11, w(2, 'up', 0, 2)], [13, w(2, 'thirteen', 1)]];
  const cells: Cell[] = [
    ...row13.map(([a, st]) => GREENS(a, 13, st)),
    ...([[12, [2, 4, 6, 8, 10, 12], 'six'], [11, [3, 5, 7, 9, 11], 'five'], [10, [4, 6, 8, 10], 'four'], [9, [5, 7, 9], 'three'], [8, [6, 8], 'two'], [7, [7], 'one']] as [number, number[], string][]).flatMap(([b, as, word]) => as.map((a) => GREENS(a, b, w(3, word)))),
  ];
  const cnts: Cnt[] = [[13, '7', w(2, 'seven')], [12, '6', w(3, 'six')], [11, '5', w(3, 'five')], [10, '4', w(3, 'four')], [9, '3', w(3, 'three')], [8, '2', w(3, 'two')], [7, '1', w(3, 'one')]].map(([b, t, at]) => ({ b: Number(b), txt: String(t), at: Number(at) }));
  const sums = (n: number) => [w(4, 'seven'), w(4, 'six'), w(4, 'five'), w(4, 'way'), w(4, 'down'), w(4, 'to'), w(4, 'one')][n];
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={100} y={190} size={64} parts={[[T`13 +`, w(0, 'thirteen')], [T`${SH} + ${MD}`, w(0, 'perimeter')], [T`= \text{odd}`, w(0, 'odd', 1)]]} />
        <EqSplit x={100} y={310} size={64} parts={[[T`${SH} + ${MD}`, w(0, 'two')], [T`= \text{even}`, w(0, 'even')]]} />
        <EqSplit x={100} y={450} size={64} parts={[[T`\text{sum} >`, w(1, 'sum')], [T`13`, w(1, 'thirteen')]]} />
        <EqSplit x={100} y={560} size={64} parts={[[T`\text{sum} \ge`, w(1, 'so')], [T`14`, w(1, 'fourteen')]]} />
      </Win>
      <Win from={L3} to={INF}>
        <Grid {...G3} cols={13} rows={R3} cells={cells} cnts={cnts} rowLab={w(2, 'middle')} heads={[{ from: w(2, 'middle'), text: (a) => String(a), color: () => VIO }]} fs={48} />
        <Label x={215} y={G3.y0 - 66} start={w(2, 'middle')} size={48} color={VIO} weight={900}>short →</Label>
        <Label x={1330} y={262} start={w(2, 'middle')} size={52} center={false} color={C.ink}>sum: even and ≥ 14</Label>
        <EqSplit x={1330} y={380} size={60} parts={[[T`7`, sums(0)], [T`{}+ 6`, sums(1)], [T`{}+ 5`, sums(2)], [T`{}+ 4`, sums(3)], [T`{}+`, sums(4)]]} />
        <EqSplit x={1330} y={470} size={60} parts={[[T`3`, sums(4) + 2], [T`{}+ 2`, sums(5)], [T`{}+ 1`, sums(6)]]} />
        <Confetti x={1560} y={700} start={end} seed={28} />
        <Badge x={1560} y={700} value="28" start={w(5, 'twenty-eight')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  return (
    <>
      <Win from={0} to={L3 + 400}>
        <Tri cx={470} cy={450} s={0.55} fs={56} />
      </Win>
      <Chip x={900} y={230} start={w(0, 'fix')} end={L2} color={VIO} size={60}>fix the longest side</Chip>
      <Label x={1360} y={340} start={w(0, 'then')} end={L2} size={60} weight={900}>↓</Label>
      <Chip x={900} y={440} start={w(0, 'make')} end={L2} color={GRN} size={60}>list by the middle side</Chip>
      <Chip x={900} y={230} start={w(1, 'two')} end={L3 + 400} color={VIO} soft size={56}><Tex tex={T`${SH} + ${MD} > \text{longest}`} size={56} color={C.ink} /></Chip>
      <Chip x={900} y={380} start={w(1, 'their')} end={L3 + 400} color={GRN} size={56}>sum: odd or even to match</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Grab three straws tonight and see which ones close up into a triangle. Have a great one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rules': Rules,
  'sol1-list': List1,
  'sol1-answer': Answer1,
  'sol2-all': All2,
  'sol2-odd': Odd2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the hero triangle with "?" sides. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Tom', <span key="u">Says <span style={{ color: RED }}>36?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560} viewBox="0 0 660 560" style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points="20,430 650,430 216,185" fill="rgba(12,194,129,0.08)" />
        <line x1={20} y1={430} x2={216} y2={185} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
        <line x1={216} y1={185} x2={650} y2={430} stroke={GRN} strokeWidth={16} strokeLinecap="round" />
        <line x1={20} y1={430} x2={650} y2={430} stroke="#333" strokeWidth={16} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 285, top: 440, width: 100, textAlign: 'center', fontSize: 84, fontWeight: 900 }}>11</div>
      <div style={{ position: 'absolute', left: 30, top: 165, width: 100, textAlign: 'center', fontSize: 84, fontWeight: 900, color: VIO }}>?</div>
      <div style={{ position: 'absolute', left: 470, top: 190, width: 100, textAlign: 'center', fontSize: 84, fontWeight: 900, color: GRN }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void WORDS;
void sq;
void wf;
void Label;
