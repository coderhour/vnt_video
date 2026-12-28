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
import WORDS from './words.json';

export const SLUG = '2026-12-28-b-c-switched-common-root';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // b is always green
const V = C.violet; // c is always purple
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const tB = cl(G, 'b');
const tC = cl(V, 'c');
const QA = `x^2+${tB}x+${tC}`; // x^2 + bx + c
const QB = `x^2+${tC}x+${tB}`; // x^2 + cx + b
const MINUS = '−';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

const CHOICES = ['40', '76', '78', '81', '82'];
/** Answer chips A-E. `pulses[i]` = frame where chip i is read (violet flash); `green` = frame where C turns green and the rest dim. */
const ChipRow: React.FC<{ x: number; y: number; start: number; pulses?: number[]; green?: number; size?: number; dimOthers?: boolean }> = ({ x, y, start, pulses = [], green, size = 64 }) => {
  const f = useCurrentFrame();
  const g = green === undefined ? 0 : ease(f, green, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i], pulses[i] + 40);
        const isD = i === 2;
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
  const arcA = ease(f, wf(scene, 0, 'swapped', -10), 14);
  const q = ease(f, wf(scene, 1, 'share'), 12);
  const head = (end: Pt, ctl: Pt): string => {
    const ang = Math.atan2(end[1] - ctl[1], end[0] - ctl[0]);
    const h = (s: number) => `${end[0] - 26 * Math.cos(ang + s)} ${end[1] - 26 * Math.sin(ang + s)}`;
    return `M ${h(0.5)} L ${end[0]} ${end[1]} L ${h(-0.5)}`;
  };
  const card = (x: number, tex: string, who: string) => (
    <>
      <Text x={x} y={150} w={640} size={48} weight={800} color={C.muted} align="center" style={fadeUp(f, 0, 6)}>{who}</Text>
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
        <text x={pa[0]} y={pa[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={60} fontStyle="italic" textAnchor="middle" dominantBaseline="central">b</text>
        <circle cx={pb[0]} cy={pb[1]} r={46} fill={V} />
        <text x={pb[0]} y={pb[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={60} fontStyle="italic" textAnchor="middle" dominantBaseline="central">c</text>
        <circle cx={960} cy={650} r={74 * q} fill={V} opacity={q} />
        <text x={960} y={654} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central" opacity={q}>?</text>
      </Stage>
      <Text x={960} y={745} w={900} size={64} weight={900} color={V} align="center" style={fadeUp(f, wf(scene, 1, 'share a root'))}>
        share a root?
      </Text>
    </>
  );
};

const RANGE = `-20\\le ${tB},\\,${tC}\\le 20`;

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={150} w={1720} start={-8} style={{ fontSize: 54 }}>
        Two quadratics, <Mark on={wf(scene, 1, 'one quadratic')}><Tex tex={QA} size={58} /></Mark> and <Mark on={wf(scene, 2, 'swaps')}><Tex tex={QB} size={58} /></Mark>, use integers{' '}
        <Mark on={wf(scene, 3, 'integers')}><Tex tex={RANGE} size={58} /></Mark>. Setting <Mark on={wf(scene, 4, 'both equal')}>both equal to 0</Mark>, for how many <Mark on={wf(scene, 4, 'ordered pairs')}>ordered pairs <Tex tex={`(${tB},\\,${tC})`} size={58} /></Mark> do they have a{' '}
        <Mark on={wf(scene, 4, 'common real root')}>common real root</Mark>?
      </Card>
      <ChipRow x={110} y={640} start={-8} pulses={[wf(scene, 5, 'choice a'), wf(scene, 5, 'choice b'), wf(scene, 5, 'choice c'), wf(scene, 6, 'choice d'), wf(scene, 6, 'choice e')]} />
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
      <Text x={120} y={140} w={1500} size={56} weight={700} style={fadeUp(f, 0)}>
        Count <Mark on={wf(scene, 0, 'pairs')}>ordered pairs</Mark> <Tex tex={`(${tB},\\,${tC})`} size={58} />
      </Text>
      <div style={{ position: 'absolute', left: 900, top: 120, display: 'flex', alignItems: 'center', gap: 36 }}>
        {chip(2, 3, wf(scene, 0, 'two three'))}
        <div style={{ ...fadeUp(f, wf(scene, 0, 'and three')) }}><Tex tex="\neq" size={90} color={C.red} /></div>
        {chip(3, 2, wf(scene, 0, 'three two'))}
      </div>
      <Text x={120} y={300} w={1500} size={56} weight={700} style={fadeUp(f, wf(scene, 1, 'goal'))}>
        Find one <Mark on={wf(scene, 1, 'real number')}>real root in common</Mark>
      </Text>
      <Eq x={160} y={385} start={0} tex={`${QA}=0`} size={64} />
      <Eq x={160} y={470} start={0} tex={`${QB}=0`} size={64} />
      <Eq x={160} y={565} start={0} tex={RANGE} size={60} />
      <Stage>
        <g opacity={ease(f, wf(scene, 1, 'equal'), 12)} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round">
          <path d="M 880 425 Q 950 425 950 467 Q 950 509 880 509" />
          <path d="M 950 467 L 1010 467" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1030, top: 400, border: `6px solid ${V}`, borderRadius: 22, padding: '8px 36px', background: C.card, ...fadeUp(f, wf(scene, 1, 'equal zero')) }}>
        <Tex tex="x=\,?" size={84} color={V} />
      </div>
      <ChipRow x={120} y={690} start={0} />
    </>
  );
};

const makePause = (prompt: ReactNode, choices = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={200} w={1000} start={4} style={{ fontSize: 50 }}>{prompt}</Card>
      {choices && <ChipRow x={100} y={640} start={8} />}
      <Countdown scene={scene} seconds={5} x={1520} y={480} tick={TICK} />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const Try1 = makePause(
  <>
    <Tex tex={QA} size={54} /> and <Tex tex={QB} size={54} />, <Tex tex={RANGE} size={54} />. For how many <b>ordered pairs</b> do they have a common real root?
  </>,
  true,
);
const VQA = `x^2+${tB}x\\,\\boldsymbol{-}\\,${tC}`;
const VQB = `x^2+${tC}x\\,\\boldsymbol{-}\\,${tB}`;
const VRANGE = `-6\\le ${tB},\\,${tC}\\le 6`;
const Try2 = makePause(
  <>
    <Tex tex={VQA} size={54} /> and <Tex tex={VQB} size={54} />, <Tex tex={VRANGE} size={54} />. How many pairs share a real root?
  </>,
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cancelAt = wf(scene, 2, 'cancel');
  const r2 = f >= cancelAt ? cl(C.red, '\\cancel{r^2}') : 'r^2';
  const X = 700;
  const split = wf(scene, 5, 'so');
  const lineP = ease(f, split, 14);
  return (
    <>
      <Card x={80} y={160} w={500} start={0} style={{ fontSize: 48, padding: '26px 30px', textAlign: 'center' }}>
        <div>Say <Tex tex="r" size={56} /> is a root<br />of both</div>
        <div style={{ marginTop: 14 }}><Tex tex={QA} size={56} /></div>
        <div style={{ marginTop: 6 }}><Tex tex={QB} size={56} /></div>
        <div style={{ marginTop: 10 }}><Tex tex="x=r" size={56} color={V} /></div>
      </Card>
      <Eq x={X} y={150} start={wf(scene, 1, 'then')} tex={`${r2}+${tB}r+${tC}=0`} />
      <Eq x={X} y={240} start={wf(scene, 1, 'and r')} tex={`${r2}+${tC}r+${tB}=0`} />
      <div style={{ position: 'absolute', left: 600, top: 195, width: 70, height: 70, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, ...fadeUp(f, wf(scene, 2, 'subtract')) }}>{MINUS}</div>
      <Eq x={X} y={340} start={wf(scene, 3, 'b r')} tex={`${tB}r-${tC}r+${tC}-${tB}=0`} />
      <Eq x={X} y={430} start={wf(scene, 4, 'pull')} o={0.5} size={52} tex={`r(${tB}-${tC})-(${tB}-${tC})=0`} />
      <Eq x={X} y={520} start={wf(scene, 4, "it's")} size={76} tex={`(${tB}-${tC})(r-1)=0`} />
      <Stage>
        <g opacity={lineP} stroke={C.muted} strokeWidth={6} strokeLinecap="round" fill="none">
          <path d="M 930 625 L 830 690" />
          <path d="M 1120 625 L 1220 690" />
        </g>
      </Stage>
      <Box x={700} y={700} w={290} h={110} color={G} start={split} />
      <Eq x={760} y={715} start={split} size={64} tex={`${tB}=${tC}`} />
      <Box x={1080} y={700} w={290} h={110} color={V} start={wf(scene, 5, 'r equals')} />
      <Eq x={1137} y={715} start={wf(scene, 5, 'r equals')} size={64} tex="r=1" />
    </>
  );
};

const PL1 = mkPlane(-4, 4, -4, 4, 90, 160, 75);

const Case1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = PL1;
  const s2 = wf(scene, 1, 'same');
  const s4 = wf(scene, 1, 'but');
  const s6 = wf(scene, 2, 'b squared');
  const p2 = ease(f, s2, 30);
  const p4 = ease(f, s4, 30);
  const p6 = ease(f, s6, 30);
  const curves: { fn: (x: number) => number; col: string; p: number; o: number }[] = [
    { fn: (x) => x * x + 2 * x + 2, col: C.red, p: p2, o: 1 - 0.65 * ease(f, s4, 8) },
    { fn: (x) => x * x + 4 * x + 4, col: C.amber, p: p4, o: 1 - 0.65 * ease(f, s6, 8) },
    { fn: (x) => x * x - 2 * x - 2, col: G, p: p6, o: 1 },
  ];
  const cur = f >= s6 ? 2 : f >= s4 ? 1 : f >= s2 ? 0 : -1;
  const NX = 780;
  const unit = 22;
  const nlP = ease(f, wf(scene, 3, 'it works'), 14);
  const gp = ease(f, wf(scene, 3, 'works'), 30);
  const rp = ease(f, wf(scene, 3, 'or more'), 12);
  const px = (v: number) => NX + (v + 20) * unit;
  const l21 = wf(scene, 4, 'negative');
  const l17 = wf(scene, 4, 'four');
  return (
    <>
      <Stage>
        <PlaneBg pl={pl} id="c1clip">
          {curves.map((c, i) => <Curve key={i} pl={pl} fn={c.fn} color={c.col} w={8} p={c.p} o={c.o} />)}
          <Dot p={pl.m(-1, 1)} color={C.red} r={10} o={ease(f, s2 + 30, 8) * (1 - 0.65 * ease(f, s4, 8))} />
          <Dot p={pl.m(-2, 0)} color={C.amber} r={13} o={ease(f, s4 + 30, 8) * (1 - 0.65 * ease(f, s6, 8))} />
          <Dot p={pl.m(1, -3)} color={G} r={10} o={ease(f, s6 + 30, 8)} />
          <Dot p={pl.m(1 - Math.sqrt(3), 0)} color={G} r={13} o={ease(f, s6 + 30, 8)} />
          <Dot p={pl.m(1 + Math.sqrt(3), 0)} color={G} r={13} o={ease(f, s6 + 30, 8)} />
        </PlaneBg>
        <Lbl p={pl.m(-2.05, -1.1)} text="no real root" color={C.red} o={ease(f, s2 + 32, 10) * (1 - ease(f, s4, 8))} />
        <Lbl p={pl.m(-1.6, -1.1)} text="touches" color={C.amber} o={ease(f, s4 + 32, 10) * (1 - ease(f, s6, 8))} />
        <Lbl p={pl.m(1.05, -0.95)} text={`1±√3`} color={G} o={ease(f, s6 + 34, 10)} />
        <g opacity={nlP}>
          <NumLine x={NX} y={500} unit={unit} min={-20} max={20} greens={[[-20, 0], [4, 20]]} reds={[1, 2, 3]} labels={[-20, 0, 4, 20]} gp={gp} rp={rp} lp={nlP} />
        </g>
        <g opacity={ease(f, l21, 12)} stroke={G} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d={`M ${px(-20)} 610 L ${px(-20)} 624 L ${px(0)} 624 L ${px(0)} 610`} />
        </g>
        <g opacity={ease(f, l17, 12)} stroke={G} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d={`M ${px(4)} 610 L ${px(4)} 624 L ${px(20)} 624 L ${px(20)} 610`} />
        </g>
        <Lbl p={[px(-10), 670]} text="21 values" color={G} o={ease(f, wf(scene, 4, 'twenty one'), 12)} />
        <Lbl p={[px(12), 670]} text="17 values" color={G} o={ease(f, wf(scene, 4, 'seventeen'), 12)} />
      </Stage>
      {/* tag for the current curve */}
      {cur >= 0 && (
        <div style={{ position: 'absolute', left: 100, top: 170, background: curves[cur].col, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 48, fontWeight: 900, opacity: 0.95 }}>
          <Tex tex={`b=${['2', '4', '-2'][cur]}`} size={48} color="#fff" />
        </div>
      )}
      <Box x={760} y={140} w={300} h={100} color={G} start={wf(scene, 0, 'b equals')} />
      <Eq x={825} y={152} start={wf(scene, 0, 'b equals')} size={64} tex={`${tB}=${tC}`} />
      <Eq x={1110} y={150} start={wf(scene, 0, 'x squared')} size={64} tex={`x^2+${tB}x+${tB}`} />
      <Eq x={780} y={270} start={wf(scene, 2, 'b squared')} size={60} tex={`${tB}^2-4${tB}\\ge 0`} />
      <Eq x={1260} y={270} start={wf(scene, 3, 'b times')} size={60} tex={`${tB}(${tB}-4)\\ge 0`} />
      <Tag x={1000} y={375} color={V} start={wf(scene, 3, 'it works')} out={l21}>same signs, or zero</Tag>
      <Tag x={1110} y={385} color={C.red} start={wf(scene, 5, 'only')}>1, 2, 3 fail</Tag>
      <Eq x={780} y={730} start={wf(scene, 5, 'thirty eight')} size={84} color={G} tex="21+17=38" />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = wf(scene, 5, 'so');
  const body = 1 - ease(f, end, 12);
  const sameOut = wf(scene, 4, 'can');
  const brk = ease(f, wf(scene, 2, 'the same'), 12) * (1 - ease(f, sameOut, 10));
  const rows: { tex: string; start: number }[] = [
    { tex: `(${cl(G, '-20')},\\,${cl(V, '19')})`, start: wf(scene, 3, 'negative twenty') },
    { tex: `(${cl(G, '-19')},\\,${cl(V, '18')})`, start: wf(scene, 3, 'up') },
    { tex: `(${cl(G, '-18')},\\,${cl(V, '17')})`, start: wf(scene, 3, 'to') },
    { tex: '\\vdots', start: wf(scene, 3, 'nineteen', -8) },
    { tex: `(${cl(G, '18')},\\,${cl(V, '-19')})`, start: wf(scene, 3, 'nineteen') },
    { tex: `(${cl(G, '19')},\\,${cl(V, '-20')})`, start: wf(scene, 3, 'and') },
  ];
  const LX = 1230;
  const chime = lineEnd(scene, 5);
  return (
    <>
      <div style={{ opacity: body }}>
        <Eq x={100} y={150} start={wf(scene, 0, 'into')} tex={`1+${tB}+${tC}`} />
        <Tag x={400} y={155} color={V} start={wf(scene, 0, 'is one')} size={52}>x = 1</Tag>
        <Eq x={100} y={240} start={wf(scene, 1, 'one plus')} tex={`1+${tB}+${tC}=0`} />
        <Eq x={100} y={330} start={wf(scene, 1, 'so')} tex={`${tC}=-1-${tB}`} />
        <Eq x={100} y={430} start={wf(scene, 2, 'one plus')} tex={`1+${tC}+${tB}`} />
        <svg width={120} height={340} viewBox="0 0 120 340" style={{ position: 'absolute', left: 595, top: 150, opacity: brk }}>
          <path d="M 10 38 Q 60 38 60 90 L 60 160 L 95 178 L 60 196 L 60 266 Q 60 318 10 318" fill="none" stroke={V} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Tag x={715} y={290} color={V} start={wf(scene, 2, 'sum')} out={sameOut} size={48}>same sum</Tag>
        <Eq x={100} y={545} start={wf(scene, 4, 'b plus b')} tex={`${tB}+${tB}=-1`} />
        <Eq x={100} y={640} start={wf(scene, 4, 'no')} tex={`${tB}=-\\dfrac{1}{2}`} />
        <Tag x={480} y={670} color={C.red} start={wf(scene, 4, 'integer')} size={48}>not an integer</Tag>
        {/* the list of pairs */}
        <div style={{ position: 'absolute', left: LX, top: 135, ...fadeUp(f, wf(scene, 3, 'b')) }}>
          <Tex tex={`(${tB},\\,${tC})`} size={52} color={C.muted} />
        </div>
        {rows.map((r, i) => <Eq key={i} x={LX} y={200 + i * 70 + (i > 3 ? 18 : i === 3 ? -14 : 0)} start={r.start} tex={r.tex} size={52} />)}
        <Tag x={1590} y={290} color={V} start={wf(scene, 3, 'forty')} size={56}>40 pairs</Tag>
      </div>
      {/* the total */}
      <Eq x={420} y={210} start={wf(scene, 5, 'thirty eight')} size={150} tex="38+40" />
      <Eq x={1080} y={210} start={wf(scene, 5, 'seventy eight')} size={150} tex="=78" color={G} />
      <ChipRow x={425} y={520} start={wf(scene, 5, 'choice c')} green={chime} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={960} y={420} start={chime} seed={11} />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const PL2 = mkPlane(-4.5, 4, -5, 8, 90, 130, 52);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = PL2;
  const stepB = wf(scene, 3, 'meet');
  const stepC = wf(scene, 4, 'or');
  const A = f < stepB;
  const B = f >= stepB && f < stepC;
  const Cst = f >= stepC;
  const draw1 = ease(f, wf(scene, 0, 'draw'), 40);
  const draw2 = ease(f, wf(scene, 0, 'both'), 40);
  const dl = ease(f, wf(scene, 1, 'at x'), 12);
  const meet = ease(f, wf(scene, 1, 'they'), 10);
  const pul = f >= wf(scene, 3, 'on') && f < stepC ? 1 + 0.5 * Math.abs(Math.sin((f - wf(scene, 3, 'on')) * 0.22)) : 1;
  const dX = pl.m(1, 5);
  const d0 = pl.m(1, 0);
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
            </>
          )}
          {Cst && (
            <>
              <Curve pl={pl} fn={(x) => x * x - 2 * x - 2} color={G} w={12} p={ease(f, stepC + 6, 24)} />
              <Curve pl={pl} fn={(x) => x * x - 2 * x - 2} color={V} w={12} p={ease(f, stepC + 6, 24)} dash="16 16" />
              <Dot p={pl.m(1 - Math.sqrt(3), 0)} color={C.amber} r={13} o={ease(f, wf(scene, 4, 'reaches'), 8)} />
              <Dot p={pl.m(1 + Math.sqrt(3), 0)} color={C.amber} r={13} o={ease(f, wf(scene, 4, 'reaches'), 8)} />
            </>
          )}
          {!Cst && <line x1={pl.m(1, 0)[0]} y1={pl.py} x2={pl.m(1, 0)[0]} y2={pl.py + pl.h} stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" opacity={dl} />}
          {A && <Dot p={dX} color={C.red} r={14} o={meet} />}
          {B && <circle cx={d0[0]} cy={d0[1]} r={15 * pul} fill={C.red} stroke="#fff" strokeWidth={4} />}
        </PlaneBg>
      </Stage>
      {A && (
        <>
          <Eq x={620} y={150} start={wf(scene, 0, 'another')} tex={`${tB}=3,\\ ${tC}=1`} />
          <Eq x={620} y={240} start={wf(scene, 0, 'draw')} tex="y=x^2+3x+1" color={G} />
          <Eq x={620} y={330} start={wf(scene, 0, 'both')} tex="y=x^2+x+3" color={V} />
          <Eq x={620} y={450} start={wf(scene, 1, 'height')} tex={`1+${tB}+${tC}=5`} color={C.red} />
        </>
      )}
      {B && (
        <>
          <Eq x={620} y={150} start={stepB} tex={`${tB}=2,\\ ${tC}=-3`} />
          <Eq x={620} y={240} start={stepB} tex="y=(x+3)(x-1)" color={G} />
          <Eq x={620} y={330} start={stepB} tex="y=(x-1)(x-2)" color={V} />
          <Eq x={620} y={450} start={stepB} tex={`1+${tB}+${tC}=0`} color={C.red} />
        </>
      )}
      {!Cst && <Eq x={570} y={560} start={wf(scene, 2, 'the gap')} size={50} tex={`(x^2+${tB}x+${tC})-(x^2+${tC}x+${tB})=(${tB}-${tC})(x-1)`} />}
      {B && <Tag x={620} y={670} color={V} start={wf(scene, 3, 'case two')} size={52}>case two</Tag>}
      {Cst && (
        <>
          <Eq x={620} y={150} start={stepC} tex={`${tB}=${tC}=-2`} />
          <Eq x={620} y={240} start={stepC} tex="y=x^2-2x-2" color={G} />
          <Eq x={620} y={330} start={stepC} tex="y=x^2-2x-2" color={V} />
          <Tag x={620} y={560} color={G} start={wf(scene, 4, 'case one')} size={52}>same parabola: case one</Tag>
        </>
      )}
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

// the 41 x 41 grid of pairs (b right, c up)
const SP = 15;
const GP = (b: number, c: number): Pt => [560 + SP * b, 465 - SP * c];

const GridScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = wf(scene, 0, 'every');
  const d0 = wf(scene, 1, 'diagonal');
  const a0 = wf(scene, 2, 'line');
  const diagStart = (b: number) => d0 + 50 * ((b + 20) / 40);
  const antiStart = (b: number) => a0 + 50 * ((b + 20) / 39);
  const ringStart = (b: number) => wf(scene, 1, 'minus') + 12 * (b - 1);
  const crossAt = wf(scene, 3, 'cross');
  const in1 = wf(scene, 1, 'minus');
  const out1 = wf(scene, 3, 'the');
  const out2 = wf(scene, 4, 'subtracting');
  const insetC: Pt = [1250, 645];
  const R = 180;
  const S2 = 190;
  const S1 = 42;
  const ip = (b: number, c: number): Pt => [insetC[0] + (b + 0.5) * S2, insetC[1] - (c + 0.5) * S2];
  const ip1 = (b: number, c: number): Pt => [insetC[0] + (b - 1.5) * S1, insetC[1] - (c - 1.5) * S1];
  const inset1 = ease(f, in1, 14) * (1 - ease(f, out1, 10));
  const inset = ease(f, crossAt, 14) * (1 - ease(f, out2, 10));
  const cardsIn = wf(scene, 4, 'subtracting');
  const z1 = GP(2, 2);
  const z2 = GP(-0.5, -0.5);
  const small = range(8).map((i) => i - 2); // -2 .. 5
  return (
    <>
      <Stage>
        {/* every dot */}
        {range(41).flatMap((i) =>
          range(41).map((j) => {
            const b = i - 20;
            const c = j - 20;
            const [x, y] = GP(b, c);
            const o = ease(f, g0 + 40 * (j / 40), 8);
            return <circle key={`${i}-${j}`} cx={x} cy={y} r={4} fill={C.ink} opacity={0.3 * o} />;
          }),
        )}
        {/* b = c, green */}
        {range(41).map((i) => {
          const b = i - 20;
          const [x, y] = GP(b, b);
          const bad = b >= 1 && b <= 3;
          const o = ease(f, diagStart(b), 6);
          const r = bad ? ease(f, ringStart(b), 8) : 0;
          return (
            <g key={b}>
              <circle cx={x} cy={y} r={7} fill={G} opacity={o * (1 - r)} />
              {bad && r > 0 && <circle cx={x} cy={y} r={9} fill="none" stroke={C.red} strokeWidth={4} opacity={r} />}
            </g>
          );
        })}
        {/* b + c = -1, purple */}
        {range(40).map((i) => {
          const b = i - 20;
          const [x, y] = GP(b, -1 - b);
          return <circle key={b} cx={x} cy={y} r={7} fill={V} opacity={ease(f, antiStart(b), 6)} />;
        })}
        {/* axis labels and ticks */}
        <Lbl p={[935, 465]} text="b" color={G} size={52} o={ease(f, 6, 10)} />
        <Lbl p={[560, 118]} text="c" color={V} size={52} o={ease(f, 6, 10)} />
        <Lbl p={[260, 815]} text={`${MINUS}20`} size={48} o={ease(f, 6, 10)} />
        <Lbl p={[560, 815]} text="0" size={48} o={ease(f, 6, 10)} />
        <Lbl p={[860, 815]} text="20" size={48} o={ease(f, 6, 10)} />
        <Lbl p={[170, 765]} text={`${MINUS}20`} size={48} o={ease(f, 6, 10)} />
        <Lbl p={[170, 465]} text="0" size={48} o={ease(f, 6, 10)} />
        <Lbl p={[170, 165]} text="20" size={48} o={ease(f, 6, 10)} />
        {/* zoom ring and inset 1: the three failing dots */}
        <circle cx={z1[0]} cy={z1[1]} r={40} fill="none" stroke={C.amber} strokeWidth={6} opacity={inset1} />
        <g opacity={inset1}>
          <line x1={z1[0] + 40} y1={z1[1] + 20} x2={insetC[0] - R} y2={insetC[1] - 20} stroke={C.amber} strokeWidth={4} strokeDasharray="10 10" />
          <clipPath id="inset1clip"><circle cx={insetC[0]} cy={insetC[1]} r={R} /></clipPath>
          <circle cx={insetC[0]} cy={insetC[1]} r={R} fill={C.card} stroke={C.amber} strokeWidth={8} />
          <g clipPath="url(#inset1clip)">
            {small.flatMap((b) => small.map((c) => <circle key={`${b}${c}`} cx={ip1(b, c)[0]} cy={ip1(b, c)[1]} r={6} fill={C.ink} opacity={0.25} />))}
            {small.map((b) => {
              const bad = b >= 1 && b <= 3;
              const p = ip1(b, b);
              return bad ? <circle key={b} cx={p[0]} cy={p[1]} r={14} fill="none" stroke={C.red} strokeWidth={6} /> : <circle key={b} cx={p[0]} cy={p[1]} r={12} fill={G} />;
            })}
          </g>
        </g>
        {/* zoom ring and inset 2: the lines cross between dots */}
        <circle cx={z2[0]} cy={z2[1]} r={26} fill="none" stroke={C.amber} strokeWidth={7} opacity={ease(f, crossAt + 4, 10) * (1 - ease(f, out2, 10))} />
        <g opacity={inset}>
          <line x1={z2[0] + 26} y1={z2[1] - 4} x2={insetC[0] - R} y2={insetC[1] - 20} stroke={C.amber} strokeWidth={4} strokeDasharray="10 10" />
          <clipPath id="insetclip"><circle cx={insetC[0]} cy={insetC[1]} r={R} /></clipPath>
          <circle cx={insetC[0]} cy={insetC[1]} r={R} fill={C.card} stroke={C.amber} strokeWidth={8} />
          <g clipPath="url(#insetclip)">
            <line x1={ip(-2, -2)[0]} y1={ip(-2, -2)[1]} x2={ip(1, 1)[0]} y2={ip(1, 1)[1]} stroke={G} strokeWidth={9} />
            <line x1={ip(-2, 1)[0]} y1={ip(-2, 1)[1]} x2={ip(1, -2)[0]} y2={ip(1, -2)[1]} stroke={V} strokeWidth={9} />
            {[[-1, -1], [0, 0]].map(([b, c]) => <circle key={`g${b}`} cx={ip(b, c)[0]} cy={ip(b, c)[1]} r={16} fill={G} />)}
            {[[-1, 0], [0, -1]].map(([b, c]) => <circle key={`p${b}`} cx={ip(b, c)[0]} cy={ip(b, c)[1]} r={16} fill={V} />)}
            <circle cx={insetC[0]} cy={insetC[1]} r={10} fill="none" stroke={C.amber} strokeWidth={5} />
          </g>
        </g>
      </Stage>
      {/* counter */}
      <div style={{ position: 'absolute', left: 1000, top: 140, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, wf(scene, 1, 'thirty eight')) }}>
        <div style={{ background: G, color: '#fff', borderRadius: 22, padding: '0 34px', fontSize: 80, fontWeight: 900, lineHeight: 1.15 }}>38</div>
        <Tex tex={`${tB}=${tC}`} size={60} />
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 245, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, wf(scene, 2, 'forty')) }}>
        <div style={{ background: V, color: '#fff', borderRadius: 22, padding: '0 34px', fontSize: 80, fontWeight: 900, lineHeight: 1.15 }}>+40</div>
        <Tex tex={`${tB}+${tC}=-1`} size={60} />
      </div>
      <Eq x={1000} y={345} start={wf(scene, 3, 'seventy eight')} size={76} color={C.ink} tex="38+40=78" />
      <div style={{ opacity: inset, position: 'absolute', left: 1480, top: 585 }}>
        <Tex tex="\left(-\dfrac12,-\dfrac12\right)" size={52} />
      </div>
      <Card x={1000} y={480} w={820} start={cardsIn} style={{ fontSize: 54, fontWeight: 800, padding: '22px 40px' }}>Subtract: fastest</Card>
      <Card x={1000} y={640} w={820} start={wf(scene, 4, 'picture')} style={{ fontSize: 54, fontWeight: 800, padding: '22px 40px' }}>Picture: why <Tex tex="x=1" size={54} /></Card>
    </>
  );
};

/** A small 41 x 41 grid for the trap cards. `amber` = how visible the two amber rings (b = 0, b = 4) are. */
const MiniGrid: React.FC<{ x: number; y: number; diag: 'on' | 'grey'; anti: 'on' | 'grey' | 'off'; rings: number; amber?: number }> = ({ x, y, diag, anti, rings, amber = 0 }) => {
  const sp = 11;
  const P = (b: number, c: number): Pt => [x + 20 * sp + b * sp, y + 20 * sp - c * sp];
  return (
    <g>
      {range(41).flatMap((i) => range(41).map((j) => <circle key={`${i}-${j}`} cx={P(i - 20, j - 20)[0]} cy={P(i - 20, j - 20)[1]} r={2.2} fill={C.ink} opacity={0.28} />))}
      {range(41).map((i) => {
        const b = i - 20;
        const bad = b >= 1 && b <= 3;
        const p = P(b, b);
        return bad && rings > 0 ? (
          <g key={b}>
            <circle cx={p[0]} cy={p[1]} r={5.5} fill="none" stroke={C.red} strokeWidth={3} opacity={rings} />
            <circle cx={p[0]} cy={p[1]} r={4.5} fill={diag === 'on' ? G : C.muted} opacity={1 - rings} />
          </g>
        ) : (
          <g key={b}>
            <circle cx={p[0]} cy={p[1]} r={4.5} fill={diag === 'on' ? G : C.muted} opacity={diag === 'on' ? 1 : 0.5} />
            {(b === 0 || b === 4) && amber > 0 && <circle cx={p[0]} cy={p[1]} r={9} fill="none" stroke={C.amber} strokeWidth={3} opacity={amber} />}
          </g>
        );
      })}
      {anti !== 'off' &&
        range(40).map((i) => {
          const b = i - 20;
          const p = P(b, -1 - b);
          return <circle key={b} cx={p[0]} cy={p[1]} r={4.5} fill={anti === 'on' ? V : C.muted} opacity={anti === 'on' ? 1 : 0.5} />;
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
  const B0 = at(scene, 2, 0);
  const D0 = at(scene, 4, 0);
  const E0 = at(scene, 5, 0);
  const gridOn = (s: number, e: number) => win(f, s, e);
  const ringsB = ease(f, wf(scene, 2, 'seventy six'), 10);
  const amberB = ease(f, wf(scene, 3, 'b is zero'), 10);
  const ringsD = ease(f, wf(scene, 4, 'skips'), 10);
  const strike = (a: string, b: string) => `\\overset{${cl(G, a)}}{${cl(C.red, `\\cancel{${b}}`)}}`;
  return (
    <>
      <Header letter="A" value="40" s={A0} e={B0} />
      <Header letter="B" value="76" s={B0} e={D0} />
      <Header letter="D" value="81" s={D0} e={E0} />
      <Header letter="E" value="82" s={E0} />
      <Stage>
        <g opacity={gridOn(A0, B0)}>
          <MiniGrid x={100} y={250} diag="grey" anti="on" rings={0} />
        </g>
        <g opacity={gridOn(B0, D0)}>
          <MiniGrid x={100} y={250} diag="on" anti="on" rings={ringsB} amber={amberB} />
        </g>
        <g opacity={gridOn(D0, E0)}>
          <MiniGrid x={100} y={250} diag="on" anti="on" rings={ringsD} />
        </g>
        <g opacity={ease(f, E0, 8)}>
          <MiniGrid x={100} y={250} diag="on" anti="on" rings={0} />
        </g>
      </Stage>
      {/* A: 40 */}
      <div style={{ opacity: win(f, A0, B0) }}>
        <Eq x={620} y={260} start={A0 + 6} size={60} tex="\text{only } x=1" />
        <Tag x={620} y={390} color={C.red} start={wf(scene, 0, 'share')} size={64}>missed: 38</Tag>
        <Eq x={620} y={530} start={wf(scene, 1, 'b equals')} size={56} tex={`x^2+${tB}x+${tB}=x^2+${tB}x+${tB}`} />
        <Tag x={620} y={640} color={G} start={wf(scene, 1, 'identical')} size={56}>identical</Tag>
      </div>
      {/* B: 76 */}
      <div style={{ opacity: win(f, B0, D0) }}>
        <Eq x={620} y={260} start={wf(scene, 2, 'discriminant')} size={60} tex={`${tB}^2-4${tB}\\,{\\color{#ef4343}>}\\,0`} />
        <Eq x={620} y={350} start={wf(scene, 2, 'more')} size={60} tex="36+40=76" />
        <Eq x={620} y={470} start={wf(scene, 3, 'b is zero')} size={56} tex={`${tB}=0:\\ x^2=0,\\ x=0`} />
        <Eq x={620} y={560} start={wf(scene, 3, 'or four')} size={56} tex={`${tB}=4:\\ (x+2)^2=0,\\ x=-2`} />
        <Tag x={620} y={670} color={G} start={wf(scene, 3, 'one real root')} size={52}>one real root: shared</Tag>
      </div>
      {/* D: 81 */}
      <div style={{ opacity: win(f, D0, E0) }}>
        <Eq x={620} y={230} start={wf(scene, 4, 'forty one')} size={110} tex={f >= wf(scene, 4, 'skips') ? `${strike('38', '41')}+40=${strike('78', '81')}` : '\\overset{\\phantom{38}}{41}+40=\\overset{\\phantom{78}}{81}'} />
        <Tag x={620} y={520} color={C.red} start={wf(scene, 4, 'skips')} size={52}>no real root check</Tag>
      </div>
      {/* E: 82 */}
      <div style={{ opacity: ease(f, E0, 8) }}>
        {/* strikes every changed term, so the row never reads as a false equation */}
        <Eq x={620} y={230} start={wf(scene, 5, 'forty one')} size={110} tex={f >= wf(scene, 6, 'negative') ? `41+${strike('40', '41')}=${strike('81', '82')}` : '41+41=82'} />
        <Eq x={620} y={470} start={wf(scene, 6, 'twenty')} size={64} color={C.red} tex={`${tB}=20\\to ${tC}=-21`} />
        <Tag x={620} y={590} color={C.red} start={wf(scene, 6, 'out')} size={52}>out of range</Tag>
        <Text x={620} y={700} w={1240} size={48} weight={700} color={C.muted} style={fadeUp(f, wf(scene, 6, 'negative'))}>
          The first 41 also needs the real root check: 38.
        </Text>
      </div>
    </>
  );
};

const VariantCard = (scene: Scene, f: number) => (
  <>
    <Card x={100} y={170} w={1720} start={0} style={{ fontSize: 56 }}>
      <Mark on={wf(scene, 0, 'x squared')}>
        <Tex tex={VQA} size={62} />
      </Mark>{' '}
      and{' '}
      <Mark on={wf(scene, 0, 'and x')}>
        <Tex tex={VQB} size={62} />
      </Mark>
      , with integers <span style={{ whiteSpace: 'nowrap' }}><Mark on={wf(scene, 1, 'integers')}><Tex tex={VRANGE} size={62} /></Mark></span>. How many <Mark on={wf(scene, 1, 'how many')}>ordered pairs</Mark> share a real root?
    </Card>
    <div style={{ opacity: 0 }}>{f}</div>
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return VariantCard(scene, f);
};

const PAIRS: [number, number][] = range(12).map((i) => [i - 5, 6 - i]);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const caseOne = 1 - ease(f, wf(scene, 3, 'case'), 12);
  const chime = lineEnd(scene, 4);
  const unit = 100;
  const NX = 500;
  const nlP = ease(f, wf(scene, 2, 'so'), 14);
  const gp = ease(f, wf(scene, 2, 'zero'), 30);
  const rp = ease(f, wf(scene, 2, 'negative four'), 12);
  return (
    <>
      <div style={{ opacity: caseOne }}>
        <Eq x={100} y={140} start={wf(scene, 0, 'subtract')} o={0.5} size={52} tex={`${tB}x-${tC}x-${tC}+${tB}=0`} />
        <Eq x={100} y={225} start={wf(scene, 0, 'times')} tex={`(${tB}-${tC})(x+1)=0`} />
        <Eq x={100} y={330} start={wf(scene, 1, 'b equals')} tex={`x^2+${tB}x-${tB}=0`} />
        <Eq x={100} y={425} start={wf(scene, 1, 'b squared')} tex={`${tB}^2+4${tB}\\ge 0`} />
        <Stage>
          <g opacity={nlP}>
            <NumLine x={NX} y={640} unit={unit} min={-6} max={6} greens={[[-6, -4], [0, 6]]} reds={[-3, -2, -1]} labels={[-6, -4, 0, 6]} gp={gp} rp={rp} lp={nlP} />
          </g>
          <Lbl p={[NX + 9 * unit, 560]} text="7" color={G} size={72} o={ease(f, wf(scene, 2, 'seven'), 10)} />
          <Lbl p={[NX + 1 * unit, 560]} text="3" color={G} size={72} o={ease(f, wf(scene, 2, 'three'), 10)} />
        </Stage>
        <Eq x={1100} y={140} start={wf(scene, 2, 'ten')} size={84} color={G} tex="7+3=10" />
      </div>
      <Tag x={1460} y={140} color={G} start={wf(scene, 3, 'case')} size={48}>case one: 10</Tag>
      <Eq x={100} y={150} start={wf(scene, 3, 'one minus')} size={56} tex={`1-${tB}-${tC}=0\\Rightarrow ${tB}+${tC}=1`} />
      <div style={{ position: 'absolute', left: 100, top: 260 }}>
        {PAIRS.map(([b, c], i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          return (
            <div key={i} style={{ position: 'absolute', left: col * 310, top: row * 100, whiteSpace: 'nowrap', background: C.card, borderRadius: 20, padding: '4px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, wf(scene, 4, 'b goes') + 4 * i, 8) }}>
              <Tex tex={`(${cl(G, String(b))},\\,${cl(V, String(c))})`} size={52} />
            </div>
          );
        })}
      </div>
      <Tag x={1400} y={285} color={V} start={wf(scene, 4, 'twelve')} size={64}>12 pairs</Tag>
      <Eq x={1400} y={400} start={wf(scene, 4, 'none')} size={60} tex={`${tB}+${tB}=1`} />
      <Tag x={1400} y={500} color={G} start={wf(scene, 4, 'in case one')} size={48}>no overlap</Tag>
      <Eq x={420} y={640} start={wf(scene, 4, 'ten plus')} size={110} color={G} tex="10+12\phantom{=22}" />
      <Eq x={420} y={640} start={wf(scene, 4, 'twenty two')} size={110} color={G} tex="\phantom{10+12}=22" />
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
      <Card x={160} y={190} w={1600} start={wf(scene, 0, 'key')} style={{ textAlign: 'center', fontSize: 66, fontWeight: 900, color: V, padding: '40px 50px' }}>
        Shared root? Subtract the equations.
      </Card>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', ...fadeUp(f, wf(scene, 1, 'squares')) }}>
        <Tex tex={`(${tB}-${tC})(r-1)=0`} size={84} />
      </div>
      <Card x={160} y={560} w={1600} start={wf(scene, 2, 'then')} style={{ textAlign: 'center', fontSize: 60, fontWeight: 800, padding: '30px 50px' }}>
        Then check: are they the same?
      </Card>
      <SignOff start={wf(scene, 2, 'keep')} text="Keep that pencil moving!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the two quadratics, the swap arrow and two plain parabolas; no answer.
const TP = mkPlane(-5.5, 5.5, -1.8, 5.5, 0, 0, 60);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Switch b', <span key="c">and <span style={{ color: C.red }}>c</span></span>]}>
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
          <Curve pl={TP} fn={(x) => x * x + 3 * x + 1} color={G} w={11} />
          <Curve pl={TP} fn={(x) => x * x + x + 3} color={V} w={11} />
        </PlaneBg>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
