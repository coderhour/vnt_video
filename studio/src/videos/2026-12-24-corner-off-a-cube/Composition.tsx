import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-corner-off-a-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (same numbers as verify.py): O at the origin, z up ----------
type V3 = [number, number, number];
type Aff = { o: Pt; ex: Pt; ey: Pt; ez: Pt };
const VA: Aff = { o: [150, 760], ex: [66, 0], ey: [36, -17], ez: [0, -66] }; // cube 6; PQ, QR, RP draw at clearly different lengths
const VD: Aff = { o: [150, 760], ex: [40, 0], ey: [22, -10.3], ez: [0, -40] }; // cube 10
const mk = (a: Aff) => (p: V3): Pt => [a.o[0] + p[0] * a.ex[0] + p[1] * a.ey[0] + p[2] * a.ez[0], a.o[1] + p[0] * a.ex[1] + p[1] * a.ey[1] + p[2] * a.ez[1]];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const O3: V3 = [0, 0, 0];
const P3: V3 = [6, 0, 0];
const Q3: V3 = [0, 6, 0];
const R3: V3 = [0, 0, 6];
const M3: V3 = [3, 3, 0];
const P4: V3 = [4, 0, 0];
const Q4: V3 = [0, 4, 0];
const R4: V3 = [0, 0, 4];
const TRI: V3[] = [P3, Q3, R3];
const TRI4: V3[] = [P4, Q4, R4];

const GREEN_FILL = 'rgba(12, 194, 129, 0.35)';
const EDGE = '#9aa3b5';

// ---------- figure primitives (SVG, inside <Stage>) ----------
const Ctx = createContext<(p: V3) => Pt>(mk(VA));
const Fig: React.FC<{ aff?: Aff; children: React.ReactNode }> = ({ aff = VA, children }) => <Ctx.Provider value={mk(aff)}>{children}</Ctx.Provider>;
const pts = (a: Pt[]) => a.map((p) => `${p[0]},${p[1]}`).join(' ');

const Poly3: React.FC<{ p: V3[]; fill?: string; stroke?: string; w?: number; op?: number }> = ({ p, fill = 'none', stroke = 'none', w = 5, op = 1 }) => {
  const pr = useContext(Ctx);
  if (op <= 0) return null;
  return <polygon points={pts(p.map(pr))} fill={fill} stroke={stroke} strokeWidth={w} opacity={op} strokeLinejoin="round" />;
};

const Seg3: React.FC<{ a: V3; b: V3; color?: string; w?: number; dash?: string; p?: number; op?: number; cap?: 'round' | 'butt' }> = ({ a, b, color = C.ink, w = 5, dash, p = 1, op = 1, cap = 'round' }) => {
  const pr = useContext(Ctx);
  if (p <= 0 || op <= 0) return null;
  const A = pr(a);
  const B = pr(b);
  return <line x1={A[0]} y1={A[1]} x2={lerp(A[0], B[0], p)} y2={lerp(A[1], B[1], p)} stroke={color} strokeWidth={w} strokeLinecap={cap} strokeDasharray={dash} opacity={op} />;
};

const Dot3: React.FC<{ p: V3; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 10, op = 1 }) => {
  const pr = useContext(Ctx);
  if (op <= 0) return null;
  const q = pr(p);
  return <circle cx={q[0]} cy={q[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} />;
};

const Lab3: React.FC<{ p: V3; dx?: number; dy?: number; text: string; color?: string; size?: number; op?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, dx = 0, dy = 0, text, color = C.ink, size = 48, op = 1, anchor = 'middle' }) => {
  const pr = useContext(Ctx);
  if (op <= 0) return null;
  const q = pr(p);
  return (
    <text x={q[0] + dx} y={q[1] + dy} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );
};

const Txt: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; op?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, color = C.ink, size = 48, op = 1, anchor = 'middle' }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

/** Cube wireframe; the three edges at (0,n,0) are hidden (dashed). */
const Cube: React.FC<{ n?: number; op?: number }> = ({ n = 6, op = 1 }) => {
  const vs: V3[] = [];
  for (const x of [0, n]) for (const y of [0, n]) for (const z of [0, n]) vs.push([x, y, z]);
  const edges: [V3, V3][] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (vs[i].filter((c, t) => c !== vs[j][t]).length === 1) edges.push([vs[i], vs[j]]);
  const hidden = (p: V3) => p[0] === 0 && p[1] === n && p[2] === 0;
  return (
    <g>
      {edges.map(([a, b], i) => <Seg3 key={i} a={a} b={b} color={EDGE} w={4} op={op} dash={hidden(a) || hidden(b) ? '14 10' : undefined} cap="butt" />)}
    </g>
  );
};

/** The three edges from O (violet); the one to Q runs along the hidden back edge, so it is dashed. */
const Edges: React.FC<{ to: [V3, V3, V3]; p?: [number, number, number]; w?: [number, number, number] }> = ({ to, p = [1, 1, 1], w = [8, 8, 8] }) => (
  <g>
    <Seg3 a={O3} b={to[0]} color={C.violet} w={w[0]} p={p[0]} />
    <Seg3 a={O3} b={to[1]} color={C.violet} w={w[1]} p={p[1]} dash="16 10" cap="butt" />
    <Seg3 a={O3} b={to[2]} color={C.violet} w={w[2]} p={p[2]} />
  </g>
);

/** Tick across a 3D segment. */
const Marks: React.FC<{ a: V3; b: V3; t?: number; n?: number; color?: string; op?: number }> = ({ a, b, t = 0.5, n = 1, color = C.ink, op = 1 }) => {
  const pr = useContext(Ctx);
  if (op <= 0) return null;
  const A = pr(a);
  const B = pr(b);
  return <Tick a={A} b={B} t={t} n={n} color={color} op={op} />;
};
const Tick: React.FC<{ a: Pt; b: Pt; t?: number; n?: number; color?: string; op?: number }> = ({ a, b, t = 0.5, n = 1, color = C.ink, op = 1 }) => {
  const d = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(d[0], d[1]);
  const u = [d[0] / len, d[1] / len];
  const nrm = [-u[1], u[0]];
  const c = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 14;
        const x = c[0] + u[0] * off;
        const y = c[1] + u[1] * off;
        return <line key={i} x1={x - nrm[0] * 14} y1={y - nrm[1] * 14} x2={x + nrm[0] * 14} y2={y + nrm[1] * 14} stroke={color} strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Right-angle mark at p between 3D unit directions a and b. */
const Right3: React.FC<{ p: V3; a: V3; b: V3; s?: number; op?: number }> = ({ p, a, b, s = 0.7, op = 1 }) => {
  const pr = useContext(Ctx);
  if (op <= 0) return null;
  const add = (x: V3, y: V3, k = 1): V3 => [x[0] + y[0] * k * s, x[1] + y[1] * k * s, x[2] + y[2] * k * s];
  const pa = pr(add(p, a));
  const pab = pr(add(add(p, a), b));
  const pb = pr(add(p, b));
  return <path d={`M ${pa[0]} ${pa[1]} L ${pab[0]} ${pab[1]} L ${pb[0]} ${pb[1]}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={op} strokeLinejoin="round" />;
};
/** Flat right-angle mark at corner c, along directions (sx, 0) and (0, sy). */
const FlatRight: React.FC<{ x: number; y: number; sx: number; sy: number; op?: number }> = ({ x, y, sx, sy, op = 1 }) => (
  <path d={`M ${x + 28 * sx} ${y} L ${x + 28 * sx} ${y + 28 * sy} L ${x} ${y + 28 * sy}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={op} />
);

// ---------- html helpers ----------
const Rw: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; box?: boolean; op?: number }> = ({ x, y, tex, start, size = 52, color = C.ink, box, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * op, ...(box ? { border: `6px solid ${C.green}`, borderRadius: 20, padding: '4px 24px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; op?: number }> = ({ x, y, start, color, children, size = 44, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0 || op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', opacity: op }}>
      {children}
    </div>
  );
};

const Snd: React.FC<{ at: number; src: string; volume?: number }> = ({ at: a, src, volume = 0.3 }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={70} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);

const win = (f: number, s: number, e: number) => ease(f, s, 12) * (1 - ease(f, e - 10, 10));

const CH_LET = ['A', 'B', 'C', 'D', 'E'];
const CH_TEX = ['9\\sqrt3', '18\\sqrt2', '18\\sqrt3', '36\\sqrt3', '72\\sqrt3'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 940, display: 'flex', flexWrap: 'wrap', gap: 22, ...fadeUp(f, start) }}>
      {CH_TEX.map((t, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: C.card, borderRadius: 22, padding: '10px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.violet, fontWeight: 900 }}>{CH_LET[i]}</span>
          <Tex tex={t} size={54} />
        </div>
      ))}
    </div>
  );
};

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; children: React.ReactNode }> = ({ x, y, w, size, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 2) }}>
      {children}
    </div>
  );
};

/** The standard labelled figure: cube 6, optional triangle fill, edges from O, labels. */
const Labels: React.FC<{ o?: number; pqr?: number; q4?: boolean }> = ({ o = 1, pqr = 1 }) => (
  <>
    <Lab3 p={O3} dx={-34} dy={16} text="O" op={o} />
    <Lab3 p={P3} dx={30} dy={26} text="P" op={pqr} />
    <Lab3 p={Q3} dx={0} dy={38} text="Q" op={pqr} />
    <Lab3 p={R3} dx={-34} dy={-8} text="R" op={pqr} />
  </>
);

// flat right triangle with legs u*n at (x, y) (right angle bottom-left): O, P right, Q up
const FlatRT: React.FC<{ x: number; y: number; u: number; n: number; label: string; op?: number; hyp?: number; ticks?: boolean }> = ({ x, y, u, n, label, op = 1, hyp = 1, ticks }) => (
  <g opacity={op}>
    <polygon points={`${x},${y} ${x + u * n},${y} ${x},${y - u * n}`} fill={GREEN_FILL} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <line x1={x + u * n} y1={y} x2={x} y2={y - u * n} stroke={C.primary} strokeWidth={10} strokeLinecap="round" opacity={hyp} />
    <FlatRight x={x} y={y} sx={1} sy={-1} />
    <Txt x={x + (u * n) / 2} y={y + 40} text={label} />
    <Txt x={x - 36} y={y - (u * n) / 2} text={label} />
    <Txt x={x - 24} y={y + 34} text="O" size={44} />
    <Txt x={x + u * n + 28} y={y + 34} text="P" size={44} />
    <Txt x={x - 28} y={y - u * n - 28} text="Q" size={44} />
    {ticks && (
      <>
        <Tick a={[x, y]} b={[x + u * n, y]} color={C.violet} />
      </>
    )}
  </g>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cut = ease(f, L(0, 0.35), 18);
  const q = pop(f, L(0, 0.55));
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Poly3 p={TRI} fill={GREEN_FILL} stroke={C.primary} w={7} op={cut} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 360, transform: `scale(${q})`, transformOrigin: 'left center' }}>
        <div style={{ background: C.primary, borderRadius: 40, padding: '14px 70px', color: '#fff', fontSize: 150, fontWeight: 900, boxShadow: '0 12px 36px rgba(12,194,129,0.35)' }}>area ?</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const six = ease(f, L(1, 0.7), 12);
  const oOn = ease(f, L(2, 0.1), 10);
  const eg = ease(f, L(2, 0.35), 24);
  const lab = ease(f, L(2, 0.6), 10);
  const tri = ease(f, L(3, 0.2), 18);
  const area = ease(f, L(3, 0.55), 12);
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Poly3 p={TRI} fill={GREEN_FILL} stroke={C.primary} w={6} op={tri} />
          <Edges to={[P3, Q3, R3]} p={[eg, eg, eg]} />
          <Dot3 p={O3} op={oOn} />
          <Labels o={oOn} pqr={lab} />
          <Lab3 p={[3, 0, 0]} dy={40} text="6" op={six} />
        </Fig>
        <Txt x={150} y={140} text="not to scale" size={36} color={C.muted} anchor="start" />
        <Txt x={660} y={560} text="area = ?" color={C.primary} op={area} />
      </Stage>
      <PromptCard x={940} y={120} w={940} size={44}>
        <span>Corner <b style={{ color: C.violet }}>O</b> of a cube with edge length <b style={{ color: C.primary }}>6</b> is joined by edges to three corners P, Q and R. What is the area of triangle PQR?</span>
      </PromptCard>
      <ChoiceRow x={940} y={560} start={L(4, 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pu = (i: number) => 1 + 0.9 * ease(f, L(0, 0.2 + 0.25 * i), 8) * (1 - ease(f, L(0, 0.2 + 0.25 * i) + 14, 10));
  const sides = ease(f, L(1, 0.15), 24);
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Edges to={[P3, Q3, R3]} w={[8 * pu(0), 8 * pu(1), 8 * pu(2)]} />
          <Seg3 a={P3} b={Q3} color={C.primary} w={9} p={sides} />
          <Seg3 a={Q3} b={R3} color={C.primary} w={9} p={ease(f, L(1, 0.3), 24)} />
          <Seg3 a={R3} b={P3} color={C.primary} w={9} p={ease(f, L(1, 0.45), 24)} />
          <Dot3 p={O3} />
          <Labels />
        </Fig>
      </Stage>
      <Tag x={940} y={160} start={L(0, 0.3)} color={C.violet}>3 edges from O</Tag>
      <Tag x={940} y={300} start={L(1, 0.5)} color={C.primary} size={50}>area of PQR = ?</Tag>
    </>
  );
};

const Pause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {variant ? (
          <Fig aff={VD}>
            <Cube n={10} />
            <Poly3 p={TRI4} fill={GREEN_FILL} stroke={C.primary} w={6} />
            <Edges to={[P4, Q4, R4]} />
            <Dot3 p={O3} />
            <Dot3 p={P4} color={C.primary} /><Dot3 p={Q4} color={C.primary} /><Dot3 p={R4} color={C.primary} />
            <Lab3 p={O3} dx={-34} dy={16} text="O" />
            <Lab3 p={P4} dx={26} dy={26} text="P" />
            <Lab3 p={Q4} dx={50} dy={-44} text="Q" />
            <Lab3 p={R4} dx={-34} dy={-8} text="R" />
          </Fig>
        ) : (
          <Fig>
            <Cube />
            <Poly3 p={TRI} fill={GREEN_FILL} stroke={C.primary} w={6} />
            <Edges to={[P3, Q3, R3]} />
            <Dot3 p={O3} />
            <Labels />
            <Lab3 p={[3, 0, 0]} dy={40} text="6" />
          </Fig>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 1050, top: 130, width: 780, fontSize: 44, fontWeight: 700, textAlign: 'center', lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {variant ? 'Cube edge 10. P, Q and R are 4 from O on the three edges. Area of triangle PQR?' : 'Cube edge 6. O joined to P, Q and R. Area of triangle PQR?'}
      </div>
      <Countdown scene={scene} seconds={5} x={1440} y={590} tick={TICK} />
    </>
  );
};

const BOTTOM: V3[] = [O3, P3, [6, 6, 0], Q3];
const FACE_X0: V3[] = [O3, Q3, [0, 6, 6], R3]; // x = 0 face: holds O, Q, R
const FACE_Y0: V3[] = [O3, P3, [6, 0, 6], R3]; // y = 0 face: holds O, P, R

const Sol1Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const face = ease(f, L(1, 0.1), 16);
  const flat = ease(f, L(2, 0.1), 16);
  const hyp = ease(f, L(3, 0.05), 14);
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Poly3 p={BOTTOM} fill="rgba(123,97,255,0.16)" stroke="none" op={face} />
          <Poly3 p={TRI} fill={GREEN_FILL} stroke="none" op={0.5} />
          <Edges to={[P3, Q3, R3]} />
          <Seg3 a={P3} b={Q3} color={C.primary} w={10} p={ease(f, L(1, 0.3), 18)} />
          <Seg3 a={Q3} b={R3} color={C.muted} w={6} />
          <Seg3 a={R3} b={P3} color={C.muted} w={6} />
          <Dot3 p={O3} />
          <Labels />
        </Fig>
        <FlatRT x={1060} y={640} u={40} n={6} label="6" op={flat} hyp={hyp} />
      </Stage>
      <Tag x={940} y={130} start={L(0, 0.2)} color={C.ink} size={40}>side 1</Tag>
      <Tag x={1130} y={130} start={L(0, 0.45)} color={C.ink} size={40}>side 2</Tag>
      <Tag x={1320} y={130} start={L(0, 0.7)} color={C.ink} size={40}>side 3</Tag>
      <Tag x={1140} y={220} start={L(1, 0.3)} color={C.primary} size={40}>side 1 = PQ</Tag>
      <Rw x={980} y={715} tex="PQ^2=6^2+6^2=36+36=72" start={L(3, 0.25)} size={56} />
    </>
  );
};

/** Flat equilateral triangle (side s px) with its apex up, three equal ticks. */
const FlatEq: React.FC<{ cx: number; y: number; s: number; op?: number; tick?: number }> = ({ cx, y, s, op = 1, tick = 1 }) => {
  const h = s * 0.866;
  const a: Pt = [cx, y - h];
  const b: Pt = [cx - s / 2, y];
  const c: Pt = [cx + s / 2, y];
  return (
    <g opacity={op}>
      <polygon points={pts([a, b, c])} fill={GREEN_FILL} stroke={C.primary} strokeWidth={7} strokeLinejoin="round" />
      <Tick a={b} b={c} color={C.ink} op={tick} />
      <Tick a={a} b={b} color={C.ink} op={tick} />
      <Tick a={c} b={a} color={C.ink} op={tick} />
    </g>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const faces = ease(f, L(0, 0.15), 16);
  const eq = ease(f, L(1, 0.25), 16);
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Poly3 p={FACE_X0} fill="rgba(123,97,255,0.14)" op={faces} />
          <Poly3 p={FACE_Y0} fill="rgba(60,131,246,0.14)" op={faces} />
          <Poly3 p={TRI} fill={GREEN_FILL} stroke={C.primary} w={9} />
          <Edges to={[P3, Q3, R3]} w={[5, 5, 5]} />
          <Marks a={P3} b={Q3} color={C.ink} op={eq} />
          <Marks a={Q3} b={R3} color={C.ink} op={eq} />
          <Marks a={R3} b={P3} color={C.ink} op={eq} />
          <Dot3 p={O3} />
          <Labels />
        </Fig>
        <FlatEq cx={1620} y={420} s={260} op={eq} />
      </Stage>
      <Tag x={940} y={160} start={L(1, 0.5)} color={C.primary} size={44}>equilateral</Tag>
      <Rw x={940} y={300} tex="\text{Area}=\dfrac{\sqrt3}{4}\,s^2" start={L(2, 0.5)} />
      <Rw x={940} y={420} tex="\dfrac{\sqrt3}{4}\cdot72" start={L(3, 0.4)} color={C.violet} />
      <Rw x={940} y={585} tex="72\div4=18" start={L(4, 0.2)} />
      <Rw x={940} y={685} tex="=18\sqrt3" start={L(5, 0.3)} color={C.green} box size={60} />
      <Chip start={L(6, 0.2)} chimeAt={at(scene, 6, 1) + 3} tex="\text{C: }18\sqrt3" x={1300} y={685} />
      <Snd at={at(scene, 5, 1) + 3} src={CHIME} volume={0.18} />
    </>
  );
};

const Chip: React.FC<{ start: number; chimeAt: number; tex: string; x: number; y: number }> = ({ start, chimeAt, tex, x, y }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Snd at={chimeAt} src={CHIME} volume={0.3} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '4px 40px', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 10px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          <Tex tex={tex} size={62} color="#fff" />
        </div>
      )}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const base = ease(f, L(1, 0.1), 12);
  const m = ease(f, L(2, 0.15), 12);
  const om = ease(f, L(2, 0.35), 18);
  const rom = ease(f, L(3, 0.15), 16);
  const rm = ease(f, L(4, 0.1), 18);
  const rq = ease(f, L(5, 0.1), 14);
  const rt = ease(f, L(5, 0.5), 12);
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Poly3 p={TRI} fill={GREEN_FILL} stroke={C.primary} w={6} />
          <Poly3 p={[R3, O3, M3]} fill="rgba(123,97,255,0.22)" op={rom} />
          <Edges to={[P3, Q3, R3]} w={[6, 6, 6]} />
          <Seg3 a={P3} b={Q3} color={C.blue} w={11} op={base} />
          <Seg3 a={O3} b={M3} color={C.violet} w={7} dash="12 8" p={om} />
          <Seg3 a={R3} b={M3} color={C.red} w={9} p={rm} />
          <Right3 p={O3} a={[0, 0, 1]} b={[0.7071, 0.7071, 0]} op={rom} />
          <Right3 p={M3} a={[-0.7071, 0.7071, 0]} b={[-0.4082, -0.4082, 0.8165]} s={0.9} op={rt} />
          <Marks a={R3} b={P3} t={0.5} n={1} color={C.ink} op={rq} />
          <Marks a={R3} b={Q3} t={0.5} n={1} color={C.ink} op={rq} />
          <Dot3 p={O3} />
          <Dot3 p={M3} color={C.blue} op={m} />
          <Labels />
          <Lab3 p={M3} dx={30} dy={-6} text="M" color={C.blue} op={m} />
          <Lab3 p={[1.5, 1.5, 3]} dx={-70} dy={-12} anchor="end" text="height" size={42} color={C.red} op={rt} />
        </Fig>
        <Txt x={1500} y={775} text="✓" color={C.green} size={90} op={ease(f, at(scene, 7, 0.75), 10)} />
      </Stage>
      <Rw x={940} y={120} tex="\tfrac12\times\text{base}\times\text{height}" start={L(0, 0.3)} size={50} />
      <Rw x={940} y={205} tex="PQ=\sqrt{36\cdot2}=6\sqrt2" start={L(1, 0.4)} size={50} color={C.blue} />
      <Rw x={940} y={290} tex="OM=3\sqrt2" start={L(2, 0.6)} size={50} color={C.violet} />
      <Rw x={1290} y={290} tex="OM^2=9\cdot2=18" start={L(4, 0.05)} size={50} color={C.violet} />
      <Rw x={940} y={375} tex="RM^2=6^2+18=54=9\cdot6" start={L(4, 0.15)} size={50} color={C.red} />
      <Rw x={940} y={460} tex="RM=3\sqrt6" start={L(4, 0.6)} size={50} color={C.red} />
      <Rw x={940} y={545} tex="3\sqrt2\cdot3\sqrt6=9\sqrt{12}" start={L(6, 0.4)} size={50} />
      <Rw x={940} y={630} tex="\sqrt{12}=2\sqrt3" start={L(7, 0.1)} size={50} />
      <Rw x={940} y={725} tex="9\cdot2\sqrt3=18\sqrt3" start={L(7, 0.5)} size={54} box color={C.green} />
      <Snd at={at(scene, 7, 1) + 3} src={CHIME} volume={0.18} />
    </>
  );
};

const CardHead: React.FC<{ tex: string; start: number }> = ({ tex, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: 940, top: 130, background: C.red, borderRadius: 999, padding: '4px 44px', transform: `scale(${s})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={70} color="#fff" />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const D = win(f, L(0), L(1));
  const E = win(f, L(1), L(2));
  const A = win(f, L(2), L(3));
  const B = win(f, L(3), scene.frames + 30);
  const bars = ease(f, L(3, 0.2), 20);
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Poly3 p={TRI} fill={GREEN_FILL} stroke={C.primary} w={6} />
          <Edges to={[P3, Q3, R3]} w={[A > 0.1 ? 11 : 6, A > 0.1 ? 11 : 6, A > 0.1 || B > 0.1 ? 11 : 6]} />
          <Seg3 a={R3} b={M3} color={C.red} w={9} op={B} />
          <Dot3 p={O3} />
          <Labels />
          <Lab3 p={[3, 0, 0]} dy={40} text="6" op={A} />
          <Lab3 p={M3} dx={28} dy={-6} text="M" color={C.blue} op={B} />
        </Fig>
        <g opacity={B}>
          <rect x={1000} y={560} width={6 * 45 * bars} height={34} rx={8} fill={C.violet} />
          <rect x={1000} y={650} width={7.348 * 45 * bars} height={34} rx={8} fill={C.red} />
          <Txt x={1000 + 6 * 45 + 20} y={577} text="OR = 6" size={44} color={C.violet} anchor="start" op={bars} />
          <Txt x={1000 + 7.348 * 45 + 20} y={667} text="RM = 3√6" size={44} color={C.red} anchor="start" op={bars} />
        </g>
      </Stage>
      <div style={{ opacity: D }}>
        <CardHead tex="\text{D: }36\sqrt3" start={L(0, 0.1)} />
        <Rw x={940} y={260} tex="\dfrac{\sqrt3}{\color{#ef4343}{2}}\cdot72=36\sqrt3" start={L(0, 0.55)} color={C.red} />
        <Tag x={940} y={420} start={L(0, 0.8)} color={C.red} size={40}>½ where it needs ¼</Tag>
      </div>
      <div style={{ opacity: E }}>
        <CardHead tex="\text{E: }72\sqrt3" start={L(1, 0.1)} />
        <Rw x={940} y={260} tex="\sqrt3\cdot72=72\sqrt3" start={L(1, 0.5)} color={C.red} />
        <Tag x={940} y={420} start={L(1, 0.75)} color={C.red} size={40}>the ¼ is missing</Tag>
      </div>
      <div style={{ opacity: A }}>
        <CardHead tex="\text{A: }9\sqrt3" start={L(2, 0.1)} />
        <Rw x={940} y={260} tex="\dfrac{\sqrt3}{4}\cdot6^2=9\sqrt3" start={L(2, 0.5)} color={C.red} />
        <Tag x={940} y={420} start={L(2, 0.8)} color={C.red} size={40}>the side is not the edge, 6</Tag>
      </div>
      <div style={{ opacity: B }}>
        <CardHead tex="\text{B: }18\sqrt2" start={L(3, 0.1)} />
        <Rw x={940} y={260} tex="\tfrac12\cdot6\sqrt2\cdot6=18\sqrt2" start={L(3, 0.45)} color={C.red} />
        <Tag x={940} y={420} start={L(3, 0.7)} color={C.red} size={40}>the triangle leans: use RM</Tag>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, L(1, 0.2), 14);
  const q = ease(f, L(2, 0.2), 14);
  return (
    <>
      <Stage>
        <Fig aff={VD}>
          <Cube n={10} />
          <Poly3 p={TRI4} fill={GREEN_FILL} stroke={C.primary} w={6} op={q} />
          <Edges to={[P4, Q4, R4]} p={[p, p, p]} />
          <Dot3 p={O3} />
          <Dot3 p={P4} color={C.primary} op={p} /><Dot3 p={Q4} color={C.primary} op={p} /><Dot3 p={R4} color={C.primary} op={p} />
          <Lab3 p={O3} dx={-34} dy={16} text="O" />
          <Lab3 p={P4} dx={26} dy={26} text="P" op={p} />
          <Lab3 p={Q4} dx={50} dy={-44} text="Q" op={p} />
          <Lab3 p={R4} dx={-34} dy={-8} text="R" op={p} />
          <Lab3 p={[10, 10, 5]} dx={44} text="10" op={ease(f, L(0, 0.4), 10)} />
          <Lab3 p={[2, 0, 0]} dy={34} text="4" color={C.primary} size={44} op={p} />
        </Fig>
      </Stage>
      <PromptCard x={940} y={150} w={940} size={46}>
        <span>Cube edge <b>10</b>. P, Q and R are <b style={{ color: C.primary }}>4</b> from O on the three edges.</span>
      </PromptCard>
      <Tag x={940} y={430} start={L(2, 0.3)} color={C.violet} size={50}>area of triangle PQR = ?</Tag>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const grey = ease(f, L(0, 0.1), 14);
  const eq = ease(f, L(1, 0.5), 14);
  return (
    <>
      <Stage>
        <Fig aff={VD}>
          <Cube n={10} />
          <Poly3 p={TRI4} fill={GREEN_FILL} stroke={C.primary} w={6} />
          <Edges to={[P4, Q4, R4]} />
          <Seg3 a={P4} b={Q4} color={C.primary} w={10} op={ease(f, L(0, 0.4), 12)} />
          <Marks a={P4} b={Q4} color={C.ink} op={eq} />
          <Marks a={Q4} b={R4} color={C.ink} op={eq} />
          <Marks a={R4} b={P4} color={C.ink} op={eq} />
          <Dot3 p={O3} />
          <Lab3 p={O3} dx={-34} dy={16} text="O" />
          <Lab3 p={P4} dx={26} dy={26} text="P" />
          <Lab3 p={Q4} dx={50} dy={-44} text="Q" />
          <Lab3 p={R4} dx={-34} dy={-8} text="R" />
          <Lab3 p={[10, 10, 5]} dx={44} text="10" color={C.muted} op={1 - 0.6 * grey} />
        </Fig>
        <FlatRT x={1000} y={355} u={36} n={4} label="4" op={ease(f, L(0, 0.35), 14)} />
      </Stage>
      <Rw x={940} y={450} tex="s^2=4^2+4^2=16+16=32" start={L(1, 0.3)} size={56} />
      <Rw x={940} y={550} tex="\dfrac{\sqrt3}{4}\cdot32" start={L(2, 0.25)} size={56} />
      <Rw x={1240} y={550} tex="32\div4=8" start={L(2, 0.25)} size={56} />
      <Rw x={940} y={715} tex="\text{Area}=8\sqrt3" start={L(3, 0.3)} size={62} box color={C.green} />
      <Chip start={L(3, 0.5)} chimeAt={at(scene, 3, 1) + 3} tex="\text{answer: }8\sqrt3" x={940} y={815} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fx = ease(f, L(0, 0.15), 12) * (1 - ease(f, L(0, 0.55), 10));
  const fy = ease(f, L(0, 0.55), 12) * (1 - ease(f, L(0, 0.85), 10));
  const fz = ease(f, L(0, 0.85), 12);
  const eq = ease(f, L(1, 0.2), 14);
  const off = ease(f, L(2, 0.35), 26);
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Poly3 p={FACE_X0} fill="rgba(123,97,255,0.2)" op={fx} />
          <Poly3 p={FACE_Y0} fill="rgba(60,131,246,0.2)" op={fy} />
          <Poly3 p={BOTTOM} fill="rgba(239,67,67,0.14)" op={fz} />
          <Poly3 p={TRI} fill={GREEN_FILL} stroke={C.primary} w={9} />
          <Marks a={P3} b={Q3} op={eq} />
          <Marks a={Q3} b={R3} op={eq} />
          <Marks a={R3} b={P3} op={eq} />
          <g transform={`translate(${-110 * off} ${70 * off})`} opacity={1 - off}>
            <Poly3 p={[O3, P3, Q3]} fill="rgba(123,97,255,0.25)" stroke={C.violet} w={5} />
            <Poly3 p={[O3, Q3, R3]} fill="rgba(123,97,255,0.25)" stroke={C.violet} w={5} />
            <Poly3 p={[O3, R3, P3]} fill="rgba(123,97,255,0.25)" stroke={C.violet} w={5} />
          </g>
          <Labels pqr={1} />
        </Fig>
      </Stage>
      <Rw x={940} y={200} tex="\text{each side lies flat in a face}" start={L(0, 0.2)} size={52} />
      <Rw x={940} y={330} tex="\text{three equal sides}\Rightarrow\text{equilateral}" start={L(1, 0.3)} size={52} color={C.primary} />
      <SignOff start={at(scene, 2, 0.8)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(false),
  'sol1-side': Sol1Side,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-corner-off-a-cube-thumb`): cube, shaded corner triangle PQR with "?", label 6. No face diagonals, no equal ticks, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How big', <span key="a">a <span style={{ color: C.red }}>cut?</span></span>]}>
    <svg viewBox="100 270 700 620" style={{ width: '100%', height: '100%' }}>
      <Fig>
        <Cube />
        <Poly3 p={TRI} fill={GREEN_FILL} stroke={C.primary} w={9} />
        <Lab3 p={[1.6, 1.6, 1.6]} dx={0} dy={0} text="?" size={110} color={C.primary} />
        <Lab3 p={[3, 0, 0]} dy={44} text="6" size={64} />
      </Fig>
    </svg>
  </ThumbFrame>
);

export type { Scene };
