import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bucket-from-river';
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
const MET = '#8d9ab3';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpP = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// ---------- primitives ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <Stage>{children}</Stage>;
const G: React.FC<{ s?: number; e?: number; o?: number; children: React.ReactNode }> = ({ s = 0, e = INF, o = 1, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <g opacity={o * ease(f, s, 8) * (1 - ease(f, e - 7, 7))}>{children}</g>;
};
const Dot: React.FC<{ p: Pt; color?: string; hollow?: boolean; r?: number; s?: number }> = ({ p, color = GRN, hollow = false, r = 14, s = 0 }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const k = Math.min(1.15, pop(f, s));
  return <circle cx={p[0]} cy={p[1]} r={(hollow ? r + 2 : r) * k} fill={hollow ? '#fff' : color} stroke={color} strokeWidth={hollow ? 6 : 0} />;
};
const HALO = { stroke: '#f6f7fb', strokeWidth: 9, paintOrder: 'stroke', strokeLinejoin: 'round' } as const;
const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; s?: number; e?: number; italic?: boolean; children: React.ReactNode }> = ({
  x, y, size = 56, color = C.ink, anchor = 'start', s = 0, e = INF, italic = false, children,
}) => (
  <G s={s} e={e}>
    <text x={x} y={y} fontSize={size} fontWeight={900} fontStyle={italic ? 'italic' : 'normal'} fill={color} textAnchor={anchor} dominantBaseline="middle" {...HALO}>{children}</text>
  </G>
);
const cut = (pts: Pt[], t: number): Pt[] => {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let rest = Math.max(0, Math.min(1, t)) * (lens.reduce((a, b) => a + b, 0) || 1);
  const out: Pt[] = [pts[0]];
  for (let i = 0; i < lens.length; i++) {
    if (rest >= lens[i]) { out.push(pts[i + 1]); rest -= lens[i]; continue; }
    out.push(lerpP(pts[i], pts[i + 1], lens[i] ? rest / lens[i] : 0));
    break;
  }
  return out;
};
const Path: React.FC<{ pts: Pt[]; prog?: number; color: string; w?: number; dash?: string; op?: number }> = ({ pts, prog = 1, color, w = 8, dash, op = 1 }) => {
  if (prog <= 0 || op <= 0) return null;
  return <polyline points={cut(pts, prog).map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" opacity={op} />;
};
const RA: React.FC<{ c: Pt; d1: Pt; d2: Pt; size?: number; s?: number }> = ({ c, d1, d2, size = 22, s = 0 }) => (
  <G s={s}>
    <polyline points={`${c[0] + d1[0] * size},${c[1] + d1[1] * size} ${c[0] + (d1[0] + d2[0]) * size},${c[1] + (d1[1] + d2[1]) * size} ${c[0] + d2[0] * size},${c[1] + d2[1] * size}`} fill="none" stroke={VIO} strokeWidth={4} />
  </G>
);
const Tick: React.FC<{ a: Pt; b: Pt; n?: number; color?: string; s?: number }> = ({ a, b, n = 1, color = C.ink, s = 0 }) => {
  const m = lerpP(a, b, 0.5);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
  const dx = Math.cos(ang) * 16, dy = Math.sin(ang) * 16;
  const tx = Math.cos(ang - Math.PI / 2) * 8, ty = Math.sin(ang - Math.PI / 2) * 8;
  return (
    <G s={s}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 2;
        return <line key={i} x1={m[0] - dx + tx * o} y1={m[1] - dy + ty * o} x2={m[0] + dx + tx * o} y2={m[1] + dy + ty * o} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </G>
  );
};
const Ring: React.FC<{ p: Pt; s: number; color?: string }> = ({ p, s, color = AMB }) => {
  const f = useCurrentFrame();
  const q = (f - s) / 24;
  if (q < 0 || q > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={18 + 50 * q} fill="none" stroke={color} strokeWidth={8} opacity={1 - q} />;
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 64, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 190, top: y - 100, width: 380, height: 200, borderRadius: 60, whiteSpace: 'nowrap', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic' }}>{children}</span>;

// ---------- Sarah with a bucket ----------
const Sarah: React.FC<{ p: Pt; k?: number }> = ({ p, k = 1.2 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(${k})`}>
    <circle cx={0} cy={-58} r={13} fill="#f2c9a0" stroke="#333" strokeWidth={3} />
    <path d="M-14 -62 Q0 -80 14 -62 Q8 -70 -14 -62 Z" fill="#5b3a29" />
    <path d="M0 -45 L0 -16" stroke={VIO} strokeWidth={13} strokeLinecap="round" />
    <path d="M0 -16 L-9 0 M0 -16 L9 0" stroke="#333" strokeWidth={5} strokeLinecap="round" />
    <path d="M0 -38 L22 -22" stroke="#f2c9a0" strokeWidth={6} strokeLinecap="round" />
    <path d="M14 -22 L42 -22 L38 4 L18 4 Z" fill="#9aa7bd" stroke="#333" strokeWidth={3} strokeLinejoin="round" />
    <path d="M17 -22 Q28 -44 39 -22" fill="none" stroke="#333" strokeWidth={3} />
  </g>
);

// ---------- the river figure (off-scale) ----------
type Geo = { by: number; ax: number; bx: number; ha: number; hb: number; sz?: number };
const FULL: Geo = { by: 720, ax: 320, bx: 1320, ha: 140, hb: 230 };
const SIDE: Geo = { by: 700, ax: 130, bx: 830, ha: 98, hb: 161, sz: 48 };
const COMP: Geo = { by: 740, ax: 170, bx: 970, ha: 112, hb: 184, sz: 48 };
const VAR: Geo = { by: 720, ax: 330, bx: 890, ha: 250, hb: 330 };
const VCOMP: Geo = { by: 740, ax: 250, bx: 754, ha: 225, hb: 297, sz: 48 };
const pts = (g: Geo) => ({ A: [g.ax, g.by - g.ha] as Pt, B: [g.bx, g.by - g.hb] as Pt, Ao: [g.ax, g.by] as Pt, Bo: [g.bx, g.by] as Pt });

const Scenery: React.FC<{ by: number; x0?: number; x1?: number; glow?: number }> = ({ by, x0 = 0, x1 = 1920, glow = 0 }) => (
  <>
    <rect x={x0} y={by - 600} width={x1 - x0} height={600} fill={GRN} opacity={0.07 + 0.2 * glow} />
    <rect x={x0} y={by} width={x1 - x0} height={Math.max(60, 870 - by)} fill="#6fb3ff" opacity={0.25} />
    <line x1={x0} y1={by} x2={x1} y2={by} stroke="#3b6ea8" strokeWidth={12} strokeLinecap="round" />
  </>
);

/** A, B (+ drops, numbers 3/5/gap) on the off-scale river. Labels appear at the given frames. */
const River: React.FC<{ g: Geo; na?: string; nb?: string; ng?: string; sa?: number; sb?: number; sg?: number; names?: [string, string]; labels?: number; glow?: number; sarah?: boolean; x1?: number; children?: React.ReactNode }> = ({
  g, na = '3', nb = '5', ng = '6', sa = INF, sb = INF, sg = INF, names = ['A', 'B'], labels = 0, glow = 0, sarah = true, x1 = 1920, children,
}) => {
  const { A, B, Ao, Bo } = pts(g);
  const sz = g.sz ?? 52;
  const gy = g.by + (g.sz ? 30 : 64);
  return (
    <Svg>
      <Scenery by={g.by} x1={x1} glow={glow} />
      <Path pts={[A, Ao]} color={MET} w={6} dash="12 10" prog={ease(useCurrentFrame(), sa, 14)} />
      <Path pts={[B, Bo]} color={MET} w={6} dash="12 10" prog={ease(useCurrentFrame(), sb, 14)} />
      <RA c={Ao} d1={[1, 0]} d2={[0, -1]} s={sa} size={20} />
      <RA c={Bo} d1={[-1, 0]} d2={[0, -1]} s={sb} size={20} />
      <Txt x={Ao[0] - 24} y={(A[1] + Ao[1]) / 2} anchor="end" s={sa} size={sz}>{na} m</Txt>
      <Txt x={Bo[0] + 24} y={(B[1] + Bo[1]) / 2} s={sb} size={sz}>{nb} m</Txt>
      <G s={sg}>
        <path d={`M${Ao[0]} ${gy - 16} L${Ao[0]} ${gy} L${Bo[0]} ${gy} L${Bo[0]} ${gy - 16}`} fill="none" stroke={MET} strokeWidth={6} />
      </G>
      <Txt x={(Ao[0] + Bo[0]) / 2} y={gy + (g.sz ? 42 : 44)} anchor="middle" s={sg} size={sz}>{ng} m</Txt>
      <Dot p={A} color={GRN} />
      <Dot p={B} color={GRN} />
      {sarah && <Sarah p={[A[0], A[1]]} k={g.sz ? 1.3 : 1.5} />}
      <Txt x={A[0] - 40} y={A[1] - 46} anchor="end" s={labels} size={sz} italic>{names[0]}</Txt>
      <Txt x={B[0] + 24} y={B[1] - 40} s={labels} size={sz} italic>{names[1]}</Txt>
      {children}
    </Svg>
  );
};

// ---------- the to-scale figure (1 m = u px) ----------
const U = 56;
const BY = 540;
const AX = 300;
const BX = AX + 6 * U;
const SA: Pt = [AX, BY - 3 * U];
const SB: Pt = [BX, BY - 5 * U];
const SBp: Pt = [BX, BY + 5 * U];
const SPOT = AX + (3 / 8) * 6 * U; // x where A-B' crosses the bank
const Scale: React.FC<{ children?: React.ReactNode; glow?: number }> = ({ children, glow = 0 }) => (
  <Svg>
    <Scenery by={BY} glow={glow} />
    <Dot p={SA} />
    <Dot p={SB} />
    <Txt x={SA[0] - 40} y={SA[1] - 6} anchor="end" size={56} italic>A</Txt>
    <Txt x={SB[0] + 26} y={SB[1] - 30} size={56} italic>B</Txt>
    {children}
  </Svg>
);

// ---------- question card + choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; horse?: boolean }> = ({ x = 60, y = 122, w, sz, horse = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {horse ? (
        <>A horse is <I>5</I> m from a straight river bank, and its barn is <I>7</I> m from it. They are on the same side, and their closest points on the bank are <I>16</I> m apart. The horse goes to the river to drink, then to the barn. How short can the trip be?</>
      ) : (
        <>Sara is at <I>A</I>. She walks straight to the river to fill a bucket and then straight to <I>B</I>. The bank is a straight line; <I>A</I> is 3 m from it, <I>B</I> is 5 m from it, and the points on the bank closest to <I>A</I> and <I>B</I> are 6 m apart. What is the shortest total distance she can walk, in meters?</>
      )}
    </div>
  );
};
const CHOICES = ['6', '8', '10', '11', '14'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ opacity: 0.55, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = () => (
  <River g={FULL} sa={INF} sb={INF} sg={INF} labels={INF} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.22, 0.4, 0.55, 0.7, 0.86].map((t) => L(4, t));
  return (
    <>
      <River g={FULL} sa={L(2, 0.4)} sb={L(2, 0.7)} sg={L(3, 0.4)} labels={L(1, 0.45)}>
        <Ring p={[FULL.bx, FULL.by - FULL.hb]} s={L(1, 0.7)} color={VIO} />
      </River>
      <QCard w={1800} sz={46} y={122} />
      <ChoiceRow x={370} y={420} size={54} pulses={pulses} start={L(4)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B } = pts(FULL);
  const glow = ease(f, 0, 14) * (1 - ease(f, L(1), 14));
  const qx = interpolate(f, [L(1, 0.12), L(1, 0.9)], [FULL.ax - 60, FULL.bx + 60], clamp);
  const qo = ease(f, L(1, 0.05), 8) * (1 - ease(f, L(1, 0.93), 8));
  return (
    <>
      <River g={FULL} sa={0} sb={0} sg={0} labels={0} glow={glow}>
        <Ring p={A} s={L(0, 0.3)} color={VIO} />
        <Ring p={B} s={L(0, 0.45)} color={VIO} />
        <Ring p={A} s={L(0, 0.55)} color={VIO} />
        <Ring p={B} s={L(0, 0.7)} color={VIO} />
        <g opacity={qo}>
          <circle cx={qx} cy={FULL.by} r={44} fill={AMB} stroke="#fff" strokeWidth={6} />
          <text x={qx} y={FULL.by + 4} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">?</text>
        </g>
      </River>
      <Chip x={60} y={140} start={4} color={GRN} soft size={56}>Same side of the river</Chip>
      <Chip x={60} y={250} start={L(1)} color={VIO} size={56}>Where should she touch the bank?</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <River g={COMP} sa={0} sb={0} sg={0} labels={0} x1={1390} />
    <QCard w={1440} sz={42} y={122} />
    <ChoiceRow x={60} y={407} size={50} />
    <Countdown scene={scene} seconds={5} x={1640} y={615} tick={TICK} />
  </>
);

// ---------- solution 1: mirror ----------
const MIRROR_M = AX + 3.2 * U;
const SolMirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fl = ease(f, L(1, 0.3), 40);
  const ms = [AX + 60, AX + 5 * U, AX + 120, MIRROR_M];
  const k0 = L(2, 0.1), k1 = L(2, 0.5);
  const mx = f < k0 ? ms[3] : interpolate(f, [k0, k0 + 22, k1, k1 + 22, L(2, 0.8), L(2, 0.8) + 18], [ms[0], ms[1], ms[1], ms[2], ms[2], ms[3]], clamp);
  const M: Pt = [mx, BY];
  const mOn = L(2, 0.05);
  // line 4: the leg M-B swings down onto M-B'
  const sw = ease(f, L(3, 0.1), 50);
  const len = Math.hypot(SB[0] - MIRROR_M, SB[1] - BY);
  const a0 = Math.atan2(SB[1] - BY, SB[0] - MIRROR_M), a1 = Math.atan2(SBp[1] - BY, SBp[0] - MIRROR_M);
  const tip: Pt = [MIRROR_M + len * Math.cos(lerp(a0, a1, sw)), BY + len * Math.sin(lerp(a0, a1, sw))];
  const phase4 = f >= L(3);
  const Mp: Pt = phase4 ? [MIRROR_M, BY] : M;
  return (
    <>
      <Scale>
        <Path pts={[SB, SBp]} prog={fl} color={VIO} w={6} dash="14 10" />
        <G s={L(0, 0.9)}><Path pts={[SB, [BX, BY]]} color={MET} w={6} dash="12 10" /></G>
        <RA c={[BX, BY]} d1={[-1, 0]} d2={[0, -1]} s={L(0, 0.9)} />
        <Dot p={SBp} color={VIO} hollow s={L(1, 0.65)} />
        <Txt x={SBp[0] + 26} y={SBp[1] - 6} s={L(1, 0.55)} color={VIO} italic>B′</Txt>
        <Txt x={BX + 24} y={(BY + SB[1]) / 2} s={L(0, 0.9)} size={48}>5 m</Txt>
        <Txt x={BX + 24} y={(BY + SBp[1]) / 2} s={L(1, 0.7)} size={48} color={VIO}>5 m</Txt>
        <G s={mOn} e={L(3)}>
          <Path pts={[Mp, SB]} color={GRN} w={8} />
          <Path pts={[Mp, SBp]} color={VIO} w={8} />
          <Tick a={Mp} b={SB} n={2} color={GRN} />
          <Tick a={Mp} b={SBp} n={2} color={VIO} />
          <Dot p={Mp} color={AMB} r={13} />
        </G>
        <G s={L(3)}>
          <Path pts={[[MIRROR_M, BY], SBp]} color={VIO} w={8} />
          <Path pts={[[MIRROR_M, BY], phase4 ? tip : SB]} color={GRN} w={8} />
          <Tick a={[MIRROR_M, BY]} b={SBp} n={2} color={VIO} />
          <Dot p={[MIRROR_M, BY]} color={AMB} r={13} />
        </G>
        <Txt x={mx} y={BY - 36} anchor="middle" s={mOn} e={L(3)} color={AMB} italic>M</Txt>
      </Scale>
      <Chip x={900} y={140} start={L(0, 0.55)} color={VIO} size={56}>the bank is a mirror</Chip>
      <Chip x={900} y={270} start={L(0, 0.9)} color={GRN} soft size={52}>drawn to scale</Chip>
      <Eq x={900} y={420} start={L(2, 0.6)} tex={T`MB = MB'`} size={72} />
      <Chip x={900} y={600} start={L(3, 0.55)} color={OK} size={56}>same length</Chip>
    </>
  );
};

// ---------- solution 1: straight ----------
const SolStraight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mx = interpolate(f, [L(1, 0.05), L(1, 0.05) + 55], [AX + 3.2 * U, SPOT], clamp);
  const M: Pt = [mx, BY];
  const straight = ease(f, L(1, 0.05) + 40, 12);
  return (
    <>
      <Scale>
        <Path pts={[SB, SBp]} color={VIO} w={6} dash="14 10" op={0.55} />
        <Dot p={SBp} color={VIO} hollow />
        <Txt x={SBp[0] + 26} y={SBp[1] - 6} color={VIO} italic>B′</Txt>
        <Path pts={[SA, M, SBp]} prog={ease(f, L(0, 0.35), 40)} color={straight > 0.5 ? OK : VIO} w={straight > 0.5 ? 11 : 9} />
        <G s={L(0, 0.35)}><Dot p={M} color={AMB} r={13} /></G>
        <Ring p={[SPOT, BY]} s={L(1, 0.05) + 52} color={OK} />
      </Scale>
      <Eq x={900} y={170} start={L(0, 0.45)} end={L(1)} tex={T`AM + MB'`} size={72} />
      <Chip x={900} y={330} start={L(1, 0.3)} color={OK} size={60}>straight = shortest</Chip>
    </>
  );
};

// ---------- solution 1: length ----------
const SolLength: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const C0: Pt = [AX, BY + 5 * U];
  const ans = L(4);
  return (
    <>
      <Scale>
        <Path pts={[SA, SBp]} color={OK} w={9} />
        <Dot p={SBp} color={VIO} hollow />
        <Txt x={SBp[0] + 26} y={SBp[1] - 6} color={VIO} italic>B′</Txt>
        <Path pts={[SA, C0]} prog={ease(f, L(0, 0.15), 30)} color={RED} w={8} op={0.9} />
        <Path pts={[C0, SBp]} prog={ease(f, L(1, 0.1), 30)} color={BLU} w={8} op={0.9} />
        <RA c={C0} d1={[1, 0]} d2={[0, -1]} s={L(1, 0.3)} />
        <G s={L(1, 0.35)}><polygon points={`${SA.join(',')} ${C0.join(',')} ${SBp.join(',')}`} fill={OK} opacity={0.1} /></G>
        <Txt x={AX - 24} y={(SA[1] + BY) / 2} anchor="end" s={L(0, 0.35)} size={48}>3</Txt>
        <Txt x={AX - 24} y={(BY + C0[1]) / 2} anchor="end" s={L(0, 0.5)} size={48}>5</Txt>
        <Txt x={AX - 100} y={(SA[1] + C0[1]) / 2} anchor="end" s={L(0, 0.75)} color={RED}>8</Txt>
        <Txt x={(AX + BX) / 2} y={C0[1] - 34} anchor="middle" s={L(1, 0.4)} color={BLU}>6</Txt>
        <G s={ans}>
          <text x={(SA[0] + SBp[0]) / 2 + 70} y={(SA[1] + SBp[1]) / 2 + 40} fontSize={84 * Math.min(1.2, pop(f, ans))} fontWeight={900} fill={OK} {...HALO} dominantBaseline="middle">10</text>
        </G>
      </Scale>
      <Eq x={900} y={140} start={L(0, 0.78)} tex={T`3 + 5 = 8`} size={68} />
      <Eq x={900} y={250} start={L(2, 0.05)} tex={T`6^2 + 8^2 = 36 + 64 = 100`} size={64} />
      <Eq x={900} y={370} start={L(3, 0.1)} tex={T`? \times ? = 100`} size={68} />
      <Chip x={900} y={500} start={L(5, 0.15)} color={OK} size={64}>10 m</Chip>
      <ChoiceRow x={900} y={680} size={54} start={L(3)} greenAt={L(5, 0.1)} />
      <Confetti x={1300} y={420} start={ans} seed={24} />
      <Chime start={at(scene, 5, 0.9)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const S: Pt = [SPOT, BY];
  const C0: Pt = [AX, BY + 5 * U];
  const T1: Pt = [AX, BY + U]; // 4 down from A
  const T2: Pt = [AX + 3 * U, BY + U];
  const back = ease(f, L(5, 0.1), 40);
  const walkOn = ease(f, L(5, 0.35), 30);
  const Bm = lerpP(SBp, SB, back);
  return (
    <>
      <Scale>
        <Path pts={[SB, SBp]} color={VIO} w={6} dash="14 10" op={(1 - back) * 0.7} />
        {back < 0.98 && <Dot p={Bm} color={VIO} hollow s={0} />}
        <Txt x={SBp[0] + 26} y={SBp[1] - 6} color={VIO} italic e={L(5, 0.1)}>B′</Txt>
        <Path pts={[SA, SBp]} color={OK} w={9} op={1 - ease(f, L(5, 0.3), 10)} />
        <Path pts={[SA, C0]} prog={ease(f, L(0, 0.2), 25)} color={RED} w={6} op={0.5 * (1 - ease(f, L(2), 10))} />
        <Path pts={[C0, SBp]} prog={ease(f, L(0, 0.5), 25)} color={BLU} w={6} op={0.5 * (1 - ease(f, L(2), 10))} />
        <G s={L(1, 0.2)} e={L(3)}>
          <polygon points={`${SA.join(',')} ${T1.join(',')} ${T2.join(',')}`} fill={AMB} opacity={0.25} stroke={AMB} strokeWidth={5} />
          <RA c={T1} d1={[0, -1]} d2={[1, 0]} size={20} />
        </G>
        <Txt x={AX - 20} y={(SA[1] + T1[1]) / 2} anchor="end" s={L(1, 0.35)} e={L(3)} color={AMB} size={48}>4</Txt>
        <Txt x={(AX + T2[0]) / 2} y={T1[1] + 40} anchor="middle" s={L(1, 0.45)} e={L(3)} color={AMB} size={48}>3</Txt>
        <Txt x={(AX + T2[0]) / 2 + 48} y={(SA[1] + T1[1]) / 2 - 8} s={L(1, 0.7)} e={L(3)} color={AMB} size={48}>5</Txt>
        <Txt x={AX - 90} y={(SA[1] + C0[1]) / 2} anchor="end" s={L(0, 0.35)} e={L(2)} size={48} color={RED}>8</Txt>
        <Txt x={(AX + BX) / 2} y={C0[1] - 34} anchor="middle" s={L(0, 0.55)} e={L(2)} color={BLU} size={48}>6</Txt>
        <G s={L(3, 0.2)} e={L(5, 0.3)}>
          <Path pts={[SA, S]} color={GRN} w={14} op={0.85} />
          <Path pts={[S, SBp]} color={VIO} w={14} op={0.85} />
        </G>
        <Txt x={AX + 100} y={(SA[1] + BY) / 2 - 10} s={L(3, 0.45)} e={L(5, 0.3)} color={GRN} size={50}>15/4</Txt>
        <Txt x={SPOT + 70} y={(BY + SBp[1]) / 2 + 40} anchor="end" s={L(3, 0.8)} e={L(5, 0.3)} color={VIO} size={50}>25/4</Txt>
        <G s={L(5, 0.3)}>
          <Path pts={[SA, S, SB]} prog={walkOn} color={OK} w={12} />
          <Dot p={S} color={AMB} r={13} />
        </G>
        <Ring p={S} s={L(5, 0.6)} color={OK} />
      </Scale>
      <Eq x={900} y={130} start={L(2, 0.05)} end={L(4)} tex={T`4 \text{ down} \to 5 \text{ walked}`} size={60} />
      <Eq x={900} y={215} start={L(2, 0.5)} end={L(4)} tex={T`1 \text{ down} \to \dfrac{5}{4}`} size={60} />
      <Eq x={900} y={395} start={L(3, 0.05)} end={L(4)} tex={T`3 \times \dfrac{5}{4} = \dfrac{15}{4}`} size={60} />
      <Eq x={900} y={585} start={L(3, 0.5)} end={L(4)} tex={T`5 \times \dfrac{5}{4} = \dfrac{25}{4}`} size={60} />
      <Eq x={900} y={300} start={L(4, 0.2)} tex={T`\dfrac{15}{4} + \dfrac{25}{4} = \dfrac{40}{4} = 10`} size={60} />
      <Chip x={900} y={520} start={L(5, 0.35)} color={GRN} size={56}>closer to A's side</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, Ao, Bo } = pts(SIDE);
  const card = (i: number, letter: string, val: string, col: string) => (
    <Win from={L(i)} to={i === 4 ? INF : L(i + 1)}>
      <div style={{ position: 'absolute', left: 960, top: 130, width: 900, height: 120, display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ background: col, color: '#fff', borderRadius: 24, width: 110, height: 110, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ background: '#fff', border: `6px solid ${col}`, color: col, borderRadius: 24, padding: '4px 36px', fontSize: 80, fontWeight: 900 }}>{val}</div>
      </div>
    </Win>
  );
  return (
    <>
      <Svg>
        <Scenery by={SIDE.by} x1={930} />
        <Dot p={A} />
        <Dot p={B} />
        <Txt x={A[0] - 36} y={A[1] - 30} anchor="end" size={52} italic>A</Txt>
        <Txt x={B[0] + 24} y={B[1] - 36} size={52} italic>B</Txt>
        {/* A: the gap */}
        <G s={L(0, 0.2)} e={L(1)}>
          <Path pts={[Ao, Bo]} color={RED} w={18} op={0.8} />
          <Txt x={(Ao[0] + Bo[0]) / 2} y={SIDE.by + 60} anchor="middle" color={RED}>6 m</Txt>
        </G>
        {/* B: 3 + 5 */}
        <G s={L(1, 0.1)} e={L(2)}>
          <Path pts={[A, Ao]} color={GRN} w={10} />
          <Path pts={[B, Bo]} color={BLU} w={10} />
          <Path pts={[Ao, Bo]} color={RED} w={14} dash="14 10" op={0.8} />
          <Txt x={(Ao[0] + Bo[0]) / 2} y={SIDE.by + 60} anchor="middle" s={L(1, 0.55)} color={RED}>left out</Txt>
        </G>
        {/* E: down, along, up */}
        <G s={L(2)} e={L(3)}>
          <Path pts={[A, Ao]} prog={ease(f, L(2, 0.45), 20)} color={RED} w={10} />
          <Path pts={[Ao, Bo]} prog={ease(f, L(2, 0.55), 30)} color={RED} w={10} />
          <Path pts={[Bo, B]} prog={ease(f, L(2, 0.75), 20)} color={RED} w={10} />
        </G>
        {/* D: straight down from A, then slanted to B */}
        <G s={L(3)} e={INF}>
          <Path pts={[A, Ao]} prog={ease(f, L(3, 0.45), 20)} color={RED} w={10} />
          <Path pts={[Ao, B]} prog={ease(f, L(3, 0.6), 30)} color={RED} w={10} />
        </G>
        <G s={L(3, 0.5)}>
          <Path pts={[B, Bo]} color={MET} w={6} dash="12 10" />
          <RA c={Bo} d1={[-1, 0]} d2={[0, -1]} size={20} />
          <Txt x={Bo[0] - 22} y={(B[1] + Bo[1]) / 2 + 40} anchor="end" size={48}>5 m</Txt>
          <Txt x={(Ao[0] + Bo[0]) / 2} y={SIDE.by + 60} anchor="middle" size={48}>6 m</Txt>
          <Txt x={Ao[0] - 24} y={(A[1] + Ao[1]) / 2} anchor="end" size={48}>3 m</Txt>
        </G>
      </Svg>
      {card(0, 'A', '6', RED)}
      {card(1, 'B', '8', RED)}
      {card(2, 'E', '14', RED)}
      {card(3, 'D', '11', RED)}
      <Win from={L(0, 0.2)} to={L(1)}><div style={{ position: 'absolute', left: 960, top: 290, fontSize: 52, fontWeight: 800 }}>just the gap on the bank</div></Win>
      <Win from={L(1, 0.2)} to={L(2)}><div style={{ position: 'absolute', left: 960, top: 290 }}><Tex tex={T`3 + 5 = 8`} size={68} /></div></Win>
      <Win from={L(2, 0.1)} to={L(3)}><div style={{ position: 'absolute', left: 960, top: 290 }}><Tex tex={T`3 + 6 + 5 = 14`} size={68} /></div></Win>
      <Eq x={960} y={290} start={L(3, 0.55)} tex={T`6^2 + 5^2 = 36 + 25 = 61`} size={64} />
      <Eq x={960} y={420} start={L(4, 0.2)} tex={T`3 + \sqrt{61}`} size={68} />
      <Chip x={960} y={560} start={L(4, 0.45)} color={AMB} size={52}>just under 11</Chip>
      <Chip x={960} y={680} start={L(4, 0.75)} color={RED} soft size={56}>{'> 10'}</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B } = pts(VAR);
  return (
    <>
      <River g={VAR} na="5" nb="7" ng="16" sa={L(0, 0.5)} sb={L(0, 0.85)} sg={L(1, 0.7)} labels={L(0)} names={['', '']} sarah={false}>
        <Txt x={A[0] - 36} y={A[1] - 36} anchor="end" size={50}>horse</Txt>
        <Txt x={B[0] + 24} y={B[1] - 36} size={50}>barn</Txt>
      </River>
      <QCard w={1800} sz={46} y={122} horse />
      <Chip x={1100} y={500} start={L(2, 0.5)} color={GRN} size={64}>How short?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const { A, B } = pts(VCOMP);
  return (
    <>
      <River g={VCOMP} na="5" nb="7" ng="16" sa={0} sb={0} sg={0} names={['', '']} sarah={false} x1={1390}>
        <Txt x={A[0] - 36} y={A[1] - 36} anchor="end" size={48}>horse</Txt>
        <Txt x={B[0] + 24} y={B[1] - 36} size={48}>barn</Txt>
      </River>
      <QCard w={1440} sz={42} y={122} horse />
      <Chip x={1000} y={560} start={4} color={GRN} size={56}>Your turn!</Chip>
      <Countdown scene={scene} seconds={5} x={1640} y={615} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const u = 36, by = 520, ax = 200;
  const bx = ax + 16 * u;
  const H: Pt = [ax, by - 5 * u], Bn: Pt = [bx, by - 7 * u], Bp: Pt = [bx, by + 7 * u], C0: Pt = [ax, by + 7 * u];
  const ans = L(3, 0.1);
  return (
    <>
      <Svg>
        <Scenery by={by} x1={960} />
        <Path pts={[Bn, Bp]} prog={ease(f, L(0, 0.15), 30)} color={VIO} w={6} dash="14 10" />
        <RA c={[bx, by]} d1={[-1, 0]} d2={[0, -1]} s={L(0, 0.4)} />
        <Path pts={[H, Bp]} prog={ease(f, L(0, 0.55), 30)} color={OK} w={9} />
        <Path pts={[H, C0]} prog={ease(f, L(0, 0.6), 24)} color={RED} w={8} op={0.9} />
        <Path pts={[C0, Bp]} prog={ease(f, L(0, 0.8), 24)} color={BLU} w={8} op={0.9} />
        <RA c={C0} d1={[1, 0]} d2={[0, -1]} s={L(0, 0.85)} />
        <Dot p={Bp} color={VIO} hollow s={L(0, 0.35)} />
        <Dot p={H} color={GRN} />
        <Dot p={Bn} color={GRN} />
        <Txt x={H[0] - 30} y={H[1] - 6} anchor="end" size={44}>horse</Txt>
        <Txt x={Bn[0] + 20} y={Bn[1] - 30} size={44}>barn</Txt>
        <Txt x={Bp[0] + 20} y={Bp[1] + 4} size={44} color={VIO} s={L(0, 0.35)}>barn′</Txt>
        <Txt x={ax - 24} y={(H[1] + C0[1]) / 2} anchor="end" s={L(0, 0.5)} color={RED} size={48}>12</Txt>
        <Txt x={(ax + bx) / 2} y={C0[1] + 48} anchor="middle" s={L(0, 0.9)} color={BLU} size={48}>16</Txt>
      </Svg>
      <Eq x={1000} y={170} start={L(0, 0.45)} tex={T`5 + 7 = 12`} size={64} />
      <Eq x={1000} y={290} start={L(1, 0.05)} tex={T`12^2 + 16^2`} size={64} />
      <Eq x={1000} y={390} start={L(1, 0.4)} tex={T`= 144 + 256`} size={64} />
      <Eq x={1000} y={490} start={L(1, 0.8)} tex={T`= 400`} size={64} />
      <Eq x={1000} y={610} start={L(2, 0.1)} tex={T`\sqrt{400} = ?`} size={68} />
      <Confetti x={1560} y={760} start={ans} seed={20} />
      <Badge x={1560} y={780} value="20 m" start={ans} />
      <Chime start={at(scene, 3, 0.85)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fl = ease(f, L(0, 0.3), 36);
  const rm = interpolate(f, [L(1, 0.45), L(1, 0.45) + 40], [AX + 3.2 * U, SPOT], clamp);
  const straight = f >= L(1, 0.45) + 40;
  return (
    <>
      <Scale glow={ease(f, L(2), 14) * 0.7}>
        <Path pts={[SB, SBp]} prog={fl} color={VIO} w={6} dash="14 10" />
        <Dot p={SBp} color={VIO} hollow s={L(0, 0.7)} />
        <Txt x={SBp[0] + 26} y={SBp[1] - 6} s={L(0, 0.7)} color={VIO} italic>B′</Txt>
        <Path pts={[SA, [rm, BY], SBp]} prog={ease(f, L(1, 0.1), 30)} color={straight ? OK : VIO} w={straight ? 11 : 9} />
        <Ring p={SA} s={L(2, 0.2)} color={AMB} />
        <Ring p={SB} s={L(2, 0.35)} color={AMB} />
        <Ring p={SA} s={L(2, 0.55)} color={AMB} />
        <Ring p={SB} s={L(2, 0.7)} color={AMB} />
      </Scale>
      <Win from={0} to={L(1)}>
        <div style={{ position: 'absolute', left: 900, top: 180, width: 940, fontSize: 60, fontWeight: 900, lineHeight: 1.25 }}>
          A path must touch a line?
          <div style={{ color: VIO, marginTop: 24 }}>Flip one end across that line.</div>
        </div>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <div style={{ position: 'absolute', left: 900, top: 180, width: 940, fontSize: 60, fontWeight: 900, lineHeight: 1.25 }}>
          Bent path → straight line,
          <div style={{ color: OK, marginTop: 24 }}>and straight is shortest.</div>
        </div>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <div style={{ position: 'absolute', left: 900, top: 180, width: 940, fontSize: 60, fontWeight: 900, lineHeight: 1.25 }}>
          Both ends on the same side?
          <div style={{ color: VIO, marginTop: 24 }}>Flip one of them.</div>
        </div>
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="Happy walking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-mirror': SolMirror,
  'sol1-straight': SolStraight,
  'sol1-length': SolLength,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): off-scale river, A, B, Sarah's bucket, 3 / 5 / 6, a "?" on the bank. No path, no answer.
export const Thumb: React.FC = () => {
  const by = 400, ax = 120, bx = 540;
  const A: Pt = [ax, by - 90], B: Pt = [bx, by - 150];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="u" style={{ color: VIO }}>Spot?</span>]}>
      <svg width={660} height={580} viewBox="0 0 660 580">
        <rect x={0} y={by - 330} width={660} height={330} fill={GRN} opacity={0.1} />
        <rect x={0} y={by} width={660} height={170} fill="#6fb3ff" opacity={0.28} />
        <line x1={0} y1={by} x2={660} y2={by} stroke="#3b6ea8" strokeWidth={12} />
        <line x1={ax} y1={A[1]} x2={ax} y2={by} stroke={MET} strokeWidth={6} strokeDasharray="12 10" />
        <line x1={bx} y1={B[1]} x2={bx} y2={by} stroke={MET} strokeWidth={6} strokeDasharray="12 10" />
        <circle cx={A[0]} cy={A[1]} r={14} fill={GRN} />
        <circle cx={B[0]} cy={B[1]} r={14} fill={GRN} />
        <Sarah p={A} k={1.5} />
        <text x={ax + 18} y={(A[1] + by) / 2} fontSize={48} fontWeight={900} fill={C.ink} dominantBaseline="middle" {...HALO}>3</text>
        <text x={bx - 18} y={(B[1] + by) / 2} fontSize={48} fontWeight={900} fill={C.ink} dominantBaseline="middle" textAnchor="end" {...HALO}>5</text>
        <path d={`M${ax} ${by + 56} L${ax} ${by + 72} L${bx} ${by + 72} L${bx} ${by + 56}`} fill="none" stroke={MET} strokeWidth={6} />
        <text x={(ax + bx) / 2} y={by + 112} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="middle" {...HALO}>6</text>
        <circle cx={330} cy={by} r={46} fill={AMB} stroke="#fff" strokeWidth={6} />
        <text x={330} y={by + 4} fontSize={72} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
