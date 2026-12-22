import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-altitude-zigzag-area';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ORG = '#ff9f1c'; // angle A (orange), fixed for the whole video
const BLU = C.blue; // angle B (blue)
const VIO = C.violet;
const PINK = '#ff6fa8';
const CYAN = '#14b8c9';

// ---------- geometry (screen px, y down; see verify.py and brief.md) ----------
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);

type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt; u: number; lo: Record<string, Pt>; ms: number };
const mkGeo = (ox: number, oy: number, u: number, a: number, b: number, d: [number, number], lo: Record<string, Pt>, ms: number): Geo => {
  const P = (x: number, y: number): Pt => [ox + u * x, oy - u * y];
  return { C: P(0, 0), A: P(0, a), B: P(b, 0), D: P(d[0], d[1]), E: P(0, d[1]), F: P(d[0], 0), u, lo, ms };
};
const GM = mkGeo(140, 780, 34, 10, 20, [4, 8], { A: [-48, -30], B: [40, 34], C: [-44, 40], D: [38, -34], E: [-46, 36], F: [0, 44] }, 22);
const GV = mkGeo(120, 780, 24, 10, 30, [3, 9], { A: [-48, -42], B: [40, 34], C: [-44, 40], D: [34, -30], E: [-50, 40], F: [0, 44] }, 14);

type EK = 'AE' | 'BF' | 'ED' | 'DF' | 'EC' | 'CF';
type EL = Partial<Record<EK, [string, string, number]>>; // tex, colour, opacity
const edgePos = (g: Geo, k: EK): Pt => {
  const { A, B, C: Cc, D, E, F } = g;
  switch (k) {
    case 'AE': return add(mid(A, E), [-46, 0]);
    case 'BF': return add(mid(B, F), [0, -40]);
    case 'ED': return add(mid(E, D), [0, 42]);
    case 'DF': return add(mid(D, F), [58, 0]);
    case 'EC': return add(mid(E, Cc), [-56, 0]);
    case 'CF': return add(mid(Cc, F), [0, -38]);
  }
};
const bf = (s: string) => `\\mathbf{${s}}`;
const BASE: EL = { AE: [bf('2'), C.ink, 1], BF: [bf('16'), C.ink, 1] };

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

const RightMark: React.FC<{ at: Pt; a: Pt; b: Pt; o: number; s?: number; color?: string }> = ({ at: t, a, b, o, s = 22, color = C.ink }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, t)), d2 = unit(sub(b, t));
  const p1 = add(t, mul(d1, s)), p3 = add(t, mul(d2, s)), p2 = add(p1, mul(d2, s));
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number }> = ({ v, a, b, r, color, o }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={o} />;
};

const Hop: React.FC<{ a: Pt; b: Pt; p: number; color: string; w?: number; o?: number }> = ({ a, b, p, color, w = 11, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const e = lerp(a, b, p);
  const d = unit(sub(b, a));
  const n: Pt = [-d[1], d[0]];
  const h1 = add(sub(e, mul(d, 30)), mul(n, 15)), h2 = sub(sub(e, mul(d, 30)), mul(n, 15));
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0] - d[0] * 12} y2={e[1] - d[1] * 12} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${e[0]} ${e[1]} L ${h1[0]} ${h1[1]} L ${h2[0]} ${h2[1]} Z`} fill={color} />
    </g>
  );
};

const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={26 + 36 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;

const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const tri = (g: Geo, k: 'ABC' | 'ACD' | 'AED' | 'DFB' | 'CED' | 'CFD' | 'ADE'): Pt[] => {
  const { A, B, C: Cc, D, E, F } = g;
  switch (k) {
    case 'ABC': return [A, B, Cc];
    case 'ACD': return [A, Cc, D];
    case 'AED': case 'ADE': return [A, E, D];
    case 'DFB': return [D, F, B];
    case 'CED': return [Cc, E, D];
    case 'CFD': return [Cc, F, D];
  }
};

type FigP = {
  g?: Geo; tr?: number; cM?: number; alt?: number; dM?: number; per?: number; eM?: number; fM?: number; letters?: number; letterO?: Partial<Record<string, number>>;
  pieces?: number; pc?: [string, string]; el?: EL; ls?: number; under?: React.ReactNode; children?: React.ReactNode;
};

/** The main figure: ABC, altitude CD (purple), DE and DF (dashed), right-angle marks, letters, thick AE and BF with their labels. */
const Fig: React.FC<FigP> = ({ g = GM, tr = 1, cM = 1, alt = 1, dM = 1, per = 1, eM = 1, fM = 1, letters = 1, letterO = {}, pieces = 1, pc = [C.ink, C.ink], el = BASE, ls, under, children }) => {
  const { A, B, C: Cc, D, E, F, lo, ms } = g;
  const size = ls ?? (g.u >= 30 ? 52 : 44);
  const L = (k: 'A' | 'B' | 'C' | 'D' | 'E' | 'F') => <Lbl key={k} p={add(g[k], lo[k])} text={k} size={g.u >= 30 ? 50 : 44} o={letters * (letterO[k] ?? 1)} />;
  return (
    <>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tr} />
      {under}
      <Seg a={Cc} b={lerp(Cc, D, alt)} color={VIO} w={8} o={alt > 0 ? 1 : 0} />
      <Seg a={D} b={lerp(D, E, per)} color={C.ink} w={5} o={per > 0 ? 1 : 0} dash="14 9" />
      <Seg a={D} b={lerp(D, F, per)} color={C.ink} w={5} o={per > 0 ? 1 : 0} dash="14 9" />
      <Seg a={A} b={lerp(A, E, pieces)} color={pc[0]} w={g.u >= 30 ? 13 : 11} o={pieces > 0 ? 1 : 0} />
      <Seg a={B} b={lerp(B, F, pieces)} color={pc[1]} w={g.u >= 30 ? 13 : 11} o={pieces > 0 ? 1 : 0} />
      <RightMark at={Cc} a={A} b={B} o={cM} s={ms} />
      <RightMark at={D} a={Cc} b={A} o={dM} s={ms} />
      <RightMark at={E} a={D} b={A} o={eM} s={ms} />
      <RightMark at={F} a={D} b={B} o={fM} s={ms} />
      {L('A')}{L('B')}{L('C')}{L('D')}{L('E')}{L('F')}
      {(Object.keys(el) as EK[]).map((k) => {
        const e = el[k];
        return e ? <TexL key={k} p={edgePos(g, k)} tex={e[0]} color={e[1]} o={e[2] * (k === 'AE' || k === 'BF' ? pieces : 1)} size={size} /> : null;
      })}
      {children}
    </>
  );
};

/** AC and BC dimension tags (10 / 20), only after the numbers are spoken. */
const Dims: React.FC<{ g?: Geo; ac?: number; bc?: number; acT?: string; bcT?: string; acP?: Pt }> = ({ g = GM, ac = 0, bc = 0, acT = '10', bcT = '20', acP = [56, 715] }) => (
  <>
    <Seg a={g.A} b={g.C} color={VIO} w={14} o={0.45 * ac} cap="butt" />
    <Seg a={g.C} b={g.B} color={VIO} w={14} o={0.45 * bc} cap="butt" />
    <Tag p={acP} text={acT} bg={VIO} size={44} o={ac} />
    <Tag p={[g.B[0] - 185, g.B[1] - 30]} text={bcT} bg={VIO} size={44} o={bc} />
  </>
);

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
      {children}
      <div style={{ position: 'absolute', left: -10, top: '50%', height: 10, width: `calc(${p * 100}% + 20px)`, marginTop: -5, background: color, borderRadius: 5, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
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

const CH = ['40', '50', '64', '100', '200'];
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hc?: string; hs?: number; x?: number; size?: number }> = ({ y, start, hi, hc = C.green, hs = 0, x = 920, size = 48 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 940, display: 'flex', gap: 14 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? hc : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = pulse(f, c(1, 0.45), c(1, 0.65));
  return (
    <>
      <StrikeChip x={1050} y={150} start={c(0, 0.25)} strike={c(0, 0.7)}>200</StrikeChip>
      <Eq y={330} start={c(1, 0.12)} size={84} tex={'\\dfrac{16}{2}=8'} x={1050} />
      <StrikeChip x={1020} y={620} start={c(1, 0.5)} strike={c(1, 0.78)} size={64}>legs 8 : 1 ?</StrikeChip>
      <Stage>
        <Fig>
          <Seg a={GM.A} b={GM.C} color={VIO} w={8 + 10 * pl} o={0.7 * pl} />
          <Seg a={GM.C} b={GM.B} color={VIO} w={8 + 10 * pl} o={0.7 * pl} />
        </Fig>
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tr = ease(f, 6, c(0, 0.85) - 6);
  const alt = ease(f, c(1, 0.12), 20);
  const per = ease(f, c(2, 0.1), 24);
  const pcs = ease(f, c(3, 0.08), 16);
  const ar = pulse(f, c(3, 0.55), c(3, 0.95));
  const ao = ease(f, c(3, 0.55), 10);
  return (
    <>
      <Card y={110} start={4} size={38}>
        Right triangle {T('ABC', 38)} has its right angle at {T('C', 38)}. {T('D', 38)} is the foot of the altitude from {T('C', 38)} to {T('AB', 38)}. {T('E', 38)} and {T('F', 38)} are the feet of the perpendiculars from {T('D', 38)} to {T('AC', 38)} and {T('BC', 38)}. If {T('AE=2', 38)} and {T('BF=16', 38)}, what is the area of triangle {T('ABC', 38)}?
      </Card>
      <ChoiceRow y={560} start={40} />
      <Stage>
        <Fig
          tr={tr} cM={ease(f, c(0, 0.85), 8)} alt={alt} dM={ease(f, c(1, 0.85), 8)} per={per} eM={ease(f, c(2, 0.7), 8)} fM={ease(f, c(2, 0.85), 8)} pieces={pcs}
          letterO={{ A: ease(f, c(0, 0.2), 8), B: ease(f, c(0, 0.4), 8), C: ease(f, c(0, 0.6), 8), D: ease(f, c(1, 0.5), 8), E: ease(f, c(2, 0.5), 8), F: ease(f, c(2, 0.65), 8) }}
          el={{ AE: [bf('2'), C.ink, 1], BF: [bf('16'), C.ink, 1] }}
        >
          <Lbl p={[400, 665]} text="Area = ?" color={VIO} size={48 + 6 * ar} o={ao} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { C: Cc, D, E, F } = GM;
  const marks: [Pt, number][] = [[Cc, 0.05], [D, 0.28], [E, 0.5], [F, 0.72]];
  const wins = [['AED', 0.0], ['CED', 0.25], ['CFD', 0.5], ['DFB', 0.75]] as const;
  const big = pulse(f, c(1, 0.5), c(1, 0.95));
  return (
    <>
      <Chip x={920} y={170} start={c(1, 0.1)} color={BLU} size={46}>know: {T('AE=2', 46)}, {T('BF=16', 46)}</Chip>
      <Chip x={920} y={290} start={c(1, 0.45)} color={VIO} size={46}>goal: area of {T('\\triangle ABC', 46)}</Chip>
      <Stage>
        <Fig
          under={wins.map(([k, s]) => <Poly key={k} pts={tri(GM, k)} fill={VIO} o={0.3 * win(f, c(0, s), c(0, s + 0.25))} />)}
        >
          {marks.map(([p, s], i) => <Ring key={i} p={p} t={(f - c(0, s)) / 22} color={C.red} />)}
          {big > 0 && <path d={`M ${GM.A.join(' ')} L ${GM.B.join(' ')} L ${GM.C.join(' ')} Z`} fill="none" stroke={VIO} strokeWidth={8 + 14 * big} strokeLinejoin="round" opacity={0.7 * big} />}
        </Fig>
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 110, width: 940, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        What is the area of triangle {T('ABC', 46)}?
      </div>
      <ChoiceRow y={250} start={10} />
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <Fig />
      </Stage>
    </>
  );
};

const arcsAB = (g: Geo, oa: number, ob: number) => (
  <>
    <Arc v={g.A} a={g.C} b={g.B} r={85} color={ORG} o={oa} />
    <Arc v={g.B} a={g.C} b={g.A} r={130} color={BLU} o={ob} />
  </>
);

const Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, C: Cc, D, E, F, B } = GM;
  const oa = ease(f, c(0, 0.3), 10), ob = ease(f, c(0, 0.65), 10);
  const wACD = win(f, c(3, 0.05), c(4, 0));
  const wAED = win(f, c(4, 0), c(4, 0.33));
  const wDFB = win(f, c(4, 0.33), c(4, 0.66));
  const wCED = win(f, c(4, 0.66), c(5, 0));
  const cb = ease(f, c(3, 0.55), 10);
  const lit = (k: Parameters<typeof tri>[1], w: number) => <Poly key={k} pts={tri(GM, k)} fill={VIO} o={0.22 * w} stroke={VIO} sw={7} so={w} />;
  return (
    <>
      <Chip x={920} y={120} start={c(0, 0.3)} color={ORG} size={42}>angle A</Chip>
      <Chip x={1190} y={120} start={c(0, 0.65)} color={BLU} size={42}>angle B</Chip>
      <Eq y={230} start={c(1, 0.1)} size={52} tex={`90^\\circ+${col(ORG, '\\text{orange}')}+${col(BLU, '\\text{blue}')}=180^\\circ`} />
      <Eq y={330} start={c(1, 0.55)} size={56} tex={`${col(ORG, '\\text{orange}')}+${col(BLU, '\\text{blue}')}=90^\\circ`} />
      <Card y={450} start={c(2, 0.25)} border={VIO} size={44}>
        one corner <b style={{ color: ORG }}>orange</b> → the other <b style={{ color: BLU }}>blue</b>
      </Card>
      <Chip x={920} y={640} start={c(5, 0.15)} color={C.green} size={46}>same shape as {T('\\triangle ABC', 46)}</Chip>
      <Stage>
        <Fig under={<>{lit('ACD', wACD)}{lit('AED', wAED)}{lit('DFB', wDFB)}{lit('CED', wCED)}</>}>
          {arcsAB(GM, oa, ob)}
          <Arc v={Cc} a={A} b={D} r={85} color={BLU} o={Math.max(cb * wACD, wCED)} />
          <Arc v={D} a={A} b={E} r={62} color={BLU} o={wAED} />
          <Arc v={D} a={B} b={F} r={62} color={ORG} o={wDFB} />
          <Arc v={D} a={Cc} b={E} r={62} color={ORG} o={wCED} />
        </Fig>
      </Stage>
    </>
  );
};

const RuleCard: React.FC<{ s1: number; s2: number }> = ({ s1, s2 }) => (
  <Card y={110} start={Math.min(s1, s2) - 4} size={46} border={VIO}>
    <div style={{ opacity: ease(useCurrentFrame(), s1, 12) }}>{T('t=\\dfrac{BC}{AC}', 56)}</div>
    <div style={{ opacity: ease(useCurrentFrame(), s2, 12), marginTop: 6 }}>
      {T(`\\text{across }${col(ORG, '\\text{orange}')}=t\\times\\text{across }${col(BLU, '\\text{blue}')}`, 44)}
    </div>
  </Card>
);

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hb = ease(f, c(0, 0.15), 14);
  const ha = ease(f, c(0, 0.55), 14);
  return (
    <>
      <RuleCard s1={c(1, 0.1)} s2={c(1, 0.5)} />
      <Stage>
        <Fig letterO={{ E: 0 }}>
          {arcsAB(GM, 1, 1)}
          <Seg a={GM.C} b={lerp(GM.C, GM.B, hb)} color={ORG} w={20} o={0.55 * (hb > 0 ? 1 : 0)} cap="butt" />
          <Seg a={GM.C} b={lerp(GM.C, GM.A, ha)} color={BLU} w={20} o={0.55 * (ha > 0 ? 1 : 0)} cap="butt" />
          <Tag p={[470, 742]} text="across from orange" bg={ORG} size={32} o={hb} />
          <Tag p={[62, 650]} text="across from blue" bg={BLU} size={28} rot={-90} o={ha} />
        </Fig>
      </Stage>
    </>
  );
};

const Chain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const w1 = win(f, c(0, 0), c(2, 0));
  const w2 = win(f, c(2, 0), c(4, 0));
  const w3 = win(f, c(4, 0), scene.frames + 20);
  const lit = (k: Parameters<typeof tri>[1], w: number) => <Poly key={k} pts={tri(GM, k)} fill={VIO} o={0.22 * w} stroke={VIO} sw={7} so={w} />;
  const { A, E, D, F, B, C: Cc } = GM;
  const halo = (a: Pt, b: Pt, color: string, o: number) => <Seg a={a} b={b} color={color} w={20} o={0.5 * o} cap="butt" />;
  const ed: [string, string, number] = f < c(1, 0) ? ['\\text{ED}', ORG, ease(f, c(0, 0.3), 10)] : [`2t`, w3 > 0.5 ? BLU : ORG, 1];
  const df: [string, string, number] = f < c(3, 0) ? ['\\text{DF}', BLU, ease(f, c(2, 0.3), 10)] : ['\\dfrac{16}{t}', BLU, 1];
  const ec: [string, string, number] = f < c(5, 0) ? ['\\text{EC}', ORG, ease(f, c(4, 0.3), 10)] : ['2t^2', ORG, 1];
  const el: EL = {
    AE: [bf('2'), w1 > 0.5 ? BLU : C.ink, 1],
    BF: [bf('16'), w2 > 0.5 ? ORG : C.ink, 1],
    ED: f >= c(0, 0.3) ? ed : undefined,
    DF: f >= c(2, 0.3) ? df : undefined,
    EC: f >= c(4, 0.3) ? ec : undefined,
  };
  return (
    <>
      <RuleCard s1={-30} s2={-30} />
      <Eq y={395} start={c(1, 0.15)} tex={'ED=t\\cdot2=2t'} />
      <Eq y={480} start={c(3, 0.1)} tex={'16=t\\cdot DF'} />
      <Eq y={555} start={c(3, 0.5)} tex={'DF=\\dfrac{16}{t}'} />
      <Eq y={700} start={c(5, 0.1)} tex={'EC=t\\cdot2t=2t^2'} />
      <Stage>
        <Fig under={<>{lit('AED', w1)}{lit('DFB', w2)}{lit('CED', w3)}</>} el={el}>
          {halo(E, D, ORG, w1)}{halo(A, E, BLU, w1)}
          {halo(F, B, ORG, w2)}{halo(D, F, BLU, w2)}
          {halo(E, D, BLU, w3)}{halo(Cc, E, ORG, w3)}
          <Arc v={A} a={Cc} b={B} r={85} color={ORG} o={0.35} />
          <Arc v={B} a={Cc} b={A} r={130} color={BLU} o={0.35} />
        </Fig>
      </Stage>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { E, D, F, C: Cc } = GM;
  const rect = ease(f, c(0, 0.15), 14);
  const flash = pulse(f, c(0, 0.5), c(0, 0.9));
  const eight = f >= c(3, 0.5);
  const four = f >= c(4, 0.3);
  const reveal = c(5, 0.82);
  const el: EL = {
    AE: BASE.AE, BF: BASE.BF,
    ED: [four ? bf('4') : '2t', C.ink, 1],
    DF: [eight ? bf('8') : '\\dfrac{16}{t}', C.ink, 1],
    EC: [eight ? bf('8') : '2t^2', C.ink, 1],
    CF: four ? [bf('4'), C.ink, 1] : undefined,
  };
  return (
    <>
      <ChoiceRow y={110} start={-30} hi={3} hs={reveal} />
      <Eq y={215} start={c(0, 0.4)} size={52} tex={'EC=DF'} />
      <Eq y={290} start={c(1, 0.15)} size={52} tex={'2t^2=\\dfrac{16}{t}'} />
      <Eq y={440} start={c(1, 0.6)} size={52} tex={'\\xrightarrow{\\times t}\\;2t^3=16'} />
      <Eq y={545} start={c(2, 0.12)} size={52} tex={'t^3=8'} />
      <Eq y={625} start={c(2, 0.45)} size={56} tex={'t=2'} />
      <Chip x={920} y={730} start={c(2, 0.7)} color={VIO} size={38}>long leg = 2 × short leg</Chip>
      <Eq y={215} x={1320} start={c(3, 0.2)} size={50} tex={'EC=2t^2=2\\cdot4=8'} />
      <Eq y={305} x={1320} start={c(3, 0.6)} size={50} tex={'AC=2+8=10'} />
      <Eq y={400} x={1320} start={c(4, 0.1)} size={50} tex={'CF=ED=4'} />
      <Eq y={490} x={1320} start={c(4, 0.55)} size={50} tex={'BC=4+16=20'} />
      <Eq y={580} x={1320} start={c(5, 0.1)} size={52} color={C.green} tex={'\\dfrac12\\cdot10\\cdot20=100'} />
      <Confetti x={1560} y={560} start={reveal} seed={22} />
      <Chime start={reveal + 4} />
      <Stage>
        <Fig el={el} under={<Poly pts={[Cc, E, D, F]} fill={VIO} o={0.22 * rect} />}>
          <Seg a={E} b={Cc} color={VIO} w={20} o={0.6 * flash} cap="butt" />
          <Seg a={D} b={F} color={VIO} w={20} o={0.6 * flash} cap="butt" />
          <Dims ac={ease(f, c(3, 0.85), 10)} bc={ease(f, c(4, 0.9), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Chain2: React.FC<{ x: number; y: number; items: { tex: string; start: number }[]; size?: number }> = ({ x, y, items, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
      {items.map((it, i) => (
        <div key={i} style={fadeUp(f, it.start, 10)}>
          <Tex tex={it.tex} size={size} />
        </div>
      ))}
    </div>
  );
};

const Hops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = GM;
  const h1 = ease(f, c(0, 0.25), 16), h2 = ease(f, c(0, 0.5), 16), h3 = ease(f, c(0, 0.75), 16);
  const orgOut = 1 - ease(f, c(5, 0), 10);
  const b1 = ease(f, c(5, 0.12), 16), b2 = ease(f, c(5, 0.4), 16), b3 = ease(f, c(5, 0.68), 16);
  const wk: [Parameters<typeof tri>[1], string, number][] = [['ABC', VIO, 0], ['ACD', PINK, 0.33], ['ADE', CYAN, 0.66]];
  const oA = ease(f, c(1, 0.05), 10);
  return (
    <>
      <Eq y={105} start={c(2, 0.4)} size={56} tex={'k=\\dfrac{AC}{AB}'} />
      <Chain2 x={920} y={268} items={[
        { tex: 'AB', start: c(3, 0.05) }, { tex: '\\xrightarrow{\\times k}', start: c(3, 0.2) }, { tex: 'AC', start: c(3, 0.3) },
        { tex: '\\xrightarrow{\\times k}', start: c(3, 0.45) }, { tex: 'AD', start: c(3, 0.55) }, { tex: '\\xrightarrow{\\times k}', start: c(3, 0.7) }, { tex: 'AE', start: c(3, 0.8) },
      ]} />
      <Eq y={390} start={c(4, 0.1)} size={56} tex={'AE=AB\\cdot k^3'} />
      <Chip x={1450} y={405} start={c(4, 0.55)} color={ORG} size={40}>3 hops</Chip>
      <Eq y={505} start={c(5, 0.55)} size={56} tex={'m=\\dfrac{BC}{AB}'} />
      <Eq y={650} start={c(6, 0.2)} size={56} tex={'BF=AB\\cdot m^3'} />
      <Stage>
        <Fig>
          {wk.map(([k, color, s]) => <Poly key={k} pts={tri(GM, k)} fill="none" o={0} stroke={color} sw={14} so={win(f, c(1, s), c(1, s + 0.33))} />)}
          <Arc v={A} a={Cc} b={B} r={85} color={ORG} o={oA} />
          <Hop a={B} b={Cc} p={h1} color={ORG} o={orgOut} />
          <Hop a={Cc} b={D} p={h2} color={ORG} o={orgOut} />
          <Hop a={D} b={E} p={h3} color={ORG} o={orgOut} />
          <Ring p={Cc} t={(f - c(0, 0.45)) / 20} color={ORG} />
          <Ring p={D} t={(f - c(0, 0.7)) / 20} color={ORG} />
          <Ring p={E} t={(f - c(0, 0.92)) / 20} color={ORG} />
          <Hop a={A} b={Cc} p={b1} color={BLU} o={1} />
          <Hop a={Cc} b={D} p={b2} color={BLU} o={1} />
          <Hop a={D} b={F} p={b3} color={BLU} o={1} />
          <Ring p={Cc} t={(f - c(5, 0.3)) / 20} color={BLU} />
          <Ring p={D} t={(f - c(5, 0.58)) / 20} color={BLU} />
          <Ring p={F} t={(f - c(5, 0.85)) / 20} color={BLU} />
        </Fig>
      </Stage>
    </>
  );
};

const Divide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, C: Cc, D, E } = GM;
  const h = ease(f, c(3, 0.2), 14);
  return (
    <>
      <Eq y={100} start={c(0, 0.15)} out={c(3, 0)} size={50} tex={'\\dfrac{BF}{AE}=\\dfrac{\\cancel{AB}\\cdot m^3}{\\cancel{AB}\\cdot k^3}=\\dfrac{m^3}{k^3}'} />
      <Eq y={250} start={c(1, 0.1)} out={c(3, 0)} size={52} tex={'\\dfrac mk=\\dfrac{BC}{AC}'} />
      <Eq y={390} start={c(1, 0.5)} out={c(4, 0)} size={52} tex={'\\left(\\dfrac{BC}{AC}\\right)^3=\\dfrac{16}{2}=8'} />
      <Eq y={565} start={c(2, 0.15)} out={c(4, 0)} size={52} tex={'BC=2\\,AC'} />
      <Eq y={650} start={c(2, 0.5)} out={c(4, 0)} size={50} tex={'AB^2=AC^2+(2AC)^2=5\\,AC^2'} />
      <Eq y={100} start={c(3, 0.1)} out={c(4, 0)} size={52} tex={'k^2=\\dfrac15'} />
      <Eq y={235} start={c(3, 0.55)} out={c(4, 0)} size={52} tex={'AE=AC\\cdot k^2=AC\\cdot\\dfrac15'} />
      <Eq y={100} start={c(4, 0.1)} out={c(5, 0)} size={52} tex={'2=\\dfrac{AC}{5}'} />
      <Eq y={250} start={c(4, 0.4)} out={c(5, 0)} size={56} tex={'AC=10,\\ BC=20'} />
      <Eq y={360} start={c(4, 0.65)} out={c(5, 0)} size={56} color={C.green} tex={'\\text{area}=100'} />
      <Chime start={c(4, 0.9)} />
      <Card y={170} start={c(5, 0.35)} border={VIO} size={48}>
        <b style={{ color: VIO }}>Tip:</b> perpendiculars zigzag from one corner? <b>Count the hops.</b>
      </Card>
      <Stage>
        <Fig>
          <Hop a={Cc} b={D} p={h} color={ORG} o={1} />
          <Hop a={D} b={E} p={ease(f, c(3, 0.45), 14)} color={ORG} o={1} />
          <Arc v={A} a={Cc} b={GM.B} r={85} color={ORG} o={h} />
          <Dims ac={ease(f, c(4, 0.5), 10)} bc={ease(f, c(4, 0.65), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = GM;
  const idx = (): [number | undefined, number] => {
    if (f < c(2, 0)) return [4, c(0, 0.1)];
    if (f < c(3, 0)) return [undefined, 0];
    if (f < c(5, 0)) return [2, c(3, 0.1)];
    if (f < c(7, 0)) return [0, c(5, 0.1)];
    return [1, c(7, 0.1)];
  };
  const [hi, hs] = idx();
  const rect = ease(f, c(1, 0.1), 16);
  const ecR = f >= c(3, 0.3) && f < c(7, 0) ? 1 : 0;
  const flashN = pulse(f, c(4, 0.55), c(4, 0.9));
  const eqL = ease(f, c(7, 0.2), 14);
  const lab = ease(f, c(8, 0.1), 10);
  const iA: Pt = [1600, 170], iC: Pt = [1600, 390], iB: Pt = [1830, 390];
  const iD = mid(iA, iB), iE = mid(iA, iC), iF = mid(iC, iB);
  const el: EL = {
    AE: BASE.AE, BF: BASE.BF,
    EC: f >= c(3, 0.3) && f < c(7, 0) ? [bf('8'), C.red, 1] : undefined,
    CF: f >= c(4, 0.5) && f < c(5, 0) ? [bf('4'), PINK, 1] : undefined,
  };
  const dimsO = ease(f, c(0, 0.25), 10);
  return (
    <>
      <Card y={110} start={c(0, 0.3)} out={c(2, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice E</b>: {T('200', 46)}
        <div style={{ marginTop: 6 }}>{T('10\\times20=200', 52)}</div>
        <div style={{ marginTop: 10, opacity: ease(f, c(1, 0.3), 12) }}>{T('\\dfrac12\\cdot10\\cdot20=100', 52)}</div>
      </Card>
      <Card y={110} start={c(2, 0.15)} out={c(3, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Ratio trap</b>
        <div style={{ marginTop: 6 }}>{T('\\dfrac{BF}{AE}=8=\\left(\\dfrac{BC}{AC}\\right)^3', 52)}</div>
        <div style={{ marginTop: 8, display: 'flex', gap: 24, opacity: ease(f, c(2, 0.6), 12) }}>
          <span style={{ position: 'relative', color: C.red, fontSize: 56, fontWeight: 900 }}>8 : 1
            <span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-5deg)' }} />
          </span>
          <span style={{ color: C.green, fontSize: 56, fontWeight: 900 }}>✓ 2 : 1</span>
        </div>
      </Card>
      <Card y={110} start={c(3, 0.2)} out={c(5, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice C</b>: {T('64', 46)}
        <div style={{ marginTop: 6 }}>{T('\\dfrac12\\cdot8\\cdot16=64', 52)}</div>
      </Card>
      <Card y={110} start={c(5, 0.15)} out={c(7, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice A</b>: {T('40', 46)}
        <div style={{ marginTop: 6 }}>{T('\\dfrac12\\cdot10\\cdot8=40', 52)}</div>
      </Card>
      <Card y={110} w={600} start={c(7, 0.15)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice B</b>: {T('50', 46)}
        <div style={{ marginTop: 6 }}>{T('\\dfrac12\\cdot10\\cdot10=50', 52)}</div>
      </Card>
      <Eq y={390} start={c(8, 0.35)} x={920} size={64} color={C.red} tex={'2\\neq16'} />
      <ChoiceRow y={620} start={-30} hi={hi} hc={C.red} hs={hs} />
      <Stage>
        <Fig el={el}>
          {rect > 0 && <path d={`M ${A.join(' ')} L ${A[0] + (B[0] - A[0]) * rect} ${A[1]} L ${A[0] + (B[0] - A[0]) * rect} ${B[1]} L ${Cc.join(' ')} Z`} fill="none" stroke={C.red} strokeWidth={7} strokeDasharray="16 10" />}
          <Dims ac={dimsO} bc={dimsO} />
          {ecR > 0 && <Seg a={E} b={Cc} color={C.red} w={20} o={0.7} cap="butt" />}
          {f >= c(3, 0.3) && f < c(5, 0) && <Seg a={B} b={F} color={C.red} w={20} o={0.7} cap="butt" />}
          {f >= c(4, 0.55) && f < c(5, 0) && (
            <>
              <Seg a={A} b={E} color={PINK} w={16 + 8 * flashN} o={0.9} cap="butt" />
              <Seg a={Cc} b={F} color={PINK} w={16 + 8 * flashN} o={0.9} cap="butt" />
            </>
          )}
          {eqL > 0 && (
            <g opacity={eqL}>
              <path d={`M ${iA.join(' ')} L ${iB.join(' ')} L ${iC.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={6} />
              <Seg a={iC} b={iD} color={VIO} w={5} />
              <Seg a={iD} b={iE} color={C.ink} w={4} dash="10 7" />
              <Seg a={iD} b={iF} color={C.ink} w={4} dash="10 7" />
              <Seg a={iA} b={iE} color={ORG} w={12} o={lab} cap="butt" />
              <Seg a={iB} b={iF} color={BLU} w={12} o={lab} cap="butt" />
              <Tag p={[1715, 455]} text="AE = BF" bg={C.red} size={38} o={lab} />
              <Lbl p={add(iA, [-34, -22])} text="A" size={42} />
              <Lbl p={add(iB, [30, 26])} text="B" size={42} />
              <Lbl p={add(iC, [-30, 26])} text="C" size={42} />
            </g>
          )}
        </Fig>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={110} start={4} size={44} border={VIO}>
        Same picture, new numbers: {T('AE=1', 46)} and {T('BF=27', 46)}. What is the area of {T('\\triangle ABC', 46)}?
      </Card>
      <Stage>
        <Fig
          g={GV} tr={ease(f, 4, 26)} alt={ease(f, c(0, 0.3), 16)} per={ease(f, c(0, 0.5), 16)} pieces={ease(f, c(0, 0.7), 14)}
          el={{ AE: [bf('1'), C.ink, 1], BF: [bf('27'), C.ink, 1] }}
        />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 110, width: 940, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        {T('AE=1', 46)}, {T('BF=27', 46)}: find {T('t', 46)}, then the area!
      </div>
      <Countdown scene={scene} seconds={5} x={1390} y={640} tick={TICK} />
      <Stage>
        <Fig g={GV} el={{ AE: [bf('1'), C.ink, 1], BF: [bf('27'), C.ink, 1] }} />
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ed = f >= c(1, 0.12), ec = f >= c(1, 0.3), cf = f >= c(1, 0.62);
  const el: EL = {
    AE: [bf('1'), C.ink, 1], BF: [bf('27'), C.ink, 1],
    ED: ed ? [bf('3'), C.ink, 1] : undefined,
    EC: ec ? [bf('9'), C.ink, 1] : undefined,
    CF: cf ? [bf('3'), C.ink, 1] : undefined,
  };
  return (
    <>
      <Eq y={130} start={c(0, 0.2)} size={56} tex={'t^3=\\dfrac{27}{1}=27'} />
      <Eq y={260} start={c(0, 0.7)} size={56} tex={'t=3'} />
      <Eq y={380} start={c(1, 0.3)} size={52} tex={'AC=1+9=10'} />
      <Eq y={470} start={c(1, 0.72)} size={52} tex={'BC=3+27=30'} />
      <Eq y={590} start={c(2, 0.25)} size={58} color={C.green} tex={'\\dfrac12\\cdot10\\cdot30=150'} />
      <Chime start={c(2, 0.85)} />
      <Stage>
        <Fig g={GV} el={el}>
          <Dims g={GV} ac={ease(f, c(1, 0.4), 10)} bc={ease(f, c(1, 0.85), 10)} acT="10" bcT="30" acP={[46, 745]} />
        </Fig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = GM;
  const o = ease(f, c(0, 0.25), 14);
  const fills: Parameters<typeof tri>[1][] = ['ACD', 'CFD', 'AED', 'CED', 'DFB'];
  return (
    <>
      <Chip x={920} y={150} start={c(0, 0.3)} color={C.green} size={46}>all scaled copies of {T('\\triangle ABC', 46)}</Chip>
      <Card y={330} start={c(1, 0.3)} border={VIO} size={44}>
        {T('\\dfrac{BF}{AE}=\\left(\\dfrac{BC}{AC}\\right)^3', 62)}
      </Card>
      <Stage>
        <Fig under={fills.map((k) => <Poly key={k} pts={tri(GM, k)} fill={VIO} o={0.1 * o} stroke={VIO} sw={4} so={0.5 * o} />)}>
          <Arc v={A} a={Cc} b={B} r={85} color={ORG} o={o} />
          <Arc v={B} a={Cc} b={A} r={130} color={BLU} o={o} />
          <Arc v={Cc} a={A} b={D} r={85} color={BLU} o={o} />
          <Arc v={Cc} a={D} b={B} r={85} color={ORG} o={o} />
          <Arc v={D} a={A} b={E} r={62} color={BLU} o={o} />
          <Arc v={D} a={E} b={Cc} r={62} color={ORG} o={o} />
          <Arc v={D} a={Cc} b={F} r={62} color={BLU} o={o} />
          <Arc v={D} a={F} b={B} r={62} color={ORG} o={o} />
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
  'sol1-angles': Angles,
  'sol1-rule': Rule,
  'sol1-chain': Chain,
  'sol1-solve': Solve,
  'sol2-hops': Hops,
  'sol2-divide': Divide,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Legs 8 to 1?" + the figure with the altitude, DE, DF, marks, AE orange "2", BF blue "16". No 10, 20, 100, t.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Legs', <span style={{ color: C.red }}>8 to 1?</span>]}>
    <svg viewBox="60 395 810 440" style={{ width: '100%', height: '100%' }}>
      <Fig letters={0} pc={[ORG, BLU]} ls={74} el={{ AE: [bf('2'), ORG, 1], BF: [bf('16'), BLU, 1] }} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
