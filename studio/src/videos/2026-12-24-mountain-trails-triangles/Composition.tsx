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

export const SLUG = '2026-12-24-mountain-trails-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = '#333333';
const VIO = '#7b61ff'; // slanted lines
const TEAL = '#0cc281'; // flat lines
const AMB = '#f5a524';
const OK = C.green;
const RED = C.red;
const GREY = '#c4c9d6';
const BLU = '#3c83f6';
const cl = (x: number) => Math.max(0, Math.min(1, x));

// ---------- word timing (words.json: frame of each spoken word, relative to its line start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth occurrence of a spoken word / consecutive words in line i (throws when absent). */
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

const Wd = (t: string) => <span>{t}</span>;
const Col = (c: string, t: string) => <span style={{ color: c }}>{t}</span>;

// ---------- the figure ----------
type Pt = [number, number];
type Seg = [Pt, Pt];
type Geo = { feet: number[]; cuts: number[] };
const MAIN: Geo = { feet: [340, 620, 840, 1140, 1580], cuts: [420, 610] };
const VAR: Geo = { feet: [340, 760, 1120, 1580], cuts: [340, 500, 650] };
const APEX: Pt = [880, 140];
const BASE = 800;
const xAt = (foot: number, y: number) => 880 + ((foot - 880) * (y - 140)) / 660;
/** S0.. = slanted lines left to right (S0, last = outer sides); F0.. = flat lines top to bottom (last = bottom side). */
const segsOf = (g: Geo) => {
  const r: Record<string, Seg> = {};
  g.feet.forEach((x, i) => { r[`S${i}`] = [APEX, [x, BASE]]; });
  [...g.cuts, BASE].forEach((y, k) => { r[`F${k}`] = [[xAt(g.feet[0], y), y], [xAt(g.feet[g.feet.length - 1], y), y]]; });
  return r;
};
const SEG_MAIN = segsOf(MAIN);
const SEG_VAR = segsOf(VAR);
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
type Ext = { id: string; at: number; until?: number; color: string };
type Piece = { fl: number; i: number; at: number; until?: number; color: string };
type Arc = { a: number; b: number; at: number; until?: number; color: string };
type FigProps = {
  tx: number; ty: number; s: number; variant?: boolean; paints?: Paint[]; pulses?: Pulse[]; tris?: TriHL[]; dots?: Dot[];
  exts?: Ext[]; pieces?: Piece[]; arcs?: Arc[]; nums?: number; bare?: boolean;
};

const paintAll = (at0 = 0, variant = false): Paint[] => {
  const g = variant ? VAR : MAIN;
  return [
    { ids: g.feet.map((_, i) => `S${i}`), at: at0, color: VIO },
    { ids: [...g.cuts, BASE].map((_, i) => `F${i}`), at: at0, color: TEAL },
  ];
};

const Fig: React.FC<FigProps> = ({ tx, ty, s, variant = false, paints = [], pulses = [], tris = [], dots = [], exts = [], pieces = [], arcs = [], nums = INF }) => {
  const f = useCurrentFrame();
  const g = variant ? VAR : MAIN;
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
  const outline = [APEX, [g.feet[0], BASE] as Pt, [g.feet[g.feet.length - 1], BASE] as Pt].map(tr);
  const numPos = (i: number): Pt => { const [x, y] = tr([g.feet[i], BASE]); return [x, y + 52]; };
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <polygon points={outline.map((p) => p.join(',')).join(' ')} fill="rgba(60,131,246,0.07)" />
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
      {exts.map((e, i) => {
        if (f < e.at || (e.until !== undefined && f >= e.until)) return null;
        const y = tr(segs[e.id][0])[1];
        const x0 = tr([300, 0])[0];
        const x1 = tr([1640, 0])[0];
        const o = ease(f, e.at, 10) * (e.until === undefined ? 1 : 1 - ease(f, e.until - 8, 8));
        return <line key={`e${i}`} x1={x0} y1={y} x2={x1} y2={y} stroke={e.color} strokeWidth={5} strokeDasharray="22 16" strokeLinecap="round" opacity={0.8 * o} />;
      })}
      {ids.map((id) => {
        const [a, b] = segs[id].map(tr);
        const [pv] = pulseOf(id);
        return <line key={id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={colorOf(id)} strokeWidth={4 + 5 * pv} strokeLinecap="round" />;
      })}
      {pieces.map((p, i) => {
        if (f < p.at || (p.until !== undefined && f >= p.until)) return null;
        const y = tr(segs[`F${p.fl}`][0])[1];
        const [x0] = tr([xAt(g.feet[p.i], [...g.cuts, BASE][p.fl]), 0]);
        const [x1] = tr([xAt(g.feet[p.i + 1], [...g.cuts, BASE][p.fl]), 0]);
        const o = ease(f, p.at, 8) * (p.until === undefined ? 1 : 1 - ease(f, p.until - 8, 8));
        return <line key={`p${i}`} x1={x0} y1={y} x2={x1} y2={y} stroke={p.color} strokeWidth={16} strokeLinecap="round" opacity={0.85 * o} />;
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
      {f >= nums && g.feet.map((_, i) => {
        const [x, y] = numPos(i);
        return <text key={`n${i}`} x={x} y={y} fontSize={52} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central" opacity={ease(f, nums, 8)}>{i + 1}</text>;
      })}
      {arcs.map((a, i) => {
        if (f < a.at || (a.until !== undefined && f >= a.until)) return null;
        const [xa, ya] = numPos(a.a);
        const [xb] = numPos(a.b);
        const y0 = ya + 40;
        const dx = Math.abs(xb - xa);
        const o = ease(f, a.at, 10) * (a.until === undefined ? 1 : 1 - ease(f, a.until - 8, 8));
        return <path key={`a${i}`} d={`M ${xa} ${y0} Q ${(xa + xb) / 2} ${y0 + 30 + 0.16 * dx} ${xb} ${y0}`} fill="none" stroke={a.color} strokeWidth={7} strokeLinecap="round" opacity={0.9 * o} />;
      })}
    </svg>
  );
};

const FQ = { s: 0.62, tx: -150, ty: 120 }; // figure on the left half, rows on the right
const RX = 900; // x of the right-hand rows

// ---------- building blocks ----------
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

/** How many of `times` have passed: a live counter that reaches its number as that number is said. */
const Count: React.FC<{ times: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  return <span>{times.filter((t) => f >= t).length}</span>;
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

// ---------- question card and the five choice chips ----------
const CHOICES: [string, string][] = [['A', '10'], ['B', '20'], ['C', '27'], ['D', '30'], ['E', '40']];
const ChipsRow: React.FC<{ size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - pulses[i]) / 26));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {l} {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QBlock: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; chips?: { pulses?: number[]; start?: number } }> = ({ x, y, w: ww, sz, m1 = INF, m2 = INF, m3 = INF, chips }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
        In the triangle shown, {mk(m1, 'three segments go from the top corner to the bottom side')}, and {mk(m2, 'two segments parallel to the bottom side cross the triangle')}. {mk(m3, 'How many triangles of any size are in the figure?')}
      </div>
      {chips && <div style={{ marginTop: 22 }}><ChipsRow size={sz} pulses={chips.pulses} start={chips.start ?? 6} /></div>}
    </div>
  );
};

// ---------- intro ----------
const INTRO = { s: 0.9, tx: 96, ty: 24 };
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig {...INTRO} pulses={[{ ids: ['S1', 'S2', 'S3'], at: w(scene, 0, 'trails'), gap: 8 }]} />
    <Chip x={90} y={205} start={w(scene, 0, 'how many')} color={VIO} soft size={56}>How many triangles?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const tB = w(scene, 1, 'three');
  const tC = w(scene, 2, 'two');
  const pulses = [w(scene, 4, 'ten'), w(scene, 4, 'twenty'), w(scene, 4, 'twenty seven'), w(scene, 4, 'thirty'), w(scene, 4, 'forty')];
  return (
    <>
      <Fig s={lerp(INTRO.s, FQ.s)} tx={lerp(INTRO.tx, FQ.tx)} ty={lerp(INTRO.ty, FQ.ty)} pulses={[{ ids: ['S1', 'S2', 'S3'], at: tB, gap: 8 }, { ids: ['F0', 'F1'], at: tC, gap: 10 }]} />
      <QBlock x={RX} y={140} w={980} sz={48} m1={tB} m2={tC} m3={w(scene, 3, 'how')} chips={{ pulses, start: 6 }} />
    </>
  );
};

// ---------- asked + pauses: question, choices and figure together ----------
const FP = { s: 0.42, tx: -83, ty: 490 };
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FP} />
    <QBlock x={60} y={136} w={1360} sz={48} chips={{}} />
    <Chip x={650} y={610} start={w(scene, 0, 'any')} color={VIO} soft size={56}>any size counts</Chip>
    <Chip x={650} y={722} start={w(scene, 1, 'every')} color={VIO} soft size={56}>every side on a drawn line</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FP} />
    <QBlock x={60} y={136} w={1360} sz={48} chips={{}} />
    <Countdown scene={scene} seconds={5} x={1660} y={450} tick={TICK} />
  </>
);

// ---------- solution 1: which lines can be sides ----------
const Lines: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const paints: Paint[] = [
    { ids: ['S0', 'S4'], at: w(scene, 1, 'outer'), color: VIO },
    { ids: ['S1', 'S2', 'S3'], at: w(scene, 1, 'trails'), color: VIO },
    { ids: ['F0', 'F1'], at: w(scene, 2, 'crossing'), color: TEAL },
    { ids: ['F2'], at: w(scene, 2, 'bottom'), color: TEAL },
  ];
  const pulses: Pulse[] = [
    { ids: ['S0', 'S4'], at: w(scene, 1, 'outer'), gap: 6, color: 'rgba(123,97,255,0.5)' },
    { ids: ['S1', 'S2', 'S3'], at: w(scene, 1, 'trails'), gap: 8, color: 'rgba(123,97,255,0.5)' },
    { ids: ['F0', 'F1', 'F2'], at: w(scene, 2, 'flat'), gap: 10, color: 'rgba(12,194,129,0.5)' },
    { ids: ['S1', 'S2', 'S3'], at: w(scene, 4, 'meet'), gap: 6, color: 'rgba(239,67,67,0.55)' },
    { ids: ['S1', 'S3'], at: w(scene, 5, 'two'), gap: 10, color: 'rgba(123,97,255,0.5)' },
    { ids: ['F1'], at: w(scene, 5, 'one', 1), color: 'rgba(12,194,129,0.5)' },
  ];
  const exts: Ext[] = [
    { id: 'F0', at: w(scene, 3, 'meet'), until: at(scene, 4), color: TEAL },
    { id: 'F1', at: w(scene, 3, 'meet'), until: at(scene, 4), color: TEAL },
  ];
  const dots: Dot[] = [{ a: 'S0', b: 'S1', at: w(scene, 4, 'point'), until: at(scene, 5), color: RED }];
  return (
    <>
      <Fig {...FQ} paints={paints} pulses={pulses} exts={exts} dots={dots} tris={[{ ids: ['S1', 'S3', 'F1'], at: w(scene, 5, 'flat'), color: BLU }]} />
      <Label x={RX} y={140} start={w(scene, 0, 'sides')} end={L2} size={52}>every side lies on a drawn line</Label>
      <EqSplit x={RX} y={140} color={VIO} size={64} parts={[[Wd('5'), w(scene, 1, 'five')], [Wd('slanted lines'), w(scene, 1, 'slant')]]} />
      <EqSplit x={RX} y={240} color={TEAL} size={64} parts={[[Wd('3'), w(scene, 2, 'three')], [Wd('flat lines'), w(scene, 2, 'flat')]]} />
      <EqSplit x={RX} y={340} size={64} parts={[[Wd('at most'), w(scene, 3, 'most')], [Col(TEAL, '1 flat'), w(scene, 3, 'one')]]} />
      <EqSplit x={RX} y={440} color={RED} size={64} parts={[[Wd('one point:'), w(scene, 4, 'point')], [Wd('no triangle'), w(scene, 4, 'so')]]} />
      <EqSplit x={RX} y={570} size={64} parts={[[Col(VIO, '2 slanted'), w(scene, 5, 'two')], [Wd('+'), w(scene, 5, 'and')], [Col(TEAL, '1 flat'), w(scene, 5, 'one', 1)]]} />
    </>
  );
};

// ---------- solution 1: count the pairs ----------
const Count1: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const dim = L(2);
  const paints: Paint[] = [
    ...paintAll(0),
    { ids: ['S0', 'S2', 'S4'], at: dim, until: L(4), color: GREY },
  ];
  const nums = w(scene, 0, 'five');
  const arcs: Arc[] = [1, 2, 3, 4].map((b, i): Arc => ({ a: 0, b, at: w(scene, 0, 'four', 0) + i * 9, until: L(1), color: VIO }));
  const tris: TriHL[] = [
    { ids: ['S1', 'S3', 'F0'], at: w(scene, 2, 'small'), until: w(scene, 2, 'medium', 0, -4), color: BLU },
    { ids: ['S1', 'S3', 'F1'], at: w(scene, 2, 'medium'), until: w(scene, 2, 'large', 0, -4), color: BLU },
    { ids: ['S1', 'S3', 'F2'], at: w(scene, 2, 'large'), until: L(4) - 8, color: BLU },
  ];
  return (
    <>
      <Fig {...FQ} paints={paints} nums={nums} arcs={arcs} tris={tris}
        pulses={[
          { ids: ['S0'], at: w(scene, 0, 'each'), color: 'rgba(123,97,255,0.6)' },
          { ids: ['S1', 'S3'], at: w(scene, 1, 'once'), gap: 22, color: 'rgba(123,97,255,0.6)' },
          { ids: ['F0', 'F1', 'F2'], at: w(scene, 2, 'all'), gap: 8, color: 'rgba(12,194,129,0.5)' },
        ]} />
      <div style={{ position: 'absolute', left: 60, top: 740 }}>
        <ChipsRow size={48} greenAt={w(scene, 4, 'thirty')} start={L(1)} />
      </div>
      <EqSplit x={RX} y={140} parts={[['5', w(scene, 0, 'five', 1)], [T`\times\: 4`, w(scene, 0, 'four', 1)], [T`= 20`, w(scene, 0, 'twenty')]]} />
      <Chip x={RX} y={240} start={w(scene, 1, 'pair')} color={VIO} soft size={52} minW={200}>2 &amp; 4</Chip>
      <Chip x={RX + 225} y={240} start={w(scene, 1, 'twice')} color={VIO} soft size={52} minW={200}>4 &amp; 2</Chip>
      <Label x={RX + 460} y={250} start={w(scene, 1, 'twice')} size={48} color={RED}>same pair</Label>
      <EqSplit x={RX} y={345} parts={[['20', w(scene, 1, 'cut')], [T`\div\: 2`, w(scene, 1, 'half')], [T`= 10 \text{ pairs}`, w(scene, 1, 'ten')]]} lastColor={OK} />
      <Label x={RX} y={446} start={w(scene, 2, 'all')} size={52} color={TEAL}>all 3 flat lines</Label>
      <Chip x={RX} y={525} start={w(scene, 2, 'small')} color={BLU} size={52}>small</Chip>
      <Chip x={RX + 210} y={525} start={w(scene, 2, 'medium')} color={BLU} size={52}>medium</Chip>
      <Chip x={RX + 485} y={525} start={w(scene, 2, 'large')} color={BLU} size={52}>large</Chip>
      <EqSplit x={RX} y={640} size={66} parts={[['10', w(scene, 3, 'ten')], [T`\times\: 3`, w(scene, 3, 'three')], [T`= 30`, w(scene, 4, 'thirty')]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: level by level ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const spots = (k: number): [string, string][] => Array.from({ length: 5 - k }, (_, a): [string, string] => [`S${a}`, `S${a + k}`]);
  const lerpT = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => Math.round(a + ((b - a) * i) / (n - 1)));
  const g1 = lerpT(w(scene, 2, 'one'), w(scene, 2, 'four'), 4);
  const g2 = lerpT(w(scene, 2, 'two'), w(scene, 2, 'three'), 3);
  const g3 = [w(scene, 3, 'three'), w(scene, 3, 'two')];
  const g4 = [w(scene, 3, 'just')];
  const groups: [number, number[], number][] = [
    [1, g1, w(scene, 2, 'two', 0, -4)],
    [2, g2, L(3)],
    [3, g3, w(scene, 3, 'all')],
    [4, g4, L(4)],
  ];
  const tris: TriHL[] = groups.flatMap(([k, ts, gEnd]) =>
    spots(k).map(([a, b], j): TriHL => ({ ids: [a, b, 'F2'], at: ts[j], until: j + 1 < ts.length ? ts[j + 1] : gEnd, color: BLU, ghost: true, ghostTo: gEnd + 24 })));
  const paints: Paint[] = [
    ...paintAll(0),
    { ids: ['F2'], at: w(scene, 1, 'bottom'), until: L(5), color: AMB },
  ];
  const pieces: Piece[] = [
    ...[0, 1, 2, 3].map((i): Piece => ({ fl: 2, i, at: w(scene, 1, 'four') + i * 9, until: L(2), color: i % 2 ? AMB : BLU })),
    ...[0, 1, 2, 3].map((i): Piece => ({ fl: 1, i, at: w(scene, 5, 'four') + i * 6, until: w(scene, 5, 'ten'), color: i % 2 ? AMB : BLU })),
    ...[0, 1, 2, 3].map((i): Piece => ({ fl: 0, i, at: w(scene, 5, 'four') + 26 + i * 6, until: w(scene, 5, 'ten') + 10, color: i % 2 ? AMB : BLU })),
  ];
  const L7 = w(scene, 7, 'when', 1);
  return (
    <>
      <Fig {...FQ} paints={paints} tris={tris} pieces={pieces} pulses={[
        { ids: ['F2', 'F1', 'F0'], at: w(scene, 0, 'flat'), gap: 14, color: 'rgba(12,194,129,0.55)' },
        { ids: ['F1'], at: w(scene, 5, 'ten'), color: 'rgba(245,165,36,0.6)' },
        { ids: ['F0'], at: w(scene, 5, 'ten', 1), color: 'rgba(245,165,36,0.6)' },
      ]} />
      <Label x={RX} y={140} start={w(scene, 0, 'every')} end={L(1)} size={52} w={960}>every triangle stands on a flat line</Label>
      <Win to={L7}>
        <EqSplit x={RX} y={140} end={L(5)} parts={[[Wd('bottom side:'), w(scene, 1, 'bottom')], [Wd('4 pieces'), w(scene, 1, 'four')]]} />
        <EqSplit x={RX} y={225} end={L(5)} parts={[[Wd('1 piece →'), g1[0]], [<Count key="c" times={g1} />, g1[0]]]} />
        <EqSplit x={RX} y={310} end={L(5)} parts={[[Wd('2 pieces →'), g2[0]], [<Count key="c" times={g2} />, g2[0]]]} />
        <EqSplit x={RX} y={395} end={L(5)} parts={[[Wd('3 pieces →'), g3[0]], [<Count key="c" times={g3} />, g3[0]]]} />
        <EqSplit x={RX} y={480} end={L(5)} parts={[[Wd('4 pieces →'), w(scene, 3, 'all')], [<Count key="c" times={g4} />, g4[0]]]} />
        <EqSplit x={RX} y={570} end={L(5)} parts={[['4', w(scene, 4, 'four')], [T`+\: 3`, w(scene, 4, 'three')], [T`+\: 2`, w(scene, 4, 'two')], [T`+\: 1`, w(scene, 4, 'one')], [T`= 10`, w(scene, 4, 'ten')]]} lastColor={OK} />
        <EqSplit x={RX} y={550} parts={[[Wd('bottom:'), L(5)], [T`4+3+2+1`, L(5)], [T`= 10`, L(5)]]} lastColor={OK} />
        <EqSplit x={RX} y={440} parts={[[Wd('middle:'), w(scene, 5, 'ten')], [Wd('10'), w(scene, 5, 'ten')]]} />
        <EqSplit x={RX} y={340} parts={[[Wd('top:'), w(scene, 5, 'ten', 1)], [Wd('10'), w(scene, 5, 'ten', 1)]]} />
        <EqSplit x={RX} y={670} size={66} parts={[['3', w(scene, 6, 'three')], [T`\times\: 10`, w(scene, 6, 'ten')], [T`= 30`, w(scene, 6, 'thirty')]]} lastColor={OK} />
      </Win>
      <Chip x={RX} y={400} start={L7} color={OK} soft size={52} pad="12px 32px">
        <span style={{ whiteSpace: 'normal', display: 'block', width: 700, lineHeight: 1.25 }}>good for pointing at each triangle as you count</span>
      </Chip>
    </>
  );
};

// ---------- traps ----------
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
        <div style={{ position: 'absolute', left: x, top: y, border: `5px solid ${RED}`, borderRadius: 22, padding: '2px 26px', fontSize: 60, fontWeight: 900, color: RED, background: '#fff', whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%' }}>{value}</div>
      )}
      <Strike x={x - 6} y={y + 58} w={value.length * 34 + 60} start={strikeAt} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const CX = 900;
  const paints: Paint[] = [
    ...paintAll(0),
    { ids: ['F0', 'F1'], at: w(scene, 0, 'both'), until: L(1), color: GREY },
    { ids: ['F0'], at: w(scene, 1, 'one'), until: L(2), color: GREY },
  ];
  const ghost = (k: number, t: number): TriHL => ({ ids: ['S0', 'S4', `F${k}`], at: t, until: L(4) - 4, color: RED });
  const tris: TriHL[] = [
    ghost(0, w(scene, 2, 'widest')),
    ghost(1, w(scene, 2, 'every')),
    ghost(2, w(scene, 2, 'level')),
  ];
  return (
    <>
      <Fig {...FQ} paints={paints} tris={tris} pulses={[{ ids: ['F0', 'F1', 'F2'], at: w(scene, 4, 'three'), gap: 10, color: 'rgba(12,194,129,0.55)' }]} />
      <TrapCard x={CX} y={120} w={980} h={135} start={w(scene, 0, 'ten')} dimAt={L(1)}>
        <HeadChip x={CX + 35} y={144} value="A 10" start={w(scene, 0, 'ten')} strikeAt={w(scene, 0, 'left')} />
        <Label x={CX + 300} y={152} start={w(scene, 0, 'only')} size={52} color={RED}>only the bottom side</Label>
      </TrapCard>
      <TrapCard x={CX} y={267} w={980} h={135} start={w(scene, 1, 'twenty')} dimAt={L(2)}>
        <HeadChip x={CX + 35} y={291} value="B 20" start={w(scene, 1, 'twenty')} strikeAt={w(scene, 1, 'twenty', 1, 16)} />
        <EqSplit x={CX + 300} y={297} parts={[['2', w(scene, 1, 'two', 1)], [T`\times\: 10`, w(scene, 1, 'ten')], [T`= 20`, w(scene, 1, 'twenty', 1)]]} />
      </TrapCard>
      <TrapCard x={CX} y={414} w={980} h={135} start={w(scene, 2, 'twenty seven')} dimAt={L(4)}>
        <HeadChip x={CX + 35} y={438} value="C 27" start={w(scene, 2, 'twenty seven')} strikeAt={w(scene, 3, 'twenty seven', 0, 14)} />
        <Chip x={CX + 300} y={442} start={w(scene, 2, 'missed')} end={w(scene, 3, 'three')} color={RED} size={52}>widest one missing</Chip>
        <EqSplit x={CX + 300} y={444} parts={[['3', w(scene, 3, 'three')], [T`\times\: 9`, w(scene, 3, 'nine', 1)], [T`= 27`, w(scene, 3, 'twenty seven')]]} />
      </TrapCard>
      <TrapCard x={CX} y={561} w={980} h={244} start={w(scene, 4, 'forty')} dimAt={INF}>
        <HeadChip x={CX + 35} y={583} value="E 40" start={w(scene, 4, 'forty')} strikeAt={w(scene, 4, 'but', 0, 4)} />
        <EqSplit x={CX + 300} y={589} parts={[['4', w(scene, 4, 'four')], [T`\times\: 10`, w(scene, 4, 'levels')], [T`= 40`, w(scene, 4, 'levels', 0, 12)]]} />
        <Chip x={CX + 35} y={694} start={w(scene, 4, 'only')} color={TEAL} size={52}>only 3 flat lines</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FQ} variant pulses={[
      { ids: ['S1', 'S2'], at: w(scene, 0, 'two'), gap: 8, color: 'rgba(123,97,255,0.55)' },
      { ids: ['F0', 'F1', 'F2'], at: w(scene, 0, 'three'), gap: 8, color: 'rgba(12,194,129,0.55)' },
    ]} />
    <EqSplit x={RX} y={280} size={64} parts={[[Wd('2'), w(scene, 0, 'two')], [Wd('trails'), w(scene, 0, 'trails')]]} />
    <EqSplit x={RX} y={380} size={64} parts={[[Wd('3'), w(scene, 0, 'three')], [Wd('crossing segments'), w(scene, 0, 'cross')]]} />
    <Chip x={RX} y={540} start={w(scene, 1, 'how')} color={VIO} soft size={60}>How many triangles?</Chip>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FQ} variant />
    <div style={{ position: 'absolute', left: RX, top: 135, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
      2 trails run down from the top corner, 3 segments cross, parallel to the bottom. How many triangles of any size?
    </div>
    <Countdown scene={scene} seconds={5} x={1390} y={640} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = w(scene, 3, 'twenty');
  const paints: Paint[] = [
    { ids: ['S0', 'S3'], at: w(scene, 0, 'outer'), color: VIO },
    { ids: ['S1', 'S2'], at: w(scene, 0, 'trails'), color: VIO },
    { ids: ['F0', 'F1', 'F2'], at: w(scene, 1, 'crossing'), color: TEAL },
    { ids: ['F3'], at: w(scene, 1, 'bottom'), color: TEAL },
  ];
  return (
    <>
      <Fig {...FQ} variant paints={paints} pulses={[
        { ids: ['S0', 'S3'], at: w(scene, 0, 'outer'), gap: 6, color: 'rgba(123,97,255,0.5)' },
        { ids: ['S1', 'S2'], at: w(scene, 0, 'trails'), gap: 8, color: 'rgba(123,97,255,0.5)' },
        { ids: ['F0', 'F1', 'F2', 'F3'], at: w(scene, 1, 'flat'), gap: 10, color: 'rgba(12,194,129,0.5)' },
      ]} />
      <EqSplit x={RX} y={140} color={VIO} size={64} parts={[[Wd('4'), w(scene, 0, 'four')], [Wd('slanted lines'), w(scene, 0, 'four')]]} />
      <EqSplit x={RX} y={240} parts={[['4', w(scene, 0, 'four', 1)], [T`\times\: 3`, w(scene, 0, 'three')], [T`\div\: 2`, w(scene, 0, 'half')], [T`= 6 \text{ pairs}`, w(scene, 0, 'six')]]} lastColor={OK} />
      <EqSplit x={RX} y={380} color={TEAL} size={64} parts={[[Wd('3'), w(scene, 1, 'three')], [Wd('+ 1'), w(scene, 1, 'bottom')], [Wd('= 4 flat lines'), w(scene, 1, 'four')]]} />
      <EqSplit x={RX} y={520} size={66} parts={[['6', w(scene, 2, 'six')], [T`\times\: 4`, w(scene, 2, 'four')], [T`= 24`, end]]} lastColor={OK} />
      <Confetti x={1640} y={640} start={end} seed={24} />
      <Badge x={1640} y={640} value="24" start={end} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const hi = w(scene, 1, 'happy');
  return (
    <>
      <Win to={hi + 6}>
        <Fig {...FQ} paints={paintAll(0)} />
        <Label x={RX} y={170} w={980} start={w(scene, 0, 'ask')} size={56} weight={900}>Which lines can be the sides?</Label>
        <Label x={RX} y={330} w={980} start={w(scene, 0, 'count')} size={56} color={VIO}>Count each kind, then multiply.</Label>
        <Label x={RX} y={490} w={980} start={w(scene, 1, 'draw')} size={56} color={OK}>Draw your own mountain!</Label>
      </Win>
      <SignOff start={hi} text="Happy hiking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-lines': Lines,
  'sol1-count': Count1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure on a soft mountain tint, plain dark lines. No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 0.55;
  const tx = 10 - 340 * s;
  const ty = 40;
  const tr = (p: Pt): Pt => [tx + s * p[0], ty + s * p[1]];
  const outline = [APEX, [340, BASE] as Pt, [1580, BASE] as Pt].map(tr);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Lost Count', <span key="u" style={{ color: RED }}>Yet?</span>]}>
      <svg width={720} height={560} viewBox="0 0 720 560" style={{ margin: '0 -30px' }}>
        <polygon points={outline.map((p) => p.join(',')).join(' ')} fill="rgba(60,131,246,0.14)" />
        {Object.entries(SEG_MAIN).map(([id, seg]) => {
          const [a, b] = seg.map(tr);
          return <line key={id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />;
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
