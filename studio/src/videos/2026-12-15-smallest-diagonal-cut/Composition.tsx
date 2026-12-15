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

export const SLUG = '2026-12-15-smallest-diagonal-cut';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (same numbers as verify.py) ----------
type V3 = [number, number, number];
type Aff = { o: Pt; ex: Pt; ey: Pt; ez: Pt };
/** Oblique view S(x,y,z) = (200+100x+55y, 820-35y-100z) for edge 4; other edges scaled to the same size on screen. */
const AFF = (n = 4): Aff => {
  const k = 4 / n;
  return { o: [200, 770], ex: [100 * k, 0], ey: [55 * k, -35 * k], ez: [0, -100 * k] };
};
const AFF_T: Aff = { o: [140, 640], ex: [75, 0], ey: [40, -25], ez: [0, -75] }; // thumbnail
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mk = (a: Aff) => (p: V3): Pt => [a.o[0] + p[0] * a.ex[0] + p[1] * a.ey[0] + p[2] * a.ez[0], a.o[1] + p[0] * a.ex[1] + p[1] * a.ey[1] + p[2] * a.ez[1]];

const A3: V3 = [0, 0, 0];
const B3: V3 = [4, 0, 0];
const C3: V3 = [4, 4, 0];
const D3: V3 = [0, 4, 0];
const E3: V3 = [0, 0, 4];
const F3: V3 = [4, 0, 4];
const G3: V3 = [4, 4, 4];
const H3: V3 = [0, 4, 4];
const O3: V3 = [2, 2, 2];
const MCG: V3 = [4, 4, 2];
const Pt3 = (t: number, n = 4): V3 => [n, 0, t];
const Qt3 = (t: number, n = 4): V3 => [0, n, n - t];
const cut = (t: number, n = 4): V3[] => [A3, Pt3(t, n), [n, n, n], Qt3(t, n)];
const foot = (p: V3): V3 => {
  const s = (p[0] + p[1] + p[2]) / 3;
  return [s, s, s];
};
const T_C = 2 - Math.sqrt(6) / 2; // a real cut with area 12*sqrt(3) (verify.py)

const GREEN_FILL = 'rgba(12, 194, 129, 0.35)';
const OK_FILL = 'rgba(33, 196, 93, 0.5)';
const RED_FILL = 'rgba(239, 67, 67, 0.40)';
const CHEESE = 'rgba(250, 204, 21, 0.38)';
const EDGE = '#9aa3b5';

// ---------- figure primitives (SVG, inside <Stage>) ----------
const Ctx = createContext<{ pr: (p: V3) => Pt; k: number; n: number }>({ pr: mk(AFF()), k: 1, n: 4 });

type FigProps = { aff?: Aff; n?: number; s?: number; tx?: number; ty?: number; bold?: number; op?: number; children: React.ReactNode };
/** A figure: a projection zoomed by s and moved by (tx, ty); strokes keep their size. */
const Fig: React.FC<FigProps> = ({ aff, n = 4, s = 1, tx = 0, ty = 0, bold = 1, op = 1, children }) => (
  <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={op}>
    <Ctx.Provider value={{ pr: mk(aff ?? AFF(n)), k: bold / s, n }}>{children}</Ctx.Provider>
  </g>
);

const pts = (a: Pt[]) => a.map((p) => `${p[0]},${p[1]}`).join(' ');
const dashK = (dash: string | undefined, k: number) => (dash ? dash.split(' ').map((d) => Number(d) * k).join(' ') : undefined);

const Poly3: React.FC<{ p: V3[]; fill?: string; stroke?: string; w?: number; op?: number; dash?: string }> = ({ p, fill = 'none', stroke = 'none', w = 5, op = 1, dash }) => {
  const { pr, k } = useContext(Ctx);
  if (op <= 0) return null;
  return <polygon points={pts(p.map(pr))} fill={fill} stroke={stroke} strokeWidth={w * k} strokeDasharray={dashK(dash, k)} opacity={op} strokeLinejoin="round" />;
};

const Seg3: React.FC<{ a: V3; b: V3; color?: string; w?: number; dash?: string; p?: number; op?: number; cap?: 'round' | 'butt' }> = ({ a, b, color = C.ink, w = 5, dash, p = 1, op = 1, cap = 'round' }) => {
  const { pr, k } = useContext(Ctx);
  if (p <= 0 || op <= 0) return null;
  const A = pr(a);
  const B = pr(b);
  return <line x1={A[0]} y1={A[1]} x2={lerp(A[0], B[0], p)} y2={lerp(A[1], B[1], p)} stroke={color} strokeWidth={w * k} strokeLinecap={cap} strokeDasharray={dashK(dash, k)} opacity={op} />;
};

const Dot3: React.FC<{ p: V3; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 10, op = 1 }) => {
  const { pr, k } = useContext(Ctx);
  if (op <= 0) return null;
  const q = pr(p);
  return <circle cx={q[0]} cy={q[1]} r={r * k} fill={color} stroke="#fff" strokeWidth={3 * k} opacity={op} />;
};

const halo = { paintOrder: 'stroke', stroke: C.bg, strokeWidth: 8, strokeLinejoin: 'round' } as const;

const Lab3: React.FC<{ p: V3; dx?: number; dy?: number; text: string; color?: string; size?: number; op?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, dx = 0, dy = 0, text, color = C.ink, size = 44, op = 1, anchor = 'middle' }) => {
  const { pr, k } = useContext(Ctx);
  if (op <= 0) return null;
  const q = pr(p);
  return (
    <text x={q[0] + dx * k} y={q[1] + dy * k} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size * k} textAnchor={anchor} dominantBaseline="middle" {...halo} strokeWidth={8 * k}>
      {text}
    </text>
  );
};

/** Plain-screen halo text (inside <Stage>, no projection). */
const Txt: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; op?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, color = C.ink, size = 44, op = 1, anchor = 'middle' }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" {...halo}>
      {text}
    </text>
  );

/** Cube wireframe; the three edges at D (0,n,0) are hidden (dashed). */
const Cube: React.FC<{ op?: number; w?: number }> = ({ op = 1, w = 4 }) => {
  const { n } = useContext(Ctx);
  const vs: V3[] = [];
  for (const x of [0, n]) for (const y of [0, n]) for (const z of [0, n]) vs.push([x, y, z]);
  const edges: [V3, V3][] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    if (vs[i].filter((c, t) => c !== vs[j][t]).length === 1) edges.push([vs[i], vs[j]]);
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

const Diag: React.FC<{ p?: number; op?: number; color?: string; w?: number }> = ({ p = 1, op = 1, color = C.amber, w = 6 }) => {
  const { n } = useContext(Ctx);
  return <Seg3 a={A3} b={[n, n, n]} color={color} w={w} dash="18 12" p={p} op={op} />;
};

/** Equal-length ticks across a segment. */
const Marks: React.FC<{ a: V3; b: V3; t?: number; n?: number; color?: string; op?: number }> = ({ a, b, t = 0.5, n = 1, color = C.ink, op = 1 }) => {
  const { pr, k } = useContext(Ctx);
  if (op <= 0) return null;
  const A = pr(a);
  const B = pr(b);
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const u = [(B[0] - A[0]) / len, (B[1] - A[1]) / len];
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

/** Vertex letters of the 4-cube. */
const Letters: React.FC<{ which: string; op?: number }> = ({ which, op = 1 }) => {
  const L: Record<string, [V3, number, number]> = {
    A: [A3, -36, 6], B: [B3, 34, 24], C: [C3, 38, 6], D: [D3, -34, 0],
    E: [E3, -36, -6], F: [F3, 36, -6], G: [G3, 38, -20], H: [H3, -30, -26],
  };
  return (
    <>
      {which.split('').map((c) => (
        <Lab3 key={c} p={L[c][0]} dx={L[c][1]} dy={L[c][2]} text={c} op={op} />
      ))}
    </>
  );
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

const CH_LET = ['A', 'B', 'C', 'D', 'E'];
const CH_TEX = ['16', '8\\sqrt6', '12\\sqrt3', '16\\sqrt2', '16\\sqrt3'];
/** Answer choices; chip i lights up (violet border) over the window [lit(i), lit(i)+len) when `lit` is given. */
const ChoiceRow: React.FC<{ x: number; y: number; start: number; lit?: (i: number) => number; len?: number }> = ({ x, y, start, lit, len = 40 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, display: 'flex', flexWrap: 'wrap', gap: 20, ...fadeUp(f, start) }}>
      {CH_TEX.map((t, i) => {
        const on = lit ? ease(f, lit(i), 6) * (1 - ease(f, lit(i) + len, 8)) : 0;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: C.card, borderRadius: 22, padding: '10px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `5px solid ${on > 0.5 ? C.violet : 'transparent'}`, transform: `scale(${1 + 0.08 * on})` }}>
            <span style={{ color: C.violet, fontWeight: 900 }}>{CH_LET[i]}</span>
            <Tex tex={t} size={54} />
          </div>
        );
      })}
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

/** A padlock (screen coordinates, inside <Stage>). */
const Lock: React.FC<{ x: number; y: number; op?: number }> = ({ x, y, op = 1 }) => (
  <g opacity={op} transform={`translate(${x} ${y})`}>
    <path d="M -16 -4 L -16 -22 A 16 16 0 0 1 16 -22 L 16 -4" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    <rect x={-26} y={-6} width={52} height={40} rx={9} fill={C.ink} />
    <circle cx={0} cy={13} r={6} fill="#fff" />
  </g>
);

// ---------- true-shape rhombus (flat panel, right angle at the centre is real here) ----------
type RhProps = { cx: number; cy: number; u: number; op?: number; fill?: string; d1?: string; d2?: string; side?: string; show?: { d1?: number; d2?: number; sides?: number; right?: number; ticks?: number; name?: number } };
const Rhombus: React.FC<RhProps> = ({ cx, cy, u, op = 1, fill = OK_FILL, d1, d2, side, show = {} }) => {
  const { d1: s1 = 1, d2: s2 = 1, sides = 1, right = 1, ticks = 1, name = 0 } = show;
  const hx = 2 * Math.sqrt(3) * u;
  const hy = 2 * Math.sqrt(2) * u;
  const Ap: Pt = [cx - hx, cy];
  const Gp: Pt = [cx + hx, cy];
  const Pp: Pt = [cx, cy - hy];
  const Qp: Pt = [cx, cy + hy];
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const sidesArr: [Pt, Pt, number, number][] = [[Ap, Pp, -1, -1], [Pp, Gp, 1, -1], [Gp, Qp, 1, 1], [Qp, Ap, -1, 1]];
  return (
    <g opacity={op}>
      <polygon points={pts([Ap, Pp, Gp, Qp])} fill={fill} stroke={C.green} strokeWidth={6} strokeLinejoin="round" opacity={sides} />
      <line x1={Ap[0]} y1={cy} x2={lerp(Ap[0], Gp[0], s1)} y2={cy} stroke={C.amber} strokeWidth={7} strokeDasharray="18 12" />
      <line x1={cx} y1={Pp[1]} x2={cx} y2={lerp(Pp[1], Qp[1], s2)} stroke={C.violet} strokeWidth={7} />
      {right > 0 && <path d={`M ${cx + 34} ${cy} L ${cx + 34} ${cy - 34} L ${cx} ${cy - 34}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={right} />}
      {ticks > 0 &&
        sidesArr.map(([a, b], i) => {
          const m = mid(a, b);
          const d = [b[0] - a[0], b[1] - a[1]];
          const l = Math.hypot(d[0], d[1]);
          const nr = [-d[1] / l, d[0] / l];
          const ux = d[0] / l;
          const uy = d[1] / l;
          return (
            <g key={i} opacity={ticks} stroke={C.ink} strokeWidth={5} strokeLinecap="round">
              {[-6, 6].map((o) => (
                <line key={o} x1={m[0] + ux * o - nr[0] * 14} y1={m[1] + uy * o - nr[1] * 14} x2={m[0] + ux * o + nr[0] * 14} y2={m[1] + uy * o + nr[1] * 14} />
              ))}
            </g>
          );
        })}
      <Txt x={Ap[0] - 34} y={Ap[1]} text="A" />
      <Txt x={Gp[0] + 34} y={Gp[1]} text="G" />
      <Txt x={Pp[0]} y={Pp[1] - 36} text="P" />
      <Txt x={Qp[0]} y={Qp[1] + 38} text="Q" />
      {d1 && <Txt x={cx - hx / 2} y={cy + 38} text={d1} color="#c47f00" size={46} op={s1} />}
      {d2 && <Txt x={cx + 12} y={cy + hy * 0.3} text={d2} color={C.violet} size={46} anchor="start" op={s2} />}
      {side && (
        <>
          <Txt x={(Ap[0] + Pp[0]) / 2 - 66} y={(Ap[1] + Pp[1]) / 2 - 24} text={side} size={44} op={sides * name} />
          <Txt x={(Pp[0] + Gp[0]) / 2 + 66} y={(Pp[1] + Gp[1]) / 2 - 24} text={side} size={44} op={sides * name} />
          <Txt x={(Gp[0] + Qp[0]) / 2 + 66} y={(Gp[1] + Qp[1]) / 2 + 26} text={side} size={44} op={sides * name} />
          <Txt x={(Qp[0] + Ap[0]) / 2 - 66} y={(Qp[1] + Ap[1]) / 2 + 26} text={side} size={44} op={sides * name} />
        </>
      )}
    </g>
  );
};

// ---------- down-the-diagonal hexagon (true view from G toward A) ----------
const HV: Record<string, Pt> = { F: [194, 305], E: [480, 140], H: [766, 305], D: [766, 635], C: [480, 800], B: [194, 635] };
const HC: Pt = [480, 470];
const HORDER = ['F', 'E', 'H', 'D', 'C', 'B'];
const HLAB: Record<string, [number, number]> = { F: [-40, -22], E: [0, -42], H: [40, -22], D: [42, 24], C: [0, 44], B: [-40, 24] };
const hexP = (t: number): Pt => [194, 635 - t * 82.5]; // P on side BF at height t (0 = B, 4 = F)

type HexProps = { s?: number; tx?: number; ty?: number; draw?: number; spokes?: number; hl?: number; t?: number | null; ph?: number; right?: number; centre?: number; letters?: number; op?: number; pColor?: string; hColor?: string };
const HexView: React.FC<HexProps> = ({ s = 1, tx = 0, ty = 0, draw = 1, spokes = 1, hl = 0, t = null, ph = 0, right = 0, centre = 1, letters = 1, op = 1, pColor = C.ink, hColor = C.violet }) => {
  const k = 1 / s;
  const edges = HORDER.map((a, i) => [HV[a], HV[HORDER[(i + 1) % 6]]] as [Pt, Pt]);
  const solid = ['C', 'H', 'F'];
  return (
    <g transform={`translate(${tx} ${ty - 30 * s}) scale(${s})`} opacity={op}>
      <polygon points={pts(HORDER.map((c) => HV[c]))} fill="rgba(255,255,255,0.7)" opacity={draw > 0.95 ? 1 : 0} />
      {edges.map(([a, b], i) => {
        const p = Math.max(0, Math.min(1, draw * 6 - i));
        return p <= 0 ? null : <line key={i} x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={EDGE} strokeWidth={6 * k} strokeLinecap="round" />;
      })}
      {HORDER.map((c) => (
        <line key={c} x1={HC[0]} y1={HC[1]} x2={lerp(HC[0], HV[c][0], spokes)} y2={lerp(HC[1], HV[c][1], spokes)} stroke={solid.includes(c) ? C.ink : EDGE} strokeWidth={5 * k} strokeDasharray={solid.includes(c) ? undefined : `${14 * k} ${10 * k}`} opacity={spokes > 0 ? 1 : 0} />
      ))}
      {hl > 0 && <line x1={HV.B[0]} y1={HV.B[1]} x2={lerp(HV.B[0], HV.F[0], hl)} y2={lerp(HV.B[1], HV.F[1], hl)} stroke={C.amber} strokeWidth={14 * k} strokeLinecap="round" />}
      {t !== null && (
        <>
          <line x1={HC[0]} y1={HC[1]} x2={hexP(t)[0]} y2={hexP(t)[1]} stroke={hColor} strokeWidth={9 * k} strokeLinecap="round" />
          <circle cx={hexP(t)[0]} cy={hexP(t)[1]} r={14 * k} fill={pColor} stroke="#fff" strokeWidth={3 * k} />
          {right > 0 && <path d={`M ${194 + 30 * k} ${hexP(t)[1]} L ${194 + 30 * k} ${hexP(t)[1] + 30 * k} L 194 ${hexP(t)[1] + 30 * k}`} fill="none" stroke={C.ink} strokeWidth={5 * k} opacity={right} />}
          <text x={hexP(t)[0] + 40 * k} y={hexP(t)[1] - 30 * k} opacity={ph} fill={pColor} fontFamily={NUNITO} fontWeight={900} fontSize={44 * k} textAnchor="middle" dominantBaseline="middle" {...halo} strokeWidth={8 * k}>P</text>
        </>
      )}
      {centre > 0 && (
        <g opacity={centre}>
          <circle cx={HC[0] + 12 * k} cy={HC[1] + 12 * k} r={34 * k} fill="#fff" stroke={C.amber} strokeWidth={5 * k} strokeDasharray={`${8 * k} ${6 * k}`} />
          <circle cx={HC[0]} cy={HC[1]} r={34 * k} fill="#fff" stroke={C.ink} strokeWidth={5 * k} />
          <text x={HC[0]} y={HC[1] + 2 * k} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={42 * k} textAnchor="middle" dominantBaseline="middle">G</text>
        </g>
      )}
      {letters > 0 &&
        HORDER.map((c) => (
          <text key={c} x={HV[c][0] + HLAB[c][0] * k} y={HV[c][1] + HLAB[c][1] * k} opacity={letters} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={44 * k} textAnchor="middle" dominantBaseline="middle" {...halo} strokeWidth={8 * k}>
            {c}
          </text>
        ))}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = 1.0 + 0.6 * Math.sin(f / 16);
  const q = pop(f, L(1, 0.2));
  const knife = ease(f, 4, 14);
  return (
    <Stage>
      <Fig s={1.15} tx={373} ty={-95}>
        <Poly3 p={[A3, B3, F3, E3]} fill={CHEESE} />
        <Poly3 p={[B3, C3, G3, F3]} fill={CHEESE} />
        <Poly3 p={[E3, F3, G3, H3]} fill={CHEESE} />
        <Cube />
        <Poly3 p={cut(t)} fill={GREEN_FILL} stroke={C.primary} w={6} op={knife} />
        <Diag />
        <Lab3 p={A3} dx={-36} dy={6} text="A" />
        <Lab3 p={G3} dx={38} dy={-20} text="G" />
        <Lab3 p={O3} dx={0} dy={0} text="?" size={90} color={C.red} op={q} />
      </Fig>
    </Stage>
  );
};

const QTEXT = 'A cube has edge length 4. A plane contains one of the cube’s space diagonals and cuts the cube into two pieces. What is the smallest possible area of the cut?';

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const four = ease(f, L(0, 0.5), 12);
  const diag = ease(f, L(1, 0.2), 40);
  const ul = ease(f, L(2, 0.3), 24);
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Diag p={diag} />
          <Lab3 p={A3} dx={-36} dy={6} text="A" />
          <Lab3 p={G3} dx={38} dy={-20} text="G" op={diag} />
          <Lab3 p={[2, 0, 0]} dy={36} text="4" size={48} color={C.primary} op={four} />
        </Fig>
      </Stage>
      <PromptCard x={1000} y={110} w={880} size={42}>
        <span>
          A cube has edge length 4. A plane contains one of the cube&apos;s space diagonals and cuts the cube into two pieces. What is the{' '}
          <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ul * 100}% 100%`, backgroundRepeat: 'no-repeat', fontWeight: 900, color: C.primary }}>smallest possible area</span> of the cut?
        </span>
      </PromptCard>
      <ChoiceRow x={1000} y={560} start={L(3, 0)} lit={(i) => L(3, 0.1 + 0.17 * i)} len={Math.round(scene.lines[3].frames * 0.17)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulse = ease(f, L(0, 0.1), 10) * (1 - ease(f, L(1, 0), 10)) * (0.5 + 0.5 * Math.sin((f - L(0)) / 4));
  // L1: the knife plane turns around AG: rectangle ABGH -> slanted -> rectangle AFGD
  const turn = ease(f, L(1, 0.15), Math.round(scene.lines[1].frames * 0.7));
  const t = 4 * turn;
  const showCut = ease(f, L(1, 0), 10);
  return (
    <>
      <Stage>
        <Fig>
          <Cube />
          <Poly3 p={cut(t)} fill={GREEN_FILL} stroke={C.primary} w={6} op={showCut} />
          <Diag w={6 + 6 * pulse} color={pulse > 0.4 ? '#e08a00' : C.amber} />
          <Dot3 p={O3} color={C.amber} r={10 + 6 * pulse} op={ease(f, L(0, 0.3), 10)} />
          <Lab3 p={A3} dx={-36} dy={6} text="A" />
          <Lab3 p={G3} dx={38} dy={-20} text="G" />
          <Lab3 p={O3} dx={-80} dy={36} text="middle" size={40} color="#c47f00" op={ease(f, L(0, 0.4), 10) * (1 - showCut)} />
        </Fig>
      </Stage>
      <Tag x={1000} y={200} start={L(1, 0.1)} color={C.primary}>the knife turns around AG</Tag>
      <Tag x={1000} y={380} start={L(2, 0.15)} color={C.ink} size={50}>smallest area = ?</Tag>
    </>
  );
};

const Pause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant && <Stage>
        <Fig n={6}>
          <Cube />
          <Diag />
          <Lab3 p={A3} dx={-36} dy={6} text="A" />
          <Lab3 p={variant ? [6, 6, 6] : G3} dx={38} dy={-20} text="G" />
          {variant && <Lab3 p={[3, 0, 0]} dy={36} text="6" size={48} color={C.primary} />}
          {!variant && <Lab3 p={[2, 0, 0]} dy={36} text="4" size={48} color={C.primary} />}
        </Fig>
      </Stage>}
      <div style={{ position: 'absolute', left: 1000, top: 100, width: 880, fontSize: 42, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {variant ? 'A cube has edge length 6. A plane contains one of its space diagonals. What is the smallest possible area of the cut?' : QTEXT}
      </div>
      {!variant && <ChoiceRow x={1000} y={330} start={8} />}
      <Countdown scene={scene} seconds={5} x={variant ? 1440 : 480} y={560} tick={TICK} />
    </>
  );
};

const Sol1Rect: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sh = ease(f, L(0, 0.2), 16);
  const lab = ease(f, L(1, 0.2), 10);
  const ab = ease(f, L(2, 0.15), 10);
  const bg = ease(f, L(2, 0.55), 14);
  return (
    <>
      <Stage>
        <Fig>
          <Poly3 p={[A3, B3, G3, H3]} fill={GREEN_FILL} stroke={C.primary} w={6} op={sh} />
          <Cube />
          <Diag />
          <Seg3 a={A3} b={B3} color={C.violet} w={10} op={ab} />
          <Seg3 a={B3} b={G3} color={C.red} w={10} p={bg} />
          <Letters which="AG" />
          <Letters which="BH" op={lab} />
          <Lab3 p={[2, 0, 0]} dy={38} text="4" size={50} color={C.violet} op={ab} />
          <Lab3 p={[4, 2, 2]} dx={74} dy={34} text={'4√2'} size={50} color={C.red} op={bg} />
        </Fig>
      </Stage>
      <Tag x={1000} y={150} start={L(1, 0.3)} color={C.primary}>rectangle ABGH</Tag>
      <Tag x={1000} y={290} start={L(2, 0.5)} color={C.red} size={40}>BG: a diagonal of face BCGF</Tag>
      <Rw x={1000} y={450} tex={'4 \\times 4\\sqrt2 = 16\\sqrt2 \\approx 22.6'} start={L(3, 0.35)} size={60} />
      <Tag x={1000} y={600} start={L(3, 0.7)} color={C.green} size={44}>rectangle: 16√2</Tag>
    </>
  );
};

const T_SLIDE = 1.2;
const Sol1Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = T_SLIDE * ease(f, L(0, 0.12), 80);
  const P = Pt3(t);
  const Q = Qt3(t);
  const pOn = ease(f, L(0, 0.55), 10);
  const qOn = ease(f, L(1, 0.1), 10);
  const qHi = ease(f, L(1, 0.2), 10) * (1 - ease(f, L(1, 0.85), 10));
  const pq = ease(f, L(2, 0.1), 20);
  const halves = ease(f, L(2, 0.45), 12);
  const split = ease(f, L(3, 0.2), 16);
  const hh = ease(f, L(4, 0.35), 24);
  const lock = ease(f, L(7, 0.1), 12);
  const circ = ease(f, L(7, 0.5), 14);
  const FP = foot(P);
  const FQ = foot(Q);
  return (
    <>
      <Stage>
        <Fig>
          <Poly3 p={cut(t)} fill={GREEN_FILL} stroke={C.primary} w={6} op={1 - 0.75 * split} />
          <Poly3 p={[A3, P, G3]} fill={C.violetSoft} op={split} />
          <Poly3 p={[A3, G3, Q]} fill="rgba(60,131,246,0.16)" op={split} />
          <Cube />
          <Poly3 p={cut(t)} stroke={C.primary} w={6} />
          <Diag />
          <Seg3 a={P} b={Q} color={C.ink} w={5} p={pq} />
          <Marks a={A3} b={O3} n={1} color={C.ink} op={halves} />
          <Marks a={O3} b={G3} n={1} color={C.ink} op={halves} />
          <Marks a={P} b={O3} n={2} color={C.ink} op={halves} />
          <Marks a={O3} b={Q} n={2} color={C.ink} op={halves} />
          <Seg3 a={P} b={FP} color={C.violet} w={9} dash="12 8" p={hh} />
          <Seg3 a={Q} b={FQ} color={C.violet} w={9} dash="12 8" p={hh} />
          <Dot3 p={O3} color={C.amber} op={pq} />
          <Dot3 p={P} color={C.primary} r={12} op={pOn} />
          <Dot3 p={Q} color={C.primary} r={12 + 4 * qHi} op={qOn} />
          <Lab3 p={P} dx={40} dy={8} text="P" color={C.primary} op={pOn} />
          <Lab3 p={Q} dx={-36} dy={0} text="Q" color={C.primary} op={qOn} />
          <Lab3 p={O3} dx={-4} dy={-34} text="O" size={40} op={pq} />
          <Lab3 p={lerp3(P, FP, 0.5)} dx={-30} dy={8} text="h" color={C.violet} size={50} op={hh} />
          <Lab3 p={lerp3(Q, FQ, 0.5)} dx={30} dy={0} text="h" color={C.violet} size={50} op={hh} />
          <Letters which="AG" />
        </Fig>
        <Lock x={1030} y={540} op={lock} />
      </Stage>
      <Tag x={1000} y={120} start={L(2, 0.5)} color={C.primary} size={44}>parallelogram</Tag>
      <Rw x={1000} y={250} tex={'\\text{Area} = AG \\times h'} start={L(5, 0.3)} size={62} />
      <Rw x={1000} y={400} tex={'AG = \\sqrt{16+16+16} = 4\\sqrt3'} start={L(6, 0.25)} size={50} />
      <Tag x={1080} y={510} start={L(7, 0.1)} color={C.ink} size={40} op={lock}>AG is fixed</Tag>
      <Tag x={1000} y={620} start={L(7, 0.5)} color={C.violet} size={48} op={circ}>make h small!</Tag>
    </>
  );
};

const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const Sol1Look: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = ease(f, L(0, 0.3), 26);
  const draw = ease(f, L(0, 0.45), 45);
  const spokes = ease(f, L(1, 0.5), 30);
  const centre = ease(f, L(1, 0.55), 12);
  const hl = ease(f, L(2, 0.2), 24);
  // P slides along BF with the h segment: L3 up to F, L4 back down, L5 settles at the midpoint
  const up = ease(f, L(3, 0.05), Math.round(scene.lines[3].frames * 0.9));
  const down = ease(f, L(4, 0.05), Math.round(scene.lines[4].frames * 0.9));
  const settle = ease(f, L(5, 0.05), Math.round(scene.lines[5].frames * 0.5));
  let t = 4 * up;
  t = lerp(t, 0.3, down);
  t = lerp(t, 2, settle);
  const pOn = ease(f, L(3, 0.0), 8);
  const snap = ease(f, L(5, 0.6), 10);
  return (
    <>
      <Stage>
        <Fig op={1 - v}>
          <Cube />
          <Poly3 p={cut(T_SLIDE)} fill={GREEN_FILL} stroke={C.primary} w={6} />
          <Diag />
          <Letters which="AG" />
        </Fig>
        <HexView draw={draw} spokes={spokes} centre={centre} hl={hl} t={pOn > 0 ? t : null} ph={pOn} right={snap} letters={draw > 0.3 ? 1 : 0} op={v} />
      </Stage>
      <Tag x={1000} y={130} start={L(0, 0.4)} color={C.ink} size={44}>look from G down to A</Tag>
      <Tag x={1000} y={270} start={L(1, 0.55)} color={C.amber} size={44}>G in front, A behind</Tag>
      <Tag x={1000} y={410} start={L(2, 0.3)} color="#c47f00" size={44}>side BF</Tag>
      <Rw x={1000} y={540} tex={'h = \\text{distance from center to } P'} start={L(4, 0.25)} size={54} color={C.violet} />
      <Tag x={1000} y={690} start={L(5, 0.6)} color={C.green} size={46}>closest point: midpoint of BF</Tag>
    </>
  );
};

const Sol1H: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const PM: V3 = [4, 0, 2];
  const QM: V3 = [0, 4, 2];
  const base = ease(f, 0, 20);
  const top = ease(f, L(1, 0.15), 20);
  const bo = ease(f, L(1, 0.7), 14);
  const ans = ease(f, L(5, 0.3), 14);
  const rt = ease(f, L(0, 0.5), 12);
  // top view (flat): square 80 px per unit
  const tv = (x: number, y: number): Pt => [1150 + 64 * x, 680 - 64 * y];
  const TA = tv(0, 0);
  const TB = tv(4, 0);
  const TC = tv(4, 4);
  const TD = tv(0, 4);
  const TO = tv(2, 2);
  return (
    <>
      <Stage>
        <Fig op={base}>
          <Poly3 p={cut(2)} fill={lerpColor(ans)} stroke={ans > 0.5 ? C.green : C.primary} w={6} />
          <Cube />
          <Poly3 p={cut(2)} stroke={ans > 0.5 ? C.green : C.primary} w={7} />
          <Diag />
          <Seg3 a={[4, 0, 0]} b={PM} color={C.muted} w={5} dash="8 8" />
          <Seg3 a={[2, 2, 0]} b={O3} color={C.muted} w={5} dash="8 8" />
          <Seg3 a={O3} b={PM} color={C.violet} w={10} />
          <Dot3 p={O3} color={C.amber} />
          <Seg3 a={[2.26, 2.26, 2.26]} b={[2.58, 1.94, 2.26]} color={C.ink} w={4} op={rt} />
          <Seg3 a={[2.32, 1.68, 2]} b={[2.58, 1.94, 2.26]} color={C.ink} w={4} op={rt} />
          <Dot3 p={PM} color={C.primary} r={12} />
          <Dot3 p={QM} color={C.primary} r={12} />
          <Lab3 p={PM} dx={40} dy={8} text="P" color={C.primary} />
          <Lab3 p={QM} dx={-36} dy={0} text="Q" color={C.primary} />
          <Lab3 p={O3} dx={-4} dy={-34} text="O" size={40} />
          <Lab3 p={lerp3([4, 0, 0], PM, 0.5)} dx={-28} dy={0} text="2" size={44} color={C.muted} />
          <Lab3 p={lerp3([2, 2, 0], O3, 0.5)} dx={-28} dy={0} text="2" size={44} color={C.muted} />
          <Letters which="AGB" />
        </Fig>
        <g opacity={top}>
          <rect x={TA[0]} y={TD[1]} width={256} height={256} fill="rgba(255,255,255,0.8)" stroke={EDGE} strokeWidth={6} />
          <line x1={TB[0]} y1={TB[1]} x2={TD[0]} y2={TD[1]} stroke={EDGE} strokeWidth={5} strokeDasharray="12 9" />
          <line x1={TO[0]} y1={TO[1]} x2={lerp(TO[0], TB[0], bo)} y2={lerp(TO[1], TB[1], bo)} stroke={C.violet} strokeWidth={10} strokeLinecap="round" />
          <circle cx={TO[0]} cy={TO[1]} r={11} fill={C.amber} stroke="#fff" strokeWidth={3} />
          <circle cx={TB[0]} cy={TB[1]} r={13} fill={C.primary} stroke="#fff" strokeWidth={3} />
          <Txt x={TA[0] - 34} y={TA[1] + 6} text="A" />
          <Txt x={TB[0] + 140} y={TB[1] + 4} text="P (above B)" color={C.primary} />
          <Txt x={TC[0] + 34} y={TC[1]} text="C" />
          <Txt x={TD[0] - 34} y={TD[1]} text="D" />
          <Txt x={TO[0] - 8} y={TO[1] - 34} text="O" size={40} />
          <Txt x={TO[0] + 80} y={TO[1] + 40} text={'2√2'} color={C.violet} size={46} op={bo} />
          <Txt x={TA[0] + 160} y={TA[1] + 54} text="top view" color={C.muted} size={40} />
        </g>
      </Stage>
      <Rw x={1000} y={90} tex={'h = \\dfrac12 \\cdot 4\\sqrt2 = 2\\sqrt2'} start={L(2, 0.35)} size={58} />
      <Rw x={1000} y={330} tex={'\\text{OP} \\perp \\text{AG, so OP} = h'} start={L(0, 0.5)} size={50} color={C.violet} />
      <Rw x={1000} y={240} tex={'\\text{Area} = 4\\sqrt3 \\times 2\\sqrt2 = 8\\sqrt6'} start={L(3, 0.3)} size={58} />
      <Rw x={1000} y={768} tex={'8\\sqrt6 \\approx 19.6 \\;<\\; 16\\sqrt2 \\approx 22.6'} start={L(4, 0.3)} size={54} />
      <Badge x={1530} y={440} start={L(5, 0.3)} />
      <Snd at={L(5, 0.9)} src={CHIME} />
    </>
  );
};

const lerpColor = (a: number) => (a > 0.5 ? OK_FILL : GREEN_FILL);

const Badge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 40, padding: '14px 40px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 80, fontWeight: 900, transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <span>B</span>
      <Tex tex="8\sqrt6" size={86} color="#fff" />
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const PM: V3 = [4, 0, 2];
  const QM: V3 = [0, 4, 2];
  const t1 = ease(f, L(1, 0.1), 16);
  const t2 = ease(f, L(2, 0.1), 16);
  const rh = ease(f, L(3, 0.45), 20);
  const ticks = ease(f, L(3, 0.2), 12);
  const old = 1 - ease(f, L(3, 0.2), 12);
  const fAG = ease(f, L(5, 0.2), 14);
  const fPQ = ease(f, L(6, 0.2), 14);
  const lvl = ease(f, L(6, 0.5), 12);
  const chk = ease(f, L(7, 0.6), 14) * (1 - ease(f, L(8, 0.05), 10));
  const tip = ease(f, L(8, 0.1), 14);
  return (
    <>
      <Stage>
        <Fig>
          <Poly3 p={cut(2)} fill={GREEN_FILL} stroke={C.primary} w={7} />
          <Poly3 p={[A3, B3, PM]} fill="rgba(123,97,255,0.22)" stroke={C.violet} w={6} op={t1} />
          <Poly3 p={[PM, MCG, G3]} fill="rgba(60,131,246,0.22)" stroke={C.blue} w={6} op={t2} />
          <Cube />
          <Poly3 p={cut(2)} stroke={C.primary} w={7} />
          <Diag w={6 + 5 * fAG} />
          <Seg3 a={PM} b={QM} color={C.violet} w={8} p={fPQ} />
          <Marks a={A3} b={PM} n={2} op={ticks} />
          <Marks a={PM} b={G3} n={2} op={ticks} />
          <Marks a={G3} b={QM} n={2} op={ticks} />
          <Marks a={QM} b={A3} n={2} op={ticks} />
          <Dot3 p={PM} color={C.primary} r={12} />
          <Dot3 p={QM} color={C.primary} r={12} />
          <Lab3 p={PM} dx={40} dy={8} text="P" color={C.primary} />
          <Lab3 p={QM} dx={-36} dy={0} text="Q" color={C.primary} />
          <Lab3 p={lerp3(A3, B3, 0.5)} dy={36} text="4" size={46} color={C.violet} op={t1} />
          <Lab3 p={lerp3(B3, PM, 0.5)} dx={-30} dy={0} text="2" size={46} color={C.violet} op={t1} />
          <Lab3 p={lerp3(PM, MCG, 0.5)} dx={28} dy={20} text="4" size={46} color={C.blue} op={t2} />
          <Lab3 p={lerp3(MCG, G3, 0.5)} dx={30} dy={0} text="2" size={46} color={C.blue} op={t2} />
          <Letters which="AGB" />
        </Fig>
        <Rhombus cx={1358} cy={340} u={60} op={rh} d1={'4√3'} d2={'4√2'} side={'√20'} show={{ d1: fAG, d2: fPQ, sides: 1, right: fAG > 0 ? fPQ : 0, ticks: 1, name: 1 }} />
        
      </Stage>
      <Rw x={1000} y={170} tex={'AP = \\sqrt{4^2+2^2} = \\sqrt{20}'} start={L(1, 0.4)} size={56} op={old} />
      <Rw x={1000} y={290} tex={'PG = \\sqrt{4^2+2^2} = \\sqrt{20}'} start={L(2, 0.4)} size={56} op={old} />
      <Tag x={1000} y={120} start={L(3, 0.45)} color={C.green} size={46}>rhombus</Tag>
      <Rw x={1000} y={565} tex={'\\text{Area} = \\dfrac12\\, d_1 d_2'} start={L(4, 0.3)} size={60} op={1 - ease(f, L(7, 0.15), 10)} />
      <Rw x={1000} y={565} tex={'\\dfrac12 \\cdot 4\\sqrt3 \\cdot 4\\sqrt2 = 8\\sqrt6'} start={L(7, 0.3)} size={58} />
      <div style={{ position: 'absolute', left: 1700, top: 605, opacity: chk }}>
        <svg width={64} height={64} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <Tag x={1000} y={775} start={L(8, 0.15)} color={C.violet} size={42} op={tip}>spot the rhombus, use its diagonals</Tag>
    </>
  );
};

const NL = (v: number) => 240 + (v - 19) * 155; // number line, 19 .. 29
const NY = 690;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const range = ease(f, 6, 18);
  const mkT = (i: number, tt = 0.3) => pop(f, L(i, tt));
  const cardA = ease(f, L(0, 0), 8) * (1 - ease(f, L(1, 0), 8));
  const cardC = ease(f, L(1, 0), 8) * (1 - ease(f, L(3, 0), 8));
  const cardD = ease(f, L(3, 0), 8) * (1 - ease(f, L(5, 0), 8));
  const cardE = ease(f, L(5, 0), 8);
  const hexV = ease(f, L(4, 0.05), 14);
  const mC = mkT(2, 0.15);
  const mD = mkT(3, 0.5);
  const mE = mkT(6, 0.15);
  const mA = mkT(0, 0.6);
  const marker = (x: number, label: string, color: string, s: number, up = 1) =>
    s > 0 && (
      <g transform={`translate(${x} ${NY}) scale(${s})`}>
        <line x1={0} y1={0} x2={0} y2={-62 * up} stroke={color} strokeWidth={6} />
        <circle cx={0} cy={0} r={13} fill={color} stroke="#fff" strokeWidth={3} />
        <text x={0} y={-90 * up} textAnchor="middle" dominantBaseline="middle" fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={46} {...halo}>{label}</text>
      </g>
    );
  return (
    <>
      <Stage>
        {/* number line */}
        <g opacity={range}>
          <rect x={NL(19.6)} y={NY - 22} width={NL(22.6) - NL(19.6)} height={44} rx={10} fill={GREEN_FILL} stroke={C.primary} strokeWidth={4} />
          <line x1={NL(19)} y1={NY} x2={NL(29)} y2={NY} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {[20, 22, 24, 26, 28].map((v) => (
            <g key={v}>
              <line x1={NL(v)} y1={NY - 10} x2={NL(v)} y2={NY + 10} stroke={C.ink} strokeWidth={4} />
              <text x={NL(v)} y={NY + 60} textAnchor="middle" fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={44}>{v}</text>
            </g>
          ))}
          <text x={(NL(19.6) + NL(22.6)) / 2} y={NY + 118} textAnchor="middle" fill={C.primary} fontFamily={NUNITO} fontWeight={900} fontSize={46}>every cut through AG</text>
        </g>
        {marker(NL(19.6), '19.6', C.green, mC > 0 ? 1 : 0, 1)}
        {marker(NL(22.6), '22.6', C.red, mD, 1)}
        {marker(NL(20.8), '20.8', C.blue, mC, 2)}
        {marker(NL(27.7), '27.7', C.red, mE, 1)}
        {mA > 0 && (
          <g opacity={mA}>
            <path d={`M ${NL(19) - 24} ${NY} l -64 0 m 24 -22 l -24 22 l 24 22`} fill="none" stroke={C.red} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <text x={NL(19) - 56} y={NY - 44} textAnchor="middle" fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={46} {...halo}>16</text>
          </g>
        )}
        {/* card A: the face ABCD */}
        <Fig s={0.55} tx={40} ty={136} op={cardA}>
          <Poly3 p={[A3, B3, C3, D3]} fill={RED_FILL} stroke={C.red} w={6} />
          <Cube />
          <Seg3 a={G3} b={C3} color={C.muted} w={5} dash="8 8" />
          <Diag />
          <Letters which="AGC" />
        </Fig>
        {/* card C: a real cut, bigger */}
        <Fig s={0.55} tx={40} ty={136} op={cardC}>
          <Poly3 p={cut(T_C)} fill={GREEN_FILL} stroke={C.blue} w={6} />
          <Cube />
          <Diag />
          <Letters which="AG" />
        </Fig>
        {/* card D: the rectangle, then the hexagon with P at the corner */}
        <Fig s={0.55} tx={40} ty={136} op={cardD * (1 - hexV)}>
          <Poly3 p={[A3, B3, G3, H3]} fill={RED_FILL} stroke={C.red} w={6} />
          <Cube />
          <Diag />
          <Letters which="AGBH" />
        </Fig>
        <HexView s={0.62} tx={20} ty={40} t={0} ph={0} pColor={C.red} hColor={C.red} centre={1} op={cardD * hexV} />
        {/* card E */}
        <g opacity={cardE}>
          <Fig s={0.55} tx={40} ty={136}>
            <Cube />
            <Diag />
            <Seg3 a={A3} b={E3} color={C.red} w={10} />
            <Letters which="AGE" />
          </Fig>
        </g>
      </Stage>
      <TrapCard x={620} y={130} op={cardA} letter="A" color={C.red}>
        <Tex tex={'4 \\times 4 = 16'} size={64} />
        <div style={{ fontSize: 44, fontWeight: 800, color: C.red, marginTop: 14 }}>a face never contains AG</div>
      </TrapCard>
      <TrapCard x={620} y={130} op={cardC} letter="C" color={C.blue}>
        <Tex tex={'12\\sqrt3 \\approx 20.8'} size={64} />
        <div style={{ fontSize: 44, fontWeight: 800, color: C.blue, marginTop: 14, opacity: ease(f, L(2, 0.1), 12) }}>a real cut, but bigger</div>
      </TrapCard>
      <TrapCard x={620} y={130} op={cardD} letter="D" color={C.red}>
        <Tex tex={'4 \\times 4\\sqrt2 = 16\\sqrt2'} size={64} />
        <div style={{ fontSize: 44, fontWeight: 800, color: C.red, marginTop: 14, opacity: ease(f, L(4, 0.15), 12) }}>the biggest cut: P at a corner</div>
      </TrapCard>
      <TrapCard x={620} y={130} op={cardE} letter="E" color={C.red}>
        <Tex tex={'4\\sqrt3 \\times 4 = 16\\sqrt3 \\approx 27.7'} size={64} />
        <div style={{ fontSize: 44, fontWeight: 800, color: C.red, marginTop: 14, opacity: ease(f, L(6, 0.1), 12) }}>bigger than any cut at all</div>
      </TrapCard>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; op: number; letter: string; color: string; children: React.ReactNode }> = ({ x, y, op, letter, color, children }) =>
  op <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: 1240, opacity: op, display: 'flex', alignItems: 'flex-start', gap: 30 }}>
      <div style={{ background: color, color: '#fff', borderRadius: 24, width: 96, height: 96, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>
      <div style={{ background: C.card, borderRadius: 28, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const d = ease(f, L(0, 0.3), 24);
  return (
    <>
      <Stage>
        <Fig n={6}>
          <Cube />
          <Diag p={d} />
          <Lab3 p={A3} dx={-36} dy={6} text="A" />
          <Lab3 p={[6, 6, 6]} dx={38} dy={-20} text="G" op={d} />
          <Lab3 p={[3, 0, 0]} dy={36} text="6" size={48} color={C.primary} />
        </Fig>
      </Stage>
      <PromptCard x={1000} y={140} w={880} size={44}>
        <span>A cube has edge length <b style={{ color: C.primary }}>6</b>. A plane contains one of its space diagonals. What is the <b style={{ color: C.violet }}>smallest possible area</b> of the cut?</span>
      </PromptCard>
    </>
  );
};

const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const PM: V3 = [6, 0, 3];
  const QM: V3 = [0, 6, 3];
  const cutN = ease(f, L(0, 0.3), 20);
  const rh = ease(f, L(1, 0.05), 16);
  const d1 = ease(f, L(1, 0.25), 14);
  const d2 = ease(f, L(1, 0.6), 14);
  return (
    <>
      <Stage>
        <Fig n={6}>
          <Poly3 p={[A3, PM, [6, 6, 6], QM]} fill={OK_FILL} stroke={C.green} w={7} op={cutN} />
          <Cube />
          <Diag />
          <Dot3 p={PM} color={C.primary} r={12} op={cutN} />
          <Dot3 p={QM} color={C.primary} r={12} op={cutN} />
          <Lab3 p={PM} dx={40} dy={8} text="P" color={C.primary} op={cutN} />
          <Lab3 p={QM} dx={-36} dy={0} text="Q" color={C.primary} op={cutN} />
          <Lab3 p={A3} dx={-36} dy={6} text="A" />
          <Lab3 p={[6, 6, 6]} dx={38} dy={-20} text="G" />
        </Fig>
        <Rhombus cx={1358} cy={340} u={60} op={rh} d1={'6√3'} d2={'6√2'} show={{ d1, d2, right: d2 }} />
      </Stage>
      <Rw x={1000} y={600} tex={'\\dfrac12 \\cdot 6\\sqrt3 \\cdot 6\\sqrt2 = 18\\sqrt6'} start={L(2, 0.3)} size={62} box />
      <Snd at={L(2, 0.92)} src={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const PM: V3 = [4, 0, 2];
  const QM: V3 = [0, 4, 2];
  const rh = ease(f, L(1, 0.05), 16);
  const mp = ease(f, L(0, 0.4), 12);
  return (
    <>
      <Stage>
        <Fig>
          <Poly3 p={cut(2)} fill={OK_FILL} stroke={C.green} w={7} />
          <Cube op={0.7} />
          <Diag />
          <Dot3 p={PM} color={C.primary} r={13} op={mp} />
          <Dot3 p={QM} color={C.primary} r={13} op={mp} />
          <Lab3 p={PM} dx={40} dy={8} text="P" color={C.primary} op={mp} />
          <Lab3 p={QM} dx={-36} dy={0} text="Q" color={C.primary} op={mp} />
          <Letters which="AG" />
        </Fig>
        <Rhombus cx={1358} cy={340} u={60} op={rh} d1={'d₁'} d2={'d₂'} show={{ right: 1, ticks: 0 }} />
      </Stage>
      <Rw x={1000} y={600} tex={'\\text{Area} = \\dfrac12\\, d_1 d_2'} start={L(1, 0.3)} size={66} box />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(false),
  'sol1-rect': Sol1Rect,
  'sol1-slide': Sol1Slide,
  'sol1-look': Sol1Look,
  'sol1-h': Sol1H,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause(true),
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-smallest-diagonal-cut-thumb`): oblique cube, AG dashed amber, the trap rectangle ABGH tinted red. No rhombus, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <Tex tex="16\sqrt2" size={96} color={C.red} />?</span>]}>
    <svg viewBox="100 190 560 500" style={{ width: '100%', height: '100%' }}>
      <Fig aff={AFF_T} bold={1.7}>
        <Poly3 p={[A3, B3, G3, H3]} fill={RED_FILL} stroke={C.red} w={5} />
        <Cube w={4} />
        <Diag w={6} />
      </Fig>
    </svg>
  </ThumbFrame>
);

export type { Scene };
