import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-01-corner-circle-kiss';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;

// ---------- geometry: the main figure (maths plane, y up, 72 px per unit) ----------
const M = (x: number, y: number): Pt => [212 + 72 * x, 686 - 72 * y];
const PC = M(0, 0);
const PA = M(8, 0);
const PB = M(0, 6);
const PO = M(4, 3);
const PP = M(4 / 3, 20 / 9);
const PK = M(4 / 3, 0);
const PL = M(8 / 3, 4);
const PT = M(-4 / 5, 8 / 5);
const PD = M(0, 8 / 3);
const PI = M(2, 2);
const PH = M(72 / 25, 96 / 25);
const RBIG = 360;
const RSM = 160;
const RIN = 144;

// variant figure (56 px per unit)
const V = (x: number, y: number): Pt => [168 + 56 * x, 614 - 56 * y];
const VC = V(0, 0);
const VA_ = V(12, 0);
const VB = V(0, 5);
const VO = V(6, 2.5);
const VP = V(1.6, 52 / 25);
const VI = V(2, 2);
const VK = V(1.6, 0);
const VL = V(2.4, 4);
const VD = V(0, 12 / 5);

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- SVG helpers (pixels, inside <Stage>) ----------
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

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

const Circ: React.FC<{ c: Pt; r: number; color: string; w?: number; fill?: string; fo?: number; o?: number; dash?: string; p?: number; mask?: string }> = ({ c, r, color, w = 4, fill, fo = 0.12, o = 1, dash, p = 1, mask }) => {
  if (o <= 0 || p <= 0) return null;
  const len = 2 * Math.PI * r;
  return (
    <g opacity={o} mask={mask ? `url(#${mask})` : undefined}>
      {fill && <circle cx={c[0]} cy={c[1]} r={r} fill={fill} fillOpacity={fo * Math.min(1, p * 1.5)} />}
      <circle
        cx={c[0]}
        cy={c[1]}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeDasharray={dash ?? (p < 1 ? `${len * p} ${len}` : undefined)}
        transform={`rotate(-90 ${c[0]} ${c[1]})`}
      />
    </g>
  );
};

/** Mask that hides everything inside the big circle (to shade only the part that pokes out). */
const OutsideMask: React.FC<{ id: string; c: Pt; r: number }> = ({ id, c, r }) => (
  <defs>
    <mask id={id}>
      <rect x={0} y={0} width={1920} height={1080} fill="#fff" />
      <circle cx={c[0]} cy={c[1]} r={r} fill="#000" />
    </mask>
  </defs>
);

const RightBox: React.FC<{ at: Pt; toward: Pt; along: Pt; o?: number; s?: number; color?: string; w?: number }> = ({ at: t, toward, along, o = 1, s = 24, color = C.ink, w = 4 }) => {
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return o <= 0 ? null : <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

/** n equal tick marks across the middle of segment pq. */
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

/** Arrow from a to b (pixels). */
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

// ---------- the base figure ----------
type BaseProps = { tri?: number; big?: number; letters?: number; coords?: number; bigW?: number; children?: React.ReactNode };

const Base: React.FC<BaseProps> = ({ tri = 1, big = 1, letters = 1, coords = 0, bigW = 3, children }) => (
  <>
    <Poly pts={[PA, PB, PC]} color={C.ink} width={7} fill={C.card} fillOpacity={1} progress={tri} />
    <Circ c={PO} r={RBIG} color="#333333" w={bigW} p={big} />
    <RightBox at={PC} toward={PA} along={PB} o={tri} />
    {children}
    <Lbl p={[836, 728]} text="A" o={letters * (1 - coords)} />
    <Lbl p={[186, 208]} text="B" o={letters * (1 - coords)} />
    <Lbl p={[168, 728]} text="C" o={letters * (1 - coords)} />
  </>
);

const Small: React.FC<{ o?: number; glow?: number; w?: number }> = ({ o = 1, glow = 0, w = 4 }) => (
  <>
    {glow > 0 && <circle cx={PP[0]} cy={PP[1]} r={RSM + 22} fill="none" stroke={GREEN} strokeWidth={16} opacity={glow * 0.35} />}
    <Circ c={PP} r={RSM} color={GREEN} w={w + glow * 4} fill={GREEN} fo={0.14} o={o} />
  </>
);

const SideLabels: React.FC<{ o?: number; hl?: number }> = ({ o = 1, hl = 0 }) => (
  <>
    <Lbl p={[500, 742]} text="8" color={hl > 0 ? GREEN : C.ink} o={o} />
    <Lbl p={[182, 380]} text="6" color={hl > 0 ? GREEN : C.ink} o={o} />
  </>
);

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 980, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number }> = ({ x, y, w, h, start, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};

const Card: React.FC<{ x?: number; y: number; w?: number; color?: string; start: number; out?: number; children: React.ReactNode; size?: number }> = ({ x = 980, y, w = 880, color = VIO, start, out, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, ...s, opacity: o, background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '16px 30px', fontSize: size, fontWeight: 800, color, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', lineHeight: 1.3 }}>
      {children}
    </div>
  );
};

type ChipState = { tex: string; start: number; right?: number; wrong?: number };
const ChoiceChips: React.FC<{ x: number; y: number; w?: number; items: ChipState[] }> = ({ x, y, w = 900, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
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
const CH = ['\\dfrac{9}{5}', '\\dfrac{20}{9}', '\\dfrac{7}{3}', '\\dfrac{12}{5}', '\\dfrac{5}{2}'];

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = ease(f, 6, 10);
  const cross = ease(f, at(scene, 0, 0.7), 8);
  const ghost = pulse(f, at(scene, 1, 0.0), at(scene, 1, 0.38));
  const glow = pulse(f, at(scene, 1, 0.55), at(scene, 1, 0.98)) * (0.6 + 0.4 * Math.abs(Math.sin(f * 0.25)));
  return (
    <>
      <Stage>
        <Base>
          <Small glow={glow} />
          <Circ c={M(2.5, 1)} r={180} color={RED} w={6} dash="18 12" o={ghost * 0.9} fill={RED} fo={0.1} />
          <Seg a={PB} b={M(3, 0)} color={RED} w={5} dash="14 10" o={ghost * 0.9} />
          <Ring p={PB} color={RED} o={ghost} r={34} />
          <SideLabels />
          <Lbl p={[PP[0] + 30, PP[1] - 40]} text="r = ?" color={GREEN} size={52} o={ease(f, 12, 10)} />
        </Base>
      </Stage>
      <div style={{ position: 'absolute', left: 1050, top: 170, opacity: chip, transform: `scale(${0.85 + 0.15 * chip})`, background: C.card, border: `8px solid ${RED}`, borderRadius: 36, padding: '0 56px', height: 330, display: 'flex', alignItems: 'center', fontSize: 110, fontWeight: 900, color: RED, boxShadow: '0 10px 40px rgba(239,67,67,0.2)' }}>
        <Tex tex="\dfrac{5}{2}\,?" size={120} />
      </div>
      <svg width={420} height={300} viewBox="0 0 420 300" style={{ position: 'absolute', left: 1050, top: 185, opacity: cross }}>
        <path d="M 40 20 L 380 280 M 380 20 L 40 280" stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={0.92} />
      </svg>
      <Text x={1050} y={580} w={640} size={52} weight={900} color={C.muted} style={fadeUp(f, at(scene, 1, 0.1))}>
        wrong corner
      </Text>
      <Text x={1050} y={660} w={700} size={52} weight={900} color={GREEN} style={fadeUp(f, at(scene, 1, 0.6))}>
        corner A: r = ?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hlC = pulse(f, at(scene, 0, 0.45), at(scene, 1, 0.0));
  const hlSides = ease(f, at(scene, 1, 0.3), 10);
  const hlAB = ease(f, at(scene, 2, 0.1), 10);
  const hlBig = ease(f, at(scene, 3, 0.1), 10);
  const rq = ease(f, at(scene, 3, 0.65), 10);
  const t = (k: number) => 44;
  void t;
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 130, width: 900, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 38, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        In right triangle <Tex tex="ABC" size={40} />, <Mark on={at(scene, 0, 0.45)}><Tex tex="\angle C = 90^\circ" size={40} /></Mark>, <Mark on={at(scene, 1, 0.3)}><Tex tex="AC = 8" size={40} /> and <Tex tex="BC = 6" size={40} /></Mark>.{' '}
        A circle lies <Mark on={at(scene, 2, 0.1)}>inside angle <Tex tex="BAC" size={40} /> and touches lines <Tex tex="AB" size={40} /> and <Tex tex="AC" size={40} /></Mark>. It also touches{' '}
        <Mark on={at(scene, 3, 0.1)}>the circle through <Tex tex="A" size={40} />, <Tex tex="B" size={40} /> and <Tex tex="C" size={40} /> from the inside</Mark>. <Mark on={at(scene, 3, 0.65)}>What is its radius?</Mark>
      </div>
      <ChoiceChips
        x={960}
        y={620}
        items={CH.map((tex, i) => ({ tex, start: i < 3 ? at(scene, 4, 0.1 + i * 0.3) : at(scene, 5, 0.05 + (i - 3) * 0.4) }))}
      />
      <Stage>
        <Base>
          <Small o={1} glow={0} w={4 + hlAB * 2} />
          <Seg a={PA} b={PB} color={GREEN} w={12} o={hlAB * 0.9} />
          <Seg a={PA} b={PC} color={GREEN} w={12} o={hlAB * 0.9} />
          <path d={`M ${PA[0] - 70} ${PA[1]} A 70 70 0 0 1 ${PA[0] - 56} ${PA[1] - 42}`} fill="none" stroke={GREEN} strokeWidth={7} opacity={hlAB} />
          <Ring p={PC} color={GREEN} o={hlC} r={40} />
          <Circ c={PO} r={RBIG} color={VIO} w={10} o={hlBig * 0.8} />
          <SideLabels hl={hlSides} o={ease(f, at(scene, 1, 0.2), 8)} />
          <Lbl p={[PP[0] + 30, PP[1] - 40]} text="r = ?" color={GREEN} size={52} o={rq} />
        </Base>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sides = ease(f, at(scene, 0, 0.15), 10);
  const glow = pulse(f, at(scene, 0, 0.5), at(scene, 1, 0.0)) * (0.6 + 0.4 * Math.abs(Math.sin(f * 0.25)));
  const kiss = ease(f, at(scene, 1, 0.1), 8);
  const spark = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.5));
  const rad = ease(f, at(scene, 1, 0.55), 10);
  return (
    <>
      <Stage>
        <Base>
          <Small glow={glow} />
          <Seg a={PA} b={PB} color={GREEN} w={13} o={sides * 0.85} />
          <Seg a={PA} b={PC} color={GREEN} w={13} o={sides * 0.85} />
          <Dot p={PT} color={VIO} r={11} o={kiss} />
          <Ring p={PT} color={VIO} o={spark} r={22 + 40 * (1 - spark)} />
          <Seg a={PP} b={PK} color={GREEN} w={8} o={rad} dash="14 10" />
          <Dot p={PP} color={C.ink} r={9} o={rad} />
          <Lbl p={[PP[0] + 34, (PP[1] + PK[1]) / 2 + 20]} text="r" color={GREEN} size={56} o={rad} />
          <SideLabels />
        </Base>
      </Stage>
      <Check x={980} y={230} start={at(scene, 0, 0.1)}>Touches the sides <Tex tex="AB" size={44} /> and <Tex tex="AC" size={44} /></Check>
      <Check x={980} y={350} start={at(scene, 1, 0.1)}>Kisses the big circle, inside</Check>
      <Pill x={980} y={480} color={VIO} style={{ ...fadeUp(f, at(scene, 1, 0.55)), fontSize: 44 }}>
        find the radius r
      </Pill>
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
            <Small />
            <SideLabels />
            <Lbl p={[PP[0] + 30, PP[1] - 40]} text="r = ?" color={GREEN} size={52} />
          </Base>
        ) : (
          <VBase>
            <Circ c={VP} r={116} color={C.muted} w={5} dash="14 10" />
            <Lbl p={[VP[0] + 4, VP[1] - 10]} text="r = ?" color={C.muted} size={52} />
            <VLabels />
          </VBase>
        )}
      </Stage>
      {fig === 'main' && <ChoiceChips x={960} y={150} items={CH.map((tex) => ({ tex, start: 0 }))} />}
      {fig === 'variant' && (
        <div style={{ position: 'absolute', left: 960, top: 120, width: 900, ...fadeUp(f, 0) }}>
          <Tex tex="AC = 12,\quad BC = 5" size={58} />
          <div style={{ fontSize: 44, fontWeight: 800, marginTop: 6 }}>
            circle in corner <Tex tex="A" size={48} />: radius?
          </div>
        </div>
      )}
      <Countdown scene={scene} seconds={5} x={1400} y={fig === 'main' ? 560 : 610} tick={TICK} />
    </>
  );
};

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const axes = ease(f, 0, 14);
  const co = (i: number) => ease(f, at(scene, 0, 0.3 + i * 0.22), 10);
  const diam = ease(f, at(scene, 1, 0.3), 14);
  const rad = ease(f, at(scene, 3, 0.15), 14);
  return (
    <>
      <Stage>
        <Base coords={1}>
          <g opacity={axes} stroke={C.muted} strokeWidth={3} fill="none">
            <Arrow a={[150, 686]} b={[890, 686]} color={C.muted} w={3} />
            <Arrow a={[212, 740]} b={[212, 160]} color={C.muted} w={3} />
          </g>
          <Lbl p={[890, 640]} text="x" color={C.muted} size={44} o={axes} />
          <Lbl p={[250, 170]} text="y" color={C.muted} size={44} o={axes} />
          <Seg a={PA} b={PB} color={VIO} w={11} o={diam} />
          <Lbl p={[672, 466]} text="diameter" color={VIO} size={44} o={diam} />
          <Seg a={PO} b={PA} color={C.ink} w={5} o={rad} dash="12 9" />
          <Dot p={PO} color={C.ink} r={10} o={rad} />
          <Lbl p={[650, 628]} text="5" color={C.ink} o={rad} />
          <Lbl p={[430, 528]} text="O (4, 3)" color={C.ink} size={48} o={rad} />
          <Dot p={PC} color={C.ink} r={9} o={co(0)} />
          <Dot p={PA} color={C.ink} r={9} o={co(1)} />
          <Dot p={PB} color={C.ink} r={9} o={co(2)} />
          <Lbl p={[142, 735]} text="C (0, 0)" size={44} o={co(0)} />
          <Lbl p={[820, 735]} text="A (8, 0)" size={44} o={co(1)} />
          <Lbl p={[250, 214]} text="B (0, 6)" size={44} o={co(2)} />
        </Base>
      </Stage>
      <Eq y={190} start={at(scene, 2, 0.1)} tex={'AB = 10 \\quad (3\\text{-}4\\text{-}5 \\times 2)'} />
      <Eq y={300} start={at(scene, 2, 0.6)} tex={'R = 5'} />
      <Eq y={410} start={at(scene, 3, 0.2)} tex={'O = \\text{midpoint of } AB = (4,\\ 3)'} size={52} />
    </>
  );
};

const Bisector: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const circ = ease(f, at(scene, 0, 0.05), 16);
  const perp = ease(f, at(scene, 0, 0.3), 12);
  const bis = ease(f, at(scene, 1, 0.1), 24);
  const d = ease(f, at(scene, 2, 0.15), 10);
  const cd = ease(f, at(scene, 3, 0.4), 10);
  const left8 = ease(f, at(scene, 4, 0.05), 16) * (1 - ease(f, at(scene, 4, 0.55), 8));
  const up83 = ease(f, at(scene, 4, 0.2), 16) * (1 - ease(f, at(scene, 4, 0.55), 8));
  const stair = ease(f, at(scene, 4, 0.6), 14);
  return (
    <>
      <Stage>
        <Base>
          <Small o={circ} />
          <Seg a={PP} b={PK} color={C.ink} w={5} o={perp} />
          <Seg a={PP} b={PL} color={C.ink} w={5} o={perp} />
          <Ticks p={PP} q={PK} n={1} color={RED} o={perp} />
          <Ticks p={PP} q={PL} n={1} color={RED} o={perp} />
          <RightBox at={PK} toward={PP} along={PA} o={perp} s={20} />
          <Dot p={PP} color={C.ink} r={9} o={perp} />
          <Lbl p={[PK[0] - 28, 646]} text="r" color={GREEN} size={52} o={perp} />
          <Lbl p={[PL[0] - 38, PL[1] + 30]} text="r" color={GREEN} size={52} o={perp} />
          <Seg a={PA} b={PD} color={VIO} w={6} dash="16 10" p={bis} />
          <Dot p={PD} color={VIO} r={11} o={d} />
          <Lbl p={[PD[0] + 34, PD[1] - 36]} text="D" color={VIO} o={d} />
          <Seg a={PC} b={PD} color={AMB} w={11} o={cd} />
          <Lbl p={[124, 600]} text="8/3" color={AMB} size={50} o={cd} />
          <Lbl p={[500, 742]} text="8" o={1 - left8} />
          <Lbl p={[182, 380]} text="6" />
          <Arrow a={[788, 716]} b={[212, 716]} color={VIO} p={left8} o={left8} />
          <Lbl p={[500, 768]} text="left 8" color={VIO} size={46} o={left8} />
          <Arrow a={[176, 686]} b={[176, 494]} color={VIO} p={up83} o={up83} />
          <path d={`M ${PA[0]} ${PA[1]} L ${PA[0] - 216} ${PA[1]} L ${PA[0] - 216} ${PA[1] - 72}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinejoin="round" opacity={stair} />
          <Lbl p={[PA[0] - 108, PA[1] + 34]} text="3" color={AMB} o={stair} />
          <Lbl p={[PA[0] - 250, PA[1] - 36]} text="1" color={AMB} o={stair} />
        </Base>
      </Stage>
      <Card y={150} start={at(scene, 0, 0.2)} color={GREEN} size={40}>
        equal distance <Tex tex="r" size={42} /> to both sides
      </Card>
      <Card y={258} start={at(scene, 1, 0.1)} color={VIO} size={40}>
        so it lies on the angle bisector
      </Card>
      <Eq y={382} start={at(scene, 2, 0.5)} tex={'CD : DB = AC : AB = 8 : 10'} size={52} />
      <Eq y={465} start={at(scene, 3, 0.2)} tex={'CD = \\dfrac{8}{18} \\times 6 = \\dfrac{8}{3}'} size={54} />
      <Eq y={660} start={at(scene, 4, 0.62)} tex={'\\text{left } 3 : \\text{up } 1'} size={60} />
      <Boxed x={956} y={644} w={440} h={100} start={at(scene, 4, 0.85)} />
    </>
  );
};

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const left = ease(f, at(scene, 0, 0.15), 20);
  const up = ease(f, at(scene, 0, 0.55), 14);
  const lab = ease(f, at(scene, 1, 0.15), 10);
  return (
    <>
      <Stage>
        <Base>
          <Small />
          <Seg a={PA} b={PD} color={VIO} w={5} dash="16 10" o={0.7} />
          <Lbl p={[182, 380]} text="6" />
          <Arrow a={[788, 716]} b={PK.map((v, i) => (i === 0 ? v : v + 30)) as Pt} color={AMB} p={left} o={left} />
          <Lbl p={[548, 768]} text="left 3r" color={AMB} size={50} o={left} />
          <Arrow a={PK} b={PP} color={GREEN} p={up} o={up} />
          <Lbl p={[PK[0] + 44, 612]} text="up r" color={GREEN} size={50} o={up} />
          <Dot p={PP} color={C.ink} r={11} o={up} />
          <Lbl p={[PP[0] + 42, PP[1] - 36]} text="P" color={C.ink} size={56} o={lab} />
          <Dot p={PK} color={C.ink} r={9} o={left} />
        </Base>
      </Stage>
      <Eq y={230} start={at(scene, 0, 0.2)} tex={'\\text{from } A: \\ \\text{left } 3r,\\ \\text{up } r'} size={52} />
      <Eq y={370} start={at(scene, 1, 0.2)} tex={'P = (8 - 3r,\\ r)'} size={64} />
      <Boxed x={956} y={350} w={620} h={120} start={at(scene, 1, 0.6)} />
    </>
  );
};

const Equation: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const po = ease(f, at(scene, 0, 0.15), 18);
  const tl = ease(f, at(scene, 0, 0.6), 12);
  const legs = ease(f, at(scene, 1, 0.1), 14);
  const rt = ease(f, at(scene, 1, 0.5), 10);
  const hi = pulse(f, at(scene, 2, 0.05), at(scene, 2, 0.95));
  const reveal = at(scene, 6, 0.95);
  const g = M(0, 0);
  void g;
  return (
    <>
      <Stage>
        <Base>
          <Small />
          <Seg a={PO} b={PT} color={C.muted} w={4} o={tl} />
          <Seg a={PO} b={PP} color={RED} w={8} dash="14 10" p={po} o={po} />
          <Lbl p={[372, 450]} text="5 − r" color={RED} size={48} o={po} />
          <Lbl p={[222, 590]} text="r" color={GREEN} size={50} o={tl} />
          <Dot p={PO} color={C.ink} r={9} o={po} />
          <Dot p={PP} color={C.ink} r={9} o={po} />
          <Dot p={PT} color={VIO} r={10} o={tl} />
          <Seg a={PP} b={[PO[0], PP[1]]} color={C.blue} w={8} o={legs} />
          <Seg a={[PO[0], PP[1]]} b={PO} color={AMB} w={8} o={legs} />
          <RightBox at={[PO[0], PP[1]]} toward={PP} along={PO} o={rt} s={20} />
          <Lbl p={[404, 572]} text="3r − 4" color={C.blue} size={46} o={legs} />
          <Lbl p={[594, 498]} text="3 − r" color={AMB} size={46} o={legs} />
          <Seg a={PP} b={PO} color={RED} w={10} o={hi * 0.8} />
          <Lbl p={[PP[0] - 40, PP[1] - 34]} text="P" size={48} o={po} />
          <Lbl p={[PO[0] + 8, PO[1] - 36]} text="O" size={48} o={po} />
        </Base>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.5)} tex={'OP = 5 - r'} size={54} />
      <Eq y={235} start={at(scene, 2, 0.15)} tex={'(3r - 4)^2 + (3 - r)^2 = (5 - r)^2'} size={54} />
      <Eq y={325} start={at(scene, 3, 0.2)} tex={'\\text{left: } 25 - 30r + 10r^2'} size={54} />
      <Eq y={410} start={at(scene, 4, 0.2)} tex={'\\text{right: } 25 - 10r + r^2'} size={54} />
      <Eq y={500} start={at(scene, 5, 0.15)} tex={'9r^2 = 20r'} size={58} />
      <Eq y={590} start={at(scene, 5, 0.7)} tex={'r = \\dfrac{20}{9}'} size={62} color={C.green} />
      <Boxed x={956} y={572} w={330} h={190} start={at(scene, 6, 0.1)} />
      <Answer x={1640} y={620} value="B" start={reveal} chime={CHIME} />
    </>
  );
};

const Check_: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = ease(f, at(scene, 0, 0.1), 12);
  return (
    <>
      <Stage>
        <Base>
          <Small />
          <Seg a={PP} b={[PO[0], PP[1]]} color={C.blue} w={9} o={tri} />
          <Seg a={[PO[0], PP[1]]} b={PO} color={AMB} w={9} o={tri} />
          <Seg a={PP} b={PO} color={RED} w={9} o={tri} />
          <RightBox at={[PO[0], PP[1]]} toward={PP} along={PO} o={tri} s={20} />
          <Dot p={PP} color={C.ink} r={9} o={tri} />
          <Dot p={PO} color={C.ink} r={9} o={tri} />
          <Lbl p={[404, 574]} text="8/3" color={C.blue} size={50} o={ease(f, at(scene, 0, 0.35), 8)} />
          <Lbl p={[590, 498]} text="7/9" color={AMB} size={50} o={ease(f, at(scene, 0, 0.6), 8)} />
          <Lbl p={[392, 450]} text="25/9" color={RED} size={50} o={ease(f, at(scene, 0, 0.85), 8)} />
        </Base>
      </Stage>
      <Eq y={190} start={at(scene, 0, 0.3)} tex={'\\dfrac{8}{3}\\quad \\dfrac{7}{9}\\quad \\dfrac{25}{9}'} size={60} />
      <Eq y={400} start={at(scene, 1, 0.1)} tex={'(24,\\ 7,\\ 25) \\div 9'} size={62} />
      <Check x={980} y={520} start={at(scene, 1, 0.6)}>fits <Tex tex="7^2 + 24^2 = 25^2" size={48} /></Check>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inc = ease(f, at(scene, 0, 0.35), 24);
  const iDot = ease(f, at(scene, 2, 0.5), 10);
  const kl = ease(f, at(scene, 3, 0.3), 12);
  const midp = pulse(f, at(scene, 3, 0.7), at(scene, 4, 0.0));
  const tl = ease(f, at(scene, 4, 0.15), 10);
  const h0 = ease(f, at(scene, 4, 0.6), 10);
  const hl = ease(f, at(scene, 5, 0.6), 10);
  const up = ease(f, at(scene, 7, 0.1), 12);
  const stair = ease(f, at(scene, 7, 0.4), 12);
  const inset = ease(f, at(scene, 5, 0.15), 12) * (1 - ease(f, at(scene, 6, 0.0), 10));
  // inset slope triangle (panel, left): 1 along AB climbs 3/5 (and goes 4/5 across)
  const q0: Pt = [1300, 330];
  const q1: Pt = [1060, 150];
  const q2: Pt = [1060, 330];
  return (
    <>
      <Stage>
        <Base>
          <Small o={0.9} />
          <Circ c={PI} r={RIN} color={VIO} w={4} dash="14 10" p={inc} o={inc} />
          <Dot p={PI} color={VIO} r={10} o={iDot} />
          <Ring p={PI} color={VIO} o={midp} r={26 + 20 * (1 - midp)} />
          <Lbl p={[PI[0] + 98, PI[1] + 52]} text="I (2, 2)" color={VIO} size={46} o={iDot} />
          <Seg a={PK} b={PL} color={VIO} w={7} o={kl} />
          <Dot p={PK} color={C.ink} r={10} o={kl} />
          <Dot p={PL} color={C.ink} r={10} o={kl} />
          <Lbl p={[278, 724]} text="K" size={44} o={kl} />
          <Lbl p={[446, 452]} text="L" size={44} o={kl} />
          <Seg a={PA} b={PK} color={GREEN} w={9} o={tl} />
          <Seg a={PA} b={PL} color={GREEN} w={9} o={tl} />
          <Ticks p={PA} q={PK} n={2} color={GREEN} o={tl} />
          <Ticks p={PA} q={PL} n={2} color={GREEN} o={tl} />
          <Lbl p={[548, 726]} text="t" color={GREEN} size={54} o={tl} />
          <Lbl p={[650, 520]} text="t" color={GREEN} size={54} o={tl} />
          <Lbl p={[400, 748]} text="height 0" color={C.muted} size={40} o={h0} />
          <Lbl p={[600, 340]} text="height 3/5 t" color={AMB} size={44} o={hl} />
          <Seg a={PK} b={PP} color={GREEN} w={8} o={up} />
          <Dot p={PP} color={C.ink} r={9} o={up} />
          <Lbl p={[PP[0] - 42, PP[1] - 32]} text="P" size={48} o={up} />
          <path d={`M ${PA[0]} ${PA[1]} L ${PA[0] - 216} ${PA[1]} L ${PA[0] - 216} ${PA[1] - 72}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinejoin="round" opacity={stair} />
          <Lbl p={[PA[0] - 108, PA[1] + 34]} text="3" color={AMB} size={46} o={stair} />
          <Lbl p={[PA[0] - 250, PA[1] - 36]} text="1" color={AMB} size={46} o={stair} />
        </Base>
        <g opacity={inset}>
          <path d={`M ${q0[0]} ${q0[1]} L ${q1[0]} ${q1[1]} L ${q2[0]} ${q2[1]} Z`} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <RightBox at={q2} toward={q0} along={q1} s={22} />
          <Lbl p={[1210, 196]} text="1" color={GREEN} size={50} />
          <Lbl p={[1004, 240]} text="3/5" color={AMB} size={50} />
          <Lbl p={[1180, 374]} text="4/5" color={C.muted} size={50} />
        </g>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.2)} tex={'r_{in} = \\dfrac{6 + 8 - 10}{2}'} size={52} out={at(scene, 2, 0.3)} />
      <Eq y={150} start={at(scene, 2, 0.3)} tex={'r_{in} = \\dfrac{6 + 8 - 10}{2} = 2'} size={52} out={at(scene, 5, 0.0)} />
      <Text x={1340} y={210} w={520} size={42} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 5, 0.3)), opacity: inset }}>
        per 1 step along AB
      </Text>
      <Eq y={150} start={at(scene, 6, 0.1)} tex={'\\text{midpoint height} = \\dfrac{3}{10}t = 2'} size={52} />
      <Eq y={285} start={at(scene, 6, 0.6)} tex={'t = \\dfrac{20}{3}'} size={54} />
      <Eq y={455} start={at(scene, 7, 0.5)} tex={'r = \\dfrac{t}{3}'} size={54} out={at(scene, 8, 0.1)} />
      <Eq y={455} start={at(scene, 8, 0.1)} tex={'r = \\dfrac{t}{3} = {\\color{#21c45d}\\dfrac{20}{9}}'} size={54} />
      <Boxed x={956} y={440} w={600} h={160} start={at(scene, 8, 0.3)} />
      <Card y={650} start={at(scene, 9, 0.2)} color={VIO} size={42}>
        Pick it when you know the incenter fact and want speed
      </Card>
    </>
  );
};

const NL_X0 = 1010;
const NL_X1 = 1850;
const nlx = (v: number) => NL_X0 + ((v - 1.75) / 0.8) * (NL_X1 - NL_X0);
const NL_Y = 600;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals: { tex: string; v: number; above: boolean; id: string }[] = [
    { tex: '\\dfrac{9}{5}', v: 1.8, above: false, id: 'A' },
    { tex: '\\dfrac{20}{9}', v: 20 / 9, above: false, id: 'B' },
    { tex: '\\dfrac{7}{3}', v: 7 / 3, above: true, id: 'C' },
    { tex: '\\dfrac{12}{5}', v: 2.4, above: false, id: 'D' },
    { tex: '\\dfrac{5}{2}', v: 2.5, above: true, id: 'E' },
  ];
  const lineStart = at(scene, 0, 0.5);
  // trap windows (line index) per choice id
  const win: Record<string, [number, number]> = { E: [1, 3], A: [3, 4], D: [4, 5], C: [5, 6] };
  const marked = (id: string) => {
    const w = win[id];
    return w ? ease(f, at(scene, w[0], 0.25), 8) : 0;
  };
  const show = (line: number, until: number) => ease(f, at(scene, line, 0.05), 12) * (1 - ease(f, at(scene, until, 0.0), 10));
  const eB = show(1, 2);
  const eA = show(2, 3);
  const a95 = show(3, 4);
  const d125 = show(4, 5);
  const c73 = show(5, 6) + ease(f, at(scene, 5, 0.05), 12) * (1 - ease(f, scene.frames - 20, 10)) * 0;
  const circB = M(2.5, 1);
  const bis5 = ease(f, at(scene, 1, 0.5), 14);
  const alt = ease(f, at(scene, 4, 0.1), 14) * (1 - ease(f, at(scene, 5, 0.0), 10));
  const half = ease(f, at(scene, 4, 0.5), 10) * (1 - ease(f, at(scene, 5, 0.0), 10));
  const MH = mid(PC, PH);
  return (
    <>
      <Stage>
        <OutsideMask id="mk-out" c={PO} r={RBIG} />
        <Base>
          <SideLabels o={1 - Math.max(d125, c73)} />
          <Seg a={PO} b={PO} color={C.ink} o={0} />
          {/* E: corner B */}
          <Seg a={PB} b={M(3, 0)} color={RED} w={5} dash="14 10" o={bis5 * eB} />
          <Circ c={circB} r={180} color={RED} w={5} fill={RED} fo={0.1} o={eB} />
          <Lbl p={[540, 612]} text="corner B" color={RED} size={46} o={eB} />
          {/* 5/2 in corner A */}
          <Circ c={M(0.5, 2.5)} r={180} color={RED} w={5} fill={RED} fo={0.28} o={eA} mask="mk-out" />
          <Circ c={M(0.5, 2.5)} r={180} color={RED} w={5} o={eA} />
          <Seg a={M(0.5, 2.5)} b={PO} color={RED} w={5} dash="10 8" o={eA} />
          <Lbl p={[400, 552]} text="too far" color={RED} size={44} o={eA} />
          {/* 9/5 */}
          <Circ c={M(2.6, 1.8)} r={130} color={AMB} w={5} fill={AMB} fo={0.12} o={a95} />
          <Circ c={PI} r={RIN} color={VIO} w={3} dash="12 10" o={a95 * 0.8} />
          <Arrow a={[300, 640]} b={[232, 700]} color={RED} w={5} o={a95} />
          <Lbl p={[330, 750]} text="no touch" color={RED} size={44} o={a95} />
          {/* 12/5 */}
          <Seg a={PC} b={PH} color={C.ink} w={5} dash="12 8" o={alt} />
          <Dot p={PH} color={C.ink} r={8} o={alt} />
          <Lbl p={[PH[0] - 56, PH[1] + 34]} text="H" size={44} o={alt} />
          <Lbl p={[366, 600]} text="24/5" color={C.ink} size={44} o={alt * (1 - half)} />
          <Seg a={PC} b={MH} color={RED} w={10} o={half} />
          <Dot p={MH} color={RED} r={9} o={half} />
          <Lbl p={[500, 600]} text="half = 12/5" color={RED} size={44} o={half} />
          <Circ c={M(0.8, 2.4)} r={173} color={RED} w={5} fill={RED} fo={0.28} o={d125 * ease(f, at(scene, 4, 0.7), 10)} mask="mk-out" />
          <Circ c={M(0.8, 2.4)} r={173} color={RED} w={5} o={d125 * ease(f, at(scene, 4, 0.7), 10)} />
          {/* 7/3 */}
          <Circ c={PP} r={RSM} color={GREEN} w={4} fill={GREEN} fo={0.1} o={c73 * 0.8} />
          <Circ c={M(1, 7 / 3)} r={168} color={RED} w={5} fill={RED} fo={0.5} o={c73} mask="mk-out" />
          <Circ c={M(1, 7 / 3)} r={168} color={RED} w={5} o={c73} />
        </Base>
      </Stage>
      <Card y={150} start={at(scene, 0, 0.3)} color={VIO} size={44}>
        centers apart = <Tex tex="5 - r" size={50} />
      </Card>
      <Card y={265} start={at(scene, 1, 0.1)} out={at(scene, 3, 0.0)} color={RED} size={42}>
        E: <Tex tex="\dfrac{5}{2}" size={48} /> = the corner B circle
      </Card>
      <Card y={265} start={at(scene, 3, 0.1)} out={at(scene, 4, 0.0)} color={AMB} size={42}>
        A: <Tex tex="\dfrac{9}{5} < 2" size={48} />, below the incircle
      </Card>
      <Card y={265} start={at(scene, 4, 0.1)} out={at(scene, 5, 0.0)} color={RED} size={42}>
        D: half of <Tex tex="\dfrac{24}{5}" size={48} /> is <Tex tex="\dfrac{12}{5}" size={48} />
      </Card>
      <Card y={265} start={at(scene, 5, 0.1)} color={RED} size={42}>
        C: <Tex tex="\dfrac{7}{3} - \dfrac{20}{9} = \dfrac{1}{9}" size={48} />
      </Card>
      {/* number line */}
      <div style={{ opacity: ease(f, lineStart, 12) }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={NL_X0 - 20} y1={NL_Y} x2={NL_X1 + 20} y2={NL_Y} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          <line x1={NL_X0 - 20} y1={NL_Y} x2={nlx(20 / 9)} y2={NL_Y} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
          <line x1={nlx(20 / 9)} y1={NL_Y} x2={NL_X1 + 20} y2={NL_Y} stroke={RED} strokeWidth={8} strokeLinecap="round" />
          {vals.map((v) => (
            <circle key={v.id} cx={nlx(v.v)} cy={NL_Y} r={v.id === 'B' ? 17 : 12} fill={v.id === 'B' ? C.green : marked(v.id) > 0 ? RED : C.ink} />
          ))}
        </svg>
        {vals.map((v) => (
          <div key={v.id} style={{ position: 'absolute', left: nlx(v.v) - 70, top: v.above ? NL_Y - 150 : NL_Y + 28, width: 140, textAlign: 'center', color: v.id === 'B' ? C.green : marked(v.id) > 0 ? RED : C.ink, fontWeight: 800 }}>
            <Tex tex={v.tex} size={50} />
          </div>
        ))}
        <Text x={NL_X0 - 30} y={NL_Y + 175} w={420} size={44} weight={900} color={AMB}>
          ◀ floats inside
        </Text>
        <Text x={NL_X1 - 340} y={NL_Y + 175} w={380} size={44} weight={900} color={RED} align="left" style={{ textAlign: 'right' }}>
          pokes out ▶
        </Text>
      </div>
    </>
  );
};

// ---------- variant ----------
const VBase: React.FC<{ tri?: number; children?: React.ReactNode }> = ({ tri = 1, children }) => (
  <>
    <Poly pts={[VA_, VB, VC]} color={C.ink} width={7} fill={C.card} fillOpacity={1} progress={tri} />
    <Circ c={VO} r={364} color="#333333" w={3} />
    <RightBox at={VC} toward={VA_} along={VB} o={tri} />
    {children}
    <Lbl p={[886, 660]} text="A" />
    <Lbl p={[140, 296]} text="B" />
    <Lbl p={[124, 656]} text="C" />
  </>
);
const VLabels: React.FC<{ o?: number; hl?: number }> = ({ o = 1, hl = 0 }) => (
  <>
    <Lbl p={[504, 666]} text="12" color={hl > 0 ? GREEN : C.ink} o={o} />
    <Lbl p={[122, 474]} text="5" color={hl > 0 ? GREEN : C.ink} o={o} />
  </>
);

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lab = ease(f, at(scene, 0, 0.4), 10);
  const q = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.85)) + ease(f, at(scene, 1, 0.9), 8);
  return (
    <>
      <Stage>
        <VBase tri={ease(f, 2, 20)}>
          <Circ c={VP} r={116} color={C.muted} w={5} dash="14 10" o={ease(f, at(scene, 1, 0.1), 12)} />
          <Lbl p={[VP[0] + 4, VP[1] - 10]} text="r = ?" color={GREEN} size={52 + 6 * pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.85))} o={Math.min(1, q)} />
          <VLabels o={lab} hl={lab} />
        </VBase>
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 200, width: 900, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Now <Mark on={at(scene, 0, 0.35)}><Tex tex="AC = 12" size={46} /> and <Tex tex="BC = 5" size={46} /></Mark>, with the right angle at <Tex tex="C" size={46} />. The circle again sits in <Mark on={at(scene, 1, 0.05)}>corner <Tex tex="A" size={46} /></Mark>.{' '}
        <Mark on={at(scene, 1, 0.5)}>What is its radius?</Mark>
      </div>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ab = ease(f, at(scene, 0, 0.5), 10);
  const inc = ease(f, at(scene, 1, 0.35), 24);
  const idot = ease(f, at(scene, 1, 0.8), 10);
  const kl = ease(f, at(scene, 3, 0.15), 12);
  const midp = pulse(f, at(scene, 3, 0.5), at(scene, 3, 0.8));
  const stair = ease(f, at(scene, 5, 0.1), 14);
  const bis = ease(f, at(scene, 4, 0.0), 16);
  const fin = ease(f, at(scene, 5, 0.75), 12);
  const inset = ease(f, at(scene, 2, 0.1), 12);
  const q0: Pt = [1300, 300];
  const h = 240;
  const p1: Pt = [q0[0] - h * (12 / 13), q0[1] - h * (5 / 13)];
  const p2: Pt = [p1[0], q0[1]];
  return (
    <>
      <Stage>
        <VBase>
          <VLabels />
          <Lbl p={[672, 428]} text="13" color={AMB} size={52} o={ab} />
          <Circ c={VI} r={112} color={VIO} w={4} dash="14 10" p={inc} o={inc} />
          <Dot p={VI} color={VIO} r={10} o={idot} />
          <Lbl p={[VI[0] + 70, VI[1] + 46]} text="I" color={VIO} size={46} o={idot} />
          <Seg a={VK} b={VL} color={VIO} w={7} o={kl} />
          <Dot p={VK} color={C.ink} r={9} o={kl} />
          <Dot p={VL} color={C.ink} r={9} o={kl} />
          <Ring p={VI} color={VIO} o={midp} r={24 + 20 * (1 - midp)} />
          <Seg a={VA_} b={VD} color={VIO} w={5} dash="16 10" p={bis} o={0.8} />
          <Dot p={VD} color={VIO} r={9} o={bis} />
          <Circ c={VP} r={116} color={GREEN} w={4} fill={GREEN} fo={0.14} o={ease(f, at(scene, 5, 0.3), 12)} />
          <path d={`M ${VA_[0]} ${VA_[1]} L ${VA_[0] - 280} ${VA_[1]} L ${VA_[0] - 280} ${VA_[1] - 56}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinejoin="round" opacity={stair} />
          <Lbl p={[VA_[0] - 140, VA_[1] + 34]} text="5" color={AMB} size={46} o={stair} />
          <Lbl p={[VA_[0] - 316, VA_[1] - 28]} text="1" color={AMB} size={46} o={stair} />
        </VBase>
        <g opacity={inset}>
          <path d={`M ${q0[0]} ${q0[1]} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} Z`} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <RightBox at={p2} toward={q0} along={p1} s={22} />
          <Lbl p={[(q0[0] + p1[0]) / 2 + 30, (q0[1] + p1[1]) / 2 - 34]} text="1" color={GREEN} size={50} />
          <Lbl p={[p1[0] - 66, (p1[1] + p2[1]) / 2]} text="5/13" color={AMB} size={48} />
        </g>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.15)} tex={'r_{in} = \\dfrac{12 + 5 - 13}{2} = 2'} size={52} out={at(scene, 2, 0.1)} />
      <Eq y={190} x={1380} start={at(scene, 2, 0.6)} tex={'\\text{half: } \\dfrac{5}{26}'} size={52} />
      <Eq y={380} start={at(scene, 3, 0.35)} tex={'\\dfrac{5}{26}t = 2'} size={54} out={at(scene, 3, 0.75)} />
      <Eq y={380} start={at(scene, 3, 0.75)} tex={'\\dfrac{5}{26}t = 2 \\;\\Rightarrow\\; t = \\dfrac{52}{5}'} size={54} />
      <Eq y={535} start={at(scene, 4, 0.45)} tex={'CD = \\dfrac{12}{25} \\times 5 = \\dfrac{12}{5}'} size={50} out={at(scene, 5, 0.1)} />
      <Eq y={535} start={at(scene, 5, 0.1)} tex={'12 : \\dfrac{12}{5} = 5 : 1'} size={50} />
      <Eq y={690} start={at(scene, 5, 0.4)} tex={'r = \\dfrac{t}{5}'} size={54} out={at(scene, 5, 0.75)} />
      <Eq y={690} start={at(scene, 5, 0.75)} tex={'r = \\dfrac{t}{5} = {\\color{#21c45d}\\dfrac{52}{25}}'} size={54} />
      <Boxed x={956} y={672} w={640} h={180} start={at(scene, 5, 0.9)} />
      <Chime start={at(scene, 5, 1.0) + 3} />
      <div style={{ opacity: fin * 0 }} />
    </>
  );
};

const MiniCorner: React.FC<{ x: number; y: number; o: number; kind: 'bisector' | 'touch' }> = ({ x, y, o, kind }) => {
  // little corner icon drawn in pixels around (x, y): two rays from the corner, bisector, circle
  const s = 1;
  void s;
  return (
    <svg width={330} height={300} viewBox="0 0 330 300" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {kind === 'bisector' ? (
        <>
          <line x1={300} y1={250} x2={20} y2={250} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <line x1={300} y1={250} x2={60} y2={70} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <line x1={300} y1={250} x2={40} y2={125} stroke={VIO} strokeWidth={5} strokeDasharray="14 9" />
          <circle cx={190} cy={198} r={52} fill={GREEN} fillOpacity={0.15} stroke={GREEN} strokeWidth={5} />
          <line x1={190} y1={198} x2={190} y2={250} stroke={GREEN} strokeWidth={5} />
        </>
      ) : (
        <>
          <circle cx={165} cy={150} r={130} fill="none" stroke="#333" strokeWidth={5} />
          <circle cx={95} cy={170} r={52} fill={GREEN} fillOpacity={0.15} stroke={GREEN} strokeWidth={5} />
          <line x1={165} y1={150} x2={95} y2={170} stroke={RED} strokeWidth={5} strokeDasharray="10 7" />
        </>
      )}
    </svg>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = ease(f, at(scene, 0, 0.1), 12);
  const o2 = ease(f, at(scene, 1, 0.1), 12);
  const sp = ease(f, at(scene, 1, 0.3), 14);
  return (
    <>
      <Stage>
        <Base>
          <Small />
          <Seg a={PA} b={PD} color={VIO} w={5} dash="16 10" o={o1 * 0.9} />
          <Seg a={PP} b={PK} color={RED} w={5} o={o1} />
          <Seg a={PP} b={PL} color={RED} w={5} o={o1} />
          <Seg a={PO} b={PP} color={RED} w={7} dash="12 9" p={sp} o={sp} />
          <Lbl p={[404, 452]} text="R − r" color={RED} size={46} o={sp} />
        </Base>
      </Stage>
      <div style={{ position: 'absolute', left: 950, top: 130, width: 930, height: 300, background: C.card, border: `6px solid ${VIO}`, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: o1, transform: `translateY(${(1 - o1) * 20}px)` }}>
        <MiniCorner x={10} y={0} o={1} kind="bisector" />
        <div style={{ position: 'absolute', left: 350, top: 40, width: 540, fontSize: 44, fontWeight: 800, lineHeight: 1.3 }}>
          Corner circle: center on the <span style={{ color: VIO }}>angle bisector</span>, <Tex tex="r" size={46} /> above each side
        </div>
      </div>
      <div style={{ position: 'absolute', left: 950, top: 470, width: 930, height: 300, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: o2, transform: `translateY(${(1 - o2) * 20}px)` }}>
        <MiniCorner x={10} y={0} o={1} kind="touch" />
        <div style={{ position: 'absolute', left: 350, top: 40, width: 540, fontSize: 44, fontWeight: 800, lineHeight: 1.3 }}>
          Touching inside: centers are <Tex tex="R - r" size={46} color={RED} /> apart
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('main'),
  'sol1-setup': Setup,
  'sol1-bisector': Bisector,
  'sol1-center': Center,
  'sol1-equation': Equation,
  'sol1-check': Check_,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause('variant'),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the figure, no answer, no choices.
const TM = (x: number, y: number): Pt => [102 + 62 * x, 516 - 62 * y];
export const Thumb: React.FC = () => {
  const tp = TM(4 / 3, 20 / 9);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="x" style={{ color: C.red }}>5/2?</span>]}>
      <svg viewBox="0 0 700 660" style={{ width: '100%', height: '100%' }}>
        <circle cx={TM(4, 3)[0]} cy={TM(4, 3)[1]} r={310} fill="none" stroke="#333" strokeWidth={6} />
        <path d={`M ${TM(8, 0).join(' ')} L ${TM(0, 6).join(' ')} L ${TM(0, 0).join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <circle cx={tp[0]} cy={tp[1]} r={138} fill={GREEN} fillOpacity={0.18} stroke={GREEN} strokeWidth={9} />
        <text x={tp[0] + 8} y={tp[1] - 6} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central">r = ?</text>
        <text x={TM(4, 0)[0]} y={TM(4, 0)[1] + 52} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle">8</text>
        <text x={TM(0, 3)[0] - 40} y={TM(0, 3)[1]} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">6</text>
        <text x={TM(8, 0)[0] + 6} y={TM(8, 0)[1] + 54} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle">A</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
