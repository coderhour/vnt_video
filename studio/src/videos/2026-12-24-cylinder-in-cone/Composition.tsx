import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cylinder-in-cone';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const ORANGE = C.amber;

// ---------- geometry (maths coordinates, y up; same x and y scale always) ----------
type Sp = { ox: number; oy: number; s: number; Rn: number; Hn: number };
const SEC: Sp = { ox: 500, oy: 700, s: 44, Rn: 9, Hn: 12 }; // cone R=9, H=12
const SECV: Sp = { ox: 500, oy: 700, s: 60, Rn: 6, Hn: 9 }; // variant R=6, H=9
const pt = (S: Sp, x: number, y: number): Pt => [S.ox + x * S.s, S.oy - y * S.s];
/** Cylinder height whose top corners lie on the slant: 4(9-r)/3 for the cone, 3(6-r)/2 for the variant (as in verify.py). */
const hOf = (S: Sp, r: number) => (S.Hn * (S.Rn - r)) / S.Rn;

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; op?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 52, op = 1, anchor = 'middle' }) =>
  op <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

/** Dimension line from a to b with end caps; the label sits on the line (or at `lab`). */
const Dim: React.FC<{ a: Pt; b: Pt; label: string; color: string; lab?: Pt; op?: number; p?: number; size?: number }> = ({ a, b, label, color, lab, op = 1, p = 1, size = 52 }) => {
  if (op <= 0 || p <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nx = -Math.sin(ang) * 14;
  const ny = Math.cos(ang) * 14;
  const l = lab ?? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g opacity={op}>
      <g stroke={color} strokeWidth={6} strokeLinecap="round">
        <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
        <line x1={a[0] - nx} y1={a[1] - ny} x2={a[0] + nx} y2={a[1] + ny} />
        <line x1={e[0] - nx} y1={e[1] - ny} x2={e[0] + nx} y2={e[1] + ny} />
      </g>
      <Lab p={l} text={label} color={color} size={size} op={p > 0.6 ? 1 : 0} />
    </g>
  );
};

const Dot: React.FC<{ p: Pt; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 10, op = 1 }) =>
  op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={op} />;

// ---------- 2D cross-section ----------
type Cyl = { r: number; h: number; color: string; fill?: number };
const Sec: React.FC<{ S: Sp; cyl?: Cyl | null; op?: number; axis?: number }> = ({ S, cyl, op = 1, axis = 0 }) => {
  const A = pt(S, -S.Rn, 0);
  const B = pt(S, S.Rn, 0);
  const T = pt(S, 0, S.Hn);
  return (
    <g opacity={op}>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${T.join(' ')} Z`} fill="#fff" fillOpacity={0.92} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {cyl && (
        <rect x={S.ox - cyl.r * S.s} y={S.oy - cyl.h * S.s} width={2 * cyl.r * S.s} height={cyl.h * S.s} fill={cyl.color} fillOpacity={cyl.fill ?? 0.3} stroke={cyl.color} strokeWidth={6} strokeLinejoin="round" />
      )}
      {axis > 0 && <line x1={S.ox} y1={S.oy} x2={S.ox} y2={T[1]} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" opacity={axis} />}
    </g>
  );
};

// ---------- 3D glass cone + cylinder ----------
type Cyl3 = { r: number; h: number; color: string; fill?: number; halo?: number; rim?: number };
const Cone3D: React.FC<{ cx: number; by: number; s: number; Rn?: number; Hn?: number; cyl?: Cyl3 | null; op?: number }> = ({ cx, by, s, Rn = 9, Hn = 12, cyl, op = 1 }) => {
  const k = 0.28;
  const R = Rn * s;
  const H = Hn * s;
  const ry = R * k;
  const tipY = by - H;
  const rr = cyl ? cyl.r * s : 0;
  const hh = cyl ? cyl.h * s : 0;
  const rry = rr * k;
  const sw = Math.max(3, s / 6);
  return (
    <g opacity={op}>
      {/* glass cone */}
      <path d={`M ${cx - R} ${by} L ${cx} ${tipY} L ${cx + R} ${by} A ${R} ${ry} 0 0 1 ${cx - R} ${by} Z`} fill={C.blue} fillOpacity={0.09} />
      <path d={`M ${cx - R} ${by} A ${R} ${ry} 0 0 1 ${cx + R} ${by}`} fill="none" stroke={C.muted} strokeWidth={sw * 0.7} strokeDasharray="10 8" />
      {cyl && cyl.h > 0.02 && (
        <>
          <path d={`M ${cx - rr} ${by} A ${rr} ${rry} 0 0 1 ${cx + rr} ${by}`} fill="none" stroke={cyl.color} strokeWidth={sw * 0.7} strokeDasharray="9 8" />
          {(cyl.halo ?? 0) > 0 && (
            <path d={`M ${cx - rr} ${by - hh} L ${cx - rr} ${by} A ${rr} ${rry} 0 0 0 ${cx + rr} ${by} L ${cx + rr} ${by - hh} Z`} fill="none" stroke={ORANGE} strokeWidth={sw * 3.2} strokeLinejoin="round" opacity={cyl.halo} />
          )}
          <path d={`M ${cx - rr} ${by - hh} L ${cx - rr} ${by} A ${rr} ${rry} 0 0 0 ${cx + rr} ${by} L ${cx + rr} ${by - hh} Z`} fill={cyl.color} fillOpacity={cyl.fill ?? 0.38} stroke={cyl.color} strokeWidth={sw} strokeLinejoin="round" />
          {(cyl.rim ?? 0) > 0 && <ellipse cx={cx} cy={by - hh} rx={rr} ry={rry} fill="none" stroke={ORANGE} strokeWidth={sw * 3.4} opacity={cyl.rim} />}
          <ellipse cx={cx} cy={by - hh} rx={rr} ry={rry} fill={cyl.color} fillOpacity={0.3} stroke={cyl.color} strokeWidth={sw} />
        </>
      )}
      <path d={`M ${cx - R} ${by} L ${cx} ${tipY} L ${cx + R} ${by}`} fill="none" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M ${cx - R} ${by} A ${R} ${ry} 0 0 0 ${cx + R} ${by}`} fill="none" stroke={C.ink} strokeWidth={sw} />
    </g>
  );
};

// ---------- text helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; op?: number }> = ({ y, tex, start, x = 1000, size = 54, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; op?: number; children: React.ReactNode; size?: number }> = ({ x, y, color, start, op = 1, children, size = 40 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * op, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; color?: string; start: number; op?: number; size?: number; children: React.ReactNode }> = ({ x, y, w = 860, color = C.ink, start, op = 1, size = 46, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * op }}>
      {children}
    </Text>
  );
};

// ---------- answer choices ----------
const CHS = ['72\\pi', '108\\pi', '\\dfrac{243\\pi}{2}', '144\\pi', '162\\pi'];
const ChoiceGrid: React.FC<{ x: number; y: number; w: number; size: number; starts: number[] }> = ({ x, y, w, size, starts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 10), display: 'flex', alignItems: 'center', background: C.card, border: '5px solid transparent', borderRadius: 18, padding: '8px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontWeight: 800 }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

// ---------- bars ----------
type Part = { w: number; label: string; color: string; val?: string };
const Bar: React.FC<{ x: number; y: number; unit: number; parts: Part[]; op?: number; valOp?: number }> = ({ x, y, unit, parts, op = 1, valOp = 0 }) => {
  let cx = x;
  return (
    <g opacity={op}>
      {parts.map((p, i) => {
        const w = Math.max(0, p.w * unit);
        const x0 = cx;
        cx += w;
        return (
          <g key={i}>
            <rect x={x0 + 2} y={y} width={Math.max(0, w - 4)} height={80} rx={12} fill={p.color} fillOpacity={0.28} stroke={p.color} strokeWidth={5} />
            <Lab p={[x0 + w / 2, y - 36]} text={p.label} color={p.color} size={48} op={w > 40 ? 1 : 0} />
            {p.val && <Lab p={[x0 + w / 2, y + 42]} text={p.val} color={C.ink} size={56} op={valOp} />}
          </g>
        );
      })}
    </g>
  );
};

const Tick: React.FC<{ p: Pt; op: number; color?: string; size?: number }> = ({ p, op, color = C.green, size = 70 }) =>
  op <= 0 ? null : <path d={`M ${p[0] - size * 0.5} ${p[1]} L ${p[0] - size * 0.12} ${p[1] + size * 0.4} L ${p[0] + size * 0.55} ${p[1] - size * 0.45}`} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;

const Cross: React.FC<{ p: Pt; op: number; size?: number }> = ({ p, op, size = 56 }) =>
  op <= 0 ? null : (
    <g stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={op}>
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );

const pulseAt = (f: number, a: number, b: number, i = 0) => ease(f, a, 8) * (1 - ease(f, b - 8, 10)) * (0.7 + 0.3 * Math.sin(f / 4 + i));

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = pulseAt(f, at(scene, 0, 0.02), at(scene, 0, 0.26));
  const pr = pulseAt(f, at(scene, 0, 0.27), at(scene, 0, 0.5), 2);
  return (
    <>
      <Stage>
        <Cone3D cx={480} by={660} s={26} cyl={{ r: 3, h: 8, color: C.violet, halo: pl }} />
        <Cone3D cx={1440} by={660} s={26} cyl={{ r: 8, h: 4 / 3, color: C.primary, halo: pr }} />
      </Stage>
      <Text x={380} y={150} w={200} size={130 + 20 * pl} weight={900} color={C.violet} align="center" style={{ ...fadeUp(f, 4) }}>
        ?
      </Text>
      <Text x={1340} y={150} w={200} size={130 + 20 * pr} weight={900} color={C.primary} align="center" style={{ ...fadeUp(f, 10) }}>
        ?
      </Text>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center' }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'static', ...fadeUp(f, at(scene, 0, 0.55)), fontSize: 46 }}>
          Which holds more?
        </Pill>
      </div>
    </>
  );
};

const FIG3: { cx: number; by: number; s: number } = { cx: 1420, by: 580, s: 34 };

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, by, s } = FIG3;
  const rise = ease(f, at(scene, 1, 0.25), 36);
  const rimG = ease(f, at(scene, 2, 0.35), 12) * (0.7 + 0.3 * Math.sin(f / 5)) * (1 - ease(f, at(scene, 3, 0), 14));
  const r = 5;
  const h = (16 / 3) * rise;
  const lab0 = ease(f, at(scene, 0, 0.55), 12);
  return (
    <>
      <Stage>
        <Cone3D cx={cx} by={by} s={s} cyl={{ r, h, color: C.primary, rim: rimG }} />
        {/* radius 9 and height 12 */}
        <g opacity={lab0}>
          <line x1={cx} y1={by} x2={cx + 9 * s} y2={by} stroke={C.ink} strokeWidth={5} />
          <Dot p={[cx, by]} />
          <Lab p={[cx + 4.5 * s, by + 40]} text="9" size={50} />
          <line x1={cx} y1={by} x2={cx} y2={by - 12 * s} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" />
          <Lab p={[cx - 36, by - 6 * s - 80]} text="12" size={50} color={C.violet} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 41, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A cone has base <Mark on={at(scene, 0, 0.4)}>radius 9</Mark> and <Mark on={at(scene, 0, 0.7)}>height 12</Mark>. A cylinder stands inside it, centered, with its bottom on the cone&apos;s base. The circle around its top lies on the cone&apos;s slanted surface. What is the{' '}
        <Mark on={at(scene, 3, 0.2)}>largest possible volume</Mark> of the cylinder?
      </div>
      <ChoiceGrid x={60} y={600} w={880} size={46} starts={[at(scene, 4, 0.1), at(scene, 4, 0.3), at(scene, 4, 0.6), at(scene, 5, 0.1), at(scene, 5, 0.4)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.3);
  const t2 = at(scene, 0, 0.66);
  const r = f < t1 ? 5 : f < t2 ? 8 : 3; // discrete steps, never r = 6
  const col = r === 8 ? C.primary : r === 3 ? C.violet : C.ink;
  return (
    <>
      <Stage>
        <Sec S={SEC} cyl={{ r, h: hOf(SEC, r), color: r === 5 ? C.blue : col }} axis={1} />
      </Stage>
      <Note x={1000} y={170} color={C.primary} start={t1} size={54}>
        Wider, so shorter
      </Note>
      <Note x={1000} y={270} color={C.violet} start={t2} size={54}>
        Taller, so thinner
      </Note>
      <Tag x={1000} y={450} color={C.violet} start={at(scene, 1, 0.3)} size={48}>
        most volume = ?
      </Tag>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {variant ? (
          <Cone3D cx={480} by={600} s={44} Rn={6} Hn={9} cyl={{ r: 3, h: 4.5, color: C.primary }} />
        ) : (
          <Cone3D cx={480} by={580} s={34} cyl={{ r: 5, h: 16 / 3, color: C.primary }} />
        )}
      </Stage>
      {variant ? (
        <Text x={1000} y={150} w={860} size={54} weight={800} style={fadeUp(f, 4)}>
          Cone: radius 6, height 9. Largest cylinder volume?
        </Text>
      ) : (
        <>
          <Text x={1000} y={130} w={860} size={46} weight={800} style={fadeUp(f, 4)}>
            Radius 9, height 12. Largest volume?
          </Text>
          <ChoiceGrid x={1000} y={200} w={860} size={48} starts={[8, 11, 14, 17, 20]} />
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1440} y={700} tick={TICK} />
    </>
  );
};

const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flat = ease(f, at(scene, 0, 0.6), 30);
  const plane = interpolate(f, [8, at(scene, 0, 0.6)], [150, 500], clamp);
  const planeOp = ease(f, 8, 10) * (1 - flat);
  const S = SEC;
  const O = pt(S, 0, 0);
  const P = pt(S, 5, 0);
  const B = pt(S, 9, 0);
  const h = hOf(S, 5);
  const dim = ease(f, at(scene, 1, 0), 14);
  const cy: Cyl = { r: 5, h, color: C.primary };
  return (
    <>
      <Stage>
        <Cone3D cx={S.ox} by={S.oy - 20} s={36} cyl={{ r: 5, h, color: C.primary }} op={1 - flat} />
        {planeOp > 0 && <rect x={plane - 14} y={120} width={28} height={640} rx={8} fill={C.violet} fillOpacity={0.3 * planeOp} stroke={C.violet} strokeWidth={4} opacity={planeOp} />}
        <Sec S={S} cyl={cy} op={flat} axis={ease(f, at(scene, 0, 0.7), 14)} />
        <rect x={0} y={110} width={S.ox} height={S.oy - 100} fill={C.bg} opacity={0.78 * dim} />
        <Dot p={O} op={ease(f, at(scene, 1, 0.1), 10)} />
        <Dim a={O} b={P} label="r" color={C.primary} lab={[(O[0] + P[0]) / 2, O[1] + 36]} p={ease(f, at(scene, 1, 0.2), 16)} />
        <Dim a={[P[0], P[1]]} b={pt(S, 5, h)} label="h" color={C.violet} lab={[P[0] - 34, pt(S, 5, h / 2)[1]]} p={ease(f, at(scene, 1, 0.55), 16)} />
        <Dim a={[O[0], O[1] + 100]} b={[B[0], B[1] + 100]} label="9" color={C.ink} p={ease(f, at(scene, 2, 0.1), 16)} />
        <line x1={P[0]} y1={P[1]} x2={B[0]} y2={B[1]} stroke={ORANGE} strokeWidth={14} strokeLinecap="round" opacity={ease(f, at(scene, 2, 0.5), 12)} />
        <Lab p={[(P[0] + B[0]) / 2, P[1] + 50]} text="9 − r" color={ORANGE} size={50} op={ease(f, at(scene, 2, 0.6), 12)} />
      </Stage>
      <Note x={1000} y={200} color={C.ink} start={at(scene, 0, 0.7)} size={52}>
        Cut straight down through the tip
      </Note>
      <Eq y={380} start={at(scene, 2, 0.75)} color={ORANGE} tex="9-r\text{ is left over}" />
    </>
  );
};

const Similar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = SEC;
  const r = 5;
  const h = hOf(S, r);
  const O = pt(S, 0, 0);
  const B = pt(S, 9, 0);
  const T = pt(S, 0, 12);
  const P = pt(S, r, 0);
  const Q = pt(S, r, h);
  const arcPt = (rad: number): Pt => {
    const a = Math.atan2(T[1] - B[1], T[0] - B[0]);
    return [B[0] + rad * Math.cos(a), B[1] + rad * Math.sin(a)];
  };
  const pul = pulseAt(f, at(scene, 0, 0.35), at(scene, 1, 0), 1);
  const sq = (p: Pt): string => `M ${p[0]} ${p[1] - 36} L ${p[0] + 36} ${p[1] - 36} L ${p[0] + 36} ${p[1]}`;
  const tri = ease(f, at(scene, 0, 0.1), 14);
  const stepA = ease(f, at(scene, 2, 0.45), 14);
  const u = 44;
  const sx = 1040;
  const sy = 400;
  return (
    <>
      <Stage>
        <Sec S={S} cyl={{ r, h, color: C.primary, fill: 0.14 }} />
        <rect x={0} y={110} width={S.ox} height={S.oy - 100} fill={C.bg} opacity={0.78} />
        <path d={`M ${P.join(' ')} L ${B.join(' ')} L ${Q.join(' ')} Z`} fill={ORANGE} fillOpacity={0.36 * tri} stroke={ORANGE} strokeWidth={7} strokeLinejoin="round" opacity={tri} />
        <path d={`M ${O.join(' ')} L ${B.join(' ')} L ${T.join(' ')} Z`} fill="none" stroke={C.violet} strokeWidth={9} strokeLinejoin="round" opacity={tri} strokeDasharray="1 0" />
        {[70, 150].map((rad) => (
          <path key={rad} d={`M ${B[0] - rad} ${B[1]} A ${rad} ${rad} 0 0 1 ${arcPt(rad).join(' ')}`} fill="none" stroke={C.red} strokeWidth={8 + 6 * pul} opacity={0.15 + 0.85 * pul} />
        ))}
        <g fill="none" stroke={C.ink} strokeWidth={5} opacity={ease(f, at(scene, 1, 0.1), 12)}>
          <path d={sq(P)} />
          <path d={sq(O)} />
        </g>
        <Dim a={[O[0], O[1] + 70]} b={[B[0], B[1] + 70]} label="9" color={C.ink} p={ease(f, at(scene, 2, 0.1), 14)} />
        <Dim a={[O[0] - 60, O[1]]} b={[T[0] - 60, T[1]]} label="12" color={C.violet} lab={[O[0] - 115, (O[1] + T[1]) / 2]} p={ease(f, at(scene, 2, 0.25), 14)} />
        <g opacity={stepA}>
          <path d={`M ${sx} ${sy} L ${sx + 3 * u} ${sy} L ${sx + 3 * u} ${sy - 4 * u}`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
          <Lab p={[sx + 1.5 * u, sy + 38]} text="3" color={C.ink} size={50} />
          <Lab p={[sx + 3 * u + 38, sy - 2 * u]} text="4" color={C.violet} size={50} />
        </g>
      </Stage>
      <Tag x={1040} y={130} color={C.violet} start={at(scene, 1, 0.45)} size={46}>
        similar
      </Tag>
      <Eq x={1320} y={sy - 4 * u - 8} start={at(scene, 2, 0.5)} size={56} color={C.violet} tex="\dfrac{12}{9}=\dfrac43" />
      <Eq y={470} start={at(scene, 3, 0.4)} size={56} tex="h=\dfrac43(9-r)" />
      <Eq y={625} start={at(scene, 4, 0.4)} size={56} tex="V=\pi r^2 h" />
      <Eq y={745} start={at(scene, 5, 0.45)} size={56} color={C.primary} tex="V=\dfrac43\pi\cdot r^2(9-r)" />
    </>
  );
};

const ROWS = [3, 4, 5, 6, 7, 8];
const COLX = [1090, 1290, 1500, 1730];

const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = SEC;
  const rowStart: Record<number, number> = { 3: at(scene, 1, 0.05), 8: at(scene, 2, 0.05), 4: at(scene, 4, 0.05), 5: at(scene, 4, 0.5), 6: at(scene, 5, 0.05), 7: at(scene, 6, 0.05) };
  const prodAt: Record<number, number> = { 3: at(scene, 1, 0.6), 8: at(scene, 2, 0.6), 4: at(scene, 4, 0.3), 5: at(scene, 4, 0.8), 6: at(scene, 5, 0.6), 7: at(scene, 6, 0.5) };
  // the cylinder that is on screen
  let r = 0;
  if (f >= at(scene, 1, 0)) r = 3;
  if (f >= at(scene, 2, 0)) r = 8;
  if (f >= at(scene, 4, 0)) r = 4;
  if (f >= at(scene, 4, 0.5)) r = 5;
  if (f >= at(scene, 5, 0)) r = 6;
  if (f >= at(scene, 6, 0)) r = 7;
  if (f >= at(scene, 7, 0)) r = 6;
  const mainOp = 1 - ease(f, at(scene, 3, 0), 8) + ease(f, at(scene, 4, 0), 8);
  const cOf = (rr: number) => (rr === 3 ? C.violet : rr === 8 ? C.primary : rr === 6 ? C.primary : C.blue);
  const miniOp = ease(f, at(scene, 3, 0.05), 10) * (1 - ease(f, at(scene, 4, 0), 8));
  const M1: Sp = { ox: 250, oy: 600, s: 22, Rn: 9, Hn: 12 };
  const M2: Sp = { ox: 710, oy: 600, s: 22, Rn: 9, Hn: 12 };
  const topFade = 1 - ease(f, at(scene, 7, 0), 10);
  const rowY = (i: number) => 330 + i * 76;
  const hi = ease(f, at(scene, 7, 0.1), 12);
  return (
    <>
      <Stage>
        <Sec S={S} cyl={r ? { r, h: hOf(S, r), color: cOf(r) } : null} op={Math.min(1, mainOp)} axis={0} />
        <g opacity={miniOp}>
          <Sec S={M1} cyl={{ r: 3, h: 8, color: C.violet }} />
          <Sec S={M2} cyl={{ r: 8, h: 4 / 3, color: C.primary }} />
          <Lab p={[M1.ox, 665]} text="54" color={C.violet} size={60} />
          <Lab p={[(M1.ox + M2.ox) / 2, 665]} text="<" color={C.ink} size={60} op={ease(f, at(scene, 3, 0.2), 10)} />
          <Lab p={[M2.ox, 665]} text="64" color={C.primary} size={60} />
          <Tick p={[M2.ox, 760]} op={ease(f, at(scene, 3, 0.25), 10)} />
        </g>
      </Stage>
      <Eq y={110} x={1000} size={54} start={at(scene, 0, 0.1)} op={topFade} tex="V=\dfrac43\pi\cdot r^2(9-r)" />
      <Tag x={1560} y={135} color={C.muted} start={at(scene, 0, 0.4)} op={topFade} size={34}>
        4/3 π: fixed
      </Tag>
      <div style={{ position: 'absolute', left: 1262, top: 118, width: 290, height: 96, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, at(scene, 0, 0.6), 12) * topFade }} />
      <Eq y={110} x={1000} size={54} start={at(scene, 7, 0.1)} op={1 - topFade} color={C.green} tex="\dfrac43\cdot108=144" />
      <Note x={1620} y={125} w={280} color={C.red} start={at(scene, 8, 0.1)} size={64} op={1 - topFade}>
        144π ?
      </Note>
      {/* table */}
      <div style={{ position: 'absolute', left: 0, top: 240, width: 1920, ...fadeUp(f, at(scene, 0, 0.5)) }}>
        {[ 'r', 'r^2', '9-r', 'r^2(9-r)'].map((t, i) => (
          <div key={t} style={{ position: 'absolute', left: COLX[i] - 140, width: 280, textAlign: 'center', top: 0 }}>
            <Tex tex={t} size={50} color={i === 0 ? C.primary : i === 2 ? ORANGE : C.ink} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1000, top: 84, width: 880, height: 4, background: C.line }} />
      </div>
      {ROWS.map((rr, i) => {
        const st = rowStart[rr];
        const o = ease(f, st, 10);
        const po = ease(f, prodAt[rr], 10);
        const cells = [`${rr}`, `${rr * rr}`, `${9 - rr}`, `${rr * rr * (9 - rr)}`];
        const best = rr === 6;
        return (
          <div key={rr} style={{ position: 'absolute', left: 0, top: rowY(i), width: 1920, opacity: o }}>
            {best && <div style={{ position: 'absolute', left: 1000, top: -6, width: 880, height: 76, border: `6px solid ${C.green}`, borderRadius: 20, background: 'rgba(33,196,93,0.12)', opacity: hi }} />}
            {cells.map((c, j) => (
              <div key={j} style={{ position: 'absolute', left: COLX[j] - 120, width: 240, textAlign: 'center', fontSize: j === 3 ? 58 : 52, fontWeight: j === 3 ? 900 : 800, color: j === 0 ? C.primary : j === 2 ? ORANGE : C.ink, opacity: j === 3 ? po : 1 }}>
                {c}
              </div>
            ))}
          </div>
        );
      })}
      {[2, 3].map((i) => (
        <Note key={i} x={1893} y={rowY(i) + 38} w={40} color={C.red} start={at(scene, 8, 0.45 + (i - 2) * 0.15)} size={48}>
          ?
        </Note>
      ))}
    </>
  );
};

const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = 70;
  const slide = ease(f, at(scene, 1, 0.1), 24);
  const w1 = 2 + slide;
  const w2 = 4 - slide;
  const bars1 = ease(f, at(scene, 0, 0.1), 12) * (1 - ease(f, at(scene, 4, 0), 10));
  const parts1: Part[] = [
    { w: w1, label: slide > 0.9 ? '3' : '2', color: C.violet },
    { w: w2, label: slide > 0.9 ? '3' : '4', color: C.primary },
  ];
  const ruleOp = ease(f, at(scene, 2, 0.1), 14) * (1 - ease(f, at(scene, 4, 0), 10));
  const gray1 = 1 - ease(f, at(scene, 4, 0), 10);
  // r, r, 9 - r with r = 4 as a drawing
  const bar2 = ease(f, at(scene, 4, 0.1), 14);
  const dimBar2 = 1 - 0.7 * ease(f, at(scene, 5, 0.1), 14);
  const u2 = 48;
  const sp = ease(f, at(scene, 5, 0.2), 24);
  const bar3Parts: Part[] = [
    { w: 2, label: 'r/2', color: C.violet },
    { w: 2, label: 'r/2', color: C.violet },
    { w: 5, label: '9 − r', color: ORANGE },
  ];
  const six = ease(f, at(scene, 6, 0.3), 14);
  return (
    <>
      <Stage>
        <g opacity={bars1}>
          <Bar x={140} y={280} unit={u} parts={parts1} valOp={0} />
        </g>
        <g opacity={bar2}>
          <g opacity={dimBar2}>
            <Bar x={100} y={290} unit={u2} parts={[{ w: 4, label: 'r', color: C.primary }, { w: 4, label: 'r', color: C.primary }, { w: 5, label: '9 − r', color: ORANGE }]} />
          </g>
          <g opacity={sp}>
            <Bar x={100} y={520} unit={u2} parts={bar3Parts} />
            <Dim a={[100, 640]} b={[100 + 9 * u2, 640]} label="always 9" color={C.green} op={six} p={six} size={46} />
          </g>
        </g>
      </Stage>
      <Eq y={150} x={1000} start={at(scene, 1, 0.5)} size={54} op={gray1} tex="2+4=3+3=6" />
      <Eq y={270} x={1000} start={at(scene, 1, 0.75)} size={54} op={gray1} color={C.primary} tex="2\cdot4=8\;\to\;3\cdot3=9" />
      <div style={{ position: 'absolute', left: 80, top: 480, width: 840, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 2, 0.1)), opacity: ruleOp }}>
        <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.25 }}>
          Fixed sum, positive numbers: the product is <span style={{ color: C.primary }}>biggest</span> when all parts are <span style={{ color: C.violet }}>equal</span>.
        </div>
      </div>
      <Tag x={520} y={730} color={C.violet} start={at(scene, 3, 0.15)} op={ruleOp} size={44}>
        AM-GM
      </Tag>
      <Eq y={150} x={1000} start={at(scene, 4, 0.3)} size={54} tex="r\cdot r\cdot(9-r)" />
      <Eq y={270} x={1000} start={at(scene, 4, 0.6)} size={54} tex="r+r+(9-r)=9+r" />
      <Tag x={1000} y={400} color={C.red} start={at(scene, 4, 0.8)} size={44}>
        not fixed
      </Tag>
      <Eq y={500} x={1000} start={at(scene, 5, 0.45)} size={54} color={C.violet} tex="\dfrac r2\cdot\dfrac r2\cdot(9-r)" />
      <Eq y={650} x={1000} start={at(scene, 6, 0.15)} size={54} color={C.green} tex="\dfrac r2+\dfrac r2+(9-r)=9" />
    </>
  );
};

const Max: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 4, 0.97);
  const u = 80;
  const chk = ease(f, at(scene, 1, 0.55), 12);
  const show3 = ease(f, at(scene, 4, 0.2), 14);
  const dOp = ease(f, at(scene, 4, 0.9), 10);
  return (
    <>
      <Stage>
        <Bar x={110} y={210} unit={u} parts={[{ w: 3, label: 'r/2', color: C.violet, val: '3' }, { w: 3, label: 'r/2', color: C.violet, val: '3' }, { w: 3, label: '9 − r', color: ORANGE, val: '3' }]} op={ease(f, at(scene, 0, 0.1), 12)} valOp={ease(f, at(scene, 0, 0.35), 12)} />
        <Cone3D cx={480} by={790} s={19} cyl={{ r: 6, h: 4, color: C.primary }} op={show3} />
      </Stage>
      <Eq x={110} y={310} start={at(scene, 0, 0.45)} size={54} tex="3\cdot3\cdot3=27" />
      <Eq x={1000} y={130} start={at(scene, 0, 0.7)} size={54} color={C.violet} tex="\dfrac r2\cdot\dfrac r2\cdot(9-r)\le27" />
      <Eq x={110} y={420} start={at(scene, 1, 0.3)} size={50} tex="r=6:\ \dfrac62=3,\ 9-6=3" />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Tick p={[830, 482]} op={chk} size={60} />
      </svg>
      <Eq x={1000} y={285} start={at(scene, 2, 0.3)} size={54} tex="\dfrac{r^2}{4}\cdot(9-r)\le27" />
      <Tag x={1480} y={305} color={C.violet} start={at(scene, 2, 0.6)} size={42}>
        × 4
      </Tag>
      <Eq x={1000} y={445} start={at(scene, 3, 0.3)} size={54} color={C.violet} tex="r^2(9-r)\le4\cdot27=108" />
      <Eq x={1000} y={570} start={at(scene, 4, 0.2)} size={54} color={C.green} tex="V=\dfrac43\pi\cdot108=144\pi" />
      <Pill x={1660} y={578} color={C.green} style={{ opacity: dOp, transform: `scale(${0.8 + 0.2 * dOp})`, fontSize: 48 }}>
        D
      </Pill>
      <Sequence from={done} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Tag x={1000} y={735} color={C.primary} start={at(scene, 5, 0.25)} size={42}>
        Table: find it. Equal parts: prove it.
      </Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = SEC;
  const a0 = at(scene, 2, 0);
  const b0 = at(scene, 4, 0);
  const c0 = at(scene, 6, 0);
  const cardA = 1 - ease(f, a0 - 4, 8);
  const cardB = ease(f, a0, 8) * (1 - ease(f, b0 - 4, 8));
  const cardC = ease(f, b0, 8) * (1 - ease(f, c0 - 4, 8));
  const cardE = ease(f, c0, 8);
  const cyl: Cyl | null = f < at(scene, 1, 0) ? null : f < a0 ? { r: 3, h: 8, color: C.red } : f < b0 ? { r: 6, h: 4, color: C.primary } : f < c0 ? { r: 4.5, h: 6, color: C.red } : { r: 6, h: 4, color: C.primary };
  const hl = pt(S, 0, 8);
  const hr = pt(S, 4.5, 8);
  return (
    <>
      <Stage>
        <Sec S={S} cyl={cyl} />
        <g opacity={ease(f, at(scene, 0, 0.35), 12) * cardA}>
          <line x1={S.ox - 330} y1={hl[1]} x2={S.ox + 330} y2={hl[1]} stroke={C.red} strokeWidth={6} strokeDasharray="14 10" />
          <Lab p={[S.ox + 345, hl[1]]} text="h = 8" color={C.red} size={46} anchor="start" />
        </g>
        <Cross p={[1790, 440]} op={ease(f, at(scene, 6, 0.65), 10) * cardE} />
      </Stage>
      {/* A */}
      <Tag x={1000} y={120} color={C.red} start={0} op={cardA} size={44}>
        A · 72π
      </Tag>
      <Eq y={220} start={at(scene, 0, 0.4)} op={cardA} tex="h=\dfrac23\cdot12=8" />
      <Eq y={370} start={at(scene, 1, 0.35)} op={cardA} tex="r=3" />
      <Eq y={500} start={at(scene, 1, 0.6)} op={cardA} color={C.red} tex="\pi\cdot3^2\cdot8=72\pi" />
      {/* B */}
      <Tag x={1000} y={120} color={C.red} start={a0} op={cardB} size={44}>
        B · 108π
      </Tag>
      <Eq y={230} start={at(scene, 2, 0.4)} op={cardB} tex="108\pi=\dfrac13\cdot\text{cone}" />
      <Eq y={380} start={at(scene, 3, 0.2)} op={cardB} tex="\dfrac13\pi\cdot9^2\cdot12=324\pi" />
      <Eq y={540} start={at(scene, 3, 0.55)} op={cardB} color={C.red} tex="324\pi\div3=108\pi<144\pi" />
      {/* C */}
      <Tag x={1000} y={120} color={C.red} start={b0} op={cardC} size={44}>
        C · 243π/2
      </Tag>
      <Eq y={220} start={at(scene, 4, 0.3)} op={cardC} tex="r=4\tfrac12=\dfrac92,\ h=6" />
      <Eq y={370} start={at(scene, 4, 0.7)} op={cardC} color={C.red} tex="\pi\cdot\dfrac{81}{4}\cdot6=\dfrac{243\pi}{2}" />
      <Eq y={540} start={at(scene, 5, 0.35)} op={cardC} tex="V=\pi\cdot r\cdot r\cdot h" />
      <Tag x={1000} y={680} color={C.violet} start={at(scene, 5, 0.6)} op={cardC} size={42}>
        r twice, h once
      </Tag>
      {/* E */}
      <Tag x={1000} y={120} color={C.red} start={c0} op={cardE} size={44}>
        E · 162π
      </Tag>
      <Eq y={230} start={at(scene, 6, 0.3)} op={cardE} tex="324\pi\div2=162\pi" />
      <Eq y={370} start={at(scene, 6, 0.6)} op={cardE} color={C.red} tex="162\pi>144\pi" />
      <Note x={1000} y={510} w={600} color={C.red} start={at(scene, 6, 0.7)} op={cardE} size={50}>
        too big
      </Note>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Cone3D cx={480} by={640} s={44} Rn={6} Hn={9} cyl={{ r: 3, h: 4.5, color: C.primary }} />
        <g opacity={ease(f, at(scene, 0, 0.6), 12)}>
          <line x1={480} y1={640} x2={480 + 6 * 44} y2={640} stroke={C.ink} strokeWidth={5} />
          <Lab p={[480 + 3 * 44, 690]} text="6" size={50} />
          <line x1={480} y1={640} x2={480} y2={640 - 9 * 44} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" />
          <Lab p={[440, 640 - 4.5 * 44 - 80]} text="9" size={50} color={C.violet} />
        </g>
      </Stage>
      <Text x={1000} y={200} w={860} size={84} weight={900} color={C.violet} style={fadeUp(f, 6)}>
        Your turn!
      </Text>
      <Text x={1000} y={320} w={860} size={56} weight={800} style={fadeUp(f, 20)}>
        Cone: radius 6, height 9
      </Text>
      <Tag x={1000} y={450} color={C.primary} start={at(scene, 0, 0.55)} size={46}>
        largest volume = ?
      </Tag>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = SECV;
  const r = f < at(scene, 2, 0.75) ? 3 : 4;
  const h = hOf(S, r);
  const O = pt(S, 0, 0);
  const B = pt(S, 6, 0);
  const T = pt(S, 0, 9);
  const P = pt(S, r, 0);
  const Q = pt(S, r, h);
  const early = 1 - ease(f, at(scene, 3, 0), 10);
  const l4 = ease(f, at(scene, 4, 0), 12);
  const main = (1 - l4);
  const u = 70;
  const d3 = ease(f, at(scene, 3, 0.05), 12);
  const M1: Sp = { ox: 270, oy: 640, s: 22, Rn: 9, Hn: 12 };
  const M2: Sp = { ox: 700, oy: 640, s: 22 * 1.5, Rn: 6, Hn: 9 };
  const done = at(scene, 3, 0.97);
  const six = ease(f, at(scene, 2, 0.15), 14);
  return (
    <>
      <Stage>
        <g opacity={main}>
          <Sec S={S} cyl={{ r, h, color: r === 4 ? C.green : C.blue }} />
          <path d={`M ${P.join(' ')} L ${B.join(' ')} L ${Q.join(' ')} Z`} fill={ORANGE} fillOpacity={0.3 * ease(f, at(scene, 0, 0.15), 14)} stroke={ORANGE} strokeWidth={6} opacity={ease(f, at(scene, 0, 0.15), 14)} />
          <path d={`M ${O.join(' ')} L ${B.join(' ')} L ${T.join(' ')} Z`} fill="none" stroke={C.violet} strokeWidth={8} opacity={ease(f, at(scene, 0, 0.15), 14)} />
          <g opacity={early * ease(f, at(scene, 2, 0.05), 12)}>
            <g opacity={six}>
              <Bar x={1000} y={550} unit={u} parts={[{ w: 2, label: 'r/2', color: C.violet, val: '2' }, { w: 2, label: 'r/2', color: C.violet, val: '2' }, { w: 2, label: '6 − r', color: ORANGE, val: '2' }]} valOp={1} />
              <Lab p={[1000 + 6 * u + 70, 590]} text="= 6" color={C.green} size={52} anchor="start" />
            </g>
          </g>
        </g>
        <g opacity={l4}>
          <Sec S={M1} cyl={{ r: 6, h: 4, color: C.primary }} />
          <Sec S={M2} cyl={{ r: 4, h: 3, color: C.green }} />
          <Lab p={[M1.ox, 700]} text="radius 9, height 12" color={C.muted} size={40} />
          <Lab p={[M2.ox, 700]} text="radius 6, height 9" color={C.muted} size={40} />
        </g>
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.35)} op={early * main} color={C.violet} tex="h=\dfrac96(6-r)=\dfrac32(6-r)" />
      <Eq y={290} start={at(scene, 1, 0.45)} op={early * main} tex="\dfrac r2,\ \dfrac r2,\ 6-r" />
      <Eq y={680} start={at(scene, 2, 0.5)} op={early * main} color={C.green} tex="\dfrac r2=2\;\Rightarrow\; r=4" />
      <Eq y={150} start={at(scene, 3, 0.25)} op={d3 * main} color={C.violet} tex="h=\dfrac32\cdot2=3" />
      <Eq y={280} start={at(scene, 3, 0.55)} op={d3 * main} color={C.green} tex="\pi\cdot4^2\cdot3=\pi\cdot16\cdot3=48\pi" />
      <Sequence from={done} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Eq y={120} start={at(scene, 4, 0.1)} op={l4} color={C.green} tex="6=\dfrac23\cdot9,\ \ 4=\dfrac23\cdot6" />
      <Note x={1000} y={250} w={800} color={C.green} start={at(scene, 4, 0.1)} op={l4} size={40}>
        radius: two thirds
      </Note>
      <Eq y={350} start={at(scene, 4, 0.5)} op={l4} color={C.violet} tex="4=\dfrac13\cdot12,\ \ 3=\dfrac13\cdot9" />
      <Note x={1000} y={480} w={800} color={C.violet} start={at(scene, 4, 0.5)} op={l4} size={40}>
        height: one third
      </Note>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 1, 0));
  const parts: Part[] = [
    { w: 3, label: 'equal', color: C.violet, val: '3' },
    { w: 3, label: 'equal', color: C.violet, val: '3' },
    { w: 3, label: 'equal', color: C.primary, val: '3' },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, height: 640, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 40, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 120, width: 1460, fontSize: 60, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, at(scene, 0, 0.15)) }}>
          <span style={{ color: C.violet }}>Fixed sum</span> → <span style={{ color: C.primary }}>equal parts</span> → biggest product
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.5), 14) * cardOut} transform="translate(375 470)">
          <Bar x={0} y={0} unit={270 / 1.0 / 3 * 1.45} parts={parts} valOp={1} />
        </g>
      </Stage>
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 1, 0.2)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-slice': Slice,
  'sol1-similar': Similar,
  'sol1-table': TableScene,
  'sol2-idea': Idea,
  'sol2-max': Max,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(true),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the intro's two cones, tall thin (r = 3) and short wide (r = 8), one "?". No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a"><span style={{ color: C.violet }}>Tall</span> or</span>, <span key="b" style={{ color: C.primary }}>Wide?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Cone3D cx={165} by={500} s={17.5} cyl={{ r: 3, h: 8, color: C.violet, fill: 0.55 }} />
      <Cone3D cx={515} by={500} s={17.5} cyl={{ r: 8, h: 4 / 3, color: C.primary, fill: 0.55 }} />
      <text x={340} y={170} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={190} textAnchor="middle" dominantBaseline="middle">
        ?
      </text>
    </svg>
  </ThumbFrame>
);
