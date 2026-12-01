import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';

export const SLUG = '2026-11-30-circle-in-parabola-lens';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const RED = C.red;
const OK = C.green;
const VIO = C.violet;
const TOP = C.amber; // top curve (opens down)
const BOT = C.blue; // bottom curve (opens up)
const GREY = '#9aa3b5';
const U = 300; // px per unit for the main figure
const R3 = Math.sqrt(3) / 2;
const R2 = Math.sqrt(2) / 2;

type P2 = [number, number];
type Mk = (x: number, y: number) => P2;
/** Maths (y up) to screen, one scale on both axes so circles stay round. */
const mk = (cx: number, cy: number, u: number): Mk => (x, y) => [cx + x * u, cy - y * u];
const OX = 380, OY = 470;
const PP = mk(OX, OY, U); // after the slide, the centre O sits at (380, 470)

const op = (f: number, from: number, to: number, d = 8) => ease(f, from, 10) * (1 - ease(f, to - d, d));

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  const o = op(f, from, to);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const G: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  const o = op(f, from, to);
  if (o <= 0) return null;
  return <g opacity={o}>{children}</g>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const Eq: React.FC<{ x: number; y: number; tex: string; from: number; to?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, from, to = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  const o = op(f, from, to);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, from, 12)) * 14}px)`, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; from: number; to?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, from, to = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = pop(f, from);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, from, 6) * (1 - ease(f, to - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Text (or KaTeX node) centred on a screen point. */
const Lbl: React.FC<{ p: P2; from: number; to?: number; size?: number; color?: string; align?: 'center' | 'left'; children: React.ReactNode }> = ({ p, from, to = INF, size = 52, color = C.ink, align = 'center', children }) => {
  const f = useCurrentFrame();
  const o = op(f, from, to);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: o, lineHeight: 1 }}>
      {children}
    </div>
  );
};
const tx = (t: string, size = 52, color?: string) => <Tex tex={t} size={size} color={color} />;

const Circ: React.FC<{ c: P2; r: number; color: string; from?: number; to?: number; grow?: number; dash?: boolean; w?: number; fill?: string; fillO?: number }> = ({ c, r, color, from = 0, to = INF, grow = 0, dash = false, w = 7, fill, fillO = 0.12 }) => {
  const f = useCurrentFrame();
  const o = op(f, from, to);
  if (o <= 0) return null;
  const rr = grow ? r * ease(f, from, grow) : r;
  return (
    <g opacity={o}>
      <circle cx={c[0]} cy={c[1]} r={rr} fill={fill ?? 'none'} fillOpacity={fillO} stroke={color} strokeWidth={w} strokeDasharray={dash ? '20 14' : undefined} strokeLinecap="round" />
    </g>
  );
};
const Seg: React.FC<{ a: P2; b: P2; color: string; from?: number; to?: number; draw?: number; dash?: boolean; w?: number }> = ({ a, b, color, from = 0, to = INF, draw = 0, dash = false, w = 7 }) => {
  const f = useCurrentFrame();
  const o = op(f, from, to);
  if (o <= 0) return null;
  const p = draw ? ease(f, from, draw) : 1;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash ? '14 12' : undefined} strokeLinecap="round" opacity={o} />;
};
const Dot: React.FC<{ p: P2; color: string; r?: number; from: number; to?: number }> = ({ p, color, r = 14, from, to = INF }) => {
  const f = useCurrentFrame();
  const o = op(f, from, to);
  if (o <= 0) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1, pop(f, from))} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;
};

const pathD = (pts: P2[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L');
const arc = (P: Mk, h: number, sgn: number, n = 70): P2[] => {
  const a = Math.sqrt(h);
  return range(n + 1).map((i) => {
    const x = -a + (2 * a * i) / n;
    return P(x, sgn * (h - x * x));
  });
};

/** The lens |y| <= h - x^2: both curves, shaded. */
const LensFig: React.FC<{ P: Mk; h?: number; from?: number; to?: number; shade?: number; w?: number }> = ({ P, h = 1, from = -10, to = INF, shade = 0.16, w = 8 }) => {
  const top = arc(P, h, 1), bot = arc(P, h, -1);
  const fillD = pathD([...top, ...[...bot].reverse()]) + 'Z';
  return (
    <G from={from} to={to}>
      <path d={fillD} fill={C.primary} fillOpacity={shade} />
      <path d={pathD(top)} fill="none" stroke={TOP} strokeWidth={w} strokeLinecap="round" />
      <path d={pathD(bot)} fill="none" stroke={BOT} strokeWidth={w} strokeLinecap="round" />
    </G>
  );
};
const Axes: React.FC<{ P: Mk; x0: number; x1: number; y0: number; y1: number; from?: number; to?: number; xOnly?: boolean; yOnly?: boolean; color?: string }> = ({ P, x0, x1, y0, y1, from = -10, to = INF, xOnly, yOnly, color = '#c3c9d8' }) => (
  <G from={from} to={to}>
    {!yOnly && <line x1={P(x0, 0)[0]} y1={P(x0, 0)[1]} x2={P(x1, 0)[0]} y2={P(x1, 0)[1]} stroke={color} strokeWidth={4} />}
    {!xOnly && <line x1={P(0, y0)[0]} y1={P(0, y0)[1]} x2={P(0, y1)[0]} y2={P(0, y1)[1]} stroke={color} strokeWidth={4} />}
  </G>
);
/** Red slivers: inside the radius-1 circle, outside the lens (four of them). */
const Slivers: React.FC<{ P: Mk; from: number; to?: number }> = ({ P, from, to = INF }) => (
  <G from={from} to={to}>
    {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => {
      const curve = range(41).map((i) => { const x = i / 40; return P(sx * x, sy * (1 - x * x)); });
      const circle = range(41).map((i) => { const th = (i / 40) * (Math.PI / 2); return P(sx * Math.cos(th), sy * Math.sin(th)); });
      return <path key={`${sx}${sy}`} d={pathD([...curve, ...circle]) + 'Z'} fill={RED} fillOpacity={0.55} stroke={RED} strokeWidth={2} />;
    })}
  </G>
);
const touchPts = (P: Mk, a = R2, b = 0.5): P2[] => [P(a, b), P(-a, b), P(a, -b), P(-a, -b)];

const ThemeMain: React.FC<{ from?: number; shade?: number }> = ({ from = -10, shade }) => (
  <>
    <Axes P={PP} x0={-1.25} x1={1.4} y0={-1.2} y1={1.2} from={from} />
    <LensFig P={PP} from={from} shade={shade} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const P = mk(960, 470, U), P0 = mk(360, 470, U);
  const t = Math.round(scene.lines[0].frames * 0.42);
  return (
    <>
      <Stage>
        <Axes P={P0} x0={-0.5} x1={4.4} y0={-1.2} y1={1.2} />
        <LensFig P={P} />
        <Circ c={P(0, 0)} r={U} color={RED} dash w={9} from={t} grow={14} />
      </Stage>
      <Lbl p={[P(-1, 0)[0] - 34, 520]} from={0} size={48} color={C.muted}>1</Lbl>
      <Lbl p={[P(1, 0)[0] + 34, 520]} from={0} size={48} color={C.muted}>3</Lbl>
      <Chip x={1330} y={190} from={t + 10} color={RED} size={96}>1 ?</Chip>
    </>
  );
};

const ChoiceChip: React.FC<{ k: string; from: number; hl?: number; children: React.ReactNode }> = ({ k, from, hl, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10);
  const on = hl !== undefined && f >= hl;
  return (
    <div style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)`, display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: `4px solid ${on ? C.primary : C.line}`, borderRadius: 24, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ color: on ? C.primary : C.muted, fontSize: 38, fontWeight: 900 }}>{k}</span>
      {children}
    </div>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const P = mk(1500, 430, U);
  const L = (i: number, t = 0) => at(scene, i, t);
  const choices: [string, number][] = [
    [T`\dfrac12`, L(4, 0.05)], [T`\dfrac{\sqrt2}{2}`, L(4, 0.38)], [T`\dfrac{\sqrt3}{2}`, L(4, 0.68)], ['1', L(5, 0.05)], [T`\dfrac{\sqrt5}{2}`, L(5, 0.5)],
  ];
  return (
    <>
      <Stage>
        <LensFig P={P} shade={0.04} />
        <G from={L(2, 0.5)}><path d={pathD([...arc(P, 1, 1), ...[...arc(P, 1, -1)].reverse()]) + 'Z'} fill={C.primary} fillOpacity={0.2} /></G>
        <rect x={60} y={140} width={1080} height={470} rx={32} fill="#fff" stroke={C.line} strokeWidth={3} />
      </Stage>
      <Eq x={110} y={170} tex={T`y = x^2 - 4x + 3`} from={8} size={72} color={BOT} />
      <Eq x={110} y={300} tex={T`y = -x^2 + 4x - 3`} from={20} size={72} color={TOP} />
      <Win from={4}>
        <div style={{ position: 'absolute', left: 110, top: 450, width: 980, fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>
          What is the radius of the largest circle that fits inside this region?
        </div>
      </Win>
      <div style={{ position: 'absolute', left: 60, top: 650, display: 'flex', gap: 16 }}>
        {choices.map(([t, st], i) => (
          <ChoiceChip key={i} k={'ABCDE'[i]} from={6 + i * 2} hl={st}>{tx(t, 52, C.ink)}</ChoiceChip>
        ))}
      </div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const P = mk(800, 440, U);
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <LensFig P={P} shade={0.3} />
        <Circ c={P(0, 0)} r={130} color={VIO} w={8} fill={VIO} fillO={0.1} from={L(1, 0.35)} grow={40} />
      </Stage>
      <Lbl p={[90, 640]} from={L(0, 0.25)} size={52} color={BOT} align="left">bottom: opens up</Lbl>
      <Lbl p={[90, 250]} from={L(0, 0.55)} size={52} color={TOP} align="left">top: opens down</Lbl>
      <Chip x={1260} y={405} from={L(1, 0.6)} color={VIO} size={52}>largest radius = ?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const P = mk(480, 440, U);
  return (
    <>
      <Stage>
        <LensFig P={P} shade={0.2} />
      </Stage>
      <Lbl p={[1450, 190]} from={4} size={54} color={C.ink}>Largest circle inside: radius = ?</Lbl>
      <Countdown scene={scene} seconds={5} x={1450} y={600} tick={TICK} />
    </>
  );
};

// ---------- sol1-setup ----------
const SolSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const s = ease(f, L(3, 0.12), Math.round(scene.lines[3].frames * 0.6));
  const cx = 980 - 600 * s;
  const P = mk(cx, OY, U);
  const Pold = mk(cx - 600, OY, U);
  const newAx = ease(f, L(3, 0.75), 20);
  const twinC: P2 = PP(0.25, 0.1), twinM: P2 = PP(-0.25, 0.1);
  const mv = ease(f, L(7, 0.45), 40);
  const midC = PP(0, 0.1 * (1 - mv));
  return (
    <>
      <Stage>
        <line x1={30} y1={OY} x2={1290} y2={OY} stroke="#c3c9d8" strokeWidth={4} />
        <line x1={Pold(0, 1.2)[0]} y1={Pold(0, 1.2)[1]} x2={Pold(0, -1.2)[0]} y2={Pold(0, -1.2)[1]} stroke="#c3c9d8" strokeWidth={4} opacity={1 - newAx} />
        <line x1={P(0, 1.2)[0]} y1={P(0, 1.2)[1]} x2={P(0, -1.2)[0]} y2={P(0, -1.2)[1]} stroke="#c3c9d8" strokeWidth={4} opacity={newAx} />
        <LensFig P={P} />
        <Dot p={P(0, 1)} color={VIO} r={16} from={L(2, 0.35)} />
        <Dot p={P(0, -1)} color={VIO} r={16} from={L(2, 0.7)} />
        {/* mirror lines */}
        <Seg a={PP(0, 1.2)} b={PP(0, -1.2)} color={VIO} dash from={L(5, 0.5)} w={6} />
        <Seg a={PP(-1.25, 0)} b={PP(1.4, 0)} color={VIO} dash from={L(5, 0.7)} w={6} />
        <Circ c={twinC} r={120} color={BOT} w={7} fill={BOT} fillO={0.1} from={L(6, 0.15)} to={L(7, 0.5)} />
        <Circ c={twinM} r={120} color={TOP} w={7} fill={TOP} fillO={0.1} from={L(6, 0.5)} to={L(7, 0.5)} />
        <Circ c={midC} r={120} color={OK} w={8} fill={OK} fillO={0.12} from={L(7, 0.1)} />
        <Dot p={PP(0, 0)} color={C.ink} r={13} from={L(7, 0.7)} />
      </Stage>
      {/* rows, before the slide */}
      <Eq x={1350} y={190} tex={T`x^2 - 4x + 3`} from={L(0, 0.3)} to={L(3, 0.05)} size={56} />
      <Eq x={1350} y={310} tex={T`x^2 - 4x + 4 - 1`} from={L(1, 0.08)} to={L(3, 0.05)} size={56} />
      <Eq x={1350} y={430} tex={T`(x - 2)^2 - 1`} from={L(1, 0.6)} to={L(3, 0.05)} size={56} color={BOT} />
      <Lbl p={[cx, OY - 345]} from={L(2, 0.35)} to={L(3, 0.1)} size={48} color={VIO}>(2, 1)</Lbl>
      <Lbl p={[cx, OY + 345]} from={L(2, 0.7)} to={L(3, 0.1)} size={48} color={VIO}>(2, −1)</Lbl>
      <Lbl p={[cx - 334, OY + 50]} from={0} to={L(3, 0.4)} size={46} color={C.muted}>1</Lbl>
      <Lbl p={[cx + 334, OY + 50]} from={0} to={L(3, 0.4)} size={46} color={C.muted}>3</Lbl>
      <Chip x={1010} y={120} from={L(3, 0.05)} to={L(4)} color={VIO} soft size={52}>slide 2 units left ←</Chip>
      <Lbl p={[PP(-1, 0)[0] - 36, OY + 50]} from={L(4, 0.55)} size={46} color={C.muted}>−1</Lbl>
      <Lbl p={[PP(1, 0)[0] + 36, OY + 50]} from={L(4, 0.7)} size={46} color={C.muted}>1</Lbl>
      <Eq x={800} y={190} tex={T`\text{top: } y = 1 - x^2`} from={L(4, 0.1)} size={64} color={TOP} />
      <Chip x={800} y={330} from={L(5, 0.15)} color={VIO} soft size={52}>left ↔ right</Chip>
      <Chip x={800} y={440} from={L(5, 0.45)} color={VIO} soft size={52}>top ↔ bottom</Chip>
      <Chip x={800} y={590} from={L(6, 0.35)} color={BOT} size={52}>a circle + its mirror twin</Chip>
      <Lbl p={[OX + 24, OY + 34]} from={L(7, 0.75)} size={46} color={C.ink} align="left">centre</Lbl>
      <Chip x={800} y={700} from={L(7, 0.3)} color={OK} size={52}>halfway between twins fits too</Chip>
    </>
  );
};

// ---------- sol1-poke ----------
const SolPoke: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const c35 = PP(0.6, 0), ct = PP(0.6, 0.8), cv = PP(0.6, 0.64);
  return (
    <>
      <Stage>
        <ThemeMain />
        <Circ c={PP(0, 0)} r={U} color={RED} dash w={8} from={L(0, 0.25)} grow={16} />
        <Seg a={PP(0, 0)} b={PP(0, 1)} color={RED} from={L(0, 0.5)} draw={16} />
        <Seg a={PP(0, 0)} b={c35} color={C.ink} from={L(1, 0.25)} draw={10} />
        <Seg a={c35} b={ct} color={C.ink} dash from={L(1, 0.35)} draw={10} />
        <Seg a={PP(0, 0)} b={ct} color={C.ink} from={L(1, 0.45)} draw={10} />
        <Dot p={ct} color={RED} from={L(1, 0.7)} />
        <Dot p={cv} color={TOP} from={L(2, 0.35)} />
        <Seg a={ct} b={cv} color={RED} w={10} from={L(2, 0.55)} />
        <Slivers P={PP} from={L(3, 0.1)} />
      </Stage>
      <Lbl p={[OX - 40, OY - 150]} from={L(0, 0.7)} size={64} color={RED}>1</Lbl>
      <Lbl p={[OX + 90, OY + 80]} from={L(1, 0.55)} size={50}>{tx(T`\dfrac35`, 50)}</Lbl>
      <Lbl p={[OX + 138, OY - 70]} from={L(1, 0.6)} size={50}>{tx(T`\dfrac45`, 50)}</Lbl>
      <Lbl p={[OX + 50, OY - 150]} from={L(1, 0.65)} size={56}>1</Lbl>
      <Chip x={800} y={120} from={L(0, 0.25)} color={RED} size={56}>radius 1?</Chip>
      <Chip x={800} y={215} from={L(1, 0.3)} color={C.ink} soft size={52}>3-4-5 triangle</Chip>
      <Eq x={800} y={335} tex={T`\text{circle: } \dfrac45 = \dfrac{20}{25}`} from={L(1, 0.8)} size={56} color={C.ink} />
      <Eq x={800} y={475} tex={T`\text{curve: } 1 - \dfrac{9}{25} = \dfrac{16}{25}`} from={L(2, 0.35)} size={60} />
      <Eq x={800} y={615} tex={T`\dfrac{16}{25} < \dfrac{20}{25}`} from={L(2, 0.65)} size={60} color={RED} />
      <Chip x={800} y={800} from={L(3, 0.35)} color={RED} size={52}>nearest point ≠ peak</Chip>
    </>
  );
};

// ---------- sol1-table ----------
const ROWS: { tex: string; ys: number }[] = [
  { tex: T`y = 0:\;\; 1 = \dfrac{16}{16}`, ys: 0 },
  { tex: T`y = \dfrac14:\;\; \dfrac34 + \dfrac1{16} = \dfrac{13}{16}`, ys: 0.25 },
  { tex: T`y = \dfrac12:\;\; \dfrac12 + \dfrac14 = \dfrac{12}{16}`, ys: 0.5 },
  { tex: T`y = \dfrac34:\;\; \dfrac{13}{16}`, ys: 0.75 },
  { tex: T`y = 1:\;\; \dfrac{16}{16}`, ys: 1 },
];
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // P steps dot to dot
  const steps: [number, number][] = [[0, 0.64], [L(3, 0.1), 0], [L(4, 0.1), 0.25], [L(5, 0.1), 0.5], [L(6, 0.1), 0.75], [L(6, 0.6), 1]];
  let py = 0.64;
  for (const [fr, y] of steps) if (f >= fr) py = y;
  const px = Math.sqrt(1 - py);
  const Pp = PP(px, py), foot = PP(px, 0), yAx = PP(0, py);
  const fT = L(8); // table leaves, algebra arrives
  const rowY = (k: number) => 185 + k * 125;
  const rowFrom = [L(3, 0.35), L(4, 0.35), L(5, 0.35), L(6, 0.2), L(6, 0.7)];
  const reveal = L(12);
  return (
    <>
      <Stage>
        <ThemeMain />
        <Seg a={PP(0, 0)} b={Pp} color={C.ink} dash from={L(2, 0.2)} to={fT} w={5} />
        <Seg a={foot} b={Pp} color={C.ink} dash from={L(0, 0.55)} to={fT} w={5} />
        <Seg a={yAx} b={Pp} color={GREY} from={L(1, 0.35)} to={L(2, 0.1)} w={8} />
        <Seg a={PP(0, 0)} b={foot} color={C.ink} from={L(2, 0.25)} to={fT} w={7} />
        <Dot p={Pp} color={f >= L(5, 0.1) && f < L(6, 0.1) ? OK : TOP} r={17} from={L(0, 0.35)} to={fT} />
        <G from={L(10, 0.2)}>
          {touchPts(PP).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16} fill={OK} stroke="#fff" strokeWidth={4} />)}
        </G>
        <Circ c={PP(0, 0)} r={U * R3} color={OK} w={9} fill={OK} fillO={0.12} from={reveal} grow={40} />
        <G from={L(7, 0.1)} to={fT}>
          <path d={`M ${1480} ${rowY(0) + 40} q 70 ${(rowY(4) - rowY(0)) / 2} 0 ${rowY(4) - rowY(0)}`} stroke={VIO} strokeWidth={6} fill="none" />
          <path d={`M ${1470} ${rowY(1) + 40} q 40 ${(rowY(3) - rowY(1)) / 2} 0 ${rowY(3) - rowY(1)}`} stroke={VIO} strokeWidth={6} fill="none" />
        </G>
      </Stage>
      <Lbl p={[Pp[0] + 38, Pp[1] - 34]} from={L(0, 0.4)} to={fT} size={52} color={TOP}>P</Lbl>
      <Lbl p={[foot[0] - 34, (foot[1] + Pp[1]) / 2]} from={L(0, 0.6)} to={L(2, 0.3)} size={52} color={C.ink}>{tx('y', 56)}</Lbl>
      <Lbl p={[(OX + Pp[0]) / 2, yAx[1] - 40]} from={L(1, 0.4)} to={L(2, 0.1)} size={52} color={C.ink}>{tx('x', 56)}</Lbl>
      <Lbl p={[(OX + foot[0]) / 2, OY + 44]} from={L(2, 0.3)} to={L(3)} size={52}>{tx('x', 56)}</Lbl>
      <Lbl p={[foot[0] + 34, (foot[1] + Pp[1]) / 2 + 20]} from={L(2, 0.35)} to={L(3)} size={52}>{tx('y', 56)}</Lbl>
      <Lbl p={[(OX + Pp[0]) / 2 - 34, (OY + Pp[1]) / 2 - 20]} from={L(2, 0.45)} to={L(3)} size={52} color={RED}>{tx('d', 56)}</Lbl>
      <Win from={0} to={reveal}>
        <Eq x={800} y={90} tex={T`x^2 = 1 - y`} from={L(1, 0.5)} size={56} />
        <Eq x={1200} y={90} tex={T`d^2 = (1 - y) + y^2`} from={L(2, 0.55)} size={56} />
        <Win from={0} to={fT}>
          {ROWS.map((r, k) => (
            <Eq key={k} x={800} y={rowY(k)} tex={r.tex} from={rowFrom[k]} size={48} color={k === 2 ? OK : C.ink} />
          ))}
          <Lbl p={[1730, rowY(2) + 10]} from={L(7, 0.2)} size={46} color={VIO}>mirror around</Lbl>
          <Eq x={1650} y={rowY(2) + 50} tex={T`y = \dfrac12`} from={L(7, 0.2)} size={50} color={VIO} />
        </Win>
        <Eq x={800} y={230} tex={T`d^2 = y^2 - y + 1 = \left(y - \dfrac12\right)^2 + \dfrac34`} from={L(8, 0.3)} size={54} />
        <Eq x={800} y={380} tex={T`\left(y - \dfrac12\right)^2 \ge 0`} from={L(9, 0.15)} size={52} color={VIO} />
        <Eq x={800} y={550} tex={T`\text{so } d^2 \ge \dfrac34`} from={L(9, 0.6)} size={52} />
        <Eq x={800} y={675} tex={T`d^2 = \dfrac34 \text{ when } y = \dfrac12`} from={L(10, 0.15)} size={52} color={OK} />
        <Eq x={1450} y={560} tex={T`r = \sqrt{\dfrac34}`} from={L(11, 0.3)} size={60} color={OK} />
      </Win>
      <Chip x={1180} y={330} from={reveal + 4} color={OK} size={90}>
        <span>C</span>
        {tx(T`\dfrac{\sqrt3}{2}`, 100, '#fff')}
      </Chip>
      <Confetti x={1300} y={420} start={lineEnd(scene, 12)} seed={5} />
      <Chime start={lineEnd(scene, 12)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const r = 210 + (U * R3 - 210) * ease(f, L(6, 0.1), 30);
  const Pm1 = mk(1100, 500, 140), Pm2 = mk(1580, 500, 140);
  const miniOut = L(4);
  const rows = L(7);
  return (
    <>
      <Stage>
        <ThemeMain />
        <Circ c={PP(0, 0)} r={r} color={VIO} w={9} from={L(0, 0.3)} grow={20} />
        <G from={L(6, 0.4)}>{touchPts(PP).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={15} fill={OK} stroke="#fff" strokeWidth={4} />)}</G>
        <G from={L(3, 0.05)} to={miniOut}>
          <LensFig P={Pm1} w={6} from={L(3, 0.05)} />
          <LensFig P={Pm2} w={6} from={L(3, 0.05)} />
          <circle cx={Pm1(0, 0)[0]} cy={Pm1(0, 0)[1]} r={140 * Math.sqrt(0.95)} fill="none" stroke={VIO} strokeWidth={6} />
          <circle cx={Pm2(0, 0)[0]} cy={Pm2(0, 0)[1]} r={140 * R3} fill="none" stroke={VIO} strokeWidth={6} />
          {[0.0557, 0.944].map((y) => <line key={y} x1={Pm1(-1, y)[0]} y1={Pm1(0, y)[1]} x2={Pm1(1, y)[0]} y2={Pm1(0, y)[1]} stroke={RED} strokeWidth={5} strokeDasharray="12 10" />)}
          <line x1={Pm2(-1, 0.5)[0]} y1={Pm2(0, 0.5)[1]} x2={Pm2(1, 0.5)[0]} y2={Pm2(0, 0.5)[1]} stroke={OK} strokeWidth={5} strokeDasharray="12 10" />
        </G>
      </Stage>
      <Win from={0} to={rows}>
        <Eq x={800} y={95} tex={T`x^2 + y^2 = r^2`} from={L(0, 0.35)} size={56} color={VIO} />
        <Eq x={800} y={185} tex={T`(1 - y) + y^2 = r^2`} from={L(1, 0.5)} size={56} />
        <Eq x={800} y={275} tex={T`y^2 - y + (1 - r^2) = 0`} from={L(2, 0.5)} size={56} />
        <Win from={L(3, 0.05)} to={miniOut}>
          <Lbl p={[1100, 720]} from={0} size={46} color={RED}><div style={{ textAlign: 'center', lineHeight: 1.15 }}>too big:<br />two heights</div></Lbl>
          <Lbl p={[1580, 720]} from={0} size={46} color={OK}><div style={{ textAlign: 'center', lineHeight: 1.15 }}>just right:<br />one height</div></Lbl>
        </Win>
        <Eq x={800} y={375} tex={T`b^2 - 4ac = 0`} from={L(4, 0.3)} size={56} />
        <Eq x={800} y={465} tex={T`a = 1,\; b = -1,\; c = 1 - r^2`} from={L(4, 0.5)} size={52} color={VIO} />
        <Eq x={800} y={560} tex={T`1 - 4(1 - r^2) = 0`} from={L(5, 0.25)} size={56} />
        <Eq x={800} y={660} tex={T`r^2 = \dfrac34`} from={L(5, 0.7)} size={58} color={OK} />
        <Eq x={1250} y={660} tex={T`r = \dfrac{\sqrt3}{2}`} from={L(6, 0.3)} size={58} color={OK} />
        <Chip x={1400} y={110} from={L(6, 0.6)} color={OK} size={52}>Same answer!</Chip>
      </Win>
      <Win from={rows}>
        <div style={{ position: 'absolute', left: 820, top: 260, width: 1000, boxSizing: 'border-box', padding: '36px 44px', background: '#fff', border: `6px solid ${C.amber}`, borderRadius: 30, textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Just touches
          <div style={{ color: C.primary }}>→ exactly one solution</div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const CARDS: { k: string; val: string; note: string; color: string; line: number }[] = [
  { k: 'A', val: T`\dfrac12`, note: 'only the up leg', color: RED, line: 1 },
  { k: 'B', val: T`\dfrac{\sqrt2}{2}`, note: 'only the sideways leg', color: RED, line: 2 },
  { k: 'C', val: T`\dfrac14 + \dfrac12 = \dfrac34 \to \dfrac{\sqrt3}{2}`, note: '', color: OK, line: 3 },
  { k: 'D', val: '1', note: 'pokes out', color: RED, line: 4 },
  { k: 'E', val: T`\dfrac{\sqrt5}{2} > 1`, note: 'too tall', color: RED, line: 5 },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tp = PP(R2, 0.5), foot = PP(R2, 0);
  const figA = L(4);
  const dim = ease(f, L(5), 12);
  const e = L(5);
  const Pc = PP(0, 0);
  return (
    <>
      <Stage>
        <Axes P={PP} x0={-1.25} x1={1.4} y0={-1.2} y1={1.2} />
        <LensFig P={PP} />
        <G to={figA}>
          <Circ c={Pc} r={U * R3} color={OK} w={8} fill={OK} fillO={0.1} />
          <Dot p={tp} color={OK} r={16} from={4} />
          <Seg a={Pc} b={foot} color={f >= L(3) ? C.ink : f >= L(2) ? RED : C.ink} from={L(0, 0.3)} draw={12} w={f >= L(2) && f < L(3) ? 12 : 7} />
          <Seg a={foot} b={tp} color={f >= L(1) && f < L(2) ? RED : C.ink} from={L(0, 0.5)} draw={12} w={f >= L(1) && f < L(2) ? 12 : 7} />
          <Seg a={Pc} b={tp} color={f >= L(3) ? OK : C.ink} from={L(0, 0.7)} draw={12} w={f >= L(3) ? 12 : 7} />
        </G>
        <Circ c={Pc} r={U} color={RED} dash w={8} from={figA} to={e} />
        <Slivers P={PP} from={L(4, 0.4)} to={e} />
        <Circ c={Pc} r={U * Math.sqrt(5) / 2} color={RED} dash w={8} from={e} fill={RED} fillO={0.06} />
        <G from={e + 14}>
          <line x1={760} y1={PP(0, 1)[1]} x2={760} y2={PP(0, -1)[1]} stroke={BOT} strokeWidth={8} />
          <line x1={745} y1={PP(0, 1)[1]} x2={775} y2={PP(0, 1)[1]} stroke={BOT} strokeWidth={8} />
          <line x1={745} y1={PP(0, -1)[1]} x2={775} y2={PP(0, -1)[1]} stroke={BOT} strokeWidth={8} />
          <line x1={860} y1={OY - U * Math.sqrt(5) / 2} x2={860} y2={OY + U * Math.sqrt(5) / 2} stroke={RED} strokeWidth={8} />
          <line x1={845} y1={OY - U * Math.sqrt(5) / 2} x2={875} y2={OY - U * Math.sqrt(5) / 2} stroke={RED} strokeWidth={8} />
          <line x1={845} y1={OY + U * Math.sqrt(5) / 2} x2={875} y2={OY + U * Math.sqrt(5) / 2} stroke={RED} strokeWidth={8} />
        </G>
      </Stage>
      <Lbl p={[foot[0] + 34, (foot[1] + tp[1]) / 2 + 6]} from={L(0, 0.5)} to={figA} size={48}>{tx(T`\dfrac12`, 48)}</Lbl>
      <Lbl p={[(OX + foot[0]) / 2, OY + 46]} from={L(0, 0.35)} to={figA} size={48}>{tx(T`\dfrac{\sqrt2}{2}`, 48)}</Lbl>
      <Lbl p={[(OX + tp[0]) / 2 - 40, (OY + tp[1]) / 2 - 24]} from={L(0, 0.75)} to={figA} size={52} color={OK}>r</Lbl>
      <Lbl p={[805, OY]} from={e + 16} size={56} color={BOT}>2</Lbl>
      <Lbl p={[905, OY]} from={e + 16} size={48} color={RED} align="left">{tx(T`\sqrt5 \approx 2.24`, 50, RED)}</Lbl>
      {CARDS.map((c, k) => {
        const from = L(c.line, 0.05);
        const dimmed = k < 4 ? 1 - dim : 1;
        const y = 100 + k * 150;
        return (
          <Win key={c.k} from={from}>
            <div style={{ position: 'absolute', left: 980, top: y, width: 880, height: 140, boxSizing: 'border-box', background: '#fff', border: `6px solid ${c.color}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', opacity: dimmed, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
              <div style={{ width: 70, height: 70, borderRadius: '50%', background: c.color, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.k}</div>
              {tx(c.val, k === 2 ? 40 : 42, C.ink)}
              <div style={{ marginLeft: 'auto', fontSize: 44, fontWeight: 800, color: c.color }}>{c.note}</div>
            </div>
          </Win>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const VP = mk(420, 450, 150);
const VarFig: React.FC<{ from?: number }> = ({ from = -10 }) => (
  <>
    <Axes P={VP} x0={-1.9} x1={1.9} y0={-2.2} y1={2.2} from={from} />
    <LensFig P={VP} h={2} from={from} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <VarFig />
        <Dot p={VP(Math.SQRT2, 0)} color={VIO} from={L(0, 0.7)} />
        <Dot p={VP(-Math.SQRT2, 0)} color={VIO} from={L(0, 0.7)} />
        <Dot p={VP(0, 2)} color={VIO} from={L(0, 0.75)} />
      </Stage>
      <Lbl p={[VP(Math.SQRT2, 0)[0] + 70, VP(0, 0)[1]]} from={L(0, 0.7)} size={46} color={VIO}>{tx(T`\sqrt2`, 48, VIO)}</Lbl>
      <Lbl p={[VP(-Math.SQRT2, 0)[0] - 75, VP(0, 0)[1]]} from={L(0, 0.7)} size={46} color={VIO}>{tx(T`-\sqrt2`, 48, VIO)}</Lbl>
      <Lbl p={[VP(0, 2)[0] + 30, VP(0, 2)[1] - 10]} from={L(0, 0.75)} size={48} color={VIO} align="left">2</Lbl>
      <Eq x={900} y={200} tex={T`y = 2 - x^2`} from={L(0, 0.2)} size={72} color={TOP} />
      <Eq x={900} y={330} tex={T`y = x^2 - 2`} from={L(0, 0.35)} size={72} color={BOT} />
      <Chip x={900} y={500} from={L(1, 0.4)} color={VIO} size={60}>radius = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <VarFig />
    </Stage>
    <Eq x={900} y={120} tex={T`y = 2 - x^2`} from={4} size={56} color={TOP} />
    <Eq x={900} y={220} tex={T`y = x^2 - 2`} from={4} size={56} color={BOT} />
    <Countdown scene={scene} seconds={5} x={1500} y={620} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const py = 0.7;
  const Pp = VP(Math.sqrt(2 - py), py);
  const tpts = touchPts(VP, Math.sqrt(1.5), 0.5);
  const end = lineEnd(scene, 4);
  void f;
  return (
    <>
      <Stage>
        <VarFig />
        <Seg a={VP(0, 0)} b={Pp} color={C.ink} dash from={L(0, 0.45)} to={L(3)} w={5} />
        <Dot p={Pp} color={TOP} r={16} from={L(0, 0.3)} to={L(3)} />
        <G from={L(3, 0.25)}>{tpts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={15} fill={OK} stroke="#fff" strokeWidth={4} />)}</G>
        <Seg a={VP(0, 0)} b={VP(0, 2)} color={RED} dash from={L(3, 0.55)} w={6} />
        <Circ c={VP(0, 0)} r={150 * Math.sqrt(7) / 2} color={OK} w={9} fill={OK} fillO={0.12} from={L(4, 0.05)} grow={30} />
      </Stage>
      <Lbl p={[Pp[0] + 36, Pp[1] - 30]} from={L(0, 0.3)} to={L(3)} size={50} color={TOP}>P</Lbl>
      <Lbl p={[VP(0, 1)[0] - 34, VP(0, 1)[1]]} from={L(3, 0.6)} size={52} color={RED}>2</Lbl>
      <Eq x={900} y={80} tex={T`x^2 = 2 - y`} from={L(0, 0.5)} size={60} />
      <Eq x={900} y={190} tex={T`d^2 = (2 - y) + y^2`} from={L(1, 0.4)} size={60} />
      <Eq x={900} y={295} tex={T`d^2 = \left(y - \dfrac12\right)^2 + \dfrac74`} from={L(2, 0.45)} size={60} />
      <Eq x={900} y={470} tex={T`\text{smallest } d^2 = \dfrac74 \text{ at } y = \dfrac12`} from={L(3, 0.1)} size={54} color={OK} />
      <Chip x={1000} y={700} from={L(4, 0.5)} color={OK} size={60}>
        {tx(T`r = \dfrac{\sqrt7}{2}`, 60, '#fff')}
      </Chip>
      <Confetti x={1300} y={700} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const RP = mk(480, 470, U);
  const tp = RP(R2, 0.5);
  const c2 = L(1);
  return (
    <>
      <Stage>
        <Axes P={RP} x0={-1.25} x1={1.4} y0={-1.2} y1={1.2} />
        <LensFig P={RP} />
        <Circ c={RP(0, 0)} r={U * R3} color={OK} w={8} fill={OK} fillO={0.1} from={L(0, 0.3)} grow={24} />
        <Seg a={RP(0, 0)} b={RP(0, 1)} color={GREY} dash from={c2 + 20} w={6} />
        <Seg a={RP(0, 0)} b={tp} color={OK} from={c2 + 6} w={12} draw={14} />
        <Dot p={tp} color={OK} r={17} from={c2 + 12} />
        <Dot p={RP(0, 1)} color={GREY} r={13} from={c2 + 20} />
      </Stage>
      <Lbl p={[RP(0, 1)[0], RP(0, 1)[1] - 32]} from={c2 + 24} size={46} color={GREY}>not the peak</Lbl>
      <Lbl p={[RP(R2 / 2, 0.25)[0] - 34, RP(R2 / 2, 0.25)[1] - 26]} from={c2 + 18} size={54} color={OK}>r</Lbl>
      <Win from={L(0, 0.2)} to={c2}>
        <div style={{ position: 'absolute', left: 960, top: 250, width: 880, boxSizing: 'border-box', padding: '34px 44px', background: '#fff', border: `6px solid ${C.primary}`, borderRadius: 30, fontSize: 60, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Balanced region, no dents
          <div style={{ color: C.primary }}>→ biggest circle in the middle</div>
        </div>
      </Win>
      <Win from={c2 + 6}>
        <div style={{ position: 'absolute', left: 960, top: 250, width: 880, boxSizing: 'border-box', padding: '34px 44px', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, fontSize: 60, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          radius = <span style={{ color: VIO }}>SHORTEST</span> distance to the curve
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': SolSetup,
  'sol1-poke': SolPoke,
  'sol1-table': SolTable,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the lens with the radius-1 circle poking out. No answer, no green circle.
export const Thumb: React.FC = () => {
  const P = mk(330, 330, 260);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">It&apos;s <span style={{ color: RED }}>1?</span></span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660">
        <path d={pathD([...arc(P, 1, 1), ...[...arc(P, 1, -1)].reverse()]) + 'Z'} fill={C.primary} fillOpacity={0.18} />
        {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => {
          const curve = range(41).map((i) => { const x = i / 40; return P(sx * x, sy * (1 - x * x)); });
          const circle = range(41).map((i) => { const th = (i / 40) * (Math.PI / 2); return P(sx * Math.cos(th), sy * Math.sin(th)); });
          return <path key={`${sx}${sy}`} d={pathD([...curve, ...circle]) + 'Z'} fill={RED} fillOpacity={0.7} />;
        })}
        <path d={pathD(arc(P, 1, 1))} fill="none" stroke={TOP} strokeWidth={12} strokeLinecap="round" />
        <path d={pathD(arc(P, 1, -1))} fill="none" stroke={BOT} strokeWidth={12} strokeLinecap="round" />
        <circle cx={330} cy={330} r={260} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="22 16" />
        <line x1={330} y1={330} x2={330} y2={70} stroke={RED} strokeWidth={12} strokeLinecap="round" />
        <circle cx={330} cy={330} r={11} fill={C.ink} />
        <text x={356} y={215} fontSize={84} fontWeight={900} fill={RED} fontFamily={NUNITO}>1</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
