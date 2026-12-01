import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-heptagon-diagonals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: the bank's heptagon (y down), mapped to the stage ----------
const BANK: Pt[] = [[115, 0], [22.8, 44.4], [0, 144.2], [63.8, 224.2], [166.2, 224.2], [230, 144.2], [207.2, 44.4]];
const M = (p: Pt): Pt => [p[0] * 2.7 + 300, p[1] * 2.7 + 150];
const PT = BANK.map(M);
const [A, B, Cc, D, E, F, G] = PT;
const O: Pt = [PT.reduce((s, p) => s + p[0], 0) / 7, PT.reduce((s, p) => s + p[1], 0) / 7];
const RAD = Math.hypot(A[0] - O[0], A[1] - O[1]);
const NAMES = 'ABCDEFG';

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt) => lerp(a, b, 0.5);
const outward = (p: Pt, from: Pt, d: number): Pt => {
  const l = Math.hypot(p[0] - from[0], p[1] - from[1]);
  return [p[0] + ((p[0] - from[0]) / l) * d, p[1] + ((p[1] - from[1]) / l) * d];
};
const inter = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0];
  const b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};
const P: Pt = inter(A, D, Cc, G);

const VIO = C.violet; // x = AC (short diagonal)
const GRN = C.primary; // y = AD (long diagonal)
const AMB = C.amber; // side s
const BLU = C.blue;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const X = cl(VIO, 'x');
const Y = cl(GRN, 'y');
const S = cl('#e08a00', 's');

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) => {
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

const Tri: React.FC<{ pts: Pt[]; color: string; o?: number }> = ({ pts, color, o = 0.2 }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} opacity={o} />;

const Ticks: React.FC<{ p: Pt; q: Pt; n?: number; color: string; o?: number }> = ({ p, q, n = 1, color, o = 1 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const m = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        return <line key={i} x1={m[0] + ux * c - uy * 17} y1={m[1] + uy * c + ux * 17} x2={m[0] + ux * c + uy * 17} y2={m[1] + uy * c - ux * 17} />;
      })}
    </g>
  );
};

/** Angle arc at v between rays v->p and v->q (the smaller angle), with an optional label near the bisector. */
const Arc: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; color: string; o?: number; label?: string; lr?: number; fill?: number; w?: number; lsize?: number }> = ({
  v, p, q, r, color, o = 1, label, lr, fill = 0, w = 7, lsize = 46,
}) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(p[1] - v[1], p[0] - v[0]);
  let d = Math.atan2(q[1] - v[1], q[0] - v[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const s: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const e: Pt = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
  const arc = `A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e[0]} ${e[1]}`;
  const am = a1 + d / 2;
  const L = lr ?? r + 40;
  return (
    <g opacity={o}>
      {fill > 0 && <path d={`M ${v[0]} ${v[1]} L ${s[0]} ${s[1]} ${arc} Z`} fill={color} opacity={fill} />}
      <path d={`M ${s[0]} ${s[1]} ${arc}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {label && <Lbl p={[v[0] + L * Math.cos(am), v[1] + L * Math.sin(am)]} text={label} color={color} size={lsize} />}
    </g>
  );
};

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const side = (i: number): [Pt, Pt] => [PT[i], PT[(i + 1) % 7]];
const LETTER_POS: Pt[] = PT.map((p, i) => (i === 0 ? [p[0] + 68, p[1] - 26] : outward(p, O, 56)));

/** The heptagon with its vertex letters; overlays in `children` go under the letters. */
const Hept: React.FC<{ draw?: number; letters?: number; opacity?: number; fill?: string; fillO?: number; children?: React.ReactNode; over?: React.ReactNode }> = ({
  draw = 1, letters = 1, opacity = 1, fill = C.card, fillO = 1, children, over,
}) => (
  <g opacity={opacity}>
    <polygon points={PT.map((p) => p.join(',')).join(' ')} fill={fill} opacity={fillO} />
    {children}
    <polygon points={PT.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    {over}
    {PT.map((_, i) => (
      <Lbl key={i} p={LETTER_POS[i]} text={NAMES[i]} o={letters} />
    ))}
  </g>
);

// right-panel helpers
const Eq: React.FC<{ y: number; start: number; tex: string; size?: number; x?: number; color?: string; until?: number; style?: React.CSSProperties }> = ({ y, start, tex, size = 56, x = 1060, color, until, style }) => {
  const f = useCurrentFrame();
  const o = until === undefined ? 1 : fadeTo(f, until, 0, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, start, border, children, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 36px', fontSize: 44, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(border ? { border: `6px solid ${border}` } : {}), ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const walk = ease(f, at(scene, 0, 0.2), 30);
  const stamp = pop(f, at(scene, 0, 0.82));
  return (
    <>
      <Stage>
        <Hept draw={ease(f, 0, 22)} letters={ease(f, 14, 10)}
          over={
            <>
              <Seg a={A} b={D} color={GRN} w={6} o={0.35 * ease(f, 6, 10)} />
              <Seg a={A} b={Cc} color={VIO} w={22} o={0.25 * ease(f, 8, 10)} />
              <Seg a={A} b={Cc} color={VIO} w={10} o={ease(f, 8, 10)} />
              <Seg a={A} b={B} color={C.red} w={9} dash="4 20" p={Math.min(1, walk * 2)} />
              <Seg a={B} b={Cc} color={C.red} w={9} dash="4 20" p={Math.max(0, walk * 2 - 1)} />
            </>
          }
        />
      </Stage>
      <div style={{ position: 'absolute', left: 1040, top: 200, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <Tex tex={`${cl(VIO, 'AC')}=\\;${cl(C.red, '2\\text{ sides}\\;?')}`} size={76} />
      </div>
      <div style={{ position: 'absolute', left: 1040, top: 380, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.42)) }}>
        <Tex tex="\dfrac{AB}{AC}=\dfrac{1}{2}\;?" size={88} />
      </div>
      <Stage>
        <g transform={`translate(1700 470) scale(${stamp})`}>
          <XMark at={[0, 0]} size={110} opacity={stamp > 0 ? 1 : 0} />
        </g>
      </Stage>
      <Text x={1040} y={620} w={800} size={70} weight={900} color={C.red} style={fadeUp(f, at(scene, 0, 0.82))}>
        It&apos;s NOT!
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tk = ease(f, at(scene, 0, 0.5), 20);
  const ar = ease(f, at(scene, 0, 0.78), 18);
  const acG = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.45));
  const adG = pulse(f, at(scene, 1, 0.4), at(scene, 1, 0.95));
  const acOn = ease(f, at(scene, 1, 0.05), 12);
  const adOn = ease(f, at(scene, 1, 0.4), 12);
  return (
    <>
      <Stage>
        <Hept
          over={
            <>
              {PT.map((_, i) => {
                const [p, q] = side(i);
                return <Ticks key={i} p={p} q={q} color={AMB} o={tk} />;
              })}
              {PT.map((v, i) => (
                <Arc key={i} v={v} p={PT[(i + 6) % 7]} q={PT[(i + 1) % 7]} r={46} color={BLU} o={ar} w={6} />
              ))}
              <Seg a={A} b={Cc} color={VIO} w={9} o={0.3 * acG} />
              <Seg a={A} b={Cc} color={VIO} w={9} p={acOn} o={0.45 + 0.55 * acG} />
              <Seg a={A} b={D} color={GRN} w={9} p={adOn} o={0.45 + 0.55 * adG} />
            </>
          }
        />
      </Stage>
      <Card x={1000} y={130} w={880} start={at(scene, 0, 0)} style={{ fontSize: 42, fontWeight: 600 }}>
        <Tex tex="ABCDEFG" size={48} /> is a regular heptagon: <Mark on={at(scene, 0, 0.55)}>7 equal sides</Mark> and <Mark on={at(scene, 0, 0.8)}>7 equal angles</Mark>. Diagonals <Tex tex="AC" size={48} /> and <Tex tex="AD" size={48} /> are drawn.
        <div style={{ textAlign: 'center', marginTop: 8, ...fadeUp(f, at(scene, 1, 0.45)) }}>
          What is <Tex tex="\dfrac{AB}{AC}+\dfrac{AB}{AD}\;?" size={64} />
        </div>
      </Card>
      <Choices x={1000} y={640} start={(i) => at(scene, 2, 0.35 + i * 0.1)} items={[
        <Tex key="a" tex="\dfrac13" size={48} />, <Tex key="b" tex="\dfrac12" size={48} />, <Tex key="c" tex="\dfrac23" size={48} />, <Tex key="d" tex="\dfrac34" size={48} />, <Tex key="e" tex="1" size={48} />,
      ]} />
    </>
  );
};

const midLabel = (i: number, d = 52): Pt => outward(mid(...side(i)), O, d);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sOn = ease(f, at(scene, 0, 0.45), 14);
  const xy = ease(f, at(scene, 1, 0.1), 14);
  const yy = ease(f, at(scene, 1, 0.6), 14);
  const boxOn = ease(f, at(scene, 2, 0.1), 16);
  return (
    <>
      <Stage>
        <Hept
          over={
            <>
              {PT.map((_, i) => {
                const [p, q] = side(i);
                return <Ticks key={i} p={p} q={q} color={AMB} o={0.9} />;
              })}
              <Seg a={A} b={Cc} color={VIO} w={10} o={0.5 + 0.5 * xy} />
              <Seg a={A} b={D} color={GRN} w={10} o={0.5 + 0.5 * yy} />
              {PT.map((_, i) => (
                <Lbl key={i} p={midLabel(i)} text="s" color="#e08a00" size={52} o={sOn} />
              ))}
              <Lbl p={[mid(A, Cc)[0] + 34, mid(A, Cc)[1] - 8]} text="x" color={VIO} size={60} o={xy} />
              <Lbl p={[mid(A, D)[0] + 32, mid(A, D)[1] + 8]} text="y" color={GRN} size={60} o={yy} />
            </>
          }
        />
      </Stage>
      <Eq y={170} start={at(scene, 0, 0.4)} tex={`\\text{side}=${S}`} />
      <Eq y={270} start={at(scene, 1, 0.1)} tex={`AC=${X}`} />
      <Eq y={370} start={at(scene, 1, 0.6)} tex={`AD=${Y}`} />
      <div style={{ position: 'absolute', left: 1060, top: 520, border: `6px solid ${C.primary}`, borderRadius: 24, padding: '14px 40px', background: C.card, boxShadow: '0 8px 30px rgba(12,194,129,0.18)', opacity: boxOn, transform: `scale(${0.9 + 0.1 * boxOn})`, transformOrigin: 'left center' }}>
        <Tex tex={`\\dfrac{${S}}{${X}}+\\dfrac{${S}}{${Y}}`} size={76} />
      </div>
    </>
  );
};

const makePause = (label: React.ReactNode, tex: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Hept over={<><Seg a={A} b={Cc} color={VIO} w={9} /><Seg a={A} b={D} color={GRN} w={9} /></>} />
      </Stage>
      <div style={{ position: 'absolute', left: 1020, top: 130, ...fadeUp(f, 4) }}>
        <div style={{ background: C.card, borderRadius: 24, padding: '14px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          {label}
          <Tex tex={tex} size={64} />
        </div>
      </div>
      <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
    </>
  );
};

const Try1 = makePause(null, `\\dfrac{${S}}{${X}}+\\dfrac{${S}}{${Y}}\\;?`);
const Try2 = makePause(null, 'AC^2-2\\cdot AD\\;?');

// ---- Solution 1a: angle slices
const SolSlices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const corner = ease(f, at(scene, 0, 0.45), 20);
  const five = ease(f, at(scene, 1, 0.6), 14);
  const triO = ease(f, at(scene, 2, 0.05), 16) * (1 - ease(f, at(scene, 4, 0), 14));
  const cornersOut = 1 - ease(f, at(scene, 2, 0.02), 12);
  const base = ease(f, at(scene, 3, 0.4), 14) * (1 - ease(f, at(scene, 5, 0), 12));
  const circ = ease(f, at(scene, 4, 0.1), 40);
  const fan = ease(f, at(scene, 5, 0.1), 24);
  const ray = [Cc, D, E, F];
  const fanCols = [VIO, GRN, AMB, BLU, C.red];
  const wedges = [B, Cc, D, E, F, G];
  return (
    <>
      <Stage>
        <Hept
          over={
            <>
              <Tri pts={[A, B, Cc]} color={VIO} o={0.2 * triO} />
              {circ > 0 && <circle cx={O[0]} cy={O[1]} r={RAD} fill="none" stroke={BLU} strokeWidth={6} opacity={0.7 * (1 - ease(f, at(scene, 5, 0), 14))} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${O[0]} ${O[1]})`} />}
              {PT.map((v, i) => (
                <Arc key={i} v={v} p={PT[(i + 6) % 7]} q={PT[(i + 1) % 7]} r={48} color={BLU} o={corner * cornersOut} w={6} label={five > 0 ? '5' : undefined} lr={84} />
              ))}
              <Arc v={B} p={A} q={Cc} r={52} color={VIO} o={triO} w={8} label="5" lr={92} />
              <Arc v={A} p={B} q={Cc} r={86} color={GRN} o={base} w={8} label="1" lr={128} fill={0.2} />
              <Arc v={Cc} p={B} q={A} r={70} color={GRN} o={base} w={8} label="1" lr={112} fill={0.2} />
              {/* the fan of 5 equal slices at A */}
              {wedges.slice(0, 5).map((w, i) => (
                <Arc key={i} v={A} p={w} q={wedges[i + 1]} r={170} color={fanCols[i]} o={fan} fill={0.28} w={4} label={String(i + 1)} lr={118} lsize={44} />
              ))}
              {ray.map((p, i) => (
                <Seg key={i} a={A} b={p} color={C.muted} w={4} o={0.8 * fan} dash="2 12" />
              ))}
            </>
          }
        />
      </Stage>
      <Eq y={120} start={at(scene, 0, 0.1)} tex="(7-2)\cdot180^\circ=900^\circ" size={52} />
      <Eq y={200} start={at(scene, 0, 0.55)} tex="\text{corner}=\dfrac{900^\circ}{7}" size={52} />
      <Eq y={345} start={at(scene, 1, 0.1)} tex={`1\\text{ slice}=\\dfrac{180^\\circ}{7}`} size={52} color={GRN} />
      <Eq y={490} start={at(scene, 1, 0.6)} tex="\text{corner}=5\text{ slices}" size={52} />
      <Eq y={575} start={at(scene, 2, 0.5)} tex="\text{triangle}=7\text{ slices}" size={52} color={VIO} />
      <Eq y={660} start={at(scene, 3, 0.35)} tex="7-5=2\;\to\;1+1" size={52} color={GRN} />
      <Eq y={745} start={at(scene, 5, 0.35)} tex="\text{each side}=1\text{ slice}" size={52} />
    </>
  );
};

// ---- Solution 1b: the cut CG
const SolCut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cg = ease(f, at(scene, 0, 0.12), 24);
  const pOn = ease(f, at(scene, 0, 0.6), 10);
  const phase1 = ease(f, at(scene, 1, 0), 12) * (1 - ease(f, at(scene, 5, 0), 12));
  const phase2 = ease(f, at(scene, 5, 0), 14);
  const hiDEF = ease(f, at(scene, 1, 0.45), 12) * (1 - ease(f, at(scene, 2, 0), 10));
  const hiAB = ease(f, at(scene, 2, 0.45), 12) * (1 - ease(f, at(scene, 3, 0), 10));
  const a3 = ease(f, at(scene, 1, 0.45), 14) * (1 - ease(f, at(scene, 5, 0), 10));
  const g2 = ease(f, at(scene, 2, 0.45), 14) * (1 - ease(f, at(scene, 5, 0), 10));
  const p2 = ease(f, at(scene, 3, 0.25), 14) * (1 - ease(f, at(scene, 5, 0), 10));
  const tk1 = ease(f, at(scene, 4, 0.3), 12) * (1 - ease(f, at(scene, 5, 0), 10));
  const d2 = ease(f, at(scene, 5, 0.25), 14);
  const c3 = ease(f, at(scene, 5, 0.5), 14);
  const pp2 = ease(f, at(scene, 5, 0.75), 14);
  const tk2 = ease(f, at(scene, 6, 0.4), 12);
  const hiBack = (o: number, ids: number[], col: string) => ids.map((i) => <Seg key={i} a={side(i)[0]} b={side(i)[1]} color={col} w={15} o={0.9 * o} />);
  return (
    <>
      <Stage>
        <Hept
          over={
            <>
              <Tri pts={[A, G, P]} color={AMB} o={0.22 * phase1} />
              <Tri pts={[Cc, P, D]} color={BLU} o={0.2 * phase2} />
              <Seg a={A} b={D} color={GRN} w={8} />
              <Seg a={Cc} b={G} color={BLU} w={9} p={cg} />
              {hiBack(hiDEF, [3, 4, 5], AMB)}
              {hiBack(hiAB, [0, 1], BLU)}
              <Dot p={P} color={C.ink} o={pOn} />
              <Lbl p={[P[0] + 34, P[1] + 38]} text="P" o={pOn} color={C.ink} />
              {/* triangle A G P */}
              <Arc v={A} p={D} q={G} r={74} color={AMB} o={a3} label="3" lr={116} w={8} />
              <Arc v={G} p={A} q={Cc} r={74} color={BLU} o={g2} label="2" lr={120} w={8} />
              <Arc v={P} p={A} q={G} r={46} color={BLU} o={p2} w={8} label="2" lr={80} />
              <Arc v={P} p={A} q={G} r={62} color={BLU} o={p2} w={5} />
              <Arc v={G} p={A} q={Cc} r={56} color={BLU} o={p2} w={5} />
              <Ticks p={A} q={P} color={AMB} o={tk1} />
              <Ticks p={A} q={G} color={AMB} o={tk1} />
              <Lbl p={[mid(A, P)[0] - 38, mid(A, P)[1] - 6]} text="s" color="#e08a00" size={52} o={tk1} />
              <Lbl p={midLabel(6)} text="s" color="#e08a00" size={52} o={tk1} />
              {/* triangle C P D */}
              <Arc v={D} p={A} q={Cc} r={74} color={BLU} o={d2} label="2" lr={116} w={8} />
              <Arc v={Cc} p={G} q={D} r={74} color={AMB} o={c3} label="3" lr={120} w={8} />
              <Arc v={P} p={Cc} q={D} r={46} color={BLU} o={pp2} w={8} label="2" lr={80} />
              <Ticks p={Cc} q={P} color={AMB} o={tk2} />
              <Ticks p={Cc} q={D} color={AMB} o={tk2} />
              <Lbl p={[mid(Cc, D)[0] - 40, mid(Cc, D)[1] + 22]} text="s" color="#e08a00" size={52} o={tk2} />
            </>
          }
        />
      </Stage>
      <Eq y={130} start={at(scene, 1, 0.05)} tex="\text{triangle }AGP" size={52} color={C.muted} until={at(scene, 5, 0)} />
      <Eq y={225} start={at(scene, 1, 0.5)} tex="\angle A=3\text{ slices}" size={52} color={'#c98200'} until={at(scene, 5, 0)} />
      <Eq y={320} start={at(scene, 2, 0.5)} tex="\angle G=2\text{ slices}" size={52} color={BLU} until={at(scene, 5, 0)} />
      <Eq y={415} start={at(scene, 3, 0.3)} tex="\angle P=7-5=2" size={52} color={BLU} until={at(scene, 5, 0)} />
      <Eq y={510} start={at(scene, 4, 0.3)} tex={`AP=AG=${S}`} size={60} until={at(scene, 5, 0)} />
      <Eq y={130} start={at(scene, 5, 0.1)} tex="\text{triangle }CPD" size={52} color={C.muted} />
      <Eq y={225} start={at(scene, 5, 0.3)} tex="\angle D=2" size={52} color={BLU} />
      <Eq y={320} start={at(scene, 5, 0.55)} tex="\angle C=3" size={52} color={'#c98200'} />
      <Eq y={415} start={at(scene, 5, 0.8)} tex="\angle P=2" size={52} color={BLU} />
      <Eq y={510} start={at(scene, 6, 0.4)} tex={`CP=CD=${S}`} size={60} />
    </>
  );
};

// ---- Solution 1c: similar triangles
const LEG = 220;
const HX = LEG * Math.sin((3 * Math.PI) / 7 / 2);
const HY = LEG * Math.cos((3 * Math.PI) / 7 / 2);
const KS = 0.555; // s / x, only used to size the small copy (never spoken)
const BIG: Pt = [1190, 130];
const SMALL: Pt = [1620, 130];
const triPts = '0,0 ' + `${-HX},${HY} ${HX},${HY}`;

const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; o: number }> = ({ x1, x2, y, color, o }) =>
  o <= 0 ? null : <path d={`M ${x1} ${y - 14} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 14}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const SolSimilar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = ease(f, at(scene, 5, 0.05), 14); // from "walk along AD": only AD matters
  const cpd = ease(f, at(scene, 0, 0.1), 16) * (1 - ease(f, at(scene, 1, 0.05), 12));
  const cpdTri = ease(f, at(scene, 0, 0.1), 16) * (1 - 0.7 * ease(f, at(scene, 1, 0.05), 12)) * (1 - l5);
  const ace = ease(f, at(scene, 1, 0.1), 20) * (1 - l5);
  const CE = ease(f, at(scene, 1, 0.2), 24) * (1 - l5);
  const aeY = ease(f, at(scene, 2, 0.1), 14) * (1 - l5);
  const bigO = ease(f, at(scene, 1, 0.15), 14);
  const smallO = ease(f, at(scene, 0, 0.2), 14);
  const slide = ease(f, at(scene, 3, 0.1), 22) * (1 - ease(f, at(scene, 3, 0.55), 22));
  const k = KS + (1 - KS) * slide;
  const tx = SMALL[0] + (BIG[0] - SMALL[0]) * slide;
  const settled = 1 - ease(f, at(scene, 3, 0.05), 5) * (1 - ease(f, at(scene, 3, 0.55) + 22, 5));
  const bar = ease(f, at(scene, 5, 0.15), 14) * (1 - ease(f, at(scene, 6, 0.45), 12));
  const BX = 1010;
  const BW = 560;
  const bY = 650;
  const split = BX + BW * 0.445; // s / y (never spoken)
  const ansAt = at(scene, 8, 0.93);
  const tri = 1 - ease(f, ansAt - 14, 12);
  return (
    <>
      <Stage>
        <Hept
          over={
            <>
              <Tri pts={[Cc, P, D]} color={BLU} o={0.28 * cpdTri} />
              <Tri pts={[A, Cc, E]} color={VIO} o={0.2 * ace} />
              <Seg a={A} b={D} color={GRN} w={7} o={0.5 * (1 - l5)} />
              <Seg a={Cc} b={G} color={BLU} w={8} o={0.8 * (1 - l5)} />
              <Seg a={Cc} b={E} color={VIO} w={9} p={CE} />
              <Seg a={A} b={Cc} color={VIO} w={9} o={ace} />
              <Seg a={A} b={E} color={GRN} w={9} o={aeY} />
              <Seg a={Cc} b={P} color={AMB} w={10} o={cpd} />
              <Seg a={Cc} b={D} color={AMB} w={10} o={cpd} />
              <Seg a={P} b={D} color={C.ink} w={10} o={cpd} dash="2 14" />
              <Arc v={Cc} p={G} q={D} r={70} color={C.ink} o={cpd} label="3" lr={112} w={8} />
              <Arc v={Cc} p={A} q={E} r={92} color={VIO} o={ace} w={8} label="3" lr={132} />
              {/* AD split into AP (side s) and PD */}
              <Seg a={A} b={P} color={AMB} w={13} o={l5} />
              <Seg a={P} b={D} color={BLU} w={13} o={l5} />
              <Dot p={P} color={C.ink} />
              <Lbl p={[P[0] + 34, P[1] + 38]} text="P" />
              <Lbl p={[mid(Cc, P)[0] + 6, mid(Cc, P)[1] - 42]} text="s" color="#e08a00" size={50} o={cpd} />
              <Lbl p={[mid(Cc, D)[0] - 40, mid(Cc, D)[1] + 22]} text="s" color="#e08a00" size={50} o={cpd} />
              <Lbl p={[mid(A, Cc)[0] - 12, mid(A, Cc)[1] - 40]} text="x" color={VIO} size={56} o={ace} />
              <Lbl p={[mid(Cc, E)[0] + 8, mid(Cc, E)[1] + 40]} text="x" color={VIO} size={56} o={ace} />
              <Lbl p={[mid(A, E)[0] + 40, mid(A, E)[1] - 20]} text="y" color={GRN} size={56} o={aeY} />
            </>
          }
        />
        {/* big triangle ACE (standalone copy, right panel) */}
        <g opacity={bigO * tri}>
          <g transform={`translate(${BIG[0]} ${BIG[1]})`}>
            <polygon points={triPts} fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
          </g>
          <Arc v={BIG} p={[BIG[0] - HX, BIG[1] + HY]} q={[BIG[0] + HX, BIG[1] + HY]} r={64} color={C.ink} w={6} label="3" lr={104} lsize={46} />
          <Lbl p={[BIG[0] - HX / 2 - 36, BIG[1] + HY / 2]} text="x" color={VIO} size={52} />
          <Lbl p={[BIG[0] + HX / 2 + 36, BIG[1] + HY / 2]} text="x" color={VIO} size={52} />
          <Lbl p={[BIG[0], BIG[1] + HY + 40]} text="y" color={GRN} size={52} o={ease(f, at(scene, 2, 0.1), 14)} />
        </g>
        {/* small copy of CPD */}
        <g opacity={smallO * tri}>
          <g transform={`translate(${tx} ${SMALL[1]}) scale(${k})`}>
            <polygon points={triPts} fill={BLU} fillOpacity={0.16} stroke={BLU} strokeWidth={7 / k} strokeLinejoin="round" strokeDasharray={slide > 0.02 ? `${10 / k} ${8 / k}` : undefined} />
          </g>
          <Arc v={SMALL} p={[SMALL[0] - HX * KS, SMALL[1] + HY * KS]} q={[SMALL[0] + HX * KS, SMALL[1] + HY * KS]} r={40} color={C.ink} w={6} label="3" lr={62} lsize={46} o={settled} />
          <Lbl p={[SMALL[0] - HX * KS / 2 - 32, SMALL[1] + HY * KS / 2]} text="s" color="#e08a00" size={52} o={settled} />
          <Lbl p={[SMALL[0] + HX * KS / 2 + 32, SMALL[1] + HY * KS / 2]} text="s" color="#e08a00" size={52} o={settled} />
          <Lbl p={[SMALL[0], SMALL[1] + HY * KS + 38]} text="PD" color={C.ink} size={50} o={settled} />
        </g>
        {/* AD split into AP and PD */}
        <g opacity={bar}>
          <rect x={BX} y={bY} width={split - BX} height={44} rx={10} fill={AMB} />
          <rect x={split} y={bY} width={BX + BW - split} height={44} rx={10} fill={BLU} />
        </g>
        <Brace x1={BX} x2={BX + BW} y={bY + 84} color={GRN} o={bar} />
      </Stage>
      {bar > 0 && (
        <div style={{ opacity: bar }}>
          <div style={{ position: 'absolute', left: BX, top: bY - 70, whiteSpace: 'nowrap', fontSize: 46, fontWeight: 800, color: '#c98200' }}>AP = <Tex tex={S} size={52} /></div>
          <div style={{ position: 'absolute', left: split + 20, top: bY - 122, whiteSpace: 'nowrap', fontSize: 46, fontWeight: 800, color: BLU }}>PD = <Tex tex={`\\dfrac{${S}${Y}}{${X}}`} size={48} /></div>
          <div style={{ position: 'absolute', left: BX + BW / 2 - 150, top: bY + 92, width: 300, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 46, fontWeight: 800, color: GRN }}>AD = <Tex tex={Y} size={52} /></div>
        </div>
      )}
      <Eq y={385} start={at(scene, 3, 0.7)} tex={`\\dfrac{PD}{${S}}=\\dfrac{${Y}}{${X}}`} size={54} />
      <Eq x={1470} y={385} start={at(scene, 4, 0.4)} tex={`PD=\\dfrac{${S}${Y}}{${X}}`} size={54} />
      <Eq y={545} start={at(scene, 6, 0.45)} tex={`${S}+\\dfrac{${S}${Y}}{${X}}=${Y}`} size={58} />
      <Eq y={715} start={at(scene, 7, 0.55)} tex={`\\dfrac{${S}}{${Y}}+\\dfrac{${S}}{${X}}=1`} size={62} color={C.green} />
      <Answer x={1730} y={700} value="E: 1" start={ansAt} chime={CHIME} />
    </>
  );
};

// ---- Solution 2: Ptolemy
const GO: Pt = [610, 440];
const GR = 280;
const gp = (deg: number): Pt => [GO[0] + GR * Math.cos((deg * Math.PI) / 180), GO[1] + GR * Math.sin((deg * Math.PI) / 180)];
const [Q1, Q2, Q3, Q4] = [gp(205), gp(300), gp(20), gp(120)];
const PINK = '#e8467c';
const TEAL = '#19a7c8';

const Chip: React.FC<{ color: string }> = ({ color }) => <span style={{ display: 'inline-block', width: 68, height: 24, borderRadius: 12, background: color, verticalAlign: 'middle' }} />;
const Op: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontSize: 52, fontWeight: 900, color: C.ink, margin: '0 9px', verticalAlign: 'middle' }}>{children}</span>;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gen = ease(f, at(scene, 1, 0), 14) * (1 - ease(f, at(scene, 3, 0), 12));
  const diag = ease(f, at(scene, 1, 0.35), 18);
  const pairs = ease(f, at(scene, 2, 0.1), 18);
  const hep = ease(f, at(scene, 3, 0), 14);
  const quad = ease(f, at(scene, 3, 0.35), 20);
  const lab = ease(f, at(scene, 4, 0.1), 14);
  const dg = ease(f, at(scene, 5, 0.1), 20);
  const f1 = ease(f, at(scene, 1, 0.3), 14);
  const f2 = ease(f, at(scene, 2, 0.15), 14);
  const circ = ease(f, at(scene, 3, 0.05), 30);
  const ads = [A, Cc, D, E];
  return (
    <>
      <Stage>
        {/* generic cyclic quadrilateral */}
        <g opacity={gen}>
          <circle cx={GO[0]} cy={GO[1]} r={GR} fill="none" stroke={BLU} strokeWidth={5} opacity={0.5} />
          <polygon points={[Q1, Q2, Q3, Q4].map((p) => p.join(',')).join(' ')} fill={C.card} fillOpacity={0.9} />
          <Seg a={Q1} b={Q2} color={AMB} w={11} o={pairs} />
          <Seg a={Q3} b={Q4} color={AMB} w={11} o={pairs} />
          <Seg a={Q2} b={Q3} color={BLU} w={11} o={pairs} />
          <Seg a={Q4} b={Q1} color={BLU} w={11} o={pairs} />
          <Seg a={Q1} b={Q3} color={PINK} w={11} p={diag} />
          <Seg a={Q2} b={Q4} color={TEAL} w={11} p={diag} />
          {[Q1, Q2, Q3, Q4].map((p, i) => <Dot key={i} p={p} color={C.ink} r={11} />)}
        </g>
        {/* the heptagon again: quadrilateral ACDE */}
        <Hept opacity={hep} letters={ease(f, at(scene, 3, 0.3), 10)}
          over={
            <>
              {circ > 0 && <circle cx={O[0]} cy={O[1]} r={RAD} fill="none" stroke={BLU} strokeWidth={5} opacity={0.6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${O[0]} ${O[1]})`} />}
              <Tri pts={ads} color={VIO} o={0.14 * quad} />
              <polygon points={ads.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={11} strokeLinejoin="round" opacity={quad} />
              <Seg a={A} b={Cc} color={VIO} w={11} o={quad} />
              <Seg a={Cc} b={D} color={AMB} w={11} o={quad} />
              <Seg a={D} b={E} color={AMB} w={11} o={quad} />
              <Seg a={E} b={A} color={GRN} w={11} o={quad} />
              <Seg a={A} b={D} color={GRN} w={8} p={dg} dash="22 12" />
              <Seg a={Cc} b={E} color={VIO} w={8} p={dg} dash="22 12" />
              <Lbl p={outward(mid(A, Cc), O, 34)} text="x" color={VIO} size={56} o={lab} />
              <Lbl p={outward(mid(Cc, D), O, 34)} text="s" color="#e08a00" size={56} o={lab} />
              <Lbl p={outward(mid(D, E), O, 34)} text="s" color="#e08a00" size={56} o={lab} />
              <Lbl p={[mid(E, A)[0] + 40, mid(E, A)[1] + 70]} text="y" color={GRN} size={56} o={lab} />
              <Lbl p={[mid(A, D)[0] - 38, mid(A, D)[1] - 30]} text="y" color={GRN} size={56} o={dg} />
              <Lbl p={[mid(Cc, E)[0] - 6, mid(Cc, E)[1] + 40]} text="x" color={VIO} size={56} o={dg} />
            </>
          }
        />
      </Stage>
      <Text x={1010} y={120} w={850} size={66} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.1))}>Ptolemy&apos;s theorem</Text>
      <div style={{ position: 'absolute', left: 1060, top: 230, whiteSpace: 'nowrap', opacity: f1 }}>
        <Chip color={PINK} /><Op>×</Op><Chip color={TEAL} />
        <span style={{ opacity: f2 }}>
          <Op>=</Op><Chip color={AMB} /><Op>×</Op><Chip color={AMB} /><Op>+</Op><Chip color={BLU} /><Op>×</Op><Chip color={BLU} />
        </span>
      </div>
      <Eq y={370} start={at(scene, 6, 0.55)} tex={`${Y}\\cdot${X}=${X}\\cdot${S}+${S}\\cdot${Y}`} size={58} />
      <Eq y={460} start={at(scene, 7, 0.45)} tex={`1=\\dfrac{${S}}{${Y}}+\\dfrac{${S}}{${X}}`} size={62} color={C.green} />
      <Check x={1060} y={605} start={at(scene, 7, 0.8)}>The same answer: 1</Check>
      <Card x={1000} y={690} w={870} start={at(scene, 8, 0.45)} border={C.violet} style={{ fontSize: 38, padding: '14px 30px' }}>
        Pick it when four corners on a circle hold all your lengths.
      </Card>
    </>
  );
};

// ---- Traps
const TrapCard: React.FC<{ i: number; start: number; frac: string; why: React.ReactNode; good?: boolean }> = ({ i, start, frac, why, good }) => {
  const f = useCurrentFrame();
  const col = good ? C.green : C.red;
  return (
    <div style={{ position: 'absolute', left: 1000, top: 240 + i * 108, width: 880, height: 92, boxSizing: 'border-box', background: C.card, border: `5px solid ${col}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: C.muted, width: 40 }}>{'ABCDE'[i]}</div>
      <div style={{ width: 100, fontSize: 52, fontWeight: 900 }}>{frac}</div>
      <div style={{ fontSize: 40, fontWeight: 700, flex: 1, whiteSpace: 'nowrap' }}>{why}</div>
      <div style={{ fontSize: 54, fontWeight: 900, color: col }}>{good ? '✓' : '✗'}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const walk2 = ease(f, at(scene, 0, 0.35), 24) * (1 - ease(f, at(scene, 2, 0), 12));
  const walk3 = ease(f, at(scene, 2, 0.15), 28) * (1 - ease(f, at(scene, 4, 0), 14));
  const acHi = ease(f, at(scene, 0, 0.1), 10) * (1 - ease(f, at(scene, 2, 0), 12));
  const adHi = ease(f, at(scene, 2, 0.05), 10) * (1 - ease(f, at(scene, 4, 0), 14));
  const early = 1 - ease(f, at(scene, 4, 0), 14);
  return (
    <>
      <Stage>
        <Hept
          over={
            <>
              <Seg a={A} b={Cc} color={VIO} w={11} o={acHi} />
              <Seg a={A} b={B} color={C.red} w={9} dash="4 20" p={Math.min(1, walk2 * 2)} o={early} />
              <Seg a={B} b={Cc} color={C.red} w={9} dash="4 20" p={Math.max(0, walk2 * 2 - 1)} o={early} />
              <Seg a={A} b={D} color={GRN} w={11} o={adHi} />
              <Seg a={A} b={B} color={C.red} w={9} dash="4 20" p={Math.min(1, walk3 * 3)} />
              <Seg a={B} b={Cc} color={C.red} w={9} dash="4 20" p={Math.max(0, Math.min(1, walk3 * 3 - 1))} />
              <Seg a={Cc} b={D} color={C.red} w={9} dash="4 20" p={Math.max(0, walk3 * 3 - 2)} />
              <Seg a={A} b={Cc} color={VIO} w={9} o={0.5 * ease(f, at(scene, 2, 0), 10) * early} />
            </>
          }
        />
      </Stage>
      <Eq y={130} start={at(scene, 1, 0.55)} tex={`\\dfrac{${S}}{${X}}>\\dfrac12`} size={56} until={at(scene, 4, 0)} />
      <Eq y={290} start={at(scene, 2, 0.6)} tex={`\\dfrac{${S}}{${Y}}>\\dfrac13`} size={56} until={at(scene, 4, 0)} />
      <Eq y={450} start={at(scene, 3, 0.45)} tex={`\\dfrac{${S}}{${X}}+\\dfrac{${S}}{${Y}}>\\dfrac12+\\dfrac13=\\dfrac56`} size={54} until={at(scene, 4, 0)} />
      <div style={{ position: 'absolute', left: 1000, top: 130, ...fadeUp(f, at(scene, 4, 0.1)), opacity: ease(f, at(scene, 4, 0.1), 14) }}>
        <div style={{ fontSize: 50, fontWeight: 900 }}>The answer must be more than 5/6</div>
      </div>
      <TrapCard i={0} start={at(scene, 5, 0.35)} frac="1/3" why="AD = 3s: s/y alone" />
      <TrapCard i={1} start={at(scene, 4, 0.35)} frac="1/2" why="AC = 2s: one fraction" />
      <TrapCard i={2} start={at(scene, 6, 0.3)} frac="2/3" why="= 8/12, less than 10/12" />
      <TrapCard i={3} start={at(scene, 6, 0.55)} frac="3/4" why="= 9/12, less than 10/12" />
      <TrapCard i={4} start={at(scene, 7, 0.25)} frac="1" good why="more than 5/6" />
    </>
  );
};

// ---- Variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = ease(f, at(scene, 0, 0.45), 14);
  return (
    <>
      <Stage>
        <Hept
          over={
            <>
              {PT.map((_, i) => {
                const [p, q] = side(i);
                return <Ticks key={i} p={p} q={q} color={AMB} o={0.9} />;
              })}
              {PT.map((_, i) => <Lbl key={i} p={midLabel(i)} text="2" color="#e08a00" size={54} o={two} />)}
              <Seg a={A} b={Cc} color={VIO} w={9} o={ease(f, at(scene, 1, 0.4), 12)} />
              <Seg a={A} b={D} color={GRN} w={9} o={ease(f, at(scene, 1, 0.6), 12)} />
            </>
          }
        />
      </Stage>
      <Text x={1010} y={190} w={850} size={56} weight={800} style={fadeUp(f, at(scene, 0, 0.3))}>Every side is <Tex tex="2" size={60} /></Text>
      <div style={{ position: 'absolute', left: 1010, top: 340, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '18px 40px', background: C.card, boxShadow: '0 8px 30px rgba(123,97,255,0.16)', ...fadeUp(f, at(scene, 1, 0.3)) }}>
        <Tex tex="AC^2-2\cdot AD=\;?" size={72} />
      </div>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const quad = ease(f, at(scene, 0, 0.35), 18);
  const diag = ease(f, at(scene, 1, 0.1), 18);
  const sides = ease(f, at(scene, 2, 0.1), 14);
  const abcd = [A, B, Cc, D];
  const ansAt = at(scene, 4, 0.92);
  return (
    <>
      <Stage>
        <Hept
          over={
            <>
              {circleFaint()}
              <Tri pts={abcd} color={VIO} o={0.14 * quad} />
              <polygon points={abcd.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={11} strokeLinejoin="round" opacity={quad} />
              <Seg a={A} b={Cc} color={VIO} w={10} p={diag} />
              <Seg a={B} b={D} color={VIO} w={10} p={diag} dash="22 12" />
              <Lbl p={[mid(A, Cc)[0] + 40, mid(A, Cc)[1] - 10]} text="AC" color={VIO} size={48} o={diag} />
              <Lbl p={[mid(B, D)[0] + 56, mid(B, D)[1] + 40]} text="BD" color={VIO} size={48} o={diag} />
              <Lbl p={midLabel(0)} text="2" color="#e08a00" size={54} o={sides} />
              <Lbl p={midLabel(1)} text="2" color="#e08a00" size={54} o={sides} />
              <Lbl p={midLabel(2)} text="2" color="#e08a00" size={54} o={sides} />
              <Lbl p={[mid(A, D)[0] + 56, mid(A, D)[1] - 6]} text="AD" color={GRN} size={48} o={ease(f, at(scene, 2, 0.55), 12)} />
            </>
          }
        />
      </Stage>
      <Eq y={140} start={at(scene, 1, 0.5)} tex="AC\cdot BD=AC^2" size={56} color={VIO} />
      <Eq y={245} start={at(scene, 2, 0.35)} tex="AB\cdot CD=2\cdot2" size={52} />
      <Eq y={335} start={at(scene, 2, 0.7)} tex="BC\cdot DA=2\cdot AD" size={52} />
      <Eq y={450} start={at(scene, 3, 0.5)} tex="AC^2=4+2\cdot AD" size={58} />
      <Eq y={570} start={at(scene, 4, 0.55)} tex="AC^2-2\cdot AD=4" size={62} color={C.green} />
      <Answer x={1770} y={720} value="4" start={ansAt} chime={CHIME} />
    </>
  );
};
const circleFaint = () => <circle cx={O[0]} cy={O[1]} r={RAD} fill="none" stroke={BLU} strokeWidth={4} opacity={0.4} />;

// ---- Recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fan = ease(f, at(scene, 0, 0.25), 24);
  const fanCols = [VIO, GRN, AMB, BLU, C.red];
  const wedges = [B, Cc, D, E, F, G];
  const iso: Pt = [1200, 500];
  const sim: Pt = [1630, 500];
  return (
    <>
      <Stage>
        <Hept
          over={
            <>
              {wedges.slice(0, 5).map((w, i) => (
                <Arc key={i} v={A} p={w} q={wedges[i + 1]} r={170} color={fanCols[i]} o={fan} fill={0.28} w={4} label={String(i + 1)} lr={118} lsize={44} />
              ))}
              {[Cc, D, E, F].map((p, i) => <Seg key={i} a={A} b={p} color={C.muted} w={4} o={0.8 * fan} dash="2 12" />)}
            </>
          }
        />
        {/* isosceles icon */}
        <g opacity={ease(f, at(scene, 1, 0.1), 14)}>
          <polygon points={`${iso[0]},${iso[1] - 110} ${iso[0] - 100},${iso[1] + 90} ${iso[0] + 100},${iso[1] + 90}`} fill={AMB} fillOpacity={0.18} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Arc v={[iso[0] - 100, iso[1] + 90]} p={[iso[0] + 100, iso[1] + 90]} q={[iso[0], iso[1] - 110]} r={44} color={BLU} w={7} />
          <Arc v={[iso[0] + 100, iso[1] + 90]} p={[iso[0] - 100, iso[1] + 90]} q={[iso[0], iso[1] - 110]} r={44} color={BLU} w={7} />
          <Ticks p={[iso[0], iso[1] - 110]} q={[iso[0] - 100, iso[1] + 90]} color={AMB} />
          <Ticks p={[iso[0], iso[1] - 110]} q={[iso[0] + 100, iso[1] + 90]} color={AMB} />
        </g>
        {/* similar pair icon */}
        <g opacity={ease(f, at(scene, 1, 0.55), 14)}>
          <polygon points={`${sim[0] - 120},${sim[1] + 90} ${sim[0] + 20},${sim[1] + 90} ${sim[0] - 120},${sim[1] - 20}`} fill={VIO} fillOpacity={0.18} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <polygon points={`${sim[0] + 40},${sim[1] + 90} ${sim[0] + 180},${sim[1] + 90} ${sim[0] + 40},${sim[1] - 130}`} fill={GRN} fillOpacity={0.18} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" transform={`translate(0 0)`} />
          <Arc v={[sim[0] + 20, sim[1] + 90]} p={[sim[0] - 120, sim[1] + 90]} q={[sim[0] - 120, sim[1] - 20]} r={34} color={BLU} w={6} />
          <Arc v={[sim[0] + 180, sim[1] + 90]} p={[sim[0] + 40, sim[1] + 90]} q={[sim[0] + 40, sim[1] - 130]} r={46} color={BLU} w={6} />
        </g>
      </Stage>
      <Card x={1000} y={140} w={880} start={at(scene, 0, 0.1)} border={C.primary} style={{ fontSize: 46, fontWeight: 800 }}>
        Measure angles in <span style={{ color: C.primary }}>slices</span>, then hunt for equal angles.
      </Card>
      <Text x={1000} y={680} w={430} size={42} weight={800} align="center" style={fadeUp(f, at(scene, 1, 0.2))}>2 equal angles →<br />isosceles</Text>
      <Text x={1450} y={680} w={430} size={42} weight={800} align="center" style={fadeUp(f, at(scene, 1, 0.6))}>matching angles →<br />similar</Text>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slices': SolSlices,
  'sol1-cut': SolCut,
  'sol1-similar': SolSimilar,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap, no answer, no choices.
const TM = (p: Pt): Pt => [p[0] * 2.5 + 72, p[1] * 2.5 + 50];
export const Thumb: React.FC = () => {
  const T = BANK.map(TM);
  const lp = T.map((p, i) => {
    const o: Pt = [T.reduce((s, q) => s + q[0], 0) / 7, T.reduce((s, q) => s + q[1], 0) / 7];
    return i === 0 ? ([p[0] + 50, p[1] - 8] as Pt) : outward(p, o, 44);
  });
  const poly = T.map((p) => p.join(',')).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: C.red }}>Two Sides</span>, <span key="b" style={{ color: C.red }}>Long?</span>]}>
      <svg viewBox="0 0 660 680" style={{ width: '100%', height: '100%' }}>
        <polygon points={poly} fill={C.card} />
        <line x1={T[0][0]} y1={T[0][1]} x2={T[3][0]} y2={T[3][1]} stroke={GRN} strokeWidth={8} opacity={0.35} strokeLinecap="round" />
        <line x1={T[0][0]} y1={T[0][1]} x2={T[2][0]} y2={T[2][1]} stroke={VIO} strokeWidth={34} opacity={0.28} strokeLinecap="round" />
        <polygon points={poly} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <line x1={T[0][0]} y1={T[0][1]} x2={T[2][0]} y2={T[2][1]} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
        <polyline points={`${T[0].join(',')} ${T[1].join(',')} ${T[2].join(',')}`} fill="none" stroke={C.red} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 24" />
        {[0, 1, 2].map((i) => <Lbl key={i} p={lp[i]} text={NAMES[i]} size={58} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
