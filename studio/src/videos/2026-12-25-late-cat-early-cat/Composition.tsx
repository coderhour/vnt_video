import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, mulberry32 } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-25-late-cat-early-cat';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const DOG = '#7b61ff';
const CAT = '#f59e0b';
const STRONG = '#0cc281';
const GREENSOFT = '#bfe8d2';
const GR = '#d9dce3'; // cut-off corners
const EDGE = '#0a9a67';
const OK = '#21c45d';
const RED = '#ef4343';
const REDSOFT = '#f9c4c4';
const MUT = C.muted;
const INK = C.ink;

// ---------- basic blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));
/** SVG opacity: in at s, out at e. */
const op = (f: number, s: number, e = INF) => ease(f, s, 10) * (e >= INF ? 1 : 1 - ease(f, e - 8, 8));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 60, color = INK, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.8, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const CheckMark: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end = INF, r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${s})` }} width={2 * r} height={2 * r} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={30} fill={OK} />
      <path d="M15 31 L26 42 L45 20" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, border, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: border ? `6px solid ${border}` : 'none', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};


// ---------- animals (one component each) ----------
const DogHead: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 34 }) => (
  <g>
    <ellipse cx={x - r * 0.95} cy={y + r * 0.2} rx={r * 0.36} ry={r * 0.7} fill="#5a45d6" />
    <ellipse cx={x + r * 0.95} cy={y + r * 0.2} rx={r * 0.36} ry={r * 0.7} fill="#5a45d6" />
    <circle cx={x} cy={y} r={r} fill={DOG} stroke="#fff" strokeWidth={r * 0.1} />
    <circle cx={x - r * 0.36} cy={y - r * 0.15} r={r * 0.11} fill="#fff" />
    <circle cx={x + r * 0.36} cy={y - r * 0.15} r={r * 0.11} fill="#fff" />
    <ellipse cx={x} cy={y + r * 0.3} rx={r * 0.22} ry={r * 0.15} fill="#fff" />
  </g>
);
const CatHead: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 34 }) => (
  <g>
    <polygon points={`${x - r * 0.95},${y - r * 0.05} ${x - r * 0.8},${y - r * 1.2} ${x - r * 0.1},${y - r * 0.8}`} fill={CAT} />
    <polygon points={`${x + r * 0.95},${y - r * 0.05} ${x + r * 0.8},${y - r * 1.2} ${x + r * 0.1},${y - r * 0.8}`} fill={CAT} />
    <circle cx={x} cy={y} r={r} fill={CAT} stroke="#fff" strokeWidth={r * 0.1} />
    <circle cx={x - r * 0.36} cy={y - r * 0.1} r={r * 0.11} fill="#fff" />
    <circle cx={x + r * 0.36} cy={y - r * 0.1} r={r * 0.11} fill="#fff" />
    <polygon points={`${x - r * 0.12},${y + r * 0.2} ${x + r * 0.12},${y + r * 0.2} ${x},${y + r * 0.34}`} fill="#fff" />
    <path d={`M${x - r * 0.9} ${y + r * 0.3} H${x - r * 0.4} M${x + r * 0.4} ${y + r * 0.3} H${x + r * 0.9}`} stroke="#fff" strokeWidth={r * 0.07} />
  </g>
);

// ---------- timeline figure: axis x 300 + 110 m, y 640; dog bar y 400-470, cat bar y 500-570 ----------
const TX = (m: number) => 300 + 110 * m;
const DY = 400;
const CY = 500;
const BH = 70;
const fmt = (v: number) => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1));

const Axis: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <g>
    <line x1={TX(8)} y1={640} x2={TX(12) + 10} y2={640} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    {glow > 0 && <rect x={TX(0) - 6} y={622} width={TX(8) - TX(0) + 12} height={36} rx={12} fill={STRONG} opacity={0.4 * glow} />}
    <line x1={TX(0)} y1={640} x2={TX(8)} y2={640} stroke={INK} strokeWidth={14} strokeLinecap="round" />
    {Array.from({ length: 13 }, (_, m) => <line key={m} x1={TX(m)} y1={m <= 8 ? 622 : 628} x2={TX(m)} y2={m <= 8 ? 658 : 652} stroke={INK} strokeWidth={m <= 8 ? 5 : 4} />)}
    {[0, 2, 4, 6, 8, 10, 12].map((m) => <text key={m} x={TX(m)} y={712} fontSize={48} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">{m}</text>)}
    <text x={TX(6)} y={776} fontSize={44} fontWeight={700} fill={MUT} textAnchor="middle" fontFamily="inherit">minutes after noon</text>
  </g>
);

const Bar: React.FC<{ kind: 'dog' | 'cat'; s: number; len?: number; o?: number; label?: boolean; ghost?: boolean }> = ({ kind, s, len, o = 1, label = true, ghost = false }) => {
  const l = len ?? (kind === 'dog' ? 4 : 2);
  const y = kind === 'dog' ? DY : CY;
  const col = kind === 'dog' ? DOG : CAT;
  return (
    <g opacity={o * (ghost ? 0.35 : 1)}>
      <rect x={TX(s)} y={y} width={110 * l} height={BH} rx={14} fill={col} />
      {label && <text x={TX(s) + 55 * l} y={y + 49} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{l} min</text>}
      {kind === 'dog' ? <DogHead x={TX(s) - 46} y={y + BH / 2} /> : <CatHead x={TX(s) - 46} y={y + BH / 2} />}
    </g>
  );
};

/** green column across both bars between minutes a and b */
const Col: React.FC<{ a: number; b: number; o?: number }> = ({ a, b, o = 1 }) => (
  <rect x={TX(a)} y={388} width={Math.max(0, TX(b) - TX(a))} height={194} rx={8} fill={STRONG} opacity={0.3 * o} stroke={STRONG} strokeWidth={5} strokeOpacity={o} />
);

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end = INF, r = 28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r - 6, top: y - r - 6, transform: `scale(${p})` }} width={2 * r + 12} height={2 * r + 12} viewBox={`${-r - 6} ${-r - 6} ${2 * r + 12} ${2 * r + 12}`}>
      <path d={`M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}`} stroke={MUT} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

const Arrow: React.FC<{ x1: number; x2: number; y: number; color: string; o?: number }> = ({ x1, x2, y, color, o = 1 }) => {
  const d = x2 > x1 ? 1 : -1;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y} x2={x2 - d * 12} y2={y} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <path d={`M${x2} ${y} l${-d * 28} -20 v40 z`} fill={color} />
    </g>
  );
};

const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; up?: boolean; o?: number }> = ({ x1, x2, y, color, up = false, o = 1 }) => {
  const k = up ? -1 : 1;
  return <path d={`M${x1} ${y} v${12 * k} H${x2} v${-12 * k}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

// ---------- the question card ----------
const ChoiceRow: React.FC<{ x: number; y: number; start: number; fs?: number }> = ({ x, y, start, fs = 60 }) => {
  const f = useCurrentFrame();
  const items = [T`\dfrac{15}{64}`, T`\dfrac38`, T`\dfrac{27}{64}`, T`\dfrac{7}{16}`, T`\dfrac{37}{64}`];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {items.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 4, 10), background: C.card, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ color: MUT, fontSize: 38, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={fs} />
        </div>
      ))}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; h: number; fs?: number; mk?: [number, number, number, number]; t?: number }> = ({ x, y, w, h, fs = 46, mk = [INF, INF, INF, INF], t = -99 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 36, top: y + 24, width: w - 72, fontSize: fs, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, t + 4, 12) }}>
        A dog barks for <Mark on={mk[0]}>4 minutes</Mark>, starting at a <Mark on={mk[1]}>random time between 0 and 8 minutes</Mark> after noon. A cat meows for <Mark on={mk[0]}>2 minutes</Mark>, starting at a <Mark on={mk[1]}>random time between 0 and 8 minutes</Mark> after noon, independently. Both start times are uniform. What is the probability that the barking and the meowing <Mark on={mk[2]}>overlap for at least 1 minute</Mark>?
      </div>
      <ChoiceRow x={x + 20} y={y + h + 22} start={t + 14} />
    </>
  );
};

// ---------- square figure: dog start d across, cat start c up (y goes up) ----------
type Pt = [number, number];
type G = { ox: number; by: number; s: number; n: number };
const G8: G = { ox: 240, by: 800, s: 80, n: 8 };
const G6: G = { ox: 240, by: 800, s: 105, n: 6 };
const GT: G = { ox: 110, by: 650, s: 52.5, n: 8 };
const gp = (g: G, [d, c]: Pt): Pt => [g.ox + g.s * d, g.by - g.s * c];
const pts = (g: G, a: Pt[]) => a.map((p) => gp(g, p).join(',')).join(' ');
const sz = (g: G) => g.s * g.n;
const T_LATE: Pt[] = [[0, 3], [0, 8], [5, 8]];
const T_EARLY: Pt[] = [[1, 0], [8, 0], [8, 7]];
const BAND: Pt[] = [[0, 0], [1, 0], [8, 7], [8, 8], [5, 8], [0, 3]];

const Sq: React.FC<{ g: G; o?: number }> = ({ g, o = 1 }) => (
  <g opacity={o}>
    <rect x={g.ox} y={g.by - sz(g)} width={sz(g)} height={sz(g)} fill="#fff" />
  </g>
);
const SqBorder: React.FC<{ g: G; o?: number }> = ({ g, o = 1 }) => (
  <rect x={g.ox} y={g.by - sz(g)} width={sz(g)} height={sz(g)} fill="none" stroke={INK} strokeWidth={5} opacity={o} />
);
type Side = 'b' | 'l' | 't' | 'r';
const Tk: React.FC<{ g: G; side: Side; v: number; text?: string; o?: number; color?: string }> = ({ g, side, v, text, o = 1, color = MUT }) => {
  const t = text ?? String(v);
  const base = { fontSize: 48, fontWeight: 800, fill: color, fontFamily: 'inherit', opacity: o } as const;
  if (side === 'b') return <text x={gp(g, [v, 0])[0]} y={g.by + 48} textAnchor="middle" {...base}>{t}</text>;
  if (side === 't') return <text x={gp(g, [v, g.n])[0]} y={g.by - sz(g) - 16} textAnchor="middle" {...base}>{t}</text>;
  if (side === 'l') return <text x={g.ox - 16} y={gp(g, [0, v])[1] + 16} textAnchor="end" {...base}>{t}</text>;
  return <text x={g.ox + sz(g) + 16} y={gp(g, [g.n, v])[1] + 16} textAnchor="start" {...base}>{t}</text>;
};
const Seg: React.FC<{ g: G; a: Pt; b: Pt; p?: number; color?: string; w?: number; o?: number; dash?: string }> = ({ g, a, b, p = 1, color = INK, w = 8, o = 1, dash }) => {
  if (p <= 0) return null;
  const [x1, y1] = gp(g, a);
  const [x2, y2] = gp(g, b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Poly: React.FC<{ g: G; p: Pt[]; fill: string; o?: number; stroke?: string; sw?: number; dy?: number }> = ({ g, p, fill, o = 1, stroke, sw = 5, dy = 0 }) =>
  o <= 0 ? null : <polygon points={pts(g, p)} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={o} transform={`translate(0 ${dy})`} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const second = f >= S(1, 0);
  const cs = second ? 0 : 5;
  const o = ease(f, second ? S(1, 0) : 0, 6);
  return (
    <>
      <Ov>
        <Axis />
        <Bar kind="dog" s={2} />
        {!second && <Col a={5} b={6} o={ease(f, S(0, 0.45), 10)} />}
        <Bar kind="cat" s={cs} o={o} />
        {second && <line x1={TX(2)} y1={380} x2={TX(2)} y2={600} stroke={INK} strokeWidth={6} strokeDasharray="10 8" opacity={ease(f, S(1, 0.35), 10)} />}
      </Ov>
      <Chip x={TX(6)} y={290} center start={S(0, 0.25)} end={S(1, 0)} color={CAT}>3 late</Chip>
      <CheckMark x={TX(6) + 190} y={325} start={S(0, 0.6)} end={S(1, 0)} r={34} />
      <Chip x={TX(1)} y={290} center start={S(1, 0.08)} color={CAT}>2 early</Chip>
      <Cross x={TX(1) + 190} y={325} start={S(1, 0.55)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={60} y={130} w={1800} h={300} fs={46} t={S(0, 0.02)} mk={[S(0, 0.5), S(1, 0.3), S(2, 0.12), INF]} />
      <Ov>
        <rect x={700} y={680} width={280} height={56} rx={12} fill={DOG} />
        <rect x={700} y={760} width={140} height={56} rx={12} fill={CAT} />
        <text x={840} y={722} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">4 min</text>
        <text x={770} y={802} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">2 min</text>
        <DogHead x={650} y={708} />
        <CatHead x={650} y={788} />
      </Ov>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l1 = f >= S(1, 0) && f < S(2, 0);
  const l2 = f >= S(2, 0);
  const jump = f >= S(2, 0.5);
  const dogS = l2 ? 2 : 7;
  const catS = jump ? 4.5 : 5.5;
  const ovl = jump ? 1.5 : 0.5;
  return (
    <>
      <Ov>
        <Axis glow={ease(f, S(1, 0.05), 14) * (l2 ? 0 : 1)} />
        {f >= S(1, 0.35) && f < S(2, 0) && <Bar kind="dog" s={dogS} o={ease(f, S(1, 0.35), 10)} />}
        {l2 && <Bar kind="dog" s={dogS} />}
        {l2 && <Col a={catS} b={catS + ovl} o={ease(f, jump ? S(2, 0.55) : S(2, 0.1), 8)} />}
        {l2 && <Bar kind="cat" s={catS} o={ease(f, jump ? S(2, 0.5) : S(2, 0.05), 8)} />}
      </Ov>
      <Chip x={TX(4)} y={300} center start={S(1, 0.08)} end={S(2, 0)} color={STRONG} soft>start zone: 0 to 8</Chip>
      <Chip x={TX(10)} y={300} center start={S(1, 0.6)} end={S(2, 0)} color={OK} soft>allowed</Chip>
      <Chip x={TX(6.5)} y={290} center start={S(2, 0.15)} end={S(2, 0.5)} color={MUT} soft>0.5 min: too short</Chip>
      <Cross x={TX(6.5) + 300} y={325} start={S(2, 0.3)} end={S(2, 0.5)} />
      {f >= S(2, 0.5) && <Chip x={TX(6)} y={290} center start={S(2, 0.58)} color={STRONG}>1.5 min together</Chip>}
      <CheckMark x={TX(6) + 300} y={325} start={S(2, 0.75)} r={34} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1250} h={340} fs={38} />
    <Countdown scene={scene} seconds={5} x={1580} y={500} tick={TICK} />
  </>
);

// ---------- sol1-limits ----------
const Sol1Limits: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const slide = interpolate(f, [S(2, 0.02), S(2, 0.4)], [7, 5], clamp);
  const catS = f < S(2, 0) ? 7 : f < S(3, 0) ? slide : f < S(4, 0) ? 0 : 1;
  const catO = f < S(1, 0) ? ease(f, S(0, 0.3), 10) : f < S(2, 0) ? 0 : ease(f, f < S(3, 0) ? S(2, 0) : f < S(4, 0) ? S(3, 0) : S(4, 0), 8);
  const l2 = f >= S(2, 0) && f < S(3, 0);
  const l3 = f >= S(3, 0) && f < S(4, 0);
  const l4 = f >= S(4, 0) && f < S(5, 0);
  const l5 = f >= S(5, 0);
  return (
    <>
      <Ov>
        <Axis />
        <Bar kind="dog" s={2} />
        {l2 && <Col a={5} b={6} o={ease(f, S(2, 0.45), 10)} />}
        {l4 && <Col a={2} b={3} o={ease(f, S(4, 0.4), 10)} />}
        {l5 && <Bar kind="cat" s={5} ghost label={false} />}
        <Bar kind="cat" s={catS} o={catO} />
        {f >= S(1, 0.3) && f < S(2, 0) && (
          <g opacity={ease(f, S(1, 0.3), 10)}>
            <Brace x1={TX(5)} x2={TX(6)} y={482} color={STRONG} />
            <text x={TX(5.5)} y={545} fontSize={52} fontWeight={900} fill={STRONG} textAnchor="middle" fontFamily="inherit">1 min</text>
          </g>
        )}
        {(l2 || l5) && <Arrow x1={TX(2)} x2={TX(5)} y={350} color={CAT} o={ease(f, l5 ? S(5, 0.2) : S(2, 0.5), 10)} />}
        {(l4 || l5) && <Arrow x1={TX(2)} x2={TX(1)} y={350} color={CAT} o={ease(f, l5 ? S(5, 0) : S(4, 0.55), 10)} />}
        {l3 && (
          <g opacity={ease(f, S(3, 0.5), 10)}>
            <Brace x1={TX(0)} x2={TX(2)} y={585} color={CAT} />
          </g>
        )}
      </Ov>
      <Label x={TX(9) + 20} y={500} start={S(0, 0.45)} end={S(1, 0)} size={56} weight={900} color={CAT}>how late?</Label>
      <Label x={TX(3.5)} y={262} center start={S(2, 0.5)} end={S(3, 0)} size={54} weight={900} color={CAT}>at most 3 late</Label>
      <Eq x={1300} y={170} tex={T`4-1=3`} start={S(2, 0.55)} end={S(3, 0)} size={76} />
      <Label x={TX(1.5)} y={262} center start={S(4, 0.55)} end={S(5, 0)} size={54} weight={900} color={CAT}>at most 1 early</Label>
      <Eq x={1300} y={170} tex={T`2-1=1`} start={S(4, 0.6)} end={S(5, 0)} size={76} />
      <Label x={TX(3.5)} y={262} center start={S(5, 0.2)} size={54} weight={900} color={CAT}>3 late</Label>
      <Label x={TX(1.5)} y={262} center start={S(5, 0.05)} size={54} weight={900} color={CAT}>1 early</Label>
      <Chip x={1500} y={170} center start={S(5, 0.4)} color={STRONG} size={56}>3 late, 1 early</Chip>
    </>
  );
};

// ---------- sol1-square ----------
const DOTS: Pt[] = (() => {
  const r = mulberry32(7);
  return Array.from({ length: 70 }, () => [0.2 + r() * 7.6, 0.2 + r() * 7.6] as Pt);
})();
const Sol1Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = G8;
  const pt = gp(g, [2, 5]);
  const axisD = ease(f, S(1, 0.05), 24);
  const axisC = ease(f, S(1, 0.4), 24);
  const guides = ease(f, S(1, 0.7), 20);
  const ptO = ease(f, S(0, 0.55), 10) * (1 - ease(f, S(3, 0.0), 10));
  return (
    <>
      <Ov>
        <Sq g={g} />
        {/* the two starts (mini timeline) */}
        {f < S(1, 0.25) && (
          <g opacity={ease(f, S(0, 0.05), 10) * (1 - ease(f, S(1, 0.05), 10))}>
            <rect x={1120} y={200} width={240} height={52} rx={12} fill={DOG} />
            <rect x={1300} y={290} width={120} height={52} rx={12} fill={CAT} />
            <line x1={1120} y1={200} x2={1120} y2={380} stroke={DOG} strokeWidth={4} strokeDasharray="8 8" />
            <line x1={1300} y1={290} x2={1300} y2={380} stroke={CAT} strokeWidth={4} strokeDasharray="8 8" />
            <text x={1120} y={425} fontSize={52} fontWeight={900} fill={DOG} textAnchor="middle" fontFamily="inherit">2</text>
            <text x={1300} y={425} fontSize={52} fontWeight={900} fill={CAT} textAnchor="middle" fontFamily="inherit">5</text>
            <text x={1400} y={246} fontSize={46} fontWeight={800} fill={DOG} fontFamily="inherit">dog starts at 2</text>
            <text x={1440} y={336} fontSize={46} fontWeight={800} fill={CAT} fontFamily="inherit">cat starts at 5</text>
          </g>
        )}
        {guides > 0 && <line x1={pt[0]} y1={pt[1]} x2={pt[0]} y2={g.by} stroke={DOG} strokeWidth={5} strokeDasharray="10 8" opacity={guides * ptO} />}
        {guides > 0 && <line x1={pt[0]} y1={pt[1]} x2={g.ox} y2={pt[1]} stroke={CAT} strokeWidth={5} strokeDasharray="10 8" opacity={guides * ptO} />}
        {DOTS.map((d, i) => {
          const s = S(2, 0.05 + 0.75 * (i / DOTS.length));
          const p = gp(g, d);
          return f >= s ? <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={STRONG} opacity={ease(f, s, 6) * (1 - ease(f, S(3, 0.1), 12)) * 0.8} /> : null;
        })}
        <SqBorder g={g} />
        {axisD > 0 && <line x1={g.ox} y1={g.by} x2={g.ox + axisD * sz(g)} y2={g.by} stroke={DOG} strokeWidth={14} strokeLinecap="round" />}
        {axisC > 0 && <line x1={g.ox} y1={g.by} x2={g.ox} y2={g.by - axisC * sz(g)} stroke={CAT} strokeWidth={14} strokeLinecap="round" />}
        {ptO > 0 && <circle cx={pt[0]} cy={pt[1]} r={18} fill={INK} stroke="#fff" strokeWidth={4} opacity={ptO} />}
        {f >= S(1, 0.1) && <><Tk g={g} side="b" v={0} o={ease(f, S(1, 0.1), 10)} /><Tk g={g} side="b" v={8} o={ease(f, S(1, 0.5), 10)} /><Tk g={g} side="l" v={0} o={ease(f, S(1, 0.5), 10)} /><Tk g={g} side="l" v={8} o={ease(f, S(1, 0.9), 10)} /></>}
        {guides > 0 && ptO > 0.5 && <><Tk g={g} side="b" v={2} color={DOG} o={guides} /><Tk g={g} side="l" v={5} color={CAT} o={guides} /></>}
      </Ov>
      <Label x={pt[0] + 30} y={pt[1] - 70} start={S(0, 0.65)} end={S(1, 0.7)} size={48} weight={900}>(2, 5)</Label>
      <Label x={g.ox + sz(g) + 30} y={g.by - 64} start={S(1, 0.1)} end={S(3, 0)} size={46} weight={900} color={DOG}>dog's start</Label>
      <Label x={590} y={98} start={S(1, 0.45)} end={S(3, 0)} size={46} weight={900} color={CAT}>cat's start</Label>
      <Eq x={960} y={250} tex={T`\text{probability}=\dfrac{\text{good area}}{\text{whole area}}`} start={S(2, 0.4)} size={60} />
      <Eq x={960} y={520} tex={T`8\times8=64`} start={S(3, 0.2)} size={110} />
    </>
  );
};

// ---------- sol1-corners ----------
const Sol1Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = G8;
  const pt = gp(g, [2, 5]);
  const up = ease(f, S(0, 0.05), 24);
  const lo = ease(f, S(3, 0.05), 24);
  const hi = '#5b6070';
  return (
    <>
      <Ov>
        <Sq g={g} />
        <Poly g={g} p={T_LATE} fill={GR} o={ease(f, S(1, 0.1), 14)} />
        <Poly g={g} p={T_EARLY} fill={GR} o={ease(f, S(4, 0.1), 14)} />
        <SqBorder g={g} />
        <Seg g={g} a={[0, 3]} b={[5, 8]} p={up} color={INK} />
        <Seg g={g} a={[1, 0]} b={[8, 7]} p={lo} color={INK} />
        <circle cx={pt[0]} cy={pt[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} />
        {/* sides */}
        <Seg g={g} a={[0, 3]} b={[0, 8]} p={ease(f, S(2, 0.15), 14)} color={hi} w={16} />
        <Seg g={g} a={[0, 8]} b={[5, 8]} p={ease(f, S(2, 0.6), 14)} color={hi} w={16} />
        <Seg g={g} a={[1, 0]} b={[8, 0]} p={ease(f, S(4, 0.3), 14)} color={hi} w={16} />
        <Seg g={g} a={[8, 0]} b={[8, 7]} p={ease(f, S(4, 0.7), 14)} color={hi} w={16} />
        <Tk g={g} side="b" v={0} /><Tk g={g} side="b" v={8} /><Tk g={g} side="l" v={0} /><Tk g={g} side="l" v={8} />
        <Tk g={g} side="l" v={3} o={ease(f, S(0, 0.1), 10)} />
        <Tk g={g} side="t" v={5} o={ease(f, S(2, 0.6), 10)} />
        <Tk g={g} side="b" v={1} o={ease(f, S(3, 0.1), 10)} />
        <Tk g={g} side="r" v={7} o={ease(f, S(4, 0.7), 10)} />
      </Ov>
      <Chip x={480} y={316} start={S(0, 0.35)} color={INK} soft size={44}>3 after</Chip>
      <Chip x={600} y={560} center start={S(3, 0.35)} color={INK} soft size={44}>1 before</Chip>
      <Label x={375} y={282} center start={S(1, 0.35)} size={44} weight={900} color={MUT}>too late</Label>
      <Label x={700} y={655} center start={S(4, 0.35)} size={44} weight={900} color={MUT}>too early</Label>
      <Chip x={296} y={346} start={S(2, 0.3)} color={hi} size={48}>5</Chip>
      <Chip x={440} y={184} center start={S(2, 0.75)} color={hi} size={48}>5</Chip>
      <Chip x={600} y={748} center start={S(4, 0.5)} color={hi} size={48}>7</Chip>
      <Chip x={800} y={430} center start={S(4, 0.85)} color={hi} size={48}>7</Chip>
      <Eq x={1000} y={220} tex={T`8-3=5`} start={S(2, 0.3)} size={90} />
      <Eq x={1000} y={400} tex={T`8-1=7`} start={S(4, 0.5)} size={90} />
    </>
  );
};

// ---------- sol1-area ----------
const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = G8;
  const pulse = (a: number, b: number) => (f >= a && f < b ? 0.5 + 0.5 * Math.sin((f - a) * 0.45) : 0);
  const p1 = pulse(S(0, 0.08), S(0, 0.5));
  const p2 = pulse(S(0, 0.52), S(0, 0.95));
  const drop = ease(f, S(2, 0.1), 22);
  const dy = drop * 160;
  const band = ease(f, S(2, 0.3), 16);
  return (
    <>
      <Ov>
        <Sq g={g} />
        <Poly g={g} p={BAND} fill={STRONG} o={band} />
        <Poly g={g} p={T_LATE} fill={p1 > 0 ? '#aeb3c2' : GR} o={1 - drop} stroke={p1 > 0 ? INK : undefined} sw={6} dy={dy} />
        <Poly g={g} p={T_EARLY} fill={p2 > 0 ? '#aeb3c2' : GR} o={1 - drop} stroke={p2 > 0 ? INK : undefined} sw={6} dy={dy} />
        <SqBorder g={g} />
        <Tk g={g} side="b" v={0} /><Tk g={g} side="b" v={8} /><Tk g={g} side="l" v={0} /><Tk g={g} side="l" v={8} />
      </Ov>
      <Eq x={960} y={165} tex={T`\dfrac{5\times5}{2}`} start={S(0, 0.08)} size={60} />
      <Eq x={1150} y={165} tex={T`+\ \dfrac{7\times7}{2}`} start={S(0, 0.52)} size={60} />
      <Eq x={960} y={355} tex={T`=\dfrac{25+49}{2}=\dfrac{74}{2}=37`} start={S(1, 0.15)} size={60} />
      <Eq x={960} y={520} tex={T`64-37=27`} start={S(2, 0.4)} size={76} />
      <Eq x={1560} y={560} tex={T`\dfrac{27}{64}`} start={S(3, 0.1)} size={100} color={STRONG} />
      <Badge x={1230} y={730} value="C" start={S(3, 0.55)} r={90} />
      <Chime start={S(3, 0.97)} />
    </>
  );
};

// ---------- sol2-window ----------
const WX = (m: number) => 300 + 170 * m;
const Sol2Window: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const sl = (a: number, b: number, i: number) => interpolate(f, [S(i, 0.08), S(i, 0.92)], [a, b], clamp);
  const d = f < S(2, 0) ? 3 : f < S(3, 0) ? 0 : f < S(4, 0) ? sl(0, 1, 3) : f < S(5, 0) ? sl(1, 5, 4) : sl(5, 8, 5);
  const lo = Math.max(0, d - 1);
  const hi = Math.min(8, d + 3);
  const win = f >= S(1, 0.3) ? ease(f, S(1, 0.3), 14) : 0;
  return (
    <>
      <Ov>
        <line x1={WX(8)} y1={640} x2={WX(8) + 40} y2={640} stroke={INK} strokeWidth={5} />
        <line x1={WX(0)} y1={640} x2={WX(8)} y2={640} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        {Array.from({ length: 9 }, (_, m) => <g key={m}><line x1={WX(m)} y1={622} x2={WX(m)} y2={658} stroke={INK} strokeWidth={5} /><text x={WX(m)} y={712} fontSize={48} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">{m}</text></g>)}
        <text x={WX(4)} y={776} fontSize={44} fontWeight={700} fill={MUT} textAnchor="middle" fontFamily="inherit">minutes after noon</text>
        <line x1={WX(d)} y1={420} x2={WX(d)} y2={640} stroke={DOG} strokeWidth={6} />
        <DogHead x={WX(d)} y={380} r={42} />
        {win > 0 && (
          <g opacity={win}>
            {f >= S(2, 0) && d < 1 && (
              <g>
                <rect x={WX(d - 1)} y={540} width={WX(0) - WX(d - 1)} height={60} rx={10} fill="none" stroke={MUT} strokeWidth={5} strokeDasharray="10 8" />
                <path d={`M${WX(d - 0.5) - 20} 557 l40 26 M${WX(d - 0.5) + 20} 557 l-40 26`} stroke={MUT} strokeWidth={8} strokeLinecap="round" />
              </g>
            )}
            <rect x={WX(lo)} y={540} width={WX(hi) - WX(lo)} height={60} rx={10} fill={STRONG} opacity={0.75} />
            <text x={(WX(lo) + WX(hi)) / 2 + (d <= 1 ? 40 : 0)} y={585} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{fmt(hi - lo)} min</text>
          </g>
        )}
        {f >= S(1, 0.45) && f < S(2, 0) && (
          <g opacity={ease(f, S(1, 0.45), 10)}>
            <Arrow x1={WX(3)} x2={WX(2)} y={510} color={CAT} />
            <Arrow x1={WX(3)} x2={WX(6)} y={510} color={CAT} />
          </g>
        )}
      </Ov>
      <Label x={960} y={170} center start={S(0, 0.25)} end={S(1, 0)} size={60} weight={900}>when may the cat start?</Label>
      <Label x={WX(2.5)} y={440} center start={S(1, 0.5)} end={S(2, 0)} size={48} weight={900} color={CAT}>1 back</Label>
      <Label x={WX(4.5)} y={440} center start={S(1, 0.6)} end={S(2, 0)} size={48} weight={900} color={CAT}>3 forward</Label>
      <Eq x={960} y={150} center tex={T`1+3=4`} start={S(1, 0.7)} end={S(2, 0)} size={80} />
      <Label x={160} y={478} center start={S(2, 0.45)} end={S(3, 0)} size={42} weight={800} color={MUT}>before noon</Label>
      <Label x={960} y={170} center start={S(5, 0.35)} size={56} weight={900} color={EDGE}>the window stops at minute 8</Label>
    </>
  );
};

// ---------- sol2-sum ----------
const PX = (d: number) => 240 + 100 * d;
const PY = (l: number) => 760 - 100 * l;
const Sol2Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const draw = ease(f, S(0, 0.05), 40);
  const path: Pt[] = [[0, 3], [1, 4], [5, 4], [8, 1]];
  const lens = [100, 400, 424];
  const total = lens.reduce((a, b) => a + b, 0);
  let acc = 0;
  const d = (() => {
    const out: string[] = [`M${PX(0)} ${PY(3)}`];
    let remain = draw * total;
    for (let i = 0; i < 3; i++) {
      const [x1, y1] = [PX(path[i][0]), PY(path[i][1])];
      const [x2, y2] = [PX(path[i + 1][0]), PY(path[i + 1][1])];
      const k = Math.min(1, Math.max(0, remain / lens[i]));
      out.push(`L${x1 + (x2 - x1) * k} ${y1 + (y2 - y1) * k}`);
      remain -= lens[i];
      acc += k;
    }
    return out.join(' ');
  })();
  const pieces: Pt[][] = [[[0, 0], [0, 3], [1, 4], [1, 0]], [[1, 0], [1, 4], [5, 4], [5, 0]], [[5, 0], [5, 4], [8, 1], [8, 0]]];
  const fills = ['#bfe8d2', '#8fdcbc', '#bfe8d2'];
  const st = [S(1, 0.08), S(1, 0.4), S(1, 0.7)];
  const hide = ease(f, S(3, 0), 8);
  return (
    <>
      <Ov>
        <line x1={PX(0)} y1={PY(0)} x2={PX(8) + 30} y2={PY(0)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={PX(0)} y1={PY(0)} x2={PX(0)} y2={PY(4) - 40} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {pieces.map((p, i) => f >= st[i] ? <polygon key={i} points={p.map(([a, b]) => `${PX(a)},${PY(b)}`).join(' ')} fill={fills[i]} stroke={STRONG} strokeWidth={4} opacity={ease(f, st[i], 12)} /> : null)}
        <path d={d} fill="none" stroke={STRONG} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        {[0, 1, 5, 8].map((m) => <text key={m} x={PX(m)} y={PY(0) + 50} fontSize={48} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="inherit">{m}</text>)}
        {[1, 3, 4].map((m) => <text key={m} x={PX(0) - 18} y={PY(m) + 16} fontSize={48} fontWeight={800} fill={MUT} textAnchor="end" fontFamily="inherit">{m}</text>)}
        {f >= S(0, 0.5) && (
          <g opacity={ease(f, S(0, 0.5), 10)}>
            <circle cx={PX(0.5)} cy={PY(3.5)} r={13} fill={INK} />
            <line x1={PX(0.5)} y1={PY(3.5)} x2={PX(0.5) + 20} y2={235} stroke={INK} strokeWidth={4} />
          </g>
        )}
        {f >= S(0, 0.75) && (
          <g opacity={ease(f, S(0, 0.75), 10)}>
            <circle cx={PX(6.5)} cy={PY(2.5)} r={13} fill={INK} />
            <line x1={PX(6.5)} y1={PY(2.5)} x2={PX(6.5) + 40} y2={290} stroke={INK} strokeWidth={4} />
          </g>
        )}
        {f >= S(4, 0.1) && (
          <g opacity={ease(f, S(4, 0.1), 12)}>
            <rect x={1180} y={480} width={200} height={200} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />
            <polygon points="1180,680 1210,680 1380,530 1380,480 1330,480 1180,630" fill={STRONG} opacity={0.6} />
            <rect x={1500} y={580} width={260} height={52} rx={10} fill={STRONG} opacity={0.7} />
            <circle cx={1500} cy={520} r={26} fill={DOG} />
            <line x1={1500} y1={520} x2={1500} y2={580} stroke={DOG} strokeWidth={5} />
          </g>
        )}
      </Ov>
      <Label x={PX(0) + 90} y={268} start={S(0, 0.15)} size={40} weight={800} color={MUT}>window length</Label>
      <Label x={PX(3) + 20} y={798} center start={S(0, 0.15)} size={40} weight={800} color={MUT}>dog's start</Label>
      <Eq x={PX(0.5) + 60} y={125} center tex={T`\dfrac{3+4}{2}=3.5`} start={S(0, 0.5)} size={52} />
      <Eq x={PX(6.5) + 40} y={170} center tex={T`\dfrac{4+1}{2}=2.5`} start={S(0, 0.75)} size={52} />
      <Eq x={1180} y={170} tex={T`1\times3.5`} start={st[0]} end={S(3, 0)} size={64} />
      <Eq x={1180} y={270} tex={T`4\times4`} start={st[1]} end={S(3, 0)} size={64} />
      <Eq x={1180} y={370} tex={T`3\times2.5`} start={st[2]} end={S(3, 0)} size={64} />
      <Eq x={1180} y={480} tex={T`3.5+16+7.5=27`} start={S(2, 0.1)} end={S(3, 0)} size={64} />
      <Eq x={1180} y={590} tex={T`8\times8=64`} start={S(2, 0.5)} end={S(3, 0)} size={64} />
      <Label x={1180} y={690} start={S(2, 0.6)} end={S(3, 0)} size={44} weight={800} color={MUT}>8 dog minutes × 8 cat minutes</Label>
      <Eq x={1260} y={150} tex={T`\dfrac{27}{64}`} start={S(3, 0.05)} size={100} color={STRONG} />
      <CheckMark x={1640} y={250} start={S(3, 0.6)} r={44} />
      <Chime start={S(3, 0.97)} />
      <Label x={1280} y={700} center start={S(4, 0.15)} size={50} weight={900}>square</Label>
      <Label x={1630} y={700} center start={S(4, 0.3)} size={50} weight={900}>window</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; start: number; end?: number; children: React.ReactNode }> = ({ letter, start, end = INF, children }) => (
  <>
    <Card x={640} y={170} w={1220} h={600} start={start} end={end} border={RED} />
    <Chip x={680} y={196} start={start + 4} end={end} color={RED} size={56}>{letter}</Chip>
    <Win from={start} to={end}>{children}</Win>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = GT;
  const sq = f < S(4, 0) ? 1 : 0.3;
  const flat = ease(f, S(4, 0.3), 14);
  const tru = ease(f, S(5, 0.15), 40);
  const gx = (d: number) => 720 + 45 * d;
  const gy = (l: number) => 700 - 70 * l;
  const gpts: Pt[] = [[0, 3], [1, 4], [5, 4], [8, 1]];
  const lens = [Math.hypot(45, 70), 180, Math.hypot(135, 210)];
  let remain = tru * lens.reduce((a, b) => a + b, 0);
  const dd: string[] = [`M${gx(0)} ${gy(3)}`];
  for (let i = 0; i < 3; i++) {
    const [x1, y1, x2, y2] = [gx(gpts[i][0]), gy(gpts[i][1]), gx(gpts[i + 1][0]), gy(gpts[i + 1][1])];
    const k = Math.min(1, Math.max(0, remain / lens[i]));
    dd.push(`L${x1 + (x2 - x1) * k} ${y1 + (y2 - y1) * k}`);
    remain -= lens[i];
  }
  return (
    <>
      <Ov>
        <g opacity={sq}>
          <Sq g={g} />
          {f < S(1, 0) && <><Poly g={g} p={T_LATE} fill={REDSOFT} /><Poly g={g} p={T_EARLY} fill={REDSOFT} /></>}
          {f >= S(1, 0) && f < S(2, 0) && <><Poly g={g} p={[[0, 2], [0, 8], [6, 8]]} fill={REDSOFT} /><Poly g={g} p={[[2, 0], [8, 0], [8, 6]]} fill={REDSOFT} /></>}
          {f >= S(2, 0) && f < S(3, 0) && <><Poly g={g} p={[[0, 1], [0, 8], [7, 8]]} fill={REDSOFT} /><Poly g={g} p={[[1, 0], [8, 0], [8, 7]]} fill={REDSOFT} /></>}
          {f >= S(3, 0) && <><Poly g={g} p={BAND} fill={STRONG} o={ease(f, S(3, 0.1), 12)} /><Poly g={g} p={T_LATE} fill={GR} o={ease(f, S(3, 0.1), 12)} /><Poly g={g} p={T_EARLY} fill={GR} o={ease(f, S(3, 0.1), 12)} /></>}
          <SqBorder g={g} />
        </g>
      </Ov>
      <TrapCard letter="E" start={S(0, 0.05)} end={S(1, 0.0)}>
        <Label x={950} y={192} w={850} start={S(0, 0.3)} size={50} weight={900}>the share that fails</Label>
        <Eq x={950} y={270} tex={T`\dfrac{25+49}{2}=37`} start={S(0, 0.4)} size={70} />
        <Eq x={950} y={480} tex={T`\dfrac{37}{64}`} start={S(0, 0.6)} size={100} color={RED} />
      </TrapCard>
      <TrapCard letter="D" start={S(1, 0.05)} end={S(2, 0.0)}>
        <Label x={950} y={192} w={850} start={S(1, 0.25)} size={50} weight={900}>limit 2 both ways</Label>
        <Eq x={950} y={275} tex={T`2\times\dfrac{6\times6}{2}=36`} start={S(1, 0.35)} size={56} />
        <Eq x={950} y={410} tex={T`64-36=28`} start={S(1, 0.5)} size={66} />
        <Eq x={950} y={510} tex={T`\dfrac{28}{64}=\dfrac{7}{16}`} start={S(1, 0.65)} size={84} color={RED} />
      </TrapCard>
      <TrapCard letter="A" start={S(2, 0.05)} end={S(4, 0.0)}>
        <Label x={950} y={192} w={850} start={S(2, 0.25)} size={50} weight={900}>limit 1 both ways</Label>
        <Eq x={950} y={275} tex={T`2\times\dfrac{7\times7}{2}=49`} start={S(2, 0.35)} size={56} />
        <Eq x={950} y={410} tex={T`64-49=15`} start={S(2, 0.5)} size={66} />
        <Eq x={950} y={510} tex={T`\dfrac{15}{64}`} start={S(2, 0.65)} size={84} color={RED} />
        <Chip x={1350} y={590} center start={S(3, 0.3)} color={STRONG} size={52}>3 late / 1 early</Chip>
      </TrapCard>
      <TrapCard letter="B" start={S(4, 0.05)}>
        <Ov>
        {f >= S(4, 0) && (
          <g>
            <line x1={gx(0)} y1={gy(0)} x2={gx(8) + 20} y2={gy(0)} stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <line x1={gx(0)} y1={gy(0)} x2={gx(0)} y2={gy(4) - 30} stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <line x1={gx(0)} y1={gy(3)} x2={gx(8)} y2={gy(3)} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={flat} strokeDasharray={tru > 0 ? '14 10' : undefined} />
            {tru > 0 && <path d={dd.join(' ')} fill="none" stroke={STRONG} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}
            <text x={gx(0) - 14} y={gy(3) + 16} fontSize={48} fontWeight={800} fill={MUT} textAnchor="end" fontFamily="inherit" opacity={flat}>3</text>
            <text x={gx(0) - 14} y={gy(4) + 16} fontSize={48} fontWeight={800} fill={MUT} textAnchor="end" fontFamily="inherit" opacity={tru}>4</text>
          </g>
        )}
        </Ov>
        <Label x={950} y={192} w={850} start={S(4, 0.2)} end={S(5, 0.1)} size={50} weight={900}>window always 3 long</Label>
        <Label x={950} y={192} w={850} start={S(5, 0.2)} size={50} weight={900} color={EDGE}>it grows, then shrinks</Label>
        <Eq x={1200} y={300} tex={T`3\times8=24`} start={S(4, 0.45)} size={80} />
        <Eq x={1200} y={440} tex={T`\dfrac{24}{64}=\dfrac38`} start={S(4, 0.65)} size={84} color={RED} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VText: React.FC<{ x: number; y: number; w: number; fs: number; mk?: [number, number, number]; t?: number }> = ({ x, y, w, fs, mk = [INF, INF, INF], t = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '34px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: fs, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, t, 12) }}>
      The dog barks for <Mark on={mk[0]}>5 minutes</Mark> and the cat meows for <Mark on={mk[0] + 18}>3 minutes</Mark>. Each starts at its own random time between <Mark on={mk[1]}>0 and 6</Mark> minutes after noon. What is the probability that they overlap for <Mark on={mk[2]}>at least 1 minute</Mark>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <VText x={140} y={200} w={1640} fs={58} t={S(0, 0.02)} mk={[S(0, 0.45), S(1, 0.5), S(2, 0.4)]} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VText x={60} y={190} w={1180} fs={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = G6;
  const tl = f < S(2, 0);
  const l0 = f < S(1, 0);
  const U: Pt[] = [[0, 4], [0, 6], [2, 6]];
  const L: Pt[] = [[2, 0], [6, 0], [6, 4]];
  const B: Pt[] = [[0, 0], [2, 0], [6, 4], [6, 6], [2, 6], [0, 4]];
  const drop = ease(f, S(4, 0.1), 20);
  const m = (a: number) => 980 + 64 * a; // mini timeline x
  const dogS = l0 ? 1 : 2;
  const catS = l0 ? 5 : 0;
  const ovA = l0 ? 5 : 2;
  const ovB = l0 ? 6 : 3;
  return (
    <>
      <Ov>
        {tl && f < S(1, 0) + 400 && (
          <g opacity={ease(f, S(0, 0.05), 10) * (1 - ease(f, S(2, 0), 8))}>
            <line x1={m(0)} y1={385} x2={m(12)} y2={385} stroke={INK} strokeWidth={5} />
            <rect x={m(ovA)} y={196} width={64 * (ovB - ovA)} height={170} fill={STRONG} opacity={0.3} stroke={STRONG} strokeWidth={4} />
            <rect x={m(dogS)} y={210} width={64 * 5} height={56} rx={12} fill={DOG} />
            <rect x={m(catS)} y={290} width={64 * 3} height={56} rx={12} fill={CAT} />
            <DogHead x={m(dogS) - 34} y={238} r={26} />
            <CatHead x={m(catS) - 34} y={318} r={26} />
            <text x={m(dogS) + 160} y={252} fontSize={40} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">5 min</text>
            <text x={m(catS) + 96} y={332} fontSize={40} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">3 min</text>
          </g>
        )}
      </Ov>
      <Ov>
        <Sq g={g} />
        <Poly g={g} p={B} fill={STRONG} o={ease(f, S(4, 0.2), 14)} />
        <Poly g={g} p={U} fill={GR} o={ease(f, S(3, 0.45), 14) * (1 - drop)} dy={drop * 140} />
        <Poly g={g} p={L} fill={GR} o={ease(f, S(3, 0.8), 14) * (1 - drop)} dy={drop * 140} />
        <SqBorder g={g} />
        <Seg g={g} a={[0, 4]} b={[2, 6]} p={ease(f, S(3, 0.1), 14)} />
        <Seg g={g} a={[2, 0]} b={[6, 4]} p={ease(f, S(3, 0.55), 14)} />
        <Tk g={g} side="b" v={0} o={ease(f, S(2, 0.05), 10)} /><Tk g={g} side="b" v={6} o={ease(f, S(2, 0.05), 10)} /><Tk g={g} side="l" v={0} o={ease(f, S(2, 0.05), 10)} /><Tk g={g} side="l" v={6} o={ease(f, S(2, 0.05), 10)} />
        <Tk g={g} side="l" v={4} o={ease(f, S(3, 0.1), 10)} />
        <Tk g={g} side="t" v={2} o={ease(f, S(3, 0.3), 10)} />
        <Tk g={g} side="b" v={2} o={ease(f, S(3, 0.55), 10)} />
        <Tk g={g} side="r" v={4} o={ease(f, S(3, 0.8), 10)} />
      </Ov>
      <Eq x={960} y={415} tex={T`5-1=4`} start={S(0, 0.45)} end={S(4, 0)} size={58} />
      <Chip x={1330} y={420} start={S(0, 0.6)} end={S(4, 0)} color={CAT} size={44}>late</Chip>
      <Eq x={960} y={490} tex={T`3-1=2`} start={S(1, 0.45)} end={S(4, 0)} size={58} />
      <Chip x={1330} y={495} start={S(1, 0.6)} end={S(4, 0)} color={CAT} size={44}>early</Chip>
      <Eq x={960} y={170} tex={T`6\times6=36`} start={S(2, 0.5)} size={84} />
      <Eq x={960} y={590} tex={T`6-4=2`} start={S(3, 0.05)} end={S(4, 0)} size={60} />
      <Eq x={1380} y={590} tex={T`6-2=4`} start={S(3, 0.5)} end={S(4, 0)} size={60} />
      <Eq x={960} y={690} tex={T`\dfrac{2\times2}{2}=2`} start={S(3, 0.35)} end={S(4, 0)} size={52} />
      <Eq x={1380} y={690} tex={T`\dfrac{4\times4}{2}=8`} start={S(3, 0.8)} end={S(4, 0)} size={52} />
      <Eq x={960} y={420} tex={T`2+8=10`} start={S(4, 0.3)} size={72} />
      <Eq x={960} y={520} tex={T`36-10=26`} start={S(4, 0.6)} size={72} />
      <Eq x={960} y={640} tex={T`\dfrac{26}{36}=\dfrac{13}{18}`} start={S(5, 0.3)} size={84} color={STRONG} />
      <Chime start={S(5, 0.97)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = G8;
  const pt = gp(g, [2, 5]);
  const m = (a: number) => 1000 + 70 * a;
  const bars = 1 - ease(f, S(0, 0.45), 14);
  const drop = ease(f, S(1, 0.75), 22);
  return (
    <>
      <Ov>
        <g opacity={ease(f, S(0, 0.25), 12)}>
          <Sq g={g} />
          <Poly g={g} p={T_LATE} fill={GR} o={ease(f, S(1, 0.15), 12) * (1 - drop)} dy={drop * 150} />
          <Poly g={g} p={T_EARLY} fill={GR} o={ease(f, S(1, 0.45), 12) * (1 - drop)} dy={drop * 150} />
          <Poly g={g} p={BAND} fill={STRONG} o={drop * 0.9} />
          <SqBorder g={g} />
          <Seg g={g} a={[0, 3]} b={[5, 8]} p={ease(f, S(1, 0.05), 14)} o={1 - drop} />
          <Seg g={g} a={[1, 0]} b={[8, 7]} p={ease(f, S(1, 0.4), 14)} o={1 - drop} />
          <circle cx={pt[0]} cy={pt[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} opacity={ease(f, S(0, 0.55), 10)} />
        </g>
        {bars > 0 && (
          <g opacity={bars}>
            <rect x={m(2)} y={300} width={280} height={56} rx={12} fill={DOG} />
            <rect x={m(5)} y={380} width={140} height={56} rx={12} fill={CAT} />
            <DogHead x={m(2) - 34} y={328} r={26} />
            <CatHead x={m(5) - 34} y={408} r={26} />
          </g>
        )}
      </Ov>
      <Chip x={960} y={250} start={S(1, 0.08)} end={S(1, 0.75)} color={CAT} size={50}>late limit</Chip>
      <Chip x={960} y={350} start={S(1, 0.42)} end={S(1, 0.75)} color={CAT} size={50}>early limit</Chip>
      <Label x={960} y={300} w={850} start={S(0, 0.55)} end={S(1, 0)} size={56} weight={900}>two times = one point</Label>
      <Label x={960} y={400} w={850} start={S(1, 0.78)} end={S(2, 0)} size={56} weight={900} color={EDGE}>cut off the two corners</Label>
      <SignOff start={S(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-limits': Sol1Limits,
  'sol1-square': Sol1Square,
  'sol1-corners': Sol1Corners,
  'sol1-area': Sol1Area,
  'sol2-window': Sol2Window,
  'sol2-sum': Sol2Sum,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): dog bar, a cat 3 late (1 minute together) and a faded cat 2 early. No square, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Late Beats</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Early?</span>]}>
    <svg width={700} height={620} viewBox="0 0 700 620" style={{ display: 'block' }}>
      <rect x={428} y={70} width={76} height={400} rx={10} fill={STRONG} opacity={0.3} stroke={STRONG} strokeWidth={6} />
      <rect x={200} y={110} width={304} height={90} rx={18} fill={DOG} />
      <DogHead x={110} y={155} r={62} />
      <rect x={428} y={260} width={152} height={90} rx={18} fill={CAT} />
      <CatHead x={612} y={305} r={52} />
      <rect x={48} y={410} width={152} height={90} rx={18} fill={CAT} opacity={0.3} />
      <g opacity={0.3}><CatHead x={232} y={455} r={52} /></g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
