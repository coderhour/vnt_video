import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-cube-red-blue-edges';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const ERR = C.red; // error red: trap cards only
const RC = '#d92d5a'; // red corners / red edges
const BC = '#2f6fe4'; // blue corners / blue edges
const MC = '#9aa3af'; // mixed edges (dashed)
const GC = '#c8ced6'; // uncolored edges
const DK = 'rgba(20,30,50,0.6)';
const AMB = C.amber;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (exact words, space separated, hyphens kept) in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rcT = (s: string) => T`\textcolor{#d92d5a}{${s}}`;
const bcT = (s: string) => T`\textcolor{#2f6fe4}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const WK = (c: string) => <span style={{ color: c, fontSize: 72, fontWeight: 900 }}>✓</span>;
const WC = (t: string, c: string) => <span style={{ color: c }}>{t}</span>;

// ---------- the cube (wireframe, 8 corners, 12 edges) ----------
type VK = 'r' | 'b' | 'n' | 'c' | 'q'; // red, blue, neutral, spinning coin, "?" coin
type EK = 'r' | 'b' | 'm' | 'g'; // red, blue, mixed (dashed), uncolored
type Pt = [number, number];
const P = (v: number): Pt => {
  const x = v & 1, y = (v >> 1) & 1, z = (v >> 2) & 1;
  return [700 + 300 * x + 150 * y, 700 - 300 * z - 110 * y];
};
const CUBE_E: [number, number][] = (() => {
  const e: [number, number][] = [];
  for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const d = a ^ b; if (d === 1 || d === 2 || d === 4) e.push([a, b]); }
  return e;
})();
// triangular prism (variant): bottom triangle, top = bottom + (0, -320)
const PB: Pt[] = [[620, 720], [980, 720], [760, 620]];
const PP = (v: number): Pt => (v < 3 ? PB[v] : [PB[v - 3][0], PB[v - 3][1] - 320]);
const PRISM_E: [number, number][] = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]];

const cubeAt = (cx: number, cy: number, s: number) => ({ tx: cx - 925 * s, ty: cy - 495 * s, s });
const prismAt = (cx: number, cy: number, s: number) => ({ tx: cx - 800 * s, ty: cy - 510 * s, s });
/** Screen position of a base-coordinate point under a cube/prism placement. */
const scr = (pl: { tx: number; ty: number; s: number }, p: Pt): Pt => [pl.tx + pl.s * p[0], pl.ty + pl.s * p[1]];

const autoEk = (vc: VK[], edges = CUBE_E): EK[] =>
  edges.map(([a, b]) => (vc[a] === 'r' && vc[b] === 'r' ? 'r' : vc[a] === 'b' && vc[b] === 'b' ? 'b' : (vc[a] === 'r' && vc[b] === 'b') || (vc[a] === 'b' && vc[b] === 'r') ? 'm' : 'g'));

type CubeProps = {
  tx: number; ty: number; s: number; vc: VK[]; ek?: EK[]; ep?: number[]; vp?: number[]; vx?: number[]; glow?: number[];
  ends?: Record<number, number>; ring?: number; thick?: number; edges?: [number, number][]; pos?: (v: number) => Pt; vr?: number;
};
const CubeG: React.FC<CubeProps> = ({ tx, ty, s, vc, ek, ep, vp, vx, glow, ends, ring, thick = 1, edges = CUBE_E, pos = P, vr = 30 }) => {
  const f = useCurrentFrame();
  const sw = 10 * thick;
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`}>
      {edges.map(([a, b], i) => {
        const [ax, ay] = pos(a), [bx, by] = pos(b);
        const k = ek ? ek[i] : 'g';
        const p = ep ? ep[i] : 1;
        const g = glow ? glow[i] : 0;
        return (
          <g key={i}>
            {g > 0.01 && <line x1={ax} y1={ay} x2={bx} y2={by} stroke={AMB} strokeWidth={sw * 2.4} strokeLinecap="round" opacity={0.5 * g} />}
            {(k === 'g' || p < 1) && <line x1={ax} y1={ay} x2={bx} y2={by} stroke={GC} strokeWidth={sw} strokeLinecap="round" />}
            {k !== 'g' && p > 0 && (
              <line x1={ax} y1={ay} x2={ax + (bx - ax) * p} y2={ay + (by - ay) * p} stroke={k === 'r' ? RC : k === 'b' ? BC : MC} strokeWidth={sw}
                strokeLinecap={k === 'm' ? 'butt' : 'round'} strokeDasharray={k === 'm' ? '18 12' : undefined} />
            )}
          </g>
        );
      })}
      {ends && Object.keys(ends).map((vs) => {
        const v = Number(vs);
        const p = ends[v];
        if (p <= 0) return null;
        const [vx0, vy0] = pos(v);
        return edges.filter(([a, b]) => a === v || b === v).map(([a, b], j) => {
          const o = a === v ? b : a;
          const [ox, oy] = pos(o);
          return <circle key={`${v}-${j}`} cx={vx0 + 0.27 * (ox - vx0)} cy={vy0 + 0.27 * (oy - vy0)} r={13 * Math.min(1.15, p)} fill="#fff" stroke="#1f2937" strokeWidth={4} />;
        });
      })}
      {vc.map((k, i) => {
        const sc = vp ? vp[i] : 1;
        if (sc <= 0.01) return null;
        const [x, y] = pos(i);
        let rx = vr * sc * (vx ? vx[i] : 1);
        const ry = vr * sc;
        let fill: string = k === 'r' ? RC : k === 'b' ? BC : k === 'q' ? '#ece8ff' : GC;
        if (k === 'c') {
          const th = f * (0.17 + ((i * 5) % 7) * 0.012) + i * 2.1;
          const c = Math.cos(th);
          rx = vr * sc * Math.max(0.14, Math.abs(c));
          fill = c > 0 ? RC : BC;
        }
        return (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} stroke={DK} strokeWidth={3} />
            {k === 'q' && <text x={x} y={y} fontSize={48} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">?</text>}
          </g>
        );
      })}
      {ring !== undefined && <circle cx={pos(ring)[0]} cy={pos(ring)[1]} r={vr + 18} fill="none" stroke={AMB} strokeWidth={7} opacity={0.75 + 0.25 * Math.sin(f / 5)} />}
    </g>
  );
};
const Stage: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080}>{children}</svg>
);

const EX: VK[] = ['r', 'b', 'b', 'b', 'r', 'r', 'r', 'r']; // example coloring: top four + (0,0,0) red
const EXE = autoEk(EX);
const swapV = (k: VK): VK => (k === 'r' ? 'b' : k === 'b' ? 'r' : k);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
const INK = C.ink;
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = INK, center = false,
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. `box`: border color; `strike`: a bar over one part from a frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: string; strike?: { part: number; at: number } }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF, box, strike,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(box ? { border: `6px solid ${box}`, borderRadius: 24, padding: '6px 28px', background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
          {strike && strike.part === i && f >= strike.at && (
            <span style={{ position: 'absolute', left: -6, top: '52%', height: 8, width: `calc(${ease(f, strike.at, 12) * 100}% + 12px)`, borderRadius: 4, background: ERR, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />
          )}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 56, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = ERR }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Bar: React.FC<{ x: number; y: number; w: number; start: number; color: string; end?: number }> = ({ x, y, w, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 18), height: 50, borderRadius: 14, background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};

const CoinIcon: React.FC<{ size?: number; phase?: number }> = ({ size = 56, phase = 0 }) => {
  const f = useCurrentFrame();
  const c = Math.cos(f * 0.2 + phase);
  return (
    <svg width={size} height={size} viewBox="-30 -30 60 60" style={{ flex: 'none' }}>
      <ellipse rx={27 * Math.max(0.14, Math.abs(c))} ry={27} fill={c > 0 ? RC : BC} stroke={DK} strokeWidth={3} />
    </svg>
  );
};

/** Legend row: two discs joined by an edge, then a label. kind r = red edge, b = blue edge, m = mixed (dashed grey). */
const Leg: React.FC<{ x: number; y: number; kind: 'r' | 'b' | 'm'; start: number; end?: number; label: string; size?: number }> = ({ x, y, kind, start, end = INF, label, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = kind === 'b' ? BC : RC;
  const b = kind === 'r' ? RC : BC;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      <svg width={220} height={64} viewBox="0 0 220 64">
        <line x1={32} y1={32} x2={188} y2={32} stroke={kind === 'm' ? MC : kind === 'r' ? RC : BC} strokeWidth={10} strokeDasharray={kind === 'm' ? '18 12' : undefined} />
        <circle cx={32} cy={32} r={28} fill={a} stroke={DK} strokeWidth={3} />
        <circle cx={188} cy={32} r={28} fill={b} stroke={DK} strokeWidth={3} />
      </svg>
      <span style={{ fontSize: size, fontWeight: 800 }}>{label}</span>
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const CH = [T`\dfrac{35}{128}`, T`\dfrac{23}{64}`, T`\dfrac{93}{256}`, T`\dfrac{1}{2}`, T`\dfrac{163}{256}`];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Each of the {mk(m1, '8 vertices of a cube is colored red or blue')} at random, each color with {mk(m2, <>probability <Tex tex={T`\dfrac{1}{2}`} size={sz} />, independently</>)}. An edge is red if both of its ends are red, and blue if both of its ends are blue. What is the probability that there are {mk(m3, 'more red edges than blue edges')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number }> = ({ x, y, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Stage><CubeG {...cubeAt(960, 430, 1.1)} vc={Array<VK>(8).fill('c')} /></Stage>
    <Chip x={960} y={715} center start={wf(scene, 0, "gareth's")} color={VIO} size={56}><CoinIcon /> Gareth</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 5, 'a'), wf(scene, 5, 'b'), wf(scene, 5, 'c'), wf(scene, 6, 'd'), wf(scene, 6, 'e')];
  return (
    <>
      <Stage><CubeG {...cubeAt(lerp(960, 1540, k), lerp(430, 330, k), lerp(1.1, 0.8, k))} vc={Array<VK>(8).fill('c')} /></Stage>
      <QCard x={40} y={150} w={1120} m1={wf(scene, 1, 'eight')} m2={wf(scene, 2, 'one')} m3={wf(scene, 4, 'more')} />
      <ChoiceRow x={40} y={700} pulses={pulses} />
      <Leg x={1240} y={560} kind="r" start={wf(scene, 3, 'red')} label="red edge" />
      <Leg x={1240} y={650} kind="b" start={wf(scene, 3, 'blue')} label="blue edge" />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'eight');
  return (
    <>
      <QCard x={60} y={130} w={1800} />
      <ChoiceRow x={60} y={495} />
      <div style={{ position: 'absolute', left: 60, top: 665, display: 'flex', gap: 10 }}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ opacity: ease(f, t0 + 6 + i * 4, 6), transform: `scale(${Math.min(1.1, pop(f, t0 + 6 + i * 4))})` }}><CoinIcon size={64} phase={i * 1.3} /></div>
        ))}
      </div>
      <EqSplit x={60} y={740} parts={[[W('8 flips →'), wf(scene, 0, 'flips')], [T`2^8 =`, wf(scene, 0, 'two')], [T`256`, wf(scene, 0, 'fifty-six')]]} size={72} />
      <Label x={720} y={760} center={false} start={wf(scene, 0, 'all')} size={52} color={C.muted}>all equally likely</Label>
      <Leg x={1030} y={495} kind="r" start={0} label="red edge" size={48} />
      <Leg x={1030} y={570} kind="b" start={0} label="blue edge" size={48} />
      <Leg x={1030} y={645} kind="m" start={wf(scene, 1, 'mixed')} label="mixed: counts for neither" size={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} />
    <ChoiceRow x={60} y={690} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the example ----------
const Example: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = cubeAt(520, 480, 1);
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  // corners
  const tv: number[] = [];
  [4, 5, 6, 7].forEach((v, i) => { tv[v] = [wf(scene, 0, 'four'), wf(scene, 0, 'top'), wf(scene, 0, 'corners'), wf(scene, 0, 'red')][i]; });
  tv[0] = wf(scene, 0, 'bottom');
  [1, 2, 3].forEach((v, i) => { tv[v] = wf(scene, 0, 'plus') + i * 5; });
  const vc: VK[] = EX.map((k, i) => (f >= tv[i] ? k : 'c'));
  const vp = EX.map((_, i) => (f >= tv[i] ? Math.min(1.12, pop(f, tv[i])) : 1));
  // edges
  const te: number[] = Array(12).fill(INF);
  const top = [4, 5, 6, 7];
  const topIdx: number[] = [], vertIdx: number[] = [], blueIdx: number[] = [], mixIdx: number[] = [];
  CUBE_E.forEach(([a, b], i) => {
    if (EXE[i] === 'r') (top.includes(a) && top.includes(b) ? topIdx : vertIdx).push(i);
    else if (EXE[i] === 'b') blueIdx.push(i);
    else mixIdx.push(i);
  });
  const t4 = wf(scene, 1, 'four');
  topIdx.forEach((e, j) => { te[e] = t4 + j * 12; });
  vertIdx.forEach((e) => { te[e] = wf(scene, 1, 'going'); });
  blueIdx.forEach((e, j) => { te[e] = wf(scene, 2, 'these') + j * 12; });
  const tm = wf(scene, 5, 'mixed');
  mixIdx.forEach((e, j) => { te[e] = tm + j * 9; });
  const ek: EK[] = EXE.map((k, i) => (f >= te[i] ? k : 'g'));
  const ep = EXE.map((_, i) => ease(f, te[i], 10));
  const glow = EXE.map((k, i) => (k === 'm' ? 0 : Math.max(0, 1 - (f - te[i]) / 26) * (f >= te[i] ? 1 : 0)));
  // L4: one corner's three edges flash, then every red corner shows its three edge ends
  const tz = wf(scene, 3, 'three');
  const flash = CUBE_E.map(([a, b], i) => (a === 4 || b === 4 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tz) / 40))) : 0));
  const g2 = glow.map((g, i) => Math.max(g, flash[i]));
  const ends: Record<number, number> = {};
  const tEnd: Record<number, number> = { 4: tz + 12, 0: wf(scene, 3, 'red'), 5: wf(scene, 3, 'corners', 0, 6), 6: wf(scene, 3, 'hold'), 7: wf(scene, 3, 'five', 0, 0, 1) };
  Object.keys(tEnd).forEach((v) => { ends[Number(v)] = ease(f, tEnd[Number(v)], 8); });
  const mm = (e: number): Pt => {
    const [a, b] = CUBE_E[e];
    return scr(pl, [(P(a)[0] + P(b)[0]) / 2, (P(a)[1] + P(b)[1]) / 2]);
  };
  return (
    <>
      <Stage><CubeG {...pl} vc={vc} vp={vp} ek={ek} ep={ep} glow={g2} ends={ends} ring={f >= tz && f < L5 ? 4 : undefined} /></Stage>
      {mixIdx.map((e, j) => {
        const [mx, my] = mm(e);
        const st = tm + j * 9;
        if (f < st) return null;
        return (
          <div key={e} style={{ position: 'absolute', left: mx - 34, top: my - 34, width: 68, height: 68, borderRadius: '50%', background: '#fff', border: `4px solid ${MC}`, color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, st))})` }}>{j + 1}</div>
        );
      })}
      <Win from={0} to={L4}>
        <EqSplit x={940} y={190} parts={[[W('4 top corners'), wf(scene, 0, 'four')]]} size={72} />
        <EqSplit x={940} y={275} parts={[[W('+ 1 bottom corner'), wf(scene, 0, 'one', 0, 0, 1)]]} size={72} />
        <EqSplit x={940} y={400} parts={[[WC('red edges:', RC), wf(scene, 1, 'red')], [rcT('5'), wf(scene, 1, 'five')]]} size={72} />
        <EqSplit x={940} y={490} parts={[[WC('blue edges:', BC), wf(scene, 2, 'blue')], [bcT('2'), wf(scene, 2, 'two')]]} size={72} />
        <Chip x={940} y={585} start={wf(scene, 2, 'five')} color={VIO} soft size={56}>5 red, 2 blue</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <Chip x={940} y={185} start={wf(scene, 3, 'three')} color={AMB} size={56}>3 edges</Chip>
        <EqSplit x={940} y={290} parts={[[T`5 \times 3 =`, wf(scene, 3, 'five', 0, 0, 1)], [T`15`, wf(scene, 3, 'fifteen')], [W('edge ends'), wf(scene, 3, 'edge')]]} size={64} lastColor={OK} />
        <svg style={{ position: 'absolute', left: 940, top: 405 }} width={260} height={160} viewBox="0 0 260 160">
          {[0, 1].map((r) => {
            const y = 32 + r * 100;
            const st = r === 0 ? wf(scene, 4, 'red') : wf(scene, 4, 'mixed');
            const p = ease(f, st, 10);
            return (
              <g key={r} opacity={p}>
                <line x1={32} y1={y} x2={228} y2={y} stroke={r === 0 ? RC : MC} strokeWidth={10} strokeDasharray={r === 0 ? undefined : '18 12'} />
                <circle cx={32} cy={y} r={28} fill={RC} stroke={DK} strokeWidth={3} />
                <circle cx={228} cy={y} r={28} fill={r === 0 ? RC : BC} stroke={DK} strokeWidth={3} />
                <circle cx={32 + 0.27 * 196} cy={y} r={11} fill="#fff" stroke="#1f2937" strokeWidth={4} />
                {r === 0 && <circle cx={228 - 0.27 * 196} cy={y} r={11} fill="#fff" stroke="#1f2937" strokeWidth={4} />}
                {r === 1 && <circle cx={32 + 0.27 * 196} cy={y} r={11} fill="#fff" stroke="#1f2937" strokeWidth={4} />}
              </g>
            );
          })}
        </svg>
        <Label x={1230} y={412} center={false} start={wf(scene, 4, 'two')} size={52}>red edge: 2 red ends</Label>
        <Label x={1230} y={512} center={false} start={wf(scene, 4, 'mixed')} size={52}>mixed edge: 1 red end</Label>
        <EqSplit x={940} y={600} parts={[[T`5 \times 2 =`, wf(scene, 5, 'five')], [T`10`, wf(scene, 5, 'ten')]]} size={64} />
        <EqSplit x={940} y={700} parts={[[T`10 + 5 =`, wf(scene, 5, 'other')], [T`15`, wf(scene, 5, 'fifteen')], [WK(OK), wf(scene, 5, 'checks')]]} size={64} />
      </Win>
    </>
  );
};

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pl = cubeAt(lerp(520, 270, k), lerp(480, 300, k), lerp(1, 0.5, k));
  const cx = wf(scene, 3, 'cancel');
  const X = 560;
  return (
    <>
      <Stage><CubeG {...pl} vc={EX} ek={EXE} /></Stage>
      <EqSplit x={X} y={165} size={60} parts={[[T`\textcolor{#d92d5a}{\text{red corners: } k\quad}`, wf(scene, 0, 'say')], [T`\textcolor{#2f6fe4}{\text{blue corners: } 8 - \textcolor{#d92d5a}{k}}`, wf(scene, 0, 'and')]]} />
      <EqSplit x={X} y={255} size={60} color={RC} strike={{ part: 1, at: cx }} parts={[[T`2 \cdot (\text{red edges})`, wf(scene, 1, 'two')], [T`{}+ (\text{mixed})`, wf(scene, 1, 'plus')], [T`= 3k`, wf(scene, 1, 'equals')]]} />
      <EqSplit x={X} y={345} size={60} color={BC} strike={{ part: 1, at: cx }} parts={[[T`2 \cdot (\text{blue edges})`, wf(scene, 2, 'two')], [T`{}+ (\text{mixed})`, wf(scene, 2, 'plus')], [T`= 3(8 - k)`, wf(scene, 2, 'equals')]]} />
      <EqSplit x={X} y={440} size={60} parts={[[T`2 \cdot (\text{red} - \text{blue})`, wf(scene, 3, 'two')], [T`= 6k`, wf(scene, 3, 'six')], [T`{}- 24`, wf(scene, 3, 'twenty-four')]]} />
      <EqSplit x={X} y={535} size={64} box={GRN} parts={[[T`\text{red} - \text{blue} =`, wf(scene, 4, 'red')], [T`3(k - 4)`, wf(scene, 4, 'three')]]} />
      <Chip x={X} y={665} start={wf(scene, 5, 'five')} color={GRN} size={56}>k = 5</Chip>
      <EqSplit x={X + 260} y={660} parts={[[T`5 - 2 =`, wf(scene, 5, 'two')], [T`3`, wf(scene, 5, 'is', 0, 0, 1)]]} size={64} />
      <EqSplit x={X} y={750} parts={[[T`3 \times (5 - 4) =`, wf(scene, 5, 'times')], [T`3 \times 1`, wf(scene, 5, 'one')], [WK(OK), wf(scene, 5, 'one')]]} size={64} />
    </>
  );
};

// ---------- solution 1: counting ----------
const NX = (k: number) => 160 + 200 * k;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const ty = 370;
  const tk = [wf(scene, 0, 'k'), wf(scene, 0, 'k'), wf(scene, 0, 'k'), wf(scene, 0, 'k'), wf(scene, 0, 'four'), wf(scene, 0, 'five'), wf(scene, 0, 'six'), wf(scene, 0, 'seven'), wf(scene, 0, 'eight')];
  const p = ease(f, wf(scene, 0, 'k'), 22);
  const card = (k: number, tb: number, tv: number, tl: number, lab: string, binomTex: string, valTex: string) => (
    <>
      <Card x={NX(k) - 95} y={470} w={190} h={275} start={tb} color={RC} />
      <Eq x={NX(k)} y={480} center start={tb} tex={binomTex} size={56} />
      <Eq x={NX(k)} y={650} center start={tv} tex={valTex} size={56} color={RC} />
      <Label x={NX(k)} y={755} start={tl} size={48} color={RC}>{lab}</Label>
    </>
  );
  return (
    <>
      <EqSplit x={100} y={135} size={64} box={GRN} parts={[[T`\text{red} - \text{blue} =`, 0], [T`3(k - 4)`, 0]]} />
      {/* number line */}
      <div style={{ position: 'absolute', left: NX(0), top: ty - 4, width: (NX(8) - NX(0)) * p, height: 8, borderRadius: 4, background: MC }} />
      {Array.from({ length: 9 }, (_, k) => {
        const shown = p > 0.01 && NX(k) - NX(0) <= (NX(8) - NX(0)) * p + 1;
        const lit = k >= 5 && f >= tk[k];
        const on = k >= 4 ? f >= tk[k] : f >= tk[0];
        return (
          <div key={k} style={{ opacity: shown ? 1 : 0 }}>
            <div style={{ position: 'absolute', left: NX(k) - 3, top: ty - 17, width: 6, height: 34, borderRadius: 3, background: lit ? RC : MC }} />
            {lit && <div style={{ position: 'absolute', left: NX(k) - 24, top: ty - 24, width: 48, height: 48, borderRadius: '50%', background: RC, transform: `scale(${Math.min(1.1, pop(f, tk[k]))})`, boxShadow: '0 4px 12px rgba(217,45,90,0.4)' }} />}
            <div style={{ position: 'absolute', left: NX(k) - 50, top: ty + 30, width: 100, textAlign: 'center', fontSize: 56, fontWeight: 900, color: lit ? RC : C.muted, opacity: on ? 1 : 0 }}>{k}</div>
          </div>
        );
      })}
      <Eq x={1460} y={235} center start={wf(scene, 0, 'bigger')} tex={T`\textcolor{#d92d5a}{\text{red wins: } k > 4}`} size={60} />
      {/* L2: the four counts */}
      {card(5, wf(scene, 1, 'eight'), wf(scene, 1, 'fifty-six'), wf(scene, 1, 'five'), '5 red', T`\dbinom{8}{5}`, T`= 56`)}
      {card(6, wf(scene, 1, 'eight', 0, 0, 1), wf(scene, 1, 'twenty-eight'), wf(scene, 1, 'six'), '6 red', T`\dbinom{8}{6}`, T`= 28`)}
      {card(7, wf(scene, 1, 'seven'), wf(scene, 1, 'eight', 0, 0, 2), wf(scene, 1, 'seven'), '7 red', T`\dbinom{8}{7}`, T`= 8`)}
      {card(8, wf(scene, 1, 'all'), wf(scene, 1, 'one'), wf(scene, 1, 'all'), 'all red', T`\dbinom{8}{8}`, T`= 1`)}
      {/* L3-L5: the sum and the fraction */}
      <EqSplit x={60} y={475} size={64} parts={[[T`56`, wf(scene, 2, 'fifty-six')], [T`{}+ 28`, wf(scene, 2, 'twenty-eight')], [T`{}+ 8`, wf(scene, 2, 'eight')], [T`{}+ 1`, wf(scene, 2, 'one')], [T`= 93`, L5]]} lastColor={OK} />
      <Label x={60} y={590} center={false} start={wf(scene, 3, 'out')} size={56}>out of 256 colorings</Label>
      {f >= L4 && (
        <>
          <div style={{ position: 'absolute', left: 710, top: 555, width: 280, height: 96, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${f >= L5 ? 'transparent' : MC}`, opacity: ease(f, L4, 10) }} />
          <div style={{ position: 'absolute', left: 710, top: 668, width: 280, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, L4, 10) }} />
          <Eq x={850} y={690} center start={L4 + 4} tex={T`256`} size={80} />
        </>
      )}
      <div style={{ position: 'absolute', left: 710, top: 548, width: 280, textAlign: 'center', opacity: ease(f, L5, 8), transform: `scale(${Math.min(1.1, pop(f, L5))})` }}>
        <Tex tex={T`93`} size={90} color={OK} />
      </div>
      <Chip x={60} y={700} start={L5} color={OK} size={56}>Choice C ✓</Chip>
      <Confetti x={850} y={560} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: swap the colors ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const plL = cubeAt(450, 370, 0.6), plR = cubeAt(1470, 370, 0.6);
  const tR = wf(scene, 0, 'swap');
  const tf = wf(scene, 0, 'blue');
  const vcR: VK[] = [], vxR: number[] = [];
  EX.forEach((k, i) => {
    const p = ease(f, tf + i * 6, 14);
    vcR.push(p > 0.5 ? swapV(k) : k);
    vxR.push(p > 0 && p < 1 ? Math.max(0.12, Math.abs(Math.cos(Math.PI * p))) : 1);
  });
  const eqW = 560;
  return (
    <>
      <Win from={0} to={L4}>
        <Stage>
          <CubeG {...plL} vc={EX} ek={EXE} />
          {f >= tR && <CubeG {...plR} vc={vcR} vx={vxR} ek={autoEk(vcR)} vp={EX.map(() => Math.min(1.1, pop(f, tR)))} />}
          <line x1={960} y1={240} x2={960} y2={540} stroke={VIO} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, 0, 12)} />
        </Stage>
        <Label x={960} y={160} start={tR} size={52} color={VIO}>swap red ↔ blue</Label>
        <Eq x={450} y={520} center start={wf(scene, 1, 'trade')} tex={T`5 \text{ red}, 2 \text{ blue}`} size={60} />
        <Eq x={1470} y={520} center start={wf(scene, 1, 'trade')} tex={T`2 \text{ red}, 5 \text{ blue}`} size={60} />
        <Label x={60} y={607} center={false} start={wf(scene, 1, 'red', 0, 0, 1)} size={52} color={RC}>red wins</Label>
        <Bar x={330} y={615} w={eqW} start={wf(scene, 1, 'red', 0, 0, 1)} color={RC} />
        <Label x={60} y={687} center={false} start={wf(scene, 1, 'blue', 0, 0, 1)} size={52} color={BC}>blue wins</Label>
        <Bar x={330} y={695} w={eqW} start={wf(scene, 1, 'blue', 0, 0, 1)} color={BC} />
        <Label x={60} y={767} center={false} start={wf(scene, 2, 'tie')} size={52} color={MC}>tie</Label>
        <Bar x={330} y={775} w={300} start={wf(scene, 2, 'tie')} color={MC} />
        <EqSplit x={980} y={600} size={60} parts={[[T`\text{tie} \Leftrightarrow k = 4`, wf(scene, 2, 'four')]]} />
        <EqSplit x={980} y={675} size={52} parts={[[T`\dbinom{8}{4} =`, wf(scene, 2, 'eight')], [T`70`, wf(scene, 2, 'seventy')]]} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={560} y={250} size={92} parts={[[T`256 - 70 =`, wf(scene, 3, 'seventy')], [T`186`, wf(scene, 3, 'eighty-six')]]} />
        <EqSplit x={560} y={400} size={92} parts={[[T`186 \div 2 =`, wf(scene, 3, 'half')], [T`93`, wf(scene, 3, 'ninety-three')]]} lastColor={OK} />
        <Chip x={560} y={570} start={wf(scene, 3, 'same')} color={OK} size={60}>Same answer!</Chip>
      </Win>
      <Card x={300} y={230} w={1320} h={470} start={L5} color={VIO} />
      <Label x={960} y={270} start={L5 + 10} size={62} weight={900}>Pick this one when</Label>
      <Label x={960} y={390} start={wf(scene, 4, 'color')} size={60} weight={900} color={VIO}>a color swap is a perfect mirror</Label>
      <Label x={960} y={510} start={wf(scene, 4, 'ties')} size={60} weight={900} color={VIO}>and ties are easy to count</Label>
    </>
  );
};

// ---------- traps ----------
const TrapHdr: React.FC<{ letter: string; tex: string; start: number; end: number }> = ({ letter, tex, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 150, top: 185, height: 175, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 40px', borderRadius: 88, background: ERR, color: '#fff', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap',
      transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {letter}<Tex tex={tex} size={60} color="#fff" />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hdr = (letter: string, tex: string, s: number, e: number) => <TrapHdr key={letter} letter={letter} tex={tex} start={s} end={e} />;
  const rows: [string, number, string][] = [['red wins', 380, RC], ['blue wins', 465, BC], ['tie', 550, MC]];
  const tieAt = wf(scene, 0, 'forget');
  const allRed = Array<VK>(8).fill('r');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      <Card x={100} y={165} w={1700} h={650} start={L[4]} color={OK} />
      {hdr('D', T`\dfrac{1}{2}`, 4, L[1])}
      {hdr('A', T`\dfrac{35}{128}`, L[1] + 4, L[2])}
      {hdr('E', T`\dfrac{163}{256}`, L[2] + 4, L[3])}
      {hdr('B', T`\dfrac{23}{64}`, L[3] + 6, INF)}
      {/* D */}
      {rows.map(([lab, y, c], i) => (
        <div key={lab}>
          <Label x={150} y={y - 6} center={false} start={wf(scene, 0, 'swap') + i * 6} end={L[1]} size={52} color={c}>{lab}</Label>
          <Bar x={430} y={y} w={i === 2 ? 300 : 520} start={wf(scene, 0, 'swap') + i * 6} end={L[1]} color={c} />
        </div>
      ))}
      <Win from={tieAt - 4} to={L[1]}><div style={{ position: 'absolute', left: 420, top: 567, width: 320, height: 10, borderRadius: 5, background: ERR, transform: 'rotate(-2deg)' }} /></Win>
      <EqSplit x={1080} y={450} end={L[1]} size={72} parts={[[WC('forgot the', ERR), tieAt], [WC('70', ERR), wf(scene, 0, 'seventy')], [WC('ties', ERR), wf(scene, 0, 'ties')]]} />
      {/* A */}
      <EqSplit x={150} y={380} end={L[2]} size={76} parts={[[T`\dfrac{35}{128} =`, wf(scene, 1, 'thirty-five')], [T`\dfrac{70}{256}`, wf(scene, 1, 'seventy')]]} />
      <Label x={150} y={570} center={false} start={wf(scene, 1, 'tie')} end={L[2]} size={60} color={ERR}>the tie chance</Label>
      {/* E */}
      <Chip x={150} y={380} start={wf(scene, 2, 'four')} end={L[3]} color={ERR} soft size={60}><Tex tex={T`k \ge 4`} size={60} color={ERR} /></Chip>
      <Label x={520} y={388} center={false} start={wf(scene, 2, 'sneaks')} end={L[3]} size={60} color={ERR}>ties sneak in</Label>
      <EqSplit x={150} y={530} end={L[3]} size={64} parts={[[T`93 + 70 =`, wf(scene, 2, 'seventy')], [T`163`, wf(scene, 2, 'sixty-three')]]} />
      {/* B */}
      <EqSplit x={150} y={380} end={L[4]} size={76} parts={[[T`\dfrac{92}{256}`, wf(scene, 3, 'ninety-two')], [T`= \dfrac{23}{64}`, wf(scene, 3, 'twenty-three')]]} />
      <Label x={150} y={570} center={false} start={wf(scene, 3, 'leaves')} end={L[4]} size={60} color={ERR}>left out the all-red cube</Label>
      {/* all red */}
      <Win from={L[4]} to={INF}>
        <Stage><CubeG {...cubeAt(1450, 560, 0.8)} vc={allRed} ek={Array<EK>(12).fill('r')} /></Stage>
        <Label x={150} y={360} center={false} start={wf(scene, 4, 'eight')} size={60}>8 red corners</Label>
        <Label x={150} y={455} center={false} start={wf(scene, 4, 'twelve')} size={60} color={RC}>12 red edges</Label>
        <Label x={150} y={550} center={false} start={wf(scene, 4, 'zero')} size={60} color={BC}>0 blue edges</Label>
        <Chip x={150} y={660} start={wf(scene, 4, 'counts')} color={OK} size={60}>counts ✓</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      Each corner is colored red or blue by a coin flip. What is the probability that there are more red edges than blue edges?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage><CubeG {...prismAt(560, 500, 1)} vc={Array<VK>(6).fill('q')} edges={PRISM_E} pos={PP} vr={36} /></Stage>
    <Chip x={1000} y={185} start={wf(scene, 0, 'six')} color={GRN} size={56}>6 corners</Chip>
    <Chip x={1000} y={285} start={wf(scene, 0, 'three')} color={VIO} soft size={56}>3 edges each</Chip>
    <VQ x={900} y={430} w={950} start={at(scene, 1)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stage><CubeG {...prismAt(330, 520, 1)} vc={Array<VK>(6).fill('q')} edges={PRISM_E} pos={PP} vr={36} /></Stage>
    <VQ x={600} y={330} w={730} start={0} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const VX = (k: number) => 300 + 220 * k;
  const ty = 480;
  const tk = [wf(scene, 1, 'so'), wf(scene, 1, 'so'), wf(scene, 1, 'so'), wf(scene, 1, 'so'), 0, 0, 0].map((t, i) => (i >= 4 ? [0, 0, 0, 0, wf(scene, 1, 'four'), wf(scene, 1, 'five'), wf(scene, 1, 'six')][i] : t));
  const p = ease(f, at(scene, 1), 22);
  return (
    <>
      <Win from={0} to={L4}>
        <Stage><CubeG {...prismAt(230, 320, 0.5)} vc={Array<VK>(6).fill('n')} edges={PRISM_E} pos={PP} vr={36} /></Stage>
        <EqSplit x={540} y={235} size={64} box={GRN} parts={[[T`\text{red} - \text{blue} =`, wf(scene, 0, 'red')], [T`3(k - 3)`, wf(scene, 0, 'three')]]} />
        <div style={{ position: 'absolute', left: VX(0), top: ty - 4, width: (VX(6) - VX(0)) * p, height: 8, borderRadius: 4, background: MC }} />
        {Array.from({ length: 7 }, (_, k) => {
          const lit = k >= 4 && f >= tk[k];
          const shown = p > 0.01 && VX(k) - VX(0) <= (VX(6) - VX(0)) * p + 1;
          return (
            <div key={k} style={{ opacity: shown ? 1 : 0 }}>
              <div style={{ position: 'absolute', left: VX(k) - 3, top: ty - 17, width: 6, height: 34, borderRadius: 3, background: lit ? RC : MC }} />
              {lit && <div style={{ position: 'absolute', left: VX(k) - 24, top: ty - 24, width: 48, height: 48, borderRadius: '50%', background: RC, transform: `scale(${Math.min(1.1, pop(f, tk[k]))})` }} />}
              <div style={{ position: 'absolute', left: VX(k) - 50, top: ty + 30, width: 100, textAlign: 'center', fontSize: 56, fontWeight: 900, color: lit ? RC : C.muted, opacity: k < 4 || f >= tk[k] ? 1 : 0 }}>{k}</div>
            </div>
          );
        })}
        <Eq x={VX(5)} y={350} center start={wf(scene, 1, 'wins')} tex={T`\textcolor{#d92d5a}{\text{red wins}}`} size={60} />
        <Eq x={300} y={600} start={wf(scene, 2, 'fifteen', 0, -6)} tex={T`\dbinom{6}{4} + \dbinom{6}{5} + \dbinom{6}{6}`} size={60} />
        <EqSplit x={1000} y={600} size={64} parts={[[T`15`, wf(scene, 2, 'fifteen')], [T`{}+ 6`, wf(scene, 2, 'six')], [T`{}+ 1`, wf(scene, 2, 'one')], [T`= 22`, wf(scene, 2, 'twenty-two')]]} />
        <EqSplit x={1000} y={730} size={64} parts={[[T`2^6 =`, wf(scene, 2, 'two')], [T`64`, wf(scene, 2, 'sixty-four')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={430} y={330} start={L4 + 2} tex={T`\dfrac{22}{64}`} size={120} />
        <Eq x={760} y={345} start={wf(scene, 3, 'simplifies')} tex={T`\xrightarrow{\text{simplify}}`} size={88} />
        <Eq x={1230} y={345} start={wf(scene, 3, 'simplifies')} tex={T`=`} size={100} />
        <div style={{ position: 'absolute', left: 1360, top: 295, width: 300, height: 170, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${f >= at(scene, 4) ? 'transparent' : MC}`, opacity: ease(f, wf(scene, 3, 'simplifies'), 10) }} />
        <div style={{ position: 'absolute', left: 1360, top: 295, width: 300, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 4), 8), transform: `scale(${Math.min(1.1, pop(f, at(scene, 4)))})` }}>
          <Tex tex={T`\dfrac{11}{32}`} size={130} color={OK} />
        </div>
        <Confetti x={1510} y={380} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = cubeAt(520, 450, 0.85);
  const t = wf(scene, 0, 'edge', 0, 0, 0);
  return (
    <>
      <Stage><CubeG {...pl} vc={['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n']} ends={{ 5: ease(f, t, 10) }} ring={f >= t ? 5 : undefined} /></Stage>
      <EqSplit x={960} y={290} size={64} box={GRN} parts={[[T`\text{red} - \text{blue} =`, wf(scene, 0, 'every')], [T`3(k - 4)`, wf(scene, 0, 'every')]]} />
      <Label x={960} y={470} center={false} w={880} start={wf(scene, 0, 'tie')} size={56} weight={800}>Same number of edges at every corner → count edge ends</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Happy coloring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-example': Example,
  'sol1-rule': Rule,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a cube with 5 red / 3 blue corners, edges colored by the rule. No answer, no choices.
const THUMB_V: VK[] = ['r', 'b', 'b', 'r', 'b', 'r', 'r', 'r'];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: RC }}>Which Color</span>, <span key="b" style={{ color: BC }}>Wins?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      <CubeG tx={330 - 925 * 1.05} ty={280 - 495 * 1.05} s={1.05} vc={THUMB_V} ek={autoEk(THUMB_V)} thick={1.3} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
