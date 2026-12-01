import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-four-circle-overlap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const S3 = Math.sqrt(3);
const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const GOLD = C.amber;
const GREY = '#9aa0a6';
const BLUE = C.blue;

// ---------- maths -> pixels (y up) ----------
const K = 100;
const OX = 140;
const OY = 790;
const m = (p: Pt): Pt => [OX + K * p[0], OY - K * p[1]];
const sub = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

const A0: Pt = [0, 0];
const B0: Pt = [6, 0];
const C0: Pt = [6, 6];
const D0: Pt = [0, 6];
const PT: Pt = [3, 3 * S3];
const PR: Pt = [3 * S3, 3];
const PB: Pt = [3, 6 - 3 * S3];
const PL: Pt = [6 - 3 * S3, 3];
const O0: Pt = [3, 3];
const F0: Pt = [4.5, 3 * S3 / 2]; // foot of the height from PT onto A-PR

const polar = (c: Pt, deg: number, r = 6): Pt => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];
const ps = (p: Pt) => `${p[0]} ${p[1]}`;
/** SVG arc about math centre c (radius r units) ending at math angle `to` (counter-clockwise, < 180°). */
const arcTo = (c: Pt, to: number, r = 6) => `A ${r * K} ${r * K} 0 0 0 ${ps(m(polar(c, to, r)))}`;

const CENT: Pt[] = [A0, B0, C0, D0];
const ARC_RANGE: [number, number][] = [[0, 90], [90, 180], [180, 270], [270, 360]];
const ARC_COL = [GREEN, VIO, GOLD, BLUE];
const arcPath = (i: number) => `M ${ps(m(polar(CENT[i], ARC_RANGE[i][0])))} ${arcTo(CENT[i], ARC_RANGE[i][1])}`;

// region corners in order, with the arc end angle (centre index) leading to each next corner
const REG: { from: Pt; ci: number; to: number; end: Pt }[] = [
  { from: PR, ci: 0, to: 60, end: PT },
  { from: PT, ci: 1, to: 150, end: PL },
  { from: PL, ci: 2, to: 240, end: PB },
  { from: PB, ci: 3, to: 330, end: PR },
];
const regionD = `M ${ps(m(PR))} ${REG.map((e) => arcTo(CENT[e.ci], e.to)).join(' ')} Z`;
const capD = (i: number) => `M ${ps(m(REG[i].from))} ${arcTo(CENT[REG[i].ci], REG[i].to)} Z`;
const edgeD = (i: number) => `M ${ps(m(REG[i].from))} ${arcTo(CENT[REG[i].ci], REG[i].to)}`;
/** Fat 60° cap on the same chord (radius = chord), the trap picture. */
const CHORD = 6 * S3 - 6;
const fatD = (i: number) => `M ${ps(m(REG[i].from))} A ${CHORD * K} ${CHORD * K} 0 0 0 ${ps(m(REG[i].end))} Z`;
const TILT: Pt[] = [PT, PL, PB, PR];

// ---------- SVG helpers (math points in, pixels out) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 7, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const A = m(a);
  const B = m(b);
  return <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

/** Label at a maths point plus a pixel offset. */
const Lbl: React.FC<{ p: Pt; dx?: number; dy?: number; text: string; color?: string; size?: number; o?: number }> = ({ p, dx = 0, dy = 0, text, color = C.ink, size = 48, o = 1 }) => {
  if (o <= 0) return null;
  const q = m(p);
  return (
    <text x={q[0] + dx} y={q[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
};

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 10, o = 1 }) => {
  if (o <= 0) return null;
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r * (0.5 + 0.5 * Math.min(1, o))} fill={color} opacity={o} />;
};

const nrm = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

/** Right-angle mark at math point `t` between the directions to `toward` and `along`. */
const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 24 }) => {
  if (o <= 0) return null;
  const T = m(t);
  const d1 = nrm(T, m(toward));
  const d2 = nrm(T, m(along));
  const a: Pt = [T[0] + d1[0] * s, T[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [T[0] + d2[0] * s, T[1] + d2[1] * s];
  return <path d={`M ${ps(a)} L ${ps(b)} L ${ps(c)}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Filled angle wedge at math point p from math angle a1 to a2 (degrees). */
const Wedge: React.FC<{ p: Pt; a1: number; a2: number; r: number; color: string; o?: number; fillO?: number }> = ({ p, a1, a2, r, color, o = 1, fillO = 0.4 }) => {
  if (o <= 0) return null;
  const P = m(p);
  const q1: Pt = [P[0] + r * Math.cos((a1 * Math.PI) / 180), P[1] - r * Math.sin((a1 * Math.PI) / 180)];
  const q2: Pt = [P[0] + r * Math.cos((a2 * Math.PI) / 180), P[1] - r * Math.sin((a2 * Math.PI) / 180)];
  return <path d={`M ${ps(P)} L ${ps(q1)} A ${r} ${r} 0 0 0 ${ps(q2)} Z`} fill={color} fillOpacity={fillO} stroke={color} strokeWidth={4} opacity={o} />;
};

/** Polygon of maths points. */
const polyD = (pts: Pt[]) => `M ${pts.map((q) => ps(m(q))).join(' L ')} Z`;
const PolyS: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; dash?: string; o?: number }> = ({ pts, fill, fo = 0.3, stroke, w = 6, dash, o = 1 }) =>
  o <= 0 ? null : <path d={polyD(pts)} fill={fill ?? 'none'} fillOpacity={fill ? fo : 0} stroke={stroke ?? 'none'} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />;

/** The square with its fill. */
const Sq: React.FC<{ draw?: number }> = ({ draw = 1 }) => {
  const pts = [A0, B0, C0, D0].map(m) as Pt[];
  return <Poly pts={pts} color={C.ink} width={6} fill={C.card} fillOpacity={1} progress={draw} />;
};

const Letters: React.FC<{ o?: number[] }> = ({ o = [1, 1, 1, 1] }) => (
  <>
    <Lbl p={A0} dx={-40} dy={34} text="A" o={o[0]} />
    <Lbl p={B0} dx={40} dy={34} text="B" o={o[1]} />
    <Lbl p={C0} dx={40} dy={-34} text="C" o={o[2]} />
    <Lbl p={D0} dx={-40} dy={-34} text="D" o={o[3]} />
  </>
);

/** One quarter arc (the disk's edge inside the square). `p` draws it on. */
const Arc: React.FC<{ i: number; color?: string; w?: number; p?: number; o?: number }> = ({ i, color = GREY, w = 6, p = 1, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <path d={arcPath(i)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />;

const Arcs: React.FC<{ p?: number; color?: (i: number) => string; w?: number; o?: number }> = ({ p = 1, color = () => GREY, w = 6, o = 1 }) => (
  <>
    {[0, 1, 2, 3].map((i) => <Arc key={i} i={i} color={color(i)} w={w} p={p} o={o} />)}
  </>
);

const Region: React.FC<{ o?: number; color?: string; stroke?: string; w?: number; p?: number }> = ({ o = 1, color = GREEN, stroke, w = 8, p = 1 }) =>
  o <= 0 ? null : (
    <>
      <path d={regionD} fill={color} fillOpacity={0.25 * o} />
      {stroke && p > 0 && <path d={regionD} fill="none" stroke={stroke} strokeWidth={w} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o > 0 ? 1 : 0} />}
    </>
  );

const Caps: React.FC<{ o?: number | number[]; color?: string; fo?: number; dash?: boolean; stroke?: boolean }> = ({ o = 1, color = RED, fo = 0.5, dash = false, stroke = true }) => (
  <>
    {[0, 1, 2, 3].map((i) => {
      const oi = Array.isArray(o) ? o[i] : o;
      return oi <= 0 ? null : <path key={i} d={capD(i)} fill={dash ? 'none' : color} fillOpacity={fo * oi} stroke={stroke ? color : 'none'} strokeWidth={dash ? 4 : 3} strokeDasharray={dash ? '10 8' : undefined} opacity={oi} />;
    })}
  </>
);

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) => {
  if (o <= 0) return null;
  const A = m(a);
  const B = m(b);
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const hd = (s: number) => [B[0] - 26 * Math.cos(ang + s), B[1] - 26 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round" fill="none">
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} />
      <path d={`M ${hd(0.5)} L ${B[0]} ${B[1]} L ${hd(-0.5)}`} />
    </g>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 900, size = 56, color = C.ink, out }) => {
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

const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ ...s, opacity: o }}>{children}</div>;
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number }> = ({ x, y, ok, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Coloured tag (pill) with free content. */
const Tag: React.FC<{ x: number; y: number; start: number; color: string; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, color, out, size = 44, children }) => (
  <Fade start={start} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </Fade>
);

const CH_TEX = ['12\\pi-36', '72-36\\sqrt3', '36+12\\pi-36\\sqrt3', '72+24\\pi-72\\sqrt3', '36\\sqrt3-36'];

type ChipSpec = { start: number; pulse?: [number, number]; ok?: number };
const Chips: React.FC<{ x: number; y: number; specs: ChipSpec[]; size?: number; w?: number }> = ({ x, y, specs, size = 46, w = 980 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', gap: 16, width: w }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const s = specs[i];
        const pl = s.pulse ? sub(f, s.pulse[0], s.pulse[1]) : 0;
        const ok = s.ok === undefined ? 0 : ease(f, s.ok, 8);
        return (
          <div key={i} style={{ ...fadeUp(f, s.start, 10), background: ok > 0 ? C.green : C.card, color: ok > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.06 * pl})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={CH_TEX[i]} size={size} />
            {ok > 0 && <span style={{ marginLeft: 12, fontSize: 48 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = ease(f, at(scene, 0, 0.3), 12);
  const cross = ease(f, at(scene, 0, 0.62), 10);
  const tilt = ease(f, at(scene, 0, 0.62), 14);
  return (
    <>
      <Stage>
        <Sq draw={ease(f, 0, 14)} />
        <Region o={ease(f, 6, 14)} />
        <Arcs p={ease(f, 4, 24)} />
        <PolyS pts={TILT} fill={VIO} fo={0.4} stroke={VIO} w={9} dash="16 10" o={tilt} />
      </Stage>
      <Text x={940} y={230} w={900} size={54} style={fadeUp(f, at(scene, 0, 0.05))}>The tempting answer</Text>
      <div style={{ position: 'absolute', left: 940, top: 330, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '14px 44px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', opacity: tag, transform: `translateX(${(1 - tag) * 90}px)` }}>
        <Tex tex="72-36\sqrt3\ ?" size={96} color={RED} />
        <div style={{ position: 'absolute', left: 14, top: '52%', height: 10, width: `${cross * 100 - 4}%`, background: RED, borderRadius: 5, transform: 'rotate(-4deg)' }} />
      </div>
      <Mk x={1560} y={530} ok={false} start={at(scene, 0, 0.64)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const side = ease(f, t(1, 0.3), 10) * (1 - ease(f, t(2, 0), 10));
  const rad = pulse(f, t(1, 0.65), t(1, 1.0));
  const reg = pulse(f, t(2, 0.15), t(2, 0.95));
  const specs: ChipSpec[] = [
    { start: t(3, 0.1), pulse: [t(3, 0.1), t(3, 0.1) + 40] },
    { start: t(3, 0.55), pulse: [t(3, 0.55), t(3, 0.55) + 50] },
    { start: t(4, 0), pulse: [t(4, 0), t(4, 0) + 36] },
    { start: t(5, 0.1), pulse: [t(5, 0.1), t(5, 0.1) + 50] },
    { start: t(5, 0.6), pulse: [t(5, 0.6), t(5, 0.6) + 50] },
  ];
  return (
    <>
      <Stage>
        <Sq />
        <Region o={0.6 + 0.4 * reg} stroke={GREEN} w={8 * reg} p={reg} />
        <Arcs />
        <Seg a={A0} b={B0} color={GREEN} w={12} o={side} />
        <Lbl p={[3, 0]} dy={-44} text="6" color={GREEN} o={side} size={56} />
        <Arrow a={A0} b={polar(A0, 45, 5.9)} color={GREEN} o={rad} />
        <Lbl p={polar(A0, 45, 3)} dx={-34} dy={-34} text="6" color={GREEN} o={rad} size={56} />
      </Stage>
      <div style={{ position: 'absolute', left: 880, top: 125, width: 990, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A square has side length <Mark on={t(1, 0.3)}><Tex tex="6" size={46} /></Mark>. Four circular disks of radius <Mark on={t(1, 0.65)}><Tex tex="6" size={46} /></Mark> have their centers at the four vertices of the square. What is the area of the region that lies <Mark on={t(2, 0.45)}>inside all four disks</Mark>?
      </div>
      <Chips x={880} y={545} specs={specs} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  // disk A covers all of the square except the part near C (red tint), then fades
  const outD = `M ${ps(m(B0))} ${arcTo(A0, 90)} L ${ps(m(C0))} Z`;
  const redO = ease(f, t(0, 0.25), 12) * (1 - ease(f, t(1, 0), 14));
  const aArc = ease(f, t(0, 0.05), 20) * (1 - ease(f, t(1, 0.1), 14));
  const glow = ease(f, t(1, 0.1), 14);
  const gl = 0.5 + 0.5 * Math.sin(f * 0.18);
  return (
    <>
      <Stage>
        <Sq />
        <path d={outD} fill={RED} fillOpacity={0.3 * redO} />
        <Region o={0.3 + 0.7 * glow} />
        <Arcs />
        <Arc i={0} color={GREEN} w={12} o={aArc} />
        <Region o={glow > 0 ? 1 : 0} color="none" stroke={GREEN} w={8 + 5 * gl} p={glow} />
      </Stage>
      <Tag x={900} y={260} start={t(0, 0.25)} out={t(1, 0)} color={RED}>not covered by disk A</Tag>
      <Tag x={900} y={260} start={t(1, 0.2)} color={GREEN} size={54}>inside ALL four</Tag>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Sq />
        <Region o={1} stroke={GREEN} w={8} />
        <Arcs />
      </Stage>
      <Text x={920} y={150} w={900} size={52} style={fadeUp(f, 6)}>Area of the region inside all four disks?</Text>
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------
const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const hl = ease(f, t(1, 0.1), 16);
  const triO = ease(f, t(2, 0), 12);
  const six = ease(f, t(2, 0.3), 10);
  const hgt = ease(f, t(3, 0.1), 16);
  const half = ease(f, t(3, 0.05), 10);
  const dots = [ease(f, t(4, 0.05), 8), ease(f, t(4, 0.2), 8), ease(f, t(4, 0.35), 8)];
  const tilt = ease(f, t(4, 0.55), 30);
  const letter = (k: number) => ease(f, t(0, 0.12 + 0.18 * k), 8);
  return (
    <>
      <Stage>
        <Sq />
        <Region o={0.7} />
        <Arcs color={(i) => (i < 2 ? ARC_COL[i] : GREY)} w={6} />
        <Arc i={0} color={GREEN} w={10} o={hl} />
        <Arc i={1} color={VIO} w={10} o={hl} />
        <PolyS pts={[A0, B0, PT]} stroke={VIO} dash="14 10" o={triO} />
        <Lbl p={[1.5, 0]} dy={-34} text="6" color={VIO} size={46} o={six * (1 - ease(f, t(4, 0), 8))} />
        <Lbl p={[4.5, 0]} dy={-34} text="6" color={VIO} size={46} o={0} />
        <Lbl p={[1.5, 2.6]} dx={-36} text="6" color={VIO} size={46} o={six * (1 - ease(f, t(4, 0), 8))} />
        <Lbl p={[4.5, 2.6]} dx={38} text="6" color={VIO} size={46} o={six * (1 - ease(f, t(4, 0), 8))} />
        <Seg a={PT} b={[3, 0]} color={RED} w={8} p={hgt} />
        <RightMark at={[3, 0]} toward={PT} along={A0} o={hgt} s={22} />
        <Lbl p={[3, 2.5]} dx={-52} text="h" color={RED} size={48} o={hgt} />
        <Seg a={A0} b={[3, 0]} color={GOLD} w={12} o={half} />
        <Lbl p={[1.5, 0]} dy={44} text="3" color={GOLD} size={50} o={half} />
        <Dot p={PT} color={VIO} r={13} o={ease(f, t(1, 0.45), 8)} />
        {[PR, PB, PL].map((p, k) => <Dot key={k} p={p} color={VIO} r={13} o={dots[k]} />)}
        <PolyS pts={TILT} stroke={VIO} w={9} o={tilt} fill={VIO} fo={0.18} />
        <Letters o={[letter(0), letter(1), letter(2), letter(3)]} />
      </Stage>
      <Eq y={200} start={t(2, 0.55)} size={52} tex="\text{all sides } 6" color={VIO} out={t(3, 0.05)} />
      <Eq y={190} start={t(3, 0.3)} size={54} tex="h^2+3^2=6^2" color={RED} />
      <Eq y={290} start={t(3, 0.6)} size={58} tex="h=\sqrt{36-9}=3\sqrt3" color={RED} />
      <Eq y={420} start={t(4, 0.6)} size={58} tex="\text{a tilted square}" color={VIO} />
    </>
  );
};

const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const h1 = ease(f, t(0, 0.1), 14);
  const tri2 = ease(f, t(1, 0.1), 14);
  const h2 = ease(f, t(1, 0.4), 14);
  const h3 = ease(f, t(2, 0.2), 12);
  const diag = ease(f, t(3, 0.1), 14);
  const split = ease(f, t(4, 0.15), 14);
  const sq = sub(f, t(5, 0.1), t(5, 0.9));
  return (
    <>
      <Stage>
        <Sq />
        <Region o={0.6} />
        <Arcs />
        <PolyS pts={TILT} stroke={VIO} w={8} fill={VIO} fo={0.1} />
        <PolyS pts={[PT, PL, PB]} fill={VIO} fo={0.3 * split} />
        <PolyS pts={[PT, PR, PB]} fill={GOLD} fo={0.3 * split} />
        <PolyS pts={[D0, C0, PB]} stroke={VIO} dash="14 10" o={tri2} />
        <Seg a={[2.75, 0]} b={[2.75, PT[1]]} color={RED} w={8} p={h1} />
        <Lbl p={[2.75, PT[1] / 2]} dx={-62} text="3√3" color={RED} o={h1} />
        <Seg a={[3.25, 6]} b={[3.25, PB[1]]} color={GREEN} w={8} p={h2} />
        <Lbl p={[3.25, 4.4]} dx={62} text="3√3" color={GREEN} o={h2} />
        <Seg a={[3, 0]} b={PB} color={GOLD} w={12} p={h3} />
        <Lbl p={[4.7, 0.42]} text="6 − 3√3" color={GOLD} o={h3} />
        <Seg a={PT} b={PB} color={VIO} w={12 + 4 * diag} o={diag} />
        <Dot p={PT} color={VIO} r={13} />
        <Dot p={PB} color={VIO} r={13} />
        <Dot p={PL} color={VIO} r={13} />
        <Dot p={PR} color={VIO} r={13} />
        <Lbl p={O0} dx={26} dy={-8} text="d" color={VIO} o={diag} size={52} />
        <Letters />
      </Stage>
      <Eq y={170} start={t(3, 0.3)} size={52} tex="d=3\sqrt3-(6-3\sqrt3)" />
      <Eq y={260} start={t(3, 0.6)} size={56} tex="d=6\sqrt3-6" color={VIO} />
      <Eq y={390} start={t(4, 0.3)} size={56} tex="\text{Area}=d^2/2" />
      <Eq y={500} start={t(5, 0.3)} size={56} tex="(6\sqrt3-6)^2=144-72\sqrt3" />
      <Eq y={610} start={t(6, 0.3)} size={56} tex="\tfrac12(144-72\sqrt3)=72-36\sqrt3" />
      <Tag x={900} y={730} start={t(6, 0.55)} color={GOLD} size={42}>B: square only, not done!</Tag>
      <div style={{ display: 'none' }}>{sq}</div>
    </>
  );
};

const CAPK = 2; // inset zoom
const CAPC: Pt = m([4.15, 4.15]);
const IBOX = { x: 1390, y: 110, w: 490, h: 540 };

const Inset: React.FC<{ o: number; hgt: number }> = ({ o, hgt }) => {
  if (o <= 0) return null;
  const sw = (w: number) => w / CAPK;
  return (
    <g opacity={o}>
      <defs>
        <clipPath id="cap-inset"><rect x={IBOX.x} y={IBOX.y} width={IBOX.w} height={IBOX.h} rx={26} /></clipPath>
      </defs>
      <rect x={IBOX.x} y={IBOX.y} width={IBOX.w} height={IBOX.h} rx={26} fill={C.card} stroke={C.line} strokeWidth={4} />
      <g clipPath="url(#cap-inset)">
        <g transform={`translate(${IBOX.x + IBOX.w / 2} ${IBOX.y + IBOX.h / 2}) scale(${CAPK}) translate(${-CAPC[0]} ${-CAPC[1]})`}>
          <path d={capD(0)} fill={RED} fillOpacity={0.5} />
          <Seg a={PR} b={PT} color={VIO} w={sw(7)} dash={`${sw(14)} ${sw(10)}`} />
          <path d={edgeD(0)} fill="none" stroke={GREEN} strokeWidth={sw(11)} strokeLinecap="round" />
          <Seg a={A0} b={PR} color={C.ink} w={sw(5)} o={0.7} />
          <Seg a={A0} b={PT} color={C.ink} w={sw(5)} o={0.7} />
          <Dot p={PR} color={VIO} r={sw(14)} />
          <Dot p={PT} color={VIO} r={sw(14)} />
        </g>
      </g>
      <text x={IBOX.x + 90} y={IBOX.y + IBOX.h - 28} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={36} textAnchor="middle">zoom ×2</text>
    </g>
  );
};

const Caps4: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const flash = pulse(f, t(0, 0.05), t(0, 0.4));
  const focus = ease(f, t(0, 0.45), 14);
  const insetO = ease(f, t(0, 0.55), 14);
  const tri1 = ease(f, t(1, 0.1), 12);
  const ang60 = ease(f, t(1, 0.35), 12) * (1 - ease(f, t(2, 0.4), 10));
  const tri2 = ease(f, t(2, 0.05), 12);
  const w60b = ease(f, t(2, 0.2), 12);
  const lab30 = ease(f, t(2, 0.65), 10);
  const ang30 = ease(f, t(3, 0.1), 12);
  const sector = ease(f, t(4, 0.1), 14);
  const tri3 = ease(f, t(5, 0.1), 12);
  const hgt = ease(f, t(6, 0.1), 16);
  const done = ease(f, t(7, 0.1), 12);
  const sectorD = `M ${ps(m(A0))} L ${ps(m(PR))} ${arcTo(A0, 60)} Z`;
  const capFill = Math.max(flash, focus);
  const others = flash * (1 - focus);
  const ring = m([4.15, 4.15]);
  return (
    <>
      <Stage>
        <Sq />
        <Region o={0.5} />
        <Caps o={[Math.max(capFill, 0), others, others, others]} fo={0.55} />
        <path d={sectorD} fill={VIO} fillOpacity={0.14 * sector} />
        <Arcs color={(i) => (i === 0 ? GREEN : GREY)} w={6} />
        <path d={edgeD(0)} fill="none" stroke={GREEN} strokeWidth={13} strokeLinecap="round" opacity={focus} />
        <PolyS pts={TILT} stroke={VIO} w={6} dash="12 9" o={0.7} />
        <Seg a={A0} b={polar(A0, 45, 5.9)} color={GREEN} w={5} o={focus * (1 - tri1)} dash="10 8" />
        <PolyS pts={[A0, B0, PT]} stroke={VIO} dash="12 9" w={5} o={tri1 * (1 - 0.5 * tri3)} />
        <PolyS pts={[A0, D0, PR]} stroke={GOLD} dash="12 9" w={5} o={tri2 * (1 - 0.5 * tri3)} />
        <Wedge p={A0} a1={0} a2={60} r={110} color={VIO} o={ang60} fillO={0.35} />
        <Lbl p={A0} dx={150} dy={-60} text="60°" color={VIO} size={46} o={ang60} />
        <Wedge p={A0} a1={30} a2={90} r={150} color={GOLD} o={w60b * (1 - ang30)} fillO={0.3} />
        <Lbl p={A0} dx={46} dy={-210} text="60°" color={GOLD} size={46} o={w60b * (1 - ang30)} />
        <Wedge p={A0} a1={0} a2={30} r={230} color={VIO} o={lab30 * (1 - ang30)} fillO={0.25} />
        <Lbl p={A0} dx={265} dy={-40} text="30°" color={VIO} size={46} o={lab30 * (1 - ang30)} />
        <Wedge p={A0} a1={30} a2={60} r={240} color={RED} o={ang30} fillO={0.35} />
        <Lbl p={A0} dx={285} dy={-190} text="30°" color={RED} size={46} o={ang30} />
        <PolyS pts={[A0, PR, PT]} stroke={C.ink} w={7} o={tri3} fill={C.ink} fo={0.08} />
        <Seg a={PT} b={F0} color={RED} w={9} p={hgt} />
        <RightMark at={F0} toward={PT} along={A0} o={hgt} s={22} />
        <Lbl p={[3.75, 3.9]} dx={-48} dy={-8} text="3" color={RED} size={50} o={hgt} />
        <Dot p={PR} color={VIO} r={12} />
        <Dot p={PT} color={VIO} r={12} />
        <circle cx={ring[0]} cy={ring[1]} r={150} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 10" opacity={insetO * 0.6} />
        <Inset o={insetO} hgt={hgt} />
        <Letters />
        <Path pulseO={done} />
      </Stage>
      <Eq y={190} x={900} start={t(3, 0.3)} size={54} tex="60^\circ-30^\circ=30^\circ" color={RED} />
      <Eq y={300} x={900} start={t(4, 0.35)} size={54} tex="\tfrac{30}{360}=\tfrac1{12}" />
      <Eq y={410} x={900} start={t(4, 0.65)} size={54} tex="\tfrac{36\pi}{12}=3\pi" color={VIO} />
      <Eq y={520} x={900} start={t(6, 0.5)} size={54} tex="\tfrac12\times6\times3=9" color={RED} />
      <Eq y={720} x={900} start={t(7, 0.2)} size={62} tex="\text{cap}=3\pi-9" color={GREEN} />
      <div style={{ display: 'none' }}>{sector}</div>
    </>
  );
};

/** Pulses the featured cap outline when the cap area is stated. */
const Path: React.FC<{ pulseO: number }> = ({ pulseO }) =>
  pulseO <= 0 ? null : <path d={capD(0)} fill="none" stroke={GREEN} strokeWidth={14} opacity={0.8 * Math.sin(Math.min(1, pulseO) * Math.PI)} />;

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const caps = ease(f, t(0, 0.1), 14);
  const sq = ease(f, t(1, 0.1), 14);
  const specs: ChipSpec[] = [
    { start: 0 }, { start: 0 }, { start: 0, ok: t(1, 0.8) }, { start: 0 }, { start: 0 },
  ];
  return (
    <>
      <Stage>
        <Sq />
        <Region o={0.3 + 0.7 * sq} />
        <Caps o={caps} fo={0.6} />
        <PolyS pts={TILT} fill={VIO} fo={0.25 * sq} stroke={VIO} w={8} />
        <Arcs />
        <Letters />
      </Stage>
      <Eq y={190} start={t(0, 0.4)} size={58} tex="4(3\pi-9)=12\pi-36" color={RED} />
      <Eq y={320} start={t(1, 0.25)} size={56} tex="72-36\sqrt3+12\pi-36" />
      <Eq y={430} start={t(1, 0.55)} size={62} tex="=36+12\pi-36\sqrt3" color={C.green} />
      <div style={{ opacity: ease(f, t(1, 0.75), 8) }}>
        <Chips x={900} y={590} specs={specs.map((s, i) => (i === 2 ? s : { start: 99999 }))} />
      </div>
      <Sequence from={t(1, 0.92)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ---------- Solution 2 ----------
const PIECES = [
  `M ${ps(m(O0))} L ${ps(m(PR))} ${arcTo(A0, 60)} Z`,
  `M ${ps(m(O0))} L ${ps(m(PT))} ${arcTo(B0, 150)} Z`,
  `M ${ps(m(O0))} L ${ps(m(PL))} ${arcTo(C0, 240)} Z`,
  `M ${ps(m(O0))} L ${ps(m(PB))} ${arcTo(D0, 330)} Z`,
];

const Pizza: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const cuts = ease(f, t(0, 0.35), 24);
  const slice = ease(f, t(1, 0.3), 14);
  const dart = ease(f, t(1, 0.6), 14);
  const lab3 = ease(f, t(2, 0.1), 10);
  const split = ease(f, t(2, 0.45), 12);
  const base = ease(f, t(3, 0.2), 14);
  const ext = ease(f, t(5, 0.1), 14);
  const mirror = sub(f, t(6, 0.5), t(6, 0.95));
  const fourPulse = pulse(f, t(8, 0.05), t(8, 0.45));
  const sectorD = `M ${ps(m(A0))} L ${ps(m(PR))} ${arcTo(A0, 60)} Z`;
  const tint = (i: number) => (i % 2 === 0 ? GREEN : GOLD);
  const dartPts = [A0, PR, O0, PT];
  return (
    <>
      <Stage>
        <Sq />
        <Region o={0.4 * (1 - 0.8 * slice)} />
        {PIECES.map((d, i) => <path key={i} d={d} fill={tint(i)} fillOpacity={(i === 0 ? 0.25 * (1 - 0.5 * slice) : 0.25 * (1 - 0.9 * slice)) * cuts + 0.12 * fourPulse} />)}
        <path d={sectorD} fill={RED} fillOpacity={0.1 * slice} stroke={RED} strokeWidth={6} strokeOpacity={slice} />
        <Arcs />
        {[PR, PT, PL, PB].map((p, i) => <Seg key={i} a={O0} b={p} color={C.ink} w={5} p={cuts} o={0.8} />)}
        <PolyS pts={dartPts} fill={VIO} fo={0.6 * dart} stroke={VIO} w={6} o={dart} />
        <Seg a={A0} b={O0} color={C.ink} w={5} dash="12 9" o={split} />
        <Seg a={A0} b={PR} color={C.ink} w={5} o={slice} />
        <Seg a={A0} b={PT} color={C.ink} w={5} o={slice} />
        <PolyS pts={[A0, O0, PR]} fill={GOLD} fo={0.55 * mirror} o={mirror} />
        <Seg a={O0} b={PT} color={RED} w={12} p={base} />
        <Lbl p={[3, 4.1]} dx={-165} text="3√3 − 3" color={RED} size={46} o={base} />
        <Seg a={PB} b={[3, 0]} color={C.muted} w={5} dash="10 8" p={ext} />
        <Seg a={A0} b={[3, 0]} color={GOLD} w={12} p={ext} />
        <Lbl p={[1.5, 0]} dy={-36} text="3" color={GOLD} size={52} o={ext} />
        <Lbl p={[3.68, 3.68]} text="3π" color={RED} size={52} o={lab3} />
        <Dot p={O0} color={C.ink} r={13} o={ease(f, t(0, 0.1), 8)} />
        <Lbl p={O0} dx={36} dy={36} text="O" size={44} o={ease(f, t(0, 0.1), 8)} />
        <Letters />
      </Stage>
      <Eq y={150} start={t(2, 0.2)} size={54} tex="\text{slice}=3\pi" color={RED} out={t(8, 0.05)} />
      <Eq y={235} start={t(4, 0.25)} size={46} tex="\text{corner: }3\sqrt3\text{ up},\ \ O\text{: }3\text{ up}" color={C.muted} out={t(8, 0.05)} />
      <Eq y={320} start={t(4, 0.6)} size={54} tex="\text{base}=3\sqrt3-3" color={RED} out={t(8, 0.05)} />
      <Eq y={410} start={t(5, 0.5)} size={54} tex="\text{height}=3" color={GOLD} out={t(8, 0.05)} />
      <Eq y={500} start={t(6, 0.25)} size={54} tex="\tfrac12\times3\times(3\sqrt3-3)" out={t(7, 0.6)} />
      <Eq y={590} start={t(7, 0.35)} size={54} tex="\text{dart}=9\sqrt3-9" color={VIO} out={t(8, 0.05)} />
      <Eq y={680} start={t(7, 0.7)} size={54} tex="\text{piece}=3\pi-9\sqrt3+9" color={GREEN} out={t(8, 0.05)} />
      <Eq y={250} start={t(8, 0.3)} size={56} tex="4(3\pi-9\sqrt3+9)" />
      <Eq y={360} start={t(8, 0.6)} size={60} tex="=36+12\pi-36\sqrt3" color={C.green} />
      <Tag x={900} y={480} start={t(8, 0.8)} color={C.green}>Same answer!</Tag>
      <Fade start={t(9, 0.1)}>
        <div style={{ position: 'absolute', left: 900, top: 620, width: 940, boxSizing: 'border-box', background: C.card, border: `5px solid ${GREEN}`, borderRadius: 28, padding: '20px 36px', fontSize: 46, fontWeight: 800, lineHeight: 1.35 }}>
          Matching slices around a center <span style={{ color: GREEN }}>→ cut from the center</span>
        </div>
      </Fade>
    </>
  );
};

// ---------- Traps ----------
const TCard: React.FC<{ y: number; start: number; out: number; head: string; subTex?: string; sub?: string; ok?: boolean }> = ({ y, start, out, head, subTex, sub }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 900, top: y, width: 940, boxSizing: 'border-box', background: C.card, border: `5px solid ${RED}`, borderRadius: 26, padding: '12px 30px', boxShadow: '0 6px 22px rgba(239,67,67,0.14)', ...s, opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Tex tex={head} size={56} />
        <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={RED} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
      </div>
      <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, marginTop: 4 }}>{subTex ? <Tex tex={subTex} size={48} color={C.muted} /> : sub}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const l1 = ease(f, t(0, 0.15), 12) * (1 - ease(f, t(1, 0), 10));
  const l2 = ease(f, t(1, 0.1), 12) * (1 - ease(f, t(2, 0), 10));
  const l3 = ease(f, t(2, 0.2), 14) * (1 - ease(f, t(3, 0), 10));
  const box = ease(f, t(3, 0.25), 16);
  const boxD = `M ${ps(m([PL[0], PL[0]]))} L ${ps(m([PT[1], PL[0]]))} L ${ps(m([PT[1], PT[1]]))} L ${ps(m([PL[0], PT[1]]))} Z`;
  const k4 = ease(f, t(5, 0.2), 10);
  return (
    <>
      <Stage>
        <Sq />
        <Region o={0.35} />
        <PolyS pts={TILT} fill={VIO} fo={0.5} stroke={VIO} w={7} o={l1} />
        <Caps o={l1} dash color={RED} />
        <Caps o={l2} fo={0.65} />
        <PolyS pts={TILT} stroke={VIO} dash="12 9" w={5} o={0.5 * l2} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={fatD(i)} fill={RED} fillOpacity={0.55 * l3} stroke={RED} strokeWidth={5} opacity={l3} />)}
        <PolyS pts={TILT} stroke={VIO} w={6} o={0.8 * l3} />
        <Arcs />
        <path d={boxD} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" opacity={box} />
        <Lbl p={[3, 5.65]} text="6√3 − 6" color={C.ink} size={46} o={box} />
        <Letters />
      </Stage>
      <TCard y={150} start={t(0, 0.1)} out={t(3, 0)} head="B\quad 72-36\sqrt3" sub="tilted square only" />
      <TCard y={320} start={t(1, 0.1)} out={t(3, 0)} head="A\quad 12\pi-36" sub="4 caps only" />
      <TCard y={490} start={t(2, 0.15)} out={t(3, 0)} head="D\quad 72+24\pi-72\sqrt3" subTex="\text{square}+4(6\pi-9\sqrt3)" />
      <Eq y={190} start={t(3, 0.4)} size={54} tex="\text{box side}=6\sqrt3-6" />
      <Eq y={300} start={t(4, 0.2)} size={56} tex="(6\sqrt3-6)^2=144-72\sqrt3" />
      <Eq y={410} start={t(4, 0.6)} size={62} tex="144-72\sqrt3<20" color={C.green} />
      <div style={{ position: 'absolute', left: 900, top: 560, display: 'flex', gap: 28, opacity: k4 }}>
        {['D>22', 'E>26'].map((s, i) => (
          <div key={i} style={{ ...fadeUp(f, t(5, 0.2 + 0.35 * i), 10), background: C.card, border: `5px solid ${RED}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 18 }}>
            <Tex tex={s} size={62} />
            <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={RED} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
          </div>
        ))}
      </div>
    </>
  );
};

// ---------- Variant (equilateral triangle P Q R, 3 disks) ----------
const vm = (p: Pt): Pt => [220 + K * p[0], 690 - K * p[1]];
const VP: Pt = [0, 0];
const VQ: Pt = [6, 0];
const VR: Pt = [3, 3 * S3];
const vps = (p: Pt) => ps(vm(p));
const varc = (c: Pt, to: number) => `A ${6 * K} ${6 * K} 0 0 0 ${vps(polar(c, to))}`;
// arcs: centre R from P to Q (240..300), centre P from Q to R (0..60), centre Q from R to P (120..180)
const vRegionD = `M ${vps(VP)} ${varc(VR, 300)} ${varc(VP, 60)} ${varc(VQ, 180)} Z`;
const vCapD = [
  `M ${vps(VP)} ${varc(VR, 300)} Z`,
  `M ${vps(VQ)} ${varc(VP, 60)} Z`,
  `M ${vps(VR)} ${varc(VQ, 180)} Z`,
];
const vSectorD = `M ${vps(VR)} L ${vps(VP)} ${varc(VR, 300)} Z`;
const vPoly = (pts: Pt[]) => `M ${pts.map(vps).join(' L ')} Z`;
const VTRI: Pt[] = [VP, VQ, VR];

const VFig: React.FC<{ region?: number; tri?: number; triFill?: number; caps?: number; sector?: number; arcs?: number }> = ({ region = 1, tri = 0, triFill = 0, caps = 0, sector = 0, arcs = 1 }) => (
  <>
    <path d={vRegionD} fill={GREEN} fillOpacity={0.25 * region} />
    {vCapD.map((d, i) => <path key={i} d={d} fill={RED} fillOpacity={0.5 * caps} opacity={caps} />)}
    <path d={vPoly(VTRI)} fill={VIO} fillOpacity={0.25 * triFill} stroke={VIO} strokeWidth={8} strokeLinejoin="round" opacity={Math.max(tri, triFill)} />
    <path d={vSectorD} fill={VIO} fillOpacity={0.2 * sector} opacity={sector} />
    <path d={vRegionD} fill="none" stroke={GREEN} strokeWidth={8} strokeLinejoin="round" opacity={arcs} />
    {[0, 1, 2].map((i) => <path key={i} d={vCapD[i].replace(' Z', '')} fill="none" stroke={GREY} strokeWidth={6} opacity={arcs * 0} />)}
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Stage>
        <VFig region={ease(f, 8, 16)} />
      </Stage>
      <Tag x={980} y={230} start={t(0, 0.5)} color={VIO} size={52}>side 6, radius 6</Tag>
      <Text x={980} y={380} w={880} size={56} style={fadeUp(f, t(1, 0.2))}>Area inside all three disks?</Text>
    </>
  );
};

const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <VFig />
      </Stage>
      <Text x={920} y={150} w={900} size={50} style={fadeUp(f, 6)}>Side 6, three disks of radius 6. Area inside all three?</Text>
      <Countdown scene={scene} seconds={5} x={1390} y={620} tick={TICK} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const tri = ease(f, t(0, 0.2), 14);
  const caps = ease(f, t(0, 0.55), 14);
  const sixO = ease(f, t(2, 0.15), 12);
  const w60 = ease(f, t(2, 0.5), 12);
  const sector = ease(f, t(3, 0.1), 14) * (1 - ease(f, t(3, 0.6), 12));
  const tri2 = ease(f, t(3, 0.6), 12);
  const wedge = m([0, 0]); // unused
  void wedge;
  return (
    <>
      <Stage>
        <VFig tri={tri} caps={caps * (1 - 0.7 * sector)} sector={sector} />
        <path d={vPoly([VR, VP, VQ])} fill="none" stroke={VIO} strokeWidth={8} opacity={tri2} />
        <text x={vm([3, 0])[0]} y={vm([3, 0])[1] - 36} fill={VIO} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" opacity={sixO} paintOrder="stroke" stroke={C.bg} strokeWidth={9}>6</text>
        <text x={vm([1.3, 2.6])[0] - 40} y={vm([1.3, 2.6])[1]} fill={GREEN} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" opacity={sixO} paintOrder="stroke" stroke={C.bg} strokeWidth={9}>6</text>
        <text x={vm([4.7, 2.6])[0] + 40} y={vm([4.7, 2.6])[1]} fill={GREEN} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" opacity={sixO} paintOrder="stroke" stroke={C.bg} strokeWidth={9}>6</text>
        <path d={`M ${vps(VR)} L ${vps([3 - 0.35, 3 * S3 - 0.6])} A 70 70 0 0 0 ${vps([3 + 0.35, 3 * S3 - 0.6])} Z`} fill={GOLD} fillOpacity={0.6} opacity={w60} />
        <text x={vm(VR)[0]} y={vm(VR)[1] + 120} fill={GOLD} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" opacity={w60} paintOrder="stroke" stroke={C.bg} strokeWidth={9}>60°</text>
      </Stage>
      <Eq y={170} start={t(1, 0.4)} size={56} tex="\tfrac{\sqrt3}{4}\times36=9\sqrt3" color={VIO} out={t(4, 0)} />
      <Eq y={280} start={t(2, 0.55)} size={54} tex="\text{chord}=\text{radius}=6" out={t(4, 0)} />
      <Eq y={380} start={t(3, 0.2)} size={56} tex="\tfrac{36\pi}{6}=6\pi" color={VIO} out={t(4, 0)} />
      <Eq y={490} start={t(3, 0.65)} size={56} tex="\text{cap}=6\pi-9\sqrt3" color={RED} out={t(4, 0)} />
      <Eq y={170} start={t(4, 0.2)} size={54} tex="9\sqrt3+3(6\pi-9\sqrt3)" />
      <Eq y={270} start={t(4, 0.35)} size={54} tex="=9\sqrt3+18\pi-27\sqrt3" />
      <div style={{ position: 'absolute', left: 900, top: 380, border: `7px solid ${C.green}`, borderRadius: 28, padding: '10px 34px', background: 'rgba(33,196,93,0.12)', opacity: ease(f, t(4, 0.6), 10) }}>
        <Tex tex="=18\pi-18\sqrt3" size={72} color={C.green} />
      </div>
      <Sequence from={t(4, 0.92)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const sq = ease(f, t(0, 0.15), 18);
  const caps = ease(f, t(0, 0.45), 18);
  const slide = 1 - ease(f, t(0, 0.45), 24);
  return (
    <>
      <Stage>
        <Sq />
        <PolyS pts={TILT} fill={VIO} fo={0.3 * sq} stroke={VIO} w={8} o={sq} />
        <g transform={`translate(${slide * 18} ${-slide * 18})`}><Caps o={caps} fo={0.6} /></g>
        <Arcs color={(i) => (i === 0 ? GREEN : GREY)} />
        <Seg a={PR} b={PT} color={GREEN} w={0} />
        <Letters />
      </Stage>
      <Eq y={170} start={t(0, 0.4)} size={52} tex="\text{arcs that bulge out:}" color={C.muted} out={t(1, 0)} />
      <Eq y={260} start={t(0, 0.6)} size={56} tex="\text{polygon on the arc ends}" color={VIO} out={t(1, 0)} />
      <Eq y={350} start={t(0, 0.8)} size={56} tex="+\ \text{curved caps}" color={RED} out={t(1, 0)} />
      <Eq y={190} start={t(1, 0.3)} size={60} tex="\text{cap}=\text{sector}-\text{triangle}" color={RED} />
      <Eq y={300} start={t(1, 0.6)} size={54} tex="\text{angles from equilateral triangles}" />
      <SignOff start={t(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-corners': Corners,
  'sol1-square': Square,
  'sol1-caps': Caps4,
  'sol1-total': Total,
  sol2: Pizza,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the figure with the thin curved caps. No numbers, no answer, no choices.
export const Thumb: React.FC = () => {
  const k = 92;
  const tm = (p: Pt): Pt => [64 + k * p[0], 600 - k * p[1]];
  const arcT = (c: Pt, to: number) => `A ${6 * k} ${6 * k} 0 0 0 ${ps(tm(polar(c, to)))}`;
  const reg = `M ${ps(tm(PR))} ${REG.map((e) => arcT(CENT[e.ci], e.to)).join(' ')} Z`;
  const sqp = [A0, B0, C0, D0].map(tm) as Pt[];
  const til = TILT.map(tm) as Pt[];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just a', <span key="r" style={{ color: RED }}>Square?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${sqp.map(ps).join(' L ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <path d={reg} fill={GREEN} fillOpacity={0.35} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${ps(tm(polar(CENT[i], ARC_RANGE[i][0])))} ${arcT(CENT[i], ARC_RANGE[i][1])}`} fill="none" stroke={ARC_COL[i]} strokeWidth={9} strokeLinecap="round" />
        ))}
        <path d={reg} fill="none" stroke={GREEN} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M ${til.map(ps).join(' L ')} Z`} fill="none" stroke={VIO} strokeWidth={9} strokeDasharray="20 14" strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
