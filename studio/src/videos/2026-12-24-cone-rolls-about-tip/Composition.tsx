import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cone-rolls-about-tip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281';
const PUR = '#7b61ff';
const ORG = '#f59e0b';
const BLU = '#3b82f6';
const OK = C.green;
const RED = C.red;
const COLS = [ORG, PUR, BLU, GRN];
const CONE_FILL = 'rgba(123,97,255,0.25)';

type Pt = [number, number];
const eio = (t: number) => interpolate(t, [0, 1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const pt = (cx: number, cy: number, r: number, a: number): Pt => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
/** Clockwise (on screen) arc from angle a0 to a1 (degrees, 0 = right), in pieces of at most 90 degrees. */
const arcD = (cx: number, cy: number, r: number, a0: number, a1: number, move = true) => {
  const n = Math.max(1, Math.ceil((a1 - a0) / 90));
  let d = move ? `M${pt(cx, cy, r, a0).join(',')}` : '';
  for (let k = 1; k <= n; k++) d += ` A${r},${r} 0 0 1 ${pt(cx, cy, r, a0 + ((a1 - a0) * k) / n).join(',')}`;
  return d;
};
const wedgeD = (cx: number, cy: number, r: number, a0: number, a1: number) => `M${cx},${cy} L${pt(cx, cy, r, a0).join(',')} ${arcD(cx, cy, r, a0, a1, false)} Z`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Parts of one row, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const CHOICES = ['2', '3', '4', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; tick?: number }> = ({ x, y, pulses = [], tick = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const ok = i === 2 && f >= tick;
        const sc = ok ? pop(f, tick) : 1 + 0.12 * p;
        return (
          <div key={i} style={{ transform: `scale(${sc})`, display: 'flex', alignItems: 'center', gap: 10, background: ok ? OK : p > 0.02 ? 'rgba(123,97,255,0.16)' : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : p > 0.02 ? PUR : C.line}`, borderRadius: 18, padding: '4px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: ok ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {c}
            {ok && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const CardBox: React.FC<{ w: number; children: React.ReactNode }> = ({ w, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 40, top: 118, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.27, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const QCard: React.FC<{ m?: number[] }> = ({ m = [] }) => {
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <CardBox w={1180}>
      A paper cone lies on its side on a table and rolls around its tip, which stays in one place. The slanted side of the cone is <Mark on={g(0)}>12 cm</Mark> long and its base has a radius of <Mark on={g(1)}>3 cm</Mark>. How many <Mark on={g(2)}>full turns</Mark> does<br />the cone make about its own <Mark on={g(3)}>center line</Mark> before it<br />first returns to where it started?
    </CardBox>
  );
};
const VCard: React.FC = () => (
  <CardBox w={1180}>
    Another paper cone rolls around its tip in the same way. Its slanted side is 20&nbsp;cm long, and its base is 8&nbsp;cm across. How many full turns does it make before it&apos;s first back at the start?
  </CardBox>
);

// ---------- side view of the cone lying on the table (NOT to scale) ----------
const sideGeo = (rb: number, L = 420) => {
  const sa = rb / L, ca = Math.sqrt(1 - sa * sa), h = L * ca;
  const c: Pt = [h * ca, -h * sa];
  return { c, hi: [c[0] - rb * sa, c[1] - rb * ca] as Pt, lo: [c[0] + rb * sa, c[1] + rb * ca] as Pt, ang: (Math.asin(sa) * 180) / Math.PI };
};
/** Tip at (x0, y0), table along y0. `rot` tips the cone about its tip; `axis` / `stripe` / `pin` are start frames. */
const SideCone: React.FC<{ x0: number; y0: number; s: number; rb?: number; rot?: number; axis?: number; stripe?: number; pin?: number; op?: number; table?: boolean; u?: number }> = ({
  x0, y0, s, rb = 160, rot = 0, axis = INF, stripe = INF, pin = INF, op = 1, table = true, u,
}) => {
  const f = useCurrentFrame();
  const g = sideGeo(rb);
  return (
    <Svg>
      <g opacity={op}>
        {table && <line x1={x0 - 70 * s} y1={y0 + 5 * s} x2={x0 + 560 * s} y2={y0 + 5 * s} stroke="#b9bfcc" strokeWidth={8} strokeLinecap="round" />}
        <g transform={`translate(${x0} ${y0}) scale(${s}) rotate(${rot})`}>
          <polygon points={`0,0 ${g.hi.join(',')} ${g.lo.join(',')}`} fill={CONE_FILL} stroke="#333" strokeWidth={6 / s} strokeLinejoin="round" />
          <ellipse cx={g.c[0]} cy={g.c[1]} rx={42} ry={rb} transform={`rotate(${-g.ang} ${g.c[0]} ${g.c[1]})`} fill="rgba(123,97,255,0.18)" stroke="#333" strokeWidth={6 / s} />
          {f >= axis && <line x1={0} y1={0} x2={g.c[0] * ease(f, axis, 20)} y2={g.c[1] * ease(f, axis, 20)} stroke={GRN} strokeWidth={8 / s} strokeDasharray={`${22 / s} ${14 / s}`} strokeLinecap="round" />}
          {f >= axis && <circle cx={g.c[0]} cy={g.c[1]} r={9 / s} fill={GRN} opacity={ease(f, axis + 14, 8)} />}
          {f >= stripe && (u === undefined || u <= 0) && <line x1={0} y1={0} x2={g.lo[0] * ease(f, stripe, 24)} y2={g.lo[1] * ease(f, stripe, 24)} stroke={ORG} strokeWidth={14 / s} strokeLinecap="round" />}
          {f >= stripe && u !== undefined && u > 0 && (() => {
            const ph = 2 * Math.PI * u, ca = Math.sqrt(1 - (rb / 420) ** 2);
            const e: Pt = [g.c[0] + Math.cos(ph) * (g.lo[0] - g.c[0]) + Math.sin(ph) * 42 * ca, g.c[1] + Math.cos(ph) * (g.lo[1] - g.c[1]) - Math.sin(ph) * 42 * (rb / 420)];
            return <line x1={0} y1={0} x2={e[0]} y2={e[1]} stroke={ORG} strokeWidth={14 / s} strokeLinecap="round" opacity={Math.sin(ph) > 0 ? 0.35 : 1} />;
          })()}
        </g>
        {f >= pin && <circle cx={x0} cy={y0} r={17 * pop(f, pin)} fill={RED} stroke="#fff" strokeWidth={5} />}
      </g>
    </Svg>
  );
};
const ArcArrow: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; color: string; w?: number; prog?: number }> = ({ cx, cy, r, a0, a1, color, w = 12, prog = 1 }) => {
  const a = a0 + (a1 - a0) * prog;
  const e = pt(cx, cy, r, a);
  const tx = -Math.sin((a * Math.PI) / 180), ty = Math.cos((a * Math.PI) / 180);
  const nx = -ty, ny = tx, k = w * 1.7;
  return (
    <g opacity={prog > 0 ? 1 : 0}>
      <path d={arcD(cx, cy, r, a0, Math.max(a0 + 0.1, a))} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${e[0] + tx * k * 1.4},${e[1] + ty * k * 1.4} ${e[0] + nx * k},${e[1] + ny * k} ${e[0] - nx * k},${e[1] - ny * k}`} fill={color} />
    </g>
  );
};

/** Flat ellipse arc lying on the table around the tip (3/4 turn, arrowhead at the front). */
const FlatArc: React.FC<{ cx: number; cy: number; rx: number; ry: number; color: string; w?: number; prog?: number }> = ({ cx, cy, rx, ry, color, w = 12, prog = 1 }) => {
  const a1 = 180 + 270 * prog, r = Math.PI / 180;
  const P = (a: number) => `${cx + rx * Math.cos(a * r)},${cy + ry * Math.sin(a * r)}`;
  const n = 40, d = Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${P(180 + (270 * prog * i) / n)}`).join(' ');
  const tx = -rx * Math.sin(a1 * r), ty = ry * Math.cos(a1 * r), tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl, k = w * 1.7;
  const ex = cx + rx * Math.cos(a1 * r), ey = cy + ry * Math.sin(a1 * r);
  return (
    <g opacity={prog > 0 ? 1 : 0}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${ex + ux * k * 1.4},${ey + uy * k * 1.4} ${ex - uy * k},${ey + ux * k} ${ex + uy * k},${ey - ux * k}`} fill={color} />
    </g>
  );
};

// ---------- top view, TRUE scale 25 px per cm ----------
const TX = 620, TY = 470, RR = 300;
const TopCone: React.FC<{ th: number; ox?: number; oy?: number; marker?: boolean; glow?: number; op?: number }> = ({ th, ox = TX, oy = TY, marker = false, glow = 0, op = 1 }) => {
  const a = (th * Math.PI) / 180;
  const d: Pt = [Math.cos(a), Math.sin(a)], p: Pt = [-Math.sin(a), Math.cos(a)];
  const c: Pt = [ox + 281 * d[0], oy + 281 * d[1]];
  const p1: Pt = [c[0] + 75 * p[0], c[1] + 75 * p[1]], p2: Pt = [c[0] - 75 * p[0], c[1] - 75 * p[1]];
  const phi = -4 * a;
  const m: Pt = [c[0] + d[0] * 19 * Math.cos(phi) + p[0] * 75 * Math.sin(phi), c[1] + d[1] * 19 * Math.cos(phi) + p[1] * 75 * Math.sin(phi)];
  return (
    <g opacity={op}>
      <polygon points={`${ox},${oy} ${p1.join(',')} ${p2.join(',')}`} fill={CONE_FILL} stroke="#333" strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={c[0]} cy={c[1]} rx={19} ry={75} transform={`rotate(${th} ${c[0]} ${c[1]})`} fill="rgba(123,97,255,0.22)" stroke={glow > 0 ? GRN : '#333'} strokeWidth={5 + 9 * glow} />
      {marker && <circle cx={m[0]} cy={m[1]} r={10} fill={ORG} stroke="#fff" strokeWidth={3} />}
    </g>
  );
};
const TipDot: React.FC<{ x?: number; y?: number; start: number }> = ({ x = TX, y = TY, start }) => {
  const f = useCurrentFrame();
  return f < start ? null : <circle cx={x} cy={y} r={15 * pop(f, start)} fill={RED} stroke="#fff" strokeWidth={4} />;
};
const PathCircle: React.FC<{ prog?: number; op?: number; color?: string; w?: number }> = ({ prog = 1, op = 1, color = GRN, w = 6 }) => (
  <circle cx={TX} cy={TY} r={RR} fill="none" stroke={color} strokeWidth={w} opacity={op} strokeDasharray={`${2 * Math.PI * RR * prog} 4000`} />
);
const DOT = (a: number): Pt => pt(TX, TY, RR, a);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <SideCone x0={520} y0={640} s={1.15} pin={6} />
      <Svg><FlatArc cx={520} cy={640} rx={150} ry={40} color={PUR} prog={ease(f, 10, 50)} /></Svg>
      <Chip x={1180} y={160} start={at(scene, 0, 0.55)} color={PUR} soft size={52}>Not to scale</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = (i: number) => at(scene, 4, 0.1 + 0.17 * i);
  const pulses = [0, 1, 2, 3, 4].map(p);
  const m = [at(scene, 2, 0.5), at(scene, 2, 0.8), at(scene, 3, 0.45), at(scene, 3, 0.7)];
  const x0 = 1330, y0 = 560, s = 0.8;
  return (
    <>
      <QCard m={m} />
      <ChoiceRow x={40} y={640} pulses={pulses} />
      <SideCone x0={x0} y0={y0} s={s} pin={at(scene, 1, 0.6)} />
      <Label x={x0 + 210 * s} y={y0 + 40} start={at(scene, 2, 0.5)} size={48}>12 cm</Label>
      <Label x={x0 + 440 * s} y={y0 - 130} center={false} start={at(scene, 2, 0.8)} size={48} color={PUR}>3 cm</Label>
      <Chip x={x0 + 300} y={y0 - 410} start={4} color={PUR} soft size={40} center>Not to scale</Chip>
      <Svg>
        {f >= m[1] && <line x1={x0 + sideGeo(160).c[0] * s} y1={y0 + sideGeo(160).c[1] * s} x2={x0 + 420 * s} y2={y0} stroke={PUR} strokeWidth={6} opacity={ease(f, m[1], 10)} />}
      </Svg>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = at(scene, 1, 0.12);
  const u = eio((f - at(scene, 1, 0.2)) / (at(scene, 1, 0.85) - at(scene, 1, 0.2)));
  const x0 = 560, y0 = 640, s = 1.2, g = sideGeo(160);
  return (
    <>
      <SideCone x0={x0} y0={y0} s={s} axis={at(scene, 0, 0.12)} stripe={st} u={u} />
      <Chip x={1120} y={490} start={at(scene, 0, 0.5)} color={GRN} size={48}>center line</Chip>
      <Chip x={x0 + 200} y={y0 + 60} start={st + 10} color={ORG} size={48}>stripe</Chip>
      <Chip x={1120} y={300} start={at(scene, 1, 0.85)} color={PUR} soft size={46}>stripe down again = 1 turn</Chip>
      <Chip x={1120} y={410} start={at(scene, 1, 0.2)} color={C.muted} soft size={40}>Not to scale</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard m={[0, 0, 0, 0]} />
    <ChoiceRow x={40} y={640} />
    <SideCone x0={1330} y0={300} s={0.5} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1, part 1: the path ----------
const Path1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const th = 360 * eio((f - L(3, 0.1)) / (L(4, 0) - L(3, 0.1) - 20));
  const q = DOT(0);
  return (
    <>
      <Svg>
        {f >= L(3, 0.1) && <PathCircle prog={th / 360} />}
        <TopCone th={th} glow={Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(0, 0.5)) / 60)))} />
        {f >= L(2) && th < 1 && <line x1={TX} y1={TY} x2={q[0]} y2={q[1]} stroke={ORG} strokeWidth={6} strokeLinecap="round" opacity={ease(f, L(2), 10)} />}
        <TipDot start={L(1, 0.3)} />
      </Svg>
      <Label x={TX + 150} y={TY - 125} start={L(2, 0.3)} end={L(3, 0.1)} size={52} color={ORG}>12</Label>
      <Chip x={1000} y={170} start={L(0, 0.55)} color={GRN} size={52}>the rim</Chip>
      <Chip x={1000} y={280} start={L(1, 0.35)} color={RED} soft size={52}>tip stays</Chip>
      <Chip x={1000} y={390} start={L(3, 0.4)} color={PUR} soft size={52}>radius 12</Chip>
      <Eq x={1000} y={560} start={L(4, 0.45)} tex={T`2\pi \times 12 = 24\pi`} size={72} />
    </>
  );
};

// ---------- solution 1, part 2: the rim, then divide ----------
const Turn1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const roll1 = 90 * eio((f - L(1, 0.1)) / 130);
  const roll2 = 270 * eio((f - L(3, 0.1)) / 100);
  const th = roll1 + roll2;
  const ans = L(3, 0.1);
  return (
    <>
      <Svg>
        <PathCircle op={0.55} />
        {[0, 1, 2, 3].map((k) => {
          const e = Math.min(th, 90 * (k + 1));
          return e > 90 * k + 0.5 ? <path key={k} d={arcD(TX, TY, RR, 90 * k, e)} fill="none" stroke={COLS[k]} strokeWidth={16} strokeLinecap="round" /> : null;
        })}
        <TopCone th={th} marker />
        <TipDot start={0} />
        {[0, 1, 2, 3].map((k) => {
          const p = DOT(90 * k);
          const on = k === 0 ? f >= L(3, 0.1) : th >= 90 * k - 1 && f >= L(3, 0.1);
          return on ? <circle key={k} cx={p[0]} cy={p[1]} r={14} fill={ORG} stroke="#fff" strokeWidth={4} /> : null;
        })}
        {/* the base face-on, radius 3 (25 px per cm) */}
        <g opacity={ease(f, 6, 12)}>
          <circle cx={1180} cy={270} r={75} fill={CONE_FILL} stroke="#333" strokeWidth={5} />
          <line x1={1180} y1={270} x2={1255} y2={270} stroke={PUR} strokeWidth={6} />
        </g>
      </Svg>
      <Label x={1218} y={278} start={L(0, 0.3)} size={48} color={PUR}>3</Label>
      <Eq x={1000} y={400} start={L(0, 0.55)} tex={T`2\pi \times 3 = 6\pi`} size={64} />
      <Chip x={1330} y={235} start={L(1, 0.55)} color={ORG} size={48}>1 turn</Chip>
      <Label x={pt(TX, TY, RR + 60, 45)[0] + 20} y={pt(TX, TY, RR + 60, 45)[1] - 20} start={L(1, 0.45)} size={52} color={ORG}>6π</Label>
      <Eq x={1000} y={530} start={L(2, 0.7)} tex={T`24\pi \div 6\pi =`} size={64} />
      <Chip x={1450} y={530} start={ans} color={OK} size={96}>4</Chip>
      <Confetti x={1500} y={560} start={ans} seed={24} />
      <Win from={ans} to={INF}><ChoiceRow x={1000} y={720} tick={ans} /></Win>
      <Chime start={at(scene, 3, 1)} />
    </>
  );
};

// ---------- solution 2: unroll ----------
const AX = 1300, AY = 470;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ua = 90 * eio((f - L(0, 0.4)) / 50);
  const th1 = 90 * eio((f - L(4, 0.15)) / 120);
  const th2 = th1 + 270 * eio((f - L(5, 0.1)) / 110);
  const th = th2;
  const rEnd = L(4);
  return (
    <>
      <Svg>
        {/* right panel: the cone, then the flat slice */}
        <g opacity={1 - ease(f, rEnd - 10, 10)}>
          {f >= L(0, 0.4) && <path d={wedgeD(AX, AY, RR, 0, Math.max(0.1, ua))} fill={CONE_FILL} stroke="#333" strokeWidth={5} strokeLinejoin="round" />}
          <g opacity={1 - ease(f, L(0, 0.4) + 40, 14)} transform={`rotate(${ua} ${AX} ${AY})`}><TopCone th={0} ox={AX} oy={AY} /></g>
          {f >= L(0, 0.15) && <line x1={AX} y1={AY} x2={AX + 300} y2={AY} stroke={ORG} strokeWidth={7} strokeDasharray="16 12" opacity={ease(f, L(0, 0.15), 10)} />}
          {f >= L(3, 0.1) && <circle cx={AX} cy={AY} r={RR} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 12" opacity={ease(f, L(3, 0.1), 20)} />}
          {f >= L(2, 0.35) && <path d={arcD(AX, AY, RR, 0, 90)} fill="none" stroke={ORG} strokeWidth={14} strokeLinecap="round" />}
        </g>
        {/* left panel: the cone rolls over the slices */}
        {f >= rEnd - 10 && (
          <g opacity={ease(f, rEnd - 10, 14)}>
            <PathCircle op={0.55} />
            {[0, 1, 2, 3].map((k) => {
              const e = Math.min(th, 90 * (k + 1));
              return e > 90 * k + 0.5 ? <path key={k} d={wedgeD(TX, TY, RR, 90 * k, e)} fill={COLS[k]} opacity={0.35} /> : null;
            })}
            <TopCone th={th} marker />
            <TipDot start={0} />
          </g>
        )}
      </Svg>
      <Chip x={1450} y={230} start={L(0, 0.1)} end={L(1, 0)} color={ORG} soft size={48} center>cut along the stripe</Chip>
      <Label x={1450} y={410} start={L(1, 0.5)} end={rEnd} size={52} color={PUR}>12</Label>
      <Label x={1240} y={610} start={L(1, 0.5)} end={rEnd} size={52} color={PUR}>12</Label>
      <Label x={1600} y={720} center={false} start={L(2, 0.5)} end={rEnd} size={52} color={ORG}>6π</Label>
      <Label x={1150} y={300} start={L(3, 0.5)} end={rEnd} size={56} color={C.muted}>24π</Label>
      <Chip x={1150} y={590} start={L(3, 0.78)} end={rEnd} color={ORG} size={48} center>slice = ¼</Chip>
      <Chip x={1000} y={260} start={L(4, 0.2)} color={ORG} size={48}>1 turn = 1 slice</Chip>
      <Chip x={1000} y={380} start={L(5, 0.5)} color={OK} size={48}>4 slices = 4 turns</Chip>
      <Chip x={1000} y={500} start={L(6, 0.3)} color={PUR} soft size={48}>see it, don&apos;t calculate</Chip>
    </>
  );
};

// ---------- common traps ----------
const CX = 520, CY = 470;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [a0, a1, a2, a3] = [L(0, 0), L(2, 0), L(4, 0), L(5, 0)];
  const circ = (r: number, op = 1, c = C.muted) => <circle cx={CX} cy={CY} r={r} fill="none" stroke={c} strokeWidth={6} strokeDasharray="14 12" opacity={op} />;
  return (
    <>
      {/* A: half the path */}
      <Card x={60} y={150} w={1780} h={680} start={a0} end={a1} />
      <Win from={a0} to={a1}>
        <Svg>
          {circ(220)}
          <path d={arcD(CX, CY, 220, 0, 180)} fill="none" stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={ease(f, L(0, 0.35), 20)} />
          {f >= L(1, 0.1) && <path d={arcD(CX, CY, 220, 180, 359.9)} fill="none" stroke={GRN} strokeWidth={18} strokeLinecap="round" opacity={ease(f, L(1, 0.1), 30)} />}
          <circle cx={CX} cy={CY} r={12} fill={RED} />
        </Svg>
        <Chip x={1000} y={230} start={L(0, 0.05)} color={RED} size={64}>A  2</Chip>
        <Eq x={1000} y={400} start={L(0, 0.6)} tex={T`12\pi \div 6\pi = 2`} size={72} color={RED} />
        <Chip x={1000} y={580} start={L(1, 0.2)} color={GRN} soft size={52}>the whole circle</Chip>
      </Win>
      {/* E: the wrong radius */}
      <Card x={60} y={150} w={1780} h={680} start={a1} end={a2} />
      <Win from={a1} to={a2}>
        <Svg>
          <circle cx={CX} cy={CY} r={150} fill="none" stroke={GRN} strokeWidth={8} />
          <circle cx={CX} cy={CY} r={300} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="22 14" opacity={ease(f, L(2, 0.45), 20)} />
          {f >= L(3, 0.1) && <line x1={CX - 150} y1={CY} x2={CX + 150} y2={CY} stroke={PUR} strokeWidth={10} strokeLinecap="round" opacity={ease(f, L(3, 0.1), 12)} />}
          {f >= L(3, 0.45) && <line x1={CX} y1={CY} x2={CX + 150} y2={CY} stroke={ORG} strokeWidth={10} strokeLinecap="round" opacity={ease(f, L(3, 0.45), 12)} />}
          <circle cx={CX} cy={CY} r={12} fill={RED} />
        </Svg>
        <Chip x={1000} y={230} start={L(2, 0.05)} color={RED} size={64}>E  8</Chip>
        <Chip x={1000} y={400} start={L(2, 0.6)} color={RED} soft size={56}>radius 24?</Chip>
        <Label x={CX} y={CY - 80} start={L(3, 0.2)} size={52} color={PUR}>24</Label>
        <Label x={CX + 75} y={CY + 20} start={L(3, 0.55)} size={52} color={ORG}>12</Label>
        <Chip x={1000} y={560} start={L(3, 0.55)} color={GRN} soft size={52}>radius is 12</Chip>
      </Win>
      {/* B: three turns */}
      <Card x={60} y={150} w={1780} h={680} start={a2} end={a3} />
      <Win from={a2} to={a3}>
        <Svg>
          {circ(220)}
          {[0, 1, 2].map((k) => <path key={k} d={arcD(CX, CY, 220, 90 * k, 90 * k + 90)} fill="none" stroke={COLS[k]} strokeWidth={18} opacity={ease(f, L(4, 0.45 + 0.1 * k), 14)} />)}
          <path d={arcD(CX, CY, 220, 270, 359.9)} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 12" opacity={ease(f, L(4, 0.7), 20)} />
          <circle cx={CX} cy={CY} r={12} fill={RED} />
        </Svg>
        <Chip x={1000} y={230} start={L(4, 0.02)} color={RED} size={64}>B  3</Chip>
        <Eq x={1000} y={400} start={L(4, 0.45)} tex={T`3 \times 6\pi = 18\pi`} size={72} color={RED} />
        <Chip x={1000} y={580} start={L(4, 0.75)} color={RED} soft size={52}>a quarter still open</Chip>
      </Win>
      {/* D: six turns */}
      <Card x={60} y={150} w={1780} h={680} start={a3} />
      <Win from={a3} to={INF}>
        <Svg>
          <circle cx={CX} cy={CY} r={220} fill="none" stroke={RED} strokeWidth={18} strokeDasharray={`${2 * Math.PI * 220 * ease(f, L(5, 0.4), 30)} 4000`} />
          {f >= L(5, 0.6) && <path d={arcD(CX, CY, 250, 0, 0.1 + 180 * ease(f, L(5, 0.6), 24))} fill="none" stroke={RED} strokeWidth={18} strokeLinecap="round" />}
          <circle cx={CX + 220} cy={CY} r={14} fill={ORG} stroke="#fff" strokeWidth={4} />
          <circle cx={CX} cy={CY} r={12} fill={RED} />
        </Svg>
        <Chip x={1000} y={230} start={L(5, 0.02)} color={RED} size={64}>D  6</Chip>
        <Eq x={1000} y={400} start={L(5, 0.4)} tex={T`6 \times 6\pi = 36\pi`} size={72} color={RED} />
        <Chip x={1000} y={580} start={L(5, 0.6)} color={RED} soft size={52}>past the start</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const x0 = 1330, y0 = 560, s = 0.8, g = sideGeo(130);
  const base = [x0 + (g.c[0] + 90) * s, y0 + g.c[1] * s];
  return (
    <>
      <VCard />
      <SideCone x0={x0} y0={y0} s={s} rb={130} />
      <Label x={x0 + 210 * s} y={y0 + 40} start={at(scene, 1, 0.3)} size={48}>20 cm</Label>
      <Svg>
        <FadeLine x1={x0 + g.hi[0] * s + 60} y1={y0 + g.hi[1] * s} x2={x0 + g.lo[0] * s + 60} y2={y0 + g.lo[1] * s} start={at(scene, 1, 0.6)} />
      </Svg>
      <Label x={base[0] + 100} y={base[1] - 30} start={at(scene, 1, 0.6)} size={48} color={PUR}>8 cm</Label>
      <Chip x={x0 + 300} y={y0 - 410} start={4} color={PUR} soft size={40} center>Not to scale</Chip>
    </>
  );
};
const FadeLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  return f < start ? null : <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={PUR} strokeWidth={7} strokeLinecap="round" opacity={ease(f, start, 12)} />;
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <SideCone x0={1330} y0={300} s={0.5} rb={130} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ans = L(3, 0.12);
  return (
    <>
      <Svg>
        <g opacity={ease(f, L(0, 0.3), 12)}>
          <circle cx={330} cy={290} r={100} fill={CONE_FILL} stroke="#333" strokeWidth={5} />
          <line x1={330} y1={290} x2={430} y2={290} stroke={PUR} strokeWidth={6} />
        </g>
        <g opacity={ease(f, L(1, 0.3), 12)}>
          <circle cx={330} cy={640} r={150} fill="none" stroke={GRN} strokeWidth={8} />
          <line x1={330} y1={640} x2={480} y2={640} stroke={ORG} strokeWidth={6} />
          <circle cx={330} cy={640} r={12} fill={RED} />
        </g>
      </Svg>
      <Label x={385} y={235} start={L(0, 0.3)} size={48} color={PUR}>4</Label>
      <Label x={405} y={575} start={L(1, 0.3)} size={48} color={ORG}>20</Label>
      <EqSplit x={800} y={130} parts={[[T`8 \div 2 = 4`, L(0, 0.15)]]} size={60} />
      <EqSplit x={800} y={225} parts={[[T`2\pi \times 4 = 8\pi`, L(0, 0.6)]]} size={60} />
      <EqSplit x={800} y={335} parts={[[T`2\pi \times 20 = 40\pi`, L(1, 0.5)]]} size={60} />
      <EqSplit x={800} y={445} parts={[[T`40\pi \div 8\pi =`, L(2, 0.4)]]} size={64} />
      <Chip x={1290} y={445} start={ans} color={OK} size={80}>5</Chip>
      <Confetti x={1400} y={470} start={ans} seed={31} />
      <Chime start={at(scene, 3, 1)} />
      <Eq x={800} y={590} start={L(4, 0.45)} tex={T`\dfrac{\cancel{2\pi} \times 20}{\cancel{2\pi} \times 4} = 20 \div 4`} size={60} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <circle cx={500} cy={470} r={250} fill="none" stroke={GRN} strokeWidth={8} />
        <line x1={500} y1={470} x2={750} y2={470} stroke={ORG} strokeWidth={10} strokeLinecap="round" />
        <circle cx={500} cy={470} r={14} fill={RED} />
      </Svg>
      <Label x={590} y={395} start={L(0, 0.55)} size={44} color={ORG}>slanted side</Label>
      <Chip x={1000} y={270} start={L(0, 0.3)} color={GRN} size={56}>path = a circle</Chip>
      <Chip x={1000} y={390} start={L(0, 0.6)} color={ORG} size={56}>radius = slanted side</Chip>
      <Eq x={1000} y={560} start={L(1, 0.3)} end={L(2, 0.0) + 400} tex={T`\text{turns} = \dfrac{\text{path}}{\text{around the base}}`} size={52} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep on spinning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-path': Path1,
  'sol1-turn': Turn1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the lying cone (off-scale) with its tip pinned, a curved arrow around the tip, 12 and 3 only. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count the', <span key="u" style={{ color: RED }}>Spins?</span>]}>
    <svg width={640} height={640} viewBox="-130 -445 600 600">
      <line x1={-40} y1={6} x2={470} y2={6} stroke="#b9bfcc" strokeWidth={9} strokeLinecap="round" />
      <polygon points={`0,0 ${sideGeo(160).hi.join(',')} ${sideGeo(160).lo.join(',')}`} fill={CONE_FILL} stroke="#333" strokeWidth={9} strokeLinejoin="round" />
      <ellipse cx={sideGeo(160).c[0]} cy={sideGeo(160).c[1]} rx={42} ry={160} transform={`rotate(${-sideGeo(160).ang} ${sideGeo(160).c[0]} ${sideGeo(160).c[1]})`} fill="rgba(123,97,255,0.18)" stroke="#333" strokeWidth={9} />
      <FlatArc cx={0} cy={0} rx={130} ry={34} color={PUR} w={16} />
      <circle cx={0} cy={0} r={20} fill={RED} stroke="#fff" strokeWidth={6} />
      <text x={210} y={60} fontSize={56} fontWeight={900} textAnchor="middle" fill={C.ink}>12</text>
      <text x={440} y={-110} fontSize={56} fontWeight={900} textAnchor="middle" fill={PUR}>3</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void ease;
