import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-dot-triangle-corner-x';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet;
const GRN = '#0cc281'; // step arrows
const ORG = '#f59e0b';
const OK = C.green;
const RED = C.red;
const DOT = '#9aa3b8';

// ---------- geometry (screen px, y down; maths plane px = 180 + 150x, py = 740 - 150y; see brief.md / verify.py) ----------
const U = 150;
const G = (x: number, y: number): Pt => [180 + U * x, 740 - U * y];
const A = G(1, 0), B = G(4, 1), Cc = G(0, 3);
// variant grid: 6 across, 4 up, 130 px per unit
const V = (x: number, y: number): Pt => [160 + 130 * x, 740 - 130 * y];
const Q = V(3, 0), P = V(0, 2), R = V(5, 3);

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const bis = (v: Pt, a: Pt, b: Pt, d: number): Pt => add(v, mul(unit(add(unit(sub(a, v)), unit(sub(b, v)))), d));

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 54, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 48, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 16;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Angle wedge (round arc, fill) at v between rays to a and b. */
const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; fill?: boolean; sw?: number }> = ({ v, a, b, r, color, o = 1, fill = true, sw = 9 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const sweep = da[0] * db[1] - da[1] * db[0] > 0 ? 1 : 0;
  return (
    <g opacity={o}>
      {fill && <path d={`M ${v[0]} ${v[1]} L ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${sweep} ${q[0]} ${q[1]} Z`} fill={color} opacity={0.2} />}
      <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${sweep} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
    </g>
  );
};

/** Right-angle square mark at v between rays to a and b. */
const Sq: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; color?: string; o?: number }> = ({ v, a, b, s = 52, color = PUR, o = 1 }) => {
  if (o <= 0) return null;
  const da = mul(unit(sub(a, v)), s), db = mul(unit(sub(b, v)), s);
  const p = add(v, da), q = add(v, add(da, db)), r = add(v, db);
  return <path d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]} L ${r[0]} ${r[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinejoin="round" opacity={o} />;
};

/** Equal-side tick marks across the middle of a segment. */
const TickM: React.FC<{ a: Pt; b: Pt; n?: number; color?: string; o?: number; len?: number }> = ({ a, b, n = 1, color = PUR, o = 1, len = 22 }) => {
  if (o <= 0) return null;
  const d = unit(sub(b, a));
  const nrm: Pt = [-d[1], d[0]];
  const m = mid(a, b);
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const c = add(m, mul(d, (i - (n - 1) / 2) * 16));
        const p = add(c, mul(nrm, len)), q = sub(c, mul(nrm, len));
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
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

// ---------- html helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 920, size = 56, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 920, y, w = 940, start, out, border, children, size = 46 }) => {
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

/** A big red-outlined number with a strike line growing from `strike`. */
const StrikeChip: React.FC<{ x: number; y: number; start: number; strike: number; children: React.ReactNode; size?: number }> = ({ x, y, start, strike, children, size = 84 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${RED}`, background: C.card, color: RED, borderRadius: 28, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s }}>
      {children}
      <div style={{ position: 'absolute', left: -10, top: '50%', height: 10, width: `calc(${p * 100}% + 20px)`, marginTop: -5, background: RED, borderRadius: 5, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

const CHO = ['30', '40', '45', '50', '60'];
/** Answer choices. `lit` = frame each chip lights as it is read; `hi` = the chip turned green at `hs`. */
const ChoiceRow: React.FC<{ y: number; start: number; x?: number; size?: number; lit?: number[]; hi?: number; hs?: number }> = ({ y, start, x = 920, size = 52, lit, hi, hs = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHO.map((c, i) => {
        const g = hi === i ? ease(f, hs, 10) : 0;
        const l = lit ? win(f, lit[i], lit[i] + 26) : 0;
        const bg = g > 0 ? OK : l > 0.2 ? PUR : C.card;
        const white = g > 0 || l > 0.2;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 5, 10), background: bg, color: white ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const T = (s: string, size = 46) => <Tex tex={s} size={size} />;
const QTEXT = (
  <>
    The dots are 1 unit apart. What is x, the measure of {T('\\angle ABC', 50)} in degrees?
  </>
);

// ---------- the main figure ----------
type FigProps = {
  dotsO?: number; dotPulse?: number; tri?: number; flash?: number; labO?: number;
  arc?: number; arcLbl?: string; arcColor?: string; arcPulse?: number; glowBA?: number; glowBC?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ dotsO = 1, dotPulse = 0, tri = 1, flash = 0, labO = 1, arc = 0, arcLbl = 'x°', arcColor = PUR, arcPulse = 0, glowBA = 0, glowBC = 0, children }) => (
  <>
    {Array.from({ length: 5 }, (_, i) => Array.from({ length: 4 }, (_, j) => {
      const p = G(i, j);
      return <circle key={`${i}-${j}`} cx={p[0]} cy={p[1]} r={9 + 7 * dotPulse} fill={dotPulse > 0.05 ? PUR : DOT} opacity={dotsO} />;
    }))}
    <path d={`M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${Cc[0]} ${Cc[1]} Z`} fill={PUR} fillOpacity={0.05 + 0.1 * flash} stroke={flash > 0.05 ? PUR : C.ink} strokeWidth={8 + 4 * flash} strokeLinejoin="round" pathLength={1} strokeDasharray={tri >= 1 ? undefined : 1} strokeDashoffset={tri >= 1 ? undefined : 1 - tri} opacity={tri > 0 ? 1 : 0} />
    <Seg a={B} b={A} color={PUR} w={18} o={glowBA * 0.55} />
    <Seg a={B} b={Cc} color={PUR} w={18} o={glowBC * 0.55} />
    <Wedge v={B} a={A} b={Cc} r={70 + 12 * arcPulse} color={arcColor} o={arc} />
    <Lbl p={bis(B, A, Cc, 210)} text={arcLbl} color={arcColor} size={60 + 8 * arcPulse} o={arc} />
    <Lbl p={[A[0], A[1] + 62]} text="A" o={labO} />
    <Lbl p={[B[0] + 56, B[1] - 6]} text="B" o={labO} />
    <Lbl p={[Cc[0], Cc[1] - 58]} text="C" o={labO} />
    {children}
  </>
);

/** Steps along grid legs from `from`: first leg `d1`, then `d2` (screen px vectors). */
const Legs: React.FC<{ from: Pt; d1: Pt; d2: Pt; color: string; p1: number; p2: number; o?: number; w?: number }> = ({ from, d1, d2, color, p1, p2, o = 1, w = 11 }) => {
  const m = add(from, d1);
  return (
    <>
      <Hop a={from} b={m} p={p1} color={color} w={w} o={o} />
      <Hop a={m} b={add(m, d2)} p={p2} color={color} w={w} o={o} />
    </>
  );
};

const FigRight: React.FC<{ o?: number }> = ({ o = 1 }) => <Sq v={A} a={B} b={Cc} o={o} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = win(f, c(0, 0.45), c(0, 0.75)) + win(f, c(0, 0.8), c(0, 0.98));
  return (
    <>
      <Stage>
        <Fig arc={1} arcPulse={Math.min(1, pl)} dotPulse={0}>
          <Lbl p={[1330, 520]} text="x = ?" color={PUR} size={200 + 20 * Math.min(1, pl)} o={ease(f, c(0, 0.5), 12)} />
        </Fig>
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dp = win(f, c(1, 0.25), c(1, 0.45));
  const fl = win(f, c(1, 0.55), c(1, 0.9));
  return (
    <>
      <Card x={920} y={110} w={940} start={c(1, 0.05)} size={50}>
        The dots are 1 unit apart. <Mark on={c(2, 0.1)}>What is x, the measure of {T('\\angle ABC', 50)} in degrees?</Mark>
      </Card>
      <ChoiceRow x={920} y={440} start={c(2, 0.2)} lit={[0, 1, 2, 3, 4].map((i) => c(3, 0.08 + 0.17 * i))} />
      <Stage>
        <Fig dotPulse={dp} flash={fl} arc={ease(f, c(2, 0.1), 10)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = win(f, c(0, 0.45), c(1, 0));
  return (
    <>
      <Card x={920} y={150} w={940} start={c(0, 0.1)} size={48} border={PUR}>
        {T('\\angle ABC', 52)}: the corner at B, between sides BA and BC
      </Card>
      <Card x={920} y={380} w={940} start={c(1, 0.25)} size={48}>
        No angles given. Only the dots.
      </Card>
      <Stage>
        <Fig arc={1} glowBA={g} glowBC={g} dotPulse={win(f, c(1, 0.3), c(1, 0.8))} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 95, width: 940, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        What is x, the measure of {T('\\angle ABC', 48)}?
      </div>
      <ChoiceRow y={200} start={10} x={960} />
      <Countdown scene={scene} seconds={5} x={1390} y={585} tick={TICK} />
      <Stage>
        <Fig arc={1} />
      </Stage>
    </>
  );
};

const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const R = (d: number): Pt => [d * U, 0];
  const Up = (d: number): Pt => [0, -d * U];
  const X0 = 990, X1 = 1380, Y1 = 150, Y2 = 300;
  const lineO = ease(f, c(3, 0.55), 12);
  const joinA: [Pt, Pt] = [[X0 + 20, Y1 + 90], [X1 + 20, Y2 + 4]];
  const joinB: [Pt, Pt] = [[X1 + 20, Y1 + 90], [X0 + 20, Y2 + 4]];
  return (
    <>
      <Card x={920} y={Y1 - 10} w={940} start={c(0, 0.4)} out={c(1, 0)} size={44}>read each side as steps, starting at A</Card>
      <Row x={X0} y={Y1} a="3" b=" right," c="1" d=" up" col={GRN} start={c(3, 0.0)} X1={X1} />
      <Row x={X0} y={Y2} a="1" b=" left," c="3" d=" up" col={PUR} start={c(3, 0.15)} X1={X1} />
      <Stage>
        <Fig arc={0} />
        <Legs from={A} d1={R(3)} d2={Up(1)} color={GRN} p1={lin(f, c(1, 0.1), c(1, 0.5))} p2={lin(f, c(1, 0.5), c(1, 0.85))} />
        <Tag p={[555, 810]} text="3 right" bg={GRN} o={ease(f, c(1, 0.25), 8)} />
        <Tag p={[890, 665]} text="1 up" bg={GRN} o={ease(f, c(1, 0.65), 8)} />
        <Legs from={A} d1={R(-1)} d2={Up(3)} color={PUR} p1={lin(f, c(2, 0.1), c(2, 0.3))} p2={lin(f, c(2, 0.3), c(2, 0.85))} />
        <Tag p={[195, 810]} text="1 left" bg={PUR} o={ease(f, c(2, 0.2), 8)} />
        <Tag p={[100, 515]} text="3 up" bg={PUR} o={ease(f, c(2, 0.5), 8)} />
        <g opacity={lineO}>
          <Seg a={joinA[0]} b={joinA[1]} color={ORG} w={7} />
          <Seg a={joinB[0]} b={joinB[1]} color={ORG} w={7} />
        </g>
      </Stage>
    </>
  );
};

const Row: React.FC<{ x: number; y: number; a: string; b: string; c: string; d: string; col: string; start: number; X1: number }> = ({ x, y, a, b, c, d, col, start, X1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: 90, ...s }}>
      <div style={{ position: 'absolute', left: x, top: 0, fontSize: 66, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{a}<span style={{ color: C.ink, fontWeight: 800 }}>{b}</span></div>
      <div style={{ position: 'absolute', left: X1, top: 0, fontSize: 66, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{c}<span style={{ color: C.ink, fontWeight: 800 }}>{d}</span></div>
    </div>
  );
};

const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = lin(f, c(1, 0.05), c(2, 0.5));
  const e = p * p * (3 - 2 * p);
  const R3: Pt = [3 * U, 0];
  const corner = add(A, R3);
  return (
    <>
      <Card x={920} y={130} w={940} start={c(0, 0.4)} out={c(1, 0)} size={44}>quarter turn left around A</Card>
      <Eq y={130} start={c(1, 0.25)} tex={'\\rightarrow\\ \\text{becomes}\\ \\uparrow'} />
      <Eq y={225} start={c(1, 0.6)} tex={'\\uparrow\\ \\text{becomes}\\ \\leftarrow'} />
      <Eq y={340} start={c(2, 0.3)} size={52} tex={'3\\text{ right},1\\text{ up}\\ \\to\\ 3\\text{ up},1\\text{ left}'} />
      <Eq y={455} start={c(3, 0.3)} size={64} color={PUR} tex={'AB=AC'} />
      <Eq y={570} start={c(4, 0.4)} size={64} color={PUR} tex={'\\angle A=90^\\circ'} />
      <Stage>
        <Fig arc={0} labO={1}>
          <FigRight o={ease(f, c(4, 0.15), 8)} />
          <Lbl p={bis(A, B, Cc, 118)} text="90°" color={PUR} size={50} o={ease(f, c(4, 0.35), 8)} />
        </Fig>
        <TickM a={A} b={B} o={ease(f, c(3, 0.3), 8)} />
        <TickM a={A} b={Cc} o={ease(f, c(3, 0.3), 8)} />
        <g transform={`rotate(${-90 * e} ${A[0]} ${A[1]})`}>
          <Seg a={A} b={corner} color={GRN} w={12} />
          <Seg a={corner} b={B} color={GRN} w={12} />
          <Hop a={A} b={B} p={1} color={ORG} w={9} />
        </g>
      </Stage>
    </>
  );
};

const Base: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const half = ease(f, c(1, 0.15), 10);
  const final = ease(f, c(2, 0.1), 10);
  return (
    <>
      <Eq y={130} start={c(0, 0.35)} tex={'180-90=90'} />
      <Eq y={235} start={c(1, 0.45)} tex={'90\\div2'} />
      <Eq y={340} start={c(2, 0.12)} size={70} color={OK} tex={'45^\\circ'} />
      <ChoiceRow x={920} y={500} start={c(2, 0.0)} hi={2} hs={c(2, 0.2)} />
      <Chime start={Math.max(0, c(2, 0.85))} />
      <Stage>
        <Fig arc={0} labO={1}>
          <FigRight />
          <Lbl p={bis(A, B, Cc, 118)} text="90°" color={PUR} size={50} />
          <TickM a={A} b={B} />
          <TickM a={A} b={Cc} />
          <Wedge v={B} a={A} b={Cc} r={64} color={GRN} o={half * (1 - final)} sw={8} fill={false} />
          <Wedge v={B} a={A} b={Cc} r={84} color={GRN} o={half * (1 - final)} sw={8} fill={false} />
          <Wedge v={Cc} a={A} b={B} r={64} color={GRN} o={half} sw={8} fill={false} />
          <Wedge v={Cc} a={A} b={B} r={84} color={GRN} o={half} sw={8} fill={false} />
          <Wedge v={B} a={A} b={Cc} r={74} color={OK} o={final} />
          <Lbl p={bis(B, A, Cc, 210)} text="45°" color={OK} size={60} o={final} />
        </Fig>
      </Stage>
    </>
  );
};

const Lengths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ab = win(f, c(1, 0.1), c(2, 0));
  const ac = win(f, c(2, 0.1), c(3, 0));
  const bc = win(f, c(3, 0.1), c(4, 0));
  return (
    <>
      <Card x={920} y={110} w={940} start={c(0, 0.3)} out={c(1, 0.0)} size={46} border={PUR}>
        Pythagorean theorem: {T('a^2+b^2=c^2', 50)}
      </Card>
      <Eq y={115} start={c(1, 0.3)} tex={'AB^2=3^2+1^2=9+1=10'} />
      <Eq y={225} start={c(2, 0.3)} tex={'AC^2=1^2+3^2=10'} />
      <Eq y={335} start={c(3, 0.45)} tex={'BC^2=4^2+2^2=16+4=20'} />
      <Eq y={445} start={c(4, 0.1)} tex={'10+10=20'} color={PUR} />
      <Card x={920} y={545} w={940} start={c(4, 0.45)} size={42} border={PUR}>the two smaller squares add up to the biggest</Card>
      <Eq y={725} start={c(5, 0.2)} out={c(6, 0.2)} size={60} color={OK} tex={'x=45^\\circ'} />
      <Card x={920} y={725} w={940} start={c(6, 0.3)} size={42}>steps don’t swap neatly? check the lengths</Card>
      <Stage>
        <Fig arc={ease(f, c(5, 0.3), 10)} arcColor={OK} arcLbl="45°" glowBA={ab} glowBC={bc}>
          <Seg a={A} b={Cc} color={PUR} w={18} o={ac * 0.55} />
          <FigRight o={ease(f, c(4, 0.3), 8)} />
          <TickM a={A} b={B} o={ease(f, c(5, 0.1), 8)} />
          <TickM a={A} b={Cc} o={ease(f, c(5, 0.1), 8)} />
          <Legs from={B} d1={[-4 * U, 0]} d2={[0, -2 * U]} color={ORG} p1={lin(f, c(3, 0.1), c(3, 0.4))} p2={lin(f, c(3, 0.4), c(3, 0.7))} o={1 - ease(f, c(4, 0), 8)} />
          <Tag p={[480, 650]} text="4 left" bg={ORG} o={ease(f, c(3, 0.25), 8) * (1 - ease(f, c(4, 0), 8))} />
          <Tag p={[100, 440]} text="2 up" bg={ORG} o={ease(f, c(3, 0.55), 8) * (1 - ease(f, c(4, 0), 8))} />
        </Fig>
      </Stage>
    </>
  );
};

/** Our triangle, small, at offset o (scale 0.55). */
const SP = (o: Pt, p: Pt): Pt => [o[0] + 0.55 * (p[0] - 180), o[1] + 0.55 * (p[1] - 290)];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  // 30-60-90 triangle (left zone)
  const L0: Pt = [140, 600], L1: Pt = [520, 600], L2: Pt = [140, 600 - 380 * Math.tan((30 * Math.PI) / 180) * 1.0];
  const t1 = win(f, c(0, 0.45), c(2, 0.0));
  // equilateral (left zone, line 3)
  const E0: Pt = [160, 600], E1: Pt = [460, 600], E2: Pt = [310, 600 - 260];
  const t3 = win(f, c(2, 0.35), c(3, 0));
  // ours, small
  const O: Pt = [1060, 330];
  const sa = SP(O, A), sb = SP(O, B), sc = SP(O, Cc);
  const oursO = ease(f, c(1, 0.35), 10);
  const bcLonger = win(f, c(2, 0.45), c(3, 0));
  const mark = ease(f, c(1, 0.5), 8);
  const lastO = ease(f, c(4, 0.1), 10);
  return (
    <>
      <StrikeChip x={140} y={135} start={c(0, 0.5)} strike={c(0, 0.85)}>30</StrikeChip>
      <StrikeChip x={370} y={135} start={c(0, 0.62)} strike={c(0, 0.95)}>60</StrikeChip>
      <StrikeChip x={600} y={135} start={c(3, 0.2)} strike={c(3, 0.6)}>40</StrikeChip>
      <StrikeChip x={830} y={135} start={c(3, 0.3)} strike={c(3, 0.7)}>50</StrikeChip>
      <Card x={1100} y={135} w={760} start={c(3, 0.55)} size={44} out={c(4, 0)}>close, but close isn’t proof</Card>
      <Eq x={140} y={300} start={c(4, 0.15)} size={64} tex={'40+50=90'} color={PUR} />
      <div style={{ position: 'absolute', left: 140, top: 420, display: 'flex', alignItems: 'center', gap: 20, opacity: lastO }}>
        <div style={{ position: 'relative', border: `7px solid ${RED}`, color: RED, background: C.card, borderRadius: 28, padding: '4px 30px', fontSize: 72, fontWeight: 900 }}>
          ∠B = ∠C
        </div>
      </div>
      <Card x={140} y={580} w={860} start={c(4, 0.5)} size={44} border={RED}>equal sides can’t face different angles</Card>
      <Stage>
        {/* 30-60-90 */}
        <g opacity={t1}>
          <path d={`M ${L0[0]} ${L0[1]} L ${L1[0]} ${L1[1]} L ${L2[0]} ${L2[1]} Z`} fill={ORG} fillOpacity={0.1} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <Sq v={L0} a={L1} b={L2} s={40} color={C.ink} />
          <Lbl p={[L1[0] - 135, L1[1] - 28]} text="30°" color={ORG} size={48} />
          <Lbl p={[L2[0] + 62, L2[1] + 125]} text="60°" color={ORG} size={48} />
          <TickM a={L0} b={L1} n={1} color={RED} o={mark} />
          <TickM a={L0} b={L2} n={2} color={RED} o={mark} />
          <Lbl p={[310, 690]} text="short sides differ" color={RED} size={44} o={mark} />
        </g>
        {/* equilateral */}
        <g opacity={t3}>
          <path d={`M ${E0[0]} ${E0[1]} L ${E1[0]} ${E1[1]} L ${E2[0]} ${E2[1]} Z`} fill={ORG} fillOpacity={0.1} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <TickM a={E0} b={E1} /><TickM a={E1} b={E2} /><TickM a={E2} b={E0} />
          <Lbl p={[310, 690]} text="all sides match" color={ORG} size={44} />
        </g>
        {/* ours */}
        <g opacity={oursO}>
          <path d={`M ${sa[0]} ${sa[1]} L ${sb[0]} ${sb[1]} L ${sc[0]} ${sc[1]} Z`} fill={PUR} fillOpacity={0.06} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={sb} b={sc} color={RED} w={14} o={bcLonger} />
          <TickM a={sa} b={sb} o={mark} color={PUR} len={16} />
          <TickM a={sa} b={sc} o={mark} color={PUR} len={16} />
          <Lbl p={[sa[0], sa[1] + 50]} text="A" size={46} />
          <Lbl p={[sb[0] + 44, sb[1]]} text="B" size={46} />
          <Lbl p={[sc[0], sc[1] - 46]} text="C" size={46} />
          <Tag p={[mid(sb, sc)[0] + 140, mid(sb, sc)[1] - 90]} text="BC is longer" bg={RED} size={38} o={bcLonger} />
          <Lbl p={[sb[0] + 40, sb[1] - 70]} text="40°" color={RED} size={52} o={lastO} />
          <Lbl p={[sc[0] + 10, sc[1] + 60]} text="50°" color={RED} size={52} o={lastO} />
          <Seg a={[sb[0] + 5, sb[1] - 45]} b={[sb[0] + 75, sb[1] - 95]} color={RED} w={8} o={ease(f, c(4, 0.6), 10)} />
          <Seg a={[sc[0] - 25, sc[1] + 85]} b={[sc[0] + 45, sc[1] + 35]} color={RED} w={8} o={ease(f, c(4, 0.6), 10)} />
          <Lbl p={[1290, 720]} text="ours: equal sides" color={PUR} size={44} o={mark * (1 - bcLonger)} />
        </g>
      </Stage>
    </>
  );
};

const VFig: React.FC<{ arc?: number; q?: boolean; children?: React.ReactNode }> = ({ arc = 0, q = true, children }) => (
  <>
    {Array.from({ length: 6 }, (_, i) => Array.from({ length: 4 }, (_, j) => {
      const p = V(i, j);
      return <circle key={`${i}-${j}`} cx={p[0]} cy={p[1]} r={9} fill={DOT} />;
    }))}
    <path d={`M ${Q[0]} ${Q[1]} L ${P[0]} ${P[1]} L ${R[0]} ${R[1]} Z`} fill={PUR} fillOpacity={0.05} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <Wedge v={Q} a={P} b={R} r={64} color={PUR} o={arc} />
    <Lbl p={bis(Q, P, R, 185)} text="?" color={PUR} size={66} o={arc * (q ? 1 : 0)} />
    <Lbl p={[P[0] - 54, P[1] + 4]} text="P" />
    <Lbl p={[Q[0], Q[1] + 62]} text="Q" />
    <Lbl p={[R[0] + 54, R[1] - 4]} text="R" />
    {children}
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={1000} y={140} start={c(0, 0.45)} size={60} tex={'Q\\to P:\\ 3\\text{ left},2\\text{ up}'} color={GRN} />
      <Eq x={1000} y={260} start={c(1, 0.25)} size={60} tex={'Q\\to R:\\ 2\\text{ right},3\\text{ up}'} color={PUR} />
      <Card x={1000} y={400} w={860} start={c(2, 0.15)} size={50} border={PUR}>What is {T('\\angle PQR', 52)}, in degrees?</Card>
      <Stage>
        <VFig arc={ease(f, c(2, 0.3), 10)}>
          <Legs from={Q} d1={[-3 * 130, 0]} d2={[0, -2 * 130]} color={GRN} p1={lin(f, c(0, 0.1), c(0, 0.45))} p2={lin(f, c(0, 0.45), c(0, 0.8))} w={10} />
          <Legs from={Q} d1={[2 * 130, 0]} d2={[0, -3 * 130]} color={PUR} p1={lin(f, c(1, 0.1), c(1, 0.4))} p2={lin(f, c(1, 0.4), c(1, 0.8))} w={10} />
        </VFig>
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={1000} y={100} w={860} start={6} size={50} border={PUR}>What is {T('\\angle PQR', 52)}, in degrees?</Card>
      <Countdown scene={scene} seconds={5} x={1420} y={540} tick={TICK} />
      <Stage>
        <VFig arc={ease(f, 4, 10)} />
      </Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = lin(f, c(1, 0.1), c(2, 0.2));
  const e = p * p * (3 - 2 * p);
  const corner: Pt = add(Q, [-3 * 130, 0]);
  const pulse = win(f, c(2, 0.45), c(3, 0.0));
  const sqO = ease(f, c(4, 0.1), 8);
  return (
    <>
      <Eq x={1000} y={130} start={c(0, 0.35)} size={56} tex={'3\\text{ left},2\\text{ up}'} color={GRN} />
      <Eq x={1000} y={235} start={c(0, 0.6)} size={56} tex={'2\\text{ right},3\\text{ up}'} color={PUR} />
      <Eq x={1000} y={375} start={c(1, 0.3)} size={52} tex={'\\leftarrow\\ \\text{becomes}\\ \\uparrow'} />
      <Eq x={1000} y={470} start={c(1, 0.65)} size={52} tex={'\\uparrow\\ \\text{becomes}\\ \\rightarrow'} />
      <Card x={1000} y={590} w={860} start={c(2, 0.55)} size={44} border={PUR}>the corner where we turned: Q</Card>
      <Eq x={1000} y={720} start={c(4, 0.1)} size={64} color={OK} tex={'\\angle PQR=90^\\circ'} />
      <Chime start={Math.max(0, c(4, 0.8))} />
      <Stage>
        <VFig arc={1 - sqO} q={f < c(4, 0.1)}>
          <Wedge v={Q} a={P} b={R} r={80} color={PUR} o={pulse} fill={false} />
          <Sq v={Q} a={P} b={R} s={52} color={OK} o={sqO} />
          <Lbl p={bis(Q, P, R, 185)} text="90°" color={OK} size={52} o={sqO} />
        </VFig>
        <g transform={`rotate(${90 * e} ${Q[0]} ${Q[1]})`} opacity={1 - ease(f, c(4, 0), 10)}>
          <Seg a={Q} b={corner} color={GRN} w={12} />
          <Seg a={corner} b={P} color={GRN} w={12} />
          <Hop a={Q} b={P} p={1} color={ORG} w={9} />
        </g>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={920} y={150} w={940} start={c(0, 0.3)} size={48} border={GRN}>count each side as steps across and up</Card>
      <Card x={920} y={370} w={940} start={c(1, 0.2)} size={48} border={PUR}>
        numbers swap + exactly one direction flips
      </Card>
      <Card x={920} y={590} w={940} start={c(1, 0.65)} size={48} border={OK}>
        equal sides, right angle
      </Card>
      <Stage>
        <Fig arc={0}>
          <FigRight o={ease(f, c(1, 0.5), 8)} />
          <TickM a={A} b={B} o={ease(f, c(1, 0.5), 8)} />
          <TickM a={A} b={Cc} o={ease(f, c(1, 0.5), 8)} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Happy dot hopping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-steps': Steps,
  'sol1-turn': Turn,
  'sol1-base': Base,
  sol2: Lengths,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "No Protractor!", the dot grid, the triangle and "?" at B. No answer, no steps.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', <span style={{ color: RED }}>Protractor!</span>]}>
    <svg viewBox="100 230 780 600" style={{ width: '100%', height: '100%' }}>
      <Fig arc={1} arcLbl="?" labO={1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
