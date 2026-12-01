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

export const SLUG = '2026-11-30-cube-diagonal-slice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (same numbers as verify.py) ----------
type V3 = [number, number, number];
type Aff = { o: Pt; ex: Pt; ey: Pt; ez: Pt };
const VA: Aff = { o: [180, 800], ex: [60, 0], ey: [33, -15], ez: [0, -60] }; // oblique view A (the bank figure)
const VB: Aff = { o: [500, 870], ex: [11, -39.6667], ey: [-41, -26.1667], ez: [30, -21.1667] }; // cube standing on corner A
const VC: Aff = { o: [160, 820], ex: [70, 0], ey: [0, -70], ez: [0, 0] }; // floor (top-down)
const VD: Aff = { o: [200, 800], ex: [75, 0], ey: [41, -19], ez: [0, -75] }; // variant 4-cube
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mk = (a: Aff, b: Aff = a, t = 0) => (p: V3): Pt => {
  const g = (u: Aff): Pt => [u.o[0] + p[0] * u.ex[0] + p[1] * u.ey[0] + p[2] * u.ez[0], u.o[1] + p[0] * u.ex[1] + p[1] * u.ey[1] + p[2] * u.ez[1]];
  const pa = g(a);
  const pb = g(b);
  return [lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t)];
};
const HEX: V3[] = [[6, 2, 0], [2, 6, 0], [0, 6, 2], [0, 2, 6], [2, 0, 6], [6, 0, 2]];
const MID: V3[] = [[6, 3, 0], [3, 6, 0], [0, 6, 3], [0, 3, 6], [3, 0, 6], [6, 0, 3]];
const TRI: V3[] = [[8, 0, 0], [0, 8, 0], [0, 0, 8]];
const CORNERS: V3[][] = [
  [[8, 0, 0], [6, 2, 0], [6, 0, 2]],
  [[0, 8, 0], [2, 6, 0], [0, 6, 2]],
  [[0, 0, 8], [0, 2, 6], [2, 0, 6]],
];
const HEX4: V3[] = [[4, 1, 0], [1, 4, 0], [0, 4, 1], [0, 1, 4], [1, 0, 4], [4, 0, 1]];
const TRI5: V3[] = [[5, 0, 0], [0, 5, 0], [0, 0, 5]];
const CORNERS5: V3[][] = [
  [[5, 0, 0], [4, 1, 0], [4, 0, 1]],
  [[0, 5, 0], [1, 4, 0], [0, 4, 1]],
  [[0, 0, 5], [0, 1, 4], [1, 0, 4]],
];
const PA: V3 = [8 / 3, 8 / 3, 8 / 3];
const PD: V3 = [5 / 3, 5 / 3, 5 / 3];
const O3: V3 = [0, 0, 0];
const G6: V3 = [6, 6, 6];
const G4: V3 = [4, 4, 4];

const GREEN_FILL = 'rgba(12, 194, 129, 0.35)';
const RED_FILL = 'rgba(239, 67, 67, 0.45)';
const EDGE = '#9aa3b5';

// ---------- figure primitives (SVG, inside <Stage>) ----------
const Ctx = createContext<{ pr: (p: V3) => Pt; k: number }>({ pr: mk(VA), k: 1 });

type FigProps = { aff?: Aff; to?: Aff; v?: number; s?: number; tx?: number; ty?: number; bold?: number; children: React.ReactNode };
/** A figure: a projection (optionally turning from `aff` to `to` by v), zoomed by s and moved by (tx, ty). */
const Fig: React.FC<FigProps> = ({ aff = VA, to, v = 0, s = 1, tx = 0, ty = 0, bold = 1, children }) => (
  <g transform={`translate(${tx} ${ty}) scale(${s})`}>
    <Ctx.Provider value={{ pr: mk(aff, to ?? aff, v), k: bold / s }}>{children}</Ctx.Provider>
  </g>
);

const pts = (a: Pt[]) => a.map((p) => `${p[0]},${p[1]}`).join(' ');

const Poly3: React.FC<{ p: V3[]; fill?: string; stroke?: string; w?: number; op?: number; dash?: string; close?: boolean }> = ({ p, fill = 'none', stroke = 'none', w = 5, op = 1, dash, close = true }) => {
  const { pr, k } = useContext(Ctx);
  if (op <= 0) return null;
  const q = p.map(pr);
  const common = { fill, stroke, strokeWidth: w * k, strokeDasharray: dash ? dash.split(' ').map((d) => Number(d) * k).join(' ') : undefined, opacity: op, strokeLinejoin: 'round' as const };
  return close ? <polygon points={pts(q)} {...common} /> : <polyline points={pts(q)} {...common} />;
};

const Seg3: React.FC<{ a: V3; b: V3; color?: string; w?: number; dash?: string; p?: number; op?: number; cap?: 'round' | 'butt' }> = ({ a, b, color = C.ink, w = 5, dash, p = 1, op = 1, cap = 'round' }) => {
  const { pr, k } = useContext(Ctx);
  if (p <= 0 || op <= 0) return null;
  const A = pr(a);
  const B = pr(b);
  return (
    <line x1={A[0]} y1={A[1]} x2={lerp(A[0], B[0], p)} y2={lerp(A[1], B[1], p)} stroke={color} strokeWidth={w * k} strokeLinecap={cap}
      strokeDasharray={dash ? dash.split(' ').map((d) => Number(d) * k).join(' ') : undefined} opacity={op} />
  );
};

const Dot3: React.FC<{ p: V3; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 10, op = 1 }) => {
  const { pr, k } = useContext(Ctx);
  if (op <= 0) return null;
  const q = pr(p);
  return <circle cx={q[0]} cy={q[1]} r={r * k} fill={color} stroke="#fff" strokeWidth={3 * k} opacity={op} />;
};

/** Halo text next to a 3D point (dx, dy in figure px). */
const Lab3: React.FC<{ p: V3; dx?: number; dy?: number; text: string; color?: string; size?: number; op?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, dx = 0, dy = 0, text, color = C.ink, size = 44, op = 1, anchor = 'middle' }) => {
  const { pr, k } = useContext(Ctx);
  if (op <= 0) return null;
  const q = pr(p);
  return (
    <text x={q[0] + dx * k} y={q[1] + dy * k} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size * k} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8 * k} strokeLinejoin="round">
      {text}
    </text>
  );
};

/** Plain-screen halo text (inside <Stage>, no projection). */
const Txt: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; op?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ x, y, text, color = C.ink, size = 44, op = 1, anchor = 'middle', rot = 0 }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      {text}
    </text>
  );

/** The cube wireframe; the three edges at (0,n,0) are the hidden ones (dashed). */
const Cube: React.FC<{ n?: number; op?: number; w?: number }> = ({ n = 6, op = 1, w = 4 }) => {
  const vs: V3[] = [];
  for (const x of [0, n]) for (const y of [0, n]) for (const z of [0, n]) vs.push([x, y, z]);
  const edges: [V3, V3][] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const d = vs[i].filter((c, t) => c !== vs[j][t]).length;
    if (d === 1) edges.push([vs[i], vs[j]]);
  }
  const hidden = (p: V3) => p[0] === 0 && p[1] === n && p[2] === 0;
  return (
    <g>
      {edges.map(([a, b], i) => (
        <Seg3 key={i} a={a} b={b} color={EDGE} w={w} op={op} dash={hidden(a) || hidden(b) ? '14 10' : undefined} cap="butt" />
      ))}
    </g>
  );
};

const Diag: React.FC<{ g: V3; p?: number; op?: number; color?: string }> = ({ g, p = 1, op = 1, color = C.amber }) => <Seg3 a={O3} b={g} color={color} w={6} dash="18 12" p={p} op={op} />;

/** Ticks across a segment (same-length equal marks), n = 1..3 marks at fraction t. */
const Marks: React.FC<{ a: V3; b: V3; t?: number; n?: number; color?: string; op?: number }> = ({ a, b, t = 0.5, n = 1, color = C.ink, op = 1 }) => {
  const { pr, k } = useContext(Ctx);
  if (op <= 0) return null;
  const A = pr(a);
  const B = pr(b);
  const d = [B[0] - A[0], B[1] - A[1]];
  const len = Math.hypot(d[0], d[1]);
  const u = [d[0] / len, d[1] / len];
  const nrm = [-u[1], u[0]];
  const c = [lerp(A[0], B[0], t), lerp(A[1], B[1], t)];
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 14 * k;
        const x = c[0] + u[0] * off;
        const y = c[1] + u[1] * off;
        return <line key={i} x1={x - nrm[0] * 14 * k} y1={y - nrm[1] * 14 * k} x2={x + nrm[0] * 14 * k} y2={y + nrm[1] * 14 * k} stroke={color} strokeWidth={5 * k} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Right-angle mark at P between AG (towards G) and an in-plane direction. */
const RightMark: React.FC<{ p: V3; g: V3; op?: number; size?: number }> = ({ p, g, op = 1, size = 40 }) => {
  const { pr, k } = useContext(Ctx);
  if (op <= 0) return null;
  const P = pr(p);
  const G = pr(g);
  const wv = [pr([p[0] + 1, p[1] - 1, p[2]])[0] - P[0], pr([p[0] + 1, p[1] - 1, p[2]])[1] - P[1]];
  const gv = [G[0] - P[0], G[1] - P[1]];
  const ng = Math.hypot(gv[0], gv[1]);
  const nw = Math.hypot(wv[0], wv[1]);
  const u = [(gv[0] / ng) * size * k, (gv[1] / ng) * size * k];
  const w = [(wv[0] / nw) * size * k, (wv[1] / nw) * size * k];
  const path = `M ${P[0] + u[0]} ${P[1] + u[1]} L ${P[0] + u[0] + w[0]} ${P[1] + u[1] + w[1]} L ${P[0] + w[0]} ${P[1] + w[1]}`;
  return <path d={path} fill="none" stroke={C.ink} strokeWidth={5 * k} opacity={op} strokeLinejoin="round" />;
};

// ---------- html helpers ----------
const Rw: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; box?: boolean; op?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, box, op = 1 }) => {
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

/** 1 inside [s, e), eased at both ends. */
const win = (f: number, s: number, e: number) => ease(f, s, 12) * (1 - ease(f, e - 10, 10));

const CH_LET = ['A', 'B', 'C', 'D', 'E'];
const CH_TEX = ['20\\sqrt3', '24\\sqrt3', '26\\sqrt3', '27\\sqrt3', '32\\sqrt3'];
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

const FigA = (v: number) => ({ aff: VA, to: VB, v });

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tri = ease(f, L(0, 0.25), 16);
  const pulse = ease(f, L(1), 8) * (0.55 + 0.45 * Math.sin((f - L(1)) / 5));
  const chip = pop(f, L(0, 0.3));
  const x = ease(f, L(1, 0.05), 10);
  return (
    <>
      <Stage>
        <Fig {...FigA(0)}>
          <Cube />
          <Poly3 p={TRI} fill={C.violetSoft} stroke={C.violet} w={6} op={tri} />
          {CORNERS.map((c, i) => <Poly3 key={i} p={c} fill={RED_FILL} stroke={C.red} w={5} op={pulse} />)}
          <Diag g={G6} />
          <Dot3 p={PA} />
          <Lab3 p={O3} dx={-36} dy={14} text="A" />
          <Lab3 p={G6} dx={38} dy={-20} text="G" />
          <Lab3 p={PA} dx={-34} dy={-6} text="P" />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1030, top: 340, transform: `scale(${chip})`, transformOrigin: 'left center' }}>
        <div style={{ background: C.red, borderRadius: 40, padding: '20px 56px', boxShadow: '0 12px 36px rgba(239,67,67,0.35)' }}>
          <Tex tex="32\sqrt3\,?" size={130} color="#fff" />
        </div>
      </div>
      <Stage>
        <g opacity={x}>
          <line x1={1030} y1={330} x2={1030 + 560 * x} y2={330 + 150 * x} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          <line x1={1030 + 560} y1={330} x2={1030 + 560 - 560 * x} y2={330 + 150 * x} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        </g>
      </Stage>
    </>
  );
};

const QCARD = 'A cube has edge length 6. A plane perpendicular to the long diagonal AG crosses it at P, with AP : PG = 4 : 5. What is the area of the cross-section?';

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const six = ease(f, L(0, 0.4), 12);
  const diag = ease(f, L(1, 0.35), 40);
  const hex = ease(f, L(2, 0.3), 20);
  const pOn = ease(f, L(3, 0.2), 10);
  const ticks = ease(f, L(3, 0.5), 14);
  const area = ease(f, L(4, 0.1), 14);
  return (
    <>
      <Stage>
        <Fig {...FigA(0)}>
          <Cube />
          <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={6} op={hex} />
          <Diag g={G6} p={diag} />
          <RightMark p={PA} g={G6} op={hex} />
          <Seg3 a={O3} b={PA} color={C.primary} w={9} p={ticks} />
          <Seg3 a={PA} b={G6} color={C.violet} w={9} p={ticks} />
          <Dot3 p={PA} op={pOn} />
          <Lab3 p={PA} dx={-34} dy={-6} text="P" op={pOn} />
          <Lab3 p={O3} dx={-36} dy={14} text="A" />
          <Lab3 p={G6} dx={38} dy={-20} text="G" op={diag} />
          <Lab3 p={[3, 0, 0]} dy={34} text="6" size={48} op={six} />
          <Txt x={640} y={610} text="Area = ?" color={C.primary} size={48} op={area} />
        </Fig>
      </Stage>
      <PromptCard x={940} y={120} w={940} size={44}>
        <span>A cube has edge length 6. A plane <b style={{ color: C.violet }}>perpendicular</b> to the long diagonal AG crosses it at P, with AP : PG = <b style={{ color: C.primary }}>4 : 5</b>. What is the area of the cross-section?</span>
      </PromptCard>
      <ChoiceRow x={940} y={500} start={10} />
      <Tag x={940} y={720} start={L(3, 0.3)} color={C.primary}>AP : PG = 4 : 5</Tag>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hi = ease(f, L(0), 12);
  const tk = ease(f, L(1, 0.2), 20);
  const ticks = Array.from({ length: 8 }, (_, i) => i + 1);
  return (
    <>
      <Stage>
        <Fig {...FigA(0)}>
          <Cube />
          <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={6} />
          <Diag g={G6} color={hi > 0.5 ? '#e08a00' : C.amber} />
          <Seg3 a={O3} b={PA} color={C.primary} w={10} p={tk} />
          <Seg3 a={PA} b={G6} color={C.muted} w={10} p={tk} />
          {ticks.map((i) => {
            return <Marks key={i} a={O3} b={G6} t={i / 9} op={tk * (i === 4 ? 0 : 1)} color={i < 4 ? C.primary : C.muted} />;
          })}
          <RightMark p={PA} g={G6} op={1} size={44} />
          <Dot3 p={PA} />
          <Lab3 p={PA} dx={-34} dy={-6} text="P" />
          <Lab3 p={O3} dx={-36} dy={14} text="A" />
          <Lab3 p={G6} dx={38} dy={-20} text="G" />
          <Lab3 p={[1.5, 1.5, 1.5]} dx={-40} dy={0} text="4" color={C.primary} op={tk} />
          <Lab3 p={[5, 5, 5]} dx={42} dy={14} text="5" color={C.muted} op={tk} />
        </Fig>
      </Stage>
      <Tag x={940} y={160} start={L(0, 0.3)} color={C.ink}>cut ⊥ AG</Tag>
      <Rw x={940} y={300} tex="4+5=9\ \text{equal parts}" start={L(1, 0.3)} />
      <Tag x={940} y={500} start={L(2, 0.2)} color={C.primary} size={50}>area of the cross-section = ?</Tag>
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
            <Cube n={4} />
            <Diag g={G4} />
            <Dot3 p={PD} />
            <Lab3 p={PD} dx={-34} dy={-6} text="P" />
            <Lab3 p={O3} dx={-36} dy={14} text="A" />
            <Lab3 p={G4} dx={38} dy={-20} text="G" />
            <Txt x={600} y={650} text="Area = ?" color={C.primary} size={48} />
          </Fig>
        ) : (
          <Fig aff={VA}>
            <Cube />
            <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={6} />
            <Diag g={G6} />
            <RightMark p={PA} g={G6} />
            <Dot3 p={PA} />
            <Lab3 p={PA} dx={-34} dy={-6} text="P" />
            <Lab3 p={O3} dx={-36} dy={14} text="A" />
            <Lab3 p={G6} dx={38} dy={-20} text="G" />
          </Fig>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 1050, top: 130, width: 780, fontSize: 44, fontWeight: 700, textAlign: 'center', lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {variant ? 'Cube edge 4, same right-angle cut, AP : PG = 5 : 7. Area of the slice?' : 'Cube edge 6, cut at right angles to AG, AP : PG = 4 : 5. Area of the cross-section?'}
      </div>
      <Countdown scene={scene} seconds={5} x={1440} y={640} tick={TICK} />
    </>
  );
};

const Sol1Level: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = ease(f, L(1, 0.05), 40);
  const s = 1 - 0.08 * v;
  const tx = 500 * (1 - s) * v;
  const ty = 348 * (1 - s) * v;
  const axes = ease(f, L(0, 0.2), 16);
  const tagsA = ease(f, L(0, 0.55), 12) * (1 - v);
  const marks = ease(f, L(2, 0.3), 12);
  const rul = ease(f, L(3, 0.1), 16);
  const g18 = ease(f, L(3, 0.55), 12);
  const pr8 = ease(f, L(4, 0.5), 14);
  const hexo = ease(f, L(5, 0.3), 20);
  const RX = 840;
  const ry = (n: number) => 870 - 29 * n;
  return (
    <>
      <Stage>
        <Fig aff={VA} to={VB} v={v} s={s} tx={tx} ty={ty}>
          <Cube />
          <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={6} op={hexo} />
          <Diag g={G6} />
          {[[6, 0, 0], [0, 6, 0], [0, 0, 6]].map((e, i) => (
            <g key={i}>
              <Seg3 a={O3} b={e as V3} color={C.blue} w={9} p={axes} />
              <Marks a={O3} b={e as V3} t={0.5} n={2} color={C.blue} op={marks} />
            </g>
          ))}
          <Lab3 p={[6, 0, 0]} dx={34} dy={20} text="x" color={C.blue} op={axes} />
          <Lab3 p={[0, 6, 0]} dx={-30} dy={20} text="y" color={C.blue} op={axes} />
          <Lab3 p={[0, 0, 6]} dx={-32} dy={-8} text="z" color={C.blue} op={axes} />
          <Dot3 p={PA} op={pr8} />
          <Lab3 p={O3} dx={-100} dy={36} anchor="start" text="A(0,0,0)" size={48} op={tagsA} />
          <Lab3 p={G6} dx={120} dy={-18} text="G(6,6,6)" size={48} op={tagsA} />
          <Lab3 p={O3} dx={-44} dy={8} text="A" op={1 - tagsA > 0.5 ? 1 : 0} />
          <Lab3 p={G6} dx={36} dy={-20} text="G" op={1 - tagsA > 0.5 ? 1 : 0} />
        </Fig>
        <g opacity={rul * v}>
          <g transform={`translate(${tx} ${ty}) scale(${s})`}>
            <line x1={RX} y1={ry(0)} x2={RX} y2={ry(18)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            {[0, 8, 18].map((n) => <line key={n} x1={RX - 16} y1={ry(n)} x2={RX + 16} y2={ry(n)} stroke={C.ink} strokeWidth={6} />)}
            <Txt x={RX} y={ry(18) - 84} text="x+y+z" size={52} color={C.blue} />
            <Txt x={RX + 34} y={ry(0)} text="A: 0" size={52} anchor="start" />
            <Txt x={RX + 34} y={ry(18)} text="G: 6+6+6 = 18" size={52} anchor="start" op={g18} />
            <g opacity={pr8}>
              <line x1={500} y1={638} x2={RX} y2={ry(8)} stroke={C.primary} strokeWidth={4} strokeDasharray="10 8" />
              <circle cx={RX} cy={ry(8)} r={13} fill={C.primary} stroke="#fff" strokeWidth={3} />
              <Txt x={RX + 34} y={ry(8)} text="P: 8" size={52} anchor="start" color={C.primary} />
            </g>
          </g>
        </g>
      </Stage>
      <Rw x={1140} y={200} tex="\text{height}\leftrightarrow x+y+z" start={L(2, 0.35)} size={52} />
      <Rw x={1140} y={400} tex="\tfrac49\cdot18=8" start={L(4, 0.35)} />
      <Rw x={1140} y={580} tex="x+y+z=8" start={L(6, 0.3)} box size={64} />
    </>
  );
};

const Sol1Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = 1 - ease(f, 0, 36);
  const ext = ease(f, L(0, 0.35), 24);
  const dots = pop(f, L(1, 0.25));
  const dotsO = ease(f, L(1, 0.25), 8);
  const tri = ease(f, L(2, 0.2), 20);
  const sq = ease(f, L(3, 0.1), 14);
  const U = 26;
  const X0 = 960;
  const Y0 = 380;
  return (
    <>
      <Stage>
        <Fig {...FigA(v)}>
          <Cube />
          <Poly3 p={TRI} fill={C.violetSoft} stroke={C.violet} w={6} op={tri} />
          <Diag g={G6} />
          <Dot3 p={PA} />
          {[[8, 0, 0], [0, 8, 0], [0, 0, 8]].map((e, i) => {
            const a = [[6, 0, 0], [0, 6, 0], [0, 0, 6]][i] as V3;
            return <Seg3 key={i} a={a} b={e as V3} color={i === 1 ? C.red : C.violet} w={i === 1 ? 10 : 7} dash="14 10" p={ext} />;
          })}
          {TRI.map((e, i) => <Dot3 key={i} p={e} color={C.violet} r={11} op={dotsO * dots} />)}
          <Lab3 p={[8, 0, 0]} dx={26} dy={0} text="(8,0,0)" size={48} anchor="start" op={dotsO} />
          <Lab3 p={[0, 8, 0]} dx={-20} dy={44} text="(0,8,0)" size={48} anchor="end" op={dotsO} />
          <Lab3 p={[0, 0, 8]} dx={0} dy={-40} text="(0,0,8)" size={48} op={dotsO} />
          <Marks a={TRI[0]} b={TRI[1]} n={1} color={C.violet} op={tri} />
          <Marks a={TRI[1]} b={TRI[2]} n={1} color={C.violet} op={tri} />
          <Marks a={TRI[2]} b={TRI[0]} n={1} color={C.violet} op={tri} />
          <Lab3 p={O3} dx={-36} dy={14} text="A" />
          <Lab3 p={G6} dx={38} dy={-20} text="G" />
          <Lab3 p={PA} dx={-34} dy={-6} text="P" />
          <Lab3 p={[7, 0, 0]} dx={4} dy={-46} anchor="start" text="past 6" size={48} color={C.red} op={dotsO} />
        </Fig>
        {/* the 8 by 8 square inset */}
        <g opacity={sq}>
          <rect x={X0} y={Y0 - 8 * U} width={8 * U} height={8 * U} fill={C.card} stroke={C.ink} strokeWidth={6} />
          <line x1={X0} y1={Y0} x2={X0 + 8 * U} y2={Y0 - 8 * U} stroke={C.violet} strokeWidth={8} />
          <Txt x={X0 + 4 * U} y={Y0 + 30} text="8" size={48} />
          <Txt x={X0 - 28} y={Y0 - 4 * U} text="8" size={48} />
          <Txt x={X0 + 5.2 * U} y={Y0 - 3.3 * U} text="8√2" size={48} color={C.violet} rot={-45} />
        </g>
      </Stage>
      <Rw x={1240} y={200} tex="\sqrt{8^2+8^2}=8\sqrt2" start={L(3, 0.2)} size={52} />
      <Rw x={940} y={470} tex="\text{Area}=\dfrac{\sqrt3}{4}\,s^2" start={L(4, 0.5)} />
      <Rw x={940} y={620} tex="\dfrac{\sqrt3}{4}\cdot(8\sqrt2)^2=\dfrac{\sqrt3}{4}\cdot128=32\sqrt3" start={L(5, 0.45)} size={50} />
    </>
  );
};

const Sol1Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const red = ease(f, L(0, 0.3), 14);
  const off = ease(f, L(5, 0.4), 26);
  const hex = ease(f, L(5, 0.5), 24);
  const over = ease(f, L(1, 0.3), 14);
  const ins = ease(f, L(2, 0.2), 14);
  const dirs: Pt[] = [[110, 40], [-80, 20], [-70, -110]];
  const U = 100;
  const tc: Pt = [1650, 200];
  return (
    <>
      <Stage>
        <Fig {...FigA(0)}>
          <Cube />
          <Poly3 p={TRI} fill={C.violetSoft} stroke={C.violet} w={6} op={1 - 0.9 * hex} />
          <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={6} op={hex} />
          <Diag g={G6} />
          <Dot3 p={PA} />
          <Seg3 a={[6, 0, 0]} b={[8, 0, 0]} color={C.red} w={11} p={over} op={1 - off} />
          {CORNERS.map((c, i) => (
            <g key={i} transform={`translate(${dirs[i][0] * off } ${dirs[i][1] * off})`} opacity={1 - off}>
              <Poly3 p={c} fill={RED_FILL} stroke={C.red} w={5} op={red} />
            </g>
          ))}
          <Lab3 p={O3} dx={-36} dy={14} text="A" />
          <Lab3 p={G6} dx={38} dy={-20} text="G" />
          <Lab3 p={PA} dx={-34} dy={-6} text="P" />
        </Fig>
        <g opacity={ins}>
          <polygon points={`${tc[0]},${tc[1] - U * 0.866} ${tc[0] - U},${tc[1] + U * 0.866 - 20} ${tc[0] + U},${tc[1] + U * 0.866 - 20}`} fill={RED_FILL} stroke={C.red} strokeWidth={6} strokeLinejoin="round" />
          <Txt x={tc[0] + 110} y={tc[1] + 10} text="2√2" size={48} color={C.red} anchor="start" />
        </g>
      </Stage>
      <Rw x={940} y={130} tex="8-6=2" start={L(1, 0.35)} color={C.red} />
      <Rw x={940} y={340} tex="\dfrac{\sqrt3}{4}\cdot(2\sqrt2)^2=\dfrac{\sqrt3}{4}\cdot8=2\sqrt3" start={L(3, 0.35)} size={50} />
      <Rw x={940} y={490} tex="x>6\text{ and }y>6\Rightarrow x+y+z>12" start={L(4, 0.3)} size={48} />
      <Tag x={940} y={575} start={L(4, 0.65)} color={C.red} size={40}>not 8, so the corners never overlap</Tag>
      <Rw x={940} y={645} tex="32\sqrt3-3\cdot2\sqrt3" start={L(5, 0.2)} />
      <Rw x={940} y={740} tex="=26\sqrt3" start={L(6, 0.3)} color={C.green} />
      <Chip start={L(6, 0.45)} chimeAt={at(scene, 6, 1) + 3} />
    </>
  );
};

const Chip: React.FC<{ start: number; chimeAt: number }> = ({ start, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Snd at={chimeAt} src={CHIME} volume={0.3} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 1340, top: 735, background: C.green, color: '#fff', borderRadius: 999, padding: '4px 40px', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 10px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          <Tex tex="\text{C: }26\sqrt3" size={66} color="#fff" />
        </div>
      )}
    </>
  );
};

/** The floor square and its lines; `shade` fades in the shadow hexagon. */
const Floor: React.FC<{ lines?: number; shade?: number; c1?: number; c2?: number; box?: number }> = ({ lines = 0, shade = 0, c1 = 0, c2 = 0, box = 1 }) => (
  <Fig aff={VC}>
    <Poly3 p={[[0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0]]} fill={C.card} stroke={C.ink} w={6} op={box} />
    <Poly3 p={[[2, 0, 0], [6, 0, 0], [6, 2, 0], [2, 6, 0], [0, 6, 0], [0, 2, 0]]} fill={GREEN_FILL} stroke={C.primary} w={6} op={shade} />
    <Seg3 a={[2, 0, 0]} b={[0, 2, 0]} color={C.violet} w={6} dash="14 10" p={lines} />
    <Seg3 a={[6, 2, 0]} b={[2, 6, 0]} color={C.violet} w={6} dash="14 10" p={lines} />
    <Poly3 p={[[0, 0, 0], [2, 0, 0], [0, 2, 0]]} fill={RED_FILL} stroke={C.red} w={5} op={c1} />
    <Poly3 p={[[6, 6, 0], [6, 2, 0], [2, 6, 0]]} fill={RED_FILL} stroke={C.red} w={5} op={c2} />
    <Txt x={370} y={372} text="6" size={48} op={box} />
    <Txt x={620} y={610} text="6" size={48} op={box} />
    <Txt x={130} y={845} text="A" size={44} op={box} />
  </Fig>
);

/** Small view-A inset with light rays dropping onto the floor. */
const RayInset: React.FC<{ rays: number; shadow: number; box?: number }> = ({ rays, shadow, box = 1 }) => (
  <Fig aff={VA} s={0.5} tx={540} ty={-10} bold={2}>
    <g opacity={box}>
      <Cube />
      <Poly3 p={[[0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0]]} fill="rgba(138,145,160,0.10)" />
      <Poly3 p={HEX.map((p): V3 => [p[0], p[1], 0])} fill="rgba(12,194,129,0.55)" op={shadow} />
      {HEX.map((p, i) => <Seg3 key={i} a={p} b={[p[0], p[1], 0]} color={C.amber} w={4} dash="10 8" p={rays} />)}
      <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={5} />
    </g>
  </Fig>
);

const Sol2Shadow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rays = ease(f, L(0, 0.3), 30);
  const shadow = ease(f, L(0, 0.75), 20);
  const lines = ease(f, L(2, 0.5), 22);
  const shade = ease(f, L(3, 0.2), 18);
  const c1 = ease(f, L(4, 0.2), 14);
  const c2 = ease(f, L(5, 0.2), 14);
  return (
    <>
      <Stage>
        <Floor lines={lines} shade={shade} c1={c1} c2={c2} />
        <Fig aff={VC}>
          <Txt x={190} y={800} text="2" size={52} color={C.red} op={c1} />
          <Txt x={238} y={730} text="legs 2" size={34} color={C.red} op={0} />
          <Txt x={535} y={450} text="4" size={52} color={C.red} op={c2} />
        </Fig>
        <RayInset rays={rays} shadow={shadow} box={ease(f, L(0), 10)} />
      </Stage>
      <Rw x={940} y={150} tex="z=8-x-y" start={L(1, 0.3)} />
      <Rw x={940} y={260} tex="0\le 8-x-y\le 6" start={L(2, 0.25)} />
      <Rw x={940} y={370} tex="2\le x+y\le 8" start={L(2, 0.6)} />
      <Rw x={940} y={480} tex="\tfrac12\cdot2\cdot2=2" start={L(4, 0.35)} color={C.red} />
      <Rw x={940} y={590} tex="\tfrac12\cdot4\cdot4=8" start={L(5, 0.35)} color={C.red} />
      <Rw x={940} y={710} tex="36-2-8=26" start={L(6, 0.3)} color={C.green} size={62} />
    </>
  );
};

const Sol2Stretch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tri = ease(f, L(1, 0.15), 20);
  return (
    <>
      <Stage>
        <Fig aff={VC}>
          <Poly3 p={[[0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0]]} fill={C.card} stroke={C.ink} w={6} />
          <Poly3 p={[[2, 0, 0], [6, 0, 0], [6, 2, 0], [2, 6, 0], [0, 6, 0], [0, 2, 0]]} fill={GREEN_FILL} stroke={C.primary} w={6} />
          <Poly3 p={[[0, 0, 0], [8, 0, 0], [0, 8, 0]]} stroke={C.violet} w={6} dash="16 10" op={tri} />
          <Lab3 p={[7, 0, 0]} dx={30} dy={-30} anchor="start" text="8" color={C.violet} size={52} op={tri} />
          <Lab3 p={[0, 4, 0]} dx={-36} text="8" color={C.violet} size={52} op={tri} />
          <Txt x={130} y={845} text="A" size={44} />
        </Fig>
        <RayInset rays={1} shadow={1} />
      </Stage>
      <Tag x={940} y={130} start={L(0, 0.3)} color={C.ink} size={40}>tilted → bigger, same factor everywhere</Tag>
      <Rw x={940} y={240} tex="\text{true}=32\sqrt3" start={L(1, 0.4)} color={C.violet} />
      <Rw x={940} y={350} tex="\text{shadow}=\tfrac12\cdot8\cdot8=32" start={L(1, 0.65)} color={C.violet} />
      <Rw x={940} y={480} tex="\text{factor}=\sqrt3" start={L(2, 0.25)} />
      <Rw x={940} y={590} tex="26\cdot\sqrt3=26\sqrt3" start={L(2, 0.55)} color={C.green} />
      <Snd at={at(scene, 2, 1) + 3} src={CHIME} volume={0.18} />
      <Tag x={940} y={720} start={L(3, 0.4)} color={C.primary} size={40}>messy slice, easy shadow → use the shadow</Tag>
    </>
  );
};

const CardHead: React.FC<{ tex: string; start: number; y?: number }> = ({ tex, start, y = 130 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: 940, top: y, background: C.red, borderRadius: 999, padding: '4px 44px', transform: `scale(${s})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={70} color="#fff" />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const figA = 1 - ease(f, L(5, 0.0), 12);
  const figC = ease(f, L(5, 0.05), 14);
  const redC = 1; // corners stay on in E's picture
  const strike = ease(f, L(1, 0.5), 14);
  const mid = ease(f, L(1, 0.15), 18);
  const E = win(f, L(0), L(2));
  const D = win(f, L(2), L(3));
  const A = win(f, L(3), L(5));
  const B = win(f, L(5), scene.frames + 30);
  const eOn = ease(f, L(0, 0.1), 14);
  const sq = ease(f, L(5, 0.25), 14);
  const split = ease(f, L(6, 0.45), 20);
  const rx = (n: number) => 960 + (800 * n) / 18;
  return (
    <>
      <Stage>
        <g opacity={figA}>
          <Fig {...FigA(0)}>
            <Cube />
            <Poly3 p={TRI} fill={C.violetSoft} stroke={C.violet} w={6} op={redC * (1 - mid * 0.4)} />
            {CORNERS.map((c, i) => <Poly3 key={i} p={c} fill={RED_FILL} stroke={C.red} w={5} op={eOn * (1 - mid)} />)}
            <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={6} op={mid} />
            <Poly3 p={MID} stroke={C.blue} w={9} op={mid} />
            <Diag g={G6} />
            <Dot3 p={PA} />
            <Lab3 p={O3} dx={-36} dy={14} text="A" />
            <Lab3 p={G6} dx={38} dy={-20} text="G" />
            <Lab3 p={PA} dx={-34} dy={-6} text="P" />
            <Dot3 p={[3, 3, 3]} color={C.blue} r={9} op={mid} />
          </Fig>
        </g>
        <g opacity={figC}>
          <Fig aff={VC}>
            <Poly3 p={[[0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0]]} fill={C.card} stroke={C.ink} w={6} />
            <Poly3 p={[[2, 0, 0], [6, 0, 0], [6, 2, 0], [2, 6, 0], [0, 6, 0], [0, 2, 0]]} fill={GREEN_FILL} stroke={C.primary} w={6} />
            <Poly3 p={[[6, 6, 0], [6, 2, 0], [2, 6, 0]]} fill={RED_FILL} stroke={C.red} w={5} />
            {/* the full 2 by 2 square near A (area 4), then split along x+y=2 */}
            <Poly3 p={[[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0]]} fill="rgba(239,67,67,0.30)" stroke={C.red} w={6} op={sq} />
            <Poly3 p={[[0, 0, 0], [2, 0, 0], [0, 2, 0]]} fill={RED_FILL} stroke={C.red} w={6} op={split} />
            <Seg3 a={[2, 0, 0]} b={[0, 2, 0]} color={C.ink} w={5} dash="10 8" op={split} />
            <Txt x={230} y={750} text="4" size={52} color={C.red} op={sq * (1 - split)} />
            <Txt x={190} y={785} text="½" size={48} color={C.red} op={split} />
            <Txt x={262} y={715} text="½" size={48} color={C.green} op={split} />
            <Txt x={130} y={845} text="A" size={44} />
          </Fig>
        </g>
        {/* trap D ruler */}
        <g opacity={D}>
          <line x1={rx(0)} y1={600} x2={rx(18)} y2={600} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[0, 18].map((n) => <line key={n} x1={rx(n)} y1={584} x2={rx(n)} y2={616} stroke={C.ink} strokeWidth={6} />)}
          <Txt x={rx(0)} y={650} text="0" size={48} />
          <Txt x={rx(18)} y={650} text="18" size={48} />
          <line x1={rx(8)} y1={570} x2={rx(8)} y2={630} stroke={C.primary} strokeWidth={8} />
          <line x1={rx(9)} y1={570} x2={rx(9)} y2={630} stroke={C.blue} strokeWidth={8} />
          <Txt x={rx(8) - 20} y={535} text="P: 8" size={48} color={C.primary} anchor="end" />
          <Txt x={rx(9) + 20} y={535} text="middle: 9" size={48} color={C.blue} anchor="start" />
        </g>
        <Txt x={940} y={330} text="" />
      </Stage>
      {/* E */}
      <div style={{ opacity: E }}>
        <CardHead tex="\text{E: }32\sqrt3" start={L(0, 0.1)} />
        <div style={{ position: 'absolute', left: 940, top: 176, width: 430 * strike, height: 8, background: C.ink, borderRadius: 4, opacity: strike > 0 ? 1 : 0, transform: 'translateY(0)' }} />
        <Tag x={940} y={260} start={L(0, 0.55)} color={C.violet} size={40}>the big triangle, corners still on</Tag>
        <Tag x={940} y={370} start={L(1, 0.2)} color={C.blue} size={40}>middle slice: 27√3</Tag>
        <Tag x={940} y={470} start={L(1, 0.45)} color={C.ink} size={40}>the biggest slice of all</Tag>
      </div>
      {/* D */}
      <div style={{ opacity: D }}>
        <CardHead tex="\text{D: }27\sqrt3" start={L(2, 0.1)} />
        <Rw x={940} y={250} tex="x+y+z=9\ \text{(middle slice)}" start={L(2, 0.3)} color={C.blue} size={50} />
        <Rw x={940} y={370} tex="x+y+z=8\ \text{(ours)}" start={L(2, 0.5)} color={C.primary} size={50} />
        <Tag x={940} y={720} start={L(2, 0.75)} color={C.ink} size={40}>4 : 5 is not halfway</Tag>
      </div>
      {/* A */}
      <div style={{ opacity: A }}>
        <CardHead tex="\text{A: }20\sqrt3" start={L(3, 0.1)} />
        <Rw x={940} y={250} tex="\dfrac{\sqrt3}{\boxed{\color{#ef4343}{2}}}\cdot8=4\sqrt3" start={L(3, 0.4)} color={C.red} />
        <Rw x={940} y={440} tex="\dfrac{\sqrt3}{4}\cdot8=2\sqrt3" start={L(3, 0.7)} color={C.green} />
        <Rw x={940} y={630} tex="32\sqrt3-3\cdot4\sqrt3=20\sqrt3" start={L(4, 0.35)} color={C.red} />
      </div>
      {/* B */}
      <div style={{ opacity: B }}>
        <CardHead tex="\text{B: }24\sqrt3" start={L(5, 0.1)} />
        <Tag x={940} y={260} start={L(5, 0.4)} color={C.red} size={40}>a full 2 by 2 square near A</Tag>
        <Rw x={940} y={380} tex="36-4-8=24" start={L(6, 0.15)} color={C.red} />
        <Tag x={940} y={520} start={L(6, 0.5)} color={C.ink} size={44}>only half a square!</Tag>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig aff={VD}>
          <Cube n={4} />
          <Diag g={G4} />
          <Dot3 p={PD} op={ease(f, L(1, 0.2), 10)} />
          <Lab3 p={PD} dx={-34} dy={-6} text="P" op={ease(f, L(1, 0.2), 10)} />
          <Lab3 p={O3} dx={-36} dy={14} text="A" />
          <Lab3 p={G4} dx={38} dy={-20} text="G" />
          <Lab3 p={[2, 0, 0]} dy={34} text="4" size={48} op={ease(f, L(0, 0.4), 10)} />
          <Txt x={600} y={650} text="Area = ?" color={C.primary} size={48} op={ease(f, L(1, 0.7), 12)} />
        </Fig>
      </Stage>
      <PromptCard x={940} y={150} w={940} size={46}>
        <span>Cube edge <b>4</b>. Same diagonal AG, same right-angle cut.</span>
      </PromptCard>
      <Tag x={940} y={430} start={L(1, 0.15)} color={C.primary} size={50}>AP : PG = 5 : 7</Tag>
      <Tag x={940} y={560} start={L(1, 0.6)} color={C.violet} size={50}>area of the slice = ?</Tag>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hex = ease(f, L(0, 0.75), 18);
  const tri = ease(f, L(1, 0.2), 18);
  const cor = ease(f, L(2, 0.2), 14);
  const off = ease(f, L(3, 0.2), 24);
  const dirs: Pt[] = [[90, 30], [-70, 16], [-56, -90]];
  return (
    <>
      <Stage>
        <Fig aff={VD}>
          <Cube n={4} />
          <Poly3 p={HEX4} fill={GREEN_FILL} stroke={C.primary} w={6} op={hex} />
          <Poly3 p={TRI5} fill={C.violetSoft} stroke={C.violet} w={6} op={tri * (1 - 0.9 * off)} />
          {CORNERS5.map((c, i) => (
            <g key={i} transform={`translate(${dirs[i][0] * off} ${dirs[i][1] * off})`} opacity={1 - off}>
              <Poly3 p={c} fill={RED_FILL} stroke={C.red} w={5} op={cor} />
            </g>
          ))}
          <Diag g={G4} />
          <Dot3 p={PD} />
          <Lab3 p={O3} dx={-36} dy={14} text="A" />
          <Lab3 p={G4} dx={38} dy={-20} text="G" />
        </Fig>
      </Stage>
      <Rw x={940} y={130} tex="\text{G: }4+4+4=12\Rightarrow\tfrac5{12}\cdot12=5" start={L(0, 0.15)} size={50} />
      <Rw x={940} y={230} tex="x+y+z=5" start={L(0, 0.6)} box size={56} />
      <Rw x={940} y={370} tex="s=5\sqrt2:\ \dfrac{\sqrt3}{4}\cdot50=12.5\sqrt3" start={L(1, 0.35)} size={50} color={C.violet} />
      <Rw x={940} y={520} tex="5-4=1,\ s=\sqrt2:\ \dfrac{\sqrt3}{4}\cdot2=\dfrac{\sqrt3}{2}" start={L(2, 0.35)} size={50} color={C.red} />
      <Rw x={940} y={680} tex="12.5\sqrt3-3\cdot\dfrac{\sqrt3}{2}=11\sqrt3" start={L(3, 0.2)} size={52} color={C.green} />
      <Snd at={at(scene, 3, 1) + 3} src={CHIME} volume={0.3} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const off = ease(f, L(1, 0.5), 24);
  const a = ease(f, L(1, 0.05), 14);
  const dirs: Pt[] = [[110, 40], [-80, 20], [-70, -110]];
  return (
    <>
      <Stage>
        <Fig aff={VB} s={0.78} tx={150} ty={150} bold={1.3}>
          <Cube />
          <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={6} op={ease(f, L(0, 0.3), 16)} />
          <Diag g={G6} />
          <Dot3 p={PA} />
        </Fig>
        <g opacity={a}>
          <Fig aff={VA} s={0.9} tx={840} ty={110} bold={1.2}>
            <Cube />
            <Poly3 p={TRI} fill={C.violetSoft} stroke={C.violet} w={6} op={1 - 0.9 * off} />
            <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={6} op={off} />
            {CORNERS.map((c, i) => (
              <g key={i} transform={`translate(${dirs[i][0] * off} ${dirs[i][1] * off})`} opacity={1 - off}>
                <Poly3 p={c} fill={RED_FILL} stroke={C.red} w={5} />
              </g>
            ))}
            <Diag g={G6} />
          </Fig>
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 150, top: 130, ...fadeUp(f, L(0, 0.1)), whiteSpace: 'nowrap' }}>
        <Tex tex="\perp\text{ long diagonal}\ \Rightarrow\ x+y+z=k" size={60} color={C.ink} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(false),
  'sol1-level': Sol1Level,
  'sol1-triangle': Sol1Triangle,
  'sol1-corners': Sol1Corners,
  'sol2-shadow': Sol2Shadow,
  'sol2-stretch': Sol2Stretch,
  traps: Traps,
  variant: Variant,
  try2: Pause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-11-30-cube-diagonal-slice-thumb`): cube, diagonal, green slice, purple big triangle with red corners. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <Tex tex="32\sqrt3" size={96} color={C.red} />?</span>]}>
    <svg viewBox="120 270 700 580" style={{ width: '100%', height: '100%' }}>
      <Fig aff={VA} bold={1.7}>
        <Cube />
        <Poly3 p={TRI} fill={C.violetSoft} stroke={C.violet} w={6} />
        {CORNERS.map((c, i) => <Poly3 key={i} p={c} fill={RED_FILL} stroke={C.red} w={5} />)}
        <Poly3 p={HEX} fill={GREEN_FILL} stroke={C.primary} w={6} />
        <Diag g={G6} />
        <Dot3 p={PA} r={13} />
      </Fig>
    </svg>
  </ThumbFrame>
);

export type { Scene };
