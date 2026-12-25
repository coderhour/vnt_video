import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent, type Scene } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Check, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-bug-across-the-cone';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const L = at;
const GRN = C.primary, VIO = C.violet, AMB = C.amber, RED = C.red, GREY = C.muted, INK = C.ink;
const FILL = 'rgba(12,194,129,0.14)';
const d2r = Math.PI / 180;
type Pt = [number, number];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const vis = (f: number, s: number, e?: number) => ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 10));
const pulse = (f: number, t: number) => Math.max(0, 1 - Math.abs(f - t - 8) / 10);
const pd = (pts: Pt[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');

const Vis: React.FC<{ s?: number; e?: number; o?: number; children: React.ReactNode }> = ({ s = -99, e, o = 1, children }) => {
  const v = vis(useCurrentFrame(), s, e) * o;
  return v <= 0 ? null : <g opacity={v}>{children}</g>;
};
const Tx: React.FC<{ x: number; y: number; size?: number; fill?: string; w?: number; anchor?: 'middle' | 'start' | 'end'; children: React.ReactNode }> = ({ x, y, size = 52, fill = INK, w = 800, anchor = 'middle', children }) => (
  <text x={x} y={y + size * 0.35} fontSize={size} fontWeight={w} fill={fill} textAnchor={anchor}>{children}</text>
);
/** Maths row (HTML, absolute). */
const M: React.FC<{ x: number; y: number; tex?: string; text?: string; size?: number; color?: string; s?: number; e?: number; left?: boolean }> = ({ x, y, tex, text, size = 60, color = INK, s = -99, e, left }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? '0' : '-50%'}, calc(-50% + ${(1 - ease(f, s, 14)) * 16}px))`, whiteSpace: 'nowrap', opacity: o, fontWeight: 800, fontSize: size, color }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : text}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Chip: React.FC<{ x: number; y: number; color: string; s: number; e?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, s, e, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, opacity: o, whiteSpace: 'nowrap' }}>{children}</div>;
};

// ---------------------------------------------------------------- geometry
/** 3D cone, local px: V (0,0), radius 4 = 200 px, height 566 px, base ellipse ry 40. rho = distance from V (0..12), th = turn 0..180 (front). */
const c3 = (rho: number, th: number): Pt => [-((50 * rho) / 3) * Math.cos(th * d2r), (566 * rho) / 12 + ((40 * rho) / 12) * Math.sin(th * d2r)];
const P3 = c3(8, 0), Q3 = c3(12, 180), V3: Pt = [0, 0];
/** True shortest path: the flat segment (left P to Q) mapped onto the cone, th = 3 * phi. */
const TRUE3D: Pt[] = range(41).map((i) => {
  const t = i / 40;
  const x = -4 * Math.sqrt(3) * (1 - t), y = -4 * (1 - t) - 12 * t;
  const ang = ((Math.atan2(y, x) / d2r) + 360) % 360;
  return c3(Math.hypot(x, y), 3 * (ang - 210));
});
const ARC3 = (rho: number, a = 8, b = 172): Pt[] => range(33).map((i) => c3(rho, lerp(a, b, i / 32)));
/** Flat slice, local px (V at 0,0, y down, 50 px per unit). */
const LP: Pt = [-346.4, 200], RP: Pt = [346.4, 200], QF: Pt = [0, 600], HF: Pt = [0, 200], VF: Pt = [0, 0];
const SL_L = 'M0 0 L-519.6 300 A600 600 0 0 0 0 600 Z', SL_R = 'M0 0 L0 600 A600 600 0 0 0 519.6 300 Z';

const Bug: React.FC<{ p: Pt; k?: number }> = ({ p, k = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(${k})`}>
    <line x1={8} y1={-8} x2={22} y2={-22} stroke="#2d2d2d" strokeWidth={4} strokeLinecap="round" />
    <line x1={-2} y1={-10} x2={4} y2={-28} stroke="#2d2d2d" strokeWidth={4} strokeLinecap="round" />
    <ellipse rx={20} ry={14} fill="#2d2d2d" stroke="#fff" strokeWidth={3} />
    <circle cx={13} cy={-3} r={5} fill="#fff" />
    <circle cx={-6} cy={-3} r={4} fill={RED} />
    <circle cx={-6} cy={5} r={4} fill={RED} />
  </g>
);
const Dot: React.FC<{ p: Pt; c?: string; r?: number; k?: number }> = ({ p, c = AMB, r = 13, k = 1 }) => <circle cx={p[0]} cy={p[1]} r={r * k} fill={c} stroke="#fff" strokeWidth={4} />;

/** Cone, seen slightly from above. Children are drawn in local px. */
const Cone3D: React.FC<{ x: number; y: number; s?: number; o?: number; rim?: boolean; children?: React.ReactNode }> = ({ x, y, s = 1, o = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={566} rx={200} ry={40} fill="rgba(12,194,129,0.07)" />
    <path d="M0 0 L-200 566 A200 40 0 0 0 200 566 Z" fill={FILL} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-200 566 A200 40 0 0 1 200 566" fill="none" stroke={GRN} strokeWidth={5} strokeDasharray="14 12" />
    {children}
  </g>
);

const Slice: React.FC<{ x?: number; y?: number; k?: number; o?: number; lo?: number; ro?: number; children?: React.ReactNode }> = ({ x = 600, y = 180, k = 1, o = 1, lo = 1, ro = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o}>
    <g opacity={lo}>
      <path d={SL_L} fill={FILL} />
      <path d="M0 0 L-519.6 300 A600 600 0 0 0 0 600" fill="none" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
    </g>
    <g opacity={ro}>
      <path d={SL_R} fill={FILL} />
      <path d="M0 600 A600 600 0 0 0 519.6 300 L0 0" fill="none" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
    </g>
    {children}
  </g>
);

/** A straight line that draws on. */
const Ln: React.FC<{ a: Pt; b: Pt; c?: string; w?: number; dash?: string; s: number; e?: number; dur?: number; o?: number }> = ({ a, b, c = VIO, w = 10, dash, s, e, dur = 22, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur);
  const v = vis(f, s, e) * o;
  if (v <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={v} />;
};
/** A polyline that draws on (solid or dashed), optional arrow head. */
const Pl: React.FC<{ pts: Pt[]; c: string; w?: number; dash?: string; s: number; e?: number; dur?: number; head?: boolean; o?: number; to?: number }> = ({ pts, c, w = 10, dash, s, e, dur = 30, head, o = 1, to = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur) * to;
  const v = vis(f, s, e) * o;
  if (v <= 0) return null;
  const n = Math.max(1, Math.round((pts.length - 1) * p));
  const sub = pts.slice(0, n + 1);
  const a = sub[sub.length - 2] ?? sub[0], b = sub[sub.length - 1];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hp = (da: number): string => `${b[0] - 34 * Math.cos(ang + da)},${b[1] - 34 * Math.sin(ang + da)}`;
  return (
    <g opacity={v}>
      <path d={pd(sub)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
      {head && p > 0.97 && <polygon points={`${b[0] + 6 * Math.cos(ang)},${b[1] + 6 * Math.sin(ang)} ${hp(0.5)} ${hp(-0.5)}`} fill={c} />}
    </g>
  );
};
const OVER: Pt[] = [P3, V3, Q3];
/** Red over-the-tip path P-V-Q (drawn on with pathLength). */
const OverTip: React.FC<{ s: number; e?: number; o?: number; dur?: number }> = ({ s, e, o = 1, dur = 60 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur), v = vis(f, s, e) * o;
  if (v <= 0) return null;
  return <path d={pd(OVER)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={v} />;
};
const RA: React.FC<{ at: Pt; u: Pt; v: Pt; size?: number; c?: string; s?: number; e?: number }> = ({ at: a, u, v, size = 34, c = INK, s = -99, e }) => (
  <Vis s={s} e={e}>
    <path d={`M${a[0] + size * u[0]} ${a[1] + size * u[1]} L${a[0] + size * (u[0] + v[0])} ${a[1] + size * (u[1] + v[1])} L${a[0] + size * v[0]} ${a[1] + size * v[1]}`} fill="none" stroke={c} strokeWidth={5} />
  </Vis>
);
const Cross: React.FC<{ x: number; y: number; r?: number; s: number; w?: number }> = ({ x, y, r = 40, s, w = 12 }) => (
  <Vis s={s}>
    <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} stroke={RED} strokeWidth={w} strokeLinecap="round" />
    <line x1={x - r} y1={y + r} x2={x + r} y2={y - r} stroke={RED} strokeWidth={w} strokeLinecap="round" />
  </Vis>
);

// ---------------------------------------------------------------- question card
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; mark?: [number, number, number] }> = ({ x = 580, y = 120, w = 1290, size = 44, mark = [-99, -99, -99] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A cone has base radius <Mark on={mark[0]}>4</Mark> and slant height <Mark on={mark[0] + 8}>12</Mark>. A bug at a point P on the curved surface, <Mark on={mark[1]}>8 units from the apex</Mark> measured along the surface, wants to crawl along the curved surface to the point Q on the rim of the base that is{' '}
    <Mark on={mark[2]}>directly across the cone from P</Mark> (on the opposite side of the axis). What is the length of the <Mark on={mark[2] + 30}>shortest path</Mark>?
  </div>
);
const CH = ['4\\sqrt{7}', '4\\sqrt{10}', '4\\sqrt{13}', '4\\sqrt{19}', '20'];

/** Standard labelled cone: P bug + Q dot. Tag font is 48 px on screen at scale s. */
const Labels3: React.FC<{ s: number; pp?: number; qp?: number; showP?: boolean; showQ?: boolean }> = ({ s, pp = 0, qp = 0, showP = true, showQ = true }) => (
  <>
    {showP && <><Bug p={P3} k={1 + 0.35 * pp} /><Tx x={P3[0] - 46 / s} y={P3[1] + 4} size={52 / s} fill={VIO} w={900}>P</Tx></>}
    {showQ && <><Dot p={Q3} k={1 + 0.5 * qp} /><Tx x={Q3[0] + 44 / s} y={Q3[1] + 10} size={52 / s} fill={AMB} w={900}>Q</Tx></>}
  </>
);
/** The vague "?" arrow around the side. */
const QArrow: React.FC<{ s: number; e?: number; k?: number; f: number; sc?: number }> = ({ s, e, k = 0, f, sc = 1 }) => (
  <>
    <Pl pts={ARC3(10.2, 14, 172)} c={VIO} w={9} dash="18 14" s={s} e={e} dur={26} head o={0.55 + 0.45 * k} />
    <Vis s={s + 16} e={e}><Tx x={80} y={690} size={110 / sc} fill={VIO} w={900}>?</Tx></Vis>
    {f < 0 && null}
  </>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <>
      <Stage>
        <Cone3D x={600} y={170}>
          <Labels3 s={1} />
          <OverTip s={L(scene, 0, 0.3)} e={L(scene, 1, 0.55)} dur={70} o={1} />
          <OverTip s={L(scene, 1, 0.55)} dur={1} o={0.0} />
          <QArrow s={L(scene, 1, 0.1)} f={f} k={k} />
        </Cone3D>
        <Vis s={L(scene, 0, 0.6)}><Tx x={1120} y={470} size={190} fill={RED} w={900}>20</Tx></Vis>
        <Cross x={1120} y={470} r={110} s={L(scene, 1, 0.05)} w={18} />
      </Stage>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.8;
  const k = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <>
      <QCard mark={[L(scene, 0, 0.45), L(scene, 1, 0.45), L(scene, 2, 0.4)]} />
      <Choices x={580} y={690} start={() => L(scene, 0, 0.3)} items={CH.map((c) => <Tex key={c} tex={c} size={50} />)} />
      <Stage>
        <Cone3D x={330} y={130} s={s}>
          <Labels3 s={s} pp={pulse(f, L(scene, 1, 0.1))} qp={pulse(f, L(scene, 2, 0.1))} />
          <Vis s={L(scene, 0, 0.3)}><Tx x={165} y={290} size={60 / s} fill={GRN} w={900}>12</Tx></Vis>
          <Vis s={L(scene, 0, 0.3)}><line x1={0} y1={566} x2={-200} y2={566} stroke={GRN} strokeWidth={6} strokeDasharray="12 10" /><Tx x={-100} y={668} size={60 / s} fill={GRN} w={900}>4</Tx></Vis>
          <Vis s={L(scene, 1, 0.3)}><Tx x={-67 - 40 / s} y={190} size={60 / s} fill={VIO} w={900}>8</Tx></Vis>
          <QArrow s={L(scene, 2, 0.3)} f={f} k={k} sc={s} />
        </Cone3D>
      </Stage>
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 0.5 + 0.5 * Math.sin(f / 5);
  const half = ARC3(12, 0, 180);
  return (
    <>
      <Stage>
        <Cone3D x={600} y={170}>
          <Labels3 s={1} />
          <Vis s={L(scene, 0, 0.1)}><Tx x={0} y={-36} size={56} fill={INK} w={900}>V</Tx></Vis>
          <Ln a={V3} b={P3} c={VIO} w={14} s={L(scene, 0, 0.3)} />
          <Ln a={V3} b={Q3} c={AMB} w={14} s={L(scene, 0, 0.6)} />
          <Vis s={L(scene, 0, 0.35)}><Tx x={-125} y={190} size={60} fill={VIO} w={900}>8</Tx></Vis>
          <Vis s={L(scene, 0, 0.7)}><Tx x={150} y={190} size={60} fill={AMB} w={900}>12</Tx></Vis>
          <Pl pts={half} c={AMB} w={16} s={L(scene, 1, 0.1)} e={L(scene, 1, 0.99)} dur={50} />
          <Ln a={P3} b={Q3} c={RED} w={8} dash="16 12" s={L(scene, 1, 0.55)} dur={14} />
          <Cross x={(P3[0] + Q3[0]) / 2} y={(P3[1] + Q3[1]) / 2} s={L(scene, 1, 0.8)} r={36} />
        </Cone3D>
        {k < -1 && null}
      </Stage>
      <M left x={1130} y={250} tex="VP = 8" size={72} color={VIO} s={L(scene, 0, 0.3)} />
      <M left x={1130} y={370} tex="VQ = 12" size={72} color={AMB} s={L(scene, 0, 0.65)} />
      <Chip x={1130} y={500} color={AMB} s={L(scene, 1, 0.15)} size={52}>halfway around</Chip>
      <Chip x={1130} y={620} color={VIO} s={L(scene, 1, 0.55)} size={52}>stay on the surface</Chip>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={400} y={170} w={1000} size={42} />
    <Stage><Cone3D x={200} y={160} s={0.6}><Labels3 s={0.6} /></Cone3D></Stage>
    <Countdown scene={scene} seconds={5} x={1650} y={540} tick={TICK} />
  </>
);

// ============================================================ sol1-unroll
const Unroll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = L(scene, 0, 0.5);
  const cone = 1 - ease(f, tr, 22);
  const sl = ease(f, tr, 26);
  const glow = (a: number, b: number) => 0.55 + 0.45 * Math.sin((f - a) / 4) > 0 && f >= a && f < b ? 1 : 0;
  const spokes = range(7).map((i) => {
    const a = (210 + (i + 1) * 15) * d2r;
    return [600 * Math.cos(a), -600 * Math.sin(a)] as Pt;
  });
  const t2 = L(scene, 2, 0.1), t3 = L(scene, 3, 0.05);
  return (
    <>
      <Stage>
        <Cone3D x={600} y={180} o={cone}>
          <Labels3 s={1} showQ={false} />
          <Tx x={0} y={-36} size={56} w={900}>V</Tx>
          <Ln a={V3} b={[-200, 566]} c={AMB} w={12} dash="16 10" s={L(scene, 0, 0.12)} dur={20} />
          <Vis s={L(scene, 0, 0.12)} o={glow(L(scene, 0, 0.12), tr) ? 1 : 0.7}><path d="M0 0 L-200 566" stroke={AMB} strokeWidth={14} fill="none" opacity={0.35} /></Vis>
        </Cone3D>
        <Slice k={lerp(0.85, 1, sl)} o={sl}>
          <Vis s={L(scene, 1, 0.0)}><Tx x={0} y={-34} size={56} w={900}>V</Tx></Vis>
          {spokes.map((p, i) => <Ln key={i} a={VF} b={p} c="#9be3c4" w={5} s={L(scene, 1, 0.1 + 0.07 * i)} dur={12} />)}
          <Vis s={L(scene, 1, 0.5)}><Tx x={300} y={95} size={60} fill={GRN} w={900}>12</Tx></Vis>
          <Vis s={t2} e={t3 + 400}><path d="M-519.6 300 A600 600 0 0 0 519.6 300" fill="none" stroke={AMB} strokeWidth={18} strokeLinecap="round" opacity={0.8 + 0.2 * Math.sin((f - t2) / 4)} /></Vis>
          <Vis s={L(scene, 4, 0.05)}>
            <path d="M-95.3 55 A110 110 0 0 0 95.3 55" fill="none" stroke={AMB} strokeWidth={9} />
            <Tx x={0} y={172} size={60} fill={AMB} w={900}>120°</Tx>
          </Vis>
        </Slice>
        {/* mini cone (L2) then the inset circle (L3) */}
        <Cone3D x={1740} y={100} s={0.3} o={vis(f, t2, t3)}>
          <ellipse cx={0} cy={566} rx={200} ry={40} fill="none" stroke={AMB} strokeWidth={22} />
        </Cone3D>
        <Vis s={t3}>
          <circle cx={1740} cy={200} r={90} fill="none" stroke="#b9bfcc" strokeWidth={5} strokeDasharray="10 9" />
          <path d={`M${1740 + 90 * Math.cos(210 * d2r)} ${200 - 90 * Math.sin(210 * d2r)} A90 90 0 0 0 ${1740 + 90 * Math.cos(330 * d2r)} ${200 - 90 * Math.sin(330 * d2r)}`} fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" />
        </Vis>
      </Stage>
      <M left x={1190} y={230} tex="2\pi \cdot 4 = 8\pi" size={64} s={t2} />
      <M left x={1190} y={360} tex="2\pi \cdot 12 = 24\pi" size={64} s={t3} />
      <M left x={1190} y={510} tex="\dfrac{8\pi}{24\pi} = \dfrac13" size={64} s={L(scene, 3, 0.55)} />
      <M left x={1190} y={690} tex="\dfrac13 \cdot 360^\circ = 120^\circ" size={64} color={AMB} s={L(scene, 4, 0.25)} />
    </>
  );
};

// ============================================================ sol1-half
const Half: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.3), t1 = L(scene, 1, 0.1), t2 = L(scene, 2, 0.05);
  const gl = 0.8 + 0.2 * Math.sin((f - t1) / 4);
  return (
    <>
      <Stage>
        <Slice>
          <Tx x={0} y={-34} size={56} w={900}>V</Tx>
          <Vis s={-99} e={t2}><path d="M-95.3 55 A110 110 0 0 0 95.3 55" fill="none" stroke={AMB} strokeWidth={9} /><Tx x={0} y={172} size={60} fill={AMB} w={900}>120°</Tx></Vis>
          <Vis s={t0}><Dot p={LP} c={VIO} r={15} /><Dot p={RP} c={VIO} r={15} /><Tx x={-392} y={190} size={56} fill={VIO} w={900}>P</Tx><Tx x={392} y={190} size={56} fill={VIO} w={900}>P</Tx></Vis>
          <Vis s={t0 + 20} e={t1}><Tx x={-300} y={295} size={40} fill={GREY} w={800}>same point</Tx><Tx x={300} y={295} size={40} fill={GREY} w={800}>same point</Tx></Vis>
          <Pl pts={range(21).map((i) => [600 * Math.cos((210 + 3 * i) * d2r), -600 * Math.sin((210 + 3 * i) * d2r)] as Pt)} c={AMB} w={18} s={t1} dur={40} o={gl} />
          <Pl pts={range(21).map((i) => [600 * Math.cos((330 - 3 * i) * d2r), -600 * Math.sin((330 - 3 * i) * d2r)] as Pt)} c={AMB} w={18} s={t1} dur={40} o={gl} />
          <Vis s={t1 + 36}><Dot p={QF} c={AMB} r={16} /><Tx x={44} y={620} size={56} fill={AMB} w={900}>Q</Tx></Vis>
          <Ln a={VF} b={QF} c={AMB} w={8} dash="16 12" s={t2} dur={26} />
          <Vis s={t2 + 24}>
            <path d="M-95.3 55 A110 110 0 0 0 0 110" fill="none" stroke={AMB} strokeWidth={9} />
            <path d="M0 110 A110 110 0 0 0 95.3 55" fill="none" stroke={AMB} strokeWidth={9} />
            <Tx x={-88} y={178} size={56} fill={AMB} w={900}>60°</Tx><Tx x={88} y={178} size={56} fill={AMB} w={900}>60°</Tx>
          </Vis>
          <Ln a={LP} b={QF} c={VIO} w={14} s={L(scene, 3, 0.55)} dur={30} />
        </Slice>
      </Stage>
      <Chip x={1190} y={190} color={VIO} s={t0 + 4} e={t1}>same point, two copies</Chip>
      <M left x={1190} y={400} tex="120^\circ \div 2 = 60^\circ" size={68} color={AMB} s={t2 + 30} />
      <Chip x={1190} y={600} color={VIO} s={L(scene, 3, 0.05)} size={52}>straight line = shortest</Chip>
    </>
  );
};

// ============================================================ sol1-measure
const Measure: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.05), t1 = L(scene, 1, 0.3), t2 = L(scene, 2, 0.05), t3 = L(scene, 3, 0.1), t4 = L(scene, 4, 0.1), t5 = L(scene, 5, 0.1), t6 = L(scene, 6, 0.05);
  const fade = 1 - 0.85 * ease(f, t0, 20);
  const glow = (a: number, b: number) => (f >= a && f < b + 40 ? 0.3 + 0.12 * Math.sin((f - a) / 4) : 0);
  return (
    <>
      <Stage>
        <Slice ro={fade}>
          <Tx x={0} y={-34} size={56} w={900}>V</Tx>
          <Vis s={t0}><polygon points={`${VF} ${LP} ${QF}`} fill={VIO} opacity={0.12} /></Vis>
          <Vis s={t2} e={t3}><polygon points={`${VF} ${LP} ${HF}`} fill={AMB} opacity={0.3} /></Vis>
          <Vis s={t2} e={t3 + 20}><polygon points={`${VF} ${HF} ${RP}`} fill={AMB} fillOpacity={0.15} stroke={AMB} strokeWidth={5} strokeDasharray="12 10" /><Tx x={222} y={72} size={60} fill={AMB} w={900}>8</Tx></Vis>
          <Vis s={t5} e={t6 + 60}><polygon points={`${LP} ${HF} ${QF}`} fill={AMB} opacity={0.3} /></Vis>
          <Dot p={LP} c={VIO} r={15} /><Tx x={-392} y={190} size={56} fill={VIO} w={900}>P</Tx>
          <g opacity={fade}><Dot p={RP} c={VIO} r={15} /><Tx x={392} y={190} size={56} fill={VIO} w={900}>P</Tx></g>
          <Dot p={QF} c={AMB} r={16} /><Tx x={44} y={620} size={56} fill={AMB} w={900}>Q</Tx>
          <Ln a={VF} b={QF} c={AMB} w={6} dash="14 10" s={-99} dur={1} />
          <Line2 />
          <Ln a={LP} b={QF} c={VIO} w={14} s={-99} dur={1} />
          <Vis s={t0}>
            <Tx x={-222} y={72} size={60} fill={VIO} w={900}>8</Tx>
            <Tx x={-64} y={430} size={60} fill={GRN} w={900}>12</Tx>
            <path d="M-70 40 A80 80 0 0 0 -40 69" fill="none" stroke={AMB} strokeWidth={0} />
            <Tx x={-70} y={150} size={56} fill={AMB} w={900}>60°</Tx>
          </Vis>
          <Ln a={LP} b={HF} c={AMB} w={8} dash="14 10" s={t1} dur={22} />
          <Ln a={HF} b={RP} c={AMB} w={6} dash="14 10" s={t2} dur={18} o={0.4} />
          <RA at={HF} u={[-1, 0]} v={[0, -1]} s={t1 + 18} c={INK} />
          <Vis s={t1 + 14}><Tx x={36} y={228} size={56} w={900} anchor="start">H</Tx></Vis>
          <Vis s={t3}><Tx x={36} y={100} size={60} fill={AMB} w={900} anchor="start">4</Tx></Vis>
          <Vis s={t3 + 40}><Tx x={36} y={410} size={60} fill={AMB} w={900} anchor="start">8</Tx></Vis>
          <Vis s={t4}><Tx x={-150} y={242} size={48} fill={AMB} w={900}>√48</Tx></Vis>
          <Vis s={t5}><Tx x={-262} y={420} size={52} fill={VIO} w={900}>PQ</Tx></Vis>
        </Slice>
      </Stage>
      <M left x={1190} y={200} text="top triangle: 60° and 90°" size={50} color={AMB} s={t2} e={t3} />
      <M left x={1190} y={280} text="half of an equilateral triangle" size={50} color={AMB} s={t2 + 18} e={t3} />
      <M left x={1190} y={200} tex="VH = 8 \div 2 = 4" size={60} s={t3} />
      <M left x={1190} y={278} tex="HQ = 12 - 4 = 8" size={60} s={t3 + 45} />
      <M left x={1190} y={390} tex="PH^2 = 8^2 - 4^2" size={60} s={t4} />
      <M left x={1190} y={462} tex="\phantom{PH^2} = 64 - 16 = 48" size={60} s={t4 + 40} />
      <M left x={1190} y={570} tex="PQ^2 = 48 + 8^2" size={60} s={t5} />
      <M left x={1190} y={642} tex="\phantom{PQ^2} = 48 + 64 = 112" size={60} s={t5 + 40} />
      <M left x={1190} y={744} tex="\sqrt{112} = \sqrt{16 \cdot 7}" size={54} s={t6} />
      <M left x={1190} y={744} tex="\phantom{\sqrt{112} = \sqrt{16 \cdot 7}} = 4\sqrt7" size={54} color={C.green} s={L(scene, 6, 0.55)} />
      <Chip x={1190} y={800} color={C.green} s={L(scene, 6, 0.8)} size={52}>A &nbsp;4√7</Chip>
      <Chime start={L(scene, 6, 0.9)} />
    </>
  );
};
/** the purple path P-Q, drawn from the start of sol1-measure (it was found in sol1-half). */
const Line2: React.FC = () => <line x1={LP[0]} y1={LP[1]} x2={QF[0]} y2={QF[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" />;

// ============================================================ sol1-back
const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tb = L(scene, 1, 0.05);
  const sl = 1 - ease(f, tb, 22);
  const cone = ease(f, tb, 22);
  const tw = L(scene, 1, 0.38), pw = ease(f, tw, 95);
  const idx = Math.min(40, Math.round(pw * 40));
  return (
    <>
      <Stage>
        <Slice o={sl} ro={1}>
          <Tx x={0} y={-34} size={56} w={900}>V</Tx>
          <Dot p={QF} c={AMB} r={16} /><Tx x={44} y={620} size={56} fill={AMB} w={900}>Q</Tx>
          <Dot p={LP} c={VIO} r={15} /><Tx x={-392} y={190} size={56} fill={VIO} w={900}>P</Tx>
          <Line2 />
          <Tx x={-262} y={420} size={52} fill={VIO} w={900}>PQ</Tx>
        </Slice>
        <Cone3D x={600} y={170} o={cone}>
          <Labels3 s={1} showP={idx === 0} />
          <OverTip s={-99} dur={1} o={0.3} />
          <Pl pts={TRUE3D} c={VIO} w={11} s={tw} dur={95} />
          <Bug p={TRUE3D[idx]} />
        </Cone3D>
      </Stage>
      <M left x={1190} y={260} tex="11^2 = 121" size={72} s={L(scene, 0, 0.05)} />
      <M left x={1190} y={380} tex="112 < 121" size={72} s={L(scene, 0, 0.4)} />
      <M left x={1190} y={510} tex="4\sqrt7 < 11 < 20" size={72} color={C.green} s={L(scene, 0, 0.72)} />
    </>
  );
};

// ============================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, u = 0) => L(scene, i, u);
  const X = 760;
  const stop = t(6, 0);
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <g transform="translate(600 180)">
          <polygon points={`${VF} ${LP} ${QF}`} fill={VIO} fillOpacity={0.1} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
          <Tx x={0} y={-34} size={56} w={900}>V</Tx>
          <Dot p={LP} c={VIO} r={15} /><Tx x={-392} y={190} size={56} fill={VIO} w={900}>P</Tx>
          <Dot p={QF} c={AMB} r={16} /><Tx x={44} y={620} size={56} fill={AMB} w={900}>Q</Tx>
          <Line2 />
          <Vis s={t(0, 0.2)}>
            <Tx x={-222} y={72} size={60} fill={VIO} w={900}>8</Tx>
            <Tx x={-64} y={430} size={60} fill={GRN} w={900}>12</Tx>
            <Tx x={-70} y={150} size={56} fill={AMB} w={900}>60°</Tx>
          </Vis>
          <Vis s={t(1, 0.3)}><Tx x={-262} y={420} size={60} fill={VIO} w={900}>c</Tx></Vis>
          <Ln a={LP} b={HF} c={AMB} w={8} dash="14 10" s={t(6, 0.4)} dur={22} />
        </g>
      </Stage>
      <M left x={X} y={170} tex="c^2 = a^2 + b^2 \underbrace{- 2ab\cos C}_{\text{correction}}" size={58} s={t(1, 0.35)} e={stop} />
      <M left x={X} y={305} text="c = PQ, C = the angle at V" size={46} color={GREY} s={t(1, 0.7)} e={stop} />
      <M left x={X} y={390} tex="8^2 + 12^2 = 64 + 144 = 208" size={60} s={t(2, 0.4)} e={stop} />
      <M left x={X} y={460} tex="2 \cdot 8 \cdot 12 \cdot \cos 60^\circ" size={60} s={t(3, 0.55)} e={stop} />
      <M left x={X} y={590} tex="\cos 60^\circ = \dfrac12" size={60} s={t(4, 0.25)} e={stop} />
      <M left x={X} y={705} tex="8 \cdot 12 = 96" size={60} s={t(4, 0.7)} e={stop} />
      <M left x={X} y={795} tex="208 - 96 = 112 \;\Rightarrow\; 4\sqrt7" size={60} color={C.green} s={t(5, 0.3)} e={stop} />
      {f < stop && <Check x={1590} y={768} start={t(5, 0.6)}>{''}</Check>}
      <Chime start={t(5, 0.88)} />
      <Chip x={X} y={250} color={GRN} s={t(6, 0.1)} size={54}>Know it? Law of Cosines</Chip>
      <Chip x={X} y={420} color={VIO} s={t(6, 0.45)} size={54}>If not: drop a line, Pythagoras twice</Chip>
    </>
  );
};

// ============================================================ traps
const Card: React.FC<{ head: string; tex: string[]; s: number; e?: number }> = ({ head, tex, s, e }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1140, top: 190, width: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', border: `6px solid ${RED}`, opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 54, fontWeight: 900, color: RED, marginBottom: 12 }}>{head}</div>
      {tex.map((t, i) => <div key={i} style={{ margin: '6px 0' }}><Tex tex={t} size={56} /></div>)}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u = 0) => L(scene, i, u);
  return (
    <>
      <Stage>
        <Slice>
          <polygon points={`${VF} ${LP} ${QF}`} fill={VIO} opacity={0.1} />
          <Tx x={0} y={-34} size={56} w={900}>V</Tx>
          <Dot p={LP} c={VIO} r={15} /><Tx x={-392} y={190} size={56} fill={VIO} w={900}>P</Tx>
          <Dot p={QF} c={AMB} r={16} /><Tx x={44} y={620} size={56} fill={AMB} w={900}>Q</Tx>
          <Line2 />
          <Tx x={-222} y={72} size={60} fill={VIO} w={900}>8</Tx>
          <Vis s={-99} e={t(1, 0.1)}><Tx x={-64} y={430} size={60} fill={GRN} w={900}>12</Tx></Vis><Vis s={t(2, 0)}><Tx x={-64} y={430} size={60} fill={GRN} w={900}>12</Tx></Vis>
          <Pl pts={[LP, VF, QF]} c={RED} w={10} s={t(0, 0.3)} e={t(1, 0.0)} dur={40} />
                    <Vis s={t(1, 0.15)} e={t(2, 0)}>
            <path d="M-346.4 200 A400 400 0 0 0 346.4 200" fill="none" stroke={AMB} strokeWidth={18} strokeLinecap="round" opacity={0.75 + 0.25 * Math.sin(f / 4)} />
            <Dot p={RP} c={VIO} r={15} /><Tx x={392} y={190} size={56} fill={VIO} w={900}>P</Tx>
            <path d="M-95.3 55 A110 110 0 0 0 95.3 55" fill="none" stroke={AMB} strokeWidth={9} />
            <Tx x={0} y={172} size={60} fill={AMB} w={900}>120°</Tx>
            <rect x={60} y={470} width={260} height={70} rx={35} fill="#fff" stroke={RED} strokeWidth={5} />
            <Tx x={190} y={506} size={48} fill={RED} w={900}>back to P</Tx>
          </Vis>
          <Vis s={t(2, 0.2)} e={t(3, 0)}>
            <Tx x={80} y={170} size={56} fill={GREY} w={900}>90°</Tx>
            <Ln a={[15, 190]} b={[145, 150]} c={RED} w={9} s={t(2, 0.35)} dur={14} />
            <Tx x={-70} y={170} size={56} fill={AMB} w={900}>60°</Tx>
          </Vis>
        </Slice>
      </Stage>
      <Card head="Choice E: 20" tex={['8 + 12 = 20']} s={t(0, 0.1)} e={t(1, 0)} />
      <Card head="Choice D: 4√19" tex={['120^\\circ: 64 + 144 + 96', '= 304 \\to 4\\sqrt{19}']} s={t(1, 0.1)} e={t(2, 0)} />
      <Card head="Choice C: 4√13" tex={['64 + 144 = 208', '\\sqrt{208} = 4\\sqrt{13}']} s={t(2, 0.1)} e={t(3, 0)} />
      <Card head="Choice B: 4√10" tex={['4^2 + 12^2 = 160', '\\sqrt{160} = 4\\sqrt{10}']} s={t(3, 0.1)} e={t(4, 0)} />
      <Stage>
        <Cone3D x={1230} y={190} s={0.5} o={vis(f, t(4, 0.05))}>
          <line x1={0} y1={566} x2={-200} y2={566} stroke={GRN} strokeWidth={14} />
          <ellipse cx={0} cy={566} rx={200} ry={40} fill="none" stroke={GRN} strokeWidth={14} opacity={0.5 + 0.4 * Math.sin(f / 5)} />
          <Tx x={-100} y={680} size={96} fill={GRN} w={900}>4</Tx>
        </Cone3D>
        <Pl pts={[[1350, 440], [1440, 440]]} c={GRN} w={9} s={t(4, 0.4)} dur={14} head />
      </Stage>
      <Chip x={1465} y={410} color={AMB} s={t(4, 0.5)} size={46}>slice angle</Chip>
    </>
  );
};

// ============================================================ variant
const VC = (rho: number, th: number): Pt => [-((rho / 8) * 240) * Math.cos(th * d2r), (rho / 8) * 416 + ((rho / 8) * 48) * Math.sin(th * d2r)];
const VPb = VC(6, 0), VQ = VC(8, 180);
const VARC: Pt[] = range(33).map((i) => VC(7, lerp(10, 172, i / 32)));
const VCone: React.FC<{ x: number; y: number; s?: number; o?: number; children?: React.ReactNode }> = ({ x, y, s = 1, o = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={416} rx={240} ry={48} fill="rgba(12,194,129,0.07)" />
    <path d="M0 0 L-240 416 A240 48 0 0 0 240 416 Z" fill={FILL} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-240 416 A240 48 0 0 1 240 416" fill="none" stroke={GRN} strokeWidth={5} strokeDasharray="14 12" />
    {children}
  </g>
);
const VQCard: React.FC<{ x: number; y: number; w: number; size?: number; mark?: number }> = ({ x, y, w, size = 46, mark = -99 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A new cone: base radius 4, slant height 8. A bug <Mark on={mark}>6 units from the tip</Mark> crawls over the curved surface to the rim point directly across from it. <Mark on={mark + 30}>Shortest path = ?</Mark>
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u = 0) => L(scene, i, u);
  const k = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <>
      <VQCard x={900} y={150} w={960} mark={t(1, 0.3)} />
      <Chip x={900} y={600} color={VIO} s={t(2, 0.1)} size={52}>shortest path on the surface</Chip>
      <Stage>
        <VCone x={500} y={230}>
          <Bug p={VPb} /><Tx x={VPb[0] - 50} y={VPb[1]} size={52} fill={VIO} w={900}>P</Tx>
          <Vis s={t(0, 0.3)}><line x1={0} y1={416} x2={-240} y2={416} stroke={GRN} strokeWidth={6} strokeDasharray="12 10" /><Tx x={-120} y={500} size={60} fill={GRN} w={900}>4</Tx></Vis>
          <Vis s={t(0, 0.6)}><Tx x={175} y={200} size={60} fill={AMB} w={900}>8</Tx></Vis>
          <Vis s={t(1, 0.1)}><Tx x={-150} y={156} size={60} fill={VIO} w={900}>6</Tx></Vis>
          <Vis s={t(1, 0.5)}><Dot p={VQ} c={AMB} r={14} /><Tx x={VQ[0] + 44} y={VQ[1] + 8} size={52} fill={AMB} w={900}>Q</Tx></Vis>
          <Pl pts={VARC} c={VIO} w={9} dash="18 14" s={t(1, 0.55)} dur={26} head o={0.55 + 0.45 * k} />
          <Vis s={t(1, 0.7)}><Tx x={0} y={540} size={100} fill={VIO} w={900}>?</Tx></Vis>
        </VCone>
      </Stage>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VQCard x={470} y={170} w={920} size={44} />
    <Stage>
      <VCone x={230} y={170} s={0.55}><Bug p={VPb} /><Dot p={VQ} c={AMB} r={14} /></VCone>
    </Stage>
    <Countdown scene={scene} seconds={5} x={1650} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u = 0) => L(scene, i, u);
  const ts = t(0, 0.62);
  const cone = 1 - ease(f, ts, 22), sl = ease(f, ts, 26);
  const HD = 'M-480 0 A480 480 0 0 0 480 0 Z';
  return (
    <>
      <Stage>
        <VCone x={500} y={300} o={cone} s={1}>
          <g transform="translate(0 -300)" />
          <Bug p={VPb} /><Dot p={VQ} c={AMB} r={14} />
          <ellipse cx={0} cy={416} rx={240} ry={48} fill="none" stroke={AMB} strokeWidth={14} opacity={vis(f, t(0, 0.05), ts) * 0.9} />
        </VCone>
        <g transform={`translate(500 300) scale(${lerp(0.85, 1, sl)})`} opacity={sl}>
          <path d={HD} fill={FILL} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
          <Tx x={0} y={-34} size={56} w={900}>V</Tx>
          <Vis s={t(0, 0.78)}><path d="M-480 0 A480 480 0 0 0 480 0" fill="none" stroke={AMB} strokeWidth={14} opacity={0.0} /></Vis>
          <Dot p={[-360, 0]} c={VIO} r={15} /><Tx x={-360} y={-44} size={52} fill={VIO} w={900}>P</Tx>
          <Ln a={[0, 0]} b={[0, 480]} c={AMB} w={8} dash="16 12" s={t(1, 0.3)} />
          <Vis s={t(1, 0.3)}>
            <Dot p={[0, 480]} c={AMB} r={16} /><Tx x={44} y={500} size={52} fill={AMB} w={900}>Q</Tx>
            <path d="M-50 0 L-50 50 L0 50" fill="none" stroke={INK} strokeWidth={5} opacity={0} />
            <path d="M-40 0 L-40 40 L0 40" fill="none" stroke={INK} strokeWidth={5} />
          </Vis>
          <Vis s={t(2, 0.15)}>
            <Tx x={-180} y={-44} size={60} fill={VIO} w={900}>6</Tx>
            <Tx x={44} y={240} size={60} fill={AMB} w={900} anchor="start">8</Tx>
          </Vis>
          <Ln a={[-360, 0]} b={[0, 480]} c={VIO} w={14} s={t(2, 0.35)} dur={30} />
        </g>
      </Stage>
      <M left x={1090} y={190} tex="2\pi \cdot 4 = 8\pi" size={62} s={t(0, 0.08)} />
      <M left x={1090} y={300} tex="2\pi \cdot 8 = 16\pi" size={62} s={t(0, 0.4)} />
      <M left x={1090} y={440} tex="180^\circ \div 2 = 90^\circ" size={62} color={AMB} s={t(1, 0.3)} />
      <M left x={1090} y={560} tex="6^2 + 8^2 = 36 + 64 = 100" size={60} s={t(2, 0.55)} />
      <M left x={1090} y={680} tex="\sqrt{100} = 10" size={72} color={C.green} s={t(3, 0.1)} />
      <Check x={1560} y={655} start={t(3, 0.7)}>{''}</Check>
      <Chime start={t(3, 0.92)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u = 0) => L(scene, i, u);
  const tg = t(1, 0.1);
  const g = 0.6 + 0.4 * Math.sin((f - tg) / 4);
  const boxes = [330, 960, 1590];
  const labels = ['the cone', 'cut it', 'flat + straight line'];
  return (
    <>
      <Stage>
        {boxes.map((x, i) => (
          <Vis key={i} s={t(0, 0.1 + 0.25 * i)}>
            <rect x={x - 290} y={130} width={580} height={500} rx={28} fill="#fff" stroke="#e3e6ee" strokeWidth={3} />
          </Vis>
        ))}
        <Vis s={t(0, 0.1)}>
          <Cone3D x={boxes[0]} y={175} s={0.55}>
            <Bug p={P3} /><Dot p={Q3} />
            <Vis s={tg}><path d="M-200 566 A200 40 0 0 0 200 566" fill="none" stroke={AMB} strokeWidth={22} opacity={g} /></Vis>
          </Cone3D>
        </Vis>
        <Vis s={t(0, 0.35)}>
          <Cone3D x={boxes[1]} y={175} s={0.55}>
            <line x1={0} y1={0} x2={-200} y2={566} stroke={AMB} strokeWidth={12} strokeDasharray="16 10" />
            <Bug p={P3} />
          </Cone3D>
        </Vis>
        <Vis s={t(0, 0.6)}>
          <g transform={`translate(${boxes[2]} 180) scale(0.46)`}>
            <path d={SL_L} fill={FILL} /><path d={SL_R} fill={FILL} />
            <Vis s={tg}><path d={SL_L} fill={AMB} opacity={0.35 * g} /></Vis>
            <path d="M0 0 L-519.6 300 A600 600 0 0 0 519.6 300 Z" fill="none" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
            <Line2 /><Dot p={LP} c={VIO} r={18} /><Dot p={QF} c={AMB} r={20} />
          </g>
        </Vis>
        {boxes.map((x, i) => <Vis key={i} s={t(0, 0.2 + 0.25 * i)}><Tx x={x} y={590} size={50} fill={INK} w={900}>{labels[i]}</Tx></Vis>)}
      </Stage>
      <M x={960} y={760} text="½ turn = ½ the slice" size={84} color={AMB} s={tg} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-unroll': Unroll,
  'sol1-half': Half,
  'sol1-measure': Measure,
  'sol1-back': Back,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the cone, bug on P, dot on Q, an orange arrow over the tip and a purple one around the side. */
export const Thumb: React.FC = () => {
  const arc = ARC3(10.2, 14, 172);
  const hd = (b: Pt, a: Pt, c: string) => {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const q = (da: number): string => `${b[0] - 44 * Math.cos(ang + da)},${b[1] - 44 * Math.sin(ang + da)}`;
    return <polygon points={`${b[0] + 8 * Math.cos(ang)},${b[1] + 8 * Math.sin(ang)} ${q(0.5)} ${q(-0.5)}`} fill={c} />;
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Over or</span>, <span key="b" style={{ color: RED }}>Around?</span>]}>
      <svg width={680} height={680} viewBox="0 0 680 680">
        <g transform="translate(340 40) scale(0.8)">
          <path d="M0 0 L-200 566 A200 40 0 0 0 200 566 Z" fill={FILL} stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
          <ellipse cx={0} cy={566} rx={200} ry={40} fill="rgba(12,194,129,0.07)" />
          <path d="M-200 566 A200 40 0 0 1 200 566" fill="none" stroke={GRN} strokeWidth={6} strokeDasharray="14 12" />
          <line x1={0} y1={566} x2={-200} y2={566} stroke={GRN} strokeWidth={8} strokeDasharray="12 10" />
          <path d="M-44 -50 L-210 310" stroke="none" />
          <path d={pd([[-133, 337], [-20, 60], [0, 10], [20, 60], [185, 480]])} fill="none" stroke={AMB} strokeWidth={14} strokeDasharray="22 16" strokeLinecap="round" transform="translate(0 0)" opacity={0} />
          <path d={pd([P3, [-14, 20], [0, -34], [14, 20], [Q3[0] + 6, Q3[1] - 26]].map((p, i) => (i === 0 ? [p[0] - 4, p[1] - 8] : p) as Pt))} fill="none" stroke={AMB} strokeWidth={14} strokeDasharray="22 16" strokeLinecap="round" strokeLinejoin="round" />
          {hd([Q3[0] + 8, Q3[1] - 22], [Q3[0] - 6, Q3[1] - 60], AMB)}
          <path d={pd(arc)} fill="none" stroke={VIO} strokeWidth={14} strokeDasharray="22 16" strokeLinecap="round" />
          {hd(arc[arc.length - 1], arc[arc.length - 3], VIO)}
          <Bug p={P3} k={1.5} /><Dot p={Q3} r={20} />
          <Tx x={-190} y={300} size={80} fill={VIO} w={900}>8</Tx>
          <Tx x={178} y={230} size={80} fill={GRN} w={900}>12</Tx>
          <Tx x={-100} y={672} size={80} fill={GRN} w={900}>4</Tx>
        </g>
      </svg>
    </ThumbFrame>
  );
};
