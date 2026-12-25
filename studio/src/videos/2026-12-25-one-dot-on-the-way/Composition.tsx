import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-one-dot-on-the-way';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const RED = '#ef4343';
const VIO = '#7b61ff';
const NEU = '#c9ced6';
const SLATE = '#4b5878';
const P2 = '#7b61ff';
const P3 = '#f59e0b';
const P5 = '#3b82f6';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const cnt = (k: number) => Array.from({ length: k - 1 }, (_, i) => i + 1).filter((x) => gcd(x, k) === 1).length;
const rng = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const cl = (c: string, s: string) => `{\\color{${c}}${s}}`;

const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- building blocks ----------
type Part = { tex?: string; node?: React.ReactNode; start: number; color?: string; out?: number };

const Rw: React.FC<{ y: number; parts: Part[]; x?: number; w?: number; size?: number; align?: 'center' | 'left'; gap?: number; out?: number }> = ({
  y, parts, x = 0, w = 1920, size = 56, align = 'center', gap = 18, out,
}) => {
  const f = useCurrentFrame();
  const ro = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (ro <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: ro }}>
      {parts.map((p, i) => {
        const s = fadeUp(f, p.start);
        const o = (s.opacity as number) * (p.out === undefined ? 1 : 1 - ease(f, p.out, 10));
        return (
          <div key={i} style={{ ...s, opacity: o, display: 'flex', alignItems: 'center' }}>
            {p.tex !== undefined && <Tex tex={p.tex} size={size} color={p.color} />}
            {p.node}
          </div>
        );
      })}
    </div>
  );
};
const Eq: React.FC<{ y: number; tex: string; start: number; size?: number; x?: number; w?: number; align?: 'center' | 'left'; color?: string; out?: number }> = ({ y, tex, start, size = 56, x, w, align, color, out }) => (
  <Rw y={y} x={x} w={w} align={align} size={size} parts={[{ tex, start, color }]} out={out} />
);
const Pill: React.FC<{ y: number; start: number; color: string; children: React.ReactNode; x?: number; w?: number; size?: number; out?: number; align?: 'center' | 'left' }> = ({
  y, start, color, children, x = 0, w = 1920, size = 48, out, align = 'center',
}) => (
  <Rw y={y} x={x} w={w} align={align} out={out} parts={[{ start, node: <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10 }}>{children}</div> }]} />
);
const Cross: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.red} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
  </svg>
);
const Tick: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.green} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Card: React.FC<{ y: number; start: number; children: React.ReactNode; size?: number; border?: string; x?: number; w?: number; out?: number; align?: 'center' | 'left' }> = ({ y, start, children, size = 48, border, x = 160, w = 1600, out, align = 'center' }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.35, textAlign: align, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};
const Badge: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 72, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{text}</div>
);
const T = (s: string, size = 52) => <Tex tex={s} size={size} />;

// ---------- the grid ----------
type G = { n: number; px: number; ox: number; oy: number; r: number };
const gx = (g: G, x: number) => g.ox + g.px * (x - 1);
const gy = (g: G, y: number) => g.oy - g.px * (y - 1);
type Dot = { fill: string; r?: number; op?: number };

const Grid: React.FC<{ g: G; dot: (x: number, y: number) => Dot; under?: React.ReactNode; over?: React.ReactNode; op?: number }> = ({ g, dot, under, over, op = 1 }) => {
  if (op <= 0) return null;
  const cells: React.ReactNode[] = [];
  for (let y = 1; y <= g.n; y++) {
    for (let x = 1; x <= g.n; x++) {
      const d = dot(x, y);
      if (d.op === 0) continue;
      cells.push(<circle key={`${x}-${y}`} cx={gx(g, x)} cy={gy(g, y)} r={d.r ?? g.r} fill={d.fill} opacity={d.op ?? 1} />);
    }
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {under}
      {cells}
      {over}
    </svg>
  );
};

const Axes: React.FC<{ g: G; op?: number }> = ({ g, op = 1 }) => {
  const s = g.n === 30 ? 48 : 48;
  const t = { fontSize: s, fontWeight: 800, fill: C.muted, fontFamily: NUNITO } as const;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <text x={gx(g, 1) - 24} y={gy(g, g.n) + 16} textAnchor="end" {...t}>{g.n}</text>
      <text x={gx(g, 1) - 24} y={gy(g, 1) + 16} textAnchor="end" {...t}>1</text>
      <text x={gx(g, 1) - 24} y={(gy(g, 1) + gy(g, g.n)) / 2 + 16} textAnchor="end" {...t} fill={C.ink}>y</text>
      <text x={gx(g, g.n) + 40} y={gy(g, 1) + 16} {...t} fill={C.ink}>x</text>
      <text x={gx(g, g.n) + 40} y={gy(g, g.n) + 16} fontSize={0} />
    </svg>
  );
};

/** Dashed mirror line from the corner dot (1,1) to (n,n), exactly 45 degrees; p = 0..1 draw progress. */
const MirrorLine: React.FC<{ g: G; p?: number; w?: number }> = ({ g, p = 1, w = 5 }) => {
  const x1 = gx(g, 1), y1 = gy(g, 1), x2 = gx(g, g.n), y2 = gy(g, g.n);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={VIO} strokeWidth={w} strokeDasharray="14 10" strokeLinecap="round" />;
};
const Tri: React.FC<{ g: G; upper: boolean; color: string; op: number }> = ({ g, upper, color, op }) => {
  const a = `${gx(g, 1)},${gy(g, 1)}`, b = `${gx(g, 1)},${gy(g, g.n)}`, c = `${gx(g, g.n)},${gy(g, g.n)}`, d = `${gx(g, g.n)},${gy(g, 1)}`;
  return <polygon points={upper ? `${a} ${b} ${c}` : `${a} ${d} ${c}`} fill={color} opacity={op} />;
};

const dotNeutral = (x: number, y: number, g: G, f: number, startAt?: number): Dot => ({ fill: NEU, op: startAt === undefined ? 1 : ease(f, startAt + (y - 1) * (g.n === 30 ? 2.2 : 3), 8) });
/** After the mirror scene: diagonal dots red, the corner dot green. */
const diagPost = (x: number, y: number, g: G): Dot | null => (x !== y ? null : { fill: x === 1 ? GRN : RED, r: g.r * 1.38 });


const SG: G = { n: 15, px: 46, ox: 170, oy: 800, r: 13 };
const S7: G = { n: 7, px: 60, ox: 1180, oy: 640, r: 17 };
const S10: G = { n: 10, px: 64, ox: 170, oy: 780, r: 17 };
const AMB = '#f59e0b';

// ---------- the walk grid: x 0-8, y 0-12 ----------
const wx = (x: number) => 190 + 56 * x;
const wy = (y: number) => 810 - 56 * y;
const WalkGrid: React.FC<{ dot?: (x: number, y: number) => Dot; under?: React.ReactNode; over?: React.ReactNode; op?: number }> = ({ dot, under, over, op = 1 }) => {
  if (op <= 0) return null;
  const cells: React.ReactNode[] = [];
  for (let y = 0; y <= 12; y++) {
    for (let x = 0; x <= 8; x++) {
      const d = dot?.(x, y) ?? (x === 0 && y === 0 ? { fill: SLATE, r: 9 } : { fill: NEU });
      if (d.op === 0) continue;
      cells.push(<circle key={`${x}-${y}`} cx={wx(x)} cy={wy(y)} r={d.r ?? 7} fill={d.fill} opacity={d.op ?? 1} />);
    }
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <line x1={wx(0) - 14} y1={wy(0)} x2={wx(8) + 30} y2={wy(0)} stroke={C.line} strokeWidth={4} />
      <line x1={wx(0)} y1={wy(0) + 14} x2={wx(0)} y2={wy(12) - 30} stroke={C.line} strokeWidth={4} />
      {under}
      {cells}
      {over}
      <text x={wx(0) - 22} y={wy(0) + 16} textAnchor="end" fontSize={48} fontWeight={800} fill={C.muted} fontFamily={NUNITO}>(0, 0)</text>
    </svg>
  );
};
type XY = [number, number];
const Seg: React.FC<{ to: XY; from?: XY; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ to, from = [0, 0], p = 1, color = VIO, w = 9, dash, op = 1 }) => (
  <line x1={wx(from[0])} y1={wy(from[1])} x2={wx(from[0]) + (wx(to[0]) - wx(from[0])) * p} y2={wy(from[1]) + (wy(to[1]) - wy(from[1])) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />
);
const Ring: React.FC<{ x: number; y: number; r?: number; color?: string; op?: number }> = ({ x, y, r = 20, color = VIO, op = 1 }) => (
  <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={5} opacity={op} />
);
/** A label next to a walk-grid dot (lower right of it). */
const Lab: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; dx?: number; dy?: number; size?: number }> = ({ x, y, tex, start, out, dx = 18, dy = 6, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: wx(x) + dx, top: wy(y) + dy, background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '0 10px', transform: s.transform, opacity: o }}><Tex tex={tex} size={size} /></div>;
};
const Tag: React.FC<{ x: number; y: number; n: number; start: number; color: string }> = ({ x, y, n, start, color }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  return <div style={{ position: 'absolute', left: wx(x) - 78, top: wy(y) - 30, width: 56, height: 56, borderRadius: '50%', background: color, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...s }}>{n}</div>;
};
const hlS = (p: number, col: string): React.CSSProperties => ({ background: `linear-gradient(${col}, ${col}) no-repeat left bottom / ${p * 100}% 14px`, borderRadius: 6, padding: '0 4px' });
const nwS = { whiteSpace: 'nowrap', display: 'inline-block' } as const;

const QCard: React.FC<{ x: number; y: number; w: number; start: number; size?: number; h1?: number; h2?: number; h3?: number }> = ({ x, y, w, start, size = 46, h1 = 0, h2 = 0, h3 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Let <Tex tex="P=(x,y)" size={size} />, where x and y are <span style={hlS(h1, C.violetSoft)}><span style={nwS}>integers from 1 to 30</span></span>. For how many of these points P does the{' '}
      <span style={hlS(h2, 'rgba(12,194,129,0.4)')}>segment from <Tex tex="(0,0)" size={size} /> to P</span> contain{' '}
      <span style={hlS(h3, 'rgba(239,67,67,0.3)')}>exactly one</span> point with integer coordinates <span style={hlS(h3, 'rgba(239,67,67,0.3)')}>strictly between</span> its endpoints?
    </div>
  );
};
const CHV = ['72', '139', '143', '144', '225'];
const Choices: React.FC<{ y: number; x?: number; w?: number; start: number; lit?: number; size?: number }> = ({ y, x = 0, w = 1920, start, lit = -1, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, width: w, top: y, display: 'flex', justifyContent: 'center', gap: 14 }}>
      {CHV.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 2, 10), background: i === lit ? C.red : C.card, color: i === lit ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.7, fontSize: size * 0.62, marginRight: 8 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** One row of boxes 1..n; some struck (colour, frame), the rest turn green at keepAt. */
const Boxes: React.FC<{ n: number; x: number; y: number; start: number; strikes: Record<number, [string, number]>; keepAt: number; out?: number; bw?: number; gap?: number }> = ({ n, x, y, start, strikes, keepAt, out, bw = 62, gap = 3 }) => {
  const f = useCurrentFrame();
  const ro = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (ro <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: ro }}>
      {rng(1, n).map((k, i) => {
        const s = strikes[k];
        const st = s ? ease(f, s[1], 10) : 0;
        const keep = !s ? ease(f, keepAt + i * 2, 10) : 0;
        return (
          <div key={k} style={{ ...fadeUp(f, start + i * 2, 10), position: 'relative', width: bw, height: bw + 8, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, border: `4px solid ${keep > 0 ? GRN : C.line}`, background: keep > 0 ? 'rgba(12,194,129,0.25)' : st > 0 && s ? `${s[0]}33` : C.card, color: st > 0.5 ? C.muted : C.ink, boxSizing: 'border-box' }}>
            {k}
            {st > 0 && s && <div style={{ position: 'absolute', left: 4, right: 4, top: '50%', height: 7, background: s[0], borderRadius: 4, transform: `scaleX(${st})` }} />}
          </div>
        );
      })}
    </div>
  );
};
/** Two-row table: a label column then one cell per column. */
const Tab: React.FC<{ x: number; y: number; head: string; label: string; cols: number[]; vals: number[]; start: number; step?: number; out?: number; cw?: number }> = ({ x, y, head, label, cols, vals, start, step = 4, out, cw = 70 }) => {
  const f = useCurrentFrame();
  const ro = (out === undefined ? 1 : 1 - ease(f, out, 10)) * ease(f, start, 10);
  if (ro <= 0) return null;
  const cell: React.CSSProperties = { width: cw, textAlign: 'center', fontSize: 48, fontWeight: 900 };
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ro }}>
      {[0, 1].map((r) => (
        <div key={r} style={{ display: 'flex', alignItems: 'center', height: 76, background: r === 0 ? 'rgba(75,88,120,0.12)' : C.card, borderRadius: 16, marginBottom: 6, width: 300 + cw * cols.length, boxShadow: '0 4px 14px rgba(30,40,80,0.06)' }}>
          <div style={{ width: 300, paddingLeft: 20, fontSize: 48, fontWeight: 800, color: SLATE, whiteSpace: 'nowrap' }}>{r === 0 ? head : label}</div>
          {cols.map((c, i) => (
            <div key={c} style={{ ...cell, ...fadeUp(f, start + i * step, 10), color: r === 0 ? C.ink : GRN }}>{r === 0 ? c : vals[i]}</div>
          ))}
        </div>
      ))}
    </div>
  );
};
const PlainSeg: React.FC<{ n: number; start: number; out?: number; mid?: boolean; labels?: string[] }> = ({ n, start, mid }) => {
  // n equal steps from x=1000 to x=1780 at y=230
  const f = useCurrentFrame();
  const p = ease(f, start, 30);
  const X = (i: number) => 1000 + (780 * i) / n;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <line x1={1000} y1={230} x2={1000 + 780 * p} y2={230} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
      {rng(0, n - 1).map((i) => (
        <path key={i} d={`M ${X(i) + 14} 212 Q ${(X(i) + X(i + 1)) / 2} 150 ${X(i + 1) - 14} 212`} fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" opacity={ease(f, start + 20 + i * 8, 10)} />
      ))}
      {rng(0, n).map((i) => {
        const end = i === 0 || i === n;
        const o = ease(f, start + 12 + i * 8, 10);
        return <circle key={i} cx={X(i)} cy={230} r={end ? 15 : 20} fill={end ? SLATE : GRN} opacity={o} />;
      })}
      {mid && null}
    </svg>
  );
};
const PL: React.FC<{ x: number; tex: string; start: number; y?: number }> = ({ x, tex, start, y = 262 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - 120, width: 240, top: y, display: 'flex', justifyContent: 'center', ...fadeUp(f, start, 10) }}><Tex tex={tex} size={52} /></div>;
};
const Hint: React.FC<{ x: number; y: number; w: number; start: number; out?: number; children: React.ReactNode }> = ({ x, y, w, start, out, children }) => (
  <Rw x={x} y={y} w={w} out={out} parts={[{ start, node: <div style={{ fontSize: 48, fontWeight: 800, color: SLATE }}>{children}</div> }]} />
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const draw = ease(f, 6, 40);
  const extra = f >= c(0, 0.7);
  const dot = (x: number, y: number): Dot => {
    if (x === 0 && y === 0) return { fill: SLATE, r: 9 };
    if (x === 4 && y === 6) return { fill: GRN, r: 14 };
    if (extra && ((x === 2 && y === 3) || (x === 6 && y === 9))) return { fill: RED, r: 14 };
    return { fill: NEU };
  };
  const cr = ease(f, c(0, 0.4), 10);
  return (
    <>
      <WalkGrid dot={dot} under={<Seg to={[8, 12]} p={draw} />} />
      <div style={{ position: 'absolute', left: 920, top: 250, width: 940, textAlign: 'center', fontSize: 220, fontWeight: 900, ...fadeUp(f, c(0, 0.04)) }}>225<span style={{ color: VIO }}>?</span></div>
      <div style={{ position: 'absolute', left: 1040, top: 372, width: 700, height: 18, borderRadius: 9, background: RED, transform: `rotate(-14deg) scaleX(${cr})` }} />
      <div style={{ position: 'absolute', left: 1040, top: 372, width: 700, height: 18, borderRadius: 9, background: RED, transform: `rotate(14deg) scaleX(${cr})` }} />
      <Pill y={620} x={920} w={940} start={c(0, 0.72)} color={RED} size={64}>extra dots!</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <WalkGrid dot={(x, y) => (x === 0 && y === 0 ? { fill: SLATE, r: 9 } : { fill: NEU, op: ease(f, 4 + y * 2, 8) })} />
      <QCard x={880} y={100} w={980} start={4} h1={ease(f, c(1, 0.45), 30)} h2={ease(f, c(2, 0.2), 30)} h3={ease(f, c(3, 0.3), 40)} />
      <Choices y={640} x={880} w={980} start={8} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const d1 = ease(f, 10, 30);
  const out1 = 1 - ease(f, c(2, 0), 8);
  const d2 = ease(f, c(2, 0.05), 25);
  const dot = (x: number, y: number): Dot => {
    if (x === 0 && y === 0) return { fill: SLATE, r: 9 };
    if (x === 3 && y === 2 && f >= c(1, 0.35) && f < c(2, 0)) return { fill: GRN, r: 14 };
    return { fill: NEU };
  };
  const ringsA = ease(f, c(0, 0.5), 10) * out1;
  const ringsB = ease(f, c(2, 0.1), 10);
  return (
    <>
      <WalkGrid
        dot={dot}
        under={<><Seg to={[6, 4]} p={d1} op={out1} /><Seg to={[3, 2]} p={d2} /></>}
        over={<>
          <Ring x={wx(0)} y={wy(0)} op={Math.max(ringsA, ringsB)} />
          <Ring x={wx(6)} y={wy(4)} op={ringsA} />
          <Ring x={wx(3)} y={wy(2)} op={ringsB} />
        </>}
      />
      <Pill y={110} x={920} w={940} start={c(0, 0.1)} color={SLATE} size={50}>dot = whole number point</Pill>
      <Pill y={230} x={920} w={940} start={c(0, 0.5)} color={VIO} size={50}>ends don't count</Pill>
      <Eq y={380} x={920} w={940} size={60} start={c(1, 0.1)} out={c(2, 0)} tex="(0,0)\to(6,4)" />
      <Pill y={490} x={920} w={940} start={c(1, 0.4)} color={GRN} size={56} out={c(2, 0)}>1 dot ✓</Pill>
      <Eq y={380} x={920} w={940} size={60} start={c(2, 0.1)} tex="(0,0)\to(3,2)" />
      <Pill y={490} x={920} w={940} start={c(2, 0.45)} color={RED} size={56}>0 dots ✗</Pill>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <WalkGrid dot={(x, y) => (x === 0 && y === 0 ? { fill: SLATE, r: 9 } : { fill: NEU, op: ease(f, y, 6) })} />
      <QCard x={880} y={100} w={1000} start={4} size={40} />
      <Countdown scene={scene} seconds={5} x={1380} y={730} tick={TICK} />
    </>
  );
};

const SolStep: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const walk = ease(f, 14, 100);
  const wxp = wx(0) + (wx(2) - wx(0)) * walk;
  const wyp = wy(0) + (wy(3) - wy(0)) * walk;
  const lit = (k: number): number => (k === 1 ? c(0, 0.78) : k === 2 ? c(2, 0.4) : k === 3 ? c(2, 0.62) : c(2, 0.85));
  const dot = (x: number, y: number): Dot => {
    if (x === 0 && y === 0) return { fill: SLATE, r: 9 };
    for (let k = 1; k <= 4; k++) if (x === 2 * k && y === 3 * k && f >= lit(k)) return { fill: k === 4 ? SLATE : GRN, r: 14 };
    return { fill: NEU };
  };
  const stepPath = (k: number) => `M ${wx(2 * k)} ${wy(3 * k)} L ${wx(2 * k + 2)} ${wy(3 * k)} L ${wx(2 * k + 2)} ${wy(3 * k + 3)}`;
  const stepAt = (k: number) => (k === 0 ? c(1, 0.2) : k === 1 ? c(2, 0.35) : k === 2 ? c(2, 0.58) : c(2, 0.8));
  // ghost: hops back two whole steps along the segment
  const h1 = ease(f, c(3, 0.3), 22);
  const h2 = ease(f, c(3, 0.5), 22);
  const gxp = 5 - 2 * h1 - 2 * h2;
  const gyp = 7.5 - 3 * h1 - 3 * h2;
  const hop = -34 * (Math.sin(Math.PI * h1) + Math.sin(Math.PI * h2));
  const gOp = ease(f, c(3, 0.05), 10);
  const crossAt = c(3, 0.72);
  const tagCol = RED;
  return (
    <>
      <WalkGrid
        dot={dot}
        under={<Seg to={[8, 12]} op={0.45} />}
        over={<>
          {f < c(1, 0) && <circle cx={wxp} cy={wyp} r={17} fill={VIO} stroke="#fff" strokeWidth={4} />}
          {rng(0, 3).map((k) => <path key={k} d={stepPath(k)} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 - ease(f, stepAt(k), 16) }} />)}
          {gOp > 0 && f < crossAt + 30 && <circle cx={wx(gxp)} cy={wy(gyp) + hop} r={24} fill="#fff" fillOpacity={0.6} stroke={SLATE} strokeWidth={4} strokeDasharray="7 6" opacity={gOp} />}
          {gOp > 0 && f < crossAt + 30 && <text x={wx(gxp)} y={wy(gyp) + hop + 13} textAnchor="middle" fontSize={36} fontWeight={900} fill={SLATE} fontFamily={NUNITO} opacity={gOp}>?</text>}
        </>}
      />
      {f < c(1, 0) && <Hint x={920} y={120} w={940} start={c(0, 0.3)}>first dot = first stop</Hint>}
      <Lab x={2} y={3} tex="(2,3)" start={c(1, 0.1)} out={c(3, 0)} />
      <Lab x={4} y={6} tex="(4,6)" start={lit(2) + 2} out={c(3, 0)} />
      <Lab x={6} y={9} tex="(6,9)" start={lit(3) + 2} out={c(3, 0)} />
      <Lab x={8} y={12} tex="(8,12)" start={lit(4) + 2} out={c(3, 0)} dx={-300} dy={-16} />
      <Pill y={120} x={920} w={940} start={c(1, 0.5)} color={AMB} size={52} out={c(2, 0)}>2 across</Pill>
      <Pill y={230} x={920} w={940} start={c(1, 0.7)} color={AMB} size={52} out={c(2, 0)}>3 up</Pill>
      <Eq y={150} x={920} w={940} size={52} start={c(2, 0.4)} out={c(3, 0)} tex="(2,3)\to(4,6)\to(6,9)\to(8,12)" />
      {f >= crossAt && <div style={{ position: 'absolute', left: wx(1) - 28, top: wy(1.5) - 28, ...fadeUp(f, crossAt, 8) }}><Cross s={56} /></div>}
      <Pill y={300} x={920} w={940} start={c(3, 0.78)} color={RED} size={48}>nothing before the first dot</Pill>
      {[1, 2, 3].map((k) => <Tag key={k} x={2 * k} y={3 * k} n={k} start={c(4, 0.1 + k * 0.17)} color={tagCol} />)}
      <Pill y={470} x={920} w={940} start={c(4, 0.65)} color={RED} size={60}>3 dots ✗</Pill>
    </>
  );
};

const SolHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = SG;
  const gridOp = ease(f, c(3, 0.05), 10);
  const ms = 1380;
  return (
    <>
      <PlainSeg n={2} start={8} />
      <PL x={1000} tex="\text{start}" start={14} />
      <PL x={ms} tex="M" start={c(1, 0.5)} />
      <PL x={1780} tex="P" start={14} />
      <Pill y={340} x={920} w={940} start={c(0, 0.6)} color={SLATE} size={52} out={c(2, 0)}>1 dot = 2 steps</Pill>
      <Eq y={430} x={920} w={940} size={64} start={c(1, 0.25)} out={c(2, 0)} tex="P=2M" />
      <Eq y={540} x={920} w={940} size={56} start={c(1, 0.6)} out={c(2, 0)} tex="(6,4)=2\times(3,2)" />
      <Eq y={380} x={920} w={940} size={64} start={c(2, 0.2)} tex="30\div2=15" />
      <Eq y={490} x={920} w={940} size={56} start={c(2, 0.55)} tex="P:1\text{ to }30\ \to\ M:1\text{ to }15" />
      <Eq y={620} x={920} w={940} size={72} start={c(3, 0.55)} tex="15\times15=225" />
      <div style={{ opacity: 1 }}>
        <Grid g={g} dot={(x, y) => dotNeutral(x, y, g, f, c(3, 0.05))} op={gridOp} />
        <Axes g={g} op={gridOp} />
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <line x1={1000} y1={230} x2={ms} y2={230} stroke={GRN} strokeWidth={16} strokeLinecap="round" opacity={ease(f, c(4, 0.3), 12)} />
      </svg>
      <Pill y={730} x={920} w={940} start={c(4, 0.45)} color={GRN} size={52}>start → M must be clear</Pill>
    </>
  );
};

const SolClear: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dot = (x: number, y: number): Dot => {
    if (x === 0 && y === 0) return { fill: SLATE, r: 9 };
    if (x === 4 && y === 6) return { fill: SLATE, r: 14 };
    if (x === 2 && y === 3 && f >= c(1, 0.6)) return { fill: RED, r: 14 };
    return { fill: NEU };
  };
  return (
    <>
      <WalkGrid dot={dot} under={<Seg to={[4, 6]} p={ease(f, 8, 30)} />} />
      <Lab x={4} y={6} tex="(4,6)" start={10} />
      <Lab x={2} y={3} tex="(2,3)" start={c(1, 0.6)} />
      <Eq y={90} x={920} w={940} size={60} start={c(0, 0.55)} tex={`4=${cl(VIO, '2')}\\times2`} />
      <Eq y={190} x={920} w={940} size={60} start={c(0, 0.8)} tex={`6=${cl(VIO, '2')}\\times3`} />
      <Eq y={290} x={920} w={940} size={60} start={c(1, 0.25)} tex="(4,6)\div2=(2,3)" />
      <Pill y={395} x={920} w={940} start={c(2, 0.3)} color={RED} size={48}>shared factor {'>'} 1 → blocked</Pill>
      <Eq y={490} x={920} w={940} size={60} start={c(3, 0.3)} tex={`(4,6)=${cl(VIO, '2')}\\times(2,3)`} />
      <Pill y={595} x={920} w={940} start={c(3, 0.6)} color={RED} size={48}>blocked → shared factor {'>'} 1</Pill>
      <Pill y={700} x={920} w={940} start={c(4, 0.5)} color={GRN} size={48}>clear = no shared factor {'>'} 1</Pill>
    </>
  );
};

const CNT = [1, 2, 2, 4, 2, 6, 4, 6, 4];
const CNT2 = [10, 4, 12, 6, 8];
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = SG;
  const sw = ease(f, c(0, 0.35), 45);
  const A = { x: gx(g, 2), y: gy(g, 3) };
  const B = { x: gx(g, 3), y: gy(g, 2) };
  const pos = (from: { x: number; y: number }, to: { x: number; y: number }, t: number, sign: number) => {
    const arc = sign * 60 * Math.sin(Math.PI * t);
    return { x: from.x + (to.x - from.x) * t + arc * 0.7071, y: from.y + (to.y - from.y) * t - arc * 0.7071 };
  };
  const p1 = pos(A, B, sw, 1);
  const p2 = pos(B, A, sw, -1);
  const dim = ease(f, c(1, 0.05), 14);
  const dotsOn = ease(f, c(0, 0.3), 8);
  const greenAt = (y: number): number => (y === 15 ? c(3, 0.62) : y >= 11 ? c(5, 0.1) + (y - 11) * 8 : c(4, 0.15) + (y - 2) * 5);
  const hiRow = (): number => (f >= c(1, 0.25) && f < c(1, 0.8) ? 6 : f >= c(2, 0.1) && f < c(2, 0.6) ? 7 : f >= c(3, 0.1) && f < c(3, 0.62) ? 15 : 0);
  const g6 = c(1, 0.8), g7 = c(2, 0.6);
  const dot = (x: number, y: number): Dot => {
    const base: Dot = { fill: NEU, op: ease(f, 2 + (y - 1) * 2, 8) };
    if (x > y) return { fill: NEU, op: base.op! * (1 - 0.78 * dim) };
    if (x === y) return base;
    const clear = gcd(x, y) === 1;
    const at2 = y === 6 ? g6 : y === 7 ? g7 : greenAt(y);
    if (clear && f >= at2) return { fill: GRN };
    if (y === hiRow()) return { fill: SLATE, r: g.r * 1.3 };
    return base;
  };
  const s6: Record<number, [string, number]> = { 2: [P2, c(1, 0.5)], 3: [P3, c(1, 0.6)], 4: [P2, c(1, 0.7)] };
  const s15: Record<number, [string, number]> = {};
  [3, 6, 9, 12].forEach((n, i) => (s15[n] = [P3, c(3, 0.22) + i * 8]));
  [5, 10].forEach((n, i) => (s15[n] = [P5, c(3, 0.55) + i * 10]));
  return (
    <>
      <Grid g={g} dot={dot} over={
        <>
          <MirrorLine g={g} p={ease(f, c(0, 0.05), 40)} />
          {dotsOn > 0 && f < c(1, 0.05) && (
            <>
              <circle cx={p1.x} cy={p1.y} r={13} fill={VIO} opacity={dotsOn} />
              <circle cx={p2.x} cy={p2.y} r={13} fill={P3} opacity={dotsOn} />
            </>
          )}
        </>
      } />
      <Axes g={g} />
      <Eq y={130} x={920} w={940} size={64} start={c(0, 0.45)} out={c(1, 0)} tex="(2,3)\leftrightarrow(3,2)" />
      <Pill y={260} x={920} w={940} start={c(0, 0.75)} color={VIO} size={52} out={c(1, 0)}>both sides match</Pill>
      <div style={{ position: 'absolute', left: 230, top: 215, ...fadeUp(f, c(1, 0.1)), background: 'rgba(255,255,255,0.94)', borderRadius: 18, padding: '2px 24px', fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, c(1, 0.1), 10) * (1 - ease(f, c(4, 0), 10)) }}>y bigger</div>
      {/* row 6 */}
      <Pill y={110} x={920} w={940} start={c(1, 0.2)} color={SLATE} size={52} out={c(2, 0)}>row 6: x = 1 to 5</Pill>
      <Boxes n={5} x={925} y={230} start={c(1, 0.35)} strikes={s6} keepAt={c(1, 0.8)} out={c(2, 0)} bw={76} gap={8} />
      <Pill y={350} x={920} w={940} start={c(1, 0.85)} color={GRN} size={56} out={c(2, 0)}>row 6 → 2</Pill>
      {/* row 7 */}
      <Pill y={110} x={920} w={940} start={c(2, 0.1)} color={SLATE} size={52} out={c(3, 0)}>row 7: x = 1 to 6</Pill>
      <Boxes n={6} x={925} y={230} start={c(2, 0.25)} strikes={{}} keepAt={c(2, 0.6)} out={c(3, 0)} bw={76} gap={8} />
      <Pill y={350} x={920} w={940} start={c(2, 0.7)} color={GRN} size={56} out={c(3, 0)}>row 7 → 6</Pill>
      {/* row 15 */}
      <Pill y={110} x={920} w={940} start={c(3, 0.08)} color={SLATE} size={52} out={c(4, 0)}>row 15: x = 1 to 14</Pill>
      <Boxes n={14} x={908} y={230} start={c(3, 0.15)} strikes={s15} keepAt={c(3, 0.6)} out={c(4, 0)} />
      <Eq y={350} x={920} w={940} size={56} start={c(3, 0.2)} out={c(4, 0)} tex={`15=${cl(P3, '3')}\\times${cl(P5, '5')}`} />
      <Pill y={460} x={920} w={940} start={c(3, 0.7)} color={GRN} size={56} out={c(4, 0)}>row 15 → 8</Pill>
      {/* table */}
      <Tab x={920} y={110} head="row y" label="clear dots" cols={rng(2, 10)} vals={CNT} start={c(4, 0.1)} step={4} />
      <Eq y={290} x={920} w={940} size={64} start={c(4, 0.75)} tex="\text{total}=31" />
      <Tab x={920} y={400} head="row y" label="clear dots" cols={rng(11, 15)} vals={CNT2} start={c(5, 0.08)} step={6} />
      <Eq y={580} x={920} w={940} size={64} start={c(5, 0.42)} tex="\text{total}=40" />
      <Eq y={700} x={920} w={940} size={72} start={c(5, 0.7)} tex="31+40=71" />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = SG;
  const foldAt = (x: number) => c(0, 0.2) + (x - 2) * 6;
  const dot = (x: number, y: number): Dot => {
    if (x < y) return gcd(x, y) === 1 ? { fill: GRN } : { fill: NEU };
    if (x > y) {
      const clear = gcd(x, y) === 1;
      return clear && f >= foldAt(x) ? { fill: GRN } : { fill: NEU, op: 0.25 };
    }
    // diagonal
    if (x === 1) return f >= c(1, 0.75) ? { fill: GRN, r: g.r * 1.45 } : { fill: NEU, r: g.r * 1.2 };
    const redAt = x === 5 ? c(1, 0.25) : c(1, 0.5) + x * 3;
    return f >= c(1, 0.05) ? { fill: f >= redAt ? RED : NEU, r: g.r * 1.45 } : { fill: NEU };
  };
  const cp = pulse(f, c(1, 0.75), c(2, 0.2));
  const r5 = pulse(f, c(1, 0.2), c(1, 0.6));
  return (
    <>
      <Grid g={g} dot={dot} over={<>
        <MirrorLine g={g} />
        {r5 > 0 && <circle cx={gx(g, 5)} cy={gy(g, 5)} r={26} fill="none" stroke={RED} strokeWidth={5} opacity={r5} />}
        {f >= c(1, 0.75) && <circle cx={gx(g, 1)} cy={gy(g, 1)} r={g.r * 1.45 + 5 + 3 * cp} fill="none" stroke={GRN} strokeWidth={5} opacity={0.4 + 0.6 * cp} />}
      </>} />
      <Axes g={g} />
      <Eq y={130} x={920} w={940} size={72} start={c(0, 0.55)} tex="2\times71=142" />
      <Pill y={290} x={920} w={940} start={c(1, 0.22)} color={RED} size={52}>(5, 5) shares 5</Pill>
      <Pill y={410} x={920} w={940} start={c(1, 0.72)} color={GRN} size={52}>only (1, 1) is clear</Pill>
      <Rw y={560} x={920} w={940} size={72} gap={24} parts={[
        { tex: `142${cl(GRN, '+1')}`, start: c(2, 0.3) },
        { tex: '=143', start: c(2, 0.72) },
      ]} />
      <Rw y={700} x={920} w={940} parts={[{ node: <Badge text="C) 143" />, start: c(2, 0.72) }]} />
      <Chime start={c(2, 0.9)} />
    </>
  );
};

// ---------- solution 2 ----------
const SolSort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = SG;
  const pairs: XY[] = [];
  for (let y = 1; y <= 15; y++) for (let x = 1; x <= 15; x++) if (gcd(x, y) === 2) pairs.push([x, y]);
  const idx = new Map(pairs.map((p, i) => [`${p[0]}-${p[1]}`, i]));
  const redAt = (x: number, y: number) => c(1, 0.35) + (idx.get(`${x}-${y}`) ?? 0) * 0.8;
  const goAt = (i: number) => c(2, 0.25) + i * 1.2;
  const prog = (i: number) => ease(f, goAt(i), 28);
  const tx = (x: number) => gx(S7, x / 2), ty = (y: number) => gy(S7, y / 2);
  const dot = (x: number, y: number): Dot => {
    const o = ease(f, c(0, 0.15) + (y - 1) * 2, 8);
    if (gcd(x, y) === 2) {
      const i = idx.get(`${x}-${y}`) ?? 0;
      if (f >= goAt(i)) return { fill: NEU, op: 0.12 };
      return { fill: f >= redAt(x, y) ? RED : GRN, op: o };
    }
    return { fill: GRN, op: o };
  };
  const g7On = ease(f, c(2, 0.1), 12) * (1 - ease(f, c(4, 0.05), 10));
  const g7 = (x: number, y: number): Dot => {
    if (gcd(x, y) === 1) {
      const i = idx.get(`${2 * x}-${2 * y}`) ?? 0;
      return f >= goAt(i) + 28 ? { fill: GRN } : { fill: NEU, op: 0.5 };
    }
    return { fill: NEU, op: 0.5 };
  };
  return (
    <>
      <Grid g={g} dot={dot} over={<>
        <circle cx={gx(g, 4)} cy={gy(g, 6)} r={22} fill="none" stroke={C.ink} strokeWidth={5} opacity={ease(f, c(1, 0.5), 10) * (1 - ease(f, c(2, 0), 10))} />
        {pairs.map(([x, y], i) => {
          const p = prog(i);
          if (p <= 0 || p >= 1) return null;
          const cx = gx(g, x) + (tx(x) - gx(g, x)) * p;
          const cy = gy(g, y) + (ty(y) - gy(g, y)) * p;
          return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={g.r + (S7.r - g.r) * p} fill={p > 0.8 ? GRN : RED} />;
        })}
      </>} />
      <Axes g={g} />
      <Pill y={110} x={920} w={940} start={c(0, 0.5)} color={SLATE} size={56} out={c(1, 0)}>start: 225</Pill>
      <Pill y={110} x={920} w={940} start={c(1, 0.1)} color={SLATE} size={48} out={c(2, 0)}>greatest common factor (gcd)</Pill>
      <Eq y={225} x={920} w={940} size={60} start={c(1, 0.5)} out={c(2, 0)} tex={`\\gcd(4,6)=${cl(RED, '2')}`} />
      <div style={{ position: 'absolute', left: gx(g, 4) + 22, top: gy(g, 6) + 10, background: 'rgba(255,255,255,0.94)', borderRadius: 14, padding: '0 10px', opacity: ease(f, c(1, 0.5), 10) * (1 - ease(f, c(2, 0), 10)) }}><Tex tex="(4,6)" size={48} /></div>
      <Eq y={110} x={920} w={940} size={52} start={c(2, 0.45)} out={c(4, 0.05)} tex="15\div2\to7\ \text{(rounded down)}" />
      {g7On > 0 && (
        <>
          <Grid g={S7} dot={g7} op={g7On} over={f >= c(3, 0.1) ? <MirrorLine g={S7} p={ease(f, c(3, 0.1), 25)} w={5} /> : null} />
          <Pill y={700} x={920} w={940} start={c(3, 0.4)} color={VIO} size={52} out={c(4, 0.05)}>same count, smaller grid</Pill>
        </>
      )}
      <Tab x={920} y={110} head="row y" label="clear dots" cols={rng(2, 7)} vals={[1, 2, 2, 4, 2, 6]} start={c(4, 0.1)} step={5} />
      <Eq y={290} x={920} w={940} size={60} start={c(4, 0.5)} tex="1+2+2+4+2+6=17" />
      <Eq y={410} x={920} w={940} size={64} start={c(4, 0.8)} tex="2\times17+1=35" />
    </>
  );
};

const SolRest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const rows: { a: string; g: string; d: string; at: number }[] = [
    { a: '2', g: '7\\times7', d: '35', at: 4 },
    { a: '3', g: '5\\times5', d: '2\\times(1+2+2+4)+1=19', at: c(0, 0.45) },
    { a: '4\\text{ and }5', g: '3\\times3', d: '2\\times(1+2)+1=7\\text{ each}', at: c(1, 0.4) },
    { a: '6\\text{ and }7', g: '2\\times2', d: '2\\times1+1=3\\text{ each}', at: c(2, 0.4) },
    { a: '8\\text{ to }15', g: '1\\times1', d: '8\\times1=8', at: c(3, 0.4) },
  ];
  const tabOut = 1 - ease(f, c(5, 0), 10);
  const X0 = 255, W = [380, 330, 700];
  return (
    <>
      {tabOut > 0 && (
        <div style={{ opacity: tabOut }}>
          <div style={{ position: 'absolute', left: X0, top: 124, display: 'flex', ...fadeUp(f, 4) }}>
            {['common factor', 'small grid', 'dots'].map((h, i) => (
              <div key={h} style={{ width: W[i], textAlign: 'center', fontSize: 48, fontWeight: 900, color: SLATE }}>{h}</div>
            ))}
          </div>
          {rows.map((r, i) => (
            <div key={i} style={{ position: 'absolute', left: X0, top: 194 + i * 84, display: 'flex', alignItems: 'center', background: C.card, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', height: 76, ...fadeUp(f, r.at) }}>
              {[r.a, r.g, r.d].map((t, j) => (
                <div key={j} style={{ width: W[j], display: 'flex', justifyContent: 'center' }}><Tex tex={t} size={j === 2 ? 44 : 52} color={j === 2 ? GRN : undefined} /></div>
              ))}
            </div>
          ))}
          <Eq y={622} x={0} w={1920} size={64} start={c(4, 0.18)} tex="35+19+14+6+8=82" />
          <Rw y={716} x={0} w={1920} size={72} gap={24} parts={[
            { tex: `225-82=${cl(GRN, '143')}`, start: c(4, 0.62) },
            { node: <Tick s={72} />, start: c(4, 0.85) },
          ]} />
        </div>
      )}
      <Card y={330} x={170} w={760} start={c(5, 0.15)} size={56} border={VIO}>Rows: build the table</Card>
      <Card y={330} x={990} w={760} start={c(5, 0.55)} size={56} border={GRN}>Sorting: check the total</Card>
      <Chime start={c(4, 0.92)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = SG;
  const lit = f < c(2, 0) ? 4 : f < c(3, 0) ? 3 : f < c(4, 0) ? 0 : 1;
  const opSmall = f < c(2, 0) ? 1 - ease(f, c(1, 0), 10) : ease(f, c(2, 0), 10);
  const opWalk = ease(f, c(1, 0), 10) * (1 - ease(f, c(2, 0), 10));
  const hollow = f >= c(3, 0) && f < c(4, 0);
  const dot = (x: number, y: number): Dot => {
    if (x === y) return x === 1 ? { fill: GRN, r: g.r * 1.45 } : { fill: NEU, r: g.r * 1.1, op: 0.5 };
    if (gcd(x, y) !== 1) return { fill: NEU, op: 0.45 };
    if (x > y && hollow) return { fill: NEU, op: 0.12 };
    return { fill: GRN };
  };
  const wdot = (x: number, y: number): Dot => {
    if (x === 0 && y === 0) return { fill: SLATE, r: 9 };
    if (x === 4 && y === 6) return { fill: GRN, r: 15 };
    if (x === 8 && y === 12) return { fill: SLATE, r: 14 };
    if (x === 2 && y === 3) return { fill: RED, r: 15 };
    if (x === 6 && y === 9) return { fill: RED, r: 15 };
    return { fill: NEU };
  };
  const cp = pulse(f, c(2, 0.3), c(3, 0));
  const hr: React.ReactNode[] = [];
  if (hollow) for (let y = 1; y <= 15; y++) for (let x = y + 1; x <= 15; x++) if (gcd(x, y) === 1) hr.push(<circle key={`${x}-${y}`} cx={gx(g, x)} cy={gy(g, y)} r={g.r} fill="none" stroke={GRN} strokeWidth={3} strokeDasharray="5 4" />);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, c(1, 0), 8) * (1 - ease(f, c(2, 0), 8)) }}><Choices y={58} start={4} lit={lit} size={44} /></div>
      <div style={{ opacity: opSmall }}>
        <Grid g={g} dot={dot} over={<><MirrorLine g={g} />{hr}{cp > 0 && <circle cx={gx(g, 1)} cy={gy(g, 1)} r={g.r * 1.45 + 6 + 8 * cp} fill="none" stroke={GRN} strokeWidth={5} opacity={cp} />}</>} />
        <Axes g={g} />
      </div>
      <WalkGrid op={opWalk} dot={wdot} under={<Seg to={[8, 12]} />} />
      <Lab x={8} y={12} tex="(8,12)" start={c(1, 0.1)} out={c(2, 0)} dx={24} dy={14} size={40} />
      <Eq y={230} x={920} w={940} size={72} start={c(0, 0.25)} out={c(1, 0)} color={RED} tex="15\times15=225" />
      <Pill y={360} x={920} w={940} start={c(0, 0.62)} color={SLATE} size={50} out={c(1, 0)}>middle is a dot ✓</Pill>
      <Pill y={470} x={920} w={940} start={c(0, 0.82)} color={VIO} size={50} out={c(1, 0)}>the only dot?</Pill>
      <Pill y={230} x={920} w={940} start={c(1, 0.4)} color={GRN} size={52} out={c(2, 0)}>middle dot ✓</Pill>
      <Pill y={350} x={920} w={940} start={c(1, 0.65)} color={RED} size={52} out={c(2, 0)}>2 extra dots ✗</Pill>
      <Eq y={230} x={920} w={940} size={72} start={c(2, 0.3)} out={c(3, 0)} color={RED} tex="2\times(71+1)=144" />
      <Pill y={360} x={920} w={940} start={c(2, 0.62)} color={RED} size={50} out={c(3, 0)}>(1, 1) counted twice</Pill>
      <Eq y={230} x={920} w={940} size={72} start={c(3, 0.3)} out={c(4, 0)} color={RED} tex="71+1=72" />
      <Pill y={360} x={920} w={940} start={c(3, 0.62)} color={RED} size={50} out={c(4, 0)}>other side missing</Pill>
      <Eq y={230} x={920} w={940} size={72} start={c(4, 0.3)} color={RED} tex="2\times(71-2)+1=139" />
      <Pill y={360} x={920} w={940} start={c(4, 0.65)} color={RED} size={50}>if 2 dots were missed</Pill>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; start: number; size: number; hi?: number }> = ({ x, y, w, start, size, hi = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      x and y are integers from 1 to 30. For how many points <Tex tex="P=(x,y)" size={size} /> does the segment from <Tex tex="(0,0)" size={size} /> to P pass exactly <span style={{ ...hlS(hi, 'rgba(239,67,67,0.3)'), color: RED, fontWeight: 900 }}>TWO</span> whole number points between its ends?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dot = (x: number, y: number): Dot => {
    if (x === 0 && y === 0) return { fill: SLATE, r: 9 };
    if (((x === 2 && y === 3) || (x === 4 && y === 6)) && f >= c(1, 0.45) + (x - 2) * 8) return { fill: GRN, r: 14 };
    if (x === 6 && y === 9) return { fill: SLATE, r: 12 };
    return { fill: NEU };
  };
  return (
    <>
      <WalkGrid dot={dot} under={<Seg to={[6, 9]} p={ease(f, c(1, 0.2), 30)} />} />
      <VCard x={880} y={130} w={980} start={4} size={48} hi={ease(f, c(1, 0.3), 20)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <WalkGrid dot={(x, y) => (x === 0 && y === 0 ? { fill: SLATE, r: 9 } : { fill: NEU, op: ease(f, y, 6) })} />
      <VCard x={880} y={100} w={1000} start={4} size={42} hi={1} />
      <Countdown scene={scene} seconds={5} x={1380} y={730} tick={TICK} />
    </>
  );
};
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = S10;
  const gOp = ease(f, c(1, 0.15), 12);
  const rowAt = (y: number) => c(2, 0.12) + (y - 2) * 7;
  const foldAt = (x: number) => c(2, 0.6) + (x - 2) * 4;
  const dot = (x: number, y: number): Dot => {
    const o = ease(f, c(1, 0.15) + (y - 1) * 2, 8);
    if (x === y) return x === 1 && f >= c(3, 0.1) ? { fill: GRN, r: g.r * 1.3 } : { fill: NEU, op: o };
    if (gcd(x, y) === 1) {
      if (x < y && f >= rowAt(y)) return { fill: GRN, op: o };
      if (x > y && f >= foldAt(x)) return { fill: GRN, op: o };
    }
    return { fill: NEU, op: o };
  };
  const cp = pulse(f, c(3, 0.1), c(3, 0.5));
  return (
    <>
      <PlainSeg n={3} start={8} />
      <PL x={1000} tex="\text{start}" start={14} />
      <PL x={1260} tex="F" start={c(0, 0.4)} />
      <PL x={1780} tex="P" start={14} />
      <Eq y={340} x={920} w={940} size={64} start={c(0, 0.5)} out={c(1, 0.2)} tex="P=3F" />
      <Eq y={450} x={920} w={940} size={56} start={c(0, 0.75)} out={c(1, 0.2)} tex="(6,9)=3\times(2,3)" />
      <Eq y={340} x={920} w={940} size={64} start={c(1, 0.3)} out={c(2, 0)} tex="30\div3=10" />
      <Pill y={450} x={920} w={940} start={c(1, 0.65)} color={SLATE} size={52} out={c(2, 0)}>10 × 10 grid</Pill>
      <Eq y={340} x={920} w={940} size={60} start={c(2, 0.3)} tex="\text{rows }2\text{ to }10:\ 31" />
      <Eq y={450} x={920} w={940} size={64} start={c(2, 0.7)} tex="2\times31=62" />
      <Rw y={570} x={920} w={940} size={72} gap={24} parts={[
        { tex: `62${cl(GRN, '+1')}`, start: c(3, 0.3) },
        { tex: '=63', start: c(3, 0.72) },
      ]} />
      <Rw y={690} x={920} w={940} parts={[{ node: <Badge text="63" />, start: c(3, 0.72) }]} />
      <Grid g={g} op={gOp} dot={dot} over={<>
        <MirrorLine g={g} />
        {f >= c(3, 0.1) && <circle cx={gx(g, 1)} cy={gy(g, 1)} r={g.r * 1.3 + 5 + 3 * cp} fill="none" stroke={GRN} strokeWidth={5} opacity={0.4 + 0.6 * cp} />}
      </>} />
      <Axes g={g} op={gOp} />
      <Chime start={c(3, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const lit = (k: number) => c(0, 0.22 + 0.2 * k);
  const dot = (x: number, y: number): Dot => {
    if (x === 0 && y === 0) return { fill: SLATE, r: 9 };
    for (let k = 1; k <= 4; k++) if (x === 2 * k && y === 3 * k && f >= lit(k)) return { fill: k === 1 ? GRN : k === 4 ? SLATE : GRN, r: 14 };
    return { fill: NEU };
  };
  const back = ease(f, c(1, 0.15), 60);
  const px = wx(8) + (wx(2) - wx(8)) * back, py = wy(12) + (wy(3) - wy(12)) * back;
  return (
    <>
      <WalkGrid dot={dot} under={<Seg to={[8, 12]} op={0.45} />} over={f >= c(1, 0.05) ? <circle cx={px} cy={py} r={20} fill="none" stroke={VIO} strokeWidth={6} /> : null} />
      <Eq y={150} x={920} w={940} size={56} start={c(0, 0.45)} tex="(2,3),\ (4,6),\ (6,9),\ (8,12)" />
      <Pill y={330} x={920} w={940} start={c(1, 0.12)} color={VIO} size={48}>shrink P to its first dot</Pill>
      <Pill y={450} x={920} w={940} start={c(1, 0.5)} color={GRN} size={46}>count dots: no shared factor {'>'} 1</Pill>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-step': SolStep,
  'sol1-half': SolHalf,
  'sol1-clear': SolClear,
  'sol1-count': SolCount,
  'sol1-answer': SolAnswer,
  'sol2-sort': SolSort,
  'sol2-rest': SolRest,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "What's on the way?" + the walk grid with the (0,0) to (8,12) segment, all three on-segment dots one neutral colour. No 143, no choices.
export const Thumb: React.FC = () => {
  const X = (x: number) => 50 + 52 * x, Y = (y: number) => 640 - 52 * y;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>What's on</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>the way?</span>]}>
      <svg width={560} height={680} viewBox="0 0 560 680">
        {rng(0, 12).flatMap((y) => rng(0, 8).map((x) => <circle key={`${x}-${y}`} cx={X(x)} cy={Y(y)} r={7} fill={NEU} />))}
        <line x1={X(0)} y1={Y(0)} x2={X(8)} y2={Y(12)} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
        <circle cx={X(0)} cy={Y(0)} r={13} fill={SLATE} />
        <circle cx={X(8)} cy={Y(12)} r={13} fill={SLATE} />
        {[[2, 3], [4, 6], [6, 9]].map(([x, y]) => <circle key={x} cx={X(x)} cy={Y(y)} r={22} fill={SLATE} />)}
      </svg>
    </ThumbFrame>
  );
};
