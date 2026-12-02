import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, Step, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-octagon-perimeter-twenty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const r = String.raw;
const E = Math.SQRT1_2;
const TEAL = C.primary;
const PURP = C.violet;
const BLUE = C.blue;
const AMB = C.amber;
const GREY = '#b4bbc9';
const LETTER = [TEAL, PURP, BLUE, AMB]; // a b c d

// ---------- geometry (maths coordinates, y up) ----------
const DIRS: Pt[] = [[1, 0], [E, E], [0, 1], [-E, E], [-1, 0], [-E, -E], [0, -1], [E, -E]];
/** Equiangular octagon, sides a b c d a b c d from the bottom-left corner, counter-clockwise: 8 vertices. */
const oct = (a: number, b: number, c: number, d: number): Pt[] => {
  const s = [a, b, c, d, a, b, c, d];
  let x = 0;
  let y = 0;
  const p: Pt[] = [];
  s.forEach((len, i) => {
    p.push([x, y]);
    x += len * DIRS[i][0];
    y += len * DIRS[i][1];
  });
  return p;
};
const LP = oct(2, 1, 4, 3); // the lopsided letter figure
const WP = oct(2, 3, 2, 3); // the winner
const VP = oct(1, 2, 1, 2); // the variant's winner
const RP = oct(2.5, 2.5, 2.5, 2.5); // the regular octagon (not allowed)
const NP = oct(1, 1, 2, 2); // a neutral octagon for the variant question

const view = (ox: number, oy: number, k: number) => (p: Pt): Pt => [ox + p[0] * k, oy - p[1] * k];
const fitView = (pts: Pt[], cx: number, cy: number, size: number) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const k = size / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const mx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const my = (Math.max(...ys) + Math.min(...ys)) / 2;
  return (p: Pt): Pt => [cx + (p[0] - mx) * k, cy - (p[1] - my) * k];
};

const ML = view(400, 775, 82); // letter figure
const MW = view(400, 750, 86); // winner (box scene needs room under it)
const flatSlant = (i: number) => (i % 2 === 0 ? TEAL : PURP);
const letterCol = (i: number) => LETTER[i % 4];

// ---------- small drawing helpers ----------
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

const Oct: React.FC<{ pts: Pt[]; colors?: string[] | string; w?: number | number[]; prog?: number; fill?: string; fillO?: number; o?: number }> = ({
  pts,
  colors = C.ink,
  w = 9,
  prog = 1,
  fill,
  fillO = 0.1,
  o = 1,
}) => {
  if (prog <= 0 || o <= 0) return null;
  return (
    <g opacity={o}>
      {fill && <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={fillO * Math.min(1, prog)} />}
      {pts.map((p, i) => {
        const q = pts[(i + 1) % pts.length];
        const t = Math.max(0, Math.min(1, prog * pts.length - i));
        if (t <= 0) return null;
        return (
          <line key={i} x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * t} y2={p[1] + (q[1] - p[1]) * t} stroke={Array.isArray(colors) ? colors[i] : colors} strokeWidth={Array.isArray(w) ? w[i] : w} strokeLinecap="round" />
        );
      })}
    </g>
  );
};

const cen = (pts: Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
/** Point d px outside the middle of side i. */
const outPt = (pts: Pt[], i: number, d: number): Pt => {
  const p = pts[i];
  const q = pts[(i + 1) % pts.length];
  const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const c = cen(pts);
  const l = Math.hypot(m[0] - c[0], m[1] - c[1]);
  return [m[0] + ((m[0] - c[0]) / l) * d, m[1] + ((m[1] - c[1]) / l) * d];
};
const sideOf = (pts: Pt[], i: number, t = 0.5): Pt => {
  const p = pts[i];
  const q = pts[(i + 1) % pts.length];
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Angle arc at v between directions u1 and u2 (screen unit vectors). */
const Arc: React.FC<{ v: Pt; u1: Pt; u2: Pt; rad: number; color: string; o: number; w?: number }> = ({ v, u1, u2, rad, color, o, w = 6 }) => {
  if (o <= 0) return null;
  const cross = u1[0] * u2[1] - u1[1] * u2[0];
  return (
    <path
      d={`M ${v[0] + rad * u1[0]} ${v[1] + rad * u1[1]} A ${rad} ${rad} 0 0 ${cross > 0 ? 1 : 0} ${v[0] + rad * u2[0]} ${v[1] + rad * u2[1]}`}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      opacity={o}
    />
  );
};
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = unit(t, toward);
  const d2 = unit(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [t[0] + (d1[0] + d2[0]) * s, t[1] + (d1[1] + d2[1]) * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 800, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Fade: React.FC<{ start: number; out?: number; x: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, x, y, w, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', ...s, opacity: o, ...style }}>{children}</div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string }> = ({ x, y, w, h, start, out, color = C.green }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; chime?: boolean }> = ({ x, y, start, color, children, chime }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      {chime && (
        <Sequence from={start} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
      )}
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 12px 30px rgba(0,0,0,0.15)' }}>
          {children}
        </div>
      )}
    </>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; children: React.ReactNode; border?: string; style?: React.CSSProperties }> = ({ x, y, w, start, out, children, border, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const CH: React.ReactNode[] = [
  <Tex key="A" tex={r`12+12\sqrt2`} size={56} />,
  <Tex key="B" tex={r`12+\dfrac{25}{2}\sqrt2`} size={56} />,
  <Tex key="C" tex={r`13+12\sqrt2`} size={56} />,
  <Tex key="D" tex={r`\dfrac{25}{2}+\dfrac{25}{2}\sqrt2`} size={56} />,
  <Tex key="E" tex={r`22+12\sqrt2`} size={56} />,
];

// ---------- scenes ----------
const MR = view(517, 728, 82); // regular octagon, centred near (620, 480)

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = RP.map(MR);
  const x = ease(f, at(scene, 1, 0.05), 8);
  const wob = f > at(scene, 1, 0.05) ? Math.sin((f - at(scene, 1, 0.05)) * 0.7) * 6 * Math.max(0, 1 - (f - at(scene, 1, 0.05)) / 90) : 0;
  return (
    <>
      <Stage>
        <Oct pts={P} colors={GREY} w={10} fill={GREY} fillO={0.12} />
        {P.map((_, i) => (
          <Lbl key={i} p={outPt(P, i, 52)} text="2.5" color={C.muted} size={46} o={ease(f, 0, 6)} />
        ))}
        <XMark at={[620, 480]} size={150} opacity={x} />
      </Stage>
      <Text x={1080} y={190} w={780} size={66} weight={900} style={fadeUp(f, 0)}>
        The tempting move: a <span style={{ color: C.muted }}>regular octagon</span>
      </Text>
      <Fade start={at(scene, 1, 0.1)} x={1080} y={430}>
        <Tex tex={r`20 \div 8 = 2.5`} size={72} />
      </Fade>
      <div style={{ position: 'absolute', left: 1080, top: 580, transform: `rotate(${wob}deg)`, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '18px 36px', fontSize: 50, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, at(scene, 1, 0.5)) }}>
        sides must be whole numbers
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = LP.map(ML);
  const win = (i: number): [number, number] =>
    [[at(scene, 3, 0), at(scene, 3, 0.5)], [at(scene, 3, 0.5), at(scene, 4, 0)], [at(scene, 4, 0), at(scene, 5, 0)], [at(scene, 5, 0), at(scene, 6, 0)], [at(scene, 6, 0), at(scene, 7, 0)]][i] as [number, number];
  const choice = (i: number) => {
    const [a, b] = win(i);
    const hl = ease(f, a, 5) * (1 - ease(f, b, 5));
    return (
      <div key={i} style={{ ...fadeUp(f, at(scene, 3, 0), 10), background: hl > 0.5 ? C.violetSoft : C.card, border: `4px solid ${hl > 0.5 ? PURP : 'transparent'}`, borderRadius: 18, padding: '10px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
        <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>
        {CH[i]}
      </div>
    );
  };
  return (
    <>
      <Stage>
        <Oct pts={P} colors={C.ink} w={9} prog={ease(f, 4, 24)} fill={C.ink} fillO={0.05} />
      </Stage>
      <div style={{ position: 'absolute', left: 740, top: 130, width: 1120, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        An octagon has <Mark on={at(scene, 0, 0.4)}>all eight angles equal</Mark>. Its sides are <Mark on={at(scene, 1, 0.3)}>positive whole numbers</Mark>, and its{' '}
        <Mark on={at(scene, 1, 0.7)}>perimeter is 20</Mark>. What is the <Mark on={at(scene, 2, 0.5)}>largest possible area</Mark>?
      </div>
      <div style={{ position: 'absolute', left: 740, top: 450, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        {[0, 1, 2].map(choice)}
      </div>
      <div style={{ position: 'absolute', left: 1290, top: 450, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        {[3, 4].map(choice)}
      </div>
      <div style={{ position: 'absolute', left: 1330, top: 740, ...fadeUp(f, at(scene, 7, 0.05)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 84, color: PURP }}>Vantee</div>
        <div style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = LP.map(ML);
  return (
    <>
      <Stage>
        <Oct pts={P} colors={C.ink} w={9} fill={C.ink} fillO={0.05} />
        {P.map((v, j) => {
          const prev = P[(j + 7) % 8];
          const next = P[(j + 1) % 8];
          return <Arc key={j} v={v} u1={unit(v, prev)} u2={unit(v, next)} rad={Math.min(40, 0.45 * Math.min(Math.hypot(v[0] - prev[0], v[1] - prev[1]), Math.hypot(v[0] - next[0], v[1] - next[1])))} color={PURP} o={ease(f, at(scene, 1, 0.1 + j * 0.06), 8)} />;
        })}
      </Stage>
      <Eq x={800} y={190} start={at(scene, 0, 0.2)} size={58} tex={r`6\times180^\circ = 1080^\circ`} />
      <Eq x={800} y={320} start={at(scene, 1, 0.1)} size={58} tex={r`1080^\circ \div 8 = 135^\circ`} color={PURP} />
      <Card x={800} y={500} w={1000} start={at(scene, 2, 0.05)}>
        <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.6 }}>
          Sides: <Mark on={at(scene, 2, 0.3)}>whole numbers</Mark>, <Mark on={at(scene, 2, 0.65)}>sum = 20</Mark>
        </div>
      </Card>
    </>
  );
};

const makePause = (seconds: number, prompt: string, pts: Pt[]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const m = fitView(pts, 400, 500, 520);
  const P = pts.map(m);
  return (
    <>
      <Stage>
        <Oct pts={P} colors={C.ink} w={9} fill={C.ink} fillO={0.05} />
      </Stage>
      <Text x={1100} y={150} w={760} size={52} weight={800} align="left" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1420} y={600} tick={TICK} />
    </>
  );
};

const Closing: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = LP.map(ML);
  // L1: a dot walks round; a 45 degree turn arc appears at each corner it passes
  const w0 = at(scene, 0, 0.18);
  const w1 = at(scene, 0, 0.95);
  const u = interpolate(f, [w0, w1], [0, 8], clamp);
  const si = Math.min(7, Math.floor(u));
  const dot: Pt = [P[si][0] + (P[(si + 1) % 8][0] - P[si][0]) * (u - si), P[si][1] + (P[(si + 1) % 8][1] - P[si][1]) * (u - si)];
  const walkO = ease(f, w0 - 6, 6) * (1 - ease(f, at(scene, 1, 0.0), 10));
  const hue = ease(f, at(scene, 1, 0.15), 10); // flat / slanted colouring
  const colors = P.map((_, i) => (hue > 0.5 ? flatSlant(i) : C.ink));
  // slanted-square diagram (L3, L4)
  const sq0: Pt = [840, 520];
  const S = 250;
  const sqO = ease(f, at(scene, 2, 0.1), 10) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const l4 = ease(f, at(scene, 3, 0.1), 10);
  // L8 / L9: balances
  const num = ease(f, at(scene, 7, 0.0), 10);
  const fl = (a: number, b: number, col: string, ws = 18) => ({ o: pulse(f, a, b), col, ws });
  const flashes: { i: number; o: number; col: string }[] = [];
  [0, 4].forEach((i) => flashes.push({ i, o: pulse(f, at(scene, 7, 0.35), at(scene, 7, 0.75)), col: TEAL }));
  [1, 7].forEach((i) => flashes.push({ i, o: pulse(f, at(scene, 8, 0.3), at(scene, 8, 0.6)), col: PURP }));
  [3, 5].forEach((i) => flashes.push({ i, o: pulse(f, at(scene, 8, 0.6), at(scene, 8, 0.9)), col: AMB }));
  [2, 6].forEach((i) => flashes.push({ i, o: pulse(f, at(scene, 9, 0.0), at(scene, 9, 0.2)), col: BLUE }));
  [1, 5].forEach((i) => flashes.push({ i, o: pulse(f, at(scene, 10, 0.3), at(scene, 10, 0.6)), col: PURP }));
  [3, 7].forEach((i) => flashes.push({ i, o: pulse(f, at(scene, 10, 0.6), at(scene, 10, 0.9)), col: AMB }));
  void fl;
  return (
    <>
      <Stage>
        <Oct pts={P} colors={colors} w={9} fill={C.ink} fillO={0.04} />
        {flashes.map((fx) => (
          <Seg key={fx.i} a={P[fx.i]} b={P[(fx.i + 1) % 8]} color={fx.col} w={20} o={fx.o} />
        ))}
        {/* walking arrow + turn arcs */}
        {[1, 2, 3, 4, 5, 6, 7, 8].map((j) => {
          const vv = P[j % 8];
          const d1 = unit(P[j - 1], vv);
          const d2 = unit(vv, P[(j + 1) % 8]);
          const when = w0 + (w1 - w0) * (j / 8);
          const op = ease(f, when, 6) * (1 - ease(f, at(scene, 1, 0.0), 10));
          return (
            <g key={j}>
              <Seg a={vv} b={[vv[0] + d1[0] * 78, vv[1] + d1[1] * 78]} color={C.muted} w={4} o={op} dash="10 9" />
              <Arc v={vv} u1={d1} u2={d2} rad={62} color={C.red} o={op} w={7} />
            </g>
          );
        })}
        {(() => {
          const vv = P[1];
          const d1 = unit(P[0], P[1]);
          const d2 = unit(P[1], P[2]);
          const b: Pt = [d1[0] + d2[0], d1[1] + d2[1]];
          const bl = Math.hypot(b[0], b[1]);
          return <Lbl p={[vv[0] + (b[0] / bl) * 118 + 20, vv[1] + (b[1] / bl) * 118]} text="45°" color={C.red} size={48} o={ease(f, w0 + (w1 - w0) / 8, 6) * (1 - ease(f, at(scene, 1, 0.0), 10))} />;
        })()}
        {walkO > 0 && <circle cx={dot[0]} cy={dot[1]} r={16} fill={C.red} opacity={walkO} />}
        {/* slanted-square diagram */}
        <g opacity={sqO}>
          <path d={`M ${sq0[0]} ${sq0[1]} L ${sq0[0] + S} ${sq0[1]} L ${sq0[0] + S} ${sq0[1] - S} L ${sq0[0]} ${sq0[1] - S} Z`} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="14 12" />
          <Seg a={sq0} b={[sq0[0] + S, sq0[1] - S]} color={PURP} w={12} />
          <Seg a={sq0} b={[sq0[0] + S, sq0[1]]} color={TEAL} w={12} o={l4} />
          <RightMark at={[sq0[0] + S, sq0[1]]} toward={[sq0[0], sq0[1]]} along={[sq0[0] + S, sq0[1] - S]} o={1} s={26} />
          <Lbl p={[sq0[0] + S / 2, sq0[1] + 46]} text="side" color={C.muted} o={1 - l4} />
          <Lbl p={[sq0[0] + S + 68, sq0[1] - S / 2]} text="side" color={C.muted} o={1 - l4} />
          <Lbl p={[sq0[0] + S * 0.68, sq0[1] - S * 0.3]} text="slant" color={PURP} o={1 - l4} />
          <Lbl p={[sq0[0] + S * 0.68, sq0[1] - S * 0.3]} text="3" color={PURP} o={l4} />
          <Lbl p={[sq0[0] + S / 2, sq0[1] + 46]} text="3/√2" color={TEAL} o={l4} />
        </g>
        {/* side numbers for the balance rows */}
        {P.map((_, i) => (
          <Lbl key={i} p={outPt(P, i, 40)} text={String(i + 1)} color={C.ink} size={44} o={num} />
        ))}
        {/* right / left arrows */}
        <Step a={[800, 340]} b={[1220, 340]} label="right" color={AMB} opacity={ease(f, at(scene, 4, 0.2), 10) * (1 - ease(f, at(scene, 7, 0), 10))} dy={-44} />
        <Step a={[1800, 340]} b={[1420, 340]} label="left" color={BLUE} opacity={ease(f, at(scene, 4, 0.45), 10) * (1 - ease(f, at(scene, 7, 0), 10))} dy={-44} />
      </Stage>
      <Fade start={at(scene, 0, 0.1)} out={at(scene, 1, 0)} x={800} y={200}>
        <Text x={0} y={0} w={1000} size={60} weight={900} style={{ position: 'static' }}>
          Every corner: turn <span style={{ color: C.red }}>45°</span>
        </Text>
      </Fade>
      <Fade start={at(scene, 1, 0.15)} out={at(scene, 4, 0)} x={1260} y={190}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Pill x={0} y={0} color={TEAL} style={{ position: 'static', width: 'fit-content' }}>flat or upright</Pill>
          <Pill x={0} y={0} color={PURP} style={{ position: 'static', width: 'fit-content' }}>45° slant</Pill>
        </div>
      </Fade>
      <Eq x={800} y={620} start={at(scene, 2, 0.45)} out={at(scene, 4, 0)} size={52} tex={r`\text{side}\times\sqrt2 = \text{slant}`} />
      <Eq x={800} y={705} start={at(scene, 3, 0.45)} out={at(scene, 4, 0)} size={52} tex={r`\dfrac{3}{\sqrt2} = \dfrac{3\sqrt2}{2}`} />
      <Eq x={800} y={190} start={at(scene, 4, 0.1)} out={at(scene, 7, 0)} size={56} tex={r`\text{right moves} = \text{left moves}`} />
      <Card x={800} y={430} w={470} start={at(scene, 5, 0.1)} out={at(scene, 7, 0)} border={TEAL}>
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>Flat sides move</div>
        <div style={{ fontSize: 52, fontWeight: 900, color: TEAL }}>whole numbers</div>
      </Card>
      <Card x={1330} y={430} w={500} start={at(scene, 5, 0.5)} out={at(scene, 7, 0)} border={PURP}>
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>Slanted sides move</div>
        <div style={{ fontSize: 52, fontWeight: 900, color: PURP }}>√2 amounts</div>
      </Card>
      <Fade start={at(scene, 6, 0.1)} out={at(scene, 7, 0)} x={800} y={650}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 46, fontWeight: 900 }}>√2 is not a fraction</div>
          <div style={{ fontSize: 46, fontWeight: 800, color: C.red }}>so they can't cancel</div>
        </div>
      </Fade>
      <Eq x={800} y={190} start={at(scene, 7, 0.1)} size={64} tex={r`a_1 = a_5`} color={TEAL} />
      <Fade start={at(scene, 7, 0.2)} x={1180} y={200}>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>bottom = top</div>
      </Fade>
      <Eq x={800} y={300} start={at(scene, 8, 0.25)} size={56} tex={r`a_2 + a_8 = a_4 + a_6`} />
      <Eq x={800} y={410} start={at(scene, 9, 0.05)} size={56} tex={r`a_3 = a_7`} color={BLUE} />
      <Eq x={800} y={510} start={at(scene, 9, 0.5)} size={56} tex={r`a_2 + a_4 = a_6 + a_8`} />
      <Eq x={800} y={630} start={at(scene, 10, 0.3)} size={60} color={C.green} tex={r`\Rightarrow\; a_2 = a_6,\; a_4 = a_8`} />
    </>
  );
};

const Letters: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = LP.map(ML);
  const names = ['a', 'b', 'c', 'd', 'a', 'b', 'c', 'd'];
  return (
    <>
      <Stage>
        <Oct pts={P} colors={P.map((_, i) => (f >= at(scene, 0, 0.2) ? letterCol(i) : C.ink))} w={10} fill={C.ink} fillO={0.04} />
        {P.map((_, i) => (
          <Lbl key={i} p={outPt(P, i, 42)} text={names[i]} color={letterCol(i)} size={60} o={ease(f, at(scene, 0, 0.25 + i * 0.07), 8)} />
        ))}
      </Stage>
      <Fade start={at(scene, 0, 0.3)} x={800} y={170}>
        <div style={{ fontSize: 56, fontWeight: 900 }}>
          opposite sides <span style={{ color: PURP }}>equal</span>
        </div>
      </Fade>
      <Eq x={800} y={320} start={at(scene, 1, 0.15)} size={62} tex={r`2(a+b+c+d) = 20`} />
      <Eq x={800} y={450} start={at(scene, 1, 0.55)} size={68} tex={r`a+b+c+d = 10`} color={C.green} />
      <Boxed x={776} y={425} w={720} h={130} start={at(scene, 1, 0.7)} />
    </>
  );
};

// the six tiles of the letter figure (maths coordinates), from the octagon with (a,b,c,d) = (2,1,4,3)
const T_AC: Pt[] = [[E, E], [2 + E, E], [2 + E, 4 + E], [E, 4 + E]];
const T_BD: Pt[] = [[0, 4], [E, 4 + E], [-2 * E, 4 + 4 * E], [-3 * E, 4 + 3 * E]];
const T_AB: Pt[] = [[0, 0], [2, 0], [2 + E, E], [E, E]];
const T_AD: Pt[] = [[E, 4 + E], [2 + E, 4 + E], [2 - 2 * E, 4 + 4 * E], [-2 * E, 4 + 4 * E]];
const T_BC: Pt[] = [[0, 0], [E, E], [E, 4 + E], [0, 4]];
const T_CD: Pt[] = [[0, 0], [0, 4], [-3 * E, 4 + 3 * E], [-3 * E, 3 * E]];

const Tiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = LP.map(ML);
  const tile = (t: Pt[]) => t.map(ML);
  const cut = ease(f, at(scene, 0, 0.1), 40);
  const out8 = at(scene, 7, 0);
  const tc = (t: Pt[]): Pt => cen(tile(t));
  const lean = ease(f, at(scene, 3, 0.1), 14);
  const lab = (i: number) => ease(f, at(scene, 5, 0.55 + i * 0.1), 8);
  // zoomed parallelogram (a = 3, b = 2)
  const Z = view(870, 270, 100);
  const R2 = Math.SQRT2;
  const par: Pt[] = [[0, 0], [3, 0], [3 + R2, R2], [R2, R2]].map((p) => Z(p as Pt));
  const zo = ease(f, at(scene, 4, 0.1), 12) * (1 - ease(f, out8, 10));
  const foot = Z([R2, 0]);
  return (
    <>
      <Stage>
        <Oct pts={P} colors={C.ink} w={9} />
        <Poly pts={tile(T_AC)} color={TEAL} width={4} fill={TEAL} fillOpacity={0.32 * ease(f, at(scene, 1, 0.1), 10)} progress={cut} />
        <Poly pts={tile(T_BD)} color={PURP} width={4} fill={PURP} fillOpacity={0.32 * ease(f, at(scene, 2, 0.1), 10)} progress={cut} />
        {[T_AB, T_AD, T_BC, T_CD].map((t, i) => (
          <Poly key={i} pts={tile(t)} color={AMB} width={4} fill={AMB} fillOpacity={0.3 * lean} progress={cut} />
        ))}
        <Lbl p={tc(T_AC)} text="a·c" color={TEAL} size={56} o={ease(f, at(scene, 1, 0.3), 8)} />
        <Lbl p={tc(T_BD)} text="b·d" color={PURP} size={56} o={ease(f, at(scene, 2, 0.5), 8)} />
        <RightMark at={ML([0, 4 + 0])} toward={ML([E, 4 + E])} along={ML([-3 * E, 4 + 3 * E])} o={ease(f, at(scene, 2, 0.3), 8)} s={24} />
        {['ab', 'ad', 'bc', 'cd'].map((t, i) => (
          <Lbl key={t} p={tc([T_AB, T_AD, T_BC, T_CD][i])} text={t} color={AMB} size={48} o={lab(i) * (1 - ease(f, out8, 10))} />
        ))}
        {/* highlight the a×b tile while it is zoomed */}
        <Poly pts={tile(T_AB)} color={AMB} width={10} progress={pulse(f, at(scene, 4, 0.05), at(scene, 5, 0.6))} />
        <g opacity={zo}>
          <Poly pts={par} color={AMB} width={8} fill={AMB} fillOpacity={0.25} />
          <Seg a={par[3]} b={foot} color={C.ink} w={6} dash="12 10" />
          <RightMark at={foot} toward={Z([3, 0])} along={par[3]} o={1} s={22} />
          <Lbl p={[(par[0][0] + par[1][0]) / 2, par[0][1] + 44]} text="a" color={TEAL} />
          <Lbl p={[(par[1][0] + par[2][0]) / 2 + 40, (par[1][1] + par[2][1]) / 2 + 10]} text="b" color={PURP} />
          <Lbl p={[foot[0] + 105, (foot[1] + par[3][1]) / 2]} text="b/√2" color={C.ink} size={48} o={ease(f, at(scene, 4, 0.5), 8)} />
        </g>
      </Stage>
      <Eq x={800} y={340} start={at(scene, 5, 0.1)} out={out8} size={50} tex={r`\text{area} = a\times\dfrac{b}{\sqrt2} = \dfrac{ab}{\sqrt2}`} />
      <Eq x={800} y={495} start={at(scene, 5, 0.6)} out={out8} size={50} tex={r`\dfrac{ab}{\sqrt2},\ \dfrac{ad}{\sqrt2},\ \dfrac{cb}{\sqrt2},\ \dfrac{cd}{\sqrt2}`} />
      <Eq x={800} y={650} start={at(scene, 6, 0.1)} out={out8} size={50} tex={r`\dfrac{ab+ad+cb+cd}{\sqrt2}=\dfrac{(a+c)(b+d)}{\sqrt2}`} />
      <Eq x={800} y={230} start={at(scene, 7, 0.15)} size={52} tex={r`\text{Area}=\underbrace{ac+bd}_{\text{whole part}}+\underbrace{\dfrac{(a+c)(b+d)}{\sqrt2}}_{\sqrt2\text{ part}}`} />
      <Boxed x={776} y={190} w={1080} h={300} start={at(scene, 7, 0.3)} />
    </>
  );
};

const TABLE: { p: number; whole: number; coef: string; val: string }[] = [
  { p: 2, whole: 17, coef: '8', val: '28.31' },
  { p: 3, whole: 14, coef: '10.5', val: '28.85' },
  { p: 4, whole: 13, coef: '12', val: '29.97' },
  { p: 5, whole: 12, coef: '12.5', val: '29.68' },
  { p: 6, whole: 13, coef: '12', val: '29.97' },
  { p: 7, whole: 14, coef: '10.5', val: '28.85' },
  { p: 8, whole: 17, coef: '8', val: '28.31' },
];

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PL = LP.map(ML);
  const PW = WP.map(MW);
  const wo = ease(f, at(scene, 5, 0.1), 12);
  const lo = 1 - wo;
  const clearA = at(scene, 3, 0);
  const clearB = at(scene, 5, 0);
  const clearC = at(scene, 8, 0);
  const clearD = at(scene, 9, 0);
  return (
    <>
      <Stage>
        <Oct pts={PL} colors={C.ink} w={9} o={lo} fill={C.ink} fillO={0.04} />
        <Oct pts={PW} colors={PW.map((_, i) => flatSlant(i))} w={10} o={wo} fill={C.ink} fillO={0.04} />
        {PW.map((_, i) => (
          <Lbl key={i} p={outPt(PW, i, 46)} text={i % 2 === 0 ? '2' : '3'} color={flatSlant(i)} size={54} o={ease(f, at(scene, 5, 0.45 + i * 0.05), 8)} />
        ))}
      </Stage>
      <Eq x={900} y={150} start={at(scene, 0, 0.15)} size={50} tex={r`p=a+c`} color={TEAL} />
      <Eq x={1200} y={150} start={at(scene, 0, 0.45)} size={50} tex={r`q=b+d`} color={PURP} />
      <Eq x={1500} y={150} start={at(scene, 0, 0.75)} size={50} tex={r`p+q=10`} />
      <Eq x={900} y={250} start={at(scene, 1, 0.2)} size={54} tex={r`\dfrac{pq}{\sqrt2} = \dfrac{pq}{2}\sqrt2`} />
      <Eq x={900} y={390} start={at(scene, 2, 0.3)} out={clearA} size={54} tex={r`2\times3 = 6`} color={C.green} />
      <Eq x={1270} y={390} start={at(scene, 2, 0.55)} out={clearA} size={54} tex={r`1\times4 = 4`} color={C.muted} />
      <Fade start={at(scene, 2, 0.75)} out={clearA} x={900} y={490}>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.green }}>close parts win</div>
      </Fade>
      <Eq x={900} y={390} start={at(scene, 3, 0.1)} out={clearB} size={46} tex={r`p=q=5:\quad ac=bd=2\cdot3=6`} />
      <Eq x={900} y={490} start={at(scene, 4, 0.2)} out={clearB} size={50} tex={r`6+6+\dfrac{25}{2}\sqrt2 = 12+\dfrac{25}{2}\sqrt2`} />
      <Eq x={900} y={380} start={at(scene, 5, 0.15)} out={clearC} size={50} tex={r`p=4,\ q=6:\quad a=c=2,\ b=d=3`} />
      <Eq x={900} y={470} start={at(scene, 6, 0.2)} out={clearC} size={50} tex={r`4+9+12\sqrt2 = 13+12\sqrt2`} color={C.green} />
      <Eq x={900} y={550} start={at(scene, 7, 0.1)} out={clearC} size={50} tex={r`+1\ \text{whole},\quad -\dfrac{\sqrt2}{2}`} />
      <Eq x={900} y={675} start={at(scene, 7, 0.55)} out={clearC} size={50} tex={r`\dfrac{\sqrt2}{2}\approx 0.71 < 1`} color={C.green} />
      <Eq x={900} y={400} start={at(scene, 8, 0.1)} out={clearD} size={48} tex={r`p=3,\ q=7:\quad 1\cdot2+3\cdot4=14`} />
      <Eq x={900} y={490} start={at(scene, 8, 0.45)} out={clearD} size={50} tex={r`14+\dfrac{21}{2}\sqrt2`} color={C.red} />
      <Fade start={at(scene, 8, 0.7)} out={clearD} x={1300} y={505}>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.red }}>smaller</div>
      </Fade>
      {TABLE.map((t, i) => {
        const win = t.p === 4 || t.p === 6;
        return (
          <Eq key={t.p} x={880} y={385 + i * 66} start={at(scene, 9, 0.05 + i * 0.07)} size={48} color={win ? C.green : C.ink} tex={r`p=${t.p}:\quad ${t.whole}+${t.coef}\sqrt2\approx ${t.val}`} />
        );
      })}
      <Answer x={1780} y={350} value="C" start={at(scene, 9, 0.95)} chime={CHIME} />
      <Fade start={at(scene, 9, 0.96)} x={1290} y={265}>
        <Tex tex={r`13+12\sqrt2`} size={52} color={C.green} />
      </Fade>
      <Confetti x={1780} y={350} start={at(scene, 9, 0.96)} seed={5} />
    </>
  );
};

const BoxScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PW = WP.map(MW);
  const x0 = -3 * E;
  const x1 = 2 + 3 * E;
  const y1 = 2 + 6 * E;
  const B: Pt[] = [[x0, 0], [x1, 0], [x1, y1], [x0, y1]].map((p) => MW(p as Pt));
  const corners: Pt[][] = [
    [[2, 0], [x1, 0], [x1, 3 * E]],
    [[x1, 2 + 3 * E], [x1, y1], [2, y1]],
    [[0, y1], [x0, y1], [x0, 2 + 3 * E]],
    [[0, 0], [x0, 0], [x0, 3 * E]],
  ].map((t) => t.map((p) => MW(p as Pt)));
  const sq: Pt[] = [[2, 0], [x1, 0], [x1, 3 * E], [2, 3 * E]].map((p) => MW(p as Pt));
  const cs = (i: number) => (i === 0 ? ease(f, at(scene, 3, 0.2), 10) : ease(f, at(scene, 4, 0.15 + i * 0.08), 10));
  const by = MW([0, 0])[1] + 26;
  const bx = (x: number) => MW([x, 0])[0];
  const dim = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Stage>
        <Oct pts={PW} colors={PW.map((_, i) => flatSlant(i))} w={10} fill={C.ink} fillO={0.04} />
        <Poly pts={B} color={C.ink} width={6} progress={ease(f, at(scene, 0, 0.2), 30)} />
        {corners.map((t, i) => (
          <Poly key={i} pts={t} color={C.red} width={4} fill={C.red} fillOpacity={0.35} progress={cs(i)} />
        ))}
        <Poly pts={sq} color={C.ink} width={5} dashed progress={ease(f, at(scene, 3, 0.45), 12)} />
        <Lbl p={cen(corners[0])} text="9/4" color={C.red} size={44} o={ease(f, at(scene, 3, 0.7), 8) * (1 - ease(f, at(scene, 4, 0.2), 8))} />
        {/* bottom edge split 3/√2 | 2 | 3/√2 */}
        <g opacity={dim}>
          <Seg a={[bx(x0), by]} b={[bx(0) - 4, by]} color={PURP} w={8} />
          <Seg a={[bx(0) + 4, by]} b={[bx(2) - 4, by]} color={TEAL} w={8} />
          <Seg a={[bx(2) + 4, by]} b={[bx(x1), by]} color={PURP} w={8} />
          <Lbl p={[(bx(x0) + bx(0)) / 2, by + 44]} text="3/√2" color={PURP} size={44} />
          <Lbl p={[(bx(0) + bx(2)) / 2, by + 44]} text="2" color={TEAL} size={48} />
          <Lbl p={[(bx(2) + bx(x1)) / 2, by + 44]} text="3/√2" color={PURP} size={44} />
        </g>
      </Stage>
      <Eq x={880} y={125} start={at(scene, 1, 0.35)} size={48} tex={r`2+2\cdot\dfrac{3}{\sqrt2} = 2+3\sqrt2`} />
      <Eq x={880} y={275} start={at(scene, 2, 0.1)} size={50} tex={r`(2+3\sqrt2)^2 = 4+12\sqrt2+18`} />
      <Eq x={880} y={350} start={at(scene, 2, 0.6)} size={54} tex={r`= 22+12\sqrt2`} />
      <Eq x={880} y={420} start={at(scene, 3, 0.6)} size={50} tex={r`\dfrac12\cdot\dfrac{3^2}{2} = \dfrac94`} color={C.red} />
      <Eq x={880} y={578} start={at(scene, 4, 0.3)} size={50} tex={r`4\cdot\dfrac94 = 9`} color={C.red} />
      <Eq x={880} y={692} start={at(scene, 4, 0.6)} size={50} tex={r`22+12\sqrt2-9 = 13+12\sqrt2`} color={C.green} />
      <Fade start={at(scene, 5, 0.15)} x={880} y={778}>
        <div style={{ display: 'flex', gap: 24 }}>
          <div style={{ background: PURP, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 40, fontWeight: 900 }}>Box &amp; cut: one shape</div>
          <div style={{ background: TEAL, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 40, fontWeight: 900 }}>Tiles: every shape</div>
        </div>
      </Fade>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; title: string; children: React.ReactNode; fig: React.ReactNode }> = ({ x, y, start, title, children, fig }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 810, height: 340, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: `4px solid ${C.red}`, ...s }}>
        <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 44, fontWeight: 900, color: C.red }}>{title}</div>
        <div style={{ position: 'absolute', left: 330, top: 84, whiteSpace: 'nowrap', display: 'flex', flexDirection: 'column', gap: 6 }}>{children}</div>
      </div>
      <div style={{ position: 'absolute', left: x, top: y, opacity: s.opacity }}>
        <svg width={810} height={340} viewBox="0 0 810 340">{fig}</svg>
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => at(scene, i, 0.05);
  // E: the winner with its box, corners still on
  const mE = fitView(WP, 165, 200, 230);
  const xE0 = -3 * E;
  const xE1 = 2 + 3 * E;
  const yE1 = 2 + 6 * E;
  const cornersE: Pt[][] = [
    [[2, 0], [xE1, 0], [xE1, 3 * E]],
    [[xE1, 2 + 3 * E], [xE1, yE1], [2, yE1]],
    [[0, yE1], [xE0, yE1], [xE0, 2 + 3 * E]],
    [[0, 0], [xE0, 0], [xE0, 3 * E]],
  ];
  const poly = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
  // D: regular octagon
  const mD = fitView(RP, 165, 200, 230);
  // B: the 5 + 5 split, (a,b,c,d) = (2,2,3,3)
  const BP = oct(2, 2, 3, 3);
  const mB = fitView(BP, 165, 200, 230);
  // A: flat 1 and 3, slanted 3 and 3
  const AP = oct(1, 3, 3, 3);
  const mA = fitView(AP, 165, 200, 230);
  return (
    <>
      <TrapCard
        x={110}
        y={130}
        start={s(0)}
        title="Choice E"
        fig={
          <g>
            <polygon points={poly(WP.map(mE))} fill={C.ink} fillOpacity={0.04} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            {cornersE.map((t, i) => (
              <polygon key={i} points={poly(t.map((p) => mE(p)))} fill={C.red} fillOpacity={0.35} stroke={C.red} strokeWidth={3} />
            ))}
            <polygon points={poly([[xE0, 0], [xE1, 0], [xE1, yE1], [xE0, yE1]].map((p) => mE(p as Pt)))} fill="none" stroke={C.ink} strokeWidth={5} />
          </g>
        }
      >
        <Tex tex={r`(2+3\sqrt2)^2`} size={44} color={C.red} />
        <Tex tex={r`= 22+12\sqrt2`} size={44} color={C.red} />
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>corners still on</div>
      </TrapCard>
      <TrapCard
        x={970}
        y={130}
        start={s(1)}
        title="Choice D"
        fig={
          <g>
            <polygon points={poly(RP.map(mD))} fill={GREY} fillOpacity={0.12} stroke={GREY} strokeWidth={7} strokeLinejoin="round" />
            <XMark at={[165, 200]} size={80} opacity={ease(f, s(1) + 14, 8)} />
          </g>
        }
      >
        <Tex tex={r`20\div 8 = 2.5`} size={44} color={C.red} />
        <Tex tex={r`\dfrac{25}{2}+\dfrac{25}{2}\sqrt2`} size={44} color={C.red} />
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>not whole numbers</div>
      </TrapCard>
      <TrapCard
        x={110}
        y={490}
        start={s(2)}
        title="Choice B"
        fig={<polygon points={poly(BP.map(mB))} fill={C.ink} fillOpacity={0.05} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />}
      >
        <Tex tex={r`6+6+\dfrac{25}{2}\sqrt2`} size={44} color={C.red} />
        <Tex tex={r`\approx 29.68 < 29.97`} size={44} color={C.red} />
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>the five-and-five split</div>
      </TrapCard>
      <TrapCard
        x={970}
        y={490}
        start={s(3)}
        title="Choice A"
        fig={<polygon points={poly(AP.map(mA))} fill={C.ink} fillOpacity={0.05} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />}
      >
        <Tex tex={r`1\cdot3+3\cdot3+\dfrac{4\cdot6}{2}\sqrt2`} size={40} color={C.red} />
        <Tex tex={r`= 12+12\sqrt2`} size={44} color={C.red} />
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>flat sides 1 and 3</div>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = fitView(NP, 400, 500, 520);
  const P = NP.map(m);
  return (
    <>
      <Stage>
        <Oct pts={P} colors={C.ink} w={9} fill={C.ink} fillO={0.05} />
      </Stage>
      <Card x={920} y={260} w={900} start={at(scene, 0, 0.05)} border={PURP}>
        <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.5 }}>
          Equal angles, whole sides, <Mark on={at(scene, 0, 0.35)}>perimeter 12</Mark>. <Mark on={at(scene, 0, 0.7)}>Largest area?</Mark>
        </div>
      </Card>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(330, 700, 105);
  const P = VP.map(m);
  const names = ['1', '2', '1', '2', '1', '2', '1', '2'];
  const fo = ease(f, at(scene, 2, 0.05), 14);
  return (
    <>
      <Stage>
        <Oct pts={P} colors={P.map((_, i) => flatSlant(i))} w={10} fill={C.ink} fillO={0.04} prog={fo} />
        {P.map((_, i) => (
          <Lbl key={i} p={outPt(P, i, 42)} text={names[i]} color={flatSlant(i)} size={52} o={ease(f, at(scene, 2, 0.35 + i * 0.05), 8)} />
        ))}
      </Stage>
      <Eq x={720} y={150} start={at(scene, 0, 0.05)} size={52} tex={r`a+b+c+d = 6`} />
      <Eq x={720} y={250} start={at(scene, 0, 0.35)} size={46} tex={r`p=q=3:\ 1\cdot2+1\cdot2+\dfrac{9}{2}\sqrt2`} />
      <Eq x={720} y={380} start={at(scene, 0, 0.75)} size={50} tex={r`= 4+\dfrac92\sqrt2`} />
      <Eq x={720} y={510} start={at(scene, 1, 0.1)} size={46} tex={r`p=2,\ q=4:\ 1\cdot1+2\cdot2+\dfrac{8}{2}\sqrt2`} color={C.green} />
      <Eq x={720} y={620} start={at(scene, 1, 0.5)} size={52} tex={r`= 5+4\sqrt2`} color={C.green} />
      <Fade start={at(scene, 1, 0.7)} x={1110} y={625}>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.green }}>bigger!</div>
      </Fade>
      <Chip x={720} y={740} start={at(scene, 2, 0.93)} color={C.green} chime>
        <Tex tex={r`5+4\sqrt2`} size={52} color="#fff" />
      </Chip>
      <Confetti x={380} y={470} start={at(scene, 2, 0.9)} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={300} y={230} w={1320} start={at(scene, 0, 0.15)} border={PURP} style={{ textAlign: 'center', padding: '40px 40px' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 14 }}>The big idea</div>
        <div style={{ fontSize: 66, fontWeight: 900 }}>
          <span style={{ color: TEAL }}>whole part</span> = <span style={{ color: TEAL }}>whole part</span>
        </div>
        <div style={{ fontSize: 66, fontWeight: 900, marginTop: 10 }}>
          <span style={{ color: PURP }}>√2 part</span> = <span style={{ color: PURP }}>√2 part</span>
        </div>
      </Card>
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 1, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, 'Whole-number sides, perimeter 20. Largest area?', LP),
  closing: Closing,
  letters: Letters,
  tiles: Tiles,
  split: Split,
  box: BoxScene,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, 'Perimeter 12. Largest area?', NP),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap, a ghost regular octagon with 2.5 sides crossed out, beside a lopsided one. No answer.
export const Thumb: React.FC = () => {
  const mR = view(395 - 1.25 * 52, 240 + 3.018 * 52, 52);
  const PR = RP.map(mR);
  const mL = view(110, 625, 44);
  const PL = LP.map(mL);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Regular?</span>, <span key="b" style={{ color: C.red }}>Not Allowed</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <Oct pts={PL} colors={PURP} w={12} fill={PURP} fillO={0.1} />
        {[1, 3, 5, 7].map((i) => (
          <Lbl key={i} p={outPt(PL, i, 38)} text="?" color={PURP} size={60} />
        ))}
        <Oct pts={PR} colors={GREY} w={12} fill="#f6f7fb" fillO={0.9} />
        {[0, 2, 4, 6].map((i) => (
          <Lbl key={i} p={outPt(PR, i, 50)} text="2.5" color={C.muted} size={46} />
        ))}
        <XMark at={[395, 240]} size={120} opacity={1} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
