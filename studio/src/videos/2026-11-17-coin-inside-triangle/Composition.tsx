import { createContext, useContext } from 'react';
import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-11-17-coin-inside-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up, same scale on both axes) ----------
const view = (ox: number, oy: number, k: number) => (p: Pt): Pt => [ox + p[0] * k, oy - p[1] * k];
type Map = (p: Pt) => Pt;
const U = 30;
const M0 = view(200, 770, U);
const MapCtx = createContext<Map>(M0);
const useM = () => useContext(MapCtx);

const Cc: Pt = [0, 0];
const B: Pt = [24, 0];
const A: Pt = [0, 18];
const P: Pt = [2, 2];
const Q: Pt = [18, 2];
const R: Pt = [2, 14];
const I: Pt = [6, 6];
const TB: Pt = [6, 0]; // big circle touches the bottom
const TL: Pt = [0, 6]; // ... the left side
const T: Pt = [9.6, 10.8]; // ... the long side (18 from B, 12 from A)
const UQ: Pt = [19.2, 3.6]; // coin at B touches the long side here (6 from B)
const VR: Pt = [3.2, 15.6]; // coin at A touches the long side here (4 from A)
const NRM: Pt = [0.6, 0.8]; // outward normal of the long side (maths)

const BLUE = C.blue;
const GREEN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const DASH = '10 10';
const RX = 1040;

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- the center's path: P -> Q -> R -> P, s = distance travelled from P (total 48) ----------
const posAt = (sRaw: number): Pt => {
  const s = sRaw > 48 ? sRaw - 48 : sRaw;
  if (s <= 16) return [2 + s, 2];
  if (s <= 36) return lerp(Q, R, (s - 16) / 20);
  return lerp(R, P, (s - 36) / 12);
};
/** foot of the perpendicular from the coin's center onto the side it rolls on, and the travel direction in pixels */
const sideAt = (sRaw: number): { foot: Pt; dir: Pt } => {
  const s = sRaw > 48 ? sRaw - 48 : sRaw;
  const c = posAt(s);
  if (s < 16) return { foot: [c[0], 0], dir: [1, 0] };
  if (s < 36) return { foot: [c[0] + 2 * NRM[0], c[1] + 2 * NRM[1]], dir: [-0.8, -0.6] };
  return { foot: [0, c[1]], dir: [0, 1] };
};
const trailPts = (s0: number, s1: number): Pt[] => {
  const pts: Pt[] = [posAt(s0)];
  for (const cs of [16, 36, 48, 64]) if (cs > s0 && cs < s1) pts.push(posAt(cs));
  pts.push(posAt(s1));
  return pts;
};

// ---------- drawing primitives (all inside <Stage>, maths points in, pixels out) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; dash?: string }> = ({ a, b, color = C.ink, w = 7, o = 1, dash }) => {
  const m = useM();
  if (o <= 0) return null;
  const [x1, y1] = m(a);
  const [x2, y2] = m(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) => {
  const m = useM();
  const [x, y] = m(p);
  return o <= 0 ? null : <circle cx={x} cy={y} r={r} fill={color} opacity={o} />;
};

const Lbl: React.FC<{ p: Pt; dx?: number; dy?: number; text: string; color?: string; size?: number; o?: number }> = ({ p, dx = 0, dy = 0, text, color = C.ink, size = 46, o = 1 }) => {
  const m = useM();
  if (o <= 0) return null;
  const [x, y] = m(p);
  return (
    <text x={x + dx} y={y + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
};

const Ring: React.FC<{ p: Pt; color: string; prog: number; r0?: number; r1?: number }> = ({ p, color, prog, r0 = 14, r1 = 54 }) => {
  const m = useM();
  if (prog <= 0 || prog >= 1) return null;
  const [x, y] = m(p);
  return <circle cx={x} cy={y} r={r0 + (r1 - r0) * prog} fill="none" stroke={color} strokeWidth={7} opacity={1 - prog} />;
};

const Poly: React.FC<{ pts: Pt[]; color?: string; w?: number; prog?: number; fill?: string; fo?: number; o?: number; dash?: string }> = ({ pts, color = C.ink, w = 7, prog = 1, fill = 'none', fo = 1, o = 1, dash }) => {
  const m = useM();
  if (prog <= 0 || o <= 0) return null;
  const s = pts.map((p) => m(p).join(',')).join(' ');
  return (
    <polygon
      points={s}
      fill={fill}
      fillOpacity={fo * (dash ? 1 : prog)}
      stroke={color}
      strokeWidth={w}
      strokeLinejoin="round"
      strokeLinecap="round"
      opacity={o}
      pathLength={dash ? undefined : 1}
      strokeDasharray={dash ?? 1}
      strokeDashoffset={dash ? 0 : 1 - prog}
    />
  );
};

const Circ: React.FC<{ c: Pt; r: number; color: string; prog?: number; fo?: number; o?: number; w?: number }> = ({ c, r, color, prog = 1, fo = 0.1, o = 1, w = 6 }) => {
  const m = useM();
  if (prog <= 0 || o <= 0) return null;
  const [x, y] = m(c);
  return <circle cx={x} cy={y} r={r * U} fill={color} fillOpacity={fo * prog} stroke={color} strokeWidth={w} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} transform={`rotate(-90 ${x} ${y})`} />;
};

/** The coin: amber disc with its center marked. */
const Coin: React.FC<{ c: Pt; r?: number; o?: number }> = ({ c, r = 2, o = 1 }) => {
  const m = useM();
  if (o <= 0) return null;
  const [x, y] = m(c);
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r * U} fill={AMB} fillOpacity={0.22} stroke={AMB} strokeWidth={6} />
      <circle cx={x} cy={y} r={8} fill={C.ink} />
    </g>
  );
};

/** n equal tick marks across the middle of segment ab. */
const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color: string; o: number }> = ({ a, b, n, color, o }) => {
  const m = useM();
  if (o <= 0) return null;
  const [x1, y1] = m(a);
  const [x2, y2] = m(b);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};

const unit = (m: Map, from: Pt, to: Pt): Pt => {
  const a = m(from);
  const b = m(to);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number; color?: string }> = ({ at: t, toward, along, o, s = 22, color = C.ink }) => {
  const m = useM();
  if (o <= 0) return null;
  const p = m(t);
  const d1 = unit(m, t, toward);
  const d2 = unit(m, t, along);
  const a: Pt = [p[0] + d1[0] * s, p[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [p[0] + d2[0] * s, p[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

/** n arcs at vertex v between the directions to a and b. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; n: number; o: number; color?: string }> = ({ v, a, b, n, o, color = C.ink }) => {
  const m = useM();
  if (o <= 0) return null;
  const p = m(v);
  const d1 = unit(m, v, a);
  const d2 = unit(m, v, b);
  const sweep = d1[0] * d2[1] - d1[1] * d2[0] > 0 ? 1 : 0;
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={5}>
      {Array.from({ length: n }, (_, i) => {
        const r = 40 + i * 13;
        return <path key={i} d={`M ${p[0] + d1[0] * r} ${p[1] + d1[1] * r} A ${r} ${r} 0 0 ${sweep} ${p[0] + d2[0] * r} ${p[1] + d2[1] * r}`} />;
      })}
    </g>
  );
};

/** A "gap" bracket: segment ab with a label beside it. */
const Gap: React.FC<{ a: Pt; b: Pt; text: string; dx?: number; dy?: number; color?: string; o?: number; dash?: string; size?: number }> = ({ a, b, text, dx = 0, dy = 0, color = C.ink, o = 1, dash, size = 46 }) => (
  <>
    <Seg a={a} b={b} color={color} w={6} o={o} dash={dash} />
    <Lbl p={mid(a, b)} dx={dx} dy={dy} text={text} color={color} o={o} size={size} />
  </>
);

// ---------- the base figure ----------
const BigTri: React.FC<{ prog?: number; o?: number; w?: number; color?: string; letters?: number[]; sides?: number; right?: number }> = ({ prog = 1, o = 1, w = 7, color = C.ink, letters = [0, 0, 0], sides = 0, right = 1 }) => {
  const m = useM();
  const a = m(A);
  const b = m(B);
  const c = m(Cc);
  return (
    <>
      <Poly pts={[Cc, B, A]} color={color} w={w} prog={prog} fill={C.card} fo={1} o={o} />
      <RightMark at={Cc} toward={B} along={A} o={right * prog * o} />
      <Lbl p={[0, 0]} dx={-64} dy={36} text="C" o={letters[2]} size={54} />
      <Lbl p={[24, 0]} dx={40} dy={0} text="B" o={letters[1]} size={54} />
      <Lbl p={[0, 18]} dx={-40} dy={-10} text="A" o={letters[0]} size={54} />
      {sides > 0 && (
        <>
          <Lbl p={[0, 9]} dx={-46} dy={0} text="18" color={BLUE} o={sides} />
          <Lbl p={[12, 0]} dx={0} dy={44} text="24" color={BLUE} o={sides} />
          <Lbl p={[17, 5.25]} dx={0.6 * 52} dy={-0.8 * 52} text="30" color={BLUE} o={sides} />
        </>
      )}
      <g display="none">
        <circle cx={a[0] + b[0] + c[0]} cy={0} r={0} />
      </g>
    </>
  );
};

const Ls = (o: number) => [o, o, o];

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = RX, size = 54, color = C.ink, out }) => {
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

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

type ChipState = { label: string; wrong?: number; right?: number };
const Chips: React.FC<{ x: number; y: number; items: ChipState[]; start?: number }> = ({ x, y, items, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 10) }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ background: bg, color: fg, borderRadius: 18, padding: '12px 22px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};
const CH = ['36', '48', '54', '60', '72'];
const chips = (extra: Record<number, Partial<ChipState>> = {}): ChipState[] => CH.map((label, i) => ({ label, ...extra[i] }));

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t0 = 38;
  const t1 = L - 6;
  const prog = clamp.extrapolateLeft ? Math.max(0, Math.min(1, (f - t0) / (t1 - t0))) : 0;
  const s = 7 + 48 * prog;
  const tc = (cs: number) => t0 + ((cs - 7) / 48) * (t1 - t0);
  const sd = sideAt(s);
  const c = posAt(s);
  const spokeO = ease(f, 22, 10);
  const lblDir = sd.dir;
  const sm = mid(c, sd.foot);
  const corners: [Pt, number][] = [[Q, 16], [R, 36], [P, 48]];
  return (
    <>
      <Stage>
        <BigTri prog={ease(f, 2, 26)} letters={[0, 0, 0]} sides={ease(f, 14, 12)} />
        {f > t0 && <polyline points={trailPts(7, s).map((p) => M0(p).join(',')).join(' ')} fill="none" stroke={GREEN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 14" />}
        {f > t0 && <polyline points={trailPts(7, s).map((p) => M0(p).join(',')).join(' ')} fill="none" stroke={GREEN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />}
        {corners.map(([p, cs]) => (
          <g key={cs}>
            <Dot p={p} color={GREEN} r={11} o={f > tc(cs) ? 1 : 0} />
            <Ring p={p} color={GREEN} prog={(f - tc(cs)) / 18} r0={14} r1={70} />
          </g>
        ))}
        <Coin c={c} o={ease(f, 16, 10)} />
        <Seg a={c} b={sd.foot} color={C.ink} w={6} o={spokeO} />
        <Lbl p={sm} dx={-lblDir[0] * 34} dy={-lblDir[1] * 34} text="2" color={C.ink} o={spokeO} />
      </Stage>
      <Text x={RX} y={330} w={820} size={80} weight={900} style={fadeUp(f, 24)}>
        A round coin,
      </Text>
      <Text x={RX} y={430} w={820} size={80} weight={900} color={GREEN} style={fadeUp(f, 34)}>
        sharp corners?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <BigTri prog={1} sides={1} />
        <Coin c={[9, 2]} o={ease(f, 4, 10)} />
        <Seg a={[9, 2]} b={[9, 0]} w={6} o={ease(f, at(scene, 1, 0.4), 10)} />
        <Lbl p={[9, 1]} dx={-30} dy={0} text="2" o={ease(f, at(scene, 1, 0.4), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 190, width: 840, background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        A coin with <Mark on={at(scene, 1, 0.45)}>radius <Tex tex="2" size={46} /></Mark> rolls around the inside of a right triangle with sides <Mark on={at(scene, 2, 0.3)}><Tex tex="18" size={46} />, <Tex tex="24" size={46} /> and <Tex tex="30" size={46} /></Mark>, always touching at least one side.{' '}
        <Mark on={at(scene, 3, 0.2)}>How long is the path traced by the center of the coin</Mark> in one trip around?
      </div>
      <Chips x={RX} y={740} start={6} items={chips()} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 0, 0.3), 8);
  const b = ease(f, at(scene, 0, 0.5), 8);
  const c = ease(f, at(scene, 0, 0.72), 8);
  const hl = ease(f, at(scene, 1, 0.12), 10);
  const sp = ease(f, at(scene, 1, 0.5), 10);
  return (
    <>
      <Stage>
        <BigTri letters={[a, b, c]} sides={1} />
        <Coin c={[9, 2]} />
        <Ring p={[9, 2]} color={GREEN} prog={((f - at(scene, 1, 0.12)) % 40) / 40} r0={18} r1={64} />
        <Dot p={[9, 2]} color={GREEN} r={14} o={hl} />
        <Seg a={[9, 2]} b={[9, 0]} color={GREEN} w={7} o={sp} />
        <Lbl p={[9, 1]} dx={-30} dy={0} text="2" color={GREEN} o={sp} />
      </Stage>
      <Pill x={RX} y={330} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.1)), fontSize: 44 }}>
        follow the CENTER
      </Pill>
      <Text x={RX} y={440} w={820} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.55))}>
        once around the inside
      </Text>
    </>
  );
};

const makePause = (prompt: string, kind: 1 | 2): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {kind === 1 ? (
        <Stage>
          <BigTri letters={[1, 1, 1]} sides={1} />
          <Coin c={[9, 2]} />
          <Seg a={[9, 2]} b={[9, 0]} w={6} />
          <Lbl p={[9, 1]} dx={-30} text="2" />
        </Stage>
      ) : (
        <MapCtx.Provider value={MV}>
          <Stage>
            <VTri sides={1} />
            <Coin c={[9, 1]} r={1} />
          </Stage>
        </MapCtx.Provider>
      )}
      <Text x={kind === 1 ? RX : 210} y={kind === 1 ? 118 : 210} w={820} size={46} weight={800} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={kind === 1 ? 1440 : 1440} y={kind === 1 ? 470 : 500} tick={TICK} />
      {kind === 1 && <Chips x={RX + 60} y={750} items={chips()} />}
    </>
  );
};

// ----- Solution 1 -----
const Roll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const key = [
    [at(scene, 0, 0.05), 0],
    [at(scene, 0, 0.9), 10],
    [at(scene, 1, 0.0), 10],
    [at(scene, 1, 0.35), 16],
    [at(scene, 1, 0.62), 16],
    [at(scene, 2, 0.0), 27],
    [at(scene, 2, 0.7), 48],
  ];
  const s = interpolate(f, key.map((k) => k[0]), key.map((k) => k[1]), { ...clamp, easing: Easing.inOut(Easing.quad) });
  const c = posAt(s);
  const sd = sideAt(Math.min(s, 47.99));
  const stuck = pulse(f, at(scene, 1, 0.33), at(scene, 1, 0.64));
  const spokeO = ease(f, 8, 8) * (1 - ease(f, at(scene, 2, 0.1), 8));
  const brk = [ease(f, at(scene, 2, 0.5), 10), ease(f, at(scene, 2, 0.65), 10), ease(f, at(scene, 2, 0.8), 10)];
  const pairs: [Pt, Pt, Pt, Pt, string][] = [[Cc, B, P, Q, BLUE], [Cc, A, P, R, VIO], [A, B, R, Q, AMB]];
  const pp = [at(scene, 3, 0.04), at(scene, 3, 0.2), at(scene, 3, 0.36)];
  const done = ease(f, at(scene, 2, 0.75), 10);
  const m2 = (a: Pt, b: Pt, e: number) => ({ a, b, e });
  void m2;
  return (
    <>
      <Stage>
        <BigTri letters={[1, 1, 1]} sides={1} />
        <polyline points={trailPts(0, s).map((p) => M0(p).join(',')).join(' ')} fill="none" stroke={GREEN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        {[P, Q, R].map((p, i) => (
          <Dot key={i} p={p} color={GREEN} r={11} o={s >= [0, 16, 36][i] - 0.01 && f > 4 ? 1 : 0} />
        ))}
        <Coin c={c} o={ease(f, 2, 8) * (1 - 0.65 * done)} />
        <Seg a={c} b={sd.foot} w={6} o={spokeO} />
        <Lbl p={mid(c, sd.foot)} dx={-sd.dir[0] * 34} dy={-sd.dir[1] * 34} text="2" o={spokeO * (s < 26 ? 1 : 0)} />
        {/* wedged at B: both touch points */}
        <Seg a={Q} b={UQ} w={6} o={stuck} />
        <Ring p={[18, 0]} color={C.red} prog={(f - at(scene, 1, 0.34)) / 20} />
        <Ring p={UQ} color={C.red} prog={(f - at(scene, 1, 0.34)) / 20} />
        <Dot p={[18, 0]} color={C.red} r={10} o={stuck} />
        <Dot p={UQ} color={C.red} r={10} o={stuck} />
        {/* the path, two in from each side */}
        <Gap a={[10, 2]} b={[10, 0]} text="2" dx={32} dy={0} o={brk[0]} />
        <Gap a={[2, 8]} b={[0, 8]} text="2" dx={0} dy={-30} o={brk[1]} />
        <Gap a={[10, 8]} b={[10 + 2 * NRM[0], 8 + 2 * NRM[1]]} text="2" dx={34} dy={-26} o={brk[2]} />
        {/* matching sides */}
        {pairs.map(([a1, b1, a2, b2, col], i) => (
          <g key={i}>
            <Seg a={a1} b={b1} color={col} w={14} o={ease(f, pp[i], 8) * 0.9} />
            <Seg a={a2} b={b2} color={col} w={14} o={ease(f, pp[i], 8)} />
          </g>
        ))}
        <RightMark at={P} toward={Q} along={R} o={ease(f, at(scene, 3, 0.58), 8)} s={20} />
        <Arc v={B} a={Cc} b={A} n={1} o={ease(f, at(scene, 3, 0.68), 8)} />
        <Arc v={Q} a={P} b={R} n={1} o={ease(f, at(scene, 3, 0.68), 8)} />
        <Arc v={A} a={Cc} b={B} n={2} o={ease(f, at(scene, 3, 0.78), 8)} />
        <Arc v={R} a={P} b={Q} n={2} o={ease(f, at(scene, 3, 0.78), 8)} />
      </Stage>
      <Check x={RX} y={200} start={at(scene, 0, 0.4)}>Center: 2 above the bottom</Check>
      <Check x={RX} y={300} start={at(scene, 1, 0.1)}>Corner: touches two sides</Check>
      <Check x={RX} y={400} start={at(scene, 2, 0.45)}>Path: 2 in from every side</Check>
      <Pill x={RX} y={530} color={C.violet} style={{ ...fadeUp(f, at(scene, 3, 0.8)), fontSize: 44 }}>
        same shape, smaller
      </Pill>
    </>
  );
};

const Radius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const circ = ease(f, at(scene, 0, 0.35), 26);
  const sp = ease(f, at(scene, 0, 0.6), 10);
  const sq = ease(f, at(scene, 1, 0.2), 12);
  const pieces = ease(f, at(scene, 2, 0.35), 10);
  const piecesL = ease(f, at(scene, 2, 0.7), 10);
  const b3 = ease(f, at(scene, 3, 0.2), 10);
  const a3 = ease(f, at(scene, 3, 0.65), 10);
  const refl = (Math.sin(f * 0.25) + 1) / 2;
  const hyp = ease(f, at(scene, 4, 0.15), 10);
  const hypA = ease(f, at(scene, 4, 0.5), 10);
  const six = ease(f, at(scene, 5, 0.75), 8);
  return (
    <>
      <Stage>
        <BigTri letters={[1, 1, 1]} />
        <Circ c={I} r={6} color={VIO} prog={circ} />
        {/* little square at C */}
        <Poly pts={[Cc, TB, I, TL]} color={VIO} w={4} fill={VIO} fo={0.2} o={sq} prog={1} />
        <Seg a={I} b={TB} color={VIO} w={6} o={sp} />
        <Lbl p={mid(I, TB)} dx={32} text={six > 0.5 ? '6' : 'r'} color={VIO} o={sp} />
        <Seg a={I} b={TL} color={VIO} w={6} o={sq} />
        <Lbl p={[3, 0]} dy={44} text="r" color={VIO} o={sq} />
        <Lbl p={[0, 3]} dx={-40} text="r" color={VIO} o={sq} />
        {/* the pieces */}
        <Seg a={TB} b={B} color={BLUE} w={13} o={pieces} />
        <Seg a={TL} b={A} color={GREEN} w={13} o={piecesL} />
        <Lbl p={[15, 0]} dy={44} text="24 − r" color={BLUE} o={pieces} />
        <Lbl p={[0, 12]} dx={-112} text="18 − r" color={GREEN} o={piecesL} />
        {/* corner B: equal pieces */}
        <Poly pts={[B, TB, I]} color={BLUE} w={0} fill={BLUE} fo={0.22 * refl} o={b3} prog={1} />
        <Poly pts={[B, T, I]} color={BLUE} w={0} fill={BLUE} fo={0.22 * (1 - refl)} o={b3} prog={1} />
        <Seg a={B} b={I} color={C.ink} w={5} dash="8 8" o={b3} />
        <Seg a={I} b={T} color={VIO} w={6} o={b3} />
        <Seg a={B} b={T} color={BLUE} w={13} o={b3} />
        <Ticks a={TB} b={B} n={2} color={C.ink} o={b3} />
        <Ticks a={T} b={B} n={2} color={C.ink} o={b3} />
        {/* corner A */}
        <Seg a={A} b={T} color={GREEN} w={13} o={a3} />
        <Seg a={A} b={I} color={C.ink} w={5} dash="8 8" o={a3} />
        <Ticks a={TL} b={A} n={1} color={C.ink} o={a3} />
        <Ticks a={T} b={A} n={1} color={C.ink} o={a3} />
        <Dot p={T} color={C.ink} r={9} o={hyp} />
        <Lbl p={mid(B, T)} dx={0.6 * 78} dy={-0.8 * 78} text="24 − r" color={BLUE} o={hyp} />
        <Lbl p={mid(T, A)} dx={0.6 * 78} dy={-0.8 * 78} text="18 − r" color={GREEN} o={hypA} />
      </Stage>
      <Pill x={RX} y={170} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.3)), fontSize: 42 }}>
        biggest circle inside
      </Pill>
      <Eq y={300} start={at(scene, 4, 0.3)} tex={'{\\color{#3c83f6}(24 - r)} + {\\color{#0cc281}(18 - r)} = 30'} />
      <Eq y={430} start={at(scene, 5, 0.1)} tex={'42 - 2r = 30'} />
      <Eq y={550} start={at(scene, 5, 0.6)} size={66} tex={'r = 6'} />
      <Boxed x={RX - 24} y={534} w={290} h={120} start={at(scene, 5, 0.7)} />
    </>
  );
};

const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r6 = [ease(f, at(scene, 0, 0.05), 8), ease(f, at(scene, 0, 0.17), 8), ease(f, at(scene, 0, 0.29), 8)];
  const g2 = [ease(f, at(scene, 0, 0.5), 8), ease(f, at(scene, 0, 0.64), 8), ease(f, at(scene, 0, 0.78), 8)];
  const dim = 1 - 0.65 * ease(f, at(scene, 1, 0.0), 10);
  const r4 = [ease(f, at(scene, 1, 0.1), 8), ease(f, at(scene, 1, 0.22), 8), ease(f, at(scene, 1, 0.34), 8)];
  const circ4 = ease(f, at(scene, 1, 0.5), 20);
  const both = pulse(f, at(scene, 2, 0.05), at(scene, 2, 0.5));
  const F4: Pt = [6, 2];
  const F4b: Pt = [2, 6];
  const F4c: Pt = [8.4, 10.4];
  const F2c: Pt = [10 + 2 * NRM[0], 8 + 2 * NRM[1]];
  return (
    <>
      <Stage>
        <BigTri letters={[1, 1, 1]} />
        <Circ c={I} r={6} color={VIO} o={1} fo={0.08 + 0.12 * both} w={6 + 4 * both} />
        <Poly pts={[P, Q, R]} color={GREEN} w={8} />
        {[P, Q, R].map((p, i) => <Dot key={i} p={p} color={GREEN} r={10} />)}
        <Circ c={I} r={4} color={GREEN} prog={circ4} fo={0.1 + 0.12 * both} w={6 + 4 * both} />
        {/* six from every side */}
        <g opacity={dim}>
          <Seg a={I} b={TB} color={VIO} w={5} o={r6[0]} />
          <Seg a={I} b={TL} color={VIO} w={5} o={r6[1]} />
          <Seg a={I} b={T} color={VIO} w={5} o={r6[2]} />
          <Lbl p={[6, 1]} dx={-30} text="6" color={VIO} o={r6[0]} />
          <Lbl p={mid(I, TL)} dy={-30} text="6" color={VIO} o={r6[1]} />
          <Lbl p={mid(I, T)} dx={-0.8 * 32} dy={-0.6 * 32} text="6" color={VIO} o={r6[2]} />
          {/* two in from every side */}
          <Gap a={[10, 2]} b={[10, 0]} text="2" dx={32} dy={0} color={C.ink} o={g2[0]} />
          <Gap a={[2, 8]} b={[0, 8]} text="2" dy={-30} color={C.ink} o={g2[1]} />
          <Gap a={[10, 8]} b={F2c} text="2" dx={34} dy={-26} color={C.ink} o={g2[2]} />
        </g>
        {/* four from every side of the path */}
        <Seg a={I} b={F4} color={GREEN} w={6} o={r4[0]} />
        <Seg a={I} b={F4b} color={GREEN} w={6} o={r4[1]} />
        <Seg a={I} b={F4c} color={GREEN} w={6} o={r4[2]} />
        <Lbl p={mid(I, F4)} dx={32} dy={-6} text="4" color={GREEN} o={r4[0]} />
        <Lbl p={mid(I, F4b)} dy={32} text="4" color={GREEN} o={r4[1]} />
        <Lbl p={mid(I, F4c)} dx={0.8 * 32} dy={0.6 * 32} text="4" color={GREEN} o={r4[2]} />
        <Dot p={I} color={C.ink} r={9} />
      </Stage>
      <Eq y={170} start={at(scene, 2, 0.45)} tex={'\\dfrac{4}{6} = \\dfrac{2}{3}'} />
      <Eq y={330} start={at(scene, 3, 0.5)} tex={'18 + 24 + 30 = 72'} />
      <Eq y={450} start={at(scene, 4, 0.6)} size={60} tex={'\\dfrac{2}{3} \\times 72 = 48'} />
      <Chips x={RX} y={680} start={at(scene, 4, 0.0)} items={chips({ 1: { right: at(scene, 4, 0.9) } })} />
      <Answer x={1720} y={380} value="48" start={at(scene, 4, 0.9)} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----
const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bigO = ease(f, at(scene, 1, 0.0), 14);
  const c0 = ease(f, at(scene, 0, 0.25), 10);
  const c1 = ease(f, at(scene, 1, 0.2), 10);
  const c2 = ease(f, at(scene, 2, 0.3), 10);
  const c3 = ease(f, at(scene, 3, 0.15), 10);
  const c3b = ease(f, at(scene, 3, 0.55), 10);
  const c4 = ease(f, at(scene, 4, 0.1), 10);
  const c4b = ease(f, at(scene, 4, 0.5), 10);
  const hideC = 1 - 0.7 * ease(f, at(scene, 1, 0.1), 10);
  const c0o = 1 - ease(f, at(scene, 3, 0.0), 10);
  const tk = 1 - ease(f, at(scene, 3, 0.0), 10);
  const IB: Pt = [24, 0];
  return (
    <>
      <Stage>
        <BigTri letters={[1, 1, 1]} />
        <Circ c={I} r={6} color={VIO} prog={bigO} />
        {/* coin wedged at C */}
        <Coin c={P} o={ease(f, 2, 10) * hideC} />
        <Gap a={Cc} b={[2, 0]} text="2" dy={44} color={C.ink} o={c0 * c0o} dash={DASH} />
        <Gap a={[0, 2]} b={Cc} text="2" dx={-40} color={C.ink} o={c0 * c0o} dash={DASH} />
        <Gap a={[2, 0]} b={P} text="" color={C.ink} o={c0 * c0o} dash={DASH} />
        <Dot p={P} color={GREEN} r={11} o={c0} />
        {/* coin wedged at B */}
        <Coin c={Q} o={c1} />
        <Dot p={Q} color={GREEN} r={11} o={c1} />
        {/* the line B, Q, I */}
        <Seg a={B} b={I} color={C.ink} w={5} dash="8 8" o={c2} />
        <Seg a={Q} b={[18, 0]} color={C.ink} w={6} o={c2 * tk} />
        <Seg a={Q} b={UQ} color={C.ink} w={6} o={c2 * tk} />
        <Ticks a={Q} b={[18, 0]} n={1} color={C.ink} o={c2 * tk} />
        <Ticks a={Q} b={UQ} n={1} color={C.ink} o={c2 * tk} />
        <Seg a={I} b={TB} color={VIO} w={6} o={c2} />
        <Seg a={I} b={T} color={VIO} w={6} o={c2} />
        <Ticks a={I} b={TB} n={2} color={VIO} o={c2 * tk} />
        <Ticks a={I} b={T} n={2} color={VIO} o={c2 * tk} />
        {/* six over, six up from C; then 18 left and 6 up from B */}
        <Seg a={Cc} b={TB} color={VIO} w={6} dash={DASH} o={c3} />
        <Lbl p={[3, 0]} dy={44} text="6" color={VIO} o={c3} />
        <Lbl p={[6, 3]} dx={48} text="6" color={VIO} o={c3} />
        <Seg a={B} b={TB} color={BLUE} w={6} dash={DASH} o={c3b} />
        <Lbl p={[15, 0]} dy={44} text="18" color={BLUE} o={c3b} />
        {/* the same step at one third the size */}
        <Seg a={B} b={[18, 0]} color={GREEN} w={7} o={c4} />
        <Lbl p={[21, 0]} dy={44} text="6" color={GREEN} o={c4} />
        <Seg a={[18, 0]} b={Q} color={GREEN} w={7} o={c4} />
        <Lbl p={[18, 1]} dx={-46} text="2" color={GREEN} o={c4} />
      </Stage>
      <Check x={RX} y={170} start={at(scene, 0, 0.3)}>Coin at C: 2 over, 2 up</Check>
      <Check x={RX} y={265} start={at(scene, 1, 0.25)}>Coin at B: a mini circle</Check>
      <Check x={RX} y={360} start={at(scene, 2, 0.3)}>Centers on one line from B</Check>
      <Eq y={440} start={at(scene, 3, 0.55)} tex={'24 - 6 = 18'} />
      <Eq y={530} start={at(scene, 4, 0.2)} size={52} tex={'\\dfrac{1}{3} \\times 6 = 2'} />
      <Eq y={700} start={at(scene, 4, 0.6)} size={52} tex={'\\dfrac{1}{3} \\times 18 = 6'} />
      {void IB}
    </>
  );
};

const Trim: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ghost = 1 - ease(f, at(scene, 2, 0.0), 8);
  const circO = 0.4 * (1 - ease(f, at(scene, 2, 0.0), 12));
  const t0 = ease(f, at(scene, 0, 0.2), 10);
  const t0b = ease(f, at(scene, 0, 0.55), 10);
  const coinR = ease(f, 2, 10) * (1 - ease(f, at(scene, 2, 0.0), 12));
  const t1 = ease(f, at(scene, 1, 0.1), 10);
  const bot = ease(f, at(scene, 2, 0.15), 10);
  const botP = ease(f, at(scene, 2, 0.6), 10);
  const left = ease(f, at(scene, 3, 0.15), 10);
  const leftP = ease(f, at(scene, 3, 0.6), 10);
  const lg = ease(f, at(scene, 4, 0.2), 10);
  const lg2 = ease(f, at(scene, 4, 0.6), 10);
  const hyp = ease(f, at(scene, 5, 0.35), 10);
  const sum = ease(f, at(scene, 6, 0.4), 10);
  const coinsQR = ease(f, at(scene, 4, 0.0), 10);
  return (
    <>
      <Stage>
        <BigTri letters={[1, 1, 1]} />
        <Circ c={I} r={6} color={VIO} o={circO} />
        <Coin c={R} o={coinR} />
        <Coin c={Q} o={0.5 * coinsQR} />
        <Coin c={R} o={0.5 * coinsQR} />
        {/* A: twelve down, six over, then four down */}
        <Seg a={A} b={TL} color={C.ink} w={6} dash={DASH} o={t0 * ghost} />
        <Lbl p={[0, 12]} dx={-46} text="12" o={t0 * ghost} />
        <Seg a={TL} b={I} color={VIO} w={6} dash={DASH} o={t0b * ghost} />
        <Lbl p={[3, 6]} dy={-30} text="6" color={VIO} o={t0b * ghost} />
        <Seg a={[0, 14]} b={R} color={GREEN} w={7} o={t0b * ghost} />
        <Lbl p={[1, 14]} dy={-34} text="2" color={GREEN} o={t0b * ghost} />
        <Seg a={A} b={[0, 14]} color={GREEN} w={7} o={t1 * ghost} />
        <Lbl p={[0, 16]} dx={-40} text="4" color={GREEN} o={t1 * ghost} />
        {/* the path, side by side */}
        <Seg a={P} b={Q} color={GREEN} w={9} o={bot} />
        <Seg a={P} b={R} color={GREEN} w={9} o={left} />
        <Seg a={Q} b={R} color={GREEN} w={9} o={hyp} />
        {[P, Q, R].map((p, i) => <Dot key={i} p={p} color={GREEN} r={10} o={[bot, bot, left][i]} />)}
        {/* bottom trims 2 and 6 */}
        <Seg a={Cc} b={[2, 0]} color={C.red} w={14} o={bot} />
        <Seg a={[18, 0]} b={B} color={C.red} w={14} o={bot} />
        <Lbl p={[1, 0]} dy={44} text="2" color={C.red} o={bot} />
        <Lbl p={[21, 0]} dy={44} text="6" color={C.red} o={bot} />
        <Lbl p={[10, 3.4]} text="16" color={GREEN} o={botP} />
        {/* left trims 2 and 4 */}
        <Seg a={Cc} b={[0, 2]} color={C.red} w={14} o={left} />
        <Seg a={[0, 14]} b={A} color={C.red} w={14} o={left} />
        <Lbl p={[0, 1]} dx={-62} text="2" color={C.red} o={left} />
        <Lbl p={[0, 16]} dx={-62} text="4" color={C.red} o={left} />
        <Lbl p={[3.4, 8]} text="12" color={GREEN} o={leftP} />
        {/* long side: the coin's touch points 6 from B, 4 from A */}
        <Seg a={B} b={UQ} color={C.red} w={14} o={lg} />
        <Seg a={A} b={VR} color={C.red} w={14} o={lg} />
        <Ticks a={[18, 0]} b={B} n={1} color={C.ink} o={lg} />
        <Ticks a={UQ} b={B} n={1} color={C.ink} o={lg} />
        <Ticks a={[0, 14]} b={A} n={2} color={C.ink} o={lg} />
        <Ticks a={VR} b={A} n={2} color={C.ink} o={lg} />
        <Lbl p={mid(UQ, B)} dx={0.6 * 48} dy={-0.8 * 48} text="6" color={C.red} o={lg2} />
        <Lbl p={mid(VR, A)} dx={0.6 * 48} dy={-0.8 * 48} text="4" color={C.red} o={lg2} />
        <Lbl p={mid(Q, R)} dx={-0.6 * 52} dy={0.8 * 52} text="20" color={GREEN} o={hyp} />
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.1)} size={50} tex={'18 - 6 = 12'} />
      <Eq y={230} start={at(scene, 1, 0.5)} size={50} tex={'\\dfrac{1}{3} \\times 12 = 4'} />
      <Eq y={365} start={at(scene, 2, 0.45)} size={50} tex={'24 - 2 - 6 = 16'} />
      <Eq y={445} start={at(scene, 3, 0.45)} size={50} tex={'18 - 2 - 4 = 12'} />
      <Eq y={525} start={at(scene, 5, 0.1)} size={50} tex={'30 - 6 - 4 = 20'} />
      <Eq y={615} start={at(scene, 6, 0.3)} size={60} tex={'16 + 12 + 20 = 48'} />
      <Pill x={RX} y={730} color={C.violet} style={{ ...fadeUp(f, at(scene, 7, 0.1)), fontSize: 38 }}>
        shrink: fast
      </Pill>
      <Pill x={RX + 290} y={730} color={C.primary} style={{ ...fadeUp(f, at(scene, 7, 0.5)), fontSize: 38 }}>
        corners: every side
      </Pill>
      <Answer x={1730} y={400} value="48" start={at(scene, 6, 0.9)} chime={CHIME} />
      {void sum}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = [at(scene, 0, 0.05), at(scene, 1, 0.05), at(scene, 2, 0.05), at(scene, 4, 0.05)];
  const redE = pulse(f, at(scene, 0, 0.3), at(scene, 1, 0.0));
  const t2 = pulse(f, at(scene, 1, 0.3), at(scene, 2, 0.0));
  const t6 = pulse(f, at(scene, 2, 0.3), at(scene, 3, 0.0));
  const tr = ease(f, at(scene, 3, 0.1), 10);
  const lab = [ease(f, at(scene, 3, 0.3), 8), ease(f, at(scene, 3, 0.55), 8), ease(f, at(scene, 3, 0.8), 8)];
  const sidesF = pulse(f, at(scene, 5, 0.05), at(scene, 5, 0.4));
  const twoTri = ease(f, at(scene, 5, 0.45), 12);
  // trims of a given length at both ends of every side
  const trims = (len: number, o: number, col: string) => {
    if (o <= 0) return null;
    const sides: [Pt, Pt][] = [[Cc, B], [Cc, A], [B, A]];
    return sides.flatMap(([a, b], i) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [
        <Seg key={`${i}a`} a={a} b={lerp(a, b, len / L)} color={col} w={14} o={o} />,
        <Seg key={`${i}b`} a={b} b={lerp(b, a, len / L)} color={col} w={14} o={o} />,
      ];
    });
  };
  return (
    <>
      <Stage>
        <BigTri letters={[1, 1, 1]} color={C.ink} w={7 + 5 * redE} />
        <Poly pts={[P, Q, R]} color={GREEN} w={7} dash={DASH} o={0.9} />
        {redE > 0 && <Poly pts={[Cc, B, A]} color={C.red} w={11} o={redE} />}
        {trims(2, t2, C.red)}
        {trims(6, t6, C.red)}
        {/* the true trims */}
        <g>
          <Seg a={Cc} b={[2, 0]} color={GREEN} w={14} o={tr} />
          <Seg a={Cc} b={[0, 2]} color={GREEN} w={14} o={tr} />
          <Seg a={B} b={[18, 0]} color={GREEN} w={14} o={tr} />
          <Seg a={B} b={UQ} color={GREEN} w={14} o={tr} />
          <Seg a={A} b={[0, 14]} color={GREEN} w={14} o={tr} />
          <Seg a={A} b={VR} color={GREEN} w={14} o={tr} />
          <Lbl p={[1, 0]} dy={44} text="2" color={GREEN} o={lab[0]} />
          <Lbl p={[0, 1]} dx={-40} text="2" color={GREEN} o={lab[0]} />
          <Lbl p={[21, 0]} dy={44} text="6" color={GREEN} o={lab[1]} />
          <Lbl p={mid(UQ, B)} dx={0.6 * 48} dy={-0.8 * 48} text="6" color={GREEN} o={lab[1]} />
          <Lbl p={[0, 16]} dx={-40} text="4" color={GREEN} o={lab[2]} />
          <Lbl p={mid(VR, A)} dx={0.6 * 48} dy={-0.8 * 48} text="4" color={GREEN} o={lab[2]} />
        </g>
        {/* two sides of the big triangle */}
        <Seg a={Cc} b={B} color={AMB} w={16} o={sidesF} />
        <Seg a={Cc} b={A} color={AMB} w={16} o={sidesF} />
        <Poly pts={[Cc, B, A]} color={C.ink} w={9} o={twoTri} />
        <Poly pts={[P, Q, R]} color={GREEN} w={11} o={twoTri} />
      </Stage>
      <Chips x={RX} y={170} items={chips({ 4: { wrong: e[0] }, 3: { wrong: e[1] }, 0: { wrong: e[2] }, 2: { wrong: e[3] } })} />
      <Eq y={320} start={at(scene, 0, 0.2)} out={at(scene, 1, 0.0)} tex={'18 + 24 + 30 = 72'} color={C.red} />
      <Eq y={320} start={at(scene, 1, 0.25)} out={at(scene, 2, 0.0)} size={50} tex={'72 - 6 \\times 2 = 72 - 12 = 60'} color={C.red} />
      <Eq y={320} start={at(scene, 2, 0.25)} out={at(scene, 3, 0.0)} size={50} tex={'72 - 6 \\times 6 = 72 - 36 = 36'} color={C.red} />
      <Eq y={290} start={at(scene, 4, 0.25)} out={at(scene, 5, 0.0)} tex={'\\dfrac{18}{24} = \\dfrac{3}{4}'} color={C.red} />
      <Eq y={470} start={at(scene, 4, 0.55)} out={at(scene, 5, 0.0)} tex={'\\dfrac{3}{4} \\times 72 = 54'} color={C.red} />
    </>
  );
};

// ----- the variant -----
const MV = view(210, 660, U);
const VA_: Pt = [0, 10];
const VB: Pt = [24, 0];
const VTri: React.FC<{ prog?: number; sides?: number }> = ({ prog = 1, sides = 0 }) => (
  <>
    <Poly pts={[Cc, VB, VA_]} color={C.ink} w={7} prog={prog} fill={C.card} fo={1} />
    <RightMark at={Cc} toward={VB} along={VA_} o={prog} />
    <Lbl p={[0, 5]} dx={-46} text="10" color={BLUE} o={sides} />
    <Lbl p={[12, 0]} dy={44} text="24" color={BLUE} o={sides} />
    <Lbl p={[12, 5]} dx={0.385 * 56} dy={-0.923 * 56} text="26" color={BLUE} o={sides} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <MapCtx.Provider value={MV}>
      <Stage>
        <VTri prog={ease(f, 2, 24)} sides={ease(f, at(scene, 1, 0.15), 10)} />
        <Coin c={[9, 1]} r={1} o={ease(f, 10, 10)} />
        <Seg a={[9, 1]} b={[9, 0]} w={6} o={ease(f, at(scene, 0, 0.55), 8)} />
        <Lbl p={[9, 0.5]} dx={-56} text="1" o={ease(f, at(scene, 0, 0.55), 8)} />
      </Stage>
      <Pill x={RX} y={250} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.5)), fontSize: 46 }}>
        radius 1
      </Pill>
      <Text x={RX} y={370} w={820} size={58} weight={900} style={fadeUp(f, at(scene, 1, 0.55))}>
        How long is the center's path?
      </Text>
    </MapCtx.Provider>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const VI: Pt = [4, 4];
  const VP: Pt[] = [[1, 1], [19, 1], [1, 8.5]];
  const circ = ease(f, at(scene, 0, 0.5), 22);
  const path = ease(f, at(scene, 1, 0.15), 22);
  return (
    <MapCtx.Provider value={MV}>
      <Stage>
        <VTri sides={1} />
        <Circ c={VI} r={4} color={VIO} prog={circ} />
        <Poly pts={VP} color={GREEN} w={8} prog={path} />
        <Circ c={VI} r={3} color={GREEN} prog={ease(f, at(scene, 1, 0.35), 20)} />
        <Dot p={VI} color={C.ink} r={9} o={circ} />
      </Stage>
      <Eq y={170} start={at(scene, 0, 0.1)} size={50} tex={'(10 - r) + (24 - r) = 26'} />
      <Eq y={255} start={at(scene, 0, 0.7)} size={54} tex={'r = 4'} />
      <Eq y={345} start={at(scene, 1, 0.3)} size={54} tex={'4 - 1 = 3'} />
      <Eq y={447} start={at(scene, 1, 0.65)} size={54} tex={'\\text{size: } \\tfrac{3}{4}'} />
      <Eq y={590} start={at(scene, 2, 0.5)} size={54} tex={'10 + 24 + 26 = 60'} />
      <Eq y={685} start={at(scene, 3, 0.45)} size={58} tex={'\\dfrac{3}{4} \\times 60 = 45'} />
      <Confetti x={1730} y={540} start={at(scene, 3, 0.85)} seed={5} />
      <Answer x={1730} y={540} value="45" start={at(scene, 3, 0.9)} chime={CHIME} />
    </MapCtx.Provider>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pair = (y: number, a: string, b: string, note: string, st: number) => (
    <div style={{ position: 'absolute', left: RX, top: y, display: 'flex', alignItems: 'baseline', gap: 28, ...fadeUp(f, st) }}>
      <div style={{ fontSize: 88, fontWeight: 900 }}>
        <span style={{ color: VIO }}>{a}</span>
        <span style={{ color: C.muted }}> → </span>
        <span style={{ color: GREEN }}>{b}</span>
      </div>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{note}</div>
    </div>
  );
  return (
    <>
      <Stage>
        <BigTri letters={[1, 1, 1]} />
        <Circ c={I} r={6} color={VIO} prog={ease(f, at(scene, 0, 0.3), 20)} />
        <Poly pts={[P, Q, R]} color={GREEN} w={8} prog={ease(f, at(scene, 0, 0.45), 20)} />
        <Circ c={I} r={4} color={GREEN} prog={ease(f, at(scene, 0, 0.7), 20)} />
        <Dot p={I} color={C.ink} r={10} o={ease(f, at(scene, 0, 0.7), 10)} />
      </Stage>
      <Text x={RX} y={200} w={820} size={56} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.3))}>
        a smaller copy, around the same center
      </Text>
      {pair(430, '6', '4', 'here', at(scene, 1, 0.45))}
      {pair(560, '4', '3', 'your turn', at(scene, 1, 0.75))}
      <SignOff start={at(scene, 2, 0.1)} text="Go roll a coin!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('How long is the center’s path?', 1),
  roll: Roll,
  radius: Radius,
  shrink: Shrink,
  corners: Corners,
  trim: Trim,
  traps: Traps,
  variant: Variant,
  try2: makePause('Radius 1: how long is the center’s path?', 2),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the coin wedged in corner B and the center's trail with one sharp corner. No answer.
const MT = view(70, 560, 24);
export const Thumb: React.FC = () => {
  const m = MT;
  const pts = [[9, 2], [18, 2], [10, 8]].map((p) => m(p as Pt));
  const [qx, qy] = m([18, 2]);
  const [ex, ey] = m([10, 8]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Trace the', <span style={{ color: C.violet }}>center!</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <polygon points={[[0, 0], [24, 0], [0, 18]].map((p) => m(p as Pt).join(',')).join(' ')} fill={C.card} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <circle cx={qx} cy={qy} r={48} fill={AMB} fillOpacity={0.25} stroke={AMB} strokeWidth={8} />
        <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={GREEN} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 20" />
        <circle cx={qx} cy={qy} r={12} fill={C.ink} />
        <text x={ex - 4} y={ey - 6} fontFamily={NUNITO} fontWeight={900} fontSize={96} fill={C.red} textAnchor="middle" dominantBaseline="central">
          ?
        </text>
        <text x={m([0, 9])[0] - 46} y={m([0, 9])[1]} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={BLUE} textAnchor="middle" dominantBaseline="central">18</text>
        <text x={m([12, 0])[0]} y={m([12, 0])[1] + 46} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={BLUE} textAnchor="middle" dominantBaseline="central">24</text>
        <text x={m([12, 9])[0] + 52} y={m([12, 9])[1] - 44} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={BLUE} textAnchor="middle" dominantBaseline="central">30</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
