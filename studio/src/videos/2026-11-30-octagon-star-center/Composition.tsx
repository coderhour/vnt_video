import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-octagon-star-center';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = '#333333';
const GRN = C.primary; // straight diagonals, the small octagon, the unit square
const VIO = C.violet; // slanted diagonals
const AMB = C.amber; // corner triangles
const RED = C.red;
const OK = C.green;
const cl = (x: number) => Math.max(0, Math.min(1, x));

// ---------- geometry (Figure A, brief units: 260 px per unit, centre (560,450), y down) ----------
type Pt = [number, number];
const U = 260;
const a0 = U / 2;
const b0 = a0 * (1 + Math.SQRT2);
const O0: Pt = [560, 450];
const V: Record<string, Pt> = {
  A: [O0[0] - b0, O0[1] - a0], B: [O0[0] - b0, O0[1] + a0], C: [O0[0] - a0, O0[1] + b0], D: [O0[0] + a0, O0[1] + b0],
  E: [O0[0] + b0, O0[1] + a0], F: [O0[0] + b0, O0[1] - a0], G: [O0[0] + a0, O0[1] - b0], H: [O0[0] - a0, O0[1] - b0],
};
const ORDER = 'ABCDEFGH'.split('');
const SC = 0.93;
const DY = 25;
const P = (p: Pt): Pt => [560 + (p[0] - 560) * SC, 450 + (p[1] - 450) * SC + DY];
const SQL = 430, SQR = 690, SQT = 320, SQB = 580;
const TL = U * (1 - Math.SQRT1_2); // 76.15, corner-triangle leg
const SMALL: Pt[] = [[SQL, SQT + TL], [SQL, SQB - TL], [SQL + TL, SQB], [SQR - TL, SQB], [SQR, SQB - TL], [SQR, SQT + TL], [SQR - TL, SQT], [SQL + TL, SQT]];
const CORNERS: Pt[][] = [
  [[SQL, SQT], [SQL + TL, SQT], [SQL, SQT + TL]],
  [[SQR, SQT], [SQR - TL, SQT], [SQR, SQT + TL]],
  [[SQR, SQB], [SQR - TL, SQB], [SQR, SQB - TL]],
  [[SQL, SQB], [SQL + TL, SQB], [SQL, SQB - TL]],
];
const DIAG: Record<string, [string, string]> = { AD: ['A', 'D'], BE: ['B', 'E'], CF: ['C', 'F'], DG: ['D', 'G'], EH: ['E', 'H'], FA: ['F', 'A'], GB: ['G', 'B'], HC: ['H', 'C'] };
const STRAIGHT = ['BE', 'FA', 'HC', 'DG'];
const SLANT = ['AD', 'CF', 'EH', 'GB'];
const pts = (ps: Pt[]) => ps.map((p) => P(p).join(',')).join(' ');
const K = Math.SQRT2 - 1;

// Figure B (hexagon star, 150 px per unit, centre (560,450))
const PB = (p: Pt): Pt => [p[0], p[1] + 15];
const HV: Record<string, Pt> = { A: [860, 450], B: [710, 190.2], C: [410, 190.2], D: [260, 450], E: [410, 709.8], F: [710, 709.8] };
const HORD = 'ABCDEF'.split('');
const HDIAG: [string, string][] = [['A', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'A'], ['F', 'B']];
const HIN: Pt[] = [[710, 363.4], [560, 276.8], [410, 363.4], [410, 536.6], [560, 623.2], [710, 536.6]];

// ---------- small building blocks ----------
const win = (f: number, from: number, to = INF) => ease(f, from, 8) * (1 - ease(f, to - 8, 8));
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** A line that draws itself from a to b (screen coords). */
const Ln: React.FC<{ a: Pt; b: Pt; from: number; to?: number; color: string; w?: number; dash?: string; dur?: number; op?: number }> = ({ a, b, from, to = INF, color, w = 8, dash, dur = 12, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * win(f, from, to)} />;
};
const Pg: React.FC<{ ps: Pt[]; from: number; to?: number; fill?: string; fillOp?: number; stroke?: string; w?: number; dash?: string; scaleAbout?: Pt; scale?: number; b?: boolean }> = ({ ps: ps0, b, from, to = INF, fill = 'none', fillOp = 0.25, stroke, w = 6, dash, scaleAbout, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const ps = b ? ps0.map(P) : ps0;
  const o = win(f, from, to);
  const q = scaleAbout ? ps.map((p): Pt => [scaleAbout[0] + (p[0] - scaleAbout[0]) * scale, scaleAbout[1] + (p[1] - scaleAbout[1]) * scale]) : ps;
  return <polygon points={q.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={fillOp * o} stroke={stroke ?? 'none'} strokeOpacity={o} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" />;
};
const Dot: React.FC<{ p: Pt; from: number; to?: number; color?: string; r?: number }> = ({ p, from, to = INF, color = INK, r = 12 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, from))} fill={color} stroke="#fff" strokeWidth={3} opacity={win(f, from, to)} />;
};
const Arc: React.FC<{ c: Pt; r: number; a1: number; a2: number; from: number; to?: number; color: string; w?: number }> = ({ c, r, a1, a2, from, to = INF, color, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  const p1: Pt = [c[0] + r * Math.cos(rad(a1)), c[1] + r * Math.sin(rad(a1))];
  const p2: Pt = [c[0] + r * Math.cos(rad(a2)), c[1] + r * Math.sin(rad(a2))];
  const sweep = a2 > a1 ? 1 : 0;
  return <path d={`M${p1[0]},${p1[1]} A${r},${r} 0 0 ${sweep} ${p2[0]},${p2[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={win(f, from, to)} />;
};
const RightAngle: React.FC<{ c: Pt; d1: Pt; d2: Pt; s: number; from: number; to?: number; color: string }> = ({ c, d1, d2, s, from, to = INF, color }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p1: Pt = [c[0] + d1[0] * s, c[1] + d1[1] * s];
  const p2: Pt = [c[0] + d1[0] * s + d2[0] * s, c[1] + d1[1] * s + d2[1] * s];
  const p3: Pt = [c[0] + d2[0] * s, c[1] + d2[1] * s];
  return <polyline points={`${p1} ${p2} ${p3}`} fill="none" stroke={color} strokeWidth={6} opacity={win(f, from, to)} />;
};
/** Dimension line (horizontal or vertical) with end ticks, in screen coords. */
const Dim: React.FC<{ a: Pt; b: Pt; from: number; to?: number; color: string; w?: number }> = ({ a, b, from, to = INF, color, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const horiz = Math.abs(b[1] - a[1]) < 1;
  const t = 14;
  const [tx, ty] = horiz ? [0, t] : [t, 0];
  const p = ease(f, from, 12);
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" opacity={win(f, from, to)}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <line x1={a[0] - tx} y1={a[1] - ty} x2={a[0] + tx} y2={a[1] + ty} />
      <line x1={e[0] - tx} y1={e[1] - ty} x2={e[0] + tx} y2={e[1] + ty} />
    </g>
  );
};

/** HTML tag centred at a screen point. */
const Tag: React.FC<{ p: Pt; from: number; to?: number; size?: number; color?: string; weight?: number; bg?: string; tex?: string; children?: React.ReactNode }> = ({ p, from, to = INF, size = 56, color = INK, weight = 900, bg, tex, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const s = Math.min(1.1, pop(f, from));
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%,-50%) scale(${s})`, opacity: win(f, from, to), fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', background: bg, borderRadius: 14, padding: bg ? '0 12px' : 0, lineHeight: 1.1 }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};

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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, w: ww, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, whiteSpace: ww ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Frame near the end of line i (chimes go here so they never cover the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x, y, w: ww, start, end = INF, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', border: border ? `6px solid ${border}` : 'none', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, ...fadeUp(f, start, 8), opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

// ---------- Figure A ----------
type PulseSpec = { id: string; at: number; color?: string };
const Base: React.FC<{ straight?: number; slant?: number; fill?: number; q?: number; pulses?: PulseSpec[]; outlineAt?: number; letters?: boolean; fillColor?: string }> = ({ straight = 1, slant = 1, fill = 0.14, q = INF, pulses = [], outlineAt = INF, letters = true }) => {
  const f = useCurrentFrame();
  const big = ORDER.map((k) => V[k]);
  const ol = Math.sin(Math.PI * cl((f - outlineAt) / 40));
  const pulseOf = (id: string): [number, string] => {
    let v = 0;
    let col = 'rgba(51,51,51,0.3)';
    for (const p of pulses) {
      if (p.id !== id) continue;
      const q2 = Math.sin(Math.PI * cl((f - p.at) / 26));
      if (q2 > v) { v = q2; col = p.color ?? col; }
    }
    return [v, col];
  };
  return (
    <>
      <Svg>
        <polygon points={pts(big)} fill="#fff" fillOpacity={0.55} stroke={INK} strokeWidth={6 + 5 * ol} strokeLinejoin="round" />
        <polygon points={pts(SMALL)} fill={GRN} fillOpacity={fill} />
        {Object.entries(DIAG).map(([id, [p, r]]) => {
          const isS = STRAIGHT.includes(id);
          const [pv, pc] = pulseOf(id);
          const op = isS ? straight : slant;
          const A = P(V[p]);
          const B = P(V[r]);
          return (
            <g key={id}>
              {pv > 0.02 && <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={pc} strokeWidth={26 * pv} strokeLinecap="round" opacity={0.5} />}
              <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={isS ? GRN : VIO} strokeWidth={5 + 5 * pv} strokeLinecap="round" opacity={op} />
            </g>
          );
        })}
        <polygon points={pts(SMALL)} fill="none" stroke={GRN} strokeWidth={5} strokeLinejoin="round" opacity={Math.min(1, fill * 4)} />
        {letters && ORDER.map((k) => {
          const d = Math.hypot(V[k][0] - O0[0], V[k][1] - O0[1]);
          const lp = P([V[k][0] + ((V[k][0] - O0[0]) / d) * (48 / SC), V[k][1] + ((V[k][1] - O0[1]) / d) * (48 / SC)]);
          return <text key={k} x={lp[0]} y={lp[1]} fontSize={52} fontWeight={800} fill={INK} textAnchor="middle" dominantBaseline="central">{k}</text>;
        })}
      </Svg>
      <Tag p={P(O0)} from={q} size={120} color={GRN}>?</Tag>
    </>
  );
};

// ---------- question card pieces ----------
const CHOICES = [T`3-2\sqrt2`, T`\sqrt2-1`, T`2-\sqrt2`, T`2\sqrt2-2`, T`4\sqrt2-4`];
const ChoiceRow: React.FC<{ start: number; pulse?: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 24, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: C.muted, fontSize: 40 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={48} />
        </div>
      ))}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; start: number; hi?: number; hi2?: number }> = ({ x, y, w: ww, start, hi = INF, hi2 = INF }) => {
  const f = useCurrentFrame();
  const L = (s: string) => <Tex tex={s} size={48} />;
  const mk = (on: number, c: React.ReactNode) => (
    <span style={{ background: on < INF ? `linear-gradient(${C.primarySoft},${C.primarySoft}) no-repeat` : undefined, backgroundSize: `${ease(f, on, 16) * 100}% 100%`, borderRadius: 8, padding: '0 4px' }}>{c}</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
        Regular octagon {L('ABCDEFGH')} has side length {mk(hi, L('1'))}. The eight diagonals {L('AD, BE, CF, DG, EH, FA, GB')} and {L('HC')} are drawn, and they form a small regular octagon in the middle. {mk(hi2, 'What is its area?')}
      </div>
      <ChoiceRow start={start + 10} />
    </div>
  );
};
const ORDERD = ['AD', 'BE', 'CF', 'DG', 'EH', 'FA', 'GB', 'HC'];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = 4;
  return (
    <>
      <Base fill={0.12} />
      <div style={{ position: 'absolute', left: 1000, top: 270, ...fadeUp(f, st, 10) }}>
        <div style={{ fontSize: 52, fontWeight: 800, color: C.muted, marginBottom: 14 }}>The tempting answer</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, transform: `scale(${Math.min(1.05, pop(f, st))})`, transformOrigin: '0 50%' }}>
          <div style={{ background: C.card, border: `8px solid ${RED}`, borderRadius: 28, padding: '10px 40px', boxShadow: '0 8px 26px rgba(239,67,67,0.2)' }}>
            <Tex tex={T`3-2\sqrt2`} size={110} color={RED} />
          </div>
          <svg width={110} height={110} viewBox="0 0 110 110">
            <circle cx={55} cy={55} r={55} fill={RED} />
            <path d="M32 32 L78 78 M78 32 L32 78" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const pulses = ORDERD.map((id, i) => ({ id, at: L2 + 14 + i * 12 }));
  const tagP = P([V.A[0] - 62, 450]);
  return (
    <>
      <Base fill={f >= L3 ? 0.3 : 0.12} q={L3 + 6} outlineAt={L1 + 20} pulses={pulses} />
      <Tag p={tagP} from={L1 + 24} to={L2} size={64} color={AMB}>1</Tag>
      <QCard x={950} y={130} w={930} start={0} hi={L1 + 24} hi2={L3 + 6} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L0 = at(scene, 0);
  const L1 = at(scene, 1);
  const pulses = [{ id: 'AD', at: L0 + 10, color: 'rgba(123,97,255,0.6)' }, ...ORDERD.map((id, i) => ({ id, at: L0 + 70 + i * 6, color: 'rgba(12,194,129,0.4)' }))];
  const B = P(V.B), Cc = P(V.C);
  return (
    <>
      <Base fill={0.14} pulses={pulses} q={L1 + 150} />
      <Svg>
        <circle cx={B[0]} cy={B[1]} r={44} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="10 8" opacity={win(useCurrentFrame(), L0 + 20, L0 + 100)} />
        <circle cx={Cc[0]} cy={Cc[1]} r={44} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="10 8" opacity={win(useCurrentFrame(), L0 + 30, L0 + 100)} />
      </Svg>
      <Tag p={P([V.A[0] - 62, 450])} from={L1 + 20} size={64} color={AMB}>1</Tag>
      <Label x={1000} y={170} start={L0 + 10} end={L1} size={52} color={VIO}>A D skips B and C</Label>
      <Chip x={1000} y={250} start={L1 + 12} color={AMB} size={56}>Given: big side = 1</Chip>
      <Chip x={1000} y={400} start={L1 + 130} color={GRN} size={56}>Goal: area of the small octagon</Chip>
    </>
  );
};

// ---------- pause ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Base fill={0.14} />
    <Card x={980} y={135} w={880} start={0}>
      <div style={{ fontSize: 52 }}>What is the area of the small octagon in the middle?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1420} y={640} tick={TICK} />
  </>
);

// ---------- solution 1: the square ----------
const SolSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const dimAt = ease(f, 0, 20);
  const gl = STRAIGHT.map((id, i) => ({ id, at: L(0, 0.55) + i * 14, color: 'rgba(12,194,129,0.55)' }));
  const sideHL = (a: Pt, b: Pt, from: number, to: number) => <Ln a={P(a)} b={P(b)} from={from} to={to} color={AMB} w={16} />;
  const x1 = 330;
  return (
    <>
      <Base slant={1 - 0.8 * dimAt} fill={0.1} pulses={[...gl,
        { id: 'FA', at: L(1, 0.5), color: 'rgba(12,194,129,0.6)' }, { id: 'BE', at: L(1, 0.75), color: 'rgba(12,194,129,0.6)' },
        { id: 'HC', at: L(3, 0.5), color: 'rgba(12,194,129,0.6)' }, { id: 'DG', at: L(3, 0.75), color: 'rgba(12,194,129,0.6)' }]} />
      <Svg>
      {sideHL(V.A, V.B, L(1, 0.12), L(2, 0.9))}
      {sideHL(V.F, V.E, L(1, 0.2), L(2, 0.9))}
      <Dot p={P(V.A)} from={L(1, 0.4)} to={L(2)} color={GRN} />
      <Dot p={P(V.F)} from={L(1, 0.4)} to={L(2)} color={GRN} />
      <Dot p={P(V.B)} from={L(1, 0.65)} to={L(2)} color={GRN} />
      <Dot p={P(V.E)} from={L(1, 0.65)} to={L(2)} color={GRN} />
      {sideHL(V.H, V.G, L(3, 0.1), L(4, 0.9))}
      {sideHL(V.C, V.D, L(3, 0.2), L(4, 0.9))}
      </Svg>
      <Svg>
        <Dim a={P([x1, SQT])} b={P([x1, SQB])} from={L(2, 0.2)} to={L(4)} color={AMB} />
        <Dim a={P([SQL, 235])} b={P([SQR, 235])} from={L(3, 0.35)} to={L(4)} color={AMB} />
        <Pg b ps={[[SQL, SQT], [SQR, SQT], [SQR, SQB], [SQL, SQB]]} from={L(4, 0.5)} fill={GRN} fillOp={0.12} stroke={GRN} w={10} />
      </Svg>
      <Tag p={P([x1 - 38, 450])} from={L(2, 0.3)} to={L(4)} size={60} color={AMB}>1</Tag>
      <Tag p={P([560, 195])} from={L(3, 0.45)} to={L(4)} size={60} color={AMB}>1</Tag>
      <Eq x={1000} y={150} start={L(1, 0.5)} tex={T`FA \text{ and } BE:\ \text{apart } 1`} size={56} color={GRN} />
      <Eq x={1000} y={260} start={L(3, 0.6)} tex={T`HC \text{ and } DG:\ \text{apart } 1`} size={56} color={GRN} />
      <Chip x={1000} y={400} start={L(4, 0.35)} color={GRN} size={64}>A 1 × 1 square!</Chip>
      <Tag p={P([560, 615])} from={L(4, 0.6)} size={52} color={GRN}>1 × 1</Tag>
    </>
  );
};

// ---------- solution 1: the side s ----------
const Z = 3;
const IX = 1040;
const IY = 380;
const ILEG = TL * Z; // 228.45
const IW = U * Z; // 780
const iV1: Pt = [IX + ILEG, IY];
const iV2: Pt = [IX, IY + ILEG];
const iQ1: Pt = [IX + IW - ILEG, IY];
const iQ2: Pt = [IX + IW, IY + ILEG];
const SolSide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const insetEnd = L(7);
  const V1 = P([SQL + TL, SQT]); // small octagon vertex (506.2, 320)
  const corner = P([SQL, SQT]);
  const angEnd = L(5);
  const pulses = SLANT.map((id, i) => ({ id, at: L(0, 0.1) + i * 6, color: 'rgba(123,97,255,0.5)' }));
  const ia = (o: number) => o; // readability
  void ia;
  return (
    <>
      <Base slant={0.15 + 0.85 * ease(f, 0, 14)} fill={0.14} pulses={pulses} />
      <Svg>
        {CORNERS.map((tri, i) => (
          <Pg b key={i} ps={tri} from={L(0, 0.35) + i * 5} fill={AMB} fillOp={0.45} stroke={AMB} w={4} />
        ))}
        <Pg b ps={[[SQL, SQT], [SQR, SQT], [SQR, SQB], [SQL, SQB]]} from={0} fill="none" stroke={GRN} w={7} />
        {/* markers on the figure */}
        <Arc c={V1} r={34} a1={0} a2={135} from={L(1, 0.5)} color={C.blue} />
        <Arc c={V1} r={34} a1={135} a2={180} from={L(2, 0.45)} color={AMB} />
        <RightAngle c={corner} d1={[1, 0]} d2={[0, 1]} s={26} from={L(3, 0.5)} color={RED} />
        <Ln a={P([SQL + TL, SQT])} b={P([SQL, SQT + TL])} from={L(4, 0.25)} color={C.blue} w={12} />
      </Svg>
      <Tag p={[V1[0] + 82, V1[1] + 82]} from={L(1, 0.55)} to={angEnd} size={52} color={C.blue}>135°</Tag>
      <Tag p={[V1[0] - 20, V1[1] - 56]} from={L(2, 0.5)} to={angEnd} size={52} color={AMB}>45°</Tag>
      <Tag p={[V1[0] - 6, V1[1] + 62]} from={L(4, 0.3)} size={52} color={C.blue}>s</Tag>

      {/* inset: the top edge of the square, zoomed 3x */}
      <Win from={L(0, 0.35)} to={insetEnd}>
        <Svg>
          <Pg ps={[[IX, IY], iV1, iV2]} from={0} fill={AMB} fillOp={0.45} stroke={AMB} w={4} />
          <Pg ps={[[IX + IW, IY], iQ1, iQ2]} from={0} fill={AMB} fillOp={0.45} stroke={AMB} w={4} />
          <Pg ps={[[IX, 670], iV2, iV1, iQ1, iQ2, [IX + IW, 670]]} from={0} fill={GRN} fillOp={0.14} stroke={GRN} w={6} />
          <line x1={IX} y1={IY} x2={IX + IW} y2={IY} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <line x1={IX} y1={IY} x2={IX} y2={IY + ILEG} stroke={GRN} strokeWidth={8} />
          <line x1={IX + IW} y1={IY} x2={IX + IW} y2={IY + ILEG} stroke={GRN} strokeWidth={8} />
          <line x1={iV1[0]} y1={iV1[1]} x2={iV2[0]} y2={iV2[1]} stroke={VIO} strokeWidth={8} />
          <line x1={iQ1[0]} y1={iQ1[1]} x2={iQ2[0]} y2={iQ2[1]} stroke={VIO} strokeWidth={8} />
          <Arc c={iV1} r={60} a1={0} a2={135} from={L(1, 0.5)} color={C.blue} w={8} />
          <Arc c={iV1} r={60} a1={135} a2={180} from={L(2, 0.45)} color={AMB} w={8} />
          <Arc c={iV2} r={60} a1={-90} a2={-45} from={L(3, 0.1)} color={AMB} w={8} />
          <RightAngle c={[IX, IY]} d1={[1, 0]} d2={[0, 1]} s={44} from={L(3, 0.5)} color={RED} />
          <Ln a={iV1} b={iV2} from={L(4, 0.25)} color={C.blue} w={14} />
          <Dim a={[IX, IY - 50]} b={[iV1[0], IY - 50]} from={L(6, 0.3)} color={AMB} />
          <Dim a={[iV1[0], IY - 50]} b={[iQ1[0], IY - 50]} from={L(6, 0.4)} color={C.blue} />
          <Dim a={[iQ1[0], IY - 50]} b={[IX + IW, IY - 50]} from={L(6, 0.5)} color={AMB} />
          <Dim a={[IX, IY - 190]} b={[IX + IW, IY - 190]} from={L(6, 0.75)} color={GRN} />
        </Svg>
        <Tag p={[iV1[0] + 125, IY + 100]} from={L(1, 0.55)} to={angEnd} size={52} color={C.blue}>135°</Tag>
        <Tag p={[iV1[0] + 4, IY - 72]} from={L(2, 0.5)} to={angEnd} size={52} color={AMB}>45°</Tag>
        <Chip x={1330} y={700} start={L(3, 0.55)} color={RED} size={52}>45-45-90</Chip>
        <Tag p={[iV1[0] - 62, IY + 150]} from={L(4, 0.3)} size={60} color={C.blue}>s</Tag>
        <Tag p={[IX - 62, IY + ILEG / 2]} from={L(5, 0.5)} size={56} color={AMB} tex={T`\dfrac{s}{\sqrt2}`} />
        <Tag p={[IX + ILEG / 2, IY - 65]} from={L(5, 0.5)} to={L(6, 0.3)} size={56} color={AMB} tex={T`\dfrac{s}{\sqrt2}`} />
        <Tag p={[IX + ILEG / 2, IY - 115]} from={L(6, 0.35)} size={56} color={AMB} tex={T`\dfrac{s}{\sqrt2}`} />
        <Tag p={[IX + IW / 2, IY - 115]} from={L(6, 0.45)} size={60} color={C.blue}>s</Tag>
        <Tag p={[IX + IW - ILEG / 2, IY - 115]} from={L(6, 0.55)} size={56} color={AMB} tex={T`\dfrac{s}{\sqrt2}`} />
        <Tag p={[IX + IW / 2, IY - 240]} from={L(6, 0.8)} size={64} color={GRN}>= 1</Tag>
      </Win>
      <Svg>
        <Ln a={P([SQL, SQT])} b={P([SQR, SQT])} from={L(6, 0.1)} to={insetEnd + 30} color={GRN} w={14} />
      </Svg>

      {/* algebra rows */}
      <Eq x={980} y={130} start={L(7, 0.18)} tex={T`\dfrac{s}{\sqrt2}+\dfrac{s}{\sqrt2}=s\sqrt2`} size={52} />
      <Eq x={980} y={280} start={L(7, 0.62)} tex={T`s+s\sqrt2=1`} />
      <Eq x={980} y={385} start={L(8, 0.25)} tex={T`s(1+\sqrt2)=1`} />
      <Eq x={980} y={490} start={L(8, 0.7)} tex={T`s=\dfrac{1}{1+\sqrt2}`} size={52} />
      <Eq x={980} y={640} start={L(9, 0.2)} tex={T`\dfrac{1}{1+\sqrt2}\cdot\dfrac{\sqrt2-1}{\sqrt2-1}=\dfrac{\sqrt2-1}{2-1}`} size={48} />
      <Eq x={980} y={800} start={L(9, 0.7)} tex={T`s=\sqrt2-1`} color={GRN} />
    </>
  );
};

// ---------- solution 1: the area ----------
const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fly = ease(f, L(3, 0.05), 22);
  const gone = ease(f, L(4, 0.35), 20);
  const end = lineEnd(scene, 5);
    const pulse = Math.sin(Math.PI * cl((f - L(3, 0.3)) / 40));
  return (
    <>
      <Base fill={0.14} slant={1} />
      <Svg>
        {CORNERS.map((tri, i) => (
          <polygon key={i} points={pts(tri)} fill={AMB} fillOpacity={(0.45 + 0.4 * pulse) * (1 - gone * 0.9)} stroke={f >= L(3, 0.2) ? RED : AMB} strokeWidth={4 + 6 * pulse} strokeOpacity={1 - gone * 0.8} />
        ))}
        <polygon points={pts([[SQL, SQT], [SQR, SQT], [SQR, SQB], [SQL, SQB]])} fill="none" stroke={GRN} strokeWidth={8} />
      </Svg>
      <Tag p={P([775, 450])} from={L(1, 0.3)} to={L(3)} size={60} color={AMB}>× 4</Tag>
      <Eq x={980} y={130} start={L(0, 0.55)} tex={T`\dfrac12\cdot\dfrac{s}{\sqrt2}\cdot\dfrac{s}{\sqrt2}=\dfrac{s^2}{4}`} size={52} />
      <Eq x={980} y={285} start={L(1, 0.55)} tex={T`4\cdot\dfrac{s^2}{4}=s^2`} size={52} />
      <Eq x={980} y={435} start={L(2, 0.4)} tex={T`(\sqrt2-1)^2=2-2\sqrt2+1`} size={56} />
      <Eq x={980} y={505} start={L(2, 0.75)} tex={T`=3-2\sqrt2`} size={56} />
      {/* the red intro card flies onto the four corners */}
      <div style={{ position: 'absolute', left: 980 + (1 - fly) * 420, top: 590 + (1 - fly) * 120, opacity: fly * (1 - gone), transform: `scale(${1.2 - 0.2 * fly})`, transformOrigin: '0 0' }}>
        <div style={{ background: C.card, border: `7px solid ${RED}`, borderRadius: 24, padding: '4px 30px', display: 'inline-block' }}>
          <Tex tex={T`3-2\sqrt2`} size={80} color={RED} />
        </div>
      </div>
      <Chip x={1420} y={615} start={L(3, 0.5)} end={L(4, 0.35)} color={RED} size={52}>= the 4 corners</Chip>
      <Eq x={980} y={700} start={L(4, 0.45)} tex={T`1-(3-2\sqrt2)`} />
      <EqSplit x={1400} y={705} size={56} parts={[[T`=2\sqrt2-2`, L(5, 0.2)]]} lastColor={OK} />
      <Chip x={980} y={785} start={L(5, 0.55)} color={OK} size={56}>✓ Choice D ≈ 0.83</Chip>
      <Confetti x={1560} y={560} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const BIG_BOX: Pt[] = [[V.A[0], V.H[1]], [V.F[0], V.H[1]], [V.F[0], V.D[1]], [V.A[0], V.D[1]]];
const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = P(O0);
  const kk = 1 + (1 / K - 1) * (ease(f, L(0, 0.15), 40) - ease(f, L(0, 0.7), 40));
  const oneEnd = L(5, 0.55); // panel 1 fades, panel 2 follows
  const bot: Pt = P([560, SQB]);
  const botBig: Pt = P([560, V.D[1]]);
  const bboxCorners: Pt[][] = [
    [[V.A[0], V.H[1]], [V.H[0], V.H[1]], [V.A[0], V.A[1]]],
    [[V.F[0], V.G[1]], [V.G[0], V.G[1]], [V.F[0], V.F[1]]],
    [[V.E[0], V.E[1]], [V.F[0], V.D[1]], [V.D[0], V.D[1]]],
    [[V.B[0], V.B[1]], [V.A[0], V.D[1]], [V.C[0], V.C[1]]],
  ];
  return (
    <>
      <Base slant={0.4} straight={0.5} fill={0.14} />
      <Svg>
        {f >= L(0, 0.15) && f < L(0, 0.95) && (
          <polygon points={SMALL.map((p) => P(p)).map((p) => [o[0] + (p[0] - o[0]) * kk, o[1] + (p[1] - o[1]) * kk].join(',')).join(' ')} fill={GRN} fillOpacity={0.12} stroke={GRN} strokeWidth={7} strokeLinejoin="round" />
        )}
        {bboxCorners.map((t, i) => <Pg b key={i} ps={t} from={L(3, 0.35)} fill={VIO} fillOp={0.16} />)}
        <Pg b ps={BIG_BOX} from={L(3, 0.1)} stroke={INK} w={5} dash="14 10" />
      </Svg>
      <Svg>
        <Dot p={o} from={L(0, 0.4)} color={INK} r={13} />
        <Ln a={o} b={bot} from={L(1, 0.35)} color={GRN} w={10} />
        <Ln a={bot} b={botBig} from={L(1, 0.6)} color={VIO} w={10} />
        <RightAngle c={bot} d1={[0, -1]} d2={[1, 0]} s={22} from={L(1, 0.5)} color={GRN} />
        <RightAngle c={botBig} d1={[0, -1]} d2={[1, 0]} s={22} from={L(1, 0.8)} color={VIO} />
      </Svg>
      <Tag p={[o[0] - 26, o[1] - 34]} from={L(0, 0.4)} size={52} color={INK}>O</Tag>
      <Tag p={[bot[0] + 62, (o[1] + bot[1]) / 2 + 4]} from={L(2, 0.55)} size={52} color={GRN} bg="#fff" tex={T`\dfrac12`} />
      <Tag p={[botBig[0] + 100, botBig[1] - 95]} from={L(4, 0.5)} size={48} color={VIO} bg="#fff" tex={T`\dfrac{1+\sqrt2}{2}`} />
      <Tag p={P([314, 204])} from={L(3, 0.55)} size={52} color={VIO} bg="#fff">1</Tag>

      <Win from={0} to={L(5, 0.05)}>
        <Chip x={1000} y={140} start={L(0, 0.35)} end={L(1)} color={GRN} soft size={52}>shrunk copy</Chip>
        <EqSplit x={980} y={130} size={52} parts={[[T`d_{\text{small}}`, L(1, 0.45)], [T`=\dfrac12`, L(2, 0.5)]]} lastColor={GRN} />
        <EqSplit x={980} y={265} size={52} parts={[[T`d_{\text{big}}`, L(1, 0.7)], [T`=\dfrac{1+\sqrt2}{2}`, L(4, 0.6)]]} lastColor={VIO} />
        <Eq x={980} y={405} start={L(3, 0.5)} tex={T`\text{corner: hypotenuse }1,\ \text{legs }\dfrac{\sqrt2}{2}`} size={50} color={VIO} />
        <Eq x={980} y={545} start={L(4, 0.2)} tex={T`\dfrac{\sqrt2}{2}+1+\dfrac{\sqrt2}{2}=1+\sqrt2`} size={52} />
      </Win>
      <Win from={L(5, 0.1)} to={oneEnd}>
        <Eq x={980} y={140} start={L(5, 0.15)} tex={T`k=\dfrac{1/2}{(1+\sqrt2)/2}`} size={52} />
        <Eq x={980} y={310} start={L(5, 0.45)} tex={T`=\dfrac{1}{1+\sqrt2}`} size={52} />
        <Eq x={980} y={460} start={L(5, 0.7)} tex={T`=\sqrt2-1`} color={GRN} />
      </Win>
      <Win from={oneEnd} to={INF}>
        <Eq x={980} y={140} start={oneEnd} tex={T`k=\sqrt2-1`} color={GRN} size={52} />
        <Eq x={980} y={225} start={L(6, 0.35)} tex={T`k^2=3-2\sqrt2`} />
        <svg width={280} height={150} style={{ position: 'absolute', left: 1600, top: 200, opacity: 1 - ease(f, L(7), 8) }}>
          <rect x={10} y={10} width={110} height={110} fill="none" stroke={INK} strokeWidth={5} />
          <rect x={10} y={10} width={110 * K} height={110 * K} fill={GRN} fillOpacity={0.5} stroke={GRN} strokeWidth={4} opacity={ease(f, L(6, 0.5), 10)} />
          <text x={132} y={74} fontSize={48} fontWeight={800} fill={INK}>1 × 1</text>
        </svg>
        <Label x={1600} y={335} start={L(6, 0.55)} end={L(7)} size={48} color={GRN}>k × k</Label>
        <Eq x={980} y={370} start={L(7, 0.25)} tex={T`(1+\sqrt2)^2-4\cdot\dfrac14`} />
        <Eq x={980} y={495} start={L(7, 0.6)} end={L(8, 0.3)} tex={T`4\cdot\dfrac12\cdot\dfrac{\sqrt2}{2}\cdot\dfrac{\sqrt2}{2}=4\cdot\dfrac14`} size={48} />
        <Eq x={980} y={565} start={L(8, 0.3)} tex={T`=3+2\sqrt2-1=2+2\sqrt2`} />
        <Eq x={980} y={655} start={L(9, 0.2)} tex={T`(2+2\sqrt2)(3-2\sqrt2)`} />
        <Eq x={980} y={735} start={L(9, 0.45)} tex={T`=6-4\sqrt2+6\sqrt2-8`} />
        <Eq x={980} y={815} start={L(9, 0.75)} tex={T`=2\sqrt2-2`} color={OK} />
        <Chip x={1440} y={815} start={L(10, 0.1)} color={OK} size={56}>Same answer!</Chip>
        <Label x={1500} y={200} w={380} start={L(10, 0.4)} size={48} color={VIO}>Scaled copies: find k, square it</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; end: number; letter: string; tex: string; approx: string; why: React.ReactNode }> = ({ x, y, start, end, letter, tex, approx, why }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ background: RED, color: '#fff', fontSize: 64, fontWeight: 900, borderRadius: 20, width: 90, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ background: C.card, border: `7px solid ${RED}`, borderRadius: 24, padding: '4px 30px' }}><Tex tex={tex} size={84} color={RED} /></div>
        <div style={{ fontSize: 48, fontWeight: 800, color: RED }}>{approx}</div>
      </div>
      <div style={{ marginTop: 22, fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>{why}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = L(6, 0.55);
  return (
    <>
      <Base fill={0.14} slant={0.7} />
      <Svg>
        <Pg b ps={[[SQL, SQT], [SQR, SQT], [SQR, SQB], [SQL, SQB]]} from={L(5, 0.3)} to={L(6)} fill={GRN} fillOp={0.08} stroke={GRN} w={10} />
      </Svg>
      <Tag p={P([560, 618])} from={L(5, 0.4)} to={L(6)} size={52} color={GRN}>1 × 1</Tag>
      <TrapCard x={980} y={135} start={L(0)} end={L(2)} letter="A" tex={T`3-2\sqrt2`} approx="≈ 0.17" why={<>This is <Tex tex={T`k^2`} size={52} />, the area shrink factor, not an area.</>} />
      <Eq x={980} y={600} start={L(1, 0.45)} end={L(2)} tex={T`(3-2\sqrt2)\times(2+2\sqrt2)`} color={RED} size={52} />
      <TrapCard x={980} y={135} start={L(2)} end={L(3)} letter="B" tex={T`\sqrt2-1`} approx="≈ 0.41" why={<>This is <Tex tex={T`k=s`} size={52} />, a length. Square it!</>} />
      <Eq x={980} y={540} start={L(2, 0.6)} end={L(3)} tex={T`(\sqrt2-1)^2`} color={RED} />
      <TrapCard x={980} y={135} start={L(3)} end={L(4)} letter="C" tex={T`2-\sqrt2`} approx="≈ 0.59" why={<>Should be <Tex tex={T`1-s^2`} size={52} />, not <Tex tex={T`1-s`} size={52} />.</>} />
      <Eq x={980} y={530} start={L(3, 0.45)} end={L(4)} tex={T`1-(\sqrt2-1)=2-\sqrt2`} color={RED} size={52} />
      <TrapCard x={980} y={135} start={L(4)} end={L(6)} letter="E" tex={T`4\sqrt2-4`} approx="≈ 1.66" why={<>More than 1, but the small octagon fits inside a 1 × 1 square: area &lt; 1.</>} />
      <Eq x={980} y={480} start={L(6, 0.05)} end={fin + 400} tex={T`8s\cdot\dfrac12=4\sqrt2-4`} color={RED} size={52} />
      <Eq x={980} y={630} start={L(6, 0.35)} end={fin + 400} tex={T`\dfrac12\cdot8s\cdot\dfrac12=2\sqrt2-2`} color={OK} size={52} />
      <Chip x={980} y={810} start={fin} color={OK} size={52}>✓ D: 2√2 − 2</Chip>
    </>
  );
};

// ---------- variant (Figure B) ----------
const hp = (k: string): Pt => PB(HV[k]);
const HexBase: React.FC<{ diagFrom?: number; diagStep?: number; fillQ?: number; noQ?: boolean }> = ({ diagFrom = INF, diagStep = 12, fillQ = INF, noQ = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <polygon points={HORD.map((k) => hp(k).join(',')).join(' ')} fill="#fff" fillOpacity={0.55} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <polygon points={HIN.map((p) => PB(p).join(',')).join(' ')} fill={GRN} fillOpacity={0.3 * ease(f, fillQ, 14)} stroke={GRN} strokeWidth={5 * ease(f, fillQ, 14)} />
        {HDIAG.map(([p, q], i) => <Ln key={p + q} a={hp(p)} b={hp(q)} from={diagFrom + i * diagStep} color={VIO} w={6} />)}
        {HORD.map((k) => {
          const d = Math.hypot(HV[k][0] - 560, HV[k][1] - 450);
          const lp = PB([HV[k][0] + ((HV[k][0] - 560) / d) * 48, HV[k][1] + ((HV[k][1] - 450) / d) * 48]);
          return <text key={k} x={lp[0]} y={lp[1]} fontSize={52} fontWeight={800} fill={INK} textAnchor="middle" dominantBaseline="central">{k}</text>;
        })}
      </Svg>
      <Tag p={PB([560, 450])} from={noQ ? INF : fillQ + 4} size={90} color={GRN}>?</Tag>
    </>
  );
};
const VQuestion: React.FC<{ start: number }> = ({ start }) => (
  <Card x={940} y={135} w={940} start={start}>
    <div style={{ fontSize: 48, lineHeight: 1.4 }}>
      Regular hexagon <Tex tex="ABCDEF" size={48} /> has side <Tex tex="2" size={48} />. Diagonals <Tex tex="AC, BD, CE, DF, EA, FB" size={48} /> make a six-point star. What is the area of the small hexagon in the middle?
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mid = PB([(HV.A[0] + HV.B[0]) / 2 + 52, (HV.A[1] + HV.B[1]) / 2 + 30]);
  return (
    <>
      <HexBase diagFrom={L(1, 0.12)} diagStep={14} fillQ={L(2, 0.5)} />
      <Tag p={mid} from={L(0, 0.55)} size={60} color={AMB}>2</Tag>
      <VQuestion start={4} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <HexBase diagFrom={-100} diagStep={0} fillQ={-100} />
    <Card x={940} y={135} w={940} start={0}>
      <div style={{ fontSize: 52 }}>Area of the small hexagon, side of the big one = 2?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1400} y={640} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = PB([560, 450]);
  const M = PB([635, 320.1]);
  const mp = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const tick = (p: Pt, q: Pt, from: number) => {
    const m = mp(p, q);
    const d: Pt = [q[0] - p[0], q[1] - p[1]];
    const n = Math.hypot(d[0], d[1]);
    const nx = -d[1] / n, ny = d[0] / n;
    return <line x1={m[0] - nx * 14} y1={m[1] - ny * 14} x2={m[0] + nx * 14} y2={m[1] + ny * 14} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ease(f, from, 8)} />;
  };
  const end = lineEnd(scene, 4);
  const mid = PB([785, 320.1]);
  const sp = L(2, 0.1);
  return (
    <>
      <HexBase diagFrom={-100} diagStep={0} fillQ={-100} noQ />
      <Svg>
        <Pg ps={[o, hp('A'), hp('B'), hp('C')]} from={L(0, 0.35)} to={L(2)} fill={AMB} fillOp={0.15} stroke={AMB} w={7} />
        <Ln a={o} b={hp('A')} from={L(0, 0.15)} to={L(2)} color={AMB} w={8} />
        <Ln a={o} b={hp('C')} from={L(0, 0.2)} to={L(2)} color={AMB} w={8} />
        <Ln a={o} b={hp('B')} from={L(0, 0.25)} to={L(2)} color={INK} w={9} />
        <Ln a={hp('A')} b={hp('C')} from={L(0, 0.5)} to={L(2)} color={AMB} w={8} />
        <Dot p={M} from={L(0, 0.6)} to={L(2)} color={RED} />
        {f >= L(0, 0.65) && f < L(2) && <g>{tick(o, M, L(0, 0.65))}{tick(M, hp('B'), L(0, 0.65))}</g>}
        {/* six equilateral triangles */}
        {HORD.map((k, i) => <Ln key={k} a={o} b={hp(k)} from={sp + i * 5} color={INK} w={5} />)}
        <Pg ps={[o, hp('A'), hp('B')]} from={sp + 30} fill={VIO} fillOp={0.18} />
        <Pg ps={[o, hp('C'), hp('D')]} from={sp + 36} fill={VIO} fillOp={0.18} />
        <Pg ps={[o, hp('E'), hp('F')]} from={sp + 42} fill={VIO} fillOp={0.18} />
        <Ln a={o} b={mid} from={L(2, 0.6)} color={RED} w={9} />
        <Dot p={o} from={L(0)} color={INK} r={13} />
        <Dot p={mid} from={L(2, 0.6)} color={RED} r={11} />
      </Svg>
      <Tag p={[o[0] - 26, o[1] + 34]} from={L(0)} size={52} color={INK}>O</Tag>
      <Tag p={[M[0] - 62, M[1] - 14]} from={L(1, 0.35)} to={L(2)} size={60} color={INK}>2</Tag>
      <Tag p={[(o[0] + M[0]) / 2 + 38, (o[1] + M[1]) / 2 + 28]} from={L(1, 0.7)} to={L(2)} size={60} color={RED}>1</Tag>
      <Tag p={[mid[0] + 20, mid[1] + 62]} from={L(2, 0.7)} size={52} color={RED} bg="#fff" tex={T`\sqrt3`} />
      <Chip x={980} y={140} start={L(0, 0.4)} end={L(1)} color={AMB} soft size={52}>rhombus OABC</Chip>
      <Eq x={980} y={250} start={L(0, 0.7)} end={L(1, 0.2)} tex={T`AC \text{ cuts } OB \text{ in half}`} size={52} />
      <EqSplit x={980} y={140} size={56} parts={[[T`OB=2`, L(1, 0.3)], [T`\to d_{\text{small}}=1`, L(1, 0.65)]]} end={L(2)} />
      <EqSplit x={980} y={140} size={56} parts={[[T`d_{\text{small}}=1`, L(2, 0.1)]]} />
      <Eq x={980} y={250} start={L(2, 0.7)} tex={T`d_{\text{big}}=\sqrt3`} color={RED} />
      <Eq x={980} y={330} start={L(3, 0.3)} tex={T`k=\dfrac{1}{\sqrt3}`} color={GRN} />
      <Eq x={980} y={500} start={L(3, 0.65)} tex={T`k^2=\dfrac13`} color={GRN} />
      <Eq x={980} y={680} start={L(4, 0.15)} tex={T`6\sqrt3\cdot\dfrac13=2\sqrt3`} color={OK} />
      <Chip x={1420} y={140} start={L(4, 0.2)} color={INK} soft size={48}>big area 6√3</Chip>
      <Chip x={1500} y={780} start={end} color={OK} size={64}>2√3</Chip>
      <Confetti x={1640} y={800} start={end} seed={23} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = P(O0);
  const bot: Pt = P([560, SQB]);
  const botBig: Pt = P([560, V.D[1]]);
  const end = L(2) + 400;
  return (
    <>
      <Base slant={0.35} straight={0.45} fill={0.14} />
      <Svg>
        <Ln a={o} b={bot} from={4} color={GRN} w={10} />
        <Ln a={bot} b={botBig} from={4} color={VIO} w={10} />
        <Dot p={o} from={0} color={INK} />
      </Svg>
      <Label x={980} y={170} w={900} start={L(0, 0.2)} end={end} size={64} weight={900}>Distance to the sides<br /><span style={{ color: GRN }}>→ scale k</span></Label>
      <Eq x={980} y={400} start={L(0, 0.7)} end={end} tex={T`k=\dfrac{d_{\text{small}}}{d_{\text{big}}}`} />
      <Label x={980} y={580} w={900} start={L(1, 0.2)} end={end} size={72} weight={900} color={VIO}>Area × k²</Label>
      <SignOff start={L(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-square': SolSquare,
  'sol1-side': SolSide,
  'sol1-area': SolArea,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the octagon star with a "?" in the small octagon. No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 0.92;
  const tr = (p: Pt): Pt => [310 + (p[0] - 560) * s, 310 + (p[1] - 450) * s];
  const poly = (ps: Pt[]) => ps.map((p) => tr(p).join(',')).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="u" style={{ color: RED }}>3 − 2√2?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620" style={{ margin: '0 -20px' }}>
        <polygon points={poly(ORDER.map((k) => V[k]))} fill="#fff" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <polygon points={poly(SMALL)} fill={GRN} fillOpacity={0.4} stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
        {Object.entries(DIAG).map(([id, [p, r]]) => {
          const A = tr(V[p]);
          const B = tr(V[r]);
          return <line key={id} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={STRAIGHT.includes(id) ? GRN : VIO} strokeWidth={10} strokeLinecap="round" />;
        })}
        <text x={310} y={316} fontSize={170} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
