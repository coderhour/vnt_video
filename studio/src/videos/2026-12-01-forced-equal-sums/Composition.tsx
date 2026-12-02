import { useCurrentFrame, staticFile } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-forced-equal-sums';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const SAFE = C.green;
const BAD = C.red;
const AMB = C.amber;
const VIO = C.violet;
const DOT = C.primary;
const LEN: Record<number, string> = { 1: '#3c83f6', 2: AMB, 3: '#ec4899', 4: '#14b8a6' };

// ---------- helpers ----------
const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};
const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const TX: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties; left?: boolean }> = ({ x, y, tex, size = 56, color = C.ink, style, left }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: left ? undefined : 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ whiteSpace: 'nowrap', ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </div>
);
const TT: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; style?: React.CSSProperties; left?: boolean; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, weight = 800, style, left, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: left ? undefined : 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...style }}>{children}</div>
  </div>
);
const Terms: React.FC<{ y: number; size?: number; items: { tex: string; start: number; color?: string }[]; f: number; o?: number }> = ({ y, size = 66, items, f, o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap', opacity: o }}>
    {items.map((it, i) => (
      <div key={i} style={{ ...fadeUp(f, it.start, 12), margin: '0 6px' }}>
        <Tex tex={it.tex} size={size} color={it.color ?? C.ink} />
      </div>
    ))}
  </div>
);
const Card: React.FC<{ x: number; y: number; w: number; h?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

// ---------- number line ----------
const X0 = 120;
const U = 140;
const nx = (n: number, x0 = X0, u = U) => x0 + u * n;

type Geo = { ly: number; x0?: number; u?: number };
const geo = (g: Geo) => ({ ly: g.ly, x0: g.x0 ?? X0, u: g.u ?? U });

const Axis: React.FC<Geo & { max: number; o?: number; labelSize?: number }> = ({ max, o = 1, labelSize = 48, ...g }) => {
  const { ly, x0, u } = geo(g);
  return (
    <g opacity={o}>
      <line x1={nx(0, x0, u) - 40} y1={ly} x2={nx(max, x0, u) + 40} y2={ly} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      {range(max + 1).map((n) => (
        <g key={n}>
          <line x1={nx(n, x0, u)} y1={ly - 14} x2={nx(n, x0, u)} y2={ly + 14} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <text x={nx(n, x0, u)} y={ly + 70} fontFamily={NUNITO} fontWeight={800} fontSize={labelSize} textAnchor="middle" fill={C.muted}>{n}</text>
        </g>
      ))}
    </g>
  );
};

/** A chosen number (filled) or the free zero (hollow, violet). `ring` draws a coloured ring round the dot. */
const Dot: React.FC<Geo & { n: number; f: number; start: number; o?: number; ring?: string; ringO?: number }> = ({ n, f, start, o = 1, ring, ringO = 1, ...g }) => {
  const { ly, x0, u } = geo(g);
  const p = ease(f, start, 10);
  const x = nx(n, x0, u);
  return (
    <g opacity={p * o}>
      {ring && <circle cx={x} cy={ly} r={35} fill="none" stroke={ring} strokeWidth={7} opacity={ringO} />}
      {n === 0 ? (
        <circle cx={x} cy={ly} r={26 * (0.6 + 0.4 * p)} fill="#fff" stroke={VIO} strokeWidth={9} />
      ) : (
        <circle cx={x} cy={ly} r={26 * (0.6 + 0.4 * p)} fill={DOT} stroke="#0a9a68" strokeWidth={4} />
      )}
    </g>
  );
};

/** A stretch drawn as a square bracket above the line, with its length. */
const Bracket: React.FC<Geo & { a: number; b: number; len: number; f: number; start: number; o?: number; lift?: number; label?: string; size?: number }> = ({ a, b, len, f, start, o = 1, lift = 62, label, size = 56, ...g }) => {
  const { ly, x0, u } = geo(g);
  const p = ease(f, start, 14);
  const xa = nx(a, x0, u);
  const xb = nx(b, x0, u);
  const col = LEN[len] ?? C.ink;
  const y1 = ly - 40;
  const y2 = y1 - lift;
  const xe = xa + (xb - xa) * p;
  return (
    <g opacity={o * Math.min(1, p * 3)}>
      <path d={`M ${xa} ${y1} V ${y2} H ${xe} ${p >= 0.99 ? `V ${y1}` : ''}`} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(xa + xb) / 2} y={y2 - 16} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" fill={col} opacity={ease(f, start + 10, 8)}>{label ?? len}</text>
    </g>
  );
};

/** A jump bar between two points (or any x range). */
const Bar: React.FC<{ xa: number; xb: number; y: number; h?: number; len: number; f: number; start: number; o?: number; label?: string; dashed?: boolean; text?: string }> = ({ xa, xb, y, h = 70, len, f, start, o = 1, label, dashed, text }) => {
  const p = ease(f, start, 12);
  const col = LEN[len] ?? C.ink;
  return (
    <g opacity={p * o}>
      <rect x={xa + 4} y={y} width={xb - xa - 8} height={h} rx={14} fill={dashed ? 'none' : col} stroke={dashed ? col : 'none'} strokeWidth={dashed ? 6 : 0} strokeDasharray={dashed ? '14 10' : undefined} />
      <text x={(xa + xb) / 2} y={y + h / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={Math.min(52, h * 0.7)} textAnchor="middle" dominantBaseline="central" fill={dashed ? col : '#fff'}>{text ?? label ?? len}</text>
    </g>
  );
};

/** Jump bars for a list of point positions (first must be 0). */
const Jumps: React.FC<Geo & { pts: number[]; f: number; starts: number[]; o?: number; dy?: number; h?: number; blank?: boolean }> = ({ pts, f, starts, o = 1, dy = 118, h = 70, blank, ...g }) => {
  const { ly, x0, u } = geo(g);
  return (
    <>
      {pts.slice(1).map((p, i) => {
        const len = p - pts[i];
        return <Bar key={i} xa={nx(pts[i], x0, u)} xb={nx(p, x0, u)} y={ly + dy} h={h} len={blank ? 0 : len} f={f} start={starts[i]} o={o} text={blank ? '' : String(len)} />;
      })}
    </>
  );
};

// A row of abstract bars, unit 140 px starting at x = 120
const BarRow: React.FC<{ y: number; lens: number[]; f: number; start: number; step?: number; total?: string; o?: number; u?: number; h?: number; x0?: number; totalColor?: string }> = ({ y, lens, f, start, step = 10, total, o = 1, u = U, h = 90, x0 = X0, totalColor = C.ink }) => {
  let acc = 0;
  const sx = (v: number) => x0 + u * v;
  return (
    <>
      {lens.map((l, i) => {
        const a = acc;
        acc += l;
        return <Bar key={i} xa={sx(a)} xb={sx(a + l)} y={y} h={h} len={l} f={f} start={start + i * step} o={o} />;
      })}
      {total && <text x={sx(acc) + 30} y={y + h / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={56} dominantBaseline="central" fill={totalColor} opacity={ease(f, start + lens.length * step, 10) * o}>{total}</text>}
    </>
  );
};

// ---------- sums strip ----------
const Strip: React.FC<{ f: number; y: number; n: number; x0: number; w: number; lit: (i: number) => number; h?: number; size?: number }> = ({ f, y, n, x0, w, lit, h = 90, size = 48 }) => (
  <>
    {range(n).map((i) => {
      const p = ease(f, lit(i), 8);
      return (
        <div key={i} style={{ position: 'absolute', left: x0 + i * w, top: y, width: w - 8, height: h, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${p > 0.5 ? DOT : C.line}`, background: p > 0.01 ? `rgba(12,194,129,${0.18 + 0.5 * p})` : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: p > 0.5 ? C.ink : C.muted, transform: `scale(${1 + 0.12 * Math.sin(p * Math.PI)})` }}>
          {i + 1}
        </div>
      );
    })}
  </>
);

const Chip: React.FC<{ x: number; y: number; v: number | string; f: number; start: number; color?: string; o?: number; size?: number; w?: number }> = ({ x, y, v, f, start, color = DOT, o = 1, size = 60, w = 96 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: w, borderRadius: 24, background: color, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.15)', opacity: ease(f, start, 8) * o, transform: `scale(${0.7 + 0.3 * ease(f, start, 10)})` }}>
    {v}
  </div>
);

const CHOICES = ['3', '4', '5', '6', '7'];
const ChoiceRow: React.FC<{ f: number; x: number; y: number; start: (i: number) => number }> = ({ f, x, y, start }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
    {CHOICES.map((c, i) => (
      <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 20, padding: '10px 36px', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <span style={{ color: C.muted, fontSize: 38, marginRight: 14 }}>{'ABCDE'[i]}</span>
        {c}
      </div>
    ))}
  </div>
);

const PROMPT = (m: number[]) => (
  <>
    Choose <Mark on={m[0]}>different numbers</Mark> from 1, 2, …, 10. A <Mark on={m[1]}>group</Mark> is one or more of your chosen numbers. What is the <Mark on={m[2]}>fewest numbers</Mark> you must choose to be sure two different groups have the <Mark on={m[3]}>same sum</Mark>?
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const q = ease(f, L(1, 0.0), 10);
  const pulse = 1 + 0.12 * Math.sin((f - L(1, 0)) / 5);
  return (
    <>
      {[1, 2, 4, 8].map((v, i) => (
        <Chip key={v} x={600 + i * 190} y={150} v={v} f={f} start={4 + i * 8} />
      ))}
      <TT x={380} y={165} size={52} color={C.muted}>my numbers</TT>
      <TT x={960} y={290} size={52} color={C.ink} style={{ opacity: ease(f, 20, 10) }}>15 groups, 15 sums</TT>
      <Strip f={f} y={420} n={15} x0={140} w={110} lit={(i) => 30 + i * 5} />
      <TT x={960} y={560} size={48} color={SAFE} weight={900} style={{ opacity: ease(f, 30 + 15 * 5, 10) * (1 - q) }}>each sum used once</TT>
      <TT x={960} y={600} size={190} weight={900} color={VIO} style={{ opacity: q, transform: `scale(${q})` }}>Tie<span style={{ display: 'inline-block', transform: `scale(${pulse})`, color: AMB }}>?</span></TT>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const chosen = [2, 5, 9];
  return (
    <>
      <Card x={70} y={130} w={1780} style={{ padding: '24px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.35, ...fu(f, 6) }}>
        {PROMPT([L(1, 0.7), L(2, 0.0), L(3, 0.35), L(3, 0.8)])}
      </Card>
      <Stage>
        {range(10).map((i) => {
          const n = i + 1;
          const sel = chosen.includes(n) ? ease(f, L(2, 0.15), 10) : 0;
          return (
            <g key={n} opacity={ease(f, L(1, 0.5) + i * 3, 8)}>
              <circle cx={250 + i * 160} cy={560} r={48} fill={sel > 0.5 ? DOT : '#fff'} stroke={sel > 0.5 ? '#0a9a68' : C.line} strokeWidth={6} />
              <text x={250 + i * 160} y={562} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" fill={sel > 0.5 ? '#fff' : C.ink}>{n}</text>
            </g>
          );
        })}
      </Stage>
      <TX x={960} y={620} tex={T`\text{group } \{2, 9\}\ \to\ 2+9=11`} size={54} color={VIO} style={{ opacity: ease(f, L(2, 0.7), 12) }} />
      <ChoiceRow f={f} x={290} y={730} start={(i) => L(4, 0.3) + i * 14} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TT x={960} y={190} size={78} weight={900} color={C.ink} style={fu(f, 6)}>
        to be sure
      </TT>
      <TT x={960} y={300} size={60} weight={800} color={C.muted} style={{ opacity: ease(f, L(0, 0.15), 10) }}>↓</TT>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 390, textAlign: 'center', fontSize: 72, fontWeight: 600, ...fu(f, L(0, 0.2)) }}>
        works for <Mark on={L(0, 0.45)}>EVERY choice</Mark> of numbers
      </div>
      <Pill x={300} y={560} color={VIO} style={{ fontSize: 52, ...fu(f, L(1, 0.1)) }}>one size less: can dodge a tie</Pill>
      <Pill x={300} y={680} color={SAFE} style={{ fontSize: 52, ...fu(f, L(1, 0.55)) }}>our size: always ties</Pill>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={70} y={170} w={1000} style={{ padding: '26px 36px', fontSize: 52, fontWeight: 600, lineHeight: 1.35, ...fu(f, 4) }}>
        Choose different numbers from 1 to 10. Fewest to be sure two groups have the <Mark on={20}>same sum</Mark>?
      </Card>
      <Countdown scene={scene} seconds={5} x={1500} y={400} tick={TICK} />
      <ChoiceRow f={f} x={100} y={580} start={(i) => 10 + i * 6} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const trial = win(f, L(2, 0.05), L(2, 0.6));
  const struck = ease(f, L(2, 0.3), 8);
  const rows1 = [
    { t: T`\{1\}=1`, s: L(1, 0.35) },
    { t: T`\{2\}=2`, s: L(1, 0.6) },
    { t: T`\{1,2\}=3`, s: L(1, 0.85) },
  ];
  const rows2 = [
    { t: T`\{4\}=4`, s: L(3, 0.25) },
    { t: T`\{1,4\}=5`, s: L(3, 0.4) },
    { t: T`\{2,4\}=6`, s: L(3, 0.55) },
    { t: T`\{1,2,4\}=7`, s: L(3, 0.7) },
  ];
  const litAt = (i: number) => {
    const n = i + 1;
    if (n <= 3) return L(1, 0.4) + (n - 1) * 8;
    if (n <= 7) return L(3, 0.25) + (n - 4) * 12;
    return L(4, 0.3) + (n - 8) * 11;
  };
  const counterO = ease(f, L(4, 0.75), 10) * (1 - ease(f, L(5, 0.0), 8));
  return (
    <>
      <TT x={110} y={122} size={42} color={C.muted} left style={{ opacity: ease(f, 6, 10) }}>my numbers</TT>
      <Chip x={100} y={200} v={1} f={f} start={L(1, 0.05)} />
      <Chip x={210} y={200} v={2} f={f} start={L(1, 0.15)} />
      <Chip x={320} y={200} v={3} f={f} start={L(2, 0.05)} color={BAD} o={1 - ease(f, L(2, 0.6), 8)} />
      <Chip x={320} y={200} v={4} f={f} start={L(2, 0.65)} />
      <Chip x={430} y={200} v={8} f={f} start={L(4, 0.1)} />
      {rows1.map((r, i) => (
        <TX key={i} x={100} y={305 + i * 68} left tex={r.t} size={54} style={fadeUp(f, r.s, 10)} />
      ))}
      <div style={{ position: 'absolute', left: 100, top: 520, opacity: trial, whiteSpace: 'nowrap' }}>
        <span style={{ display: 'inline-block', position: 'relative' }}>
          <Tex tex={T`\{3\}=3=\{1,2\}`} size={54} color={BAD} />
          <span style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, background: BAD, borderRadius: 4, transform: 'scaleX(1)', opacity: struck }} />
        </span>
      </div>
      {rows2.map((r, i) => (
        <TX key={i} x={640} y={305 + i * 68} left tex={r.t} size={54} style={fadeUp(f, r.s, 10)} />
      ))}
      <TT x={1100} y={320} left size={50} color={VIO} style={{ opacity: ease(f, L(4, 0.1), 10) }}>add 8: 8 more groups</TT>
      <TX x={1100} y={410} left tex={T`\{8\},\ \{1,8\},\ \{2,8\},\ \dots`} size={50} style={fadeUp(f, L(4, 0.3), 10)} />
      <TX x={1100} y={500} left tex={T`\text{sums }8,9,\dots,15`} size={50} color={SAFE} style={fadeUp(f, L(4, 0.5), 10)} />
      <Strip f={f} y={700} n={15} x0={140} w={110} lit={litAt} />
      <TT x={960} y={625} size={52} weight={900} color={SAFE} style={{ opacity: counterO }}>15 groups → 15 sums</TT>
      <Pill x={330} y={615} color={SAFE} style={{ fontSize: 54, ...fu(f, L(5, 0.35)) }}>4 numbers can dodge → answer ≥ 5</Pill>
    </>
  );
};

const Shortcut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TT x={960} y={150} size={60} weight={900} color={VIO} style={fu(f, 6)}>any 5 numbers from 1 to 10: a tie?</TT>
      <Stage>
        {range(5).map((i) => (
          <circle key={i} cx={760 + i * 100} cy={290} r={30} fill={DOT} stroke="#0a9a68" strokeWidth={4} opacity={ease(f, L(0, 0.4) + i * 8, 8)} />
        ))}
      </Stage>
      <TX x={960} y={370} tex={T`2^5-1=31\ \text{groups}`} size={72} style={fadeUp(f, L(1, 0.35), 12)} />
      <TX x={960} y={500} tex={T`10+9+8+7+6=40`} size={72} style={fadeUp(f, L(2, 0.25), 12)} />
      <TT x={960} y={600} size={48} color={C.muted} style={{ opacity: ease(f, L(2, 0.3), 10) }}>biggest possible sum</TT>
      <TX x={800} y={690} tex={T`31\le 40`} size={80} style={fadeUp(f, L(2, 0.6), 12)} />
      <div style={{ position: 'absolute', left: 1000, top: 690, background: '#e9ebf1', color: C.muted, borderRadius: 20, padding: '10px 36px', fontSize: 62, fontWeight: 900, transform: `rotate(-5deg) scale(${0.8 + 0.2 * ease(f, L(2, 0.75), 10)})`, opacity: ease(f, L(2, 0.75), 10), border: `6px dashed ${C.muted}` }}>
        no promise
      </div>
    </>
  );
};

const RuleLine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ly = 400;
  const g = { ly };
  const A = 1 - ease(f, L(5, 0.0), 10);
  const B = ease(f, L(5, 0.05), 10);
  const dots1 = [0, 3, 5, 7, 9, 10];
  const ringA = ease(f, L(3, 0.1), 10);
  return (
    <>
      <Stage>
        <Axis {...g} max={10} />
        {dots1.map((n, i) => (
          <Dot key={n} {...g} n={n} f={f} start={6 + i * 17} o={A} ring={n === 3 || n === 9 ? VIO : n === 5 || n === 7 ? SAFE : undefined} ringO={ringA} />
        ))}
        <Bracket {...g} a={3} b={5} len={2} f={f} start={L(1, 0.25)} o={A} />
        <Bracket {...g} a={7} b={9} len={2} f={f} start={L(1, 0.55)} o={A} />
        {[0, 4, 6, 10].map((n, i) => (
          <Dot key={`b${n}`} {...g} n={n} f={f} start={L(5, 0.08) + i * 5} o={B} />
        ))}
        <Bracket {...g} a={0} b={4} len={4} f={f} start={L(5, 0.35)} o={B} />
        <Bracket {...g} a={6} b={10} len={4} f={f} start={L(5, 0.5)} o={B} />
      </Stage>
      <TT x={nx(0)} y={ly - 130} size={44} color={VIO} style={{ opacity: ease(f, L(0, 0.8), 10) * A }}>free zero</TT>
      <Terms
        f={f}
        y={570}
        o={A}
        items={[
          { tex: T`3+9`, start: L(3, 0.2), color: VIO },
          { tex: T`=5+7`, start: L(3, 0.4), color: SAFE },
          { tex: T`=12`, start: L(3, 0.6) },
        ]}
      />
      <Pill x={1330} y={570} color={SAFE} style={{ opacity: ease(f, L(3, 0.85), 10) * A, fontSize: 52 }}>a tie!</Pill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 480, display: "flex", justifyContent: "center", opacity: ease(f, L(2, 0.25), 10) * A }}>
        <Tex tex={T`\textcolor{#f59e0b}{5-3}=\textcolor{#f59e0b}{9-7}`} size={64} />
      </div>
      <Terms
        f={f}
        y={570}
        o={B}
        items={[
          { tex: T`\textcolor{#8a91a0}{0+}10=4+6`, start: L(5, 0.6) },
        ]}
      />
      <TT x={960} y={670} size={44} color={C.muted} style={{ opacity: ease(f, L(5, 0.7), 10) * B }}>zero adds nothing, so 10 = 4 + 6</TT>
      <Card x={250} y={730} w={1420} style={{ padding: '14px 30px', textAlign: 'center', fontSize: 52, fontWeight: 900, border: `5px solid ${SAFE}`, ...fu(f, L(4, 0.2)) }}>
        same length + 4 different ends → <span style={{ color: SAFE }}>tie</span>
      </Card>
    </>
  );
};

const Jumps2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ly = 300;
  const g = { ly };
  const pts = [0, 1, 2, 4, 6, 9];
  const A = 1 - ease(f, L(2, 0.0), 8);
  const bars2 = ease(f, L(2, 0.05), 10) * (1 - ease(f, L(4, 0.0), 8));
  const slide = ease(f, L(3, 0.12), 22);
  const triple = ease(f, L(3, 0.55), 12);
  const xr = 1060 - slide * 500;
  const ends = L(2, 0.0);
  void ends;
  const G = 1 - ease(f, L(4, 0.0), 8);
  const rowsO = ease(f, L(4, 0.0), 8);
  return (
    <>
      <Stage>
        <Axis {...g} max={10} o={A} />
        {[...pts].map((n, i) => (
          <Dot key={n} {...g} n={n} f={f} start={4 + i * 6} o={A} />
        ))}
        <Jumps {...g} pts={pts} f={f} starts={range(5).map((i) => L(0, 0.45 + i * 0.09))} o={A} />
        {/* brace over every jump */}
        <g opacity={ease(f, L(1, 0.2), 12) * A}>
          <path d={`M ${nx(0)} ${ly - 36} V ${ly - 76} H ${nx(9)} V ${ly - 36}`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* abstract: two far-apart equal jumps, then side by side */}
        <g opacity={bars2 * G}>
          <rect x={300} y={250} width={260} height={90} rx={16} fill={LEN[2]} />
          <rect x={xr} y={250} width={260} height={90} rx={16} fill={LEN[2]} stroke="#fff" strokeWidth={slide > 0.9 ? 4 : 0} />
          {[300, 560, xr, xr + 260].map((x, i) => (
            <circle key={i} cx={x} cy={295} r={20} fill={DOT} stroke="#fff" strokeWidth={5} opacity={i === 2 && slide > 0.95 ? 0 : 1} />
          ))}
          <text x={430} y={297} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central" fill="#fff">2</text>
          <text x={xr + 130} y={297} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central" fill="#fff">2</text>
        </g>
        <g opacity={triple * G}>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={300 + i * 260 + 3} y={480} width={254} height={90} rx={16} fill={LEN[2]} />
              <text x={430 + i * 260} y={527} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central" fill="#fff">2</text>
            </g>
          ))}
          <g stroke={BAD} strokeWidth={14} strokeLinecap="round">
            <line x1={1130} y1={470} x2={1220} y2={580} />
            <line x1={1220} y1={470} x2={1130} y2={580} />
          </g>
        </g>
        <BarsOnly f={f} />
      </Stage>
      <TT x={nx(4.5)} y={ly - 150} size={48} color={C.ink} style={{ opacity: ease(f, L(1, 0.35), 10) * A }}>jumps add up to the biggest number ≤ 10</TT>
      <TT x={930} y={380} size={52} color={BAD} weight={900} style={{ opacity: win(f, L(2, 0.35), L(3, 0.1)) }}>4 different ends</TT>
      <Pill x={1380} y={250} color={BAD} style={{ opacity: win(f, L(2, 0.7), L(3, 0.1)), fontSize: 52 }}>tie!</Pill>
      <TT x={930} y={380} size={52} color={SAFE} weight={900} style={{ opacity: win(f, L(3, 0.45), L(4, 0.0)) }}>side by side: only 3 ends</TT>
      <TT x={1550} y={510} size={50} color={BAD} weight={900} style={{ opacity: triple * G }}>no length 3 times</TT>
      <div style={{ opacity: rowsO }}>
        <Stage>
          <BarRow y={250} lens={[1, 1, 2, 2, 3]} f={f} start={L(4, 0.1)} step={9} total="= 9" />
          <BarRow y={400} lens={[1, 1, 2, 2, 4]} f={f} start={L(5, 0.1)} step={9} total="= 10" />
          <BarRow y={550} lens={[1, 1, 2, 3, 3]} f={f} start={L(6, 0.1)} step={9} total="= 10" />
        </Stage>
      </div>
      <TT x={960} y={160} size={46} color={C.muted} style={{ opacity: ease(f, L(4, 0.2), 10) * rowsO }}>5 jumps, each length at most twice</TT>
      <Pill x={700} y={700} color={SAFE} style={{ opacity: ease(f, L(6, 0.7), 10), fontSize: 54 }}>only 3 lists</Pill>
    </>
  );
};
const BarsOnly: React.FC<{ f: number }> = () => null;

// twin-ones outline rows, then the number-line cases
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ly = 400;
  const g = { ly };
  const rows0 = ease(f, 4, 10) * (1 - ease(f, L(1, 0.0), 8));
  const gA = ease(f, L(1, 0.0), 8) * (1 - ease(f, L(2, 0.0), 8));
  const gB = ease(f, L(2, 0.0), 8) * (1 - ease(f, L(5, 0.0), 8));
  const ptsA = [0, 1, 2, 4, 6, 9];
  const ptsB = [0, 1, 2, 4, 7, 10];
  const axisO = ease(f, L(1, 0.0), 8) * (1 - ease(f, L(5, 0.0), 8));
  const checks = ease(f, L(5, 0.0), 8);
  const rows = [
    { y: 190, lens: [1, 1, 2, 2, 3] },
    { y: 350, lens: [1, 1, 2, 2, 4] },
    { y: 510, lens: [1, 1, 2, 3, 3] },
  ];
  return (
    <>
      <div style={{ opacity: rows0 }}>
        <Stage>
          {rows.map((r, i) => (
            <g key={i}>
              <BarRow y={r.y} lens={r.lens} f={f} start={2} step={2} />
              <rect x={X0 - 6} y={r.y - 12} width={2 * U + 12} height={114} rx={22} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="14 9" opacity={ease(f, L(0, 0.35) + i * 10, 10)} />
              <text x={X0 - 50} y={r.y + 62} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" fill={AMB} opacity={ease(f, L(0, 0.5) + i * 10, 10)}>2</text>
            </g>
          ))}
        </Stage>
        <TT x={960} y={690} size={52} color={AMB} weight={900} style={{ opacity: ease(f, L(0, 0.7), 10) }}>twin ones together: a stretch of 2</TT>
      </div>

      <Stage>
        <Axis {...g} max={10} o={axisO} />
        {/* case: 0,1,2,4,6,9 */}
        {ptsA.map((n, i) => (
          <Dot key={`a${n}`} {...g} n={n} f={f} start={L(1, 0.0) + i * 3} o={gA} />
        ))}
        <Jumps {...g} pts={ptsA} f={f} starts={range(5).map((i) => L(1, 0.05 + i * 0.04))} o={gA} />
        <Bracket {...g} a={0} b={2} len={2} f={f} start={L(1, 0.3)} o={gA} />
        <Bracket {...g} a={4} b={6} len={2} f={f} start={L(1, 0.6)} o={gA} />
        {/* case: 0,1,2,4,7,10 */}
        {ptsB.map((n, i) => (
          <Dot key={`b${n}`} {...g} n={n} f={f} start={L(2, 0.0) + i * 3} o={gB} />
        ))}
        <Jumps {...g} pts={ptsB} f={f} starts={range(5).map((i) => L(2, 0.05 + i * 0.04))} o={gB} />
        <Bracket {...g} a={0} b={2} len={2} f={f} start={L(2, 0.3)} o={gB * (1 - ease(f, L(3, 0.1), 8))} />
        <Bracket {...g} a={1} b={4} len={3} f={f} start={L(3, 0.2)} o={gB} lift={140} />
        <Bracket {...g} a={7} b={10} len={3} f={f} start={L(4, 0.1)} o={gB} />
      </Stage>
      {/* case A notes */}
      <TT x={nx(3)} y={ly + 200} size={44} color={SAFE} weight={900} style={{ opacity: ease(f, L(1, 0.45), 10) * gA }}>touches: fine</TT>
      <TT x={nx(5)} y={ly + 200} size={44} color={BAD} weight={900} style={{ opacity: ease(f, L(1, 0.75), 10) * gA }}>far: a tie</TT>
      <Terms f={f} y={650} o={gA} items={[{ tex: T`\textcolor{#8a91a0}{0+}6=2+4`, start: L(1, 0.8) }]} size={64} />
      {/* case B notes */}
      <TT x={nx(3)} y={ly + 200} size={44} color={SAFE} weight={900} style={{ opacity: win(f, L(2, 0.5), L(3, 0.05)) * gB }}>touches the twins</TT>
      <TT x={nx(5.5)} y={ly + 200} size={44} color={SAFE} weight={900} style={{ opacity: ease(f, L(3, 0.6), 10) * gB }}>touches: fine</TT>
      <TT x={nx(8.5)} y={ly + 200} size={44} color={BAD} weight={900} style={{ opacity: ease(f, L(4, 0.3), 10) * gB }}>far: a tie</TT>
      <Terms f={f} y={650} o={gB} items={[{ tex: T`1+10=4+7=11`, start: L(4, 0.5) }]} size={64} />

      <div style={{ opacity: checks }}>
        {[T`1,1,2,2,3`, T`1,1,2,2,4`, T`1,1,2,3,3`].map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: 150, top: 190 + i * 120, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, L(5, 0.05 + i * 0.1), 10) }}>
            <svg width={64} height={64} viewBox="0 0 54 54">
              <circle cx={27} cy={27} r={27} fill={SAFE} />
              <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <Tex tex={t} size={60} />
            <span style={{ fontSize: 52, fontWeight: 900, color: SAFE }}>ties</span>
          </div>
        ))}
      </div>
      <Pill x={1480} y={190} color={SAFE} style={{ opacity: ease(f, L(5, 0.85), 10), fontSize: 46 }}>Choice C</Pill>
      <Answer x={1600} y={420} value="5" start={L(5, 1) - 2} chime={CHIME} />
      <Card x={150} y={590} w={1250} style={{ padding: '18px 32px', textAlign: 'center', fontSize: 54, fontWeight: 900, border: `5px solid ${VIO}`, ...fu(f, L(6, 0.4)) }}>
        Must <span style={{ color: SAFE }}>ALWAYS</span> happen? Hunt for <span style={{ color: AMB }}>equal stretches</span>.
      </Card>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; f: number; start: number; children?: React.ReactNode }> = ({ x, y, w, h, letter, f, start, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${BAD}`, borderRadius: 26, boxShadow: '0 6px 20px rgba(239,67,67,0.12)', ...fadeUp(f, start, 12) }}>
    <div style={{ position: 'absolute', left: 22, top: 18, width: 72, height: 72, borderRadius: '50%', background: BAD, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = 850;
  const H = 335;
  const XM = ({ s }: { s: number }) => (
    <TX x={230} y={8} left tex={T`\times`} size={80} color={BAD} style={{ opacity: ease(f, s, 8) }} />
  );
  return (
    <>
      <TrapCard x={70} y={130} w={W} h={H} letter="A" f={f} start={L(0, 0.05)}>
        <TT x={125} y={16} left size={64} weight={900} color={BAD}>3</TT>
        <XM s={L(0, 0.7)} />
        <TX x={40} y={100} left tex={T`\{1,2,4\}`} size={52} style={fadeUp(f, L(0, 0.25), 10)} />
        <TX x={40} y={185} left tex={T`\text{sums }1,2,3,4,5,6,7`} size={52} style={fadeUp(f, L(0, 0.5), 10)} />
        <TT x={40} y={265} left size={46} color={BAD} style={{ opacity: ease(f, L(0, 0.7), 10) }}>7 different sums: no tie</TT>
      </TrapCard>
      <TrapCard x={990} y={130} w={W} h={H} letter="B" f={f} start={L(1, 0.05)}>
        <TT x={125} y={16} left size={64} weight={900} color={BAD}>4</TT>
        <XM s={L(1, 0.4)} />
        <TX x={40} y={100} left tex={T`\{1,2,4,8\}`} size={52} style={fadeUp(f, L(1, 0.2), 10)} />
        <TT x={40} y={190} left size={46} color={BAD} style={{ opacity: ease(f, L(1, 0.4), 10) }}>can still dodge: sums 1 to 15</TT>
        <TT x={40} y={255} left size={46} color={SAFE} weight={900} style={{ opacity: ease(f, L(1, 0.65), 10) }}>one MORE number is needed</TT>
      </TrapCard>
      <TrapCard x={70} y={490} w={W} h={H} letter="D" f={f} start={L(2, 0.05)}>
        <TT x={125} y={16} left size={64} weight={900} color={BAD}>6</TT>
        <XM s={L(3, 0.35)} />
        <TX x={40} y={100} left tex={T`2^6-1=63\ \text{groups}`} size={52} style={fadeUp(f, L(2, 0.25), 10)} />
        <TX x={40} y={180} left tex={T`10+9+8+7+6+5=45`} size={52} style={fadeUp(f, L(2, 0.55), 10)} />
        <TX x={40} y={260} left tex={T`63>45`} size={52} color={SAFE} style={fadeUp(f, L(2, 0.8), 10)} />
        <TT x={290} y={270} left size={44} color={BAD} style={{ opacity: ease(f, L(3, 0.35), 10) }}>true, but 5 already ties</TT>
      </TrapCard>
      <TrapCard x={990} y={490} w={W} h={H} letter="E" f={f} start={L(4, 0.05)}>
        <TT x={125} y={16} left size={64} weight={900} color={BAD}>7</TT>
        <XM s={L(4, 0.55)} />
        <TX x={40} y={120} left tex={T`7>5`} size={80} color={BAD} style={fadeUp(f, L(4, 0.3), 10)} />
        <TT x={40} y={250} left size={46} color={BAD} style={{ opacity: ease(f, L(4, 0.55), 10) }}>even further past 5</TT>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={100} y={150} w={1720} style={{ padding: '26px 44px', fontSize: 56, fontWeight: 600, lineHeight: 1.35, ...fu(f, 6) }}>
        Choose different numbers from <Mark on={L(0, 0.5)}>1, 2, …, 6</Mark>. What is the fewest to be sure of a tie?
      </Card>
      <Stage>
        {range(6).map((i) => (
          <g key={i} opacity={ease(f, 30 + i * 6, 8)}>
            <circle cx={460 + i * 200} cy={560} r={56} fill="#fff" stroke={C.line} strokeWidth={6} />
            <text x={460 + i * 200} y={562} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central" fill={C.ink}>{i + 1}</text>
          </g>
        ))}
      </Stage>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={70} y={170} w={1000} style={{ padding: '26px 36px', fontSize: 54, fontWeight: 600, lineHeight: 1.35, ...fu(f, 4) }}>
        Choose different numbers from 1 to 6. Fewest to be sure of a tie?
      </Card>
      <Stage>
        {range(6).map((i) => (
          <g key={i}>
            <circle cx={170 + i * 150} cy={560} r={46} fill="#fff" stroke={C.line} strokeWidth={6} />
            <text x={170 + i * 150} y={562} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" fill={C.ink}>{i + 1}</text>
          </g>
        ))}
      </Stage>
      <Countdown scene={scene} seconds={5} x={1500} y={400} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const x0 = 220;
  const u = 200;
  const ly = 340;
  const g = { ly, x0, u };
  const s0 = 1 - ease(f, L(1, 0.0), 8);
  const s1 = ease(f, L(1, 0.0), 8);
  const pts = [0, 1, 2, 4, 6];
  const lab = ease(f, L(2, 0.0), 8);
  return (
    <>
      <div style={{ opacity: s0 }}>
        {[1, 2, 4].map((v, i) => (
          <Chip key={v} x={760 + i * 150} y={170} v={v} f={f} start={8 + i * 8} />
        ))}
        <Strip f={f} y={380} n={7} x0={520} w={120} lit={(i) => L(0, 0.35) + i * 10} />
        <TT x={960} y={510} size={52} weight={900} color={SAFE} style={{ opacity: ease(f, L(0, 0.75), 10) }}>7 sums, all different</TT>
      </div>
      <Stage>
        <Axis {...g} max={6} o={s1} />
        {pts.map((n, i) => (
          <Dot key={n} {...g} n={n} f={f} start={L(1, 0.1) + i * 10} o={s1} />
        ))}
        <g opacity={ease(f, L(1, 0.6), 12) * s1 * (1 - ease(f, L(3, 0.0), 8))}>
          <path d={`M ${nx(0, x0, u)} ${ly - 36} V ${ly - 76} H ${nx(6, x0, u)} V ${ly - 36}`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* gray blank bars first, then labelled */}
        {pts.slice(1).map((p, i) => (
          <g key={i} opacity={ease(f, L(1, 0.3 + i * 0.1), 10) * s1 * (1 - lab)}>
            <rect x={nx(pts[i], x0, u) + 4} y={ly + 118} width={nx(p, x0, u) - nx(pts[i], x0, u) - 8} height={70} rx={14} fill="#c9cdd8" />
          </g>
        ))}
        <Jumps {...g} pts={pts} f={f} starts={range(4).map((i) => L(2, 0.05 + i * 0.05))} o={s1} />
        <Bracket {...g} a={0} b={2} len={2} f={f} start={L(3, 0.1)} o={s1} />
        <Bracket {...g} a={4} b={6} len={2} f={f} start={L(3, 0.35)} o={s1} />
      </Stage>
      <TT x={nx(3, x0, u)} y={ly - 150} size={48} style={{ opacity: ease(f, L(1, 0.7), 10) * s1 * (1 - ease(f, L(3, 0.0), 8)) }}>jumps total ≤ 6</TT>
      <TT x={nx(3, x0, u)} y={ly + 210} size={46} color={SAFE} weight={900} style={{ opacity: ease(f, L(2, 0.6), 10) * s1 * (1 - ease(f, L(3, 0.0), 8)) }}>the only list: 1, 1, 2, 2</TT>
      <TT x={nx(3, x0, u)} y={ly + 210} size={46} color={SAFE} weight={900} style={{ opacity: ease(f, L(3, 0.5), 10) * s1 }}>touches: fine</TT>
      <TT x={nx(5, x0, u)} y={ly + 210} size={46} color={BAD} weight={900} style={{ opacity: ease(f, L(3, 0.65), 10) * s1 }}>far: a tie</TT>
      <Terms f={f} y={600} o={s1} items={[{ tex: T`\textcolor{#8a91a0}{0+}6=2+4`, start: L(3, 0.7) }]} size={64} />
      <Pill x={1480} y={170} color={SAFE} style={{ opacity: ease(f, L(4, 0.55), 10), fontSize: 46 }}>fewest: 4</Pill>
      <Answer x={1620} y={420} value="4" start={L(4, 1) - 2} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TT x={960} y={140} size={56} color={VIO} weight={900} style={{ opacity: ease(f, 6, 12) }}>Two rules to keep</TT>
      <Card x={170} y={230} w={1580} style={{ padding: '30px 50px', textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.25, border: `6px solid ${SAFE}`, ...fu(f, L(0, 0.2)) }}>
        biggest set that <span style={{ color: VIO }}>dodges</span> + 1
        <div style={{ marginTop: 10 }}>
          <Tex tex={T`4+1=5`} size={64} color={SAFE} />
        </div>
      </Card>
      <Card x={170} y={520} w={1580} style={{ padding: '30px 50px', textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.25, border: `6px solid ${AMB}`, ...fu(f, L(1, 0.2)) }}>
        <span style={{ color: AMB }}>equal stretches</span>, 4 different ends → <span style={{ color: SAFE }}>tie</span>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol2-shortcut': Shortcut,
  'sol2-rule': RuleLine,
  'sol2-jumps': Jumps2,
  'sol2-cases': Cases,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the number line with two equal stretches and a "?" between. No answer.
export const Thumb: React.FC = () => {
  const x0 = 50;
  const u = 58;
  const ly = 330;
  const g = { ly, x0, u };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Dodge', <span key="b" style={{ color: VIO }}>the Tie?</span>]}>
      <svg viewBox="0 0 700 560" style={{ width: '100%', height: '100%' }}>
        <Axis {...g} max={10} labelSize={40} />
        {[0, 3, 5, 7, 9].map((n) => (
          <Dot key={n} {...g} n={n} f={100} start={0} />
        ))}
        <Bracket {...g} a={3} b={5} len={2} f={100} start={0} lift={70} size={80} />
        <Bracket {...g} a={7} b={9} len={2} f={100} start={0} lift={70} size={80} />
        <text x={x0 + u * 6} y={ly - 150} fontFamily={NUNITO} fontWeight={900} fontSize={140} textAnchor="middle" fill={VIO}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
