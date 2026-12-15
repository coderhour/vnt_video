import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-triangle-grid-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const ORG = '#ff6a1a';
const GREY = '#c9c9c9';
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the n-th occurrence of a spoken word in line i (words.json). */
const wd = (s: Scene, i: number, w: string, n = 0) => {
  let c = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w) {
      if (c++ === n) return s.lines[i].from + fr;
    }
  }
  throw new Error(`word "${w}" (#${n}) not in line ${i} of ${s.id}`);
};
/** End of line i: answer chimes go here. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
void vc;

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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the dot grid ----------
type PF = (x: number, y: number) => [number, number];
type DS = { fill?: string; stroke?: string; sw?: number; r?: number };
type Cfg = { ox: number; oy: number; u: number; nx: number; ny: number; a: number; b: number; r: number; clip: [number, number, number, number] };
const MAIN: Cfg = { ox: 160, oy: 820, u: 32, nx: 21, ny: 22, a: 20, b: 21, r: 4.5, clip: [0, 100, 880, 790] };
const SMALL: Cfg = { ox: 100, oy: 560, u: 18, nx: 21, ny: 22, a: 20, b: 21, r: 3, clip: [0, 120, 540, 560] };
const MINI: Cfg = { ox: 1330, oy: 790, u: 17, nx: 21, ny: 22, a: 20, b: 21, r: 3, clip: [1230, 380, 560, 430] };
const VAR: Cfg = { ox: 200, oy: 800, u: 48, nx: 12, ny: 9, a: 12, b: 9, r: 6, clip: [0, 300, 880, 560] };

/** Zoom onto the top-left corner (x 0..6, y 14..21) by 2.2x at z = 1. */
const mapper = (cfg: Cfg, z: number) => {
  const z1 = Math.min(z, 1);
  const z2 = Math.max(0, z - 1); // 2nd stage: ~5x onto x 0..2, y 18..21 (MAIN only)
  const s = 1 + 1.2 * z1 + 4.5 * z2;
  const cx = cfg.ox + 3 * cfg.u;
  const cy = cfg.oy - 17.5 * cfg.u;
  const nx = cx + (500 - cx) * z1 + (866 - 500) * z2;
  const ny = cy + (430 - cy) * z1 + (996 - 430) * z2;
  const P: PF = (x, y) => [nx + s * (cfg.ox + x * cfg.u - cx), ny + s * (cfg.oy - y * cfg.u - cy)];
  return { s, P };
};

const Fig: React.FC<{
  cfg?: Cfg; z?: number; slant?: number; slantW?: number; labels?: boolean; labelAt?: [number, number, number];
  dot?: (x: number, y: number) => DS | undefined; under?: (P: PF, s: number) => React.ReactNode; over?: (P: PF, s: number) => React.ReactNode; tri?: boolean;
}> = ({ cfg = MAIN, z = 0, slant = 1, slantW = 5, labels = true, labelAt = [0, 0, 0], dot, under, over, tri = true }) => {
  const f = useCurrentFrame();
  const { s, P } = mapper(cfg, z);
  const [x0, y0, w, h] = cfg.clip;
  const id = `clip${cfg.ox}-${cfg.oy}`;
  const o = P(0, 0);
  const A = P(cfg.a, 0);
  const B = P(0, cfg.b);
  const pts = [o, A, B].map((p) => p.join(',')).join(' ');
  const sl: [number, number] = [B[0] + (A[0] - B[0]) * slant, B[1] + (A[1] - B[1]) * slant];
  const lab = Math.round(Math.min(cfg.u * 1.5 + 30, 48));
  void lab;
  const dots: React.ReactNode[] = [];
  for (let x = 0; x <= cfg.nx; x++) {
    for (let y = 0; y <= cfg.ny; y++) {
      const st = dot?.(x, y) ?? {};
      const [px, py] = P(x, y);
      dots.push(<circle key={`${x}-${y}`} cx={px} cy={py} r={(st.r ?? cfg.r) * s} fill={st.fill ?? GREY} stroke={st.stroke} strokeWidth={st.sw ?? 0} />);
    }
  }
  const lbl = (text: string, x: number, y: number, anchor: 'start' | 'middle' | 'end', at0: number) => (
    <text x={x} y={y} fontSize={48} fontWeight={900} fill={C.ink} textAnchor={anchor} opacity={ease(f, at0, 8)} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">{text}</text>
  );
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <defs>
        <clipPath id={id}><rect x={x0} y={y0} width={w} height={h} /></clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {under?.(P, s)}
        {tri && <polygon points={pts} fill="rgba(12,194,129,0.08)" />}
        {dots}
        <line x1={P(-0.5, 0)[0]} y1={o[1]} x2={P(cfg.nx + 0.6, 0)[0]} y2={o[1]} stroke="#555" strokeWidth={3} />
        <line x1={o[0]} y1={P(0, -0.5)[1]} x2={o[0]} y2={P(0, cfg.ny + 0.6)[1]} stroke="#555" strokeWidth={3} />
        {tri && (
          <>
            <polyline points={`${B.join(',')} ${o.join(',')} ${A.join(',')}`} fill="none" stroke="#333" strokeWidth={4} strokeLinejoin="round" />
            <line x1={B[0]} y1={B[1]} x2={sl[0]} y2={sl[1]} stroke={VIO} strokeWidth={slantW} strokeLinecap="round" />
          </>
        )}
        {over?.(P, s)}
        {labels && (
          <>
            {lbl('0', o[0] - 16, o[1] + 16, 'end', labelAt[0])}
            {lbl(String(cfg.a), A[0] + 14, A[1] + 16, 'start', labelAt[1])}
            {lbl(String(cfg.b), B[0] - 18, B[1] + 16, 'end', labelAt[2])}
          </>
        )}
      </g>
    </svg>
  );
};

/** Halo text on the figure (SVG). */
const Tg: React.FC<{ f: number; x: number; y: number; start: number; end?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; size?: number; children: React.ReactNode }> = ({
  f, x, y, start, end = INF, color = C.ink, anchor = 'start', size = 48, children,
}) => {
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke">{children}</text>
  );
};

const Ring: React.FC<{ f: number; p: [number, number]; start: number; color: string; r0?: number; dur?: number }> = ({ f, p, start, color, r0 = 12, dur = 28 }) => {
  if (f < start || f > start + dur) return null;
  const t = (f - start) / dur;
  return <circle cx={p[0]} cy={p[1]} r={r0 + 26 * t} fill="none" stroke={color} strokeWidth={6} opacity={1 - t} />;
};

const Cross: React.FC<{ f: number; p: [number, number]; start: number; color?: string }> = ({ f, p, start, color = RED }) => {
  if (f < start) return null;
  const k = ease(f, start, 8) * 15;
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round">
      <line x1={p[0] - k} y1={p[1] - k} x2={p[0] + k} y2={p[1] + k} />
      <line x1={p[0] - k} y1={p[1] + k} x2={p[0] + k} y2={p[1] - k} />
    </g>
  );
};
const Tick: React.FC<{ f: number; p: [number, number]; start: number; color?: string }> = ({ f, p, start, color = OK }) => {
  if (f < start) return null;
  const k = ease(f, start, 8);
  return <polyline points={`${p[0] - 14 * k},${p[1]} ${p[0] - 3 * k},${p[1] + 12 * k} ${p[0] + 16 * k},${p[1] - 14 * k}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />;
};

const inside = (x: number, y: number) => x >= 1 && y >= 1 && 21 * x + 20 * y < 420;
const SOLID_G = 'rgba(33,196,93,0.6)';

// ---------- question card and choices ----------
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', whiteSpace: 'nowrap', color: p > 0.5 ? '#0a7a53' : C.ink }}>{children}</span>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; c1?: number; c2?: number; c3?: number; si?: number }> = ({ x = 900, y = 140, w, sz = 48, c1 = INF, c2 = INF, c3 = INF, si = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      A right triangle has corners at <Hl on={c1}>(0, 0)</Hl>, <Hl on={c2}>(20, 0)</Hl> and <Hl on={c3}>(0, 21)</Hl>. How many points with whole-number coordinates are <Hl on={si}>strictly inside</Hl> the triangle?
    </div>
  );
};
const CHOICES = ['180', '190', '200', '209', '210'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * Math.min(1.12, gp)})` }}>
            {'ABCDE'[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig slant={ease(f, 0, 14)} />
      <Chip x={1380} y={300} center start={wd(scene, 0, 'drew')} color={VIO} size={72}>Dmitri's triangle</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = wd(scene, 1, 'zero');
  const c2 = wd(scene, 1, 'twenty');
  const c3 = wd(scene, 1, 'twenty-one');
  const pulses = [wd(scene, 3, 'hundred', 0), wd(scene, 3, 'hundred', 1), wd(scene, 3, 'hundred', 2), wd(scene, 3, 'hundred', 3), wd(scene, 3, 'hundred', 4)];
  const corner = (P: PF) => (
    <>
      <Ring f={f} p={P(0, 0)} start={c1} color={VIO} />
      <Ring f={f} p={P(20, 0)} start={c2} color={VIO} />
      <Ring f={f} p={P(0, 21)} start={c3} color={VIO} />
    </>
  );
  return (
    <>
      <Fig over={corner} />
      <QCard w={980} c1={c1} c2={c2} c3={c3} si={wd(scene, 2, 'strictly')} />
      <ChoiceRow x={900} y={560} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dotAt = wd(scene, 0, 'like');
  const legs = wd(scene, 0, 'legs');
  const tickAt = wd(scene, 1, 'means');
  const ov = (P: PF, s: number) => {
    const pa = P(3, 5);
    const a = ease(f, legs, 30);
    const o = P(0, 0);
    const A = P(20, 0);
    const B = P(0, 21);
    return (
      <>
        {f >= legs && (
          <g stroke={GRN} strokeWidth={10} strokeLinecap="round" opacity={0.55}>
            <line x1={o[0]} y1={o[1]} x2={o[0] + (A[0] - o[0]) * a} y2={o[1]} />
            <line x1={o[0]} y1={o[1]} x2={o[0]} y2={o[1] + (B[1] - o[1]) * a} />
          </g>
        )}
        {f >= dotAt && <circle cx={pa[0]} cy={pa[1]} r={10 * s * Math.min(1.2, pop(f, dotAt))} fill={OK} />}
        <Tg f={f} x={pa[0] + 16} y={pa[1] - 18} start={wd(scene, 0, 'three')} color="#128a3d">(3, 5)</Tg>
        <Tick f={f} p={[pa[0] - 34, pa[1] - 6]} start={tickAt} />
        <Cross f={f} p={P(0, 7)} start={wd(scene, 1, 'sitting')} />
        <Cross f={f} p={P(5, 0)} start={wd(scene, 1, 'any')} />
        <Cross f={f} p={P(0, 0)} start={wd(scene, 1, 'three')} />
      </>
    );
  };
  return (
    <>
      <Fig over={ov} />
      <QCard w={980} />
      <ChoiceRow x={900} y={560} />
      <Chip x={900} y={660} soft color={VIO} size={52} start={wd(scene, 1, 'three')}>the 3 sides</Chip>
      <Chip x={900} y={750} color={RED} size={52} start={wd(scene, 1, "doesn't")}>on a side: doesn't count</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig cfg={SMALL} />
    <QCard x={560} y={150} w={860} />
    <ChoiceRow x={560} y={600} />
    <Countdown scene={scene} seconds={5} x={1665} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: the dot sandwich ----------
const rowDot = (k: number) => [k, 21 - k] as const; // upper row x + y = 21
const SolSlant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const z = ease(f, L2 - 12, 30) + ease(f, wd(scene, 3, 'extra'), 30);
  const run = Math.max(0, Math.min(1, (f - wd(scene, 0, 'starts')) / (wd(scene, 0, 'twenty') - wd(scene, 0, 'starts'))));
  const rowOn = (k: number) => f >= wd(scene, 2, 'dots') + 6 + k * 5;
  const red = f >= wd(scene, 3, 'under');
  const dotf = (x: number, y: number): DS | undefined => {
    if (x >= 1 && x <= 19 && x + y === 21 && rowOn(x)) return red ? { fill: RED, r: 1.1 } : { fill: 'rgba(255,106,26,0.45)', stroke: ORG, sw: 3, r: 6 };
    return undefined;
  };
  const ov = (P: PF, s: number) => {
    const m = P(20 * run, 21 - 21 * run);
    const p10 = P(0, 21);
    const p11 = P(1, 21);
    const p12 = P(1, 21 - 1.05);
    return (
      <>
        {f > wd(scene, 0, 'starts') && f < L2 - 8 && <circle cx={m[0]} cy={m[1]} r={11} fill={VIO} stroke="#fff" strokeWidth={3} />}
        {f >= wd(scene, 1, 'step') && (
          <>
            <line x1={p10[0]} y1={p10[1]} x2={p10[0] + (p11[0] - p10[0]) * ease(f, wd(scene, 1, 'step'), 14)} y2={p11[1]} stroke={AMB} strokeWidth={7} />
            <line x1={p11[0]} y1={p11[1]} x2={p11[0]} y2={p11[1] + (p12[1] - p11[1]) * ease(f, wd(scene, 1, 'drops'), 14)} stroke={AMB} strokeWidth={7} />
          </>
        )}
        <Tg f={f} x={P(0.4, 21)[0] - 40} y={P(0, 21)[1] - 18} start={wd(scene, 1, 'right')} end={L3} color="#b87400" size={48}>1 across</Tg>
        {rowOn(1) && f < L4 && <Tg f={f} x={P(1, 20)[0] + 18} y={P(1, 20)[1] - 16} start={wd(scene, 2, 'one')} end={L4} color="#b3430b">(1, 20)</Tg>}
        {f < L4 && <Tg f={f} x={P(2, 19)[0] + 18} y={P(2, 19)[1] - 16} start={wd(scene, 2, 'two')} end={L4} color="#b3430b">(2, 19)</Tg>}
        {[1, 2].map((k) => {
          const d = P(k, 21 - k);
          const sl = P(k, 21 - 1.05 * k);
          return (
            <g key={k}>
              {red && <line x1={d[0]} y1={d[1]} x2={sl[0]} y2={sl[1] + 1} stroke={RED} strokeWidth={3} />}
              <Tg f={f} x={d[0] + 16} y={d[1] - 14 + (k === 2 ? 0 : 0)} start={wd(scene, 3, 'under') + k * 8} color={RED} size={48}>outside</Tg>
            </g>
          );
        })}
        {s > 0 && null}
      </>
    );
  };
  const { P } = mapper(MAIN, z);
  const sx = P(1, 20.5)[0];
  void sx;
  return (
    <>
      <Fig z={z} dot={dotf} over={ov} />
      {/* L1 */}
      <Chip x={920} y={290} soft color={VIO} size={52} start={wd(scene, 0, 'twenty-one')} end={L2}>starts at height 21</Chip>
      <Chip x={920} y={390} soft color={VIO} size={52} start={wd(scene, 0, 'twenty')} end={L2}>lands at x = 20</Chip>
      {/* L2 */}
      <Label x={P(1, 21)[0] + 40} y={P(1, 20.4)[1] - 52} center={false} size={48} color="#b87400" start={wd(scene, 1, 'drops')} end={L3}><Tex tex={T`\text{drops } \dfrac{21}{20}`} size={52} color="#b87400" /></Label>
      <EqSplit x={920} y={290} end={L3} parts={[[T`\dfrac{21}{20} =`, wd(scene, 1, "that's")], [T`1`, wd(scene, 1, 'one', 0)], [T`+ \dfrac{1}{20}`, wd(scene, 1, 'plus')]]} />
      {/* L3 */}
      <Label x={920} y={430} center={false} size={52} color="#b3430b" start={wd(scene, 2, 'diagonal')} end={L4}>the row x + y = 21</Label>
      {/* L4 */}
      <Eq x={920} y={230} start={wd(scene, 3, 'extra')} tex={T`\text{at } x=1:\ 20 - \dfrac{1}{20}`} size={60} />
      <Eq x={920} y={430} start={wd(scene, 3, 'slips')} tex={T`\text{at } x=2:\ 19 - \dfrac{2}{20}`} size={60} />
      <Label x={920} y={600} center={false} size={52} color={RED} start={wd(scene, 3, 'under')}>just above the side = outside</Label>
    </>
  );
};

const SolSandwich: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const z = 2 - ease(f, 0, 24) - ease(f, 168, 24) + ease(f, L2 - 4, 26) - ease(f, L4 + 120, 26);
  const lowOn = (k: number) => f >= wd(scene, 0, 'one') + 4 + k * 6;
  const pulse = f >= wd(scene, 3, 'inside') ? 1 + 0.35 * Math.sin(Math.PI * Math.min(1, (f - wd(scene, 3, 'inside')) / 24)) : 1;
  const dotf = (x: number, y: number): DS | undefined => {
    if (x >= 1 && x <= 19 && x + y === 21) return { fill: 'rgba(239,67,67,0.35)', stroke: RED, sw: 3, r: 1.4 + 4.6 * ease(f, 0, 24) };
    if (x >= 1 && x <= 19 && x + y === 20 && lowOn(x)) return { fill: 'rgba(33,196,93,0.55)', stroke: OK, sw: 3, r: 6 * pulse };
    return undefined;
  };
  const drop = ease(f, wd(scene, 1, 'slip'), 30);
  const fade = 1 - ease(f, wd(scene, 1, 'lower') + 40, 14);
  const ov = (P: PF, s: number) => {
    const a = P(0, 21 - drop);
    const b = P(20, 0 - drop);
    const c = P(3, 21 - 1.05 * 3);
    const d = P(3, 21 - 1.05 * 3 - drop);
    const bandA0 = P(1, 20);
    const bandA1 = P(19, 2);
    const bandB0 = P(1, 19);
    const bandB1 = P(19, 1);
    const bp = ease(f, wd(scene, 3, 'squeezes'), 30);
    const bq = ease(f, wd(scene, 3, 'between'), 30);
    return (
      <>
        {f >= wd(scene, 1, 'slip') && f < L3 && (
          <g opacity={fade}>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={5} strokeDasharray="14 12" />
            <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={AMB} strokeWidth={7} />
            <polygon points={`${d[0]},${d[1] + 6} ${d[0] - 11},${d[1] - 12} ${d[0] + 11},${d[1] - 12}`} fill={AMB} />
          </g>
        )}
        {f >= L4 + 20 && (
          <>
            <line x1={bandA0[0]} y1={bandA0[1]} x2={bandA0[0] + (bandA1[0] - bandA0[0]) * bp} y2={bandA0[1] + (bandA1[1] - bandA0[1]) * bp} stroke={RED} strokeWidth={22 * Math.min(1, s)} strokeOpacity={0.3} strokeLinecap="round" />
            <line x1={bandB0[0]} y1={bandB0[1]} x2={bandB0[0] + (bandB1[0] - bandB0[0]) * bq} y2={bandB0[1] + (bandB1[1] - bandB0[1]) * bq} stroke={OK} strokeWidth={22 * Math.min(1, s)} strokeOpacity={0.3} strokeLinecap="round" />
          </>
        )}
        {f < 165 && <Tg f={f} x={P(1, 19)[0] + 16} y={P(1, 19)[1] + 46} start={wd(scene, 0, 'one')} color="#128a3d">(1, 19)</Tg>}
        {f < 165 && <Tg f={f} x={P(2, 18)[0] + 16} y={P(2, 18)[1] + 46} start={wd(scene, 0, 'two')} color="#128a3d">(2, 18)</Tg>}
        {f < L2 && <Tg f={f} x={P(19, 1)[0] - 20} y={P(19, 1)[1] - 22} start={wd(scene, 0, 'nineteen', 1)} anchor="end" color="#128a3d">(19, 1)</Tg>}
        {(f >= wd(scene, 0, 'one') + 4) && f < L2 - 8 && null}
      </>
    );
  };
  return (
    <>
      <Fig z={Math.max(0, Math.min(2, z))} dot={dotf} over={ov} />
      <Label x={920} y={300} center={false} size={52} color="#128a3d" start={wd(scene, 0, 'row')} end={L2}>the row x + y = 20</Label>
      <Chip x={920} y={300} color={AMB} size={52} start={wd(scene, 1, 'one', 0)} end={L3}>1 whole step</Chip>
      <EqSplit x={920} y={250} end={L4} parts={[[T`\dfrac{1}{20} + \dfrac{1}{20} + \cdots`, wd(scene, 2, 'extra')]]} />
      <EqSplit x={920} y={420} end={L4} parts={[[T`\text{after } 19 \text{ steps: } \dfrac{19}{20}`, wd(scene, 2, 'nineteen', 1)], [T`< 1`, wd(scene, 2, 'twentieths') + 8]]} />
      <Chip x={920} y={300} center={false} soft color={VIO} size={56} start={wd(scene, 3, 'squeezes')}>the dot sandwich</Chip>
      <Chip x={920} y={400} color={RED} soft size={52} start={wd(scene, 3, 'two')}>upper row: outside</Chip>
      <Chip x={920} y={500} color={OK} size={52} start={wd(scene, 3, 'inside')}>lower row: inside ✓</Chip>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = 1 - ease(f, 0, 26);
  const col = (x: number) => (x === 1 ? wd(scene, 0, 'nineteen') : x === 2 ? wd(scene, 0, 'eighteen') : x === 19 ? wd(scene, 0, 'one') : 150 + (x - 3));
  const p1 = wd(scene, 1, 'nineteen');
  const p2 = wd(scene, 1, 'eighteen');
  const mid = wd(scene, 1, 'ten');
  const dotf = (x: number, y: number): DS | undefined => {
    if (!inside(x, y)) return undefined;
    if (x === 10 && f >= mid) return { fill: OK, stroke: '#0a7a3a', sw: 4, r: 7 };
    if ((x === 1 || x === 19) && f >= p1) return { fill: VIO, stroke: '#fff', sw: 2, r: 6.5 };
    if ((x === 2 || x === 18) && f >= p2) return { fill: AMB, stroke: '#fff', sw: 2, r: 6.5 };
    if (f >= col(x)) return { fill: SOLID_G, r: 6 };
    return undefined;
  };
  const end = lineEnd(scene, 3);
  const ov = (P: PF) => (
    <>
      <Tg f={f} x={P(1.1, 20.6)[0]} y={P(1.1, 20.6)[1]} start={wd(scene, 0, 'nineteen')} anchor="start" color="#128a3d">19</Tg>
      <Tg f={f} x={P(3.3, 20.6)[0]} y={P(3.3, 20.6)[1]} start={wd(scene, 0, 'eighteen')} color="#128a3d">18</Tg>
      <Tg f={f} x={P(19, 3.1)[0]} y={P(19, 3.1)[1]} start={wd(scene, 0, 'one')} anchor="middle" color="#128a3d">1</Tg>
      <Tg f={f} x={P(18, 4.1)[0]} y={P(18, 4.1)[1]} start={wd(scene, 1, 'two')} anchor="end" color="#b87400">2</Tg>
      <Tg f={f} x={P(10, 11.9)[0]} y={P(10, 11.9)[1]} start={mid} anchor="middle" color="#0a7a3a">10</Tg>
    </>
  );
  return (
    <>
      <Fig z={z} dot={dotf} over={ov} />
      <EqSplit x={920} y={180} end={INF} parts={[[T`19 + 1 =`, p1], [T`20`, wd(scene, 1, 'one') + 8]]} />
      <EqSplit x={920} y={280} parts={[[T`18 + 2 =`, p2], [T`20`, wd(scene, 1, 'two') + 8]]} />
      <EqSplit x={920} y={400} size={72} parts={[[T`9 \times 20`, wd(scene, 1, 'nine')], [T`+ 10`, wd(scene, 1, 'plus', 1)]]} />
      <Eq x={1380} y={400} start={wd(scene, 2, 'is')} end={at(scene, 3)} tex={T`= \,?`} size={72} />
      <Eq x={1380} y={400} start={at(scene, 3)} tex={T`= 190`} size={72} color={OK} />
      <ChoiceRow x={900} y={620} start={at(scene, 2)} greenAt={end} />
      <Confetti x={1650} y={240} start={end} seed={5} />
      <Badge x={1650} y={240} value="190" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: spin it into a rectangle ----------
const MC: [number, number] = [10, 10.5];
const rot = (x: number, y: number, deg: number): [number, number] => {
  const r = (deg * Math.PI) / 180;
  const dx = x - MC[0];
  const dy = y - MC[1];
  return [MC[0] + dx * Math.cos(r) - dy * Math.sin(r), MC[1] + dx * Math.sin(r) + dy * Math.cos(r)];
};
const TRI: [number, number][] = [[0, 0], [20, 0], [0, 21]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const spin1 = ease(f, wd(scene, 0, 'halfway'), 40);
  const replay = f >= L(6);
  const spin2 = ease(f, wd(scene, 6, 'spin'), 40);
  const theta = replay ? 180 * spin2 : 180 * spin1;
  const copyOn = f >= wd(scene, 0, 'halfway') && (f < L(6) - 10 || f >= L(6) + 4);
  const rectOn = f >= wd(scene, 1, 'twenty');
  const colT = (x: number) => wd(scene, 2, 'runs') + (x - 1) * 2;
  const dotf = (x: number, y: number): DS | undefined => {
    if (x >= 1 && x <= 19 && y >= 1 && y <= 20 && f >= colT(x) && f < L(6)) return { fill: 'rgba(123,97,255,0.45)', r: 6 };
    return undefined;
  };
  const e4 = wd(scene, 4, 'never');
  const rp = Math.max(0, Math.min(1, (f - e4) / (wd(scene, 4, 'corner') - e4)));
  const glow = f >= L(3) && f < L(6);
  const ov = (P: PF) => {
    const c = P(MC[0], MC[1]);
    const poly = TRI.map(([x, y]) => P(...rot(x, y, theta)).join(',')).join(' ');
    const rr = [[0, 0], [20, 0], [20, 21], [0, 21]].map(([x, y]) => P(x, y).join(',')).join(' ');
    const A = P(0, 21);
    const Bq = P(20, 0);
    const rd = P(20 * rp, 21 - 21 * rp);
    const sdot = (x: number, y: number, tt: number) => {
      const q = P(...rot(x, y, tt));
      return q;
    };
    const s1 = sdot(3, 5, theta);
    const s2 = sdot(6, 8, theta);
    return (
      <>
        {copyOn && <polygon points={poly} fill="rgba(123,97,255,0.16)" stroke="#a594ff" strokeWidth={4} />}
        {rectOn && f < L(6) && <polygon points={rr} fill="none" stroke={AMB} strokeWidth={5} opacity={ease(f, wd(scene, 1, 'twenty'), 12)} />}
        {glow && <line x1={A[0]} y1={A[1]} x2={Bq[0]} y2={Bq[1]} stroke={VIO} strokeWidth={14} opacity={0.25 + 0.15 * Math.sin(f / 5)} />}
        {f >= wd(scene, 0, 'spin') && <circle cx={c[0]} cy={c[1]} r={11 * pop(f, wd(scene, 0, 'spin'))} fill={VIO} stroke="#fff" strokeWidth={3} />}
        {f >= L(4) + 20 && f < L(6) && <circle cx={rd[0]} cy={rd[1]} r={11} fill={ORG} stroke="#fff" strokeWidth={3} />}
        {f >= L(6) && f < L(8) && (
          <>
            <circle cx={s1[0]} cy={s1[1]} r={11} fill={ORG} stroke="#fff" strokeWidth={3} />
            <circle cx={s2[0]} cy={s2[1]} r={11} fill={ORG} stroke="#fff" strokeWidth={3} />
          </>
        )}
        {rectOn && f < L(6) && <Tg f={f} x={P(10, 21)[0]} y={P(10, 21)[1] + 56} start={wd(scene, 1, 'twenty')} anchor="middle" color="#b87400">20</Tg>}
        {rectOn && f < L(6) && <Tg f={f} x={P(20, 10.5)[0] + 20} y={P(20, 10.5)[1] + 16} start={wd(scene, 1, 'twenty-one')} color="#b87400">21</Tg>}
        <Tg f={f} x={P(4.5, 3)[0]} y={P(4.5, 3)[1]} start={wd(scene, 6, 'exactly') - 20} end={L(7)} anchor="start" color="#0a7a3a" size={48}>same count</Tg>
        <Tg f={f} x={P(10.2, 18)[0]} y={P(10.2, 18)[1]} start={wd(scene, 6, 'exactly') - 20} end={L(7)} anchor="start" color="#5a43d6" size={48}>same count</Tg>
      </>
    );
  };
  const rowsEnd = L(7);
  const end8 = lineEnd(scene, 8 - 0);
  void end8;
  const endAns = lineEnd(scene, 8);
  return (
    <>
      <Fig dot={dotf} over={ov} />
      <Eq x={920} y={170} start={wd(scene, 2, 'x')} end={rowsEnd} tex={T`x:\ 1 \text{ to } 19`} size={58} />
      <Eq x={920} y={260} start={wd(scene, 2, 'y')} end={rowsEnd} tex={T`y:\ 1 \text{ to } 20`} size={58} />
      <EqSplit x={920} y={360} end={rowsEnd} size={64} parts={[[T`19 \times 20 =`, wd(scene, 2, "that's")], [T`380`, wd(scene, 2, 'hundred')]]} />
      <Label x={920} y={480} center={false} size={52} start={wd(scene, 3, 'twenty')} end={rowsEnd}>20 and 21 share no factor &gt; 1</Label>
      <Eq x={920} y={580} start={wd(scene, 5, 'one')} end={rowsEnd} tex={T`\text{misses by} \ge \dfrac{1}{20}`} size={60} />
      <EqSplit x={920} y={300} size={72} parts={[[T`380`, wd(scene, 7, 'hundred')], [T`\div 2`, wd(scene, 7, 'two')], [T`= 190`, at(scene, 8)]]} lastColor={OK} />
      <ChoiceRow x={900} y={700} start={at(scene, 8)} greenAt={endAns} />
      <Win from={endAns} to={at(scene, 9)}>
        <Confetti x={1650} y={260} start={endAns} seed={7} />
        <Badge x={1650} y={260} value="190" start={endAns} />
      </Win>
      <Chime start={endAns} />
      <Card x={900} y={150} w={960} h={510} start={at(scene, 9)} color={VIO} />
      <Label x={1380} y={175} start={at(scene, 9) + 8} size={56} weight={900}>When to use it</Label>
      <Label x={1380} y={265} start={at(scene, 9) + 8} size={52} weight={800} color={VIO}>big legs:</Label>
      <Chip x={960} y={360} soft color={GRN} size={52} start={wd(scene, 9, 'multiply')}>one multiply</Chip>
      <Chip x={960} y={460} soft color={GRN} size={52} start={wd(scene, 9, 'check')}>one check</Chip>
      <Chip x={960} y={560} soft color={GRN} size={52} start={wd(scene, 9, 'halving')}>one halving</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  const upper = f >= wd(scene, 3, 'dots') && f < L(4);
  const dotf = (x: number, y: number): DS | undefined => (upper && x >= 1 && x <= 19 && x + y === 21 ? { fill: 'rgba(239,67,67,0.6)', stroke: RED, sw: 2, r: 6 } : undefined);
  const miniOn = f >= L(2) && f < L(4);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('E  210', wd(scene, 0, 'hundred'), L(2))}
      {hdr('D  209', wd(scene, 2, 'hundred'), L(4))}
      {hdr('C  200', wd(scene, 4, 'hundred'), L(6))}
      {hdr('A  180', wd(scene, 6, 'hundred'), INF)}
      {/* E */}
      <EqSplit x={150} y={310} end={L(2)} parts={[[T`\dfrac{1}{2} \times 20 \times 21 =`, wd(scene, 0, 'half')], [T`210`, wd(scene, 0, 'twenty-one') + 6]]} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= wd(scene, 1, 'measures') && f < L(2) && <rect x={170} y={470} width={90} height={90} fill="rgba(245,159,10,0.25)" stroke={AMB} strokeWidth={6} />}
        {f >= wd(scene, 1, 'dots') && f < L(2) && <circle cx={215} cy={650} r={18} fill={GREY} stroke="#888" strokeWidth={3} />}
      </svg>
      <Label x={290} y={475} center={false} size={50} color="#b87400" start={wd(scene, 1, 'measures')} end={L(2)}>unit square: area counts it</Label>
      <Label x={270} y={622} center={false} size={50} color="#555" start={wd(scene, 1, 'dots')} end={L(2)}>a dot: not counted</Label>
      {/* D */}
      <Label x={150} y={310} center={false} size={52} color="#b87400" start={wd(scene, 2, 'extra')} end={L(4)}>one extra dot per column</Label>
      <EqSplit x={150} y={500} end={L(4)} parts={[[T`190 + 19 =`, wd(scene, 3, 'nineteen', 1)], [T`209`, wd(scene, 3, 'dots') + 30]]} />
      <Label x={150} y={620} center={false} size={56} color={RED} start={wd(scene, 3, 'outside')} end={L(4)}>all 19 are outside</Label>
      {miniOn && <Fig cfg={MINI} labels={false} dot={dotf} />}
      {/* C */}
      <EqSplit x={150} y={310} end={L(6)} parts={[[T`20 \times 20 \div 2 =`, wd(scene, 4, 'twenty')], [T`200`, wd(scene, 4, 'dots') + 6]]} />
      <Strike x={140} y={347} w={640} start={wd(scene, 5, 'inside')} end={L(6)} />
      <Eq x={150} y={450} start={wd(scene, 5, 'x')} end={L(6)} tex={T`x:\ 1 \text{ to } 19`} size={60} />
      <Label x={150} y={560} center={false} size={56} color={RED} start={wd(scene, 5, 'nineteen', 1)} end={L(6)}>19 by 20, not 20 by 20</Label>
      {/* A */}
      <Chip x={150} y={310} soft color={AMB} size={52} start={wd(scene, 6, 'twenty')} end={L(7)}>20 dots on the slant?</Chip>
      <EqSplit x={150} y={310} end={INF} parts={[[T`(380 - 20) \div 2 =`, wd(scene, 7, 'minus') - 10], [T`180`, wd(scene, 7, 'halved')]]} />
      <Label x={150} y={470} center={false} size={64} weight={900} color={OK} start={wd(scene, 7, 'none')}>no dots on the slant!</Label>
    </>
  );
};

// ---------- variant ----------
const VarCorner: React.FC<{ f: number; scene: Scene }> = ({ f, scene }) => {
  void f; void scene;
  return null;
};
void VarCorner;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wd(scene, 1, 'watch');
  const ov = (P: PF) => {
    const A = P(0, 9);
    const B = P(12, 0);
    return f >= w ? <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={VIO} strokeWidth={14} opacity={0.3 + 0.2 * Math.sin((f - w) / 4)} /> : null;
  };
  return (
    <>
      <Fig cfg={VAR} labelAt={[wd(scene, 0, 'zero'), wd(scene, 0, 'twelve'), wd(scene, 0, 'nine')]} over={ov} />
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Chip x={920} y={300} soft color={VIO} size={60} start={wd(scene, 0, 'zero')}>(0, 0)</Chip>
      <Chip x={1170} y={300} soft color={VIO} size={60} start={wd(scene, 0, 'twelve')}>(12, 0)</Chip>
      <Chip x={1470} y={300} soft color={VIO} size={60} start={wd(scene, 0, 'nine')}>(0, 9)</Chip>
      <Label x={920} y={450} center={false} size={56} weight={900} start={wd(scene, 1, 'strictly')}>strictly inside?</Label>
      <Label x={920} y={540} center={false} size={52} weight={800} color={VIO} start={w}>watch the slanted side</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig cfg={VAR} />
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Chip x={920} y={260} soft color={VIO} size={56} start={0}>(0, 0)</Chip>
    <Chip x={920} y={355} soft color={VIO} size={56} start={0}>(12, 0)</Chip>
    <Chip x={920} y={450} soft color={VIO} size={56} start={0}>(0, 9)</Chip>
    <Label x={920} y={560} center={false} size={56} weight={900} start={0}>strictly inside?</Label>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const theta = 180 * ease(f, wd(scene, 0, 'spin'), 40);
  const MCv: [number, number] = [6, 4.5];
  const rotv = (x: number, y: number): [number, number] => {
    const r = (theta * Math.PI) / 180;
    const dx = x - MCv[0];
    const dy = y - MCv[1];
    return [MCv[0] + dx * Math.cos(r) - dy * Math.sin(r), MCv[1] + dx * Math.sin(r) + dy * Math.cos(r)];
  };
  const edge = (x: number, y: number) => 9 * x + 12 * y === 108;
  const removed = f >= L(3) + 10;
  const dotf = (x: number, y: number): DS | undefined => {
    if (x >= 1 && x <= 11 && y >= 1 && y <= 8 && f >= wd(scene, 0, 'inside') + (x - 1) * 3) {
      if (edge(x, y) && f >= wd(scene, 2, 'x')) return removed ? { fill: GREY, r: 6 } : { fill: 'rgba(245,159,10,0.9)', stroke: ORG, sw: 4, r: 9 };
      return { fill: 'rgba(123,97,255,0.45)', r: 7 };
    }
    return undefined;
  };
  const end = lineEnd(scene, 4);
  const ov = (P: PF) => {
    const poly = [[0, 0], [12, 0], [0, 9]].map(([x, y]) => P(...rotv(x, y)).join(',')).join(' ');
    const p0 = P(0, 9);
    const p1 = P(4, 9);
    const p2 = P(4, 6);
    return (
      <>
        {f >= wd(scene, 0, 'spin') && <polygon points={poly} fill="rgba(123,97,255,0.16)" stroke="#a594ff" strokeWidth={4} />}
        {f >= wd(scene, 1, 'drops') - 40 && f < L(2) + 120 && (
          <>
            <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={AMB} strokeWidth={7} />
            <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={AMB} strokeWidth={7} />
            <Tg f={f} x={(p0[0] + p1[0]) / 2} y={p0[1] - 16} anchor="middle" start={wd(scene, 1, 'four')} color="#b87400">4 across</Tg>
            <Tg f={f} x={p1[0] + 16} y={(p1[1] + p2[1]) / 2 + 16} start={wd(scene, 1, 'three', 1)} color="#b87400">3 down</Tg>
          </>
        )}
        <Tg f={f} x={P(4, 6)[0] + 16} y={P(4, 6)[1] - 22} start={wd(scene, 2, 'six')} color="#b3430b">(4, 6)</Tg>
        <Tg f={f} x={P(8, 3)[0] + 16} y={P(8, 3)[1] - 22} start={wd(scene, 2, 'three')} color="#b3430b">(8, 3)</Tg>
      </>
    );
  };
  return (
    <>
      <Fig cfg={VAR} dot={dotf} over={ov} />
      <EqSplit x={920} y={240} parts={[[T`11 \times 8 =`, wd(scene, 0, 'eleven')], [T`88`, wd(scene, 0, 'eighty-eight')]]} />
      <EqSplit x={920} y={350} end={L(3)} parts={[[T`12 \text{ and } 9 \text{ share a factor of }`, wd(scene, 1, 'twelve')], [T`3`, wd(scene, 1, 'three')]]} size={56} />
      <EqSplit x={920} y={460} end={L(3)} parts={[[T`\text{drops } 3 \text{ for every } 4 \text{ across}`, wd(scene, 1, 'drops')]]} size={56} />
      <Chip x={920} y={580} soft color={ORG} size={52} start={wd(scene, 2, 'two')} end={L(3)}>2 dots on the edge</Chip>
      <EqSplit x={920} y={350} parts={[[T`88 - 2 =`, wd(scene, 3, 'eighty-eight')], [T`86`, wd(scene, 3, 'eighty-six')]]} size={68} />
      <EqSplit x={920} y={460} size={68} parts={[[T`86 \div 2`, wd(scene, 3, 'half')], [T`= 43`, L(4)]]} />
      <Confetti x={1620} y={640} start={end} seed={9} />
      <Badge x={1620} y={640} value="43" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  return (
    <>
      <Label x={960} y={190} start={wd(scene, 0, 'idea')} end={L1} size={64} weight={900}>The big idea</Label>
      <Chip x={960} y={310} center start={wd(scene, 0, 'spin')} end={L1} color={VIO} size={58}>spin it into a rectangle</Chip>
      <Chip x={960} y={430} center start={wd(scene, 0, 'count')} end={L1} color={GRN} size={58}>count the inside dots</Chip>
      <Chip x={960} y={550} center start={wd(scene, 0, 'halve')} end={L1} color={AMB} size={58}>halve</Chip>
      <Label x={960} y={190} start={wd(scene, 1, 'check')} end={L2 + 400} size={64} weight={900} color={VIO}>Check the slanted side first</Label>
      <Label x={960} y={320} start={wd(scene, 1, 'legs')} end={L2 + 400} size={56} weight={800}>If the legs share a factor,</Label>
      <Chip x={960} y={450} center start={wd(scene, 1, 'take')} end={L2 + 400} color={RED} size={58}>take its dots away</Chip>
      <Chip x={960} y={570} center start={wd(scene, 1, 'before')} end={L2 + 400} color={GRN} soft size={58}>before halving</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="May the fastest counter win!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-slant': SolSlant,
  'sol1-sandwich': SolSandwich,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the triangle on the dot grid with a big "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const ox = 110, oy = 560, u = 24;
  const P = (x: number, y: number): [number, number] => [ox + x * u, oy - y * u];
  const dots: React.ReactNode[] = [];
  for (let x = 0; x <= 21; x++) for (let y = 0; y <= 22; y++) dots.push(<circle key={`${x}-${y}`} cx={P(x, y)[0]} cy={P(x, y)[1]} r={3.6} fill="#a9aebc" />);
  const o = P(0, 0), A = P(20, 0), B = P(0, 21);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="c" style={{ color: RED }}>Hide?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 620 }}>
        <svg width={660} height={690} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={`${o} ${A} ${B}`} fill="rgba(12,194,129,0.14)" />
          {dots}
          <polyline points={`${B} ${o} ${A}`} fill="none" stroke="#333" strokeWidth={7} strokeLinejoin="round" />
          <line x1={B[0]} y1={B[1]} x2={A[0]} y2={A[1]} stroke={VIO} strokeWidth={11} strokeLinecap="round" />
          <text x={A[0]} y={A[1] + 56} fontSize={60} fontWeight={900} fill={C.ink} textAnchor="middle">20</text>
          <text x={B[0] - 14} y={B[1] + 20} fontSize={60} fontWeight={900} fill={C.ink} textAnchor="end">21</text>
          <text x={P(5.2, 4.4)[0]} y={P(5.2, 4.4)[1]} fontSize={230} fontWeight={900} fill={AMB} textAnchor="middle" stroke="#fff" strokeWidth={14} paintOrder="stroke">?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void MET;
void rowDot;
