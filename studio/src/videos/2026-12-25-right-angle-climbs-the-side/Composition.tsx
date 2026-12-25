import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-right-angle-climbs-the-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // big corner ABE
const ORG = '#f59e0b'; // small corner ECF
const GRN = '#0cc281'; // triangle AEF
const GRY = '#5b7a99'; // third corner ADF
const BLU = '#0ea5e9'; // the equal angles
const OK = C.green;
const RED = C.red;

// ---------- geometry (screen px, y down; see brief.md and verify.py) ----------
type G = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt };
const r3 = Math.sqrt(3);
const mk = (k: number, s: number, e: number, fx: number): G => ({
  A: [180, 780], B: [180 + k * s, 780], C: [180 + k * s, 780 - k * s], D: [180, 780 - k * s], E: [180 + k * s, 780 - k * e], F: [180 + k * fx, 780 - k * s],
});
const G6 = mk(100, 6, 6 - 2 * r3, 8 - 2 * r3);
const G8 = mk(75, 8, 4, 6);

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const path = (...P: Pt[]) => `M ${P.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`;

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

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

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 44, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number; w?: number }> = ({ v, a, b, r, color, o, w = 9 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Right-angle square at corner v between directions to a and b. */
const RA: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; o: number; color?: string; w?: number }> = ({ v, a, b, s = 30, o, color = C.ink, w = 7 }) => {
  if (o <= 0) return null;
  const u = mul(unit(sub(a, v)), s), t = mul(unit(sub(b, v)), s);
  const p = add(v, u), q = add(add(v, u), t), r = add(v, t);
  return <path d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]} L ${r[0]} ${r[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" opacity={o} />;
};

const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={26 + 36 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;

const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

// ---------- the square figure ----------
type FP = Partial<{
  g: G; k: number; names: number; tl: number; tri: number; cB: number; cC: number; cD: number; slide: number;
  rb: number; rc: number; rd: number; re: number; a30: number; six: number; sixT: string;
  arcA: number; arcE1: number; arcE2: number; eq: number; ang: number;
  len: Partial<Record<'be' | 'ec' | 'cf' | 'df', number>>; lt: Partial<Record<'be' | 'ec' | 'cf' | 'df', string>>;
  hl: Partial<Record<'ab' | 'ec' | 'be' | 'cf' | 'df' | 'ae' | 'ef' | 'af', number>>; q: number; redSix: number;
}>;
const LT = { be: '6-2\\sqrt3', ec: '2\\sqrt3', cf: '2\\sqrt3-2', df: '8-2\\sqrt3' };

const Fig: React.FC<FP> = ({
  g = G6, k = 1, names = 1, tl = 1, tri = 0, cB = 0, cC = 0, cD = 0, slide = 0, rb = 1, rc = 1, rd = 1, re = 1, a30 = 1, six = 0, sixT = '6',
  arcA = 0, arcE1 = 0, arcE2 = 0, eq = 0, ang = 0, len = {}, lt = {}, hl = {}, q = 0, redSix = 0,
}) => {
  const { A, B, C: Cc, D, E, F } = g;
  const sw = 8 * k;
  const ls = Math.round(48 * Math.max(k, 1));
  const L = { ...LT, ...lt };
  const sl = (dx: number, dy: number) => `translate(${dx * slide} ${dy * slide})`;
  const fo = 1 - 0.85 * slide;
  const hlc = { ab: PUR, be: PUR, ae: PUR, ec: ORG, cf: ORG, ef: ORG, df: GRY, af: GRN };
  const P: Record<string, [Pt, Pt]> = { ab: [A, B], ec: [E, Cc], be: [B, E], cf: [Cc, F], df: [F, D], ae: [A, E], ef: [E, F], af: [A, F] };
  const mc = mid(E, mid(A, F));
  return (
    <g>
      <g transform={sl(0, 70)} opacity={fo}><path d={path(A, B, E)} fill={PUR} opacity={0.2 * cB} /></g>
      <g transform={sl(70, 0)} opacity={fo}><path d={path(E, Cc, F)} fill={ORG} opacity={0.28 * cC} /></g>
      <g transform={sl(-70, 0)} opacity={fo}><path d={path(A, F, D)} fill={GRY} opacity={0.2 * cD} /></g>
      <path d={path(A, E, F)} fill={GRN} opacity={0.22 * tri} />
      <path d={path(A, B, Cc, D)} fill="none" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
      {tl > 0 && <path d={path(A, E, F)} fill="none" stroke={GRN} strokeWidth={sw + 1} strokeLinejoin="round" opacity={tl} />}
      {(Object.keys(hl) as (keyof typeof P)[]).map((n) => <Seg key={n} a={P[n][0]} b={P[n][1]} color={hlc[n as keyof typeof hlc]} w={sw * 1.9} o={hl[n as keyof typeof hl] ?? 0} />)}
      <RA v={B} a={A} b={Cc} o={rb} s={30 * k} w={7 * k} />
      <RA v={Cc} a={B} b={D} o={rc} s={30 * k} w={7 * k} />
      <RA v={D} a={Cc} b={A} o={rd} s={30 * k} w={7 * k} />
      <RA v={E} a={A} b={F} o={re} s={34 * k} w={7 * k} color={GRN} />
      <Arc v={A} a={E} b={F} r={190 * k} color={GRN} o={a30} w={9 * k} />
      <Lbl p={add(A, mul(unit(add(unit(sub(E, A)), unit(sub(F, A)))), 255 * k))} text="30°" color={GRN} size={ls} o={a30 > 0 && k > 0.75 ? a30 : 0} />
      <Arc v={A} a={B} b={E} r={130 * k} color={eq > 0 ? BLU : PUR} o={arcA} />
      <Arc v={E} a={B} b={A} r={110} color={PUR} o={arcE1} />
      <Arc v={E} a={Cc} b={F} r={120} color={eq > 0 ? BLU : ORG} o={arcE2} />
      <Lbl p={add(F, mul(unit(sub(mc, F)), 110))} text="60°" color={GRN} size={48} o={ang} />
      <Lbl p={add(E, mul(unit(sub(mc, E)), 100))} text="90°" color={GRN} size={48} o={ang} />
      {six > 0 && <Lbl p={[(A[0] + B[0]) / 2, A[1] - 38 * k]} text={sixT} color={PUR} size={ls} o={six} />}
      {redSix > 0 && (
        <g opacity={redSix}>
          <Lbl p={add(mid(A, E), [0, 44])} text="6" color={RED} size={ls} />
          <Seg a={add(mid(A, E), [-26, 70])} b={add(mid(A, E), [26, 18])} color={RED} w={9} />
        </g>
      )}
      {q > 0 && (
        <>
          <Lbl p={add(mid(A, E), [-10, -50])} text="?" color={PUR} size={64} o={q} />
          <Lbl p={add(mid(E, F), [40, 0])} text="?" color={ORG} size={64} o={q} />
          <Lbl p={add(mid(A, F), [-44, -10])} text="?" color={GRN} size={64} o={q} />
        </>
      )}
      {names > 0 && (
        <g opacity={names}>
          <Lbl p={[A[0] - 34, A[1] + 30]} text="A" size={ls} />
          <Lbl p={[B[0] + 34, B[1] + 30]} text="B" size={ls} />
          <Lbl p={[Cc[0] + 34, Cc[1] - 30]} text="C" size={ls} />
          <Lbl p={[D[0] - 34, D[1] - 30]} text="D" size={ls} />
          <Lbl p={[E[0] + 36, E[1]]} text="E" size={ls} />
          <Lbl p={[F[0], F[1] - 40]} text="F" size={ls} />
        </g>
      )}
      <TexL p={[E[0] + 130, (B[1] + E[1]) / 2]} tex={L.be} color={PUR} o={len.be ?? 0} />
      <TexL p={[E[0] + 130, (E[1] + Cc[1]) / 2]} tex={L.ec} color={ORG} o={len.ec ?? 0} />
      <TexL p={[Cc[0] - 10, 92]} tex={L.cf} color={ORG} o={len.cf ?? 0} />
      <TexL p={[(F[0] + D[0]) / 2, 140]} tex={L.df} color={GRY} o={len.df ?? 0} />
    </g>
  );
};

// ---------- panel pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1040, size = 52, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 1040, y, w = 820, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const StrikeChip: React.FC<{ x: number; y: number; start: number; strike: number; children: React.ReactNode; size?: number }> = ({ x, y, start, strike, children, size = 110 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${RED}`, background: C.card, color: RED, borderRadius: 28, padding: '6px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s }}>
      {children}
      <div style={{ position: 'absolute', left: -10, top: '50%', height: 10, width: `calc(${p * 100}% + 20px)`, marginTop: -5, background: RED, borderRadius: 5, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.92, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const CHT = ['6\\sqrt3', '14\\sqrt3-12', '8\\sqrt3', '18', '28\\sqrt3-24'];
/** The five choices: `cols` columns, `hi` = highlighted index (green). */
const Choices5: React.FC<{ x: number; y: number; start: number; hi?: number; hs?: number; cols?: number; colX?: number[]; size?: number; pitchX?: number; pitchY?: number }> = ({ x, y, start, hi, hs = 0, cols = 2, colX, size = 48, pitchX = 440, pitchY = 84 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <>
      {CHT.map((t, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (colX ? colX[i % cols] : (i % cols) * pitchX), top: y + Math.floor(i / cols) * pitchY, ...fadeUp(f, start + i * 4, 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} color={on > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </>
  );
};

/** "big = √3 × small" table (same place in sol1-ratio and sol1-lengths). */
const Table: React.FC<{ s0: number; s1: number; s2: number; s3: number; out?: number; lean?: boolean }> = ({ s0, s1, s2, s3, out, lean }) => (
  <>
    <Card y={108} start={s0} size={38} border={PUR} w={640} out={out}>big corner = √3 × small corner</Card>
    {!lean && <Eq y={212} start={s1} size={48} tex={'AE=\\sqrt3\\cdot EF'} out={out} />}
    <Eq y={lean ? 212 : 272} start={s2} size={48} tex={'AB=\\sqrt3\\cdot EC'} out={out} />
    <Eq y={lean ? 285 : 332} start={s3} size={48} tex={'BE=\\sqrt3\\cdot CF'} out={out} />
  </>
);

const Q_TXT = (
  <>
    Square ABCD has side length 6. Point E is on side BC and point F is on side CD, so that ∠AEF = 90° and ∠EAF = 30°. What is the area of triangle AEF?
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = pulse(f, c(1, 0.25), c(1, 0.7));
  return (
    <>
      <StrikeChip x={1120} y={260} start={c(0, 0.15)} strike={c(0, 0.6)}>6√3 ?</StrikeChip>
      <div style={{ position: 'absolute', left: 1180, top: 420, fontSize: 80, fontWeight: 900, color: RED, ...fadeUp(f, c(0, 0.75)) }}>wrong</div>
      <Stage>
        <Fig six={1} tri={0.5} hl={{ ae: pl }} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const E = G6.E, F = G6.F;
  return (
    <>
      <Card y={110} start={4} size={42}>
        Square ABCD has <Mark on={c(0, 0.25)}>side length 6</Mark>. Point E is on side BC and point F is on side CD, so that <Mark on={c(1, 0.1)}>∠AEF = 90°</Mark> and <Mark on={c(1, 0.5)}>∠EAF = 30°</Mark>.{' '}
        <Mark on={c(2, 0.2)}>What is the area of triangle AEF?</Mark>
      </Card>
      <Choices5 x={1040} y={450} start={6} size={48} pitchY={95} />
      <Stage>
        <Fig re={ease(f, c(1, 0.1))} a30={ease(f, c(1, 0.5))} tl={1} tri={ease(f, c(2, 0.2))} six={ease(f, c(0, 0.3))} names={1} />
        <Ring p={E} t={lin(f, c(0, 0.6), c(0, 0.6) + 22)} color={PUR} />
        <Ring p={F} t={lin(f, c(0, 0.75), c(0, 0.75) + 22)} color={PUR} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={1040} y={200} start={c(1, 0.1)} color={PUR}>known: side = 6</Chip>
      <Chip x={1040} y={310} start={c(1, 0.5)} color={GRN}>want: area of AEF</Chip>
      <Stage>
        <Fig six={1} tri={ease(f, c(0, 0.1)) * 0.6} q={ease(f, c(1, 0.6))} />
        <Ring p={G6.E} t={lin(f, c(0, 0.5), c(0, 0.5) + 24)} color={GRN} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Card x={1000} y={110} w={560} start={4} size={42} border={PUR}>Area of triangle AEF?</Card>
    <Countdown scene={scene} seconds={5} x={1250} y={500} tick={TICK} />
    <Choices5 x={1560} y={320} start={8} cols={1} size={48} pitchY={84} />
    <Stage>
      <Fig six={1} tri={0.5} />
    </Stage>
  </>
);

const Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const triO = ease(f, c(4, 0.15), 12);
  const bigS: Pt[] = [[1050, 810], [1350, 810], [1350, 683]];
  const smS: Pt[] = [[1530, 810], [1703, 810], [1703, 737]];
  return (
    <>
      <Card y={112} start={c(0, 0.3)} size={42} border={PUR}>two corners, each with a right angle</Card>
      <Eq y={225} start={c(1, 0.4)} out={c(4, 0)} size={50} tex={'\\angle AEB+90^\\circ+\\angle FEC=180^\\circ'} />
      <Eq y={305} start={c(2, 0.12)} out={c(4, 0)} size={50} tex={'\\angle AEB+\\angle FEC=90^\\circ'} />
      <Eq y={385} start={c(2, 0.6)} out={c(4, 0)} size={50} tex={'\\angle AEB+\\angle BAE=90^\\circ'} />
      <Eq y={480} start={c(3, 0.35)} size={56} color={BLU} tex={'\\angle BAE=\\angle FEC'} />
      <Eq y={560} start={c(4, 0.5)} size={56} color={C.ink} tex={'\\triangle ABE\\sim\\triangle ECF'} />
      <Stage>
        <Fig
          cB={ease(f, c(0, 0.2))} cC={ease(f, c(0, 0.3))} tl={0.5} a30={0} names={1}
          arcE1={ease(f, c(1, 0.3)) * (1 - ease(f, c(4, 0.1)))} arcE2={ease(f, c(1, 0.45))}
          arcA={ease(f, c(2, 0.55))} eq={ease(f, c(3, 0.2))}
        />
        <Ring p={G6.B} t={lin(f, c(0, 0.2), c(0, 0.2) + 20)} color={PUR} />
        <Ring p={G6.C} t={lin(f, c(0, 0.3), c(0, 0.3) + 20)} color={ORG} />
        <Ring p={G6.E} t={lin(f, c(3, 0.6), c(3, 0.6) + 22)} color={BLU} />
        <g opacity={triO}>
          <path d={path(...bigS)} fill={PUR} fillOpacity={0.2} stroke={PUR} strokeWidth={7} strokeLinejoin="round" />
          <path d={path(...smS)} fill={ORG} fillOpacity={0.28} stroke={ORG} strokeWidth={7} strokeLinejoin="round" />
          <RA v={bigS[1]} a={bigS[0]} b={bigS[2]} s={22} o={1} w={6} />
          <RA v={smS[1]} a={smS[0]} b={smS[2]} s={22} o={1} w={6} />
          <Arc v={bigS[0]} a={bigS[1]} b={bigS[2]} r={80} color={BLU} o={1} w={8} />
          <Arc v={smS[0]} a={smS[1]} b={smS[2]} r={60} color={BLU} o={1} w={8} />
        </g>
      </Stage>
    </>
  );
};

const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const eqO = ease(f, c(1, 0.1), 12) * (1 - ease(f, c(3, 0), 10));
  const T0: Pt = [1340, 300], BL: Pt = [1190, 560], BR: Pt = [1490, 560], M: Pt = [1340, 560];
  return (
    <>
      <Eq y={660} start={c(1, 0.7)} out={c(3, 0)} size={52} tex={'2^2-1^2=3'} />
      <Eq y={745} start={c(2, 0.3)} out={c(3, 0)} size={56} color={GRN} tex={'AE=\\sqrt3\\cdot EF'} />
      <Chip x={1040} y={250} start={c(3, 0.15)} out={c(4, 0)} color={PUR} size={42}>AE: longest side of ABE</Chip>
      <Chip x={1040} y={340} start={c(3, 0.5)} out={c(4, 0)} color={ORG} size={42}>EF: longest side of ECF</Chip>
      <Table s0={c(4, 0.05)} s1={c(4, 0.15)} s2={c(4, 0.45)} s3={c(4, 0.75)} />
      <Stage>
        <Fig tri={0.5} ang={ease(f, c(0, 0.15))} six={1} hl={{ ae: pulse(f, c(3, 0.1), c(4, 0.1)), ef: pulse(f, c(3, 0.45), c(4, 0.1)) }} />
        <g opacity={eqO}>
          <path d={path(BL, M, T0)} fill={GRN} opacity={0.25} />
          <path d={path(BL, BR, T0)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <Seg a={T0} b={M} color={C.ink} w={6} dash="12 9" />
          <TexL p={[1465, 410]} tex="2" /> <TexL p={[1265, 610]} tex="1" /> <TexL p={[1396, 518]} tex={'\\sqrt3'} size={48} />
          <Lbl p={[1262, 520]} text="60°" color={GRN} size={48} />
        </g>
      </Stage>
    </>
  );
};

const Lengths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sp = (i: number, t = 0.1) => ease(f, c(i, t), 14);
  return (
    <>
      <Table s0={0} s1={0} s2={0} s3={0} lean />
      <Eq x={1090} y={375} start={c(0, 0.3)} out={c(1, 0.1)} size={52} color={ORG} tex={'EC=\\dfrac{6}{\\sqrt3}'} />
      <Eq x={1090} y={375} start={c(1, 0.1)} size={52} color={ORG} tex={'EC=\\dfrac{6}{\\sqrt3}=\\dfrac{6\\sqrt3}{3}=2\\sqrt3'} />
      <Eq x={1090} y={540} start={c(2, 0.3)} size={52} color={PUR} tex={'BE=6-2\\sqrt3'} />
      <Eq x={1090} y={630} start={c(3, 0.3)} out={c(4, 0.1)} size={52} color={ORG} tex={'CF=\\dfrac{6-2\\sqrt3}{\\sqrt3}'} />
      <Eq x={1090} y={630} start={c(4, 0.1)} out={c(5, 0.1)} size={52} color={ORG} tex={'\\dfrac{6}{\\sqrt3}=2\\sqrt3,\\quad\\dfrac{2\\sqrt3}{\\sqrt3}=2'} />
      <Eq x={1090} y={630} start={c(5, 0.1)} size={52} color={ORG} tex={'CF=2\\sqrt3-2'} />
      <Eq x={1070} y={765} start={c(6, 0.3)} size={48} color={GRY} tex={'DF=6-(2\\sqrt3-2)=8-2\\sqrt3'} />
      <Stage>
        <Fig
          tri={0.3} six={1} a30={0.5} arcA={1} arcE2={1} eq={1}
          len={{ ec: sp(1, 0.4), be: sp(2, 0.4), cf: sp(5, 0.4), df: sp(6, 0.4) }}
          hl={{ ab: pulse(f, c(0, 0.1), c(0, 0.6)), ec: pulse(f, c(0, 0.1), c(0, 0.6)), be: pulse(f, c(3, 0.1), c(3, 0.6)), cf: pulse(f, c(3, 0.1), c(3, 0.6)) }}
        />
      </Stage>
    </>
  );
};

const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const LN = { be: 1, ec: 1, cf: 1, df: 1 };
  return (
    <>
      <Eq y={105} start={c(0, 0.2)} size={48} color={PUR} tex={'\\dfrac{6\\cdot(6-2\\sqrt3)}{2}=18-6\\sqrt3'} />
      <Eq y={262} start={c(1, 0.1)} size={48} color={ORG} tex={'\\dfrac{EC\\cdot CF}{2}'} />
      <Eq y={392} start={c(1, 0.55)} size={48} color={ORG} tex={'\\dfrac{EC}{2}=\\dfrac{2\\sqrt3}{2}=\\sqrt3'} />
      <Eq y={530} start={c(2, 0.25)} size={48} color={ORG} tex={'\\sqrt3(2\\sqrt3-2)=6-2\\sqrt3'} />
      <Eq y={620} x={1090} start={c(3, 0.2)} size={48} color={GRY} tex={'\\dfrac{6\\cdot(8-2\\sqrt3)}{2}=24-6\\sqrt3'} />
      <Stage>
        <Fig tri={0.3} six={1} a30={0.5} len={LN} cB={ease(f, c(0, 0.1))} cC={ease(f, c(1, 0.1))} cD={ease(f, c(3, 0.1))} />
      </Stage>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const LN = { be: 1, ec: 1, cf: 1, df: 1 };
  return (
    <>
      <Eq y={120} start={c(0, 0.15)} size={52} tex={'18+6+24=48'} />
      <Eq y={200} start={c(0, 0.45)} size={52} tex={'6\\sqrt3+2\\sqrt3+6\\sqrt3=14\\sqrt3'} />
      <Eq y={290} start={c(0, 0.75)} size={56} color={PUR} tex={'\\text{corners}=48-14\\sqrt3'} />
      <Eq y={385} start={c(1, 0.2)} size={52} tex={'36-(48-14\\sqrt3)'} />
      <Eq y={455} start={c(1, 0.5)} size={52} tex={'=36-48+14\\sqrt3'} />
      <Eq y={545} start={c(2, 0.3)} size={64} color={OK} tex={'14\\sqrt3-12'} />
      <Eq y={557} x={1450} start={c(2, 0.9)} size={48} color={C.muted} tex={'\\approx12.25'} />
      <Choices5 x={1050} y={665} start={0} hi={1} hs={c(2, 0.4)} cols={3} colX={[0, 250, 620]} size={48} pitchY={90} />
      <Chime start={Math.max(0, c(2, 1))} />
      <Stage>
        <Fig tri={0.5} six={1} a30={0.5} len={LN} cB={1} cC={1} cD={1} slide={ease(f, c(1, 0.05), 40)} />
      </Stage>
    </>
  );
};

const Plan2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq y={170} start={c(1, 0.25)} size={56} tex={'\\text{area}=\\dfrac12\\cdot AE\\cdot EF'} />
      <Eq y={330} start={c(2, 0.1)} size={56} color={GRN} tex={'EF=\\dfrac{AE}{\\sqrt3}'} />
      <Eq y={490} start={c(2, 0.55)} size={56} tex={'\\text{area}=\\dfrac{AE^2}{2\\sqrt3}'} />
      <Stage>
        <Fig tri={ease(f, c(0, 0.2)) * 0.8} six={1} hl={{ ae: pulse(f, c(1, 0.3), c(1, 0.7)), ef: pulse(f, c(1, 0.3), c(1, 0.7)) }} />
      </Stage>
    </>
  );
};

const Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const o1 = (a: number) => 1 - ease(f, a, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 1040, top: 95, opacity: ease(f, 4, 12), outline: `${6 * pulse(f, c(0, 0.2), c(0, 0.8))}px solid ${PUR}`, borderRadius: 10 }}>
        <Tex tex={'\\text{area}=\\dfrac{AE^2}{2\\sqrt3}'} size={52} />
      </div>
      <Eq y={270} start={c(1, 0.1)} out={c(4, 0)} size={52} color={PUR} tex={'AE^2=6^2+BE^2'} />
      <Eq y={350} start={c(1, 0.5)} out={c(4, 0)} size={52} color={PUR} tex={'BE=6-2\\sqrt3'} />
      <Chip x={1480} y={356} start={c(1, 0.7)} out={c(4, 0)} color={ORG} size={36}>from Solution 1</Chip>
      <Eq y={425} start={c(2, 0.2)} out={c(4, 0)} size={48} tex={'(6-2\\sqrt3)^2=36-24\\sqrt3+12'} />
      <Eq y={510} start={c(2, 0.6)} out={c(4, 0)} size={48} color={C.muted} tex={'2\\cdot6\\cdot2\\sqrt3=24\\sqrt3'} />
      <Eq y={510} x={1520} start={c(2, 0.8)} out={c(4, 0)} size={48} color={C.muted} tex={'(2\\sqrt3)^2=12'} />
      <Eq y={590} x={1090} start={c(3, 0.15)} out={c(4, 0)} size={52} tex={'36+36+12=84'} />
      <Eq y={670} x={1090} start={c(3, 0.5)} out={c(4, 0)} size={56} color={PUR} tex={'AE^2=84-24\\sqrt3'} />
      <Eq y={255} start={c(4, 0.1)} size={48} tex={'\\dfrac{84}{2\\sqrt3}=\\dfrac{42}{\\sqrt3}=\\dfrac{42\\sqrt3}{3}=14\\sqrt3'} />
      <Eq y={410} start={c(5, 0.1)} size={48} tex={'\\dfrac{24\\sqrt3}{2\\sqrt3}=12'} />
      <Eq y={580} start={c(5, 0.55)} size={56} color={OK} tex={'\\text{area}=14\\sqrt3-12'} />
      <Chip x={1620} y={590} start={c(5, 0.8)} color={OK}>✓ B</Chip>
      <Card y={675} start={c(6, 0.3)} size={42} border={PUR}>When to pick it: you know how the two legs compare</Card>
      <Chime start={Math.max(0, c(5, 1))} />
      <Stage>
        <Fig tri={0.5} six={1} a30={0.5} cB={ease(f, c(0, 0.1)) * o1(c(6, 0))} len={{ be: ease(f, c(1, 0.6)) * o1(c(4, 0)) }} hl={{ ae: pulse(f, c(0, 0.2), c(0, 0.8)) }} />
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G6;
  const ang = Math.atan2(g.B[1] - g.E[1], g.E[0] - g.A[0]); // direction of AE (up-right) above horizontal
  const end: Pt = [g.A[0] + 600 * Math.cos(ang), g.A[1] - 600 * Math.sin(ang)];
  const sw = ease(f, c(1, 0.35), 24);
  const th = ang * sw;
  const tip: Pt = [g.A[0] + 600 * Math.cos(th), g.A[1] - 600 * Math.sin(th)];
  return (
    <>
      <Eq y={95} start={c(0, 0.2)} size={48} color={RED} tex={'\\mathbf A:\\ \\dfrac{36}{2\\sqrt3}=6\\sqrt3'} />
      <Card y={225} start={c(1, 0.5)} size={40} border={RED} w={700}>AE is slanted: longer than 6</Card>
      <Eq y={345} start={c(2, 0.2)} size={48} color={RED} tex={'\\mathbf C:\\ \\dfrac{36+12}{2\\sqrt3}=8\\sqrt3'} />
      <Eq y={480} start={c(3, 0.15)} size={48} color={RED} tex={'\\mathbf D:\\ 36\\div2=18'} />
      <Eq y={555} start={c(3, 0.6)} size={48} color={C.ink} tex={'48-14\\sqrt3\\approx23.75>18'} />
      <Eq y={635} start={c(4, 0.15)} size={48} color={RED} tex={'\\mathbf E:\\ 28\\sqrt3-24'} />
      <Card y={715} start={c(4, 0.55)} size={40} border={RED} w={820}>forgot the ½: half of it is 14√3 − 12</Card>
      <Stage>
        <g>
          <Fig names={1} tl={0.6} a30={0} six={0} cB={ease(f, c(3, 0.3)) } cC={ease(f, c(3, 0.3))} cD={ease(f, c(3, 0.3))} re={0}
            redSix={ease(f, c(0, 0.5)) * (1 - 0)} />
          <g opacity={ease(f, c(1, 0.1)) * (1 - ease(f, c(2, 0, ), 10))}>
            <path d={`M ${g.B[0]} ${g.B[1]} A 600 600 0 0 0 ${tip[0]} ${tip[1]}`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" />
            <Seg a={g.A} b={tip} color={RED} w={10} />
            <Ring p={g.E} t={lin(f, c(1, 0.8), c(1, 0.8) + 22)} color={RED} />
          </g>
          <g opacity={ease(f, c(2, 0.2))}>
            <TexL p={[g.E[0] + 130, (g.B[1] + g.E[1]) / 2]} tex={'2\\sqrt3'} color={RED} size={64} o={1 - ease(f, c(2, 0.7), 10)} />
            <TexL p={[g.E[0] + 130, (g.E[1] + g.C[1]) / 2]} tex={'2\\sqrt3'} color={ORG} size={64} o={ease(f, c(2, 0.7), 10)} />
          </g>
        </g>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={150} start={c(1, 0.2)} size={52} border={PUR}>AE = 2 · EF</Card>
      <Chip x={1040} y={290} start={c(1, 0.7)} color={GRN}>area of AEF = ?</Chip>
      <Stage>
        <Fig g={G8} a30={0} six={ease(f, c(0, 0.3))} sixT="8" tri={0.5} re={ease(f, c(0, 0.5))} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card y={130} start={4} size={46} border={PUR}>Side 8, AE = 2 · EF. Area of AEF?</Card>
    <Countdown scene={scene} seconds={5} x={1430} y={520} tick={TICK} />
    <Stage>
      <Fig g={G8} a30={0} six={1} sixT="8" tri={0.5} />
    </Stage>
  </>
);

const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={1040} y={120} start={c(0, 0.5)} color={BLU}>ratio 2</Chip>
      <Eq y={210} start={c(1, 0.15)} size={52} color={ORG} tex={'EC=\\dfrac82=4'} />
      <Eq y={340} start={c(1, 0.6)} size={52} color={PUR} tex={'BE=8-4=4'} />
      <Eq y={430} start={c(2, 0.2)} size={52} tex={'AE^2=8^2+4^2=80'} />
      <Eq y={510} start={c(3, 0.2)} size={48} tex={'\\text{area}=\\dfrac12\\cdot AE\\cdot\\dfrac{AE}{2}=\\dfrac{AE^2}{4}'} />
      <Eq y={650} start={c(4, 0.15)} size={56} color={OK} tex={'\\dfrac{80}{4}=20'} />
      <Badge x={1700} y={730} r={85} value="20" start={c(4, 0.75)} />
      <Chime start={Math.max(0, c(4, 1))} />
      <Stage>
        <Fig g={G8} a30={0} six={1} sixT="8" tri={0.3} cB={ease(f, c(0, 0.15))} cC={ease(f, c(0, 0.25))}
          arcA={ease(f, c(0, 0.4))} arcE2={ease(f, c(0, 0.5))} eq={1} len={{ ec: ease(f, c(1, 0.5)), be: ease(f, c(1, 0.8)) }} lt={{ ec: '4', be: '4' }} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={130} start={c(0, 0.3)} size={46} border={PUR}>right angle on a side: two similar triangles</Card>
      <Eq y={330} start={c(1, 0.3)} size={52} color={BLU} tex={'AE:EF=AB:EC'} />
      <Eq y={410} start={c(1, 0.6)} size={52} color={BLU} tex={'\\phantom{AE:EF}=BE:CF'} />
      <Stage>
        <Fig tri={0.3} six={1} a30={0.5} cB={ease(f, c(0, 0.1))} cC={ease(f, c(0, 0.2))} arcA={ease(f, c(0, 0.4))} arcE2={ease(f, c(0, 0.5))} eq={1}
          hl={{ ae: pulse(f, c(1, 0.1), c(1, 0.9)), ef: pulse(f, c(1, 0.1), c(1, 0.9)) }} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-angles': Angles,
  'sol1-ratio': Ratio,
  'sol1-lengths': Lengths,
  'sol1-corners': Corners,
  'sol1-total': Total,
  'sol2-plan': Plan2,
  'sol2-solve': Solve2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Just One / Length?", the square with the tilted triangle, a 6 on AB and the 30° mark. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Just One', <span style={{ color: RED }}>Length?</span>]}>
    <svg viewBox="100 100 760 760" style={{ width: '100%', height: '100%' }}>
      <Fig k={1.4} names={0} tri={0.7} six={1} a30={1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
