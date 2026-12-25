import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-double-angle-bigger-third';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#5b6275';
const AMBER = C.amber;
const VIO = C.violet; // x
const GRN = C.primary; // 2x (or 3x)
const PX = 900; // right panel x

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const kf = (f: number, pts: [number, number][]) => {
  const fr: number[] = [];
  pts.forEach(([a]) => fr.push(fr.length ? Math.max(a, fr[fr.length - 1] + 1) : a));
  return interpolate(f, fr, pts.map((p) => p[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
};
const hop = (f: number, s: number, e: number, xs: number[]) => xs[Math.min(xs.length - 1, Math.max(0, Math.floor(((f - s) / (e - s)) * xs.length)))];
const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

// ---------- pieces ----------
const Label: React.FC<{ p: P2; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0.01 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const arcPath = (v: P2, a: P2, b: P2, r: number) => {
  const ua: P2 = [a[0] - v[0], a[1] - v[1]];
  const ub: P2 = [b[0] - v[0], b[1] - v[1]];
  const la = Math.hypot(...ua);
  const lb = Math.hypot(...ub);
  const p1: P2 = [v[0] + (ua[0] / la) * r, v[1] + (ua[1] / la) * r];
  const p2: P2 = [v[0] + (ub[0] / lb) * r, v[1] + (ub[1] / lb) * r];
  const sweep = ua[0] * ub[1] - ua[1] * ub[0] > 0 ? 1 : 0;
  return { fill: `M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]} Z`, line: `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]}` };
};

type TriProps = {
  a: number; // angle at the left corner, degrees
  b: number; // angle at the right corner
  ox?: number;
  w?: number;
  oy?: number;
  mk?: number; // angle marks opacity
  la?: string | null; // labels
  lb?: string | null;
  lc?: string | null;
  lo?: number; // label opacity
  fs?: number;
  r?: number; // arc radius
  pulseC?: number;
  fill?: number;
  children?: React.ReactNode;
};
/** Triangle on a base from (ox, oy) to (ox + w, oy): left angle a (violet), right angle b (green), top angle (amber). */
const Tri: React.FC<TriProps> = ({ a, b, ox = 560, w = 800, oy = 700, mk = 1, la = 'x°', lb = '2x°', lc = '?', lo = 1, fs = 52, r = 56, pulseC = 0, fill = 1, children }) => {
  const c = 180 - a - b;
  const t = (w * Math.sin(rad(b))) / Math.sin(rad(a + b));
  const A: P2 = [ox, oy];
  const B: P2 = [ox + w, oy];
  const T: P2 = [ox + t * Math.cos(rad(a)), oy - t * Math.sin(rad(a))];
  const ua: P2 = [A[0] - T[0], A[1] - T[1]];
  const ub: P2 = [B[0] - T[0], B[1] - T[1]];
  const la_ = Math.hypot(...ua);
  const lb_ = Math.hypot(...ub);
  const bis: P2 = [ua[0] / la_ + ub[0] / lb_, ua[1] / la_ + ub[1] / lb_];
  const bl = Math.hypot(...bis) || 1;
  const flat = c > 140;
  const pc: P2 = flat ? [T[0], T[1] - 56] : [T[0] + (bis[0] / bl) * (r + 62), T[1] + (bis[1] / bl) * (r + 62)];
  const col = { a: VIO, b: GRN, c: AMBER };
  const mkA = arcPath(A, B, T, r);
  const mkB = arcPath(B, A, T, r);
  const mkC = arcPath(T, A, B, r * 0.85);
  const tri = `M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${T[0]} ${T[1]} Z`;
  return (
    <Stage>
      <path d={tri} fill={VIO} opacity={0.08 * fill} />
      {mk > 0.01 && (
        <>
          <path d={mkA.fill} fill={col.a} fillOpacity={0.3 * mk} />
          <path d={mkA.line} fill="none" stroke={col.a} strokeWidth={7} strokeLinecap="round" opacity={mk} />
          <path d={mkB.fill} fill={col.b} fillOpacity={0.3 * mk} />
          <path d={mkB.line} fill="none" stroke={col.b} strokeWidth={7} strokeLinecap="round" opacity={mk} />
          {!flat && <path d={mkC.fill} fill={col.c} fillOpacity={(0.3 + 0.35 * pulseC) * mk} />}
          {!flat && <path d={mkC.line} fill="none" stroke={col.c} strokeWidth={7 + 5 * pulseC} strokeLinecap="round" opacity={mk} />}
        </>
      )}
      <path d={tri} fill="none" stroke={GREY} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={A[0]} cy={A[1]} r={11} fill={GREY} />
      <circle cx={B[0]} cy={B[1]} r={11} fill={GREY} />
      <circle cx={T[0]} cy={T[1]} r={11} fill={GREY} />
      {la && <Label p={[A[0] + 54, A[1] + 58]} text={la} color={col.a} size={fs} opacity={lo} />}
      {lb && <Label p={[B[0] - 62, B[1] + 58]} text={lb} color={col.b} size={fs} opacity={lo} />}
      {lc && <Label p={pc} text={lc} color={col.c} size={fs} opacity={lo} />}
      {children}
    </Stage>
  );
};

/** A pie slice from `a0` to `a1` degrees (maths angles, y up) around (cx, cy). */
const Slice: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; color: string; fo?: number; dash?: boolean; o?: number }> = ({ cx, cy, r, a0, a1, color, fo = 0.3, dash, o = 1 }) => {
  if (o <= 0.01 || a1 - a0 < 0.01) return null;
  const p = (d: number): P2 => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return <path d={`M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 0 0 ${x1} ${y1} Z`} fill={color} fillOpacity={fo * o} stroke={color} strokeWidth={6} strokeLinejoin="round" strokeDasharray={dash ? '14 12' : undefined} opacity={o} />;
};

const Eq: React.FC<{ y: number; tex: string; start: number; until?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, until, x = PX, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; until?: number; children: React.ReactNode; size?: number }> = ({ x, y, color, start, until, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.25, ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      {children}
    </div>
  );
};

const CHOICES = ['30', '34', '35', '36', '59'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; small?: boolean; ok?: { i: number; at: number }; ring?: { i: number; at: number; color: string } }> = ({ x, y, start = () => 0, small, ok, ring }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: C.card, borderRadius: 18, padding: small ? '4px 16px' : '8px 20px', fontSize: small ? 44 : 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: C.muted, fontSize: 32 }}>{'ABCDE'[i]}</span>
          {c}
          {ok && ok.i === i && <div style={{ position: 'absolute', inset: -6, borderRadius: 22, border: `7px solid ${C.green}`, opacity: ease(f, ok.at, 8) }} />}
          {ring && ring.i === i && <div style={{ position: 'absolute', inset: -6, borderRadius: 22, border: `7px solid ${ring.color}`, opacity: ease(f, ring.at, 8) }} />}
        </div>
      ))}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 46, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

// ---------- scenes ----------
const TL = { ox: 140, w: 640, oy: 640 }; // the triangle on the left in most scenes

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => at(scene, 0, t);
  return (
    <>
      <Tri a={22} b={44} ox={560} w={800} oy={700} pulseC={pulse(f, L(0.55), 40)} fs={60} r={64} />
      <div style={{ position: 'absolute', left: 560, top: 190, fontSize: 38, fontWeight: 700, color: C.muted }}>not to scale</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tri {...TL} a={22} b={44} />
      <QCard x={PX} y={150} w={940} start={2}>
        Two angles of a triangle measure <Mark on={n(1, 0.5)}>x° and 2x°</Mark>, where x is a whole number. <Mark on={n(2, 0.45)}>The third angle is larger than both.</Mark> <Mark on={n(3, 0.05)}>How many values of x</Mark> are possible?
      </QCard>
      <ChoiceRow x={PX} y={640} start={(i) => n(3, 0.45 + i * 0.09)} />
      <div style={{ position: 'absolute', left: TL.ox, top: 190, fontSize: 38, fontWeight: 700, color: C.muted, ...fadeUp(f, 4) }}>not to scale</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tri {...TL} a={22} b={44} pulseC={pulse(f, n(1, 0.3), 40)} />
      <div style={{ opacity: ease(f, n(0, 0.45), 12) }}>
        <Tri a={10} b={20} ox={1060} w={560} oy={520} la="10°" lb="20°" lc="?" fs={50} r={44} mk={1} />
      </div>
      <Tag x={1060} y={640} color={AMBER} start={n(1, 0.35)} size={50}>third = biggest</Tag>
    </>
  );
};

const makePause = (g: { a: number; b: number; lb: string }, q: string, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tri {...TL} a={g.a} b={g.b} lb={g.lb} />
      <Countdown scene={scene} seconds={5} x={1440} y={400} tick={TICK} />
      <div style={{ position: 'absolute', left: PX + 60, top: 650, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>{q}</div>
      {withChoices && <ChoiceRow x={PX} y={740} small />}
    </>
  );
};

// ----- Solution 1 -----

const Sol1Third: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const cx = 1350;
  const cy = 470;
  const R = 240;
  const slide = 1 - kf(f, [[n(0, 0.1), 0], [n(0, 0.7), 1]]);
  const wedges: [number, number, string, number, number][] = [
    [158, 180, VIO, -300, 70],
    [114, 158, GRN, 0, 150],
    [0, 114, AMBER, 300, 70],
  ];
  return (
    <>
      <Tri {...TL} a={22} b={44} pulseC={pulse(f, n(3, 0.1), 40)} />
      <Stage>
        <line x1={cx - R - 40} y1={cy} x2={cx + R + 40} y2={cy} stroke={GREY} strokeWidth={6} strokeLinecap="round" opacity={ease(f, n(0, 0.6), 12)} />
        {wedges.map(([a0, a1, col, dx, dy], i) => (
          <g key={i} transform={`translate(${dx * slide} ${dy * slide})`} opacity={ease(f, n(0, 0.05 + i * 0.05), 8)}>
            <Slice cx={cx} cy={cy} r={R} a0={a0} a1={a1} color={col} fo={0.35} />
          </g>
        ))}
      </Stage>
      <Tag x={cx - 100} y={cy + 28} color={GREY} start={n(0, 0.78)} size={50}>180°</Tag>
      <Eq y={580} tex={String.raw`x + 2x = 3x`} start={n(1, 0.45)} />
      <Eq y={665} tex={String.raw`\text{third} = 180 - 3x`} start={n(2, 0.5)} />
      <Eq y={750} tex={String.raw`180 - 3x > 2x`} start={n(3, 0.1)} color={AMBER} />
    </>
  );
};

const BAR = 4; // px per degree
const BY = { g: 240, o: 365 };
const Sol1Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const hopS = n(3, 0.05);
  const hopE = n(3, 0.8);
  const x =
    f < hopS ? 30 : f <= hopE ? hop(f, hopS, hopE, [30, 31, 32, 33, 34, 35, 36]) : f < n(5, 0) ? 36 : kf(f, [[n(5, 0), 36], [n(5, 0.4), 1]]);
  // numbers are shown only at the values the voice names (never while x slides)
  const nums: [number, number, number] | null = f >= n(5, 0.45) ? [1, 2, 177] : f >= n(5, 0) ? null : f >= n(3, 0.85) ? [36, 72, 72] : f >= hopS ? null : [30, 60, 90];
  const lo = f >= n(5, 0.45) ? ease(f, n(5, 0.45), 8) : f >= n(5, 0) ? 0 : f >= n(3, 0.85) ? ease(f, n(3, 0.85), 8) : f >= hopS ? 0 : ease(f, n(0, 0.35), 10);
  const g = 2 * x;
  const o = 180 - 3 * x;
  const bo = ease(f, n(0, 0.1), 12);
  const gEnd = PX + BAR * g;
  const oEnd = PX + BAR * o;
  const dim = ease(f, n(2, 0.0), 10) * (1 - ease(f, n(3, 0.0), 10));
  return (
    <>
      <Tri {...TL} a={x} b={2 * x} mk={x > 4 ? 1 : 0} la={nums ? `${nums[0]}°` : null} lb={nums ? `${nums[1]}°` : null} lc={nums ? `${nums[2]}°` : null} lo={lo} r={x < 6 ? 30 : 56} />
      <div style={{ position: 'absolute', left: PX, top: BY.g - 66, fontSize: 48, fontWeight: 900, color: GRN, opacity: bo }}>2x</div>
      <div style={{ position: 'absolute', left: PX, top: BY.o - 66, fontSize: 48, fontWeight: 900, color: AMBER, opacity: bo }}>third</div>
      <Stage>
        <rect x={PX} y={BY.g} width={Math.max(4, BAR * g)} height={44} rx={12} fill={GRN} opacity={bo} />
        <rect x={PX} y={BY.o} width={Math.max(4, BAR * o)} height={44} rx={12} fill={AMBER} opacity={bo} />
        {dim > 0.01 && (
          <g opacity={dim}>
            <line x1={gEnd} y1={BY.g + 44} x2={gEnd} y2={450} stroke={GRN} strokeWidth={4} strokeDasharray="6 8" />
            <line x1={oEnd} y1={BY.o + 44} x2={oEnd} y2={450} stroke={AMBER} strokeWidth={4} strokeDasharray="6 8" />
            <line x1={gEnd} y1={450} x2={oEnd} y2={450} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
        {f >= n(3, 0.85) && <line x1={gEnd} y1={BY.g - 4} x2={gEnd} y2={BY.o + 48} stroke={C.red} strokeWidth={5} strokeDasharray="8 8" opacity={ease(f, n(3, 0.85), 8) * (1 - ease(f, n(5, 0), 8))} />}
      </Stage>
      {nums && (
        <>
          <div style={{ position: 'absolute', left: gEnd + 18, top: BY.g - 6, fontSize: 52, fontWeight: 900, color: GRN, opacity: lo }}>{nums[1]}</div>
          <div style={{ position: 'absolute', left: oEnd + 18, top: BY.o - 6, fontSize: 52, fontWeight: 900, color: AMBER, opacity: lo }}>{nums[2]}</div>
        </>
      )}
      <Tag x={PX + 350} y={BY.g - 6} color={GRN} start={n(1, 0.3)} until={n(2, 0.0)} size={44}>+2</Tag>
      <Tag x={PX + 470} y={BY.o - 6} color={AMBER} start={n(1, 0.6)} until={n(2, 0.0)} size={44}>−3</Tag>
      <Tag x={PX + 360} y={470} color={C.ink} start={n(2, 0.45)} until={n(3, 0.0)} size={44}>gap 30</Tag>
      <Tag x={PX} y={510} color={C.red} start={n(2, 0.1)} until={n(3, 0.0)} size={44}>−5 each step</Tag>
      <Eq y={590} tex={String.raw`90 - 60 = 30`} start={n(2, 0.5)} />
      <Eq y={670} tex={String.raw`30 \div 5 = 6`} start={n(3, 0.0)} />
      <Eq y={750} tex={String.raw`x < 36`} start={n(4, 0.5)} color={C.red} />
      <Eq y={750} x={1330} tex={String.raw`x \ge 1`} start={n(5, 0.5)} color={C.green} />
    </>
  );
};

const NL = { x0: 160, step: 44, y: 280 };
const nlx = (k: number) => NL.x0 + (k - 1) * NL.step;
const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const count = Math.floor(kf(f, [[n(0, 0.12), 0], [n(0, 0.78), 35]]) + 0.001);
  const t3 = ease(f, n(2, 0.1), 12);
  return (
    <>
      <Stage>
        <line x1={nlx(1) - 40} y1={NL.y} x2={nlx(36) + 50} y2={NL.y} stroke={GREY} strokeWidth={6} strokeLinecap="round" opacity={ease(f, 0, 10)} />
        {Array.from({ length: 35 }, (_, i) => i + 1).map((k) => k <= count && <circle key={k} cx={nlx(k)} cy={NL.y} r={15} fill={C.green} stroke="#fff" strokeWidth={4} />)}
        <circle cx={nlx(36)} cy={NL.y} r={15} fill={C.bg} stroke={C.red} strokeWidth={7} opacity={ease(f, n(0, 0.8), 8)} />
        <Label p={[nlx(1), NL.y + 52]} text="1" opacity={ease(f, n(0, 0.12), 8)} />
        <Label p={[nlx(36), NL.y + 52]} text="36" color={C.red} opacity={ease(f, n(0, 0.8), 8)} />
      </Stage>
      <div style={{ opacity: t3 }}>
        <Tri a={35} b={70} ox={140} w={520} oy={740} la="35°" lb="70°" lc="75°" fs={48} />
      </div>
      <Answer x={1150} y={520} value="35" start={n(1, 0.6)} chime={CHIME} />
      <ChoiceRow x={900} y={700} ok={{ i: 2, at: n(2, 0.0) }} />
    </>
  );
};

// ----- Solution 2 -----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const cx = 640;
  const cy = 640;
  const R = 330;
  const u = 36;
  const widen = kf(f, [[n(3, 0.1), 0], [n(3, 0.9), 1]]);
  const oAng = 2 * u + (114 - 2 * u) * widen; // orange wedge
  const rest = 180 - oAng;
  const vAng = (rest / 3) * (f >= n(3, 0.1) ? 1 : 1);
  const vA = f < n(3, 0.1) ? u : vAng;
  const gA = 2 * vA;
  const mid = (a0: number, a1: number) => rad((a0 + a1) / 2);
  const lab = (a0: number, a1: number, rr: number): P2 => [cx + rr * Math.cos(mid(a0, a1)), cy - rr * Math.sin(mid(a0, a1))];
  return (
    <>
      <Stage>
        <line x1={cx - R - 30} y1={cy} x2={cx + R + 30} y2={cy} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
        <Slice cx={cx} cy={cy} r={R} a0={180 - vA} a1={180} color={VIO} o={ease(f, n(0, 0.2), 10)} />
        <Slice cx={cx} cy={cy} r={R} a0={180 - vA - gA} a1={180 - vA} color={GRN} o={ease(f, n(0, 0.55), 10)} />
        <Slice cx={cx} cy={cy} r={R} a0={0} a1={oAng} color={AMBER} dash={f < n(3, 0.1)} o={ease(f, n(1, 0.15), 10)} />
        <Label p={lab(180 - vA, 180, R + 52)} text="x" color={VIO} opacity={ease(f, n(0, 0.2), 10)} />
        <Label p={lab(180 - vA - gA, 180 - vA, R + 56)} text="2x" color={GRN} opacity={ease(f, n(0, 0.55), 10)} />
        <Label p={lab(0, oAng, R + 70)} text="third" color={AMBER} opacity={ease(f, n(1, 0.15), 10)} />
      </Stage>
      <Tag x={1200} y={230} color={VIO} start={n(0, 0.2)} size={44}>1 part = x</Tag>
      <Tag x={1200} y={310} color={GRN} start={n(0, 0.55)} size={44}>2 parts = 2x</Tag>
      <Tag x={1200} y={390} color={AMBER} start={n(1, 0.15)} until={n(3, 0.1)} size={44}>2 parts = third</Tag>
      <Tag x={1200} y={390} color={AMBER} start={n(3, 0.2)} size={44}>third &gt; 2 parts</Tag>
      <Tag x={1200} y={470} color={GREY} start={n(1, 0.5)} until={n(3, 0.1)} size={44}>5 equal parts</Tag>
      <Eq x={1200} y={560} tex={String.raw`180 \div 5 = 36`} start={n(2, 0.1)} />
      <Eq x={1200} y={650} tex={String.raw`x < 36`} start={n(3, 0.5)} color={C.red} />
      <Tag x={1200} y={740} color={C.green} start={n(4, 0.1)} until={n(5, 0.0)} size={48}>x: 1 to 35</Tag>
      <Tag x={1200} y={740} color={VIO} start={n(5, 0.35)} size={44}>x and 2x: neat parts</Tag>
    </>
  );
};

// ----- Traps -----

const TrapRow: React.FC<{ y: number; start: number; chip: string; children: React.ReactNode }> = ({ y, start, chip, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, height: 130, borderRadius: 28, background: C.card, boxShadow: '0 6px 24px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 30, top: 28, fontSize: 56, fontWeight: 900, color: C.red }}>{chip}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const dx = (k: number) => 360 + (k - 1) * 28;
  const dots = Math.floor(kf(f, [[n(1, 0.0), 0], [n(1, 0.4), 34]]) + 0.001);
  const r1 = ease(f, n(1, 0.5), 10);
  return (
    <>
      <TrapRow y={170} start={n(0, 0.0)} chip="D 36">
        <div style={{ position: 'absolute', left: 300, top: 32, ...fadeUp(f, n(0, 0.15)) }}><Tex tex={String.raw`36^\circ,\ 72^\circ,\ 72^\circ`} size={56} /></div>
        <div style={{ position: 'absolute', left: 1030, top: 26 }}><Tag x={0} y={0} color={C.red} start={n(0, 0.5)} size={44}>72 = 72: a tie</Tag></div>
      </TrapRow>
      <TrapRow y={325} start={n(1, 0.0)} chip="B 34">
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1800} height={130}>
          {Array.from({ length: 34 }, (_, i) => i + 2).map((k) => k - 1 <= dots && <circle key={k} cx={dx(k) - 20} cy={65} r={10} fill={C.green} />)}
          <circle cx={dx(1) - 20} cy={65} r={13} fill="none" stroke={C.red} strokeWidth={7} opacity={r1} />
        </svg>
        <div style={{ position: 'absolute', left: 1360, top: 26 }}><Tag x={0} y={0} color={C.red} start={n(1, 0.5)} size={44}>x = 1 left out</Tag></div>
      </TrapRow>
      <TrapRow y={480} start={n(2, 0.0)} chip="E 59">
        <div style={{ position: 'absolute', left: 300, top: 32, ...fadeUp(f, n(2, 0.3)) }}><Tex tex={String.raw`x = 59:\ \text{third} = 3^\circ`} size={56} /></div>
        <div style={{ position: 'absolute', left: 1010, top: 32, ...fadeUp(f, n(3, 0.15)) }}><Tex tex={String.raw`3 < 59,\quad 3 < 118`} size={56} color={C.red} /></div>
      </TrapRow>
      <TrapRow y={635} start={n(4, 0.0)} chip="A 30">
        <div style={{ position: 'absolute', left: 300, top: 32, ...fadeUp(f, n(4, 0.3)) }}><Tex tex={String.raw`30^\circ,\ 60^\circ,\ 90^\circ`} size={56} /></div>
        <div style={{ position: 'absolute', left: 1010, top: 32, ...fadeUp(f, n(5, 0.35)) }}><Tex tex={String.raw`31^\circ,\ 62^\circ,\ 87^\circ`} size={56} color={C.green} /></div>
        <div style={{ position: 'absolute', left: 1470, top: 26 }}><Tag x={0} y={0} color={C.green} start={n(5, 0.7)} size={44}>works too</Tag></div>
      </TrapRow>
    </>
  );
};

// ----- Variant -----

const VAR = { a: 17, b: 51 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tri {...TL} a={VAR.a} b={VAR.b} lb="3x°" />
      <QCard x={PX} y={200} w={940} start={2}>
        <Mark on={n(0, 0.55)}>Two angles: x° and 3x°.</Mark> The third angle is <Mark on={n(1, 0.25)}>larger than both.</Mark> <Mark on={n(1, 0.55)}>How many values of x</Mark> are possible?
      </QCard>
      <div style={{ position: 'absolute', left: TL.ox, top: 190, fontSize: 38, fontWeight: 700, color: C.muted, ...fadeUp(f, 4) }}>not to scale</div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const cx = 1300;
  const cy = 520;
  const R = 240;
  const sw = 180 / 7;
  const seven = ease(f, n(1, 0.1), 14);
  const v = [0, 1, 2, 3, 4, 5, 6].map((k) => k);
  const morph = f >= n(5, 0) ? ease(f, n(5, 0.0), 16) : 0;
  const a = VAR.a + (25 - VAR.a) * morph;
  const b = VAR.b + (75 - VAR.b) * morph;
  const late = f >= n(5, 0.1);
  return (
    <>
      <Tri {...TL} a={a} b={b} lb={late ? '75°' : '3x°'} la={late ? '25°' : 'x°'} lc={late ? '80°' : '?'} />
      <Stage>
        <line x1={cx - R - 30} y1={cy} x2={cx + R + 30} y2={cy} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
        {f < n(1, 0.1) ? (
          <>
            <Slice cx={cx} cy={cy} r={R} a0={180 - VAR.a} a1={180} color={VIO} o={ease(f, n(0, 0.15), 10)} />
            <Slice cx={cx} cy={cy} r={R} a0={180 - VAR.a - VAR.b} a1={180 - VAR.a} color={GRN} o={ease(f, n(0, 0.4), 10)} />
            <Slice cx={cx} cy={cy} r={R} a0={0} a1={180 - VAR.a - VAR.b} color={AMBER} o={ease(f, n(0, 0.65), 10)} />
          </>
        ) : (
          v.map((k) => {
            const col = k === 0 ? VIO : k < 4 ? GRN : AMBER;
            return <Slice key={k} cx={cx} cy={cy} r={R} a0={180 - (k + 1) * sw} a1={180 - k * sw} color={col} o={seven} dash={k >= 4} />;
          })
        )}
      </Stage>
      <Eq x={1000} y={570} tex={String.raw`x + 3x = 4x`} start={n(0, 0.3)} />
      <Eq x={1000} y={650} tex={String.raw`7x < 180`} start={n(1, 0.45)} />
      <Eq x={1450} y={650} tex={String.raw`x < 26`} start={n(2, 0.8)} />
      <Eq x={1000} y={730} tex={String.raw`7 \times 26 = 182 > 180`} start={n(2, 0.45)} color={C.red} />
      <Eq x={1450} y={570} tex={String.raw`7x = 175`} start={n(3, 0.1)} color={C.green} />
      <Answer x={1700} y={330} value="25" start={n(4, 0.6)} chime={CHIME} />
      <Tag x={PX + 100} y={190} color={C.green} start={n(5, 0.4)} size={44}>25° + 75° + 80° = 180°</Tag>
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const card = (i: number, tex: string, color: string, until?: number) => (
    <div style={{ position: 'absolute', left: 260, top: 300, width: 1400, textAlign: 'center', opacity: ease(f, n(i, 0.15), 12) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      <div style={{ display: 'inline-block', background: C.card, border: `6px solid ${color}`, borderRadius: 32, padding: '30px 60px', whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={76} />
      </div>
    </div>
  );
  return (
    <>
      <div style={{ opacity: fadeTo(f, n(2, 0.02)) }}>
        {card(0, String.raw`\text{third} = 180 - 3x`, VIO, n(1, 0.1))}
        {card(1, String.raw`180 - 3x > 2x \;\Rightarrow\; x < 36`, AMBER)}
      </div>
      <Confetti x={960} y={380} start={n(2, 0.2)} seed={5} />
      <SignOff start={n(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause({ a: 22, b: 44, lb: '2x°' }, 'How many whole numbers x?', true),
  'sol1-third': Sol1Third,
  'sol1-limit': Sol1Limit,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause({ a: VAR.a, b: VAR.b, lb: '3x°' }, 'x and 3x: how many x?', false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the x° and 2x° triangle with the top angle marked, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Who Stays</span>, <span key="b">on <span style={{ color: C.red }}>Top?</span></span>]}>
    <svg viewBox="480 330 960 460" style={{ width: '100%', height: '100%' }}>
      <ThumbFig />
    </svg>
  </ThumbFrame>
);

const ThumbFig: React.FC = () => {
  const [a, b] = [22, 44];
  const w = 800;
  const A: P2 = [560, 700];
  const B: P2 = [1360, 700];
  const t = (w * Math.sin(rad(b))) / Math.sin(rad(a + b));
  const T: P2 = [A[0] + t * Math.cos(rad(a)), A[1] - t * Math.sin(rad(a))];
  const mA = arcPath(A, B, T, 80);
  const mB = arcPath(B, A, T, 80);
  const mC = arcPath(T, A, B, 80);
  return (
    <>
      <path d={`M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${T[0]} ${T[1]} Z`} fill={VIO} fillOpacity={0.08} stroke={GREY} strokeWidth={12} strokeLinejoin="round" />
      <path d={mA.fill} fill={VIO} fillOpacity={0.3} />
      <path d={mA.line} fill="none" stroke={VIO} strokeWidth={12} />
      <path d={mB.fill} fill={GRN} fillOpacity={0.3} />
      <path d={mB.line} fill="none" stroke={GRN} strokeWidth={12} />
      <path d={mC.fill} fill={C.red} fillOpacity={0.5} />
      <path d={mC.line} fill="none" stroke={C.red} strokeWidth={14} />
      <Label p={[A[0] + 70, A[1] + 50]} text="x°" color={VIO} size={80} />
      <Label p={[B[0] - 80, B[1] + 50]} text="2x°" color={GRN} size={80} />
    </>
  );
};
