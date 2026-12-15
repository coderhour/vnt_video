import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-roller-coaster-cubic';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
type M = (x: number, y: number) => Pt;
const GREEN = C.primary; // "middle" heights
const PUR = C.violet; // the special value 4
const RED = C.red;
const AMB = C.amber;
const SLATE = '#4b5568';
const GHOST = '#b8bfcc';

// ---------- the function: SAME formula as verify.py ----------
const F = (x: number) => x * (x - 3) ** 2;
const XL = -0.4, XR = 4.4, YB = -0.8, YT = 5.2;
const mk = (ox: number, oy: number, sx: number, sy: number): M => (x, y) => [ox + x * sx, oy - y * sy];
const bis = (h: number, a: number, b: number) => {
  let lo = a, hi = b;
  const s = Math.sign(F(a) - h) || 1;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(F(mid) - h) === s) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
};
/** x-values where F(x) = h for 0 < h < 4: one in (0,1), one in (1,3), one in (3,4). */
const roots3 = (h: number): number[] => [bis(h, 0, 1), bis(h, 1, 3), bis(h, 3, 4)];

const GA = mk(360, 766, 300, 130); // full-size graph
const GS = mk(226, 670, 190, 100); // graph with a right panel
const PANEL = 1130;

// ---------- drawing helpers ----------
const pathD = (m: M, a: number, b: number, n = 140) =>
  'M ' + range(n + 1).map((i) => { const x = a + ((b - a) * i) / n; return m(x, F(x)).join(' '); }).join(' L ');

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 40, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = GREEN, r = 15, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;

const Ring: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = RED, o = 1, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const HLine: React.FC<{ m: M; y: number; color?: string; o?: number; w?: number; dash?: boolean }> = ({ m, y, color = RED, o = 1, w = 5, dash = true }) =>
  o <= 0 ? null : <line x1={m(XL, y)[0]} y1={m(XL, y)[1]} x2={m(XR, y)[0]} y2={m(XR, y)[1]} stroke={color} strokeWidth={w} strokeDasharray={dash ? '16 12' : undefined} opacity={o} />;

/** Graph of f styled as a roller-coaster track. `draw` = how much of x in [0,4] is drawn; `tails` = opacity of the grey parts outside it. */
const Plot: React.FC<{ m: M; id: string; draw?: number; tails?: number; track?: number; ticks?: boolean; children?: React.ReactNode }> = ({ m, id, draw = 1, tails = 0.55, track = 11, ticks = true, children }) => {
  const [x0, y0] = m(XL, YT);
  const [x1, y1] = m(XR, YB);
  const lab = Math.max(30, Math.min(40, Math.abs(m(1, 0)[0] - m(0, 0)[0]) / 5));
  return (
    <g>
      <clipPath id={id}><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} /></clipPath>
      <line x1={m(XL, 0)[0]} y1={m(XL, 0)[1]} x2={m(XR, 0)[0]} y2={m(XR, 0)[1]} stroke={GHOST} strokeWidth={3} />
      <line x1={m(0, YB)[0]} y1={m(0, YB)[1]} x2={m(0, YT)[0]} y2={m(0, YT)[1]} stroke={GHOST} strokeWidth={3} />
      {ticks && (
        <>
          {[1, 3, 4].map((v) => <Lbl key={v} p={[m(v, 0)[0], m(0, 0)[1] + lab * 1.35]} text={String(v)} size={lab} color={C.muted} />)}
          {[4].map((v) => <Lbl key={v} p={[m(0, v)[0] - lab * 0.85, m(0, v)[1]]} text={String(v)} size={lab} color={C.muted} />)}
          <Lbl p={[m(0, 0)[0] - lab * 0.85, m(0, 0)[1] + lab * 0.3]} text="0" size={lab} color={C.muted} />
        </>
      )}
      <g clipPath={`url(#${id})`}>
        {tails > 0 && (
          <>
            <path d={pathD(m, XL, 0, 40)} fill="none" stroke={GHOST} strokeWidth={track} strokeLinecap="round" opacity={tails} />
            <path d={pathD(m, 4, XR, 40)} fill="none" stroke={GHOST} strokeWidth={track} strokeLinecap="round" opacity={tails} />
          </>
        )}
        {draw > 0 && (
          <>
            <path d={pathD(m, 0, 4 * draw)} fill="none" stroke={SLATE} strokeWidth={track} strokeLinecap="round" strokeLinejoin="round" />
            <path d={pathD(m, 0, 4 * draw)} fill="none" stroke="#fff" strokeWidth={Math.max(2, track / 4)} strokeDasharray="3 16" opacity={0.7} />
          </>
        )}
      </g>
      {children}
    </g>
  );
};

/** The roller-coaster cart, riding the track at x. */
const Cart: React.FC<{ m: M; x: number; o?: number }> = ({ m, x, o = 1 }) => {
  const [px, py] = m(x, F(x));
  const [sx, sy] = [m(1, 0)[0] - m(0, 0)[0], m(0, 0)[1] - m(0, 1)[1]];
  const ang = (Math.atan2(-3 * (x - 3) * (x - 1) * sy, sx) * 180) / Math.PI;
  return (
    <g transform={`translate(${px} ${py}) rotate(${ang})`} opacity={o}>
      <rect x={-30} y={-40} width={60} height={30} rx={9} fill={AMB} stroke="#fff" strokeWidth={4} />
      <circle cx={-16} cy={-8} r={9} fill={SLATE} stroke="#fff" strokeWidth={3} />
      <circle cx={16} cy={-8} r={9} fill={SLATE} stroke="#fff" strokeWidth={3} />
    </g>
  );
};

/** A maths line on a right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const CHOICES = ['14', '27', '40', '41', '81'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiStart?: number }> = ({ x, y, start, hi, hiStart = 0 }) => {
  const f = useCurrentFrame();
  const h = hi === undefined ? 0 : ease(f, hiStart, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = i === hi ? h : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on > 0.5 ? C.green : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.55, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const FFFF = 'f(f(f(f(x))))';

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = GA;
  const a0 = at(scene, 0, 0.1);
  const a1 = at(scene, 0, 0.93);
  const L = a1 - a0;
  const cx = interpolate(f, [a0, a0 + L * 0.3, a0 + L * 0.63, a1], [0, 1, 3, 4], clamp);
  const peak = interpolate(cx, [0.95, 1.05], [0, 1], clamp);
  const valley = interpolate(cx, [2.95, 3.05], [0, 1], clamp);
  const end = interpolate(cx, [3.95, 4], [0, 1], clamp);
  const lit = (k: number) => (f >= at(scene, 1, 0.1 + k * 0.2) ? '#7b61ff' : '#333333');
  const tex = `\\textcolor{${lit(0)}}{f}(\\textcolor{${lit(1)}}{f}(\\textcolor{${lit(2)}}{f}(\\textcolor{${lit(3)}}{f}(x))))=4`;
  return (
    <>
      <Stage>
        <Plot m={m} id="intro-clip" track={16} tails={0.55}>
          <HLine m={m} y={4} o={peak * 0.7} color={AMB} />
          <HLine m={m} y={0} o={valley * 0.7} color={AMB} />
          <Dot p={m(1, 4)} color={AMB} o={peak} r={13} />
          <Dot p={m(3, 0)} color={AMB} o={valley} r={13} />
          <Dot p={m(4, 4)} color={AMB} o={end} r={13} />
          <Cart m={m} x={cx} />
        </Plot>
      </Stage>
      <div style={{ position: 'absolute', left: 800, top: 105, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.02)) }}>
        <Tex tex={tex} size={70} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(1198, 472, 120, 62);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1000, background: C.card, borderRadius: 32, padding: '36px 52px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div style={{ ...fadeUp(f, 4), fontSize: 48, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 22 }}>
          Let <Tex tex="f(x)=x(x-3)^2" size={58} />
        </div>
        <div style={{ ...fadeUp(f, 12), fontSize: 48, fontWeight: 600, lineHeight: 1.5, marginTop: 18 }}>
          How many <Mark on={at(scene, 1, 0.3)}>real numbers x</Mark> satisfy <Tex tex={`${FFFF}=4`} size={58} />?
        </div>
      </div>
      <ChoiceRow x={100} y={580} start={(i) => 20 + i * 4} />
      <Stage>
        <Plot m={m} id="q-clip" track={8} ticks={false} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(1198, 500, 120, 62);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '40px 52px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 600, lineHeight: 1.7 }}>
        <div>
          <Mark on={at(scene, 1, 0.25)}><Tex tex={`${FFFF}=4`} size={64} /></Mark>
        </div>
        <div style={{ ...fadeUp(f, at(scene, 2, 0.0)), marginTop: 10 }}>
          <Mark on={at(scene, 2, 0.35)}>How many real numbers x</Mark>?
        </div>
      </div>
      <div style={{ position: 'absolute', left: 130, top: 590, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 56, color: PUR }}>Vantee</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: C.muted }}>your math tutor</div>
      </div>
      <Stage>
        <Plot m={m} id="a-clip" track={8} ticks={false} />
      </Stage>
    </>
  );
};

const makePause = (prompt: React.ReactNode, id: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(220, 725, 150, 72);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1000, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4) }}>{prompt}</div>
      <Stage>
        <Plot m={m} id={id} track={9} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1480} y={520} tick={TICK} />
    </>
  );
};

const Try1 = makePause(
  <>
    <Tex tex="f(x)=x(x-3)^2" size={58} />
    <div style={{ marginTop: 6 }}>
      <Tex tex={`${FFFF}=4`} size={58} /> <span style={{ color: C.muted }}>how many x?</span>
    </div>
  </>,
  'try1-clip',
);

const Try2 = makePause(
  <>
    <Tex tex="f(x)=x(x-3)^2" size={58} />
    <div style={{ marginTop: 6 }}>
      <Tex tex="f(f(f(x)))=0" size={58} /> <span style={{ color: C.muted }}>how many x?</span>
    </div>
  </>,
  'try2-clip',
);

const SolGraph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = GS;
  const t0 = at(scene, 1, 0.55);
  const t1 = at(scene, 1, 0.8);
  const t2 = at(scene, 2, 0.25);
  const t3 = at(scene, 2, 0.8);
  const draw = ease(f, at(scene, 3, 0.1), 50);
  const lab = ease(f, at(scene, 3, 0.5), 12);
  const tails = ease(f, at(scene, 4, 0.25), 16) * 0.8;
  return (
    <>
      <Stage>
        <Plot m={m} id="g-clip" draw={draw} tails={tails} track={11}>
          <Dot p={m(0, 0)} color={PUR} o={ease(f, t0 - 12, 8)} />
          <Dot p={m(1, 4)} color={PUR} o={ease(f, t1, 8)} />
          <Dot p={m(3, 0)} color={PUR} o={ease(f, t2, 8)} />
          <Dot p={m(4, 4)} color={PUR} o={ease(f, t3, 8)} />
          <Lbl p={[m(1, 4)[0] + 20, m(1, 4)[1] - 48]} text="peak 4" color={RED} o={lab} size={48} />
          <Lbl p={[m(3, 1.35)[0], m(3, 1.35)[1]]} text="valley 0" color={GREEN} o={lab} size={48} />
          <Lbl p={[m(-0.2, 0)[0] - 4, m(0, -0.55)[1]]} text="< 0" color={C.muted} o={tails} size={40} />
          <Lbl p={[m(4.3, 4.6)[0], m(4.3, 4.6)[1] - 4]} text="> 4" color={C.muted} o={tails} size={40} />
        </Plot>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.12)} tex="f(0)=0" />
      <Eq y={235} start={at(scene, 1, 0.5)} tex="f(1)=1\cdot(-2)^2=4" />
      <Eq y={320} start={at(scene, 2, 0.1)} tex="f(3)=3\cdot0^2=0" />
      <Eq y={405} start={at(scene, 2, 0.55)} tex="f(4)=4\cdot1^2=4" />
      <Pill x={PANEL} y={540} color={RED} style={{ ...fadeUp(f, at(scene, 3, 0.45)), fontSize: 48 }}>peak 4 at x = 1</Pill>
      <Pill x={PANEL} y={625} color={GREEN} style={{ ...fadeUp(f, at(scene, 3, 0.75)), fontSize: 48 }}>valley 0 at x = 3</Pill>
    </>
  );
};

const SolLevels: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = GS;
  const s1 = at(scene, 1);
  const s3 = at(scene, 3);
  const s5 = at(scene, 5);
  // the line's height over time
  let h = 2.6;
  if (f >= s1 && f < s3) {
    h = interpolate(f, [s1, s1 + 40, s1 + 105, at(scene, 2)], [2.6, 3.7, 0.3, 1], clamp);
  } else if (f >= at(scene, 2) && f < s3) h = 1;
  else if (f >= s3 && f < s5) h = interpolate(f, [s3 + 20, s3 + 70], [1, 4], clamp);
  else if (f >= s5) h = interpolate(f, [s5 + 5, s5 + 70], [4, 0], clamp);
  const atFour = f >= s3 + 70 && f < s5 + 5;
  const atZero = f >= s5 + 70;
  const showDots = f >= at(scene, 0, 0.5);
  const lineO = ease(f, at(scene, 0, 0.1), 12);
  const middle = !atFour && !atZero;
  const rs = roots3(Math.min(3.9999, Math.max(0.0001, h)));
  const strip = ease(f, at(scene, 2, 0.1), 14) * (1 - ease(f, s3 + 20, 12));
  const touch = ease(f, s3 + 70, 8) * (1 - ease(f, s5 + 5, 8));
  const touch0 = ease(f, s5 + 70, 8);
  const count = f < at(scene, 1, 0.5) ? 0 : 1;
  return (
    <>
      <Stage>
        <rect x={m(0, YT)[0]} y={m(0, YT)[1]} width={m(4, 0)[0] - m(0, 0)[0]} height={m(0, YB)[1] - m(0, YT)[1]} fill={GREEN} opacity={0.1 * strip} />
        <Plot m={m} id="l-clip" track={11}>
          <HLine m={m} y={h} o={lineO} />
          {showDots && middle && rs.map((x, i) => <Dot key={i} p={m(x, h)} color={GREEN} />)}
          {showDots && middle && rs.map((x, i) => <circle key={`f${i}`} cx={m(x, 0)[0]} cy={m(x, 0)[1]} r={9} fill={GREEN} opacity={strip} />)}
          <Dot p={m(1, 4)} color={GREEN} o={atFour ? 1 : 0} />
          <Dot p={m(4, 4)} color={GREEN} o={atFour ? 1 : 0} />
          <Ring p={m(1, 4)} o={touch} />
          <Lbl p={[m(1, 4)[0] + 8, m(1, 4)[1] - 62]} text="touch" color={RED} o={touch} size={38} />
          <Dot p={m(0, 0)} color={GREEN} o={atZero ? 1 : 0} />
          <Dot p={m(3, 0)} color={GREEN} o={atZero ? 1 : 0} />
          <Ring p={m(3, 0)} o={touch0} />
          <Lbl p={[m(3, 0)[0] + 8, m(3, 0)[1] + 66]} text="touch" color={RED} o={touch0} size={38} />
        </Plot>
      </Stage>
      <Text x={PANEL} y={150} w={760} size={52} weight={900} color={GREEN} style={{ opacity: ease(f, at(scene, 1, 0.5), 10) * (1 - ease(f, s3 + 20, 10)) }}>
        {count ? '3 crossings' : ''}
      </Text>
      <Text x={PANEL} y={235} w={760} size={44} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.2))}>
        all inside <Tex tex="0<x<4" size={48} />
      </Text>
      <Eq y={380} start={at(scene, 4, 0.5)} size={52} tex={'f(x)=4\\;\\to\\;x=1,\\ 4\\ \\ (\\textcolor{#ef4343}{2})'} />
      <Eq y={480} start={at(scene, 5, 0.6)} size={52} tex={'f(x)=0\\;\\to\\;x=0,\\ 3\\ \\ (\\textcolor{#ef4343}{2})'} />
      <div style={{ position: 'absolute', left: PANEL, top: 600, background: C.card, borderRadius: 24, padding: '18px 34px', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', fontSize: 42, fontWeight: 800, lineHeight: 1.45, ...fadeUp(f, at(scene, 5, 0.85)) }}>
        <div><span style={{ color: GREEN }}>middle height</span> → 3</div>
        <div><span style={{ color: RED }}>height 4</span> → 2</div>
        <div><span style={{ color: RED }}>height 0</span> → 2</div>
      </div>
    </>
  );
};

const Node: React.FC<{ p: Pt; label?: string; color: string; o: number; r?: number }> = ({ p, label, color, o, r = 40 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={5} />
      {label && <text x={p[0]} y={p[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="middle">{label}</text>}
    </g>
  );
const Edge: React.FC<{ a: Pt; b: Pt; o: number; r?: number }> = ({ a, b, o, r = 40 }) => {
  if (o <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  return <line x1={a[0] + u[0] * r} y1={a[1] + u[1] * r} x2={a[0] + (b[0] - a[0] - u[0] * r) * o} y2={a[1] + (b[1] - a[1] - u[1] * r) * o} stroke={GHOST} strokeWidth={6} strokeLinecap="round" />;
};

const SolBack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ms = mk(130, 460, 100, 50);
  const tree = 1 - ease(f, at(scene, 5, 0.0), 14);
  const T = (i: number, t = 0, d = 12) => ease(f, at(scene, i, t), d) * tree;
  const root: Pt = [1020, 190];
  const a1: Pt = [830, 360], b1: Pt = [1215, 360];
  const l2a: Pt[] = [[700, 540], [830, 540], [960, 540]];
  const l2b1: Pt = [1150, 540], l2b2: Pt = [1280, 540];
  const hh = f < at(scene, 3) ? 4 : f < at(scene, 4, 0.0) ? 1 : 4;
  const counter = (txt: string, y: number, start: number, color: string) => (
    <Text x={1500} y={y} w={420} size={48} weight={900} color={color} style={fadeUp(f, start)}>{txt}</Text>
  );
  return (
    <>
      <Stage>
        <Plot m={ms} id="b-clip" track={7} ticks={false}>
          <HLine m={ms} y={hh} o={ease(f, at(scene, 1, 0.4), 10)} w={4} />
        </Plot>
        <g>
          <Edge a={root} b={a1} o={T(1, 0.35, 14)} />
          <Edge a={root} b={b1} o={T(1, 0.35, 14)} />
          <Edge a={a1} b={l2a[0]} o={T(3, 0.4, 14)} />
          <Edge a={a1} b={l2a[1]} o={T(3, 0.4, 14)} />
          <Edge a={a1} b={l2a[2]} o={T(3, 0.4, 14)} />
          <Edge a={b1} b={l2b1} o={T(4, 0.1, 14)} />
          <Edge a={b1} b={l2b2} o={T(4, 0.1, 14)} />
          <Node p={root} label="4" color={PUR} o={T(1, 0.05)} />
          <Node p={a1} label="1" color={GREEN} o={T(1, 0.45)} />
          <Node p={b1} label="4" color={PUR} o={T(1, 0.45)} />
          {l2a.map((p, i) => <Node key={i} p={p} color={GREEN} o={T(3, 0.5 + i * 0.08)} />)}
          <Node p={l2b1} label="1" color={GREEN} o={T(4, 0.2)} />
          <Node p={l2b2} label="4" color={PUR} o={T(4, 0.25)} />
        </g>
        <Dot p={[150, 650]} color={GREEN} r={20} />
        <Dot p={[150, 715]} color={PUR} r={20} />
      </Stage>
      <Text x={190} y={622} w={480} size={38} weight={800} color={GREEN} style={{}}>middle height: 3 ways</Text>
      <Text x={190} y={687} w={480} size={38} weight={800} color={PUR} style={{}}>the value 4: 2 ways</Text>
      <Text x={130} y={112} w={700} size={50} weight={900} color={C.ink} style={{ ...fadeUp(f, at(scene, 0, 0.1)), opacity: ease(f, at(scene, 0, 0.1), 12) * tree }}>
        Work backwards
      </Text>
      {counter('Layer 1: 2 values', 190, at(scene, 2, 0.3), C.ink)}
      {counter('Layer 2: 3 + 2 = 5', 260, at(scene, 4, 0.55), C.ink)}
      {counter('Layer 3: 14', 330, at(scene, 6, 0.6), C.ink)}
      {counter('Layer 4: 41', 400, at(scene, 8, 0.55), GREEN)}
      <Eq x={680} y={220} start={at(scene, 5, 0.3)} size={56} tex={'\\textcolor{#0cc281}{4\\ \\text{middle}}\\times3=12'} />
      <Eq x={680} y={320} start={at(scene, 6, 0.25)} size={56} tex={'+\\ \\textcolor{#7b61ff}{2}\\ \\text{(from the 4)}\\ \\to\\ 14'} />
      <Eq x={680} y={470} start={at(scene, 7, 0.25)} size={56} tex={'\\textcolor{#0cc281}{13\\ \\text{middle}}\\times3=39'} />
      <Eq x={680} y={570} start={at(scene, 8, 0.3)} size={56} tex={'+\\ \\textcolor{#7b61ff}{2}\\ \\text{(from the 4)}\\ \\to\\ \\textcolor{#21c45d}{41}'} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [330, 750, 1170, 1590];
  const vals = ['2', '5', '14', '41'];
  const t = [0.02, 0.3, 0.55, 0.8];
  return (
    <>
      <Stage>
        {xs.map((x, i) => (
          <g key={i} opacity={ease(f, at(scene, 0, t[i]), 10)}>
            <circle cx={x} cy={290} r={92} fill={C.card} stroke={i === 3 ? PUR : GHOST} strokeWidth={8} />
            <text x={x} y={296} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={88} textAnchor="middle" dominantBaseline="middle">{vals[i]}</text>
            <Lbl p={[x, 430]} text={`layer ${i + 1}`} color={C.muted} size={38} />
          </g>
        ))}
        {xs.slice(0, 3).map((x, i) => (
          <g key={i} opacity={ease(f, at(scene, 0, t[i + 1] - 0.08), 10)} stroke={SLATE} strokeWidth={7} strokeLinecap="round" fill="none">
            <line x1={x + 110} y1={290} x2={xs[i + 1] - 125} y2={290} />
            <path d={`M ${xs[i + 1] - 150} 268 L ${xs[i + 1] - 118} 290 L ${xs[i + 1] - 150} 312`} />
          </g>
        ))}
      </Stage>
      {xs.slice(0, 3).map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x + 118, top: 188, width: xs[i + 1] - x - 236, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, t[i + 1] - 0.08)) }}>
          <Tex tex="\times3-1" size={48} />
        </div>
      ))}
      <ChoiceRow x={200} y={560} start={() => at(scene, 1, 0.05)} hi={3} hiStart={at(scene, 1, 0.82)} />
      <Answer x={1640} y={700} value="D" chime={CHIME} start={at(scene, 1, 1)} />
    </>
  );
};

const PathStrip: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const labels = ['x', 'f(x)', 'f(f(x))', 'f(f(f(x)))', 'f(f(f(f(x))))'];
  const w = [100, 190, 270, 360, 450];
  const gap = 70;
  const total = w.reduce((a, b) => a + b, 0) + gap * 4;
  let x0 = 140;
  const boxes = w.map((ww, i) => {
    const b = { x: x0, w: ww };
    x0 += ww + gap;
    return b;
  });
  void total;
  const hop = (i: number) => at(scene, 0, 0.1 + i * 0.17);
  const dotX = interpolate(f, boxes.map((_, i) => hop(i)), boxes.map((b) => b.x + b.w / 2), clamp);
  return (
    <>
      {boxes.map((b, i) => {
        const lit = ease(f, hop(i), 8);
        return (
          <div key={i} style={{ position: 'absolute', left: b.x, top: 150, width: b.w, height: 96, borderRadius: 20, background: C.card, border: `5px solid ${lit > 0.5 ? PUR : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.07)', opacity: ease(f, 0, 12) }}>
            <Tex tex={labels[i]} size={44} />
          </div>
        );
      })}
      <Stage>
        {boxes.slice(0, 4).map((b, i) => (
          <g key={i} opacity={ease(f, 4, 10)} stroke={SLATE} strokeWidth={6} strokeLinecap="round" fill="none">
            <line x1={b.x + b.w + 10} y1={198} x2={b.x + b.w + gap - 12} y2={198} />
            <path d={`M ${b.x + b.w + gap - 30} 182 L ${b.x + b.w + gap - 10} 198 L ${b.x + b.w + gap - 30} 214`} />
          </g>
        ))}
        <circle cx={dotX} cy={134} r={16} fill={AMB} stroke="#fff" strokeWidth={4} opacity={ease(f, at(scene, 0, 0.05), 8) * (1 - ease(f, at(scene, 1, 0.3), 10))} />
      </Stage>
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lead = 1 - ease(f, at(scene, 4, 0.0), 12);
  const mi = mk(1230, 610, 110, 50);
  const ins1 = ease(f, at(scene, 3, 0.2), 12) * (1 - ease(f, at(scene, 8, 0.0), 10));
  const ins2 = ease(f, at(scene, 8, 0.15), 12);
  const rs = roots3(1);
  const rows = [
    { tex: 'x=1', n: '1', at: [4, 0.15] },
    { tex: 'f(x)=1', n: '3', at: [5, 0.15] },
    { tex: 'f(f(x))=1', n: '9', at: [6, 0.2] },
    { tex: 'f(f(f(x)))=1', n: '27', at: [7, 0.2] },
  ];
  const Circle: React.FC<{ y: number; n: string; color: string; start: number }> = ({ y, n, color, start }) => (
    <div style={{ position: 'absolute', left: 930, top: y - 6, width: 84, height: 84, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, ...fadeUp(f, start) }}>{n}</div>
  );
  return (
    <>
      <PathStrip scene={scene} />
      <div style={{ opacity: lead }}>
        <div style={{ position: 'absolute', left: 140, top: 300, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, at(scene, 1, 0.25)) }}>
          <svg width={130} height={124} viewBox="0 0 130 124">
            <circle cx={65} cy={60} r={36} fill={PUR} />
            <text x={65} y={63} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="middle">4</text>
            <path d="M 91 15 A 52 52 0 1 1 56 9" fill="none" stroke={PUR} strokeWidth={8} strokeLinecap="round" />
            <path d="M 43.8 20.1 L 56 8.8 L 40.6 2.3" fill="none" stroke={PUR} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <Tex tex="f(4)=4" size={60} />
        </div>
        <div style={{ position: 'absolute', left: 140, top: 430, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.35)) }}>
          <Mark on={at(scene, 2, 0.5)}>FIRST</Mark> time the value is 4
        </div>
        <div style={{ position: 'absolute', left: 140, top: 540, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.35)) }}>
          <Tex tex="1\ \to\ 4" size={90} color={PUR} />
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>the only way in</span>
        </div>
      </div>
      {/* table */}
      <div style={{ position: 'absolute', left: 140, top: 285, fontSize: 38, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 4, 0.0)) }}>
        first hit <span style={{ position: 'absolute', left: 240 }}>when</span><span style={{ position: 'absolute', left: 740 }}>how many x</span>
      </div>
      {rows.map((r, i) => {
        const y = 355 + i * 85;
        const s = at(scene, r.at[0], r.at[1]);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 140, top: y + 8, fontSize: 46, fontWeight: 900, color: PUR, ...fadeUp(f, s) }}>step {i + 1}</div>
            <Eq x={380} y={y} start={s} size={50} tex={r.tex} />
            <Circle y={y} n={r.n} color={GREEN} start={s + 10} />
          </div>
        );
      })}
      <div>
        <div style={{ position: 'absolute', left: 140, top: 710, fontSize: 46, fontWeight: 900, color: PUR, ...fadeUp(f, at(scene, 9, 0.2)) }}>always 4</div>
        <Eq x={380} y={702} start={at(scene, 9, 0.2)} size={50} color={PUR} tex={'x=4\\ \\text{itself}'} />
        <Circle y={704} n="1" color={PUR} start={at(scene, 9, 0.3)} />
      </div>
      {/* insets */}
      <Stage>
        <g opacity={ins1}>
          <Plot m={mi} id="s2a-clip" track={8} ticks={false}>
            <HLine m={mi} y={4} o={1} w={4} />
            <Dot p={mi(1, 4)} color={PUR} r={13} />
            <Ring p={mi(1, 4)} r={24} />
            <Dot p={mi(4, 4)} color={GHOST} r={11} />
          </Plot>
          <Lbl p={[mi(1, 4)[0] + 6, mi(1, 4)[1] - 52]} text="only touches" color={RED} size={36} />
        </g>
        <g opacity={ins2}>
          <rect x={mi(0, YT)[0]} y={mi(0, YT)[1]} width={mi(4, 0)[0] - mi(0, 0)[0]} height={mi(0, YB)[1] - mi(0, YT)[1]} fill={GREEN} opacity={0.1} />
          <Plot m={mi} id="s2b-clip" track={8} ticks={false}>
            <HLine m={mi} y={1} o={1} w={4} />
            {rs.map((x, i) => <Dot key={i} p={mi(x, 1)} color={GREEN} r={13} />)}
          </Plot>
          <Lbl p={[mi(2, 0)[0], mi(0, -0.6)[1] + 30]} text="3 crossings inside" color={GREEN} size={48} />
        </g>
      </Stage>
    </>
  );
};

const SolTwoSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const terms = [
    { n: '1', l: 'x = 4', c: PUR, t: 0.02 },
    { n: '1', l: 'step 1', c: C.ink, t: 0.2 },
    { n: '3', l: 'step 2', c: C.ink, t: 0.38 },
    { n: '9', l: 'step 3', c: C.ink, t: 0.52 },
    { n: '27', l: 'step 4', c: C.ink, t: 0.66 },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 190, display: 'flex', alignItems: 'flex-start', gap: 26 }}>
        {terms.map((tm, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 26, ...fadeUp(f, at(scene, 0, tm.t)) }}>
            {i > 0 && <div style={{ fontSize: 100, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>+</div>}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 110, fontWeight: 900, color: tm.c, lineHeight: 1.1 }}>{tm.n}</div>
              <div style={{ fontSize: 36, fontWeight: 800, color: tm.c === PUR ? PUR : C.muted }}>{tm.l}</div>
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 26, ...fadeUp(f, at(scene, 0, 0.82)) }}>
          <div style={{ fontSize: 100, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>=</div>
          <div style={{ fontSize: 110, fontWeight: 900, color: GREEN, lineHeight: 1.1 }}>41</div>
        </div>
      </div>
      <Check x={140} y={480} start={at(scene, 0, 0.88)}>It matches Solution 1!</Check>
      <div style={{ position: 'absolute', left: 140, top: 600, width: 1500, background: C.card, borderRadius: 28, padding: '28px 44px', boxShadow: '0 10px 30px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 800, borderLeft: `12px solid ${PUR}`, ...fadeUp(f, at(scene, 1, 0.3)) }}>
        <span style={{ color: PUR }}>Tip: </span>a value stuck on itself? Sort by when you first arrive.
      </div>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; children?: React.ReactNode }> = ({ x, y, letter, value, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: 320, background: C.card, borderRadius: 28, border: `5px solid ${RED}`, boxShadow: '0 10px 30px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 30, top: 16, fontSize: 52, fontWeight: 900, color: RED }}>
        {letter} <span style={{ color: C.ink }}>{value}</span> <span style={{ color: RED }}>✗</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cX = [100, 1000];
  const cY = [150, 500];
  const mB = mk(1000 + 520, 150 + 230, 62, 32);
  const mE = mk(1000 + 520, 500 + 230, 62, 32);
  const xo = ease(f, at(scene, 2, 0.4), 10);
  const tch = ease(f, at(scene, 6, 0.3), 12);
  return (
    <>
      <TrapCard x={cX[0]} y={cY[0]} letter="A" value="14" start={at(scene, 0, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 110, ...fadeUp(f, at(scene, 0, 0.3)) }}><Tex tex="2\to5\to14" size={60} /></div>
        <div style={{ position: 'absolute', left: 30, top: 215, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.55)) }}>only 3 layers, one short</div>
      </TrapCard>
      <TrapCard x={cX[1]} y={cY[0]} letter="B" value="27" start={at(scene, 1, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 100, ...fadeUp(f, at(scene, 1, 0.4)) }}><Tex tex="1\to3\to9\to27" size={50} /></div>
        <div style={{ position: 'absolute', left: 30, top: 205, width: 440, fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.25, ...fadeUp(f, at(scene, 2, 0.1)) }}>missed x = 4</div>
      </TrapCard>
      <TrapCard x={cX[0]} y={cY[1]} letter="C" value="40" start={at(scene, 3, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 105, ...fadeUp(f, at(scene, 3, 0.3)) }}><Tex tex="1+3+9+27=40" size={56} /></div>
        <div style={{ position: 'absolute', left: 30, top: 205, width: 740, fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.25, ...fadeUp(f, at(scene, 4, 0.2)) }}>forgot x = 4</div>
      </TrapCard>
      <TrapCard x={cX[1]} y={cY[1]} letter="E" value="81" start={at(scene, 5, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 95, ...fadeUp(f, at(scene, 5, 0.4)) }}><Tex tex="3\times3\times3\times3" size={48} /></div>
        <div style={{ position: 'absolute', left: 30, top: 150, ...fadeUp(f, at(scene, 5, 0.6)) }}><Tex tex="=3^4=81" size={52} /></div>
        <div style={{ position: 'absolute', left: 30, top: 230, width: 460, fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.25, ...fadeUp(f, at(scene, 6, 0.4)) }}>top touches: 2</div>
      </TrapCard>
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.5), 12)}>
          <Plot m={mB} id="tb-clip" track={5} ticks={false}>
            <HLine m={mB} y={4} w={3} />
            <Dot p={mB(1, 4)} color={GREEN} r={9} />
            <Dot p={mB(4, 4)} color={GREEN} r={9} o={1 - xo} />
          </Plot>
          <g opacity={xo} stroke={RED} strokeWidth={8} strokeLinecap="round">
            <line x1={mB(4, 4)[0] - 18} y1={mB(4, 4)[1] - 18} x2={mB(4, 4)[0] + 18} y2={mB(4, 4)[1] + 18} />
            <line x1={mB(4, 4)[0] + 18} y1={mB(4, 4)[1] - 18} x2={mB(4, 4)[0] - 18} y2={mB(4, 4)[1] + 18} />
          </g>
        </g>
        <g opacity={ease(f, at(scene, 5, 0.5), 12)}>
          <Plot m={mE} id="te-clip" track={5} ticks={false}>
            <HLine m={mE} y={4} w={3} />
            <Dot p={mE(1, 4)} color={GREEN} r={9} />
            <Dot p={mE(4, 4)} color={GREEN} r={9} />
            <Ring p={mE(1, 4)} r={17} o={tch} />
          </Plot>
        </g>
      </Stage>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(1198, 540, 120, 62);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 160, width: 1000, background: C.card, borderRadius: 32, padding: '40px 52px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 600, lineHeight: 1.6, ...fadeUp(f, 0) }}>
        <div>Same <Tex tex="f(x)=x(x-3)^2" size={58} /></div>
        <div style={{ ...fadeUp(f, at(scene, 0, 0.3)) }}>
          How many real x satisfy <Mark on={at(scene, 0, 0.5)}><Tex tex="f(f(f(x)))=0" size={60} /></Mark>?
        </div>
      </div>
      <Stage>
        <Plot m={m} id="vq-clip" track={8} ticks />
      </Stage>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = GS;
  const done = at(scene, 2, 1);
  const l = ease(f, at(scene, 0, 0.25), 12);
  return (
    <>
      <Stage>
        <Plot m={m} id="va-clip" track={11}>
          <HLine m={m} y={0} o={l} color={RED} />
          <Dot p={m(0, 0)} color={GREEN} o={l} />
          <Dot p={m(3, 0)} color={GREEN} o={l} />
          <Ring p={m(3, 0)} o={ease(f, at(scene, 0, 0.55), 10)} />
          <Lbl p={[m(3, 0)[0] + 8, m(3, 0)[1] - 66]} text="touch" color={RED} o={ease(f, at(scene, 0, 0.55), 10)} size={38} />
        </Plot>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.5)} size={52} tex={'f(x)=0\\;\\to\\;x=0,\\ 3\\ \\ (\\textcolor{#ef4343}{2})'} />
      <Eq y={260} start={at(scene, 1, 0.5)} size={56} tex="3\times2-1=5" />
      <Eq y={360} start={at(scene, 2, 0.1)} size={56} opacity={1 - ease(f, done, 1)} tex="3\times5-1=\ ?" />
      <Eq y={360} start={done} size={56} opacity={ease(f, done, 4)} tex={'3\\times5-1=\\textcolor{#21c45d}{14}'} />
      <Eq y={470} start={at(scene, 3, 0.35)} size={52} tex="1+1+3+9=14" />
      <Text x={PANEL} y={555} w={470} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 3, 0.5))}>x = 0, then 1, 3, 9</Text>
      <div style={{ opacity: ease(f, at(scene, 3, 0.8), 8) }}>
        <Check x={PANEL} y={670} start={at(scene, 3, 0.8)}>Fourteen again!</Check>
      </div>
      <Answer x={1770} y={620} value="14" chime={CHIME} start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(950, 670, 200, 100);
  const peak = ease(f, at(scene, 1, 0.3), 10);
  const ln = ease(f, at(scene, 2, 0.1), 12);
  const rs = roots3(3.5);
  const out = fadeTo(f, at(scene, 3));
  return (
    <>
      <div style={{ opacity: out }}>
        <Text x={100} y={160} w={800} size={60} weight={900} style={fadeUp(f, 2)}>
          Work backward, one layer at a time.
        </Text>
        <Text x={100} y={400} w={800} size={52} weight={900} color={PUR} style={fadeUp(f, at(scene, 1, 0.1))}>
          Watch the turning points.
        </Text>
        <Pill x={100} y={520} color={RED} style={{ ...fadeUp(f, at(scene, 2, 0.35)), fontSize: 38 }}>line through the top: 2 dots</Pill>
        <Pill x={100} y={610} color={GREEN} style={{ ...fadeUp(f, at(scene, 2, 0.6)), fontSize: 38 }}>line just below: 3 dots</Pill>
        <Stage>
          <Plot m={m} id="r-clip" track={11}>
            <Ring p={m(1, 4)} o={peak * (1 - ln * 0.0)} color={AMB} r={36} />
            <HLine m={m} y={4} o={ln} color={RED} />
            <Dot p={m(1, 4)} color={RED} o={ln} />
            <Dot p={m(4, 4)} color={RED} o={ln} />
            <HLine m={m} y={3.5} o={ease(f, at(scene, 2, 0.5), 12)} color={GREEN} />
            {rs.map((x, i) => <Dot key={i} p={m(x, 3.5)} color={GREEN} o={ease(f, at(scene, 2, 0.6), 10)} />)}
          </Plot>
        </Stage>
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-graph': SolGraph,
  'sol1-levels': SolLevels,
  'sol1-back': SolBack,
  'sol1-answer': SolAnswer,
  sol2: SolTwo,
  'sol2-sum': SolTwoSum,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-roller-coaster-cubic-thumb`): the track, the red line touching the hump top. No answer.
export const Thumb: React.FC = () => {
  const m = mk(67, 540, 135, 100);
  const clipW = 4.5 * 135;
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[<span>Watch the</span>, <span style={{ color: RED }}>Hump</span>, <div style={{ marginTop: 6 }}><Tex tex={`${FFFF}=4`} size={46} /></div>]}
    >
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <clipPath id="th-clip"><rect x={0} y={20} width={680} height={600} /></clipPath>
        <line x1={20} y1={540} x2={660} y2={540} stroke={GHOST} strokeWidth={4} />
        <g clipPath="url(#th-clip)">
          <path d={pathD(m, -0.2, 4.3, 160)} fill="none" stroke={SLATE} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
          <path d={pathD(m, -0.2, 4.3, 160)} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="3 20" opacity={0.7} />
          <line x1={20} y1={m(0, 4)[1]} x2={20 + clipW + 30} y2={m(0, 4)[1]} stroke={RED} strokeWidth={8} strokeDasharray="22 14" />
        </g>
        <Ring p={m(1, 4)} r={34} o={1} />
        <Dot p={m(4, 4)} color={RED} r={16} />
      </svg>
    </ThumbFrame>
  );
};
