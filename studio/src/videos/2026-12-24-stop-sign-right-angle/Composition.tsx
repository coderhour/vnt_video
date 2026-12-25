import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-stop-sign-right-angle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const LET = 'ABCDEFGHIJ';
const D2R = Math.PI / 180;

// ---------- polygon helper (brief.md): corner k = (cx + R sin((2k-1)180/n), cy + R cos((2k-1)180/n)), screen y down ----------
const corner = (n: number, cx: number, cy: number, R: number, k: number): Pt => {
  const a = ((2 * k - 1) * Math.PI) / n;
  return [cx + R * Math.sin(a), cy + R * Math.cos(a)];
};
const unit = (p: Pt, q: Pt): Pt => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
};
const lerpP = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const pts = (n: number, cx: number, cy: number, R: number) => Array.from({ length: n }, (_, k) => corner(n, cx, cy, R, k));
const rotAbout = (p: Pt, c: Pt, deg: number): Pt => {
  const a = deg * D2R;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const arcPt = (cx: number, cy: number, R: number, k: number, n: number, t: number): Pt => {
  // point at fraction t of the way along the arc from corner k to corner k+1 of the circumcircle
  const a = (((2 * k - 1) + 2 * t) * Math.PI) / n;
  return [cx + R * Math.sin(a), cy + R * Math.cos(a)];
};

type Fig = { n: number; cx: number; cy: number; R: number };
const cp = (g: Fig, k: number) => corner(g.n, g.cx, g.cy, g.R, k);

// ---------- drawing pieces ----------
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; op?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 52, op = 1, anchor = 'middle' }) =>
  op <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

const Ln: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; p?: number; op?: number; dash?: string }> = ({ a, b, color = C.ink, w = 8, p = 1, op = 1, dash }) => {
  if (op <= 0 || p <= 0) return null;
  const e = lerpP(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

const Outline: React.FC<{ g: Fig; color?: string; w?: number; op?: number; fill?: string; fillOp?: number; dash?: string }> = ({ g, color = C.ink, w = 7, op = 1, fill = 'none', fillOp = 1, dash }) => {
  const P = pts(g.n, g.cx, g.cy, g.R);
  return <path d={`M ${P.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} fillOpacity={fillOp} stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={op} />;
};

/** Polygon with the bottom side AB thick green. */
const Poly: React.FC<{ g: Fig; op?: number; ab?: boolean; w?: number; color?: string }> = ({ g, op = 1, ab = true, w = 7, color = C.ink }) => (
  <g opacity={op}>
    <Outline g={g} color={color} w={w} fill="#fff" fillOp={0.9} />
    {ab && <Ln a={cp(g, 0)} b={cp(g, 1)} color={C.primary} w={16} />}
  </g>
);

const Lets: React.FC<{ g: Fig; which: number[]; op?: number; size?: number; color?: string; off?: number }> = ({ g, which, op = 1, size = 50, color = C.ink, off = 50 }) => (
  <>
    {which.map((k) => {
      const p = cp(g, k);
      const u = unit([g.cx, g.cy], p);
      return <Lab key={k} p={[p[0] + u[0] * off, p[1] + u[1] * off]} text={LET[k]} size={size} color={color} op={op} />;
    })}
  </>
);

const Dot: React.FC<{ p: Pt; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 10, op = 1 }) => (op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={op} />);

/** Right-angle mark at p between unit directions d1 and d2. */
const RA: React.FC<{ p: Pt; d1: Pt; d2: Pt; s?: number; op?: number; color?: string }> = ({ p, d1, d2, s = 44, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const a: Pt = [p[0] + d1[0] * s, p[1] + d1[1] * s];
  const b: Pt = [p[0] + (d1[0] + d2[0]) * s, p[1] + (d1[1] + d2[1]) * s];
  const c: Pt = [p[0] + d2[0] * s, p[1] + d2[1] * s];
  return <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={op} />;
};
const UP: Pt = [0, -1];
const LEFT: Pt = [-1, 0];

/** Small arc around p from direction d1 to d2 (shorter way). */
const ArcMk: React.FC<{ p: Pt; d1: Pt; d2: Pt; r?: number; color?: string; w?: number; op?: number }> = ({ p, d1, d2, r = 40, color = C.ink, w = 5, op = 1 }) => {
  if (op <= 0) return null;
  const a: Pt = [p[0] + d1[0] * r, p[1] + d1[1] * r];
  const b: Pt = [p[0] + d2[0] * r, p[1] + d2[1] * r];
  const cross = d1[0] * d2[1] - d1[1] * d2[0];
  return <path d={`M ${a.join(' ')} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${b.join(' ')}`} fill="none" stroke={color} strokeWidth={w} opacity={op} />;
};

const Cross: React.FC<{ p: Pt; op?: number; size?: number; color?: string }> = ({ p, op = 1, size = 52, color = C.red }) =>
  op <= 0 ? null : (
    <g stroke={color} strokeWidth={12} strokeLinecap="round" opacity={op}>
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );
const Tick: React.FC<{ p: Pt; op?: number; size?: number }> = ({ p, op = 1, size = 56 }) =>
  op <= 0 ? null : <path d={`M ${p[0] - size * 0.5} ${p[1]} L ${p[0] - size * 0.12} ${p[1] + size * 0.38} L ${p[0] + size * 0.52} ${p[1] - size * 0.4}`} fill="none" stroke={C.green} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;

// ---------- text pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; op?: number }> = ({ y, tex, start, x = 1000, size = 56, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; color: string; start: number; op?: number; children: React.ReactNode; size?: number }> = ({ x, y, color, start, op = 1, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * op, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};
const Note: React.FC<{ x: number; y: number; w?: number; color?: string; start: number; op?: number; size?: number; children: React.ReactNode }> = ({ x, y, w = 860, color = C.ink, start, op = 1, size = 50, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * op, whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; size?: number }> = ({ x, y, start, children, size = 96 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return s <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ scene: Scene; mark?: boolean; y?: number }> = ({ scene, mark, y = 110 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 41, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {mark ? <>For how many integers n with <Mark on={at(scene, 0, 0.55)}>3 ≤ n ≤ 50</Mark> does a regular polygon with n sides have <Mark on={at(scene, 1, 0.3)}>a side perpendicular to one of its diagonals</Mark>?</> : <>For how many integers n with 3 ≤ n ≤ 50 does a regular polygon with n sides have a side perpendicular to one of its diagonals?</>}
    </div>
  );
};
const CH = ['11', '12', '23', '24', '48'];

/** Octagon with the brace from B to E (a side and a diagonal at a right angle). */
const Brace: React.FC<{ g: Fig; ra?: number; dark?: boolean; op?: number }> = ({ g, ra = 0, dark, op = 1 }) => {
  const B = cp(g, 1);
  const E = cp(g, 4);
  return (
    <g opacity={op}>
      <Ln a={B} b={E} color="#fff" w={26} />
      <Ln a={B} b={E} color={C.violet} w={14} />
      <RA p={B} d1={LEFT} d2={UP} s={Math.max(30, g.R / 7)} op={ra} color={dark ? '#fff' : C.ink} />
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 8, cx: 960, cy: 430, R: 330 };
  const inner: Fig = { ...g, R: 292 };
  const s1 = ease(f, at(scene, 1, 0), 24);
  const small = (n: number, cx: number, cy: number, R: number, dx: number) => (
    <g opacity={s1} transform={`translate(${dx * (1 - s1)} 0)`}>
      <Outline g={{ n, cx, cy, R }} color={C.ink} w={8} fill="#fff" fillOp={0.9} />
      <Lab p={[cx, cy + 8]} text="?" size={90} color={C.violet} />
    </g>
  );
  return (
    <Stage>
      <Outline g={g} color="#fff" w={10} fill={C.red} />
      <Outline g={inner} color="#fff" w={8} />
      <Lab p={[960, 430]} text="STOP" size={150} color="#fff" op={0.35} />
      <Ln a={cp(g, 0)} b={cp(g, 1)} color="#fff" w={30} />
      <Ln a={cp(g, 0)} b={cp(g, 1)} color={C.primary} w={18} />
      <Brace g={g} dark ra={pop(f, at(scene, 0, 0.55))} />
      {small(3, 330, 430, 150, -260)}
      {small(5, 1590, 290, 130, 260)}
      {small(6, 1590, 610, 130, 260)}
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 8, cx: 1400, cy: 440, R: 260 };
  return (
    <>
      <Stage>
        <g opacity={ease(f, 4, 14)}>
          <Poly g={g} />
          <Brace g={g} />
        </g>
      </Stage>
      <QCard scene={scene} mark />
      <div style={{ position: 'absolute', left: 60, top: 520, width: 880, ...fadeUp(f, at(scene, 2, 0)) }} />
      <Choices x={60} y={560} start={(i) => (i < 3 ? at(scene, 2, 0.35 + 0.2 * i) : at(scene, 3, 0.1 + 0.3 * (i - 3)))} items={CH} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 8, cx: 500, cy: 440, R: 300 };
  const P = pts(8, g.cx, g.cy, g.R);
  const t0 = ease(f, at(scene, 0, 0.45), 16);
  const l1 = ease(f, at(scene, 1, 0.1), 16);
  const pulse = ease(f, at(scene, 1, 0.55), 8) * (0.65 + 0.35 * Math.sin(f / 4));
  const l2 = ease(f, at(scene, 2, 0.15), 14);
  const ac = 1 - 0.7 * l2;
  return (
    <>
      <Stage>
        <Poly g={g} />
        {/* equal sides (tick marks) and equal corners (small arcs) */}
        <g opacity={t0}>
          {P.map((p, k) => {
            const q = P[(k + 1) % 8];
            const m = lerpP(p, q, 0.5);
            const d = unit(p, q);
            const nx = -d[1] * 18;
            const ny = d[0] * 18;
            return <line key={k} x1={m[0] - nx} y1={m[1] - ny} x2={m[0] + nx} y2={m[1] + ny} stroke={C.ink} strokeWidth={6} />;
          })}
          {P.map((p, k) => (
            <ArcMk key={k} p={p} d1={unit(p, P[(k + 1) % 8])} d2={unit(p, P[(k + 7) % 8])} r={34} color={C.violet} w={5} />
          ))}
        </g>
        <Ln a={P[0]} b={P[2]} color={C.violet} w={9} p={l1} op={ac} />
        <Ln a={P[0]} b={P[1]} color={C.red} w={20} op={pulse > 0 ? 0.9 * (1 - l2) : 0} />
        <Ln a={P[1]} b={P[4]} color={C.violet} w={9} p={l2} />
        <RA p={P[1]} d1={LEFT} d2={UP} op={ease(f, at(scene, 2, 0.3), 8)} />
        <Lets g={g} which={[0, 1, 2]} />
        <Lets g={g} which={[4]} op={l2} />
      </Stage>
      <Tag x={980} y={130} color={C.violet} start={at(scene, 1, 0.1)} size={46}>A to C: a diagonal ✓</Tag>
      <Tag x={980} y={250} color={C.red} start={at(scene, 1, 0.55)} size={46}>A to B: next door, a side ✗</Tag>
      <Tag x={980} y={400} color={C.primary} start={at(scene, 2, 0.3)} size={46}>one pair is enough</Tag>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => (
  <>
    {variant ? (
      <VariantCard />
    ) : (
      <>
        <QCard scene={scene} y={110} />
        <Choices x={60} y={560} start={(i) => 6 + i * 3} items={CH} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1440} y={620} tick={TICK} />
  </>
);

const VariantCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 110, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 41, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      For how many integers n with 3 ≤ n ≤ <b>100</b> does a regular polygon with n sides have a side that makes a <b>45°</b> angle with one of its diagonals?
    </div>
  );
};

const SolFlat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 6, cx: 500, cy: 440, R: 300 };
  const drop = 1 - ease(f, 4, 22);
  const t1 = at(scene, 1, 0.1);
  const rot = 60 * ease(f, t1, 24) + 60 * ease(f, t1 + 40, 24);
  const rotating = f >= t1 && f < at(scene, 2, 0);
  const l2 = ease(f, at(scene, 2, 0.35), 18);
  const l3 = ease(f, at(scene, 3, 0), 12);
  const main = 1 - l3;
  const A = cp(g, 0);
  const B = cp(g, 1);
  const T: Fig = { n: 3, cx: 300, cy: 440, R: 220 };
  const Sq: Fig = { n: 4, cx: 720, cy: 440, R: 240 };
  const sq = pts(4, Sq.cx, Sq.cy, Sq.R);
  return (
    <>
      <Stage>
        <g opacity={main} transform={`translate(0 ${-90 * drop})`}>
          <g opacity={ease(f, 2, 8)}>
            <Ln a={[130, B[1] + 18]} b={[870, B[1] + 18]} color={C.muted} w={10} />
            <g transform={`rotate(${rot} ${g.cx} ${g.cy})`}>
              <Outline g={g} color={C.ink} w={7} fill="#fff" fillOp={0.9} />
              {!rotating && rot === 0 && <Ln a={A} b={B} color={C.primary} w={16} />}
            </g>
            {rotating || rot > 0 ? <Ln a={A} b={B} color={C.primary} w={16} /> : null}
            <Lets g={g} which={[0, 1]} op={rotating ? 0 : 1} />
          </g>
        </g>
        {/* upright guide on AB */}
        <g opacity={l2 * main}>
          <Ln a={B} b={[B[0], B[1] - 270]} color={C.violet} w={7} dash="16 12" />
          <path d={`M ${B[0] - 20} ${B[1] - 250} L ${B[0]} ${B[1] - 290} L ${B[0] + 20} ${B[1] - 250} Z`} fill={C.violet} />
        </g>
        {/* triangle and square fail */}
        <g opacity={l3}>
          <Poly g={T} />
          <Poly g={Sq} />
          <Ln a={sq[0]} b={sq[2]} color={C.violet} w={8} />
          <Ln a={sq[1]} b={sq[3]} color={C.violet} w={8} />
          <Cross p={[410, 645]} op={ease(f, at(scene, 3, 0.55), 10)} />
          <Cross p={[830, 645]} op={ease(f, at(scene, 3, 0.6), 10)} />
        </g>
      </Stage>
      <Eq y={130} start={at(scene, 2, 0.4)} op={main} size={56} tex="\text{perpendicular to } AB" x={1000} />
      <Eq y={240} start={at(scene, 2, 0.6)} op={main} size={56} tex="=\ \text{straight up}" x={1000} />
      <Note x={220} y={610} w={300} start={at(scene, 3, 0.2)} op={l3} size={52}>n = 3</Note>
      <Note x={650} y={610} w={300} start={at(scene, 3, 0.2)} op={l3} size={52}>n = 4</Note>
      <Note x={150} y={740} w={420} color={C.muted} start={at(scene, 3, 0.35)} op={l3} size={44}>0 diagonals</Note>
      <Note x={560} y={740} w={420} color={C.muted} start={at(scene, 3, 0.4)} op={l3} size={44}>both slant</Note>
    </>
  );
};

const SolEven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 6, cx: 500, cy: 460, R: 270 };
  const A = cp(g, 0);
  const B = cp(g, 1);
  const D = cp(g, 3);
  const E = cp(g, 4);
  const ray = ease(f, at(scene, 0, 0.3), 36);
  const l1 = ease(f, at(scene, 1, 0), 10);
  const spin = 180 * ease(f, at(scene, 2, 0.25), 56);
  const l3 = ease(f, at(scene, 3, 0), 12);
  const l4 = ease(f, at(scene, 4, 0), 14);
  const main = 1 - l4;
  const c: Pt = [g.cx, g.cy];
  const gA = rotAbout(A, c, spin);
  const gB = rotAbout(B, c, spin);
  const Sq: Fig = { n: 4, cx: 290, cy: 440, R: 230 };
  const Hx: Fig = { n: 6, cx: 800, cy: 440, R: 230 };
  return (
    <>
      <Stage>
        <g opacity={main}>
          <Poly g={g} />
          <Ln a={B} b={D} p={ray} color={l1 > 0.5 ? C.violet : C.ink} w={l1 > 0.5 ? 10 : 6} dash={l1 > 0.5 ? undefined : '14 10'} />
          <RA p={B} d1={LEFT} d2={UP} op={l1} />
          {spin > 0 && <Ln a={gA} b={gB} color={C.primary} w={16} op={0.95} />}
          {spin > 0 && <Dot p={gA} color={C.primary} r={10} />}
          <Ln a={A} b={E} color={C.ink} w={5} dash="14 10" p={ease(f, at(scene, 3, 0.3), 14)} />
          <Ln a={B} b={D} color={C.violet} w={5} dash="14 10" p={1} op={l3 > 0.01 ? 1 : 0} />
          <Dot p={D} color={C.violet} r={ray > 0.95 ? 14 : 0.1} />
          <Lets g={g} which={[0, 1]} />
          <Lets g={g} which={[3]} op={ease(f, at(scene, 0, 0.8), 8)} />
          <Lets g={g} which={[4]} op={l3} />
        </g>
        <g opacity={l4}>
          <Poly g={Sq} />
          <Ln a={cp(Sq, 1)} b={cp(Sq, 2)} color={C.violet} w={14} />
          <Lets g={Sq} which={[0, 1, 2]} size={48} off={46} />
          <Poly g={Hx} />
          <Ln a={cp(Hx, 1)} b={cp(Hx, 3)} color={C.violet} w={12} />
          <Lets g={Hx} which={[0, 1, 3]} size={48} off={46} />
        </g>
      </Stage>
      <Tag x={1000} y={160} color={C.green} start={at(scene, 1, 0.25)} op={main} size={50}>n = 6 ✓</Tag>
      <Note x={1000} y={300} w={860} start={at(scene, 3, 0.2)} op={l3 * main} size={52}>n even → flat top,</Note>
      <Note x={1000} y={370} w={860} start={at(scene, 3, 0.35)} op={l3 * main} size={52}>right above the bottom</Note>
      <Note x={100} y={705} w={420} color={C.red} start={at(scene, 4, 0.25)} op={l4} size={50}>a side ✗</Note>
      <Note x={740} y={725} w={520} color={C.green} start={at(scene, 4, 0.6)} op={l4} size={50}>a diagonal ✓</Note>
    </>
  );
};

const SolOdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 5, cx: 500, cy: 465, R: 255 };
  const P = pts(5, g.cx, g.cy, g.R);
  const l0 = ease(f, at(scene, 0, 0.35), 12);
  const l1 = ease(f, at(scene, 1, 0.1), 14);
  const l2 = ease(f, at(scene, 2, 0.15), 14);
  const l3t = ease(f, at(scene, 3, 0.2), 50);
  const l4 = ease(f, at(scene, 4, 0.2), 14);
  const l5 = ease(f, at(scene, 5, 0.05), 14);
  const circ: Fig = { n: 40, cx: 1400, cy: 440, R: 260 };
  const circOp = l2 * (1 - l5);
  const pq = (t: number): [Pt, Pt] => {
    const bump = 46 * Math.sin(Math.PI * t);
    return [
      [1553 - bump, 230 + 420 * t],
      [1553 + bump, 650 - 420 * t],
    ];
  };
  const [pp, qq] = pq(l3t);
  const tickA = [18, 54, 90, 126, 162, 198, 234, 270, 306, 342];
  const outA = (deg: number): Pt => [1400 + 300 * Math.cos(deg * D2R), 440 - 300 * Math.sin(deg * D2R)];
  const dim = 1 - 0.55 * l2 * (1 - l5);
  const flip = P.map((p): Pt => [p[0], 930 - p[1]]);
  return (
    <>
      <Stage>
        <g opacity={dim}>
          <Poly g={g} />
          <g opacity={l1}>
            <Ln a={[500, 190]} b={[500, 740]} color={C.muted} w={5} dash="14 10" />
            <Ln a={P[4]} b={P[2]} color={C.violet} w={5} dash="8 8" />
            <Dot p={P[4]} color={C.violet} /> <Dot p={P[2]} color={C.violet} />
            <Dot p={P[0]} color={C.primary} /> <Dot p={P[1]} color={C.primary} />
          </g>
          <g opacity={l0}>
            <circle cx={P[3][0]} cy={P[3][1]} r={30} fill="none" stroke={C.violet} strokeWidth={7} />
          </g>
          <Lets g={g} which={[0, 1]} />
          <Lets g={g} which={[3]} op={l0} />
        </g>
        {/* pretend chord in a bare circle */}
        <g opacity={circOp}>
          <circle cx={circ.cx} cy={circ.cy} r={circ.R} fill="#fff" fillOpacity={0.9} stroke={C.ink} strokeWidth={7} />
          <Ln a={[1553, 230]} b={[1553, 650]} color={C.violet} w={7} dash="14 10" />
          <Ln a={[1100, 440]} b={[1700, 440]} color={C.muted} w={5} dash="10 8" op={ease(f, at(scene, 3, 0.05), 10)} />
          <Dot p={l3t > 0 ? pp : [1553, 230]} color={C.violet} r={14} />
          <Dot p={l3t > 0 ? qq : [1553, 650]} color={C.primary} r={14} />
          <Lab p={[1603, 180]} text="P" color={C.violet} size={50} op={l3t < 0.02 ? 1 : 0} />
          <Lab p={[1603, 700]} text="Q" color={C.primary} size={50} op={l3t < 0.02 ? 1 : 0} />
          <g opacity={l4}>
            {tickA.map((d) => {
              const p: Pt = [1400 + 260 * Math.cos(d * D2R), 440 - 260 * Math.sin(d * D2R)];
              const q: Pt = [1400 + 285 * Math.cos(d * D2R), 440 - 285 * Math.sin(d * D2R)];
              return <line key={d} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
            })}
            <path d={`M ${outA(54).join(' ')} A 300 300 0 0 1 ${outA(-54).join(' ')}`} fill="none" stroke={C.violet} strokeWidth={6} strokeDasharray="12 8" />
            <path d={`M ${outA(-54)[0] - 4} ${outA(-54)[1] - 30} L ${outA(-54)[0] + 4} ${outA(-54)[1] + 6} L ${outA(-54)[0] - 28} ${outA(-54)[1] - 4} Z`} fill={C.violet} />
          </g>
        </g>
        {/* the flipped ghost */}
        <g opacity={l5}>
          <path d={`M ${flip.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={C.red} strokeWidth={9} strokeDasharray="22 12" strokeLinejoin="round" />
          <Cross p={[500, 465]} size={80} />
        </g>
      </Stage>
      <Tag x={980} y={130} color={C.primary} start={at(scene, 0, 0.15)} op={1 - l1} size={46}>flat bottom</Tag>
      <Tag x={980} y={250} color={C.violet} start={at(scene, 0, 0.5)} op={1 - l1} size={46}>a point on top</Tag>
      <Eq y={170} x={980} start={at(scene, 1, 0.55)} op={1 - l2} tex="5 = 2 + 2 + 1" size={72} />
      <Tag x={1190} y={95} color={C.violet} start={at(scene, 2, 0.5)} op={circOp * (1 - l4)} size={44}>pretend</Tag>
      <Tag x={1030} y={745} color={C.violet} start={at(scene, 4, 0.5)} op={circOp} size={40}>one on a corner → all of them</Tag>
      <Note x={1000} y={260} w={800} color={C.red} start={at(scene, 5, 0.5)} op={l5} size={64}>n odd: never</Note>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 6, cx: 380, cy: 440, R: 250 };
  const s2 = f >= at(scene, 0, 0.55);
  const s4 = f >= at(scene, 0, 0.82);
  const tok = (t: string, struck: boolean) => (
    <span style={{ color: struck ? C.red : C.ink, textDecoration: struck ? 'line-through' : 'none', textDecorationThickness: 6 }}>{t}</span>
  );
  return (
    <>
      <Stage>
        <Poly g={g} />
        <Ln a={cp(g, 1)} b={cp(g, 3)} color={C.violet} w={10} />
        <Lets g={g} which={[0, 1, 3]} size={48} off={46} />
      </Stage>
      <Tag x={900} y={110} color={C.violet} start={at(scene, 0, 0.1)} size={44}>25 even numbers</Tag>
      <div style={{ position: 'absolute', left: 900, top: 200, fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.12)) }}>
        {tok('2', s2)}, {tok('4', s4)}, 6, 8, …, 48, 50
      </div>
      <Note x={900} y={330} w={900} color={C.red} start={at(scene, 0, 0.55)} size={46}>2: not a polygon</Note>
      <Note x={900} y={400} w={900} color={C.red} start={at(scene, 0, 0.82)} size={46}>4: only slanted diagonals</Note>
      <Eq x={900} y={520} start={at(scene, 1, 0.1)} size={80} tex="25 - 2 = 23" />
      <Badge x={900} y={660} start={at(scene, 1, 0.55)}>C · 23</Badge>
      <Chime start={at(scene, 1, 0.88)} />
    </>
  );
};

const SolFan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 6, cx: 500, cy: 440, R: 300 };
  const B = cp(g, 1);
  const circ = ease(f, 6, 40);
  const l0 = ease(f, at(scene, 0, 0.45), 12);
  const order = [0, 5, 4, 3, 2];
  const rays = order.map((k, j) => ease(f, at(scene, 1, 0.12 + 0.15 * j), 12));
  const l2 = ease(f, at(scene, 2, 0.15), 14);
  const circLen = 2 * Math.PI * g.R;
  const tint = ['#7b61ff', '#0cc281'];
  return (
    <>
      <Stage>
        <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray={circLen} strokeDashoffset={circLen * (1 - circ)} transform={`rotate(-90 ${g.cx} ${g.cy})`} />
        <Outline g={g} color={C.ink} w={5} />
        <Ln a={cp(g, 0)} b={cp(g, 1)} color={C.primary} w={16} />
        {/* the six arcs, two tints */}
        {Array.from({ length: 6 }, (_, k) => {
          const a = arcPt(g.cx, g.cy, g.R, k, 6, 0);
          const b = arcPt(g.cx, g.cy, g.R, k, 6, 1);
          return <path key={k} d={`M ${a.join(' ')} A ${g.R} ${g.R} 0 0 0 ${b.join(' ')}`} fill="none" stroke={tint[k % 2]} strokeWidth={16} strokeLinecap="butt" opacity={l0 * 0.85} />;
        })}
        {order.map((k, j) => (
          <Ln key={k} a={B} b={cp(g, k)} color={C.violet} w={6} p={rays[j]} />
        ))}
        {/* the gap BF..BE and its arc FE */}
        <g opacity={l2}>
          <path d={`M ${B.join(' ')} L ${cp(g, 5).join(' ')} L ${cp(g, 4).join(' ')} Z`} fill={C.amber} fillOpacity={0.35} />
          <path d={`M ${cp(g, 5).join(' ')} A ${g.R} ${g.R} 0 0 1 ${cp(g, 4).join(' ')}`} fill="none" stroke={C.amber} strokeWidth={26} strokeLinecap="butt" />
        </g>
        <Lets g={g} which={[0, 1, 2, 3, 4, 5]} size={48} off={48} />
      </Stage>
      <Tag x={1000} y={120} color={C.violet} start={at(scene, 0, 0.45)} op={1 - l2} size={46}>n equal arcs</Tag>
      <Tag x={1000} y={215} color={C.amber} start={at(scene, 1, 0.55)} op={1 - l2} size={44}>a fan of 5 lines, 4 gaps</Tag>
      <Eq y={130} start={at(scene, 2, 0.45)} tex="\text{angle} = \dfrac12\,\text{arc}" />
      <Note x={1000} y={280} w={860} color={C.muted} start={at(scene, 2, 0.7)} size={46}>corner on the circle</Note>
      <Eq y={390} start={at(scene, 3, 0.2)} tex="\text{arc} = \dfrac{360^\circ}{n}" />
      <Eq y={590} start={at(scene, 3, 0.62)} color={C.amber} tex="\text{gap} = \dfrac{180^\circ}{n}" />
    </>
  );
};

const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 10, cx: 500, cy: 465, R: 285 };
  const J = 9, H = 7, A = 0, G = 6, B = 1, F = 5;
  // ends hop along the circle: corner -> next corner in opposite directions
  const hop = (t: number, kFrom: number, dir: 1 | -1): Pt => arcPt(g.cx, g.cy, g.R, dir === 1 ? kFrom : kFrom - 1, 10, dir === 1 ? t : 1 - t);
  const h1 = ease(f, at(scene, 0, 0.3), 40);
  const h2 = ease(f, at(scene, 2, 0.1), 40);
  const moving1 = h1 > 0 && h1 < 1;
  const moving2 = h2 > 0 && h2 < 1;
  const l1 = ease(f, at(scene, 1, 0.1), 14);
  const l1o = l1 * (1 - ease(f, at(scene, 2, 0), 10));
  const parMark = (a: Pt, b: Pt, op: number) => {
    const m = lerpP(a, b, 0.5);
    return (
      <g opacity={op} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[0, 24].map((o) => (
          <path key={o} d={`M ${m[0] - 16} ${m[1] + o} L ${m[0]} ${m[1] - 18 + o} L ${m[0] + 16} ${m[1] + o}`} />
        ))}
      </g>
    );
  };
  const JH: [Pt, Pt] = [cp(g, J), cp(g, H)];
  const AG: [Pt, Pt] = [cp(g, A), cp(g, G)];
  const BF: [Pt, Pt] = [cp(g, B), cp(g, F)];
  const stage1 = h1 >= 1; // line AG visible
  const stage2 = h2 >= 1;
  const arc = (k: number) => {
    const a = arcPt(g.cx, g.cy, g.R, k, 10, 0);
    const b = arcPt(g.cx, g.cy, g.R, k, 10, 1);
    return `M ${a.join(' ')} A ${g.R} ${g.R} 0 0 0 ${b.join(' ')}`;
  };
  return (
    <>
      <Stage>
        <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={C.line} strokeWidth={6} />
        <Outline g={g} color={C.ink} w={6} fill="#fff" fillOp={0.85} />
        <Ln a={cp(g, 0)} b={cp(g, 1)} color={C.primary} w={16} />
        {/* line at each stop, never between */}
        {h1 === 0 && <Ln a={JH[0]} b={JH[1]} color={C.violet} w={9} />}
        {h1 > 0 && !stage2 && <Ln a={JH[0]} b={JH[1]} color={C.violet} w={5} op={0.35} dash="10 8" />}
        {stage1 && !(h2 > 0) && <Ln a={AG[0]} b={AG[1]} color={C.violet} w={9} />}
        {h2 > 0 && !stage2 && <Ln a={AG[0]} b={AG[1]} color={C.violet} w={5} op={0.35} dash="10 8" />}
        {stage2 && <Ln a={BF[0]} b={BF[1]} color={C.violet} w={9} />}
        <RA p={cp(g, B)} d1={LEFT} d2={UP} op={ease(f, at(scene, 2, 0.55), 8)} />
        {moving1 && (
          <>
            <Dot p={hop(h1, J, 1)} color={C.violet} r={14} />
            <Dot p={hop(h1, H, -1)} color={C.violet} r={14} />
          </>
        )}
        {moving2 && (
          <>
            <Dot p={hop(h2, A, 1)} color={C.violet} r={14} />
            <Dot p={hop(h2, G, -1)} color={C.violet} r={14} />
          </>
        )}
        <g opacity={l1o}>
          <path d={arc(J)} fill="none" stroke={C.amber} strokeWidth={22} />
          <path d={arc(G)} fill="none" stroke={C.amber} strokeWidth={22} />
          {parMark(JH[0], JH[1], 1)}
          {parMark(AG[0], AG[1], 1)}
        </g>
        <Lets g={g} which={[0, 1, 5, 6, 7, 9]} size={46} off={46} />
      </Stage>
      <Tag x={1000} y={130} color={C.violet} start={at(scene, 0, 0.1)} size={44}>slide both ends one step</Tag>
      <Tag x={1000} y={290} color={C.amber} start={at(scene, 1, 0.3)} size={46}>equal arcs → parallel</Tag>
      <Tag x={1000} y={450} color={C.primary} start={at(scene, 2, 0.5)} size={46}>check the fan at B</Tag>
    </>
  );
};

/** Fan from B: ray j (0..n-2) goes to corner 0 / n-1 / n-2 / ... ; ray angle = j * 180/n measured from BA, turning up. */
const rayDir = (th: number): Pt => [-Math.cos(th * D2R), -Math.sin(th * D2R)];
const lp = (B: Pt, th: number, j: number): Pt => {
  if (j === 0) return [B[0] - 100, B[1] - 30];
  if (th > 90) return [B[0] + 124, B[1] - 183]; // right of side BC, off the line
  const t = th > 90 ? th : th - 16;
  const r = th > 90 ? 250 : 215;
  const d = rayDir(t);
  return [B[0] + d[0] * r, B[1] + d[1] * r];
};
const rayTarget = (n: number, j: number) => (j === 0 ? 0 : n - j);
const SolTest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pent: Fig = { n: 5, cx: 500, cy: 440, R: 300 };
  const sqr: Fig = { n: 4, cx: 500, cy: 440, R: 300 };
  const hex: Fig = { n: 6, cx: 500, cy: 440, R: 300 };
  const eqOp = 1 - ease(f, at(scene, 5, 0), 10);
  const bare = 1 - ease(f, at(scene, 2, 0), 8);
  const fan = (g: Fig, from: number, perRay: number, label: (j: number) => string | null, show90: boolean, big?: number) => {
    const B = cp(g, 1);
    return (
      <g>
        <Poly g={g} />
        {Array.from({ length: g.n - 1 }, (_, j) => {
          const th = (j * 180) / g.n;
          const k = rayTarget(g.n, j);
          const p = ease(f, from + j * perRay, 10);
          const lb = label(j);
          const d = rayDir(th);
          const isBig = big === j;
          return (
            <g key={j}>
              {j > 0 && <Ln a={B} b={cp(g, k)} color={isBig ? C.violet : C.muted} w={isBig ? 10 : 5} p={p} />}
              {lb && <Lab p={lp(B, th, j)} text={lb} size={48} color={isBig ? C.violet : C.ink} op={p} />}
            </g>
          );
        })}
        {show90 && <Ln a={B} b={[B[0], B[1] - 400]} color={C.red} w={6} dash="14 10" p={ease(f, from + 4 * perRay + 6, 14)} />}
        <Lets g={g} which={[0, 1]} />
      </g>
    );
  };
  const l2 = ease(f, at(scene, 2, 0), 8) * (1 - ease(f, at(scene, 3, 0) - 4, 8));
  const l3 = ease(f, at(scene, 3, 0), 8) * (1 - ease(f, at(scene, 4, 0) - 4, 8));
  const l4 = ease(f, at(scene, 4, 0), 8);
  const Bb: Pt = [500, 700];
  const quarter = `M ${Bb[0] - 190} ${Bb[1]} A 190 190 0 0 1 ${Bb[0]} ${Bb[1] - 190}`;
  const row = (a: string, b: string, c: string, y: number, st: number, color = C.ink) => (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', gap: 56, alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, st) }}>
      <div style={{ width: 130 }}><Tex tex={a} size={56} color={color} /></div>
      <div style={{ width: 220 }}><Tex tex={b} size={56} color={color} /></div>
      <div style={{ width: 220 }}><Tex tex={c} size={56} color={color} /></div>
    </div>
  );
  const tb = ease(f, at(scene, 5, 0.05), 12) * (1 - ease(f, at(scene, 6, 0), 8));
  return (
    <>
      <Stage>
        <g opacity={bare * (1 - 0)}>
          <Ln a={[Bb[0] - 330, Bb[1]]} b={Bb} color={C.primary} w={16} />
          <Ln a={Bb} b={[Bb[0], Bb[1] - 360]} color={C.violet} w={9} dash="16 12" />
          <path d={quarter} fill="none" stroke={C.ink} strokeWidth={6} />
          <Lab p={[Bb[0] - 100, Bb[1] - 90]} text="90°" size={54} color={C.violet} op={ease(f, at(scene, 0, 0.35), 10)} />
          <Dot p={Bb} />
          <Lab p={[Bb[0] + 52, Bb[1] + 40]} text="B" size={50} />
        </g>
        <g opacity={l2}>{fan(pent, at(scene, 2, 0.25), 24, (j) => [null, '36°', '72°', '108°'][j], true)}</g>
        <g opacity={l3}>
          {fan(sqr, at(scene, 3, 0.25), 24, (j) => [null, '45°', '90°'][j] ?? null, false, 2)}
          <Ln a={cp(sqr, 1)} b={cp(sqr, 2)} color={C.red} w={14} op={ease(f, at(scene, 3, 0.7), 10)} />
        </g>
        <g opacity={l4}>{fan(hex, at(scene, 4, 0.2), 20, (j) => [null, '30°', '60°', '90°'][j] ?? null, false, 3)}</g>
        <Cross p={[500 - 90, 700 - 380]} op={l2 * ease(f, at(scene, 2, 0.8), 10)} size={60} />
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.3)} op={eqOp} tex="90^\circ = m\ \text{gaps}" />
      <Eq y={250} start={at(scene, 1, 0.1)} op={eqOp} tex="m\cdot\dfrac{180^\circ}{n} = 90^\circ" />
      <Eq y={410} start={at(scene, 1, 0.45)} op={eqOp} tex="180\,m = 90\,n" />
      <Eq y={520} start={at(scene, 1, 0.65)} op={eqOp} color={C.violet} tex="n = 2m" />
      <Tag x={1250} y={535} color={C.violet} start={at(scene, 1, 0.85)} op={eqOp} size={44}>even!</Tag>
      <Note x={1000} y={680} w={860} color={C.red} start={at(scene, 2, 0.8)} op={l2 * eqOp} size={46}>no corner at 90° ✗</Note>
      <Note x={1000} y={680} w={860} color={C.red} start={at(scene, 3, 0.7)} op={l3 * eqOp} size={46}>BC is a side ✗</Note>
      <Note x={1000} y={680} w={860} color={C.green} start={at(scene, 4, 0.8)} op={l4 * eqOp} size={46}>BD is a diagonal ✓</Note>
      {tb > 0 && (
        <div style={{ opacity: tb }}>
          <div style={{ position: 'absolute', left: 1000, top: 110, display: 'flex', gap: 56, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, color: C.muted }}>
            <div style={{ width: 130 }}>n</div>
            <div style={{ width: 220 }}>90° is gap</div>
            <div style={{ width: 220 }}>last gap</div>
          </div>
          {row('4', 'n/2 = 2', 'n-2 = 2', 180, at(scene, 5, 0.12), C.red)}
          {row('6', 'n/2 = 3', 'n-2 = 4', 310, at(scene, 5, 0.2))}
          {row('8', 'n/2 = 4', 'n-2 = 6', 440, at(scene, 5, 0.28))}
        </div>
      )}
      <Note x={1000} y={590} w={860} color={C.red} start={at(scene, 5, 0.2)} op={tb} size={44}>n = 4: same gap, so it is a side</Note>
      <Eq y={660} start={at(scene, 5, 0.55)} op={tb} color={C.green} tex="6, 8, \ldots, 50 \to 23" />
      <Chime start={at(scene, 5, 0.9)} />
      <Tag x={1000} y={280} color={C.primary} start={at(scene, 6, 0.1)} op={ease(f, at(scene, 6, 0), 8)} size={44}>Flat side: SEE the right angle</Tag>
      <Tag x={1000} y={400} color={C.violet} start={at(scene, 6, 0.35)} op={ease(f, at(scene, 6, 0), 8)} size={44}>Fan: any angle</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 1, 0);
  const b0 = at(scene, 2, 0);
  const c0 = at(scene, 3, 0);
  const cD = 1 - ease(f, a0 - 4, 8);
  const cE = ease(f, a0, 8) * (1 - ease(f, b0 - 4, 8));
  const cB = ease(f, b0, 8) * (1 - ease(f, c0 - 4, 8));
  const cA = ease(f, c0, 8);
  const g: Fig = { n: 4, cx: 500, cy: 440, R: 300 };
  const p: Fig = { n: 5, cx: 500, cy: 440, R: 300 };
  const h: Fig = { n: 6, cx: 500, cy: 440, R: 300 };
  const chips = (
    <div style={{ position: 'absolute', left: 980, top: 740, display: 'flex', gap: 18 }}>
      {['A 11', 'B 12', 'C 23', 'D 24', 'E 48'].map((t, i) => {
        const st = i === 2 ? 'ok' : i === 3 ? (f >= 0 ? 'bad' : '') : i === 4 ? (f >= a0 ? 'bad' : '') : i === 1 ? (f >= b0 ? 'bad' : '') : f >= c0 ? 'bad' : '';
        return (
          <div key={t} style={{ background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: 42, fontWeight: 800, border: `5px solid ${st === 'ok' ? C.green : st === 'bad' ? C.red : C.line}`, color: st === 'ok' ? C.green : C.ink, opacity: st === 'bad' ? 0.75 : 1 }}>
            {t}
          </div>
        );
      })}
    </div>
  );
  const Bq = cp(g, 1);
  const th = rayDir(45);
  return (
    <>
      <Stage>
        <g opacity={cD}>
          <Poly g={g} />
          <Ln a={Bq} b={cp(g, 3)} color={C.violet} w={10} p={ease(f, at(scene, 0, 0.5), 14)} />
          <ArcMk p={Bq} d1={LEFT} d2={th} r={110} color={C.ink} w={6} op={ease(f, at(scene, 0, 0.6), 10)} />
          <Lab p={[Bq[0] - 190, Bq[1] - 62]} text="45°" size={52} color={C.violet} op={ease(f, at(scene, 0, 0.65), 10)} />
          <Lets g={g} which={[0, 1, 3]} />
        </g>
        <g opacity={cE}>
          <Poly g={p} />
          <Lets g={p} which={[0, 1, 3]} />
          <Cross p={[500, 440]} size={80} op={ease(f, at(scene, 1, 0.65), 10)} />
        </g>
        <g opacity={Math.max(cA, cB)}>
          <Poly g={h} />
          <Ln a={cp(h, 1)} b={cp(h, 3)} color={C.violet} w={10} op={ease(f, at(scene, 2, 0.3), 12)} />
          <RA p={cp(h, 1)} d1={LEFT} d2={UP} op={ease(f, at(scene, 3, 0.7), 10)} />
          <Lets g={h} which={[0, 1, 3]} />
        </g>
      </Stage>
      {/* D */}
      <Tag x={1000} y={110} color={C.red} start={0} op={cD} size={46}>D · 24</Tag>
      <Eq y={220} start={at(scene, 0, 0.15)} op={cD} tex="4,\,6,\,8,\ldots,50" />
      <Eq y={350} start={at(scene, 0, 0.35)} op={cD} color={C.red} tex="= 24" />
      <Note x={1000} y={490} w={860} color={C.red} start={at(scene, 0, 0.6)} op={cD} size={46}>counts n = 4, the square</Note>
      <Note x={1000} y={570} w={860} color={C.muted} start={at(scene, 0, 0.7)} op={cD} size={46}>its diagonals make 45° with a side</Note>
      {/* E */}
      <Tag x={1000} y={110} color={C.red} start={a0} op={cE} size={46}>E · 48</Tag>
      <Eq y={220} start={at(scene, 1, 0.2)} op={cE} tex="50 - 3 + 1 = 48" />
      <Note x={1000} y={370} w={860} start={at(scene, 1, 0.3)} op={cE} size={46}>every n from 3 to 50</Note>
      <Note x={1000} y={470} w={860} color={C.red} start={at(scene, 1, 0.65)} op={cE} size={46}>flat bottom, pointed top ✗</Note>
      {/* B */}
      <Tag x={1000} y={110} color={C.red} start={b0} op={cB} size={46}>B · 12</Tag>
      <Eq y={220} start={at(scene, 2, 0.2)} op={cB} tex="4,\,8,\,12,\ldots,48" />
      <Eq y={350} start={at(scene, 2, 0.45)} op={cB} color={C.red} tex="= 12" />
      <Note x={1000} y={490} w={860} color={C.red} start={at(scene, 2, 0.6)} op={cB} size={46}>only multiples of 4</Note>
      <Note x={1000} y={570} w={860} color={C.red} start={at(scene, 2, 0.75)} op={cB} size={46}>n = 6 is missed</Note>
      {/* A */}
      <Tag x={1000} y={110} color={C.red} start={c0} op={cA} size={46}>A · 11</Tag>
      <Eq y={220} start={at(scene, 3, 0.15)} op={cA} tex="8,\,12,\ldots,48" />
      <Eq y={350} start={at(scene, 3, 0.35)} op={cA} color={C.red} tex="12 - 1 = 11" />
      <Eq y={490} start={at(scene, 3, 0.7)} op={cA} color={C.red} tex="6,\,10,\,14,\ldots\ \text{are missing}" size={52} />
      {chips}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 8, cx: 1400, cy: 440, R: 260 };
  return (
    <>
      <Stage>
        <Poly g={g} op={ease(f, 6, 14)} />
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 41, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        For how many integers n with 3 ≤ n ≤ <Mark on={at(scene, 0, 0.8)}>100</Mark> does a regular polygon with n sides have a side that makes a <Mark on={at(scene, 0, 0.45)}>45°</Mark> angle with one of its diagonals?
      </div>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sqr: Fig = { n: 4, cx: 500, cy: 440, R: 300 };
  const oct: Fig = { n: 8, cx: 500, cy: 440, R: 300 };
  const l3 = ease(f, at(scene, 3, 0), 10);
  const l4 = ease(f, at(scene, 4, 0), 12);
  const early = 1 - l4;
  const sq = 1 - l3;
  const Bs = cp(sqr, 1);
  const Bo = cp(oct, 1);
  const ds = rayDir(45);
  const dg = rayDir(22.5);
  return (
    <>
      <Stage>
        <g opacity={sq}>
          <Poly g={sqr} />
          <Ln a={Bs} b={cp(sqr, 2)} color={C.muted} w={5} op={ease(f, at(scene, 2, 0.2), 10)} />
          <Ln a={Bs} b={cp(sqr, 3)} color={C.violet} w={11} p={ease(f, at(scene, 2, 0.3), 14)} />
          <ArcMk p={Bs} d1={LEFT} d2={ds} r={110} color={C.ink} w={6} op={ease(f, at(scene, 2, 0.4), 10)} />
          <Lab p={[Bs[0] - 195, Bs[1] - 62]} text="45°" size={52} color={C.violet} op={ease(f, at(scene, 2, 0.45), 10)} />
          <Lets g={sqr} which={[0, 1, 3]} />
        </g>
        <g opacity={l3}>
          <Poly g={oct} />
          {[2, 3, 4, 5].map((k, i) => (
            <Ln key={k} a={Bo} b={cp(oct, k)} color={C.muted} w={5} op={0} />
          ))}
          <Ln a={Bo} b={cp(oct, 7)} color={C.muted} w={6} p={ease(f, at(scene, 3, 0.15), 12)} />
          <Ln a={Bo} b={cp(oct, 6)} color={C.violet} w={11} p={ease(f, at(scene, 3, 0.4), 14)} />
          <ArcMk p={Bo} d1={LEFT} d2={dg} r={100} color={C.ink} w={6} op={ease(f, at(scene, 3, 0.2), 10)} />
          <Lab p={[Bo[0] - 200, Bo[1] - 38]} text="22.5°" size={46} color={C.ink} op={ease(f, at(scene, 3, 0.25), 10)} />
          <ArcMk p={Bo} d1={LEFT} d2={rayDir(45)} r={150} color={C.violet} w={6} op={ease(f, at(scene, 3, 0.45), 10)} />
          <Lab p={[Bo[0] - 140, Bo[1] - 207]} text="45°" size={50} color={C.violet} op={ease(f, at(scene, 3, 0.55), 10)} />
          <Lets g={oct} which={[0, 1, 6, 7]} />
        </g>
      </Stage>
      <Eq y={100} start={at(scene, 0, 0.35)} op={early} tex="m\cdot\dfrac{180^\circ}{n} = 45^\circ" />
      <Eq y={250} start={at(scene, 1, 0.35)} op={early} color={C.violet} tex="n = 4m" />
      <Tag x={1000} y={400} color={C.green} start={at(scene, 2, 0.55)} op={early * sq} size={48}>n = 4 ✓</Tag>
      <Tag x={1000} y={400} color={C.green} start={at(scene, 3, 0.35)} op={early * l3} size={48}>n = 8: a diagonal ✓</Tag>
      <Note x={1000} y={510} w={880} color={C.muted} start={at(scene, 3, 0.7)} op={early * l3} size={48}>gap n/4 comes before</Note>
      <Note x={1000} y={570} w={880} color={C.muted} start={at(scene, 3, 0.75)} op={early * l3} size={48}>the last gap, n − 2</Note>
      <Eq y={130} start={at(scene, 4, 0.1)} op={l4} tex="4,\,8,\,12,\ldots,100" x={980} />
      <Eq y={290} start={at(scene, 4, 0.55)} op={l4} tex="100 \div 4" x={980} />
      <Eq y={290} start={at(scene, 4, 0.85)} op={l4} color={C.green} tex="= 25" x={1230} />
      <Badge x={1000} y={460} start={at(scene, 4, 0.85)}>25</Badge>
      <Chime start={at(scene, 4, 0.92)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Fig = { n: 6, cx: 500, cy: 440, R: 300 };
  const B = cp(g, 1);
  const cardOut = 1 - ease(f, at(scene, 2, 0), 10);
  const tint = ['#7b61ff', '#0cc281'];
  const order = [0, 5, 4, 3, 2];
  const gapOp = (j: number) => ease(f, at(scene, 0, 0.15 + 0.15 * j), 10);
  const sq: Fig = { n: 4, cx: 1400, cy: 580, R: 150 };
  return (
    <>
      <Stage>
        <g opacity={cardOut}>
          <Poly g={g} />
          {order.map((k, j) => (
            <Ln key={k} a={B} b={cp(g, k)} color={C.violet} w={6} p={gapOp(j)} />
          ))}
          {[1, 2, 3, 4].map((j) => {
            const k0 = order[j - 1];
            const k1 = order[j];
            return <path key={j} d={`M ${B.join(' ')} L ${cp(g, k0).join(' ')} L ${cp(g, k1).join(' ')} Z`} fill={tint[j % 2]} fillOpacity={0.3 * gapOp(j)} />;
          })}
          <Lets g={g} which={[0, 1, 2, 3, 4, 5]} size={48} off={48} />
          <g opacity={ease(f, at(scene, 1, 0.6), 12)}>
            <Poly g={sq} />
            <Ln a={cp(sq, 1)} b={cp(sq, 3)} color={C.violet} w={7} />
          </g>
        </g>
      </Stage>
      <Eq y={160} start={at(scene, 1, 0.15)} op={cardOut} color={C.amber} tex="\text{gap} = \dfrac{180^\circ}{n}" x={1000} />
      <Tag x={1180} y={760} color={C.primary} start={at(scene, 1, 0.65)} op={cardOut} size={44}>test the smallest case</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={11} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-flat': SolFlat,
  'sol1-even': SolEven,
  'sol1-odd': SolOdd,
  'sol1-count': SolCount,
  'sol2-fan': SolFan,
  'sol2-slide': SolSlide,
  'sol2-test': SolTest,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): stop-sign octagon, five equal diagonals from B, no mark, no answer.
export const Thumb: React.FC = () => {
  const g: Fig = { n: 8, cx: 340, cy: 320, R: 280 };
  const B = cp(g, 1);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find the', <span key="b" style={{ color: C.red }}>90°</span>]}>
      <svg viewBox="0 0 680 700" style={{ width: '100%', height: '100%' }}>
        <Outline g={g} color="#fff" w={12} fill={C.red} />
        {[3, 4, 5, 6, 7].map((k) => (
          <Ln key={k} a={B} b={cp(g, k)} color="#fff" w={10} />
        ))}
        <Ln a={cp(g, 0)} b={B} color="#fff" w={30} />
        <Ln a={cp(g, 0)} b={B} color={C.primary} w={20} />
        <Lab p={[B[0] + 70, B[1] + 62]} text="?" size={130} color={C.ink} />
      </svg>
    </ThumbFrame>
  );
};
