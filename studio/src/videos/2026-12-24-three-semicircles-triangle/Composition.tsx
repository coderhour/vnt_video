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

export const SLUG = '2026-12-24-three-semicircles-triangle';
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


// ---------- geometry (screen px, y down; 160 px per unit, see brief.md) ----------
const GRN = '#0cc281', PUR = '#7b61ff', AMB = '#f59e0b';
const A: Pt = [500, 205.7], B: Pt = [180, 760], Cc: Pt = [820, 760];
const M: Pt = [500, 760], N: Pt = [660, 482.9], P: Pt = [340, 482.9];
const MID: Pt = [500, 575.3]; // centroid of MNP
const poly = (...p: Pt[]) => `M${p.map((q) => q.join(' ')).join(' L')} Z`;
const SM = 'M180 760 A320 320 0 0 1 820 760 Z';
const SN = 'M820 760 A320 320 0 0 1 500 205.7 Z';
const SP = 'M500 205.7 A320 320 0 0 1 180 760 Z';
const REG = 'M500 760 A320 320 0 0 0 660 482.9 A320 320 0 0 0 340 482.9 A320 320 0 0 0 500 760 Z';
const CAP_T = 'M660 482.9 A320 320 0 0 0 340 482.9 Z';
const CAP_L = 'M340 482.9 A320 320 0 0 0 500 760 Z';
const CAP_R = 'M500 760 A320 320 0 0 0 660 482.9 Z';
const SL_M = 'M500 760 L660 482.9 A320 320 0 0 0 340 482.9 Z';
const SL_N = 'M660 482.9 L500 760 A320 320 0 0 1 340 482.9 Z';
const SL_P = 'M340 482.9 L660 482.9 A320 320 0 0 1 500 760 Z';
const ARC_M = 'M180 760 A320 320 0 0 1 820 760';
const ARC_N = 'M820 760 A320 320 0 0 1 500 205.7';
const ARC_P = 'M500 205.7 A320 320 0 0 1 180 760';
const ARC_PN = 'M340 482.9 A320 320 0 0 1 660 482.9';
const TRI = poly(A, B, Cc);
const SEMI: [string, string][] = [[SM, GRN], [SN, PUR], [SP, AMB]];

type FigP = {
  tr?: number; sv?: [number, number, number]; sf?: number; ss?: number; pw?: [number, number, number]; sw?: number;
  region?: number; glow?: number; abc?: number; mnp?: number; dim?: number; under?: React.ReactNode; children?: React.ReactNode;
};
/** The main figure: three whole half disks, the triangle, optional region / dimming / letters. */
const Fig: React.FC<FigP> = ({ tr = 1, sv = [1, 1, 1], sf = 0.1, ss = 1, pw = [0, 0, 0], sw = 3, region = 0, glow = 0, abc = 1, mnp = 0, dim = 0, under, children }) => (
  <>
    {SEMI.map(([d, c], i) => (sv[i] > 0 ? <path key={i} d={d} fill={c} fillOpacity={sf * sv[i]} stroke={c} strokeWidth={sw + 8 * pw[i]} strokeOpacity={ss * sv[i]} strokeLinejoin="round" /> : null))}
    {region > 0 && <path d={REG} fill={GRN} fillOpacity={0.35 * region} stroke={GRN} strokeWidth={4 + 12 * glow} strokeOpacity={region * (0.5 + 0.5 * glow)} strokeLinejoin="round" />}
    {under}
    <path d={TRI} fill="none" stroke="#333" strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tr} />
    {dim > 0 && <path d={`M0 0H900V860H0Z M${A.join(' ')} L${B.join(' ')} L${Cc.join(' ')} Z`} fillRule="evenodd" fill={C.bg} fillOpacity={0.65 * dim} />}
    <Lbl p={[500, 158]} text="A" size={52} o={abc * tr} />
    <Lbl p={[132, 760]} text="B" size={52} o={abc * tr} />
    <Lbl p={[868, 760]} text="C" size={52} o={abc * tr} />
    <Lbl p={[500, 818]} text="M" size={52} o={mnp} />
    <Lbl p={[724, 466]} text="N" size={52} o={mnp} />
    <Lbl p={[276, 466]} text="P" size={52} o={mnp} />
    {children}
  </>
);

const Dot: React.FC<{ p: Pt; o?: number; r?: number; color?: string }> = ({ p, o = 1, r = 11, color = C.ink }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const ArcDraw: React.FC<{ d: string; color: string; p: number; w?: number; o?: number }> = ({ d, color, p, w = 11, o = 1 }) =>
  p <= 0 ? null : <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />;
const Fill: React.FC<{ d: string; color?: string; o: number; stroke?: boolean }> = ({ d, color = GRN, o, stroke }) =>
  o <= 0 ? null : <path d={d} fill={color} fillOpacity={o} stroke={stroke ? color : 'none'} strokeWidth={4} strokeOpacity={Math.min(1, o * 2.5)} strokeLinejoin="round" />;
const Tick: React.FC<{ a: Pt; b: Pt; t: number; o: number }> = ({ a, b, t, o }) => {
  const p = lerp(a, b, t), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = (-dy / l) * 15, ny = (dx / l) * 15;
  return o <= 0 ? null : <line x1={p[0] - nx} y1={p[1] - ny} x2={p[0] + nx} y2={p[1] + ny} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};

const CHS = ['2\\pi-3\\sqrt3', '\\pi-\\sqrt3', '2\\pi-2\\sqrt3', '2\\pi-\\sqrt3', '2\\pi+\\sqrt3'];
const Choices: React.FC<{ y: number; starts: number[]; gap?: number; size?: number }> = ({ y, starts, gap = 80, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 10), position: 'absolute', left: 920, top: y + i * gap, minWidth: 460, display: 'flex', alignItems: 'center', gap: 18, background: C.card, borderRadius: 18, padding: '2px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.6, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </>
  );
};

const guessChips = (f: number, s1: number, s2: number, y = 120, g?: 'less' | 'more', gs = 0) => {
  const gl = g ? ease(f, gs, 10) : 0;
  return (
    <>
      <Chip x={920} y={y} start={s1} color={g === 'less' && gl > 0 ? '#b8bcc8' : PUR} size={44}>More than half?</Chip>
      <Chip x={1400} y={y} start={s2} color={g === 'less' && gl > 0 ? GRN : PUR} size={44}>Less than half?</Chip>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pw: [number, number, number] = [pulse(f, c(0, 0.05), c(0, 0.3)), pulse(f, c(0, 0.3), c(0, 0.55)), pulse(f, c(0, 0.55), c(0, 0.8))];
  const glow = pulse(f, c(0, 0.75), c(1, 0.05));
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 130, fontSize: 84, fontWeight: 900, color: GRN, ...fadeUp(f, c(1, 0.45)) }}>Guess first!</div>
      <Chip x={960} y={330} start={c(1, 0.1)} color={PUR} size={56}>More than half?</Chip>
      <div style={{ position: 'absolute', left: 1280, top: 440, fontSize: 90, fontWeight: 900, color: C.ink, ...fadeUp(f, c(1, 0.3)) }}>?</div>
      <Chip x={960} y={580} start={c(1, 0.4)} color={PUR} size={56}>Less than half?</Chip>
      <Stage>
        <Fig pw={pw} region={1} glow={glow} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tr = ease(f, 6, Math.max(10, c(0, 0.85) - 6));
  const sideW = (k: number) => pulse(f, c(1, 0.05 + 0.3 * k), c(1, 0.35 + 0.3 * k));
  const sv: [number, number, number] = [ease(f, c(1, 0.05), 10), ease(f, c(1, 0.35), 10), ease(f, c(1, 0.65), 10)];
  const reg = ease(f, c(2, 0.15), 14);
  const four = ease(f, c(0, 0.8), 10);
  return (
    <>
      <Card y={110} start={4} size={38}>
        Equilateral triangle {T('ABC', 38)} has side length {T('4', 38)}. Each side is the diameter of a semicircle, drawn on the same side of it as the triangle. What is the area of the region inside all three semicircles?
      </Card>
      <Choices y={440} starts={[c(3, 0.1), c(3, 0.55), c(4, 0.1), c(4, 0.55), c(5, 0.1)]} gap={78} />
      <Stage>
        <Fig tr={tr} sv={sv} region={reg} glow={pulse(f, c(2, 0.3), c(2, 0.9))}>
          <Lbl p={[368, 318]} text="4" o={four} size={56} />
          <Seg a={B} b={Cc} color={GRN} w={14} o={0.9 * sideW(0)} />
          <Seg a={Cc} b={A} color={PUR} w={14} o={0.9 * sideW(1)} />
          <Seg a={A} b={B} color={AMB} w={14} o={0.9 * sideW(2)} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const s1: Pt = [220, 620], s2: Pt = [500, 380];
  const out = 1 - ease(f, c(1, 0.05), 10);
  const reg = ease(f, c(1, 0.1), 14);
  const sp = (p: Pt, s: number, tag: string, tp: Pt, col: string) => {
    const o = ease(f, c(0, s), 10) * out;
    return (
      <>
        <circle cx={p[0]} cy={p[1]} r={22} fill={col} opacity={0.9 * o} />
        <Tag p={tp} text={tag} bg="#8a8fa0" size={34} o={o} />
        <Lbl p={[p[0] + 52, p[1]]} text="✗" color="#8a8fa0" size={64} o={ease(f, c(0, s + 0.18), 8) * out} />
      </>
    );
  };
  return (
    <>
      <Chip x={920} y={190} start={c(0, 0.1)} color="#8a8fa0" size={46}>just 1 or just 2 ✗</Chip>
      <Chip x={920} y={330} start={c(1, 0.3)} color={GRN} size={50}>all 3 ✓</Chip>
      <Stage>
        <Fig region={reg} glow={pulse(f, c(1, 0.3), c(1, 0.9))}>
          {sp(s1, 0.05, 'just 1', [220, 562], PUR)}
          {sp(s2, 0.5, 'just 2', [500, 330], AMB)}
          <Tag p={[500, 640]} text="all 3" bg={GRN} size={44} o={ease(f, c(1, 0.3), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 110, width: 940, textAlign: 'center', fontSize: 44, fontWeight: 800, ...fadeUp(f, 6) }}>
        Area of the region inside all three semicircles?
      </div>
      <Choices y={230} starts={[8, 12, 16, 20, 24]} gap={74} size={44} />
      <Countdown scene={scene} seconds={5} x={1640} y={580} tick={TICK} />
      <Stage>
        <Fig />
      </Stage>
    </>
  );
};

const SIDES: [Pt, Pt][] = [[B, Cc], [Cc, A], [A, B]];
const Centers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dots = [ease(f, c(0, 0.2), 8), ease(f, c(0, 0.45), 8), ease(f, c(0, 0.7), 8)];
  const tk = ease(f, c(0, 0.75), 10);
  const lab = ease(f, c(1, 0.1), 10);
  const two = ease(f, c(1, 0.5), 10);
  const mn = ease(f, c(2, 0.1), 14), np = ease(f, c(2, 0.3), 14), pm = ease(f, c(2, 0.5), 14);
  const tint = ease(f, c(2, 0.65), 14);
  const lbl2 = ease(f, c(2, 0.8), 10);
  const l3 = ease(f, c(3, 0.05), 8) * (1 - ease(f, c(4, 0.05), 8));
  const l4 = ease(f, c(4, 0.05), 8) * (1 - ease(f, c(4, 0.5), 8));
  const l4b = ease(f, c(4, 0.5), 8);
  const aM = ease(f, c(3, 0.3), 30), aN = ease(f, c(4, 0.05), 30), aP = ease(f, c(4, 0.55), 30);
  const ring = (p: Pt, a: number, b: number, col: string) => <Ring p={p} t={(f - c(a, b)) / 24} color={col} />;
  return (
    <>
      <Card y={110} start={c(2, 0.3)} size={44} w={700}>
        a midpoint line is half the side it faces: {T('4\\div2=2', 48)}
      </Card>
      <Chip x={920} y={400} start={c(1, 0.45)} color={GRN} size={52}>{T('\\text{radius}=2', 52)}</Chip>
      <Eq y={520} start={c(3, 0.2)} size={56} color={GRN} tex={'MN=MP=2'} />
      <Eq y={620} start={c(4, 0.1)} size={56} color={PUR} tex={'NM=NP=2'} />
      <Eq y={720} start={c(4, 0.6)} size={56} color={AMB} tex={'PM=PN=2'} />
      <Stage>
        <Fig sf={0.04} ss={0.35} mnp={lab}
          under={<>
            <Fill d={poly(A, P, N)} color={PUR} o={0.1 * tint} />
            <Fill d={poly(B, M, P)} color={GRN} o={0.1 * tint} />
            <Fill d={poly(Cc, N, M)} color={AMB} o={0.1 * tint} />
            <Fill d={poly(M, N, P)} color="#888" o={0.12 * tint} />
          </>}>
          {SIDES.map(([a, b], i) => (
            <g key={i}>
              <Tick a={a} b={b} t={0.25} o={tk} />
              <Tick a={a} b={b} t={0.75} o={tk} />
            </g>
          ))}
          <Seg a={M} b={N} color={C.ink} w={6} o={mn} />
          <Seg a={N} b={P} color={C.ink} w={6} o={np} />
          <Seg a={P} b={M} color={C.ink} w={6} o={pm} />
          <Lbl p={[340, 722]} text="2" o={two} size={52} />
          <Lbl p={[547, 600]} text="2" o={lbl2} size={50} />
          <Lbl p={[453, 600]} text="2" o={lbl2} size={50} />
          <Lbl p={[500, 524]} text="2" o={lbl2} size={50} />
          <Seg a={M} b={N} color={GRN} w={14} o={0.95 * l3} />
          <Seg a={M} b={P} color={GRN} w={14} o={0.95 * l3} />
          <ArcDraw d={ARC_M} color={GRN} p={aM} />
          <Seg a={N} b={M} color={PUR} w={14} o={0.95 * l4} />
          <Seg a={N} b={P} color={PUR} w={14} o={0.95 * l4} />
          <ArcDraw d={ARC_N} color={PUR} p={aN} />
          <Seg a={P} b={M} color={AMB} w={14} o={0.95 * l4b} />
          <Seg a={P} b={N} color={AMB} w={14} o={0.95 * l4b} />
          <ArcDraw d={ARC_P} color={AMB} p={aP} />
          <Dot p={M} o={dots[0]} r={13} />
          <Dot p={N} o={dots[1]} r={13} />
          <Dot p={P} o={dots[2]} r={13} />
          {ring(P, 3, 0.6, GRN)}{ring(N, 3, 0.7, GRN)}
          {ring(P, 4, 0.3, PUR)}{ring(M, 4, 0.4, PUR)}
          {ring(M, 4, 0.8, AMB)}{ring(N, 4, 0.9, AMB)}
        </Fig>
      </Stage>
    </>
  );
};

const MA: Pt = [1450, 213.6], MB: Pt = [1250, 560], MC: Pt = [1650, 560];
const Region: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const q = ease(f, 4, 10) * (1 - ease(f, c(1, 0.05), 8));
  const dim = ease(f, c(1, 0.05), 12);
  const wl = (k: number) => pulse(f, c(1, 0.1 + 0.3 * k), c(1, 0.4 + 0.3 * k));
  const mini = ease(f, c(2, 0.1), 12) * (1 - ease(f, c(3, 0.1), 10));
  const mn = ease(f, c(3, 0.2), 14);
  const apn = ease(f, c(4, 0.05), 12) * (1 - ease(f, c(5, 0.4), 10));
  const cap = ease(f, c(5, 0.55), 14);
  const grey = ease(f, c(5, 0.3), 12);
  const arcP = ease(f, c(5, 0.05), 40);
  const capL = ease(f, c(6, 0.15), 12), capR = ease(f, c(6, 0.4), 12);
  return (
    <>
      <Chip x={920} y={150} start={c(4, 0.3)} color={PUR} size={46}>within 2 of N ✓</Chip>
      <Chip x={920} y={260} start={c(4, 0.6)} color={AMB} size={46}>within 2 of P ✓</Chip>
      <Chip x={920} y={420} start={c(6, 0.5)} color={GRN} size={50}>1 triangle + 3 caps</Chip>
      <Stage>
        <Fig sf={0.05} ss={0.5} dim={dim} mnp={1}
          under={<>
            <Fill d={poly(M, N, P)} o={0.4 * mn} />
            <Fill d={poly(A, P, N)} color={C.ink} o={0.1 * apn} stroke />
            <Fill d="M500 205.7 L340 482.9 A320 320 0 0 1 660 482.9 Z" color="#8a8fa0" o={0.45 * grey} />
            <Fill d={CAP_T} o={0.4 * cap} />
            <Fill d={CAP_L} o={0.4 * capL} />
            <Fill d={CAP_R} o={0.4 * capR} />
          </>}>
          <Lbl p={[500, 600]} text="?" size={110} color={PUR} o={q} />
          <Seg a={B} b={Cc} color={GRN} w={16} o={0.9 * wl(0)} />
          <Seg a={Cc} b={A} color={PUR} w={16} o={0.9 * wl(1)} />
          <Seg a={A} b={B} color={AMB} w={16} o={0.9 * wl(2)} />
          <Lbl p={[500, 540]} text="all in" size={50} color={GRN} o={mn * (1 - ease(f, c(4, 0), 8))} />
          <Dot p={N} o={apn} r={13} color={PUR} /><Dot p={P} o={apn} r={13} color={AMB} />
          <ArcDraw d={ARC_PN} color={GRN} p={arcP} w={12} />
          <Dot p={M} o={1} r={12} /><Dot p={N} o={1} r={12} /><Dot p={P} o={1} r={12} />
          {mini > 0 && (
            <g opacity={mini}>
              <path d={poly(MA, MB, MC)} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
              <Seg a={[1380, 480]} b={[1490, 350]} color={GRN} w={8} />
              <Dot p={[1380, 480]} r={14} color={GRN} /><Dot p={[1490, 350]} r={14} color={GRN} />
              <Lbl p={[1450, 612]} text="2" size={52} />
            </g>
          )}
        </Fig>
      </Stage>
      <Chip x={1060} y={690} start={c(2, 0.45)} color={PUR} out={c(3, 0.1)} size={44}>longest = one side = 2</Chip>
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hh = ease(f, c(0, 0.1), 14);
  const l0 = (1 - ease(f, c(1, 0.05), 10));
  const sl = ease(f, c(1, 0.1), 14) * (1 - ease(f, c(4, 0.05), 10));
  const a60 = ease(f, c(2, 0.1), 10);
  const lift = ease(f, c(4, 0.15), 16) * (1 - ease(f, c(6, 0.05), 16));
  const sc = 1 - 0.6 * lift;
  const tx = 500 + (1780 - 500) * lift, ty = MID[1] + (190 - MID[1]) * lift;
  const capT = ease(f, c(4, 0.2), 12) * (1 - ease(f, c(5, 0.05), 8));
  const caps = ease(f, c(5, 0.1), 12);
  const fin = ease(f, c(6, 0.92), 8);
  const C60: Pt = [555, 664.7], C60b: Pt = [445, 664.7];
  return (
    <>
      <Eq y={160} start={c(0, 0.6)} size={50} out={c(4, 0.05)} tex={'\\text{triangle}=\\dfrac12\\cdot2\\cdot\\sqrt3=\\sqrt3'} />
      <Eq y={60} start={c(0, 0.3)} size={50} color="#555" out={c(4, 0.05)} tex={'\\sqrt{2^2-1^2}=\\sqrt3'} />
      <Eq y={285} start={c(2, 0.4)} size={50} out={c(4, 0.05)} tex={'\\dfrac{60}{360}=\\dfrac16'} />
      <Eq y={415} start={c(3, 0.15)} size={50} out={c(4, 0.6)} tex={'\\text{slice}=\\dfrac16\\cdot\\pi\\cdot2^2=\\dfrac{4\\pi}{6}=\\dfrac{2\\pi}{3}'} />
      <Eq y={540} start={c(4, 0.2)} size={50} out={c(5, 0.05)} color={GRN} tex={'\\text{cap}=\\dfrac{2\\pi}{3}-\\sqrt3'} />
      <Eq y={540} start={c(5, 0.2)} size={50} tex={'3\\left(\\dfrac{2\\pi}{3}-\\sqrt3\\right)=2\\pi-3\\sqrt3'} />
      <Eq y={690} start={c(6, 0.15)} size={50} tex={'2\\pi-3\\sqrt3+\\sqrt3'} />
      <Eq y={690} start={c(6, 0.5)} size={50} color={GRN} x={1370} tex={'=2\\pi-2\\sqrt3'} />
      <Chime start={c(6, 0.92)} />
      <div style={{ position: 'absolute', left: 1790, top: 600, width: 90, height: 90, borderRadius: 45, background: GRN, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fin, transform: `scale(${0.6 + 0.4 * fin})` }}>C</div>
      <Stage>
        <Fig sf={0.05} ss={0.5} mnp={1}
          under={<>
            <Fill d={SL_M} o={0.3 * sl} />
            <Fill d={CAP_T} o={0.45 * capT} />
            <Fill d={CAP_T} o={0.45 * caps} />
            <Fill d={CAP_L} o={0.45 * caps} />
            <Fill d={CAP_R} o={0.45 * caps} />
          </>}>
          <g transform={`translate(${tx} ${ty}) scale(${sc}) translate(${-MID[0]} ${-MID[1]})`}>
            <path d={poly(M, N, P)} fill={GRN} fillOpacity={0.4} stroke={GRN} strokeWidth={4 / sc} strokeLinejoin="round" />
          </g>
          <Seg a={M} b={[500, 482.9]} color={C.ink} w={5} dash="14 9" o={hh} />
          <Seg a={P} b={N} color={C.ink} w={6} o={hh * l0} />
          <TexL p={[550, 650]} tex={'\\sqrt3'} size={54} o={hh * l0} />
          <TexL p={[500, 525]} tex={'2'} size={54} o={hh * l0} />
          {a60 > 0 && <path d={`M${C60[0]} ${C60[1]} A110 110 0 0 0 ${C60b[0]} ${C60b[1]}`} fill="none" stroke={C.red} strokeWidth={7} opacity={a60 * (1 - ease(f, c(4, 0.05), 8))} />}
          <Lbl p={[500, 620]} text="60°" size={48} color={C.red} o={a60 * (1 - ease(f, c(4, 0.05), 8))} />
          <TexL p={[1780, 275]} tex={'\\sqrt3'} size={54} o={lift} />
        </Fig>
      </Stage>
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tri4 = [[A, P, N], [B, M, P], [Cc, N, M], [M, N, P]] as Pt[][];
  const cen: Pt[] = [[500, 390], [340, 668], [660, 668], [500, 575]];
  const reg = ease(f, c(1, 0.1), 14);
  const bars = ease(f, c(1, 0.15), 20);
  return (
    <>
      {guessChips(f, 4, 10, 110, 'less', c(2, 0.3))}
      <Eq y={230} start={c(0, 0.45)} size={60} tex={'4\\cdot\\sqrt3=4\\sqrt3'} />
      <Eq y={350} start={c(1, 0.1)} size={48} color="#555" tex={'\\text{half the triangle: }2\\sqrt3\\approx3.46'} />
      <div style={{ position: 'absolute', left: 940, top: 440, width: 346 * bars, height: 58, borderRadius: 14, background: '#8a8fa0' }} />
      <Eq y={540} start={c(1, 0.5)} size={48} color={GRN} tex={'\\text{our shape: }2\\pi-2\\sqrt3\\approx2.82'} />
      <div style={{ position: 'absolute', left: 940, top: 630, width: 282 * ease(f, c(1, 0.55), 20), height: 58, borderRadius: 14, background: GRN }} />
      <Stage>
        <Fig sf={0.05} ss={0.5} mnp={1} region={reg}
          under={tri4.map((t, i) => <Fill key={i} d={poly(...t)} color={i === 3 ? GRN : PUR} o={0.12 * ease(f, c(0, 0.05 + 0.15 * i), 10)} stroke />)}>
          {cen.map((p, i) => <TexL key={i} p={p} tex={'\\sqrt3'} size={50} o={ease(f, c(0, 0.15 + 0.17 * i), 10) * (1 - reg * (i === 3 ? 0 : 0))} />)}
        </Fig>
      </Stage>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sM = ease(f, c(1, 0.15), 14), sN = ease(f, c(2, 0.1), 14), sP = ease(f, c(2, 0.55), 14);
  const cnt3 = f < c(2, 0.1) ? 1 : f < c(2, 0.55) ? 2 : f < c(5, 0.2) ? 3 : f < c(5, 0.45) ? 2 : 1;
  const midO = ease(f, c(1, 0.3), 8);
  const red = pulse(f, c(4, 0.3), c(4, 0.85));
  const half = ease(f, c(3, 0.45), 14) * (1 - ease(f, c(4, 0.05), 10));
  const lift = ease(f, c(5, 0.1), 20);
  const cx = 1390, cy = 700, r = 200;
  const pp = (deg: number): Pt => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
  const tgt: Pt[] = [[1250, 600], [1550, 600]];
  return (
    <>
      <Chip x={920} y={110} start={c(0, 0.3)} color={PUR} size={46}>Whole slices</Chip>
      <Eq y={220} start={c(3, 0.15)} size={56} tex={'3\\cdot\\dfrac{2\\pi}{3}=2\\pi'} />
      <Eq y={365} start={c(3, 0.5)} size={52} tex={'\\dfrac12\\cdot4\\pi=2\\pi'} out={c(4, 0.05)} />
      <Eq y={365} start={c(5, 0.5)} size={56} color={GRN} tex={'2\\pi-2\\sqrt3\\ \\checkmark'} />
      <Chip x={920} y={500} start={c(4, 0.4)} color={C.red} out={c(5, 0.1)} size={44}>counted ×3, want ×1</Chip>
      <Chip x={920} y={720} start={c(6, 0.2)} color={PUR} size={34}>Pick this when equal slices share the same middle</Chip>
      {half > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: half }}>
          {[[180, 120, GRN], [120, 60, PUR], [60, 0, AMB]].map(([a, b, col], i) => (
            <path key={i} d={`M${cx} ${cy} L${pp(a as number).join(' ')} A${r} ${r} 0 0 1 ${pp(b as number).join(' ')} Z`} fill={col as string} fillOpacity={0.35} stroke={col as string} strokeWidth={4} />
          ))}
          <Lbl p={[cx, cy + 50]} text="half a circle, radius 2" size={40} />
        </svg>
      )}
      <Stage>
        <Fig sf={0.04} ss={0.3} mnp={1}
          under={<>
            <path d={poly(M, N, P)} fill="none" stroke="#999" strokeWidth={4} strokeDasharray="10 8" />
            <Fill d={SL_M} color={GRN} o={0.25 * sM} />
            <Fill d={SL_N} color={PUR} o={0.25 * sN} />
            <Fill d={SL_P} color={AMB} o={0.25 * sP} />
          </>}>
          <Lbl p={[500, 585]} text={`×${cnt3}`} size={86} color={red > 0.01 ? C.red : C.ink} o={midO} />
          <Lbl p={[500, 458]} text="×1" size={44} o={sM} />
          <Lbl p={[398, 634]} text="×1" size={44} o={sN} />
          <Lbl p={[602, 634]} text="×1" size={44} o={sP} />
          {red > 0 && <circle cx={500} cy={585} r={70 + 20 * red} fill="none" stroke={C.red} strokeWidth={8} opacity={red} />}
          {lift > 0 && [0, 1].map((i) => {
                        const p = lerp(MID, tgt[i], lift);
            return (
              <g key={i} opacity={i === 0 ? ease(f, c(5, 0.1), 6) : ease(f, c(5, 0.3), 6)} transform={`translate(${p[0]} ${p[1]}) scale(${1 - 0.4 * lift}) translate(${-MID[0]} ${-MID[1]})`}>
                <path d={poly(M, N, P)} fill={C.red} fillOpacity={0.3} stroke={C.red} strokeWidth={4} />
              </g>
            );
          })}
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
  const counts = (m: string, k: string, o: number) => (
    <>
      <Lbl p={[500, 585]} text={m} size={74} color={C.red} o={o} />
      <Lbl p={[500, 458]} text={k} size={44} o={o} />
      <Lbl p={[398, 634]} text={k} size={44} o={o} />
      <Lbl p={[602, 634]} text={k} size={44} o={o} />
    </>
  );
  const o0 = ease(f, c(0, 0.3), 10) * (1 - ease(f, c(1, 0.05), 8));
  const o1 = ease(f, c(1, 0.3), 10) * (1 - ease(f, c(2, 0.05), 8));
  const o2 = ease(f, c(2, 0.3), 10) * (1 - ease(f, c(3, 0.05), 8));
  const mn = ease(f, c(4, 0.15), 14);
  const big = ease(f, c(6, 0.1), 12);
  return (
    <>
      <Trap start={c(0, 0.15)} out={c(1, 0) } letter="D"><div style={{ marginTop: 6 }}>{T('2\\pi-\\sqrt3', 58)}</div><div style={{ fontSize: 38, fontWeight: 600 }}>the middle is still counted twice</div></Trap>
      <Trap start={c(1, 0.15)} out={c(2, 0)} letter="E"><div style={{ marginTop: 6 }}>{T('2\\pi+\\sqrt3', 58)}</div><div style={{ fontSize: 38, fontWeight: 600 }}>the middle is counted four times</div></Trap>
      <Trap start={c(2, 0.15)} out={c(3, 0)} letter="A"><div style={{ marginTop: 6 }}>{T('3\\left(\\dfrac{2\\pi}{3}-\\sqrt3\\right)=2\\pi-3\\sqrt3', 50)}</div><div style={{ fontSize: 38, fontWeight: 600 }}>just the three caps: the middle is missing</div></Trap>
      <Trap start={c(3, 0.1)} out={c(4, 0)} letter="B">
        <div style={{ marginTop: 6, fontSize: 48, fontWeight: 700, opacity: ease(f, c(3, 0.0), 10) }}>{T('\\text{slice}=\\dfrac16\\pi r^2,\\ \\text{triangle}=\\dfrac{\\sqrt3}{4}\\,\\text{side}^2', 48)}</div>
        <div style={{ marginTop: 6, opacity: ease(f, c(3, 0.2), 10) }}>{T('\\dfrac16\\pi\\cdot{\\color{#ef4343}\\boxed{2}}=\\dfrac{\\pi}{3}\\ \\text{✗}', 50)}</div>
        <div style={{ marginTop: 6, opacity: ease(f, c(3, 0.4), 10) }}>{T('\\dfrac{\\sqrt3}{4}\\cdot{\\color{#ef4343}\\boxed{2}}=\\dfrac{\\sqrt3}{2}\\ \\text{✗}', 50)}</div>
        <div style={{ marginTop: 6, opacity: ease(f, c(3, 0.65), 10) }}>{T('3\\cdot\\dfrac{\\pi}{3}-2\\cdot\\dfrac{\\sqrt3}{2}=\\pi-\\sqrt3', 50)}</div>
      </Trap>
      <Eq y={150} start={c(4, 0.2)} size={64} color={GRN} tex={'\\sqrt3\\approx1.73'} />
      <Chip x={920} y={250} start={c(4, 0.3)} color={GRN} size={40}>the region contains the middle triangle</Chip>
      <StrikeChip x={920} y={340} start={c(5, 0.15)} strike={c(5, 0.55)} size={58}>A ≈ 1.09 {'<'} 1.73</StrikeChip>
      <StrikeChip x={920} y={470} start={c(5, 0.3)} strike={c(5, 0.7)} size={58}>B ≈ 1.41 {'<'} 1.73</StrikeChip>
      <Eq y={610} start={c(6, 0.2)} size={52} tex={'\\text{whole triangle}=4\\sqrt3\\approx6.93'} x={920} out={undefined} />
      <StrikeChip x={920} y={720} start={c(6, 0.4)} strike={c(6, 0.8)} size={58}>E ≈ 8.02 {'>'} 6.93</StrikeChip>
      <Stage>
        <Fig sf={0.05} ss={0.5} region={1} mnp={f >= c(4, 0) ? 1 : 0}
          under={<Fill d={poly(M, N, P)} o={0.35 * mn} stroke />}>
          {counts('×2', '×1', o0)}
          {counts('×4', '×1', o1)}
          {counts('×0', '×1', o2)}
          {big > 0 && <path d={TRI} fill="none" stroke={C.red} strokeWidth={6 + 8 * big} opacity={0.5 * big} strokeLinejoin="round" />}
        </Fig>
      </Stage>
    </>
  );
};

// ---------- variant: three full circles of radius 6, 36 px per unit ----------
const V1: Pt = [396, 533], V2: Pt = [612, 533], V3: Pt = [504, 345.9], VR = 216;
const VREG = 'M396 533 A216 216 0 0 0 612 533 A216 216 0 0 0 504 345.9 A216 216 0 0 0 396 533 Z';
const VS1 = 'M396 533 L612 533 A216 216 0 0 0 504 345.9 Z';
const VS2 = 'M612 533 L504 345.9 A216 216 0 0 0 396 533 Z';
const VS3 = 'M504 345.9 L396 533 A216 216 0 0 0 612 533 Z';
const VFig: React.FC<{ circ?: number; region?: number; glow?: number; children?: React.ReactNode; under?: React.ReactNode }> = ({ circ = 1, region = 0, glow = 0, children, under }) => (
  <>
    {([[V1, GRN], [V2, PUR], [V3, AMB]] as [Pt, string][]).map(([p, col], i) => (
      <circle key={i} cx={p[0]} cy={p[1]} r={VR} fill={col} fillOpacity={0.06 * circ} stroke={col} strokeWidth={4} strokeOpacity={circ} />
    ))}
    {region > 0 && <path d={VREG} fill={GRN} fillOpacity={0.35 * region} stroke={GRN} strokeWidth={4 + 12 * glow} strokeOpacity={region} strokeLinejoin="round" />}
    {under}
    {children}
  </>
);
const VQ = 'Three circles each have radius 6. Each circle passes through the centers of the other two. What is the area of the region inside all three circles?';

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const circ = ease(f, 4, 24);
  const dots = ease(f, c(1, 0.1), 8);
  return (
    <>
      <Card y={130} start={4} size={46} border={PUR}><b>Your turn!</b> {VQ}</Card>
      <Stage>
        <VFig circ={circ} region={ease(f, c(2, 0.15), 14)} glow={pulse(f, c(2, 0.3), c(2, 0.9))}>
          <Seg a={V1} b={[V1[0] - VR, V1[1]]} color={C.ink} w={6} o={ease(f, c(0, 0.5), 10)} />
          <Lbl p={[V1[0] - 108, V1[1] - 36]} text="6" size={52} o={ease(f, c(0, 0.6), 10)} />
          {[V1, V2, V3].map((p, i) => (
            <g key={i}><Dot p={p} o={dots} r={12} /><Ring p={p} t={(f - c(1, 0.15 + 0.2 * i)) / 24} color={C.ink} /></g>
          ))}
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
      <Countdown scene={scene} seconds={5} x={1390} y={598} tick={TICK} />
      <Stage>
        <VFig region={1}>
          {[V1, V2, V3].map((p, i) => <Dot key={i} p={p} r={12} />)}
        </VFig>
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const j = ease(f, c(0, 0.1), 16);
  const lab = ease(f, c(0, 0.4), 10);
  const s1 = ease(f, c(1, 0.45), 12), s2 = ease(f, c(1, 0.62), 12), s3 = ease(f, c(1, 0.8), 12);
  const hh = ease(f, c(2, 0.15), 14);
  const fin = ease(f, c(3, 0.92), 8);
  const mid: Pt = [504, 533];
  const mark = (v: Pt, a: Pt, b: Pt) => {
    const u = (p: Pt): Pt => { const d = [p[0] - v[0], p[1] - v[1]]; const l = Math.hypot(d[0], d[1]); return [v[0] + (d[0] / l) * 56, v[1] + (d[1] / l) * 56]; };
    const p = u(a), q = u(b);
    const cr = (a[0] - v[0]) * (b[1] - v[1]) - (a[1] - v[1]) * (b[0] - v[0]);
    return <path d={`M${p[0]} ${p[1]} A56 56 0 0 ${cr > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={C.red} strokeWidth={7} opacity={lab} />;
  };
  return (
    <>
      <Eq y={130} start={c(0, 0.5)} size={52} tex={'\\text{sides }6,\\ \\text{angles }60^\\circ'} />
      <Eq y={250} start={c(1, 0.15)} size={52} tex={'\\dfrac16\\cdot36\\pi=6\\pi'} />
      <Eq y={380} start={c(1, 0.5)} size={52} tex={'3\\cdot6\\pi=18\\pi'} />
      <Eq y={500} start={c(2, 0.3)} size={50} tex={'\\sqrt{6^2-3^2}=\\sqrt{27}=3\\sqrt3'} />
      <Eq y={620} start={c(2, 0.65)} size={50} tex={'\\dfrac12\\cdot6\\cdot3\\sqrt3=9\\sqrt3'} />
      <Eq y={760} start={c(3, 0.5)} size={52} color={GRN} tex={'18\\pi-2\\cdot9\\sqrt3=18\\pi-18\\sqrt3'} />
      <Chime start={c(3, 0.92)} />
      <div style={{ position: 'absolute', left: 1750, top: 620, width: 100, height: 100, borderRadius: 50, background: GRN, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fin, transform: `scale(${0.6 + 0.4 * fin})` }}>✓</div>
      <Stage>
        <VFig region={1}
          under={<>
            <Fill d={VS1} color={GRN} o={0.3 * s1} /><Fill d={VS2} color={PUR} o={0.3 * s2} /><Fill d={VS3} color={AMB} o={0.3 * s3} />
          </>}>
          <Seg a={V1} b={lerp(V1, V2, j)} color={C.ink} w={7} o={j > 0 ? 1 : 0} />
          <Seg a={V2} b={lerp(V2, V3, j)} color={C.ink} w={7} o={j > 0 ? 1 : 0} />
          <Seg a={V3} b={lerp(V3, V1, j)} color={C.ink} w={7} o={j > 0 ? 1 : 0} />
          <Seg a={V3} b={lerp(V3, mid, hh)} color={C.ink} w={5} dash="12 8" o={hh > 0 ? 1 : 0} />
          {[V1, V2, V3].map((p, i) => <Dot key={i} p={p} r={11} />)}
          <Lbl p={[504, 590]} text="6" o={lab} size={52} />
          <Lbl p={[408, 420]} text="6" o={lab} size={52} />
          <Lbl p={[608, 410]} text="6" o={lab} size={52} />
          {mark(V1, V2, V3)}{mark(V2, V3, V1)}{mark(V3, V1, V2)}
          <Lbl p={[504, 296]} text="60°" size={48} color={C.red} o={lab} />
          <Seg a={[504, 500]} b={[395, 500]} color={C.ink} w={3} o={hh} /><TexL p={[320, 505]} tex={'3\\sqrt3'} size={56} o={hh} />
        </VFig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sh = ease(f, c(0, 0.2), 10);
  const sl = ease(f, c(0, 0.6), 14);
  return (
    <>
      <Card y={130} start={c(0, 0.15)} border={GRN} size={46}><b>1.</b> Find the points the arcs share</Card>
      <Card y={290} start={c(0, 0.55)} border={PUR} size={46}><b>2.</b> Slices and triangles</Card>
      <Chip x={920} y={490} start={c(1, 0.3)} color={C.red} size={54}>counted ×3 → take away ×2</Chip>
      <Stage>
        <Fig sf={0.04} ss={0.3} region={1} mnp={1}
          under={<>
            <Fill d={SL_M} color={GRN} o={0.18 * sl} /><Fill d={SL_N} color={PUR} o={0.18 * sl} /><Fill d={SL_P} color={AMB} o={0.18 * sl} />
            <Fill d={poly(M, N, P)} color="#888" o={0.2 * sl} />
          </>}>
          <Dot p={M} o={sh} r={14} color={C.red} /><Dot p={N} o={sh} r={14} color={C.red} /><Dot p={P} o={sh} r={14} color={C.red} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-centers': Centers,
  'sol1-region': Region,
  'sol1-area': Area,
  'sol1-guess': Guess,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "More Than / Half?" + the big figure: three semicircles, solid green shared region, white "?". No M/N/P, centers, choices or areas.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span style={{ color: C.red }}>Half?</span>]}>
    <svg viewBox="140 160 720 660" style={{ width: '100%', height: '100%' }}>
      <Fig sf={0.2} sw={7} abc={0} region={0}>
        <path d={REG} fill={GRN} fillOpacity={0.95} stroke="#0a9a68" strokeWidth={6} strokeLinejoin="round" />
        <path d={TRI} fill="none" stroke="#333" strokeWidth={11} strokeLinejoin="round" />
        <text x={500} y={600} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={190} textAnchor="middle" dominantBaseline="central">?</text>
      </Fig>
    </svg>
  </ThumbFrame>
);

export type { Scene };
