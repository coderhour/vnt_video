import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill } from '../../lib/ui';

export const SLUG = '2026-11-16-painted-box-36';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

// ---------- isometric boxes: lattice point (a, b, h) -> pixels. +a runs right-down, +b left-down, +h up ----------
type Dims = [number, number, number];
type Face = 'top' | 'left' | 'right';
type Proj = (a: number, b: number, h: number) => Pt;
const C3 = 0.866;
/** Projection of an A x B x H box whose picture is centred at (cx, cy). */
const mkProj = (A: number, B: number, H: number, u: number, cx: number, cy: number): Proj => {
  const x0 = cx - ((A - B) / 2) * C3 * u;
  const y0 = cy - ((A + B) / 2 - H) * 0.5 * u;
  return (a, b, h) => [x0 + (a - b) * C3 * u, y0 + ((a + b) / 2 - h) * u];
};
const pts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
const PAINT = { top: '#a9eed6', left: '#63dcb2', right: '#2cc994' };
const GREY = { top: '#f1f3f5', left: '#e6e9ed', right: '#d8dce1' };
const VIOL = { top: '#e7e2ff', left: '#d3c9ff', right: '#baacff' };
const FACES: Face[] = ['top', 'left', 'right'];

const cellPts = (p: Proj, off: Dims, d: Dims, face: Face, i: number, j: number, w = 1, g = 1): Pt[] => {
  const [a0, b0, h0] = off;
  const [A, B, H] = d;
  if (face === 'top') {
    const h = h0 + H;
    return [p(a0 + i, b0 + j, h), p(a0 + i + w, b0 + j, h), p(a0 + i + w, b0 + j + g, h), p(a0 + i, b0 + j + g, h)];
  }
  if (face === 'left') {
    const b = b0 + B;
    return [p(a0 + i, b, h0 + j), p(a0 + i + w, b, h0 + j), p(a0 + i + w, b, h0 + j + g), p(a0 + i, b, h0 + j + g)];
  }
  const a = a0 + A;
  return [p(a, b0 + i, h0 + j), p(a, b0 + i + w, h0 + j), p(a, b0 + i + w, h0 + j + g), p(a, b0 + i, h0 + j + g)];
};
const faceSize = (d: Dims, face: Face): [number, number] => (face === 'top' ? [d[0], d[1]] : face === 'left' ? [d[0], d[2]] : [d[1], d[2]]);

type CellFill = { c: string; o?: number } | undefined;
const IsoBox: React.FC<{
  p: Proj;
  d: Dims;
  off?: Dims;
  base?: Record<Face, string>;
  stroke?: string;
  grid?: boolean;
  sw?: number;
  cell?: (face: Face, i: number, j: number) => CellFill;
  opacity?: number;
  fo?: Partial<Record<Face, number>>; // per-face opacity
  shift?: Partial<Record<Face, Pt>>; // per-face translation
  dash?: string;
}> = ({ p, d, off = [0, 0, 0], base = PAINT, stroke = '#7b8190', grid = false, sw = 2.5, cell, opacity = 1, fo = {}, shift = {}, dash }) => (
  <g opacity={opacity}>
    {FACES.map((fc) => {
      const [ni, nj] = faceSize(d, fc);
      const sh = shift[fc] ?? [0, 0];
      return (
        <g key={fc} opacity={fo[fc] ?? 1} transform={`translate(${sh[0]} ${sh[1]})`}>
          <polygon points={pts(cellPts(p, off, d, fc, 0, 0, ni, nj))} fill={base[fc]} stroke={stroke} strokeWidth={grid ? sw * 1.6 : sw * 1.4} strokeLinejoin="round" strokeDasharray={dash} />
          {grid &&
            rng(nj).flatMap((j) =>
              rng(ni).map((i) => {
                const cf = cell ? cell(fc, i, j) : undefined;
                return <polygon key={`${i}-${j}`} points={pts(cellPts(p, off, d, fc, i, j))} fill={cf ? cf.c : 'none'} fillOpacity={cf ? (cf.o ?? 1) : 1} stroke={stroke} strokeOpacity={0.55} strokeWidth={sw} strokeLinejoin="round" />;
              }),
            )}
        </g>
      );
    })}
  </g>
);

// ---------- small helpers ----------
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string }> = ({ x, y, tex, size = 64, color = INK }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; stroke?: boolean }> = ({ p, text, color = INK, size = 48, anchor = 'middle', stroke = true }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={stroke ? C.bg : 'none'} strokeWidth={stroke ? 9 : 0} strokeLinejoin="round">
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
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15 }}>{children}</div>
  </H>
);
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; t?: number }> = ({ x, y, size = 50, start = () => 0, hi, t = 0 }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {[54, 60, 66, 72, 84].map((c, i) => {
        const on = hi === i ? hl : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: on > 0 ? `4px solid ${OK}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; t: number }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 10);
  return q <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w * q, height: 8, borderRadius: 4, background: INK }} />;
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- generic (smooth) box with the hidden block, labels and the peel ----------
const CTR: Pt = [520, 500];
/** Outer shell of `d` (smooth, painted) peeling outward by `pp`; the violet block (off 1,1,1) shows through. */
const PeelBox: React.FC<{ p: Proj; d: Dims; ghost?: number; pp?: number; grid?: boolean; shellCell?: (face: Face, i: number, j: number) => CellFill; blockGrid?: boolean }> = ({ p, d, ghost = 0, pp = 0, grid = false, shellCell, blockGrid = false }) => {
  const bd: Dims = [d[0] - 2, d[1] - 2, d[2] - 2];
  const dist = 46;
  const shell = 1 - 0.22 * ghost - 0.7 * pp;
  return (
    <g>
      {(ghost > 0 || pp > 0) && <IsoBox p={p} d={bd} off={[1, 1, 1]} base={VIOL} stroke={VIO} grid={blockGrid} sw={2} opacity={Math.max(ghost * 0.9, pp)} />}
      <IsoBox p={p} d={d} grid={grid} cell={shellCell} opacity={shell} shift={{ top: [0, -dist * pp], left: [-dist * 0.8 * pp, dist * 0.5 * pp], right: [dist * 0.8 * pp, dist * 0.5 * pp] }} />
      {(ghost > 0 || pp > 0) && (
        <g opacity={Math.max(ghost, pp) * (1 - 0.0 * pp)}>
          {FACES.map((fc) => {
            const [ni, nj] = faceSize(bd, fc);
            return <polygon key={fc} points={pts(cellPts(p, [1, 1, 1], bd, fc, 0, 0, ni, nj))} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" />;
          })}
        </g>
      )}
    </g>
  );
};
/** n / n / n+1 style labels along the outer box edges (px offsets keep them clear of the box). */
const EdgeLabels: React.FC<{ p: Proj; d: Dims; texts: [string, string, string]; size?: number; color?: string; off?: Dims }> = ({ p, d, texts, size = 54, color = INK, off = [0, 0, 0] }) => {
  const [a0, b0, h0] = off;
  const [A, B, H] = d;
  const m1 = p(a0 + A / 2, b0 + B, h0);
  const m2 = p(a0 + A, b0 + B / 2, h0);
  const m3 = p(a0 + A, b0, h0 + H / 2);
  return (
    <g>
      <Lbl p={[m1[0] - 36, m1[1] + 44]} text={texts[0]} color={color} size={size} />
      <Lbl p={[m2[0] + 36, m2[1] + 44]} text={texts[1]} color={color} size={size} />
      <Lbl p={[m3[0] + 64, m3[1]]} text={texts[2]} color={color} size={size} anchor="start" />
    </g>
  );
};
const QMark: React.FC<{ p: Pt; t: number }> = ({ p, t }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  if (s <= 0) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={36} fill={C.card} stroke={VIO} strokeWidth={6} />
      <Lbl p={[0, 3]} text="?" color={VIO} size={54} stroke={false} />
    </g>
  );
};

// ---------- the real 5 x 5 x 6 box (cell classification) ----------
const D5: Dims = [5, 5, 6];
type Cls = 'mid' | 'edge' | 'corner';
const clsOf = (fc: Face, i: number, j: number, d: Dims = D5): Cls => {
  const [ni, nj] = faceSize(d, fc);
  const bi = i === 0 || i === ni - 1;
  const bj = j === 0 || j === nj - 1;
  return bi && bj ? 'corner' : bi || bj ? 'edge' : 'mid';
};
const AMBER_SOFT = 'rgba(245,165,36,0.55)';

// ---------- flat nets ----------
const NetFace: React.FC<{ x: number; y: number; cols: number; rows: number; cell: number; fill?: (i: number, j: number) => CellFill; op?: number; tx?: number; ty?: number; sc?: number }> = ({ x, y, cols, rows, cell, fill, op = 1, tx = 0, ty = 0, sc = 1 }) => (
  <g opacity={op} transform={`translate(${tx} ${ty}) translate(${x + (cols * cell) / 2} ${y + (rows * cell) / 2}) scale(${sc}) translate(${-(x + (cols * cell) / 2)} ${-(y + (rows * cell) / 2)})`}>
    {rng(rows).flatMap((j) =>
      rng(cols).map((i) => {
        const cf = fill ? fill(i, j) : undefined;
        return <rect key={`${i}-${j}`} x={x + i * cell} y={y + j * cell} width={cell} height={cell} fill={cf ? cf.c : '#e9ecef'} fillOpacity={cf ? (cf.o ?? 1) : 1} stroke="#fff" strokeWidth={cell > 28 ? 3 : 2.5} />;
      }),
    )}
    <rect x={x} y={y} width={cols * cell} height={rows * cell} fill="none" stroke="#7b8190" strokeWidth={4} />
  </g>
);
/** Face k: 0..3 long faces (5 x 6), 4 = top square, 5 = bottom square. */
const netRect = (k: number, ox: number, oy: number, c: number) => (k < 4 ? { x: ox + 5 * c * k, y: oy, cols: 5, rows: 6 } : k === 4 ? { x: ox + 5 * c, y: oy - 5 * c, cols: 5, rows: 5 } : { x: ox + 5 * c, y: oy + 6 * c, cols: 5, rows: 5 });
const MID = { c: C.primary, o: 0.9 };
const BORDER = { c: '#e9ecef' };

// ================= scenes =================
const GEN: Dims = [4, 4, 5]; // generic smooth box: n x n x (n + 1), drawn a bit taller
const GU = 64;
const gp = mkProj(...GEN, GU, 520, 500);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const ghost = ease(f, s(0, 0.25), 20);
  return (
    <>
      <Stage>
        <PeelBox p={gp} d={GEN} ghost={ghost} />
        <EdgeLabels p={gp} d={GEN} texts={['n', 'n', 'n + 1']} />
        {[gp(2, 4, 0), gp(4, 2, 0), gp(4, 0, 2.5)].map((q, i) => (
          <QMark key={i} p={[q[0] + [-100, 100, 274][i], q[1] + [44, 44, 0][i]]} t={s(0, 0.68) + 4 * i} />
        ))}
      </Stage>
      <H t={s(0, 0.25)}>
        <Pill x={1110} y={400} color={VIO} style={{ fontSize: 72, padding: '16px 44px' }}>
          36 no paint
        </Pill>
      </H>
    </>
  );
};

const QTEXT = 'A box that is n × n × (n + 1) is painted on all six faces and then cut into unit cubes. Exactly 36 of the unit cubes have no paint. How many of the unit cubes have exactly one painted face?';
const sp = mkProj(...GEN, 46, 440, 500);

const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <PeelBox p={sp} d={GEN} ghost={0.9} />
        <EdgeLabels p={sp} d={GEN} texts={['n', 'n', 'n + 1']} size={48} />
      </Stage>
      <Card x={930} y={120} w={930} size={46} t={4}>
        A box that is <Mark on={s(1, 0.35)}>n × n × (n + 1)</Mark> is painted on <Mark on={s(1, 0.7)}>all six faces</Mark> and then cut into unit cubes. Exactly{' '}
        <Mark on={s(2, 0.3)}>36</Mark> of the unit cubes <Mark on={s(2, 0.55)}>have no paint</Mark>. How many of the unit cubes have <Mark on={s(3, 0.3)}>exactly one painted face</Mark>?
      </Card>
      <ChoiceRow x={930} y={700} size={50} start={(i) => s(4, 0.05) + 8 * i} />
    </>
  );
};

const CubeIcon: React.FC<{ x: number; y: number; u: number; paint: Face[]; ring?: number }> = ({ x, y, u, paint, ring = 0 }) => {
  const p = mkProj(1, 1, 1, u, x, y);
  const base = { top: paint.includes('top') ? PAINT.top : GREY.top, left: paint.includes('left') ? PAINT.left : GREY.left, right: paint.includes('right') ? PAINT.right : GREY.right };
  return (
    <g>
      {ring > 0 && <circle cx={x} cy={y} r={u * 1.35} fill="none" stroke={OK} strokeWidth={9} opacity={ring} />}
      <IsoBox p={p} d={[1, 1, 1]} base={base} sw={2.5} />
    </g>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const a = 1;
  const b = 1;
  return (
    <>
      <Stage>
        <PeelBox p={sp} d={GEN} ghost={0.9} />
        <g opacity={0.6 + 0.4 * a}>
          <Lbl p={[sp(2, 4, 0)[0] - 36, sp(2, 4, 0)[1] + 44]} text="n" size={48} color={VIO} />
          <Lbl p={[sp(4, 2, 0)[0] + 36, sp(4, 2, 0)[1] + 44]} text="n" size={48} color={VIO} />
        </g>
        <g opacity={0.6 + 0.4 * b}>
          <Lbl p={[sp(4, 0, 2.5)[0] + 64, sp(4, 0, 2.5)[1]]} text="n + 1" size={48} anchor="start" color={VIO} />
        </g>
        <G t={4}>
          <Lbl p={[sp(4, 0, 2.5)[0] + 64, sp(4, 0, 2.5)[1] + 60]} text="one longer" size={40} anchor="start" color={C.muted} />
        </G>
        {[0, 1, 2].map((i) => {
          const x = 1090 + i * 330;
          const y = 440;
          const paint: Face[][] = [['top'], ['top', 'left'], ['top', 'left', 'right']];
          return (
            <G key={i} t={s(0, 0.12 + 0.3 * i)}>
              <CubeIcon x={x} y={y} u={96} paint={paint[i]} ring={i === 0 ? ease(f, s(0, 0.55), 12) : 0} />
              <Lbl p={[x, y + 150]} text={['middle · 1', 'edge · 2', 'corner · 3'][i]} size={50} color={i === 0 ? OK : INK} />
            </G>
          );
        })}
      </Stage>
      <ChoiceRow x={930} y={740} size={48} />
    </>
  );
};

const PauseCard: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <Card x={90} y={150} w={1100} size={50}>
        A box that is n × (n + 1) × (n + 2) is painted on all six faces and cut into unit cubes. Exactly 24 cubes have no paint. How many have exactly one painted face?
      </Card>
    ) : (
      <>
        <Card x={90} y={150} w={1100} size={46}>
          {QTEXT}
        </Card>
        <ChoiceRow x={90} y={680} size={50} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} variant />;

// ---------- find ----------
const TBL = [
  { n: '3', blk: '1 \\times 1 \\times 2', cubes: '2', note: '', col: INK },
  { n: '4', blk: '2 \\times 2 \\times 3', cubes: '12', note: 'too few', col: INK },
  { n: '5', blk: '3 \\times 3 \\times 4', cubes: '36', note: '', col: OK },
  { n: '6', blk: '4 \\times 4 \\times 5', cubes: '80', note: 'too many', col: RED },
];
const BU = 52;
const Find: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pp = ease(f, s(1, 0.35), 40);
  const out = ease(f, s(3, 0.0), 12); // swap to the growing block
  const row = f < s(3) ? -1 : f < s(4) ? 0 : f < s(5) ? 1 : f < s(6) ? 2 : f < s(7) ? 3 : -1;
  const final = ease(f, s(7, 0.05), 14);
  const bs = [1, 2, 3, 4][Math.max(0, row)];
  const bd: Dims = [bs, bs, bs + 1];
  const bp = mkProj(...bd, BU, 480, 520);
  const rowT = [s(3, 0.15), s(4, 0.1), s(5, 0.05), s(6, 0.1)];
  const rowY = (i: number) => 280 + i * 110;
  const p5 = mkProj(5, 5, 6, 52, 470, 510);
  const shellFade = 1 - out;
  return (
    <>
      <Stage>
        <g opacity={shellFade}>
          <PeelBox p={gp} d={GEN} ghost={0.9 * (1 - ease(f, s(1, 0.3), 10))} pp={pp} />
          <G t={s(0, 0.05)} out={s(1, 0.3)}>
            <EdgeLabels p={gp} d={GEN} texts={['n', 'n', 'n + 1']} size={48} />
          </G>
          <G t={s(1, 0.3)}>
            <Line a={[gp(4, 0, 5)[0] + 120, gp(4, 0, 5)[1] + 16]} b={[gp(4, 0, 5)[0] + 120, gp(4, 0, 5)[1] + 96]} color={RED} w={7} head />
            <Line a={[gp(4, 0, 0)[0] + 120, gp(4, 0, 0)[1] - 16]} b={[gp(4, 0, 0)[0] + 120, gp(4, 0, 0)[1] - 96]} color={RED} w={7} head />
          </G>
          <G t={s(2, 0.12)}>
            <Lbl p={[gp(3, 3, 1)[0] - 120, gp(3, 3, 1)[1] + 70]} text="n − 2" size={48} color={VIO} />
            <Lbl p={[gp(3, 3, 1)[0] + 120, gp(3, 3, 1)[1] + 70]} text="n − 2" size={48} color={VIO} />
            <Lbl p={[gp(3, 1, 2.5)[0] + 100, gp(3, 1, 2.5)[1]]} text="n − 1" size={48} color={VIO} anchor="start" />
          </G>
        </g>
        {row >= 0 && f < s(7) && <IsoBox p={bp} d={bd} base={VIOL} stroke={VIO} grid sw={2} opacity={out} />}
        {/* the real box */}
        {final > 0 && (
          <g opacity={final}>
            <IsoBox p={p5} d={D5} grid opacity={0.4} />
            <IsoBox p={p5} d={[3, 3, 4]} off={[1, 1, 1]} base={VIOL} stroke={VIO} grid sw={2} />
            <EdgeLabels p={p5} d={D5} texts={['5', '5', '6']} size={54} />
            <G t={s(7, 0.5)}>
              <Lbl p={[p5(2.5, 4, 5)[0] - 28, p5(2.5, 4, 5)[1] + 24]} text="3" size={48} color={VIO} />
              <Lbl p={[p5(4, 2.5, 5)[0] + 28, p5(4, 2.5, 5)[1] + 24]} text="3" size={48} color={VIO} />
              <Lbl p={[p5(4, 1, 3)[0] + 4, p5(4, 1, 3)[1]]} text="4" size={48} color={VIO} />
            </G>
          </g>
        )}
        {/* "only grows" arrow */}
        <G t={s(6, 0.6)} out={s(7, 0.0)}>
          <Line a={[1840, rowY(0) + 20]} b={[1840, rowY(3) + 40]} color={C.muted} w={7} head />
        </G>
      </Stage>
      {/* badge + side note on the generic box */}
      <H t={s(0, 0.15)} out={s(2, 0.0)}>
        <Pill x={1000} y={300} color={VIO} style={{ fontSize: 64 }}>
          36 no paint
        </Pill>
      </H>
      <Tag x={1000} y={450} t={s(1, 0.35)} out={s(2, 0.0)} size={54}>
        1 layer off each end,
        <br />
        so <span style={{ color: RED }}>2</span> shorter
      </Tag>
      <H t={s(2, 0.5)} out={s(3, 0.0)}>
        <Tx x={1000} y={400} tex={'(n + 1) - 2 = n - 1'} size={72} color={VIO} />
      </H>
      {/* table */}
      <H t={s(3, 0.0)} out={s(7, 0.0)}>
        <div style={{ position: 'absolute', left: 1000, top: 190, display: 'flex', gap: 0, fontSize: 44, fontWeight: 800, color: C.muted }}>
          <div style={{ width: 140 }}>n</div>
          <div style={{ width: 360 }}>block</div>
          <div>cubes</div>
        </div>
      </H>
      {TBL.map((r, i) => (
        <H key={i} t={rowT[i]} out={s(7, 0.0)}>
          <div style={{ position: 'absolute', left: 1000, top: rowY(i), height: 90, width: 800, display: 'flex', alignItems: 'center', background: r.col === OK ? 'rgba(33,196,93,0.14)' : undefined, borderRadius: 18 }}>
            <div style={{ width: 140, paddingLeft: 12 }}>
              <Tex tex={r.n} size={60} />
            </div>
            <div style={{ width: 360 }}>
              <Tex tex={r.blk} size={56} />
            </div>
            <div style={{ width: 200 }}>
              <Tex tex={r.cubes} size={62} color={r.col} />
            </div>
            <div style={{ fontSize: 40, fontWeight: 800, color: r.col, whiteSpace: 'nowrap' }}>{r.note}</div>
          </div>
        </H>
      ))}
      <H t={s(6, 0.6)} out={s(7, 0.0)}>
        <div style={{ position: 'absolute', left: 1500, top: rowY(3) + 100, fontSize: 40, fontWeight: 800, color: C.muted }}>only grows</div>
      </H>
      <Tag x={1000} y={340} t={s(7, 0.1)} size={64} color={INK}>
        box <Tex tex={'5 \\times 5 \\times 6'} size={64} color={OK} />
      </Tag>
      <Tag x={1000} y={470} t={s(7, 0.5)} size={64} color={VIO}>
        block <Tex tex={'3 \\times 3 \\times 4'} size={64} color={VIO} />
      </Tag>
    </>
  );
};

// ---------- sol1: the net ----------
const N_OX = 520;
const N_OY = 300;
const N_C = 32;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const q = ease(f, s(0, 0.15), 50);
  const p5 = mkProj(5, 5, 6, 56, 840, 470);
  const faceKey = (k: number) => k;
  // per-face state
  const midFill = (k: number): ((i: number, j: number) => CellFill) => {
    const sq = k >= 4;
    const isMid = (i: number, j: number) => i >= 1 && i <= 3 && j >= 1 && j <= (sq ? 3 : 4);
    // which line paints this face green?
    const t = k === 2 ? s(2, 0.55) : k === 4 ? s(3, 0.5) : k === 1 ? s(4, 0.5) : Infinity;
    const tAll = k >= 4 ? s(5, 0.3) : s(6, 0.3);
    const gr = ease(f, Math.min(t, tAll), 14);
    const amb = k === 2 ? ease(f, s(2, 0.05), 14) * (1 - ease(f, s(2, 0.5), 8)) : 0;
    return (i, j) => {
      if (isMid(i, j)) return gr > 0 ? { c: C.primary, o: 0.9 * gr + 0.0 } : amb > 0 ? { c: '#e9ecef' } : undefined;
      return amb > 0 ? { c: AMB, o: 0.55 * amb + 0.0 } : undefined;
    };
  };
  const flash = (k: number) => (k >= 4 ? pulse(f, s(1, 0.2), 30) * 0.5 : pulse(f, s(1, 0.55), 30) * 0.5);
  void faceKey;
  return (
    <>
      <Stage>
        <g opacity={1 - q}>
          <IsoBox p={p5} d={D5} grid />
        </g>
        {rng(6).map((k) => {
          const r = netRect(k, N_OX, N_OY, N_C);
          const cx = r.x + (r.cols * N_C) / 2;
          const cy = r.y + (r.rows * N_C) / 2;
          return (
            <g key={k}>
              <NetFace x={r.x} y={r.y} cols={r.cols} rows={r.rows} cell={N_C} fill={midFill(k)} op={q} tx={(840 - cx) * (1 - q)} ty={(450 - cy) * (1 - q)} sc={0.3 + 0.7 * q} />
              {flash(k) > 0 && <rect x={r.x} y={r.y} width={r.cols * N_C} height={r.rows * N_C} fill={BLU} fillOpacity={flash(k) * 0.6} stroke={BLU} strokeWidth={6} />}
            </g>
          );
        })}
      </Stage>
      <Tag x={1250} y={170} t={s(0, 0.6)} out={s(1, 0.0)} size={60}>
        <span style={{ color: OK }}>6</span> faces
      </Tag>
      <Tag x={860} y={170} t={s(1, 0.2)} size={52} color={BLU}>
        <Tex tex={'5 \\times 5'} size={52} color={BLU} /> <span style={{ fontSize: 44 }}>×2</span>
      </Tag>
      <Tag x={N_OX} y={690} t={s(1, 0.55)} size={52} color={BLU}>
        <Tex tex={'5 \\times 6'} size={52} color={BLU} /> <span style={{ fontSize: 44 }}>×4</span>
      </Tag>
      <Tag x={1250} y={300} t={s(2, 0.05)} out={s(2, 0.5)} size={52} color={AMB}>
        on an edge
      </Tag>
      <Tag x={1250} y={300} t={s(2, 0.55)} out={s(3, 0.0)} size={52} color={OK}>
        one-face
      </Tag>
      {/* equation rows */}
      <H t={s(3, 0.6)}>
        <Tx x={1250} y={200} tex={'3 \\times 3 = 9'} size={64} />
      </H>
      <H t={s(4, 0.6)}>
        <Tx x={1250} y={290} tex={'3 \\times 4 = 12'} size={64} />
      </H>
      <H t={s(5, 0.6)}>
        <Tx x={1250} y={380} tex={'2 \\times 9 = 18'} size={64} />
      </H>
      <H t={s(6, 0.6)}>
        <Tx x={1250} y={470} tex={'4 \\times 12 = 48'} size={64} />
      </H>
      <H t={s(7, 0.12)}>
        <Tx x={1250} y={590} tex={'18 + 48 = \\textcolor{#21c45d}{66}'} size={72} />
      </H>
      <ChoiceRow x={960} y={720} size={48} hi={2} t={s(7, 0.85)} start={() => s(7, 0.1)} />
      <Chime at={s(7, 0.84)} />
    </>
  );
};

// ---------- sol2: the hidden block's skin ----------
const S2D: Dims = [3, 3, 4];
const s2p = mkProj(...S2D, 80, 560, 500);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  // plates snap on one at a time: top face during line 1, the rest during line 2
  const plate = (fc: Face, i: number, j: number): CellFill => {
    const [ni] = faceSize(S2D, fc);
    const idx = j * ni + i;
    let t0: number;
    if (fc === 'top') t0 = s(1, 0.15) + idx * 9;
    else t0 = s(2, 0.12) + (fc === 'left' ? 0 : 60) + idx * 5;
    const q = ease(f, t0, 8);
    return q > 0 ? { c: C.primary, o: 0.85 * q } : undefined;
  };
  const faceLbl = ease(f, s(4, 0.45), 14);
  return (
    <>
      <Stage>
        <IsoBox p={s2p} d={S2D} base={VIOL} stroke={VIO} grid sw={2.2} cell={plate} />
        <G t={s(0, 0.4)} out={s(4, 0.3)}>
          <EdgeLabels p={s2p} d={S2D} texts={['3', '3', '4']} size={50} color={VIO} />
        </G>
        {faceLbl > 0 && (
          <g opacity={faceLbl}>
            <Lbl p={s2p(1.5, 1.5, 4)} text="9" size={64} color={INK} />
            <Lbl p={s2p(1.5, 3, 2)} text="12" size={64} color={INK} />
            <Lbl p={s2p(3, 1.5, 2)} text="12" size={64} color={INK} />
          </g>
        )}
      </Stage>
      <Tag x={1000} y={250} t={s(1, 0.2)} out={s(2, 0.5)} size={56} color={OK}>
        one-face cube
      </Tag>
      <Tag x={1000} y={250} t={s(2, 0.5)} out={s(3, 0.0)} size={56} color={OK}>
        one plate per square
      </Tag>
      <Tag x={1000} y={250} t={s(3, 0.1)} out={s(4, 0.0)} size={60} color={INK}>
        surface area
      </Tag>
      <H t={s(4, 0.5)} out={s(6, 0.0)}>
        <Tx x={1000} y={200} tex={'3 \\times 3 = 9'} size={60} />
        <Tx x={1000} y={290} tex={'3 \\times 4 = 12'} size={60} />
        <Tx x={1000} y={380} tex={'3 \\times 4 = 12'} size={60} />
      </H>
      <H t={s(5, 0.2)} out={s(6, 0.0)}>
        <Tx x={1000} y={500} tex={'9 + 12 + 12 = 33'} size={64} />
      </H>
      <H t={s(5, 0.55)} out={s(6, 0.0)}>
        <Tx x={1000} y={610} tex={'2 \\times 33 = \\textcolor{#21c45d}{66}'} size={72} />
      </H>
      <Chime at={s(5, 0.88)} />
      <Card x={880} y={330} w={1000} size={52} t={s(6, 0.35)} border={VIO}>
        Pick it when the block is known.
      </Card>
    </>
  );
};

// ---------- traps ----------
const T_OX = 80;
const T_OY = 290;
const T_C = 24;
const TrapCard: React.FC<{ y: number; letter: string; val: string; t: number; strikeAt: number; out?: number; rows: { tex: string; t: number; color?: string }[] }> = ({ y, letter, val, t, strikeAt, out, rows }) => (
  <>
    <H t={t} out={out}>
      <div style={{ position: 'absolute', left: 700, top: y, display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 50, fontWeight: 900 }}>
          {letter} · {val}
        </div>
      </div>
    </H>
    <H t={t} out={out}>
      <Strike x={700} y={y + 34} w={190} t={strikeAt} />
    </H>
    {rows.map((r, i) => (
      <H key={i} t={r.t} out={out}>
        <Tx x={980} y={y + i * 84 - 4} tex={r.tex} size={62} color={r.color ?? INK} />
      </H>
    ))}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const netOut = fadeTo(f, s(5, 0.0), 0, 12);
  const p5 = mkProj(5, 5, 6, 44, 350, 500);
  const isoIn = ease(f, s(5, 0.05), 14);
  // which fill each face shows
  const stage = f < s(1) ? 0 : f < s(2) ? 1 : f < s(4) ? 2 : 3;
  const netFill = (k: number): ((i: number, j: number) => CellFill) => {
    const sq = k >= 4;
    return (i, j) => {
      const inX = i >= 1 && i <= 3;
      if (!inX) return undefined;
      if (stage === 0) return j >= 1 && j <= 3 ? MID : undefined;
      if (stage === 1) {
        if (sq) return j >= 1 && j <= 3 ? MID : undefined;
        if (j >= 1 && j <= 3) return MID;
        return j === 4 ? { c: AMB, o: 0.7 * pulse(f, s(1, 0.1), 40) + 0.3 } : undefined;
      }
      if (stage === 2) {
        if (j >= 1 && j <= 4) return sq && j === 4 ? { c: RED, o: 0.85 } : MID;
        return undefined;
      }
      // stage 3: B: 3x3 on the long faces, 3x4 on the squares
      if (sq) return j >= 1 && j <= 4 ? (j === 4 ? { c: RED, o: 0.85 } : MID) : undefined;
      return j >= 1 && j <= 3 ? MID : undefined;
    };
  };
  const edgeT5 = s(6, 0.1);
  const edgeT4 = s(7, 0.1);
  const corT = s(8, 0.3);
  const boxCell = (fc: Face, i: number, j: number): CellFill => {
    const c = clsOf(fc, i, j);
    const [ni, nj] = faceSize(D5, fc);
    const vertical = fc !== 'top' && (i === 0 || i === ni - 1) && j > 0 && j < nj - 1;
    const horiz = c === 'edge' && !vertical;
    if (c === 'mid') return { c: C.primary, o: 0.35 };
    if (c === 'edge') {
      if (horiz) return { c: AMB, o: 0.8 * ease(f, edgeT5, 10) };
      return { c: AMB, o: 0.8 * ease(f, edgeT4, 10) };
    }
    return { c: '#c76f00', o: 0.9 * ease(f, corT, 10) };
  };
  return (
    <>
      <Stage>
        <g opacity={netOut}>
          {rng(6).map((k) => {
            const r = netRect(k, T_OX, T_OY, T_C);
            return <NetFace key={k} x={r.x} y={r.y} cols={r.cols} rows={r.rows} cell={T_C} fill={netFill(k)} />;
          })}
        </g>
        <g opacity={isoIn}>
          <IsoBox p={p5} d={D5} base={GREY} grid cell={boxCell} />
        </g>
        <g>
          {(() => {
            const o = p5(0, 0, 0);
            const hid = (a: Pt, b: Pt, t: number) => <g opacity={ease(f, t, 10)}><Line a={a} b={b} color="#b36b00" w={7} dash="12 10" /></g>;
            return (
              <>
                {hid(o, p5(5, 0, 0), edgeT5)}
                {hid(o, p5(0, 5, 0), edgeT5)}
                {hid(o, p5(0, 0, 6), edgeT4)}
                <circle cx={o[0]} cy={o[1]} r={11} fill="#b36b00" opacity={ease(f, corT, 10)} />
                <g opacity={ease(f, edgeT5, 10)}>
                  <Lbl p={[o[0], 775]} text="dashed = back, hidden" size={34} color={C.muted} />
                </g>
              </>
            );
          })()}
        </g>
        <G t={s(3, 0.1)} out={s(4, 0.0)}>
          <Line a={[1480, 462]} b={[1480, 536]} color={C.muted} w={7} head />
          <Line a={[1480, 536]} b={[1480, 462]} color={C.muted} w={7} head />
        </G>
      </Stage>
      <TrapCard y={150} letter="A" val="54" t={s(0, 0.1)} strikeAt={s(1, 0.7)} out={s(5, 0.0)} rows={[{ tex: '6 \\times 9 = 54', t: s(0, 0.75) }]} />
      <TrapCard y={300} letter="D" val="72" t={s(2, 0.1)} strikeAt={s(2, 0.85)} out={s(5, 0.0)} rows={[{ tex: '6 \\times 12 = 72', t: s(2, 0.75) }]} />
      <H t={s(1, 0.3)} out={s(5, 0.0)}>
        <Tx x={1500} y={146} tex={'3 \\times 4'} size={52} color={AMB} />
      </H>
      <TrapCard
        y={450}
        letter="B"
        val="60"
        t={s(3, 0.1)}
        strikeAt={s(4, 0.9)}
        out={s(5, 0.0)}
        rows={[
          { tex: '4 \\times 9 = 36', t: s(4, 0.15) },
          { tex: '2 \\times 12 = 24', t: s(4, 0.4) },
          { tex: '36 + 24 = 60', t: s(4, 0.65) },
        ]}
      />
      <Tag x={1510} y={452} t={s(3, 0.2)} out={s(5, 0.0)} size={42} color={C.muted}>
        square faces
        <br />
        long faces
      </Tag>
      {/* E */}
      <H t={s(5, 0.1)}>
        <div style={{ position: 'absolute', left: 700, top: 140, display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 50, fontWeight: 900 }}>E · 84</div>
          <div style={{ fontSize: 50, fontWeight: 900, color: RED }}>not one-face</div>
        </div>
      </H>
      <Strike x={700} y={174} w={190} t={s(8, 0.9)} />
      <H t={s(6, 0.5)}>
        <Tx x={760} y={240} tex={'8 \\times 3 = 24'} size={62} color={'#b36b00'} />
      </H>
      <H t={s(7, 0.5)}>
        <Tx x={760} y={324} tex={'4 \\times 4 = 16'} size={62} color={'#b36b00'} />
      </H>
      <H t={s(7, 0.8)}>
        <Tx x={760} y={408} tex={'24 + 16 = 40'} size={62} color={'#b36b00'} />
      </H>
      <H t={s(8, 0.4)}>
        <Tx x={760} y={500} tex={'\\textcolor{#7b61ff}{36} + \\textcolor{#b36b00}{40} + 8 = 84'} size={62} />
      </H>
      <H t={s(9, 0.5)}>
        <Tx x={760} y={610} tex={'5 \\times 5 \\times 6 = 150'} size={62} />
      </H>
      <H t={s(10, 0.35)}>
        <Tx x={760} y={700} tex={'150 - 84 = \\textcolor{#21c45d}{66}'} size={72} />
      </H>
      <H t={s(10, 0.6)}>
        <svg width={80} height={80} viewBox="0 0 54 54" style={{ position: 'absolute', left: 1330, top: 712 }}>
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </H>
    </>
  );
};

// ---------- variant ----------
const VD: Dims = [3, 4, 5]; // n, n + 1, n + 2
const vp = mkProj(...VD, 64, 440, 500);
const vpa = mkProj(...VD, 56, 440, 450);
const VCard: React.FC<{ s: (i: number, t?: number) => number; withMarks?: boolean }> = ({ s, withMarks }) => (
  <Card x={930} y={160} w={930} size={50} t={4}>
    A box that is n × (n + 1) × (n + 2) is painted on all six faces and cut into unit cubes.{' '}
    <H t={s(1, 0.1)}>
      <span />
    </H>
    {withMarks ? (
      <>
        Exactly <Mark on={s(1, 0.35)}>24</Mark> cubes have no paint. How many have <Mark on={s(1, 0.7)}>exactly one</Mark> painted face?
      </>
    ) : null}
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <PeelBox p={vp} d={VD} ghost={0.9} />
        <EdgeLabels p={vp} d={VD} texts={['n', 'n + 1', 'n + 2']} size={50} />
      </Stage>
      <Card x={930} y={160} w={930} size={50} t={4}>
        A box that is n × (n + 1) × (n + 2) is painted on all six faces and cut into unit cubes.
      </Card>
      <H t={s(1, 0.05)}>
        <div style={{ position: 'absolute', left: 930, top: 440, width: 930, background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          Exactly <Mark on={s(1, 0.35)}>24</Mark> cubes have no paint. How many have <Mark on={s(1, 0.7)}>exactly one</Mark> painted face?
        </div>
      </H>
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const VTBL = [
  { n: '3', blk: '1 \\times 2 \\times 3', cubes: '6', note: '', col: INK },
  { n: '4', blk: '2 \\times 3 \\times 4', cubes: '24', note: '', col: OK },
  { n: '5', blk: '3 \\times 4 \\times 5', cubes: '60', note: 'too many', col: RED },
];
const V4: Dims = [4, 5, 6];
const v4p = mkProj(...V4, 50, 450, 490);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pp = ease(f, s(0, 0.3), 40);
  const real = ease(f, s(2, 0.6), 14);
  const rowT = [s(1, 0.2), s(1, 0.6), s(2, 0.1)];
  const tileOut = s(5, 0.0);
  const tile = (x: number, y: number, cols: number, rows: number, mc: number, mr: number, t: number, tex: string, t2: number) => (
    <>
      <Stage>
        <G t={t} out={tileOut}>
          <NetFace x={x} y={y} cols={cols} rows={rows} cell={40} fill={(i, j) => (i >= 1 && i <= mc && j >= 1 && j <= mr ? MID : undefined)} />
        </G>
      </Stage>
      <H t={t} out={tileOut}>
        <Tx x={x - 10} y={y + rows * 40 + 20} tex={tex} size={52} />
      </H>
      <H t={t2} out={tileOut}>
        <div style={{ position: 'absolute', left: x + cols * 40 - 20, top: y - 62, background: BLU, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 44, fontWeight: 900 }}>×2</div>
      </H>
    </>
  );
  return (
    <>
      <Stage>
        <g opacity={1 - real}>
          <PeelBox p={vpa} d={VD} ghost={0.9 * (1 - ease(f, s(0, 0.25), 10))} pp={pp} />
          <G t={s(0, 0.55)} out={s(2, 0.6)}>
            <Lbl p={[vpa(3, 4, 1)[0] - 100, vpa(3, 4, 1)[1] + 60]} text="n − 2" size={48} color={VIO} />
            <Lbl p={[vpa(3, 4, 1)[0] + 130, vpa(3, 4, 1)[1] + 50]} text="n − 1" size={48} color={VIO} />
            <Lbl p={[vpa(3, 1, 2.5)[0] + 100, vpa(3, 1, 2.5)[1]]} text="n" size={48} color={VIO} anchor="start" />
          </G>
        </g>
        {real > 0 && (
          <g opacity={real}>
            <IsoBox p={v4p} d={V4} grid opacity={0.4} />
            <IsoBox p={v4p} d={[2, 3, 4]} off={[1, 1, 1]} base={VIOL} stroke={VIO} grid sw={2} />
            <EdgeLabels p={v4p} d={V4} texts={['4', '5', '6']} size={50} />
          </g>
        )}
      </Stage>
      <H t={rowT[0]} out={s(3, 0.0)}>
        <div style={{ position: 'absolute', left: 940, top: 170, display: 'flex', fontSize: 44, fontWeight: 800, color: C.muted }}>
          <div style={{ width: 120 }}>n</div>
          <div style={{ width: 360 }}>block</div>
          <div>cubes</div>
        </div>
      </H>
      {VTBL.map((r, i) => (
        <H key={i} t={rowT[i]} out={s(3, 0.0)}>
          <div style={{ position: 'absolute', left: 940, top: 250 + i * 110, height: 90, width: 900, display: 'flex', alignItems: 'center', background: r.col === OK ? 'rgba(33,196,93,0.14)' : undefined, borderRadius: 18 }}>
            <div style={{ width: 120, paddingLeft: 12 }}>
              <Tex tex={r.n} size={60} />
            </div>
            <div style={{ width: 360 }}>
              <Tex tex={r.blk} size={56} />
            </div>
            <div style={{ width: 160 }}>
              <Tex tex={r.cubes} size={62} color={r.col} />
            </div>
            <div style={{ fontSize: 40, fontWeight: 800, color: r.col, whiteSpace: 'nowrap' }}>{r.note}</div>
          </div>
        </H>
      ))}
      {tile(940, 200, 4, 5, 2, 3, s(3, 0.05), '2 \\times 3 = 6', s(4, 0.55))}
      {tile(1270, 200, 4, 6, 2, 4, s(3, 0.55), '2 \\times 4 = 8', s(4, 0.65))}
      {tile(1600, 200, 5, 6, 3, 4, s(4, 0.05), '3 \\times 4 = 12', s(4, 0.75))}
      <H t={s(5, 0.15)}>
        <Tx x={940} y={190} tex={'2 \\times 6 \\qquad 2 \\times 8 \\qquad 2 \\times 12'} size={48} color={C.muted} />
      </H>
      <H t={s(5, 0.4)}>
        <Tx x={940} y={290} tex={'12 + 16 + 24 = 52'} size={72} />
      </H>
      <Confetti x={1700} y={640} start={s(5, 0.88)} seed={7} />
      <Answer x={1700} y={640} value="52" start={s(5, 0.88)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const p5 = mkProj(5, 5, 6, 46, 460, 470);
  const pp = ease(f, s(0, 0.3), 40);
  const plate = (fc: Face, i: number, j: number): CellFill => {
    const [ni] = faceSize(S2D, fc);
    const q = ease(f, s(2, 0.1) + (j * ni + i) * 3 + (fc === 'top' ? 0 : fc === 'left' ? 30 : 60), 8);
    return q > 0 ? { c: C.primary, o: 0.85 * q } : undefined;
  };
  const rp = mkProj(...S2D, 80, 460, 500);
  return (
    <>
      <Stage>
        <G t={0} out={s(1, 0.0)}>
          <PeelBox p={p5} d={D5} ghost={0.9 * (1 - ease(f, s(0, 0.25), 10))} pp={pp} />
        </G>
        <G t={s(1, 0.05)} out={s(2, 0.0)}>
          <NetFace x={310} y={230} cols={5} rows={6} cell={50} fill={(i, j) => (i >= 1 && i <= 3 && j >= 1 && j <= 4 ? MID : undefined)} />
        </G>
        <G t={s(2, 0.0)} out={s(3, 0.0)}>
          <IsoBox p={rp} d={S2D} base={VIOL} stroke={VIO} grid sw={2.2} cell={plate} />
        </G>
      </Stage>
      <Card x={930} y={300} w={900} size={54} t={s(0, 0.4)} out={s(1, 0.0)} border={VIO}>
        Peel one layer off every side to find the hidden block.
      </Card>
      <Card x={880} y={300} w={1000} size={54} t={s(1, 0.25)} out={s(2, 0.0)} border={OK}>
        One-face cubes are the face middles: trim the border, then add.
      </Card>
      <Card x={930} y={300} w={900} size={54} t={s(2, 0.3)} out={s(3, 0.0)} border={VIO}>
        With a hidden block, they match the squares on its outside, one for one.
      </Card>
      <SignOff start={at(scene, 3, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  find: Find,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the painted box with a ghost block inside, n / n / n + 1 and a "?". No answer.
export const Thumb: React.FC = () => {
  const p = mkProj(...GEN, 54, 205, 340);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['36 cubes.', <span key="c" style={{ color: VIO }}>No paint.</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <PeelBox p={p} d={GEN} ghost={0.95} />
        <EdgeLabels p={p} d={GEN} texts={['n', 'n', 'n + 1']} size={48} />
        <g transform="translate(560 90)">
          <circle r={62} fill="#fff" stroke={VIO} strokeWidth={9} />
          <Lbl p={[0, 4]} text="?" color={VIO} size={96} stroke={false} />
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
void BU;
