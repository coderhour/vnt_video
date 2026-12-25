import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-25-six-slices-red-blue';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const VIO = C.violet;
const ORANGE = '#f97316';
const TEAL = '#0ea5a4';
const RED = '#ef4343';
const BLUE = '#3b82f6';
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ------------------------------------------------------------------ the hexagon / pentagon
// Slices 1..n clockwise from the top; a look = the set of red slices. Flat top and bottom for n = 6.
const A0 = (n: number) => (n === 6 ? -120 : -90);
const rad = (d: number) => (d * Math.PI) / 180;
const corner = (n: number, k: number, R: number, cx: number, cy: number) => [cx + R * Math.cos(rad(A0(n) + (360 / n) * k)), cy + R * Math.sin(rad(A0(n) + (360 / n) * k))];
const cen = (n: number, i: number, r: number, cx: number, cy: number) => ({ x: cx + r * Math.cos(rad(A0(n) + (360 / n) * (i - 0.5))), y: cy + r * Math.sin(rad(A0(n) + (360 / n) * (i - 0.5))) });
const turnSet = (s: number[], k: number, n = 6) => s.map((i) => ((i - 1 + k) % n) + 1);
const pts = (a: number[][]) => a.map((p) => p.join(',')).join(' ');

type HexProps = {
  cx: number; cy: number; R: number; n?: number; set?: number[]; colored?: boolean | number[]; paint?: (i: number) => number; angle?: number;
  dot?: boolean; dim?: number; glow?: string; grey?: number[]; out?: Record<number, string>; outOp?: number; xs?: number[]; clear?: boolean;
};
/** One hexagon (or pentagon) as an SVG group; the whole figure (slices + the orange turn dot) turns rigidly by `angle` degrees. */
const Hex: React.FC<HexProps> = ({ cx, cy, R, n = 6, set = [], colored = true, paint, angle = 0, dot = false, dim = 1, glow, grey = [], out = {}, outOp = 1, xs = [], clear }) => {
  const sw = R >= 200 ? 4 : R >= 90 ? 3.5 : R >= 50 ? 3 : 2.2;
  const cs = colored === true ? Array.from({ length: n }, (_, k) => k + 1) : colored === false ? [] : colored;
  const poly = (i: number, k = 1) => {
    const a = corner(n, i - 1, R * k, cx, cy), b = corner(n, i, R * k, cx, cy);
    return `${cx},${cy} ${a.join(',')} ${b.join(',')}`;
  };
  const dr = Math.max(3.5, R * 0.065);
  const dotP = cen(n, 1, R * Math.cos(Math.PI / n) + 30, cx, cy);
  return (
    <g opacity={dim} transform={`rotate(${angle} ${cx} ${cy})`}>
      {Array.from({ length: n }, (_, k) => k + 1).map((i) => {
        const red = set.includes(i);
        const o = cs.includes(i) ? (paint ? paint(i) : 1) : 0;
        const c = cen(n, i, R * 0.6, cx, cy);
        return (
          <g key={i}>
            {!clear && <polygon points={poly(i)} fill="#fff" stroke="#333" strokeWidth={sw} strokeLinejoin="round" />}
            {o > 0 && <polygon points={poly(i)} fill={red ? RED : BLUE} opacity={o} stroke="#333" strokeWidth={sw} strokeLinejoin="round" />}
            {o > 0 && red && <circle cx={c.x} cy={c.y} r={dr} fill="#fff" opacity={o} />}
            {grey.includes(i) && <polygon points={poly(i)} fill="#c8cddb" opacity={0.75} stroke="#333" strokeWidth={sw} />}
          </g>
        );
      })}
      {Object.entries(out).map(([k, col]) => <polygon key={k} points={poly(Number(k), 0.9)} fill="none" stroke={col} strokeWidth={Math.max(4, R * 0.04)} opacity={outOp} strokeLinejoin="round" />)}
      <polygon points={pts(Array.from({ length: n }, (_, k) => corner(n, k, R, cx, cy)))} fill="none" stroke={glow ?? '#333'} strokeWidth={glow ? sw * 2.2 : sw * 1.4} strokeLinejoin="round" />
      {xs.map((i) => { const c = cen(n, i, R * 0.6, cx, cy); return <text key={i} x={c.x} y={c.y + R * 0.13} textAnchor="middle" fontSize={R * 0.4} fontWeight={900} fill="#555">✗</text>; })}
      {dot && <circle cx={dotP.x} cy={dotP.y} r={Math.max(6, R * 0.055)} fill={ORANGE} stroke="#fff" strokeWidth={2} />}
    </g>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <Stage>{children}</Stage>;
const BIG = { cx: 480, cy: 460, R: 240 };
/** Angle that eases `deg` degrees at each start frame (rigid clockwise turns). */
const turned = (f: number, starts: number[], deg = 60, dur = 26) => starts.reduce((a, s) => a + deg * ease(f, s, dur), 0);

/** A mini that drops in at frame t. */
const Drop: React.FC<{ cx: number; cy: number; R?: number; set: number[]; t: number; alt?: number[]; swapT?: number; end?: number; n?: number; glow?: string; colored?: boolean }> = ({ cx, cy, R = 38, set, t, alt, swapT, end, n = 6, glow, colored = true }) => {
  const f = useCurrentFrame();
  const o = win(f, t, end);
  if (o <= 0) return null;
  const s = alt && swapT !== undefined && f < swapT ? alt : set;
  return <g opacity={o}><Hex cx={cx} cy={cy - (1 - ease(f, t, 12)) * 40} R={R} n={n} set={s} glow={glow} colored={colored} /></g>;
};

// ------------------------------------------------------------------ small pieces
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color }}>{children}</div>;
};
/** A Tex that steps through `stages`, each shown from its start frame. */
const TexSeq: React.FC<{ x: number; y: number; stages: [number, string][]; size?: number; end?: number }> = ({ x, y, stages, size = 64, end }) => {
  const f = useCurrentFrame();
  const cur = stages.filter(([s]) => f >= s).pop();
  if (!cur) return null;
  const o = ease(f, stages[0][0], 8) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap' }}><Tex tex={cur[1]} size={size} /></div>;
};
const Hl: React.FC<{ start: number; color?: string; under?: boolean; children: React.ReactNode }> = ({ start, color = C.amber, under, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return <span style={under ? { borderBottom: `6px solid ${color}`, paddingBottom: 2, borderBottomColor: o > 0.5 ? color : 'transparent' } : { background: `linear-gradient(90deg, ${color}66 ${o * 100}%, transparent ${o * 100}%)`, borderRadius: 8, padding: '0 4px' }}>{children}</span>;
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 54 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** Arrow from (x1,y1) to (x2,y2), drawn to progress p, tip at the end (and the start when both). */
const Arr: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; p: number; w?: number; both?: boolean; op?: number }> = ({ x1, y1, x2, y2, color, p, w = 9, both, op = 1 }) => {
  if (p <= 0) return null;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const ex = x1 + dx * p, ey = y1 + dy * p;
  const head = (x: number, y: number, sx: number, sy: number) => `${x},${y} ${x - sx * 30 - sy * 16},${y - sy * 30 + sx * 16} ${x - sx * 30 + sy * 16},${y - sy * 30 - sx * 16}`;
  return (
    <g opacity={op}>
      <line x1={x1} y1={y1} x2={ex - ux * 20} y2={ey - uy * 20} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {p > 0.95 && <polygon points={head(ex, ey, ux, uy)} fill={color} />}
      {both && p > 0.95 && <polygon points={head(x1, y1, -ux, -uy)} fill={color} />}
    </g>
  );
};


const QTEXT = 'The regular hexagon shown is cut into six triangles. Each triangle is colored red or blue. Two colorings count as the same if one can be turned to match the other. (Flipping over is not allowed.) How many different colorings are there?';
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlStart?: number; size?: number }> = ({ x, y, start, hl = -1, hlStart = 0, size = 46 }) => {
  const f = useCurrentFrame();
  const vals = ['10', '11', '13', '14', '64'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {vals.map((v, i) => {
        const g = i === hl ? ease(f, hlStart, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0.5 ? C.green : C.card, color: g > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * g})` }}>
            <span style={{ color: g > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ scene: Scene; mode: 'full' | 'compact'; left?: number }> = ({ scene, mode, left = 900 }) => {
  const full = mode === 'full';
  const s = (i: number, t = 0) => (full ? L(scene, i, t) : 0);
  return (
    <div style={{ position: 'absolute', left, top: full ? 110 : 100, width: full ? 940 : 640, fontSize: full ? 44 : 38, fontWeight: 700, lineHeight: 1.35, color: C.ink, background: '#fff', borderRadius: 24, padding: '22px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      {full ? (
        <>
          The regular hexagon shown is <Hl start={s(0, 0.55)} under color={VIO}>cut into six triangles</Hl>. Each triangle is colored <Hl start={s(0, 0.8)} under color={RED}>red or blue</Hl>. Two colorings count as the same if one can be <Hl start={s(1, 0.5)}>turned to match</Hl> the other. <Hl start={s(2, 0.05)} color={C.red}>(Flipping over is not allowed.)</Hl> <Hl start={s(2, 0.55)} color={C.primary}>How many different colorings are there?</Hl>
        </>
      ) : QTEXT}
    </div>
  );
};

// ------------------------------------------------------------------ the sorting table (sol1)
const TX = 930, CWD = 132, TY = 130;
const cxOf = (c: number) => TX + c * CWD + CWD / 2;
type Ent = { col: number; set: number[]; t: number; alt?: number[]; swapT?: number };
type Num = { col: number; v: string; t: number };
/** The seven-column table: headers 0..6 (red slices), mini looks per column, a bottom row of design counts. */
const SolTable: React.FC<{ hdr: number; ents: Ent[]; nums: Num[]; lit?: Record<number, number> }> = ({ hdr, ents, nums, lit = {} }) => {
  const f = useCurrentFrame();
  const o = ease(f, hdr, 10);
  const seen: number[] = [0, 0, 0, 0, 0, 0, 0];
  return (
    <>
      <Svg>
        <g opacity={o} stroke="#c8cddb" strokeWidth={3}>
          <rect x={TX} y={TY} width={7 * CWD} height={560} rx={14} fill="none" />
          {[1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={TX + i * CWD} x2={TX + i * CWD} y1={TY} y2={TY + 560} />)}
          <line x1={TX} x2={TX + 7 * CWD} y1={TY + 90} y2={TY + 90} />
          <line x1={TX} x2={TX + 7 * CWD} y1={TY + 460} y2={TY + 460} />
        </g>
        {ents.map((e, k) => { const r = seen[e.col]++; return <Drop key={k} cx={cxOf(e.col)} cy={TY + 150 + r * 84} R={36} set={e.set} t={e.t} alt={e.alt} swapT={e.swapT} />; })}
      </Svg>
      {[0, 1, 2, 3, 4, 5, 6].map((c) => <div key={c} style={{ position: 'absolute', left: cxOf(c) - CWD / 2, top: TY + 8, width: CWD, textAlign: 'center', fontSize: 60, fontWeight: 900, color: VIO, opacity: o }}>{c}</div>)}
      <Note x={TX} y={TY - 52} start={hdr} size={40} color={C.muted}>red slices</Note>
      <Note x={745} y={TY + 480} start={hdr} size={44} color={C.muted}>designs</Note>
      {nums.map((n, k) => {
        const s = pop(f, n.t);
        if (s <= 0.01) return null;
        const on = lit[n.col] !== undefined && f >= lit[n.col] ? 1 : 0;
        return <div key={k} style={{ position: 'absolute', left: cxOf(n.col) - CWD / 2, top: TY + 466, width: CWD, textAlign: 'center', fontSize: 76, fontWeight: 900, color: on ? VIO : C.ink, transform: `scale(${s * (on ? 1.15 : 1)})` }}>{n.v}</div>;
      })}
    </>
  );
};

/** Arc arrow around a centre, from angle a1 to a2 (degrees, clockwise), drawn to progress p. */
const ArcArrow: React.FC<{ cx: number; cy: number; r: number; a1: number; a2: number; color: string; p: number; w?: number }> = ({ cx, cy, r, a1, a2, color, p, w = 10 }) => {
  if (p <= 0) return null;
  const N = 28, last = a1 + (a2 - a1) * p;
  const P = Array.from({ length: N + 1 }, (_, k) => { const a = rad(a1 + (last - a1) * (k / N)); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const th = rad(last), tx = -Math.sin(th), ty = Math.cos(th), ex = P[N][0], ey = P[N][1];
  return (
    <g>
      <polyline points={pts(P)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {p > 0.9 && <polygon points={`${ex + tx * 26},${ey + ty * 26} ${ex - ty * 18},${ey + tx * 18} ${ex + ty * 18},${ey - tx * 18}`} fill={color} />}
    </g>
  );
};
const TotalBox: React.FC<{ x: number; y: number; w: number; start: number; v: string; size?: number; color?: string }> = ({ x, y, w, start, v, size = 76, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, transform: `scale(${s})` }}>{v}</div>;
};
const ALL = [1, 2, 3, 4, 5, 6];
const T1 = [1, 2, 4];
const T2 = [1, 2, 5];
const srt = (a: number[]) => [...a].sort((x, y) => x - y).join(',');

// ================================================================== scenes
const ALL64 = Array.from({ length: 64 }, (_, m) => ALL.filter((i) => (m >> (i - 1)) & 1));
const T1TURNS = new Set(Array.from({ length: 6 }, (_, k) => srt(turnSet(T1, k))));

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const paint = (i: number) => ease(f, 8 + (i - 1) * 10, 8);
  const ang = 60 * ease(f, L(scene, 1, 0.15), 30);
  const w0 = L(scene, 0, 0.6), lit = L(scene, 1, 0.3);
  return (
    <>
      <Svg>
        <Hex {...BIG} set={T1} paint={paint} angle={ang} />
        {ALL64.map((s, m) => {
          const rep = T1TURNS.has(srt(s));
          const o = ease(f, w0 + m * 0.7, 10);
          const dimv = rep ? 1 : 1 - 0.6 * ease(f, lit, 12);
          const sc = rep ? 1 + 0.25 * pop(f, lit) : 1;
          return (
            <g key={m} opacity={o * dimv} transform={`translate(${995 + (m % 8) * 110} ${185 + Math.floor(m / 8) * 78}) scale(${sc}) translate(${-995 - (m % 8) * 110} ${-185 - Math.floor(m / 8) * 78})`}>
              <Hex cx={995 + (m % 8) * 110} cy={185 + Math.floor(m / 8) * 78} R={36} set={s} glow={rep && f >= lit ? ORANGE : undefined} />
            </g>
          );
        })}
      </Svg>
      <Chip x={1010} y={40} start={w0} color={VIO} solid size={52}>64 colorings</Chip>
      <Chip x={350} y={725} start={L(scene, 1, 0.45)} color={ORANGE} solid size={60}>repeats!</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ang = 60 * ease(f, L(scene, 1, 0.3), 32);
  const flip = ease(f, L(scene, 2, 0.1), 12);
  return (
    <>
      <Svg>
        <Hex {...BIG} set={T1} angle={ang} />
        {flip > 0 && (
          <g opacity={flip} transform="translate(480 775)">
            <line x1={-44} y1={-14} x2={36} y2={-14} stroke="#333" strokeWidth={8} strokeLinecap="round" /><polygon points="52,-14 30,-28 30,0" fill="#333" />
            <line x1={44} y1={16} x2={-36} y2={16} stroke="#333" strokeWidth={8} strokeLinecap="round" /><polygon points="-52,16 -30,2 -30,30" fill="#333" />
            <circle r={58} fill="none" stroke={C.red} strokeWidth={9} /><line x1={-41} y1={-41} x2={41} y2={41} stroke={C.red} strokeWidth={9} />
          </g>
        )}
      </Svg>
      <QCard scene={scene} mode="full" />
      <ChoiceRow x={900} y={640} start={(i) => (i < 5 ? L(scene, 3, 0.1 + i * 0.17) : 0)} size={48} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ap = (k: number) => L(scene, 1, 0.05 + 0.14 * k);
  const ang = turned(f, [1, 2, 3, 4, 5].map(ap));
  const xs = [1060, 1380, 1700];
  return (
    <>
      <Svg>
        <Hex {...BIG} set={[1, 2]} dot angle={ang} />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const x = xs[k % 3], y = k < 3 ? 320 : 570;
          return (
            <g key={k}>
              <Drop cx={x} cy={y} R={86} set={turnSet([1, 2], k)} t={ap(k)} />
              {k % 3 < 2 && <g opacity={ease(f, ap(k + 1), 8)}><Arr x1={x + 100} y1={y} x2={x + 220} y2={y} color={ORANGE} p={1} w={8} /></g>}
            </g>
          );
        })}
        <g opacity={ease(f, L(scene, 1, 0.78), 12)} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none">
          <path d="M950 700 L950 720 L1810 720 L1810 700" />
        </g>
      </Svg>
      <Note x={900} y={118} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} size={38} color={C.muted}>the dot tracks the turn, it is not part of the look</Note>
      <Chip x={900} y={210} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} color={VIO} size={50}>look = what you see right now</Chip>
      <Chip x={900} y={320} start={L(scene, 0, 0.62)} end={L(scene, 1, 0)} color={ORANGE} size={50}>design = a look with all its turns</Chip>
      <Note x={1000} y={740} start={L(scene, 1, 0.8)} size={58} color={VIO}>6 looks = 1 design</Note>
      <Chip x={900} y={118} start={L(scene, 1, 0.6)} color={C.primary} solid size={52}>How many designs?</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Hex {...BIG} set={T1} /></Svg>
    <QCard scene={scene} mode="compact" left={760} />
    <ChoiceRow x={660} y={650} start={() => 0} size={48} />
    <Countdown scene={scene} seconds={5} x={1660} y={560} tick={TICK} />
  </>
);

// ---- sorting table state, cumulative across the sol1 scenes
const E = (col: number, set: number[], t = -999, alt?: number[], swapT?: number): Ent => ({ col, set, t, alt, swapT });
const N = (col: number, v: string, t = -999): Num => ({ col, v, t });
const TWO = [[1, 2], [1, 3], [1, 4]];
const THREE = [[1, 2, 3], [1, 3, 5], T1, T2];
const swp = (s: number[]) => ALL.filter((i) => !s.includes(i));
const PRE0 = [E(0, []), E(1, [1])];
const PRE2 = [...PRE0, ...TWO.map((s) => E(2, s))];
const PRE3 = [...PRE2, ...THREE.map((s) => E(3, s))];
const PRE4 = [...PRE3, ...TWO.map((s) => E(4, swp(s)))];
const PREALL = [...PRE4, E(5, swp([1])), E(6, ALL)];

const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const l3 = l(3, 0), l2 = l(2, 0);
  const set = f < l2 ? T1 : f < l3 ? [] : [3];
  const ang = f < l3 ? turned(f, [l(0, 0.3), l(0, 0.62)]) : turned(f, [0.1, 0.32, 0.54, 0.76].map((t) => l(3, t)));
  return (
    <>
      <Svg><Hex {...BIG} set={set} dot angle={ang} /></Svg>
      <Note x={150} y={725} start={l(0, 0.55)} end={l(1, 0)} size={46} color={VIO}>3 red slices, still 3 red slices</Note>
      <SolTable hdr={l(1, 0.3)} ents={[E(0, [], l(2, 0.45)), E(1, [1], l(3, 0.8))]} nums={[N(0, '1', l(2, 0.65)), N(1, '1', l(3, 0.9))]} />
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const arcP = ease(f, l(0, 0.35), 40);
  const e1 = l(1, 0);
  const meds = [[1, 2], [1, 3], [1, 4]];
  const pulse = 0.55 + 0.45 * Math.sin(f / 4) ** 2;
  return (
    <>
      <Svg>
        <g opacity={win(f, 0, e1)}>
          <Hex {...BIG} set={[1, 3]} />
          <ArcArrow cx={480} cy={460} r={185} a1={-90} a2={30} color={ORANGE} p={arcP} />
        </g>
        {meds.map((s, k) => {
          const t = l(1, 0.28 + 0.2 * k), x = 200 + 270 * k;
          return (
            <g key={k} opacity={ease(f, t, 10)}>
              <Hex cx={x} cy={470} R={100} set={s} out={k === 1 ? { 2: ORANGE } : k === 2 ? { 2: ORANGE, 3: ORANGE, 5: TEAL, 6: TEAL } : {}} outOp={pulse} />
            </g>
          );
        })}
      </Svg>
      <Note x={150} y={725} start={l(0, 0.55)} end={e1} size={48} color={ORANGE}>short way around</Note>
      {[0, 1, 2].map((k) => <Note key={k} x={200 + 270 * k - 22} y={290} start={l(1, 0.28 + 0.2 * k)} size={72} color={ORANGE}>{k}</Note>)}
      <Note x={60} y={200} start={l(1, 0.25)} size={46} color={C.muted}>blue slices passed</Note>
      <Note x={540} y={200} start={l(1, 0.68)} size={38} color={TEAL}>both ways pass 2</Note>
      <SolTable hdr={-999} ents={[...PRE0, ...TWO.map((s, k) => E(2, s, l(1, 0.72 + 0.06 * k)))]} nums={[N(0, '1'), N(1, '1'), N(2, '3', l(1, 0.9))]} />
    </>
  );
};

const SolThree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const big = f < l(2, 0.7) ? (f < l(1, 0) ? [1, 2, 3] : f < l(2, 0) ? [1, 3, 5] : [1, 2]) : [];
  const swapAt = l(2, 0.7);
  const pulse = 0.4 + 0.6 * Math.sin(f / 4) ** 2;
  const a4 = -30 * ease(f, l(4, 0.05), 26);
  const ghost = turned(f, [0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((t) => l(3, t)));
  const t1x = 290, t2x = 640;
  return (
    <>
      <Svg>
        {f < swapAt && (
          <g opacity={1 - ease(f, swapAt - 8, 8)}>
            <Hex {...BIG} set={big} grey={f >= l(2, 0.2) && f >= l(2, 0) ? [3, 6] : []} xs={f >= l(2, 0.2) ? [3, 6] : []} out={f >= l(2, 0.4) ? { 4: TEAL, 5: TEAL } : {}} outOp={pulse} dot />
          </g>
        )}
        {f >= swapAt && (
          <g opacity={ease(f, swapAt, 10)}>
            <Hex cx={t1x} cy={470} R={110} set={T1} angle={a4} dot />
            <Hex cx={t2x} cy={470} R={110} set={T2} angle={a4} dot />
            {f >= l(3, 0.15) && f < l(4, 0) && <ArcArrow cx={t1x} cy={470} r={134} a1={-122} a2={-58} color={ORANGE} p={1} w={9} />}
            {f >= l(3, 0.15) && f < l(4, 0) && <Hex cx={t2x} cy={470} R={110} set={T1} angle={ghost} dim={0.55} clear glow={ORANGE} />}
            <g opacity={ease(f, l(4, 0.3), 10)}>
              <line x1={465} y1={310} x2={465} y2={640} stroke={VIO} strokeWidth={6} strokeDasharray="14 12" />
            </g>
          </g>
        )}
      </Svg>
      <Note x={130} y={725} start={l(2, 0.18)} end={swapAt} size={46} color={C.muted}>✗ would touch</Note>
      <Note x={560} y={725} start={l(2, 0.4)} end={swapAt} size={46} color={TEAL}>2 spots</Note>
      <Note x={110} y={650} start={l(3, 0.2)} end={l(4, 0)} size={44} color={ORANGE}>only the zero turn fits the pair</Note>
      <Chip x={190} y={725} start={l(3, 0.78)} end={l(4, 0)} color={C.red} solid size={46}>third slice differs ✗</Chip>
      <Chip x={290} y={250} start={l(4, 0.3)} color={VIO} solid size={56}>mirror twins</Chip>
      <Tick x={t1x} y={640} start={l(4, 0.5)} />
      <Tick x={t2x} y={640} start={l(4, 0.58)} />
      <SolTable hdr={-999} ents={[...PRE2, E(3, [1, 2, 3], l(0, 0.8)), E(3, [1, 3, 5], l(1, 0.8)), E(3, T1, l(4, 0.8)), E(3, T2, l(4, 0.84))]} nums={[N(0, '1'), N(1, '1'), N(2, '3'), N(3, '4', l(4, 0.9))]} />
    </>
  );
};

const SolRest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const s0 = l(0, 0.6), s1 = l(1, 0.5);
  const set = f < l(1, 0) ? (f < s0 ? [3, 4, 5, 6] : [1, 2]) : f < s1 ? [2, 3, 4, 5, 6] : [1];
  return (
    <>
      <Svg><Hex {...BIG} set={set} /></Svg>
      <Chip x={285} y={725} start={l(0, 0.5)} color={VIO} solid size={52}>swap the colors</Chip>
      <SolTable
        hdr={-999}
        ents={[...PRE3, ...TWO.map((s, k) => E(4, swp(s), l(0, 0.35 + 0.05 * k))), E(5, swp([1]), l(1, 0.25)), E(6, ALL, l(1, 0.3))]}
        nums={[N(0, '1'), N(1, '1'), N(2, '3'), N(3, '4'), N(4, '3', l(0, 0.85)), N(5, '1', l(1, 0.7)), N(6, '1', l(1, 0.85))]}
      />
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const lit: Record<number, number> = {};
  [0, 1, 2, 3, 4, 5, 6].forEach((c) => { lit[c] = l(0, 0.12 + 0.09 * c); });
  const vals = ['1', '1', '3', '4', '3', '1', '1'];
  return (
    <>
      <Svg><g opacity={1 - ease(f, l(1, 0), 10)}><Hex {...BIG} set={T1} /></g></Svg>
      <ChoiceRow x={70} y={745} start={() => 0} size={48} hl={f >= l(1, 0.45) ? 3 : -1} hlStart={l(1, 0.45)} />
      <SolTable hdr={-999} ents={PREALL} nums={vals.map((v, c) => N(c, v))} lit={lit} />
      <TexSeq x={TX} y={715} size={54} stages={[[l(0, 0.15), '1+1+3+4+3+1+1'], [l(0, 0.87), '1+1+3+4+3+1+1=14']]} />
      <Answer x={480} y={420} value="D" start={l(1, 1)} chime={CHIME} />
    </>
  );
};

const Sol2Divide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e1 = l(1, 0), e2 = l(2, 0);
  const set = f < e2 ? [] : [1, 3, 5];
  const ang = turned(f, [l(2, 0.25), l(2, 0.5)]);
  return (
    <>
      <Svg>
        <Hex {...BIG} set={set} colored={f >= e2} dot={f >= e2} angle={f >= e2 ? ang : 0} />
        {f < e2 && ALL.map((i) => { const c = cen(6, i, 150, 480, 460); return <text key={i} x={c.x} y={c.y + 18} textAnchor="middle" fontSize={52} fontWeight={900} fill={VIO} opacity={win(f, l(0, 0.1 + i * 0.07), e2)}>×2</text>; })}
        {f >= e2 && [[1100, [1, 3, 5], l(2, 0.3)], [1400, [2, 4, 6], l(2, 0.5)]].map(([x, s, t]) => <Drop key={x as number} cx={x as number} cy={500} R={80} set={s as number[]} t={t as number} />)}
      </Svg>
      <TexSeq x={930} y={170} size={64} stages={[[l(0, 0.4), '2\\cdot2\\cdot2\\cdot2\\cdot2\\cdot2'], [l(0, 0.6), '2\\cdot2\\cdot2\\cdot2\\cdot2\\cdot2=2^6'], [l(0, 0.78), '2\\cdot2\\cdot2\\cdot2\\cdot2\\cdot2=2^6=64']]} end={e1} />
      <Chip x={930} y={320} start={l(0, 0.85)} end={e1} color={VIO} solid size={64}>64 looks</Chip>
      <TexRow x={930} y={200} tex="64\div6=\,?" size={110} start={l(1, 0.15)} end={e2} />
      <Note x={930} y={400} start={l(1, 0.55)} end={e2} size={64} color={C.red}>not a whole number</Note>
      <Chip x={930} y={250} start={l(2, 0.7)} color={VIO} solid size={64}>only 2 looks</Chip>
    </>
  );
};

// ---- tick table (sol2-ticks)
const KX = 910, KW = 150, KY = 240, KH = 80;
const kx = (c: number) => KX + c * KW + KW / 2;
const Rows: React.FC<{ rows: number[][]; cols: number[]; start: number; end?: number }> = ({ rows, cols, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <Svg>{rows.map((s, r) => <g key={r} opacity={o}><Hex cx={840} cy={KY + r * KH + KH / 2} R={33} set={s} /></g>)}</Svg>
      {rows.map((_, r) => cols.map((c, j) => <Tick key={`${r}-${c}`} x={kx(c)} y={KY + r * KH + KH / 2} start={start + 8 + r * 5 + j * 2} size={48} />))}
    </>
  );
};
const Sol2Ticks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e = (i: number) => l(i, 0) - 2;
  const hdr = l(1, 0.1);
  const strips: [number, number[], number, string][] = [
    [1, [0, 0, 0, 0, 0, 0], 1, ''], [2, [0, 1, 0, 1, 0, 1], 2, ''], [3, [0, 0, 1, 0, 0, 1], 3, ''], [6, [0, 0, 1, 1, 0, 1], 6, ''],
    [4, [0, 0, 1, 1, 0, 0], 4, '✗'], [5, [0, 1, 1, 0, 1, 2], 5, '✗'],
  ];
  const rowH = 105;
  const block = (cols: number) => [[l(2, 0), 6], [l(3, 0), 3], [l(4, 0), 2]][cols];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 720, fontSize: 48, fontWeight: 800, lineHeight: 1.25, background: '#fff', borderRadius: 22, padding: '18px 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', opacity: win(f, l(0, 0.3), e(5)) }}>
        <span style={{ color: VIO }}>tick</span> = a turn that leaves this look unchanged
      </div>
      <Svg>
        <g opacity={win(f, l(0, 0.3), e(1))}><Hex cx={200} cy={520} R={80} set={[1, 2]} /><rect x={340} y={485} width={70} height={70} rx={10} fill="#fff" stroke="#333" strokeWidth={5} /></g>
        <g opacity={win(f, hdr, e(5))} stroke="#c8cddb" strokeWidth={3}>
          <rect x={KX} y={KY - 10} width={6 * KW} height={6 * KH + 20} rx={14} fill="none" />
          {[1, 2, 3, 4, 5].map((i) => <line key={i} x1={KX + i * KW} x2={KX + i * KW} y1={KY - 10} y2={KY + 6 * KH + 10} />)}
        </g>
        {f >= l(5, 0) && strips.map(([k, pat, sz, bad], r) => {
          const t = l(5, 0.05 + 0.12 * r), y = 150 + r * rowH;
          const gapped = !!bad;
          return (
            <g key={r} opacity={win(f, t, e(6))}>
              {pat.map((v, i) => {
                const beyond = gapped && i >= Math.floor(6 / sz) * sz;
                return <rect key={i} x={760 + i * 84} y={y} width={78} height={78} rx={10} fill={beyond ? 'none' : v ? RED : BLUE} stroke={beyond ? C.red : '#333'} strokeWidth={beyond ? 5 : 3} strokeDasharray={beyond ? '10 8' : undefined} />;
              })}
              <path d={`M760 ${y + 88} L760 ${y + 98} L${760 + sz * 84 - 6} ${y + 98} L${760 + sz * 84 - 6} ${y + 88}`} fill="none" stroke={VIO} strokeWidth={6} />
            </g>
          );
        })}
      </Svg>
      {[0, 1, 2, 3, 4, 5].map((c) => <div key={c} style={{ position: 'absolute', left: KX + c * KW, top: 130, width: KW, textAlign: 'center', fontSize: 60, fontWeight: 900, color: VIO, opacity: win(f, hdr + c * 3, e(5)) }}>{c}</div>)}
      <Note x={1500} y={80} start={hdr} end={e(5)} size={44} color={C.muted}>steps</Note>
      <Note x={910} y={80} start={hdr + 12} end={e(5)} size={44} color={ORANGE}>stay put</Note>
      <Rows rows={[[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]]} cols={[0]} start={l(2, 0.1)} end={e(3)} />
      <Rows rows={[[1, 4], [2, 5], [3, 6]]} cols={[0, 3]} start={l(3, 0.1)} end={e(4)} />
      <Rows rows={[[1, 3, 5], [2, 4, 6]]} cols={[0, 2, 4]} start={l(4, 0.1)} end={l(4, 0.58)} />
      <Rows rows={[ALL]} cols={[0, 1, 2, 3, 4, 5]} start={l(4, 0.62)} end={e(5)} />
      <TexRow x={100} y={520} tex="6\times1=6" size={96} start={l(2, 0.5)} end={e(3)} />
      <TexRow x={100} y={520} tex="3\times2=6" size={96} start={l(3, 0.5)} end={e(4)} />
      <TexRow x={100} y={520} tex="2\times3=6" size={96} start={l(4, 0.4)} end={l(4, 0.6)} />
      <TexRow x={100} y={520} tex="1\times6=6" size={96} start={l(4, 0.85)} end={e(5)} />
      {[['block of 1', 0], ['block of 2', 1], ['block of 3', 2], ['block of 6', 3], ['block of 4  ✗ gap', 4], ['block of 5  ✗ gap', 5]].map(([t, r]) => (
        <Note key={t as string} x={1300} y={150 + (r as number) * rowH + 8} start={l(5, 0.1 + 0.12 * (r as number))} end={e(6)} size={44} color={(r as number) > 3 ? C.red : C.ink}>{t}</Note>
      ))}
      <div style={{ position: 'absolute', left: 40, top: 400, width: 740, textAlign: 'center', opacity: win(f, l(6, 0.1)) }}>
        <div style={{ display: 'inline-block', fontSize: 56, fontWeight: 900, color: '#fff', background: VIO, borderRadius: 28, padding: '20px 40px' }}>every design = exactly 6 ticks</div>
      </div>
      <Svg>{[[1, 2], [1, 4], [1, 3, 5], ALL].map((st, r) => <g key={r} opacity={win(f, l(6, 0.15 + 0.1 * r))}><Hex cx={1000} cy={250 + r * 130} R={50} set={st} /></g>)}</Svg>
      {['6\\times1=6', '3\\times2=6', '2\\times3=6', '1\\times6=6'].map((t, r) => <TexRow key={t} x={1120} y={215 + r * 130} tex={t} size={72} start={l(6, 0.15 + 0.1 * r)} />)}
    </>
  );
};

// ---- counting by turn (sol2-count)
const CX0 = 930, CW6 = 155;
const ccx = (c: number) => CX0 + c * CW6 + CW6 / 2;
const CountTable: React.FC<{ vals: [number, string, number][]; hdr: number }> = ({ vals, hdr }) => {
  const f = useCurrentFrame();
  const o = ease(f, hdr, 10);
  return (
    <>
      <Svg>
        <g opacity={o} stroke="#c8cddb" strokeWidth={3}>
          <rect x={CX0} y={130} width={6 * CW6} height={220} rx={14} fill="none" />
          {[1, 2, 3, 4, 5].map((i) => <line key={i} x1={CX0 + i * CW6} x2={CX0 + i * CW6} y1={130} y2={350} />)}
          <line x1={CX0} x2={CX0 + 6 * CW6} y1={215} y2={215} />
        </g>
      </Svg>
      {[0, 1, 2, 3, 4, 5].map((c) => <div key={c} style={{ position: 'absolute', left: CX0 + c * CW6, top: 140, width: CW6, textAlign: 'center', fontSize: 54, fontWeight: 900, color: VIO, opacity: o }}>{c}</div>)}
      <Note x={CX0} y={78} start={hdr} size={40} color={C.muted}>steps</Note>
      {vals.map(([c, v, t]) => <TotalBox key={c} x={CX0 + c * CW6} y={228} w={CW6} start={t} v={v} size={72} />)}
    </>
  );
};
const P6 = (i: number) => cen(6, i, 150, 480, 460);
const Link: React.FC<{ a: number; b: number; color: string; p: number; both?: boolean }> = ({ a, b, color, p, both }) => {
  const A = P6(a), B = P6(b), d = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / d, uy = (B.y - A.y) / d, s = 34;
  return <Arr x1={A.x + ux * s} y1={A.y + uy * s} x2={B.x - ux * s} y2={B.y - uy * s} color={color} p={p} w={8} both={both} />;
};
const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e = (i: number) => l(i, 0) - 2;
  const pr = (a: number, d = 0.12) => ease(f, a, 14) * 1; // arrow progress start
  const loop1 = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]];
  const loop2 = [[1, 3, ORANGE], [3, 5, ORANGE], [5, 1, ORANGE], [2, 4, TEAL], [4, 6, TEAL], [6, 2, TEAL]] as [number, number, string][];
  const dia = [[1, 4, VIO], [2, 5, ORANGE], [3, 6, TEAL]] as [number, number, string][];
  const vals: [number, string, number][] = [[0, '64', l(0, 0.5)], [1, '2', l(1, 0.85)], [2, '4', l(2, 0.8)], [3, '8', l(3, 0.85)], [4, '4', l(4, 0.45)], [5, '2', l(4, 0.85)]];
  const sh = (c: number) => vals.filter(([k]) => k < c || (k === c && false));
  void sh;
  return (
    <>
      <Svg>
        <Hex {...BIG} colored={false} />
        <g opacity={win(f, l(1, 0), e(2))}>{loop1.map(([a, b], k) => <Link key={k} a={a} b={b} color={VIO} p={pr(l(1, 0.1 + 0.09 * k))} />)}</g>
        <g opacity={win(f, l(2, 0), e(3))}>{loop2.map(([a, b, c], k) => <Link key={k} a={a} b={b} color={c} p={pr(l(2, 0.08 + 0.09 * k))} />)}</g>
        <g opacity={win(f, l(3, 0), e(4))}>{dia.map(([a, b, c], k) => <Link key={k} a={a} b={b} color={c} p={pr(l(3, 0.1 + 0.15 * k))} both />)}</g>
        {[[1, [ALL, []], l(1, 0.5)], [2, [[], [1, 3, 5], [2, 4, 6], ALL], l(2, 0.5)]].map(([c, sets, t]) => (
          <g key={c as number}>{(sets as number[][]).map((s, k) => <Drop key={k} cx={ccx(c as number) + ((sets as number[][]).length > 2 ? (k % 2 ? 36 : -36) : 0)} cy={(sets as number[][]).length > 2 ? 400 + Math.floor(k / 2) * 72 : 405 + k * 78} R={30} set={s} t={(t as number) + k * 4} end={l(4, 0) - 2} />)}</g>
        ))}
      </Svg>
      <CountTable hdr={l(0, 0.1)} vals={vals} />
      <Note x={CX0} y={560} start={l(1, 0.4)} end={e(2)} size={56} color={VIO}>1 loop</Note>
      <Note x={CX0} y={560} start={l(2, 0.35)} end={e(3)} size={56} color={ORANGE}>2 loops</Note>
      <TexRow x={CX0} y={640} tex="2\times2=4" size={72} start={l(2, 0.6)} end={e(3)} />
      <Note x={CX0} y={560} start={l(3, 0.4)} end={e(4)} size={56} color={TEAL}>3 pairs</Note>
      <TexRow x={CX0} y={640} tex="2\times2\times2=8" size={72} start={l(3, 0.6)} end={e(4)} />
      <Note x={CX0} y={470} start={l(4, 0.05)} end={l(4, 0.5)} size={54}>4 steps ↻ = 2 steps ↺</Note>
      <Note x={CX0} y={470} start={l(4, 0.5)} end={e(5)} size={54}>5 steps ↻ = 1 step ↺</Note>
      <TexSeq x={CX0} y={430} size={66} stages={[[l(5, 0.1), '64+2+4+8+4+2=84']]} end={l(6, 0)} />
      <TexRow x={CX0} y={540} tex="84\div6=14" size={96} start={l(5, 0.55)} end={l(6, 0)} />
      <Chime start={l(5, 1)} />
      <div style={{ position: 'absolute', left: CX0, top: 440, width: 930, opacity: win(f, l(6, 0.1)) }}>
        <div style={{ display: 'inline-block', fontSize: 44, whiteSpace: 'nowrap', fontWeight: 900, color: '#fff', background: VIO, borderRadius: 28, padding: '18px 30px' }}>Too many designs to list? Count ticks.</div>
      </div>
      <Note x={CX0} y={570} start={l(6, 0.5)} size={40} color={C.muted}>This is called Burnside's lemma</Note>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e = (i: number) => l(i, 0) - 2;
  const card = (i: number, t: string) => <Chip x={930} y={120} start={l(i, 0.05)} end={e(i + 1)} color={C.red} solid size={56}>{t}</Chip>;
  const nx = (v: number) => 1000 + (v - 60) * 100;
  const a4 = -30 * ease(f, l(3, 0.05), 20);
  const merge = ease(f, l(3, 0.5), 20);
  return (
    <>
      <Svg>
        <g opacity={win(f, 0, e(1))}><Hex {...BIG} set={[1, 2]} /></g>
        {[0, 1, 2, 3, 4, 5].map((k) => <g key={k} opacity={win(f, l(0, 0.4 + k * 0.07), e(1))}><Hex cx={1010 + k * 150} cy={440} R={56} set={turnSet([1, 2], k)} dot /></g>)}
        <g opacity={win(f, l(1, 0.1), e(2))}>
          <line x1={nx(59)} x2={nx(67)} y1={430} y2={430} stroke="#333" strokeWidth={6} />
          {[60, 64, 66].map((v) => <circle key={v} cx={nx(v)} cy={430} r={v === 64 ? 20 : 12} fill={v === 64 ? VIO : '#333'} />)}
          <path d={`M${nx(64) - 10} 470 Q${(nx(64) + nx(60)) / 2} 560 ${nx(60) + 6} 475`} fill="none" stroke={ORANGE} strokeWidth={8} />
          <path d={`M${nx(64) + 10} 470 Q${(nx(64) + nx(66)) / 2} 560 ${nx(66) - 6} 475`} fill="none" stroke={TEAL} strokeWidth={8} />
        </g>
        <g opacity={win(f, l(2, 0.15), e(3))}>
          <Hex cx={1070} cy={420} R={78} set={[1, 3, 5]} />
          <Hex cx={1380} cy={420} R={78} set={[1, 4]} />
          <Hex cx={1690} cy={420} R={78} set={ALL} />
        </g>
        <g opacity={win(f, l(3, 0), undefined)}>
          <Hex cx={1050 + 170 * merge} cy={430} R={100} set={T1} angle={a4} />
          <Hex cx={1690 - 170 * merge} cy={430} R={100} set={T2} angle={a4} dim={1 - 0.5 * merge} />
          <line x1={1370} y1={290} x2={1370} y2={580} stroke={VIO} strokeWidth={6} strokeDasharray="14 12" />
        </g>
      </Svg>
      {card(0, 'E: 64')}
      <Note x={1010} y={540} start={l(0, 0.8)} end={e(1)} size={52} color={C.red}>1 design, counted 6 times</Note>
      {card(1, 'A and B: 10, 11')}
      <TexRow x={nx(60) - 190} y={310} tex="60\div6=10" size={56} start={l(1, 0.35)} end={e(2)} />
      <TexRow x={nx(66) - 150} y={310} tex="66\div6=11" size={56} start={l(1, 0.5)} end={e(2)} />
      <TexRow x={nx(64) - 70} y={215} tex="64\div6" size={64} start={l(1, 0.15)} end={e(2)} />
      <Note x={nx(60) - 100} y={600} start={l(1, 0.6)} end={e(2)} size={46} color={ORANGE}>A: 10 (round down)</Note>
      <Note x={nx(66) - 300} y={670} start={l(1, 0.75)} end={e(2)} size={46} color={TEAL}>B: 11 (round up)</Note>
      {card(2, 'Fewer than 6 looks')}
      <Note x={1000} y={540} start={l(2, 0.3)} end={e(3)} size={52} color={VIO}>2 looks</Note>
      <Note x={1300} y={540} start={l(2, 0.45)} end={e(3)} size={52} color={VIO}>3 looks</Note>
      <Note x={1610} y={540} start={l(2, 0.6)} end={e(3)} size={52} color={VIO}>1 look</Note>
      {card(3, 'C: 13')}
      <Note x={930} y={620} start={l(3, 0.3)} size={50} color={C.red}>flips are NOT allowed here</Note>
      <TexRow x={1060} y={690} tex="14-1=13" size={72} start={l(3, 0.65)} />
      <Chip x={1290} y={225} start={l(3, 0.45)} color={VIO} size={48}>mirror twins</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Hex {...BIG} n={5} set={[1, 2]} /></Svg>
    <div style={{ position: 'absolute', left: 900, top: 150, width: 940, fontSize: 50, fontWeight: 700, lineHeight: 1.35, background: '#fff', borderRadius: 24, padding: '24px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      A regular pentagon is <Hl start={L(scene, 0, 0.4)} under color={VIO}>cut into five triangles</Hl>, each colored red or blue. <Hl start={L(scene, 1, 0.1)} color={C.primary}>Turns count as the same.</Hl> <Hl start={L(scene, 1, 0.35)} color={C.red}>Flips are not allowed.</Hl> How many different colorings?
    </div>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Hex cx={330} cy={400} R={170} n={5} set={[1, 2]} /></Svg>
    <div style={{ position: 'absolute', left: 620, top: 130, width: 760, fontSize: 42, fontWeight: 700, lineHeight: 1.35, background: '#fff', borderRadius: 24, padding: '22px 30px' }}>
      A regular pentagon is cut into five triangles, each colored red or blue. Turns count as the same. Flips are not allowed. How many different colorings?
    </div>
    <Countdown scene={scene} seconds={5} x={1660} y={560} tick={TICK} />
  </>
);

const VX = 930, VW = 186;
const vcx = (c: number) => VX + c * VW + VW / 2;
const P5 = (i: number) => cen(5, i, 144, 480, 460);
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e = (i: number) => l(i, 0) - 2;
  const hide = ease(f, l(3, 0) - 4, 6);
  const vals: [number, string, number][] = [[0, '32', l(0, 0.7)], [1, '2', l(1, 0.7)], [2, '2', l(1, 0.78)], [3, '2', l(1, 0.86)], [4, '2', l(1, 0.94)]];
  const loop = [[1, 3], [3, 5], [5, 2], [2, 4], [4, 1]];
  const sm = (arr: number[][]) => arr.map(String);
  void sm;
  const groups: [number, number[][]][] = [[0, [[]]], [1, [[1]]], [2, [[1, 2], [1, 3]]], [3, [[3, 4, 5], [2, 4, 5]]], [4, [[2, 3, 4, 5]]], [5, [[1, 2, 3, 4, 5]]]];
  const gx = [150, 340, 560, 700, 960, 1100, 1360, 1600];
  let idx = 0;
  const l5 = l(5, 0);
  return (
    <>
      <Svg>
        <g opacity={win(f, 0, l(3, 0) - 4) * (1 - hide)}>
          <Hex {...BIG} n={5} set={[]} colored={false} dot />
          {loop.map(([a, b], k) => {
            const A = P5(a), B = P5(b), d = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / d, uy = (B.y - A.y) / d;
            return <g key={k} opacity={win(f, l(1, 0.08 + 0.08 * k), e(2))}><Arr x1={A.x + ux * 34} y1={A.y + uy * 34} x2={B.x - ux * 34} y2={B.y - uy * 34} color={ORANGE} p={1} w={8} /></g>;
          })}
        </g>
        <g opacity={win(f, 0, l(3, 0) - 4)}>
          <g opacity={ease(f, l(0, 0.1), 10)} stroke="#c8cddb" strokeWidth={3}>
            <rect x={VX} y={130} width={5 * VW} height={220} rx={14} fill="none" />
            {[1, 2, 3, 4].map((i) => <line key={i} x1={VX + i * VW} x2={VX + i * VW} y1={130} y2={350} />)}
            <line x1={VX} x2={VX + 5 * VW} y1={215} y2={215} />
          </g>
          <Drop cx={vcx(1)} cy={410} R={32} set={ALL.slice(0, 5)} t={l(1, 0.5)} n={5} end={l(3, 0) - 4} />
          <Drop cx={vcx(1)} cy={490} R={32} set={[]} t={l(1, 0.55)} n={5} end={l(3, 0) - 4} />
        </g>
        {f >= l(3, 0) - 4 && f < l4(l) - 0 && (
          <>
            {[0, 1, 2, 3, 4].map((k) => <g key={k} opacity={ease(f, l(3, 0.1 + 0.08 * k), 10)}><Hex cx={160 + k * 160} cy={320} R={56} n={5} set={turnSet([1, 2], k, 5)} /></g>)}
            <g opacity={ease(f, l(3, 0.5), 10)}><Hex cx={1420} cy={320} R={80} n={5} set={[1, 2, 3, 4, 5]} /></g>
          </>
        )}
        {f >= l5 && groups.map(([g, looks]) => looks.map((s) => { const x = gx[idx++]; return <g key={x} opacity={ease(f, l(5, 0.08 + 0.11 * g), 10)}><Hex cx={x} cy={340} R={58} n={5} set={s} /></g>; }))}
      </Svg>
      {[0, 1, 2, 3, 4].map((c) => <div key={c} style={{ position: 'absolute', left: VX + c * VW, top: 140, width: VW, textAlign: 'center', fontSize: 54, fontWeight: 900, color: VIO, opacity: win(f, l(0, 0.1), l(3, 0) - 4) }}>{c}</div>)}
      {vals.map(([c, v, t]) => <div key={c} style={{ opacity: 1 - hide }}><TotalBox x={VX + c * VW} y={228} w={VW} start={t} v={v} size={72} /></div>)}
      <TexRow x={VX} y={420} tex="2^5=32" size={80} start={l(0, 0.25)} end={e(1)} />
      <Note x={VX} y={560} start={l(1, 0.35)} end={e(2)} size={56} color={ORANGE}>1 loop</Note>
      <TexRow x={VX} y={560} tex="4\times2=8" size={76} start={l(2, 0.25)} end={e(3)} />
      <TexRow x={VX} y={670} tex="32+8=40" size={76} start={l(2, 0.65)} end={e(3)} />
      <TexRow x={190} y={500} tex="5\times1=5" size={80} start={l(3, 0.6)} end={e(4)} />
      <TexRow x={1250} y={510} tex="1\times5=5" size={80} start={l(3, 0.8)} end={e(4)} />
      <div style={{ opacity: win(f, l(3, 0) - 4, e(4)) }}>
        {[0, 1, 2, 3, 4].map((k) => <Tick key={k} x={160 + k * 160} y={410} start={l(3, 0.2 + 0.08 * k)} size={50} />)}
        {[0, 1, 2, 3, 4].map((k) => <Tick key={k} x={1230 + k * 100} y={440} start={l(3, 0.62 + 0.04 * k)} size={50} />)}
      </div>
      <TexSeq x={560} y={380} size={130} stages={[[l(4, 0.1), '40\\div5'], [l(4, 0.6), '40\\div5=8']]} end={l5 - 2} />
      <Chime start={l(4, 1)} />
      {groups.map(([g]) => <div key={g} style={{ position: 'absolute', left: [150, 340, 630, 1030, 1360, 1600][g] - 50, top: 430, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 800, color: ORANGE, opacity: win(f, l(5, 0.12 + 0.11 * g)) }}>{g}</div>)}
      <TexRow x={560} y={560} tex="1+1+2+2+1+1=8" size={84} start={l(5, 0.78)} />
    </>
  );
};
const l4 = (l: (i: number, t?: number) => number) => l(4, 0) + 0;

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const g = 0.5 + 0.5 * Math.sin(f / 4) ** 2;
  const glow = f >= l(1, 0.05) && f < l(2, 0) ? g : 0;
  const o = ease(f, l(0, 0.2), 10);
  const lab = (c: string) => ({ fontSize: 44, fontWeight: 800, color: c, textAlign: 'center' as const, marginTop: 6 });
  return (
    <>
      <Svg><Hex {...BIG} set={T1} dot /></Svg>
      <div style={{ position: 'absolute', left: 900, top: 190, display: 'flex', gap: 24, opacity: o, alignItems: 'flex-start', whiteSpace: 'nowrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Tex tex="(" size={60} />
            <div style={{ position: 'relative', borderRadius: 14, padding: '0 8px', background: glow ? `rgba(245,159,10,${0.25 + 0.3 * glow})` : 'transparent', boxShadow: glow ? `0 0 ${16 + 24 * glow}px ${C.amber}` : 'none' }}>
              <Tex tex="64" size={60} />
              {f >= l(1, 0.05) && f < l(2, 0) && <div style={{ position: 'absolute', left: -20, top: -52, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, color: C.amber }}>stay put</div>}
            </div>
            <Tex tex="+2+4+8+4+2)" size={60} />
          </div>
          <div style={lab(VIO)}>unchanged looks</div>
        </div>
        <div>
          <Tex tex="\div6" size={60} />
          <div style={lab(ORANGE)}>turns</div>
        </div>
      </div>
      <Note x={900} y={500} start={l(1, 0.3)} end={l(2, 0)} size={46} color={C.muted}>staying put counts as a turn too</Note>
      <SignOff start={l(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': SolSmall,
  'sol1-two': SolTwo,
  'sol1-three': SolThree,
  'sol1-rest': SolRest,
  'sol1-total': SolTotal,
  'sol2-divide': Sol2Divide,
  'sol2-ticks': Sol2Ticks,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the hexagon {1,2,4}, a thick orange clockwise arrow, and its one-step turn {2,3,5}. No numbers, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Just</span>, <span key="b" style={{ whiteSpace: 'nowrap', color: C.red }}>Turned?</span>]}>
    <svg viewBox="0 0 660 660" width={640} height={640}>
      <Hex cx={185} cy={190} R={165} set={T1} />
      <Hex cx={475} cy={470} R={165} set={[2, 3, 5]} />
      <path d="M360 70 Q585 50 575 235" fill="none" stroke={ORANGE} strokeWidth={26} strokeLinecap="round" />
      <polygon points="575,300 535,232 615,232" fill={ORANGE} />
    </svg>
  </ThumbFrame>
);
