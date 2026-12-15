import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-two-triangles-same-radius';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const tx = String.raw;
const S5 = Math.sqrt(5);

// ---------- geometry (maths coordinates, y up; checked by verify.py) ----------
const A0: Pt = [0, 8];
const H0: Pt = [0, 0];
const B1: Pt = [-6, 0];
const B2: Pt = [6, 0];
const C0: Pt = [4 * S5, 0];
const circum = (a: Pt, b: Pt, c: Pt): Pt => {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const f = (p: Pt) => p[0] * p[0] + p[1] * p[1];
  return [
    (f(a) * (b[1] - c[1]) + f(b) * (c[1] - a[1]) + f(c) * (a[1] - b[1])) / d,
    (f(a) * (c[0] - b[0]) + f(b) * (a[0] - c[0]) + f(c) * (b[0] - a[0])) / d,
  ];
};
const O1 = circum(A0, B1, C0);
const O2 = circum(A0, B2, C0);
const D1: Pt = [2 * O1[0] - A0[0], 2 * O1[1] - A0[1]];
const D2: Pt = [2 * O2[0] - A0[0], 2 * O2[1] - A0[1]];

const P1 = (p: Pt): Pt => [540 + 40 * p[0], 530 - 40 * p[1]]; // main figure
const P2 = (p: Pt): Pt => [520 + 30 * p[0], 600 - 30 * p[1]]; // scene `two`
const P3 = (p: Pt): Pt => [1300 + 16 * p[0], 600 - 16 * p[1]]; // recap mini figure

// variant: AB 15, AC 20, R 12.5: H (0,0), A (0,12), B (-9,0), C (16,0); circumcentre = midpoint of BC
const VA: Pt = [0, 12];
const VB: Pt = [-9, 0];
const VB2: Pt = [9, 0];
const VC: Pt = [16, 0];
const VO: Pt = [3.5, 0];
const VD: Pt = [7, -12];
const PV = (p: Pt): Pt => [600 + 20 * p[0], 560 - 20 * p[1]];

const PANEL = 1000;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const along = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; progress?: number; dash?: string; opacity?: number }> = ({ a, b, color, w = 6, progress = 1, dash, opacity = 1 }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; opacity?: number }> = ({ p, color = C.ink, r = 9, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} />;

const Circ: React.FC<{ c: Pt; r: number; color: string; progress?: number; w?: number; opacity?: number; dash?: string }> = ({ c, r, color, progress = 1, w = 5, opacity = 1, dash }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={opacity} strokeLinecap="round" transform={`rotate(-90 ${c[0]} ${c[1]})`} {...(dash ? { strokeDasharray: dash } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - progress })} />
  );

/** An arc drawn through screen points (progress draws it on). */
const ArcPts: React.FC<{ pts: Pt[]; color: string; w?: number; progress?: number; opacity?: number; dash?: string }> = ({ pts, color, w = 6, progress = 1, opacity = 1, dash }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={opacity} {...(dash ? { strokeDasharray: dash } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - progress })} />
  );

const circlePts = (c: Pt, r: number, from: number, to: number, n = 60): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [c[0] + r * Math.cos(t), c[1] - r * Math.sin(t)] as Pt; // t in maths degrees (y up)
  });

const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity?: number }> = ({ v, a, b, size = 26, color = C.ink, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const u = (p: Pt): Pt => {
    const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [((p[0] - v[0]) / l) * size, ((p[1] - v[1]) / l) * size];
  };
  const [ua, ub] = [u(a), u(b)];
  return <path d={`M ${v[0] + ua[0]} ${v[1] + ua[1]} L ${v[0] + ua[0] + ub[0]} ${v[1] + ua[1] + ub[1]} L ${v[0] + ub[0]} ${v[1] + ub[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={opacity} />;
};

const AngleArc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; opacity?: number }> = ({ v, a, b, r = 56, color, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const pts = Array.from({ length: 21 }, (_, i) => [v[0] + r * Math.cos(a1 + (d * i) / 20), v[1] + r * Math.sin(a1 + (d * i) / 20)] as Pt);
  return <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={opacity} />;
};

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

/** Maths label placed over the SVG at pixel p (centred). */
const TexAt: React.FC<{ p: Pt; tex: string; size?: number; color?: string; opacity?: number }> = ({ p, tex, size = 48, color = C.ink, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity, background: 'rgba(246,247,251,0.8)', borderRadius: 10, padding: '0 8px', fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const pulse = (f: number, s: number, d = 26) => (f >= s && f < s + d ? 1 : 0);

// ---------- the main figure (triangle 1 + its circle), scale 40 ----------
const TRI1: Pt[] = [A0, B1, C0].map(P1);

type BaseProps = { tri?: number; circ?: number; lab?: number; letters?: number; hl?: { ab?: number; ac?: number; r?: number }; fill?: number; ghost?: number; circOpacity?: number };

const RAD_END: Pt = (() => {
  const c = P1(O1);
  const t = (-20 * Math.PI) / 180;
  return [c[0] + 300 * Math.cos(t), c[1] - 300 * Math.sin(t)];
})();

const Base1: React.FC<BaseProps> = ({ tri = 1, circ = 1, lab = 1, letters = 1, hl = {}, fill = 0.12, ghost = 0, circOpacity = 1 }) => (
  <>
    <Seg a={[240, 530]} b={[960, 530]} color={C.line} w={5} />
    <Circ c={P1(O1)} r={300} color={C.muted} progress={circ} opacity={circOpacity * (1 - ghost)} />
    <Poly pts={TRI1} color={C.primary} fill={C.primary} fillOpacity={fill} progress={tri} />
    <Poly pts={[A0, B2, C0].map(P1)} color={C.violet} dashed width={6} opacity={ghost} />
    <Seg a={P1(A0)} b={P1(B1)} color={C.amber} w={11} opacity={hl.ab ?? 0} />
    <Seg a={P1(A0)} b={P1(C0)} color={C.amber} w={11} opacity={hl.ac ?? 0} />
    <Seg a={P1(O1)} b={RAD_END} color={hl.r ? C.amber : C.muted} w={hl.r ? 9 : 5} opacity={lab} />
    <Dot p={P1(O1)} color={C.muted} r={7} opacity={lab} />
    <Lab p={[391, 348]} text="10" color={C.primary} opacity={lab} />
    <Lab p={[744, 342]} text="12" color={C.primary} opacity={lab} />
    <Lab p={[790, 676]} text="r = 7.5" color={C.muted} opacity={lab} />
    <Lab p={[540, 170]} text="A" opacity={letters} />
    <Lab p={[262, 566]} text="B" opacity={letters} />
    <Lab p={[934, 566]} text="C" opacity={letters} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, scene.frames - 24, 0, 18);
  return (
    <>
      <Stage>
        <Base1
          circ={ease(f, 0, 10)}
          tri={ease(f, 0, 10)}
          ghost={ease(f, at(scene, 1, 0.05), 14) * out}
          hl={{ ab: pulse(f, at(scene, 0, 0.1)), ac: pulse(f, at(scene, 0, 0.45)), r: pulse(f, at(scene, 0, 0.75)) }}
        />
        <Dot p={P1(B2)} color={C.violet} r={11} opacity={ease(f, at(scene, 1, 0.05), 14) * out} />
        <Lab p={[806, 566]} text="B′" color={C.violet} opacity={ease(f, at(scene, 1, 0.1), 14) * out} />
      </Stage>
      <Eq y={200} x={1060} start={at(scene, 0, 0.1)} tex="AB = 10" />
      <Eq y={300} x={1060} start={at(scene, 0, 0.45)} tex="AC = 12" />
      <Eq y={400} x={1060} start={at(scene, 0, 0.75)} tex="r = 7.5" />
      <Pill x={1060} y={560} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.05)), fontSize: 64, padding: '14px 44px', opacity: ease(f, at(scene, 1, 0.05), 14) }}>
        TWO triangles
      </Pill>
    </>
  );
};

const Chip: React.FC<{ x: number; y: number; tex: string; start: number; state?: 'neutral' | 'green' | 'red' | 'dim'; note?: string; noteStart?: number; letter?: string; w?: number; size?: number }> = ({ x, y, tex, start, state = 'neutral', note, noteStart = 0, letter, w, size = 48 }) => {
  const f = useCurrentFrame();
  const col = state === 'green' ? C.green : state === 'red' ? C.red : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, start, 10), opacity: ((fadeUp(f, start, 10).opacity as number) ?? 1) * (state === 'dim' ? 0.45 : 1) }}>
      <div style={{ background: state === 'green' ? 'rgba(33,196,93,0.16)' : C.card, border: `4px solid ${state === 'neutral' || state === 'dim' ? 'transparent' : col}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, color: col, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
        {letter && <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{letter}</span>}
        <Tex tex={tex} size={size} color={col} />
      </div>
      {note && (
        <div style={{ fontSize: 36, fontWeight: 800, color: C.red, opacity: ease(f, noteStart, 12), whiteSpace: 'nowrap' }}>
          ✗ {note}
        </div>
      )}
    </div>
  );
};

const CH = [tx`4\sqrt{5}-6`, tx`4\sqrt{5}`, '12', tx`4\sqrt{5}+6`, tx`8\sqrt{5}`];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Base1 hl={{ ab: pulse(f, at(scene, 0, 0.3), 40), ac: pulse(f, at(scene, 0, 0.6), 40), r: pulse(f, at(scene, 1, 0.4), 50) }} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 130, width: 860, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Triangle <Tex tex="ABC" size={48} /> has <Mark on={at(scene, 0, 0.3)}><Tex tex="AB = 10" size={48} /></Mark> and <Mark on={at(scene, 0, 0.6)}><Tex tex="AC = 12" size={48} /></Mark>. The circle through <Tex tex="A, B, C" size={48} /> has{' '}
        <Mark on={at(scene, 1, 0.4)}>radius <Tex tex={tx`\dfrac{15}{2}`} size={48} /></Mark>. What is the <Mark on={at(scene, 2, 0.3)}>sum of all possible values of <Tex tex="BC" size={48} /></Mark>?
      </div>
      <Chip x={PANEL} y={610} letter="A" tex={CH[0]} start={at(scene, 3, 0.1)} />
      <Chip x={PANEL + 330} y={610} letter="B" tex={CH[1]} start={at(scene, 3, 0.35)} />
      <Chip x={PANEL + 590} y={610} letter="C" tex={CH[2]} start={at(scene, 3, 0.6)} />
      <Chip x={PANEL} y={725} letter="D" tex={CH[3]} start={at(scene, 4, 0.1)} />
      <Chip x={PANEL + 330} y={725} letter="E" tex={CH[4]} start={at(scene, 4, 0.5)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Stage>
        <Base1 hl={{ r: pulse(f, at(scene, 0, 0.7), 40), ab: pulse(f, at(scene, 0, 0.1), 40), ac: pulse(f, at(scene, 0, 0.4), 40) }} />
        <Seg a={P1(B1)} b={P1(C0)} color={C.amber} w={11} opacity={q} />
      </Stage>
      <TexAt p={[600, 660]} tex="?" size={80} color={C.red} opacity={q} />
      {[tx`AB = 10`, tx`AC = 12`, tx`R = \dfrac{15}{2}`].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: PANEL + i * 0, top: 170 + i * 120, ...fadeUp(f, at(scene, 0, 0.1 + i * 0.3)) }}>
          <div style={{ background: C.card, borderRadius: 20, padding: '8px 34px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <Tex tex={t} size={56} />
          </div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: PANEL, top: 560, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <div style={{ background: C.card, border: `4px solid ${C.amber}`, borderRadius: 20, padding: '8px 34px', display: 'inline-block' }}>
          <Tex tex={tx`BC = \;?`} size={56} />
        </div>
      </div>
      <Pill x={PANEL} y={690} color={C.primary} style={{ ...fadeUp(f, at(scene, 1, 0.6)), fontSize: 42 }}>
        all possible → add them +
      </Pill>
    </>
  );
};

const makePause = (prompt: string[], variant = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {variant ? <VariantFig tri={1} /> : <Base1 />}
        {variant && <Seg a={PV(VB)} b={PV(VC)} color={C.amber} w={9} />}
      </Stage>
      {variant && <TexAt p={[PV([3.5, 0])[0] - 70, 630]} tex="?" size={72} color={C.red} />}
      <Text x={1460} y={100} w={820} size={44} align="center" style={fadeUp(f, 6)}>
        {prompt.map((p, i) => <div key={i}><Tex tex={p} size={52} /></div>)}
      </Text>
      <Countdown scene={scene} seconds={5} x={1460} y={560} tick={TICK} />
    </>
  );
};

const TRI2: Pt[] = [A0, B2, C0];

const SolHeight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const diam = ease(f, at(scene, 2, 0.15), 30);
  const bd = ease(f, at(scene, 4, 0.5), 16);
  return (
    <>
      <Stage>
        <Base1 hl={{}} />
        <Seg a={P1(A0)} b={P1(H0)} color={C.ink} w={5} dash="14 10" progress={ease(f, at(scene, 0, 0.35), 18)} />
        <RightMark v={P1(H0)} a={P1(A0)} b={P1(C0)} opacity={ease(f, at(scene, 0, 0.8), 8)} />
        <Lab p={[566, 562]} text="H" opacity={ease(f, at(scene, 1, 0.1), 10)} />
        <Seg a={P1(A0)} b={P1(D1)} color={C.blue} w={8} progress={diam} />
        <Lab p={[632, 440]} text="15" color={C.blue} opacity={ease(f, at(scene, 3, 0.3), 10)} />
        <Dot p={P1(D1)} color={C.blue} r={11} opacity={ease(f, at(scene, 4, 0.1), 10)} />
        <Lab p={[690, 812]} text="D" color={C.blue} opacity={ease(f, at(scene, 4, 0.1), 10)} />
        <Seg a={P1(B1)} b={P1(D1)} color={C.blue} w={7} progress={bd} />
      </Stage>
      <Eq y={200} start={at(scene, 1, 0.2)} tex={tx`AH = \;?`} />
      <Eq y={330} start={at(scene, 3, 0.15)} color={C.blue} tex={tx`AD = 2 \cdot \dfrac{15}{2} = 15`} />
    </>
  );
};

/** Orange minor arc AB of circle 1 (the arc that holds neither C nor D). */
const ARC_AB = (() => {
  const a = (Math.atan2(A0[1] - O1[1], A0[0] - O1[0]) * 180) / Math.PI;
  let b = (Math.atan2(B1[1] - O1[1], B1[0] - O1[0]) * 180) / Math.PI;
  if (b < a) b += 360;
  return circlePts(P1(O1), 300, a, b, 50);
})();

const SolAngles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = ease(f, at(scene, 1, 0.15), 24);
  const a2 = ease(f, at(scene, 1, 0.55), 12);
  const same = ease(f, at(scene, 3, 0.05), 14);
  const ahc = ease(f, at(scene, 3, 0.05), 14);
  const abd = [A0, B1, D1].map(P1);
  return (
    <>
      <Stage>
        <Base1 fill={0.06} circOpacity={0.7} />
        <Poly pts={abd} color={C.blue} fill={C.blue} fillOpacity={0.2 * ease(f, 0, 14) * (1 - 0.5 * same)} progress={ease(f, 0, 14)} width={6} />
        <Poly pts={[A0, H0, C0].map(P1)} color={C.primary} fill={C.primary} fillOpacity={0.3} progress={ahc} width={7} />
        <Seg a={P1(A0)} b={P1(H0)} color={C.ink} w={5} dash="14 10" />
        <Lab p={[566, 562]} text="H" />
        <Lab p={[690, 812]} text="D" color={C.blue} />
        <RightMark v={P1(B1)} a={P1(A0)} b={P1(D1)} size={30} opacity={ease(f, at(scene, 0, 0.5), 8)} />
        <RightMark v={P1(H0)} a={P1(A0)} b={P1(C0)} opacity={ahc} />
        <ArcPts pts={ARC_AB} color={C.amber} w={14} progress={a1} />
        <Seg a={P1(D1)} b={P1(A0)} color={C.blue} w={8} />
        <Seg a={P1(D1)} b={P1(B1)} color={C.blue} w={7} />
        <AngleArc v={P1(D1)} a={P1(A0)} b={P1(B1)} r={70} color={C.amber} opacity={a2} />
        <AngleArc v={P1(C0)} a={P1(A0)} b={P1(B1)} r={70} color={C.amber} opacity={a2} />
        <Seg a={P1(D1)} b={P1(B1)} color={C.amber} w={3} dash="4 8" opacity={a2 * 0.5} />
      </Stage>
      <Eq y={190} start={at(scene, 0, 0.45)} color={C.blue} tex={tx`\angle ABD = 90^\circ`} />
      <Pill x={PANEL} y={300} color={C.amber} style={{ ...fadeUp(f, at(scene, 1, 0.5)), fontSize: 40 }}>same arc AB</Pill>
      <Eq y={420} start={at(scene, 2, 0.5)} color={C.amber} tex={tx`\angle D = \angle C`} />
      <Eq y={540} start={at(scene, 3, 0.4)} tex={tx`\triangle ABD \sim \triangle AHC`} />
      <Text x={PANEL} y={660} w={800} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 3, 0.7))}>
        same angles, same shape
      </Text>
    </>
  );
};

const SolSimilar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pair = ease(f, at(scene, 0, 0.3), 14);
  return (
    <>
      <Stage>
        <Base1 fill={0.06} circOpacity={0.45} />
        <Seg a={P1(A0)} b={P1(D1)} color={C.blue} w={6} opacity={0.5 + 0.5 * pair} />
        <Seg a={P1(B1)} b={P1(D1)} color={C.blue} w={4} opacity={0.4} />
        <Seg a={P1(A0)} b={P1(H0)} color={C.violet} w={11} opacity={pair} />
        <Seg a={P1(A0)} b={P1(B1)} color={C.violet} w={11} opacity={pair} />
        <Seg a={P1(A0)} b={P1(C0)} color={C.blue} w={11} opacity={pair} />
        <Seg a={P1(A0)} b={P1(D1)} color={C.blue} w={11} opacity={pair} />
        <Lab p={[566, 562]} text="H" />
        <Lab p={[690, 812]} text="D" color={C.blue} />
        <RightMark v={P1(H0)} a={P1(A0)} b={P1(C0)} />
        <Lab p={[505, 380]} text="8" color={C.violet} opacity={ease(f, at(scene, 2, 0.85), 10)} />
      </Stage>
      <Eq y={190} start={at(scene, 0, 0.1)} tex={tx`\dfrac{{\color{#7b61ff}AB}}{{\color{#3c83f6}AD}} = \dfrac{{\color{#7b61ff}AH}}{{\color{#3c83f6}AC}}`} />
      <Eq y={380} start={at(scene, 1, 0.15)} tex={tx`\dfrac{10}{15} = \dfrac{AH}{12}`} />
      <Eq y={570} start={at(scene, 2, 0.15)} color={C.green} tex={tx`AH = \dfrac{10 \cdot 12}{15} = 8`} />
      <Chime start={at(scene, 2, 0.96)} />
    </>
  );
};

const SolLegs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Base1 fill={0.05} circOpacity={0.3} lab={0} />
        <Lab p={[391, 348]} text="10" color={C.primary} />
        <Lab p={[744, 342]} text="12" color={C.primary} />
        <Poly pts={[A0, B1, H0].map(P1)} color={C.violet} fill={C.violet} fillOpacity={0.22} width={6} progress={ease(f, 0, 14)} />
        <Poly pts={[A0, H0, C0].map(P1)} color={C.blue} fill={C.blue} fillOpacity={0.22 * ease(f, at(scene, 2, 0.1), 14)} width={6} progress={ease(f, at(scene, 2, 0.1), 14)} />
        <Seg a={P1(A0)} b={P1(H0)} color={C.ink} w={5} dash="14 10" />
        <RightMark v={P1(H0)} a={P1(A0)} b={P1(C0)} />
        <Lab p={[505, 380]} text="8" color={C.violet} />
        <Lab p={[566, 562]} text="H" />
        <Lab p={[420, 580]} text="6" color={C.violet} opacity={ease(f, at(scene, 1, 0.6), 10)} />
        <ArcPts pts={[[300, 620], [310, 640], [530, 640], [540, 620]]} color={C.violet} w={5} opacity={0} />
        <path d="M 300 612 L 300 632 L 898 632 L 898 612" fill="none" stroke={C.green} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, at(scene, 4, 0.2), 12)} />
        <Lab p={[599, 676]} text="BC" color={C.green} opacity={ease(f, at(scene, 4, 0.2), 12)} />
      </Stage>
      <TexAt p={[719, 590]} tex={tx`4\sqrt{5}`} size={48} color={C.blue} opacity={ease(f, at(scene, 3, 0.6), 10)} />
      <Eq y={190} start={at(scene, 0, 0.35)} color={C.violet} tex={tx`10^2 - 8^2 = 36`} />
      <Eq y={290} start={at(scene, 1, 0.3)} color={C.violet} tex={tx`BH = \sqrt{36} = 6`} />
      <Pill x={1480} y={298} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.7)), fontSize: 36, padding: '6px 22px' }}>6-8-10</Pill>
      <Eq y={400} start={at(scene, 2, 0.35)} color={C.blue} tex={tx`12^2 - 8^2 = 80`} />
      <Eq y={500} start={at(scene, 3, 0.3)} color={C.blue} tex={tx`CH = \sqrt{80} = 4\sqrt{5}`} />
      <Eq y={620} start={at(scene, 4, 0.25)} color={C.green} size={58} tex={tx`BC = 4\sqrt{5} + 6 \approx 14.9`} />
    </>
  );
};

// scene `two` at scale 30
const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = 300;
  const arcPts = circlePts(P2(A0), r, -35, -145, 50); // lower arc, maths degrees (y up)
  const sec = ease(f, at(scene, 3, 0.1), 18);
  const rowsGone = fadeTo(f, at(scene, 7, 0.0), 0, 14);
  const cancel = ease(f, at(scene, 8, 0.25), 10);
  const ans = at(scene, 8, 0.97);
  const q = 1 + 0.12 * Math.sin(f / 5);
  const qOn = ease(f, at(scene, 0, 0.3), 10) * fadeTo(f, at(scene, 1, 0.0), 0, 10);
  const ghostC: Pt = [-4 * S5, 0];
  const g = ease(f, at(scene, 5, 0.4), 14);
  return (
    <>
      <Stage>
        <Seg a={[250, 600]} b={[1000, 600]} color={C.line} w={5} />
        <Poly pts={[A0, B1, C0].map(P2)} color={C.primary} fill={C.primary} fillOpacity={0.1} width={6} opacity={fadeTo(f, at(scene, 3, 0.1), 0.5)} />
        <Seg a={P2(A0)} b={P2(H0)} color={C.ink} w={5} dash="14 10" />
        <Lab p={[498, 640]} text="H" />
        <Lab p={[520, 322]} text="A" />
        <Lab p={[318, 636]} text="B" />
        <Lab p={[810, 636]} text="C" />
        <Lab p={[490, 480]} text="8" color={C.violet} />
        {/* radius-10 arc around A */}
        <ArcPts pts={arcPts} color={C.amber} w={6} dash="14 10" progress={ease(f, at(scene, 1, 0.3), 20)} />
        <Seg a={P2(A0)} b={P2(B2)} color={C.amber} w={7} progress={ease(f, at(scene, 1, 0.4), 20)} opacity={fadeTo(f, at(scene, 3, 0.1), 0.35)} />
        <Lab p={[555, 455]} text="10" color={C.amber} size={48} opacity={ease(f, at(scene, 1, 0.8), 10)} />
        <Dot p={P2(B1)} color={C.amber} r={11} opacity={ease(f, at(scene, 2, 0.5), 8)} />
        <Dot p={P2(B2)} color={C.violet} r={11} opacity={ease(f, at(scene, 2, 0.6), 8)} />
        <Lab p={[700, 636]} text="B′" color={C.violet} opacity={ease(f, at(scene, 2, 0.6), 8)} />
        {/* triangle 2 */}
        <Poly pts={[A0, B2, C0].map(P2)} color={C.violet} fill={C.violet} fillOpacity={0.2} width={8} progress={sec} />
        {/* its circle, diameter, right angle at B' */}
        <Circ c={P2(O2)} r={225} color={C.violet} progress={ease(f, at(scene, 4, 0.1), 30)} w={5} />
        <Seg a={P2(A0)} b={P2(D2)} color={C.blue} w={6} progress={ease(f, at(scene, 4, 0.5), 20)} />
        <Seg a={P2(B2)} b={P2(D2)} color={C.blue} w={5} progress={ease(f, at(scene, 4, 0.5), 20)} />
        <RightMark v={P2(B2)} a={P2(A0)} b={P2(D2)} size={22} opacity={ease(f, at(scene, 4, 0.8), 8)} />
        <Lab p={[990, 392]} text="D" color={C.blue} opacity={ease(f, at(scene, 4, 0.5), 8)} />
        {/* labels for the pieces */}
        <Lab p={[430, 640]} text="6" color={C.amber} opacity={ease(f, at(scene, 2, 0.5), 10)} />
        <Lab p={[610, 640]} text="6" color={C.amber} opacity={ease(f, at(scene, 2, 0.6), 10)} />
        {/* H past C: impossible */}
        <Seg a={P2(H0)} b={P2(ghostC)} color={C.red} w={5} dash="10 10" progress={g} opacity={0.7} />
        <Dot p={P2(ghostC)} color={C.red} r={10} opacity={g} />
        <Lab p={[250, 640]} text="C?" color={C.red} opacity={g} />
        <XMark at={[250, 575]} size={36} opacity={ease(f, at(scene, 6, 0.55), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 520, top: 634, transform: `translateX(26px) scale(${q})`, opacity: qOn, fontSize: 80, fontWeight: 900, color: C.red }}>?</div>
      <TexAt p={[654, 700]} tex={tx`4\sqrt{5}`} size={48} color={C.blue} opacity={ease(f, at(scene, 3, 0.4), 10)} />
      <path />
      <Eq x={1060} y={150} size={48} start={at(scene, 0, 0.5)} tex={tx`\text{triangle 1: } BC = 4\sqrt{5} + 6`} />
      <Eq x={1060} y={240} size={48} color={C.violet} start={at(scene, 3, 0.3)} tex={tx`\text{triangle 2: } BC = 4\sqrt{5} - 6 \approx 2.9`} />
      <Eq x={1060} y={330} size={48} color={C.violet} start={at(scene, 4, 0.7)} tex={tx`R = \dfrac{15}{2} = 7.5 \;\checkmark`} />
      <Eq x={1060} y={470} size={48} color={C.red} opacity={rowsGone} start={at(scene, 5, 0.5)} tex={tx`BC = 6 - 4\sqrt{5}`} />
      <Eq x={1060} y={570} size={48} color={C.red} opacity={rowsGone} start={at(scene, 6, 0.1)} tex={tx`4\sqrt{5} \approx 8.9 > 6 \;\Rightarrow\; \text{below } 0`} />
      <div style={{ position: 'absolute', left: 1060, top: 470, opacity: ease(f, at(scene, 7, 0.2), 12) * (1 - cancel) }}>
        <Tex tex={tx`(4\sqrt{5} + 6) + (4\sqrt{5} - 6)`} size={52} />
      </div>
      <div style={{ position: 'absolute', left: 1060, top: 470, opacity: cancel }}>
        <Tex tex={tx`(4\sqrt{5} + \cancel{6}) + (4\sqrt{5} - \cancel{6})`} size={52} color={C.violet} />
      </div>
      <Eq y={575} x={1060} size={64} color={C.green} start={at(scene, 8, 0.45)} tex={tx`= 8\sqrt{5}`} />
      <Chip x={1060} y={700} letter="E" tex={CH[4]} start={at(scene, 8, 0.6)} state="green" />
      <Answer x={1700} y={690} value="✓" start={ans} chime={CHIME} />
      <Confetti x={1700} y={690} start={ans} seed={5} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const early = fadeTo(f, at(scene, 6, 0.0), 0.0, 14);
  const k = ease(f, at(scene, 2, 0.2), 14);
  return (
    <>
      <Stage>
        <Base1 fill={0.05} circOpacity={0.4 * (1 - ease(f, at(scene, 6, 0.2), 14))} lab={0} />
        <Lab p={[391, 348]} text="10" color={C.primary} />
        <Lab p={[744, 342]} text="12" color={C.primary} />
        <Poly pts={TRI1} color={C.amber} fill={C.amber} fillOpacity={0.22 * k} progress={k} width={5} />
        <Seg a={P1(A0)} b={P1(H0)} color={C.ink} w={5} dash="14 10" />
        <RightMark v={P1(H0)} a={P1(A0)} b={P1(C0)} />
        <Lab p={[566, 562]} text="H" />
        <Seg a={P1(B1)} b={P1(C0)} color={C.amber} w={12} opacity={k} />
        <Seg a={P1(A0)} b={P1(H0)} color={C.blue} w={11} opacity={k} />
        <Poly pts={TRI2.map(P1)} color={C.violet} dashed width={6} opacity={ease(f, at(scene, 6, 0.2), 14)} />
        <Lab p={[806, 566]} text="B′" color={C.violet} opacity={ease(f, at(scene, 6, 0.2), 14)} />
        <Lab p={[505, 380]} text="AH" color={C.blue} size={48} opacity={k} />
        <Lab p={[540, 590]} text="BC" color={C.amber} size={48} opacity={0} />
      </Stage>
      <TexAt p={[440, 600]} tex="BC" size={48} color={C.amber} opacity={k} />
      <Eq y={110} size={50} start={at(scene, 1, 0.3)} opacity={early} tex={tx`R = \dfrac{abc}{4K}`} />
      <Text x={PANEL} y={232} w={860} size={36} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 1, 0.5)), opacity: early * ease(f, at(scene, 1, 0.5), 14) }}>
        a = BC, b = AC, c = AB, K = area
      </Text>
      <Eq y={290} size={50} start={at(scene, 2, 0.3)} opacity={early} tex={tx`K = \dfrac{1}{2} \cdot {\color{#f59f0a}BC} \cdot {\color{#3c83f6}AH}`} />
      <Eq y={415} size={48} start={at(scene, 3, 0.3)} opacity={early} tex={tx`R = \dfrac{AB \cdot AC \cdot \cancel{BC}}{2 \cdot \cancel{BC} \cdot AH}`} />
      <Eq y={565} size={50} start={at(scene, 4, 0.3)} opacity={early} tex={tx`R = \dfrac{AB \cdot AC}{2 \cdot AH}`} />
      <Eq y={700} size={48} start={at(scene, 5, 0.1)} color={C.green} tex={tx`\dfrac{15}{2} = \dfrac{120}{2 \cdot AH} \;\Rightarrow\; AH = 8`} />
      <Chime start={at(scene, 5, 0.96)} />
      <Check x={PANEL} y={260} start={at(scene, 6, 0.3)}>works for both triangles</Check>
      <Pill x={PANEL} y={400} color={C.violet} style={{ ...fadeUp(f, at(scene, 7, 0.3)), fontSize: 38 }}>know R = abc/4K? Fastest!</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = ease(f, 0, 14);
  const t2 = ease(f, at(scene, 1, 0.05), 14);
  const seg3 = ease(f, at(scene, 3, 0.3), 12);
  const seg4 = ease(f, at(scene, 4, 0.4), 12);
  return (
    <>
      <Stage>
        <Seg a={[240, 530]} b={[960, 530]} color={C.line} w={5} />
        <Poly pts={TRI1} color={C.primary} fill={C.primary} fillOpacity={0.14 * t1 * (1 - 0.6 * t2)} width={6} />
        <Poly pts={[A0, B2, C0].map(P1)} color={C.violet} fill={C.violet} fillOpacity={0.22 * t2} width={7} progress={Math.max(0.0001, t2)} opacity={t2 > 0 ? 1 : 0} />
        <Seg a={P1(A0)} b={P1(H0)} color={C.ink} w={5} dash="14 10" />
        <Lab p={[540, 170]} text="A" />
        <Lab p={[262, 566]} text="B" />
        <Lab p={[806, 566]} text="B′" color={C.violet} opacity={t2} />
        <Lab p={[934, 566]} text="C" />
        <Lab p={[510, 566]} text="H" opacity={1} />
        <Seg a={P1(H0)} b={P1(C0)} color={C.blue} w={11} opacity={seg3 * (1 - seg4 * 0.7)} />
        <Seg a={P1(B1)} b={P1(H0)} color={C.violet} w={11} opacity={seg4} />
        <Lab p={[420, 580]} text="6" color={C.violet} />
        <Lab p={[690, 568]} text="6" color={C.violet} opacity={t2} />
        <path d="M 540 604 L 540 622 L 898 622 L 898 604" fill="none" stroke={C.blue} strokeWidth={5} opacity={seg3} />
      </Stage>
      <TexAt p={[719, 664]} tex={tx`CH = 4\sqrt{5}`} size={48} color={C.blue} opacity={seg3} />
      <Chip x={PANEL} y={140} letter="A" tex={CH[0]} start={0} state={f >= at(scene, 1, 0.1) ? 'red' : 'neutral'} note="triangle 2 only" noteStart={at(scene, 1, 0.3)} />
      <Chip x={PANEL} y={260} letter="B" tex={CH[1]} start={0} state={f >= at(scene, 2, 0.1) ? 'red' : 'neutral'} note="the average, not the sum" noteStart={at(scene, 2, 0.3)} />
      <Chip x={PANEL} y={380} letter="C" tex="12" start={0} state={f >= at(scene, 4, 0.1) ? 'red' : 'neutral'} note="2 · BH, not 2 · CH" noteStart={at(scene, 4, 0.5)} />
      <Chip x={PANEL} y={500} letter="D" tex={CH[3]} start={0} state={f >= 0 ? 'red' : 'neutral'} note="triangle 1 only" noteStart={at(scene, 0, 0.3)} />
      <Chip x={PANEL} y={620} letter="E" tex={CH[4]} start={0} state="green" />
      <div style={{ position: 'absolute', left: 140, top: 730, ...fadeUp(f, at(scene, 3, 0.45)) }}>
        <Tex tex={tx`(CH + BH) + (CH - BH) = 2\cdot CH = 8\sqrt{5}`} size={48} />
      </div>
      <Text x={1480} y={640} w={380} size={34} weight={800} color={C.primary} style={fadeUp(f, at(scene, 4, 0.8))}>
        both triangles ✓
      </Text>
    </>
  );
};

// ---------- variant ----------
const VariantFig: React.FC<{ tri?: number; b2?: number; altitude?: number; diam?: number; labs?: number; rad?: number }> = ({ tri = 1, b2 = 0, altitude = 0, diam = 0, labs = 1, rad = 1 }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Seg a={PV([-12, 0])} b={PV([19, 0])} color={C.line} w={5} />
      <Circ c={PV(VO)} r={250} color={C.muted} progress={1} opacity={1 - b2} />
      <Poly pts={[VA, VB, VC].map(PV)} color={C.primary} fill={C.primary} fillOpacity={0.12} progress={tri} />
      <Poly pts={[VA, VB2, VC].map(PV)} color={C.violet} dashed width={6} opacity={b2} />
      <Seg a={PV(VA)} b={PV(H0)} color={C.ink} w={5} dash="14 10" opacity={altitude} />
      <Seg a={PV(VA)} b={PV(VD)} color={C.blue} w={7} progress={diam} />
      <Lab p={PV([-6.4, 7.4])} text="15" color={C.primary} opacity={labs} />
      <Lab p={PV([9.4, 7.6])} text="20" color={C.primary} opacity={labs} />
      <Lab p={PV([0, 14.6])} text="A" />
      <Lab p={PV([-10.2, -2.0])} text="B" />
      <Lab p={PV([17.4, -2.0])} text="C" />
      <Seg a={PV(VO)} b={[PV(VO)[0] + 250 * Math.cos(0.6), PV(VO)[1] + 250 * Math.sin(0.6)]} color={C.muted} w={5} opacity={rad} />
      <Dot p={PV(VO)} color={C.muted} r={7} opacity={rad} />
      <Lab p={[PV(VO)[0] + 140, PV(VO)[1] + 190]} text="r = 12.5" color={C.muted} opacity={rad} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <VariantFig tri={ease(f, 4, 16)} />
        <Seg a={PV(VB)} b={PV(VC)} color={C.amber} w={9} opacity={ease(f, at(scene, 1, 0.3), 10)} />
      </Stage>
      <TexAt p={[PV(VO)[0] - 70, 630]} tex="?" size={72} color={C.red} opacity={ease(f, at(scene, 1, 0.3), 10)} />
      <Eq y={190} start={at(scene, 0, 0.2)} tex="AB = 15" />
      <Eq y={290} start={at(scene, 0, 0.45)} tex="AC = 20" />
      <Eq y={390} start={at(scene, 0, 0.7)} tex="r = 12.5" />
      <div style={{ position: 'absolute', left: PANEL, top: 530, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <div style={{ background: C.card, border: `4px solid ${C.amber}`, borderRadius: 20, padding: '8px 34px', display: 'inline-block' }}>
          <Tex tex={tx`\text{sum of all } BC = \;?`} size={52} />
        </div>
      </div>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ans = at(scene, 3, 0.97);
  const b2 = ease(f, at(scene, 2, 0.15), 14);
  return (
    <>
      <Stage>
        <VariantFig rad={0} diam={ease(f, 0, 24)} altitude={ease(f, at(scene, 0, 0.5), 12)} b2={b2} />
        <Lab p={PV([1.5, 5])} text="12" color={C.blue} opacity={ease(f, at(scene, 0, 0.9), 10)} />
        <Lab p={PV([8.8, -12.8])} text="D" color={C.blue} opacity={ease(f, 0, 14)} />
        <Lab p={PV([0.9, -1.8])} text="H" opacity={ease(f, at(scene, 0, 0.5), 10)} />
        <Lab p={PV([-4.5, -1.7])} text="9" color={C.violet} opacity={ease(f, at(scene, 1, 0.5), 10)} />
        <Lab p={PV([11, -1.9])} text="16" color={C.blue} opacity={ease(f, at(scene, 1, 0.8), 10)} />
        <Lab p={PV([9.9, 1.9])} text="B′" color={C.violet} opacity={b2} />
      </Stage>
      <Eq y={150} size={48} start={at(scene, 0, 0.15)} color={C.blue} tex={tx`AD = 2 \cdot 12.5 = 25`} />
      <Eq y={235} size={48} start={at(scene, 0, 0.6)} tex={tx`AH = \dfrac{15 \cdot 20}{25} = 12`} />
      <Eq y={385} size={48} start={at(scene, 1, 0.1)} tex={tx`BH = \sqrt{15^2 - 12^2} = 9`} />
      <Eq y={470} size={48} start={at(scene, 1, 0.5)} tex={tx`CH = \sqrt{20^2 - 12^2} = 16`} />
      <Eq y={575} size={48} start={at(scene, 2, 0.15)} tex={tx`BC = 16 + 9 = 25 \;\text{or}\; 16 - 9 = 7`} />
      <Eq y={680} size={52} start={at(scene, 3, 0.35)} color={C.green} tex={tx`25 + 7 = 32 = 2 \cdot 16`} />
      <Answer x={1770} y={770} value="32" start={ans} chime={CHIME} />
      <Confetti x={1770} y={770} start={ans} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2));
  const two = ease(f, at(scene, 1, 0.3), 14);
  const c1 = fadeTo(f, at(scene, 1, 0.0), 0, 12);
  const c = P3(O1);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, height: 560, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 150, opacity: c1 }}>
          <div style={fadeUp(f, at(scene, 0, 0.1))}>
            <Tex tex={tx`AB \cdot AC = 2R \cdot AH`} size={72} />
            <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 24 }}>two sides multiplied = diameter × height</div>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 70, top: 150, width: 940, fontSize: 56, fontWeight: 900, lineHeight: 1.25, color: C.violet, opacity: ease(f, at(scene, 1, 0.1), 14) }}>
          Foot of the height on either side? Count BOTH triangles.
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.3), 14) * cardOut}>
          <Seg a={[1180, 600]} b={[1470, 600]} color={C.line} w={4} />
          <Circ c={c} r={120} color={C.muted} w={4} opacity={1 - two} />
          <Poly pts={[A0, B1, C0].map(P3)} color={C.primary} fill={C.primary} fillOpacity={0.12} width={5} />
          <Poly pts={[A0, B2, C0].map(P3)} color={C.violet} dashed width={5} opacity={two} />
          <Seg a={P3(A0)} b={P3(D1)} color={C.blue} w={5} opacity={c1} />
          <Seg a={P3(A0)} b={P3(H0)} color={C.amber} w={7} />
          <Lab p={[P3(A0)[0], P3(A0)[1] - 26]} text="A" size={34} />
          <Lab p={[P3(B1)[0] - 20, 622]} text="B" size={34} />
          <Lab p={[P3(B2)[0], 622]} text="B′" size={34} color={C.violet} opacity={two} />
          <Lab p={[P3(C0)[0] + 22, 622]} text="C" size={34} />
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([tx`AB = 10,\; AC = 12`, tx`R = \dfrac{15}{2},\; BC = \;?`]),
  'sol1-height': SolHeight,
  'sol1-angles': SolAngles,
  'sol1-similar': SolSimilar,
  'sol1-legs': SolLegs,
  two: Two,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause([tx`AB = 15,\; AC = 20`, tx`R = 12.5,\; \text{sum of all } BC = \;?`], true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-two-triangles-same-radius-thumb`): triangle 1 + its circle, a dashed second triangle, a big red ?. No answer.
export const Thumb: React.FC = () => {
  const k = 32;
  const m = (p: Pt): Pt => [293 + k * p[0], 351 - k * p[1]];
  const o = m(O1);
  const re: Pt = [o[0] + 240 * Math.cos(0.45), o[1] + 240 * Math.sin(0.45)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Two', <span style={{ color: C.violet }}>Triangles?!</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Circ c={o} r={240} color={C.muted} w={6} />
        <Poly pts={[A0, B1, C0].map(m)} color={C.primary} fill={C.primary} fillOpacity={0.18} width={10} />
        <Poly pts={[A0, B2, C0].map(m)} color={C.violet} dashed width={9} />
        <Seg a={o} b={re} color={C.muted} w={6} />
        <Dot p={o} color={C.muted} r={8} />
        <Lab p={[188, 205]} text="10" color={C.primary} size={60} />
        <Lab p={[470, 195]} text="12" color={C.primary} size={60} />
        <Lab p={[505, 480]} text="r = 7.5" color={C.ink} size={50} />
        <Lab p={[340, 440]} text="?" color={C.red} size={170} />
        <Seg a={m(B1)} b={m(C0)} color={C.red} w={12} />
      </svg>
    </ThumbFrame>
  );
};
