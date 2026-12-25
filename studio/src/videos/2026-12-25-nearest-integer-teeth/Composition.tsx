import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { A, AxesA, Card, Chip, CHIME, DARK, fd, HITS, hitPt, HitDot, Inset, INSET_HITS, Lbl, LineS, Mk, NEVER, NumLine, Ring, SLUG, Svg, TexAt, TICK, V, win, Zig } from './parts';

export { SLUG };
const L = at;
const pxA = (x: number) => A(x, 0)[0];

// ---------------------------------------------------------------- shared bits
const QTEXT = (size: number, marks: number[] = [NEVER, NEVER, NEVER]) => (
  <>
    Let <Tex tex="f(x)" size={size} /> be the <Mark on={marks[0]}>distance from <Tex tex="x" size={size} /> to the nearest integer</Mark>.{' '}
    <Mark on={marks[1]}>How many</Mark> real numbers <Tex tex="x" size={size} /> satisfy <Mark on={marks[2]}><Tex tex={'f(x)=\\dfrac{x}{10}'} size={size} /></Mark>?
  </>
);
const QCard: React.FC<{ y: number; size: number; marks?: number[] }> = ({ y, size, marks }) => (
  <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px 26px', fontSize: size, fontWeight: 600, lineHeight: 1.9, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{QTEXT(size, marks)}</div>
);
const CH = ['8', '9', '10', '11', '20'];
const ChoiceRow: React.FC<{ y: number; show?: number; light?: (i: number) => number }> = ({ y, show = 0, light = () => NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, display: 'flex', gap: 24, justifyContent: 'center', opacity: ease(f, show, 10) }}>
      {CH.map((c, i) => {
        const lit = ease(f, light(i), 8);
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.06 * lit})`, background: '#fff', border: `5px solid ${lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '6px 30px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ color: lit > 0 ? C.violet : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: 60, fontWeight: 900 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};
const sway = (f: number) => 2.6 + 2.2 * Math.sin(f / 34);
const SmallN: React.FC<{ x?: number; dx?: number }> = ({ x, dx = 250 }) => (
  <g transform={`translate(${dx} 330) scale(0.7)`}><NumLine x={x} /></g>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const fx = 240 + 230 * (2.6 + 2.3 * Math.sin((f - l1) / 22));
  const s = ease(f, 6, 12);
  return (
    <>
      <Svg>
        <NumLine x={sway(Math.min(f, l1))} tag={f < l1 + 8} />
        {f >= l1 + 8 && <line x1={fx} y1={470} x2={fx} y2={600} stroke={C.violet} strokeWidth={6} />}
      </Svg>
      <div style={{ position: 'absolute', left: 660, top: 150, width: 600, height: 230, borderRadius: 36, background: '#fff', border: `6px solid ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: C.ink, transform: `scale(${s})`, opacity: s }}>20</div>
      <Mk x={1200} y={120} ok={false} start={L(scene, 0, 0.6)} size={90} />
      <Chip x={800} y={410} color={C.red} size={52} start={L(scene, 0, 0.5)} end={l1}>wrong</Chip>
      <Chip x={fx - 70} y={400} color={C.violet} solid size={48} start={l1 + 8}>stop?</Chip>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = [L(scene, 0, 0.5), L(scene, 1, 0.1), L(scene, 1, 0.45)];
  return (
    <>
      <Svg><SmallN x={sway(f)} /></Svg>
      <QCard y={130} size={54} marks={marks} />
      <ChoiceRow y={420} light={(i) => L(scene, 2, 0.08 + 0.17 * i)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const pulse = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - l0 - 5) / 40)) * Math.PI));
  const shift = 460 * ease(f, l0 + 55, 40);
  return (
    <>
      <Svg><NumLine lo={-2} hi={4} shift={shift} pulse={pulse} x={f >= l1 ? 2.3 : undefined} /></Svg>
      <TexAt x={960} y={290} w={1200} size={72} start={l0 + 70} end={l1} tex={'\\ldots,-2,-1,0,1,2,\\ldots'} />
      <TexAt x={660} y={244} w={900} size={60} start={L(scene, 1, 0.5)} tex={'f(2.3)=0.3'} />
      <TexAt x={1260} y={230} w={900} size={60} start={L(scene, 2, 0.1)} tex={'\\dfrac{x}{10}=0.23'} />
      <TexAt x={960} y={410} w={900} size={64} color={C.red} start={L(scene, 2, 0.4)} tex={'0.3\\neq0.23'} />
      <Mk x={1150} y={415} ok={false} start={L(scene, 2, 0.45)} size={70} />
      <Chip x={420} y={110} color={C.violet} solid size={52} start={l2 + 90}>Count every x with f(x) = x/10</Chip>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><SmallN x={2.3} dx={100} /></Svg>
    <QCard y={130} size={50} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1620px 620px' }}><Countdown scene={scene} seconds={5} x={1620} y={620} tick={TICK} /></div>
  </>
);

// ============================================================ shared Figure A pieces
const Hits: React.FC<{ from: number[]; r?: number }> = ({ from, r = 8 }) => {
  const f = useCurrentFrame();
  // from[i] = start frame of hit i (tooth order: up, down per tooth)
  return <>{HITS.flatMap((h, k) => h.map((x, j) => <HitDot key={`${k}${j}`} at={hitPt(x)} o={ease(f, from[2 * k + j] ?? NEVER, 8)} r={r} />))}</>;
};
const Numerals: React.FC<{ start: number; o?: number; o14?: number }> = ({ start, o = 1, o14 = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[1, 2, 3, 4, 5].map((k) => {
        const p = A(k - 0.5, 0.5);
        return (
          <g key={k} opacity={ease(f, start + 4 * k, 8) * o * (k < 5 ? o14 : 1)}>
            <circle cx={p[0]} cy={p[1] - 56} r={27} fill={C.violetSoft} stroke={C.violet} strokeWidth={4} />
            <text x={p[0]} y={p[1] - 44} textAnchor="middle" fontSize={36} fontWeight={900} fill={C.violet}>{k}</text>
          </g>
        );
      })}
    </>
  );
};
const HitChip: React.FC<{ k: number; start: number; end?: number }> = ({ k, start, end }) => (
  <Chip x={A(k - 0.5, 0.5)[0] - 95} y={205} color={C.green} solid size={40} start={start} end={end}>2 hits</Chip>
);
const tooth = (k: number, color = C.primary, w = 16) => <Zig a={k - 1} b={k} color={color} w={w} />;

// ============================================================ sol1-draw
const SolDraw: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e2 = ease(f, l(2, 0.1), 40), e3 = ease(f, l(3, 0.1), 40), e4 = ease(f, l(4, 0.15), 100);
  const b = e4 > 0 ? 1 + 5.3 * e4 : 0.5 * e2 + 0.5 * e3;
  const a = -0.7 * e4;
  const pulse = 1 + 0.4 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - l(5, 0.4)) / 50)) * Math.PI));
  return (
    <>
      <Svg>
        <AxesA level={ease(f, l(5, 0.05), 10)} />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => <circle key={k} cx={pxA(k)} cy={760} r={11} fill={C.primary} opacity={ease(f, l(1, 0.1 + 0.1 * k), 8)} />)}
        <Zig a={a} b={b} />
        {[-0.5, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5].map((x) => <circle key={x} cx={A(x, 0.5)[0]} cy={360} r={14 * pulse} fill="none" stroke={C.amber} strokeWidth={6} opacity={ease(f, l(5, 0.4), 8)} />)}
      </Svg>
      <Chip x={680} y={130} color={C.violet} solid size={56} start={0} end={l(5, 0)}>Draw a picture</Chip>
      <Chip x={300} y={230} color={C.primary} size={44} start={l(2, 0.1)} end={l(3, 0)}>nearest: 0</Chip>
      <Chip x={460} y={230} color={C.primary} size={44} start={l(3, 0.1)} end={l(4, 0)}>nearest: 1</Chip>
      <Chip x={700} y={130} color={C.amber} size={52} start={l(5, 0.1)}>every tip is 1/2 high</Chip>
    </>
  );
};

// ============================================================ sol1-stop
const SolStop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const xb = 6.3 * ease(f, l(0, 0.1), 60);
  const xa = -0.7 * ease(f, l(1, 0.1), 30);
  return (
    <>
      <Svg>
        <rect x={A(-0.7, 0)[0]} y={200} width={pxA(0) - A(-0.7, 0)[0]} height={640} fill={C.red} opacity={0.1 * ease(f, l(1, 0.3), 14)} />
        <AxesA level={1} />
        <Zig />
        <LineS s={10} xa={xa} xb={xb} />
        <circle cx={A(5, 0.5)[0]} cy={360} r={13} fill={C.violet} stroke="#fff" strokeWidth={3} opacity={ease(f, l(2, 0.45), 8)} />
        <circle cx={A(5, 0)[0]} cy={760} r={9} fill="#fff" stroke={C.muted} strokeWidth={5} opacity={ease(f, l(3, 0.15), 8)} />
        <rect x={A(5, 0)[0]} y={200} width={A(6.3, 0)[0] - A(5, 0)[0]} height={640} fill="#cfd3dd" opacity={0.5 * ease(f, l(3, 0.45), 14)} />
      </Svg>
      <Lbl x={1380} y={175} w={320} size={48} color={C.violet} start={l(0, 0.6)}>y = x/10</Lbl>
      <Chip x={290} y={130} color={C.red} size={40} start={l(1, 0.4)} end={l(2, 0)}>f(x) ≥ 0, line &lt; 0: no hits</Chip>
      <TexAt x={1100} y={200} w={800} size={60} start={l(2, 0.5)} end={l(3, 0)} tex={'\\dfrac{5}{10}=\\dfrac12'} />
      <Chip x={700} y={130} color={C.muted} size={46} start={l(3, 0.5)}>line above every tip</Chip>
    </>
  );
};

// ============================================================ sol1-count
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const spot = win(f, l(0, 0.6), l(5, 0));
  const inset = win(f, l(5, 0.8));
  const hs = [NEVER, NEVER, l(2, 0.6), l(3, 0.6), l(5, 0.1), l(5, 0.25), l(5, 0.4), l(5, 0.5), l(7, 0.3), l(7, 0.45)];
  const probe = (x: number, t0: number, t1: number, lbl: string) => {
    const o = win(f, t0, t1);
    if (o <= 0) return null;
    const p = A(x, 0), q = A(x, x / 10);
    return (
      <g opacity={o}>
        <circle cx={p[0]} cy={p[1]} r={11} fill="#fff" stroke={C.muted} strokeWidth={5} /><circle cx={q[0]} cy={q[1]} r={11} fill={C.violet} />
        <text x={p[0] + 50} y={q[1] + 62} fontSize={48} fontWeight={900} fill={C.primary}>below</text>
        <line x1={q[0]} y1={q[1] - 16} x2={q[0]} y2={552} stroke={C.violet} strokeWidth={4} strokeDasharray="6 8" />
        <text x={q[0]} y={540} fontSize={44} fontWeight={900} fill={C.violet} textAnchor="middle">{lbl}</text>
      </g>
    );
  };
  const tipp = A(1.5, 0.5), tipl = A(1.5, 0.15);
  const up = f >= l(4, 0.1) && f < l(4, 0.5), dn = f >= l(4, 0.5) && f < l(4, 0.95);
  return (
    <>
      <Svg>
        <AxesA level={1} />
        <Zig o={1 - 0.65 * spot} />
        {spot > 0.05 && <g opacity={spot}>{tooth(2)}</g>}
        <LineS s={10} xa={-0.7} xb={6.3} />
        <Numerals start={l(0, 0.1)} o14={1 - inset} />
        {probe(1, l(1, 0.1), l(2, 0), '1/10')}
        <line x1={tipp[0]} y1={tipp[1]} x2={tipl[0]} y2={tipl[1]} stroke={C.violet} strokeWidth={5} strokeDasharray="8 8" opacity={win(f, l(2, 0.1), l(3, 0))} />
        {probe(2, l(3, 0.1), l(4, 0), '2/10')}
        {up && <Zig a={1} b={1.5} color={C.amber} w={20} />}
        {dn && <Zig a={1.5} b={2} color={C.amber} w={20} />}
        <Hits from={hs} />
        <Inset o={inset} labels={ease(f, l(6, 0.4), 10)} hits={0} />
        <g opacity={inset}><HitDot at={INSET_HITS[0]} r={16} o={ease(f, l(7, 0.3), 8)} /><HitDot at={INSET_HITS[1]} r={16} o={ease(f, l(7, 0.45), 8)} /></g>
      </Svg>
      <Chip x={480} y={160} color={C.green} size={48} start={l(2, 0.1)} end={l(3, 0)}>tip above line</Chip>
      <HitChip k={2} start={l(4, 0.85)} end={l(5, 0.8)} />
      <HitChip k={3} start={l(5, 0.3)} end={l(5, 0.8)} />
      <HitChip k={4} start={l(5, 0.55)} end={l(5, 0.8)} />
      <HitChip k={5} start={l(7, 0.55)} />
      <Chip x={800} y={130} color={C.muted} size={40} start={l(1, 0.5)} end={l(2, 0)}>f(1) = 0, line = 1/10</Chip>
    </>
  );
};

// ============================================================ sol1-first
const SolFirst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const t = ease(f, l(1, 0.05), 80); // 0..1 along tooth 1
  const tx = t, mk = l(3, 1);
  const hs = [l(0, 0.5), l(1, 0.65)];
  return (
    <>
      <Svg>
        <AxesA level={1} to={5.2} />
        <Zig b={5.2} o={1 - 0.65 * win(f, 0, l(2, 0))} />
        <g opacity={win(f, 0, l(2, 0))}>{tooth(1)}</g>
        <LineS s={10} xa={-0.7} xb={5.2} />
        <Numerals start={-30} o={0.5} />
        {HITS.slice(1).flatMap((h, k) => h.map((x, j) => <HitDot key={`${k}${j}`} at={hitPt(x)} />))}
        <HitDot at={A(0, 0)} o={ease(f, hs[0], 8)} />
        <HitDot at={hitPt(10 / 11)} o={ease(f, hs[1], 8)} />
        {f >= l(1, 0.05) && t < 1 && <circle cx={A(tx, fd(tx))[0]} cy={A(tx, fd(tx))[1]} r={13} fill={C.amber} stroke="#fff" strokeWidth={3} />}
      </Svg>
      <TexAt x={1650} y={200} w={500} size={60} start={l(0, 0.4)} end={l(2, 0)} tex={'f(0)=0=\\dfrac{0}{10}'} />
      <HitChip k={1} start={l(1, 0.7)} />
      {[2, 3, 4, 5].map((k) => <HitChip key={k} k={k} start={-9} />)}
      <TexAt x={1050} y={95} w={1000} size={64} start={l(2, 0.1)} tex={'5\\text{ teeth}\\times2\\text{ hits}'} />
      <TexAt x={1325} y={95} w={300} align="left" size={64} color={C.green} start={l(3, 0.1)} tex={'=10'} />
      <Answer x={1640} y={470} value="C" start={mk} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const R = (y: number, tex: string, a: number, b?: number, o: { size?: number; color?: string; x?: number } = {}) => (
    <TexAt x={o.x ?? 980} y={y} w={900} align="left" size={o.size ?? 56} color={o.color} start={a} end={b} tex={tex} />
  );
  const mX = 480, ux = 120;
  const xR = f < l(3) ? mX + 3.4 * ux * ease(f, l(1, 0.2), 14) : mX - 3.4 * ux;
  const first = f < l(3);
  const dispO = win(f, l(0, 0.5), l(5, 0));
  return (
    <>
      <Svg>
        <g opacity={dispO}>
          <line x1={60} y1={620} x2={900} y2={620} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={mX} y1={600} x2={mX} y2={640} stroke={C.ink} strokeWidth={5} />
          <text x={mX} y={690} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.ink}>m</text>
          {f >= l(1, 0.2) && (
            <g>
              <line x1={xR} y1={620} x2={mX} y2={620} stroke={C.primary} strokeWidth={18} strokeLinecap="round" />
              <circle cx={xR} cy={620} r={15} fill={C.violet} stroke="#fff" strokeWidth={3} />
              <text x={xR} y={690} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.violet}>x</text>
            </g>
          )}
        </g>
      </Svg>
      <Lbl x={60} y={140} w={800} size={52} color={C.primary} start={l(0, 0.3)} end={l(4, 0)}>m = nearest integer</Lbl>
      <Lbl x={60} y={540} w={800} size={40} color={C.muted} start={l(1, 0.3)} end={l(3, 0)}>x on the right of m</Lbl>
      <Lbl x={60} y={540} w={800} size={40} color={C.muted} start={l(3, 0.15)} end={l(5, 0)}>x on the left of m</Lbl>
      {/* working, right column */}
      {R(420, 'x-m=\\dfrac{x}{10}', l(1, 0.2), l(3, 0))}
      {R(560, '10x-10m=x', l(2, 0.1), l(3, 0))}
      {R(650, '9x=10m', l(2, 0.45), l(3, 0))}
      {R(125, 'x=\\dfrac{10m}{9}', l(2, 0.75), l(5, 0), { color: C.violet, size: 62 })}
      {R(420, 'm-x=\\dfrac{x}{10}', l(3, 0.1), l(4, 0))}
      {R(560, '10m-10x=x', l(3, 0.35), l(4, 0))}
      {R(650, '10m=11x', l(3, 0.6), l(4, 0))}
      {R(125, 'x=\\dfrac{10m}{11}', l(3, 0.8), l(5, 0), { color: C.violet, size: 62, x: 1420 })}
      {R(420, '\\dfrac{10m}{9}-m=\\dfrac{m}{9}', l(4, 0.1), l(5, 0))}
      {R(600, 'm-\\dfrac{10m}{11}=\\dfrac{m}{11}', l(4, 0.55), l(5, 0))}
      <TexAt x={960} y={72} w={1000} size={58} start={l(5, 0.2)} end={l(9, 0)} tex={'0\\le\\text{distance}\\le\\dfrac12'} />
      {R(250, '\\dfrac{m}{9}\\le\\dfrac12\\Rightarrow m=0,1,2,3,4', l(6, 0.1), l(9, 0), { size: 52, x: 60 })}
      {R(405, '0,\\ \\dfrac{10}{9},\\ \\dfrac{20}{9},\\ \\dfrac{10}{3},\\ \\dfrac{40}{9}', l(6, 0.6), l(9, 0), { size: 52, color: C.violet, x: 60 })}
      <Lbl x={60} y={550} w={800} size={48} color={C.red} start={l(6, 0.35)} end={l(9, 0)}>m = 5: 5/9 &gt; 1/2 ✗</Lbl>
      <Chip x={60} y={630} color={C.green} solid size={56} start={l(6, 0.8)} end={l(9, 0)}>5</Chip>
      {R(250, '\\dfrac{m}{11}\\le\\dfrac12\\Rightarrow m=1,2,3,4,5', l(7, 0.1), l(9, 0), { size: 52 })}
      {R(405, '\\dfrac{10}{11},\\ \\dfrac{20}{11},\\ \\dfrac{30}{11},\\ \\dfrac{40}{11},\\ \\dfrac{50}{11}', l(7, 0.6), l(9, 0), { size: 52, color: C.violet })}
      <Lbl x={980} y={550} w={900} size={48} color={C.red} start={l(7, 0.35)} end={l(9, 0)}>m = 6: 6/11 &gt; 1/2 ✗</Lbl>
      <Lbl x={1090} y={642} w={800} size={48} color={C.muted} start={l(7, 0.45)} end={l(9, 0)}><span style={{ textDecoration: 'line-through', textDecorationColor: C.red }}>0</span> already counted</Lbl>
      <Chip x={980} y={630} color={C.green} solid size={56} start={l(7, 0.8)} end={l(9, 0)}>5</Chip>
      <TexAt x={960} y={730} w={800} size={84} color={C.green} start={l(8, 0.2)} end={l(9, 0)} tex={'5+5=10\\ \\checkmark'} />
      {f >= l(9) && <>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 880, background: C.bg, opacity: ease(f, l(9, 0), 8) }} />
        <Chip x={420} y={230} color={C.primary} solid size={56} start={l(9, 0.1)}>just the count → draw the teeth</Chip>
        <Chip x={420} y={400} color={C.violet} solid size={56} start={l(9, 0.5)}>exact numbers → solve for x</Chip>
      </>}
      <div style={{ display: 'none' }}>{String(first)}</div>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ letter: string; tex: string; note: string; t: number; end?: number }> = ({ letter, tex, note, t, end }) => {
  const f = useCurrentFrame();
  const o = win(f, t, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 780, top: 100, width: 1100, height: 170, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.red}`, borderRadius: 24, ...fadeUp(f, t) }}>
      <div style={{ position: 'absolute', left: 22, top: 49, background: C.red, color: '#fff', borderRadius: '50%', width: 62, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 900 }}>{letter}</div>
      <div style={{ position: 'absolute', left: 110, top: 22, whiteSpace: 'nowrap' }}><Tex tex={tex} size={52} /></div>
      <div style={{ position: 'absolute', left: 110, top: 92, whiteSpace: 'nowrap', fontSize: 40, fontWeight: 800, color: C.red }}>{note}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const z = A(0, 0);
  return (
    <>
      <Svg>
        <AxesA level={1} />
        <Zig />
        <LineS s={10} xa={-0.7} xb={6.3} />
        <rect x={A(5, 0)[0]} y={300} width={A(6.3, 0)[0] - A(5, 0)[0]} height={540} fill="#cfd3dd" opacity={0.5 * win(f, l(1, 0.4), l(2, 0))} />
        <Hits from={[0, 0, 0, 0, 0, 0, 0, 0, 0, 0]} />
        <Ring at={z} o={win(f, l(2, 0.3), l(4, 0))} />
        <g opacity={win(f, l(3, 0.3), l(4, 0))}>
          <text x={130} y={730} textAnchor="middle" fontSize={76} fontWeight={900} fill={C.ink}>×2</text>
          <path d="M 72 735 L 188 678" stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={ease(f, l(3, 0.6), 8)} />
        </g>
        <Inset o={win(f, l(4, 0.5))} labels={1} hits={1} />
      </Svg>
      <div style={{ position: 'absolute', left: 0, top: 100, width: 1920, opacity: win(f, 0, l(1, 0)) }}><ChoiceRow y={0} show={0} /></div>
      <TrapCard letter="E" tex={'10\\text{ teeth}\\times2=20'} note="past x = 5 the line tops every tip" t={l(1, 0.05)} end={l(2, 0)} />
      <TrapCard letter="B" tex={'10-1=9'} note="forgot the hit at x = 0" t={l(2, 0.05)} end={l(3, 0)} />
      <TrapCard letter="D" tex={'10+1=11'} note="counted x = 0 twice" t={l(3, 0.05)} end={l(4, 0)} />
      <TrapCard letter="A" tex={'4\\text{ teeth}\\times2=8'} note="missed the fifth tooth" t={l(4, 0.05)} />
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ y: number; size: number }> = ({ y, size }) => (
  <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px 26px', fontSize: size, fontWeight: 600, lineHeight: 1.9, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Let <Tex tex="f(x)" size={size} /> be the distance from <Tex tex="x" size={size} /> to the nearest integer. How many real numbers <Tex tex="x" size={size} /> satisfy <Tex tex={'f(x)=\\dfrac{x}{7}'} size={size} />?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, L(scene, 1, 0), 12);
  return (
    <>
      <VCard y={130} size={54} />
      <svg style={{ position: 'absolute', left: 760, top: 400, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }} width={400} height={400} viewBox="0 0 200 200">
        <circle cx={80} cy={80} r={55} fill="rgba(123,97,255,0.1)" stroke={C.violet} strokeWidth={12} />
        <line x1={120} y1={120} x2={180} y2={180} stroke={C.violet} strokeWidth={18} strokeLinecap="round" />
      </svg>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={130} size={50} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const vx = (x: number) => V(x, 0)[0];
  const pulse = 1 + 0.5 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - l(1, 0.1)) / 45)) * Math.PI));
  const hits = [0, 7 / 8, 7 / 6, 7 / 4, 7 / 3, 21 / 8];
  return (
    <>
      <Svg>
        <line x1={V(-0.4, 0)[0]} y1={760} x2={V(4, 0)[0]} y2={760} stroke={C.muted} strokeWidth={3} />
        {[0, 1, 2, 3, 4].map((k) => <text key={k} x={vx(k)} y={815} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.muted}>{k}</text>)}
        <text x={vx(0) - 18} y={340} textAnchor="end" fontSize={34} fontWeight={800} fill={C.muted}>1/2</text>
        <line x1={V(-0.4, 0)[0]} y1={360} x2={V(4, 0)[0]} y2={360} stroke={C.amber} strokeWidth={5} strokeDasharray="14 12" opacity={ease(f, l(0, 0.5), 10)} />
        <Zig a={-0.4} b={4} M={V} o={ease(f, l(0, 0.05), 20)} />
        <LineS s={7} xa={-0.4} xb={4} M={V} o={ease(f, l(0, 0.3), 20)} />
        <circle cx={V(3.5, 0.5)[0]} cy={360} r={14 * pulse} fill={DARK} stroke="#fff" strokeWidth={3} opacity={ease(f, l(1, 0.1), 8)} />
        {hits.map((x, i) => <HitDot key={i} at={V(x, x / 7)} o={ease(f, l(2, 0.1 + 0.12 * i), 8)} r={9} />)}
      </Svg>
      <TexAt x={1100} y={110} w={900} size={64} start={l(0, 0.5)} end={l(2, 0)} tex={'\\dfrac{3.5}{7}=\\dfrac12'} />
      <Chip x={V(3.5, 0)[0] - 70} y={260} color={C.green} solid size={44} start={l(1, 0.35)}>1 hit</Chip>
      {[0.5, 1.5, 2.5].map((c, i) => <Chip key={i} x={V(c, 0)[0] - 18} y={270} color={C.green} solid size={44} start={l(2, 0.3 + 0.2 * i)}>2</Chip>)}
      <TexAt x={1100} y={110} w={900} size={64} start={l(2, 0.55)} end={l(3, 0)} tex={'3\\times2=6'} />
      <TexAt x={1100} y={110} w={900} size={72} start={l(3, 0.15)} tex={'6+1=7'} />
      <Answer x={1730} y={560} value="7" start={l(3, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const pulse = 1 + 0.5 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - l(0, 0.2)) / 50)) * Math.PI));
  return (
    <>
      <Svg>
        <AxesA level={ease(f, l(0, 0.2), 10)} />
        <Zig />
        <LineS s={10} xa={-0.7} xb={6.3} />
        <circle cx={A(5, 0.5)[0]} cy={360} r={18 * pulse} fill="none" stroke={C.amber} strokeWidth={7} opacity={ease(f, l(0, 0.2), 8)} />
        {[1, 2, 3, 4, 5].map((k) => {
          const t = l(1, 0.05 + 0.16 * k);
          return (
            <g key={k}>
              {f >= t && f < t + 24 && tooth(k, C.amber, 20)}
              {HITS[k - 1].map((x, j) => <Ring key={j} at={hitPt(x)} r={20} color={C.green} o={ease(f, t + 6 + 3 * j, 8)} />)}
              <HitDot at={hitPt(HITS[k - 1][0])} o={ease(f, t, 8)} />
              <HitDot at={hitPt(HITS[k - 1][1])} o={ease(f, t + 3, 8)} />
            </g>
          );
        })}
      </Svg>
      <SignOff start={l(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-draw': SolDraw, 'sol1-stop': SolStop, 'sol1-count': SolCount, 'sol1-first': SolFirst,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a number line 2..3, a dot at 2.3 and the green distance bar. No zigzag, no line, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="w" style={{ color: C.red }}>Work?</span>]}>
    <svg width={640} height={420} viewBox="0 0 640 420">
      <line x1={20} y1={260} x2={620} y2={260} stroke={C.muted} strokeWidth={10} strokeLinecap="round" />
      {[[70, '2'], [570, '3']].map(([x, t]) => (
        <g key={t as string}>
          <line x1={x as number} y1={236} x2={x as number} y2={284} stroke={C.muted} strokeWidth={9} />
          <text x={x as number} y={372} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.ink}>{t}</text>
        </g>
      ))}
      <line x1={70} y1={260} x2={220} y2={260} stroke={C.primary} strokeWidth={34} strokeLinecap="round" />
      <text x={145} y={190} textAnchor="middle" fontSize={92} fontWeight={900} fill={C.primary}>f(x)</text>
      <circle cx={220} cy={260} r={30} fill={C.ink} stroke="#fff" strokeWidth={7} />
    </svg>
  </ThumbFrame>
);
