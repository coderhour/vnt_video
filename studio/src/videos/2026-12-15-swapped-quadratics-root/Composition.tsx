import type { ReactNode } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-swapped-quadratics-root';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // a is always green
const V = C.violet; // b is always purple
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const ta = cl(G, 'a');
const tb = cl(V, 'b');
const QA = `x^2+${ta}x+${tb}`; // x^2 + ax + b
const QB = `x^2+${tb}x+${ta}`; // x^2 + bx + a
const MINUS = '−';

const pulse = (f: number, s: number, e: number) => ease(f, s, 6) * (1 - ease(f, e, 8));
const win = (f: number, s: number, e: number) => ease(f, s, 8) * (1 - ease(f, e, 8));

// ---------- small building blocks ----------

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; o?: number }> = ({ y, tex, start, x = 700, size = 60, color = C.ink, out, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const k = (out === undefined ? 1 : 1 - ease(f, out, 10)) * o;
  if ((s.opacity as number) * k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * k }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: ReactNode }> = ({ x, y, color, start, out, size = 48, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const k = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, ...s, opacity: (s.opacity as number) * k }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; out?: number }> = ({ x, y, w, h, color, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: o }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; children: ReactNode; style?: React.CSSProperties }> = ({ x, y, w, start, children, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '34px 46px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 600, lineHeight: 1.5, ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

const CHOICES = ['18', '20', '21', '38', '41'];
/** Answer chips A-E. `pulses[i]` = frame where chip i is read (violet flash); `green` = frame where D turns green and the rest dim. */
const ChipRow: React.FC<{ x: number; y: number; start: number; pulses?: number[]; green?: number; size?: number; dimOthers?: boolean }> = ({ x, y, start, pulses = [], green, size = 64 }) => {
  const f = useCurrentFrame();
  const g = green === undefined ? 0 : ease(f, green, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i], pulses[i] + 40);
        const isD = i === 3;
        const bg = isD && g > 0 ? C.green : C.card;
        const fg = isD && g > 0 ? '#fff' : C.ink;
        const dim = !isD && g > 0 ? 1 - 0.55 * g : 1;
        return (
          <div key={c} style={{ background: bg, color: fg, opacity: dim, borderRadius: 22, padding: '12px 28px', fontSize: size, fontWeight: 800, border: `6px solid ${p > 0 ? V : 'transparent'}`, transform: `scale(${1 + 0.1 * p + (isD ? 0.12 * g : 0)})`, boxShadow: p > 0 ? '0 8px 26px rgba(123,97,255,0.35)' : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: isD && g > 0 ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Maths text with a white halo, in SVG pixels. */
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

// ---------- coordinate plane (maths coordinates, y up, clipped) ----------

const mkPlane = (x0: number, x1: number, y0: number, y1: number, px: number, py: number, k: number) => ({
  x0, x1, y0, y1, px, py, k, w: (x1 - x0) * k, h: (y1 - y0) * k,
  m: (x: number, y: number): Pt => [px + (x - x0) * k, py + (y1 - y) * k],
});
type PL = ReturnType<typeof mkPlane>;

const PlaneBg: React.FC<{ pl: PL; id: string; children?: ReactNode; o?: number }> = ({ pl, id, children, o = 1 }) => {
  const xs = range(Math.floor(pl.x1) - Math.ceil(pl.x0) + 1).map((i) => Math.ceil(pl.x0) + i);
  const ys = range(Math.floor(pl.y1) - Math.ceil(pl.y0) + 1).map((i) => Math.ceil(pl.y0) + i);
  return (
    <g opacity={o}>
      <rect x={pl.px} y={pl.py} width={pl.w} height={pl.h} rx={16} fill={C.card} stroke={C.line} strokeWidth={3} />
      <clipPath id={id}>
        <rect x={pl.px} y={pl.py} width={pl.w} height={pl.h} rx={16} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {xs.map((x) => <line key={`x${x}`} x1={pl.m(x, pl.y0)[0]} y1={pl.py} x2={pl.m(x, pl.y0)[0]} y2={pl.py + pl.h} stroke={C.line} strokeWidth={x === 0 ? 0 : 2} />)}
        {ys.map((y) => <line key={`y${y}`} x1={pl.px} y1={pl.m(0, y)[1]} x2={pl.px + pl.w} y2={pl.m(0, y)[1]} stroke={C.line} strokeWidth={y === 0 ? 0 : 2} />)}
        <line x1={pl.px} y1={pl.m(0, 0)[1]} x2={pl.px + pl.w} y2={pl.m(0, 0)[1]} stroke={C.ink} strokeWidth={4} />
        <line x1={pl.m(0, 0)[0]} y1={pl.py} x2={pl.m(0, 0)[0]} y2={pl.py + pl.h} stroke={C.ink} strokeWidth={4} />
        {children}
      </g>
    </g>
  );
};

/** y = fn(x) over the plane's x range, clipped by the parent. `p` draws it left to right (or fades a dashed curve in). */
const Curve: React.FC<{ pl: PL; fn: (x: number) => number; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ pl, fn, color, w = 7, p = 1, o = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const n = 220;
  const d = range(n + 1)
    .map((i) => {
      const x = pl.x0 + ((pl.x1 - pl.x0) * i) / n;
      const y = Math.max(pl.y0 - 3, Math.min(pl.y1 + 3, fn(x)));
      const [X, Y] = pl.m(x, y);
      return `${i === 0 ? 'M' : 'L'} ${X.toFixed(1)} ${Y.toFixed(1)}`;
    })
    .join(' ');
  return dash ? (
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="butt" opacity={o * p} />
  ) : (
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />
  );
};

const NumLine: React.FC<{ x: number; y: number; unit: number; min: number; max: number; greens: [number, number][]; reds: number[]; labels: number[]; gp: number; rp: number; lp: number }> = ({ x, y, unit, min, max, greens, reds, labels, gp, rp, lp }) => {
  const pos = (v: number) => x + (v - min) * unit;
  return (
    <g>
      <line x1={pos(min)} y1={y} x2={pos(max)} y2={y} stroke={C.line} strokeWidth={10} strokeLinecap="round" opacity={lp} />
      {greens.map(([lo, hi], i) => (
        <rect key={i} x={pos(lo) - 8} y={y - 14} width={(pos(hi) - pos(lo) + 16) * gp} height={28} rx={14} fill={C.primary} opacity={0.9} />
      ))}
      {range(max - min + 1).map((i) => <circle key={i} cx={pos(min + i)} cy={y} r={6} fill={C.ink} opacity={lp} />)}
      {reds.map((v) => <circle key={v} cx={pos(v)} cy={y} r={17} fill={C.red} opacity={rp} />)}
      {labels.map((v) => <Lbl key={v} p={[pos(v), y + 56]} text={String(v).replace('-', MINUS)} o={lp} />)}
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, at(scene, 0, 0.2), 60);
  const P0: Pt = [810, 330];
  const P1: Pt = [1110, 330];
  const Cu: Pt = [960, 190];
  const Cl: Pt = [960, 470];
  const bez = (a: Pt, c: Pt, b: Pt, t: number): Pt => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  const pa = bez(P0, Cu, P1, sw);
  const pb = bez([P1[0], 430], Cl, [P0[0], 430], sw);
  const arcA = ease(f, 4, 14);
  const q = ease(f, at(scene, 1, 0.05), 12);
  const head = (end: Pt, ctl: Pt): string => {
    const ang = Math.atan2(end[1] - ctl[1], end[0] - ctl[0]);
    const h = (s: number) => `${end[0] - 26 * Math.cos(ang + s)} ${end[1] - 26 * Math.sin(ang + s)}`;
    return `M ${h(0.5)} L ${end[0]} ${end[1]} L ${h(-0.5)}`;
  };
  const card = (x: number, tex: string, who: string) => (
    <>
      <Text x={x} y={150} w={640} size={44} weight={800} color={C.muted} align="center" style={fadeUp(f, 0, 6)}>{who}</Text>
      <div style={{ position: 'absolute', left: x - 320, top: 220, width: 640, height: 220, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderLeft: `14px solid ${C.line}` }}>
        <Tex tex={tex} size={84} />
      </div>
    </>
  );
  return (
    <>
      {card(440, QA, 'Quadratic 1')}
      {card(1480, QB, 'Quadratic 2')}
      <Stage>
        <g opacity={arcA} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round">
          <path d={`M ${P0[0]} ${P0[1]} Q ${Cu[0]} ${Cu[1]} ${P1[0]} ${P1[1]}`} strokeDasharray="4 14" />
          <path d={head(P1, Cu)} />
          <path d={`M ${P1[0]} 430 Q ${Cl[0]} ${Cl[1]} ${P0[0]} 430`} strokeDasharray="4 14" />
          <path d={head([P0[0], 430], Cl)} />
        </g>
        <circle cx={pa[0]} cy={pa[1]} r={46} fill={G} />
        <text x={pa[0]} y={pa[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={60} fontStyle="italic" textAnchor="middle" dominantBaseline="central">a</text>
        <circle cx={pb[0]} cy={pb[1]} r={46} fill={V} />
        <text x={pb[0]} y={pb[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={60} fontStyle="italic" textAnchor="middle" dominantBaseline="central">b</text>
        <circle cx={960} cy={650} r={74 * q} fill={V} opacity={q} />
        <text x={960} y={654} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central" opacity={q}>?</text>
      </Stage>
      <Text x={960} y={745} w={900} size={64} weight={900} color={V} align="center" style={fadeUp(f, at(scene, 1, 0.12))}>
        share a root?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = 0; // full question card up from the scene's first frame (under "Hi, I'm Vantee.")
  return (
    <>
      <Card x={100} y={150} w={1720} start={t0} style={{ fontSize: 54 }}>
        Two quadratics, <Mark on={at(scene, 1, 0.55)}><Tex tex={QA} size={58} /></Mark> and <Mark on={at(scene, 2, 0.4)}><Tex tex={QB} size={58} /></Mark>, use integers{' '}
        <Mark on={at(scene, 3, 0.3)}><Tex tex={`-10\\le ${ta},\\,${tb}\\le 10`} size={58} /></Mark>. For how many <Mark on={at(scene, 4, 0.35)}>ordered pairs <Tex tex={`(${ta},\\,${tb})`} size={58} /></Mark> do they share at least one{' '}
        <Mark on={at(scene, 4, 0.7)}>real root</Mark>?
      </Card>
      <ChipRow x={110} y={640} start={at(scene, 4, 0.5)} pulses={[at(scene, 5, 0.05), at(scene, 5, 0.38), at(scene, 5, 0.68), at(scene, 6, 0.05), at(scene, 6, 0.6)]} />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = (a: number, b: number, d: number): ReactNode => (
    <div style={{ background: C.card, borderRadius: 24, padding: '14px 38px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, d) }}>
      <Tex tex={`(${cl(G, String(a))},\\,${cl(V, String(b))})`} size={84} />
    </div>
  );
  return (
    <>
      <Text x={120} y={160} w={1500} size={56} weight={700} style={fadeUp(f, 0)}>
        Count <Mark on={at(scene, 0, 0.1)}>ordered pairs</Mark> <Tex tex={`(${ta},\\,${tb})`} size={58} />
      </Text>
      <div style={{ position: 'absolute', left: 120, top: 270, display: 'flex', alignItems: 'center', gap: 36 }}>
        {chip(2, 3, at(scene, 0, 0.35))}
        <div style={{ ...fadeUp(f, at(scene, 0, 0.55)) }}><Tex tex="\neq" size={90} color={C.red} /></div>
        {chip(3, 2, at(scene, 0, 0.7))}
      </div>
      <Text x={120} y={470} w={1500} size={56} weight={700} style={fadeUp(f, at(scene, 1, 0))}>
        Find one <Mark on={at(scene, 1, 0.12)}>real root in common</Mark>
      </Text>
      <Eq x={160} y={570} start={at(scene, 1, 0.3)} tex={`${QA}=0`} size={64} />
      <Eq x={160} y={670} start={at(scene, 1, 0.4)} tex={`${QB}=0`} size={64} />
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.55), 12)} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round">
          <path d="M 790 600 Q 860 600 860 640 Q 860 680 790 700" />
          <path d="M 860 640 L 930 640" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 950, top: 590, border: `6px solid ${V}`, borderRadius: 22, padding: '8px 36px', background: C.card, ...fadeUp(f, at(scene, 1, 0.6)) }}>
        <Tex tex="x=\,?" size={84} color={V} />
      </div>
    </>
  );
};

const makePause = (prompt: ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={200} w={1000} start={4} style={{ fontSize: 50 }}>{prompt}</Card>
      <Countdown scene={scene} seconds={5} x={1520} y={480} tick={TICK} />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const Try1 = makePause(
  <>
    <Tex tex={`${QA}`} size={54} /> and <Tex tex={`${QB}`} size={54} />, <Tex tex={`-10\\le ${ta},\\,${tb}\\le 10`} size={54} />. How many <b>ordered pairs</b> share a real root?
  </>,
);
const Try2 = makePause(
  <>
    <Tex tex={`x^2+${ta}x+2${tb}`} size={54} /> and <Tex tex={`x^2+${tb}x+2${ta}`} size={54} />, <Tex tex={`-5\\le ${ta},\\,${tb}\\le 5`} size={54} />. How many pairs share a real root?
  </>,
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cancelAt = at(scene, 2, 0.4);
  const r2 = f >= cancelAt ? cl(C.red, '\\cancel{r^2}') : 'r^2';
  const X = 700;
  const split = at(scene, 5, 0.6);
  const lineP = ease(f, split, 14);
  return (
    <>
      <Card x={80} y={160} w={500} start={0} style={{ fontSize: 44, padding: '26px 30px', textAlign: 'center' }}>
        <div>Say <Tex tex="r" size={56} /> is a root of both</div>
        <div style={{ marginTop: 14 }}><Tex tex={QA} size={56} /></div>
        <div style={{ marginTop: 6 }}><Tex tex={QB} size={56} /></div>
        <div style={{ marginTop: 10 }}><Tex tex="x=r" size={56} color={V} /></div>
      </Card>
      <Eq x={X} y={150} start={at(scene, 1, 0.05)} tex={`${r2}+${ta}r+${tb}=0`} />
      <Eq x={X} y={240} start={at(scene, 1, 0.5)} tex={`${r2}+${tb}r+${ta}=0`} />
      <div style={{ position: 'absolute', left: 600, top: 195, width: 70, height: 70, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, ...fadeUp(f, at(scene, 2, 0.05)) }}>{MINUS}</div>
      <Eq x={X} y={340} start={at(scene, 3, 0.1)} tex={`${ta}r-${tb}r+${tb}-${ta}=0`} />
      <Eq x={X} y={430} start={at(scene, 4, 0.05)} o={0.5} size={52} tex={`r(${ta}-${tb})-(${ta}-${tb})=0`} />
      <Eq x={X} y={520} start={at(scene, 4, 0.5)} size={76} tex={`(${ta}-${tb})(r-1)=0`} />
      <Stage>
        <g opacity={lineP} stroke={C.muted} strokeWidth={6} strokeLinecap="round" fill="none">
          <path d="M 930 625 L 830 690" />
          <path d="M 1120 625 L 1220 690" />
        </g>
      </Stage>
      <Box x={700} y={700} w={290} h={110} color={G} start={split} />
      <Eq x={730} y={715} start={split} size={64} tex={`${ta}=${tb}`} />
      <Box x={1080} y={700} w={290} h={110} color={V} start={split + 4} />
      <Eq x={1120} y={715} start={split + 4} size={64} tex="r=1" />
    </>
  );
};

const PL1 = mkPlane(-4, 3, -4, 4, 90, 160, 80);

const Case1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = PL1;
  const s2 = at(scene, 2, 0.05);
  const s4 = at(scene, 2, 0.55);
  const s6 = at(scene, 3, 0.05);
  const p2 = ease(f, s2, 40);
  const p4 = ease(f, s4, 40);
  const p6 = ease(f, s6, 50);
  const curves: { fn: (x: number) => number; col: string; p: number; o: number; lab: string }[] = [
    { fn: (x) => x * x + 2 * x + 2, col: C.red, p: p2, o: 1 - 0.65 * ease(f, s4, 8), lab: 'a=2' },
    { fn: (x) => x * x + 4 * x + 4, col: C.amber, p: p4, o: 1 - 0.65 * ease(f, s6, 8), lab: 'a=4' },
    { fn: (x) => x * x - 2 * x - 2, col: G, p: p6, o: 1, lab: 'a=-2' },
  ];
  const cur = f >= s6 ? 2 : f >= s4 ? 1 : f >= s2 ? 0 : -1;
  const NX = 780;
  const nlP = ease(f, at(scene, 3, 0.4), 14);
  const gp = ease(f, at(scene, 3, 0.55), 30);
  const rp = ease(f, at(scene, 3, 0.85), 12);
  const unit = 51;
  const px = (v: number) => NX + (v + 10) * unit;
  return (
    <>
      <Stage>
        <PlaneBg pl={pl} id="c1clip">
          {curves.map((c, i) => <Curve key={i} pl={pl} fn={c.fn} color={c.col} w={8} p={c.p} o={c.o} />)}
          <Dot p={pl.m(-1, 1)} color={C.red} r={10} o={ease(f, s2 + 40, 8) * (1 - 0.65 * ease(f, s4, 8))} />
          <Dot p={pl.m(-2, 0)} color={C.amber} r={13} o={ease(f, s4 + 40, 8) * (1 - 0.65 * ease(f, s6, 8))} />
          <Dot p={pl.m(1, -3)} color={G} r={10} o={ease(f, s6 + 50, 8)} />
          <Dot p={pl.m(1 - Math.sqrt(3), 0)} color={G} r={13} o={ease(f, s6 + 50, 8)} />
          <Dot p={pl.m(1 + Math.sqrt(3), 0)} color={G} r={13} o={ease(f, s6 + 50, 8)} />
        </PlaneBg>
        <Lbl p={pl.m(-1.55, -1.6)} text="no root" color={C.red} o={ease(f, s2 + 45, 10) * (1 - ease(f, s4, 8))} />
        <Lbl p={pl.m(-1.6, -1.1)} text="touches" color={C.amber} o={ease(f, s4 + 45, 10) * (1 - ease(f, s6, 8))} />
        <Lbl p={pl.m(1.05, -0.95)} text={`1±√3`} color={G} o={ease(f, s6 + 55, 10)} />
        <g opacity={nlP}>
          <NumLine x={NX} y={500} unit={unit} min={-10} max={10} greens={[[-10, 0], [4, 10]]} reds={[1, 2, 3]} labels={[-10, 0, 4, 10]} gp={gp} rp={rp} lp={nlP} />
        </g>
        <g opacity={ease(f, at(scene, 4, 0.1), 12)} stroke={G} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d={`M ${px(-10)} 610 L ${px(-10)} 624 L ${px(0)} 624 L ${px(0)} 610`} />
          <path d={`M ${px(4)} 610 L ${px(4)} 624 L ${px(10)} 624 L ${px(10)} 610`} />
        </g>
        <Lbl p={[px(-5), 670]} text="11 values" color={G} o={ease(f, at(scene, 4, 0.1), 12)} />
        <Lbl p={[px(7), 670]} text="7 values" color={G} o={ease(f, at(scene, 4, 0.45), 12)} />
      </Stage>
      {/* tag for the current curve */}
      {cur >= 0 && (
        <div style={{ position: 'absolute', left: 100, top: 170, background: curves[cur].col, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 48, fontWeight: 900, opacity: 0.95 }}>
          <Tex tex={`a=${['2', '4', '-2'][cur]}`} size={48} color="#fff" />
        </div>
      )}
      <Box x={760} y={140} w={300} h={100} color={G} start={0} />
      <Eq x={790} y={152} start={0} size={64} tex={`${ta}=${tb}`} />
      <Eq x={1110} y={150} start={at(scene, 1, 0.1)} size={64} tex={`x^2+${ta}x+${ta}`} />
      <Eq x={780} y={270} start={at(scene, 2, 0.35)} size={60} tex={`${ta}^2-4${ta}\\ge 0`} />
      <Eq x={1260} y={270} start={at(scene, 3, 0.1)} size={60} tex={`${ta}(${ta}-4)\\ge 0`} />
      <Tag x={1110} y={385} color={C.red} start={at(scene, 5, 0.2)}>1, 2, 3 fail</Tag>
      <Eq x={780} y={705} start={at(scene, 5, 0.1)} size={84} color={G} tex="11+7=18" />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 6, 0);
  const body = 1 - ease(f, end, 12);
  const brk = ease(f, at(scene, 2, 0.45), 12) * (1 - ease(f, at(scene, 4, 0.9), 10));
  const rows: { tex: string; start: number }[] = [
    { tex: `(${cl(G, '-10')},\\,${cl(V, '9')})`, start: at(scene, 3, 0.2) },
    { tex: `(${cl(G, '-9')},\\,${cl(V, '8')})`, start: at(scene, 3, 0.35) },
    { tex: `(${cl(G, '-8')},\\,${cl(V, '7')})`, start: at(scene, 3, 0.5) },
    { tex: '\\vdots', start: at(scene, 4, 0.1) },
    { tex: `(${cl(G, '8')},\\,${cl(V, '-9')})`, start: at(scene, 4, 0.35) },
    { tex: `(${cl(G, '9')},\\,${cl(V, '-10')})`, start: at(scene, 4, 0.55) },
  ];
  const cross = at(scene, 3, 0.8);
  const LX = 1330;
  const chime = at(scene, 6, 0.8);
  const total = ease(f, at(scene, 6, 0.55), 10);
  return (
    <>
      <div style={{ opacity: body }}>
        <Eq x={100} y={150} start={at(scene, 0, 0.3)} tex={`1+${ta}+${tb}`} />
        <Tag x={400} y={155} color={V} start={at(scene, 0, 0.2)} size={52}>x = 1</Tag>
        <Eq x={100} y={240} start={at(scene, 1, 0.1)} tex={`1+${ta}+${tb}=0`} />
        <Eq x={100} y={330} start={at(scene, 1, 0.5)} tex={`${tb}=-1-${ta}`} />
        <Eq x={100} y={430} start={at(scene, 2, 0.1)} tex={`1+${tb}+${ta}`} />
        <svg width={120} height={340} viewBox="0 0 120 340" style={{ position: 'absolute', left: 560, top: 150, opacity: brk }}>
          <path d="M 10 38 Q 60 38 60 90 L 60 160 L 95 178 L 60 196 L 60 266 Q 60 318 10 318" fill="none" stroke={V} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Tag x={690} y={305} color={V} start={at(scene, 2, 0.45)} out={at(scene, 4, 0.9)} size={48}>same sum</Tag>
        <Eq x={100} y={545} start={at(scene, 5, 0.25)} tex={`${ta}+${ta}=-1`} />
        <Eq x={100} y={625} start={at(scene, 5, 0.5)} tex={`${ta}=-\\dfrac{1}{2}`} />
        <Tag x={480} y={655} color={C.red} start={at(scene, 5, 0.75)} size={48}>not an integer</Tag>
        {/* the list of pairs */}
        <div style={{ position: 'absolute', left: LX, top: 135, ...fadeUp(f, at(scene, 3, 0.1)) }}>
          <Tex tex={`(${ta},\\,${tb})`} size={52} color={C.muted} />
        </div>
        {rows.map((r, i) => <Eq key={i} x={LX} y={200 + i * 70 + (i > 3 ? 18 : i === 3 ? -14 : 0)} start={r.start} tex={r.tex} size={52} />)}
        <Eq x={LX} y={200 + 6 * 70 + 30} start={cross} size={52} tex={`${ta}=10\\to ${tb}=-11`} color={C.red} />
        <svg width={540} height={70} viewBox="0 0 540 70" style={{ position: 'absolute', left: LX - 10, top: 200 + 6 * 70 + 30, opacity: ease(f, cross + 10, 10) }}>
          <line x1={0} y1={38} x2={520} y2={38} stroke={C.red} strokeWidth={7} strokeLinecap="round" />
        </svg>
        <Tag x={LX} y={200 + 6 * 70 + 120} color={C.red} start={cross + 12} size={48}>out of range</Tag>
        <Tag x={1580} y={290} color={V} start={at(scene, 4, 0.78)} size={56}>20 pairs</Tag>
      </div>
      {/* the total */}
      <Eq x={420} y={210} start={at(scene, 6, 0.1)} size={150} tex="18+20" />
      <Eq x={1080} y={210} start={at(scene, 6, 0.55)} size={150} tex="=38" color={G} />
      <ChipRow x={330} y={520} start={at(scene, 6, 0.05)} green={chime} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={960} y={420} start={chime} seed={11} />
      <div style={{ opacity: total * 0 }}>{f}</div>
    </>
  );
};

const PL2 = mkPlane(-4.5, 4, -5, 8, 90, 130, 52);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = PL2;
  const stepB = at(scene, 1, 0.62);
  const stepC = at(scene, 4, 0.02);
  const A = f < stepB;
  const B = f >= stepB && f < stepC;
  const Cst = f >= stepC;
  const draw1 = ease(f, at(scene, 0, 0.3), 40);
  const draw2 = ease(f, at(scene, 0, 0.55), 40);
  const dl = ease(f, at(scene, 1, 0.1), 12);
  const meet = ease(f, at(scene, 1, 0.25), 10);
  const pul = f >= at(scene, 3, 0.1) && f < stepC ? 1 + 0.5 * Math.abs(Math.sin((f - at(scene, 3, 0.1)) * 0.22)) : 1;
  const dX = pl.m(1, 5);
  const d0 = pl.m(1, 0);
  const ROW = 640;
  return (
    <>
      <Stage>
        <PlaneBg pl={pl} id="s2clip">
          {A && (
            <>
              <Curve pl={pl} fn={(x) => x * x + 3 * x + 1} color={G} w={8} p={draw1} />
              <Curve pl={pl} fn={(x) => x * x + x + 3} color={V} w={8} p={draw2} />
            </>
          )}
          {B && (
            <>
              <Curve pl={pl} fn={(x) => (x + 3) * (x - 1)} color={G} w={8} />
              <Curve pl={pl} fn={(x) => (x - 1) * (x - 2)} color={V} w={8} />
              <Dot p={pl.m(-1, -4)} color={G} r={10} />
              <Dot p={pl.m(1.5, -0.25)} color={V} r={10} />
            </>
          )}
          {Cst && (
            <>
              <Curve pl={pl} fn={(x) => x * x - 2 * x - 2} color={G} w={12} p={ease(f, stepC + 6, 24)} />
              <Curve pl={pl} fn={(x) => x * x - 2 * x - 2} color={V} w={12} p={ease(f, stepC + 6, 24)} dash="16 16" />
              <Dot p={pl.m(1 - Math.sqrt(3), 0)} color={C.amber} r={13} o={ease(f, at(scene, 4, 0.5), 8)} />
              <Dot p={pl.m(1 + Math.sqrt(3), 0)} color={C.amber} r={13} o={ease(f, at(scene, 4, 0.5), 8)} />
            </>
          )}
          {!Cst && <line x1={pl.m(1, 0)[0]} y1={pl.py} x2={pl.m(1, 0)[0]} y2={pl.py + pl.h} stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" opacity={dl} />}
          {A && <Dot p={dX} color={C.red} r={14} o={meet} />}
          {B && <circle cx={d0[0]} cy={d0[1]} r={15 * pul} fill={C.red} stroke="#fff" strokeWidth={4} />}
        </PlaneBg>
      </Stage>
      {A && (
        <>
          <Eq x={620} y={150} start={at(scene, 0, 0.1)} tex={`${ta}=3,\\ ${tb}=1`} />
          <Eq x={620} y={240} start={at(scene, 0, 0.35)} tex="y=x^2+3x+1" color={G} />
          <Eq x={620} y={330} start={at(scene, 0, 0.6)} tex="y=x^2+x+3" color={V} />
          <Eq x={620} y={450} start={at(scene, 1, 0.3)} tex={`1+${ta}+${tb}=5`} color={C.red} />
        </>
      )}
      {B && (
        <>
          <Eq x={620} y={150} start={stepB} tex={`${ta}=2,\\ ${tb}=-3`} />
          <Eq x={620} y={240} start={stepB} tex="y=(x+3)(x-1)" color={G} />
          <Eq x={1250} y={252} start={stepB} size={48} tex="\text{vertex }(-1,-4)" color={C.muted} />
          <Eq x={620} y={330} start={stepB} tex="y=(x-1)(x-2)" color={V} />
          <Eq x={1250} y={342} start={stepB} size={48} tex="\text{vertex }(1.5,-0.25)" color={C.muted} />
          <Eq x={620} y={450} start={stepB} tex={`1+${ta}+${tb}=0`} color={C.red} />
        </>
      )}
      {!Cst && <Eq x={570} y={560} start={at(scene, 2, 0.1)} size={50} tex={`(x^2+${ta}x+${tb})-(x^2+${tb}x+${ta})=(${ta}-${tb})(x-1)`} />}
      {B && <Tag x={620} y={670} color={V} start={at(scene, 3, 0.15)} size={52}>case two</Tag>}
      {Cst && (
        <>
          <Eq x={620} y={150} start={stepC} tex={`${ta}=${tb}=-2`} />
          <Eq x={620} y={240} start={stepC} tex="y=x^2-2x-2" color={G} />
          <Eq x={620} y={330} start={stepC} tex="y=x^2-2x-2" color={V} />
          <Tag x={620} y={560} color={G} start={at(scene, 4, 0.55)} size={52}>same parabola: case one</Tag>
        </>
      )}
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

// the 21 x 21 grid of pairs
const GP = (a: number, b: number): Pt => [560 + 32 * a, 450 - 32 * b];

const GridScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const diagStart = (a: number) => at(scene, 1, 0.04 + 0.5 * ((a + 10) / 20));
  const antiStart = (a: number) => at(scene, 2, 0.05 + 0.6 * ((a + 10) / 19));
  const ringStart = (a: number) => at(scene, 1, 0.58 + 0.12 * (a - 1));
  const crossAt = at(scene, 3, 0);
  const insetC: Pt = [1250, 640];
  const R = 170;
  const S = 190;
  const ip = (a: number, b: number): Pt => [insetC[0] + (a + 0.5) * S, insetC[1] - (b + 0.5) * S];
  const inset = ease(f, at(scene, 3, 0.1), 14) * (1 - ease(f, at(scene, 4, 0), 10));
  const cardsIn = at(scene, 4, 0.05);
  return (
    <>
      <Stage>
        {/* every dot */}
        {range(21).flatMap((i) =>
          range(21).map((j) => {
            const a = i - 10;
            const b = j - 10;
            const [x, y] = GP(a, b);
            const o = ease(f, at(scene, 0, 0.05 + 0.4 * (j / 20)), 8);
            return <circle key={`${i}-${j}`} cx={x} cy={y} r={6.5} fill={C.ink} opacity={0.3 * o} />;
          }),
        )}
        {/* a = b, green */}
        {range(21).map((i) => {
          const a = i - 10;
          const [x, y] = GP(a, a);
          const bad = a >= 1 && a <= 3;
          const o = ease(f, diagStart(a), 6);
          const r = bad ? ease(f, ringStart(a), 8) : 0;
          return (
            <g key={a}>
              <circle cx={x} cy={y} r={11} fill={G} opacity={o * (1 - r)} />
              {bad && r > 0 && (
                <g opacity={r}>
                  <circle cx={x} cy={y} r={14} fill="none" stroke={C.red} strokeWidth={5} />
                  <path d={`M ${x - 7} ${y - 7} L ${x + 7} ${y + 7} M ${x + 7} ${y - 7} L ${x - 7} ${y + 7}`} stroke={C.red} strokeWidth={4} strokeLinecap="round" />
                </g>
              )}
            </g>
          );
        })}
        {/* a + b = -1, purple */}
        {range(20).map((i) => {
          const a = i - 10;
          const [x, y] = GP(a, -1 - a);
          return <circle key={a} cx={x} cy={y} r={11} fill={V} opacity={ease(f, antiStart(a), 6)} />;
        })}
        {/* axis labels */}
        <Lbl p={[940, 450]} text="a" color={G} size={52} o={ease(f, 6, 10)} />
        <Lbl p={[560, 85]} text="b" color={V} size={52} o={ease(f, 6, 10)} />
        <Lbl p={[240, 805]} text={`${MINUS}10`} size={44} o={ease(f, 6, 10)} />
        <Lbl p={[880, 805]} text="10" size={44} o={ease(f, 6, 10)} />
        <Lbl p={[150, 765]} text={`${MINUS}10`} size={44} o={ease(f, 6, 10)} />
        <Lbl p={[170, 130]} text="10" size={44} o={ease(f, 6, 10)} />
        {/* zoom ring and inset */}
        <circle cx={GP(-0.5, -0.5)[0]} cy={GP(-0.5, -0.5)[1]} r={26} fill="none" stroke={C.amber} strokeWidth={7} opacity={ease(f, crossAt + 4, 10)} />
        <g opacity={inset}>
          <line x1={GP(-0.5, -0.5)[0] + 26} y1={GP(-0.5, -0.5)[1] - 4} x2={insetC[0] - R} y2={insetC[1] - 20} stroke={C.amber} strokeWidth={4} strokeDasharray="10 10" />
          <clipPath id="insetclip"><circle cx={insetC[0]} cy={insetC[1]} r={R} /></clipPath>
          <circle cx={insetC[0]} cy={insetC[1]} r={R} fill={C.card} stroke={C.amber} strokeWidth={8} />
          <g clipPath="url(#insetclip)">
            <line x1={ip(-2, -2)[0]} y1={ip(-2, -2)[1]} x2={ip(1, 1)[0]} y2={ip(1, 1)[1]} stroke={G} strokeWidth={9} />
            <line x1={ip(-2, 1)[0]} y1={ip(-2, 1)[1]} x2={ip(1, -2)[0]} y2={ip(1, -2)[1]} stroke={V} strokeWidth={9} />
            {[[-1, -1], [0, 0]].map(([a, b]) => <circle key={`g${a}`} cx={ip(a, b)[0]} cy={ip(a, b)[1]} r={16} fill={G} />)}
            {[[-1, 0], [0, -1]].map(([a, b]) => <circle key={`p${a}`} cx={ip(a, b)[0]} cy={ip(a, b)[1]} r={16} fill={V} />)}
            <circle cx={insetC[0]} cy={insetC[1]} r={10} fill="none" stroke={C.amber} strokeWidth={5} />
          </g>
        </g>
      </Stage>
      {/* counter */}
      <div style={{ position: 'absolute', left: 1000, top: 140, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 1, 0.8)) }}>
        <div style={{ background: G, color: '#fff', borderRadius: 22, padding: '0 34px', fontSize: 80, fontWeight: 900, lineHeight: 1.15 }}>18</div>
        <Tex tex={`${ta}=${tb}`} size={60} />
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 245, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 2, 0.8)) }}>
        <div style={{ background: V, color: '#fff', borderRadius: 22, padding: '0 34px', fontSize: 80, fontWeight: 900, lineHeight: 1.15 }}>+20</div>
        <Tex tex={`${ta}+${tb}=-1`} size={60} />
      </div>
      <Eq x={1000} y={345} start={at(scene, 3, 0.55)} size={76} color={C.ink} tex="18+20=38" />
      <div style={{ opacity: inset, position: 'absolute', left: 1480, top: 585 }}>
        <Tex tex="\left(-\dfrac12,-\dfrac12\right)" size={52} />
      </div>
      <Card x={1000} y={480} w={820} start={cardsIn} style={{ fontSize: 54, fontWeight: 800, padding: '22px 40px' }}>Subtract: fastest</Card>
      <Card x={1000} y={640} w={820} start={at(scene, 4, 0.5)} style={{ fontSize: 54, fontWeight: 800, padding: '22px 40px' }}>Picture: why <Tex tex="x=1" size={54} /></Card>
    </>
  );
};

/** A small 21 x 21 grid for the trap cards. */
const MiniGrid: React.FC<{ x: number; y: number; diag: 'on' | 'grey' | 'off'; anti: 'on' | 'grey' | 'off'; rings: number }> = ({ x, y, diag, anti, rings }) => {
  const sp = 19;
  const P = (a: number, b: number): Pt => [x + 10 * sp + a * sp, y + 10 * sp - b * sp];
  return (
    <g>
      {range(21).flatMap((i) => range(21).map((j) => <circle key={`${i}-${j}`} cx={P(i - 10, j - 10)[0]} cy={P(i - 10, j - 10)[1]} r={3.5} fill={C.ink} opacity={0.28} />))}
      {diag !== 'off' &&
        range(21).map((i) => {
          const a = i - 10;
          const bad = a >= 1 && a <= 3;
          const p = P(a, a);
          return bad && rings > 0 ? (
            <g key={a}>
              <circle cx={p[0]} cy={p[1]} r={8} fill="none" stroke={C.red} strokeWidth={4} opacity={rings} />
              <circle cx={p[0]} cy={p[1]} r={7} fill={diag === 'on' ? G : C.muted} opacity={1 - rings} />
            </g>
          ) : (
            <circle key={a} cx={p[0]} cy={p[1]} r={7} fill={diag === 'on' ? G : C.muted} opacity={diag === 'on' ? 1 : 0.5} />
          );
        })}
      {anti !== 'off' &&
        range(20).map((i) => {
          const a = i - 10;
          const p = P(a, -1 - a);
          return <circle key={a} cx={p[0]} cy={p[1]} r={7} fill={anti === 'on' ? V : C.muted} opacity={anti === 'on' ? 1 : 0.5} />;
        })}
    </g>
  );
};

const Header: React.FC<{ letter: string; value: string; s: number; e?: number }> = ({ letter, value, s, e }) => {
  const f = useCurrentFrame();
  const o = e === undefined ? ease(f, s, 8) : win(f, s, e);
  return (
    <div style={{ position: 'absolute', left: 100, top: 130, background: C.red, color: '#fff', borderRadius: 24, padding: '4px 36px', fontSize: 72, fontWeight: 900, opacity: o }}>
      {letter} <span style={{ opacity: 0.8 }}>&middot;</span> {value}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A0 = at(scene, 0, 0);
  const A1 = at(scene, 2, 0);
  const B1 = at(scene, 4, 0);
  const C1 = at(scene, 6, 0);
  const gridOn = (s: number, e: number) => win(f, s, e);
  const ringsC = ease(f, at(scene, 4, 0.4), 10);
  return (
    <>
      {/* A */}
      <Header letter="A" value="18" s={A0} e={A1} />
      {/* B */}
      <Header letter="B" value="20" s={A1} e={B1} />
      {/* C */}
      <Header letter="C" value="21" s={B1} e={C1} />
      {/* E */}
      <Header letter="E" value="41" s={C1} />
      <Stage>
        <g opacity={gridOn(A0, A1)}>
          <MiniGrid x={100} y={250} diag="on" anti={f >= at(scene, 1, 0) ? 'grey' : 'off'} rings={1} />
        </g>
        <g opacity={gridOn(A1, B1)}>
          <MiniGrid x={100} y={250} diag="grey" anti="on" rings={0} />
        </g>
        <g opacity={gridOn(B1, C1)}>
          <MiniGrid x={100} y={250} diag="on" anti="off" rings={ringsC} />
        </g>
      </Stage>
      {/* A text */}
      <div style={{ opacity: win(f, A0, A1) }}>
        <Eq x={620} y={260} start={A0 + 6} size={60} tex={`\\text{only }${ta}=${tb}`} />
        <Tag x={620} y={390} color={C.red} start={at(scene, 1, 0.1)} size={64}>missed: 20</Tag>
      </div>
      {/* B text */}
      <div style={{ opacity: win(f, A1, B1) }}>
        <Eq x={620} y={260} start={A1 + 6} size={60} tex="\text{only } x=1" />
        <Tag x={620} y={390} color={C.red} start={at(scene, 2, 0.6)} size={64}>missed: 18</Tag>
        <Eq x={620} y={530} start={at(scene, 3, 0.15)} size={56} tex={`x^2+${ta}x+${ta}=x^2+${ta}x+${ta}`} />
        <Tag x={620} y={640} color={G} start={at(scene, 3, 0.45)} size={56}>identical</Tag>
      </div>
      {/* C text */}
      <div style={{ opacity: win(f, B1, C1) }}>
        <Eq x={620} y={260} start={B1 + 6} size={60} tex={`\\text{all 21 pairs with }${ta}=${tb}`} />
        <Tag x={620} y={380} color={C.red} start={at(scene, 4, 0.4)} size={52}>1, 2, 3: no real root</Tag>
        <Eq x={620} y={490} start={at(scene, 5, 0.1)} size={60} tex="x^2+x+1" />
        <Eq x={620} y={580} start={at(scene, 5, 0.3)} size={60} tex="1-4=-3<0" color={C.red} />
        <Tag x={620} y={690} color={C.red} start={at(scene, 5, 0.6)} size={52}>case two missing</Tag>
      </div>
      {/* E */}
      <div style={{ opacity: ease(f, C1, 8) }}>
        {/* a cancel strikes every changed term: 21 -> 18 AND 41 -> 38, so the row never reads as a false equation */}
        <Eq x={620} y={230} start={at(scene, 6, 0.05)} size={120} tex={f >= at(scene, 6, 0.5) ? `\\overset{${cl(G, '18')}}{${cl(C.red, '\\cancel{21}')}}+20=\\overset{${cl(G, '38')}}{${cl(C.red, '\\cancel{41}')}}` : '\\overset{\\phantom{18}}{21}+20=\\overset{\\phantom{38}}{41}'} />
        <Tag x={620} y={520} color={C.red} start={at(scene, 6, 0.7)} size={52}>no real root check</Tag>
      </div>
    </>
  );
};

const VariantCard = (scene: Scene, f: number) => (
  <>
    <Card x={100} y={170} w={1720} start={0} style={{ fontSize: 56 }}>
      <Mark on={at(scene, 0, 0.3)}>
        <Tex tex={`x^2+${ta}x+2${tb}`} size={62} />
      </Mark>{' '}
      and{' '}
      <Mark on={at(scene, 0, 0.55)}>
        <Tex tex={`x^2+${tb}x+2${ta}`} size={62} />
      </Mark>
      , with integers <span style={{ whiteSpace: 'nowrap' }}><Mark on={at(scene, 1, 0.2)}><Tex tex={`-5\\le ${ta},\\,${tb}\\le 5`} size={62} /></Mark></span>. How many <Mark on={at(scene, 1, 0.6)}>ordered pairs</Mark> share a real root?
    </Card>
    <div style={{ opacity: 0 }}>{f}</div>
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return VariantCard(scene, f);
};

const PAIRS: [number, number][] = [[-5, 3], [-4, 2], [-3, 1], [-2, 0], [-1, -1], [0, -2], [1, -3], [2, -4], [3, -5]];

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const caseOne = 1 - ease(f, at(scene, 3, 0), 12);
  const chime = at(scene, 5, 0.85);
  const unit = 100;
  const NX = 800;
  const nlP = ease(f, at(scene, 2, 0.1), 14);
  const gp = ease(f, at(scene, 2, 0.3), 30);
  const rp = ease(f, at(scene, 2, 0.6), 12);
  return (
    <>
      <div style={{ opacity: caseOne }}>
        <Eq x={100} y={160} start={at(scene, 0, 0.2)} tex={`(${ta}-${tb})(x-2)=0`} />
        <Eq x={100} y={270} start={at(scene, 1, 0.25)} tex={`${ta}^2-8${ta}\\ge 0`} />
        <Stage>
          <g opacity={nlP}>
            <NumLine x={NX} y={420} unit={unit} min={-5} max={5} greens={[[-5, 0]]} reds={[1, 2, 3, 4, 5]} labels={[-5, 0, 5]} gp={gp} rp={rp} lp={nlP} />
          </g>
          <Lbl p={[NX + 2.5 * unit, 340]} text="6" color={G} size={80} o={ease(f, at(scene, 2, 0.5), 10)} />
        </Stage>
        <div style={{ position: 'absolute', left: 800, top: 545, ...fadeUp(f, at(scene, 2, 0.7)) }}>
          <Tex tex={`${ta}\\ge 8`} size={56} color={C.red} />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.red, marginLeft: 20 }}>out of range</span>
        </div>
      </div>
      <Tag x={1460} y={140} color={G} start={at(scene, 3, 0.1)} size={48}>case one: 6</Tag>
      <Eq x={100} y={150} start={at(scene, 3, 0.1)} size={56} tex={`4+2${ta}+2${tb}=0\\Rightarrow ${ta}+${tb}=-2`} />
      <div style={{ position: 'absolute', left: 100, top: 260 }}>
        {PAIRS.map(([a, b], i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const both = a === -1;
          return (
            <div key={i} style={{ position: 'absolute', left: col * 340, top: row * 100, whiteSpace: 'nowrap', background: C.card, borderRadius: 20, padding: '4px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `6px solid ${both ? C.amber : 'transparent'}`, ...fadeUp(f, at(scene, 4, 0.04 + 0.05 * i), 8) }}>
              <Tex tex={`(${cl(G, String(a))},\\,${cl(V, String(b))})`} size={52} />
            </div>
          );
        })}
      </div>
      <Tag x={1130} y={285} color={V} start={at(scene, 4, 0.55)} size={64}>9 pairs</Tag>
      <Tag x={1130} y={395} color={C.amber} start={at(scene, 4, 0.8)} size={52}>{'◀ in both!'}</Tag>
      <Eq x={420} y={600} start={at(scene, 5, 0.15)} size={110} color={G} tex="6+9-1\phantom{=14}" />
      <Eq x={420} y={600} start={at(scene, 5, 0.7)} size={110} color={G} tex="\phantom{6+9-1}=14" />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={190} w={1600} start={at(scene, 0, 0.1)} style={{ textAlign: 'center', fontSize: 66, fontWeight: 900, color: V, padding: '40px 50px' }}>
        Shared root? Subtract the equations.
      </Card>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <Tex tex={`(${ta}-${tb})(r-1)=0`} size={84} />
      </div>
      <Card x={160} y={560} w={1600} start={at(scene, 1, 0.7)} style={{ textAlign: 'center', fontSize: 60, fontWeight: 800, padding: '30px 50px' }}>
        Then check the case where they&rsquo;re the same.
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
  case1: Case1,
  case2: Case2,
  sol2: Sol2,
  grid: GridScene,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the trap + the two parabolas meeting on the axis; no answer.
const TP = mkPlane(-5.5, 5.5, -4.4, 2.9, 0, 0, 60);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>41?</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 110, whiteSpace: 'nowrap' }}>
        <Tex tex={QA} size={46} />
        <svg width={130} height={100} viewBox="0 0 110 90" fill="none" strokeWidth={7} strokeLinecap="round">
          <path d="M 12 34 Q 55 -4 94 30" stroke={G} />
          <path d="M 80 20 L 96 32 L 78 42" stroke={G} />
          <path d="M 98 58 Q 55 94 16 60" stroke={V} />
          <path d="M 30 48 L 14 58 L 32 70" stroke={V} />
        </svg>
        <Tex tex={QB} size={46} />
      </div>
      <svg viewBox={`0 0 ${TP.w} ${TP.h}`} style={{ width: 660, height: TP.h, borderRadius: 16, background: C.card }}>
        <PlaneBg pl={TP} id="thumbclip">
          <Curve pl={TP} fn={(x) => (x + 3) * (x - 1)} color={G} w={11} />
          <Curve pl={TP} fn={(x) => (x - 1) * (x - 2)} color={V} w={11} />
          <circle cx={TP.m(1, 0)[0]} cy={TP.m(1, 0)[1]} r={19} fill={C.red} stroke="#fff" strokeWidth={6} />
        </PlaneBg>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
