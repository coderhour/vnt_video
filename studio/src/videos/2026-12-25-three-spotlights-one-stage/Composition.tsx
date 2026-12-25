import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-three-spotlights-one-stage';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; cap?: 'round' | 'butt' }> = ({ a, b, color, w = 8, o = 1, dash, cap = 'round' }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 170} y={p[1] - 70} width={340} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; rot?: number; o?: number }> = ({ p, text, bg, size = 34, rot = 0, o = 1 }) => {
  if (o <= 0) return null;
  const lines = text.split('\n');
  const w = Math.max(...lines.map((s) => s.length)) * size * 0.56 + 36;
  const h = lines.length * size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      {lines.map((s, i) => (
        <text key={i} x={0} y={(i - (lines.length - 1) / 2) * size * 1.15} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{s}</text>
      ))}
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number; dash?: string; so?: number }> = ({ pts, fill, o, stroke, sw = 6, dash, so }) =>
  o <= 0 && !so ? null : (
    <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} fill={fill} fillOpacity={o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={so ?? Math.min(1, o * 2.5)} />
  );

const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={26 + 36 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;

const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 920, size = 52, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 920, y, w = 940, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

/** A red-outlined chip with a strike line that grows from `strike`. */
const StrikeChip: React.FC<{ x: number; y: number; start: number; strike: number; children: React.ReactNode; size?: number; color?: string }> = ({ x, y, start, strike, children, size = 90, color = C.red }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${color}`, background: C.card, color, borderRadius: 28, padding: '6px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s }}>
      {children}<span style={{ opacity: p, marginLeft: 16 }}>✗</span>
    </div>
  );
};

const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- geometry (screen px, y down; 240 px per unit, see brief.md) ----------
const GRN = '#0cc281', PUR = '#7b61ff', BLU = '#3c83f6', ORG = '#f97316', YEL = '#fbbf24';
const R = 240;
const PA: Pt = [320, 578], PB: Pt = [560, 578], PC: Pt = [440, 370.1];
const OB: Pt = [440, 785.8], OR: Pt = [680, 370.1], OL: Pt = [200, 370.1];
const CEN: Pt = [440, 508.7]; // centroid of ABC
const poly = (...p: Pt[]) => `M${p.map((q) => q.join(' ')).join(' L')} Z`;
const rot = (k: number) => `rotate(${-120 * k} ${CEN[0]} ${CEN[1]})`; // A -> B -> C
const CIRCS: [Pt, string][] = [[PA, GRN], [PB, PUR], [PC, BLU]];
const UNION = `M200 370.1 A${R} ${R} 0 0 0 440 785.8 A${R} ${R} 0 0 0 680 370.1 A${R} ${R} 0 0 0 200 370.1 Z`;
const MID = `M320 578 A${R} ${R} 0 0 0 560 578 A${R} ${R} 0 0 0 440 370.1 A${R} ${R} 0 0 0 320 578 Z`;
const LENS = `M440 370.1 A${R} ${R} 0 0 1 440 785.8 A${R} ${R} 0 0 1 440 370.1 Z`; // lens AB
const SLICE_MID = [
  `M320 578 L560 578 A${R} ${R} 0 0 0 440 370.1 Z`, // A, 0..60
  `M560 578 L440 370.1 A${R} ${R} 0 0 0 320 578 Z`, // B, 120..180
  `M440 370.1 L320 578 A${R} ${R} 0 0 0 560 578 Z`, // C, 240..300
];
const SL_A120 = `M320 578 L440 785.8 A${R} ${R} 0 0 0 440 370.1 Z`;
const SL_B120 = `M560 578 L440 370.1 A${R} ${R} 0 0 0 440 785.8 Z`;
const SL_A60 = `M320 578 L440 785.8 A${R} ${R} 0 0 0 560 578 Z`;
const HALF = [
  `M200 370.1 A${R} ${R} 0 0 0 440 785.8 Z`, // A
  `M440 785.8 A${R} ${R} 0 0 0 680 370.1 Z`, // B
  `M680 370.1 A${R} ${R} 0 0 0 200 370.1 Z`, // C
];
const SLIV_A = `M440 785.8 A${R} ${R} 0 0 0 560 578 Z`;
const SLIV_C = `M560 578 A${R} ${R} 0 0 0 680 370.1 Z`;
const BIG = poly(OL, OR, OB);
const SMALL = poly(PA, PB, PC);

const Fill: React.FC<{ d: string; color?: string; o: number; stroke?: boolean; tf?: string; sw?: number }> = ({ d, color = GRN, o, stroke, tf, sw = 4 }) =>
  o <= 0 ? null : <path d={d} transform={tf} fill={color} fillOpacity={o} stroke={stroke ? color : 'none'} strokeWidth={sw} strokeOpacity={Math.min(1, o * 2.5)} strokeLinejoin="round" />;
const Outline: React.FC<{ d: string; color?: string; p?: number; w?: number; o?: number; tf?: string; dash?: string }> = ({ d, color = C.ink, p = 1, w = 6, o = 1, tf, dash }) =>
  p <= 0 || o <= 0 ? null : <path d={d} transform={tf} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" opacity={o} pathLength={1} strokeDasharray={dash ?? 1} strokeDashoffset={dash ? 0 : 1 - p} />;
const Dot: React.FC<{ p: Pt; o?: number; r?: number; color?: string }> = ({ p, o = 1, r = 11, color = C.ink }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Mark: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; o: number; color?: string }> = ({ v, a, b, r = 50, o, color = C.red }) => {
  if (o <= 0) return null;
  const u = (p: Pt): Pt => { const dx = p[0] - v[0], dy = p[1] - v[1], l = Math.hypot(dx, dy); return [v[0] + (dx / l) * r, v[1] + (dy / l) * r]; };
  const p = u(a), q = u(b);
  const cr = (a[0] - v[0]) * (b[1] - v[1]) - (a[1] - v[1]) * (b[0] - v[0]);
  return <path d={`M${p[0]} ${p[1]} A${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};
const RightAngle: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; o: number }> = ({ v, a, b, s = 26, o }) => {
  if (o <= 0) return null;
  const n = (p: Pt): Pt => { const dx = p[0] - v[0], dy = p[1] - v[1], l = Math.hypot(dx, dy); return [(dx / l) * s, (dy / l) * s]; };
  const u = n(a), w = n(b);
  return <path d={`M${v[0] + u[0]} ${v[1] + u[1]} L${v[0] + u[0] + w[0]} ${v[1] + u[1] + w[1]} L${v[0] + w[0]} ${v[1] + w[1]}`} fill="none" stroke={C.red} strokeWidth={6} opacity={o} />;
};

type FigP = { cf?: [number, number, number]; co?: [number, number, number]; light?: number; abc?: number; under?: React.ReactNode; children?: React.ReactNode; dark?: boolean };
/** Figure F: three radius-1 circles (outline + optional fill), centres A, B, C. */
const Fig: React.FC<FigP> = ({ cf = [0.06, 0.06, 0.06], co = [1, 1, 1], light = 0, abc = 0, under, children, dark }) => (
  <>
    {light > 0 && <path d={UNION} fill={YEL} fillOpacity={0.4 * light} />}
    {CIRCS.map(([p, c], i) => (co[i] > 0 ? <circle key={i} cx={p[0]} cy={p[1]} r={R} fill={c} fillOpacity={cf[i]} stroke={dark ? '#e6c76a' : c} strokeWidth={5} strokeOpacity={co[i]} /> : null))}
    {under}
    {children}
    <Lbl p={[PA[0] - 34, PA[1] + 8]} text="A" size={48} o={abc} />
    <Lbl p={[PB[0] + 34, PB[1] + 8]} text="B" size={48} o={abc} />
    <Lbl p={[PC[0], PC[1] - 38]} text="C" size={48} o={abc} />
  </>
);
const Centers: React.FC<{ o?: number }> = ({ o = 1 }) => <><Dot p={PA} o={o} r={12} /><Dot p={PB} o={o} r={12} /><Dot p={PC} o={o} r={12} /></>;
const TRI_LINE: React.FC<{ p?: number; o?: number; w?: number }> = ({ p = 1, o = 1, w = 7 }) => <Outline d={SMALL} p={p} o={o} w={w} />;

const CHS = ['\\pi+\\dfrac{3\\sqrt3}{2}', '2\\pi', '\\dfrac{3\\pi}{2}+\\sqrt3', '2\\pi+\\dfrac{\\sqrt3}{2}', '3\\pi'];
const Choices: React.FC<{ y: number; starts: number[]; gap?: number; size?: number }> = ({ y, starts, gap = 140, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 10), position: 'absolute', left: i < 3 ? 920 : 1420, top: y + (i % 3) * gap, minWidth: 440, height: 120, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, background: C.card, borderRadius: 18, padding: '2px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.6, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </>
  );
};

const QTEXT = (s: number) => (
  <>Three circles of radius {T('1', s)} are centered at the vertices of an equilateral triangle with side length {T('1', s)}. What is the area of the region covered by <b>at least one</b> of the circles?</>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const glow = [ease(f, 0, 14), ease(f, 8, 14), ease(f, 16, 14)];
  const out = ease(f, c(1, 0.05), 24);
  const q = ease(f, c(1, 0.4), 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: '#14172b' }} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g transform="translate(960 450) scale(0.9) translate(-440 -474)">
          {CIRCS.map(([p], i) => <circle key={i} cx={p[0]} cy={p[1]} r={R} fill={YEL} fillOpacity={0.4 * glow[i]} />)}
          <Outline d={UNION} color="#ffe9a8" p={out} w={7} />
          <Lbl p={[CEN[0], CEN[1] + 4]} text="?" size={120} color="#fff" o={q} />
          {/* lamps above their pools */}
          {CIRCS.map(([p], i) => {
            const lx = p[0] + (i === 2 ? 0 : 0), ly = i === 2 ? 20 : 60;
            return <g key={i} opacity={glow[i]}><path d={`M${lx - 22} ${ly} L${lx + 22} ${ly} L${lx + 34} ${ly + 38} L${lx - 34} ${ly + 38} Z`} fill="#cfd3e6" /><circle cx={lx} cy={ly + 44} r={13} fill="#fff" /></g>;
          })}
        </g>
      </svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dots = ease(f, c(0, 0.3), 10);
  const rad = ease(f, c(0, 0.6), 12);
  const tr = ease(f, c(1, 0.1), Math.max(10, c(1, 0.7) - c(1, 0.1)));
  const side = ease(f, c(1, 0.5), 10);
  const pu = pulse(f, c(2, 0.45), c(2, 0.95));
  return (
    <>
      <Card y={100} start={4} size={38}>{QTEXT(38)}</Card>
      <Choices y={400} starts={[c(4, 0.1), c(4, 0.55), c(5, 0.1), c(6, 0.1), c(6, 0.55)]} />
      <Stage>
        <Fig light={0.0} abc={dots}>
          <Fill d={UNION} color={YEL} o={0.15 * pu} />
          <Outline d={UNION} color={YEL} w={6 + 10 * pu} p={pu} o={pu} />
          <TRI_LINE p={tr} />
          <Seg a={PA} b={[PA[0] - R, PA[1]]} color={C.ink} w={6} o={rad} />
          <Lbl p={[PA[0] - 120, PA[1] - 34]} text="1" size={52} o={rad} />
          <Lbl p={[CEN[0], PB[1] + 44]} text="1" size={52} o={side} />
          <Centers o={dots} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const fl = ease(f, c(0, 0.5), 14);
  const dot = ease(f, c(1, 0.15), 10);
  return (
    <>
      <Chip x={920} y={190} start={c(0, 0.55)} color={GRN} size={52}>Whole lit area = ?</Chip>
      <Chip x={920} y={340} start={c(1, 0.4)} color={PUR} size={48}>count it 1×  (not 3×)</Chip>
      <Stage>
        <Fig>
          <Fill d={UNION} color={YEL} o={0.55 * fl} />
          <Dot p={[CEN[0], CEN[1]]} o={dot} r={20} color={C.ink} />
          <Ring p={[CEN[0], CEN[1]]} t={(f - c(1, 0.15)) / 24} color={C.ink} />
        </Fig>
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 40, width: 540, textAlign: 'center', fontSize: 42, fontWeight: 800, ...fadeUp(f, 6) }}>
        Total lit area?
      </div>
      <Choices y={130} starts={[8, 12, 16, 20, 24]} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1640px 620px' }}>
        <Countdown scene={scene} seconds={5} x={1640} y={620} tick={TICK} />
      </div>
      <Stage>
        <Fig><Fill d={UNION} color={YEL} o={0.25} /><TRI_LINE /><Centers /></Fig>
      </Stage>
    </>
  );
};

const LENSES = [0, 1, 2];
const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cf: [number, number, number] = [0.3 * ease(f, c(0, 0.15), 12), 0.3 * ease(f, c(0, 0.4), 12), 0.3 * ease(f, c(0, 0.65), 12)];
  const lensO = (k: number) => 0.55 * ease(f, c(1, 0.5 + 0.15 * k), 12) * (1 - ease(f, c(2, 0.02), 8));
  const mid = ease(f, c(2, 0.05), 12);
  const cnt = f < c(2, 0.45) ? '+3' : f < c(2, 0.75) ? '−3' : '0';
  const flash = (k: number) => pulse(f, c(2, 0.45 + 0.08 * k), c(2, 0.53 + 0.08 * k));
  return (
    <>
      <Eq y={150} start={c(0, 0.6)} size={56} tex={'3\\times\\pi=3\\pi'} />
      <Eq y={280} start={c(1, 0.35)} size={56} color={C.red} tex={'-\\ 3\\ \\text{lenses}'} />
      <Chip x={920} y={410} start={c(2, 0.1)} color={ORG} size={44}>the middle</Chip>
      <Eq y={560} start={c(3, 0.3)} size={56} tex={'3\\pi-3\\times\\text{lens}+\\text{middle}'} color={GRN} />
      <Stage>
        <Fig cf={cf}>
          {LENSES.map((k) => <Fill key={k} d={LENS} tf={rot(k)} color={C.red} o={lensO(k)} />)}
          <Fill d={MID} color={ORG} o={0.6 * mid} />
          {LENSES.map((k) => <Outline key={k} d={LENS} tf={rot(k)} color={C.red} w={9} o={flash(k)} />)}
          <Lbl p={[CEN[0], CEN[1] + 4]} text={cnt} size={74} color={C.ink} o={mid} />
        </Fig>
      </Stage>
    </>
  );
};

const TA: Pt = [100, 700], TB: Pt = [620, 700], TC: Pt = [360, 249.7], TF: Pt = [360, 700];
const Tri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tr = ease(f, 6, Math.max(10, c(0, 0.85) - 6));
  const alt = ease(f, c(1, 0.1), 14);
  const lab = ease(f, c(1, 0.5), 10);
  const hh = ease(f, c(2, 0.6), 10);
  return (
    <>
      <Eq y={110} start={c(2, 0.15)} size={52} tex={'\\text{height}^2=1^2-\\left(\\dfrac12\\right)^2=\\dfrac34'} />
      <Eq y={290} start={c(2, 0.6)} size={52} tex={'\\text{height}=\\dfrac{\\sqrt3}{2}'} color={GRN} />
      <Eq y={470} start={c(3, 0.3)} size={52} tex={'\\dfrac12\\times1\\times\\dfrac{\\sqrt3}{2}=\\dfrac{\\sqrt3}{4}'} color={GRN} />
      <Stage>
        <path d={poly(TA, TB, TC)} fill={ORG} fillOpacity={0.12 * tr} />
        <Outline d={poly(TA, TB, TC)} p={tr} w={8} />
        <Seg a={TC} b={lerp(TC, TF, alt)} color={C.ink} w={6} dash="14 9" o={alt > 0 ? 1 : 0} />
        <RightAngle v={TF} a={TA} b={TC} s={30} o={alt} />
        <Lbl p={[230, 745]} text="1/2" size={52} o={lab} color={GRN} />
        <Lbl p={[200, 440]} text="1" size={56} o={lab} color={PUR} />
        <TexL p={[430, 590]} tex={'\\dfrac{\\sqrt3}{2}'} size={50} o={hh} />
      </Stage>
    </>
  );
};

const Lens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dots = ease(f, c(0, 0.3), 10);
  const rad = ease(f, c(1, 0.1), 16);
  const tri = ease(f, c(1, 0.6), 12);
  const m = ease(f, c(2, 0.15), 10);
  const sa = ease(f, c(2, 0.5), 14);
  const sb = ease(f, c(3, 0.2), 14);
  const dk = ease(f, c(4, 0.1), 14);
  const fin = ease(f, c(5, 0.2), 14);
  return (
    <>
      <Eq y={70} start={c(2, 0.35)} size={50} tex={'60^\\circ+60^\\circ=120^\\circ'} />
      <Eq y={170} start={c(2, 0.6)} size={50} tex={'\\dfrac{120}{360}=\\dfrac13\\ \\to\\ \\dfrac{\\pi}{3}'} color={GRN} />
      <Eq y={320} start={c(3, 0.4)} size={50} tex={'\\dfrac{\\pi}{3}+\\dfrac{\\pi}{3}=\\dfrac{2\\pi}{3}'} color={PUR} />
      <Eq y={460} start={c(4, 0.35)} size={50} tex={'-\\,2\\times\\dfrac{\\sqrt3}{4}=-\\dfrac{\\sqrt3}{2}'} color={C.red} />
      <Card y={620} start={c(5, 0.3)} w={940} border={GRN} size={44}>{T('\\text{lens}=\\dfrac{2\\pi}{3}-\\dfrac{\\sqrt3}{2}', 54)}</Card>
      <Stage>
        <Fig co={[1, 1, 0]} abc={1}>
          <Fill d={SL_A120} color={GRN} o={0.3 * sa} />
          <Fill d={SL_B120} color={PUR} o={0.3 * sb} />
          <Fill d={poly(PA, PB, PC)} color={ORG} o={0.35 * tri} />
          <Fill d={poly(PA, PB, OB)} color={ORG} o={0.35 * tri} />
          <Fill d={poly(PA, PB, PC)} color={C.ink} o={0.25 * dk} />
          <Fill d={poly(PA, PB, OB)} color={C.ink} o={0.25 * dk} />
          <Fill d={LENS} color={YEL} o={0.5 * fin} />
          <Outline d={LENS} color={ORG} w={9} o={fin} />
          {([[PA, PC], [PA, OB], [PB, PC], [PB, OB], [PA, PB]] as [Pt, Pt][]).map(([a, b], i) => (
            <Seg key={i} a={a} b={lerp(a, b, rad)} color={C.ink} w={6} o={rad > 0 ? 1 : 0} />
          ))}
          <Mark v={PA} a={PC} b={PB} o={m * (1 - ease(f, c(3, 0.1), 8))} />
          <Mark v={PA} a={PB} b={OB} o={m * (1 - ease(f, c(3, 0.1), 8))} />
          <Lbl p={[PA[0] + 78, PA[1] - 70]} text="60°" size={40} color={C.red} o={m * (1 - ease(f, c(3, 0.1), 8))} />
          <Lbl p={[PA[0] + 78, PA[1] + 86]} text="60°" size={40} color={C.red} o={m * (1 - ease(f, c(3, 0.1), 8))} />
          <Tag p={[CEN[0] - 70, PA[1] - 70]} text="2×" bg={C.ink} size={44} o={dk} />
          <Dot p={PC} o={dots} r={14} color={C.red} /><Dot p={OB} o={dots} r={14} color={C.red} />
          <Dot p={PA} o={1} r={12} /><Dot p={PB} o={1} r={12} />
        </Fig>
      </Stage>
    </>
  );
};

const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cols = [GRN, PUR, BLU];
  const sw = (k: number) => ease(f, c(0, 0.2 + 0.22 * k), 16);
  const pivots = [PA, PB, PC];
  const tri = ease(f, c(2, 0.15), 12);
  const fin = ease(f, c(3, 0.2), 14);
  return (
    <>
      <Eq y={70} start={c(0, 0.5)} size={52} tex={'\\dfrac{60}{360}=\\dfrac16'} />
      <Eq y={240} start={c(0, 0.8)} size={52} tex={'\\dfrac{\\pi}{6}\\ \\text{each}'} color={GRN} />
      <Eq y={370} start={c(1, 0.3)} size={52} tex={'3\\times\\dfrac{\\pi}{6}=\\dfrac{\\pi}{2}'} />
      <Eq y={500} start={c(2, 0.45)} size={50} tex={'-\\,2\\times\\dfrac{\\sqrt3}{4}=-\\dfrac{\\sqrt3}{2}'} color={C.red} />
      <Card y={650} start={c(3, 0.3)} w={940} border={ORG} size={44}>{T('\\text{middle}=\\dfrac{\\pi}{2}-\\dfrac{\\sqrt3}{2}', 54)}</Card>
      <Stage>
        <Fig abc={1}>
          {SLICE_MID.map((d, k) => (
            <Fill key={k} d={d} color={cols[k]} o={0.3 * sw(k)} tf={`rotate(${-50 * (1 - sw(k))} ${pivots[k][0]} ${pivots[k][1]})`} />
          ))}
          <Fill d={SMALL} color={C.ink} o={0.3 * tri} />
          <Fill d={MID} color={ORG} o={0.45 * fin} />
          <Outline d={MID} color={ORG} w={9} o={fin} />
          <Tag p={[CEN[0], CEN[1] + 30]} text="3×" bg={C.ink} size={44} o={tri * (1 - fin)} />
          <TRI_LINE o={tri} w={6} />
        </Fig>
      </Stage>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const fin = ease(f, c(3, 0.92), 8);
  const X = 880;
  return (
    <>
      <Eq x={X} y={120} start={c(0, 0.5)} out={c(2, 0)} size={48} tex={'3\\times\\left(\\dfrac{2\\pi}{3}-\\dfrac{\\sqrt3}{2}\\right)=2\\pi-\\dfrac{3\\sqrt3}{2}'} />
      <Eq x={X} y={310} start={c(1, 0.15)} out={c(2, 0)} size={48} tex={'3\\pi-\\left(2\\pi-\\dfrac{3\\sqrt3}{2}\\right)'} />
      <Eq x={X} y={490} start={c(1, 0.6)} out={c(2, 0)} size={48} tex={'=\\ \\pi+\\dfrac{3\\sqrt3}{2}'} color="#555" />
      <Eq x={X} y={120} start={c(2, 0.02)} size={48} tex={'\\pi+\\dfrac{3\\sqrt3}{2}'} color="#555" />
      <Eq x={X} y={290} start={c(2, 0.1)} size={48} tex={'+\\ \\text{middle}:\\ \\dfrac{\\pi}{2}-\\dfrac{\\sqrt3}{2}'} color={ORG} />
      <Eq x={X} y={455} start={c(2, 0.4)} size={48} tex={'{\\color{#7b61ff}\\pi+\\dfrac{\\pi}{2}=\\dfrac{3\\pi}{2}}'} />
      <Eq x={X} y={610} start={c(2, 0.65)} size={48} tex={'{\\color{#0cc281}\\dfrac{3\\sqrt3}{2}-\\dfrac{\\sqrt3}{2}=\\dfrac{2\\sqrt3}{2}=\\sqrt3}'} />
      <Eq x={60} y={640} start={c(3, 0.3)} size={66} color={GRN} tex={'\\dfrac{3\\pi}{2}+\\sqrt3'} />
      <div style={{ position: 'absolute', left: 520, top: 650, width: 96, height: 96, borderRadius: 48, background: GRN, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fin, transform: `scale(${0.6 + 0.4 * fin})` }}>C</div>
      <Chime start={c(3, 0.92)} />
      <Stage>
        <g transform="translate(60 60) scale(0.62)"><Fig><Fill d={UNION} color={YEL} o={0.35} /><TRI_LINE /></Fig></g>
      </Stage>
    </>
  );
};

const OUTER: Pt[] = [OB, OR, OL];
// [outer dot, centre 1, centre 2]
const OUTER_TRIS: [Pt, Pt, Pt][] = [[OB, PA, PB], [OR, PB, PC], [OL, PC, PA]];
const Sol2Tri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dots = ease(f, c(0, 0.15), 8);
  const rad = ease(f, c(1, 0.1), 16);
  const tin = ease(f, c(1, 0.6), 14);
  const w = (k: number) => ease(f, c(2, 0.2 + 0.2 * k), 10);
  const line = (k: number) => ease(f, c(2, 0.6 + 0.12 * k), 12);
  const big = ease(f, c(3, 0.1), 16);
  const aha = pulse(f, c(3, 0.3), c(3, 0.7));
  const cols = [GRN, PUR, BLU];
  const lt = (k: number) => ease(f, c(4, 0.1 + 0.2 * k), 12);
  const sl = ease(f, c(4, 0.1), 12);
  // straight lines through each centre: OB-A-OL, OB-B-OR, OR-C-OL
  const lines: [Pt, Pt][] = [[OL, OB], [OB, OR], [OR, OL]];
  return (
    <>
      <Eq y={150} start={c(2, 0.55)} size={56} tex={'3\\times60^\\circ=180^\\circ'} />
      <Chip x={920} y={290} start={c(2, 0.8)} color={PUR} size={44}>a straight line!</Chip>
      <Chip x={920} y={420} start={c(3, 0.5)} color={GRN} size={44}>4 equal triangles = 1 big triangle</Chip>
      <Eq y={540} start={c(3, 0.55)} size={56} tex={'\\text{each half side}=1,\\ \\text{side}=2'} color={ORG} />
      <Stage>
        <Fig cf={[0.04, 0.04, 0.04]}>
          {OUTER_TRIS.map(([o, a, b], k) => (
            <g key={k}>
              <Fill d={poly(o, a, b)} color={ORG} o={0.25 * tin * (1 - lt(k))} />
              <Fill d={poly(o, a, b)} color={cols[k]} o={0.35 * lt(k)} stroke />
            </g>
          ))}
          <Fill d={SMALL} color={ORG} o={0.25 * tin * (1 - ease(f, c(4, 0.05), 8))} />
          <Fill d={SL_A60} color={GRN} o={0.18 * sl} />
          <Outline d={SL_A60} color={GRN} w={6} dash="12 9" o={sl} />
          {OUTER_TRIS.map(([o, a, b], k) => (
            <g key={k}>
              <Seg a={a} b={lerp(a, o, rad)} color={C.ink} w={5} o={rad > 0 ? 1 : 0} />
              <Seg a={b} b={lerp(b, o, rad)} color={C.ink} w={5} o={rad > 0 ? 1 : 0} />
            </g>
          ))}
          <TRI_LINE o={rad} w={5} />
          {[PA, PB, PC].map((p, k) => (
            <Mark key={k} v={p} a={[OL, OB, OR][k] as Pt} b={[OB, OR, OL][k] as Pt} r={46} o={w(k) * (1 - big)} />
          ))}
          {lines.map(([a, b], k) => <Seg key={k} a={a} b={lerp(a, b, line(k))} color={C.red} w={8} o={line(k) > 0 ? 1 : 0} />)}
          <Outline d={BIG} p={big} w={9 + 8 * aha} color={ORG} />
          {[PA, PB, PC].map((p, k) => (
            <g key={k}>
              <Lbl p={[(p[0] + [OL, OB, OR][k][0]) / 2 + [-30, 30, 20][k] , (p[1] + [OL, OB, OR][k][1]) / 2 + [-10, 30, -30][k]]} text="1" size={44} o={big * (1 - ease(f, c(4, 0.05), 8))} />
            </g>
          ))}
          <Lbl p={[CEN[0] - 10, PC[1] - 40]} text="2" size={52} o={big * (1 - ease(f, c(4, 0.05), 8))} color={ORG} />
          {OUTER.map((p, k) => <g key={k}><Dot p={p} o={dots} r={15} color={C.red} /><Ring p={p} t={(f - c(0, 0.2 + 0.15 * k)) / 24} color={C.red} /></g>)}
          <Centers />
        </Fig>
      </Stage>
    </>
  );
};

const Halves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hb = ease(f, c(0, 0.3), 14);
  const sl = ease(f, c(1, 0.1), 14) * (1 - ease(f, c(1, 0.65), 14));
  const all = ease(f, c(2, 0.25), 14);
  const cols = [GRN, PUR, BLU];
  const tip = ease(f, c(4, 0.1), 10);
  return (
    <>
      <Chip x={920} y={110} start={c(0, 0.4)} out={c(3, 0)} color={PUR} size={44}>diameter = 1 + 1 = 2</Chip>
      <Chip x={920} y={190} start={c(1, 0.3)} out={c(3, 0)} color={C.ink} size={40}>slivers sit inside the half circle</Chip>
      <Eq y={110} start={c(3, 0.15)} size={52} tex={'4\\times\\dfrac{\\sqrt3}{4}=\\sqrt3'} />
      <Eq y={275} start={c(3, 0.4)} size={52} tex={'3\\times\\dfrac{\\pi}{2}=\\dfrac{3\\pi}{2}'} />
      <Eq y={440} start={c(3, 0.65)} size={56} color={GRN} tex={'\\sqrt3+\\dfrac{3\\pi}{2}\\ \\checkmark'} />
      <Card y={660} start={c(4, 0.2)} border={GRN} size={40} w={940}>Circles through each other's centers: <b>join the crossing points</b></Card>
      <Stage>
        <Fig cf={[0.03, 0.03, 0.03]} abc={0}>
          <Fill d={BIG} color="#8a8fa0" o={0.2 * all} stroke />
          {HALF.map((d, k) => <Fill key={k} d={d} color={cols[k]} o={k === 1 ? 0.35 * Math.max(hb, 0) * (k === 1 ? 1 : 0) + (all > 0 ? 0 : 0) : 0} />)}
          {HALF.map((d, k) => k !== 1 && all > 0 && <Fill key={'h' + k} d={d} color={cols[k]} o={0.35 * all} />)}
          <Fill d={SLIV_A} color={GRN} o={0.5 * sl} stroke />
          <Fill d={SLIV_C} color={BLU} o={0.5 * sl} stroke />
          <Outline d={BIG} color={C.ink} w={6} />
          <Seg a={OB} b={OR} color={PUR} w={12} o={hb} />
          <Lbl p={[CEN[0] + 130, 684 + 0]} text="1" size={48} color={PUR} o={hb} />
          <Lbl p={[CEN[0] + 230, 470]} text="1" size={48} color={PUR} o={hb} />
          <Dot p={PB} r={13} /><Dot p={PA} r={11} /><Dot p={PC} r={11} />
        </Fig>
      </Stage>
    </>
  );
};

const Trap: React.FC<{ y?: number; start: number; out?: number; letter: string; children: React.ReactNode }> = ({ y = 110, start, out, letter, children }) => (
  <Card y={y} start={start} out={out} border={C.red} size={42}>
    <b style={{ color: C.red }}>Choice {letter}</b>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const o0 = ease(f, c(0, 0.3), 10) * (1 - ease(f, c(1, 0.05), 8));
  const o1 = ease(f, c(1, 0.3), 10) * (1 - ease(f, c(2, 0.05), 8));
  const o2 = ease(f, c(2, 0.3), 10) * (1 - ease(f, c(3, 0.05), 8));
  const mid = ease(f, c(0, 0.1), 12) * (1 - ease(f, c(2, 0.05), 8));
  const bar = ease(f, c(3, 0.25), 20);
  const bar2 = ease(f, c(3, 0.55), 20);
  return (
    <>
      <Trap start={c(0, 0.15)} out={c(1, 0)} letter="A"><div style={{ marginTop: 6 }}>{T('3\\pi-3\\ \\text{lenses}=\\pi+\\dfrac{3\\sqrt3}{2}', 52)}</div><div style={{ fontSize: 38, fontWeight: 600 }}>the middle is never added back</div></Trap>
      <Trap start={c(1, 0.15)} out={c(2, 0)} letter="D"><div style={{ marginTop: 6 }}>{T('3\\pi-3\\ \\text{lenses}+2\\times\\text{middle}', 48)}</div><div>{T('=2\\pi+\\dfrac{\\sqrt3}{2}', 52)}</div><div style={{ fontSize: 38, fontWeight: 600 }}>the middle is added back twice</div></Trap>
      <Trap start={c(2, 0.15)} out={c(3, 0)} letter="E"><div style={{ marginTop: 6 }}>{T('\\pi+\\pi+\\pi=3\\pi', 60)}</div><div style={{ fontSize: 38, fontWeight: 600 }}>just the circles, no overlaps fixed</div></Trap>
      <Trap start={c(3, 0.1)} letter="B">
        <div style={{ marginTop: 6, opacity: ease(f, c(3, 0.2), 10) }}>{T('2\\pi\\approx6.28', 56)}</div>
        <div style={{ marginTop: 6, opacity: ease(f, c(3, 0.55), 10) }}>{T('\\dfrac{3\\pi}{2}+\\sqrt3\\approx6.44', 56)}</div>
        <div style={{ height: 30, width: 600 * bar * 0.975, background: C.red, borderRadius: 10, marginTop: 14 }} />
        <div style={{ height: 30, width: 600 * bar2, background: GRN, borderRadius: 10, marginTop: 10 }} />
      </Trap>
      <Stage>
        <Fig cf={[0.1, 0.1, 0.1]}>
          <Fill d={UNION} color={YEL} o={0.2} />
          <Fill d={MID} color={ORG} o={0.4 * mid} />
          <Lbl p={[CEN[0], CEN[1] + 4]} text="0×" size={80} color={C.red} o={o0} />
          <Lbl p={[CEN[0], CEN[1] + 4]} text="2×" size={80} color={C.red} o={o1} />
          <Lbl p={[CEN[0], CEN[1] + 4]} text="3×" size={80} color={C.red} o={o2} />
        </Fig>
      </Stage>
    </>
  );
};

// ---------- variant: four radius-1 circles on a square, 175 px per unit ----------
const U = 175;
const u = (x: number, y: number): Pt => [440 + U * x, 474 - U * y];
const VC: Pt[] = [u(1, 0), u(0, 1), u(-1, 0), u(0, -1)];
const VO = u(0, 0);
const VCORN: Pt[] = [u(1, 1), u(-1, 1), u(-1, -1), u(1, -1)];
const VCOL = [GRN, PUR, BLU, ORG];
const VHALF = [
  `M${u(1, 1).join(' ')} A${U} ${U} 0 0 1 ${u(1, -1).join(' ')} Z`,
  `M${u(-1, 1).join(' ')} A${U} ${U} 0 0 1 ${u(1, 1).join(' ')} Z`,
  `M${u(-1, -1).join(' ')} A${U} ${U} 0 0 1 ${u(-1, 1).join(' ')} Z`,
  `M${u(1, -1).join(' ')} A${U} ${U} 0 0 1 ${u(-1, -1).join(' ')} Z`,
];
const DIAMOND = poly(...VC);
const VQ = 'Four circles of radius 1 are centered at the corners of a square. All four pass through the square\u2019s center. What is the total area they cover?';
const VFig: React.FC<{ circ?: number; children?: React.ReactNode; under?: React.ReactNode }> = ({ circ = 1, children, under }) => (
  <>
    {VC.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={U} fill={VCOL[i]} fillOpacity={0.08 * circ} stroke={VCOL[i]} strokeWidth={5} strokeOpacity={circ} />)}
    {under}
    {children}
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const circ = ease(f, 4, 24);
  const dia = ease(f, c(0, 0.6), 14);
  const rad = ease(f, c(0, 0.7), 10);
  const op = ease(f, c(1, 0.1), 8);
  return (
    <>
      <Card y={120} start={4} size={42} border={PUR}><b>Your turn!</b> {VQ}</Card>
      <Chip x={920} y={520} start={c(1, 0.3)} color={C.ink} size={44}>all 4 circles pass here</Chip>
      <Chip x={920} y={640} start={c(1, 0.6)} color={GRN} size={50}>Total area = ?</Chip>
      <Stage>
        <VFig circ={circ}>
          <Outline d={DIAMOND} p={dia} w={7} />
          <Seg a={VC[2]} b={[VC[2][0] - U, VC[2][1]]} color={C.ink} w={6} o={rad} />
          <Lbl p={[VC[2][0] - 88, VC[2][1] - 34]} text="1" size={52} o={rad} />
          {VC.map((p, i) => <Dot key={i} p={p} r={11} o={dia} />)}
          <Dot p={VO} r={16} color={C.red} o={op} />
          <Ring p={VO} t={(f - c(1, 0.15)) / 24} color={C.red} />
        </VFig>
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card y={92} start={6} size={38} border={PUR}>{VQ}</Card>
      <Countdown scene={scene} seconds={5} x={1390} y={650} tick={TICK} />
      <Stage>
        <VFig><Outline d={DIAMOND} w={7} />{VC.map((p, i) => <Dot key={i} p={p} r={11} />)}<Dot p={VO} r={14} color={C.red} /></VFig>
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dots = ease(f, c(0, 0.25), 8);
  const join = ease(f, c(0, 0.5), 18);
  const sq = ease(f, c(1, 0.45), 14);
  const lab = ease(f, c(1, 0.6), 10);
  const bigSq = ease(f, c(2, 0.1), 16);
  const diag = ease(f, c(2, 0.55), 14);
  const hv = ease(f, c(3, 0.15), 14);
  const fin = ease(f, c(5, 0.92), 8);
  const gone = 1 - ease(f, c(2, 0.05), 10);
  const unitSq: Pt[][] = [[VO, u(1, 0), u(1, 1), u(0, 1)], [VO, u(0, 1), u(-1, 1), u(-1, 0)], [VO, u(-1, 0), u(-1, -1), u(0, -1)], [VO, u(0, -1), u(1, -1), u(1, 0)]];
  return (
    <>
      <Eq y={120} start={c(2, 0.3)} size={56} tex={'2\\times2=4'} />
      <Eq y={260} start={c(4, 0.2)} size={56} tex={'4\\times\\dfrac{\\pi}{2}=2\\pi'} />
      <Eq y={420} start={c(5, 0.3)} size={64} color={GRN} tex={'4+2\\pi'} />
      <Chip x={920} y={270} start={c(2, 0.7)} out={c(3, 0.9)} color={PUR} size={40}>each quarter sits inside a circle</Chip>
      <Chime start={c(5, 0.92)} />
      <div style={{ position: 'absolute', left: 1280, top: 410, width: 96, height: 96, borderRadius: 48, background: GRN, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fin, transform: `scale(${0.6 + 0.4 * fin})` }}>✓</div>
      <Stage>
        <VFig under={<>
          {unitSq.map((q, i) => <Fill key={i} d={poly(...q)} color={VCOL[i]} o={0.3 * ease(f, c(1, 0.4 + 0.1 * i), 10)} stroke />)}
          {VHALF.map((d, i) => <Fill key={i} d={d} color={VCOL[i]} o={0.4 * hv} />)}
        </>}>
          <Outline d={DIAMOND} w={5} o={gone} />
          {VC.map((p, i) => <Seg key={i} a={VO} b={lerp(VO, p, join)} color={C.ink} w={5} o={join > 0 ? 1 : 0} />)}
          {VCORN.map((p, i) => [VC[i], VC[(i + 1) % 4]].map((q, j) => <Seg key={`${i}${j}`} a={q} b={lerp(q, p, join)} color={C.ink} w={5} o={join > 0 ? 1 : 0} />))}
          {VCORN.map((p, i) => <Dot key={i} p={p} r={13} color={C.red} o={dots} />)}
          <Dot p={VO} r={14} color={C.red} o={dots} />
          {VC.map((p, i) => <Dot key={i} p={p} r={10} />)}
          <RightAngle v={VO} a={VC[0]} b={VC[1]} s={24} o={sq * gone} /><RightAngle v={VO} a={VC[1]} b={VC[2]} s={24} o={sq * gone} />
          <RightAngle v={VO} a={VC[2]} b={VC[3]} s={24} o={sq * gone} /><RightAngle v={VO} a={VC[3]} b={VC[0]} s={24} o={sq * gone} />
          <Lbl p={u(0.5, -0.22)} text="1" size={46} o={lab} />
          <Lbl p={u(0.22, 0.5)} text="1" size={46} o={lab} />
          <Outline d={poly(...VCORN)} color={ORG} w={10} p={bigSq} />
          {VCORN.map((p, i) => <Seg key={i} a={VO} b={lerp(VO, p, diag)} color={C.ink} w={4} dash="10 8" o={diag > 0 ? 1 : 0} />)}
        </VFig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, c(0, 0.2), 10), b = ease(f, c(0, 0.45), 10), d = ease(f, c(0, 0.7), 10);
  const g1 = ease(f, c(1, 0.1), 14);
  const g2 = ease(f, c(1, 0.55), 14);
  const cols = [GRN, PUR, BLU];
  return (
    <>
      <Chip x={920} y={130} start={c(0, 0.2)} color={GRN} size={52}>add the circles</Chip>
      <Chip x={920} y={250} start={c(0, 0.45)} color={C.red} size={52}>take away the overlaps</Chip>
      <Chip x={920} y={370} start={c(0, 0.7)} color={ORG} size={52}>add the middle back</Chip>
      <Chip x={920} y={540} start={c(1, 0.3)} color={PUR} size={46}>or join the crossing points</Chip>
      <Stage>
        <Fig cf={[0.03, 0.03, 0.03]}>
          <Fill d={BIG} color="#8a8fa0" o={0.2 * g1} />
          {HALF.map((d, k) => <Fill key={k} d={d} color={cols[k]} o={0.35 * g1} />)}
          <Outline d={BIG} p={g1} w={7} />
        </Fig>
        <g opacity={g2}>
          <g transform="translate(1500 745) scale(0.27) translate(-440 -474)">
            <VFig under={VHALF.map((d, i) => <Fill key={i} d={d} color={VCOL[i]} o={0.35} />)}>
              <Outline d={poly(...VCORN)} w={11} />
            </VFig>
          </g>
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-plan': Plan,
  'sol1-triangle': Tri,
  'sol1-lens': Lens,
  'sol1-middle': Middle,
  'sol1-total': Total,
  'sol2-triangle': Sol2Tri,
  'sol2-halves': Halves,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Count it once?" + three yellow light pools on a dark stage (brighter in the middle), triangle outline with side "1", a big "?". No big triangle, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Count it', <span style={{ color: C.red }}>once?</span>]}>
    <div style={{ width: '100%', height: '100%', background: '#14172b', borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="60 110 760 730" style={{ width: '100%', height: '100%' }}>
        {CIRCS.map(([p], i) => <circle key={i} cx={p[0]} cy={p[1]} r={R} fill={YEL} fillOpacity={0.4} stroke="#ffe9a8" strokeWidth={4} strokeOpacity={0.6} />)}
        <path d={SMALL} fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
        <Lbl p={[CEN[0], PB[1] + 61]} text="1" size={64} color="#fff" />
        <text x={CEN[0]} y={CEN[1]} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={105} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
