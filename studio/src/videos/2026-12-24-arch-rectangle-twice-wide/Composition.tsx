import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-arch-rectangle-twice-wide';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: unit radius, centre O, y up ----------
type G = { ox: number; oy: number; R: number };
const P = (g: G, x: number, y: number): Pt => [g.ox + x * g.R, g.oy - y * g.R];
const G0: G = { ox: 540, oy: 720, R: 340 };
const GQ: G = { ox: 460, oy: 560, R: 250 };
const GM: G = { ox: 540, oy: 470, R: 290 };
const GT: G = { ox: 470, oy: 590, R: 300 };
const GREY = '#d9d9d9';
const BLUE = C.blue;
const AMBER = C.amber;
const PX = 1000;

// rectangle corner on the arc at angle th: half-width cos, height sin
const rc = (th: number) => ({ hw: Math.cos(th), h: Math.sin(th) });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const TH_A0 = Math.asin(0.4); // off-scale (height 0.40 of the radius)
const TH_A1 = Math.PI / 4; // true: h = half-width
const TH_V0 = Math.asin(0.55);
const TH_V1 = Math.atan(1 / 3); // true: half-width 3h
const CHOICES = ['18', '24', '36', '48', '72'];

const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};
const polyPath = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;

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

const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; size?: number; opacity?: number }> = ({ p, a, b, size = 30, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const un = (q: Pt): Pt => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const u = un(a);
  const v = un(b);
  return <path d={`M ${p[0] + size * u[0]} ${p[1] + size * u[1]} L ${p[0] + size * (u[0] + v[0])} ${p[1] + size * (u[1] + v[1])} L ${p[0] + size * v[0]} ${p[1] + size * v[1]}`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" opacity={opacity} />;
};

const Dots: React.FC<{ pts: Pt[]; opacity: number }> = ({ pts, opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r={22} fill={C.primary} opacity={0.5} />
          <circle cx={p[0]} cy={p[1]} r={10} fill={C.primary} />
        </g>
      ))}
    </g>
  );

/** Half disc + rectangle (bottom on the diameter) + diameter bracket. */
const Base: React.FC<{ g: G; hw: number; h: number; fill?: number; num?: string; numOp?: number; numGlow?: number; oLabel?: number; children?: React.ReactNode }> = ({ g, hw, h, fill = 0, num = '6', numOp = 1, numGlow = 0, oLabel = 1, children }) => {
  const O = P(g, 0, 0);
  const half = `M ${O[0] - g.R} ${O[1]} A ${g.R} ${g.R} 0 0 1 ${O[0] + g.R} ${O[1]} Z`;
  const rect = [P(g, -hw, 0), P(g, hw, 0), P(g, hw, h), P(g, -hw, h)];
  const E = P(g, 1, 0);
  return (
    <Stage>
      <path d={half} fill={GREY} />
      <path d={polyPath(rect)} fill={C.card} />
      <path d={polyPath(rect)} fill={C.primary} opacity={0.3 * fill} />
      <path d={half} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={polyPath(rect)} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={O[0]} cy={O[1]} r={7} fill={C.ink} />
      <Label p={[O[0] - 30, O[1] + 40]} text="O" size={44} opacity={oLabel} />
      {numOp > 0 && (
        <g opacity={numOp}>
          <path d={`M ${O[0] + 3} ${O[1] + 14} L ${O[0] + 3} ${O[1] + 36} L ${E[0] - 3} ${O[1] + 36} L ${E[0] - 3} ${O[1] + 14}`} stroke={C.violet} strokeWidth={6 + 4 * numGlow} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Label p={[(O[0] + E[0]) / 2, O[1] + 90]} text={num} color={C.violet} size={56 + 14 * numGlow} />
        </g>
      )}
      {children}
    </Stage>
  );
};

type TriProps = {
  g: G;
  hw: number;
  h: number;
  ray?: number; // radius O -> top right corner
  rayLabel?: string;
  tri?: number;
  mark?: number;
  mirror?: number;
  base?: number; // blue O -> B
  side?: number; // amber right side
  baseLab?: string;
  sideLab?: string;
  topLab?: string;
  baseLabOp?: number;
  sideLabOp?: number;
  topLabOp?: number;
  corners?: number;
};
const TriLayer: React.FC<TriProps> = ({ g, hw, h, ray = 0, rayLabel = '6', tri = 0, mark = 0, mirror = 0, base = 0, side = 0, baseLab = 'h', sideLab = 'h', topLab = '2h', baseLabOp = 0, sideLabOp = 0, topLabOp = 0, corners = 0 }) => {
  const O = P(g, 0, 0);
  const B = P(g, hw, 0);
  const T = P(g, hw, h);
  const TL = P(g, -hw, h);
  const M = P(g, 0, h);
  return (
    <>
      <path d={polyPath([O, B, T])} fill={C.violet} opacity={0.16 * tri} />
      <Seg a={O} b={M} color={C.muted} width={5} dashed opacity={mirror} />
      <Seg a={O} b={T} color={C.violet} width={11} progress={ray} />
      <Seg a={O} b={B} color={BLUE} width={14} opacity={base} />
      <Seg a={B} b={T} color={AMBER} width={14} opacity={side} />
      <RightMark p={B} a={O} b={T} opacity={mark} />
      <Dots pts={[T, TL]} opacity={corners} />
      <circle cx={T[0]} cy={T[1]} r={13} fill={C.violet} opacity={ray > 0.95 ? 1 : 0} />
      <Label p={[(O[0] + T[0]) / 2 - 44, (O[1] + T[1]) / 2 - 22]} text={rayLabel} color={C.violet} size={56} opacity={ray > 0.95 ? 1 : 0} />
      <Label p={[(O[0] + B[0]) / 2, O[1] + 90]} text={baseLab} color={BLUE} size={56} opacity={baseLabOp} />
      <Label p={[B[0] + 50, (B[1] + T[1]) / 2]} text={sideLab} color={AMBER} size={56} opacity={sideLabOp} />
      <Label p={[P(g, 0, h)[0], T[1] - 48]} text={topLab} color={C.primary} size={56} opacity={topLabOp} />
    </>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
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

const Row: React.FC<{ y: number; start: number; color?: string; size?: number; opacity?: number; children: React.ReactNode }> = ({ y, start, color = C.ink, size = 48, opacity = 1, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 820, fontSize: size, fontWeight: 800, color, ...s, opacity: (s.opacity as number) * opacity }}>{children}</div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const ChoicePanel: React.FC<{ x: number; y: number; start?: (i: number) => number; good?: number }> = ({ x, y, start = () => 0, good = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1740, display: 'flex', flexWrap: 'nowrap', gap: 36 }}>
      {CHOICES.map((c, i) => {
        const g = i === 2 ? good : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: g > 0.05 ? 'rgba(33,196,93,0.2)' : C.card, border: `4px solid ${g > 0.05 ? C.green : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ color: C.muted, fontSize: 38 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Check2: React.FC<{ y: number; start: number; color: string; mark: string; children: React.ReactNode }> = ({ y, start, color, mark, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 58, height: 58, borderRadius: '50%', background: color, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark}</div>
      {children}
    </div>
  );
};

// ---------- scenes ----------
const off = rc(TH_A0);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Base g={G0} hw={off.hw} h={off.h} numGlow={pulse(f, at(scene, 0, 0.55), 50)} />
      <Eq x={PX} y={330} size={110} color={C.red} start={at(scene, 0, 0.5)} tex="\text{area} = \,?" />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bottomGlow = pulse(f, at(scene, 1, 0.45), 50);
  const cd = P(GQ, off.hw, off.h);
  const cl = P(GQ, -off.hw, off.h);
  return (
    <>
      <Base g={GQ} hw={off.hw} h={off.h}>
        <Seg a={P(GQ, -1, 0)} b={P(GQ, 1, 0)} color={C.primary} width={14} opacity={bottomGlow} />
        <Dots pts={[cd, cl]} opacity={pulse(f, at(scene, 2, 0.1), 60)} />
      </Base>
      <Pill x={900} y={110} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 34 }}>AMC 8-style</Pill>
      <div style={{ position: 'absolute', left: 900, top: 180, width: 960, background: C.card, borderRadius: 32, padding: '24px 38px', fontSize: 42, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0)) }}>
        A rectangle sits inside a half circle with <Mark on={at(scene, 1, 0.3)}>radius 6</Mark>. Its <Mark on={at(scene, 1, 0.5)}>bottom side lies on the diameter</Mark> and its{' '}
        <Mark on={at(scene, 2, 0.1)}>two top corners are on the arc</Mark>. The rectangle is <Mark on={at(scene, 2, 0.3)}>twice as wide as it is tall</Mark>. What is its <Mark on={at(scene, 2, 0.7)}>area</Mark>?
      </div>
      <Tag x={900} y={600} color={C.primary} start={at(scene, 2, 0.35)} size={48}>
        width = 2 × height
      </Tag>
      <ChoicePanel x={90} y={730} start={(i) => at(scene, 3, 0.15 + i * 0.12)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, at(scene, 0, 0.25), 60);
  const th = Math.PI * (1 - sw);
  const O = P(G0, 0, 0);
  const dot = P(G0, Math.cos(th), Math.sin(th));
  const q = P(G0, 0, off.h);
  return (
    <>
      <Base g={G0} hw={off.hw} h={off.h} numOp={0} fill={ease(f, at(scene, 1, 0.5), 14)}>
        <Seg a={O} b={dot} color={C.violet} width={10} opacity={0.9} />
        <circle cx={dot[0]} cy={dot[1]} r={14} fill={C.violet} />
        <Label p={[(O[0] + dot[0]) / 2 - 36, (O[1] + dot[1]) / 2 - 40]} text="6" color={C.violet} size={56} opacity={ease(f, at(scene, 0, 0.3), 8)} />
        <Label p={[q[0], q[1] - 44]} text="?" color={C.red} size={64} opacity={ease(f, at(scene, 1, 0.2), 10)} />
        <Label p={[P(G0, off.hw, 0)[0] + 48, P(G0, off.hw, off.h / 2)[1]]} text="?" color={C.red} size={64} opacity={ease(f, at(scene, 1, 0.3), 10)} />
      </Base>
      <Check2 y={300} start={at(scene, 0, 0.5)} color={C.primary} mark="✓">radius: 6</Check2>
      <Check2 y={410} start={at(scene, 1, 0.1)} color={C.red} mark="?">the rectangle&apos;s sides</Check2>
      <Check2 y={520} start={at(scene, 1, 0.5)} color={C.red} mark="?">the area inside it</Check2>
    </>
  );
};

const makePause = (fig: () => React.ReactNode, caption: () => React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {fig()}
      <div style={{ position: 'absolute', left: withChoices ? 820 : PX, top: withChoices ? 250 : 130, width: 800, ...fadeUp(f, 6) }}>{caption()}</div>
      <Countdown scene={scene} seconds={5} x={withChoices ? 1560 : 1680} y={420} tick={TICK} />
      {withChoices && <ChoicePanel x={90} y={730} />}
    </>
  );
};

// ----- Solution 1 -----
const tr = rc(TH_A1);

const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, at(scene, 0, 0.1), 30);
  const s = rc(lerp(TH_A0, TH_A1, t));
  return (
    <>
      <Base g={G0} hw={s.hw} h={s.h} numOp={1 - ease(f, at(scene, 0, 0.1), 10)} oLabel={1}>
        <TriLayer
          g={G0}
          hw={s.hw}
          h={s.h}
          baseLab="h"
          topLab="2h"
          sideLabOp={ease(f, at(scene, 0, 0.45), 10)}
          topLabOp={ease(f, at(scene, 0, 0.8), 10)}
          mirror={ease(f, at(scene, 1, 0.3), 14)}
          corners={pulse(f, at(scene, 1, 0.05), 50)}
          base={ease(f, at(scene, 2, 0.3), 12)}
          baseLabOp={ease(f, at(scene, 2, 0.7), 10)}
          ray={ease(f, at(scene, 3, 0.2), 24)}
          tri={ease(f, at(scene, 4, 0.1), 14)}
          mark={ease(f, at(scene, 4, 0.2), 10)}
          side={ease(f, at(scene, 4, 0.1), 12)}
        />
      </Base>
      <Row y={250} start={at(scene, 0, 0.5)} color={AMBER}>height = h</Row>
      <Row y={340} start={at(scene, 0, 0.85)} color={C.primary}>width = 2h</Row>
      <Row y={430} start={at(scene, 1, 0.4)}>corners are mirror images</Row>
      <Row y={520} start={at(scene, 2, 0.3)}>
        center to the side = <span style={{ color: BLUE }}>h</span>
      </Row>
      <Row y={610} start={at(scene, 3, 0.4)} color={C.violet}>radius to a corner = 6</Row>
      <Row y={700} start={at(scene, 4, 0.4)}>a right triangle!</Row>
    </>
  );
};

const triFig = (g: G, extra: Partial<TriProps> = {}) => <TriLayer g={g} hw={tr.hw} h={tr.h} ray={1} tri={1} mark={1} mirror={1} base={1} side={1} baseLab="h" baseLabOp={1} sideLabOp={1} topLabOp={1} {...extra} />;

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = (i: number) => 215 + 85 * i;
  const endL = at(scene, 3, 0.93);
  const glow = pulse(f, at(scene, 2, 0.1), 60);
  return (
    <>
      <Base g={G0} hw={tr.hw} h={tr.h} numOp={0} fill={ease(f, at(scene, 1, 0.3), 14)}>
        {triFig(G0)}
      </Base>
      <Eq y={y(0)} start={at(scene, 0, 0.3)} tex="h^2 + h^2 = 6^2" />
      <Eq y={y(1)} start={at(scene, 0, 0.65)} tex="2h^2 = 6 \times 6" />
      <Eq y={y(2)} start={at(scene, 1, 0.3)} tex="\text{area} = 2h \times h" />
      <Eq y={y(3)} start={at(scene, 1, 0.65)} tex="\text{area} = 2h^2" />
      <div style={{ opacity: glow }}>
        <Boxed x={PX - 20} y={y(1) - 6} w={420} h={84} start={at(scene, 2, 0.05)} color={C.violet} />
        <Boxed x={PX - 20} y={y(3) - 6} w={420} h={84} start={at(scene, 2, 0.05)} color={C.violet} />
      </div>
      <Eq y={y(4)} start={at(scene, 2, 0.45)} tex="\text{area} = 6 \times 6" />
      <Eq y={y(5)} start={at(scene, 3, 0.2)} color={C.green} size={72} tex="\text{area} = 36" />
      <Row y={y(6) + 20} start={at(scene, 4, 0.2)} color={C.muted} size={44}>
        h itself stays <span style={{ color: C.red }}>?</span>
      </Row>
      <Confetti x={1700} y={420} start={endL} seed={4} />
      <Answer x={1700} y={420} value="C" start={endL} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----
const Tri4: React.FC<{ g: G; show: number }> = ({ g, show }) => {
  const O = P(g, 0, 0);
  const BL = P(g, -tr.hw, -tr.h);
  const BR = P(g, tr.hw, -tr.h);
  const TR = P(g, tr.hw, tr.h);
  const TL = P(g, -tr.hw, tr.h);
  return (
    <>
      <path d={polyPath([O, TL, TR])} fill={C.violet} opacity={0.3 * show} />
      <path d={polyPath([O, TR, BR])} fill={AMBER} opacity={0.3 * show} />
      <path d={polyPath([O, BR, BL])} fill={C.primary} opacity={0.3 * show} />
      <path d={polyPath([O, BL, TL])} fill={C.red} opacity={0.22 * show} />
    </>
  );
};

type MirProps = { flip?: number; joined?: number; lab?: number; diag?: number; right?: number; fives?: number; tri4?: number; upper?: number };
const MirrorFig: React.FC<MirProps> = ({ flip = 0, joined = 0, lab = 0, diag = 0, right = 0, fives = 0, tri4 = 0, upper = 0 }) => {
  const g = GM;
  const O = P(g, 0, 0);
  const BL = P(g, -tr.hw, -tr.h);
  const BR = P(g, tr.hw, -tr.h);
  const TR = P(g, tr.hw, tr.h);
  const TL = P(g, -tr.hw, tr.h);
  const sy = 1 - 2 * flip;
  const half = `M ${O[0] - g.R} ${O[1]} A ${g.R} ${g.R} 0 0 1 ${O[0] + g.R} ${O[1]} Z`;
  const rect = polyPath([P(g, -tr.hw, 0), P(g, tr.hw, 0), TR, TL]);
  const Half = () => (
    <>
      <path d={half} fill={GREY} />
      <path d={rect} fill={C.card} />
      <path d={half} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={rect} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    </>
  );
  return (
    <Stage>
      <Half />
      <g transform={`translate(0 ${O[1]}) scale(1 ${sy}) translate(0 ${-O[1]})`}>
        <Half />
      </g>
      <Tri4 g={g} show={tri4} />
      <path d={polyPath([BL, BR, TR, TL])} fill="none" stroke={AMBER} strokeWidth={10} strokeLinejoin="round" opacity={joined} />
      <path d={rect} fill="none" stroke={C.green} strokeWidth={14} strokeLinejoin="round" opacity={upper} />
      <Seg a={P(g, -1, 0)} b={P(g, 1, 0)} color={C.muted} width={4} dashed opacity={flip > 0 ? 1 : 0} />
      <Seg a={P(g, -1, 0)} b={P(g, 1, 0)} color={C.ink} width={5} opacity={flip > 0 ? 0 : 1} />
      <Seg a={BL} b={TR} color={C.ink} width={8} progress={diag} />
      <Seg a={TL} b={BR} color={C.ink} width={8} progress={diag} />
      <RightMark p={O} a={TR} b={TL} size={30} opacity={right} />
      <circle cx={O[0]} cy={O[1]} r={9} fill={C.ink} />
      <Label p={[O[0] + 6, O[1] + 40]} text="O" size={44} opacity={1 - diag} />
      <Label p={[O[0], TL[1] - 46]} text="2h" color={C.primary} size={56} opacity={lab} />
      <Label p={[TR[0] - 34, (TR[1] + O[1]) / 2]} text="h" color={AMBER} size={56} opacity={lab * (1 - fives)} />
      <Label p={[TR[0] - 34, (BR[1] + O[1]) / 2]} text="h" color={AMBER} size={56} opacity={lab * (1 - fives)} />
      <Label p={[(O[0] + TL[0]) / 2 + 24, (O[1] + TL[1]) / 2 - 40]} text="6" color={C.ink} size={56} opacity={fives} />
      <Label p={[(O[0] + TR[0]) / 2 - 24, (O[1] + TR[1]) / 2 - 40]} text="6" color={C.ink} size={56} opacity={fives} />
    </Stage>
  );
};

const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = (i: number) => 165 + 70 * i;
  return (
    <>
      <MirrorFig
        flip={ease(f, at(scene, 0, 0.35), 34)}
        joined={ease(f, at(scene, 1, 0.5), 14) * (1 - ease(f, at(scene, 3, 0.1), 10))}
        lab={ease(f, at(scene, 2, 0.3), 10)}
        diag={ease(f, at(scene, 3, 0.1), 18)}
        tri4={ease(f, at(scene, 3, 0.6), 14)}
        right={ease(f, at(scene, 3, 0.8), 10)}
        fives={ease(f, at(scene, 4, 0.2), 8)}
        upper={ease(f, at(scene, 5, 0.1), 12)}
      />
      <Row y={y(0)} start={at(scene, 0, 0.4)} color={C.muted}>flip over the diameter</Row>
      <Row y={y(1)} start={at(scene, 1, 0.4)}>full circle, one joined shape</Row>
      <Row y={y(2)} start={at(scene, 2, 0.4)} color={C.primary}>2h by 2h: a square!</Row>
      <Row y={y(3)} start={at(scene, 3, 0.4)}>4 matching right triangles</Row>
      <Eq y={480} start={at(scene, 4, 0.6)} color={C.violet} tex="\dfrac{6 \times 6}{2} = 18" />
      <Eq y={640} start={at(scene, 5, 0.5)} color={C.green} tex="18 + 18 = 36" />
      <Tag x={PX} y={740} color={C.violet} start={at(scene, 6, 0.4)} size={38}>
        half circle? mirror it to a full circle
      </Tag>
    </>
  );
};

// ----- Traps -----
const TrapCard: React.FC<{ letter: string; value: string; start: number; end: number }> = ({ letter, value, start, end }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 900, top: 150, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 26, padding: '8px 36px 8px 12px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', border: `4px solid ${C.red}`, whiteSpace: 'nowrap', fontSize: 58, fontWeight: 900, ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 8)) }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 18, width: 74, height: 74, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      {value}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const g = GT;
  const O = P(g, 0, 0);
  const T = P(g, tr.hw, tr.h);
  const h = tr.h;
  const fade = (i: number) => 1 - ease(f, n(i, 0), 8);
  const A = ease(f, n(0, 0.3), 14) * fade(1);
  const E = ease(f, n(1, 0.3), 20) * fade(2);
  const rad = ease(f, n(2, 0.2), 14) * fade(3);
  const hb = Math.sqrt(1 / 3); // choice B: 2h^2 = 24 -> corner at 0.816 r
  const hd = Math.sqrt(2 / 3); // choice D: 2h^2 = 48 -> corner at 1.155 r
  const rectGhost = (hh: number, p: number, op: number) => {
    const pts = [P(g, -hh, 0), P(g, -hh, hh), P(g, hh, hh), P(g, hh, 0)];
    const segs: Array<[Pt, Pt]> = [[pts[0], pts[1]], [pts[1], pts[2]], [pts[2], pts[3]]];
    return segs.map(([a, c], i) => <Seg key={i} a={a} b={c} color={C.red} width={8} dashed progress={Math.max(0, Math.min(1, p * 3 - i))} opacity={op} />);
  };
  const cB = P(g, hb, hb);
  const cD = P(g, hd, hd);
  return (
    <>
      <Base g={g} hw={tr.hw} h={tr.h} numOp={0} oLabel={0}>
        {/* A: the h by h half */}
        <path d={polyPath([O, P(g, tr.hw, 0), T, P(g, 0, h)])} fill={C.red} opacity={0.3 * A} />
        {/* E: the whole mirrored square */}
        <g opacity={E}>
          <path d={polyPath([P(g, -tr.hw, 0), P(g, tr.hw, 0), P(g, tr.hw, -h), P(g, -tr.hw, -h)])} fill={C.red} opacity={0.2} />
          <path d={polyPath([P(g, -tr.hw, h), P(g, tr.hw, h), P(g, tr.hw, -h), P(g, -tr.hw, -h)])} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="14 12" />
        </g>
        {/* radius to the corner for the area = corner distance squared row */}
        <Seg a={O} b={T} color={C.violet} width={10} opacity={rad} />
        {/* B and D */}
        {rectGhost(hb, ease(f, n(3, 0.2), 20), fade(4))}
        <circle cx={cB[0]} cy={cB[1]} r={14} fill={C.red} opacity={ease(f, n(3, 0.5), 8) * fade(4)} />
        <path d={`M ${P(g, -hb, 0)[0]} ${P(g, -hb, 0)[1]} L ${P(g, -hb, hb)[0]} ${P(g, -hb, hb)[1]} L ${cB[0]} ${cB[1]} L ${P(g, hb, 0)[0]} ${P(g, hb, 0)[1]}`} fill="none" stroke="none" />
        {rectGhost(hd, ease(f, n(4, 0.2), 20), 1)}
        <circle cx={cD[0]} cy={cD[1]} r={14} fill={C.red} opacity={ease(f, n(4, 0.5), 8)} />
      </Base>
      <TrapCard letter="A" value="18" start={n(0, 0.05)} end={n(1, 0)} />
      <Row y={300} start={n(0, 0.4)} color={C.red} opacity={fade(1)}>h × h: only half the rectangle</Row>
      <TrapCard letter="E" value="72" start={n(1, 0.05)} end={n(2, 0)} />
      <Row y={300} start={n(1, 0.4)} color={C.red} opacity={fade(2)}>the whole mirrored square</Row>
      <Eq x={900} y={300} start={n(2, 0.3)} opacity={fade(3)} tex="2h^2 = \text{area}" />
      <Eq x={900} y={400} start={n(2, 0.7)} opacity={fade(3)} tex="2h^2 = (\text{center to corner})^2" size={52} />
      <TrapCard letter="B" value="24" start={n(3, 0.05)} end={n(4, 0)} />
      <Tag x={900} y={300} color={C.red} start={n(3, 0.4)} opacity={fade(4)} size={48}>24 {'<'} 36</Tag>
      <Row y={400} start={n(3, 0.7)} color={C.red} opacity={fade(4)}>the corner falls short of the arc</Row>
      <TrapCard letter="D" value="48" start={n(4, 0.05)} end={n(5, 0)} />
      <Tag x={900} y={300} color={C.red} start={n(4, 0.4)} size={48}>48 {'>'} 36</Tag>
      <Row y={400} start={n(4, 0.7)} color={C.red}>the corner pokes out of the arc</Row>
    </>
  );
};

// ----- Variant -----
const vOff = rc(TH_V0);
const vTr = rc(TH_V1);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Base g={G0} hw={vOff.hw} h={vOff.h} num="10" />
      <Text x={PX} y={260} w={780} size={72} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.3))}>radius 10</Text>
      <Tag x={PX} y={390} color={C.primary} start={at(scene, 0, 0.6)} size={48}>width = 6 × height</Tag>
      <Eq y={520} start={at(scene, 1, 0.4)} size={72} tex="\text{area} = \,?" />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = (i: number) => 215 + 85 * i;
  const t = ease(f, at(scene, 0, 0.1), 30);
  const s = rc(lerp(TH_V0, TH_V1, t));
  const end4 = at(scene, 4, 0.93);
  return (
    <>
      <Base g={G0} hw={s.hw} h={s.h} numOp={1 - ease(f, at(scene, 0, 0.1), 10)} fill={ease(f, at(scene, 3, 0.6), 14)}>
        <TriLayer
          g={G0}
          hw={s.hw}
          h={s.h}
          rayLabel="10"
          topLab="6h"
          baseLab="3h"
          sideLab="h"
          topLabOp={ease(f, at(scene, 0, 0.5), 10)}
          baseLabOp={ease(f, at(scene, 0, 0.8), 10)}
          sideLabOp={ease(f, at(scene, 0, 0.2), 10)}
          base={ease(f, at(scene, 0, 0.7), 10)}
          side={ease(f, at(scene, 1, 0.1), 10)}
          ray={ease(f, at(scene, 1, 0.3), 20)}
          tri={ease(f, at(scene, 1, 0.5), 14)}
          mark={ease(f, at(scene, 1, 0.6), 10)}
        />
      </Base>
      <Eq y={y(0)} start={at(scene, 2, 0.05)} tex="(3h)^2 + h^2 = 10^2" />
      <Eq y={y(1)} start={at(scene, 2, 0.3)} tex="9h^2 + h^2 = 100" />
      <Eq y={y(2)} start={at(scene, 2, 0.7)} tex="10h^2 = 100" />
      <Eq y={y(3)} start={at(scene, 3, 0.2)} tex="h^2 = 10" />
      <Eq y={y(4)} start={at(scene, 3, 0.6)} tex="\text{area} = 6h \times h = 6h^2" />
      <Eq y={y(5)} start={at(scene, 4, 0.15)} color={C.green} size={72} tex="6 \times 10 = 60" />
      <Confetti x={1700} y={420} start={end4} seed={7} />
      <Sequence from={end4} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0.02));
  const T = P(G0, tr.hw, tr.h);
  const O = P(G0, 0, 0);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Base g={G0} hw={tr.hw} h={tr.h} numOp={0}>
          <Seg a={O} b={T} color={C.violet} width={12} progress={ease(f, at(scene, 0, 0.3), 16)} />
          <circle cx={T[0]} cy={T[1]} r={13} fill={C.violet} opacity={ease(f, at(scene, 0, 0.5), 8)} />
          <path d={polyPath([O, P(G0, tr.hw, 0), T])} fill={C.violet} opacity={0.16 * ease(f, at(scene, 1, 0.1), 14)} />
          <RightMark p={P(G0, tr.hw, 0)} a={O} b={T} opacity={ease(f, at(scene, 1, 0.15), 10)} />
        </Base>
        <Text x={PX} y={300} w={800} size={56} weight={900} color={C.ink} style={fadeUp(f, at(scene, 0, 0.25))}>
          A corner on a circle is one <span style={{ color: C.violet }}>radius</span> from the center
        </Text>
        <Tag x={PX} y={600} color={C.violet} start={at(scene, 1, 0.3)} size={40}>
          radius → right triangle → Pythagoras
        </Tag>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    () => <Base g={GQ} hw={off.hw} h={off.h} />,
    () => (
      <>
        <Eq x={0} y={0} start={0} size={72} tex="\text{area} = \,?" />
        <div style={{ height: 100 }} />
        <Tag x={0} y={110} color={C.primary} start={6} size={48}>width = 2 × height</Tag>
      </>
    ),
    true,
  ),
  triangle: Triangle,
  area: Area,
  mirror: Mirror,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    () => <Base g={G0} hw={vOff.hw} h={vOff.h} num="10" />,
    () => (
      <>
        <div style={{ fontSize: 72, fontWeight: 900, color: C.violet, marginBottom: 24 }}>radius 10</div>
        <Tex tex="\text{area} = \,?" size={72} />
        <Tag x={0} y={235} color={C.primary} start={6} size={48}>width = 6 × height</Tag>
      </>
    ),
    false,
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale rectangle under the arch and the 6. No h, no radius to a corner, no answer.
export const Thumb: React.FC = () => {
  const g: G = { ox: 340, oy: 480, R: 300 };
  const O = P(g, 0, 0);
  const E = P(g, 1, 0);
  const half = `M ${O[0] - g.R} ${O[1]} A ${g.R} ${g.R} 0 0 1 ${O[0] + g.R} ${O[1]} Z`;
  const rect = polyPath([P(g, -off.hw, 0), P(g, off.hw, 0), P(g, off.hw, off.h), P(g, -off.hw, off.h)]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How Much</span>, <span key="b" style={{ color: C.red }}>Fits?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={half} fill={GREY} />
        <path d={rect} fill={C.card} />
        <path d={half} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <path d={rect} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={O[0]} cy={O[1]} r={9} fill={C.ink} />
        <path d={`M ${O[0] + 4} ${O[1] + 24} L ${O[0] + 4} ${O[1] + 50} L ${E[0] - 4} ${O[1] + 50} L ${E[0] - 4} ${O[1] + 24}`} stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Label p={[(O[0] + E[0]) / 2, O[1] + 110]} text="6" color={C.violet} size={90} />
      </svg>
    </ThumbFrame>
  );
};
