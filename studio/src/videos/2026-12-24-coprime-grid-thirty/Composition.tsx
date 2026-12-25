import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-coprime-grid-thirty';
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
const G30: G = { n: 30, px: 23, ox: 150, oy: 822, r: 7.5 };
const G12: G = { n: 12, px: 52, ox: 150, oy: 780, r: 17 };
const GSM: G = { n: 12, px: 40, ox: 170, oy: 700, r: 13 };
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

// ---------- guess cards ----------
const GuessCard: React.FC<{ y: number; start: number; text: string; mark?: 'q' | 'tick' | 'dim' }> = ({ y, start, text, mark = 'q' }) => (
  <Card y={y} start={start} x={920} w={940} size={52} border={mark === 'tick' ? C.green : undefined}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, opacity: mark === 'dim' ? 0.45 : 1 }}>
      <span>{text}</span>
      {mark === 'tick' ? <Tick s={72} /> : <span style={{ fontSize: 84, fontWeight: 900, color: VIO, lineHeight: 1 }}>{mark === 'q' ? '?' : ''}</span>}
    </div>
  </Card>
);

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; start: number; n: number; long?: boolean; hiG?: number; hiR?: number; size?: number }> = ({ x, y, w, start, n, long = true, hiG = 0, hiR = 0, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const nw = { whiteSpace: 'nowrap', display: 'inline-block' } as const;
  const hl = (p: number, col: string): React.CSSProperties => ({ background: `linear-gradient(${col}, ${col}) no-repeat left bottom / ${p * 100}% 14px`, borderRadius: 6, padding: '0 4px' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s }}>
      How many ordered pairs {long ? 'of positive integers ' : ''}
      <Tex tex="(x,y)" size={size} /> with{' '}
      <span style={hl(hiR, C.violetSoft)}><span style={nw}><Tex tex={`1\\le x\\le ${n}`} size={size} /></span> and <span style={nw}><Tex tex={`1\\le y\\le ${n}`} size={size} /></span></span>{' '}
      {long ? 'satisfy ' : 'have '}
      <span style={hl(hiG, 'rgba(12,194,129,0.4)')}><Tex tex="\gcd(x,y)=1" size={size} /></span> ?
    </div>
  );
};
const CHV = ['278', '540', '555', '556', '600'];
const ChoiceRow: React.FC<{ y: number; x?: number; w?: number; start: (i: number) => number; lit?: number; litFrom?: number; struck?: number[]; strikeFrom?: number; size?: number }> = ({ y, x = 0, w = 1920, start, lit, litFrom = 0, struck = [], strikeFrom = 0, size = 48 }) => {
  const f = useCurrentFrame();
  const sp = ease(f, strikeFrom, 12);
  return (
    <div style={{ position: 'absolute', left: x, width: w, top: y, display: 'flex', justifyContent: 'center', gap: 14 }}>
      {CHV.map((c, i) => {
        const on = i === lit ? ease(f, litFrom, 10) : 0;
        const dead = struck.includes(i) ? sp : 0;
        const green = i === 2 && lit === 2 && on > 0;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, start(i), 10), background: green ? C.green : on > 0 ? C.red : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', opacity: (fadeUp(f, start(i), 10).opacity as number) * (1 - 0.6 * dead) }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.62, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {dead > 0 && <div style={{ position: 'absolute', left: 8, top: '50%', height: 7, width: `${dead * 100 - 16 * dead}%`, background: C.red, borderRadius: 4 }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid g={G30} dot={(x, y) => dotNeutral(x, y, G30, f)} />
      <Axes g={G30} />
      <Eq y={120} x={920} w={940} size={84} start={c(0, 0.04)} tex="30\times30=900\ \text{pairs}" />
      <GuessCard y={290} start={c(0, 0.3)} text="share a factor > 1" />
      <GuessCard y={470} start={c(0, 0.5)} text="no shared factor > 1" />
      <Pill y={680} x={920} w={940} start={c(0, 0.72)} color={VIO} size={64}>which is more?</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid g={G30} dot={(x, y) => dotNeutral(x, y, G30, f)} />
      <Axes g={G30} />
      <QCard x={920} y={120} w={940} start={4} n={30} hiG={ease(f, c(1, 0.45), 30)} hiR={ease(f, c(2, 0.2), 30)} />
      <ChoiceRow y={380} x={920} w={940} start={() => 8} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid g={G30} dot={(x, y) => dotNeutral(x, y, G30, f)} op={0.5} />
      <Pill y={110} x={920} w={940} start={c(0, 0.1)} color={SLATE} size={50}>{T('\\gcd(x,y)=1', 56)}</Pill>
      <Pill y={225} x={920} w={940} start={c(0, 0.45)} color={GRN} size={48}>no shared factor {'>'} 1</Pill>
      <Rw y={370} x={920} w={940} size={56} gap={24} out={c(2, 0)} parts={[
        { tex: '\\gcd(8,15)=1', start: c(1, 0.12) },
        { node: <Tick s={60} />, start: c(1, 0.3) },
      ]} />
      <Rw y={480} x={920} w={940} size={56} gap={24} out={c(2, 0)} parts={[
        { tex: '\\gcd(8,12)=4', start: c(1, 0.45) },
        { node: <Cross s={60} />, start: c(1, 0.62) },
      ]} />
      <Eq y={605} x={920} w={940} size={52} out={c(2, 0)} start={c(1, 0.7)} tex="8=4\times2,\ \ 12=4\times3" />
      <div style={{ position: 'absolute', left: 920, top: 400, width: 940, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        <div style={{ ...fadeUp(f, c(2, 0.2)), background: C.card, borderRadius: 24, padding: '10px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}><Tex tex="(2,3)" size={72} /></div>
        <div style={{ ...fadeUp(f, c(2, 0.5)), fontSize: 80, fontWeight: 900, color: C.red }}>≠</div>
        <div style={{ ...fadeUp(f, c(2, 0.6)), background: C.card, borderRadius: 24, padding: '10px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}><Tex tex="(3,2)" size={72} /></div>
      </div>
      <Pill y={580} x={920} w={940} start={c(2, 0.75)} color={VIO} size={48}>two different pairs</Pill>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Grid g={G30} dot={(x, y) => dotNeutral(x, y, G30, f)} />
      <Axes g={G30} />
      <QCard x={920} y={95} w={940} start={4} n={30} />
      <Countdown scene={scene} seconds={5} x={1390} y={610} tick={TICK} />
    </>
  );
};

const SolMirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G30;
  const sw = ease(f, c(1, 0.4), 40); // swap progress
  const A = { x: gx(g, 8), y: gy(g, 15) };
  const B = { x: gx(g, 15), y: gy(g, 8) };
  const pos = (from: { x: number; y: number }, to: { x: number; y: number }, t: number, sign: number) => {
    const arc = sign * 70 * Math.sin(Math.PI * t);
    return { x: from.x + (to.x - from.x) * t + arc * 0.7071, y: from.y + (to.y - from.y) * t - arc * 0.7071 };
  };
  const p1 = pos(A, B, sw, 1);
  const p2 = pos(B, A, sw, -1);
  const dotsOn = ease(f, c(1, 0.2), 10);
  const dot = (x: number, y: number): Dot => {
    const base: Dot = { fill: NEU, op: ease(f, c(0, 0.1) + (y - 1) * 2.2, 8) };
    if (x === y) {
      const big = ease(f, c(3, 0.02), 8);
      if (x === 1) return f >= c(4, 0.1) ? { fill: GRN, r: g.r * 1.38 } : { ...base, r: g.r * (1 + 0.38 * big) };
      const redAt = c(3, 0.4) + x * 3;
      return { fill: f >= redAt ? RED : NEU, r: g.r * (1 + 0.38 * big), op: base.op };
    }
    return base;
  };
  const tint = ease(f, c(2, 0.2), 14);
  const ring = pulse(f, c(3, 0.15), c(3, 0.9));
  const cp = pulse(f, c(4, 0.1), c(4, 0.55));
  return (
    <>
      <Grid
        g={g}
        dot={dot}
        under={<><Tri g={g} upper color={VIO} op={0.1 * tint} /><Tri g={g} upper={false} color={VIO} op={0.1 * tint} /></>}
        over={
          <>
            <MirrorLine g={g} p={ease(f, c(1, 0.02), 30)} />
            {dotsOn > 0 && f < c(2, 0.9) && (
              <>
                <circle cx={p1.x} cy={p1.y} r={13} fill={VIO} opacity={dotsOn} />
                <circle cx={p2.x} cy={p2.y} r={13} fill={P3} opacity={dotsOn} />
              </>
            )}
            {ring > 0 && <circle cx={gx(g, 7)} cy={gy(g, 7)} r={22} fill="none" stroke={RED} strokeWidth={5} opacity={ring} />}
            {f >= c(4, 0.1) && <circle cx={gx(g, 1)} cy={gy(g, 1)} r={g.r * 1.38 + 6 + 8 * cp} fill="none" stroke={GRN} strokeWidth={5} opacity={0.4 + 0.6 * cp} />}
          </>
        }
      />
      <Axes g={g} />
      {tint > 0 && (
        <>
          <div style={{ position: 'absolute', left: 190, top: 205, ...fadeUp(f, c(2, 0.3)), background: 'rgba(255,255,255,0.92)', borderRadius: 18, padding: '2px 22px', fontSize: 48, fontWeight: 900, color: VIO }}>same count</div>
          <div style={{ position: 'absolute', left: 530, top: 700, ...fadeUp(f, c(2, 0.4)), background: 'rgba(255,255,255,0.92)', borderRadius: 18, padding: '2px 22px', fontSize: 48, fontWeight: 900, color: VIO }}>same count</div>
        </>
      )}
      <Eq y={130} x={920} w={940} size={72} start={c(0, 0.55)} out={c(3, 0)} tex="30\times30=900" />
      <Eq y={130} x={920} w={940} size={64} start={c(3, 0.3)} tex="x=y" />
      <Eq y={270} x={920} w={940} size={56} start={c(1, 0.5)} out={c(3, 0)} tex="(8,15)\ \leftrightarrow\ (15,8)" />
      <Eq y={400} x={920} w={940} size={56} start={c(2, 0.15)} out={c(3, 0)} tex="\gcd(8,15)=\gcd(15,8)=1" />
      <Rw y={270} x={920} w={940} size={60} gap={26} parts={[
        { tex: '\\gcd(7,7)=7', start: c(3, 0.45) },
        { node: <Cross s={60} />, start: c(3, 0.65) },
      ]} />
      <Pill y={400} x={920} w={940} start={c(4, 0.3)} color={GRN} size={50}>corner dot (1, 1)</Pill>
      <Rw y={510} x={920} w={940} size={56} gap={26} parts={[
        { tex: '\\gcd(1,1)=1', start: c(4, 0.45) },
        { node: <Tick s={60} />, start: c(4, 0.6) },
      ]} />
      <Eq y={690} x={920} w={940} size={56} start={c(5, 0.5)} tex={`\\text{total}=2\\times(\\text{one side})${cl(GRN, '+1')}`} />
    </>
  );
};

const SolRow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G30;
  const dim = ease(f, c(0, 0.2), 14);
  const hiRow = ease(f, c(1, 0.2), 10);
  const dot = (x: number, y: number): Dot => {
    const dp = diagPost(x, y, g);
    let d: Dot = dp ?? { fill: NEU };
    if (x > y) d = { ...d, op: 1 - 0.78 * dim };
    if (y === 12 && x < 12 && hiRow > 0) d = { fill: SLATE, r: g.r * 1.45 };
    return d;
  };
  const BW = 76, BG = 6, bx0 = 925, by = 330;
  const strikeAt = (n: number): [string, number] | null => {
    if (n % 2 === 0) return [P2, c(3, 0.08) + (n / 2 - 1) * 8];
    if (n === 3 || n === 9) return [P3, c(3, 0.58) + (n === 3 ? 0 : 12)];
    return null;
  };
  return (
    <>
      <Grid g={g} dot={dot} over={<MirrorLine g={g} />} />
      <Axes g={g} />
      <div style={{ position: 'absolute', left: 230, top: 215, ...fadeUp(f, c(0, 0.4)), background: 'rgba(255,255,255,0.94)', borderRadius: 18, padding: '2px 24px', fontSize: 52, fontWeight: 900, color: VIO }}>y bigger</div>
      <Pill y={110} x={920} w={940} start={c(1, 0.15)} color={SLATE} size={52}>row 12: x = 1 to 11</Pill>
      <div style={{ position: 'absolute', left: bx0, top: by, display: 'flex', gap: BG }}>
        {rng(1, 11).map((n, i) => {
          const s = strikeAt(n);
          const st = s ? ease(f, s[1], 10) : 0;
          const keep = ease(f, c(4, 0.15) + i * 2, 10);
          const keepOn = !s ? keep : 0;
          return (
            <div key={n} style={{ ...fadeUp(f, c(1, 0.35) + i * 3, 10), position: 'relative', width: BW, height: BW + 8, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, border: `4px solid ${keepOn > 0 ? GRN : C.line}`, background: keepOn > 0 ? 'rgba(12,194,129,0.25)' : st > 0 && s ? `${s[0]}33` : C.card, color: st > 0.5 ? C.muted : C.ink, boxSizing: 'border-box' }}>
              {n}
              {st > 0 && s && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 7, background: s[0], borderRadius: 4, transform: `scaleX(${st})` }} />}
            </div>
          );
        })}
      </div>
      <Eq y={470} x={920} w={940} size={60} start={c(2, 0.15)} tex={`12=${cl(P2, '2')}\\times${cl(P2, '2')}\\times${cl(P3, '3')}`} />
      <Rw y={590} x={920} w={940} size={48} gap={20} parts={[
        { node: <div style={{ background: P2, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900 }}>primes: 2</div>, start: c(2, 0.5) },
        { node: <div style={{ background: P3, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900 }}>and 3</div>, start: c(2, 0.7) },
      ]} />
      <Pill y={700} x={920} w={940} start={c(4, 0.65)} color={GRN} size={56}>row 12 → 4 pairs</Pill>
    </>
  );
};

const SolQuick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G30;
  const gridOut = 1 - ease(f, c(1, 0.12), 12);
  const dot = (x: number, y: number): Dot => {
    const dp = diagPost(x, y, g);
    let d: Dot = dp ?? { fill: NEU };
    if (y === 29 && x < 29 && ease(f, c(0, 0.3), 10) > 0) d = { fill: SLATE, r: g.r * 1.45 };
    return d;
  };
  const fallAt = (n: number): [string, number] | null => {
    if (n % 2 === 0) return [P2, c(2, 0.18) + (n / 2 - 1) * 3];
    if (n % 3 === 0) return [P3, c(3, 0.08) + ((n - 3) / 6) * 5];
    if (n % 5 === 0) return [P5, c(3, 0.52) + (n === 5 ? 0 : 9)];
    return null;
  };
  const survive = ease(f, c(3, 0.74), 12);
  const CW = 150, CH = 130, bx = 210, by = 170;
  return (
    <>
      <Grid g={g} dot={dot} over={<MirrorLine g={g} />} op={gridOut} />
      {gridOut > 0 && <Axes g={g} op={gridOut} />}
      <Pill y={150} x={920} w={940} start={c(0, 0.12)} color={SLATE} size={56} out={c(1, 0.05)}>29 is prime</Pill>
      <Rw y={290} x={920} w={940} size={56} out={c(1, 0.05)} parts={[{ tex: '\\text{row }29\\to28\\text{ pairs}', start: c(0, 0.5) }]} />
      <Eq y={80} x={0} w={1920} size={64} start={c(1, 0.3)} tex={`30=${cl(P2, '2')}\\times${cl(P3, '3')}\\times${cl(P5, '5')}`} />
      <div style={{ position: 'absolute', left: bx, top: by, width: CW * 10, height: CH * 3 }}>
        {rng(1, 30).map((n) => {
          const s = fallAt(n);
          const fa = s ? ease(f, s[1], 12) : 0;
          const keep = !s ? survive : 0;
          const i = n - 1;
          return (
            <div key={n} style={{ position: 'absolute', left: (i % 10) * CW + 6, top: Math.floor(i / 10) * CH + 6 + 16 * fa, width: CW - 12, height: CH - 12, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, boxSizing: 'border-box', border: `5px solid ${keep > 0.5 ? GRN : fa > 0 && s ? s[0] : C.line}`, background: keep > 0.5 ? 'rgba(12,194,129,0.25)' : fa > 0 && s ? `${s[0]}22` : C.card, color: fa > 0.5 ? C.muted : C.ink, opacity: (fadeUp(f, c(1, 0.4) + i, 10).opacity as number) * (1 - 0.7 * fa) }}>
              {n}
              {fa > 0 && s && <div style={{ position: 'absolute', left: 14, right: 14, top: '50%', height: 8, background: s[0], borderRadius: 4, transform: `scaleX(${fa})` }} />}
            </div>
          );
        })}
      </div>
      <Pill y={by + CH * 3 + 14} x={1010} w={700} start={c(2, 0.26)} out={c(3, 0)} color={RED} size={48}>30 goes too</Pill>
      <Pill y={620} x={0} w={1920} start={c(2, 0.78)} color={P2} size={64} out={c(3, 0.35)}>15 left</Pill>
      <Pill y={620} x={0} w={1920} start={c(3, 0.36)} color={P3} size={64} out={c(3, 0.72)}>10 left</Pill>
      <Pill y={620} x={0} w={1920} start={c(3, 0.73)} color={GRN} size={64}>8 left</Pill>
      <Pill y={740} x={0} w={1920} start={c(3, 0.86)} color={SLATE} size={56}>row 30 → 8 pairs</Pill>
    </>
  );
};

const ROWS: number[][] = [rng(2, 10), rng(11, 20), rng(21, 30)];
const SUMS = ROWS.map((r) => r.reduce((a, k) => a + cnt(k), 0));
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G30;
  const tabOut = 1 - ease(f, c(4, 0.42), 14);
  const gridIn = ease(f, c(4, 0.45), 14);
  const lightAt = (y: number) => c(4, 0.5) + (y - 2) * 2;
  const dot = (x: number, y: number): Dot => {
    const dp = diagPost(x, y, g);
    if (dp) return dp;
    if (x < y && f >= lightAt(y) && gcd(x, y) === 1) return { fill: GRN };
    return { fill: NEU };
  };
  const CWd = 150, rowY = [200, 375, 550];
  return (
    <>
      {tabOut > 0 && (
        <div style={{ opacity: tabOut }}>
          <div style={{ position: 'absolute', left: 100, top: 122, width: 1500, display: 'flex', justifyContent: 'center', gap: 80, fontSize: 48, fontWeight: 900, color: C.muted, ...fadeUp(f, 4) }}>
            <span>row y (top)</span><span>how many x work (bottom)</span>
          </div>
          {ROWS.map((row, ri) => (
            <div key={ri}>
              <div style={{ position: 'absolute', left: 100, top: rowY[ri], display: 'flex', gap: 0 }}>
                {row.map((k, i) => {
                  const key = k === 12 || k === 29 || k === 30 || k === 11;
                  return (
                    <div key={k} style={{ ...fadeUp(f, c(0, 0.12) + (ri * 10 + i) * 3, 10), width: CWd - 8, margin: '0 4px', height: 148, borderRadius: 20, background: key ? 'rgba(123,97,255,0.12)' : C.card, border: `4px solid ${key ? VIO : C.line}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{k}</div>
                      <div style={{ fontSize: 60, fontWeight: 900, color: GRN, lineHeight: 1.1 }}>{cnt(k)}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{ position: 'absolute', left: 1640, top: rowY[ri] + 10, width: 220, textAlign: 'center', fontSize: 84, fontWeight: 900, color: VIO, ...fadeUp(f, c(ri + 1, 0.55)) }}>{SUMS[ri]}</div>
            </div>
          ))}
        </div>
      )}
      <Eq y={745} x={920} w={940} size={64} start={c(4, 0.12)} tex={`${SUMS[0]}+${SUMS[1]}+${SUMS[2]}=${SUMS[0] + SUMS[1] + SUMS[2]}`} />
      {gridIn > 0 && (
        <>
          <Grid g={g} dot={dot} over={<MirrorLine g={g} />} op={gridIn} />
          <Axes g={g} op={gridIn} />
          <Pill y={250} x={920} w={940} start={c(4, 0.6)} color={GRN} size={56}>one side: green dots</Pill>
        </>
      )}
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G30;
  const lightAt = (y: number) => c(0, 0.18) + (y - 1) * 2;
  const dot = (x: number, y: number): Dot => {
    const dp = diagPost(x, y, g);
    if (dp) return { ...dp, r: dp.r };
    if (gcd(x, y) === 1) {
      if (x < y) return { fill: GRN };
      if (f >= lightAt(y)) return { fill: GRN, r: g.r * (1 + 0.45 * (1 - ease(f, lightAt(y), 10))) };
    }
    return { fill: NEU };
  };
  const cp = pulse(f, c(1, 0.05), c(1, 0.5));
  const barW = 880;
  const barP = ease(f, c(2, 0.15), 30);
  return (
    <>
      <Grid g={g} dot={dot} over={<>
        <MirrorLine g={g} />
        {cp > 0 && <circle cx={gx(g, 1)} cy={gy(g, 1)} r={g.r * 1.38 + 6 + 8 * cp} fill="none" stroke={GRN} strokeWidth={5} opacity={0.4 + 0.6 * cp} />}
      </>} />
      <Axes g={g} />
      <Eq y={150} x={920} w={940} size={72} start={c(0, 0.45)} out={c(2, 0)} tex="2\times277=554" />
      <Rw y={290} x={920} w={940} size={72} out={c(2, 0)} parts={[{ tex: '554+1', start: c(1, 0.2) }, { tex: '=555', start: c(1, 0.65) }]} />
      <Rw y={430} x={920} w={940} out={c(2, 0)} parts={[{ node: <Badge text="C) 555" />, start: c(1, 0.7) }]} />
      <Chime start={c(1, 0.88)} />
      {/* L2: how big is 555? */}
      <Eq y={110} x={920} w={940} size={72} start={c(2, 0.1)} tex="555\ \text{of}\ 900" />
      <div style={{ position: 'absolute', left: 940, top: 240, width: barW, height: 56, borderRadius: 28, background: C.line, ...fadeUp(f, c(2, 0.1)) }}>
        <div style={{ width: (barW * 555) / 900 * barP, height: '100%', borderRadius: 28, background: GRN }} />
        <div style={{ position: 'absolute', left: barW / 2 - 3, top: -14, width: 6, height: 84, background: SLATE, borderRadius: 3 }} />
      </div>
      <div style={{ position: 'absolute', left: 940 + barW / 2 - 200, top: 305, width: 400, textAlign: 'center', ...fadeUp(f, c(2, 0.3)) }}><Tex tex="\text{half}=450" size={52} /></div>
      <Eq y={400} x={920} w={940} size={64} start={c(2, 0.45)} tex="555>450" />
      <GuessCard y={510} start={c(2, 0.62)} text="share a factor > 1" mark="dim" />
      <GuessCard y={650} start={c(2, 0.7)} text="no shared factor > 1" mark="tick" />
    </>
  );
};

// ---------- solution 2 ----------
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
const SolRemove: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G30;
  const gridOut = 1 - ease(f, c(3, 0.03), 12);
  const redAt = c(2, 0.3);
  const dot = (x: number, y: number): Dot => {
    const base: Dot = { fill: GRN, op: ease(f, c(0, 0.1) + (y - 1) * 2, 8) };
    if (x % 2 === 0 && y % 2 === 0 && f >= redAt + (y / 2) * 3) return { fill: RED, r: g.r * 1.2 };
    return base;
  };
  const rows: { p: string; m: string; s: string; k: number }[] = [
    ...[2, 3, 5, 7, 11, 13].map((p) => ({ p: String(p), m: String(Math.floor(30 / p)), s: String(Math.floor(30 / p) ** 2), k: p })),
    { p: '17, 19, 23, 29', m: '1 each', s: '1 + 1 + 1 + 1', k: 17 },
  ];
  const RH = 62, ty = 125;
  const cols = [260, 760, 1300];
  return (
    <>
      <Grid g={g} dot={dot} op={gridOut} />
      {gridOut > 0 && <Axes g={g} op={gridOut} />}
      <Eq y={130} x={920} w={940} size={72} start={c(0, 0.5)} out={c(3, 0)} tex="\text{start: }900" />
      <Card y={270} start={c(1, 0.3)} x={920} w={940} size={50} out={c(3, 0)}>bad pair = both are multiples of the <b style={{ color: RED }}>same prime</b></Card>
      <Eq y={490} x={920} w={940} size={68} start={c(2, 0.45)} out={c(3, 0)} tex="15\times15=225" />
      <Pill y={620} x={920} w={940} start={c(2, 0.2)} color={RED} size={48} out={c(3, 0)}>both even</Pill>
      {/* L3: table */}
      <div style={{ position: 'absolute', left: 0, top: ty, width: 1920 }}>
        <div style={{ position: 'absolute', left: cols[0] - 120, top: 0, width: 1500, display: 'flex', fontSize: 44, fontWeight: 900, color: C.muted, ...fadeUp(f, c(3, 0.03)), opacity: ease(f, c(3, 0.03), 14) }}>
          <div style={{ width: 420 }}>prime p</div><div style={{ width: 560 }}>multiples up to 30</div><div style={{ width: 400 }}>squared</div>
        </div>
        {rows.map((r, i) => (
          <div key={r.p} style={{ position: 'absolute', left: cols[0] - 120, top: RH * (i + 1), width: 1500, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, ...fadeUp(f, c(3, 0.06) + i * 8), opacity: ease(f, c(3, 0.06) + i * 8, 14) }}>
            <div style={{ width: 420, color: P2 }}>{r.p}</div><div style={{ width: 560 }}>{r.m}</div><div style={{ width: 400, color: RED }}>{r.s}</div>
          </div>
        ))}
      </div>
      <Eq y={ty + RH * 8 + 6} size={56} start={c(3, 0.55)} tex="225+100+36+16+4+4+1+1+1+1=389" />
      <Eq y={720} size={80} start={c(4, 0.2)} tex="900-389=511" />
    </>
  );
};

const SolFix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const prods: [number, number][] = [[6, 25], [10, 9], [14, 4], [15, 4], [21, 1], [22, 1], [26, 1]];
  const chip = (txt: string, col: string, s: number) => (
    <div style={{ ...fadeUp(f, s), border: `6px solid ${col}`, background: `${col}22`, borderRadius: 22, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>{txt}</div>
  );
  return (
    <>
      {/* L0 */}
      <Rw y={130} out={c(1, 0)} size={96} parts={[{ tex: '(6,12)', start: c(0, 0.15) }]} />
      <Rw y={300} out={c(1, 0)} gap={40} parts={[
        { node: <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 60, fontWeight: 900 }}>{chip('2 ✓', P2, c(0, 0.35))}</div>, start: 0 },
        { node: chip('3 ✓', P3, c(0, 0.5)), start: 0 },
      ]} />
      <Pill y={470} out={c(1, 0)} start={c(0, 0.7)} color={RED} size={60}>removed twice</Pill>
      {/* L1 */}
      <Eq y={125} size={50} start={c(1, 0.1)} out={c(2, 0)} tex={`\\text{multiples of }6:\\ 6,12,18,24,30\\ \\to\\ 5\\times5=25`} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', gap: 20, opacity: 1 - ease(f, c(2, 0), 10) }}>
        {prods.map(([p, v], i) => (
          <div key={p} style={{ ...fadeUp(f, c(1, 0.22) + i * 6), width: 190, background: C.card, border: `5px solid ${C.line}`, borderRadius: 22, textAlign: 'center', padding: '6px 0', boxShadow: '0 6px 20px rgba(30,40,80,0.06)' }}>
            <div style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>{p}</div>
            <div style={{ fontSize: 64, fontWeight: 900, color: GRN }}>{v}</div>
          </div>
        ))}
      </div>
      <Eq y={490} size={60} start={c(1, 0.65)} out={c(2, 0)} tex="25+9+4+4+1+1+1=45" />
      <Eq y={615} size={68} start={c(1, 0.82)} out={c(2, 0)} tex="511+45=556" />
      {/* L2-L4 */}
      <Rw y={110} out={c(5, 0)} size={96} parts={[{ tex: '(30,30)', start: c(2, 0.15) }]} />
      <Eq y={260} size={72} start={c(2, 0.45)} out={c(5, 0)} tex={`30=${cl(P2, '2')}\\times${cl(P3, '3')}\\times${cl(P5, '5')}`} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 400, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - ease(f, c(5, 0), 10) }}>
        {[['2', '−', P2, 0], ['3', '−', P3, 1], ['5', '−', P5, 2], ['6', '+', GRN, 3], ['10', '+', GRN, 4], ['15', '+', GRN, 5]].map(([n, s, col, i]) => (
          <div key={String(n)} style={{ ...fadeUp(f, c(3, 0.1) + Number(i) * 12), width: 190, background: C.card, border: `6px solid ${col}`, borderRadius: 24, textAlign: 'center', padding: '4px 0' }}>
            <div style={{ fontSize: 52, fontWeight: 800 }}>{n}</div>
            <div style={{ fontSize: 76, fontWeight: 900, color: s === '−' ? RED : GRN, lineHeight: 1 }}>{s}</div>
          </div>
        ))}
      </div>
      <Pill y={620} out={c(5, 0)} start={c(3, 0.72)} color={SLATE} size={56}>net 0: still counted</Pill>
      <Rw y={740} out={c(5, 0)} gap={26} size={72} parts={[
        { tex: '556-1=555', start: c(4, 0.3) },
        { node: <Tick s={72} />, start: c(4, 0.6) },
      ]} />
      <Chime start={c(4, 0.88)} />
      {/* L5 */}
      <Card y={230} x={140} w={780} start={c(5, 0.25)} size={56} border={GRN}>
        <div style={{ color: GRN, fontSize: 64, fontWeight: 900 }}>Fold</div>29 small counts, just add
      </Card>
      <Card y={230} x={1000} w={780} start={c(5, 0.6)} size={56} border={VIO}>
        <div style={{ color: VIO, fontSize: 64, fontWeight: 900 }}>Remove</div>18 counts, mind + and −
      </Card>
    </>
  );
};

// ---------- traps ----------
const MiniSq: React.FC<{ upper?: boolean; lower?: boolean; twice?: number; pairs?: number; plus?: number; size?: number }> = ({ upper, lower, twice = 0, pairs = 0, plus = 0, size = 380 }) => {
  const a = '20,340', b = '20,20', cc = '340,20', d = '340,340';
  const P = (x: number, y: number) => ({ x, y });
  const m = (p: { x: number; y: number }) => P(360 - p.y, 360 - p.x);
  const pr = [P(100, 100), P(80, 200)];
  return (
    <svg width={size} height={size} viewBox="0 0 360 360" style={{ overflow: 'visible' }}>
      <polygon points={`${a} ${b} ${cc}`} fill={upper ? 'rgba(12,194,129,0.28)' : 'none'} stroke={upper ? 'none' : '#aeb5c4'} strokeWidth={4} strokeDasharray="10 8" />
      <polygon points={`${a} ${d} ${cc}`} fill={lower ? 'rgba(12,194,129,0.28)' : 'none'} stroke={lower ? 'none' : '#aeb5c4'} strokeWidth={4} strokeDasharray="10 8" />
      <line x1={20} y1={340} x2={340} y2={20} stroke={VIO} strokeWidth={5} strokeDasharray="12 9" />
      {pairs > 0 && pr.map((p, i) => {
        const q = m(p);
        return (
          <g key={i} opacity={pairs}>
            <path d={`M${p.x},${p.y} Q${(p.x + q.x) / 2 - 10 + (i ? 30 : 0)},${(p.y + q.y) / 2 + 10 - (i ? 30 : 0)} ${q.x},${q.y}`} stroke={VIO} strokeWidth={4} fill="none" />
            <circle cx={p.x} cy={p.y} r={14} fill={GRN} />
            <circle cx={q.x} cy={q.y} r={14} fill={GRN} />
          </g>
        );
      })}
      {twice > 0 && <circle cx={20} cy={340} r={26} fill="none" stroke={RED} strokeWidth={6} opacity={twice} />}
      <circle cx={20} cy={340} r={16} fill={GRN} opacity={Math.max(twice, plus, upper ? 1 : 0)} />
    </svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const lit = f < c(1, 0) ? 3 : f < c(2, 0) ? 0 : f < c(2, 0.5) ? 1 : f < c(4, 0) ? 4 : 2;
  const litFrom = f < c(1, 0) ? 6 : f < c(2, 0) ? c(1, 0) : f < c(2, 0.5) ? c(2, 0) : f < c(4, 0) ? c(2, 0.5) : c(4, 0.3);
  return (
    <>
      <ChoiceRow y={90} start={() => 4} lit={lit} litFrom={litFrom} struck={[0, 1, 3, 4]} strikeFrom={c(4, 0.35)} size={56} />
      {/* L0: D */}
      <Eq y={270} x={60} w={1000} size={64} start={c(0, 0.3)} out={c(1, 0)} tex={`${cl(RED, '2\\times(277+1)=556')}`} />
      <Pill y={470} x={60} w={1000} start={c(0, 0.65)} color={RED} size={52} out={c(1, 0)}>(1, 1) counted twice</Pill>
      <div style={{ position: 'absolute', left: 1180, top: 240, opacity: ease(f, c(0, 0.3), 10) * (1 - ease(f, c(1, 0), 10)) }}>
        <MiniSq upper lower twice={ease(f, c(0, 0.6), 12)} />
      </div>
      {/* L1: A */}
      <Eq y={270} x={60} w={1000} size={64} start={c(1, 0.3)} out={c(2, 0)} tex={`${cl(RED, '277+1=278')}`} />
      <Pill y={470} x={60} w={1000} start={c(1, 0.6)} color={RED} size={48} out={c(2, 0)}>one side + the corner only</Pill>
      <div style={{ position: 'absolute', left: 1180, top: 240, opacity: ease(f, c(1, 0.3), 10) * (1 - ease(f, c(2, 0), 10)) }}>
        <MiniSq upper />
      </div>
      {/* L2: B, E */}
      <Eq y={230} size={68} start={c(2, 0.2)} out={c(3, 0)} tex={`${cl(RED, '60\\%\\times900=540')}`} />
      <Eq y={400} size={68} start={c(2, 0.62)} out={c(3, 0)} tex={`${cl(RED, '\\dfrac{2}{3}\\times900=600')}`} />
      <Pill y={620} start={c(2, 0.85)} color={SLATE} size={56} out={c(3, 0)}>guesses, not counts</Pill>
      {/* L3: mirror pairs */}
      <div style={{ position: 'absolute', left: 300, top: 250, opacity: ease(f, c(3, 0.15), 10) * (1 - ease(f, c(4, 0.3), 10)) }}>
        <MiniSq pairs={ease(f, c(3, 0.2), 14)} plus={ease(f, c(3, 0.6), 14)} />
      </div>
      <Eq y={290} x={800} w={900} size={64} start={c(3, 0.3)} out={c(4, 0.3)} tex="\text{pairs}\to\text{even}" />
      <Eq y={430} x={800} w={900} size={64} start={c(3, 0.62)} out={c(4, 0.3)} tex={`${cl(GRN, '+1')}\\ \\text{(corner dot)}`} />
      {/* L4 */}
      <Eq y={330} size={84} start={c(4, 0.2)} tex={`\\text{even}+1=\\text{odd}`} />
    </>
  );
};

// ---------- variant ----------
const VPX = 820;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  return (
    <>
      <Grid g={g} dot={(x, y) => dotNeutral(x, y, g, f, 4)} />
      <Axes g={g} />
      <QCard x={VPX} y={150} w={1040} start={6} n={12} long={false} size={52} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  return (
    <>
      <Grid g={g} dot={(x, y) => dotNeutral(x, y, g, f)} />
      <Axes g={g} />
      <QCard x={VPX} y={105} w={1040} start={4} n={12} long={false} size={50} />
      <Countdown scene={scene} seconds={5} x={1340} y={650} tick={TICK} />
    </>
  );
};
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G12;
  const rowAt = (y: number) => (y <= 10 ? c(0, 0.15) + (y - 2) * 4 : y === 11 ? c(1, 0.2) : c(1, 0.62));
  const foldAt = (y: number) => c(2, 0.5) + (y - 1) * 4;
  const diagAt = c(3, 0.05);
  const cp = pulse(f, c(3, 0.15), c(3, 0.5));
  const dot = (x: number, y: number): Dot => {
    if (x === y) return f >= diagAt ? { fill: x === 1 ? GRN : RED, r: g.r * 1.2 } : { fill: NEU };
    if (gcd(x, y) === 1) {
      if (x < y && f >= rowAt(y)) return { fill: GRN };
      if (x > y && f >= foldAt(y)) return { fill: GRN };
    }
    return { fill: NEU };
  };
  return (
    <>
      <Grid g={g} dot={dot} over={<>
        <MirrorLine g={g} />
        {f >= diagAt && <circle cx={gx(g, 1)} cy={gy(g, 1)} r={g.r * 1.2 + 6 + 8 * cp} fill="none" stroke={GRN} strokeWidth={5} opacity={0.4 + 0.6 * cp} />}
      </>} />
      <Axes g={g} />
      <Rw y={100} x={VPX} w={1040} align="left" size={64} gap={30} parts={[
        { tex: '31', start: c(0, 0.6) },
        { node: <div style={{ background: SLATE, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 44, fontWeight: 900 }}>from our table (rows 2–10)</div>, start: c(0, 0.75) },
      ]} />
      <Eq y={225} x={VPX} w={1040} align="left" size={64} start={c(1, 0.3)} tex="+\,10\quad\text{(row 11)}" />
      <Eq y={345} x={VPX} w={1040} align="left" size={64} start={c(1, 0.7)} tex="+\,4\quad\text{(row 12)}" />
      <Eq y={480} x={VPX} w={1040} align="left" size={64} start={c(2, 0.2)} tex="31+10+4=45" />
      <Eq y={600} x={VPX} w={1040} align="left" size={64} start={c(2, 0.62)} tex="2\times45=90" />
      <Rw y={720} x={VPX} w={1040} align="left" size={64} gap={30} parts={[
        { tex: `90${cl(GRN, '+1')}`, start: c(3, 0.3) },
        { tex: '=91', start: c(3, 0.7) },
        { node: <Badge text="91" />, start: c(3, 0.7) },
      ]} />
      <Chime start={c(3, 0.88)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = GSM;
  const steps = ['count one side', 'double it', 'add the line once'];
  return (
    <>
      <Grid g={g} dot={(x, y) => (x === y ? { fill: x === 1 ? GRN : NEU, r: g.r * 1.2 } : dotNeutral(x, y, g, f, 4))} over={<MirrorLine g={g} />} />
      <Eq y={110} x={820} w={1040} size={72} start={c(0, 0.4)} tex="(x,y)\ \leftrightarrow\ (y,x)" />
      {steps.map((s, i) => {
        const on = ease(f, c(1, 0.1 + i * 0.27), 10);
        return (
          <div key={s} style={{ position: 'absolute', left: 860, top: 270 + i * 150, width: 960, boxSizing: 'border-box', ...fadeUp(f, c(1, 0.1 + i * 0.27)), background: on > 0.5 ? 'rgba(12,194,129,0.16)' : C.card, border: `6px solid ${GRN}`, borderRadius: 26, padding: '12px 36px', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 24 }}>
            <span style={{ background: GRN, color: '#fff', borderRadius: '50%', width: 70, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
            {s}
          </div>
        );
      })}
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-mirror': SolMirror,
  'sol1-row': SolRow,
  'sol1-quick': SolQuick,
  'sol1-table': SolTable,
  'sol1-answer': SolAnswer,
  'sol2-remove': SolRemove,
  'sol2-fix': SolFix,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Think it's 556?" + the lower-left 12 x 12 part of the grid (coprime dots green) with the dashed diagonal. No 555, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Spot the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Pattern</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      <line x1={40} y1={600} x2={40 + 52 * 11} y2={600 - 52 * 11} stroke={VIO} strokeWidth={9} strokeDasharray="22 14" strokeLinecap="round" />
      {rng(1, 12).flatMap((y) => rng(1, 12).map((x) => (
        <circle key={`${x}-${y}`} cx={40 + 52 * (x - 1)} cy={600 - 52 * (y - 1)} r={19} fill={gcd(x, y) === 1 ? GRN : NEU} />
      )))}
    </svg>
  </ThumbFrame>
);
