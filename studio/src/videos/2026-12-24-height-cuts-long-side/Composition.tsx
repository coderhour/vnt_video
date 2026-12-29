import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-height-cuts-long-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = C.ink;
const HBC = C.primary; // long piece HB, and matching pieces
const AHC = C.violet; // short piece AH
const RED = C.red;
const OK = C.green;
const AH = T`\textcolor{#7b61ff}{AH}`;
const HB = T`\textcolor{#0a9a67}{HB}`;

// ---------- word timing ----------
const wordsOf = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene frame where `phrase` starts in line i (its `skip`-th word if given). Throws when the phrase isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = wordsOf(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
/** Last frames of line i: answer chimes go here, after the spoken number. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;
/** 1 between frames a and b, with short ramps. */
const win = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- geometry (px, y down) ----------
type V = [number, number];
const AX = 110, BY = 690, W = 650;
const P_OFF = 280; // AH in px, off scale on purpose (before the pause)
const P_TRUE = (18 / 50) * W;
const V_OFF = 234; // variant, off scale on purpose
const V_TRUE = (9 / 16) * W;
type Pts = { A: V; B: V; C: V; H: V };
/** C stays on the half circle over AB, so its right angle is always true. */
const pts = (hx: number): Pts => ({ A: [AX, BY], B: [AX + W, BY], H: [AX + hx, BY], C: [AX + hx, BY - Math.sqrt(hx * (W - hx))] });
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: V, b: V) => lerp(a, b, 0.5);
/** Point beside the middle of ab, d px to the left of the direction a → b on screen. */
const beside = (a: V, b: V, d: number): V => {
  const m = mid(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [m[0] + ((b[1] - a[1]) / l) * d, m[1] - ((b[0] - a[0]) / l) * d];
};

const Seg: React.FC<{ a: V; b: V; color?: string; w?: number; op?: number; dash?: string }> = ({ a, b, color = INK, w = 8, op = 1, dash }) =>
  op <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} strokeDasharray={dash} />;
const Fill: React.FC<{ p: V[]; color: string; op?: number }> = ({ p, color, op = 1 }) =>
  op <= 0 ? null : <polygon points={p.map((q) => q.join(',')).join(' ')} fill={color} opacity={op * 0.24} />;
const toward = (p: V, q: V, d: number): V => lerp(p, q, d / Math.hypot(q[0] - p[0], q[1] - p[1]));
const Square: React.FC<{ at: V; a: V; b: V; size?: number; color?: string; w?: number; op?: number }> = ({ at, a, b, size = 28, color = INK, w = 5, op = 1 }) => {
  const u = toward(at, a, size), v = toward(at, b, size);
  return op <= 0 ? null : <path d={`M ${u} L ${u[0] + v[0] - at[0]} ${u[1] + v[1] - at[1]} L ${v}`} fill="none" stroke={color} strokeWidth={w} opacity={op} />;
};
/** Angle arc at `at` between the rays to a and b. */
const Arc: React.FC<{ at: V; a: V; b: V; r?: number; color?: string; op?: number }> = ({ at, a, b, r = 58, color = HBC, op = 1 }) => {
  const u = toward(at, a, r), v = toward(at, b, r);
  const cross = (u[0] - at[0]) * (v[1] - at[1]) - (u[1] - at[1]) * (v[0] - at[0]);
  return op <= 0 ? null : <path d={`M ${u} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${v}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={op} />;
};

const Lbl: React.FC<{ p: V; tex: string; op?: number; size?: number; color?: string }> = ({ p, tex, op = 1, size = 48, color = INK }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>
  );

type FigProps = {
  hx: number; alt?: number; ac?: string; bc?: string; acOp?: number; bcOp?: number; ah?: string; hb?: string; ahOp?: number; hbOp?: number;
  ab?: string; abOp?: number; ahGlow?: number; hbGlow?: number; ahColor?: string; hbColor?: string; bcFade?: number;
  svg?: (p: Pts) => React.ReactNode; html?: (p: Pts) => React.ReactNode;
};
/** Triangle ABC with the height CH; `alt` 0→1 drops the height from C to H. */
const Fig: React.FC<FigProps> = ({
  hx, alt = 1, ac = '30', bc = '40', acOp = 1, bcOp = 1, ah = '', hb = '', ahOp = 0, hbOp = 0, ab = '', abOp = 0, ahGlow = 0, hbGlow = 0, ahColor = AHC, hbColor = HBC, bcFade = 0, svg, html,
}) => {
  const p = pts(hx);
  const { A, B, C: Cc, H } = p;
  const hOp = Math.max(0, alt * 4 - 3);
  return (
    <>
      <Stage>
        <Fill p={[A, B, Cc]} color="#9aa3b5" op={0.35} />
        <Seg a={A} b={B} />
        <Seg a={A} b={Cc} />
        <Seg a={Cc} b={B} op={1 - bcFade} />
        <Seg a={Cc} b={B} op={bcFade} color="#b4bac7" dash="4 20" />
        {alt > 0 && <Seg a={Cc} b={lerp(Cc, H, alt)} />}
        <Seg a={A} b={H} color={ahColor} w={16} op={ahGlow} />
        <Seg a={H} b={B} color={hbColor} w={16} op={hbGlow} />
        <Square at={Cc} a={A} b={B} />
        <Square at={H} a={Cc} b={B} op={hOp} />
        {svg?.(p)}
        {[A, B, Cc].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={9} fill={INK} />)}
        <circle cx={H[0]} cy={H[1]} r={9} fill={INK} opacity={hOp} />
        {abOp > 0 && <path d={`M ${A[0]} 766 v 14 H ${B[0]} v -14`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={abOp} />}
      </Stage>
      <Lbl p={[A[0] - 38, A[1] + 6]} tex="A" />
      <Lbl p={[B[0] + 42, B[1] + 6]} tex="B" />
      <Lbl p={[Cc[0], Cc[1] - 42]} tex="C" />
      <Lbl p={[H[0], H[1] + 42]} tex="H" op={hOp} />
      <Lbl p={beside(A, Cc, 52)} tex={ac} op={acOp} size={54} />
      <Lbl p={beside(Cc, B, 52)} tex={bc} op={bcOp} size={54} />
      <Lbl p={[mid(A, H)[0], BY + 44]} tex={ah} op={ahOp} size={52} color={ahColor} />
      <Lbl p={[mid(H, B)[0], BY + 44]} tex={hb} op={hbOp} size={52} color={hbColor} />
      <Lbl p={[mid(A, B)[0], 814]} tex={ab} op={abOp} size={50} />
      {html?.(p)}
    </>
  );
};

/** Copies of the triangles, all turned the same way: marked angle at the left, right angle at the bottom right. */
type Copy = { x: number; y: number; w: number; h: number; names: [string, string, string]; color: string; base?: string; hyp?: string; baseOp?: number; hypOp?: number; from?: V[]; p?: number; pulse?: number };
const CopyTri: React.FC<Copy> = ({ x, y, w, h, names, color, base = '', hyp = '', baseOp = 0, hypOp = 0, from, p = 1, pulse = 0 }) => {
  if (p <= 0) return null;
  const to: V[] = [[x, y], [x + w, y], [x + w, y - h]];
  const [a, r, t] = from ? to.map((q, i) => lerp(from[i], q, p)) : to;
  const lab = from ? Math.max(0, p * 5 - 4) : p;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: from ? Math.min(1, p * 8) : p }}>
      <Stage>
        <Fill p={[a, r, t]} color={color} />
        <polygon points={[a, r, t].map((q) => q.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <Arc at={a} a={r} b={t} r={46 + 10 * pulse} op={lab} />
        <Square at={r} a={a} b={t} size={26 + 8 * pulse} color={pulse > 0.01 ? HBC : INK} w={5 + 4 * pulse} op={lab} />
        <Seg a={a} b={r} color={AHC} w={14} op={baseOp} />
        <Seg a={a} b={t} color={AHC} w={14} op={hypOp} />
      </Stage>
      <Lbl p={[a[0] - 34, a[1] + 6]} tex={names[0]} op={lab} />
      <Lbl p={[r[0] + 36, r[1] + 6]} tex={names[1]} op={lab} />
      <Lbl p={[t[0] + 38, t[1] + 4]} tex={names[2]} op={lab} />
      <Lbl p={[(a[0] + r[0]) / 2, a[1] + 42]} tex={base} op={baseOp} size={50} />
      <Lbl p={beside(a, t, 48)} tex={hyp} op={hypOp} size={50} />
    </div>
  );
};

// ---------- panel ----------
/** One equation; each part appears at its own frame and keeps its place on the shared baseline. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; color?: string }> = ({ x, y, parts, end = INF, size = 60, color = INK }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end + 8) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: size * 0.26, opacity: 1 - ease(f, end, 8) }}>
      {parts.map(([tex, start], i) => <span key={i} style={fadeUp(f, start, 10)}><Tex tex={tex} size={size} color={color} /></span>)}
    </div>
  );
};
const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ tex, start, ...rest }) => <Eq parts={[[tex, start]]} {...rest} />;
const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; solid?: boolean; center?: boolean; size?: number; pulse?: number; pad?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, solid = false, center = false, size = 48, pulse = 0, pad = 6, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${(start <= 0 ? 1 : 0.85 + 0.15 * pop(f, start)) + 0.07 * pulse})`, transformOrigin: center ? '50% 50%' : '0 50%',
      opacity: (start <= 0 ? 1 : ease(f, start, 8)) * (1 - ease(f, end, 8)), whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999,
      padding: `${pad}px 30px`, fontSize: size, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const NotToScale: React.FC<{ y?: number; pulse?: number }> = ({ y = 768, pulse = 0 }) => <Pill x={AX + W / 2} y={y} start={0} center pad={0} color="#6b7280" pulse={pulse}>not drawn to scale</Pill>;
const Chime: React.FC<{ at: number }> = ({ at }) => <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.28} /></Sequence>;

const CHOICES = ['10', '14', '18', '24', '32'];
/** The five choices in a column (values only: A, B, C are points here). */
const Choices: React.FC<{ y0: number; pitch?: number; start?: number; pulse?: number[]; red?: number[]; ok?: number }> = ({ y0, pitch = 100, start = 0, pulse = [], red = [], ok = 0 }) => {
  const f = useCurrentFrame();
  const o = start <= 0 ? 1 : ease(f, start, 10);
  return (
    <>
      {CHOICES.map((c, i) => {
        const pu = pulse[i] ?? 0, r = red[i] ?? 0, g = i === 1 ? ok : 0;
        const border = g > 0.01 ? OK : r > 0.01 ? RED : pu > 0.01 ? C.blue : C.line;
        return (
          <div key={c} style={{ position: 'absolute', left: 890, top: y0 + i * pitch, width: 140, height: 84, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${border}`, background: g > 0.01 ? '#e4f8ec' : r > 0.01 ? '#fdeaea' : '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${1 + 0.1 * pu})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <Tex tex={c} size={52} color={g > 0.01 ? '#128a43' : r > 0.01 ? RED : INK} />
          </div>
        );
      })}
    </>
  );
};

const QCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 126, width: 1800, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '8px 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.22, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: start <= 0 ? 1 : ease(f, start, 10) }}>
      In right triangle <Tex tex="ABC" size={48} /> shown, <Tex tex="CH" size={48} /> is perpendicular to <Tex tex="AB" size={48} />.<br />What is <Tex tex="HB - AH" size={48} />?
    </div>
  );
};
const QY = 318; // choice column under the question card
const FX = 1100; // facts column

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const two = wf(s, 0, 'two pieces');
  return (
    <>
      <Fig hx={P_OFF} alt={ease(f, wf(s, 0, 'cut'), 20)} ahGlow={ease(f, two, 8)} hbGlow={ease(f, wf(s, 0, 'pieces'), 8)} />
      <NotToScale />
      <Row x={1040} y={460} tex={`${HB}-${AH}=\\;?`} size={96} start={wf(s, 0, 'how different')} />
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = wf(s, 1, 'right angle'), n30 = wf(s, 2, 'thirty'), n40 = wf(s, 2, 'forty'), ch = L(s, 3), h = wf(s, 3, 'right angle');
  const hb = wf(s, 4, 'h b'), ah = wf(s, 4, 'a h');
  const nums = ['ten', 'fourteen', 'eighteen', 'twenty four', 'thirty two'].map((w) => wf(s, 4, w));
  return (
    <>
      <Fig hx={P_OFF} hbGlow={win(f, hb, nums[0])} ahGlow={win(f, ah, nums[0])}
        svg={(p) => (
          <>
            <Square at={p.C} a={p.A} b={p.B} size={38} w={11} color={HBC} op={win(f, c, L(s, 2))} />
            <Seg a={p.A} b={p.C} color={HBC} w={16} op={win(f, L(s, 2), wf(s, 2, 'and side'))} />
            <Seg a={p.C} b={p.B} color={HBC} w={16} op={win(f, wf(s, 2, 'side b c'), L(s, 3))} />
            <Seg a={p.C} b={p.H} color={HBC} w={16} op={win(f, ch, L(s, 4))} />
            <Square at={p.H} a={p.C} b={p.B} size={38} w={11} color={HBC} op={win(f, h, L(s, 4))} />
          </>
        )} />
      <NotToScale />
      <QCard start={4} />
      <Choices y0={QY} start={10} pulse={nums.map((n, i) => win(f, n, i < 4 ? nums[i + 1] : n + 26))} />
      <Row x={FX} y={QY} tex={T`\angle C=90^\circ`} start={c} />
      <Row x={FX} y={QY + 100} tex="AC=30" start={n30} />
      <Row x={FX + 340} y={QY + 100} tex="BC=40" start={n40} />
      <Row x={FX} y={QY + 200} tex={T`CH\perp AB`} start={wf(s, 3, 'perpendicular')} />
      <Row x={FX} y={QY + 340} tex={`${HB}-${AH}=\\;?`} size={84} start={hb} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const lo = wf(s, 0, 'longer piece'), sh = wf(s, 0, 'shorter one'), pc = wf(s, 0, 'two pieces');
  const n = wf(s, 1, 'not drawn');
  return (
    <>
      <Fig hx={P_OFF} ahGlow={ease(f, pc, 8)} hbGlow={ease(f, pc, 8)} ah={T`\text{shorter}`} hb={T`\text{longer}`} ahOp={ease(f, sh, 8)} hbOp={ease(f, lo, 8)} />
      <NotToScale pulse={win(f, n, n + 40)} />
      <QCard />
      <Choices y0={QY} />
      <Eq x={FX} y={QY + 60} size={64} parts={[[T`\textcolor{#0a9a67}{\text{longer}}`, lo], ['-', wf(s, 0, 'minus')], [T`\textcolor{#7b61ff}{\text{shorter}}`, sh]]} />
      <Row x={FX} y={QY + 200} tex={`${HB}-${AH}=\\;?`} size={84} start={sh} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig hx={P_OFF} ahGlow={1} hbGlow={1} />
    <NotToScale />
    <QCard />
    <Choices y0={QY} />
    <Countdown scene={scene} seconds={5} x={1470} y={570} tick={TICK} />
  </>
);

const Sol1Long: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const m = ease(f, 4, 34);
  const c = wf(s, 2, 'fifty', 0, 1);
  return (
    <>
      <Fig hx={P_OFF + (P_TRUE - P_OFF) * m} ab="50" abOp={ease(f, c, 8)}
        svg={(p) => (
          <>
            <Seg a={p.A} b={p.B} color={AHC} w={16} op={win(f, wf(s, 0, 'long side'), L(s, 1))} />
            <Seg a={p.A} b={p.C} color={HBC} w={16} op={win(f, L(s, 1), wf(s, 1, 'and forty'))} />
            <Seg a={p.C} b={p.B} color={HBC} w={16} op={win(f, wf(s, 1, 'forty'), L(s, 2))} />
            <Seg a={p.A} b={p.B} color={AHC} w={16} op={ease(f, wf(s, 2, 'so a b'), 8)} />
          </>
        )} />
      <Row x={900} y={140} tex="AC^2+BC^2=AB^2" size={64} start={wf(s, 0, 'pythagoras')} />
      <Eq x={900} y={260} size={64} parts={[['30^2', L(s, 1)], ['=900', wf(s, 1, 'nine hundred')]]} />
      <Eq x={900} y={360} size={64} parts={[['40^2', wf(s, 1, 'forty')], ['=1600', wf(s, 1, 'one thousand')]]} />
      <Eq x={900} y={480} size={64} parts={[['900+1600', L(s, 2)], ['=2500', wf(s, 2, 'two thousand')]]} />
      <Row x={900} y={580} tex="2500=50^2" size={64} start={wf(s, 2, 'fifty squared')} />
      <Row x={900} y={700} tex="AB=50" size={84} start={c} color="#6a4ff0" />
    </>
  );
};

const PY = 464; // base line of the copies
const Sol1Match: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const p0 = pts(P_TRUE);
  const fly = wf(s, 1, 'so two');
  const go = ease(f, fly, 34);
  const angles = win(f, wf(s, 1, 'match'), L(s, 2) + 40);
  const same = wf(s, 2, 'same shape');
  const n30 = wf(s, 3, 'thirty'), n50 = wf(s, 3, 'fifty'), r1 = wf(s, 3, 'three fifths');
  const ah = wf(s, 4, 'a h'), ac = wf(s, 4, 'a c'), n30b = wf(s, 4, 'thirty');
  const x18 = wf(s, 5, 'eighteen');
  return (
    <>
      <Fig hx={P_TRUE} ab="50" abOp={1} ah="18" ahOp={ease(f, x18, 8)} ahGlow={Math.max(win(f, ah, ac), ease(f, L(s, 5), 8))}
        svg={(p) => (
          <>
            <Fill p={[p.A, p.H, p.C]} color={AHC} op={ease(f, wf(s, 0, 'small triangle'), 10)} />
            <Square at={p.H} a={p.C} b={p.A} size={36} w={10} color={HBC} op={win(f, wf(s, 0, 'right angle'), L(s, 1))} />
            <Arc at={p.A} a={p.B} b={p.C} op={ease(f, wf(s, 1, 'corner'), 10)} />
            <Seg a={p.A} b={p.C} color={AHC} w={16} op={Math.max(win(f, wf(s, 3, 'leg'), wf(s, 3, 'long side')), win(f, ac, L(s, 5)))} />
            <Seg a={p.A} b={p.B} color={AHC} w={16} op={win(f, wf(s, 3, 'long side'), r1)} />
          </>
        )} />
      <CopyTri x={960} y={PY} w={240} h={320} names={['A', 'C', 'B']} color="#9aa3b5" p={ease(f, fly + 22, 12)} pulse={angles} base="30" hyp="50" baseOp={ease(f, n30, 8)} hypOp={ease(f, n50, 8)} />
      <CopyTri x={1490} y={PY} w={144} h={192} names={['A', 'H', 'C']} color={AHC} from={[p0.A, p0.H, p0.C]} p={go} pulse={angles} base="AH" hyp="30" baseOp={ease(f, ah, 8)} hypOp={ease(f, n30b, 8)} />
      <Row x={920} y={200} tex={T`\angle H=90^\circ`} start={wf(s, 0, 'right angle')} end={fly} />
      <Row x={920} y={310} tex={T`\angle A\text{ is in both}`} start={wf(s, 1, 'corner')} end={fly} />
      <Pill x={1370} y={620} start={same} end={L(s, 3) + 20} center color={HBC} solid size={60}>same shape = similar</Pill>
      <Eq x={920} y={546} size={56} parts={[[T`\dfrac{30}{50}`, n50], [T`=\dfrac{3}{5}`, r1]]} />
      <Eq x={1430} y={546} size={56} parts={[[T`\dfrac{${AH}}{30}`, n30b], [T`=\dfrac{3}{5}`, L(s, 5)]]} />
      <Row x={920} y={712} tex={T`${AH}=\dfrac{3}{5}\times 30`} size={56} start={wf(s, 5, 'three fifths')} />
      <Row x={1430} y={724} tex={T`${AH}=18`} size={72} start={x18} />
    </>
  );
};

const Sol1Finish: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const x32 = wf(s, 0, 'thirty two'), a = L(s, 2);
  const ok = ease(f, a, 8);
  return (
    <>
      <Fig hx={P_TRUE} ab="50" abOp={1} ah="18" ahOp={1} ahGlow={1} hb="32" hbOp={ease(f, x32, 8)} hbGlow={ease(f, wf(s, 0, 'h b'), 8)} />
      <Choices y0={200} pitch={116} ok={ok} />
      <Row x={FX} y={190} tex={`${HB}=50-18`} size={68} start={wf(s, 0, 'fifty')} />
      <Row x={FX} y={300} tex={`${HB}=32`} size={68} start={x32} />
      <Eq x={FX} y={440} size={64} parts={[[`${HB}-${AH}`, wf(s, 1, 'difference')], ['=32-18', L(s, 1) + 64]]} />
      <Pill x={FX} y={580} start={a} color={OK} solid size={100}><Tex tex={T`14\;\checkmark`} size={100} /></Pill>
      <Chime at={lineEnd(s, 2)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const X = 890;
  const eq = wf(s, 3, 'equal'), so = wf(s, 3, 'so'), sq = wf(s, 4, 'and a square');
  const mv = ease(f, sq, 20);
  const x14 = wf(s, 6, 'fourteen');
  return (
    <>
      <Fig hx={P_TRUE} ab="50" abOp={ease(f, wf(s, 5, 'fifty'), 8)} ahGlow={win(f, wf(s, 3, 'a h'), L(s, 4)) + ease(f, wf(s, 5, 'a h'), 8)} hbGlow={win(f, wf(s, 3, 'h b'), L(s, 4)) + ease(f, wf(s, 5, 'h b'), 8)}
        svg={(p) => (
          <>
            <Fill p={[p.A, p.H, p.C]} color={AHC} op={win(f, wf(s, 0, 'both small'), wf(s, 0, 'share')) + win(f, L(s, 1), L(s, 2))} />
            <Fill p={[p.H, p.B, p.C]} color={HBC} op={win(f, wf(s, 0, 'both small'), wf(s, 0, 'share')) + win(f, L(s, 2), L(s, 3))} />
            <Seg a={p.C} b={p.H} color={C.amber} w={16} op={win(f, wf(s, 0, 'share'), so)} />
          </>
        )} />
      <Pill x={X} y={380} start={wf(s, 0, 'share')} end={wf(s, 1, 'c h')} color={C.amber}><span style={{ color: INK }}><Tex tex="CH" size={50} /> is in both triangles</span></Pill>
      <Eq x={X} y={150} end={sq} parts={[['CH^2', wf(s, 1, 'c h')], ['=30^2', wf(s, 1, 'thirty')], [`-\\;${AH}^2`, wf(s, 1, 'minus')]]} />
      <Eq x={X} y={260} end={sq} parts={[['CH^2', wf(s, 2, 'c h')], ['=40^2', wf(s, 2, 'forty')], [`-\\;${HB}^2`, wf(s, 2, 'minus')]]} />
      <Row x={X} y={390} tex={`40^2-${HB}^2=30^2-${AH}^2`} start={eq} end={sq} />
      <Eq x={X} y={510} end={sq} parts={[[`${HB}^2-${AH}^2`, wf(s, 3, 'h b')], ['=1600', wf(s, 3, 'sixteen')], ['-\\;900', wf(s, 3, 'minus nine')]]} />
      <Row x={X} y={630 - 480 * mv} tex={`${HB}^2-${AH}^2=700`} start={wf(s, 4, 'seven')} />
      <Eq x={X} y={262} size={56} parts={[[`(${HB}+${AH})`, wf(s, 4, 'sum')], [`(${HB}-${AH})=700`, wf(s, 4, 'times their')]]} />
      <Eq x={X} y={380} parts={[[`${HB}+${AH}`, wf(s, 5, 'h b')], ['=50', wf(s, 5, 'fifty')]]} />
      <Eq x={X} y={500} parts={[[`50\\times(${HB}-${AH})`, wf(s, 6, 'fifty times')], ['=700', wf(s, 6, 'seven')]]} />
      <Eq x={X} y={610} size={72} parts={[[`${HB}-${AH}`, wf(s, 6, 'divide')], [T`\textcolor{#128a43}{=14}`, x14]]} />
      <Chime at={lineEnd(s, 6)} />
      <Pill x={X} y={752} start={wf(s, 7, 'when you')} color={HBC} solid>only need the difference? use this</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t18 = L(s, 0) + 52, t32 = L(s, 0) + 142, t24 = L(s, 2), t10 = L(s, 4), l5 = L(s, 5);
  const y0 = 142, d = 138;
  const Note: React.FC<{ i: number; start: number; dy?: number; color?: string; children: React.ReactNode }> = ({ i, start, dy = 0, color = INK, children }) => (
    <div style={{ position: 'absolute', left: 1064, top: y0 + i * d + dy, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, lineHeight: 1.2, color, ...fadeUp(f, start, 8) }}>{children}</div>
  );
  const green = ease(f, wf(s, 5, 'two pieces'), 8);
  const legs = win(f, t10, wf(s, 5, 'two pieces'));
  const l1 = win(f, L(s, 1), t24);
  const on = (n: number) => (f >= n ? 1 : 0);
  return (
    <>
      <Fig hx={P_TRUE} ah="18" hb="32" ahOp={1} hbOp={1} ahGlow={Math.max(win(f, t18, t32), l1, green)} hbGlow={Math.max(win(f, t32, L(s, 1)), l1, green)}
        ahColor={f >= t18 && f < L(s, 1) ? RED : AHC} hbColor={f >= t32 && f < L(s, 1) ? RED : HBC}
        svg={(p) => (
          <>
            <Seg a={p.C} b={p.H} color={RED} w={16} op={win(f, t24, t10)} />
            <Seg a={p.A} b={p.C} color={RED} w={16} op={legs} />
            <Seg a={p.C} b={p.B} color={RED} w={16} op={legs} />
          </>
        )}
        html={(p) => <Lbl p={[p.H[0] + 46, p.H[1] - 130]} tex="24" size={52} color={RED} op={win(f, t24, t10)} />} />
      <Choices y0={y0} pitch={d} red={[on(t10), 0, on(t18), on(t24), on(t32)]} ok={ease(f, wf(s, 1, 'difference'), 8)} />
      <Note i={2} start={wf(s, 0, 'a h')} dy={12}><Tex tex={AH} size={52} />, the short piece</Note>
      <Note i={4} start={wf(s, 0, 'h b')} dy={12}><Tex tex={HB} size={52} />, the long piece</Note>
      <Note i={1} start={wf(s, 1, 'difference')} dy={8}><Tex tex={`${HB}-${AH}`} size={56} /></Note>
      <Note i={3} start={wf(s, 2, 'height')} dy={-24}><Tex tex="CH" size={50} />, the height</Note>
      <Eq x={1064} y={y0 + 3 * d + 44} size={56} parts={[['18^2+24^2', L(s, 2) + 74], ['=30^2', wf(s, 2, 'thirty')]]} />
      <Note i={0} start={wf(s, 4, 'forty')} dy={-20}><Tex tex="40-30=10" size={56} /></Note>
      <Note i={0} start={wf(s, 5, 'legs')} dy={58}>legs, not pieces of <Tex tex="AB" size={50} /></Note>
    </>
  );
};

const VarRows: React.FC<{ a?: number; b?: number; c?: number; d?: number; e?: number }> = ({ a = -20, b = -20, c = -20, d = -20, e = -20 }) => (
  <>
    <Row x={890} y={200} tex={T`\angle C=90^\circ`} start={a} />
    <Row x={890} y={310} tex={T`CH\perp AB`} start={b} />
    <Row x={890} y={440} tex="AC=12" start={c} />
    <Row x={890} y={550} tex="AB=16" start={d} />
    <Row x={890} y={680} tex={`${HB}=\\;?`} size={80} start={e} />
  </>
);
const VLAB = { ac: '12', bc: '', ab: '16', hb: '?' } as const;

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a = wf(s, 0, 'right angle'), b = wf(s, 0, 'perpendicular'), c = wf(s, 1, 'twelve'), d = wf(s, 1, 'sixteen'), e = wf(s, 1, 'how long');
  return (
    <>
      <Fig hx={V_OFF} {...VLAB} acOp={ease(f, c, 8)} abOp={ease(f, d, 8)} hbOp={ease(f, e, 8)} hbGlow={ease(f, e, 8)}
        svg={(p) => (
          <>
            <Square at={p.C} a={p.A} b={p.B} size={38} w={11} color={HBC} op={win(f, a, wf(s, 0, 'and'))} />
            <Seg a={p.C} b={p.H} color={HBC} w={16} op={win(f, wf(s, 0, 'and c h', 1), L(s, 1))} />
          </>
        )} />
      <NotToScale y={190} />
      <VarRows a={a} b={b} c={c} d={d} e={e} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig hx={V_OFF} {...VLAB} abOp={1} hbOp={1} hbGlow={1} />
    <NotToScale y={190} />
    <VarRows />
    <Countdown scene={scene} seconds={5} x={1540} y={480} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const hx = V_OFF + (V_TRUE - V_OFF) * ease(f, 0, 28);
  const p1 = pts(V_TRUE);
  const go = ease(f, wf(s, 0, 'a c h'), 34);
  const tw = wf(s, 1, 'twelve'), sx = wf(s, 1, 'sixteen'), q = wf(s, 1, 'three fourths'), n9 = wf(s, 1, 'nine'), a = L(s, 3);
  const S = 22;
  return (
    <>
      <Fig hx={hx} {...VLAB} abOp={1} ah="9" ahOp={ease(f, n9, 8)} ahGlow={ease(f, wf(s, 1, 'so a h'), 8)} hb={f < a ? '?' : '7'} hbOp={1} hbGlow={1} bcFade={ease(f, wf(s, 4, 'side b c'), 12)}
        svg={(p) => <Fill p={[p.A, p.H, p.C]} color={AHC} op={ease(f, 20, 10)} />} />
      <CopyTri x={960} y={388} w={12 * S} h={Math.sqrt(112) * S} names={['A', 'C', 'B']} color="#9aa3b5" p={ease(f, wf(s, 0, 'a c h') + 22, 12)} base="12" hyp="16" baseOp={ease(f, tw, 8)} hypOp={ease(f, sx, 8)} />
      <CopyTri x={1500} y={388} w={9 * S} h={0.75 * Math.sqrt(112) * S} names={['A', 'H', 'C']} color={AHC} from={[p1.A, p1.H, p1.C]} p={go} base="AH" hyp="12" baseOp={ease(f, wf(s, 1, 'so a h'), 8)} hypOp={ease(f, wf(s, 1, 'so a h'), 8)} />
      <Eq x={920} y={474} size={56} parts={[[T`\dfrac{12}{16}`, sx], [T`=\dfrac{3}{4}`, q]]} />
      <Row x={1370} y={474} tex={T`${AH}=\dfrac{3}{4}\times 12`} size={56} start={wf(s, 1, 'three fourths', 0, 1)} />
      <Row x={920} y={636} tex={`${AH}=9`} start={n9} />
      <Row x={1370} y={636} tex={`${HB}=16-9`} start={wf(s, 2, 'sixteen')} />
      <Pill x={1370} y={736} start={a} color={OK} solid><Tex tex="HB=7" size={56} /></Pill>
      <Chime at={lineEnd(s, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const p0 = pts(P_TRUE);
  const two = wf(s, 0, 'two small'), cp = wf(s, 0, 'copies'), wh = wf(s, 0, 'whole');
  const K = 6.6, y = 470;
  const m = wf(s, 1, 'match'), b = wf(s, 1, 'big triangle');
  return (
    <>
      <Fig hx={P_TRUE} acOp={0} bcOp={0} ahGlow={ease(f, wf(s, 1, 'pieces'), 8)} hbGlow={ease(f, wf(s, 1, 'pieces'), 8)}
        svg={(p) => (
          <>
            <Seg a={p.C} b={p.H} color={C.amber} w={16} op={win(f, wf(s, 0, 'height'), wh)} />
            <Fill p={[p.A, p.H, p.C]} color={AHC} op={ease(f, two, 10)} />
            <Fill p={[p.H, p.B, p.C]} color={HBC} op={ease(f, two, 10)} />
          </>
        )} />
      <CopyTri x={1262} y={y} w={18 * K} h={24 * K} names={['A', 'H', 'C']} color={AHC} from={[p0.A, p0.H, p0.C]} p={ease(f, two, 30)} baseOp={ease(f, m, 8)} hypOp={ease(f, m, 8)} />
      <CopyTri x={930} y={y} w={24 * K} h={32 * K} names={['C', 'H', 'B']} color={HBC} from={[p0.C, p0.H, p0.B]} p={ease(f, cp, 30)} />
      <CopyTri x={1570} y={y} w={30 * K} h={40 * K} names={['A', 'C', 'B']} color="#9aa3b5" p={ease(f, wh, 14)} baseOp={ease(f, b, 8)} hypOp={ease(f, b, 8)} />
      <Eq x={1230} y={610} size={72} parts={[[T`\dfrac{AH}{AC}`, m], [T`=\dfrac{AC}{AB}`, b]]} />
      <SignOff start={wf(s, 2, 'see you') - 8} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-long': Sol1Long, 'sol1-match': Sol1Match, 'sol1-finish': Sol1Finish,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the off-scale figure with 30, 40 and the two pieces in colour. No 50, no answer.
export const Thumb: React.FC = () => {
  const p = pts(P_OFF);
  const t = (q: V, str: string) => <text x={q[0]} y={q[1]} fontFamily={NUNITO} fontWeight={900} fontSize={84} textAnchor="middle" dominantBaseline="central" fill={INK}>{str}</text>;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Longer', 'by How', <span key="r" style={{ color: RED }}>Much?</span>]}>
      <svg viewBox="90 300 690 480" style={{ width: '100%', height: '100%' }}>
        <polygon points={[p.A, p.B, p.C].map((q) => q.join(',')).join(' ')} fill="#fff" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <Seg a={p.C} b={p.H} w={11} />
        <Square at={p.C} a={p.A} b={p.B} size={36} w={7} />
        <Square at={p.H} a={p.C} b={p.B} size={36} w={7} />
        <Seg a={p.A} b={p.H} color={AHC} w={26} />
        <Seg a={p.H} b={p.B} color={HBC} w={26} />
        <circle cx={p.H[0]} cy={p.H[1]} r={17} fill={INK} />
        {t(beside(p.A, p.C, 66), '30')}
        {t(beside(p.C, p.B, 66), '40')}
      </svg>
    </ThumbFrame>
  );
};
