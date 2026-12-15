import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-two-roots-straight-down';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const PU = C.violet; // root 1
const GR = C.primary; // root 2
const RD = C.red;
const RED = '#ef4343';
const PURPLE = '#7b61ff';
const GREEN = '#0cc281';

const T1 = T`\sqrt{(2s-3)^2+(s^2-5)^2}`;
const T2 = T`\sqrt{4s^2+(s^2-1)^2}`;
const V1 = T`\sqrt{(4s-8)^2+(s^2-5)^2}`;
const V2 = T`\sqrt{16s^2+(s^2-4)^2}`;

// ---------- small building blocks ----------
const Tag: React.FC<{ n: 1 | 2; s?: number }> = ({ n, s = 64 }) => (
  <span style={{ display: 'inline-flex', width: s, height: s, borderRadius: '50%', background: n === 1 ? PU : GR, color: '#fff', fontSize: s * 0.62, fontWeight: 900, alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{n}</span>
);
const Op: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 60 }) => <span style={{ fontSize: size, fontWeight: 800 }}>{children}</span>;

/** A row of inline items, fading up at `start` (and out at `end`). */
const R: React.FC<{ x: number; y: number; start: number; end?: number; dim?: number; gap?: number; children: React.ReactNode }> = ({ x, y, start, end, dim = 0, gap = 18, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : fadeTo(f, end, dim));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 22}px)` }}>{children}</div>
  );
};
/** Same, but with an explicit opacity (for cross-fades). */
const Lay: React.FC<{ x: number; y: number; o: number; gap?: number; children: React.ReactNode }> = ({ x, y, o, gap = 18, children }) =>
  o <= 0.001 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o }}>{children}</div>
  );
const Note: React.FC<{ from: number; to?: number; y: number; x: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to, y, x, w = 880, size = 50, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>{children}</div>;
};
const Hl: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; color: string }> = ({ x, y, w, h, from, to, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: color, opacity: o }} />;
};
const Box: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, color = PU, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 30px', textAlign: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'left center', boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string }> = ({ x, y, w, h, start, end, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 30, opacity: o, boxShadow: '0 10px 30px rgba(30,40,80,0.08)' }} />;
};
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  const p = pop(f, start);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${p})`, transformOrigin: 'left center' }}>{children}</div>;
};
const AnsChip: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'left center', boxShadow: '0 14px 36px rgba(33,196,93,0.35)' }}>{text}</div>
      )}
    </>
  );
};
const Sparkle: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 40) return null;
  const rnd = mulberry32(77);
  return (
    <Stage>
      {Array.from({ length: 7 }, (_, i) => {
        const a = rnd() * Math.PI * 2;
        const d = 40 + rnd() * 90;
        const s = Math.sin((t / 40) * Math.PI);
        const px = x + Math.cos(a) * d * (0.4 + t / 40);
        const py = y + Math.sin(a) * d * (0.4 + t / 40) - 10;
        const r = (10 + rnd() * 14) * s;
        return <path key={i} d={`M ${px} ${py - r} L ${px + r * 0.3} ${py - r * 0.3} L ${px + r} ${py} L ${px + r * 0.3} ${py + r * 0.3} L ${px} ${py + r} L ${px - r * 0.3} ${py + r * 0.3} L ${px - r} ${py} L ${px - r * 0.3} ${py - r * 0.3} Z`} fill={C.amber} opacity={s} />;
      })}
    </Stage>
  );
};

// ---------- coordinate plane (maths coordinates, y up) ----------
const OX = 450;
const OY = 650;
const K = 80;
const WIN = { x: 90, y: 130, w: 800, h: 680 };
const pm = (x: number, y: number): Pt => [OX + K * x, OY - K * y];
const curveD = (p: number) => {
  const n = Math.max(1, Math.round(92 * p));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = -4.6 + (9.2 * i) / 92;
    const [px, py] = pm(x, (x * x) / 4);
    d += `${i ? ' L ' : 'M '}${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return d;
};
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; prog?: number }> = ({ a, b, color, w = 8, o = 1, dash, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e = lerp(a, b, prog);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

const PlaneBase: React.FC<{ cp?: number; o?: number; children?: React.ReactNode }> = ({ cp = 0, o = 1, children }) => {
  if (o <= 0) return null;
  const xs = [-4, -3, -2, -1, 1, 2, 3, 4, 5];
  const ys = [-2, -1, 1, 2, 3, 4, 5, 6];
  return (
    <g opacity={o}>
      <defs>
        <clipPath id="plc">
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={24} />
        </clipPath>
      </defs>
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
      <g clipPath="url(#plc)">
        {xs.map((x) => (
          <line key={`x${x}`} x1={pm(x, 0)[0]} y1={WIN.y} x2={pm(x, 0)[0]} y2={WIN.y + WIN.h} stroke={C.line} strokeWidth={2} />
        ))}
        {ys.map((y) => (
          <line key={`y${y}`} x1={WIN.x} y1={pm(0, y)[1]} x2={WIN.x + WIN.w} y2={pm(0, y)[1]} stroke={C.line} strokeWidth={2} />
        ))}
        <line x1={WIN.x} y1={OY} x2={WIN.x + WIN.w} y2={OY} stroke={C.muted} strokeWidth={4} />
        <line x1={OX} y1={WIN.y} x2={OX} y2={WIN.y + WIN.h} stroke={C.muted} strokeWidth={4} />
        {cp > 0 && <path d={curveD(cp)} fill="none" stroke={C.blue} strokeWidth={8} strokeLinecap="round" />}
        {children}
      </g>
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = (k: number) => (f > 12 ? Math.sin(f * 1.3 + k) * 6 : 0);
  const q = (start: number) => ({ opacity: ease(f, start, 8), transform: `scale(${0.6 + 0.4 * pop(f, start)})` });
  return (
    <>
      <R x={150} y={150} start={0} gap={26}>
        <div style={{ transform: `translateX(${sh(0)}px)`, display: 'flex', alignItems: 'center', gap: 26 }}>
          <Tag n={1} s={84} />
          <Tex tex={T1} size={88} color={PU} />
        </div>
      </R>
      <div style={{ position: 'absolute', left: 1500, top: 120, fontSize: 130, fontWeight: 900, color: RED, ...q(at(scene, 0, 0.55)) }}>?</div>
      <R x={150} y={420} start={0} gap={26}>
        <div style={{ transform: `translateX(${sh(2)}px)`, display: 'flex', alignItems: 'center', gap: 26 }}>
          <Tag n={2} s={84} />
          <Tex tex={T2} size={88} color={GR} />
        </div>
      </R>
      <div style={{ position: 'absolute', left: 1280, top: 390, fontSize: 130, fontWeight: 900, color: RED, ...q(at(scene, 0, 0.7)) }}>?</div>
      <Badge x={150} y={680} start={at(scene, 1, 0.1)} color={C.violet}>
        smallest total = ?
      </Badge>
    </>
  );
};

const QRows: React.FC<{ y1: number; y2: number; a: string; b: string; size?: number; start?: number }> = ({ y1, y2, a, b, size = 76, start = 0 }) => (
  <>
    <R x={130} y={y1} start={start} gap={24}>
      <Tag n={1} s={size - 6} />
      <Tex tex={a} size={size} color={PU} />
    </R>
    <R x={130} y={y2} start={start + 4} gap={24}>
      <Tag n={2} s={size - 6} />
      <Tex tex={b} size={size} color={GR} />
    </R>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Hl x={90} y={125} w={1180} h={150} from={l(1, 0.05)} to={l(2, 0)} color={C.violetSoft} />
      <Hl x={90} y={325} w={1180} h={150} from={l(2, 0.05)} to={l(3, 0)} color={C.primarySoft} />
      <QRows y1={150} y2={350} a={T1} b={T2} />
      <R x={130} y={530} start={8} gap={18}>
        <Op size={56}>smallest value of</Op>
        <Tag n={1} s={60} />
        <Op size={56}>+</Op>
        <Tag n={2} s={60} />
        <Op size={56}>over all real s?</Op>
      </R>
      <div style={{ position: 'absolute', left: 130, top: 700, display: 'flex', gap: 22 }}>
        {['4', '5', '6', '7', '8'].map((c, i) => {
          const f0 = 10 + i * 3;
          return <ChoiceItem key={i} i={i} c={c} start={f0} />;
        })}
      </div>
    </>
  );
};
const ChoiceItem: React.FC<{ i: number; c: string; start: number }> = ({ i, c, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '12px 30px', fontSize: 60, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>
      {c}
    </div>
  );
};

const SAMPLES = [-2, 2, 3, -1, 4];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const step = 28;
  const k0 = Math.min(SAMPLES.length - 1, Math.floor(Math.max(0, f - 6) / step));
  const kf = ease(f, 6 + k0 * step, 12);
  const prev = SAMPLES[Math.max(0, k0 - 1)];
  const cur = SAMPLES[k0];
  const sv = prev + (cur - prev) * kf;
  const tx = (s: number) => 180 + ((s + 3) / 7) * 760;
  const dimmed = fadeTo(f, l(1, 0), 0.35);
  return (
    <>
      <R x={130} y={150} start={0} gap={18}>
        <Op size={60}>total =</Op>
        <Tag n={1} s={64} />
        <Op size={60}>+</Op>
        <Tag n={2} s={64} />
      </R>
      <div style={{ opacity: dimmed }}>
        <Stage>
          <rect x={120} y={290} width={900} height={290} rx={30} fill={C.card} stroke={C.line} strokeWidth={4} />
          <line x1={180} y1={470} x2={940} y2={470} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
          <circle cx={tx(sv)} cy={470} r={26} fill={PU} stroke="#fff" strokeWidth={5} />
        </Stage>
        <div style={{ position: 'absolute', left: 150, top: 305 }}>
          <Tex tex={T`s=${cur}`} size={72} color={PU} />
        </div>
        <div style={{ position: 'absolute', left: 1080, top: 320, width: 700, height: 230, boxSizing: 'border-box', borderRadius: 30, border: `6px dashed ${C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 6, 10) }}>
          <Op size={64}>total = ?</Op>
        </div>
      </div>
      <Badge x={130} y={660} start={l(1, 0.25)} color={PU}>
        smallest total, over every s
      </Badge>
    </>
  );
};

const Try: (a: string, b: string) => SceneComponent = (a, b) => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QRows y1={170} y2={360} a={a} b={b} size={64} />
      <Note from={6} x={130} y={560} size={52}>
        <span style={fadeUp(f, 6)}>Smallest value of the sum?</span>
      </Note>
      <Countdown scene={scene} seconds={5} x={1480} y={400} tick={TICK} />
    </>
  );
};

const Expand: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const swap = ease(f, l(4, 0.25), 14);
  return (
    <>
      <R x={100} y={150} start={4} gap={22}>
        <Tag n={2} s={70} />
        <Tex tex={T`=\sqrt{4s^2+(s^2-1)^2}`} size={68} color={GR} />
      </R>
      <R x={100} y={290} start={l(1, 0.35)}>
        <Tex tex={T`(s^2-1)^2=s^4-2s^2+1`} size={64} />
      </R>
      <R x={100} y={415} start={l(2, 0.3)}>
        <Tex tex={T`4s^2+s^4-2s^2+1=s^4+2s^2+1`} size={64} />
      </R>
      <R x={100} y={540} start={l(3, 0.3)}>
        <Tex tex={T`=(s^2+1)^2`} size={68} color={C.green} />
      </R>
      <Sparkle x={560} y={575} start={l(3, 0.45)} />
      <R x={100} y={680} start={l(4, 0.05)} gap={22}>
        <Tag n={2} s={70} />
        <Op size={68}>=</Op>
        <div style={{ position: 'relative' }}>
          <div style={{ opacity: 1 - swap }}>
            <Tex tex={T`\sqrt{(s^2+1)^2}`} size={68} color={GR} />
          </div>
          <div style={{ position: 'absolute', left: 0, top: 0, opacity: swap, transform: `scale(${0.85 + 0.15 * swap})`, transformOrigin: 'left center' }}>
            <Tex tex={T`s^2+1`} size={80} color={GR} />
          </div>
        </div>
      </R>
    </>
  );
};

const Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const boxed = ease(f, l(0, 0.45), 12);
  const struck = ease(f, l(1, 0.5), 12);
  const plainO = 1 - boxed;
  const boxedO = boxed * (1 - struck);
  const dim = fadeTo(f, l(2, 0), 0.45);
  const mx = (s: number) => 330 + s * 150; // number line: s^2 at 1, 5 at 5
  return (
    <>
      <div style={{ opacity: dim }}>
        <Lay x={100} y={150} o={ease(f, 4, 12) * plainO} gap={22}>
          <Tag n={1} s={70} />
          <Tex tex={T`=${T1}`} size={68} color={PU} />
        </Lay>
        <Lay x={100} y={150} o={boxedO} gap={22}>
          <Tag n={1} s={70} />
          <Tex tex={T`=\sqrt{\textcolor{${RED}}{\boxed{(2s-3)^2}}+\textcolor{${GREEN}}{\boxed{(s^2-5)^2}}}`} size={68} color={PU} />
        </Lay>
        <Lay x={100} y={150} o={struck} gap={22}>
          <Tag n={1} s={70} />
          <Tex tex={T`=\sqrt{\textcolor{${RED}}{\cancel{(2s-3)^2}}+(s^2-5)^2}`} size={68} color={PU} />
        </Lay>
      </div>
      <R x={100} y={290} start={l(1, 0.3)}>
        <Tex tex={T`(2s-3)^2`} size={64} color={RED} />
        <Tex tex={T`\ge 0`} size={64} color={RED} />
      </R>
      <R x={100} y={430} start={l(2, 0.3)} gap={22}>
        <Tag n={1} s={70} />
        <Tex tex={T`\ge\sqrt{(s^2-5)^2}`} size={68} color={PU} />
      </R>
      <R x={100} y={580} start={l(3, 0.15)}>
        <Tex tex={T`=|s^2-5|\ \ge\ 5-s^2`} size={68} color={C.ink} />
      </R>
      <NumLine start={l(3, 0.3)} mx={mx} />
    </>
  );
};
const NumLine: React.FC<{ start: number; mx: (s: number) => number }> = ({ start, mx }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  const g = ease(f, start + 14, 18);
  if (o <= 0) return null;
  return (
    <Stage>
      <g opacity={o}>
        <line x1={mx(0)} y1={740} x2={mx(7)} y2={740} stroke={C.muted} strokeWidth={6} />
        <circle cx={mx(1)} cy={740} r={14} fill={GR} />
        <circle cx={mx(5)} cy={740} r={14} fill={C.ink} />
        <Lbl p={[mx(1), 800]} text="s²" color={GR} size={52} />
        <Lbl p={[mx(5), 800]} text="5" size={52} />
        <line x1={mx(1)} y1={740} x2={mx(1) + (mx(5) - mx(1)) * g} y2={740} stroke={PU} strokeWidth={14} strokeLinecap="round" />
        <Lbl p={[(mx(1) + mx(5)) / 2, 690]} text="gap" color={PU} size={52} o={g} />
      </g>
    </Stage>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = ease(f, l(1, 0.1), 12);
  const L = 80;
  const Rx = 1010;
  return (
    <>
      <Lay x={L} y={150} o={ease(f, 4, 12) * (1 - cx)} gap={14}>
        <Tag n={1} s={62} />
        <Op size={56}>+</Op>
        <Tag n={2} s={62} />
        <Tex tex={T`\ge(5-s^2)+(s^2+1)`} size={60} />
      </Lay>
      <Lay x={L} y={150} o={cx} gap={14}>
        <Tag n={1} s={62} />
        <Op size={56}>+</Op>
        <Tag n={2} s={62} />
        <Tex tex={T`\ge(5-\textcolor{${RED}}{\cancel{s^2}})+(\textcolor{${RED}}{\cancel{s^2}}+1)`} size={60} />
      </Lay>
      <R x={L} y={290} start={l(1, 0.62)} gap={14}>
        <Tex tex={T`\ge\ 6`} size={84} color={C.green} />
      </R>
      <R x={L} y={450} start={l(2, 0.3)} gap={14}>
        <Tex tex={T`(2s-3)^2=0`} size={60} color={RED} />
        <Op size={44}>needed</Op>
      </R>
      <R x={L} y={560} start={l(3, 0.25)}>
        <Tex tex={T`2s-3=0\ \Rightarrow\ s=\dfrac32`} size={56} />
      </R>
      <R x={Rx} y={110} start={l(4, 0.1)} gap={40}>
        <Tex tex={T`s^2=\dfrac94`} size={54} />
        <Tex tex={T`\dfrac94-5=-\dfrac{11}{4}`} size={54} />
      </R>
      <R x={Rx} y={300} start={l(4, 0.6)} gap={18}>
        <Tag n={1} s={62} />
        <Tex tex={T`=\sqrt{0^2+\left(-\dfrac{11}{4}\right)^2}=\dfrac{11}{4}`} size={52} color={PU} />
      </R>
      <R x={Rx} y={510} start={l(5, 0.3)} gap={18}>
        <Tag n={2} s={62} />
        <Tex tex={T`=\dfrac94+1=\dfrac{13}{4}`} size={56} color={GR} />
      </R>
      <R x={Rx} y={680} start={l(6, 0.2)}>
        <Tex tex={T`\dfrac{11}{4}+\dfrac{13}{4}=\dfrac{24}{4}=6`} size={56} />
      </R>
      <AnsChip x={L} y={730} start={l(6, 0.88)} text="6 · C" />
    </>
  );
};

const P0: Pt = [-2, 1]; // P at s = -1
const Picture: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cp = ease(f, l(1, 0.05), 40);
  const xs = [-2, -1, 0, 1, 2];
  const t1 = l(1, 0.2);
  const t2 = l(1, 0.95);
  const kr = Math.min(1, Math.max(0, (f - t1) / (t2 - t1))) * (xs.length - 1);
  const k0 = Math.min(xs.length - 2, Math.floor(kr));
  const px = xs[k0] + (xs[k0 + 1] - xs[k0]) * ease(kr - k0, 0, 1);
  const back = ease(f, l(2, 0.3), 24);
  const pxx = f > t2 ? 2 + (P0[0] - 2) * back : px;
  const pp: Pt = [pxx, (pxx * pxx) / 4];
  const p = pm(pp[0], pp[1]);
  const A = pm(3, 5);
  const corner = pm(P0[0], 5);
  const a3 = ease(f, l(3, 0.1), 12);
  return (
    <>
      <Stage>
        <PlaneBase cp={cp}>
          {/* Pythagoras legs, line 3 */}
          <Seg a={p} b={corner} color={PU} w={6} dash="14 12" prog={ease(f, l(3, 0.4), 12)} />
          <Seg a={corner} b={A} color={PU} w={6} dash="14 12" prog={ease(f, l(3, 0.55), 14)} />
          <Seg a={p} b={A} color={PU} w={9} prog={ease(f, l(3, 0.3), 16)} o={a3} />
          <Dot p={A} color={PU} r={15} o={a3} />
          <Dot p={p} color={C.ink} r={14} o={ease(f, 8, 8)} />
        </PlaneBase>
        <Lbl p={[p[0] + 8, p[1] + 48]} text="P" size={56} o={ease(f, 8, 8)} />
        <Lbl p={[A[0] + 44, A[1] - 6]} text="A" color={PU} size={56} o={a3} />
        <Lbl p={[corner[0] + 20, (p[1] + corner[1]) / 2]} text="s²−5" color={PU} size={50} anchor="start" o={ease(f, l(3, 0.65), 12)} />
        <Lbl p={[(corner[0] + A[0]) / 2, corner[1] - 40]} text="2s−3" color={PU} size={50} o={ease(f, l(3, 0.8), 12)} />
      </Stage>
      <R x={1000} y={130} start={l(0, 0.4)}>
        <Tex tex={T`P=(2s,\ s^2)`} size={64} />
      </R>
      <R x={1000} y={250} start={l(1, 0.6)}>
        <Tex tex={T`y=\dfrac{x^2}{4}`} size={60} color={C.blue} />
      </R>
      <R x={1000} y={450} start={l(2, 0.3)}>
        <Tex tex={T`\sqrt{\square^2+\triangle^2}`} size={64} />
        <Tex tex={T`=\text{distance}`} size={56} />
      </R>
      <Pyth start={l(2, 0.45)} />
      <R x={1460} y={570} start={l(3, 0.15)} gap={16}>
        <Tag n={1} s={62} />
        <Tex tex={T`=\mathrm{PA}`} size={62} color={PU} />
      </R>
      <R x={1460} y={680} start={l(3, 0.3)}>
        <Tex tex={T`A=(3,5)`} size={52} />
      </R>
    </>
  );
};
const Pyth: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <svg viewBox="0 0 420 270" style={{ position: 'absolute', left: 1000, top: 540, width: 420, height: 270, opacity: o }}>
      <polygon points="30,230 320,230 320,40" fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 290 230 L 290 200 L 320 200" fill="none" stroke={C.ink} strokeWidth={5} />
      <text x={175} y={262} fill={C.ink} fontSize={56} fontWeight={900} textAnchor="middle" fontFamily={NUNITO}>□</text>
      <text x={366} y={140} fill={C.ink} fontSize={56} fontWeight={900} textAnchor="middle" fontFamily={NUNITO}>△</text>
      <text x={105} y={70} fill={PU} fontSize={48} fontWeight={900} textAnchor="middle" fontFamily={NUNITO}>distance</text>
    </svg>
  );
};

const Drop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pm(P0[0], P0[1]);
  const A = pm(3, 5);
  const floorY = -1;
  const pf = pm(P0[0], floorY);
  const dropRed = ease(f, l(2, 0.15), 22);
  const bot = pm(3, floorY);
  const cross = pm(3, 9 / 4);
  const tickY = pm(3, 0);
  const tipO = ease(f, l(4, 0.1), 12);
  return (
    <>
      <Stage>
        <PlaneBase cp={1}>
          <line x1={WIN.x} y1={pm(0, floorY)[1]} x2={WIN.x + WIN.w} y2={pm(0, floorY)[1]} stroke={C.ink} strokeWidth={6} strokeDasharray="18 14" opacity={ease(f, l(0, 0.1), 12)} />
          {/* main trip: A -> P (purple), P -> floor (green) */}
          <Seg a={A} b={p} color={PU} w={9} prog={ease(f, l(1, 0.15), 16)} />
          <Seg a={p} b={pf} color={GR} w={10} prog={ease(f, l(0, 0.35), 16)} />
          {/* straight drop from A */}
          <Seg a={A} b={bot} color={RED} w={11} prog={dropRed} />
          <Dot p={A} color={PU} r={15} />
          <Dot p={p} color={C.ink} r={13} />
          <Dot p={tickY} color={RED} r={9} o={ease(f, l(2, 0.5), 8)} />
          <Dot p={cross} color={C.green} r={16} o={ease(f, l(3, 0.15), 10)} />
        </PlaneBase>
        <Lbl p={[A[0] + 44, A[1] - 6]} text="A" color={PU} size={56} />
        <Lbl p={[p[0], p[1] + 46]} text="P" size={52} />
        <Lbl p={[p[0] - 24, pm(0, -0.45)[1]]} text="s²+1" color={GR} size={50} anchor="end" o={ease(f, l(0, 0.55), 12)} />
        <Lbl p={[A[0] + 24, tickY[1] - 65]} text="5+1=6" color={RED} size={52} anchor="start" o={ease(f, l(2, 0.55), 12)} />
        <Lbl p={[cross[0] + 22, cross[1] + 28]} text="s=3/2" color={C.green} size={48} anchor="start" o={ease(f, l(3, 0.3), 12)} />
        <g opacity={ease(f, l(2, 0.5), 8)}>
          <line x1={tickY[0] - 20} y1={tickY[1]} x2={tickY[0] + 20} y2={tickY[1]} stroke={RED} strokeWidth={6} />
        </g>
      </Stage>
      <R x={1000} y={110} start={l(0, 0.2)} end={l(4, 0)} gap={16}>
        <Tag n={2} s={62} />
        <Tex tex={T`=s^2+1`} size={64} color={GR} />
      </R>
      <Note from={l(0, 0.3)} to={l(4, 0)} x={1000} y={230} w={880} size={46} color={C.ink}>
        P&apos;s height above the line <b>y = −1</b>
      </Note>
      <Note from={l(1, 0.1)} to={l(4, 0)} x={1000} y={400} w={880} size={50} color={C.ink}>
        Trip: <b style={{ color: PU }}>A → P</b>, then <b style={{ color: GR }}>straight down</b> to the floor line
      </Note>
      <R x={1000} y={530} start={l(2, 0.55)} end={l(4, 0)}>
        <Tex tex={T`5+1=6`} size={76} color={RED} />
      </R>
      <R x={1000} y={650} start={l(3, 0.35)} end={l(4, 0)}>
        <Tex tex={T`s=\dfrac32`} size={64} color={C.green} />
      </R>
      <div style={{ position: 'absolute', left: 1000, top: 250, width: 880, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `6px solid ${PU}`, padding: '24px 30px', opacity: tipO, transform: `translateY(${(1 - tipO) * 20}px)`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: PU, marginBottom: 6 }}>Tip</div>
        <Tex tex={T`\sqrt{\square^2+\triangle^2}`} size={60} />
        <div>
          <Tex tex={T`\to\ \text{think distance}`} size={56} />
        </div>
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const aEnd = l(2, 0);
  const bEnd = l(5, 0);
  const F: Pt = pm(0, 1);
  const P: Pt = pm(-2, 1);
  const A = pm(3, 5);
  const corner = pm(3, 1);
  const bo = ease(f, l(2, 0.05), 14) * (1 - ease(f, bEnd, 12));
  const strike = (a: number) => ease(f, a, 12);
  return (
    <>
      {/* trap A */}
      <Card x={100} y={110} w={1700} h={640} start={0} end={aEnd} color={RED} />
      <Badge x={140} y={140} start={2} end={aEnd} color={RED}>
        A · 4
      </Badge>
      <R x={160} y={290} start={l(0, 0.35)} end={aEnd} gap={18}>
        <Tag n={2} s={70} />
        <Tex tex={T`\ne\ s^2-1`} size={72} color={RED} />
      </R>
      <R x={160} y={440} start={l(1, 0.1)} end={aEnd}>
        <Tex tex={T`(5-s^2)+(s^2-1)=4`} size={68} />
      </R>
      <R x={160} y={590} start={l(1, 0.55)} end={aEnd}>
        <Tex tex={T`(s^2-1)^2+4s^2=(s^2+1)^2`} size={60} color={C.green} />
      </R>
      {/* trap B */}
      <Stage>
        <PlaneBase cp={1} o={bo}>
          <Seg a={P} b={F} color={GR} w={10} prog={ease(f, l(2, 0.5), 14)} />
          <Dot p={P} color={C.ink} r={13} o={ease(f, l(2, 0.3), 10)} />
          <Dot p={F} color={RED} r={15} o={ease(f, l(2, 0.3), 10)} />
          <Seg a={F} b={corner} color={C.amber} w={6} dash="14 12" prog={ease(f, l(3, 0.3), 12)} />
          <Seg a={corner} b={A} color={C.amber} w={6} dash="14 12" prog={ease(f, l(3, 0.45), 12)} />
          <Seg a={F} b={A} color={C.amber} w={10} prog={ease(f, l(3, 0.15), 16)} />
          <Dot p={A} color={PU} r={15} o={ease(f, l(2, 0.3), 10)} />
        </PlaneBase>
        {bo > 0.01 && (
          <g opacity={bo}>
            <Lbl p={[P[0] - 6, P[1] + 46]} text="P" size={52} />
            <Lbl p={[F[0] + 10, F[1] + 46]} text="F" color={RED} size={54} />
            <Lbl p={[A[0] + 44, A[1] - 6]} text="A" color={PU} size={54} />
            <Lbl p={[(F[0] + corner[0]) / 2, F[1] + 44]} text="3" color={C.amber} size={52} o={ease(f, l(3, 0.45), 10)} />
            <Lbl p={[corner[0] + 36, (corner[1] + A[1]) / 2]} text="4" color={C.amber} size={52} o={ease(f, l(3, 0.55), 10)} />
            <Lbl p={[(P[0] + F[0]) / 2, P[1] - 50]} text="PF" color={GR} size={52} o={ease(f, l(2, 0.55), 10)} />
            <g opacity={ease(f, l(4, 0.4), 10)}>
              <line x1={(F[0] + A[0]) / 2 - 24} y1={(F[1] + A[1]) / 2 - 24} x2={(F[0] + A[0]) / 2 + 24} y2={(F[1] + A[1]) / 2 + 24} stroke={RED} strokeWidth={10} strokeLinecap="round" />
              <line x1={(F[0] + A[0]) / 2 + 24} y1={(F[1] + A[1]) / 2 - 24} x2={(F[0] + A[0]) / 2 - 24} y2={(F[1] + A[1]) / 2 + 24} stroke={RED} strokeWidth={10} strokeLinecap="round" />
            </g>
          </g>
        )}
      </Stage>
      <Badge x={1000} y={120} start={l(2, 0.1)} end={bEnd} color={RED}>
        B · 5
      </Badge>
      <R x={1000} y={250} start={l(2, 0.5)} end={bEnd} gap={16}>
        <Tag n={2} s={62} />
        <Tex tex={T`=\mathrm{PF}`} size={64} color={GR} />
      </R>
      <R x={1000} y={410} start={l(3, 0.2)} end={bEnd}>
        <Tex tex={T`\mathrm{FA}=\sqrt{3^2+4^2}=5`} size={62} color={C.amber} />
      </R>
      <Note from={l(4, 0.15)} to={bEnd} x={1000} y={570} w={880} size={52} color={RED}>
        FA never touches the curve ✗
      </Note>
      {/* trap D, E */}
      <Card x={100} y={110} w={1700} h={640} start={bEnd} color={RED} />
      <Badge x={140} y={140} start={bEnd + 2} color={RED}>
        D · 7 and E · 8
      </Badge>
      <R x={160} y={270} start={l(5, 0.3)} gap={18}>
        <Op size={60}>s = 0:</Op>
        <Tex tex={T`\sqrt{34}+1`} size={72} />
      </R>
      <R x={160} y={420} start={l(6, 0.35)}>
        <Tex tex={T`5<\sqrt{34}<6\ \Rightarrow\ \text{total}<7`} size={64} />
      </R>
      <div style={{ position: 'absolute', left: 160, top: 580, display: 'flex', gap: 40 }}>
        {[
          ['D', '7'],
          ['E', '8'],
        ].map(([ch, v], i) => (
          <div key={ch} style={{ ...fadeUp(f, l(7, 0.1), 10), position: 'relative', background: C.card, border: `5px solid ${C.line}`, borderRadius: 22, padding: '10px 40px', fontSize: 64, fontWeight: 900 }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{ch}</span>
            {v}
            <div style={{ position: 'absolute', left: 14, right: 14, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${strike(l(7, 0.3 + i * 0.15))})`, transformOrigin: 'left' }} />
          </div>
        ))}
      </div>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Hl x={90} y={125} w={1500} h={150} from={l(1, 0.05)} to={l(2, 0)} color={C.violetSoft} />
      <Hl x={90} y={325} w={1500} h={150} from={l(2, 0.05)} to={l(3, 0)} color={C.primarySoft} />
      <QRows y1={150} y2={350} a={V1} b={V2} start={l(0, 0.3)} />
      <R x={130} y={560} start={l(0, 0.5)} gap={18}>
        <Op size={56}>smallest value of</Op>
        <Tag n={1} s={60} />
        <Op size={56}>+</Op>
        <Tag n={2} s={60} />
        <Op size={56}>?</Op>
      </R>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const L = 80;
  const Rx = 1050;
  return (
    <>
      <R x={L} y={150} start={l(0, 0.35)}>
        <Tex tex={T`16s^2+(s^2-4)^2=s^4+8s^2+16`} size={52} />
      </R>
      <R x={L} y={285} start={l(1, 0.25)} gap={16}>
        <Tex tex={T`=(s^2+4)^2`} size={60} color={C.green} />
      </R>
      <R x={L} y={410} start={l(1, 0.6)} gap={16}>
        <Tag n={2} s={62} />
        <Tex tex={T`=s^2+4`} size={60} color={GR} />
      </R>
      <R x={L} y={535} start={l(2, 0.2)} gap={14}>
        <Tag n={1} s={62} />
        <Op size={56}>+</Op>
        <Tag n={2} s={62} />
        <Tex tex={T`\ge(5-s^2)+(s^2+4)`} size={56} />
      </R>
      <R x={L} y={665} start={l(2, 0.65)}>
        <Tex tex={T`\ge\ 9`} size={80} color={C.green} />
      </R>
      <R x={Rx} y={165} start={l(3, 0.25)}>
        <Tex tex={T`4s-8=0\ \Rightarrow\ s=2`} size={56} />
      </R>
      <R x={Rx} y={300} start={l(4, 0.1)} gap={16}>
        <Tag n={1} s={62} />
        <Tex tex={T`=\sqrt{0^2+(4-5)^2}=1`} size={56} color={PU} />
      </R>
      <R x={Rx} y={430} start={l(4, 0.4)} gap={16}>
        <Tag n={2} s={62} />
        <Tex tex={T`=2^2+4=8`} size={56} color={GR} />
      </R>
      <R x={Rx} y={560} start={l(4, 0.6)}>
        <Tex tex={T`1+8=9`} size={64} />
      </R>
      <AnsChip x={Rx} y={700} start={l(4, 0.88)} text="9" />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={110} y={140} w={1700} h={250} start={l(0, 0.1)} color={PU} />
      <R x={150} y={170} start={l(0, 0.2)} gap={20}>
        <Tex tex={T`\sqrt{\square^2+\triangle^2}=\text{a distance}`} size={64} />
      </R>
      <Note from={l(0, 0.55)} x={150} y={290} w={1600} size={50} color={GR}>
        Look for a hidden perfect square
      </Note>
      <Card x={110} y={450} w={1700} h={250} start={l(1, 0.1)} color={GR} />
      <R x={150} y={480} start={l(1, 0.2)} gap={20}>
        <Tex tex={T`\text{distance}\ \ge\ \text{its up-down part}`} size={64} />
      </R>
      <Note from={l(1, 0.55)} x={150} y={600} w={1600} size={50} color={PU}>
        Then check the bound is reached
      </Note>
      <SignOff start={l(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try(T1, T2),
  'sol1-expand': Expand,
  'sol1-bound': Bound,
  'sol1-add': Add,
  'sol2-picture': Picture,
  'sol2-drop': Drop,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try(V1, V2),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two roots stacked, each circled with "?"; no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['One Is', <span key="x" style={{ color: C.red }}>Fake!</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <svg viewBox="0 0 680 640" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <ellipse cx={335} cy={160} rx={330} ry={105} fill="none" stroke={RD} strokeWidth={7} strokeDasharray="22 16" />
        <ellipse cx={335} cy={380} rx={330} ry={105} fill="none" stroke={RD} strokeWidth={7} strokeDasharray="22 16" />
      </svg>
      <div style={{ position: 'absolute', left: 0, width: '97%', top: 48, height: 224, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Tex tex={T1} size={40} color={PU} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: '97%', top: 268, height: 224, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Tex tex={T2} size={52} color={GR} />
      </div>
      <div style={{ position: 'absolute', right: 0, top: 20, fontSize: 96, fontWeight: 900, color: RD, lineHeight: 1 }}>?</div>
      <div style={{ position: 'absolute', right: 0, top: 240, fontSize: 96, fontWeight: 900, color: RD, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
