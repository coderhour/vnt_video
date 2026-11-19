import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-16-square-in-semicircle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
// Half circle radius 5 centred at O = (0, 0); square corners (±√5, 0) and (±√5, 2√5), so h = √5 and the side is 2h.
const S5 = Math.sqrt(5);
type M = (x: number, y: number) => Pt;
const plane = (ox: number, oy: number, unit: number): M => (x, y) => [ox + x * unit, oy - y * unit];
const mS = plane(560, 700, 90); // main figure: arc from x 110 to 1010, top y 250
const mQ = plane(480, 570, 70); // smaller figure (question, pause card) so the choices fit in a row below
const mH = plane(480, 520, 60); // half-circle scene: room for the dashed lower half
const GREY = '#d9d9d9';
const BLUE = C.blue;
const AMBER = C.amber;
const PX = 1100; // right panel x
const rowY = (i: number) => 250 + 105 * i;
const CHOICES = ['\\dfrac{25}{2}\\pi - 25', '\\dfrac{25}{2}\\pi - 20', '\\dfrac{25}{2}\\pi - 16', '25\\pi - 25', '25\\pi - 20'];

const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};
const seen = (f: number, a: number, b = 1e9, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));
const sub = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number; dashed?: boolean }> = ({ a, b, color, width = 9, progress = 1, opacity = 1, dashed }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '14 12' : undefined} />
  );

const polyPath = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;

const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; size?: number; color?: string; width?: number; opacity?: number }> = ({ p, a, b, size = 30, color = C.ink, width = 5, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const un = (q: Pt): Pt => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const u = un(a);
  const v = un(b);
  const P1 = [p[0] + size * u[0], p[1] + size * u[1]];
  const P2 = [p[0] + size * (u[0] + v[0]), p[1] + size * (u[1] + v[1])];
  const P3 = [p[0] + size * v[0], p[1] + size * v[1]];
  return <path d={`M ${P1.join(' ')} L ${P2.join(' ')} L ${P3.join(' ')}`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" opacity={opacity} />;
};

/** Dashed rectangle (maths: x from -w to w, y from 0 to hgt) drawn side by side, progress 0..1. */
const GhostRect: React.FC<{ m: M; w: number; hgt: number; p: number; opacity?: number; color?: string; width?: number }> = ({ m, w, hgt, p, opacity = 1, color = C.red, width = 7 }) => {
  const a = m(-w, 0);
  const b = m(-w, hgt);
  const c = m(w, hgt);
  const d = m(w, 0);
  return (
    <g>
      <Seg a={a} b={b} color={color} width={width} dashed progress={sub(p, 0, 1 / 3)} opacity={opacity} />
      <Seg a={b} b={c} color={color} width={width} dashed progress={sub(p, 1 / 3, 2 / 3)} opacity={opacity} />
      <Seg a={c} b={d} color={color} width={width} dashed progress={sub(p, 2 / 3, 1)} opacity={opacity} />
    </g>
  );
};

type FigProps = {
  m?: M;
  shade?: number;
  sqFill?: number;
  glow?: number;
  bracket?: number;
  bracketText?: string;
  oLabel?: number;
  children?: React.ReactNode;
};

/** The half circle with the square in it (the bank's figure): grey half disc, white square, diameter, O. */
const FigS: React.FC<FigProps> = ({ m = mS, shade = 1, sqFill = 0, glow = 0, bracket = 1, bracketText = '5', oLabel = 1, children }) => {
  const O = m(0, 0);
  const R = m(5, 0)[0] - O[0];
  const sq = [m(-S5, 0), m(S5, 0), m(S5, 2 * S5), m(-S5, 2 * S5)];
  const half = `M ${O[0] - R} ${O[1]} A ${R} ${R} 0 0 1 ${O[0] + R} ${O[1]} Z`;
  const L = m(-5, 0);
  return (
    <Stage>
      <path d={half} fill={GREY} opacity={shade} />
      <path d={`${half} ${polyPath(sq)}`} fill={C.primary} fillRule="evenodd" opacity={0.4 * glow} />
      <path d={polyPath(sq)} fill={C.card} />
      <path d={polyPath(sq)} fill={C.primary} opacity={0.3 * sqFill} />
      <path d={half} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={polyPath(sq)} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={O[0]} cy={O[1]} r={7} fill={C.ink} />
      <Label p={[O[0], O[1] + 48]} text="O" size={48} opacity={oLabel} />
      {bracket > 0 && (
        <g opacity={bracket}>
          <path d={`M ${L[0] + 3} ${L[1] + 12} L ${L[0] + 3} ${L[1] + 36} L ${O[0] - 3} ${O[1] + 36} L ${O[0] - 3} ${O[1] + 12}`} stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Label p={[(L[0] + O[0]) / 2, O[1] + 84]} text={bracketText} color={C.violet} size={52} />
        </g>
      )}
      {children}
    </Stage>
  );
};

type TriProps = {
  m?: M;
  sweep?: number; // dot + ray sweeping along the arc, 0..1 (1 = at the top right corner)
  rayLabel?: string;
  rayOn?: number; // label + dot on the corner
  side?: number;
  tri?: number;
  mark?: number;
  mirror?: number;
  ticks?: number;
  corners?: number;
  hLab?: number;
  tallLab?: number;
  hLeft?: number;
};

/** The radius to the top right corner and the right triangle with legs h and 2h. */
const TriLayer: React.FC<TriProps> = ({ m = mS, sweep = 0, rayLabel = '5', rayOn = 0, side = 0, tri = 0, mark = 0, mirror = 0, ticks = 0, corners = 0, hLab = 0, tallLab = 0, hLeft = 0 }) => {
  const O = m(0, 0);
  const R = m(5, 0)[0] - O[0];
  const B = m(S5, 0);
  const A = m(-S5, 0);
  const T = m(S5, 2 * S5);
  const TL = m(-S5, 2 * S5);
  const thT = Math.atan2(2 * S5, S5);
  const th = Math.PI - (Math.PI - thT) * sweep;
  const dot: Pt = [O[0] + R * Math.cos(th), O[1] - R * Math.sin(th)];
  const lock = rayOn;
  const mid: Pt = [(O[0] + dot[0]) / 2 - 38, (O[1] + dot[1]) / 2 - 30];
  const tick = (x: number) => (
    <g stroke={C.ink} strokeWidth={5} strokeLinecap="round">
      <line x1={x - 6} y1={O[1] - 16} x2={x - 6} y2={O[1] + 16} />
      <line x1={x + 6} y1={O[1] - 16} x2={x + 6} y2={O[1] + 16} />
    </g>
  );
  return (
    <>
      <path d={polyPath([O, B, T])} fill={C.violet} opacity={0.16 * tri} />
      <Seg a={[O[0], O[1]]} b={[O[0], TL[1]]} color={C.muted} width={5} dashed opacity={mirror} />
      {sweep > 0 && <Seg a={O} b={dot} color={C.violet} width={lock > 0 ? 11 : 7} opacity={lock > 0 ? 1 : 0.7} />}
      {sweep > 0 && <circle cx={dot[0]} cy={dot[1]} r={13} fill={C.violet} />}
      <Label p={mid} text={rayLabel} color={C.violet} size={54} opacity={sweep > 0 ? 1 : 0} />
      <Seg a={B} b={T} color={AMBER} width={14} opacity={side} />
      <Seg a={O} b={B} color={BLUE} width={14} opacity={hLab} />
      <RightMark p={B} a={O} b={T} size={30} opacity={mark} />
      <g opacity={ticks}>
        {tick((O[0] + B[0]) / 2)}
        {tick((O[0] + A[0]) / 2)}
      </g>
      <g opacity={corners}>
        <circle cx={T[0]} cy={T[1]} r={20} fill={C.primary} opacity={0.5} />
        <circle cx={TL[0]} cy={TL[1]} r={20} fill={C.primary} opacity={0.5} />
        <circle cx={T[0]} cy={T[1]} r={9} fill={C.primary} />
        <circle cx={TL[0]} cy={TL[1]} r={9} fill={C.primary} />
      </g>
      <Label p={[(O[0] + B[0]) / 2, O[1] + 100]} text="h" color={BLUE} size={56} opacity={hLab} />
      <Label p={[(O[0] + A[0]) / 2, O[1] + 100]} text="h" color={BLUE} size={56} opacity={hLeft} />
      <Label p={[B[0] + 62, (B[1] + T[1]) / 2]} text="2h" color={AMBER} size={56} opacity={tallLab} />
    </>
  );
};

/** A maths line on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; opacity?: number }> = ({ x, y, w, h, start, opacity = 1 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) * opacity }} />;
};

/** The half circle area, kept as a small chip while the square is found. */
const HalfChip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1480, top: 112, background: C.card, borderRadius: 22, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex="\dfrac{25}{2}\pi" size={52} color={C.primary} />
    </div>
  );
};

const ChoicePanel: React.FC<{ x: number; y: number; start?: (i: number) => number; hl?: (i: number) => number; good?: number }> = ({ x, y, start = () => 0, hl = () => 0, good = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1760, display: 'flex', flexWrap: 'nowrap', gap: '10px 14px' }}>
      {CHOICES.map((c, i) => {
        const g = i === 1 ? good : 0;
        const b = hl(i);
        return (
          <div
            key={c}
            style={{
              ...fadeUp(f, start(i), 10),
              background: g > 0.05 ? 'rgba(33,196,93,0.2)' : b > 0.05 ? C.primarySoft : C.card,
              border: `4px solid ${g > 0.05 ? C.green : b > 0.05 ? C.primary : 'transparent'}`,
              borderRadius: 18,
              padding: '4px 18px',
              fontSize: 48,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span style={{ color: C.muted, fontSize: 34 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
          </div>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; children: React.ReactNode; size?: number; opacity?: number }> = ({ x, y, color, start, children, size = 44, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, at(scene, 0, 0.3), 24);
  const stamp = ease(f, at(scene, 0, 0.78), 8);
  const fade = 1 - ease(f, at(scene, 0, 0.9), 12);
  const T = mS(2.5, 5);
  return (
    <>
      <FigS>
        <GhostRect m={mS} w={2.5} hgt={5} p={p} opacity={fade} />
        <g opacity={stamp * fade}>
          <line x1={T[0] - 150} y1={T[1] + 100} x2={T[0] - 70} y2={T[1] + 180} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
          <line x1={T[0] - 70} y1={T[1] + 100} x2={T[0] - 150} y2={T[1] + 180} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
        </g>
      </FigS>
      <Text x={PX} y={330} w={780} size={120} weight={900} color={C.red} style={fadeUp(f, at(scene, 0, 0.3))}>
        5 × 5 ?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FigS m={mQ} glow={pulse(f, at(scene, 2, 0.05), 50)}>
        <g opacity={pulse(f, at(scene, 1, 0.4), 50)}>
          <circle cx={mQ(S5, 2 * S5)[0]} cy={mQ(S5, 2 * S5)[1]} r={22} fill={C.primary} opacity={0.5} />
          <circle cx={mQ(-S5, 2 * S5)[0]} cy={mQ(-S5, 2 * S5)[1]} r={22} fill={C.primary} opacity={0.5} />
        </g>
      </FigS>
      <Pill x={900} y={120} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 34 }}>AMC 8-style</Pill>
      <div style={{ position: 'absolute', left: 900, top: 190, width: 960, background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        A square sits inside a half circle with <Mark on={at(scene, 0, 0.5)}>radius 5</Mark>. Its <Mark on={at(scene, 1, 0.2)}>bottom side is on the diameter</Mark>, and its{' '}
        <Mark on={at(scene, 1, 0.55)}>two top corners are on the arc</Mark>. What is the <Mark on={at(scene, 2, 0.1)}>area of the shaded region</Mark>?
      </div>
      <ChoicePanel x={90} y={700} start={(i) => at(scene, 2, 0.5 + i * 0.09)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = mS(0, 0);
  return (
    <>
      <FigS glow={pulse(f, at(scene, 0, 0.2), 70)}>
        <Label p={[O[0] - 250, O[1] - 170]} text="half circle" color={C.primary} size={46} opacity={ease(f, at(scene, 1, 0.1), 10)} />
        <Label p={[O[0], O[1] - 150]} text="square" color={C.red} size={46} opacity={ease(f, at(scene, 1, 0.3), 10)} />
      </FigS>
      <Eq x={1030} y={250} size={48} start={at(scene, 0, 0.35)} tex="\text{shaded} = \text{half circle} - \text{square}" />
      <Check2 x={1040} y={400} start={at(scene, 1, 0.1)} color={C.primary} mark="✓">half circle: from the radius</Check2>
      <Check2 x={1040} y={500} start={at(scene, 1, 0.45)} color={C.red} mark="?">square: ?</Check2>
    </>
  );
};

const Check2: React.FC<{ x: number; y: number; start: number; color: string; mark: string; children: React.ReactNode }> = ({ x, y, start, color, mark, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 58, height: 58, borderRadius: '50%', background: color, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark}</div>
      {children}
    </div>
  );
};

const makePause = (fig: () => React.ReactNode, caption: () => React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {fig()}
      <div style={{ position: 'absolute', left: withChoices ? 860 : PX - 20, top: withChoices ? 330 : 150, width: 800, ...fadeUp(f, 6) }}>{caption()}</div>
      <Countdown scene={scene} seconds={5} x={withChoices ? 1560 : 1480} y={withChoices ? 370 : 650} tick={TICK} />
      {withChoices && <ChoicePanel x={90} y={700} />}
    </>
  );
};

// ----- Solution 1 -----

const Half: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = mH(0, 0);
  const R = 300;
  const lower = ease(f, at(scene, 0, 0.55), 22);
  const lowerFade = 1 - ease(f, at(scene, 1, 0.65), 12);
  const arcLen = Math.PI * R;
  return (
    <>
      <FigS m={mH} bracket={1 - ease(f, at(scene, 1, 0.1), 10)}>
        <path d={`M ${O[0] - R} ${O[1]} A ${R} ${R} 0 0 0 ${O[0] + R} ${O[1]}`} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray={`${arcLen * lower} ${arcLen * 2}`} opacity={lowerFade} />
      </FigS>
      <Eq y={rowY(0)} start={at(scene, 0, 0.5)} tex="\text{circle} = \pi \times r \times r" />
      <Eq y={rowY(1)} start={at(scene, 1, 0.1)} tex="\pi \times 5 \times 5 = 25\pi" />
      <Eq y={rowY(2)} start={at(scene, 1, 0.55)} color={C.primary} tex="\text{half} = \dfrac{25}{2}\pi" />
      <HalfChip start={at(scene, 1, 0.9)} />
    </>
  );
};

const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sweep = ease(f, at(scene, 0, 0.35), 34);
  const lock = ease(f, at(scene, 1, 0.3), 8);
  return (
    <>
      <FigS bracket={1 - ease(f, at(scene, 0, 0.3), 10)}>
        <TriLayer
          sweep={sweep}
          rayOn={lock}
          side={ease(f, at(scene, 2, 0.15), 12)}
          tri={ease(f, at(scene, 2, 0.4), 14)}
          mark={ease(f, at(scene, 2, 0.5), 10)}
          mirror={ease(f, at(scene, 3, 0.15), 14)}
          ticks={ease(f, at(scene, 3, 0.5), 10)}
          corners={pulse(f, at(scene, 3, 0.1), 50)}
          hLab={ease(f, at(scene, 4, 0.25), 10)}
          hLeft={ease(f, at(scene, 4, 0.3), 10)}
          tallLab={ease(f, at(scene, 4, 0.6), 10)}
        />
      </FigS>
      <HalfChip start={0} />
      <Text x={PX} y={rowY(0)} w={780} size={48} weight={800} color={C.violet} style={fadeUp(f, at(scene, 0, 0.4))}>
        every point on the arc is 5 from O
      </Text>
      <Text x={PX} y={rowY(1)} w={780} size={48} weight={800} color={C.violet} style={fadeUp(f, at(scene, 1, 0.3))}>
        the radius is 5
      </Text>
      <Text x={PX} y={rowY(2)} w={780} size={48} weight={800} color={C.ink} style={fadeUp(f, at(scene, 2, 0.4))}>
        a right triangle!
      </Text>
      <Text x={PX} y={rowY(3)} w={780} size={48} weight={800} color={C.ink} style={fadeUp(f, at(scene, 3, 0.2))}>
        the corners are mirror images
      </Text>
      <Text x={PX} y={rowY(4)} w={780} size={48} weight={800} color={C.ink} style={fadeUp(f, at(scene, 4, 0.2))}>
        <span style={{ color: BLUE }}>h</span> across, <span style={{ color: AMBER }}>2h</span> up
      </Text>
    </>
  );
};

const triFull: TriProps = { sweep: 1, rayOn: 1, side: 1, tri: 1, mark: 1, hLab: 1, hLeft: 1, tallLab: 1 };

const Pyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = rowY;
  return (
    <>
      <FigS bracket={0}>
        <TriLayer {...triFull} mirror={1} ticks={1} />
      </FigS>
      <HalfChip start={0} />
      <Eq y={y(0)} start={at(scene, 0, 0.35)} tex="h^2 + (2h)^2 = 5^2" />
      <Eq y={y(1)} start={at(scene, 1, 0.35)} tex="(2h)^2 = 2h \times 2h = 4h^2" />
      <Eq y={y(2)} start={at(scene, 2, 0.2)} tex="h^2 + 4h^2 = 5h^2" />
      <Eq y={y(2)} x={1580} start={at(scene, 2, 0.6)} tex="5^2 = 25" />
      <Eq y={y(3)} start={at(scene, 3, 0.2)} tex="5h^2 = 25" />
      <Text x={1380} y={y(3) + 80} w={300} size={46} weight={800} color={C.violet} style={fadeUp(f, at(scene, 3, 0.45))}>
        ÷ 5
      </Text>
      <Eq y={y(4) + 20} start={at(scene, 3, 0.7)} color={C.green} tex="h^2 = 5" />
      <Boxed x={PX - 24} y={y(4) + 6} w={230} h={96} start={at(scene, 3, 0.75)} />
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = mS(0, 0);
  const endL = at(scene, 3, 0.93);
  return (
    <>
      <FigS bracket={0} sqFill={ease(f, at(scene, 1, 0.3), 14)}>
        <TriLayer {...triFull} mirror={1} ticks={1} />
        <Label p={[O[0] - 105, mS(0, S5)[1]]} text="20" color={C.green} size={96} opacity={ease(f, at(scene, 1, 0.55), 10)} />
      </FigS>
      <HalfChip start={0} />
      <Eq y={rowY(0)} start={at(scene, 0, 0.3)} tex="\text{square} = 2h \times 2h = 4h^2" />
      <Eq y={rowY(1)} start={at(scene, 1, 0.1)} color={C.green} tex="4 \times 5 = 20" />
      <Text x={PX} y={rowY(2) - 5} w={780} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.3))}>
        side not needed, only <Tex tex="h^2" size={52} />
      </Text>
      <Eq y={rowY(3) + 5} start={at(scene, 3, 0.1)} color={C.primary} tex="\text{shaded} = \dfrac{25}{2}\pi - 20" size={58} />
      <Confetti x={1760} y={450} start={endL} seed={4} />
      <Answer x={1760} y={450} value="B" start={endL} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----

const mM = plane(560, 450, 58);
const GreyHalf: React.FC<{ m: M }> = ({ m }) => {
  const O = m(0, 0);
  const R = 290;
  const sq = [m(-S5, 0), m(S5, 0), m(S5, 2 * S5), m(-S5, 2 * S5)];
  const half = `M ${O[0] - R} ${O[1]} A ${R} ${R} 0 0 1 ${O[0] + R} ${O[1]} Z`;
  return (
    <>
      <path d={half} fill={GREY} />
      <path d={polyPath(sq)} fill={C.card} />
      <path d={half} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={polyPath(sq)} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    </>
  );
};

type MirProps = { flip?: number; rect?: number; lab?: number; corners?: number; oPulse?: number; diag?: number; fives?: number; ten?: number; tri?: number; sqTint?: number };
const MirrorFig: React.FC<MirProps> = ({ flip = 0, rect = 0, lab = 0, corners = 0, oPulse = 0, diag = 0, fives = 0, ten = 0, tri = 0, sqTint = 0 }) => {
  const O = mM(0, 0);
  const BL = mM(-S5, -2 * S5);
  const BR = mM(S5, -2 * S5);
  const TR = mM(S5, 2 * S5);
  const TL = mM(-S5, 2 * S5);
  const sy = 1 - 2 * flip;
  return (
    <Stage>
      <GreyHalf m={mM} />
      <g transform={`translate(0 ${O[1]}) scale(1 ${sy}) translate(0 ${-O[1]})`}>
        <GreyHalf m={mM} />
      </g>
      <path d={polyPath([mM(-S5, 0), mM(S5, 0), TR, TL])} fill={C.primary} opacity={0.3 * sqTint} />
      <path d={polyPath([BL, BR, TR])} fill={C.violet} opacity={0.16 * tri} />
      <path d={polyPath([BL, BR, TR, TL])} fill="none" stroke={AMBER} strokeWidth={10} strokeLinejoin="round" opacity={rect} />
      <Seg a={mM(-5, 0)} b={mM(5, 0)} color={C.muted} width={4} dashed opacity={flip > 0 ? 1 : 0} />
      <Seg a={mM(-5, 0)} b={mM(5, 0)} color={C.ink} width={5} opacity={flip > 0 ? 0 : 1} />
      <g opacity={corners}>
        {[BL, BR, TR, TL].map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={22} fill={C.primary} opacity={0.5} />
            <circle cx={p[0]} cy={p[1]} r={10} fill={C.primary} />
          </g>
        ))}
      </g>
      <Seg a={BL} b={TR} color={C.violet} width={10} progress={diag} />
      <circle cx={O[0]} cy={O[1]} r={9 + 8 * oPulse} fill={C.ink} />
      <Label p={[O[0] + 4, O[1] + 58]} text="O" size={48} />
      <Label p={[560, mM(0, 2 * S5)[1] + 38]} text="x" color={AMBER} size={56} opacity={lab} />
      <Label p={[mM(S5, 0)[0] + 62, mM(S5, S5)[1]]} text="2x" color={AMBER} size={56} opacity={lab} />
      <Label p={[(O[0] + TR[0]) / 2 - 44, (O[1] + TR[1]) / 2 - 22]} text="5" color={C.violet} size={54} opacity={fives * (1 - ten)} />
      <Label p={[(O[0] + BL[0]) / 2 + 44, (O[1] + BL[1]) / 2 + 22]} text="5" color={C.violet} size={54} opacity={fives * (1 - ten)} />
      <Label p={[TR[0] + 100, TR[1] - 6]} text="10" color={C.violet} size={64} opacity={ten} />
    </Stage>
  );
};

const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <MirrorFig
        flip={ease(f, at(scene, 0, 0.35), 34)}
        rect={ease(f, at(scene, 1, 0.45), 14)}
        lab={ease(f, at(scene, 2, 0.4), 10)}
        corners={pulse(f, at(scene, 3, 0.1), 60)}
        oPulse={pulse(f, at(scene, 3, 0.55), 40)}
        diag={ease(f, at(scene, 4, 0.05), 18)}
        fives={ease(f, at(scene, 4, 0.3), 8)}
        ten={ease(f, at(scene, 4, 0.75), 8)}
      />
      <Text x={PX} y={rowY(0)} w={780} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.4))}>
        flip over the diameter
      </Text>
      <Text x={PX} y={rowY(1)} w={780} size={48} weight={800} color={C.ink} style={fadeUp(f, at(scene, 1, 0.4))}>
        full circle, tall rectangle
      </Text>
      <Text x={PX} y={rowY(2)} w={780} size={48} weight={800} color={AMBER} style={fadeUp(f, at(scene, 2, 0.4))}>
        x wide, 2x tall
      </Text>
      <Text x={PX} y={rowY(3)} w={780} size={48} weight={800} color={C.primary} style={fadeUp(f, at(scene, 3, 0.3))}>
        all four corners on the circle
      </Text>
      <Eq y={rowY(4)} start={at(scene, 4, 0.7)} color={C.violet} tex="5 + 5 = 10" />
    </>
  );
};

const MirrorSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = (i: number) => 240 + 95 * i;
  return (
    <>
      <MirrorFig flip={1} rect={1} lab={1} diag={1} ten={1} tri={ease(f, at(scene, 0, 0.3), 14)} sqTint={ease(f, at(scene, 2, 0.8), 14)} />
      <Eq y={y(0)} start={at(scene, 0, 0.3)} tex="x^2 + (2x)^2 = 10^2" />
      <Eq y={y(1)} start={at(scene, 1, 0.15)} tex="x^2 + 4x^2 = 5x^2" />
      <Eq y={y(2)} start={at(scene, 1, 0.6)} tex="5x^2 = 100" />
      <Text x={1450} y={y(2) + 8} w={300} size={46} weight={800} color={C.violet} style={fadeUp(f, at(scene, 2, 0.1))}>
        ÷ 5
      </Text>
      <Eq y={y(3)} start={at(scene, 2, 0.3)} tex="x^2 = 20" />
      <Eq y={y(4)} start={at(scene, 2, 0.6)} color={C.green} tex="\text{square} = x^2 = 20" />
      <Tag x={930} y={y(5) + 5} color={C.violet} start={at(scene, 3, 0.55)} size={42}>
        half circle? mirror it into a full circle
      </Tag>
    </>
  );
};

// ----- Traps -----

const mT = plane(380, 590, 50);

const TrapCard: React.FC<{ letter: string; tex: string; start: number; end: number }> = ({ letter, tex, start, end }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 820, top: 150, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 26, padding: '8px 30px 8px 12px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', border: `4px solid ${C.red}`, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 8)) }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 18, width: 74, height: 74, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <Tex tex={tex} size={58} />
    </div>
  );
};

const TrapEq: React.FC<{ y: number; tex: string; a: number; b: number; color?: string }> = ({ y, tex, a, b, color }) => {
  const f = useCurrentFrame();
  return <Eq x={820} y={y} start={a} opacity={1 - ease(f, b, 8)} tex={tex} color={color} />;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const O = mT(0, 0);
  const R = 250;
  const corner = mT(2.5, 5);
  const c34 = mT(3, 4);
  const T = mT(S5, 2 * S5);
  // L0–2: choice A ghost square (5 × 5)
  const ghostP = ease(f, n(0, 0.35), 20);
  const ghostOut = 1 - ease(f, n(3, 0), 10);
  const legs = ease(f, n(1, 0.3), 12) * ghostOut;
  const over = ease(f, n(2, 0.05), 20) * ghostOut;
  // L4–5: 3-4-5
  const ray5 = ease(f, n(4, 0.4), 12);
  const rectP = ease(f, n(5, 0.3), 20);
  const rectOut = 1 - ease(f, n(6, 0), 10);
  const lowerArc = ease(f, n(7, 0.45), 20);
  const lowerOut = 1 - ease(f, n(8, 0), 10);
  const arcLen = Math.PI * R;
  const radiusLast = ease(f, n(8, 0.3), 14);
  const diagX = 1000;
  const dgA: Pt = [diagX, 700];
  const dgB: Pt = [diagX + 150, 700];
  const dgC: Pt = [diagX + 150, 500];
  return (
    <>
      <FigS m={mT} bracket={0}>
        {/* choice A: the 5 × 5 ghost */}
        <GhostRect m={mT} w={2.5} hgt={5} p={ghostP} opacity={ghostOut} />
        <g opacity={legs}>
          <Seg a={mT(2.5, 0)} b={mT(2.5, 5)} color={AMBER} width={11} />
          <Seg a={O} b={mT(2.5, 0)} color={BLUE} width={11} />
          <Label p={[mT(2.5, 2.5)[0] + 140, mT(2.5, 2.5)[1]]} text="5 up" color={AMBER} size={48} />
          <Label p={[mT(1.25, 0)[0] + 20, O[1] + 100]} text="2½ across" color={BLUE} size={46} />
        </g>
        <g opacity={over}>
          <Seg a={O} b={corner} color={C.violet} width={9} dashed />
          <circle cx={corner[0]} cy={corner[1]} r={30} fill="none" stroke={C.red} strokeWidth={8} />
        </g>
        {/* choice C: corner (3, 4) */}
        <g opacity={ray5 * rectOut * (1 - ease(f, n(5, 0.2), 8))}>
          <Seg a={O} b={c34} color={C.violet} width={10} />
          <circle cx={c34[0]} cy={c34[1]} r={11} fill={C.violet} />
          <Label p={[(O[0] + c34[0]) / 2 - 42, (O[1] + c34[1]) / 2 - 8]} text="5" color={C.violet} size={50} />
          <Seg a={mT(3, 0)} b={c34} color={AMBER} width={9} />
          <Label p={[mT(3, 2)[0] + 40, mT(3, 2)[1]]} text="4" color={AMBER} size={50} />
        </g>
        <g opacity={rectOut}>
          <GhostRect m={mT} w={3} hgt={4} p={rectP} />
          <Label p={[O[0], mT(0, 3.2)[1]]} text="6 wide" color={C.red} size={48} opacity={ease(f, n(5, 0.5), 10)} />
          <Label p={[O[0], mT(0, 2.2)[1]]} text="4 tall" color={C.red} size={48} opacity={ease(f, n(5, 0.65), 10)} />
        </g>
        {/* choice E: the missing lower half */}
        <g opacity={lowerOut}>
          <path d={`M ${O[0] - R} ${O[1]} A ${R} ${R} 0 0 0 ${O[0] + R} ${O[1]}`} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray={`${arcLen * lowerArc} ${arcLen * 2}`} />
          <g opacity={ease(f, n(7, 0.75), 8)}>
            <line x1={O[0] - 40} y1={O[1] + 70} x2={O[0] + 40} y2={O[1] + 140} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
            <line x1={O[0] + 40} y1={O[1] + 70} x2={O[0] - 40} y2={O[1] + 140} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
            <Label p={[O[0], O[1] + 182]} text="only half" color={C.red} size={48} />
          </g>
        </g>
        {/* habit: the radius */}
        <g opacity={radiusLast}>
          <Seg a={O} b={T} color={C.violet} width={11} />
          <circle cx={T[0]} cy={T[1]} r={12} fill={C.violet} />
          <Label p={[(O[0] + T[0]) / 2 - 40, (O[1] + T[1]) / 2 - 22]} text="5" color={C.violet} size={50} />
        </g>
      </FigS>

      {/* choice A */}
      <TrapCard letter="A" tex="\dfrac{25}{2}\pi - 25" start={n(0, 0.05)} end={n(3, 0)} />
      <TrapEq y={330} a={n(0, 0.55)} b={n(3, 0)} tex="5 \times 5 = 25" />
      <TrapEq y={440} a={n(1, 0.5)} b={n(3, 0)} tex="5 \div 2 = 2\tfrac{1}{2}" />
      <Tag x={820} y={560} color={C.red} start={n(2, 0.5)} opacity={1 - ease(f, n(3, 0), 8)}>
        more than 5
      </Tag>

      {/* choice C */}
      <TrapCard letter="C" tex="\dfrac{25}{2}\pi - 16" start={n(3, 0.05)} end={n(6, 0)} />
      <div style={{ opacity: seen(f, n(3, 0.4), n(6, 0)) }}>
        <Stage>
          <path d={polyPath([dgA, dgB, dgC])} fill={C.violet} opacity={0.15} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <RightMark p={dgB} a={dgA} b={dgC} size={26} />
          <Label p={[(dgA[0] + dgB[0]) / 2, dgA[1] + 46]} text="3" size={52} />
          <Label p={[dgB[0] + 44, (dgB[1] + dgC[1]) / 2]} text="4" size={52} color={AMBER} />
          <Label p={[(dgA[0] + dgC[0]) / 2 - 44, (dgA[1] + dgC[1]) / 2 - 22]} text="5" size={52} color={C.violet} />
        </Stage>
      </div>
      <TrapEq y={330} a={n(4, 0.55)} b={n(6, 0)} tex="4 \times 4 = 16" />
      <Eq x={1300} y={330} start={n(5, 0.6)} opacity={1 - ease(f, n(6, 0), 8)} tex="3 \times 2 = 6" />
      <Tag x={1300} y={440} color={C.red} start={n(5, 0.85)} opacity={1 - ease(f, n(6, 0), 8)}>
        not a square
      </Tag>

      {/* choice D */}
      <TrapCard letter="D" tex="25\pi - 25" start={n(6, 0.05)} end={n(7, 0)} />
      <Tag x={820} y={330} color={C.red} start={n(6, 0.45)} opacity={1 - ease(f, n(7, 0), 8)}>
        full circle 25π
      </Tag>
      <Tag x={820} y={440} color={C.red} start={n(6, 0.7)} opacity={1 - ease(f, n(7, 0), 8)}>
        5 × 5 = 25
      </Tag>

      {/* choice E */}
      <TrapCard letter="E" tex="25\pi - 20" start={n(7, 0.05)} end={n(8, 0)} />
      <Tag x={820} y={330} color={C.green} start={n(7, 0.25)} opacity={1 - ease(f, n(8, 0), 8)}>
        square 20 ✓
      </Tag>
      <Tag x={820} y={440} color={C.red} start={n(7, 0.45)} opacity={1 - ease(f, n(8, 0), 8)}>
        full circle 25π
      </Tag>

      {/* habit */}
      <Tag x={820} y={330} color={C.violet} start={n(8, 0.3)} size={46}>
        corner on a circle → draw the radius
      </Tag>
    </>
  );
};

// ----- Variant -----

const VariantFig: React.FC<{ children?: React.ReactNode; sqFill?: number }> = ({ children, sqFill = 0 }) => (
  <FigS bracketText="10" sqFill={sqFill} bracket={children ? 0 : 1}>
    {children}
  </FigS>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantFig />
      <Text x={PX} y={300} w={780} size={64} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.4))}>
        radius 10
      </Text>
      <Eq y={430} start={at(scene, 1, 0.3)} size={64} tex="\text{shaded area} = \,?" />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = (i: number) => 215 + 82 * i;
  const O = mS(0, 0);
  const end4 = at(scene, 4, 0.93);
  const out = 1 - ease(f, at(scene, 5, 0.05), 10);
  const showTri = ease(f, at(scene, 1, 0.2), 12);
  const badge = ease(f, end4, 10);
  return (
    <>
      <FigS bracket={0} sqFill={ease(f, at(scene, 3, 0.55), 12)}>
        <TriLayer
          sweep={showTri}
          rayOn={showTri}
          rayLabel="10"
          side={showTri}
          tri={showTri}
          mark={showTri}
          hLab={ease(f, at(scene, 1, 0.1), 10)}
          hLeft={0}
          tallLab={ease(f, at(scene, 1, 0.2), 10)}
        />
        <Label p={[O[0] - 105, mS(0, S5)[1]]} text="80" color={C.green} size={96} opacity={ease(f, at(scene, 3, 0.7), 10)} />
      </FigS>
      <div style={{ opacity: out }}>
        <Eq y={y(0)} start={at(scene, 0, 0.2)} tex="\pi \times 10 \times 10 = 100\pi" />
        <Eq y={y(1)} start={at(scene, 0, 0.6)} tex="\text{half} = 50\pi" />
        <Eq y={y(2)} start={at(scene, 1, 0.45)} tex="h^2 + (2h)^2 = 10^2" />
        <Eq y={y(3)} start={at(scene, 2, 0.15)} tex="5h^2 = 100" />
        <Eq y={y(4)} start={at(scene, 2, 0.6)} tex="h^2 = 20" />
      </div>
      <Eq y={y(5)} start={at(scene, 3, 0.35)} color={C.green} tex="4h^2 = 4 \times 20 = 80" opacity={out} />
      <Eq y={250} start={at(scene, 5, 0.25)} color={C.green} tex="20 \times 4 = 80" />
      <Tag x={PX} y={370} color={C.violet} start={at(scene, 5, 0.45)} size={44}>
        radius × 2 → area × 4
      </Tag>
      <Sequence from={end4} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <div style={{ position: 'absolute', left: PX, top: 705 - 185 * ease(f, at(scene, 5, 0.12), 10), opacity: badge, transform: `scale(${0.85 + 0.15 * badge})`, transformOrigin: 'left center', background: C.green, borderRadius: 30, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
        <Tex tex="50\pi - 80" size={84} color="#fff" />
      </div>
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0.02));
  const T = mS(S5, 2 * S5);
  const O = mS(0, 0);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <FigS bracket={0} oLabel={1}>
          <Seg a={O} b={T} color={C.violet} width={12} progress={ease(f, at(scene, 0, 0.3), 16)} />
          <circle cx={T[0]} cy={T[1]} r={13} fill={C.violet} opacity={ease(f, at(scene, 0, 0.5), 8)} />
          <Label p={[(O[0] + T[0]) / 2 - 42, (O[1] + T[1]) / 2 - 28]} text="5" color={C.violet} size={54} opacity={ease(f, at(scene, 0, 0.5), 8)} />
          <path d={polyPath([O, mS(S5, 0), T])} fill={C.violet} opacity={0.16 * ease(f, at(scene, 1, 0.1), 14)} />
          <RightMark p={mS(S5, 0)} a={O} b={T} size={30} opacity={ease(f, at(scene, 1, 0.15), 10)} />
        </FigS>
        <Text x={PX} y={300} w={780} size={56} weight={900} color={C.ink} style={fadeUp(f, at(scene, 0, 0.25))}>
          A corner on a circle is one <span style={{ color: C.violet }}>radius</span> from the center
        </Text>
        <Tag x={PX} y={600} color={C.violet} start={at(scene, 1, 0.3)} size={40}>
          radius → right triangle → Pythagoras
        </Tag>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    () => <FigS m={mQ} />,
    () => <Tex tex="\text{shaded area} = \,?" size={56} />,
    true,
  ),
  half: Half,
  triangle: Triangle,
  pyth: Pyth,
  area: Area,
  mirror: Mirror,
  'mirror-solve': MirrorSolve,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    () => <VariantFig />,
    () => (
      <>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.violet, marginBottom: 24 }}>radius 10</div>
        <Tex tex="\text{shaded area} = \,?" size={64} />
      </>
    ),
    false,
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the half circle with the square and the red 5 × 5 ghost. No 20, no answer.
export const Thumb: React.FC = () => {
  const m = plane(340, 520, 66);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: C.red }}>Is it</span>, <span key="b" style={{ color: C.red }}>5 × 5?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <FigThumb m={m} />
      </svg>
    </ThumbFrame>
  );
};

const FigThumb: React.FC<{ m: M }> = ({ m }) => {
  const O = m(0, 0);
  const R = m(5, 0)[0] - O[0];
  const sq = [m(-S5, 0), m(S5, 0), m(S5, 2 * S5), m(-S5, 2 * S5)];
  const half = `M ${O[0] - R} ${O[1]} A ${R} ${R} 0 0 1 ${O[0] + R} ${O[1]} Z`;
  const T = m(2.5, 5);
  return (
    <>
      <path d={half} fill={GREY} />
      <path d={polyPath(sq)} fill={C.card} />
      <path d={half} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d={polyPath(sq)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <GhostRect m={m} w={2.5} hgt={5} p={1} width={10} />
      <circle cx={O[0]} cy={O[1]} r={9} fill={C.ink} />
      <Label p={[O[0], O[1] + 56]} text="O" size={54} />
      <Label p={[m(-2.5, 0)[0] - 4, O[1] + 56]} text="5" size={60} color={C.violet} />
      <Label p={[T[0] + 70, T[1] - 4]} text="?" size={110} color={C.red} />
    </>
  );
};
