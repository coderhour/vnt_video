import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-11-16-painted-pyramid-cubes';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const INK = C.ink;

// ---------- geometry (same as verify.py): column (a, b), layer z; layer z is (n - z) x (n - z), lined up at the back left corner ----------
type Cu = [number, number, number];
const pyr = (sizes: number[]): Cu[] => sizes.flatMap((n, z) => Array.from({ length: n }, (_, a) => a).flatMap((a) => Array.from({ length: n }, (_, b): Cu => [a, b, z])));
const PYR = pyr([4, 3, 2, 1]);
const PYR5 = pyr([5, 4, 3, 2, 1]);
const CLEAN: Cu[] = [[1, 1, 0], [2, 1, 0], [1, 2, 0], [2, 2, 0], [1, 1, 1]];
const key = (c: Cu) => c.join(',');
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Isometric projection of the bank SVG: lattice point (a, b, h) -> pixels; (ox, oy) = image of the lattice origin. */
const P = (a: number, b: number, h: number, k: number, ox: number, oy: number): Pt => [ox + 22.55 * (a - b) * k, oy + (13 * (a + b) - 26 * h) * k];
/** Pixel centre of cube (a, b, z) when the picture is centred at (ox, oy) (pyramid origin shift = 0). */
const cubeCenter = (c: Cu, k: number, ox: number, oy: number): Pt => [ox + 22.55 * (c[0] - c[1]) * k, oy + 13 * (c[0] + c[1] - 2 * c[2]) * k];
const pts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
const GREY = { top: '#f2f2f2', front: '#d9d9d9', right: '#bfbfbf' };
type Face = 'top' | 'front' | 'right';
const faceOf = (c: Cu, k: number, ox: number, oy: number): Record<Face, Pt[]> => {
  const [a, b, z] = c;
  const p = (x: number, y: number, h: number) => P(x, y, h, k, ox, oy);
  return {
    top: [p(a, b, z + 1), p(a + 1, b, z + 1), p(a + 1, b + 1, z + 1), p(a, b + 1, z + 1)],
    front: [p(a, b + 1, z + 1), p(a + 1, b + 1, z + 1), p(a + 1, b + 1, z), p(a, b + 1, z)],
    right: [p(a + 1, b, z + 1), p(a + 1, b + 1, z + 1), p(a + 1, b + 1, z), p(a + 1, b, z)],
  };
};

/** The stepped pyramid. `ox, oy` = centre of the picture. paint(c, face) 0..1 = purple wash; dim(c) = opacity. */
const Iso: React.FC<{
  cubes: Cu[];
  k: number;
  ox: number;
  oy: number;
  height?: number; // number of layers (default 4): centres the picture
  paint?: (c: Cu, face: Face) => number;
  dim?: (c: Cu) => number;
  floor?: number;
}> = ({ cubes, k, ox, oy, height = 4, paint, dim, floor = 0 }) => {
  const set = new Set(cubes.map(key));
  const sorted = [...cubes].sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]) || p[2] - q[2]);
  const n = height;
  const o: Pt = [ox, oy - 13 * (n - n) * k]; // image of lattice origin (shifted so the picture centre = (ox, oy))
  // lattice origin sits at the top of the picture's centre line: P(0,0,0) -> (ox, oy + (0)); height n shifts by 26 n k / 2 downward
  const oy0 = oy + (26 * n * k) / 2 - 13 * n * k + 13 * n * k - 13 * n * k;
  void o;
  const sw = Math.max(0.8, k * 0.45);
  return (
    <g>
      {floor > 0 && (
        <polygon points={pts([P(-0.6, -0.6, 0, k, ox, oy0), P(n + 0.6, -0.6, 0, k, ox, oy0), P(n + 0.6, n + 0.6, 0, k, ox, oy0), P(-0.6, n + 0.6, 0, k, ox, oy0)])} fill="#dfe3ec" opacity={floor} stroke="#c8cdd9" strokeWidth={sw} />
      )}
      {sorted.map((c) => {
        const [a, b, z] = c;
        const fs = faceOf(c, k, ox, oy0);
        const vis: Record<Face, boolean> = { top: !set.has(key([a, b, z + 1])), front: !set.has(key([a, b + 1, z])), right: !set.has(key([a + 1, b, z])) };
        const op = dim ? dim(c) : 1;
        return (
          <g key={key(c)} opacity={op}>
            {(['top', 'front', 'right'] as Face[]).map((fc) =>
              vis[fc] ? (
                <g key={fc}>
                  <polygon points={pts(fs[fc])} fill={GREY[fc]} stroke="#9aa0ad" strokeWidth={sw} strokeLinejoin="round" />
                  {paint && paint(c, fc) > 0 && <polygon points={pts(fs[fc])} fill={VIO} fillOpacity={0.62 * paint(c, fc)} stroke="#9aa0ad" strokeWidth={sw} strokeLinejoin="round" />}
                </g>
              ) : null,
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Centre of cube c for an Iso drawn with the same (k, ox, oy, height). */
const isoCenter = (c: Cu, k: number, ox: number, oy: number, height = 4): Pt => {
  const oy0 = oy + (26 * height * k) / 2 - 13 * height * k + 13 * height * k - 13 * height * k;
  return cubeCenter(c, k, ox, oy0);
};
const isoPt = (a: number, b: number, h: number, k: number, ox: number, oy: number, height = 4): Pt => P(a, b, h, k, ox, oy + (26 * height * k) / 2 - 13 * height * k);

/** A cube drawn on its own (all three visible faces), centred at (ox, oy). Optional fill override per face. */
const OneCube: React.FC<{ k: number; ox: number; oy: number; fill?: string; fillOpacity?: number; stroke?: string; sw?: number; dash?: string; grey?: boolean; faces?: Face[] }> = ({
  k, ox, oy, fill, fillOpacity = 1, stroke = '#9aa0ad', sw = 3, dash, grey = true, faces = ['top', 'front', 'right'],
}) => {
  const fs = faceOf([0, 0, 0], k, ox, oy - 0 + 13 * 0 * k);
  // origin P(0,0,0)=(ox, oy + 0); the cube's centre is P(.5,.5,.5) = (ox, oy + 0) too
  return (
    <g>
      {faces.map((fc) => (
        <polygon key={fc} points={pts(fs[fc])} fill={fill ?? (grey ? GREY[fc] : 'none')} fillOpacity={fill ? fillOpacity : 1} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
      ))}
    </g>
  );
};

// ---------- small helpers ----------
const pulse = (f: number, t: number, d = 22) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
const c01 = (x: number) => Math.min(1, Math.max(0, x));

const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 12);
  const o = p * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - p) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string }> = ({ x, y, tex, size = 64, color = INK }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; stroke?: boolean; rot?: number }> = ({ p, text, color = INK, size = 48, anchor = 'middle', stroke = true, rot }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={stroke ? C.bg : 'none'} strokeWidth={stroke ? 8 : 0} strokeLinejoin="round" transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined}>
    {text}
  </text>
);
const Line: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; head?: boolean }> = ({ a, b, color = C.muted, w = 5, dash, head }) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 22;
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      {head && <path d={`M ${b[0] - hl * Math.cos(ang - 0.5)} ${b[1] - hl * Math.sin(ang - 0.5)} L ${b[0]} ${b[1]} L ${b[0] - hl * Math.cos(ang + 0.5)} ${b[1] - hl * Math.sin(ang + 0.5)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};
const CheckMark: React.FC<{ p: Pt; r?: number }> = ({ p, r = 24 }) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={r} fill={OK} />
    <path d={`M ${p[0] - r * 0.5} ${p[1] + r * 0.02} L ${p[0] - r * 0.12} ${p[1] + r * 0.4} L ${p[0] + r * 0.5} ${p[1] - r * 0.36}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);

// ---------- plan views (top-down grids; back at the top, left at the left) ----------
type Fill = { c: string; o: number } | undefined;
const cellXY = (x: number, y: number, cell: number, a: number, b: number): Pt => [x + a * cell, y + b * cell];
const Plan: React.FC<{ x: number; y: number; n: number; cell: number; fill?: (a: number, b: number) => Fill; op?: (a: number, b: number) => number; sw?: number }> = ({ x, y, n, cell, fill, op, sw = 3.5 }) => (
  <g>
    {rng(n).flatMap((b) =>
      rng(n).map((a) => {
        const [px, py] = cellXY(x, y, cell, a, b);
        const fl = fill ? fill(a, b) : undefined;
        const o = op ? op(a, b) : 1;
        return (
          <g key={`${a}-${b}`} opacity={o}>
            <rect x={px} y={py} width={cell} height={cell} fill="#fff" stroke="#7b8190" strokeWidth={sw} />
            {fl && fl.o > 0 && <rect x={px} y={py} width={cell} height={cell} fill={fl.c} fillOpacity={fl.o} stroke="#7b8190" strokeWidth={sw} />}
          </g>
        );
      }),
    )}
    <rect x={x} y={y} width={n * cell} height={n * cell} fill="none" stroke={INK} strokeWidth={sw + 2} />
  </g>
);
/** Dashed outline of the layer above (m x m cells, top-left aligned). `drop` 0..1 slides it in from above. */
const Roof: React.FC<{ x: number; y: number; m: number; cell: number; drop?: number; color?: string; fillO?: number }> = ({ x, y, m, cell, drop = 1, color = BLU, fillO = 0.12 }) =>
  drop <= 0 ? null : (
    <rect x={x + 5} y={y + 5 - (1 - drop) * 70} width={m * cell - 10} height={m * cell - 10} rx={10} fill={color} fillOpacity={fillO * drop} stroke={color} strokeWidth={9} strokeDasharray="26 16" opacity={drop} />
  );
const ringTicks = (x: number, y: number, n: number, cell: number, e: number) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const cx = x + (i + 0.5) * cell;
    const cy = y + (i + 0.5) * cell;
    out.push(
      <Line key={`t${i}`} a={[cx, y - 10]} b={[cx, y - 10 - 26 * e]} color={VIO} w={9} />,
      <Line key={`b${i}`} a={[cx, y + n * cell + 10]} b={[cx, y + n * cell + 10 + 26 * e]} color={VIO} w={9} />,
      <Line key={`l${i}`} a={[x - 10, cy]} b={[x - 10 - 26 * e, cy]} color={VIO} w={9} />,
      <Line key={`r${i}`} a={[x + n * cell + 10, cy]} b={[x + n * cell + 10 + 26 * e, cy]} color={VIO} w={9} />,
    );
  }
  return out;
};
const isRing = (a: number, b: number, n: number) => a === 0 || b === 0 || a === n - 1 || b === n - 1;
const Orient: React.FC<{ x: number; y: number; n: number; cell: number; t: number }> = ({ x, y, n, cell, t }) => (
  <G t={t}>
    <Lbl p={[x + (n * cell) / 2, y - 84]} text="back" color={C.muted} size={48} />
    <Lbl p={[x - 84, y + (n * cell) / 2]} text="left" color={C.muted} size={48} rot={-90} />
  </G>
);

// ---------- shared scene pieces ----------
const MiniIso: React.FC<{ layer: number; clean?: Cu[]; ox?: number; oy?: number; k?: number }> = ({ layer, clean = [], ox = 1580, oy = 470, k = 1.6 }) => (
  <g>
    <Iso cubes={PYR} k={k} ox={ox} oy={oy} paint={() => 1} dim={(c) => (c[2] === layer ? 1 : 0.22)} />
    {clean.map((c, i) => {
      const [cx, cy] = isoCenter(c, k, ox, oy);
      return <circle key={i} cx={cx} cy={cy} r={13} fill={OK} stroke="#fff" strokeWidth={4} />;
    })}
  </g>
);
const Counter: React.FC<{ x: number; y: number; t: number; tex: string }> = ({ x, y, t, tex }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>no paint:</div>
      <Tex tex={tex} size={78} color={OK} />
    </div>
  </H>
);

const Q_OX = 520;
const Q_OY = 520;
const Q_K = 2.9;

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const sweep = ease(f, s(0, 0.5), 45);
  const bob = Math.sin(f / 9) * 9;
  return (
    <Stage>
      <Iso cubes={PYR} k={3.2} ox={900} oy={490} paint={(c) => c01(sweep * 1.7 - 0.7 * ((c[0] - c[1] + 3) / 6))} />
      <G t={s(0, 0.7)}>
        <g transform={`translate(0 ${bob})`}>
          <circle cx={1370} cy={300} r={96} fill={C.card} stroke={VIO} strokeWidth={8} />
          <Lbl p={[1370, 306]} text="?" color={VIO} size={150} stroke={false} />
        </g>
      </G>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = Q_K;
  const labels: { n: number; z: number }[] = [4, 3, 2, 1].map((n, z) => ({ n, z }));
  const apex = isoPt(0, 0, 4, k, Q_OX, Q_OY);
  return (
    <>
      <Stage>
        <Iso cubes={PYR} k={k} ox={Q_OX} oy={Q_OY} />
        {labels.map(({ n, z }, i) => {
          const from = isoPt(n, n / 2, z + 0.5, k, Q_OX, Q_OY);
          const y = from[1];
          return (
            <G key={z} t={s(1, 0.04 + 0.2 * i)} out={s(2, 0)}>
              <Line a={from} b={[Q_OX + 310, y]} color={C.muted} w={4} dash="2 10" />
              <Lbl p={[Q_OX + 330, y]} text={`${n} × ${n}`} anchor="start" size={54} />
            </G>
          );
        })}
        <G t={s(2, 0.3)} out={s(3, 0)}>
          <Line a={[650, 196]} b={[apex[0] + 40, apex[1] - 2]} color={VIO} w={7} head />
          <Lbl p={[670, 190]} text="back left" color={VIO} anchor="start" size={52} />
        </G>
      </Stage>
      <H t={4}>
        <Pill x={1010} y={150} color={VIO}>30 unit cubes</Pill>
      </H>
      <Card x={1010} y={250} w={830} size={46} t={6}>
        A solid is built from 30 unit cubes in 4 layers, <Mark on={s(2, 0.3)}>lined up at the back left corner</Mark>, sitting on the floor.{' '}
        <Mark on={s(3, 0.1)}>Every outside face except the bottom is painted.</Mark> How many cubes have no paint?
      </Card>
      <Choices x={1010} y={700} start={(i) => s(3, 0.6) + 4 * i} items={[3, 4, 5, 6, 9]} />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = Q_K;
  const wash = ease(f, s(1, 0.2), 40);
  const fl = ease(f, s(1, 0.1), 16);
  const fp = isoPt(4.6, -0.6, 0, k, Q_OX, Q_OY);
  return (
    <>
      <Stage>
        <Iso cubes={PYR} k={k} ox={Q_OX} oy={Q_OY} floor={fl} paint={() => wash} />
        <G t={s(1, 0.25)}>
          <Line a={[fp[0] + 10, fp[1] + 4]} b={[fp[0] + 70, fp[1] + 4]} color={C.muted} w={4} />
          <Lbl p={[fp[0] + 86, fp[1] + 4]} text="floor: no paint" anchor="start" color={C.muted} size={50} />
        </G>
        <G t={s(2, 0.4)}>
          <g transform="translate(1560 720)">
            <OneCube k={2.8} ox={0} oy={0} />
            <Lbl p={[0, -4]} text="?" color={VIO} size={90} />
          </g>
        </G>
      </Stage>
      <Card x={1010} y={250} w={830} border={C.primary} size={50} t={s(2, 0.05)}>
        Find the cubes that are <span style={{ color: OK }}>hidden on every side</span>, except the bottom.
      </Card>
    </>
  );
};

const FigChoices: React.FC<{ y?: number }> = ({ y = 190 }) => <Choices x={1000} y={y} start={(i) => 4 * i} items={[3, 4, 5, 6, 9]} />;

const PauseGen: React.FC<{ scene: Scene; five?: boolean }> = ({ scene, five }) => (
  <>
    <Stage>{five ? <Iso cubes={PYR5} k={2.4} ox={520} oy={500} height={5} paint={() => 1} /> : <Iso cubes={PYR} k={Q_K} ox={Q_OX} oy={Q_OY} paint={() => 1} />}</Stage>
    <Text x={1000} y={110} w={860} size={50}>
      {five ? '55 cubes. How many have no paint?' : 'How many cubes have no paint?'}
    </Text>
    {!five && <FigChoices />}
    <Countdown scene={scene} seconds={5} x={1440} y={580} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseGen scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseGen scene={scene} five />;

// ---------- Solution 1 ----------
const NB: { name: string; d: Cu; lab: Pt }[] = [
  { name: 'left', d: [-1, 0, 0], lab: [-1.6, -1.6] },
  { name: 'right', d: [1, 0, 0], lab: [1.6, 1.6] },
  { name: 'front', d: [0, 1, 0], lab: [-1.6, 1.6] },
  { name: 'back', d: [0, -1, 0], lab: [1.6, -1.6] },
  { name: 'top', d: [0, 0, 1], lab: [0, -3.4] },
];
const RULE_K = 6;
const RULE_OX = 640;
const RULE_OY = 500;

const NeighborGhosts: React.FC<{ times: number[]; k?: number; ox?: number; oy?: number; out?: number; flashRight?: number }> = ({ times, k = RULE_K, ox = RULE_OX, oy = RULE_OY, out, flashRight }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {NB.map((nb, i) => {
        const p = ease(f, times[i], 14);
        const o = p * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
        if (o <= 0) return null;
        const off = (1 - p) * 60;
        const [cx, cy] = cubeCenter(nb.d, k, ox, oy);
        const vx = nb.lab[0] * 22.55 * k;
        const vy = nb.lab[1] * 13 * k;
        const isR = nb.name === 'right';
        return (
          <g key={nb.name} opacity={o}>
            <g transform={`translate(${nb.lab[0] * off * 0.5} ${nb.lab[1] * off * 0.35})`}>
              <OneCube k={k} ox={cx - 0} oy={cy - 0} fill={C.violetSoft} fillOpacity={1} stroke={VIO} sw={4} dash="14 10" grey={false} />
            </g>
            <Lbl p={[ox + vx * 1.0 + (nb.lab[0] === 0 ? 0 : Math.sign(nb.lab[0]) * 20), oy + vy * 1.0]} text={nb.name} color={VIO} size={52} />
            {void isR}
          </g>
        );
      })}
    </g>
  );
};

const S1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = RULE_K;
  const six: { name: string; p: Pt }[] = [
    { name: 'top', p: [0, -3.4] },
    { name: 'left', p: [-1.6, -1.6] },
    { name: 'back', p: [1.6, -1.6] },
    { name: 'front', p: [-1.6, 1.6] },
    { name: 'right', p: [1.6, 1.6] },
    { name: 'bottom', p: [0, 3.4] },
  ].map((q) => ({ name: q.name, p: q.p as Pt }));
  const nbT = [0.5, 0.6, 0.7, 0.8, 0.9].map((t) => s(2, t));
  const flashR = s(3, 0.35);
  return (
    <>
      <Stage>
        {/* the six names at their places (hidden after the neighbors take over) */}
        {six.map((q, i) => (
          <G key={q.name} t={s(0, 0.3 + 0.08 * i)} out={q.name === 'bottom' ? undefined : s(2, 0.4)}>
            <Lbl p={[RULE_OX + q.p[0] * 22.55 * k, RULE_OY + q.p[1] * 13 * k]} text={q.name} color={q.name === 'bottom' ? OK : C.muted} size={52} />
          </G>
        ))}
        <NeighborGhosts times={nbT} flashRight={flashR} />
        <OneCube k={k} ox={RULE_OX} oy={RULE_OY} />
        <g opacity={ease(f, flashR, 8)}>
          <OneCube k={k} ox={RULE_OX} oy={RULE_OY} fill={VIO} fillOpacity={0.7} faces={['right']} stroke={VIO} sw={5} />
        </g>
        <G t={s(1, 0.4)}>
          <CheckMark p={[RULE_OX + 150, RULE_OY + 13 * k * 3.4]} r={30} />
        </G>
      </Stage>
      <Card x={1080} y={200} w={760} size={50} border={OK} t={s(1, 0.15)}>
        <span style={{ color: OK }}>Bottom:</span> on the floor or on the cube below, so it is safe.
      </Card>
      <Card x={1080} y={430} w={760} size={50} t={s(2, 0.35)}>
        The other 5 faces each need a cover.
      </Card>
      <Card x={1080} y={630} w={760} size={46} border={VIO} t={s(3, 0.2)}>
        Miss one neighbor: <span style={{ color: VIO }}>that face is painted.</span>
      </Card>
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

/** Shared layout for the layer-by-layer solution: big plan on the left, mini iso + counter on the right. */
const LX = 330;
const LY = 245;
const LCELL = 130;

const S1Layer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const n = 4;
  const ringT = s(1, 0.15);
  const midT = s(2, 0.3);
  const roofT = s(3, 0.3);
  const greenT = s(4, 0.45);
  const dimT = s(4, 0.1);
  const fill = (a: number, b: number): Fill => {
    if (isRing(a, b, n)) return { c: VIO, o: 0.55 * ease(f, ringT + (a + b) * 2, 10) };
    if (f >= greenT) return { c: OK, o: 0.7 * ease(f, greenT, 12) };
    return { c: BLU, o: 0.18 * ease(f, midT, 10) };
  };
  const op = (a: number, b: number) => (a === 3 || b === 3 ? fadeTo(f, dimT, 0.4, 14) : 1);
  const e = ease(f, ringT + 10, 10);
  return (
    <>
      <Stage>
        <G t={s(0, 0.1)}>
          <Plan x={LX} y={LY} n={n} cell={LCELL} fill={fill} op={op} />
        </G>
        <Orient x={LX} y={LY} n={n} cell={LCELL} t={s(0, 0.5)} />
        {e > 0 && <g opacity={e}>{ringTicks(LX, LY, n, LCELL, 1)}</g>}
        <G t={midT}>
          <rect x={LX + LCELL} y={LY + LCELL} width={2 * LCELL} height={2 * LCELL} fill="none" stroke={f >= greenT ? OK : BLU} strokeWidth={10} rx={8} />
        </G>
        <Roof x={LX} y={LY} m={3} cell={LCELL} drop={ease(f, roofT, 18)} />
        {rng(2).flatMap((i) => rng(2).map((j) => <G key={`${i}${j}`} t={greenT + 4 * (i * 2 + j)}><CheckMark p={[LX + (1.5 + i) * LCELL, LY + (1.5 + j) * LCELL]} r={30} /></G>))}
        <G t={s(4, 0.1)}>
          <Lbl p={[LX + 4 * LCELL + 60, LY + 3.4 * LCELL]} text="front row" color={C.muted} size={48} anchor="start" />
          <Lbl p={[LX + 4 * LCELL + 40, LY + 2 * LCELL]} text="right column" color={C.muted} size={48} anchor="start" />
        </G>
        <MiniIso layer={0} clean={f >= greenT ? [[1, 1, 0], [2, 1, 0], [1, 2, 0], [2, 2, 0]] : []} />
        <Lbl p={[1000, 190]} text="bottom layer: 4 × 4" anchor="start" size={52} />
        <G t={roofT + 6}>
          <Lbl p={[1000, 760]} text="3 × 3 layer above" color={BLU} anchor="start" size={52} />
        </G>
      </Stage>
      <H t={midT}>
        <Pill x={1010} y={290} color={BLU}>4 cubes</Pill>
      </H>
      <Counter x={1000} y={600} t={s(5, 0.1)} tex="4" />
    </>
  );
};

const S1Layer2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const n = 3;
  const cell = 150;
  const x = LX;
  const y = LY + 10;
  const greenT = s(2, 0.35);
  const fill = (a: number, b: number): Fill => (isRing(a, b, n) ? { c: VIO, o: 0.55 * ease(f, s(0, 0.2) + (a + b) * 2, 10) } : f >= greenT ? { c: OK, o: 0.7 * ease(f, greenT, 12) } : { c: BLU, o: 0.18 * ease(f, s(0, 0.5), 10) });
  return (
    <>
      <Stage>
        <Plan x={x} y={y} n={n} cell={cell} fill={fill} />
        <Orient x={x} y={y} n={n} cell={cell} t={2} />
        <g opacity={ease(f, s(0, 0.2) + 12, 10)}>{ringTicks(x, y, n, cell, 1)}</g>
        <G t={s(0, 0.5)}>
          <rect x={x + cell} y={y + cell} width={cell} height={cell} fill="none" stroke={f >= greenT ? OK : BLU} strokeWidth={10} rx={8} />
        </G>
        <Roof x={x} y={y} m={2} cell={cell} drop={ease(f, s(1, 0.2), 18)} />
        <G t={s(1, 0.5)} out={greenT}>
          <Lbl p={[x + 1.5 * cell, y + 1.5 * cell]} text="?" color={BLU} size={90} />
        </G>
        <G t={greenT + 6}>
          <CheckMark p={[x + 1.5 * cell, y + 1.5 * cell]} r={36} />
        </G>
        <MiniIso layer={1} clean={[...(f >= greenT ? [[1, 1, 1] as Cu] : []), [1, 1, 0], [2, 1, 0], [1, 2, 0], [2, 2, 0]]} />
        <Lbl p={[1000, 190]} text="layer two: 3 × 3" anchor="start" size={52} />
        <G t={s(1, 0.2)}>
          <Lbl p={[1000, 760]} text="2 × 2 layer above" color={BLU} anchor="start" size={52} />
        </G>
      </Stage>
      <Counter x={1000} y={600} t={greenT + 10} tex="4 + 1" />
    </>
  );
};

const S1Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = 2.4;
  const ox = 1470;
  const oy = 520;
  const eqT = s(2, 0.58);
  const ansT = s(2, 0.97);
  return (
    <>
      <Stage>
        <G t={s(0, 0.1)}>
          <Plan x={250} y={300} n={2} cell={140} fill={() => ({ c: VIO, o: 0.55 })} />
          <Lbl p={[390, 215]} text="2 × 2" size={52} />
          {ringTicks(250, 300, 2, 140, 1)}
        </G>
        <G t={s(1, 0.2)}>
          <Plan x={760} y={300} n={1} cell={140} fill={() => ({ c: VIO, o: 0.55 })} />
          <Lbl p={[830, 215]} text="1 × 1" size={52} />
          {ringTicks(760, 300, 1, 140, 1)}
        </G>
        <G t={s(1, 0.45)}>
          <Lbl p={[830, 500]} text="top is painted" color={VIO} size={52} />
        </G>
        <Iso cubes={PYR} k={k} ox={ox} oy={oy} paint={() => 1} />
        {f >= eqT &&
          CLEAN.map((c, i) => {
            const fs = faceOf(c, k, ox, oy + (26 * 4 * k) / 2 - 13 * 4 * k);
            return (
              <g key={i} opacity={ease(f, eqT + i * 3, 10)}>
                {(['top', 'front', 'right'] as Face[]).map((fc) => (
                  <polygon key={fc} points={pts(fs[fc])} fill={OK} fillOpacity={0.55} stroke={OK} strokeWidth={2.5} />
                ))}
              </g>
            );
          })}
      </Stage>
      <H t={s(2, 0.1)}>
        <div style={{ position: 'absolute', left: 250, top: 670, whiteSpace: 'nowrap' }}>
          <Tex tex="4 + 1" size={100} />
          {f >= eqT && <Tex tex={'\\;=\\;\\textcolor{#21c45d}{5}'} size={100} />}
        </div>
      </H>
      <Confetti x={1000} y={700} start={ansT} seed={7} />
      <Answer x={1000} y={700} value="C  5" start={ansT} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2 ----------
const S2Tops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = 2.2;
  const ox = 1560;
  const oy = 520;
  const flash = ease(f, s(2, 0.15), 14);
  const topsPaint = (c: Cu, fc: Face) => {
    if (fc !== 'top') return 0;
    const hasRoof = PYR.some((q) => q[0] === c[0] && q[1] === c[1] && q[2] === c[2] + 1);
    return hasRoof ? 0 : flash;
  };
  return (
    <>
      <Stage>
        <G t={s(1, 0.1)}>
          <Plan x={190} y={300} n={4} cell={120} fill={() => ({ c: VIO, o: 0.55 * flash })} />
          <Lbl p={[430, 215]} text="looking down from above" size={44} />
        </G>
        <Iso cubes={PYR} k={k} ox={ox} oy={oy} paint={topsPaint} />
      </Stage>
      <H t={s(0, 0.4)}>
        <Tx x={770} y={170} tex={'30 - \\text{painted} = \\,?'} size={60} />
      </H>
      <H t={s(2, 0.45)}>
        <Pill x={730} y={640} color={VIO}>16 painted</Pill>
      </H>
      <H t={s(3, 0.55)}>
        <Tx x={730} y={380} tex={'30 - 16 = \\textcolor{#0cc281}{14}'} size={80} />
        <Text x={730} y={490} w={620} size={48} color={C.muted}>cubes with a cube on top</Text>
      </H>
    </>
  );
};

const S2Walls: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cell = 100;
  const X1 = 240;
  const X2 = 740;
  const X3 = 1140;
  const Y = 330;
  const wall = (a: number, b: number, m: number) => a < m && b < m && (a === 0 || b === 0);
  const t3 = s(3, 0.35);
  const t4 = s(4, 0.35);
  const t5 = s(5, 0.4);
  const t7 = s(7, 0.35);
  const mk = (n: number, m: number, tw: number, tg: number) => (a: number, b: number): Fill => {
    const inRoof = a < m && b < m;
    if (inRoof && wall(a, b, m)) return { c: VIO, o: 0.6 * ease(f, tw + (a + b) * 2, 10) };
    if (inRoof && f >= tg) return { c: OK, o: 0.7 * ease(f, tg, 12) };
    void n;
    return undefined;
  };
  const rowSlot = (X: number, W: number, y: number, tex: string, t: number, badge: string, tb: number, out: number) => (
    <>
      <H t={tb} out={out}>
        <Text x={X} y={y} w={W} size={50} weight={800} color={BLU} align="center">{badge}</Text>
      </H>
      <H t={t}>
        <div style={{ position: 'absolute', left: X, top: y - 4, width: W, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={tex} size={58} />
        </div>
      </H>
    </>
  );
  return (
    <>
      <Stage>
        <Plan x={X1} y={Y} n={4} cell={cell} fill={mk(4, 3, t3, t7)} />
        <Plan x={X2} y={Y} n={3} cell={cell} fill={mk(3, 2, t4, t7)} />
        <Plan x={X3} y={Y} n={2} cell={cell} fill={(a, b) => (a === 0 && b === 0 && f >= t5 ? { c: VIO, o: 0.6 * ease(f, t5, 10) } : undefined)} />
        {/* layer names */}
        <Lbl p={[X1 + 200, 205]} text="bottom layer" size={48} />
        <Lbl p={[X2 + 150, 205]} text="layer two" size={48} />
        <Lbl p={[X3 + 100, 205]} text="layer three" size={48} />
        {/* dashed roofs */}
        <Roof x={X1} y={Y} m={3} cell={cell} drop={ease(f, 8, 16)} />
        <Roof x={X2} y={Y} m={2} cell={cell} drop={ease(f, 8, 16)} />
        <Roof x={X3} y={Y} m={1} cell={cell} drop={ease(f, 8, 16)} />
        {/* L0: the front row and right column stick out */}
        {[[X1, 4], [X2, 3], [X3, 2]].map(([X, n], i) => (
          <G key={i} t={s(0, 0.35)} out={s(1, 0.05)}>
            <rect x={X} y={Y + (n - 1) * cell} width={n * cell} height={cell} fill="none" stroke={AMB} strokeWidth={9} />
            <rect x={X + (n - 1) * cell} y={Y} width={cell} height={n * cell} fill="none" stroke={AMB} strokeWidth={9} />
          </G>
        ))}
        <G t={s(0, 0.5)} out={s(1, 0.05)}>
          <Lbl p={[X1 + 200, Y + 4 * cell + 50]} text="sticks out one step" color={AMB} size={50} />
        </G>
        {/* L1: neighbors in front and to the right; back and left walls */}
        <G t={s(1, 0.3)} out={s(2, 0.2)}>
          <Line a={[X1 + 1.5 * cell, Y + 1.5 * cell]} b={[X1 + 2.5 * cell - 14, Y + 1.5 * cell]} color={OK} w={9} head />
          <Line a={[X1 + 1.5 * cell, Y + 1.5 * cell]} b={[X1 + 1.5 * cell, Y + 2.5 * cell - 14]} color={OK} w={9} head />
        </G>
        <G t={s(1, 0.55)}>
          <Line a={[X1, Y]} b={[X1 + 4 * cell, Y]} color={VIO} w={16} />
          <Line a={[X1, Y]} b={[X1, Y + 4 * cell]} color={VIO} w={16} />
          <Lbl p={[X1 + 200, Y - 38]} text="back wall" color={VIO} size={48} />
          <Lbl p={[X1 - 44, Y + 200]} text="left wall" color={VIO} size={48} rot={-90} />
        </G>
        {/* L3 corner pulse */}
        {f >= t3 && f < t3 + 40 && <rect x={X1 - 6} y={Y - 6} width={cell + 12} height={cell + 12} fill="none" stroke={AMB} strokeWidth={10 * pulse(f, t3, 36)} rx={8} />}
      </Stage>
      {rowSlot(X1, 4 * cell, Y + 4 * cell + 24, '3 + 3 - 1 = 5', s(3, 0.65), '9 covered', s(2, 0.35), s(3, 0.6))}
      {rowSlot(X2, 3 * cell, Y + 3 * cell + 24, '2 + 2 - 1 = 3', s(4, 0.7), '4 covered', s(4, 0.1), s(4, 0.65))}
      <H t={s(5, 0.5)}>
        <Text x={X3} y={Y + 2 * cell + 24} w={2 * cell} size={50} weight={800} color={VIO} align="center">1</Text>
      </H>
      <H t={s(6, 0.35)}>
        <Tx x={1400} y={250} tex={'5 + 3 + 1 = 9'} size={58} />
        <Text x={1400} y={330} w={420} size={48} color={C.muted}>more painted</Text>
      </H>
      <H t={s(7, 0.12)}>
        <Tx x={1400} y={410} tex={'16 + 9 = 25'} size={58} />
      </H>
      <H t={s(7, 0.45)}>
        <Tx x={1400} y={520} tex={'30 - 25 = \\phantom{5}'} size={62} />
      </H>
      <H t={s(7, 0.67)}>
        <Tx x={1400} y={520} tex={'\\phantom{30 - 25 = }\\textcolor{#21c45d}{5}'} size={62} />
      </H>
      <Sequence from={s(7, 0.97)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Card x={1180} y={650} w={680} size={42} border={BLU} t={s(8, 0.3)}>
        Pick this one when painted cubes are easier to spot.
      </Card>
    </>
  );
};

// ---------- traps ----------
const CardFrame: React.FC<{ t: number; out: number; letter: string; value: string; children?: React.ReactNode }> = ({ t, out, letter, value, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 190, top: 160, width: 1540, height: 650, background: C.card, border: `7px solid ${RED}`, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ position: 'absolute', left: 40, top: 34, display: 'flex', alignItems: 'center', gap: 22, fontSize: 90, fontWeight: 900, color: RED }}>
        <svg width={80} height={80} viewBox="0 0 80 80"><circle cx={40} cy={40} r={40} fill={RED} /><path d="M24 24 L56 56 M56 24 L24 56" stroke="#fff" strokeWidth={9} strokeLinecap="round" /></svg>
        <span>{letter}</span>
        <span style={{ color: INK }}>{value}</span>
      </div>
      {children}
    </div>
  </H>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cell = 90;
  // B
  const bT = s(0, 0.02);
  const bOut = s(1, 0.0);
  // A
  const aT = s(1, 0.02);
  const aOut = s(3, 0.0);
  // D
  const dT = s(3, 0.02);
  const dOut = s(5, 0.0);
  // E
  const eT = s(5, 0.02);
  const eOut = s(6, 0.0);
  const kk = 1.8;
  const dBox = (ox: number, oy: number) => {
    const c: Cu = [0, 0, 2];
    const fs = faceOf(c, kk, ox, oy + (26 * 4 * kk) / 2 - 13 * 4 * kk);
    return (['top', 'front', 'right'] as Face[]).map((fc) => <polygon key={fc} points={pts(fs[fc])} fill={AMB} fillOpacity={0.85} stroke={AMB} strokeWidth={3} />);
  };
  const ex = { x: 830, y: 330 }; // exploded cube position (D)
  const rowCells = (x: number, y: number, n: number, mid: number[]) => (
    <g>
      {rng(n).map((i) => (
        <rect key={i} x={x + i * 100} y={y} width={100} height={100} fill={mid.includes(i) ? OK : '#fff'} fillOpacity={mid.includes(i) ? 0.65 : 1} stroke="#7b8190" strokeWidth={4} />
      ))}
    </g>
  );
  return (
    <>
      <CardFrame t={bT} out={bOut} letter="B" value="4" />
      <CardFrame t={aT} out={aOut} letter="A" value="3" />
      <CardFrame t={dT} out={dOut} letter="D" value="6" />
      <CardFrame t={eT} out={eOut} letter="E" value="9" />
      <Stage>
        {/* B: bottom layer middle only, layer two's centre blinks "missed" */}
        <G t={bT + 6} out={bOut}>
          <Plan x={560} y={330} n={4} cell={cell} fill={(a, b) => (!isRing(a, b, 4) ? { c: OK, o: 0.65 } : undefined)} />
          <Lbl p={[740, 285]} text="bottom layer" size={48} />
        </G>
        <G t={s(0, 0.45)} out={bOut}>
          <Plan x={1050} y={330} n={3} cell={cell} fill={(a, b) => (a === 1 && b === 1 ? { c: AMB, o: 0.5 + 0.4 * Math.sin(f / 4) } : undefined)} />
          <Lbl p={[1185, 285]} text="layer two" size={48} />
          <Lbl p={[1185, 660]} text="missed!" color={RED} size={60} />
        </G>
        {/* A: one row each */}
        <G t={aT + 6} out={aOut}>
          {rowCells(430, 410, 4, [1, 2])}
          {rowCells(430, 580, 3, [1])}
          <Lbl p={[630, 370]} text="a row of 4" size={48} />
          <Lbl p={[580, 720]} text="a row of 3" size={48} />
        </G>
        <G t={s(2, 0.15)} out={aOut}>
          <Plan x={900} y={350} n={4} cell={cell} fill={(a, b) => (!isRing(a, b, 4) ? { c: OK, o: 0.65 } : undefined)} />
          <Lbl p={[1080, 305]} text="the middle square" size={48} />
        </G>
        {/* D: small pyramid with the cube under the top highlighted, then the exploded cube */}
        <G t={dT + 6} out={dOut}>
          <g>
            <Iso cubes={PYR} k={kk} ox={560} oy={560} paint={() => 0.5} />
            {dBox(560, 560)}
          </g>
          <Lbl p={[560, 770]} text="the cube under the top" size={48} />
        </G>
        <G t={s(4, 0.2)} out={dOut}>
          <g>
            <polygon points={pts([P(0, 0, 1, 7, 1250, 560), P(0, 1, 1, 7, 1250, 560), P(0, 1, 0, 7, 1250, 560), P(0, 0, 0, 7, 1250, 560)])} fill={VIO} fillOpacity={0.7} stroke={VIO} strokeWidth={4} />
            <polygon points={pts([P(0, 0, 1, 7, 1250, 560), P(1, 0, 1, 7, 1250, 560), P(1, 0, 0, 7, 1250, 560), P(0, 0, 0, 7, 1250, 560)])} fill={VIO} fillOpacity={0.5} stroke={VIO} strokeWidth={4} />
            <OneCube k={7} ox={1250} oy={560 - 0} fill="#ffffff" fillOpacity={0.08} stroke={C.muted} sw={4} dash="10 8" />
            <Lbl p={[1010, 450]} text="left wall" color={VIO} size={52} />
            <Lbl p={[1500, 440]} text="back wall" color={VIO} size={52} />
          </g>
        </G>
        {void ex}
        {/* E: nine covered cubes, five touch a wall */}
        <G t={eT + 6} out={eOut}>
          <Plan x={600} y={330} n={4} cell={cell} fill={(a, b) => (a < 3 && b < 3 ? (a === 0 || b === 0 ? { c: VIO, o: 0.6 * ease(f, s(5, 0.55) + a + b, 10) } : { c: BLU, o: 0.2 }) : undefined)} />
          <Roof x={600} y={330} m={3} cell={cell} drop={ease(f, eT + 10, 14)} fillO={0} />
          <Lbl p={[780, 285]} text="the roofed cubes" size={48} />
        </G>
      </Stage>
      <H t={aT + 10} out={s(2, 0.05)}>
        <Tx x={1230} y={440} tex={'2 + 1 = 3'} size={84} />
      </H>
      <H t={s(2, 0.2)} out={aOut}>
        <Tx x={1320} y={430} tex={'2 \\times 2 = 4'} size={72} />
        <Text x={1320} y={530} w={300} size={52} color={RED}>not 2</Text>
      </H>
      <H t={dT + 10} out={dOut}>
        <Tx x={640} y={205} tex={'4 + 1 + 1 = 6'} size={76} />
      </H>
      <H t={eT + 10} out={eOut}>
        <Text x={1180} y={420} w={500} size={56} weight={800} color={VIO}>5 touch a wall</Text>
      </H>
      <H t={s(6, 0.1)}>
        <div style={{ position: 'absolute', left: 300, top: 330, width: 1320, background: C.card, border: `7px solid ${OK}`, borderRadius: 32, padding: '44px 56px', fontSize: 70, fontWeight: 900, textAlign: 'center', lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          Check <span style={{ color: OK }}>all 5 sides</span>, not just the top.
        </div>
      </H>
    </>
  );
};

// ---------- variant ----------
const V_K = 2.4;
const V_OX = 600;
const V_OY = 500;
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const names = [5, 4, 3, 2, 1];
  return (
    <>
      <Stage>
        <Iso cubes={PYR5} k={V_K} ox={V_OX} oy={V_OY} height={5} paint={() => 1} />
        {names.map((n, z) => {
          const from = isoPt(n, n / 2, z + 0.5, V_K, V_OX, V_OY, 5);
          const y = 250 + (4 - z) * 78;
          return (
            <G key={z} t={s(0, 0.45 + 0.1 * z)}>
              <Line a={from} b={[1010, y]} color={C.muted} w={4} dash="2 10" />
              <Lbl p={[1030, y]} text={`${n} × ${n}`} anchor="start" size={54} />
            </G>
          );
        })}
      </Stage>
      <H t={s(1, 0.55)}>
        <Tx x={1010} y={640} tex={'25 + 16 + 9 + 4 + 1 = 55'} size={64} />
        <Text x={1010} y={735} w={800} size={52}>How many have no paint?</Text>
      </H>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cell = 100;
  const X1 = 200;
  const X2 = 800;
  const X3 = 1300;
  const Y = 230;
  const g1 = s(0, 0.55);
  const g2 = s(2, 0.25);
  const g3 = s(2, 0.55);
  const eq = s(3, 0.66);
  return (
    <>
      <Stage>
        <Plan x={X1} y={Y} n={5} cell={cell} fill={(a, b) => (isRing(a, b, 5) ? { c: VIO, o: 0.55 * ease(f, s(0, 0.12) + (a + b), 10) } : { c: OK, o: 0.7 * ease(f, g1, 12) })} op={(a, b) => (a === 4 || b === 4 ? fadeTo(f, s(1, 0.3), 0.4, 14) : 1)} />
        <Lbl p={[X1 + 250, 160]} text="5 × 5" size={52} />
        <Roof x={X1} y={Y} m={4} cell={cell} drop={ease(f, s(1, 0.15), 18)} />
        <G t={s(2, 0.05)}>
          <Plan x={X2} y={Y} n={4} cell={cell} fill={(a, b) => (!isRing(a, b, 4) ? { c: OK, o: 0.7 * ease(f, g2, 12) } : { c: VIO, o: 0.55 })} />
          <Lbl p={[X2 + 200, 160]} text="4 × 4" size={52} />
          <Roof x={X2} y={Y} m={3} cell={cell} drop={ease(f, s(2, 0.15), 18)} />
        </G>
        <G t={s(2, 0.4)}>
          <Plan x={X3} y={Y} n={3} cell={cell} fill={(a, b) => (a === 1 && b === 1 ? { c: OK, o: 0.7 * ease(f, g3, 12) } : { c: VIO, o: 0.55 })} />
          <Lbl p={[X3 + 150, 160]} text="3 × 3" size={52} />
          <Roof x={X3} y={Y} m={2} cell={cell} drop={ease(f, s(2, 0.45), 18)} />
        </G>
      </Stage>
      <H t={g1}>
        <Text x={X1} y={Y + 5 * cell + 20} w={5 * cell} size={56} weight={900} color={OK} align="center">9</Text>
      </H>
      <H t={g2}>
        <Text x={X2} y={Y + 4 * cell + 20} w={4 * cell} size={56} weight={900} color={OK} align="center">4</Text>
      </H>
      <H t={g3}>
        <Text x={X3} y={Y + 3 * cell + 20} w={3 * cell} size={56} weight={900} color={OK} align="center">1</Text>
      </H>
      <H t={s(3, 0.12)}>
        <Tx x={820} y={750} tex={'9 + 4 + 1 = \\phantom{14}'} size={84} />
      </H>
      <H t={eq}>
        <Tx x={820} y={750} tex={'\\phantom{9 + 4 + 1 = }\\textcolor{#21c45d}{14}'} size={84} />
      </H>
      <Answer x={1700} y={740} value="14" start={s(3, 0.97)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = 5;
  const ox = 520;
  const oy = 480;
  const all = [0, 0, 0, 0, 0].map(() => 0);
  void all;
  return (
    <>
      <Stage>
        <G t={2} out={s(1, 0.0)}>
          {NB.map((nb) => {
            const [cx, cy] = cubeCenter(nb.d, k, ox, oy);
            return <OneCube key={nb.name} k={k} ox={cx} oy={cy} fill={C.violetSoft} stroke={VIO} sw={3} dash="12 9" grey={false} />;
          })}
          <OneCube k={k} ox={ox} oy={oy} fill={OK} fillOpacity={0.45} stroke={OK} sw={4} />
          {NB.map((nb) => (
            <Lbl key={nb.name} p={[ox + nb.lab[0] * 22.55 * k + (nb.lab[0] === 0 ? 0 : Math.sign(nb.lab[0]) * 14), oy + nb.lab[1] * 13 * k]} text={nb.name} color={VIO} size={48} />
          ))}
        </G>
      </Stage>
      <Card x={1010} y={290} w={800} size={52} border={OK} t={s(0, 0.45)} out={s(1, 0.0)}>
        <span style={{ color: OK }}>Clean</span> only if cubes cover its left, right, front, back and top.
      </Card>
      <Card x={1010} y={230} w={800} size={52} t={s(1, 0.2)}>
        <span style={{ color: VIO }}>1.</span> Peel off each layer's outer ring.
      </Card>
      <Card x={1010} y={470} w={800} size={52} t={s(1, 0.6)}>
        <span style={{ color: VIO }}>2.</span> Check the roof covers what's left.
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  's1-rule': S1Rule,
  's1-layer1': S1Layer1,
  's1-layer2': S1Layer2,
  's1-top': S1Top,
  's2-tops': S2Tops,
  's2-walls': S2Walls,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pyramid painted purple with a big "?". No numbers, no answer.
export const Thumb: React.FC = () => {
  const k = 2.9;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'cubes stay', <span key="c" style={{ color: VIO }}>clean?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Iso cubes={PYR} k={k} ox={320} oy={330} paint={() => 1} />
        <circle cx={500} cy={120} r={76} fill="#fff" stroke={VIO} strokeWidth={9} />
        <Lbl p={[500, 124]} text="?" color={VIO} size={120} stroke={false} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
void fadeUp;
