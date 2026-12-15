import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-15-five-balls-in-a-pyramid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BIG = C.primary; // #0cc281 big ball
const SMALL = C.violet; // #7b61ff corner balls
const AMB = '#f59e0b'; // sheet / cut
const RED = C.red;
const OK = C.green;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const poly = (pts: Pt[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');
const bump = (f: number, a: number, b: number, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));

// ---------- Figure A: the 3D view (orthographic, yaw -15, pitch 12, 55 px/unit; same formula as proj_figure.py) ----------
const PA: Pt = [152, 790];
const PB: Pt = [789, 826];
const PC: Pt = [619, 694]; // back vertex
const PD: Pt = [520, 243];
const PO: Pt = [520, 638]; // big centre
const RBIG = 135;
const RSM = 67;
const QA: Pt = [336, 714];
const QB: Pt = [655, 732];
const QC: Pt = [569, 666];
const QD: Pt = [520, 441];
const PT: Pt = [520, 506]; // touch point (top of the big ball)
const TF: Pt = [487, 620]; // touch point on face ABD
const PH: Pt = [520, 770]; // foot of D
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const MAD = mid(PA, PD);
const MBD = mid(PB, PD);
const MCD = mid(PC, PD);

const Ctx = createContext({ s: 1 });

/** Halo text in figure units (zoom compensated). */
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 44, opacity = 1, anchor = 'middle' }) => {
  const { s } = useContext(Ctx);
  return opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size / s} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8 / s}>
      {text}
    </text>
  );
};

/** KaTeX label at a screen position, centred. */
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; opacity?: number; bg?: boolean }> = ({ x, y, tex, size = 52, color = C.ink, opacity = 1, bg = true }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity, background: bg ? 'rgba(246,247,251,0.9)' : undefined, borderRadius: 14, padding: '2px 10px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Ball: React.FC<{ c: Pt; rad: number; color: string; id: string; o: number; glow?: number }> = ({ c, rad, color, id, o, glow = 0 }) => {
  const { s } = useContext(Ctx);
  return o <= 0 ? null : (
    <g opacity={o}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.8} />
          <stop offset="0.5" stopColor={color} stopOpacity={0.22} />
          <stop offset="1" stopColor={color} stopOpacity={0.36} />
        </radialGradient>
      </defs>
      {glow > 0 && <circle cx={c[0]} cy={c[1]} r={rad + 9 / s} fill="none" stroke={color} strokeWidth={22 / s} opacity={0.38 * glow} />}
      <circle cx={c[0]} cy={c[1]} r={rad} fill={`url(#${id})`} stroke={color} strokeWidth={(rad > 100 ? 7 : 6) * (1 + 0.5 * glow) / s} />
      <circle cx={c[0]} cy={c[1]} r={6 / s} fill={color} stroke="#fff" strokeWidth={2 / s} />
    </g>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity?: number; dash?: string; t?: number }> = ({ a, b, color, width = 6, opacity = 1, dash, t = 1 }) =>
  opacity <= 0 || t <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Pulse: React.FC<{ p: Pt; start: number; color: string; dur?: number; k?: number }> = ({ p, start, color, dur = 40, k = 1 }) => {
  const f = useCurrentFrame();
  const t = (f - start) / dur;
  if (t < 0 || t > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={(14 + 40 * t) * k} fill="none" stroke={color} strokeWidth={7 * k} opacity={1 - t} />;
};

/** Right-angle mark at `v` between directions toward `a` and `b`. */
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size: number; color?: string; width?: number; opacity?: number }> = ({ v, a, b, size, color = C.ink, width = 4, opacity = 1 }) => {
  const ua: Pt = [a[0] - v[0], a[1] - v[1]];
  const ub: Pt = [b[0] - v[0], b[1] - v[1]];
  const la = Math.hypot(ua[0], ua[1]) || 1;
  const lb = Math.hypot(ub[0], ub[1]) || 1;
  const p1: Pt = [v[0] + (ua[0] / la) * size, v[1] + (ua[1] / la) * size];
  const p3: Pt = [v[0] + (ub[0] / lb) * size, v[1] + (ub[1] / lb) * size];
  const p2: Pt = [p1[0] + p3[0] - v[0], p1[1] + p3[1] - v[1]];
  return opacity <= 0 ? null : <polyline points={poly([p1, p2, p3])} fill="none" stroke={color} strokeWidth={width} opacity={opacity} strokeLinejoin="round" />;
};

type FigA = {
  tx?: number; ty?: number; s?: number; o?: number; bold?: number;
  big?: number; bigGlow?: number; cA?: number; cB?: number; cC?: number; cD?: number; cGlow?: number; corners?: number;
  names?: number; faceD?: number; pyr?: [number, number, number, number]; olines?: [number, number, number, number];
  sheet?: number; little?: number; tGlow?: number; tDot?: number; rad?: number; ticks?: number; dh?: number; mark12?: number; grey?: number;
  children?: React.ReactNode;
};

const FACES: Pt[][] = [[PA, PB, PD], [PA, PC, PD], [PB, PC, PD], [PA, PB, PC]]; // ABD (front), ACD, BCD, ABC (base)

const FigureA: React.FC<FigA> = ({
  tx = 0, ty = 0, s = 1, o = 1, bold = 1, big = 0, bigGlow = 0, cA = 0, cB = 0, cC = 0, cD = 0, cGlow = 0, corners, names = 0, faceD = 0,
  pyr = [0, 0, 0, 0], olines = [0, 0, 0, 0], sheet = 0, little = 0, tGlow = 0, tDot = 0, rad = 0, ticks = 0, dh = 0, mark12 = 0, grey = 0, children,
}) => {
  const w = (n: number) => (n * bold) / s;
  const ca = corners ?? cA;
  const cb = corners ?? cB;
  const cc = corners ?? cC;
  const cd = corners ?? cD;
  const FC = [C.blue, '#e056c7', AMB, '#14b8c4'];
  const dash = `${w(14)} ${w(10)}`;
  const tick = (p: Pt, q: Pt) => {
    const m = mid(p, q);
    const d: Pt = [q[0] - p[0], q[1] - p[1]];
    const l = Math.hypot(d[0], d[1]);
    const n: Pt = [-d[1] / l, d[0] / l];
    const k = 14 / s;
    return <line x1={m[0] - n[0] * k} y1={m[1] - n[1] * k} x2={m[0] + n[0] * k} y2={m[1] + n[1] * k} stroke={RED} strokeWidth={6 / s} strokeLinecap="round" />;
  };
  const du: Pt = [PO[0] - TF[0], PO[1] - TF[1]];
  const dl = Math.hypot(du[0], du[1]);
  const vperp: Pt = [-du[1] / dl, du[0] / dl];
  return (
    <Ctx.Provider value={{ s }}>
      <g opacity={o}>
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          {/* tinted faces: flash at D, pyramid shading */}
          {[0, 1, 2].map((i) => (faceD > 0 ? <polygon key={'f' + i} points={poly(FACES[i])} fill={C.blue} opacity={0.3 * faceD} /> : null))}
          {FACES.map((F, i) => (pyr[i] > 0 ? <polygon key={'p' + i} points={poly(F)} fill={FC[i]} opacity={0.32 * pyr[i]} /> : null))}
          {/* hidden edges */}
          <g stroke={C.ink} strokeWidth={w(4)} strokeDasharray={dash} strokeLinecap="round" opacity={0.7}>
            <line x1={PC[0]} y1={PC[1]} x2={PA[0]} y2={PA[1]} />
            <line x1={PC[0]} y1={PC[1]} x2={PB[0]} y2={PB[1]} />
            <line x1={PC[0]} y1={PC[1]} x2={PD[0]} y2={PD[1]} />
          </g>
          <Ball c={QC} rad={RSM} color={SMALL} id="gcC" o={cc * (1 - 0.7 * grey)} glow={cGlow} />
          <Ball c={PO} rad={RBIG} color={BIG} id="gbig" o={big} glow={bigGlow} />
          {/* centre to the corners */}
          {olines.map((t, i) => {
            const P = [PA, PB, PC, PD][i];
            return <Seg key={'o' + i} a={PO} b={P} color={C.ink} width={w(4)} t={t} dash={i === 2 ? dash : undefined} opacity={0.85} />;
          })}
          {/* front edges */}
          <g stroke={C.ink} strokeWidth={w(6)} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <polyline points={poly([PA, PB, PD, PA])} />
          </g>
          <Ball c={QA} rad={RSM} color={SMALL} id="gcA" o={ca * (1 - 0.7 * grey)} glow={cGlow} />
          <Ball c={QB} rad={RSM} color={SMALL} id="gcB" o={cb * (1 - 0.7 * grey)} glow={cGlow} />
          <Ball c={QD} rad={RSM} color={SMALL} id="gcD" o={cd * (1 - 0.7 * grey)} glow={cGlow} />
          {/* the sheet through the edge midpoints */}
          {sheet > 0 && (
            <g opacity={sheet}>
              <polygon points={poly([MAD, MBD, MCD])} fill={AMB} fillOpacity={0.32} stroke={AMB} strokeWidth={w(5)} strokeLinejoin="round" />
            </g>
          )}
          {little > 0 && (
            <g opacity={little} stroke={SMALL} strokeWidth={w(9)} strokeLinecap="round" strokeLinejoin="round" fill="none">
              <polyline points={poly([MAD, PD, MBD, MAD])} />
              <line x1={PD[0]} y1={PD[1]} x2={MCD[0]} y2={MCD[1]} strokeDasharray={`${w(14)} ${w(10)}`} />
              <line x1={MBD[0]} y1={MBD[1]} x2={MCD[0]} y2={MCD[1]} strokeDasharray={`${w(14)} ${w(10)}`} />
              <line x1={MAD[0]} y1={MAD[1]} x2={MCD[0]} y2={MCD[1]} strokeDasharray={`${w(14)} ${w(10)}`} />
            </g>
          )}
          {ticks > 0 && (
            <g opacity={ticks}>
              {tick(PD, PA)}
              {tick(PD, PB)}
              {tick(PD, PC)}
            </g>
          )}
          {dh > 0 && (
            <g opacity={dh}>
              <Seg a={PD} b={PH} color={AMB} width={w(6)} dash={`${w(14)} ${w(10)}`} t={dh} />
              <circle cx={PH[0]} cy={PH[1]} r={8 / s} fill={AMB} stroke="#fff" strokeWidth={2 / s} />
            </g>
          )}
          {/* radius to the touch point on face ABD, right angle */}
          {rad > 0 && (
            <g>
              <Seg a={PO} b={TF} color={C.ink} width={w(6)} t={rad} />
              <circle cx={TF[0]} cy={TF[1]} r={7 / s} fill={AMB} stroke="#fff" strokeWidth={2 / s} opacity={rad} />
              <RightMark v={TF} a={PO} b={[TF[0] + 100 * vperp[0], TF[1] + 100 * vperp[1]]} size={15 / s * 1.6} width={3.5 / s} opacity={rad} />
            </g>
          )}
          {tDot > 0 && <circle cx={PT[0]} cy={PT[1]} r={8 / s} fill={AMB} stroke="#fff" strokeWidth={2 / s} opacity={tDot} />}
          {tGlow > 0 && <circle cx={PT[0]} cy={PT[1]} r={(10 + 12 * tGlow) / s} fill="none" stroke={AMB} strokeWidth={6 / s} opacity={0.9 * tGlow} />}
          {names > 0 && (
            <>
              <Lab p={[PA[0] - 34, PA[1] + 24]} text="A" opacity={names} />
              <Lab p={[PB[0] + 36, PB[1] + 4]} text="B" opacity={names} />
              <Lab p={[PC[0] + 36, PC[1] - 14]} text="C" opacity={names} />
              <Lab p={[PD[0], PD[1] - 36]} text="D" opacity={names} />
            </>
          )}
          {mark12 > 0 && <Lab p={[MAD[0] - 52, MAD[1] - 6]} text="12" color={AMB} size={54} opacity={mark12} />}
          {children}
        </g>
      </g>
    </Ctx.Provider>
  );
};

// ---------- Figure B: the side slice through D, A and M (the midpoint of BC), 50 px/unit ----------
const BA: Pt = [1080, 800];
const BM: Pt = [1600, 800];
const BH: Pt = [1426, 800];
const BD: Pt = [1426, 310];
const BO: Pt = [1426, 678];
const BR = 122;
const BT: Pt = [1426, 555];
const BQ: Pt = [1426, 494];
const BQA: Pt = [1253, 739];
const BS1: Pt = [1253, 555];
const BS2: Pt = [1513, 555];

type FigB = {
  tx?: number; o?: number; tri?: number; big?: number; ca?: number; cd?: number; sheet?: number; ah?: number; dh?: number; rt?: number;
  little?: number; tGlow?: number; qline?: number; tag?: number; names?: number; grey?: number; children?: React.ReactNode;
};

const FigureB: React.FC<FigB> = ({ tx = 0, o = 1, tri = 1, big = 0, ca = 0, cd = 0, sheet = 0, ah = 0, dh = 0, rt = 0, little = 0, tGlow = 0, qline = 0, tag = 1, names = 1, children }) => {
  const X = (p: Pt): Pt => [p[0] + tx, p[1]];
  const [a, m, h, d, ob, t, q, qa, s1, s2] = [BA, BM, BH, BD, BO, BT, BQ, BQA, BS1, BS2].map(X);
  return (
    <Ctx.Provider value={{ s: 1 }}>
      <g opacity={o}>
        <polygon points={poly([a, h, d])} fill={C.blue} opacity={0.2 * ah} />
        <polygon points={poly([a, m, d])} fill={C.blue} opacity={0.06 * tri} />
        <Ball c={ob} rad={BR} color={BIG} id="sbig" o={big} />
        <Ball c={qa} rad={61} color={SMALL} id="sca" o={ca} />
        <Ball c={q} rad={61} color={SMALL} id="scd" o={cd} glow={0} />
        <Seg a={d} b={h} color={C.ink} width={4} dash="14 10" opacity={0.7 * Math.max(dh, ah)} />
        <polyline points={poly([d, a, m, d])} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" opacity={tri} />
        <Seg a={s1} b={s2} color={AMB} width={8} opacity={sheet} />
        {little > 0 && <polyline points={poly([s1, d, s2, s1])} fill="none" stroke={SMALL} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" opacity={little} />}
        {qline > 0 && <Seg a={q} b={ob} color={AMB} width={6} dash="10 8" t={qline} />}
        {rt > 0 && <RightMark v={h} a={a} b={d} size={26} width={4} opacity={rt} />}
        {tGlow > 0 && (
          <>
            <circle cx={t[0]} cy={t[1]} r={9} fill={AMB} stroke="#fff" strokeWidth={2} opacity={tGlow} />
            <circle cx={t[0]} cy={t[1]} r={10 + 16 * tGlow} fill="none" stroke={AMB} strokeWidth={6} opacity={0.9 * tGlow} />
          </>
        )}
        {names > 0 && (
          <>
            <Lab p={[a[0] - 32, a[1] + 6]} text="A" opacity={names} />
            <Lab p={[m[0] + 34, m[1] + 6]} text="M" opacity={names} />
            <Lab p={[d[0], d[1] - 36]} text="D" opacity={names} />
            <Lab p={[h[0] + 4, h[1] + 36]} text="H" opacity={names} />
          </>
        )}
        {tag > 0 && <Lab p={[(a[0] + m[0]) / 2, 236]} text="side slice" size={34} color={C.muted} opacity={tag} />}
        {children}
      </g>
    </Ctx.Provider>
  );
};

/** Vertical bracket in screen coordinates (x, y1 top, y2 bottom) with a label to the side. */
const Bracket: React.FC<{ x: number; y1: number; y2: number; tex: string; start: number; color?: string; size?: number; labelSide?: 'right' | 'left'; ly?: number; gap?: number }> = ({ x, y1, y2, tex, start, color = C.ink, size = 50, labelSide = 'right', ly, gap = 18 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const yy = lerp(y1, y2, 1);
  return (
    <>
      <Stage>
        <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={p}>
          <line x1={x} y1={y1} x2={x} y2={lerp(y1, yy, p)} />
          <line x1={x - 12} y1={y1} x2={x + 12} y2={y1} />
          <line x1={x - 12} y1={lerp(y1, yy, p)} x2={x + 12} y2={lerp(y1, yy, p)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: labelSide === 'right' ? x + gap : x - gap, top: ly ?? (y1 + y2) / 2, transform: `translate(${labelSide === 'right' ? '0' : '-100%'},-50%)`, opacity: p, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </>
  );
};

// ---------- small helpers ----------
const PANEL = 980;

const Eq: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; fadeAt?: number; x?: number; box?: string }> = ({ y, start, tex, size = 52, color, fadeAt, x = PANEL, box }) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 14) * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - ease(f, start, 14)) * 22, opacity: op, whiteSpace: 'nowrap', ...(box && { border: `5px solid ${box}`, borderRadius: 22, padding: '4px 22px', marginLeft: -27 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const ChimeAt: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CHOICES = ['8\\sqrt6\\pi', '9\\sqrt6\\pi', '12\\sqrt6\\pi', '16\\sqrt6\\pi', '40\\sqrt6\\pi'];

const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start: number; green?: number; size?: number }> = ({ x, y, w = 900, start, green = 0, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const g = i === 2 ? green : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 5, 10), background: g > 0 ? OK : C.card, color: g > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={g > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const makeCard = (): React.CSSProperties => ({ background: C.card, borderRadius: 30, padding: '28px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' });

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = ease(f, at(scene, 0, 0.3), 16);
  const k = [0, 1, 2, 3].map((i) => ease(f, at(scene, 0, 0.45 + 0.07 * i), 12));
  return (
    <>
      <Stage>
        <FigureA big={big} cA={k[0]} cB={k[1]} cC={k[2]} cD={k[3]} />
      </Stage>
      <Text x={1000} y={380} w={850} size={104} weight={900} style={fadeUp(f, at(scene, 0, 0.7))}>
        How much <span style={{ color: SMALL }}>glass</span>?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const face = bump(f, at(scene, 3, 0.45), at(scene, 3, 0.85), 8);
  const bigG = bump(f, at(scene, 2, 0.05), at(scene, 2, 0.95), 12);
  const cG = bump(f, at(scene, 3, 0.05), at(scene, 4, 0.0), 12);
  const e12 = ease(f, at(scene, 1, 0.5), 12);
  return (
    <>
      <Stage>
        <FigureA tx={896} ty={64} s={0.85} big={1} corners={1} bigGlow={bigG} cGlow={cG} faceD={face} mark12={e12} />
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 880, ...makeCard(), fontSize: 40, fontWeight: 600, lineHeight: 1.42, ...fadeUp(f, at(scene, 0, 0.3)) }}>
        A regular tetrahedron has <Mark on={at(scene, 1, 0.5)}>edge length 12</Mark>. A ball inside it <Mark on={at(scene, 2, 0.1)}>touches all four faces</Mark>. At each corner sits a smaller ball that{' '}
        <Mark on={at(scene, 3, 0.1)}>touches the big ball and the three faces there</Mark>. <Mark on={at(scene, 4, 0.1)}>What is the total volume of the five balls?</Mark>
      </div>
      <ChoiceRow x={60} y={640} w={900} start={at(scene, 5, 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigureA tx={0} ty={0} big={1} corners={1} bigGlow={bump(f, at(scene, 0, 0.3), at(scene, 0, 0.6))} cGlow={bump(f, at(scene, 0, 0.6), at(scene, 1, 0.0))} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 160, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ ...fadeUp(f, at(scene, 0, 0.35)), alignSelf: 'flex-start', background: BIG, color: '#fff', borderRadius: 999, padding: '8px 36px' }}>
          <Tex tex="r=\,?" size={64} color="#fff" />
          <span style={{ fontSize: 40, fontWeight: 800, marginLeft: 18 }}>big ball</span>
        </div>
        <div style={{ ...fadeUp(f, at(scene, 0, 0.7)), alignSelf: 'flex-start', background: SMALL, color: '#fff', borderRadius: 999, padding: '8px 36px' }}>
          <Tex tex="x=\,?" size={64} color="#fff" />
          <span style={{ fontSize: 40, fontWeight: 800, marginLeft: 18 }}>corner ball</span>
        </div>
      </div>
      <Eq y={490} start={at(scene, 1, 0.05)} tex="\text{total}=\text{big}+4\times\text{corner}" size={52} />
      <Eq y={620} start={at(scene, 1, 0.45)} tex="V=\dfrac43\,\pi\,r^3" size={78} box={C.amber} />
    </>
  );
};

const makePause = (prompt: string, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigureA tx={0} ty={0} big={1} corners={1} />
      </Stage>
      <Text x={1330} y={130} w={780} size={44} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {variant && (
        <div style={{ position: 'absolute', left: 1330 - 300, top: 240, width: 600, textAlign: 'center', opacity: ease(f, 8, 12) }}>
          <Tex tex="\text{edge}=6\sqrt2" size={58} />
        </div>
      )}
      <Countdown scene={scene} seconds={5} x={1330} y={600} tick={TICK} />
    </>
  );
};

/** Top view of the base: A(1050,700), B, C; 36 px/unit. */
const TA: Pt = [1050, 700];
const TB: Pt = [1482, 700];
const TC: Pt = [1266, 326];
const TM: Pt = [1374, 513];
const TH: Pt = [1266, 575];

const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = ease(f, at(scene, 1, 0.35), 18);
  const topOut = 1 - ease(f, at(scene, 4, 0.0), 12);
  const hHalf = ease(f, at(scene, 2, 0.1), 14);
  const split = ease(f, at(scene, 3, 0.15), 14);
  const lab3 = hHalf * (1 - ease(f, at(scene, 3, 0.1), 10));
  const figA = (1 - ease(f, at(scene, 4, 0.0), 14) * 0.85) * (1 - ease(f, at(scene, 5, 0.0), 12));
  const bOn = ease(f, at(scene, 4, 0.0), 14);
  return (
    <>
      <Stage>
        <FigureA o={figA} names={1} ticks={ease(f, at(scene, 1, 0.1), 12)} dh={ease(f, at(scene, 1, 0.55), 20)}>
          <Lab p={[PH[0] + 30, PH[1] + 26]} text="H" opacity={ease(f, at(scene, 1, 0.7), 12)} />
        </FigureA>
        {/* top view */}
        <g opacity={top * topOut}>
          <polygon points={poly([TA, TB, TC])} fill={C.blue} opacity={0.1} />
          <polygon points={poly([TA, TB, TM])} fill={AMB} opacity={0.3 * hHalf} />
          <polygon points={poly([TA, TB, TC])} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <Seg a={TA} b={TM} color={AMB} width={7} t={hHalf} />
          <RightMark v={TM} a={TA} b={TB} size={24} width={4} opacity={hHalf} />
          <circle cx={TH[0]} cy={TH[1]} r={10} fill={RED} stroke="#fff" strokeWidth={3} opacity={ease(f, at(scene, 1, 0.7), 12)} />
          <Seg a={TA} b={TH} color={RED} width={9} t={split} />
          <Lab p={[TA[0] - 30, TA[1] + 6]} text="A" />
          <Lab p={[TB[0] + 32, TB[1] + 6]} text="B" />
          <Lab p={[TC[0], TC[1] - 34]} text="C" />
          <Lab p={[TM[0] + 34, TM[1] - 14]} text="M" opacity={hHalf} />
          <Lab p={[TH[0] - 28, TH[1] - 28]} text="H" opacity={ease(f, at(scene, 1, 0.7), 12)} />
          <Lab p={[1266, 244]} text="the bottom, seen from above" size={32} color={C.muted} opacity={top} />
        </g>
        {/* Figure B right triangle A-H-D */}
        <FigureB o={bOn} tri={1} ah={1} dh={1} rt={ease(f, at(scene, 4, 0.5), 12)} names={1} />
      </Stage>
      <TexAt x={1266} y={744} tex="12" size={52} color={AMB} opacity={lab3 * top * topOut} />
      <TexAt x={1426} y={607} tex="6" size={52} color={AMB} opacity={lab3 * topOut} />
      <TexAt x={1160} y={548} tex="6\sqrt3" size={52} color={AMB} opacity={lab3 * topOut} />
      <TexAt x={1112} y={592} tex="4\sqrt3" size={52} color={RED} opacity={split * topOut} />
      <TexAt x={1352} y={592} tex="2\sqrt3" size={52} color={C.ink} opacity={split * topOut} />
      {/* Figure B labels */}
      <TexAt x={1230} y={540} tex="12" size={54} color={C.ink} opacity={bOn * ease(f, at(scene, 4, 0.25), 12)} />
      <TexAt x={1252} y={763} tex="4\sqrt3" size={54} color={RED} opacity={bOn * ease(f, at(scene, 4, 0.4), 12)} />
      <TexAt x={1478} y={560} tex="h" size={60} color={C.ink} opacity={bOn * ease(f, at(scene, 4, 0.55), 12)} />
      <Eq x={90} y={170} start={at(scene, 5, 0.05)} tex="h^2=12^2-(4\sqrt3)^2" size={56} />
      <Eq x={90} y={275} start={at(scene, 5, 0.3)} tex="=144-48=96" size={56} />
      <Eq x={90} y={385} start={at(scene, 5, 0.6)} tex="h=\sqrt{96}=\sqrt{16}\cdot\sqrt6" size={52} />
      <Eq x={90} y={515} start={at(scene, 5, 0.8)} tex="h=4\sqrt6" size={70} box={OK} />
    </>
  );
};

const Sol1Radius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zoom = ease(f, at(scene, 2, 0.1), 22) * (1 - ease(f, at(scene, 3, 0.0), 22));
  void zoom;
  const s = 1;
  const tx = 0;
  const ty = 0;
  const figB = ease(f, at(scene, 2, 0.05), 14) * (1 - ease(f, at(scene, 3, 0.0), 12));
  const ol = [0, 1, 2, 3].map((i) => ease(f, at(scene, 0, 0.45 + 0.1 * i), 12)) as [number, number, number, number];
  const pyrAt = (t: number) => ease(f, t, 12);
  const sh = (i: number) => {
    const st = i === 0 ? at(scene, 1, 0.05) : at(scene, 1, 0.3 + 0.2 * (i - 1));
    const en = i === 0 ? at(scene, 1, 0.3) : st + 20;
    return pyrAt(st) * (1 - ease(f, en, 12) * (i === 0 ? 1 : 1));
  };
  // The face ABD stays lit through the radius lines (L3, L4)
  const faceLit = ease(f, at(scene, 2, 0.0), 12);
  const keep = Math.max(sh(0), faceLit * 0.9);
  const rad = ease(f, at(scene, 2, 0.15), 18);
  const rl = ease(f, at(scene, 2, 0.4), 12);
  const sp = (p: Pt): Pt => [tx + s * p[0], ty + s * p[1]];
    const cancel = ease(f, at(scene, 4, 0.0), 14);
  const strike = (t: string) => t;
  void strike;
  return (
    <>
      <Stage>
        <FigureA tx={tx} ty={ty} s={s} big={1} bigGlow={0} olines={ol} pyr={[keep, sh(1), sh(2), sh(3)]} />
        <FigureB o={figB} big={1} tri={1} names={1}>
          <Seg a={BO} b={BH} color={C.ink} width={7} t={rad} />
          <circle cx={BH[0]} cy={BH[1]} r={8} fill={AMB} stroke="#fff" strokeWidth={2} opacity={rad} />
          <RightMark v={BH} a={BO} b={BA} size={28} width={4} opacity={rad} />
        </FigureB>
      </Stage>
      <TexAt x={BH[0] + 46} y={BO[1] + 58} tex="r" size={64} color={C.ink} opacity={rl * figB} />
      <TexAt x={sp([410, 570])[0]} y={sp([410, 570])[1]} tex="F" size={60} color={C.ink} opacity={ease(f, at(scene, 3, 0.3), 12)} />
      <Eq y={190} start={at(scene, 3, 0.12)} tex="4\cdot\dfrac13\,F\,r=\dfrac13\,F\,h" size={64} fadeAt={at(scene, 4, 0.05)} />
      <Eq y={190} start={at(scene, 4, 0.05)} tex="4\cdot\cancel{\dfrac13}\,\cancel{F}\,r=\cancel{\dfrac13}\,\cancel{F}\,h" size={64} />
      <Eq y={360} start={at(scene, 4, 0.35)} tex="4r=h" size={72} />
      <Eq y={500} start={at(scene, 4, 0.55)} tex="r=\dfrac{4\sqrt6}{4}=\sqrt6" size={68} box={BIG} />
      {cancel > 0 && null}
    </>
  );
};

const Sol1Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const TX = -120;
  const sheet = ease(f, at(scene, 0, 0.3), 16);
  const little = ease(f, at(scene, 2, 0.1), 14);
  const cd = ease(f, at(scene, 3, 0.1), 16);
  const tg = bump(f, at(scene, 4, 0.1), at(scene, 4, 0.9), 12);
  const ql = ease(f, at(scene, 4, 0.15), 16);
  return (
    <>
      <Stage>
        <FigureA big={1} sheet={sheet} tDot={sheet} little={little} cD={cd} tGlow={tg} />
        <FigureB tx={TX} big={1} sheet={sheet} little={little} cd={cd} dh={1} tGlow={Math.max(tg, 0)} qline={ql} names={1} />
        <circle cx={BT[0] + TX} cy={BT[1]} r={9} fill={AMB} stroke="#fff" strokeWidth={2} opacity={sheet} />
      </Stage>
      <TexAt x={BT[0] + TX + 70} y={BT[1] - 40} tex="T" size={50} color={AMB} opacity={sheet} />
      <Bracket x={1565} y1={555} y2={800} size={46} tex="2r=2\sqrt6" start={at(scene, 1, 0.1)} color={BIG} ly={690} />
      <Bracket x={1860} y1={310} y2={800} tex="4\sqrt6" start={at(scene, 1, 0.35)} color={C.ink} labelSide="left" ly={430} />
      <Pill x={1560} y={500} color={AMB} style={{ ...fadeUp(f, at(scene, 1, 0.6)), fontSize: 44, padding: '4px 26px' }}>
        half!
      </Pill>
      <TexAt x={650} y={332} tex="\times\,\dfrac12" size={64} color={SMALL} opacity={ease(f, at(scene, 2, 0.35), 12)} />
      <Pill x={880} y={95} color={SMALL} style={{ ...fadeUp(f, at(scene, 5, 0.3)), padding: '6px 34px' }}>
        <Tex tex="\text{corner }x=\sqrt6/2" size={58} color="#fff" />
      </Pill>
    </>
  );
};

const Sol1Volume: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = ease(f, at(scene, 5, 0.0), 12);
  const rows = 1 - end;
  const demo = ease(f, at(scene, 2, 0.15), 14) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const shrink = ease(f, at(scene, 2, 0.4), 40);
  const done = at(scene, 5, 0.95);
  const green = ease(f, done, 10);
  return (
    <>
      <Stage>
        <FigureA big={1} corners={1} />
        {demo > 0 && (
          <g opacity={demo}>
            <circle cx={1090} cy={620} r={70} fill={BIG} fillOpacity={0.25} stroke={BIG} strokeWidth={6} />
            <path d="M1200 620 H1450" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <polygon points="1472,620 1444,604 1444,636" fill={C.ink} />
            <circle cx={1600} cy={620} r={lerp(70, 35, shrink)} fill={SMALL} fillOpacity={0.25} stroke={SMALL} strokeWidth={6} />
          </g>
        )}
      </Stage>
      <div style={{ opacity: rows }}>
        <Eq y={80} start={at(scene, 0, 0.3)} tex="V_{\text{big}}=\dfrac43\,\pi\,(\sqrt6)^3" size={56} />
        <Eq y={205} start={at(scene, 1, 0.1)} tex="(\sqrt6)^3=6\sqrt6" size={52} />
        <Eq x={1480} y={185} start={at(scene, 1, 0.35)} tex="\dfrac43\cdot6=8" size={52} />
        <Eq y={290} start={at(scene, 1, 0.7)} tex="V_{\text{big}}=8\sqrt6\,\pi" size={58} color={BIG} box={BIG} />
        <Eq y={390} start={at(scene, 3, 0.1)} tex="\left(\dfrac12\right)^3=\dfrac18" size={56} />
        <Eq y={575} start={at(scene, 3, 0.55)} tex="V_{\text{corner}}=8\sqrt6\pi\div8=\sqrt6\pi" size={50} color={SMALL} box={SMALL} />
        <Eq y={705} start={at(scene, 4, 0.35)} tex="4\times\sqrt6\,\pi=4\sqrt6\,\pi" size={52} />
      </div>
      <Text x={1090} y={470} w={480} size={40} weight={800} color={C.muted} style={{ opacity: demo }} align="center">
        every length halves
      </Text>
      <Eq y={170} start={at(scene, 5, 0.3)} tex="8\sqrt6\,\pi+4\sqrt6\,\pi=12\sqrt6\,\pi" size={62} />
      <ChoiceRow x={PANEL} y={330} w={880} start={at(scene, 5, 0.0)} green={green} />
      <Answer x={1700} y={680} value="C" start={done} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const TX = -800;
  const walk = ease(f, at(scene, 0, 0.1), 80);
  const dot: Pt = [BD[0] + TX, lerp(BD[1], BH[1], walk)];
  const cd = ease(f, at(scene, 3, 0.1), 16);
  const X = (p: Pt): Pt => [p[0] + TX, p[1]];
  const Dp = X(BD);
  const Op = X(BO);
  const Qp = X(BQ);
  const Hp = X(BH);
  return (
    <>
      <Stage>
        <FigureB tx={TX} big={1} cd={cd} dh={1} />
        <circle cx={Op[0]} cy={Op[1]} r={9} fill={BIG} stroke="#fff" strokeWidth={3} />
        <circle cx={Hp[0]} cy={Hp[1]} r={8} fill={C.ink} />
        {cd > 0 && <circle cx={Qp[0]} cy={Qp[1]} r={9} fill={SMALL} stroke="#fff" strokeWidth={3} opacity={cd} />}
        <Seg a={Dp} b={dot} color={AMB} width={9} opacity={1} />
        <circle cx={dot[0]} cy={dot[1]} r={14} fill={RED} stroke="#fff" strokeWidth={3} opacity={ease(f, at(scene, 0, 0.0), 8) * (1 - ease(f, at(scene, 1, 0.0), 10) * 0)} />
        {cd > 0 && <Seg a={Qp} b={[Qp[0] + 61, Qp[1]]} color={SMALL} width={6} opacity={cd} />}
      </Stage>
      <TexAt x={Qp[0] + 96} y={Qp[1] - 6} tex="x" size={54} color={SMALL} opacity={cd} />
      <Bracket x={870} y1={678} y2={800} tex="r" start={at(scene, 1, 0.15)} color={BIG} />
      <Bracket x={970} y1={310} y2={800} tex="4r" start={at(scene, 1, 0.55)} color={C.ink} />
      <Bracket x={870} y1={310} y2={678} tex="3r" start={at(scene, 2, 0.2)} color={AMB} />
      <Bracket x={1080} y1={310} y2={494} tex="3x" start={at(scene, 3, 0.45)} color={SMALL} />
      <Bracket x={1080} y1={494} y2={678} tex="r+x" start={at(scene, 4, 0.2)} color={AMB} />
      <div style={{ opacity: 1 - ease(f, at(scene, 7, 0.0), 12) }}>
      <Eq x={1260} y={90} start={at(scene, 5, 0.1)} tex="3r-3x=r+x" size={56} />
      <Eq x={1260} y={185} start={at(scene, 5, 0.45)} tex="2r=4x" size={56} />
      <Eq x={1260} y={285} start={at(scene, 5, 0.75)} tex="x=\dfrac r2" size={64} box={SMALL} />
      <Eq x={1260} y={460} start={at(scene, 6, 0.1)} tex="4\times\dfrac18=\dfrac12" size={56} />
      <Eq x={1260} y={590} start={at(scene, 6, 0.5)} tex="5\text{ balls}=1\dfrac12\text{ big}" size={52} />
      <Eq x={1260} y={725} start={at(scene, 6, 0.85)} tex="=1\dfrac12\times8\sqrt6\pi=12\sqrt6\pi" size={48} color={OK} />
      </div>
      <div style={{ position: 'absolute', left: 1260, top: 300, width: 640, ...makeCard(), border: `5px solid ${AMB}`, fontSize: 46, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, at(scene, 7, 0.1), 14) }}>
        <span style={{ color: AMB }}>Tip:</span> balls on one line? Add the distances along it.
      </div>
    </>
  );
};

const TRAP_PANEL = 1000;

const TrapCard: React.FC<{ start: number; end: number; tag: string; children: React.ReactNode }> = ({ start, end, tag, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: TRAP_PANEL, top: 170, width: 860, ...makeCard(), border: `6px solid ${RED}`, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 40, fontWeight: 900, marginBottom: 18 }}>{tag}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const cross5 = ease(f, at(scene, 4, 0.5), 14);
  const figO = 1 - ease(f, L(4), 12);
  const five = ease(f, L(4), 12);
  const one = ease(f, L(1), 10);
  const cl = ease(f, L(2), 10);
  return (
    <>
      <Stage>
        <FigureA o={figO} tx={20} ty={30} s={0.95} big={1} cA={0.25 + 0.75 * cl} cB={0.25 + 0.75 * cl} cC={0.25 + 0.75 * cl} cD={0.25 + 0.75 * Math.max(cl, one * (1 - ease(f, L(2), 10)))} />
        {five > 0 && (
          <g opacity={five}>
            {[0, 1, 2, 3, 4].map((i) => {
              const cx = 100 + i * 170;
              return (
                <g key={i}>
                  <circle cx={cx + 20} cy={500} r={72} fill={BIG} fillOpacity={0.25} stroke={BIG} strokeWidth={7} />
                </g>
              );
            })}
            <g stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={cross5}>
              <line x1={50} y1={410} x2={50 + 880 * cross5} y2={410 + 180 * cross5} />
            </g>
          </g>
        )}
      </Stage>
      <TrapCard start={L(0)} end={L(1)} tag="A">
        <Tex tex="8\sqrt6\,\pi=\text{big ball only}" size={52} />
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted }}>the four corners are missing</div>
      </TrapCard>
      <TrapCard start={L(1)} end={L(2)} tag="B">
        <Tex tex="8\sqrt6\,\pi+\sqrt6\,\pi=9\sqrt6\,\pi" size={52} />
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted }}>one corner ball, but there are four</div>
      </TrapCard>
      <TrapCard start={L(2)} end={L(3)} tag="D">
        <Tex tex="\text{corner}=\dfrac14\cdot8\sqrt6\pi=2\sqrt6\pi" size={50} />
        <Tex tex="8\sqrt6\pi+4\cdot2\sqrt6\pi=16\sqrt6\pi" size={50} />
      </TrapCard>
      <TrapCard start={L(3)} end={L(4)} tag="D: the slip">
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <Tex tex="\left(\dfrac12\right)^3=\dfrac18" size={56} color={OK} />
          <span style={{ fontSize: 56, color: OK, fontWeight: 900 }}>✓</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <Tex tex="\left(\dfrac12\right)^2=\dfrac14" size={56} color={RED} />
          <span style={{ fontSize: 56, color: RED, fontWeight: 900 }}>✗</span>
        </div>
      </TrapCard>
      <TrapCard start={L(4)} end={scene.frames + 100} tag="E">
        <Tex tex="5\times8\sqrt6\,\pi=40\sqrt6\,\pi" size={52} />
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted }}>five BIG balls, but four are small</div>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigureA tx={880} ty={40} s={0.9} big={1} corners={1} />
      </Stage>
      <div style={{ position: 'absolute', left: 90, top: 200, width: 780, ...makeCard(), fontSize: 46, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4) }}>
        Same five balls, but now
        <div style={{ margin: '10px 0' }}>
          <Tex tex="\text{edge}=6\sqrt2" size={66} />
        </div>
        <Mark on={at(scene, 1, 0.1)}>What is the total volume of the five balls?</Mark>
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 5, 0.95);
  const g = pop(f, done, 30);
  const LX = 70;
  return (
    <>
      <Eq x={LX} y={115} start={at(scene, 0, 0.1)} tex="\text{median}=6\sqrt2\cdot\dfrac{\sqrt3}{2}=3\sqrt6" size={50} />
      <Eq x={LX} y={290} start={at(scene, 0, 0.5)} tex="\dfrac23\cdot3\sqrt6=2\sqrt6,\quad(2\sqrt6)^2=24" size={50} />
      <Eq x={LX} y={430} start={at(scene, 1, 0.1)} tex="h^2=72-24=48" size={52} />
      <Eq x={LX} y={515} start={at(scene, 1, 0.6)} tex="h=4\sqrt3" size={58} box={C.blue} />
      <Eq x={LX} y={630} start={at(scene, 2, 0.15)} tex="r=\dfrac{4\sqrt3}{4}=\sqrt3" size={56} box={BIG} />
      <Eq x={1000} y={150} start={at(scene, 3, 0.1)} tex="\dfrac43\pi(\sqrt3)^3=\dfrac43\pi\cdot3\sqrt3" size={48} />
      <Eq x={1000} y={275} start={at(scene, 3, 0.65)} tex="=4\sqrt3\,\pi" size={56} />
      <Eq x={1000} y={395} start={at(scene, 4, 0.2)} tex="\dfrac12\cdot4\sqrt3\pi=2\sqrt3\,\pi" size={50} color={SMALL} />
      <Eq x={1000} y={520} start={at(scene, 5, 0.1)} tex="4\sqrt3\pi+2\sqrt3\pi" size={52} />
      <ChimeAt start={done} />
      {g > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 610, background: OK, color: '#fff', borderRadius: 30, padding: '8px 44px', transform: `scale(${g})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          <Tex tex="6\sqrt3\,\pi" size={104} color="#fff" />
        </div>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0.0));
  const TX = -800;
  const sheet = ease(f, at(scene, 1, 0.15), 14);
  const c1 = ease(f, at(scene, 0, 0.1), 14) * (1 - ease(f, at(scene, 1, 0.0), 12));
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <FigureB tx={TX} big={1} dh={1} ca={sheet} cd={sheet} sheet={sheet} little={sheet} />
        </Stage>
        <Bracket x={870} y1={678} y2={800} tex="r" start={at(scene, 0, 0.35)} color={BIG} />
        <Bracket x={970} y1={310} y2={800} tex="4r" start={at(scene, 0, 0.55)} color={C.ink} />
        <div style={{ position: 'absolute', left: 1180, top: 210, width: 700, ...makeCard(), opacity: c1, border: `5px solid ${BIG}` }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: BIG, marginBottom: 10 }}>The big idea</div>
          <Tex tex="r=\dfrac14\times\text{height}" size={60} />
        </div>
        <div style={{ position: 'absolute', left: 1180, top: 210, width: 700, ...makeCard(), opacity: ease(f, at(scene, 1, 0.1), 14) * cardOut, border: `5px solid ${AMB}` }}>
          <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.3, marginBottom: 12 }}>
            A sheet on top cuts a <span style={{ color: SMALL }}>½-size copy</span>.
          </div>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>corner radius</div>
          <Tex tex="x=\dfrac r2" size={60} />
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('A big ball and four corner balls: what is the total volume?', false),
  'sol1-height': Sol1Height,
  'sol1-radius': Sol1Radius,
  'sol1-cut': Sol1Cut,
  'sol1-volume': Sol1Volume,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('Same five balls in a smaller pyramid: what is the total volume?', true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tetrahedron, the big ball and the four corner balls. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Each', 'Corner', <span key="q" style={{ color: C.red, fontSize: 170, lineHeight: 1 }}>¼?</span>]}>
    <svg viewBox="110 200 740 660" style={{ width: '100%', height: '100%' }}>
      <FigureA bold={1.7} big={1} corners={1} />
    </svg>
  </ThumbFrame>
);
