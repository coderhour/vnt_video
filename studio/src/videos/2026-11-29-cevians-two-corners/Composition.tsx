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

export const SLUG = '2026-11-29-cevians-two-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = '#333333';
const VIO = '#7b61ff'; // lines from corner B
const TEAL = '#0cc281'; // lines from corner C
const AMB2 = '#f5a524'; // shared side BC
const OK = C.green;
const RED = C.red;
const GREY = '#c4c9d6';
const BLU = '#3c83f6';
const cl = (x: number) => Math.max(0, Math.min(1, x));

// ---------- word timing (words.json: frame of each spoken word, relative to its line start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth occurrence of a spoken word / consecutive words in line i. */
const w = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const T4 = (c: string, n: string | number) => T`\textcolor{${c}}{${n}}`;
const vc = (s: string | number) => T4(VIO, s);
const tc = (s: string | number) => T4(TEAL, s);
const Wd = (t: string) => <span>{t}</span>;

// ---------- the figure ----------
type Pt = [number, number];
const PA: Pt = [620, 150];
const PB: Pt = [220, 800];
const PC: Pt = [1180, 800];
type Seg = [Pt, Pt];
const SEG_MAIN: Record<string, Seg> = {
  BA: [PB, PA], BC: [PB, PC], CA: [PC, PA],
  b1: [PB, [844, 410]], b2: [PB, [1040, 637.5]],
  c1: [PC, [486.7, 366.7]], c2: [PC, [353.3, 583.3]],
};
const SEG_VAR: Record<string, Seg> = {
  BA: [PB, PA], BC: [PB, PC], CA: [PC, PA],
  b1: [PB, [760, 312.5]], b2: [PB, [900, 475]], b3: [PB, [1040, 637.5]],
  c1: [PC, [486.7, 366.7]], c2: [PC, [353.3, 583.3]],
};
/** Names of the extra segments (feet, base-figure px): p, q, r from B; s, t from C. */
const LBL_MAIN: Record<string, [string, number, number, string]> = {
  b1: ['p', 880, 400, VIO], b2: ['q', 1076, 628, VIO], c1: ['s', 440, 360, TEAL], c2: ['t', 306, 576, TEAL],
};
const LBL_VAR: Record<string, [string, number, number, string]> = {
  b1: ['p', 796, 302, VIO], b2: ['q', 936, 465, VIO], b3: ['r', 1076, 628, VIO], c1: ['s', 440, 360, TEAL], c2: ['t', 306, 576, TEAL],
};
const lineX = (p: Seg, q: Seg): Pt => {
  const [[x1, y1], [x2, y2]] = p;
  const [[x3, y3], [x4, y4]] = q;
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  const a = x1 * y2 - y1 * x2;
  const b = x3 * y4 - y3 * x4;
  return [(a * (x3 - x4) - (x1 - x2) * b) / d, (a * (y3 - y4) - (y1 - y2) * b) / d];
};

type Paint = { ids: string[]; at: number; color: string; until?: number };
type Pulse = { ids: string[]; at: number; color?: string; gap?: number };
type TriHL = { ids: [string, string, string]; at: number; until?: number; color: string; ghost?: boolean; ghostTo?: number };
type Dot = { a: string; b: string; at: number; until?: number; color?: string };
type FigProps = { tx: number; ty: number; s: number; variant?: boolean; paints?: Paint[]; pulses?: Pulse[]; tris?: TriHL[]; dots?: Dot[]; labelSize?: number; aOff?: [number, number]; lbl?: Record<string, number> };

const paintMain = (at0 = 0): Paint[] => [
  { ids: ['BA', 'b1', 'b2'], at: at0, color: VIO },
  { ids: ['CA', 'c1', 'c2'], at: at0, color: TEAL },
  { ids: ['BC'], at: at0, color: AMB2 },
];
const paintVar = (at0 = 0): Paint[] => [
  { ids: ['BA', 'b1', 'b2', 'b3'], at: at0, color: VIO },
  { ids: ['CA', 'c1', 'c2'], at: at0, color: TEAL },
  { ids: ['BC'], at: at0, color: AMB2 },
];

const Fig: React.FC<FigProps> = ({ tx, ty, s, variant = false, paints = [], pulses = [], tris = [], dots = [], labelSize = 56, aOff = [0, -50], lbl = {} }) => {
  const f = useCurrentFrame();
  const segs = variant ? SEG_VAR : SEG_MAIN;
  const tr = (p: Pt): Pt => [tx + s * p[0], ty + s * p[1]];
  const colorOf = (id: string) => {
    let c = INK;
    for (const p of paints) if (p.ids.includes(id) && f >= p.at && (p.until === undefined || f < p.until)) c = p.color;
    return c;
  };
  const pulseOf = (id: string): [number, string] => {
    let v = 0;
    let col = 'rgba(51,51,51,0.28)';
    for (const p of pulses) {
      const k = p.ids.indexOf(id);
      if (k < 0) continue;
      const q = Math.sin(Math.PI * cl((f - (p.at + k * (p.gap ?? 0))) / 26));
      if (q > v) { v = q; col = p.color ?? col; }
    }
    return [v, col];
  };
  const ids = Object.keys(segs);
  const lab = (p: Pt, dx: number, dy: number, t: string) => {
    const [x, y] = tr(p);
    return <text key={t} x={x + dx} y={y + dy} fontSize={labelSize} fontWeight={800} fill={INK} textAnchor="middle" dominantBaseline="central">{t}</text>;
  };
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {tris.map((t, i) => {
        const pts = [lineX(segs[t.ids[0]], segs[t.ids[1]]), lineX(segs[t.ids[1]], segs[t.ids[2]]), lineX(segs[t.ids[2]], segs[t.ids[0]])].map(tr);
        const inn = ease(f, t.at, 10);
        const out = t.until === undefined ? 0 : ease(f, t.until, 10);
        const ghostOp = t.ghost ? 0.28 * (1 - (t.ghostTo === undefined ? 0 : ease(f, t.ghostTo, 10))) : 0;
        const fillOp = 0.2 * inn * (1 - out);
        const strokeOp = inn * (1 - out * (1 - ghostOp));
        if (inn <= 0) return null;
        return <polygon key={i} points={pts.map((p) => p.join(',')).join(' ')} fill={t.color} fillOpacity={fillOp} stroke={t.color} strokeOpacity={strokeOp} strokeWidth={9} strokeLinejoin="round" />;
      })}
      {ids.map((id) => {
        const [a, b] = segs[id].map(tr);
        const [pv, pc] = pulseOf(id);
        return pv > 0.02 ? <line key={`h${id}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={pc} strokeWidth={22 * pv} strokeLinecap="round" opacity={0.55} /> : null;
      })}
      {ids.map((id) => {
        const [a, b] = segs[id].map(tr);
        const [pv] = pulseOf(id);
        return <line key={id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={colorOf(id)} strokeWidth={4 + 5 * pv} strokeLinecap="round" />;
      })}
      {dots.map((d, i) => {
        if (f < d.at || (d.until !== undefined && f >= d.until)) return null;
        const [x, y] = tr(lineX(segs[d.a], segs[d.b]));
        const p = pop(f, d.at);
        const col = d.color ?? INK;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={30 * Math.min(1, p)} fill="none" stroke={col} strokeWidth={5} opacity={0.5} />
            <circle cx={x} cy={y} r={13 * Math.min(1.2, p)} fill={col} stroke="#fff" strokeWidth={3} />
          </g>
        );
      })}
      {Object.entries(lbl).map(([id, at0]) => {
        const e = (variant ? LBL_VAR : LBL_MAIN)[id];
        if (!e || f < at0) return null;
        const [x, y] = tr([e[1], e[2]]);
        return <text key={`n${id}`} x={x} y={y} fontSize={52} fontWeight={900} fontStyle="italic" fill={e[3]} textAnchor="middle" dominantBaseline="central" opacity={ease(f, at0, 8)}>{e[0]}</text>;
      })}
      {lab(PA, aOff[0], aOff[1], 'A')}
      {lab(PB, -48, 24, 'B')}
      {lab(PC, 48, 24, 'C')}
    </svg>
  );
};

const FQ = { s: 0.65, tx: -43, ty: 135 }; // figure on the left half, rows on the right
const FV = { s: 0.72, tx: -60, ty: 130 };

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; pad?: string; minW?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, pad = '8px 28px', minW, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: minW ? 'center' : undefined, minWidth: minW, boxSizing: 'border-box', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, w: ww, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, whiteSpace: ww ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w: ww, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />;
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
    <div style={{ position: 'absolute', left: x - 140, top: y - 140, width: 280, height: 280, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, lineHeight: 1, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
      <span style={{ fontSize: 48, fontWeight: 800, marginTop: 6 }}>triangles</span>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the five value chips (no letters: A, B, C are the figure's points) ----------
const CHOICES = ['9', '18', '24', '27', '36'];
const ChipsRow: React.FC<{ size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - pulses[i]) / 26));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QBlock: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; chips?: { pulses?: number[]; start?: number } }> = ({ x, y, w: ww, sz, m1 = INF, m2 = INF, m3 = INF, chips }) => {
  const f = useCurrentFrame();
  const L = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        In triangle {L('ABC')}, {mk(m1, <>two segments are drawn from {L('B')} to side {L('AC')}</>)}, and {mk(m2, <>two segments from {L('C')} to side {L('AB')}</>)}, as shown. {mk(m3, 'How many triangles are in the figure?')}
      </div>
      {chips && <div style={{ marginTop: 22 }}><ChipsRow size={sz} pulses={chips.pulses} start={chips.start ?? 6} /></div>}
    </div>
  );
};

// ---------- intro ----------
const INTRO = { s: 0.92, tx: 316, ty: 60 };
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig {...INTRO} pulses={[{ ids: ['b1', 'b2', 'c1', 'c2'], at: w(scene, 0, 'four'), gap: 4 }]} />
    <Chip x={1130} y={290} start={w(scene, 0, 'how many')} color={VIO} soft size={56}>How many triangles?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const tB = w(scene, 1, 'two');
  const tC = w(scene, 2, 'two');
  const pulses = [w(scene, 3, 'nine'), w(scene, 3, 'eighteen'), w(scene, 3, 'twenty-four'), w(scene, 3, 'twenty-seven'), w(scene, 3, 'thirty-six')];
  return (
    <>
      <Fig s={lerp(INTRO.s, FQ.s)} tx={lerp(INTRO.tx, FQ.tx)} ty={lerp(INTRO.ty, FQ.ty)} pulses={[{ ids: ['b1', 'b2'], at: tB, gap: 6 }, { ids: ['c1', 'c2'], at: tC, gap: 6 }]} />
      <QBlock x={830} y={140} w={1030} sz={48} m1={tB} m2={tC} m3={w(scene, 2, 'how')} chips={{ pulses, start: 6 }} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const NEUT = '#8d9ab3';
  return (
    <>
      <Fig {...FQ} tris={[
        { ids: ['BA', 'BC', 'CA'], at: w(scene, 1, 'big'), until: w(scene, 1, 'and', 0, -6), color: NEUT },
        { ids: ['BC', 'b1', 'c1'], at: w(scene, 1, 'are'), until: L2 + 190, color: NEUT },
        { ids: ['BC', 'b2', 'c2'], at: w(scene, 1, 'to'), until: L2 + 190, color: NEUT },
      ]} />
      <EqSplit x={860} y={200} parts={[[Wd('Any size counts'), w(scene, 0, 'any')]]} size={64} />
      <EqSplit x={860} y={280} parts={[[Wd('if every side'), w(scene, 0, 'every')], [Wd('is a drawn line'), w(scene, 0, 'line')]]} size={64} />
      <Chip x={860} y={420} start={w(scene, 0, 'triangle')} color={VIO} soft size={56}>all 3 sides drawn</Chip>
    </>
  );
};

// ---------- pauses ----------
const FP = { s: 0.42, tx: 10, ty: 462 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FP} labelSize={48} aOff={[40, 4]} />
    <QBlock x={60} y={130} w={1260} sz={48} chips={{}} />
    <Countdown scene={scene} seconds={5} x={1580} y={450} tick={TICK} />
  </>
);

// ---------- solution 1: sort by lines ----------
const Lines: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const paints: Paint[] = [
    { ids: ['BA'], at: w(scene, 1, 'a'), color: VIO },
    { ids: ['BC'], at: w(scene, 1, 'c'), color: AMB2 },
    { ids: ['b1'], at: w(scene, 1, 'new'), color: VIO },
    { ids: ['b2'], at: w(scene, 1, 'segments'), color: VIO },
    { ids: ['CA'], at: w(scene, 2, 'a'), color: TEAL },
    { ids: ['c1'], at: w(scene, 2, 'new'), color: TEAL },
    { ids: ['c2'], at: w(scene, 2, 'segments'), color: TEAL },
  ];
  const pulses: Pulse[] = [
    { ids: ['BA', 'b1', 'c1'], at: w(scene, 0, 'lies'), gap: 22, color: 'rgba(60,131,246,0.6)' },
    { ids: ['BC'], at: w(scene, 2, 'b'), color: 'rgba(245,165,36,0.6)' },
    { ids: ['BC'], at: w(scene, 3, 'belongs'), color: 'rgba(245,165,36,0.6)' },
    { ids: ['BA', 'b1', 'BC'], at: w(scene, 4, 'pick'), gap: 12, color: 'rgba(239,67,67,0.55)' },
    { ids: ['b1'], at: w(scene, 5, 'a'), color: 'rgba(123,97,255,0.55)' },
    { ids: ['c2'], at: w(scene, 5, 'from', 1), color: 'rgba(12,194,129,0.55)' },
    { ids: ['BA', 'CA'], at: w(scene, 5, 'somewhere'), color: 'rgba(245,165,36,0.55)' },
  ];
  const dots: Dot[] = [
    { a: 'BA', b: 'BC', at: w(scene, 4, 'meet'), until: at(scene, 5), color: RED },
    { a: 'b1', b: 'c2', at: w(scene, 5, 'cross'), until: at(scene, 6), color: INK },
    { a: 'BA', b: 'CA', at: w(scene, 5, 'somewhere', 0, 10), until: at(scene, 6), color: INK },
  ];
  const tris: TriHL[] = [
    { ids: ['BA', 'b1', 'c1'], at: w(scene, 0, 'each'), until: L2 - 4, color: BLU },
    { ids: ['BC', 'b1', 'c2'], at: w(scene, 6, 'make'), color: OK },
  ];
  return (
    <>
      <Fig {...FQ} paints={paints} pulses={pulses} dots={dots} tris={tris} lbl={{ b1: w(scene, 1, 'new'), b2: w(scene, 1, 'segments'), c1: w(scene, 2, 'new'), c2: w(scene, 2, 'segments') }} />
      <Label x={860} y={140} start={w(scene, 0, 'each')} end={L2} size={52}>each side → a whole drawn line</Label>
      <EqSplit x={860} y={140} parts={[[T`${vc('B')}:`, w(scene, 1, 'corner', 0, 4)], [T`4 \text{ lines}`, w(scene, 1, 'four')]]} />
      <EqSplit x={860} y={225} parts={[[T`${tc('C')}:`, w(scene, 2, 'corner', 0, 4)], [T`4 \text{ lines}`, w(scene, 2, 'four')]]} />
      <EqSplit x={860} y={315} parts={[[T`${vc(4)} +`, w(scene, 3, 'four')], [tc(4), w(scene, 3, 'four', 1)], [T`- 1`, w(scene, 3, 'minus')], [T`= 7 \text{ lines}`, w(scene, 3, 'seven')]]} />
      <EqSplit x={860} y={420} color={RED} size={64} parts={[[Wd('3'), w(scene, 4, 'three')], [Wd('lines through B → no triangle'), w(scene, 4, 'through')]]} />
      <Label x={860} y={515} w={1040} start={w(scene, 5, 'a', 0, 2)} size={48}>a line from B × a different line from C<br />→ they cross</Label>
      <Label x={860} y={660} w={1040} start={w(scene, 6, 'any')} size={48} color={OK}>3 lines, not all through one corner<br />→ triangle</Label>
    </>
  );
};

// ---------- solution 1: the three cases ----------
const LineChips: React.FC<{ x: number; y: number; names: string[]; start: number; grey: [number, number][] }> = ({ x, y, names, start, grey }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {names.map((n, i) => {
        const g = grey[i] && f >= grey[i][0] && f < grey[i][1];
        return (
          <div key={i} style={{ background: g ? GREY : VIO, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900, fontStyle: i === 0 ? 'normal' : 'italic', transform: `scale(${g ? 0.9 : 1})` }}>{n}</div>
        );
      })}
    </div>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bcDim = at(scene, 2);
  const paints: Paint[] = [...paintMain(0), { ids: ['BC'], at: bcDim, color: GREY }];
  const stepAt = [w(scene, 1, 'more', 0, 6), w(scene, 1, 'choices', 0, 4), w(scene, 1, 'more', 1, 4), w(scene, 1, 'choices', 1, 6)];
  const stepIds: [string, string, string][] = [['BC', 'b1', 'c1'], ['BC', 'b1', 'c2'], ['BC', 'b2', 'c1'], ['BC', 'b2', 'c2']];
  const nine = w(scene, 1, 'nine');
  const nSteps = stepAt.filter((s) => f >= s).length;
  const tris: TriHL[] = [
    ...stepIds.map((ids, i): TriHL => ({ ids, at: stepAt[i], until: stepAt[i] + 30, color: TEAL, ghost: true, ghostTo: nine + 14 })),
    { ids: ['b1', 'b2', 'c1'], at: w(scene, 4, 'times'), until: at(scene, 5) - 4, color: BLU },
    { ids: ['c1', 'c2', 'b1'], at: w(scene, 5, 'one'), until: at(scene, 6) - 4, color: BLU },
  ];
  const pairGrey: [number, number][] = [
    [w(scene, 3, 'leaving'), w(scene, 3, 'one')],
    [w(scene, 3, 'one'), w(scene, 3, 'out')],
    [w(scene, 3, 'out'), w(scene, 3, 'that\'s')],
  ];
  const end7 = at(scene, 7);
  return (
    <>
      <Fig {...FQ} paints={paints} tris={tris} lbl={{ b1: 0, b2: 0, c1: 0, c2: 0 }}
        pulses={[
          { ids: ['BC'], at: w(scene, 0, 'side'), color: 'rgba(245,165,36,0.6)' },
          { ids: ['BA', 'b1', 'b2'], at: w(scene, 3, 'other'), gap: 8, color: 'rgba(123,97,255,0.5)' },
        ]} />
      <div style={{ position: 'absolute', left: 60, top: 740 }}>
        <ChipsRow size={48} greenAt={end7} />
      </div>
      {/* case 1 */}
      <Label x={860} y={130} start={w(scene, 0, 'case one')} size={52} color={AMB2}>Case 1: uses BC</Label>
      <EqSplit x={860} y={200} parts={[['3', w(scene, 1, 'three')], [T`\times 3`, w(scene, 1, 'three', 1)], [T`= 9`, w(scene, 1, 'is')]]} lastColor={OK} />
      {nSteps > 0 && <Chip x={1330} y={208} start={stepAt[0]} color={TEAL} size={56}>×{f >= nine ? 9 : nSteps}</Chip>}
      {/* case 2 */}
      <Label x={860} y={310} start={w(scene, 2, 'case')} size={52} color={VIO}>Case 2: 2 from B + 1 from C</Label>
      <LineChips x={860} y={385} names={['BA', 'p', 'q']} start={w(scene, 3, 'other')} grey={pairGrey} />
      <EqSplit x={1250} y={385} parts={[[T`3 \text{ pairs}`, w(scene, 3, 'three', 1)]]} />
      <EqSplit x={860} y={465} parts={[[T`3 \times`, w(scene, 4, 'three', 1)], ['3', w(scene, 4, 'three', 2)], [T`= 9`, w(scene, 4, 'is')]]} lastColor={OK} />
      {/* case 3 */}
      <Label x={860} y={555} start={w(scene, 5, 'case')} size={52} color={TEAL}>Case 3: 2 from C + 1 from B</Label>
      <EqSplit x={860} y={625} parts={[[T`3 \times 3`, w(scene, 5, 'one')], [T`= 9`, w(scene, 5, 'nine')]]} lastColor={OK} />
      {/* total */}
      <EqSplit x={860} y={725} size={66} parts={[['9', w(scene, 6, 'nine')], ['+ 9', w(scene, 6, 'nine', 1)], ['+ 9', w(scene, 6, 'nine', 2)], [T`= 27`, at(scene, 7)]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: count the misses ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L7 = at(scene, 6);
  const b = ['BA', 'BC', 'b1', 'b2'];
  const c = ['CA', 'BC', 'c1', 'c2'];
  const bt = w(scene, 4, 'leaving');
  const ct = w(scene, 5, 'corner', 0, 8);
  const paints: Paint[] = [
    ...paintMain(0),
    ...b.map((id, i): Paint => ({ ids: [id], at: bt + i * 13, until: bt + i * 13 + 12, color: GREY })),
    ...c.map((id, i): Paint => ({ ids: [id], at: ct + i * 11, until: ct + i * 11 + 10, color: GREY })),
  ];
  return (
    <>
      <Fig {...FQ} paints={paints} lbl={{ b1: 0, b2: 0, c1: 0, c2: 0 }} pulses={[{ ids: ['BA', 'BC', 'CA', 'b1', 'b2', 'c1', 'c2'], at: w(scene, 0, 'seven'), gap: 4, color: 'rgba(245,165,36,0.5)' }]} />
      <Win to={L7}>
        <EqSplit x={860} y={130} parts={[[Wd('pick ANY'), w(scene, 0, 'pick')], [Wd('3'), w(scene, 0, 'three')], [Wd('of the'), w(scene, 0, 'of')], [Wd('7'), w(scene, 0, 'seven')], [Wd('lines'), w(scene, 0, 'lines')]]} size={64} />
        <EqSplit x={860} y={215} parts={[['7', w(scene, 1, 'seven')], [T`\times 6`, w(scene, 1, 'six')], [T`\times 5`, w(scene, 1, 'five')], [T`= 210`, w(scene, 1, 'two')]]} lastColor={C.ink} />
        <Chip x={1480} y={220} start={w(scene, 2, 'six', 0)} color={VIO} soft size={48}>6 orders</Chip>
        <EqSplit x={860} y={305} parts={[['210', w(scene, 2, 'two')], [T`\div 6`, w(scene, 2, 'six', 1)], [T`= 35 \text{ picks}`, w(scene, 2, 'thirty-five')]]} lastColor={OK} />
        <EqSplit x={860} y={395} size={64} color={RED} parts={[[Wd('fails ='), w(scene, 3, 'fails')], [Wd('all 3 through one corner'), w(scene, 3, 'all')]]} />
        <EqSplit x={860} y={520} parts={[[T`${vc('B')}:`, w(scene, 4, 'three')], [T`3 \text{ of } 4`, w(scene, 4, 'three')], [T`\to 4`, w(scene, 4, 'four', 1)]]} />
        <EqSplit x={860} y={600} parts={[[T`${tc('C')}:`, w(scene, 5, 'corner')], [T`3 \text{ of } 4`, w(scene, 5, 'corner')], [T`\to 4`, w(scene, 5, 'four')]]} />
        <EqSplit x={860} y={680} parts={[[T`4 + 4`, w(scene, 5, 'more')], [T`= 8`, w(scene, 5, 'eight')]]} />
        <EqSplit x={860} y={760} parts={[[T`35 -`, w(scene, 5, 'thirty-five')], ['8', w(scene, 5, 'eight')], [T`= 27`, w(scene, 5, 'twenty-seven')]]} lastColor={OK} />
        <Chip x={1450} y={767} start={w(scene, 5, 'same')} color={OK} size={48}>same answer!</Chip>
      </Win>
      <Chip x={870} y={400} start={w(scene, 6, 'when', 1)} color={OK} soft size={52} pad="12px 32px">
        <span style={{ whiteSpace: 'normal', display: 'block', width: 880, lineHeight: 1.25 }}>almost every pick works → count the misses</span>
      </Chip>
    </>
  );
};

// ---------- traps ----------
/** A trap card: the box + everything inside it (page coordinates); `dimAt` dims it when another card is voiced. */
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; dimAt: number; children: React.ReactNode }> = ({ x, y, w: ww, h, start, dimAt, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const o = ease(f, start, 8) * (1 - 0.6 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </div>
  );
};
const HeadChip: React.FC<{ x: number; y: number; value: string; start: number; strikeAt: number }> = ({ x, y, value, start, strikeAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {f >= start && (
        <div style={{ position: 'absolute', left: x, top: y, border: `5px solid ${RED}`, borderRadius: 22, padding: '2px 28px', fontSize: 64, fontWeight: 900, color: RED, background: '#fff', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%' }}>{value}</div>
      )}
      <Strike x={x - 6} y={y + 62} w={value.length * 38 + 70} start={strikeAt} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const pairs = ['BA · BC', 'BA · p', 'BA · q', 'BC · p', 'BC · q', 'p · q'];
  const cols = ['CA', 'CB', 's', 't'];
  const cx = (j: number) => 1290 + j * 140;
  const redAt = w(scene, 5, 'b');
  const L6 = L(5), L7 = L(6);
  return (
    <>
      <TrapCard x={60} y={125} w={780} h={225} start={w(scene, 0, 'nine')} dimAt={L(1)}>
        <HeadChip x={95} y={150} value="9" start={w(scene, 0, 'nine')} strikeAt={w(scene, 0, 'c', 0, 8)} />
        <EqSplit x={290} y={158} parts={[[T`3 \times 3 = 9`, w(scene, 0, 'counting')]]} />
        <Label x={95} y={262} start={w(scene, 0, 'case')} size={52} color={RED}>only case 1</Label>
      </TrapCard>
      <TrapCard x={60} y={360} w={780} h={225} start={w(scene, 1, 'eighteen')} dimAt={L(2)}>
        <HeadChip x={95} y={385} value="18" start={w(scene, 1, 'eighteen')} strikeAt={w(scene, 1, 'c', 0, 8)} />
        <EqSplit x={290} y={393} parts={[[T`9 + 9`, w(scene, 1, 'leaving')], [T`= 18`, w(scene, 1, 'out')]]} />
        <Label x={95} y={497} start={w(scene, 1, 'out', 0, 4)} size={52} color={RED}>case 1 missing</Label>
      </TrapCard>
      <TrapCard x={60} y={595} w={780} h={225} start={w(scene, 2, 'thirty-six')} dimAt={L(3)}>
        <HeadChip x={95} y={620} value="36" start={w(scene, 2, 'thirty-six')} strikeAt={w(scene, 2, 'nine', 0, 14)} />
        <EqSplit x={290} y={628} parts={[['27', w(scene, 2, 'twenty-seven')], [T`+ 9`, w(scene, 2, 'plus')], [T`= 36`, w(scene, 2, 'nine', 0, 8)]]} />
        <Chip x={95} y={730} start={w(scene, 2, 'side')} color={C.ink} soft size={48} pad="4px 22px">case 1</Chip>
        <Chip x={330} y={730} start={w(scene, 2, 'twice')} color={RED} size={48} pad="4px 22px">counted again</Chip>
      </TrapCard>
      {/* the 24 card, lines 4-7 */}
      <TrapCard x={880} y={125} w={1000} h={700} start={w(scene, 3, 'twenty-four')} dimAt={INF}>
        <HeadChip x={915} y={148} value="24" start={w(scene, 3, 'twenty-four')} strikeAt={w(scene, 6, 'missing', 0, 14)} />
        <Win to={L(4)}>
          <EqSplit x={915} y={250} size={62} parts={[[Wd('2'), w(scene, 3, 'two')], [Wd('of the'), w(scene, 3, 'of')], [Wd('4'), w(scene, 3, 'four')], [Wd('lines at B'), w(scene, 3, 'b')]]} />
          <EqSplit x={915} y={330} size={62} parts={[[Wd('×'), w(scene, 3, 'and')], [Wd('1'), w(scene, 3, 'one')], [Wd('of the'), w(scene, 3, 'of', 1)], [Wd('4'), w(scene, 3, 'four', 1)], [Wd('lines at C'), w(scene, 3, 'c')]]} />
        </Win>
        <Win from={L(4)} to={L6}>
          {pairs.map((p, i) => (
            <Chip key={p} x={915 + (i % 3) * 292} y={255 + Math.floor(i / 3) * 92} start={w(scene, 4, 'six') + i * 8} color={VIO} soft size={48} minW={262}>{p}</Chip>
          ))}
          <EqSplit x={915} y={470} parts={[[T`6 \times`, w(scene, 4, 'six', 1)], ['4', w(scene, 4, 'four', 1)], [T`= 24`, w(scene, 4, 'twenty-four')]]} />
          <Chip x={915} y={590} start={w(scene, 4, 'fakes')} color={RED} size={56}>fakes!</Chip>
        </Win>
        <Win from={L6} to={L7}>
          {cols.map((n, j) => (
            <div key={n} style={{ position: 'absolute', left: cx(j) - 50, top: 150, width: 100, textAlign: 'center', fontSize: 50, fontWeight: 900, color: TEAL, fontStyle: j > 1 ? 'italic' : 'normal' }}>{n}</div>
          ))}
          {pairs.map((p, i) => (
            <div key={p}>
              <div style={{ position: 'absolute', left: 915, top: 245 + i * 60, fontSize: 48, fontWeight: 800, color: VIO }}>{p}</div>
              {cols.map((n, j) => {
                const bad = j === 1 && f >= redAt;
                return (
                  <div key={n} style={{ position: 'absolute', left: cx(j) - 32, top: 252 + i * 60, width: 64, height: 46, borderRadius: 14, boxSizing: 'border-box', background: bad ? RED : '#eef0f6', border: bad ? 'none' : '3px solid #dde1ec', color: '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '44px' }}>{bad ? '✗' : ''}</div>
                );
              })}
            </div>
          ))}
          <Label x={cx(1) - 40} y={610} start={w(scene, 5, 'six')} size={56} color={f >= redAt ? RED : C.ink}>6</Label>
          <Label x={915} y={685} w={940} start={w(scene, 5, 'all')} size={48} color={RED}>C's line = BC → all through B, or a repeat</Label>
        </Win>
        <Win from={L(4)}>
          <div style={{ position: 'absolute', left: 915, top: 750, display: 'flex', gap: 40, fontSize: 48, fontWeight: 800, fontStyle: 'italic' }}>
            <span style={{ color: VIO }}>p, q from B</span>
            <span style={{ color: TEAL }}>s, t from C</span>
          </div>
        </Win>
        <Win from={L7}>
          <EqSplit x={915} y={470} parts={[[T`6 \times 4 = 24`, L7]]} color={RED} />
          <Strike x={909} y={510} w={400} start={L7 + 10} />
          <GhostCase start={w(scene, 6, 'two')} />
          <Chip x={935} y={600} start={w(scene, 6, 'missing')} color={RED} size={60}>missing!</Chip>
        </Win>
      </TrapCard>
    </>
  );
};
const GhostCase: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: 935 + (1 - p) * 300, top: 300, width: 880, boxSizing: 'border-box', opacity: p * 0.9, border: `6px dashed ${TEAL}`, borderRadius: 26, padding: '28px 36px', fontSize: 52, fontWeight: 900, color: TEAL, background: 'rgba(12,194,129,0.07)' }}>
      Case 3: 2 from C + 1 from B
    </div>
  );
};

// ---------- variant ----------
const FVB = { s: 0.95, tx: -45, ty: 40 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FVB} variant pulses={[
      { ids: ['b1', 'b2', 'b3'], at: w(scene, 0, 'three'), gap: 8, color: 'rgba(123,97,255,0.55)' },
      { ids: ['c1', 'c2'], at: w(scene, 0, 'two'), gap: 8, color: 'rgba(12,194,129,0.55)' },
    ]} />
    <EqSplit x={1180} y={300} size={64} parts={[[T`${vc('B')}:`, w(scene, 0, 'b')], [Wd('3'), w(scene, 0, 'three')], [Wd('segments to AC'), w(scene, 0, 'segments')]]} />
    <EqSplit x={1180} y={390} size={64} parts={[[T`${tc('C')}:`, w(scene, 0, 'c', 1)], [Wd('2'), w(scene, 0, 'two')], [Wd('segments to AB'), w(scene, 0, 'to', 1)]]} />
    <Chip x={1180} y={540} start={at(scene, 1)} color={VIO} soft size={60}>How many triangles?</Chip>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FV} variant />
    <div style={{ position: 'absolute', left: 900, top: 135, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
      B sends 3 segments to AC, C sends 2 to AB. How many triangles?
    </div>
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = at(scene, 5);
  const pn = ['BA · p', 'BA · q', 'BA · r', 'p · q', 'p · r', 'q · r'];
  return (
    <>
      <Fig {...FV} variant paints={paintVar(0)} lbl={{ b1: 0, b2: 0, b3: 0, c1: 0, c2: 0 }} pulses={[
        { ids: ['BA', 'b1', 'b2', 'b3'], at: w(scene, 0, 'five'), gap: 5, color: 'rgba(123,97,255,0.5)' },
        { ids: ['CA', 'c1', 'c2'], at: w(scene, 0, 'four'), gap: 5, color: 'rgba(12,194,129,0.5)' },
        { ids: ['BC'], at: w(scene, 0, 'shared'), color: 'rgba(245,165,36,0.6)' },
      ]} />
      <EqSplit x={900} y={125} parts={[[T`${vc('B')}:`, w(scene, 0, 'corner')], [T`5 \text{ lines}`, w(scene, 0, 'five')]]} />
      <EqSplit x={900} y={195} parts={[[T`${tc('C')}:`, w(scene, 0, 'corner', 1)], [T`4 \text{ lines}`, w(scene, 0, 'four')]]} />
      <EqSplit x={900} y={270} parts={[[T`5 + 4 - 1`, w(scene, 0, 'shared')], [T`= 8 \text{ lines}`, w(scene, 0, 'eight')]]} />
      <EqSplit x={900} y={350} parts={[[T`\text{Case 1:}`, w(scene, 1, 'case')], ['4', w(scene, 1, 'four')], [T`\times 3`, w(scene, 1, 'three')], [T`= 12`, w(scene, 1, 'twelve')]]} lastColor={OK} />
      {pn.map((p, i) => (
        <Chip key={p} x={900 + (i % 3) * 215} y={430 + Math.floor(i / 3) * 78} start={w(scene, 2, 'six') + i * 6} color={VIO} soft size={48} pad="4px 12px" minW={200}>{p}</Chip>
      ))}
      <EqSplit x={900} y={585} parts={[[T`\text{Case 2:}`, w(scene, 2, 'case')], ['6', w(scene, 2, 'six')], [T`\times 3`, w(scene, 2, 'times')], [T`= 18`, w(scene, 2, 'eighteen')]]} lastColor={OK} />
      <EqSplit x={900} y={665} parts={[[T`\text{Case 3:}`, w(scene, 3, 'case')], ['3', w(scene, 3, 'three', 1)], [T`\times 4`, w(scene, 3, 'times')], [T`= 12`, w(scene, 3, 'twelve')]]} lastColor={OK} />
      <EqSplit x={900} y={750} size={66} parts={[['12', w(scene, 4, 'twelve')], ['+ 18', w(scene, 4, 'eighteen')], ['+ 12', w(scene, 4, 'twelve', 1)], [T`= 42`, end]]} lastColor={OK} />
      <Confetti x={1690} y={470} start={end} seed={42} />
      <Badge x={1690} y={470} value="42" start={end} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Fig s={0.62} tx={-60} ty={170} paints={paintMain(0)} />
      <Label x={860} y={170} w={1010} start={w(scene, 0, 'every')} end={L3 + 400} size={56} weight={900}>Every triangle = 3 lines.</Label>
      <Label x={860} y={250} w={1010} start={w(scene, 0, 'sort')} end={L3 + 400} size={56} color={VIO}>Sort them by the corner each line comes from.</Label>
      <Label x={860} y={450} w={1040} start={w(scene, 1, 'three')} end={L3 + 400} size={56} weight={900} color={RED}>3 lines through one corner<br />→ no triangle.</Label>
      <Label x={860} y={600} w={1010} start={w(scene, 1, 'count')} end={L3 + 400} size={56} color={OK}>Count the misses, or skip them case by case.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Have a great one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-lines': Lines,
  'sol1-cases': Cases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure, lines coloured by corner. No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 0.62;
  const tx = 56 - 220 * s;
  const ty = 100 - 150 * s;
  const tr = (p: Pt): Pt => [tx + s * p[0], ty + s * p[1]];
  const col = (id: string) => (id === 'BC' ? AMB2 : id[0] === 'b' || id === 'BA' ? VIO : TEAL);
  const lab = (p: Pt, dx: number, dy: number, t: string) => {
    const [x, y] = tr(p);
    return <text key={t} x={x + dx} y={y + dy} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">{t}</text>;
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Overlaps Count', <span key="u" style={{ color: RED }}>Too!</span>]}>
      <svg width={720} height={560} viewBox="0 0 720 560" style={{ margin: '0 -30px' }}>
        {Object.entries(SEG_MAIN).map(([id, seg]) => {
          const [a, b] = seg.map(tr);
          return <line key={id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col(id)} strokeWidth={9} strokeLinecap="round" />;
        })}
        {lab(PA, 0, -48, 'A')}
        {lab(PB, -34, 28, 'B')}
        {lab(PC, 34, 28, 'C')}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
