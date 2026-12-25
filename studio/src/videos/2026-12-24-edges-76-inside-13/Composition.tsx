import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-edges-76-inside-13';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const GREY = '#8a91a0';
const INK = C.ink;

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const xx = vc('x');
const yy = vc('y');
const W = (t: string, color: string = INK) => <span style={{ fontSize: 52, fontWeight: 800, color }}>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; from?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX row that swaps to the next step at each frame (steps share a layout via \phantom). */
const EqSteps: React.FC<{ x: number; y: number; steps: [string, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, steps, size = 60, center = false, color = INK, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < steps[0][1] || f >= end) return null;
  let cur = 0;
  steps.forEach(([, s], i) => { if (f >= s) cur = i; });
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})`, ...fadeUp(f, steps[0][1], 10), opacity: ease(f, steps[0][1], 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={steps[cur][0]} size={size} color={color} />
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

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


const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;
const fr = (s: Scene, i: number, t: number) => at(s, i, t);
const tc = (color: string, s: string | number) => T`\textcolor{${color}}{${s}}`;

// ---------- the box (off-scale, or true-shape via `vec`) ----------
type Vec = [number, number];
type Vecs = { a: Vec; b: Vec; c: Vec };
const VEC: Vecs = { a: [120, -90], b: [-600, 0], c: [0, 160] };
const TRUE_346: Vecs = { a: [48, -36], b: [-80, 0], c: [0, 240] }; // 3 x 4 x 12 at 20 px
const TRUE_296: Vecs = { a: [32, -24], b: [-180, 0], c: [0, 120] }; // 2 x 9 x 6 at 20 px
type FaceKey = 'top' | 'bottom' | 'front' | 'back' | 'left' | 'right';
type P3 = [number, number, number];
const FACES: Record<FaceKey, { k: 'ab' | 'ac' | 'bc'; v: P3[] }> = {
  top: { k: 'ab', v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  bottom: { k: 'ab', v: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]] },
  front: { k: 'bc', v: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]] },
  back: { k: 'bc', v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  right: { k: 'ac', v: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]] },
  left: { k: 'ac', v: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
};
const FC = { ab: '#14b8a6', ac: AMB, bc: VIO };
const GC = [BLU, GRN, AMB]; // edge groups a, b, c
const EDGES: { g: number; p: P3; q: P3; hid: boolean }[] = [];
for (let g = 0; g < 3; g++) for (const u of [0, 1]) for (const v of [0, 1]) {
  const [p, q]: P3[] = g === 0 ? [[u, v, 0], [u, v, 1]] : g === 1 ? [[0, u, v], [1, u, v]] : [[u, 0, v], [u, 1, v]];
  EDGES.push({ g, p, q, hid: u === 1 && v === 1 });
}
type FaceSpec = { at: number; end?: number; color?: string; alpha?: number };
type BoxProps = {
  x0: number; y0: number; s?: number; vec?: Vecs; from?: number; still?: boolean;
  edgesAt?: number[]; litEnd?: number; grpAt?: number[];
  diagAt?: number; tri?: [number, number];
  faces?: Partial<Record<FaceKey, FaceSpec>>;
  marks?: { face: FaceKey; text: string; at: number; color?: string; size?: number }[];
  lab?: { a?: [string, number]; b?: [string, number]; c?: [string, number]; d?: [string, number] };
};
const BoxFig: React.FC<BoxProps> = ({ x0, y0, s = 1, vec = VEC, from = 0, still = false, edgesAt, litEnd = INF, grpAt, diagAt = INF, tri, faces = {}, marks = [], lab = {} }) => {
  const now = useCurrentFrame();
  const f = still ? 1e6 : now;
  const P = ([i, j, k]: P3): Vec => [x0 + s * (i * vec.b[0] + j * vec.c[0] + k * vec.a[0]), y0 + s * (i * vec.b[1] + j * vec.c[1] + k * vec.a[1])];
  const mid = (p: P3, q: P3): Vec => { const A = P(p), B = P(q); return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; };
  const pts = (v: P3[]) => v.map((p) => P(p).join(',')).join(' ');
  const cen = (key: FaceKey): Vec => { const v = FACES[key].v.map(P); return [v.reduce((t, p) => t + p[0], 0) / 4, v.reduce((t, p) => t + p[1], 0) / 4]; };
  const order: FaceKey[] = ['bottom', 'left', 'back', 'top', 'right', 'front'];
  const A = P([1, 1, 0]), B = P([0, 0, 1]), D = P([0, 1, 1]);
  const dp = ease(f, diagAt, 18);
  const op = ease(f, from, 12);
  const lit = (i: number) => edgesAt !== undefined && f >= edgesAt[i] && f < litEnd;
  const Tag: React.FC<{ at: [string, number]; xy: Vec; color: string; pill?: boolean }> = ({ at: [t, a], xy, color, pill }) => (f < a ? null : (
    <div style={{ position: 'absolute', left: xy[0], top: xy[1], transform: `translate(-50%,-50%) scale(${pop(f, a)})`, fontSize: 52, fontWeight: 900, color, fontStyle: pill ? 'normal' : 'italic', background: pill ? '#fff' : 'transparent', border: pill ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pill ? '0 22px' : 0, whiteSpace: 'nowrap', opacity: ease(f, a, 6) }}>{t}</div>
  ));
  const ma = mid([0, 1, 0], [0, 1, 1]), mb = mid([0, 1, 0], [1, 1, 0]), mc = mid([1, 0, 0], [1, 1, 0]), md = mid([1, 1, 0], [0, 0, 1]);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {order.map((k) => {
          const fs = faces[k];
          if (!fs || f < fs.at) return null;
          const col = fs.color ?? FC[FACES[k].k];
          return <polygon key={k} points={pts(FACES[k].v)} fill={col} fillOpacity={(fs.alpha ?? 0.4) * ease(f, fs.at, 12) * (1 - (fs.end === undefined ? 0 : ease(f, fs.end, 10)))} />;
        })}
        {EDGES.map((e, i) => {
          const a = P(e.p), b = P(e.q);
          const on = lit(i), gr = grpAt !== undefined && f >= grpAt[e.g];
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={on ? GRN : gr ? GC[e.g] : e.hid ? '#b6bdcc' : INK} strokeWidth={on || gr ? 11 : e.hid ? 4 : 6} strokeLinecap="round" strokeDasharray={e.hid && !on && !gr ? '10 9' : undefined} />;
        })}
        {f >= diagAt && <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * dp} y2={A[1] + (B[1] - A[1]) * dp} stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeDasharray="22 12" />}
        {tri && f >= tri[0] && <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} stroke={RED} strokeWidth={11} strokeLinecap="round" opacity={ease(f, tri[0], 10)} />}
        {tri && f >= tri[1] && <line x1={D[0]} y1={D[1]} x2={B[0]} y2={B[1]} stroke={AMB} strokeWidth={11} strokeLinecap="round" opacity={ease(f, tri[1], 10)} />}
      </svg>
      {marks.map((m, i) => f < m.at ? null : (
        <div key={i} style={{ position: 'absolute', left: cen(m.face)[0], top: cen(m.face)[1], transform: 'translate(-50%,-50%)', fontSize: m.size ?? 56, fontWeight: 900, color: m.color ?? INK, opacity: ease(f, m.at, 8), whiteSpace: 'nowrap', textShadow: '0 0 8px #fff, 0 0 8px #fff' }}>{m.text}</div>
      ))}
      {lab.a && <Tag at={lab.a} xy={[ma[0] + 34, ma[1] + 38]} color={VIO} />}
      {lab.b && <Tag at={lab.b} xy={[mb[0], mb[1] + 54]} color={VIO} />}
      {lab.c && <Tag at={lab.c} xy={[mc[0] - 54, mc[1]]} color={VIO} />}
      {tri && <Tag at={['d', tri[0]]} xy={[A[0] + (D[0] - A[0]) * 0.74, A[1] + (D[1] - A[1]) * 0.74 - 42]} color={RED} />}
      {lab.d && <Tag at={lab.d} xy={md} color={VIO} pill />}
    </div>
  );
};

// ---------- the big square, cut into nine pieces ----------
const SZ = [155, 207, 258];
const PAIR_OF = [[[0, 1], [1, 0]], [[0, 2], [2, 0]], [[1, 2], [2, 1]]];
const PNAME = ['ab', 'ac', 'bc'];
const LET = ['a', 'b', 'c'];
const cum = (n: number, sc: number) => SZ.slice(0, n).reduce((t, v) => t + v, 0) * sc;
type SqOpts = { drawAt?: number; letters?: number; splitAt?: number; sqAt?: number; sqRed?: number; allRed?: number; pairAt?: number[]; rectOut?: number; sqFade?: number };
const Sq: React.FC<{ ox: number; oy: number; sc?: number } & SqOpts> = ({ ox, oy, sc = 1, drawAt = 0, letters = INF, splitAt = INF, sqAt = INF, sqRed = INF, allRed = INF, pairAt = [INF, INF, INF], rectOut = INF, sqFade = INF }) => {
  const f = useCurrentFrame();
  const side = 620 * sc;
  const tiles: React.ReactNode[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const isSq = r === c;
    const k = isSq ? -1 : PAIR_OF.findIndex((pp) => pp.some(([a, b]) => a === r && b === c));
    const red = isSq && f >= sqRed, grey = isSq && f >= sqAt && !red;
    const on = isSq ? red || grey : f >= pairAt[k];
    const col = red ? RED : grey ? GREY : FC[PNAME[k] as 'ab'];
    const bg = red ? 'rgba(239,67,67,0.30)' : grey ? 'rgba(138,145,160,0.28)' : on ? col + '66' : 'transparent';
    const o = (isSq ? 1 - 0.85 * ease(f, sqFade, 14) : 1 - ease(f, rectOut, 8)) * ease(f, splitAt, 10);
    tiles.push(
      <div key={`${r}${c}`} style={{ position: 'absolute', left: cum(c, sc), top: cum(r, sc), width: SZ[c] * sc, height: SZ[r] * sc, boxSizing: 'border-box', border: `3px solid ${INK}`, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, fontSize: 48, fontWeight: 900, color: col, fontStyle: 'italic' }}>
        {on ? (isSq ? `${LET[r]}²` : PNAME[k]) : ''}
      </div>,
    );
  }
  return (
    <div style={{ position: 'absolute', left: ox, top: oy, width: side, height: side }}>
      <div style={{ position: 'absolute', inset: -3, border: `6px solid ${f >= allRed ? RED : INK}`, borderRadius: 4, background: f >= allRed ? 'rgba(239,67,67,0.12)' : 'transparent', opacity: ease(f, drawAt, 14) }} />
      {tiles}
      {f >= letters && LET.map((l, i) => (
        <div key={l} style={{ opacity: ease(f, letters + i * 6, 10) }}>
          <div style={{ position: 'absolute', left: cum(i, sc), top: -76, width: SZ[i] * sc, textAlign: 'center', fontSize: 52, fontWeight: 900, fontStyle: 'italic', color: VIO }}>{l}</div>
          <div style={{ position: 'absolute', left: -60, top: cum(i, sc) + (SZ[i] * sc) / 2 - 34, width: 50, textAlign: 'center', fontSize: 52, fontWeight: 900, fontStyle: 'italic', color: VIO }}>{l}</div>
          {i > 0 && <><div style={{ position: 'absolute', left: cum(i, sc) - 2, top: -16, width: 4, height: 16, background: INK }} /><div style={{ position: 'absolute', left: -16, top: cum(i, sc) - 2, width: 16, height: 4, background: INK }} /></>}
        </div>
      ))}
    </div>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y?: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ y = 150, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      The straight line through the inside of a box from one corner to the opposite corner is {mk(m1, '13 long')}. The 12 edges of the box have a {mk(m2, 'total length of 76')}. What is the {mk(m3, 'surface area')} of the box?
    </div>
  );
};
const CHOICES = [['A', '96'], ['B', '169'], ['C', '192'], ['D', '361'], ['E', '384']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; redAt?: Record<number, number>; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, redAt = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const gp = green ? pop(f, greenAt) : red ? pop(f, redAt[i]) : 1;
        const hot = green || red;
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: hot ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: hot ? '#fff' : VIO, marginRight: 14 }}>{l}</span>{v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <BoxFig x0={1240} y0={420} diagAt={fr(scene, 0, 0.12)} edgesAt={EDGES.map((_, i) => fr(scene, 0, 0.35 + i * 0.04))} />
    <Chip x={1440} y={200} start={fr(scene, 0, 0.5)} color={GRN} size={56}>12 edges</Chip>
    <Chip x={1000} y={700} center start={fr(scene, 0, 0.8)} color={VIO} size={72}>surface = ?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 0.2, 0.4, 0.6, 0.8].map((t) => fr(scene, 4, t));
  const L4 = fr(scene, 3, 0);
  return (
    <>
      <QCard sz={50} start={fr(scene, 1, 0)} m1={fr(scene, 2, 0.5)} m2={fr(scene, 3, 0.55)} m3={fr(scene, 3, 0.85)} />
      <BoxFig x0={1000} y0={540} s={0.85} diagAt={fr(scene, 2, 0.15)} lab={{ d: ['13', fr(scene, 2, 0.6)] }}
        edgesAt={EDGES.map((_, i) => L4 + 4 + i * 2)} litEnd={fr(scene, 3, 0.8)}
        faces={{ top: { at: fr(scene, 3, 0.85) }, right: { at: fr(scene, 3, 0.85) }, front: { at: fr(scene, 3, 0.85) } }} />
      <Chip x={1240} y={560} start={fr(scene, 3, 0.4)} color={GRN} soft size={48}>12 edges: 76 in total</Chip>
      <ChoiceRow x={120} y={730} size={56} pulses={pulses} start={fr(scene, 4, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x6 = [200, 200, 200, 200, 50, 50];
  const k6 = ['top', 'bottom', 'front', 'back', 'right', 'left'] as FaceKey[];
  let xx = 520;
  return (
    <>
      <BoxFig x0={900} y0={400} s={0.8}
        faces={{ top: { at: fr(scene, 0, 0.3) }, front: { at: fr(scene, 0, 0.45) }, right: { at: fr(scene, 0, 0.6) }, bottom: { at: fr(scene, 0, 0.7) }, back: { at: fr(scene, 0, 0.8) }, left: { at: fr(scene, 0, 0.9) } }}
        lab={{ a: ['a', fr(scene, 1, 0.45)], b: ['b', fr(scene, 1, 0.65)], c: ['c', fr(scene, 1, 0.85)] }} />
      <Label x={960} y={600} start={fr(scene, 0, 0.35)} size={56} weight={900} color={GRN}>6 faces</Label>
      {x6.map((w, i) => {
        const x = xx; xx += w + 40;
        const col = FC[FACES[k6[i]].k];
        const st = fr(scene, 0, 0.35 + i * 0.1);
        return <div key={i} style={{ position: 'absolute', left: x, top: 690, width: w, height: i < 4 ? 50 : 54, background: col + '88', border: `4px solid ${col}`, borderRadius: 6, boxSizing: 'border-box', opacity: ease(f, st, 10) }} />;
      })}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={120} sz={48} />
    <ChoiceRow x={60} y={410} size={48} />
    <BoxFig x0={780} y0={660} s={0.9} diagAt={0} lab={{ d: ['13', 0] }} />
    <Countdown scene={scene} seconds={5} x={1480} y={602} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const clue = (t: string) => <span style={{ fontSize: 56, fontWeight: 800, color: INK }}>{t}</span>;
const Clues: SceneComponent = ({ scene }) => (
  <>
    <BoxFig x0={1640} y0={470} s={0.85} grpAt={[fr(scene, 0, 0.25), fr(scene, 0, 0.5), fr(scene, 0, 0.75)]} diagAt={fr(scene, 2, 0.1)} tri={[fr(scene, 2, 0.6), fr(scene, 2, 0.82)]}
      lab={{ d: ['13', fr(scene, 2, 0.2)] }} />
    <EqSplit x={100} y={260} parts={[[T`a + b + c =`, fr(scene, 1, 0.1)], [T`\dfrac{76}{4}`, fr(scene, 1, 0.45)], [T`= 19`, fr(scene, 1, 0.8)]]} size={64} />
    <EqSplit x={100} y={430} parts={[[clue('across the bottom:'), fr(scene, 2, 0.6)], [T`a^2 + b^2 = ${tc(RED, 'd^2')}`, fr(scene, 2, 0.68)]]} size={60} />
    <EqSplit x={100} y={530} parts={[[clue('straight up:'), fr(scene, 2, 0.82)], [T`${tc(RED, 'd^2')} + c^2 = 13^2`, fr(scene, 2, 0.88)]]} size={60} />
    <EqSplit x={100} y={670} parts={[[T`a^2 + b^2 + c^2 =`, fr(scene, 3, 0.2)], [T`13^2`, fr(scene, 3, 0.55)], [T`= 169`, fr(scene, 3, 0.8)]]} size={64} />
  </>
);

const Square: SceneComponent = ({ scene }) => {
  const SX = 160, SY = 220, SC = 1;
  const pair = [fr(scene, 4, 0.3), fr(scene, 4, 0.55), fr(scene, 4, 0.8)];
  const out = fr(scene, 5, 0.05);
  const bx = 1560, by = 700, bs = 0.8;
  // flights: pair k, copy m (0 = visible face, 1 = hidden face)
  const fly = [0, 1, 2].flatMap((k) => [0, 1].map((m) => ({ k, m, s0: out + (k * 2 + m) * 9 })));
  const DUR = 34;
  const FK: FaceKey[][] = [['top', 'bottom'], ['right', 'left'], ['front', 'back']];
  const vb = [-600, 0], vc = [0, 160], va = [120, -90];
  const Pb = (i: number, j: number, k: number): Vec => [bx + bs * (i * vb[0] + j * vc[0] + k * va[0]), by + bs * (i * vb[1] + j * vc[1] + k * va[1])];
  const cen = (key: FaceKey): Vec => { const v = FACES[key].v.map(([i, j, k]) => Pb(i, j, k)); return [v.reduce((t, p) => t + p[0], 0) / 4, v.reduce((t, p) => t + p[1], 0) / 4]; };
  const faces: Partial<Record<FaceKey, FaceSpec>> = {};
  fly.forEach(({ k, m, s0 }) => { faces[FK[k][m]] = { at: s0 + DUR - 6 }; });
  const f = useCurrentFrame();
  return (
    <>
      <Sq ox={SX} oy={SY} sc={SC} drawAt={0} letters={fr(scene, 0, 0.35)} splitAt={fr(scene, 2, 0.15)} sqAt={fr(scene, 3, 0.15)} pairAt={pair} rectOut={out} />
      <Chip x={850} y={SY - 10} start={fr(scene, 0, 0.65)} color={VIO} soft size={56}>side = 19</Chip>
      <EqSplit x={850} y={SY + 120} parts={[[T`19 \times 19 =`, fr(scene, 1, 0.2)], [T`361`, fr(scene, 1, 0.65)]]} size={64} />
      <EqSplit x={850} y={SY + 250} parts={[[T`a^2 + b^2 + c^2 =`, fr(scene, 3, 0.5)], [T`169`, fr(scene, 3, 0.8)]]} size={64} lastColor={GREY} />
      <BoxFig x0={bx} y0={by} s={bs} from={out - 6} faces={faces} />
      {fly.map(({ k, m, s0 }) => {
        const [r, c] = PAIR_OF[k][m];
        const w0 = SZ[c] * SC, h0 = SZ[r] * SC;
        const cx0 = SX + cum(c, SC) + w0 / 2, cy0 = SY + cum(r, SC) + h0 / 2;
        const [tx, ty] = cen(FK[k][m]);
        const q = ease(f, s0, DUR), e = q * q * (3 - 2 * q);
        if (f < s0 || f > s0 + DUR + 6) return null;
        const w = w0 + (90 - w0) * e, h = h0 + (60 - h0) * e;
        return <div key={`${k}${m}`} style={{ position: 'absolute', left: cx0 + (tx - cx0) * e - w / 2, top: cy0 + (ty - cy0) * e - h / 2, width: w, height: h, background: FC[PNAME[k] as 'ab'] + 'aa', border: `4px solid ${FC[PNAME[k] as 'ab']}`, borderRadius: 6, opacity: 1 - ease(f, s0 + DUR - 4, 10) }} />;
      })}
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const rev = fr(scene, 2, 0.1);
  return (
    <>
      <Sq ox={100} oy={230} sc={0.55} splitAt={0} sqAt={0} pairAt={[0, 0, 0]} sqFade={fr(scene, 0, 0.2)} />
      <EqSplit x={560} y={240} parts={[[T`361 - 169`, fr(scene, 0, 0.15)]]} size={80} />
      <Label x={560} y={390} center={false} start={fr(scene, 1, 0.1)} size={64} color={VIO}>surface =</Label>
      <Chip x={560} y={490} start={rev} color={OK} size={100}>192</Chip>
      <Confetti x={800} y={560} start={rev} seed={11} />
      <ChoiceRow x={100} y={760} size={52} greenAt={rev} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => fr(scene, i, t);
  const tint = { top: { at: L(5, 0.25) }, right: { at: L(5, 0.55) }, front: { at: L(5, 0.8) } };
  return (
    <>
      <BoxFig x0={1140} y0={440} s={1.3} vec={TRUE_346} faces={tint} lab={{ a: ['3', L(4, 0.5)], b: ['4', L(4, 0.5)], c: ['12', L(2, 0.8)] }} />
      <Win from={0} to={L(7)}>
        <EqSplit x={100} y={150} parts={[[T`a + b + c = 19`, L(1, 0.3)]]} size={60} />
        <EqSplit x={100} y={240} parts={[[T`a^2 + b^2 + c^2 = 169`, L(1, 0.7)]]} size={60} />
        <EqSplit x={100} y={330} parts={[[T`a, b, c < 13`, L(2, 0.2)], [T`\;\; \text{try } c = 12`, L(2, 0.75)]]} size={60} />
        <EqSplit x={100} y={420} parts={[[T`12^2 = 144`, L(3, 0.15)]]} size={60} />
        <EqSplit x={100} y={510} parts={[[T`a + b = 7, \; a^2 + b^2 = 25`, L(3, 0.6)]]} size={60} />
        <EqSplit x={100} y={600} parts={[[T`3^2 + 4^2 = 9 + 16 = 25`, L(4, 0.35)]]} size={60} lastColor={OK} />
        <EqSplit x={1300} y={470} parts={[[T`${tc(FC.ab, '3 \\times 4 = 12')}`, L(5, 0.3)]]} size={56} />
        <EqSplit x={1300} y={540} parts={[[T`${tc('#b8760a', '3 \\times 12 = 36')}`, L(5, 0.6)]]} size={56} />
        <EqSplit x={1300} y={610} parts={[[T`${tc(VIO, '4 \\times 12 = 48')}`, L(5, 0.85)]]} size={56} />
        <EqSplit x={1300} y={680} parts={[[T`12 + 36 + 48 = 96`, L(6, 0.15)]]} size={56} />
      </Win>
      <Win from={L(6, 0.6)} to={L(7)}>
        <EqSplit x={1260} y={150} parts={[[T`96 \times 2 =`, L(6, 0.65)], [T`192`, L(6, 0.85)]]} size={64} lastColor={OK} />
      </Win>
      <Win from={L(7)} to={INF}>
        <EqSplit x={100} y={250} parts={[[T`361 - 169 =`, L(7, 0.15)], [T`192`, L(7, 0.4)]]} size={72} lastColor={OK} />
        <Label x={100} y={380} center={false} start={L(7, 0.5)} size={56} color={GRN} weight={900}>same clues, same surface</Label>
      </Win>
      <Chip x={100} y={560} start={L(8, 0.1)} color={VIO} soft size={46}>Hunt: friendly edges only</Chip>
      <Chip x={100} y={680} start={L(8, 0.6)} color={GRN} size={46}>Big square: every box</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => fr(scene, i, 0);
  const g = { color: GREY, alpha: 0.35 };
  return (
    <>
      <ChoiceRow x={100} y={735} size={52} redAt={{ 0: L(0) + 4, 1: L(1) + 4, 3: L(2) + 4, 4: L(3) + 4 }} />
      <Win from={L(0)} to={L(1)}>
        <BoxFig x0={640} y0={440} s={0.9} faces={{ top: { at: fr(scene, 0, 0.3) }, right: { at: fr(scene, 0, 0.3) }, front: { at: fr(scene, 0, 0.3) }, bottom: { at: fr(scene, 0, 0.5), ...g }, back: { at: fr(scene, 0, 0.5), ...g }, left: { at: fr(scene, 0, 0.5), ...g } }} />
        <Label x={1000} y={280} center={false} start={fr(scene, 0, 0.3)} size={58} color={RED} weight={900}>each face once</Label>
        <EqSplit x={1000} y={380} parts={[[T`12 + 36 + 48 = 96`, fr(scene, 0, 0.4)]]} size={60} />
        <Label x={1000} y={500} center={false} start={fr(scene, 0, 0.75)} size={56} color={RED}>only half the surface</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Sq ox={1150} oy={220} sc={0.7} splitAt={0} sqRed={fr(scene, 1, 0.2)} />
        <EqSplit x={100} y={260} parts={[[T`13^2 = 169`, fr(scene, 1, 0.2)]]} size={64} />
        <Label x={100} y={390} center={false} start={fr(scene, 1, 0.55)} size={56} color={RED}>just the three squares</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Sq ox={1150} oy={220} sc={0.7} splitAt={0} sqAt={0} pairAt={[0, 0, 0]} allRed={fr(scene, 2, 0.2)} />
        <EqSplit x={100} y={260} parts={[[T`19^2 = 361`, fr(scene, 2, 0.2)]]} size={64} />
        <Label x={100} y={390} center={false} start={fr(scene, 2, 0.5)} size={56} color={RED}>squares still inside</Label>
      </Win>
      <Win from={L(3)} to={INF}>
        <BoxFig x0={640} y0={440} s={0.9} faces={{ top: { at: L(3) + 10 }, right: { at: L(3) + 10 }, front: { at: L(3) + 10 }, bottom: { at: L(3) + 20 }, back: { at: L(3) + 20 }, left: { at: L(3) + 20 } }}
          marks={(['top', 'right', 'front'] as FaceKey[]).map((k) => ({ face: k, text: '×2', at: fr(scene, 3, 0.5), color: RED }))} />
        <EqSplit x={1000} y={300} parts={[[T`192 \times 2 = 384`, fr(scene, 3, 0.3)]]} size={64} />
        <Label x={1000} y={430} center={false} start={fr(scene, 3, 0.6)} size={56} color={RED}>doubled twice</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <BoxFig x0={1240} y0={420} diagAt={fr(scene, 0, 0.2)} lab={{ d: ['11', fr(scene, 0, 0.5)] }} />
    <Chip x={1000} y={640} center start={fr(scene, 0, 0.75)} color={GRN} size={56}>12 edges: 68</Chip>
    <Chip x={1000} y={745} center start={fr(scene, 1, 0.1)} color={VIO} size={64}>surface = ?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <BoxFig x0={900} y0={420} diagAt={0} lab={{ d: ['11', 0] }} />
    <Chip x={600} y={700} start={0} color={GRN} size={52}>12 edges: 68</Chip>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const rev = fr(scene, 3, 0.1);
  return (
    <>
      <EqSplit x={100} y={160} parts={[[T`68 \div 4 =`, fr(scene, 0, 0.3)], [T`17`, fr(scene, 0, 0.6)]]} size={64} />
      <EqSplit x={100} y={260} parts={[[T`17^2 =`, fr(scene, 1, 0.1)], [T`289`, fr(scene, 1, 0.3)]]} size={64} />
      <EqSplit x={100} y={360} parts={[[T`11^2 =`, fr(scene, 1, 0.55)], [T`121`, fr(scene, 1, 0.8)]]} size={64} />
      <Sq ox={1000} oy={230} sc={0.5} splitAt={0} sqAt={0} pairAt={[0, 0, 0]} sqFade={fr(scene, 2, 0.2)} />
      <EqSplit x={100} y={470} parts={[[T`289 - 121 =`, fr(scene, 3, 0.1)], [T`168`, rev]]} size={72} lastColor={OK} />
      <Chip x={100} y={600} start={rev} color={OK} size={80}>Surface = 168</Chip>
      <Confetti x={560} y={680} start={rev} seed={9} />
      <Chime start={lineEnd(scene, 3)} />
      <BoxFig x0={1650} y0={620} vec={TRUE_296} from={fr(scene, 4, 0)} lab={{ a: ['2', fr(scene, 4, 0.2)], b: ['9', fr(scene, 4, 0.2)], c: ['6', fr(scene, 4, 0.2)] }} />
      <EqSplit x={600} y={760} parts={[[T`(18 + 12 + 54) \times 2 = 168`, fr(scene, 4, 0.6)]]} size={60} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = fr(scene, 1, 0), L2 = fr(scene, 2, 0);
  return (
    <>
      <Sq ox={100} oy={230} sc={0.8} splitAt={0} sqAt={fr(scene, 0, 0.3)} pairAt={[fr(scene, 0, 0.5), fr(scene, 0, 0.65), fr(scene, 0, 0.8)]} />
      <Win from={0} to={L2}>
        <EqSplit x={680} y={250} parts={[[T`(a + b + c)^2`, fr(scene, 0, 0.1)]]} size={60} />
        <EqSplit x={680} y={340} parts={[[T`= a^2 + b^2 + c^2 + 2ab + 2ac + 2bc`, fr(scene, 0, 0.4)]]} size={56} />
        <Chip x={680} y={450} start={fr(scene, 1, 0.2)} color={GRN} size={50}>doubled products = six faces</Chip>
        <BoxFig x0={1500} y0={650} s={0.8} from={L1} faces={{ top: { at: L1 + 20 }, bottom: { at: L1 + 30 }, right: { at: L1 + 40 }, left: { at: L1 + 50 }, front: { at: L1 + 60 }, back: { at: L1 + 70 } }} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-clues': Clues,
  'sol1-square': Square,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale box, its inside line and the edge total. No answer, no a, b, c, no 19.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Wrap This', <span key="u" style={{ color: RED }}>Box?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 520 }}>
      <BoxFig still x0={545} y0={190} s={0.85} diagAt={0} faces={{ top: { at: 0 }, right: { at: 0 }, front: { at: 0 } }} lab={{ d: ['13', 0] }} />
      <div style={{ position: 'absolute', left: 330, top: 400, transform: 'translateX(-50%) rotate(-3deg)', background: GRN, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>edges: 76</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
