import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-25-circle-pokes-out-below';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const S3 = Math.sqrt(3);

// ---------- geometry: main view (maths plane, y up, O = origin, 56 px per unit) ----------
const M = (x: number, y: number): Pt => [480 + 56 * x, 470 - 56 * y];
const PA = M(0, 6);
const PB = M(-3 * S3, -3);
const PC = M(3 * S3, -3);
const PO = M(0, 0);
const PP = M(0, -2);
const PD = M(0, -6);
const PT = M(-2 * S3, 0);
const PT2 = M(2 * S3, 0);
const PP2 = M(-4 * S3, 2);
const PB1 = M(-4 * S3, -6);
const PC1 = M(4 * S3, -6);
const RBIG = 336;
const RSM = 224;
const R6END: Pt = [809, 540];

// variant view (tip at top, 44 px per unit)
const VT: Pt = [480, 120];
const VL: Pt = [150, 692];
const VR: Pt = [810, 692];
const VP: Pt = [480, 560];
const VRAD = 220;

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const poly = (...p: Pt[]) => `M ${p.map((q) => q.join(' ')).join(' L ')} Z`;

// ---------- SVG helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 6, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

const Circ: React.FC<{ c: Pt; r: number; color: string; w?: number; fill?: string; fo?: number; o?: number; dash?: string }> = ({ c, r, color, w = 4, fill, fo = 0.14, o = 1, dash }) =>
  o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill={fill ?? 'none'} fillOpacity={fill ? fo : undefined} stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} />;

const RightBox: React.FC<{ at: Pt; toward: Pt; along: Pt; o?: number; s?: number }> = ({ at: t, toward, along, o = 1, s = 24 }) => {
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return o <= 0 ? null : <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Angle arc at c from math angle a0 to a1 (degrees, y up). */
const Arc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; o?: number; w?: number }> = ({ c, r, a0, a1, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const q = (a: number): Pt => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];
  const s = q(a0);
  const e = q(a1);
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${a1 > a0 ? 0 : 1} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

/** n equal tick marks across the middle of pq. */
const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o?: number }> = ({ p, q, n, color, o = 1 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const [mx, my] = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 16;
        return <line key={i} x1={mx + ux * c - uy * 16} y1={my + uy * c + ux * 16} x2={mx + ux * c + uy * 16} y2={my + uy * c - ux * 16} />;
      })}
    </g>
  );
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; p?: number; w?: number }> = ({ a, b, color, o = 1, p = 1, w = 7 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number) => `${e[0] - 22 * Math.cos(ang + s)} ${e[1] - 22 * Math.sin(ang + s)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d={`M ${h(0.5)} L ${e[0]} ${e[1]} L ${h(-0.5)}`} />
    </g>
  );
};

/** Vertical bracket at x from y0 to y1, label on the side given by dir (-1 left, 1 right). */
const Bracket: React.FC<{ x: number; y0: number; y1: number; text: string; color: string; dir: number; o?: number }> = ({ x, y0, y1, text, color, dir, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${x - dir * 12} ${y0} L ${x} ${y0} L ${x} ${y1} L ${x - dir * 12} ${y1}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[x + dir * 50, (y0 + y1) / 2]} text={text} color={color} size={54} />
    </g>
  );

// ---------- base figures ----------
const Base: React.FC<{ small?: number; below?: number; faint?: number; o?: boolean; children?: React.ReactNode }> = ({ small = 1, below = 0, faint = 1, o = true, children }) => (
  <>
    <defs>
      <clipPath id="belowBC">
        <rect x={0} y={PB[1]} width={1000} height={400} />
      </clipPath>
    </defs>
    <path d={poly(PA, PB, PC)} fill={C.card} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <Circ c={PO} r={RBIG} color="#333333" w={4} o={faint} />
    <Circ c={PP} r={RSM} color={GREEN} w={5} fill={GREEN} o={small} />
    {below > 0 && <circle cx={PP[0]} cy={PP[1]} r={RSM} fill={GREEN} fillOpacity={0.4 * below} clipPath="url(#belowBC)" />}
    <Seg a={PO} b={R6END} color="#333333" w={5} o={faint} />
    <Lbl p={[774, 498]} text="6" o={faint} />
    {o && <Dot p={PO} />}
    {o && <Lbl p={[512, 446]} text="O" o={faint} />}
    {children}
    <Lbl p={[540, 168]} text="A" />
    <Lbl p={[142, 676]} text="B" />
    <Lbl p={[818, 676]} text="C" />
  </>
);

const PBase: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Base>
    <Dot p={PP} />
    <Lbl p={[516, 598]} text="P" />
    {children}
  </Base>
);

const VBase: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <path d={`M ${VT[0]} ${VT[1]} L ${VL[0]} ${VL[1]} A 660 660 0 0 0 ${VR[0]} ${VR[1]} Z`} fill={C.card} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <Circ c={VP} r={VRAD} color={GREEN} w={5} fill={GREEN} />
    {children}
  </>
);

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 980, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; color?: string; start: number; children: React.ReactNode; size?: number }> = ({ x = 980, y, w = 880, color = VIO, start, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if ((s.opacity as number) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, ...s, background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 28px', fontSize: size, fontWeight: 800, color, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', lineHeight: 1.3 }}>
      {children}
    </div>
  );
};

type ChipState = { tex: string; start: number; right?: number; wrong?: number };
const CH = ['2', '3', '4', '6', '8'];
const ChoiceChips: React.FC<{ x: number; y: number; items: ChipState[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '10px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ opacity: 0.6, fontSize: 32 }}>{'ABCDE'[i]}</span>
            <Tex tex={c.tex} size={50} />
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const QCard: React.FC<{ y?: number; marks?: number[] }> = ({ y = 130, marks }) => {
  const f = useCurrentFrame();
  const m = (i: number, kids: React.ReactNode) => (marks ? <Mark on={marks[i]}>{kids}</Mark> : <>{kids}</>);
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 900, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 38, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {m(0, <>Equilateral triangle <Tex tex="ABC" size={48} /> is inscribed in a circle of radius <Tex tex="6" size={48} />.</>)}{' '}
      {m(1, <>A smaller circle is tangent to sides <Tex tex="\overline{AB}" size={48} /> and <Tex tex="\overline{AC}" size={48} /> and is tangent to the big circle from the inside.</>)}{' '}
      {m(2, <>What is the radius of the smaller circle?</>)}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sides = pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.7));
  const bc = ease(f, at(scene, 0, 0.7), 8);
  const pop = ease(f, at(scene, 0, 0.78), 10);
  const q = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <Stage>
        <Base below={pop} o>
          <Seg a={PA} b={PB} color={GREEN} w={13} o={sides * 0.9} />
          <Seg a={PA} b={PC} color={GREEN} w={13} o={sides * 0.9} />
          <Seg a={PB} b={PC} color={RED} w={9} o={bc * (1 - pop * 0.5)} dash="16 10" />
          <Arrow a={PP} b={M(1.6, -2 - 1.6)} color={GREEN} o={q} />
          <Lbl p={[PP[0] - 10, PP[1] - 20]} text="?" color={GREEN} size={80} o={q} />
        </Base>
      </Stage>
      <Text x={1000} y={300} w={820} size={60} weight={900} color={GREEN} style={fadeUp(f, at(scene, 0, 0.3))}>
        hugs two sides
      </Text>
      <Text x={1000} y={420} w={820} size={60} weight={900} color={RED} style={fadeUp(f, at(scene, 0, 0.75))}>
        pokes out of the third
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = ease(f, at(scene, 1, 0.2), 10) * (1 - ease(f, at(scene, 2, 0.0), 10));
  const big = ease(f, at(scene, 2, 0.1), 10) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const c1 = pulse(f, at(scene, 3, 0.35), at(scene, 3, 0.5));
  const c2 = pulse(f, at(scene, 3, 0.55), at(scene, 3, 0.7));
  const c3 = pulse(f, at(scene, 3, 0.75), at(scene, 3, 0.95));
  const goal = ease(f, at(scene, 4, 0.1), 10);
  const bot: Pt = [480, 806];
  return (
    <>
      <QCard marks={[at(scene, 1, 0.1), at(scene, 3, 0.1), at(scene, 4, 0.1)]} />
      <ChoiceChips x={960} y={560} items={CH.map((tex, i) => ({ tex, start: at(scene, 5, 0.05 + i * 0.16) }))} />
      <Stage>
        <Base>
          <path d={poly(PA, PB, PC)} fill="none" stroke={GREEN} strokeWidth={13} strokeLinejoin="round" opacity={tri * 0.8} />
          <Ticks p={PA} q={PB} n={1} color={GREEN} o={tri} />
          <Ticks p={PA} q={PC} n={1} color={GREEN} o={tri} />
          <Ticks p={PB} q={PC} n={1} color={GREEN} o={tri} />
          <Circ c={PO} r={RBIG} color={VIO} w={11} o={big * 0.8} />
          <Dot p={PA} color={VIO} r={13} o={big} />
          <Dot p={PB} color={VIO} r={13} o={big} />
          <Dot p={PC} color={VIO} r={13} o={big} />
          <Ring p={M(-3 * S3 / 2 - 0.05, 1.5)} color={GREEN} o={c1} r={34} />
          <Ring p={M(3 * S3 / 2 + 0.05, 1.5)} color={GREEN} o={c2} r={34} />
          <Ring p={bot} color={GREEN} o={c3} r={34} />
          <Arrow a={PP} b={M(1.6, -2 - 1.6)} color={GREEN} o={goal} />
          <Lbl p={[PP[0] - 10, PP[1] - 20]} text="r = ?" color={GREEN} size={52} o={goal} />
        </Base>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sides = ease(f, at(scene, 0, 0.15), 10);
  const bc = ease(f, at(scene, 1, 0.1), 10);
  const rad = ease(f, at(scene, 2, 0.5), 10);
  const k1 = pulse(f, at(scene, 0, 0.2), at(scene, 0, 0.35));
  return (
    <>
      <Stage>
        <Base>
          <Seg a={PA} b={PB} color={GREEN} w={13} o={sides * 0.85} />
          <Seg a={PA} b={PC} color={GREEN} w={13} o={sides * 0.85} />
          <Dot p={M(-3 * S3 / 2 - 0.05, 1.5)} color={VIO} r={12} o={sides} />
          <Dot p={M(3 * S3 / 2 + 0.05, 1.5)} color={VIO} r={12} o={sides} />
          <Dot p={[480, 806]} color={VIO} r={12} o={sides} />
          <Ring p={[480, 806]} color={VIO} o={k1} r={34} />
          <Seg a={PB} b={PC} color={RED} w={8} dash="16 10" o={bc} />
          <Seg a={PP} b={M(4, -2)} color={GREEN} w={8} dash="14 10" o={rad} />
          <Dot p={PP} o={rad} />
          <Lbl p={[PP[0] + 112, PP[1] - 34]} text="r" color={GREEN} size={56} o={rad} />
        </Base>
      </Stage>
      <Check x={980} y={230} start={at(scene, 0, 0.1)}>AB</Check>
      <Check x={980} y={330} start={at(scene, 0, 0.3)}>AC</Check>
      <Check x={980} y={430} start={at(scene, 0, 0.55)}>big circle</Check>
      <Card x={980} y={560} w={760} color={RED} start={at(scene, 1, 0.1)}>BC: crosses, that's OK</Card>
    </>
  );
};

const makePause = (fig: 'main' | 'variant'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {fig === 'main' ? (
          <Base>
            <Lbl p={[PP[0] - 10, PP[1] - 20]} text="r = ?" color={GREEN} size={52} />
          </Base>
        ) : (
          <VBase>
            <Lbl p={[VP[0], VP[1]]} text="r = ?" color={GREEN} size={52} />
            <Lbl p={[715, 395]} text="15" />
          </VBase>
        )}
      </Stage>
      {fig === 'main' ? (
        <ChoiceChips x={960} y={150} items={CH.map((tex) => ({ tex, start: 0 }))} />
      ) : (
        <div style={{ position: 'absolute', left: 960, top: 110, width: 900, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0) }}>
          60° slice, straight edges <Tex tex="15" size={48} />. The crust is an arc centered at the tip. A round pepperoni touches both edges and the crust. Radius = ?
        </div>
      )}
      <Countdown scene={scene} seconds={5} x={1400} y={fig === 'main' ? 560 : 640} tick={TICK} />
    </>
  );
};

const Sol1Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p0 = ease(f, at(scene, 0, 0.5), 8);
  const perp = ease(f, at(scene, 1, 0.3), 14);
  const fade = 1 - ease(f, at(scene, 5, 0.3), 14);
  const dash = ease(f, at(scene, 2, 0.15), 18);
  const arcs = ease(f, at(scene, 2, 0.6), 10);
  const op = ease(f, at(scene, 3, 0.1), 8);
  const fold = ease(f, at(scene, 3, 0.35), 14) * (1 - ease(f, at(scene, 3, 0.8), 14));
  const ext = ease(f, at(scene, 4, 0.2), 14);
  const solid = ease(f, at(scene, 5, 0.3), 12);
  const six = ease(f, at(scene, 5, 0.3), 8) * (1 - ease(f, at(scene, 5, 0.9), 10));
  const foldX = 480 + (PC[0] - 480) * (1 - 2 * fold); // right half swings across the line
  return (
    <>
      <Stage>
        <Base o={false}>
          <Dot p={PP} o={p0} />
          <Lbl p={[516, 598]} text="P" o={p0} />
          <Seg a={PP} b={PT} color={GREEN} w={6} dash="12 8" p={perp} o={fade} />
          <Seg a={PP} b={PT2} color={GREEN} w={6} dash="12 8" p={perp} o={fade} />
          <Lbl p={[(PP[0] + PT[0]) / 2 - 20, (PP[1] + PT[1]) / 2 - 34]} text="r" color={GREEN} size={52} o={perp * fade} />
          <Lbl p={[(PP[0] + PT2[0]) / 2 + 20, (PP[1] + PT2[1]) / 2 - 34]} text="r" color={GREEN} size={52} o={perp * fade} />
          <RightBox at={PT} toward={PA} along={PP} o={perp * fade} s={18} />
          <RightBox at={PT2} toward={PA} along={PP} o={perp * fade} s={18} />
          <Seg a={PA} b={PP} color={VIO} w={5} dash="14 10" p={dash} o={0.9} />
          <Arc c={PA} r={80} a0={-120} a1={-90} color={VIO} o={arcs} />
          <Arc c={PA} r={100} a0={-90} a1={-60} color={VIO} o={arcs} />
          <Dot p={PO} o={op} />
          <Lbl p={[512, 446]} text="O" o={op} />
          {fold > 0 && <path d={poly(PA, [foldX, PC[1]], [480, PC[1]])} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={5} />}
          <Seg a={PP} b={PD} color={VIO} w={5} dash="14 10" p={ext} o={0.9} />
          <Dot p={PD} color={VIO} o={ext} />
          <Lbl p={[524, 820]} text="D" size={48} color={VIO} o={ext} />
          <Seg a={PA} b={PD} color={VIO} w={12} o={solid} />
          <Lbl p={[430, 300]} text="6" color={VIO} size={52} o={six} />
          <Lbl p={[430, 640]} text="6" color={VIO} size={52} o={six} />
        </Base>
      </Stage>
      <Eq y={180} tex={'AD = 2 \\cdot 6 = 12'} start={at(scene, 5, 0.45)} color={VIO} />
    </>
  );
};

const Sol1Touch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ins = ease(f, at(scene, 0, 0.1), 12);
  const rad = ease(f, at(scene, 1, 0.1), 10);
  const lit = ease(f, at(scene, 2, 0.1), 10);
  const glow = ease(f, at(scene, 2, 0.7), 12);
  const grey = ease(f, at(scene, 3, 0.15), 10);
  const dpulse = pulse(f, at(scene, 3, 0.45), at(scene, 3, 0.9));
  const pd = ease(f, at(scene, 4, 0.3), 10);
  const u: Pt = [Math.cos(0.61), -Math.sin(0.61)];
  const C0: Pt = [1250, 520];
  const Sp: Pt = [C0[0] + 300 * u[0], C0[1] + 300 * u[1]];
  const C1: Pt = [Sp[0] - 120 * u[0], Sp[1] - 120 * u[1]];
  const tan: Pt = [-u[1], u[0]];
  return (
    <>
      <Stage>
        <PBase>
          <Seg a={PA} b={PD} color={VIO} w={5 + 7 * glow} o={0.3 + 0.7 * glow} />
          <Dot p={PD} color={VIO} r={11} o={grey} />
          <Ring p={PD} color={VIO} o={dpulse} r={36} />
          <Lbl p={[524, 820]} text="D" size={48} color={VIO} o={grey} />
          <Ring p={[516, 167]} color={C.muted} o={grey} r={50} />
          <Seg a={PP} b={PD} color={GREEN} w={10} o={pd} />
          <Lbl p={[560, 700]} text="r" color={GREEN} size={54} o={pd} />
        </PBase>
        <g opacity={ins}>
          <rect x={940} y={170} width={940} height={660} rx={30} fill={C.card} stroke={C.line} strokeWidth={4} />
          <Circ c={C0} r={300} color="#333333" w={5} />
          <Circ c={C1} r={120} color={GREEN} w={5} fill={GREEN} />
          <Seg a={[Sp[0] - 180 * tan[0], Sp[1] - 180 * tan[1]]} b={[Sp[0] + 180 * tan[0], Sp[1] + 180 * tan[1]]} color={RED} w={5} dash="14 10" />
          <Seg a={C0} b={Sp} color="#333333" w={7} o={rad} />
          <Seg a={C1} b={Sp} color={GREEN} w={7} o={rad} />
          <RightBox at={Sp} toward={C1} along={[Sp[0] + tan[0], Sp[1] + tan[1]]} o={rad} s={26} />
          <Dot p={C0} color={VIO} r={9 + 6 * lit} o={0.3 + 0.7 * lit} />
          <Dot p={C1} color={VIO} r={9 + 6 * lit} o={0.3 + 0.7 * lit} />
          <Dot p={Sp} color={VIO} r={9 + 6 * lit} o={0.3 + 0.7 * lit} />
          <Seg a={[C0[0] - 100 * u[0], C0[1] - 100 * u[1]]} b={[Sp[0] + 70 * u[0], Sp[1] + 70 * u[1]]} color={VIO} w={5} o={lit * 0.9} dash="12 8" />
        </g>
      </Stage>
    </>
  );
};

const Sol1Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = ease(f, at(scene, 0, 0.35), 10);
  const rt = ease(f, at(scene, 1, 0.15), 10);
  const deg = ease(f, at(scene, 1, 0.45), 10);
  const fill = ease(f, at(scene, 1, 0.75), 10);
  const fl = ease(f, at(scene, 2, 0.35), 40);
  const s = 1 - 2 * fl; // 1 -> -1 : the fold about AB
  const fp: Pt = [PT[0] + s * (PP[0] - PT[0]), PT[1] + s * (PP[1] - PT[1])];
  const eq = ease(f, at(scene, 3, 0.2), 10);
  const tick = ease(f, at(scene, 3, 0.6), 10);
  const out = ease(f, at(scene, 4, 0.15), 12);
  const two = ease(f, at(scene, 5, 0.2), 10);
  const two2 = ease(f, at(scene, 5, 0.7), 10);
  const ghost = fl > 0.98 ? 1 : 0;
  return (
    <>
      <Stage>
        <PBase>
          <Seg a={PA} b={PD} color={VIO} w={4} dash="12 8" o={0.5} />
          <Seg a={PP} b={PT} color={GREEN} w={8} o={t0} />
          <Dot p={PT} color={VIO} r={11} o={t0} />
          <Lbl p={[(PP[0] + PT[0]) / 2 + 6, (PP[1] + PT[1]) / 2 + 40]} text="r" color={GREEN} size={52} o={t0} />
          <RightBox at={PT} toward={PA} along={PP} o={rt} s={22} />
          <Arc c={PA} r={90} a0={-120} a1={-90} color={VIO} o={deg} />
          <Lbl p={[374, 224]} text="30°" color={VIO} o={deg * (1 - eq)} />
          <path d={poly(PA, fp, PT)} fill={VIO} fillOpacity={0.3 * fill} stroke={VIO} strokeWidth={6} opacity={fill} strokeLinejoin="round" />
          <Lbl p={lerp([PT[0] - 34, PT[1] - 8], [PT[0] - 60, PT[1] + 24], ease(f, at(scene, 2, 0.1), 10))} text="T" color={VIO} o={t0} />
          {fl > 0 && <Dot p={PP2} color={VIO} r={11} />}
          <Lbl p={[PP2[0] - 30, PP2[1] - 44]} text="P′" color={VIO} o={ghost} />
          <Arc c={PA} r={110} a0={-120} a1={-60} color={VIO} o={eq} />
          <Ticks p={PA} q={PP} n={2} color={VIO} o={tick} />
          <Ticks p={PA} q={PP2} n={2} color={VIO} o={tick} />
          <path d={poly(PA, PP, PP2)} fill="none" stroke={VIO} strokeWidth={9} strokeLinejoin="round" opacity={out} />
          <Arc c={PP} r={60} a0={90} a1={150} color={RED} o={out} />
          <Arc c={PP2} r={60} a0={-30} a1={30} color={RED} o={out} />
          <RightBox at={PT} toward={PA} along={PP} o={two} s={22} />
          <RightBox at={PT} toward={PA} along={PP2} o={two} s={22} />
          <Lbl p={[105, 422]} text="2r" color={VIO} size={54} o={two} />
          <Lbl p={[420, 340]} text="2r" color={VIO} size={54} o={two2} />
        </PBase>
      </Stage>
      <Eq y={170} tex={'60^\\circ \\div 2 = 30^\\circ'} start={at(scene, 1, 0.45)} out={at(scene, 3, 0.2)} />
      <Eq y={170} tex={'30^\\circ + 30^\\circ = 60^\\circ'} start={at(scene, 3, 0.2)} />
      <Eq y={330} tex={'\\text{two equal sides, } 60^\\circ \\Rightarrow \\text{equilateral}'} size={50} start={at(scene, 4, 0.2)} />
      <Eq y={490} tex={'r + r = 2r'} start={at(scene, 5, 0.2)} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const br = ease(f, at(scene, 0, 0.35), 12);
  const hl = ease(f, at(scene, 1, 0.85), 8);
  const ch = ease(f, at(scene, 2, 0.0), 10);
  return (
    <>
      <Stage>
        <PBase>
          <Seg a={PA} b={PD} color={VIO} w={5} dash="14 10" o={0.8} />
          <Bracket x={445} y0={PA[1]} y1={PP[1]} text="2r" color={VIO} dir={-1} o={br} />
          <Bracket x={565} y0={PP[1]} y1={PD[1]} text="r" color={GREEN} dir={1} o={br} />
          <Lbl p={[700, 624]} text="OP = 8 − 6 = 2" color={C.muted} size={0} o={0} />
        </PBase>
      </Stage>
      <Eq y={150} tex={'2r + r = 3r'} start={at(scene, 0, 0.45)} />
      <Eq y={250} tex={'3r = 12'} start={at(scene, 1, 0.1)} />
      <Eq y={350} tex={'r = 4'} start={at(scene, 1, 0.5)} color={GREEN} />
      <ChoiceChips x={980} y={445} items={CH.map((tex, i) => ({ tex, start: 0, right: i === 2 ? at(scene, 1, 0.9) : undefined }))} />
      <Answer x={1700} y={250} value="C" start={at(scene, 1, 0.92)} chime={CHIME} />
      <Eq y={565} tex={'AP = 2 \\cdot 4 = 8'} start={at(scene, 2, 0.1)} size={52} />
      <Eq y={645} tex={'OP = 8 - 6 = 2'} start={at(scene, 2, 0.4)} size={52} />
      <Eq y={725} tex={'2 + 4 = 6 \\;\\checkmark'} start={at(scene, 2, 0.7)} size={52} color={C.green} />
      <div style={{ opacity: ch * 0 }} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tan = ease(f, at(scene, 0, 0.15), 14);
  const par = ease(f, at(scene, 0, 0.6), 10);
  const ext = ease(f, at(scene, 1, 0.1), 20);
  const ang = ease(f, at(scene, 1, 0.65), 10);
  const k1 = pulse(f, at(scene, 2, 0.15), at(scene, 2, 0.3));
  const k2 = pulse(f, at(scene, 2, 0.35), at(scene, 2, 0.5));
  const k3 = pulse(f, at(scene, 2, 0.55), at(scene, 2, 0.75));
  const tri = ease(f, at(scene, 3, 0.2), 12);
  const perp = ease(f, at(scene, 3, 0.55), 12);
  const hh = ease(f, at(scene, 5, 0.1), 12);
  const pill = ease(f, at(scene, 6, 0.2), 10);
  const D: Pt = [480, 806];
  return (
    <>
      <Stage>
        <PBase>
          <path d={poly(PP, PA, PB1)} fill={GREEN} fillOpacity={0.2 * tri} />
          <path d={poly(PP, PB1, PC1)} fill={VIO} fillOpacity={0.2 * tri} />
          <path d={poly(PP, PC1, PA)} fill={C.amber} fillOpacity={0.25 * tri} />
          <Seg a={PA} b={PD} color={VIO} w={3} o={0.6} />
          <Seg a={[60, D[1]]} b={[900, D[1]]} color={RED} w={6} p={tan} />
          <RightBox at={D} toward={PA} along={[D[0] + 1, D[1]]} o={tan} s={22} />
          <g opacity={par}>
            <RightBox at={mid(PB, PC)} toward={PD} along={PC} s={22} />
            <Arrow a={[580, 790]} b={[700, 790]} color={RED} w={5} />
            <Arrow a={[580, 622]} b={[700, 622]} color={RED} w={5} />
          </g>
          <Seg a={PA} b={PB1} color={VIO} w={9} p={ext} />
          <Seg a={PA} b={PC1} color={VIO} w={9} p={ext} />
          <Seg a={PB1} b={PC1} color={VIO} w={9} p={ext} />
          <Lbl p={[480, 230]} text="60°" color={VIO} o={ang * (1 - tri)} />
          <Lbl p={[172, 770]} text="60°" color={VIO} o={ang * (1 - tri)} />
          <Lbl p={[788, 770]} text="60°" color={VIO} o={ang * (1 - tri)} />
          <Ring p={PT} color={GREEN} o={k1} r={34} />
          <Ring p={PT2} color={GREEN} o={k2} r={34} />
          <Ring p={D} color={GREEN} o={k3} r={34} />
          <Seg a={PP} b={PA} color={C.ink} w={5} o={tri} />
          <Seg a={PP} b={PB1} color={C.ink} w={5} o={tri} />
          <Seg a={PP} b={PC1} color={C.ink} w={5} o={tri} />
          <Seg a={PP} b={PT} color={GREEN} w={6} dash="10 8" o={perp} />
          <Seg a={PP} b={PT2} color={GREEN} w={6} dash="10 8" o={perp} />
          <Seg a={PP} b={D} color={GREEN} w={6} dash="10 8" o={perp} />
          <Lbl p={[390, 520]} text="r" color={GREEN} o={perp} />
          <Lbl p={[570, 520]} text="r" color={GREEN} o={perp} />
          <Lbl p={[440, 720]} text="r" color={GREEN} o={perp} />
          <Ticks p={PA} q={PB1} n={1} color={VIO} o={perp} />
          <Ticks p={PA} q={PC1} n={1} color={VIO} o={perp} />
          <Ticks p={PB1} q={PC1} n={1} color={VIO} o={perp} />
          <Bracket x={420} y0={PA[1]} y1={D[1]} text="h" color={VIO} dir={-1} o={hh} />
        </PBase>
      </Stage>
      <Eq y={140} tex={'\\text{both } \\perp AD \\;\\Rightarrow\\; \\text{parallel}'} start={at(scene, 0, 0.6)} out={at(scene, 3, 0.1)} />
      <Eq y={140} tex={'\\text{each slice: base } s,\\ \\text{height } r'} size={50} start={at(scene, 3, 0.5)} />
      <Eq y={235} tex={'3 \\cdot \\tfrac{1}{2} \\cdot s \\cdot r = \\tfrac{1}{2} \\cdot s \\cdot h'} size={54} start={at(scene, 4, 0.15)} />
      <Eq y={330} tex={'h = 3r'} start={at(scene, 4, 0.65)} color={VIO} />
      <Eq y={420} tex={'h = AD = 12'} start={at(scene, 5, 0.1)} />
      <Eq y={510} tex={'3r = 12'} start={at(scene, 5, 0.4)} />
      <Eq y={600} tex={'r = 4 \\;\\checkmark'} start={at(scene, 5, 0.7)} color={C.green} />
      <Chime start={at(scene, 5, 1.0) + 3} />
      <div style={{ position: 'absolute', left: 980, top: 730, width: 900, whiteSpace: 'nowrap', opacity: pill }}>
        <Pill x={0} y={0} color={VIO}>only 2 sides touched → draw the 3rd</Pill>
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bOut = 1 - ease(f, at(scene, 4, 0.0), 10); // choice B extras leave before choice A
  const redC = ease(f, at(scene, 1, 0.3), 12) * bOut;
  const thin = ease(f, at(scene, 2, 0.3), 10) * bOut;
  const gap = ease(f, at(scene, 3, 0.3), 12) * bOut;
  const op = ease(f, at(scene, 4, 0.3), 10) * (1 - ease(f, at(scene, 5, 0.0), 10));
  const big = ease(f, at(scene, 5, 0.3), 10) * (1 - ease(f, at(scene, 6, 0.0), 10));
  const ap = ease(f, at(scene, 6, 0.3), 10);
  const touch: Pt = [334.5, 386];
  const wrongs = ease(f, at(scene, 0, 0.3), 8);
  return (
    <>
      <Stage>
        <PBase>
          <Circ c={PP} r={RSM} color={GREEN} w={4} o={0} />
          <Seg a={PA} b={PD} color={C.ink} w={3} o={0.4} />
          <Circ c={PO} r={168} color={RED} w={7} dash="16 10" fill={RED} fo={0.08} o={redC} />
          <Seg a={PO} b={touch} color={RED} w={6} o={thin} />
          <Dot p={touch} color={RED} o={thin} />
          <Seg a={PA} b={PO} color={RED} w={10} o={thin} />
          <Lbl p={[518, 264]} text="6" color={RED} o={thin} />
          <Lbl p={[392, 438]} text="3" color={RED} o={thin} />
          <Arrow a={[480, 638]} b={[480, 800]} color={RED} o={gap} w={7} />
          <Lbl p={[560, 726]} text="gap" color={RED} o={gap} />
          <Seg a={PO} b={PP} color={VIO} w={13} o={op} />
          <Lbl p={[518, 524]} text="2" color={VIO} o={op} />
          <Seg a={PO} b={R6END} color={VIO} w={12} o={big} />
          <Seg a={PA} b={PP} color={VIO} w={13} o={ap} />
        </PBase>
      </Stage>
      <ChoiceChips x={960} y={130} items={CH.map((tex, i) => ({ tex, start: 0, wrong: i === 2 ? undefined : at(scene, 0, 0.3 + i * 0.1) })).map((c, i) => (i === 2 ? { ...c, start: 0 } : c))} />
      <div style={{ opacity: wrongs * 0 }} />
      <Card y={270} color={RED} start={at(scene, 1, 0.1)}>
        B: 3 = 6 ÷ 2, a different circle
        <div style={{ opacity: ease(f, at(scene, 2, 0.3), 10) }}>AO = 6 = 2·3, so its radius is 3</div>
      </Card>
      <Card y={455} color={RED} start={at(scene, 4, 0.1)}>A: 2 = gap from O to P</Card>
      <Card y={575} color={RED} start={at(scene, 5, 0.1)}>D: 6 = big radius, r &lt; 6</Card>
      <Card y={695} color={RED} start={at(scene, 6, 0.1)}>E: 8 = A to P = 2r</Card>
    </>
  );
};

const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arc = ease(f, at(scene, 0, 0.3), 12);
  const crust = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9));
  const tipd = ease(f, at(scene, 1, 0.4), 10);
  const k1 = pulse(f, at(scene, 2, 0.25), at(scene, 2, 0.4));
  const k2 = pulse(f, at(scene, 2, 0.45), at(scene, 2, 0.6));
  const k3 = pulse(f, at(scene, 2, 0.65), at(scene, 2, 0.85));
  return (
    <>
      <Stage>
        <VBase>
          <Arc c={VT} r={90} a0={-120} a1={-60} color={VIO} o={arc} />
          <Lbl p={[480, 232]} text="60°" color={VIO} o={arc} />
          <Lbl p={[715, 395]} text="15" />
          <path d={`M ${VL[0]} ${VL[1]} A 660 660 0 0 0 ${VR[0]} ${VR[1]}`} fill="none" stroke={VIO} strokeWidth={14} opacity={crust * 0.7} />
          <Dot p={VT} color={VIO} r={13} o={tipd} />
          <Lbl p={[760, 96]} text="center of the crust" color={VIO} size={42} o={tipd} />
          <Ring p={[289.5, 450]} color={GREEN} o={k1} r={34} />
          <Ring p={[670.5, 450]} color={GREEN} o={k2} r={34} />
          <Ring p={[480, 780]} color={GREEN} o={k3} r={34} />
        </VBase>
      </Stage>
      <Card x={980} y={150} w={880} color={VIO} start={0}>
        60° slice, straight edges 15. The crust is an arc centered at the tip. A round pepperoni touches both edges and the crust. Radius = ?
      </Card>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mid0 = ease(f, at(scene, 0, 0.15), 14);
  const b1 = ease(f, at(scene, 0, 0.6), 10);
  const b2 = ease(f, at(scene, 1, 0.3), 10);
  const sw = ease(f, at(scene, 2, 0.15), 24);
  const whole = ease(f, at(scene, 2, 0.5), 10);
  const a = (-120 + 30 * sw) * (Math.PI / 180);
  const e: Pt = [VT[0] + 660 * Math.cos(a), VT[1] - 660 * Math.sin(a)];
  return (
    <>
      <Stage>
        <VBase>
          <Seg a={VT} b={[480, 780]} color={VIO} w={5} dash="14 10" p={mid0} o={0.9} />
          <Arc c={VT} r={70} a0={-120} a1={-90} color={VIO} o={mid0} />
          <Arc c={VT} r={90} a0={-90} a1={-60} color={VIO} o={mid0} />
          <Bracket x={445} y0={VT[1]} y1={VP[1]} text="2r" color={VIO} dir={-1} o={b1} />
          <Bracket x={540} y0={VP[1]} y1={780} text="r" color={GREEN} dir={1} o={b2} />
          {sw > 0 && sw < 1 && <Seg a={VT} b={e} color={RED} w={8} />}
          <Bracket x={225} y0={VT[1]} y1={780} text="15" color={C.ink} dir={-1} o={whole} />
        </VBase>
      </Stage>
      <Eq y={160} tex={'30^\\circ + 30^\\circ = 60^\\circ'} start={at(scene, 0, 0.3)} />
      <Eq y={330} tex={'\\cancel{2 \\cdot 15}'} start={at(scene, 2, 0.7)} color={RED} out={at(scene, 3, 0.0)} />
      <Eq y={330} tex={'3r = 15'} start={at(scene, 3, 0.1)} />
      <Eq y={450} tex={'r = 5'} start={at(scene, 3, 0.5)} color={GREEN} />
      <Answer x={1600} y={620} value="5" start={at(scene, 3, 0.92)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = ease(f, at(scene, 0, 0.1), 12);
  const o2 = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Stage>
        <PBase>
          <Seg a={PA} b={PP} color={VIO} w={13} o={o2} />
          <Seg a={PP} b={PD} color={GREEN} w={13} o={o2} />
          <Lbl p={[420, 340]} text="2r" color={VIO} size={54} o={o2} />
          <Lbl p={[560, 700]} text="r" color={GREEN} size={54} o={o2} />
        </PBase>
      </Stage>
      <div style={{ position: 'absolute', left: 950, top: 130, width: 930, height: 290, background: C.card, border: `6px solid ${VIO}`, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: o1, transform: `translateY(${(1 - o1) * 20}px)` }}>
        <svg width={330} height={290} viewBox="0 0 330 290" style={{ position: 'absolute', left: 10, top: 0 }}>
          <path d="M 165 30 L 40 250 L 290 250 Z" fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={165} cy={176} r={52} fill={GREEN} fillOpacity={0.18} stroke={GREEN} strokeWidth={5} />
          <line x1={165} y1={30} x2={165} y2={176} stroke={VIO} strokeWidth={6} />
          <text x={205} y={104} fill={VIO} fontFamily={NUNITO} fontWeight={900} fontSize={48}>2r</text>
        </svg>
        <div style={{ position: 'absolute', left: 350, top: 40, width: 550, fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
          60° corner: center is <span style={{ color: VIO }}>2r</span> from the tip
        </div>
      </div>
      <div style={{ position: 'absolute', left: 950, top: 460, width: 930, height: 230, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: o2, transform: `translateY(${(1 - o2) * 20}px)`, padding: '34px 40px', fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
        Touching circles: centers and touching spot on one line. <Tex tex="2r + r" size={50} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('main'),
  'sol1-line': Sol1Line,
  'sol1-touch': Sol1Touch,
  'sol1-flip': Sol1Flip,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VQ,
  try2: makePause('variant'),
  'variant-a': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the puzzle's object, no answer, no letters.
const TM = (x: number, y: number): Pt => [350 + 50 * x, 330 - 50 * y];
export const Thumb: React.FC = () => {
  const o = TM(0, 0);
  const p = TM(0, -2);
  const a = TM(0, 6);
  const b = TM(-3 * S3, -3);
  const c = TM(3 * S3, -3);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Big', <span key="x" style={{ color: C.red }}>Is It?</span>]}>
      <svg viewBox="0 0 700 660" style={{ width: '100%', height: '100%' }}>
        <defs>
          <clipPath id="tb">
            <rect x={0} y={b[1]} width={700} height={400} />
          </clipPath>
        </defs>
        <circle cx={o[0]} cy={o[1]} r={300} fill="none" stroke="#333" strokeWidth={8} />
        <path d={poly(a, b, c)} fill={C.card} stroke={C.ink} strokeWidth={11} strokeLinejoin="round" />
        <circle cx={p[0]} cy={p[1]} r={200} fill={GREEN} fillOpacity={0.18} stroke={GREEN} strokeWidth={10} />
        <circle cx={p[0]} cy={p[1]} r={200} fill={GREEN} fillOpacity={0.4} clipPath="url(#tb)" />
        <line x1={o[0]} y1={o[1]} x2={o[0] + 293} y2={o[1] + 62} stroke="#333" strokeWidth={8} strokeLinecap="round" />
        <text x={p[0]} y={p[1] - 30} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};
