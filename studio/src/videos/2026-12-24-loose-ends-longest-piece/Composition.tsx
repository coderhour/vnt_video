import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { MAIN, MAIN_CUT, MAIN_DOTS, VAR_CUT, VAR_DOTS, pose, type Chain } from './fold';
import WORDS from './words.json';

export const SLUG = '2026-12-24-loose-ends-longest-piece';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLUE = C.blue;
const INK = C.ink;
const PAPER = '#fffaf0';
const PIECE_COL = [TEAL, VIO, AMB, BLUE];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). A missing phrase throws. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks (HTML) ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A strip of paper {mk(m1, '24 cm long')} is {mk(m2, 'folded in half, and then folded in half again')}. The folded strip is {mk(m3, 'cut straight across')}, {mk(m4, '1 cm from the end where the two loose ends of the strip are')}. What is the length of the longest piece, in cm?
    </div>
  );
};
const CHOICES = ['2', '6', '8', '10', '12'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- SVG pieces ----------
const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>{children}</svg>
);
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 7, 7));

const Scissors: React.FC<{ x: number; y: number; k?: number; open?: number; o?: number }> = ({ x, y, k = 1, open = 14, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`} opacity={o} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round">
    <g transform={`rotate(${open})`}><line x1={0} y1={-62} x2={0} y2={66} /><circle cx={0} cy={-80} r={17} /></g>
    <g transform={`rotate(${-open})`}><line x1={0} y1={-62} x2={0} y2={66} /><circle cx={0} cy={-80} r={17} /></g>
    <circle r={7} fill={INK} stroke="none" />
  </g>
);
const CutLine: React.FC<{ x: number; y1: number; y2: number; start: number; dur?: number; end?: number; k?: number; scissors?: boolean }> = ({ x, y1, y2, start, dur = 36, end = INF, k = 1, scissors = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const ye = y1 + (y2 - y1) * p;
  const o = 1 - ease(f, end - 7, 7);
  const snip = p < 1 ? 8 + 8 * Math.sin(f * 0.9) : 14;
  return (
    <Svg o={o}>
      <line x1={x} y1={y1} x2={x} y2={ye} stroke={INK} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
      {scissors && <Scissors x={x} y={ye - 66 * k} k={k} open={snip} o={p < 1 ? 1 : 1 - ease(f, start + dur + 6, 10)} />}
    </Svg>
  );
};
const FoldBlock: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <rect x={x} y={y} width={w} height={h} rx={10} fill={PAPER} stroke={INK} strokeWidth={5} opacity={o} />
);
const Arrow: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string }> = ({ x1, x2, y, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const xe = x1 + (x2 - x1) * p;
  return (
    <Svg>
      <g stroke={color} strokeWidth={12} strokeLinecap="round" fill="none" opacity={p}>
        <line x1={x1} y1={y} x2={xe} y2={y} />
        <path d={`M ${xe - 30} ${y - 26} L ${xe} ${y} L ${xe - 30} ${y + 26}`} />
      </g>
    </Svg>
  );
};
/** Brace under (or over) a span: ends at x0, x1, y = the line, d = hook length (+ down, - up). */
const Brace: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; color?: string; d?: number }> = ({ x0, x1, y, start, end = INF, color = OK, d = 18 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <Svg o={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}><path d={`M ${x0 + 4} ${y} v ${d} H ${x1 - 4} v ${-d}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" /></Svg>;
};

// ---------- front view: a flat strip folds in half twice into a solid packet ----------
/** Flat strip of width W at (x0, y), height h. p1 = first fold, p2 = second fold (0..1). The packet is W/4 wide. Tips: coloured ends of the strip. */
const FoldStrip: React.FC<{ x0: number; y: number; W: number; h: number; p1: number; p2: number; tips?: number }> = ({ x0, y, W, h, p1, p2, tips = 0 }) => {
  const q = W / 4;
  const c1 = Math.cos(Math.PI * p1), c2 = Math.cos(Math.PI * p2);
  const t1 = `translate(${x0 + 2 * q},0) scale(${c1},1) translate(${-(x0 + 2 * q)},0)`;
  const t2 = `translate(${x0 + q},0) scale(${c2},1) translate(${-(x0 + q)},0)`;
  const R = (k: number) => <rect x={x0 + k * q} y={y} width={q} height={h} rx={6} fill={PAPER} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
  const tipW = Math.min(30, q * 0.12);
  if (p1 <= 0 && p2 <= 0) {
    return (
      <g>
        <rect x={x0} y={y} width={W} height={h} rx={6} fill={PAPER} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />
        <g opacity={tips}>
          <rect x={x0} y={y} width={tipW} height={h / 2} fill={TEAL} />
          <rect x={x0 + W - tipW} y={y + h / 2} width={tipW} height={h / 2} fill={AMB} />
        </g>
      </g>
    );
  }
  return (
    <g>
      {R(0)}
      <g transform={t1}>{R(3)}</g>
      <g transform={t2}><g transform={t1}>{R(2)}</g></g>
      <g transform={t2}>{R(1)}</g>
      <g opacity={tips}>
        <rect x={x0} y={y} width={tipW} height={h / 2} fill={TEAL} />
        <g transform={t1}><rect x={x0 + 4 * q - tipW} y={y + h / 2} width={tipW} height={h / 2} fill={AMB} /></g>
      </g>
    </g>
  );
};
const FS_W = 1152, FS_X = 560, FS_H = 72;

// ---------- side view of the stack (levels from the fold engine) ----------
const lvY = (ch: Chain, i: number) => -44 * ch.st[ch.st.length - 1].L[i];
type SideProps = {
  ch?: Chain; prog: number[]; tx: number; ty: number; s?: number; o?: number; colorAt?: number;
  dots?: typeof MAIN_DOTS; dotAt?: (piece: number) => number; dotCol?: (piece: number) => string; pulse?: (piece: number) => number;
  bendAt?: Record<number, number>; bendCol?: string; tipsAt?: number; glowEnd?: number; cut?: number;
};
const SideStack: React.FC<SideProps> = ({ ch = MAIN, prog, tx, ty, s = 1, o = 1, colorAt = INF, dots = [], dotAt = () => INF, dotCol = () => INK, pulse = () => INF, bendAt = {}, bendCol = OK, tipsAt = INF, glowEnd = INF }) => {
  const f = useCurrentFrame();
  const segs = pose(ch, prog);
  const grey = 1 - ease(f, colorAt, 10);
  const pt = (x: number, y: number) => [tx + s * x, ty + s * y] as const;
  const folded = prog.every((p) => p >= 1);
  return (
    <Svg o={o}>
      {segs.slice(0, -1).map((a, i) => {
        const b = segs[i + 1];
        const hot = f >= (bendAt[i] ?? INF);
        const [x1, y1] = pt(a.x2, a.y2);
        const [x2, y2] = pt(b.x1, b.y1);
        const common = { fill: 'none', stroke: hot ? bendCol : '#6b7487', strokeWidth: hot ? 10 : 5, strokeLinecap: 'round' as const };
        if (Math.abs(x1 - x2) < 2 && Math.abs(y1 - y2) > 2) {
          const dir = a.x2 < (ch.cuts[ch.cuts.length - 1] / 8) ? -1 : 1;
          const bulge = dir * (14 + (Math.abs(y1 - y2) / (44 * s)) * 6) * Math.max(1, s * 0.8);
          return <path key={i} d={`M ${x1} ${y1} C ${x1 + bulge} ${y1} ${x1 + bulge} ${y2} ${x2} ${y2}`} {...common} />;
        }
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} {...common} />;
      })}
      {segs.map((a, i) => {
        const [x1, y1] = pt(a.x1, a.y1);
        const [x2, y2] = pt(a.x2, a.y2);
        return (
          <g key={i} strokeWidth={12} strokeLinecap="round">
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8d9ab3" opacity={grey} />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={PIECE_COL[i]} opacity={1 - grey} />
          </g>
        );
      })}
      {tipsAt < INF && [[0, 'x1', TEAL], [3, 'x2', AMB]].map(([i, k, col]) => {
        const a = segs[i as number];
        const [cx, cy] = k === 'x1' ? pt(a.x1, a.y1) : pt(a.x2, a.y2);
        return <circle key={i as number} cx={cx} cy={cy} r={16 + 4 * Math.sin(Math.max(0, f - tipsAt) / 6) * (f >= glowEnd ? 1 : 0)} fill={col as string} stroke="#fff" strokeWidth={4} opacity={ease(f, tipsAt, 8)} />;
      })}
      {folded && dots.map((d) => {
        const a = segs[d.i];
        const at0 = dotAt(d.i);
        if (f < at0) return null;
        const [cx, cy] = pt(a.x1 + d.u * (a.x2 - a.x1), a.y1 + d.u * (a.y2 - a.y1));
        const pl = pulse(d.i) < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(d.i)) / 26))) : 0;
        return <circle key={d.i} cx={cx} cy={cy} r={(12 + 9 * pl)} fill={dotCol(d.i)} stroke="#fff" strokeWidth={3} opacity={Math.min(1, pop(f, at0))} />;
      })}
    </Svg>
  );
};

// ---------- open strip (design coords: x = 240 + k*cm, y 430..520); StripView moves it ----------
const PX = (cm: number, k = 60) => 240 + k * cm;
const StripView: React.FC<{ s?: number; ox?: number; oy?: number; o?: number; children: React.ReactNode }> = ({ s = 1, ox = 240, oy = 430, o = 1, children }) => (
  <Svg o={o}>
    <g transform={`translate(${ox - 240 * s},${oy - 430 * s}) scale(${s})`}>{children}</g>
  </Svg>
);
const Base: React.FC<{ k?: number; L?: number }> = ({ k = 60, L = 24 }) => <rect x={240} y={430} width={k * L} height={90} rx={10} fill={PAPER} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
const Tick: React.FC<{ x: number; start: number; end?: number; drop?: boolean; color?: string; w?: number }> = ({ x, start, end = INF, drop = false, color = INK, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return <line x1={x} x2={x} y1={416 - (drop ? (1 - p) * 40 : 0)} y2={534 - (drop ? (1 - p) * 40 : 0)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={p} />;
};
const Crease: React.FC<{ x: number; color: string; start: number; end?: number; w?: number }> = ({ x, color, start, end = INF, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <line x1={x} x2={x} y1={405} y2={545} stroke={color} strokeWidth={w} strokeDasharray="16 10" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
/** Tinted piece of the strip between two x (design coords). */
const Seg: React.FC<{ a: number; b: number; start: number; end?: number; col: string; op?: number }> = ({ a, b, start, end = INF, col, op = 0.28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <rect x={a + 2} y={432} width={b - a - 4} height={86} fill={col} opacity={op * ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
const NumTxt: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = INK, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={color} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} fontFamily="inherit">{children}</text>;
};

/** A bent bar (two halves, one folded over the other) that opens to twice its length around the hinge at x + half. */
const OpenBar: React.FC<{ x: number; y: number; half: number; start: number; openAt?: number; dur?: number; end?: number; h?: number; colA?: string; colB?: string }> = ({ x, y, half, start, openAt = start + 18, dur = 40, end = INF, h = 52, colA = TEAL, colB = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, openAt, dur);
  const hx = x + half, hy = y + h / 2;
  return (
    <Svg o={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      <rect x={x} y={y} width={half} height={h} rx={8} fill={colA} stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${180 * (1 - p)} ${hx} ${hy}) translate(0 ${-14 * (1 - p)})`}>
        <rect x={hx} y={y} width={half} height={h} rx={8} fill={colB} fillOpacity={0.9} stroke={INK} strokeWidth={4} />
      </g>
      <circle cx={hx} cy={hy} r={9} fill={INK} />
    </Svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = wf(scene, 0, 'longest piece');
  return (
    <>
      <Svg>
        <FoldBlock x={240} y={430} w={1440} h={90} o={0.2} />
        <FoldBlock x={780} y={430} w={360} h={90} />
        <line x1={888} x2={888} y1={380} y2={570} stroke={INK} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
        <Scissors x={888} y={330} k={1.1} open={6 + 7 * Math.sin(f / 7)} />
      </Svg>
      <Chip x={960} y={650} center start={chip} color={VIO} size={68}>Longest piece?</Chip>
    </>
  );
};

/** Question figure: strip -> packet, cut at 0.3 of the packet (off-scale on purpose). */
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const FY = 620;
  const pulses = ['two', 'six', 'eight', 'ten', 'twelve'].map((w) => wf(scene, 3, w, 0, 0, w === 'two' ? 0 : 0));
  const a1 = wf(scene, 1, 'folded in half');
  const a2 = wf(scene, 1, 'again', 0, -26);
  const q = FS_W / 4;
  const cx = FS_X + 0.3 * q;
  const cutStart = wf(scene, 2, 'cut', 0, 4);
  return (
    <>
      <QCard w={1800} sz={48} y={130} m1={wf(scene, 1, 'twenty four')} m2={a1} m3={cutStart} m4={wf(scene, 2, 'end')} />
      <ChoiceRow x={900} y={410} size={54} pulses={pulses} />
      <Svg><FoldStrip x0={FS_X} y={FY} W={FS_W} h={FS_H} p1={ease(f, a1, 28)} p2={ease(f, a2, 28)} /></Svg>
      <Label x={FS_X + FS_W / 2} y={FY - 80} start={wf(scene, 1, 'twenty four')} end={a1 + 10} size={52} weight={900}>24 cm</Label>
      <CutLine x={cx} y1={FY - 36} y2={FY + FS_H + 30} start={cutStart} dur={36} k={0.8} />
      <Brace x0={FS_X} x1={cx} y={FY + FS_H + 14} start={wf(scene, 2, 'one centimeter')} d={22} />
      <Label x={FS_X + 0.15 * q} y={FY + FS_H + 46} start={wf(scene, 2, 'one centimeter')} size={52} color={OK} weight={900}>1 cm</Label>
      <Chip x={60} y={FY + 4} start={wf(scene, 2, 'two loose')} color={AMB} size={52}>two loose ends</Chip>
      <Arrow x1={506} x2={546} y={FY + FS_H / 2} start={wf(scene, 2, 'two loose')} color={AMB} />
      <Label x={FS_X + q + 120} y={FY + 6} start={cutStart + 20} center={false} size={48} color={C.muted}>not to scale</Label>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const FY = 620, X0 = 100, W = 1000, q = W / 4;
  const L2 = at(scene, 1);
  const a1 = wf(scene, 0, 'once', 0, 4);
  const cx = X0 + 0.3 * q;
  const cut = a1 + 72; // only after the second fold
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={900} y={410} size={54} />
      <Svg><FoldStrip x0={X0} y={FY} W={W} h={64} p1={ease(f, a1, 30)} p2={ease(f, a1 + 40, 30)} tips={ease(f, 6, 12)} /></Svg>
      <Svg o={ease(f, cut, 10)}><line x1={cx} x2={cx} y1={FY - 30} y2={FY + 94} stroke={INK} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" /></Svg>
      <Label x={X0 + 0.15 * q} y={FY + 98} start={cut} size={52} color={OK} weight={900}>1 cm</Label>
      <Label x={X0 + q + 60} y={FY + 2} start={cut} center={false} size={48} color={C.muted}>not to scale</Label>
      <Chip x={X0 + W + 120} y={FY - 40} start={wf(scene, 0, 'same')} color={TEAL} soft size={50}>loose ends: same end</Chip>
      <Chip x={X0 + W + 120} y={FY + 60} start={L2} color={VIO} size={56}>Goal: longest piece</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const q = 300, X0 = 560, FY = 650;
  return (
    <>
      <QCard w={1300} sz={48} y={120} />
      <ChoiceRow x={60} y={500} size={48} />
      <Svg>
        <FoldBlock x={X0} y={FY} w={q} h={72} />
        <line x1={X0 + 0.3 * q} x2={X0 + 0.3 * q} y1={FY - 28} y2={FY + 90} stroke={INK} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
      </Svg>
      <Label x={X0 + 0.15 * q} y={FY + 94} start={0} size={52} color={OK} weight={900}>1 cm</Label>
      <Chip x={60} y={FY - 6} start={0} color={AMB} size={52}>two loose ends</Chip>
      <Arrow x1={506} x2={546} y={FY + 36} start={0} color={AMB} />
      <Label x={X0 + q + 60} y={FY + 6} start={0} center={false} size={48} color={C.muted}>not to scale</Label>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ----- solution 1 -----
const Folds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const SY0 = 172, STY = 700;
  const p1 = ease(f, w(1, 'brings', 0, -4), 40);
  const p2 = ease(f, w(2, 'second', 0, 0), 40);
  const both = [p1, p2];
  const walk0 = ease(f, w(3, 'six', 0, -2), 26);
  const walk1 = ease(f, w(3, 'then', 0, 0), 26);
  const segs = pose(MAIN, [1, 1]);
  const bend = ease(f, w(3, 'then', 0, -14), 14); // round the crease at 6, along the drawn curve
  const dx = 240 + segs[0].x2 * walk0 * (1 - walk1) + 96 * bend * (1 - bend);
  const dy = STY + segs[1].y1 * (3 * bend ** 2 - 2 * bend ** 3);
  const glow = w(4, 'crease');
  return (
    <>
      <StripView oy={SY0}>
        <Base />
        <Crease x={PX(12)} color={VIO} start={w(1, 'middle')} />
        <Crease x={PX(6)} color={TEAL} start={w(3, 'six')} />
        <Crease x={PX(18)} color={TEAL} start={w(3, 'six')} />
        <Tick x={PX(0)} start={w(0, 'zero')} w={10} color={TEAL} />
        <Tick x={PX(24)} start={w(0, 'twenty four')} w={10} color={AMB} />
      </StripView>
      <Label x={PX(0)} y={SY0 + 116} start={w(0, 'zero')} size={56} weight={900} color={TEAL}>0</Label>
      <Label x={PX(24)} y={SY0 + 116} start={w(0, 'twenty four')} size={56} weight={900} color={AMB}>24</Label>
      <Label x={PX(12)} y={SY0 + 116} start={w(1, 'twelve')} size={56} weight={900} color={VIO}>12</Label>
      <Brace x0={PX(0)} x1={PX(12)} y={SY0 + 212} start={w(2, 'twelve')} end={L(3)} color={VIO} d={-18} />
      <Label x={PX(6)} y={SY0 + 222} start={w(2, 'twelve')} end={L(3)} size={56} weight={900} color={VIO}>12</Label>
      <SideStack prog={both} tx={240} ty={STY} colorAt={INF} tipsAt={w(1, 'loose')} glowEnd={w(4, 'crease')} bendAt={{ 1: glow }} />
      <Win from={w(2, 'six')} to={INF}>
        <Brace x0={240} x1={600} y={STY + 40} start={w(2, 'six')} color={TEAL} />
        <Label x={420} y={STY + 62} start={w(2, 'six')} size={56} weight={900} color={TEAL}>6</Label>
      </Win>
      <Svg o={walk0 > 0 ? 1 - ease(f, glow, 8) : 0}><circle cx={dx} cy={dy} r={20} fill={INK} stroke="#fff" strokeWidth={4} /></Svg>
      <EqSplit x={720} y={SY0 + 215} size={64} parts={[[T`6 + 6 =`, w(3, 'twelve')], [T`12`, w(3, 'twelve')]]} lastColor={VIO} />
      <Label x={700} y={STY - 120} center={false} w={1000} start={glow} size={52} color={OK} weight={900}>loose ends and the crease: same end</Label>
    </>
  );
};

const PIECES_CM: [number, number][] = [[0, 1], [1, 11], [11, 13], [13, 23], [23, 24]];
const Marks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const STY = 770, OY = 334;
  const end = lineEnd(scene, 6);
  const t1 = w(1, 'one', 0, 0), t23 = w(1, 'twenty three');
  const t11 = w(2, 'eleven'), t13 = w(2, 'thirteen');
  const ans = w(6, 'ten');
  const ch = (a: number, b: number) => (a + b) / 2;
  const bendC = [AMB, OK, OK, AMB];
  const dotAt = (piece: number) => [L(0) + 40, w(2, 'eleven', 0, -10), w(2, 'eleven', 0, -10), L(0) + 40][piece];
  const pulse = (piece: number) => [t1 - 6, t11 - 4, t13 - 4, t23 - 4][piece];
  return (
    <>
      <ChoiceRow x={190} y={130} size={52} greenAt={ans} />
      <SideStack prog={[1, 1]} tx={240} ty={STY} dots={MAIN_DOTS} dotAt={dotAt} dotCol={(i) => bendC[i]} pulse={pulse} />
      <CutLine x={240 + MAIN_CUT} y1={540} y2={STY + 40} start={w(0, 'cut', 0, 4)} dur={34} k={1} />
      <Label x={680} y={STY - 90} center={false} start={w(3, 'four')} size={52} color={INK}>4 layers</Label>
      <StripView oy={OY} o={ease(f, t1 - 14, 10)}>
        <Base />
        {PIECES_CM.map(([a, b], i) => <Seg key={i} a={PX(a)} b={PX(b)} start={L(3)} col={i % 2 ? OK : AMB} op={i % 2 ? 0.2 : 0.4} />)}
        <Tick x={PX(1)} start={t1} color={AMB} w={10} />
        <Tick x={PX(23)} start={t23} color={AMB} w={10} />
        <Tick x={PX(11)} start={t11} color={OK} w={10} />
        <Tick x={PX(13)} start={t13} color={OK} w={10} />
        <Crease x={PX(12)} color={VIO} start={t11} end={L(3)} w={5} />
        <NumTxt x={PX(1)} y={398} start={t1 + 4} color={AMB}>1</NumTxt>
        <NumTxt x={PX(23)} y={398} start={t23 + 4} color={AMB}>23</NumTxt>
        <NumTxt x={PX(11)} y={398} start={t11 + 4} color={OK}>11</NumTxt>
        <NumTxt x={PX(13)} y={398} start={t13 + 4} color={OK}>13</NumTxt>
        <NumTxt x={ch(PX(0), PX(1))} y={492} start={w(4, 'end')} color={INK} size={52}>1</NumTxt>
        <NumTxt x={ch(PX(23), PX(24))} y={492} start={w(4, 'one')} color={INK} size={52}>1</NumTxt>
        <NumTxt x={ch(PX(11), PX(13))} y={492} start={w(4, 'two', 0, 0, 1)} color={INK} size={52}>2</NumTxt>
      </StripView>
      <Brace x0={PX(1)} x1={PX(11)} y={OY + 100} start={w(5, 'one to eleven', 0, -4)} />
      <Brace x0={PX(13)} x1={PX(23)} y={OY + 100} start={w(5, 'thirteen', 0, -4)} />
      <Label x={ch(PX(1), PX(11))} y={OY + 130} start={w(5, 'one to eleven', 0, -4)} end={ans} size={64} weight={900} color={OK}>?</Label>
      <Label x={ch(PX(13), PX(23))} y={OY + 130} start={w(5, 'thirteen', 0, -4)} end={ans} size={64} weight={900} color={OK}>?</Label>
      <Label x={ch(PX(1), PX(11))} y={OY + 130} start={ans} size={64} weight={900} color={OK}>10</Label>
      <Label x={ch(PX(13), PX(23))} y={OY + 130} start={ans} size={64} weight={900} color={OK}>10</Label>
      <EqSplit x={1000} y={620} size={64} parts={[[T`1 + 10 + 2 + 10 + 1 =`, w(7, 'one')], [T`24`, w(7, 'twenty four')]]} lastColor={OK} />
      <Chime start={end} />
    </>
  );
};

// ----- solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const S = 2, TX = 200, TY = 600;
  const cutX = TX + S * MAIN_CUT;
  const lev = (n: number) => TY - S * 44 * n;
  return (
    <>
      <SideStack prog={[1, 1]} tx={TX} ty={TY} s={S} colorAt={0} bendAt={{ 0: w(2, 'creases'), 2: w(2, 'creases') }} />
      <CutLine x={cutX} y1={lev(3) - 70} y2={TY + 40} start={w(1, 'snip')} dur={30} k={1.1} />
      <Label x={TX + 360 * S + 60} y={TY - 130} center={false} start={w(2, 'creases')} end={L(4)} size={52} color={OK} weight={900}>joined</Label>
      <Win from={L(0)} to={INF}>
        <Brace x0={TX} x1={TX + 360 * S} y={TY + 60} start={w(0, 'six')} end={L(1)} color={TEAL} />
        <Label x={TX + 180 * S} y={TY + 86} start={w(0, 'six')} end={L(1)} size={56} weight={900} color={TEAL}>6</Label>
      </Win>
      <EqSplit x={1000} y={130} size={64} parts={[[T`\dfrac{24}{4} =`, w(0, 'twenty four')], [T`6`, w(0, 'six')]]} lastColor={TEAL} end={L(5)} />
      <Brace x0={TX} x1={cutX} y={TY + 60} start={w(1, 'one')} color={AMB} />
      <Brace x0={cutX} x1={TX + 360 * S} y={TY + 60} start={w(1, 'five')} color={OK} />
      <Label x={(TX + cutX) / 2} y={TY + 86} start={w(1, 'one')} size={56} weight={900} color={AMB}>1</Label>
      <Label x={(cutX + TX + 360 * S) / 2} y={TY + 86} start={w(1, 'five')} size={56} weight={900} color={OK}>5</Label>
      <Win from={L(3)} to={w(4, 'short')}>
        <OpenBar x={1000} y={560} half={250} start={w(3, 'five')} colA={TEAL} colB={VIO} />
        <EqSplit x={1000} y={340} size={64} parts={[[T`5 + 5 =`, w(3, 'five', 0, 0, 1)], [T`10`, w(3, 'ten')]]} lastColor={OK} />
      </Win>
      <Win from={w(4, 'short')} to={w(5, 'when', 0, 0, 1)}>
        <OpenBar x={1000} y={560} half={50} start={w(4, 'one plus one')} colA={AMB} colB={VIO} />
        <EqSplit x={1000} y={340} size={64} parts={[[T`1 + 1 =`, w(4, 'one plus one')], [T`2`, w(4, 'two')]]} lastColor={AMB} />
      </Win>
      <Win from={w(5, 'when', 0, 0, 1)} to={INF}>
        <div style={{ position: 'absolute', left: 980, top: 300, width: 880, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: VIO }}>Pick it when:</span> you need only the longest piece
        </div>
      </Win>
    </>
  );
};

// ----- traps -----
const TS = 0.5556, TOX = 560, TOY = 175; // mini reference strip (24 cm = 800 px)
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const mx = (cm: number) => TOX + cm * 60 * TS;
  const cardY = 340;
  const hab = w(5, 'put'); // the habit card waits, so trap E's result stays readable
  const bx = (cm: number) => PX(cm);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Card x={360} y={cardY} w={1200} h={140} start={0} />
        <EqSplit x={420} y={cardY + 30} size={72} parts={[[T`\mathrm{A}\cdot 2`, w(0, 'two')], [W('= the piece 11 to 13'), w(0, 'short')]]} color={RED} lastColor={INK} />
        <Strike x={410} y={cardY + 88} w={190} start={w(0, 'not')} />
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Card x={360} y={cardY} w={1200} h={140} start={L(1)} />
        <EqSplit x={420} y={cardY + 30} size={72} parts={[[T`\mathrm{B}\cdot 6`, w(1, 'six')], [T`= 24 \div 4`, w(1, 'four equal')]]} color={RED} lastColor={INK} />
        <Strike x={410} y={cardY + 88} w={190} start={w(2, 'but')} />
        <Label x={960} y={540} start={w(2, 'layers')} end={L(3)} size={56} color={OK} weight={900}>still joined</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Card x={360} y={cardY} w={1200} h={140} start={L(3)} />
        <EqSplit x={420} y={cardY + 30} size={72} parts={[[T`\mathrm{C}\cdot 8`, w(3, 'eight')], [T`= 10 - 2`, w(3, 'with')]]} color={RED} lastColor={INK} />
        <Strike x={410} y={cardY + 88} w={190} start={w(3, 'with', 0, 10)} />
      </Win>
      <Win from={L(4)} to={hab}>
        <Card x={360} y={cardY} w={1200} h={140} start={L(4)} />
        <EqSplit x={420} y={cardY + 30} size={72} parts={[[T`\mathrm{E}\cdot 12`, w(4, 'twelve')], [W('= half the strip'), w(4, 'half')]]} color={RED} lastColor={INK} />
        <Strike x={410} y={cardY + 88} w={230} start={w(4, 'but')} />
        <EqSplit x={960} y={540} center size={64} parts={[[T`12 - 1 - 1 =`, w(4, 'one off')], [T`10`, w(4, 'each')]]} lastColor={OK} />
      </Win>
      <Win from={hab} to={INF}>
        <Card x={300} y={330} w={1320} h={300} start={hab} color={TEAL} />
        <Label x={960} y={360} start={w(5, 'put')} size={64} weight={900}>1. Mark every cut on the open strip</Label>
        <Label x={960} y={480} start={w(5, 'measure')} size={64} weight={900} color={TEAL}>2. Measure every piece</Label>
      </Win>
      <StripView s={TS} ox={TOX} oy={TOY} o={vis(f, 0, hab)}>
        <Base />
        {/* A: the piece 11-13 */}
        <Seg a={bx(11)} b={bx(13)} start={w(0, 'short')} end={L(1)} col={AMB} op={0.5} />
        <NumTxt x={bx(12)} y={600} start={w(0, 'two')} end={L(1)} color={AMB} size={96}>2</NumTxt>
        {/* B: the four equal parts */}
        {[6, 12, 18].map((c, i) => <Crease key={c} x={bx(c)} color={i === 1 ? VIO : TEAL} start={w(1, 'four equal')} end={L(3)} w={14} />)}
        {/* C: marks at 2 and 10 */}
        <Tick x={bx(2)} start={w(3, 'two centimeters')} end={L(4)} color={RED} w={16} />
        <Tick x={bx(10)} start={w(3, 'two centimeters')} end={L(4)} color={RED} w={16} />
        <NumTxt x={bx(6)} y={600} start={w(3, 'with')} end={L(4)} color={RED} size={96}>8</NumTxt>
        {/* E: half the strip, one off each end */}
        <Seg a={bx(0)} b={bx(12)} start={w(4, 'half')} end={hab} col={RED} op={0.22} />
        <Tick x={bx(1)} start={w(4, 'one off')} end={hab} color={OK} w={16} />
        <Tick x={bx(11)} start={w(4, 'one off', 0, 12)} end={hab} color={OK} w={16} />
      </StripView>
      <Svg o={vis(f, w(2, 'layers'), L(3))}>
        {[6, 12, 18].map((c, i) => <LinkIcon key={c} x={mx(c)} y={TOY + 90} start={w(2, 'layers') + i * 5} />)}
      </Svg>
    </>
  );
};
const W = (t: string) => <span>{t}</span>;
const LinkIcon: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${pop(f, start)})`} fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round">
      <rect x={-34} y={-14} width={42} height={28} rx={14} />
      <rect x={-8} y={-14} width={42} height={28} rx={14} />
    </g>
  );
};

// ----- variant -----
const VarCard: React.FC<{ w: number; sz: number; y: number; m1?: number; m2?: number }> = ({ w, sz, y, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A strip of paper {mk(m1, '40 cm long')} is folded in half twice, the same way. It is cut straight across, {mk(m2, '3 cm from the end with the two loose ends')}. <b style={{ color: VIO }}>How long is the longest piece, in cm?</b>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const FY = 600, X0 = 560, W = 1152, q = W / 4;
  const a1 = wf(scene, 0, 'folded in half');
  const cx = X0 + 0.4 * q;
  const cs = wf(scene, 1, 'cut', 0, 0);
  return (
    <>
      <Chip x={60} y={130} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <VarCard w={1800} sz={54} y={240} m1={wf(scene, 0, 'forty')} m2={wf(scene, 1, 'three')} />
      <Svg><FoldStrip x0={X0} y={FY} W={W} h={FS_H} p1={ease(f, a1, 28)} p2={ease(f, a1 + 34, 28)} /></Svg>
      <Label x={X0 + W / 2} y={FY - 80} start={wf(scene, 0, 'forty')} end={a1 + 10} size={52} weight={900}>40 cm</Label>
      <CutLine x={cx} y1={FY - 36} y2={FY + FS_H + 30} start={cs} dur={34} k={0.8} />
      <Label x={X0 + q + 120} y={FY + 6} start={cs + 20} center={false} size={48} color={C.muted}>not to scale</Label>
      <Brace x0={X0} x1={cx} y={FY + FS_H + 14} start={wf(scene, 1, 'three')} d={20} />
      <Label x={X0 + 0.2 * q} y={FY + FS_H + 42} start={wf(scene, 1, 'three')} size={52} color={OK} weight={900}>3 cm</Label>
      <Chip x={60} y={FY + 4} start={wf(scene, 1, 'two loose')} color={AMB} size={52}>two loose ends</Chip>
      <Arrow x1={506} x2={546} y={FY + FS_H / 2} start={wf(scene, 1, 'two loose')} color={AMB} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={TEAL} size={50}>Your turn!</Chip>
    <VarCard w={1240} sz={48} y={230} />
    <Svg>
      <FoldBlock x={100} y={640} w={600} h={64} />
      <FoldBlock x={900} y={640} w={150} h={64} />
      <rect x={900} y={640} width={14} height={64} fill={AMB} />
      <line x1={900} x2={900} y1={616} y2={634} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
      <line x1={960} x2={960} y1={612} y2={732} stroke={INK} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
    </Svg>
    <Label x={400} y={570} start={0} size={52} weight={900}>40 cm</Label>
    <Label x={900} y={550} start={0} size={52} weight={900} color={AMB}>loose ends</Label>
    <Brace x0={900} x1={960} y={718} start={0} />
    <Label x={930} y={744} start={0} size={52} weight={900} color={OK}>3 cm</Label>
    <Label x={400} y={740} start={0} size={48} color={C.muted}>not to scale</Label>
    <Arrow x1={730} x2={860} y={672} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 2);
  const S = 2, TX = 200, TY = 600;
  const cutX = TX + S * VAR_CUT;
  const VM = [3, 17, 23, 37];
  const vx = (cm: number) => PX(cm, 36);
  const stackO = 1 - ease(f, L(3) + 6, 10);
  return (
    <>
      <Win from={0} to={L(3) + 14}>
        <SideStack prog={[1, 1]} tx={TX} ty={TY} s={S} colorAt={0} o={stackO} bendAt={{ 0: w(1, 'crease'), 2: w(1, 'crease') }} />
      </Win>
      <CutLine x={cutX} y1={TY - 334} y2={TY + 40} start={w(0, 'snip')} dur={30} end={L(3)} k={1.1} />
      <EqSplit x={1000} y={130} size={64} parts={[[T`\dfrac{40}{4} =`, w(0, 'forty')], [T`10`, w(0, 'ten')]]} lastColor={TEAL} end={L(3)} />
      <Win from={w(0, 'ten')} to={L(3)}>
        <Brace x0={TX} x1={TX + 360 * S} y={TY + 60} start={w(0, 'ten')} color={TEAL} />
        <Label x={TX + 180 * S} y={TY + 86} start={w(0, 'ten')} size={56} weight={900} color={TEAL}>10</Label>
      </Win>
      <Win from={w(0, 'three')} to={L(3)}>
        <Brace x0={TX} x1={cutX} y={TY + 150} start={w(0, 'three')} color={AMB} />
        <Label x={(TX + cutX) / 2} y={TY + 172} start={w(0, 'three')} size={56} weight={900} color={AMB}>3</Label>
      </Win>
      <Win from={w(0, 'seven')} to={L(3)}>
        <Brace x0={cutX} x1={TX + 360 * S} y={TY + 150} start={w(0, 'seven')} color={OK} />
        <Label x={(cutX + TX + 360 * S) / 2} y={TY + 172} start={w(0, 'seven')} size={56} weight={900} color={OK}>7</Label>
      </Win>
      <Label x={1000} center={false} y={TY - 260} start={w(1, 'crease')} end={L(2)} size={52} color={OK} weight={900}>each crease joins two layers</Label>
      <Win from={L(1)} to={L(3)}>
        <OpenBar x={1010} y={420} half={240} start={w(1, 'longest')} openAt={L(2) + 4} dur={36} colA={TEAL} colB={VIO} />
        <Label x={1250} y={500} start={w(1, 'longest')} end={L(2)} size={72} weight={900} color={OK}>?</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={1010} y={720} size={72} parts={[[T`7 + 7 =`, w(2, 'fourteen')], [T`14`, w(2, 'fourteen')]]} lastColor={OK} />
        <Confetti x={1500} y={620} start={end} seed={4} />
        <Badge x={1680} y={330} value="14" start={w(2, 'fourteen')} />
      </Win>
      <StripView oy={300} s={1} o={ease(f, L(3), 10)}>
        <Base k={36} L={40} />
        {[10, 20, 30].map((c) => <Crease key={c} x={vx(c)} color={c === 20 ? VIO : TEAL} start={L(3) + 2} end={L(4)} w={5} />)}
        {VM.map((c, i) => <Tick key={c} x={vx(c)} start={w(3, ['three', 'seventeen', 'twenty three', 'thirty seven'][i])} color={OK} w={10} />)}
        {VM.map((c, i) => <NumTxt key={`n${c}`} x={vx(c)} y={398} start={w(3, ['three', 'seventeen', 'twenty three', 'thirty seven'][i]) + 4} color={OK}>{c}</NumTxt>)}
        {[[0, 3], [3, 17], [17, 23], [23, 37], [37, 40]].map(([a, b], i) => (
          <NumTxt key={`p${i}`} x={(vx(a) + vx(b)) / 2} y={492} start={w(4, ['three', 'fourteen', 'six', 'fourteen', 'three'][i], 0, 0, i === 3 ? 1 : i === 4 ? 1 : 0)} color={INK} size={56}>{b - a}</NumTxt>
        ))}
      </StripView>
      <EqSplit x={960} y={520} center size={64} parts={[[T`3 + 14 + 6 + 14 + 3 =`, w(4, 'together')], [T`40`, w(4, 'forty')]]} lastColor={OK} />
      <Chime start={end} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const OY = 230;
  const f = useCurrentFrame();
  const tm = w(0, 'mark'), mm = w(0, 'mark to mark'), me = w(0, 'from a mark');
  const marks = [1, 11, 13, 23];
  return (
    <>
      <Win from={0} to={L2 + 400}>
        <StripView oy={OY}>
          <Base />
          {marks.map((c, i) => <Tick key={c} x={PX(c)} start={tm + i * 8} color={AMB} w={10} />)}
          {PIECES_CM.map(([a, b], i) => <Seg key={i} a={PX(a)} b={PX(b)} start={w(0, 'pieces')} col={i === 0 || i === 4 ? AMB : OK} op={0.4} />)}
        </StripView>
        <Svg o={ease(f, mm, 10)}>
          {[[600, 830], [960, 960], [1320, 1090]].map(([x, lx]) => <line key={x} x1={lx} y1={OY + 172} x2={x} y2={OY + 108} stroke={OK} strokeWidth={7} strokeLinecap="round" />)}
        </Svg>
        <Svg o={ease(f, me, 10)}>
          {[270, 1650].map((x) => <line key={x} x1={x} y1={OY + 172} x2={x} y2={OY + 108} stroke={AMB} strokeWidth={7} strokeLinecap="round" />)}
        </Svg>
        <Label x={330} y={OY + 176} start={me} size={52} weight={900} color={AMB}>mark to end</Label>
        <Label x={1590} y={OY + 176} start={me} size={52} weight={900} color={AMB}>mark to end</Label>
        <Label x={960} y={OY + 176} start={mm} size={52} weight={900} color={OK}>mark to mark</Label>
      </Win>
      <Win from={L2} to={INF}>
        <OpenBar x={760} y={580} half={200} start={w(1, 'opens')} dur={40} colA={TEAL} colB={VIO} />
        <Label x={960} y={660} start={w(1, 'twice')} size={60} weight={900} color={VIO}>twice as long</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy measuring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-folds': Folds,
  'sol1-marks': Marks,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): folded packet with a cut near the loose ends, faded bits with "?". No lengths, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which One', <span key="u" style={{ color: RED }}>Wins?</span>]}>
    <svg width={660} height={600} viewBox="0 0 660 600">
      <rect x={20} y={450} width={190} height={80} rx={14} fill={PAPER} stroke={INK} strokeWidth={6} opacity={0.5} />
      <rect x={235} y={450} width={190} height={80} rx={14} fill={PAPER} stroke={INK} strokeWidth={6} opacity={0.5} />
      <rect x={450} y={450} width={190} height={80} rx={14} fill={PAPER} stroke={INK} strokeWidth={6} opacity={0.5} />
      {[115, 330, 545].map((x) => <text key={x} x={x} y={518} textAnchor="middle" fontSize={80} fontWeight={900} fill={RED} fontFamily="Nunito, sans-serif">?</text>)}
      <polygon points="120,190 200,140 520,140 440,190" fill="#fff6e0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <polygon points="440,190 520,140 520,250 440,300" fill="#f3e6c8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={120} y={190} width={320} height={110} fill={PAPER} stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={120} y={190 + i * 27.5} width={320} height={27.5} fill="#fffaf0" stroke="#333" strokeWidth={3} />)}
      <line x1={216} y1={150} x2={216} y2={330} stroke={INK} strokeWidth={9} strokeDasharray="18 12" strokeLinecap="round" />
      <Scissors x={216} y={128} k={1.2} open={16} />
      <text x={60} y={400} fontSize={50} fontWeight={900} fill={AMB} fontFamily="Nunito, sans-serif">loose ends</text>
      <path d="M 88 350 L 108 288" stroke={AMB} strokeWidth={8} strokeLinecap="round" fill="none" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
