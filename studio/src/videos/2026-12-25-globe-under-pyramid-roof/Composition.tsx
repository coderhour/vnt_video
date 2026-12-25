import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-globe-under-pyramid-roof';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary, PURP = C.violet, ORANGE = '#f97316', RED = C.red, OK = C.green, DARK = '#3a3f4f';
const PX = 980, NEVER = 1e9;
type V = [number, number];
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- small building blocks ----------

const Lbl: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ x, y, tex, op = 1, size = 52, color = C.ink, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}><Tex tex={tex} size={size} color={color} /></div>;
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color = C.ink, size = 46, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, lineHeight: 1.25, ...s, opacity: o }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color, w, bg = C.card, size = 50, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '10px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...s, opacity: o }}>{children}</div>;
};

const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter = 'C' }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};

const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = '#6b7280', w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 26, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

/** Arc around c from screen angle a0 to a1 (degrees, clockwise from +x). */
const Arc: React.FC<{ c: V; r: number; a0: number; a1: number; color: string; op?: number }> = ({ c, r, a0, a1, color, op = 1 }) => {
  if (op <= 0) return null;
  const q = (a: number) => `${c[0] + r * Math.cos((a * Math.PI) / 180)} ${c[1] + r * Math.sin((a * Math.PI) / 180)}`;
  return <path d={`M ${q(a0)} A ${r} ${r} 0 0 1 ${q(a1)}`} fill="none" stroke={color} strokeWidth={8} opacity={op} />;
};

const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 48 }) => {
  const f = useCurrentFrame();
  const CH = ['3/2', '2', '9/4', '18/7', '3'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CH.map((c, i) => {
        const t = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: t, transform: `scale(${0.85 + 0.15 * t})`, background: C.card, borderRadius: 20, padding: '4px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.65 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 2D slice ("house") ----------

type HV = { U: number; ox: number; oy: number; h: number };
const MAIN_V: HV = { U: 110, ox: 480, oy: 770, h: 2 };
const SOL1_V: HV = { ...MAIN_V, ox: 570 }; // clears the chapter pill
const STRETCH_V: HV = { U: 95, ox: 500, oy: 770, h: 2 };
const VAR_V: HV = { U: 75, ox: 480, oy: 790, h: 5 };
const hp = (v: HV, x: number, y: number): V => [v.ox + x * v.U, v.oy - y * v.U];
/** foot of the perpendicular from (cx, cy) to the right roof line 4x + 3y = 3(h + 4) */
const foot = (h: number, cx: number, cy: number): V => {
  const d = (3 * (h + 4) - 4 * cx - 3 * cy) / 5;
  return [cx + 0.8 * d, cy + 0.6 * d];
};
const roofDist = (h: number, cx: number, cy: number) => (3 * (h + 4) - 4 * cx - 3 * cy) / 5;

const HouseSvg: React.FC<{ v: HV; wall?: number; roof?: number; floor?: number; ext?: number; faint?: number; mid?: number; fillOp?: number; boxOp?: number; h?: number }> = ({ v, wall = 0, roof = 0, floor = 0, ext = 0, faint = 0, mid = 0, fillOp = 1, boxOp = 1, h = v.h }) => {
  const p = (x: number, y: number) => hp({ ...v, h }, x, y);
  const top = h + 4, k = h * 0.75;
  const wallOp = boxOp * (1 - 0.7 * faint);
  const wd = faint > 0.5 ? '10 14' : undefined;
  const E = (a: V, b: V, col: string, w: number, op = 1, dash?: string) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={w} strokeLinecap="round" opacity={op} strokeDasharray={dash} />;
  const pyr = [p(-3, h), p(3, h), p(0, top)].map((a) => a.join(',')).join(' ');
  const pts = [p(-3, 0), p(3, 0), p(3, h), p(0, top), p(-3, h)].map((a) => a.join(',')).join(' ');
  return (
    <>
      <polygon points={pyr} fill="rgba(123,97,255,0.07)" opacity={fillOp} />
      <polygon points={pts} fill="rgba(123,97,255,0.05)" opacity={fillOp * boxOp} />
      {E(p(-3, 0), p(-3, h), ORANGE, 8 + 9 * wall, wallOp, wd)}
      {E(p(3, 0), p(3, h), ORANGE, 8 + 9 * wall, wallOp, wd)}
      {E(p(-3, h), p(0, top), PURP, 8 + 9 * roof)}
      {E(p(3, h), p(0, top), PURP, 8 + 9 * roof)}
      {E(p(-3, 0), p(3, 0), C.ink, 9 + 9 * floor, boxOp)}
      {ext > 0 && (
        <>
          {E(p(3, h), lerp(p(3, h), p(3 + k, 0), ext), PURP, 8)}
          {E(p(-3, h), lerp(p(-3, h), p(-3 - k, 0), ext), PURP, 8)}
          {E(p(3, 0), lerp(p(3, 0), p(3 + k, 0), ext), C.ink, 9)}
          {E(p(-3, 0), lerp(p(-3, 0), p(-3 - k, 0), ext), C.ink, 9)}
        </>
      )}
      {mid > 0 && E(p(0, 0), lerp(p(0, 0), p(0, top), mid), '#6b7280', 5, 0.9, '10 12')}
    </>
  );
};

/** Red overlay of a circle part that lies outside the house outline. */
const Outside: React.FC<{ v: HV; id: string; cx: number; cy: number; rad: number; op: number; h?: number }> = ({ v, id, cx, cy, rad, op, h = v.h }) => {
  if (op <= 0) return null;
  const p = (x: number, y: number) => hp({ ...v, h }, x, y);
  const poly = [p(-3, 0), p(3, 0), p(3, h), p(0, h + 4), p(-3, h)].map((a) => a.join(' ')).join(' L ');
  const c = hp({ ...v, h }, cx, cy);
  return (
    <>
      <clipPath id={id}><path clipRule="evenodd" d={`M 0 0 H 1920 V 1080 H 0 Z M ${poly} Z`} /></clipPath>
      <g clipPath={`url(#${id})`}><circle cx={c[0]} cy={c[1]} r={rad * v.U} fill="rgba(239,67,67,0.5)" stroke={RED} strokeWidth={8} opacity={op} /></g>
    </>
  );
};

const Ball2: React.FC<{ v: HV; cx?: number; cy: number; rad: number; op?: number; color?: string; dash?: boolean; fill?: string; h?: number }> = ({ v, cx = 0, cy, rad, op = 1, color = GREEN, dash, fill = 'rgba(12,194,129,0.16)', h = v.h }) => {
  if (op <= 0) return null;
  const c = hp({ ...v, h }, cx, cy);
  return <circle cx={c[0]} cy={c[1]} r={Math.max(0, rad * v.U)} fill={dash ? 'none' : fill} stroke={color} strokeWidth={7} strokeDasharray={dash ? '16 12' : undefined} opacity={op} />;
};

const Dot: React.FC<{ at: V; color?: string; r?: number; op?: number }> = ({ at: a, color = C.ink, r = 11, op = 1 }) => (op > 0 ? <circle cx={a[0]} cy={a[1]} r={r} fill={color} opacity={op} /> : null);

// ---------- the 3D view ----------

const A25 = (25 * Math.PI) / 180, A20 = (20 * Math.PI) / 180;
const proj = (ox: number, oy: number, U: number) => (x: number, y: number, z: number): V => {
  const X = x * Math.cos(A25) - y * Math.sin(A25);
  const Y = z * Math.cos(A20) + (x * Math.sin(A25) + y * Math.cos(A25)) * Math.sin(A20);
  return [ox + X * U, oy - Y * U];
};

type Ball3 = { rad: number; op?: number; glow?: number; zc?: number; color?: string };
const View3D: React.FC<{ ox: number; oy: number; U?: number; hb?: number; boxCol?: string; pyrCol?: string; lantern?: boolean; ball?: Ball3; plane?: number; axis?: number; big?: number; op?: number }> = ({ ox, oy, U = 100, hb = 2, boxCol = DARK, pyrCol = DARK, lantern, ball, plane = 0, axis = 0, big = 0, op = 1 }) => {
  const P = proj(ox, oy, U);
  const ha = hb + 4;
  const c: [number, number][] = [[-3, -3], [3, -3], [3, 3], [-3, 3]]; // front, right, back, left
  const w = lantern ? 7 : 6;
  const line = (a: V, b: V, col: string, dash?: boolean) => <line key={`${a}${b}${col}${dash}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={dash ? 4 : w} strokeLinecap="round" strokeDasharray={dash ? '9 11' : undefined} opacity={dash ? 0.7 : 1} />;
  const vis = [3, 0, 1], hid = [2];
  const bot = (i: number, z = 0) => P(c[i][0], c[i][1], z);
  const edges: React.ReactNode[] = [];
  // hidden edges (all meet the back corner)
  for (const [i, j] of [[1, 2], [2, 3]]) { edges.push(line(bot(i), bot(j), boxCol, true), line(bot(i, hb), bot(j, hb), boxCol, true)); }
  edges.push(line(bot(2), bot(2, hb), boxCol, true), line(bot(2, hb), P(0, 0, ha), pyrCol, true));
  const front: React.ReactNode[] = [];
  for (const [i, j] of [[3, 0], [0, 1]]) { front.push(line(bot(i), bot(j), boxCol), line(bot(i, hb), bot(j, hb), boxCol)); }
  for (const i of vis) front.push(line(bot(i), bot(i, hb), boxCol), line(bot(i, hb), P(0, 0, ha), pyrCol));
  void hid;
  const poly = (pts: V[], fill: string) => <polygon points={pts.map((a) => a.join(',')).join(' ')} fill={fill} />;
  const bc = P(0, 0, ball?.zc ?? 2.2);
  const apex = P(0, 0, ha), topC = P(0, 0, hb);
  return (
    <g opacity={op}>
      {poly([bot(3), bot(0), bot(0, hb), bot(3, hb)], 'rgba(100,110,140,0.06)')}
      {poly([bot(0), bot(1), bot(1, hb), bot(0, hb)], 'rgba(100,110,140,0.04)')}
      {poly([bot(3, hb), bot(0, hb), apex], 'rgba(123,97,255,0.08)')}
      {poly([bot(0, hb), bot(1, hb), apex], 'rgba(123,97,255,0.05)')}
      {edges}
      {big > 0 && (
        <g opacity={big}>
          {[[-4.5, -4.5], [4.5, -4.5], [4.5, 4.5], [-4.5, 4.5]].map(([x, y], i) => line(P(x, y, 0), P(0, 0, 6), PURP, i === 2))}
          {[[0, 1], [1, 2], [2, 3], [3, 0]].map(([i, j]) => { const q = [[-4.5, -4.5], [4.5, -4.5], [4.5, 4.5], [-4.5, 4.5]]; return line(P(q[i][0], q[i][1], 0), P(q[j][0], q[j][1], 0), PURP, i === 1 || i === 2); })}
        </g>
      )}
      {ball && (ball.op ?? 1) > 0 && (
        <g opacity={ball.op ?? 1}>
          {(ball.glow ?? 0) > 0 && <circle cx={bc[0]} cy={bc[1]} r={ball.rad * U * (1.35 + 0.1 * (ball.glow ?? 0))} fill="rgba(250,204,21,0.30)" />}
          <circle cx={bc[0]} cy={bc[1]} r={ball.rad * U} fill="rgba(12,194,129,0.28)" stroke={ball.color ?? GREEN} strokeWidth={7} />
        </g>
      )}
      {front}
      {lantern && <circle cx={apex[0]} cy={apex[1] - 16} r={16} fill="none" stroke={DARK} strokeWidth={7} />}
      {axis > 0 && <Seg a={topC} b={apex} p={axis} color="#6b7280" w={5} dash="9 11" />}
      {plane > 0 && (
        <polygon points={[P(-3, 0, 0), P(3, 0, 0), P(3, 0, hb), P(0, 0, ha), P(-3, 0, hb)].map((a) => a.join(',')).join(' ')} fill="rgba(123,97,255,0.30)" stroke={PURP} strokeWidth={6} opacity={plane} />
      )}
    </g>
  );
};

// 3D label spots (same projection)
const spots = (ox: number, oy: number, U: number, hb: number) => {
  const P = proj(ox, oy, U);
  const a = P(0, -3, 0), b = P(-3, -3, 0), d = P(3, -3, 0), e = P(-3, 0, hb / 2), g = P(0, 0, (hb + hb + 4) / 2 + hb / 2 - hb / 2);
  void a;
  const six1: V = [(b[0] + d[0]) / 2 + 20, (b[1] + d[1]) / 2 + 45];
  const lf = P(-3, 3, 0), fr = P(-3, -3, 0);
  const six2: V = [(lf[0] + fr[0]) / 2 - 30, (lf[1] + fr[1]) / 2 + 40];
  const two: V = [P(-3, 3, hb / 2)[0] - 40, P(-3, 3, hb / 2)[1]];
  const four: V = [P(0, 0, hb + 2)[0] + 62, P(0, 0, hb + 2)[1]];
  void e; void g;
  return { six1, six2, two, four };
};

// ---------- intro ----------

const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const rad = 1.55 + 0.3 * Math.sin(f / 13);
  return (
    <>
      <Stage><View3D ox={960} oy={690} lantern ball={{ rad, glow: 1 }} /></Stage>
      <Tag x={1500} y={330} start={0} size={170} color={C.muted}>?</Tag>
    </>
  );
};

// ---------- question ----------

const QUESTION = 'A solid is made of a box and a pyramid. The box has a 6×6 square bottom and height 2. The pyramid has height 4, its base is the 6×6 top face of the box, and its top point is directly above the center of that face. What is the radius of the largest ball that fits inside the solid?';

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ox = 1400, oy = 680, U = 100;
  const S = spots(ox, oy, U, 2);
  const bflash = pulse(f, l(0, 0.05), l(0, 0.45)), pflash = pulse(f, l(0, 0.5), l(0, 0.95));
  const pop = pulse(f, l(3, 0.1), l(3, 0.6));
  const rad = 1.5 + 0.25 * Math.sin(f / 15) + 0.2 * pop;
  return (
    <>
      <Stage><View3D ox={ox} oy={oy} U={U} boxCol={bflash > 0.3 ? ORANGE : DARK} pyrCol={pflash > 0.3 ? PURP : DARK} axis={ease(f, l(2, 0.55), 18)} ball={{ rad, glow: pop }} /></Stage>
      <div style={{ position: 'absolute', left: 40, top: 110, width: 900, background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: 36, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>{QUESTION}</div>
      <Choices x={40} y={620} start={(i) => l(4, 0.22 + i * 0.16)} />
      <Lbl x={S.six1[0]} y={S.six1[1]} tex="6" op={ease(f, l(1, 0.25), 10)} />
      <Lbl x={S.six2[0]} y={S.six2[1]} tex="6" op={ease(f, l(1, 0.45), 10)} />
      <Lbl x={S.two[0]} y={S.two[1]} tex="2" op={ease(f, l(1, 0.8), 10)} />
      <Lbl x={S.four[0]} y={S.four[1]} tex="4" op={ease(f, l(2, 0.55), 10)} />
      <Chip x={40} y={470} start={l(3, 0.15)} color={GREEN}><Tex tex="\text{radius}=\;?" size={56} /></Chip>
    </>
  );
};

// ---------- asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = MAIN_V;
  const wall = pulse(f, l(0, 0.1), l(0, 0.45)), roof = pulse(f, l(0, 0.5), l(0, 0.95));
  const flo = pulse(f, l(1, 0.05), l(1, 0.25)), wl = pulse(f, l(1, 0.27), l(1, 0.47)), rf = pulse(f, l(1, 0.5), l(1, 0.7));
  const big = ease(f, l(1, 0.72), 12) * (1 - ease(f, l(1, 0.88), 10));
  const small = ease(f, l(1, 0.9), 14);
  const rad = 2.8 * big + (1 - big) * (small > 0 ? 2.8 - 1.6 * small : 0);
  const showBall = f >= l(1, 0.7);
  const red = big > 0.4 ? 1 : 0;
  return (
    <>
      <Stage>
        <HouseSvg v={v} wall={Math.max(wall, wl)} roof={Math.max(roof, rf)} floor={flo} />
        {showBall && <Ball2 v={v} cy={Math.max(rad, 0.01)} rad={Math.max(rad, 0.01)} color={red ? RED : GREEN} fill={red ? 'rgba(239,67,67,0.18)' : undefined} />}
        {showBall && <Outside v={v} id="ask-out" cx={0} cy={Math.max(rad, 0.01)} rad={Math.max(rad, 0.01)} op={red * (1 - small)} />}
      </Stage>
      <Chip x={PX} y={150} start={l(0, 0.1)} color={ORANGE}>walls</Chip>
      <Chip x={PX} y={290} start={l(0, 0.5)} color={PURP}>pyramid roof</Chip>
      <Chip x={PX} y={430} start={l(1, 0.05)} color={C.ink} bg={C.card}>floor</Chip>
      <Tag x={PX} y={590} start={l(1, 0.7)} end={l(1, 0.86)} size={46} color={RED} w={820}>too big: it pokes through</Tag>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rad = 1.0 + 0.1 * Math.sin(f / 15);
  return (
    <>
      <Stage><View3D ox={520} oy={745} U={62} ball={{ rad: rad * 1.4 }} /></Stage>
      <Choices x={40} y={110} start={() => 0} />
      <div style={{ position: 'absolute', left: 40, top: 205, width: 900, fontSize: 44, fontWeight: 800 }}>Radius of the largest ball inside?</div>
      <Countdown scene={scene} seconds={5} x={1400} y={500} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------

const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = SOL1_V;
  const flat = ease(f, l(1, 0.1), 22);
  const plane = ease(f, l(0, 0.25), 24) * (1 - flat);
  const slide = ease(f, l(3, 0.15), 34) * (1 - ease(f, l(4, 0.05), 34));
  const cx = 1.2 * slide, cy = 1.7, rad = 1.5;
  const T = foot(2, cx, cy), C0 = hp(v, cx, cy);
  const d = roofDist(2, cx, cy);
  const red = pulse(f, l(3, 0.45), l(3, 0.95));
  const sym = ease(f, l(4, 0.4), 12);
  const Tl = foot(2, 0, cy), Tl2: V = [-Tl[0], Tl[1]];
  const note = ease(f, l(4, 0.7), 14);
  void d;
  return (
    <>
      <Stage>
        <View3D ox={960} oy={680} U={100} plane={plane} op={1 - flat} />
        <g opacity={flat}>
          <HouseSvg v={v} mid={ease(f, l(1, 0.5), 20)} />
          <Ball2 v={v} cx={cx} cy={cy} rad={rad} />
          {f >= l(3, 0.2) && f < l(4, 0.5) && <Seg a={C0} b={hp(v, T[0], T[1])} color={RED} w={7} op={Math.max(0.5, red)} />}
          {sym > 0 && (
            <>
              <Seg a={hp(v, 0, cy)} b={hp(v, Tl[0], Tl[1])} color={GREEN} w={7} op={sym} />
              <Seg a={hp(v, 0, cy)} b={hp(v, Tl2[0], Tl2[1])} color={GREEN} w={7} op={sym} />
            </>
          )}
        </g>
      </Stage>
      <div style={{ opacity: flat }}>
        <Lbl x={v.ox} y={v.oy + 40} tex="6" op={ease(f, l(2, 0.2), 10)} />
        <Lbl x={v.ox - 3 * v.U - 40} y={v.oy - v.U} tex="2" op={ease(f, l(2, 0.45), 10)} />
        <Lbl x={v.ox + 48} y={v.oy - 4 * v.U} tex="4" op={ease(f, l(2, 0.75), 10)} />
      </div>
      <Tag x={PX} y={220} start={l(3, 0.25)} end={l(4, 0)} size={46} color={RED} w={860}>slide sideways: closer to one slanted side</Tag>
      <Tag x={PX} y={220} start={l(4, 0.35)} size={46} color={GREEN} w={860}>on the middle line: equally far from both</Tag>
      {note > 0 && <Tag x={PX} y={400} start={l(4, 0.7)} size={42} color={C.muted} w={860}>The slice the other way looks the same.</Tag>}
    </>
  );
};

const Triangles: React.FC<{ x0: number; y0: number; s: number; sm?: number; op: number }> = ({ x0, y0, s, sm = 1, op }) => {
  const k = s * sm;
  const Vt: V = [x0, y0], Bt: V = [x0, y0 + 4 * k], Ct: V = [x0 + 3 * k, y0 + 4 * k];
  return (
    <g opacity={op}>
      <polygon points={`${Vt} ${Bt} ${Ct}`} fill="rgba(12,194,129,0.18)" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <RightMark at={Bt} to1={Vt} to2={Ct} size={22} />
      <Arc c={Vt} r={70} a0={Math.atan2(4, 3) * 180 / Math.PI} a1={90} color={PURP} />
    </g>
  );
};

const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = SOL1_V;
  const rad = 0.9 + 1.0 * ease(f, l(0, 0.1), 40);
  const C0 = hp(v, 0, rad), V0 = hp(v, 0, 6), F0 = hp(v, 0, 0);
  const T = foot(2, 0, rad), Tp = hp(v, T[0], T[1]);
  const wq = pulse(f, l(1, 0.1), l(1, 0.45)), rq = pulse(f, l(1, 0.5), l(1, 0.9));
  const br = ease(f, l(2, 0.2), 14);
  const small = ease(f, l(3, 0.45), 16), bigT = ease(f, l(4, 0.1), 16);
  const m = ease(f, l(5, 0.05), 12);
  const L5 = f >= l(5, 0);
  const G = (op: number) => op;
  void G;
  const Pd = hp(v, 0, 2);
  const Pc = hp(v, 3, 2);
  // shapes pulled out side by side
  const bx = 1060, by = 470, s = 55;
  return (
    <>
      <Stage>
        <HouseSvg v={v} mid={1} wall={wq} roof={rq} />
        <polygon points={`${V0} ${Pd} ${Pc}`} fill="rgba(249,115,22,0.16)" opacity={bigT} />
        <polygon points={`${V0} ${C0} ${Tp}`} fill="rgba(12,194,129,0.28)" opacity={small} />
        <Ball2 v={v} cy={rad} rad={rad} />
        <Seg a={F0} b={C0} color={GREEN} w={7} op={1} />
        <Seg a={C0} b={Tp} p={ease(f, l(3, 0.1), 18)} color={GREEN} w={7} />
        <RightMark at={Tp} to1={C0} to2={V0} size={22} op={ease(f, l(3, 0.3), 10)} />
        <Seg a={Pd} b={Pc} p={bigT} color={ORANGE} w={7} />
        {m > 0 && <Arc c={V0} r={70} a0={Math.atan2(4, 3) * 180 / Math.PI + 0} a1={90} color={PURP} op={m * (L5 ? 0 : 1)} />}
        {L5 && (
          <>
            <Triangles x0={bx} y0={by} s={s} op={ease(f, l(5, 0.4), 16)} />
            <Triangles x0={1500} y0={by} s={s} sm={0.82} op={ease(f, l(5, 0.5), 16)} />
          </>
        )}
      </Stage>
      <Lbl x={v.ox - 38} y={(F0[1] + C0[1]) / 2} tex="r" size={56} color="#0a6e4a" op={ease(f, l(0, 0.4), 10)} />
      <Lbl x={v.ox + 3 * v.U + 55} y={v.oy - 3 * v.U} tex="?" size={64} color={RED} op={rq} />
      <Lbl x={v.ox + 3 * v.U + 60} y={v.oy - v.U} tex="?" size={64} color={RED} op={wq} />
      <Lbl x={v.ox + 78} y={(V0[1] + C0[1]) / 2} tex="6-r" size={52} color="#0a6e4a" op={ease(f, l(2, 0.7), 10)} />
      <Lbl x={v.ox + 3 * v.U / 2 + 30} y={v.oy - 2 * v.U + 36} tex="3" size={50} color={ORANGE} op={bigT * (1 - 0)} />
      <Lbl x={v.ox - 40} y={v.oy - 4 * v.U} tex="4" size={50} color={ORANGE} op={ease(f, l(4, 0.3), 10)} />
      <Lbl x={v.ox + 1.5 * v.U + 55} y={v.oy - 4 * v.U - 30} tex="5" size={52} color={PURP} op={ease(f, l(4, 0.75), 10)} />
      <R y={130} tex="2+4=6" start={l(2, 0.2)} />
      <R y={235} tex="\text{center to top}=6-r" size={50} start={l(2, 0.7)} />
      <R y={340} tex="3^2+4^2=25=5^2" size={50} start={l(4, 0.5)} />
      {L5 && (
        <>
          <Lbl x={bx - 40} y={by + 2 * s * 2} tex="4" size={48} op={ease(f, l(5, 0.5), 10)} />
          <Lbl x={bx + 1.5 * s} y={by + 4 * s + 36} tex="3" size={48} op={ease(f, l(5, 0.5), 10)} />
          <Lbl x={bx + 1.5 * s + 40} y={by + 2 * s - 24} tex="5" size={48} op={ease(f, l(5, 0.5), 10)} />
          <Lbl x={1500 + 1.5 * s * 0.82 + 40} y={by + 2 * s * 0.82 - 24} tex="6-r" size={46} color="#0a6e4a" op={ease(f, l(5, 0.6), 10)} />
          <Tag x={1000} y={780} start={l(5, 0.6)} size={44} color={PURP} w={850}>same angle, same right angle: similar</Tag>
        </>
      )}
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = SOL1_V;
  const g = ease(f, l(2, 0.15), 34);
  const nudge = 0.35 * pulse(f, l(5, 0.1), l(5, 0.62));
  const base = 1.9 + 0.35 * g;
  const cy = base + nudge;
  const C0 = hp(v, 0, cy), V0 = hp(v, 0, 6), Pd = hp(v, 0, 2), Pc = hp(v, 3, 2);
  const T = foot(2, 0, base), Tp = hp(v, T[0], T[1]);
  const tri = 1 - ease(f, l(5, 0), 10);
  const hl3 = pulse(f, l(0, 0.1), l(0, 0.5)), hl5 = pulse(f, l(0, 0.5), l(0, 0.9));
  const wallGap = pulse(f, l(6, 0.5), l(7, 0));
  const nudged = nudge > 0.02 ? ease(f, l(5, 0.1), 6) : 0;
  const rowEnd = NEVER;
  const e1 = l(2, 0.3);
  return (
    <>
      <Stage>
        <HouseSvg v={v} mid={1} />
        <polygon points={`${V0} ${Pd} ${Pc}`} fill="rgba(249,115,22,0.14)" opacity={tri} />
        {f < l(5, 0) && <polygon points={`${V0} ${hp(v, 0, base)} ${Tp}`} fill="rgba(12,194,129,0.24)" opacity={tri} />}
        <Ball2 v={v} cy={cy} rad={base} />
        {f < l(5, 0) && <Seg a={C0} b={Tp} color={GREEN} w={6} op={tri} />}
        {f < l(5, 0) && <RightMark at={Tp} to1={C0} to2={V0} size={22} op={tri} />}
        <Outside v={v} id="solve-out" cx={0} cy={cy} rad={base} op={nudged} />
        {g > 0.98 && <Dot at={Tp} color={GREEN} r={13} />}
        {f >= l(6, 0) && (
          <>
            <Seg a={hp(v, 3, 2)} b={hp(v, 3, base)} color={ORANGE} w={6} dash="8 8" />
            <Seg a={C0} b={hp(v, 3, base)} p={ease(f, l(6, 0.1), 14)} color="#6b7280" w={6} />
            <Seg a={hp(v, base, base)} b={hp(v, 3, base)} p={ease(f, l(6, 0.3), 14)} color={OK} w={14} op={0.6 + 0.4 * wallGap} />
          </>
        )}
      </Stage>
      <Lbl x={v.ox - 40} y={v.oy - 4 * v.U} tex="4" size={50} color={ORANGE} op={tri} />
      <Lbl x={v.ox + 1.5 * v.U} y={v.oy - 2 * v.U + 36} tex="3" size={50} color={hl3 > 0.3 ? RED : ORANGE} op={tri} />
      <Lbl x={v.ox + 1.5 * v.U + 55} y={v.oy - 4 * v.U - 30} tex="5" size={52} color={hl5 > 0.3 ? RED : PURP} op={tri} />
      <Lbl x={v.ox + 80} y={(V0[1] + C0[1]) / 2 - 20} tex="6-r" size={50} color="#0a6e4a" op={tri * ease(f, l(1, 0.2), 10)} />
      <Lbl x={v.ox + 1.5 * v.U} y={(C0[1]) + 0} tex="3" size={48} op={ease(f, l(6, 0.15), 10) * (f >= l(6, 0) ? 1 : 0)} color={C.ink} />
      <R y={120} tex="\dfrac{\text{to the roof}}{6-r}=\dfrac35" size={50} start={l(1, 0.15)} end={e1} />
      <R y={270} tex="\text{to the roof}=\dfrac35(6-r)" size={48} start={l(1, 0.6)} end={e1} />
      <R y={120} tex="r=\dfrac35(6-r)" start={l(2, 0.4)} end={rowEnd} color="#0a6e4a" />
      <R y={255} tex="5r=3(6-r)" start={l(3, 0.15)} />
      <R y={340} tex="5r=18-3r" start={l(3, 0.6)} />
      <R y={430} tex="8r=18" start={l(4, 0.1)} />
      <R y={520} tex="r=\dfrac{18}{8}=\dfrac94" start={l(4, 0.55)} color="#0a6e4a" />
      <R y={670} tex="\dfrac94<3" start={l(6, 0.35)} />
      <AnsChip x={1330} y={690} start={l(7, 0.55)} chime={l(7, 0.96)} tex="9/4" />
    </>
  );
};

// ---------- solution 2 ----------

const Stretch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = STRETCH_V;
  const ext = ease(f, l(0, 0.3), 36);
  const faint = ext;
  const p = (x: number, y: number) => hp(v, x, y);
  const st = ease(f, l(1, 0.2), 16), st2 = ease(f, l(1, 0.65), 14);
  const s3 = ease(f, l(2, 0.2), 20);
  return (
    <>
      <Stage>
        <HouseSvg v={v} faint={faint} ext={ext} mid={ease(f, l(3, 0.2), 14)} />
        <Seg a={p(0, 6)} b={p(3, 6)} p={st} color={ORANGE} w={7} />
        <Seg a={p(3, 6)} b={p(3, 2)} p={st} color={ORANGE} w={7} />
        <Seg a={p(3, 2)} b={p(3, 0)} p={st2} color={RED} w={7} />
        <Seg a={p(3, 0)} b={p(4.5, 0)} p={st2} color={RED} w={7} />
        <View3D ox={1700} oy={765} U={30} big={s3} op={s3} lantern />
      </Stage>
      <Lbl x={p(1.5, 6)[0]} y={p(1.5, 6)[1] - 36} tex="3" size={50} op={st} color={ORANGE} />
      <Lbl x={p(3, 4)[0] + 44} y={p(3, 4)[1]} tex="4" size={50} op={st} color={ORANGE} />
      <Lbl x={p(2.6, 1)[0]} y={p(2.6, 1)[1]} tex="2" size={50} op={st2} color={RED} />
      <Lbl x={p(4.5, 0)[0] + 62} y={p(0, 0.55)[1]} tex="\dfrac32" size={46} op={st2} color={RED} />
      <R y={120} tex="2\cdot\dfrac34=\dfrac32" size={50} start={l(1, 0.65)} />
      <R y={255} tex="3+\dfrac32=\dfrac92" size={50} start={l(2, 0.5)} />
      <Tag x={1070} y={690} start={l(2, 0.3)} size={38} color={PURP} w={420}>one big pyramid, the lantern inside</Tag>
      <Lbl x={p(0, -0.1)[0]} y={p(0, 0)[1] + 38} tex="9" size={52} op={ease(f, l(3, 0.15), 10)} />
      <Lbl x={p(0.4, 3)[0] + 10} y={p(0.4, 3)[1]} tex="6" size={52} op={ease(f, l(3, 0.5), 10)} />
      <R y={385} tex="(3,4,5)\times\dfrac32=\left(\dfrac92,6,\dfrac{15}2\right)" size={46} start={l(4, 0.2)} />
      <Lbl x={p(-1.5, 3.2)[0]} y={p(-1.5, 3.2)[1]} tex="\dfrac{15}2" size={46} color={PURP} op={ease(f, l(4, 0.6), 10)} />
      <Lbl x={p(1.5, 3.2)[0] + 20} y={p(1.5, 3.2)[1]} tex="\dfrac{15}2" size={46} color={PURP} op={ease(f, l(4, 0.75), 10)} />
    </>
  );
};

const Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = STRETCH_V;
  const p = (x: number, y: number) => hp(v, x, y);
  const rr = 2.25, C0 = p(0, rr), V0 = p(0, 6), A = p(-4.5, 0), B = p(4.5, 0);
  const touch = [p(0, 0), p(1.8, 3.6), p(-1.8, 3.6)];
  const dots = ease(f, l(0, 0.1), 12);
  const spokes = ease(f, l(0, 0.5), 22);
  const tint = ease(f, l(1, 0.1), 16);
  const walls = ease(f, l(4, 0.1), 16);
  const e6 = l(6, 0);
  const gap = pulse(f, l(5, 0.2), l(6, 0));
  return (
    <>
      <Stage>
        <polygon points={`${A} ${B} ${V0}`} fill="rgba(123,97,255,0.05)" />
        <polygon points={`${C0} ${A} ${B}`} fill="rgba(12,194,129,0.18)" opacity={tint} />
        <polygon points={`${C0} ${B} ${V0}`} fill="rgba(249,115,22,0.18)" opacity={tint} />
        <polygon points={`${C0} ${A} ${V0}`} fill="rgba(123,97,255,0.18)" opacity={tint} />
        <HouseSvg v={v} faint={1 - walls} ext={1} fillOp={0} />
        <Ball2 v={v} cy={rr} rad={rr} />
        {[A, B, V0].map((q, i) => <Seg key={i} a={C0} b={q} p={spokes} color="#6b7280" w={5} dash="9 9" />)}
        {touch.map((q, i) => <Seg key={'h' + i} a={C0} b={q} p={tint} color={GREEN} w={7} />)}
        {touch.map((q, i) => <Dot key={'d' + i} at={q} color={GREEN} op={dots} r={13} />)}
        <Seg a={hp(v, 3, 2)} b={hp(v, 3, 2.25)} color={ORANGE} w={6} dash="8 8" op={gap} />
        <Seg a={hp(v, 2.25, 2.25)} b={hp(v, 3, 2.25)} color={OK} w={14} op={gap} />
      </Stage>
      <Lbl x={p(0.28, 1.1)[0]} y={p(0.28, 1.1)[1]} tex="r" size={50} color="#0a6e4a" op={tint} />
      <Lbl x={p(1.2, 3.2)[0] + 30} y={p(1.2, 3.2)[1] + 6} tex="r" size={50} color="#0a6e4a" op={tint} />
      <Lbl x={p(-1.2, 3.2)[0] - 30} y={p(-1.2, 3.2)[1] + 6} tex="r" size={50} color="#0a6e4a" op={tint} />
      <R y={120} tex="\text{area}=\dfrac12\cdot r\cdot\text{perimeter}" size={48} start={l(1, 0.5)} end={e6} />
      <R y={240} tex="\dfrac12\cdot9\cdot6=27" size={48} start={l(2, 0.25)} end={e6} />
      <R y={355} tex="9+\dfrac{15}2+\dfrac{15}2=9+15=24" size={48} start={l(2, 0.6)} end={e6} />
      <R y={490} tex="12r=27" size={50} start={l(3, 0.2)} end={e6} />
      <R y={565} tex="r=\dfrac{27}{12}=\dfrac94" size={50} start={l(3, 0.55)} end={e6} color="#0a6e4a" />
      <R y={700} tex="\dfrac94<3" size={50} start={l(5, 0.3)} end={e6} />
      <AnsChip x={1330} y={690} start={l(5, 0.8)} chime={l(5, 0.96)} tex="9/4" />
      <Chip x={PX} y={250} w={880} start={l(6, 0.15)} color={GREEN} size={44}>Only the floor and the roof stop the ball: pick Solution 2</Chip>
    </>
  );
};

// ---------- traps ----------

const Badge: React.FC<{ letter: string; start: number; end: number }> = ({ letter, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: PX, top: 120, width: 100, height: 100, borderRadius: '50%', background: RED, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>{letter}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = MAIN_V;
  const w = (i: number) => [l(i, 0), i + 1 < scene.lines.length ? l(i + 1, 0) : scene.frames] as const;
  const on = (i: number) => { const [a, b] = w(i); return ease(f, a, 10) * (1 - ease(f, b - 6, 8)); };
  const idx = [0, 1, 2, 3, 4, 5].filter((i) => f >= l(i, 0)).pop() ?? 0;
  const boxOp = idx === 0 ? ease(f, l(0, 0.7), 14) : 1;
  const T = (cy: number) => foot(2, 0, cy);
  const cs = [{ cy: 3.5, rad: 1.5 }, { cy: 2, rad: 2 }, { cy: 18 / 7, rad: 18 / 7 }, { cy: 18 / 7, rad: 18 / 7 }, { cy: 3, rad: 3 }, { cy: 3, rad: 3 }][idx];
  const bad = idx >= 2;
  const T0 = T(cs.cy), Tp = hp(v, T0[0], T0[1]), C0 = hp(v, 0, cs.cy);
  const Pd = hp(v, 0, 2), Pc = hp(v, 3, 2), V0 = hp(v, 0, 6);
  const cross = ease(f, l(3, 0.45), 12) * on(3);
  const red = bad ? 1 : 0;
  return (
    <>
      <Stage>
        <HouseSvg v={v} boxOp={boxOp} mid={0} />
        <Ball2 v={v} cy={cs.cy} rad={cs.rad} color={bad ? RED : GREEN} fill={bad ? 'rgba(239,67,67,0.14)' : undefined} />
        <Outside v={v} id="trap-out" cx={0} cy={cs.cy} rad={cs.rad} op={red * (idx === 3 ? 0 : 1)} />
        {idx === 1 && <Seg a={C0} b={Tp} color={GREEN} w={7} />}
        {idx === 1 && <RightMark at={Tp} to1={C0} to2={V0} size={22} />}
        {idx === 3 && (
          <>
            <polygon points={`${V0} ${Pd} ${Pc}`} fill="rgba(249,115,22,0.16)" />
            <polygon points={`${V0} ${hp(v, 0, 18 / 7)} ${hp(v, T(18 / 7)[0], T(18 / 7)[1])}`} fill="rgba(12,194,129,0.28)" />
            <Seg a={Pd} b={V0} color={RED} w={7} op={cross} />
          </>
        )}
        {idx === 0 && <Seg a={hp(v, -3, 2)} b={hp(v, 3, 2)} color="#6b7280" w={5} dash="10 10" />}
        {idx === 5 && <Seg a={hp(v, 0, 3)} b={hp(v, 0, 6)} color={C.ink} w={7} />}
        {idx === 4 && <Seg a={hp(v, 0, 3)} b={hp(v, 0, 6)} color={C.ink} w={7} />}
      </Stage>
      <Badge letter="A" start={l(0, 0)} end={l(1, 0)} />
      <R y={240} tex="r=\dfrac35(4-r)" start={l(0, 0.25)} end={l(1, 0)} />
      <R y={395} tex="r=\dfrac32" start={l(0, 0.55)} end={l(1, 0)} color={RED} />
      <Tag x={PX} y={540} start={l(0, 0.75)} end={l(1, 0)} size={44} color={RED} w={860}>only the pyramid: the box is forgotten</Tag>
      <Badge letter="B" start={l(1, 0)} end={l(2, 0)} />
      <R y={250} tex="\dfrac35\cdot4=\dfrac{12}5>2" size={54} start={l(1, 0.3)} end={l(2, 0)} />
      <Tag x={PX} y={400} start={l(1, 0.6)} end={l(2, 0)} size={44} color={RED} w={860}>room left to the roof: it can still grow</Tag>
      <Badge letter="D" start={l(2, 0)} end={l(4, 0)} />
      <R y={240} tex="r=\dfrac34(6-r)" start={l(2, 0.2)} end={l(4, 0)} />
      <R y={365} tex="7r=18" start={l(2, 0.55)} end={l(4, 0)} />
      <R y={450} tex="r=\dfrac{18}7" start={l(2, 0.8)} end={l(4, 0)} color={RED} />
      <R y={590} tex="6-r\;\leftrightarrow\;5" size={54} start={l(3, 0.2)} end={l(4, 0)} color="#0a6e4a" />
      <R y={690} tex="\dfrac34\to\dfrac35" size={54} start={l(3, 0.55)} end={l(4, 0)} color={RED} />
      <Lbl x={v.ox - 44} y={v.oy - 4 * v.U} tex="4" size={52} color={RED} op={on(3)} />
      <Badge letter="E" start={l(4, 0)} end={scene.frames} />
      <R y={250} tex="6-3=3" size={54} start={l(4, 0.3)} />
      <R y={370} tex="\dfrac35\cdot3=\dfrac95<3" size={52} start={l(5, 0.2)} color={RED} />
      <Tag x={PX} y={530} start={l(5, 0.55)} size={44} color={RED} w={860}>it pokes through the slanted roof</Tag>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = VAR_V;
  const grow = ease(f, l(0, 0.45), 50);
  const h = 2 + 3 * grow;
  const o = 1;
  return (
    <>
      <Stage>
        <HouseSvg v={{ ...v, h }} h={h} mid={1} />
        <Ball2 v={v} h={h} cy={3} rad={2.3} dash op={o} />
        <View3D ox={1400} oy={700} U={62} hb={h} />
      </Stage>
      <Lbl x={v.ox} y={hp(v, 0, 3)[1]} tex="?" size={90} color={C.muted} halo={false} />
      <Lbl x={1400} y={800} tex="6\times6" size={50} op={ease(f, l(0, 0.3), 10)} />
      <Lbl x={v.ox - 3 * v.U - 45} y={hp(v, 0, h / 2)[1]} tex="2\to5" size={46} op={ease(f, l(0, 0.4), 10)} />
      <Lbl x={v.ox + 50} y={hp(v, 0, h + 2)[1]} tex="4" size={50} op={ease(f, l(0, 0.8), 10)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const v = VAR_V;
  return (
    <>
      <Stage>
        <HouseSvg v={v} mid={1} />
        <Ball2 v={v} cy={3} rad={2.3} dash />
      </Stage>
      <Lbl x={v.ox} y={hp(v, 0, 3)[1]} tex="?" size={90} color={C.muted} halo={false} />
      <Chip x={PX} y={110} start={0} color={GREEN}><Tex tex="\text{radius}=\;?" size={56} /></Chip>
      <Tag x={PX} y={250} start={4} size={44} color={C.muted} w={860}>box height 5, same roof</Tag>
      <Countdown scene={scene} seconds={5} x={1400} y={580} tick={TICK} />
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = VAR_V;
  const shrink = ease(f, l(3, 0.1), 28);
  const rad = f < l(2, 0) ? 27 / 8 : 27 / 8 - (27 / 8 - 3) * shrink;
  const cy = rad;
  const showBall = f >= l(2, 0) - 40;
  const out = ease(f, l(2, 0.1), 12) * (1 - shrink);
  const gap = pulse(f, l(5, 0.1), l(5, 0.9));
  const T = foot(5, 0, 3), Tp = hp(v, T[0], T[1]), C0 = hp(v, 0, 3);
  const fin = ease(f, l(4, 0.1), 14);
  return (
    <>
      <Stage>
        <HouseSvg v={v} mid={1} wall={shrink * 0.5} />
        {showBall && <Ball2 v={v} cy={cy} rad={rad} />}
        {showBall && <Outside v={v} id="var-out" cx={0} cy={cy} rad={rad} op={out} />}
        {f >= l(4, 0) && (
          <>
            <Seg a={hp(v, 0, 3)} b={hp(v, 0, 9)} color={C.ink} w={6} op={fin} />
            <Seg a={C0} b={Tp} color="#6b7280" w={6} op={fin} />
            <Seg a={hp(v, 0, 3)} b={hp(v, 0, 3)} color={OK} />
            <Seg a={hp(v, 0, 3)} b={Tp} color={OK} w={0} />
            <Seg a={[C0[0] + (Tp[0] - C0[0]) * (3 / roofDist(5, 0, 3)), C0[1] + (Tp[1] - C0[1]) * (3 / roofDist(5, 0, 3))]} b={Tp} color={OK} w={14} op={gap} />
          </>
        )}
      </Stage>
      <R y={130} tex="5+4=9" start={l(0, 0.15)} end={l(3, 0)} />
      <R y={215} tex="r=\dfrac35(9-r)" start={l(0, 0.5)} end={l(3, 0)} />
      <R y={345} tex="5r=27-3r" start={l(1, 0.1)} end={l(3, 0)} />
      <R y={430} tex="8r=27" start={l(1, 0.4)} end={l(3, 0)} />
      <R y={510} tex="r=\dfrac{27}8" start={l(1, 0.7)} end={l(3, 0)} />
      <R y={650} tex="\dfrac{27}8>\dfrac{24}8=3" start={l(2, 0.3)} end={l(3, 0)} color={RED} />
      <Chip x={PX} y={130} start={l(3, 0.45)} end={NEVER} color={PURP}><Tex tex="r=3\;?" size={56} /></Chip>
      <R y={260} tex="9-3=6" start={l(4, 0.1)} />
      <R y={350} tex="\dfrac35\cdot6=\dfrac{18}5" start={l(4, 0.55)} />
      <R y={490} tex="\dfrac{18}5>3" start={l(5, 0.1)} color="#0a6e4a" />
      <AnsChip x={PX + 20} y={650} start={l(5, 0.5)} chime={l(5, 0.97)} tex="r=3" letter="" />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = MAIN_V;
  const m1 = ease(f, l(1, 0.05), 16);
  const mini = (ox: number, h: number) => ({ U: 42, ox, oy: 600, h });
  const A = mini(620, 2), B = mini(1300, 5);
  const gA = pulse(f, l(1, 0.3), l(1, 0.6)), gB = pulse(f, l(1, 0.65), l(2, 0));
  return (
    <>
      <Stage>
        <g opacity={1 - m1}>
          <HouseSvg v={v} mid={1} />
          <Ball2 v={v} cy={2.25} rad={2.25} />
          <Dot at={hp(v, 0, 2.25)} color={GREEN} />
        </g>
        <g opacity={m1}>
          <HouseSvg v={A} mid={0} floor={gA} roof={gA} />
          <Ball2 v={A} cy={2.25} rad={2.25} />
          <HouseSvg v={B} mid={0} wall={gB} />
          <Ball2 v={B} cy={3} rad={3} />
        </g>
      </Stage>
      <Chip x={480} y={660} start={l(1, 0.3)} color={PURP} size={42} w={380}>floor + roof</Chip>
      <Chip x={1160} y={660} start={l(1, 0.65)} color={ORANGE} size={42} w={280}>the walls</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slice': Slice,
  'sol1-grow': Grow,
  'sol1-solve': Solve,
  'sol2-stretch': Stretch,
  'sol2-solve': Solve2,
  traps: Traps,
  'variant-q': Variant,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3D lantern with a green "?" globe, 6 / 2 / 4 on the edges. No answer.
export const Thumb: React.FC = () => {
  const ox = 330, oy = 440, U = 70;
  const S = spots(ox, oy, U, 2);
  const bc = proj(ox, oy, U)(0, 0, 2.2);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['What Stops', <span key="w" style={{ color: C.red }}>It?</span>]}>
      <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%' }}>
        <View3D ox={ox} oy={oy} U={U} boxCol={DARK} pyrCol={DARK} ball={{ rad: 1.5 }} axis={1} />
        <text x={bc[0]} y={bc[1]} fontFamily={NUNITO} fontWeight={900} fontSize={96} textAnchor="middle" dominantBaseline="central" fill="#fff" paintOrder="stroke" stroke={GREEN} strokeWidth={10}>?</text>
        {[['6', S.six1], ['6', S.six2], ['2', S.two], ['4', S.four]].map(([t, p], i) => (
          <text key={i} x={(p as V)[0]} y={(p as V)[1]} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" fill={C.ink} paintOrder="stroke" stroke="#fff" strokeWidth={10}>{t as string}</text>
        ))}
      </svg>
    </ThumbFrame>
  );
};
