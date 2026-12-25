import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { MAIN, CUT1, CUT2, DOTS1, DOTS2, VAR, VAR_CUTS, VAR_DOTS, LH, pose, type Chain, type Seg } from './fold';

export const SLUG = '2026-12-24-folded-strip-two-snips';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const PAPER = '#fffaf0';
const THIRD = [TEAL, VIO, AMB];
const TINT = ['rgba(12,194,129,0.22)', 'rgba(123,97,255,0.2)', 'rgba(245,159,10,0.24)'];
const BLUE = C.blue;

/** Scene-relative frame of a spoken phrase in line i (position in the text, spread over the spoken part of the clip). */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const t = s.lines[i].text.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) idx = t.indexOf(phrase.toLowerCase(), idx + 1);
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return s.lines[i].from + Math.round(s.lines[i].frames * (0.03 + 0.85 * (idx / t.length))) + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks (HTML) ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A long strip of paper is {mk(m1, 'folded in half, and then in half again')}. {mk(m2, 'Two straight cuts')} are made across the folded strip, {mk(m3, 'each through all the layers')}. How many pieces are there after unfolding?
    </div>
  );
};
const CHOICES = ['8', '9', '10', '16', '17'];
const LET = ['A', 'B', 'C', 'D', 'E'];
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
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>{children}</svg>
);
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 7, 7));
/** Scissors pointing down: pivot at (x, y), handles above, tips 64·k below. */
const Scissors: React.FC<{ x: number; y: number; k?: number; open?: number; o?: number }> = ({ x, y, k = 1, open = 14, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`} opacity={o} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round">
    <g transform={`rotate(${open})`}><line x1={0} y1={-62} x2={0} y2={66} /><circle cx={0} cy={-80} r={17} /></g>
    <g transform={`rotate(${-open})`}><line x1={0} y1={-62} x2={0} y2={66} /><circle cx={0} cy={-80} r={17} /></g>
    <circle r={7} fill={INK} stroke="none" />
  </g>
);
/** Dashed cut line (screen coords) growing downward from `start`; optional scissors riding its end until it is drawn. */
const CutLine: React.FC<{ x: number; y1: number; y2: number; start: number; dur?: number; end?: number; k?: number; scissors?: boolean; color?: string }> = ({ x, y1, y2, start, dur = 36, end = INF, k = 1, scissors = true, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const ye = y1 + (y2 - y1) * p;
  const o = 1 - ease(f, end - 7, 7);
  const snip = p < 1 ? 8 + 8 * Math.sin(f * 0.9) : 14;
  return (
    <Svg o={o}>
      <line x1={x} y1={y1} x2={x} y2={ye} stroke={color} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
      {scissors && <Scissors x={x} y={ye - 66 * k} k={k} open={snip} o={p < 1 ? 1 : 1 - ease(f, start + dur + 6, 10)} />}
    </Svg>
  );
};
const CUTC = [AMB, VIO, TEAL, BLUE];
const FoldBlock: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <rect x={x} y={y} width={w} height={h} rx={10} fill={PAPER} stroke={INK} strokeWidth={5} opacity={o} />
);

// ---------- front-view fold animations (solid blocks, no layer lines) ----------
const R = (x: number, w: number) => <rect x={x} y={0} width={w} height={90} rx={8} fill={PAPER} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
const cs = (p: number) => Math.cos(Math.PI * p);
/** Flat strip -> half -> half again; the packet ends at local x 0..375 (strip 0..1500). */
const FoldHalf: React.FC<{ ox: number; y: number; s: number; t1?: number; t2?: number; start?: number; end?: number }> = ({ ox, y, s, t1 = INF, t2 = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p1 = ease(f, t1, 24), p2 = ease(f, t2, 24);
  const body =
    p2 > 0 ? (
      <g>{R(0, 375)}<g transform={`translate(375,0) scale(${cs(p2)},1)`}>{R(0, 375)}</g></g>
    ) : p1 > 0 ? (
      <g>{R(0, 750)}<g transform={`translate(750,0) scale(${cs(p1)},1)`}>{R(0, 750)}</g></g>
    ) : (
      R(0, 1500)
    );
  return (
    <Svg o={vis(f, start, end)}>
      <g transform={`translate(${ox},${y}) scale(${s})`}>{body}</g>
    </Svg>
  );
};
/** Flat strip -> letter fold; packet at local x 500..1000. */
const FoldLetter: React.FC<{ ox: number; y: number; s: number; dashAt?: number; t1?: number; t2?: number; start?: number }> = ({ ox, y, s, dashAt = INF, t1 = INF, t2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p1 = ease(f, t1, 24), p2 = ease(f, t2, 24);
  const flat = p1 <= 0 && p2 <= 0;
  return (
    <Svg o={vis(f, start)}>
      <g transform={`translate(${ox},${y}) scale(${s})`}>
        {flat ? (
          <g>
            {R(0, 1500)}
            {[500, 1000].map((xx) => <line key={xx} x1={xx} y1={0} x2={xx} y2={90} stroke={INK} strokeWidth={4} strokeDasharray="14 10" vectorEffect="non-scaling-stroke" opacity={ease(f, dashAt, 10)} />)}
          </g>
        ) : (
          <g>
            {R(500, 500)}
            <g transform={`translate(1000,0) scale(${cs(p1)},1)`}>{R(0, 500)}</g>
            <g transform={`translate(500,0) scale(${cs(p2)},1)`}>{R(-500, 500)}</g>
          </g>
        )}
      </g>
    </Svg>
  );
};

// ---------- side-view stack (strip cut into rigid pieces that rotate about the creases) ----------
const PC = [TEAL, VIO, AMB, BLUE];
/** Crease between two stacked layers: an arc bulging away from the stack, so nested creases never overlap. */
const creasePath = (x1: number, y1: number, x2: number, y2: number, side: number) => {
  const b = 0.8 * Math.hypot(x2 - x1, y2 - y1);
  return `M${x1},${y1} Q${(x1 + x2) / 2 + side * b},${(y1 + y2) / 2} ${x2},${y2}`;
};
const creaseSide = (a: Seg, b: Seg) => (a.x2 >= (a.x1 + a.x2 + b.x1 + b.x2) / 4 ? 1 : -1);
type Dot = { i: number; u: number; color: string; at: number };
const StackView: React.FC<{ ch: Chain; prog: number[]; tx?: number; ty: number; s?: number; o?: number; colorAt?: number; dots?: Dot[]; children?: React.ReactNode }> = ({ ch, prog, tx = 0, ty, s = 1, o = 1, colorAt = 0, dots = [], children }) => {
  const f = useCurrentFrame();
  const segs = pose(ch, prog);
  const col = ease(f, colorAt, 10);
  return (
    <Svg o={o}>
      <g transform={`translate(${tx},${ty}) scale(${s})`}>
        {segs.slice(0, -1).map((a, i) => <path key={`c${i}`} d={creasePath(a.x2, a.y2, segs[i + 1].x1, segs[i + 1].y1, creaseSide(a, segs[i + 1]))} fill="none" stroke="#555" strokeWidth={5} strokeLinecap="round" />)}
        {segs.map((a, i) => (
          <g key={i} strokeWidth={12} strokeLinecap="round">
            <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke="#8d9ab3" opacity={1 - col} />
            <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke={PC[i % 4]} opacity={col} />
          </g>
        ))}
        {children}
        {dots.map((d, k) => {
          if (f < d.at) return null;
          const a = segs[d.i];
          return <circle key={k} cx={a.x1 + d.u * (a.x2 - a.x1)} cy={a.y1 + d.u * (a.y2 - a.y1)} r={11} fill={d.color} stroke="#fff" strokeWidth={3} opacity={Math.min(1, pop(f, d.at))} />;
        })}
      </g>
    </Svg>
  );
};
const dotsFor = (ds: typeof DOTS1, color: string, at: (k: number) => number): Dot[] => ds.map((d, k) => ({ i: d.i, u: d.u, color, at: at(k) }));

// ---------- open strip (front view): x 210..1710, y 430..520 ----------
const StripView: React.FC<{ s?: number; ox?: number; oy?: number; o?: number; children: React.ReactNode }> = ({ s = 1, ox = 210, oy = 430, o = 1, children }) => (
  <Svg o={o}>
    <g transform={`translate(${ox - 210 * s},${oy - 430 * s}) scale(${s})`}>{children}</g>
  </Svg>
);
const Base: React.FC = () => <rect x={210} y={430} width={1500} height={90} rx={10} fill={PAPER} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
const Span: React.FC<{ x0: number; x1: number; start: number; end?: number; col: string }> = ({ x0, x1, start, end = INF, col }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <rect x={x0} y={430} width={x1 - x0} height={90} fill={col} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
const Tick: React.FC<{ x: number; start: number; end?: number; drop?: boolean; color?: string; w?: number }> = ({ x, start, end = INF, drop = false, color = INK, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return <line x1={x} x2={x} y1={416 - (drop ? (1 - p) * 40 : 0)} y2={534 - (drop ? (1 - p) * 40 : 0)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={p} />;
};
const MK1 = DOTS1.map((d) => d.x).sort((a, b) => a - b);
const MK2 = DOTS2.map((d) => d.x).sort((a, b) => a - b);
const ALLM = [...MK1, ...MK2].sort((a, b) => a - b);
const EDGES = [210, ...ALLM, 1710];
const VMK = VAR_DOTS.map((ds) => ds.map((d) => d.x).sort((a, b) => a - b));
const VALL = VMK.flat().sort((a, b) => a - b);
const VEDGES = [210, ...VALL, 1710];
const PCOL = ['rgba(12,194,129,0.35)', 'rgba(123,97,255,0.3)', 'rgba(245,159,10,0.35)', 'rgba(60,131,246,0.3)'];
/** The open strip cut at `edges`; the pieces drift apart from `sep`. */
const Pieces: React.FC<{ edges: number[]; sep: number; start?: number; end?: number; gap?: number }> = ({ edges, sep, start = 0, end = INF, gap = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = ease(f, sep, 18);
  const n = edges.length - 1;
  return (
    <g>
      {edges.slice(0, -1).map((a, i) => (
        <rect key={i} x={a + (i - (n - 1) / 2) * gap * g + 3} y={430} width={edges[i + 1] - a - 6} height={90} rx={8} fill={PCOL[i % 4]} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  );
};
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
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderLeft: `10px solid ${TEAL}`, borderRadius: 20, padding: '12px 28px', fontSize: 46, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {children}
    </div>
  );
};
const Counter: React.FC<{ x: number; y: number; label: string; vals: [number, string][] }> = ({ x, y, label, vals }) => {
  const f = useCurrentFrame();
  let cur: string | null = null;
  for (const [s, v] of vals) if (f >= s) cur = v;
  if (cur === null) return null;
  return <Chip x={x} y={y} start={vals[0][0]} color={VIO} soft size={56}>{label}: {cur}</Chip>;
};


// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void scene; void f;
  const bx = 772, by = 470;
  return (
    <>
      <Svg>
        <FoldBlock x={210} y={by} w={1500} h={90} o={0.22} />
        <FoldBlock x={bx} y={by} w={375} h={90} />
      </Svg>
      <CutLine x={bx + 0.3 * 375} y1={by - 70} y2={by + 90 + 30} start={30} dur={40} color={AMB} k={1.1} />
      <CutLine x={bx + 0.7 * 375} y1={by - 70} y2={by + 90 + 30} start={90} dur={40} color={VIO} k={1.1} />
      <Chip x={960} y={700} center start={60} color={VIO} size={64}>Guess the pieces!</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0, n = 0) => wf(scene, i, p, o, n);
  const OX = 700, FY = 660, S = 0.6;
  const pulses = ['eight', 'nine', ' ten,', 'sixteen', 'seventeen'].map((p) => w(3, p));
  const t1 = w(1, 'folded in half', -4), t2 = w(1, 'then in half', -4);
  const cx = (t: number) => OX + 375 * S * t;
  const c3 = at(scene, 2) + 10;
  void f;
  return (
    <>
      <QCard w={1800} sz={50} y={130} m1={w(1, 'folded in half')} m2={w(2, 'two straight')} m3={w(2, 'each through')} />
      <ChoiceRow x={120} y={480} size={54} pulses={pulses} />
      <FoldHalf ox={OX} y={FY} s={S} start={8} t1={t1} t2={t2} />
      <CutLine x={cx(0.3)} y1={FY - 50} y2={FY + 54 + 24} start={w(2, 'two straight', 20)} dur={36} color={AMB} k={0.8} scissors={false} />
      <CutLine x={cx(0.7)} y1={FY - 50} y2={FY + 54 + 24} start={c3 + 40} dur={36} color={VIO} k={0.8} scissors={false} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const OX = 520, FY = 400, S = 1.2;
  const cx = (t: number) => OX + 375 * S * t;
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  return (
    <>
      <FoldHalf ox={OX} y={FY} s={S} t1={-100} t2={-100} end={L2} />
      <CutLine x={cx(0.3)} y1={FY - 40} y2={FY + 108 + 40} start={6} dur={30} end={L2} color={AMB} scissors={false} />
      <CutLine x={cx(0.7)} y1={FY - 40} y2={FY + 108 + 40} start={22} dur={30} end={L2} color={VIO} scissors={false} />
      <Label x={cx(0.3)} y={FY + 170} start={w(0, 'different')} end={L2} size={52} color={AMB} weight={900}>cut 1</Label>
      <Label x={cx(0.7)} y={FY + 170} start={w(0, 'different')} end={L2} size={52} color={VIO} weight={900}>cut 2</Label>
      <Note x={1060} y={250} w={800} start={4} end={L2}>Two cuts, in different places</Note>
      <Note x={1060} y={430} w={800} start={w(0, 'each one', -4)} end={L2}>Each cut: straight across, edge to edge</Note>
      <Svg o={ease(f, L2, 12)}><Base /></Svg>
      <Label x={960} y={555} start={L2 + 6} size={64} weight={900} color={VIO}>? pieces</Label>
      <Note x={300} y={700} w={1320} start={L2 + 10}>Goal: open it flat, count the pieces</Note>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={120} />
    <ChoiceRow x={60} y={600} size={48} />
    <Svg>
      <FoldBlock x={80} y={740} w={600} h={36} />
      <FoldBlock x={820} y={740} w={150} h={36} />
      <line x1={865} x2={865} y1={720} y2={796} stroke={AMB} strokeWidth={6} strokeDasharray="10 8" />
      <line x1={925} x2={925} y1={720} y2={796} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />
    </Svg>
    <Arrow x1={720} x2={780} y={758} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ----- solution 1: layers -----
const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a1 = w(1, 'one fold', -6), a2 = w(1, 'two folds', -6);
  const e = ease(f, a2 + 34, 22);
  return (
    <>
      <StackView ch={MAIN} prog={[ease(f, a1, 30), ease(f, a2, 30)]} tx={165 * e} ty={620} s={1 + e} colorAt={0} />
      <Chip x={100} y={240} start={w(0, 'doubles', -20)} color={TEAL} size={52}>Each fold in half: ×2</Chip>
      <Counter x={1300} y={240} label="layers" vals={[[0, '1'], [w(1, 'makes two'), '2'], [w(1, 'make four'), '4']]} />
    </>
  );
};

const Marks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = L(0);
  const q2 = 1 - ease(f, a + 78, 26), q1 = 1 - ease(f, a + 104, 26);
  const cross = a + 136;
  // big packet, then small while the flaps swing (stay in frame), then full size once flat
  const SS = 2 - 1.45 * ease(f, a + 56, 22) + 0.45 * ease(f, a + 128, 10);
  const sideO = 1 - ease(f, cross, 10), frontO = ease(f, cross, 10);
  const walk0 = L(3) + 14, walkDur = L(4) - L(3) - 24;
  const walkX = 210 + 1500 * Math.min(1, Math.max(0, (f - walk0) / walkDur));
  const L6 = L(5);
  return (
    <>
      <ChoiceRow x={190} y={170} size={52} start={cross} greenAt={w(5, 'choice b')} />
      <StackView ch={MAIN} prog={[q1, q2]} tx={165 * q2} ty={500} s={SS} colorAt={0} o={sideO} dots={dotsFor(DOTS1, AMB, (k) => a + 34 + k * 6)}>
        <line x1={CUT1} x2={CUT1} y1={-110} y2={30} stroke={AMB} strokeWidth={6} strokeDasharray="10 8" vectorEffect="non-scaling-stroke" opacity={ease(f, a + 4, 10) * (1 - ease(f, a + 70, 8))} />
      </StackView>
      <StripView o={frontO}>
        {f < L6 + 4 && <Base />}
        {EDGES.slice(0, -1).map((x0, i) => <Span key={i} x0={x0} x1={EDGES[i + 1]} start={walk0 + (walkDur * (x0 - 210)) / 1500} end={L6 + 2} col={TINT[i % 3]} />)}
        <Pieces edges={EDGES} start={L6 + 2} sep={L6 + 6} />
        {MK1.map((x, i) => <Tick key={`a${i}`} x={x} start={cross + i * 4} color={AMB} drop end={L6 + 2} />)}
        {MK2.map((x, i) => <Tick key={`v${i}`} x={x} start={L(1) + 20 + i * 10} color={VIO} drop end={L6 + 2} />)}
        {f >= walk0 && f < L(5) && <circle cx={walkX} cy={475} r={18} fill={INK} stroke="#fff" strokeWidth={4} />}
      </StripView>
      <Win from={cross + 16} to={L(1)}><Label x={960} y={340} start={cross + 16} size={60} weight={900} color={AMB}>4 marks</Label></Win>
      <Win from={L(1)} to={L(2)}><Label x={960} y={340} start={w(1, 'four more')} size={60} weight={900} color={VIO}>4 more</Label></Win>
      <Win from={L(2)} to={L(5)}><Label x={960} y={340} start={w(2, 'eight cut')} size={60} weight={900}>8 cut marks</Label></Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={960} y={620} center size={72} parts={[[T`4 + 4 =`, L(2) + 2], [T`8`, w(2, 'eight cut')]]} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={960} y={620} center size={72} parts={[[T`8 + 1`, w(4, 'eight plus')]]} />
      </Win>
      <Win from={L(5)} to={INF}>
        <EqSplit x={960} y={640} center size={84} parts={[[T`9 \text{ pieces}`, L(5) + 2]]} lastColor={OK} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ----- solution 2: keep it folded -----
const S2 = 2, TX2 = 165, TY2 = 590;
const sx = (X: number) => TX2 + S2 * X;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const g = ease(f, L(1) - 26, 24);
  const dx = [-170 * g, 0, 170 * g];
  const clips: [number, number][] = [[0, sx(CUT1)], [sx(CUT1), sx(CUT2)], [sx(CUT2), 1920]];
  const segs = pose(MAIN, [1, 1]);
  const lvl = (n: number) => -LH * n;
  const hs = (s: number, end = INF) => ease(f, s, 10) * (1 - ease(f, end - 7, 7));
  const cuts1 = w(0, 'three chunks', -30);
  const ctr = [(sx(210) + sx(CUT1)) / 2 - 170, (sx(CUT1) + sx(CUT2)) / 2, (sx(CUT2) + sx(585)) / 2 + 170];
  return (
    <>
      <Svg>
        <defs>
          {clips.map(([a, b], k) => <clipPath key={k} id={`sc${k}`}><rect x={a} y={0} width={b - a} height={1080} /></clipPath>)}
        </defs>
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`translate(${dx[k]},0)`}>
            <g clipPath={`url(#sc${k})`}>
              <g transform={`translate(${TX2},${TY2}) scale(${S2})`}>
                {segs.slice(0, -1).map((a, i) => <path key={`c${i}`} d={creasePath(a.x2, a.y2, segs[i + 1].x1, segs[i + 1].y1, creaseSide(a, segs[i + 1]))} fill="none" stroke="#555" strokeWidth={5} strokeLinecap="round" />)}
                {segs.map((a, i) => <line key={i} x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke={PC[i % 4]} strokeWidth={12} strokeLinecap="round" />)}
                {k === 1 && <rect x={CUT1 + 5} y={lvl(3) - 18} width={CUT2 - CUT1 - 10} height={LH * 3 + 36} rx={8} fill="rgba(33,196,93,0.14)" stroke={OK} strokeWidth={4} vectorEffect="non-scaling-stroke" opacity={hs(L(1))} />}
                {k === 2 && (
                  <g fill="none" strokeWidth={10} strokeLinecap="round">
                    <path d={creasePath(585, lvl(0), 585, lvl(3), 1)} stroke={OK} opacity={hs(w(2, 'two creases'))} vectorEffect="non-scaling-stroke" />
                    <path d={creasePath(585, lvl(1), 585, lvl(2), 1)} stroke={BLUE} opacity={hs(w(2, 'each one'))} vectorEffect="non-scaling-stroke" />
                  </g>
                )}
                {k === 0 && (
                  <g opacity={hs(L(3))} fill="none" strokeWidth={5} vectorEffect="non-scaling-stroke">
                    <line x1={210} x2={210} y1={lvl(2)} y2={lvl(3)} stroke={OK} strokeWidth={10} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                    <circle cx={210} cy={lvl(0)} r={14} stroke={AMB} vectorEffect="non-scaling-stroke" />
                    <circle cx={210} cy={lvl(1)} r={14} stroke={AMB} vectorEffect="non-scaling-stroke" />
                  </g>
                )}
              </g>
            </g>
          </g>
        ))}
      </Svg>
      <CutLine x={sx(CUT1)} y1={350} y2={650} start={cuts1} dur={24} end={L(1) - 2} color={AMB} scissors={false} />
      <CutLine x={sx(CUT2)} y1={350} y2={650} start={cuts1 + 14} dur={24} end={L(1) - 2} color={VIO} scissors={false} />
      <Win from={L(1)} to={L(6)}><Chip x={ctr[1]} y={660} center start={w(1, 'four pieces')} color={OK} size={64}>4 pieces</Chip></Win>
      <Win from={L(2)} to={L(6)}><Chip x={ctr[2]} y={660} center start={w(2, 'two pieces')} color={OK} size={64}>2 pieces</Chip></Win>
      <Win from={L(4)} to={L(6)}><Chip x={ctr[0]} y={660} center start={w(4, 'three pieces')} color={OK} size={64}>3 pieces</Chip></Win>
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={960} y={770} center size={72} parts={[[T`4 + 2 + 3 =`, w(5, 'four plus')], [T`9`, w(5, 'nine')]]} lastColor={OK} />
      </Win>
      <Win from={L(6)} to={INF}>
        <div style={{ position: 'absolute', left: 960, top: 700, transform: 'translateX(-50%)', width: 1500, textAlign: 'center', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 40px', fontSize: 56, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: VIO }}>Pick it when:</span> you want to see which bits stay joined
        </div>
      </Win>
    </>
  );
};

// ----- traps -----
const TS = 0.5333, TOX = 560, TOY = 175; // mini reference strip
const Bars: React.FC<{ x: number; y: number; n: number; start: number; end: number; color: string }> = ({ x, y, n, start, end, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg o={vis(f, start, end)}>
      {Array.from({ length: n }, (_, i) => <rect key={i} x={x} y={y - i * 26} width={220} height={18} rx={9} fill={color} />)}
    </Svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const mx = (x: number) => TOX + (x - 210) * TS;
  const cardY = 340;
  const row = (i: number, parts: [string, number][], strikeAt: number, sw = 190) => (
    <>
      <Card x={360} y={cardY} w={1200} h={140} start={L(i)} />
      <EqSplit x={420} y={cardY + 30} size={72} parts={parts} color={RED} lastColor={INK} />
      <Strike x={410} y={cardY + 88} w={sw} start={strikeAt} />
    </>
  );
  return (
    <>
      <Win from={0} to={L(2)}>{row(0, [[T`\mathrm{A}\cdot 8`, w(0, 'eight')], [T`= \text{the cut marks}`, w(0, 'cut marks', -10)]], w(0, 'forgets'))}</Win>
      <Win from={L(2)} to={L(4)}>{row(2, [[T`\mathrm{C}\cdot 10`, w(2, 'ten')], [T`= 8 + 2`, w(2, 'eight plus')]], w(3, 'only one'), 230)}</Win>
      <Win from={L(4)} to={L(5)}>{row(4, [[T`\mathrm{D}\cdot 16`, w(4, 'sixteen')], [T`= 8 \times 2`, w(4, 'eight layers')]], w(4, 'without'), 230)}</Win>
      <Win from={L(5)} to={L(7)}>{row(5, [[T`\mathrm{E}\cdot 17`, w(5, 'seventeen')], [T`= 16 + 1`, w(5, 'sixteen plus')]], w(6, 'two folds', 40), 230)}</Win>
      {/* reference strip: marks, then the nine pieces numbered */}
      <StripView s={TS} ox={TOX} oy={TOY} o={vis(f, 0, L(4))}>
        <Base />
        {MK1.map((x, i) => <Tick key={`a${i}`} x={x} start={w(0, 'cut marks') + i * 4} color={AMB} w={10} />)}
        {MK2.map((x, i) => <Tick key={`v${i}`} x={x} start={w(0, 'cut marks') + 16 + i * 4} color={VIO} w={10} />)}
      </StripView>
      {EDGES.slice(0, -1).map((a, i) => <Label key={i} x={mx((a + EDGES[i + 1]) / 2)} y={235} start={w(1, 'nine pieces', i * 5)} end={L(2)} size={52} color={OK} weight={900}>{i + 1}</Label>)}
      <Win from={L(3)} to={L(4)}>
        <Svg><rect x={TOX - 8} y={TOY - 8} width={1500 * TS + 16} height={90 * TS + 16} rx={14} fill="none" stroke={OK} strokeWidth={8} /></Svg>
        <Label x={960} y={540} start={w(3, 'only one')} size={56} color={OK} weight={900}>one strip = the +1 piece</Label>
      </Win>
      {/* layers: three folds = 8, two folds = 4 */}
      <Bars x={560} y={760} n={8} start={w(6, 'three folds')} end={L(7)} color={RED} />
      <Bars x={1140} y={760} n={4} start={w(6, 'two folds')} end={L(7)} color={OK} />
      <Label x={670} y={290 + 215} start={w(6, 'three folds')} end={L(7)} size={50} color={RED} weight={900}>3 folds: 8 layers</Label>
      <Label x={1250} y={290 + 215} start={w(6, 'two folds')} end={L(7)} size={50} color={OK} weight={900}>2 folds: 4 layers</Label>
      <Card x={300} y={330} w={1320} h={290} start={L(7)} color={TEAL} />
      <Label x={960} y={360} start={w(7, 'count all')} size={64} weight={900}>1. Count all the cut marks</Label>
      <Label x={960} y={470} start={w(7, 'then add')} size={64} weight={900} color={TEAL}>2. Add one piece, just once</Label>
    </>
  );
};

// ----- variant -----
const VarCard: React.FC<{ w: number; sz: number; y: number; s1: number; s2: number; s3: number }> = ({ w, sz, y, s1, s2, s3 }) => {
  const f = useCurrentFrame();
  const row = (s: number, c: React.ReactNode) => (f >= s ? <div style={{ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 12}px)` }}>{c}</div> : <div style={{ height: 0 }} />);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3 }}>
      {row(s1, <>Fold a long strip into three equal parts, like a letter.</>)}
      {row(s2, <>Make four straight cuts across, in four different places, each through all the layers.</>)}
      {row(s3, <b style={{ color: VIO }}>How many pieces after unfolding?</b>)}
    </div>
  );
};
const VOX = 360, VS = 0.8, VY = 700;
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const t1 = w(0, 'like a letter', -4);
  const cx = (t: number) => VOX + VS * (500 + 500 * t);
  return (
    <>
      <Chip x={60} y={140} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <VarCard w={1800} sz={54} y={240} s1={w(0, 'fold a')} s2={w(1, 'four straight', -10)} s3={w(2, 'how many')} />
      <FoldLetter ox={VOX} y={VY} s={VS} dashAt={w(0, 'three equal')} t1={t1} t2={t1 + 26} />
      {VAR_CUTS.map((X, k) => <CutLine key={k} x={cx((X - 710) / 500)} y1={VY - 70} y2={VY + 72 + 40} start={w(1, k === 0 ? 'four straight' : 'four different', k * 18)} dur={28} color={CUTC[k]} scissors={false} />)}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={TEAL} size={50}>Your turn!</Chip>
    <VarCard w={1240} sz={50} y={240} s1={0} s2={0} s3={0} />
    <Svg>
      <FoldBlock x={120} y={800} w={400} h={60} />
      <FoldBlock x={780} y={800} w={133} h={60} />
      {[0.1, 0.3, 0.5, 0.8].map((t, k) => <line key={k} x1={780 + 133 * t} x2={780 + 133 * t} y1={780} y2={880} stroke={CUTC[k]} strokeWidth={6} strokeDasharray="10 8" />)}
    </Svg>
    <Arrow x1={560} x2={730} y={830} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const e = (a: number, d = 22) => ease(f, a, d);
  const a1 = L(0), a2 = L(1);
  const u0 = a2 + 8;
  const prog = f < a2 ? [e(a1 + 6), e(a1 + 34)] : [1 - e(u0 + 26), 1 - e(u0)];
  const cross = u0 + 56;
  const sideO = 1 - ease(f, cross, 10), frontO = ease(f, cross, 10);
  const dots: Dot[] = VAR_DOTS.flatMap((ds, c) => dotsFor(ds, CUTC[c], (k) => w(0, 'three marks', k * 3 + c * 4)));
  const end = lineEnd(scene, 3);
  const chips: [string, number][] = [['1', w(4, 'one piece')], ['4', w(4, ': four', 4)], ['7', w(4, ', seven', 4)], ['10', w(4, ', ten,', 4)], ['13', w(4, ', thirteen', 4)]];
  return (
    <>
      <StackView ch={VAR} prog={prog} ty={570} colorAt={0} o={sideO} dots={dots}>
        {VAR_CUTS.map((X, k) => <line key={k} x1={X} x2={X} y1={-90} y2={30} stroke={CUTC[k]} strokeWidth={6} strokeDasharray="10 8" vectorEffect="non-scaling-stroke" opacity={ease(f, w(0, 'each cut', k * 8), 10) * (1 - ease(f, u0 - 2, 8))} />)}
      </StackView>
      <Win from={0} to={a2}><Chip x={1300} y={300} start={w(0, 'three layers')} color={VIO} soft size={56}>3 layers</Chip></Win>
      <StripView o={frontO}>
        {f < end + 4 && <Base />}
        {[0, 1, 2].map((i) => <Span key={i} x0={210 + 500 * i} x1={710 + 500 * i} start={cross + 4} end={end + 4} col={TINT[i]} />)}
        <Pieces edges={VEDGES} start={end + 4} sep={end + 8} gap={12} />
        {VMK.map((xs, c) => xs.map((x, i) => <Tick key={`${c}-${i}`} x={x} start={cross + 6 + (c * 3 + i) * 2} color={CUTC[c]} drop end={end + 4} />))}
      </StripView>
      <Win from={a2} to={L(3)}><Label x={960} y={340} start={cross + 10} size={60} weight={900}>12 cut marks</Label></Win>
      <Win from={a2} to={L(3)}>
        <EqSplit x={960} y={600} center size={72} parts={[[T`4 \times 3 =`, w(1, 'four times')], [T`12`, w(1, 'twelve')]]} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={960} y={720} center size={72} parts={[[T`12 + 1`, w(2, 'twelve plus')]]} />
      </Win>
      <Win from={L(3)} to={INF}>
        <EqSplit x={960} y={555} center size={96} parts={[[T`13 \text{ pieces}`, L(3) + 2]]} lastColor={OK} />
        <Confetti x={1560} y={640} start={end} seed={4} />
      </Win>
      <Win from={L(4)} to={INF}>
        {chips.map(([v, s], k) => <Chip key={k} x={300 + k * 330} y={715} start={s} color={k === 4 ? OK : VIO} soft size={64}>{v}</Chip>)}
        {chips.slice(1).map(([, s], k) => <Label key={k} x={300 + k * 330 + 215} y={725} start={s} size={44} color={C.muted} weight={900}>+3</Label>)}
      </Win>
      <Chime start={end} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const p0 = w(0, 'every layer');
  return (
    <>
      <StripView o={vis(f, 0, L(2) + 400)}>
        <Base />
        {MK1.map((x, i) => <Tick key={i} x={x} start={w(0, 'adds', i * 7)} color={AMB} drop w={8 + 8 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - (p0 + i * 8)) / 24)))} />)}
      </StripView>
      <Label x={960} y={340} start={p0} end={L(1)} size={60} weight={900} color={AMB}>one cut: a mark in every layer</Label>
      <Chip x={960} y={600} center start={w(1, 'layers times')} end={L(2) + 400} color={TEAL} size={80}>pieces = layers × cuts + 1</Chip>
      <SignOff start={at(scene, 2, 0.5)} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-layers': Layers,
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

// YouTube thumbnail (`<slug>-thumb`): the faded open strip with a short folded packet, two dashed cuts and scissors. No answer, no layers, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Snip!', <span key="u" style={{ color: RED }}>Snip!</span>]}>
    <svg width={660} height={600} viewBox="0 0 660 600">
      <rect x={10} y={400} width={640} height={56} rx={12} fill={PAPER} stroke={INK} strokeWidth={5} opacity={0.3} />
      <rect x={10} y={300} width={250} height={56} rx={12} fill={PAPER} stroke={INK} strokeWidth={6} />
      <line x1={80} y1={250} x2={80} y2={490} stroke={AMB} strokeWidth={11} strokeDasharray="18 12" strokeLinecap="round" />
      <line x1={190} y1={250} x2={190} y2={490} stroke={VIO} strokeWidth={11} strokeDasharray="18 12" strokeLinecap="round" />
      <Scissors x={80} y={200} k={1.1} open={16} />
      <Scissors x={190} y={200} k={1.1} open={16} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
