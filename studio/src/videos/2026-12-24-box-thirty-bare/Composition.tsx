import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-box-thirty-bare';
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
const MID = { c: C.primary, o: 0.9 };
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};

const CHOICES = [40, 52, 62, 68, 74];
/** Choice chips: up early, each pulses when spoken (`say`), C lights green from `hiAt`. */
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; say?: number[]; hiAt?: number }> = ({ x, y, start = 0, say, hiAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const on = i === 2 && hiAt !== undefined ? ease(f, hiAt, 12) : 0;
        const p = say ? pulse(f, say[i], 18) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i, 8) }}>
            <div style={{ background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: `4px solid ${on > 0 ? OK : p > 0.2 ? BLU : 'transparent'}`, borderRadius: 20, padding: '8px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * p})`, whiteSpace: 'nowrap' }}>
              <span style={{ color: C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** The smooth box of the question: no cube grid, no lengths, deliberately off-scale. */
const GEN: Dims = [6, 5.6, 5];
const sides = (p: Proj, d: Dims): Pt[] => {
  const [A, B, H] = d;
  const m1 = p(A / 2, B, 0);
  const m2 = p(A, B / 2, 0);
  const m3 = p(A, 0, H / 2);
  return [[m1[0] - 34, m1[1] + 40], [m2[0] + 34, m2[1] + 40], [m3[0] + 50, m3[1]]];
};
const Smooth: React.FC<{ u: number; cx: number; cy: number; t?: number; q?: boolean }> = ({ u, cx, cy, t = 0, q }) => {
  const p = mkProj(...GEN, u, cx, cy);
  return (
    <g>
      <IsoBox p={p} d={GEN} />
      {q && sides(p, GEN).map((pt, i) => <QMark key={i} p={pt} t={t + 4 * i} />)}
    </g>
  );
};

const Badge: React.FC<{ x: number; y: number; t: number; color: string; children: React.ReactNode }> = ({ x, y, t, color, children }) => (
  <H t={t}>
    <Pill x={x} y={y} color={color} style={{ fontSize: 48, whiteSpace: 'nowrap', padding: '10px 26px' }}>
      {children}
    </Pill>
  </H>
);
const Eq: React.FC<{ x: number; y: number; tex: string; t: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, t, out, size = 64, color }) => (
  <H t={t} out={out}>
    <Tx x={x} y={y} tex={tex} size={size} color={color} />
  </H>
);
const G_ = '\\textcolor{#21c45d}';
const R_ = '\\textcolor{#ef4343}';

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const tBare = wf(scene, 0, 'bare');
  const tOne = wf(scene, 0, 'one');
  return (
    <>
      <Stage>
        <Smooth u={58} cx={520} cy={500} />
        <G t={tBare}>
          {[0, 1, 2, 3].map((i) => (
            <CubeIcon key={i} x={1180 + i * 130 + (i % 2) * 10} y={460 + (i % 2) * 40} u={48} paint={[]} />
          ))}
        </G>
        <G t={tOne}>
          <CubeIcon x={1210} y={690} u={80} paint={['left']} />
        </G>
      </Stage>
      <Badge x={1180} y={260} t={tBare} color={INK}>30 bare</Badge>
      <Tag x={1340} y={660} t={tOne} size={60} color={OK}>how many?</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const paintAt = wf(scene, 2, 'painted');
  const apart = wf(scene, 2, 'apart');
  const loose = 26 * pulse(f, apart, 50);
  const p = mkProj(...GEN, 42, 330, 500);
  const painted = ease(f, paintAt, 30);
  const shift: Partial<Record<Face, Pt>> = { top: [0, -loose], left: [-loose * 0.8, loose * 0.5], right: [loose * 0.8, loose * 0.5] };
  return (
    <>
      <Stage>
        <IsoBox p={p} d={GEN} base={GREY} shift={shift} />
        <IsoBox p={p} d={GEN} opacity={painted} shift={shift} />
      </Stage>
      <Card x={930} y={120} w={930} size={48} t={4}>
        A box of unit cubes, with every edge <Mark on={wf(scene, 1, 'at least')}>at least 3</Mark> cubes long, is painted on <Mark on={wf(scene, 2, 'all six')}>all six faces</Mark> and taken apart. Exactly{' '}
        <Mark on={wf(scene, 3, 'thirty')}>30 cubes have no paint</Mark>, and exactly <Mark on={wf(scene, 3, 'forty')}>40 cubes have paint on exactly two faces</Mark>. How many cubes have paint on <Mark on={wf(scene, 4, 'exactly one')}>exactly one face</Mark>?
      </Card>
      <Badge x={590} y={320} t={wf(scene, 3, 'no paint')} color={INK}>0 faces: 30</Badge>
      <Badge x={590} y={440} t={wf(scene, 3, 'forty')} color={'#c76f00'}>2 faces: 40</Badge>
      <Badge x={590} y={560} t={wf(scene, 4, 'exactly one')} color={OK}>1 face: ?</Badge>
      <ChoiceRow x={930} y={740} start={30} say={[wf(scene, 5, 'forty'), wf(scene, 5, 'fifty two'), wf(scene, 5, 'sixty two'), wf(scene, 5, 'sixty eight'), wf(scene, 5, 'seventy four')]} />
    </>
  );
};

const QText: React.FC = () => (
  <>A box of unit cubes, with every edge at least 3 cubes long, is painted on all six faces and taken apart. Exactly 30 cubes have no paint, and exactly 40 have paint on exactly two faces. How many cubes have paint on exactly one face?</>
);
const VText: React.FC = () => (
  <>A new painted box of unit cubes, every edge at least 3 cubes long. 42 cubes have no paint, and 48 have exactly two painted faces. How many have exactly one?</>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const at_ = sq(scene, 0, 'middle edge corners');
  const num = sq(scene, 0, 'one two three', 'face');
  return (
    <>
      <Stage>
        <Smooth u={38} cx={290} cy={380} />
        {[0, 1, 2].map((i) => {
          const x = 760 + i * 420;
          const paint: Face[][] = [['top'], ['top', 'left'], ['top', 'left', 'right']];
          return (
            <G key={i} t={at_[i]}>
              <CubeIcon x={x} y={580} u={66} paint={paint[i]} ring={i === 0 ? ease(f, wf(scene, 0, 'only'), 12) : 0} />
            </G>
          );
        })}
        {['middle: 1', 'edge: 2', 'corner: 3'].map((l, i) => (
          <G key={l} t={num[i]}>
            <Lbl p={[760 + i * 420, 704]} text={l} size={52} color={i === 0 ? OK : INK} />
          </G>
        ))}
      </Stage>
      <Card x={560} y={120} w={1300} size={48}>
        <QText />
      </Card>
      <ChoiceRow x={90} y={745} />
    </>
  );
};

const PauseCard: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <Stage>
      <Smooth u={34} cx={1203} cy={470} q={variant} />
    </Stage>
    <Card x={70} y={150} w={920} size={50}>
      {variant ? <VText /> : <QText />}
    </Card>
    {!variant && <ChoiceRow x={70} y={750} />}
    <Countdown scene={scene} seconds={5} x={1655} y={480} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} variant />;

// ---------- find the box ----------
const fp = mkProj(...GEN, 56, 470, 510);
/** The 12 edges of the GEN box, grouped by direction; edges through (0,0,0) are hidden (dashed). */
const EDGES: { dir: number; a: Dims; b: Dims }[] = [0, 1, 2].flatMap((dir) =>
  [[0, 0], [0, 1], [1, 0], [1, 1]].map(([u, v]) => {
    const [i, j] = [0, 1, 2].filter((k) => k !== dir);
    const a: Dims = [0, 0, 0];
    a[i] = u * GEN[i];
    a[j] = v * GEN[j];
    const b: Dims = [...a];
    b[dir] = GEN[dir];
    return { dir, a, b };
  }),
);
const hidden = (a: Dims, b: Dims) => [a, b].some((v) => v[0] === 0 && v[1] === 0 && v[2] === 0);
const Find: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pp = ease(f, wf(scene, 1, 'hidden'), 30) * (1 - ease(f, s(3), 15));
  const ghost = 0.9 * ease(f, wf(scene, 4, 'leave'), 15) * (1 - ease(f, s(5), 12));
  const edgeOn = ease(f, wf(scene, 3, 'edges'), 12);
  const one = f >= s(4) && f < s(5);
  const dirAt = [wf(scene, 5, 'four edges'), wf(scene, 5, 'each'), wf(scene, 5, 'length')];
  const sumAt = wf(scene, 5, 'four times');
  const bd: Dims = [GEN[0] - 2, GEN[1] - 2, GEN[2] - 2];
  const inner: Pt[] = [
    fp(1 + bd[0] / 2, 1 + bd[1], 1),
    fp(1 + bd[0], 1 + bd[1] / 2, 1),
    fp(1 + bd[0], 1, 1 + bd[2] / 2),
  ];
  return (
    <>
      <Stage>
        <PeelBox p={fp} d={GEN} ghost={ghost} pp={pp} />
        <G t={wf(scene, 1, 'block')} out={s(3)}>
          <Lbl p={[inner[0][0] - 26, inner[0][1] + 34]} text="a" size={60} color={VIO} />
          <Lbl p={[inner[1][0] + 26, inner[1][1] + 34]} text="b" size={60} color={VIO} />
          <Lbl p={[inner[2][0] + 40, inner[2][1]]} text="c" size={60} color={VIO} />
        </G>
        {edgeOn > 0 &&
          EDGES.map((e, k) => {
            const lit = pulse(f, dirAt[e.dir], 26);
            return (
              <g key={k} opacity={edgeOn * (one ? 0.25 : hidden(e.a, e.b) ? 0.55 : 1)}>
                <Line a={fp(...e.a)} b={fp(...e.b)} color={lit > 0.1 ? '#c76f00' : AMB} w={9 + 14 * lit} dash={hidden(e.a, e.b) ? '12 14' : undefined} />
              </g>
            );
          })}
        {edgeOn > 0 && !one &&
          [0, 1].flatMap((a) =>
            [0, 1].flatMap((b) =>
              [0, 1].map((c) => {
                const q = fp(a * GEN[0], b * GEN[1], c * GEN[2]);
                return <circle key={`${a}${b}${c}`} cx={q[0]} cy={q[1]} r={15} fill="#8a4b00" opacity={ease(f, wf(scene, 3, 'corners'), 12) * (a + b + c === 0 ? 0.55 : 1)} />;
              }),
            ),
          )}
        {/* one edge: strike the two corners, the rest matches side a of the block */}
        {one && (
          <g>
            <Line a={fp(1, GEN[1], 0)} b={fp(GEN[0] - 1, GEN[1], 0)} color={AMB} w={18} />
            {[0, GEN[0]].map((a) => {
              const q = fp(a, GEN[1], 0);
              return (
                <G key={a} t={wf(scene, 4, 'corners')}>
                  <circle cx={q[0]} cy={q[1]} r={15} fill="#8a4b00" />
                  <Line a={[q[0] - 26, q[1] - 26]} b={[q[0] + 26, q[1] + 26]} color={RED} w={9} />
                  <Line a={[q[0] - 26, q[1] + 26]} b={[q[0] + 26, q[1] - 26]} color={RED} w={9} />
                </G>
              );
            })}
            <G t={wf(scene, 4, "block's")}>
              <Line a={fp(1, GEN[1] - 1, 1)} b={fp(GEN[0] - 1, GEN[1] - 1, 1)} color={VIO} w={16} />
              <Line a={fp(1, GEN[1], 0)} b={fp(1, GEN[1] - 1, 1)} color={C.muted} w={5} dash="8 10" />
              <Line a={fp(GEN[0] - 1, GEN[1], 0)} b={fp(GEN[0] - 1, GEN[1] - 1, 1)} color={C.muted} w={5} dash="8 10" />
              <Lbl p={[fp(GEN[0] / 2, GEN[1] - 1, 1)[0] - 10, fp(GEN[0] / 2, GEN[1] - 1, 1)[1] + 40]} text="a" size={60} color={VIO} />
            </G>
          </g>
        )}
      </Stage>
      <Card x={1000} y={200} w={800} size={54} t={wf(scene, 0, 'two clues')} out={s(1)} border={INK}>
        Clue 1: 30 cubes with no paint
      </Card>
      <Card x={1000} y={420} w={800} size={54} t={wf(scene, 0, 'two clues') + 14} out={s(1)} border={AMB}>
        Clue 2: 40 cubes with paint on two faces
      </Card>
      <Tag x={1000} y={200} t={s(1)} out={s(2)} size={54} color={VIO}>hidden block</Tag>
      <Eq x={1000} y={200} t={wf(scene, 2, 'multiply')} tex={'a \\times b \\times c = 30'} size={72} />
      <Tag x={1000} y={350} t={wf(scene, 3, 'two face')} out={s(5)} size={54} color={'#c76f00'}>two-face cubes</Tag>
      <Tag x={1000} y={450} t={wf(scene, 4, 'each edge')} out={s(5)} size={54} color={VIO}>edge − 2 corners = block side</Tag>
      <Eq x={1000} y={340} t={sumAt} tex={'4 \\times (a + b + c) = 40'} size={68} />
      <Eq x={1000} y={490} t={wf(scene, 6, 'is ten')} tex={'40 \\div 4 = 10'} size={68} />
      <Eq x={1000} y={640} t={wf(scene, 6, 'add up')} tex={'a + b + c = 10'} size={76} color={VIO} />
    </>
  );
};

// ---------- list the triples ----------
const D4: Dims = [4, 5, 7];
const BLK: Dims = [2, 3, 5];
const lp = mkProj(...D4, 56, 520, 500);
const Triples: React.FC<{ rows: { t: string; sum: string; at: number; sumAt: number; col: number; ok?: boolean }[]; x: number; y: number; out?: number; w?: number }> = ({ rows, x, y, out, w = 820 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) => {
        const c = f >= r.col ? (r.ok ? OK : RED) : INK;
        return (
          <H key={i} t={r.at} out={out}>
            <div style={{ position: 'absolute', left: x, top: y + i * 96, width: w, height: 84, display: 'flex', alignItems: 'center', borderRadius: 18, background: r.ok && f >= r.col ? 'rgba(33,196,93,0.16)' : C.card }}>
              <div style={{ width: Math.min(460, w - 260), paddingLeft: 30 }}>
                <Tex tex={r.t} size={58} />
              </div>
              <div style={{ opacity: ease(f, r.sumAt, 8) }}>
                <Tex tex={r.sum} size={62} color={c} />
              </div>
              {r.ok && <div style={{ marginLeft: 60, opacity: ease(f, r.col, 8), fontSize: 56, fontWeight: 900, color: OK }}>✓</div>}
            </div>
          </H>
        );
      })}
    </>
  );
};
const HB: Dims = [GEN[0] - 2, GEN[1] - 2, GEN[2] - 2];
const hb = mkProj(...HB, 72, 960, 510);
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const real = ease(f, s(4), 14);
  const tooBig = wf(scene, 2, 'too big');
  const rows = [
    { t: '1,\\;1,\\;30', sum: '32', at: wf(scene, 1, 'one one'), sumAt: wf(scene, 1, 'thirty two'), col: tooBig },
    { t: '1,\\;2,\\;15', sum: '18', at: wf(scene, 1, 'one two'), sumAt: wf(scene, 1, 'eighteen'), col: tooBig },
    { t: '1,\\;3,\\;10', sum: '14', at: wf(scene, 2, 'one three'), sumAt: wf(scene, 2, 'fourteen'), col: tooBig },
    { t: '1,\\;5,\\;6', sum: '12', at: wf(scene, 2, 'one five'), sumAt: wf(scene, 2, 'twelve'), col: tooBig },
    { t: '2,\\;3,\\;5', sum: '10', at: wf(scene, 3, 'two three'), sumAt: wf(scene, 3, 'ten'), col: wf(scene, 3, 'ten'), ok: true },
  ];
  const lab = [wf(scene, 4, 'four'), wf(scene, 4, 'five'), wf(scene, 4, 'seven')];
  const ed = sides(lp, D4);
  return (
    <>
      <Stage>
        {/* the hidden block of `find` (same off-scale shape) until the table starts */}
        <G t={s(0)} out={wf(scene, 0, 'list') - 8}>
          <IsoBox p={hb} d={HB} base={VIOL} stroke={VIO} />
          {['a', 'b', 'c'].map((t, i) => (
            <Lbl key={t} p={sides(hb, HB)[i]} text={t} size={60} color={VIO} />
          ))}
        </G>
        {real > 0 && (
          <g opacity={real}>
            <IsoBox p={lp} d={D4} grid opacity={1 - 0.6 * ease(f, wf(scene, 4, 'painted'), 20) + 0.6 * ease(f, wf(scene, 4, 'box is'), 20)} />
            <IsoBox p={lp} d={BLK} off={[1, 1, 1]} base={VIOL} stroke={VIO} grid sw={2} opacity={1 - ease(f, wf(scene, 4, 'box is'), 20)} />
            {['4', '5', '7'].map((t, i) => (
              <G key={t} t={lab[i]}>
                <Lbl p={ed[i]} text={t} size={60} />
              </G>
            ))}
          </g>
        )}
      </Stage>
      <Eq x={560} y={140} t={s(0)} out={s(4)} tex={'a \\times b \\times c = 30 \\qquad a + b + c = 10'} size={58} />
      <H t={wf(scene, 0, 'list')} out={s(4)}>
        <div style={{ position: 'absolute', left: 580, top: 230, width: 800, display: 'flex', fontSize: 48, fontWeight: 800, color: C.muted }}>
          <div style={{ width: 430 }}>a, b, c (× = 30)</div>
          <div>sum</div>
        </div>
      </H>
      <Triples rows={rows} x={550} y={300} out={s(4)} />
      <Tag x={1100} y={260} t={wf(scene, 4, 'painted')} size={60} color={VIO}>block 2 × 3 × 5</Tag>
      <Tag x={1100} y={400} t={wf(scene, 4, 'adds two')} size={60}>each side + 2</Tag>
      <Tag x={1100} y={560} t={lab[0]} size={68} color={OK}>
        box 4<span style={{ opacity: ease(f, lab[1], 8) }}> × 5</span><span style={{ opacity: ease(f, lab[2], 8) }}> × 7</span>
      </Tag>
    </>
  );
};

// ---------- sol1: the net of the 4 x 5 x 7 box ----------
const N_C = 38;
const N_OX = 80;
const N_OY = 345;
/** 0, 2: 5 x 7 sides; 1, 3: 4 x 7 sides; 4, 5: 4 x 5 top and bottom. */
const FACE6: [number, number, number, number][] = [[0, 0, 5, 7], [5, 0, 4, 7], [9, 0, 5, 7], [14, 0, 4, 7], [5, -5, 4, 5], [5, 7, 4, 5]];
const isMid = (i: number, j: number, cols: number, rows: number) => i > 0 && i < cols - 1 && j > 0 && j < rows - 1;
/** Border cell colour: the plain grey pulsing to amber. */
const mix = (q: number) => `rgb(${[[233, 245], [236, 165], [239, 36]].map(([g, a]) => Math.round(g + (a - g) * 0.7 * q)).join(',')})`;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const q = ease(f, wf(scene, 0, 'unfold'), 40);
  const one = wf(scene, 1, 'one face');
  const all = wf(scene, 1, 'fill');
  const border = pulse(f, wf(scene, 1, 'border'), 70);
  const p = mkProj(...D4, 48, 420, 500);
  const mids = sq(scene, 2, 'two two three');
  const nums = sq(scene, 3, 'six ten fifteen');
  const twice = wf(scene, 3, 'two of each');
  const rows: [string, string][] = [['2 \\times 3 = 6', 'top, bottom'], ['2 \\times 5 = 10', 'front, back'], ['3 \\times 5 = 15', 'two sides']];
  // labels in the empty space beside the net: 2×3 right of the top face, 2×5 under the last face, 3×5 under the first
  const lblAt: Pt[] = [[N_OX + 9 * N_C + 70, N_OY - 2.5 * N_C], [N_OX + 16 * N_C, N_OY + 7 * N_C + 44], [N_OX + 2.5 * N_C, N_OY + 7 * N_C + 44]];
  const reveal = wf(scene, 5, 'sixty two');
  return (
    <>
      <Stage>
        <g opacity={1 - q}>
          <IsoBox p={p} d={D4} grid />
        </g>
        {FACE6.map(([x, y, cols, rows_], k) => {
          const gr = ease(f, k === 1 ? one : all, 14);
          return (
            <NetFace
              key={k}
              x={N_OX + x * N_C}
              y={N_OY + y * N_C}
              cols={cols}
              rows={rows_}
              cell={N_C}
              op={q}
              sc={0.3 + 0.7 * q}
              fill={(i, j) => (isMid(i, j, cols, rows_) ? (gr > 0 ? { c: C.primary, o: 0.9 * gr } : undefined) : border > 0.01 ? { c: mix(border), o: 1 } : undefined)}
            />
          );
        })}
        {lblAt.map((pt, i) => (
          <G key={i} t={mids[i]}>
            <Lbl p={pt} text={['2 × 3', '2 × 5', '3 × 5'][i]} size={52} color="#0a8f60" />
          </G>
        ))}
      </Stage>
      {rows.map(([tex, who], i) => (
        <span key={i}>
          <Eq x={860} y={170 + i * 110} t={nums[i]} tex={tex} size={64} />
          <Tag x={1270} y={186 + i * 110} t={nums[i]} size={48} color={C.muted}>{who}</Tag>
          <H t={twice}>
            <div style={{ position: 'absolute', left: 1680, top: 176 + i * 110, background: BLU, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 52, fontWeight: 900 }}>×2</div>
          </H>
        </span>
      ))}
      <Eq x={860} y={510} t={wf(scene, 4, 'thirty one')} tex={'6 + 10 + 15 = 31'} size={68} />
      <Tag x={1500} y={522} t={wf(scene, 4, 'double')} size={60} color={BLU}>double it</Tag>
      <Eq x={860} y={620} t={reveal} tex={`2 \\times 31 = ${G_}{62}`} size={76} />
      <ChoiceRow x={860} y={750} start={s(4)} hiAt={wf(scene, 5, 'choice')} />
      <Chime at={reveal} />
    </>
  );
};

// ---------- sol2: take away the rest ----------
type Cls = 'mid' | 'edge' | 'corner';
const clsOf = (fc: Face, i: number, j: number): Cls => {
  const [ni, nj] = faceSize(D4, fc);
  const bi = i === 0 || i === ni - 1;
  const bj = j === 0 || j === nj - 1;
  return bi && bj ? 'corner' : bi || bj ? 'edge' : 'mid';
};
const s2p = mkProj(...D4, 56, 460, 500);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const green = ease(f, s(1), 14);
  const blockGone = ease(f, wf(scene, 2, 'thirty'), 25);
  const edgeHi = ease(f, s(3), 10);
  const edgeGone = ease(f, wf(scene, 3, 'leaves'), 20);
  const corHi = ease(f, wf(scene, 4, 'corners'), 10);
  const corGone = ease(f, wf(scene, 4, 'seventy'), 20);
  const cell = (fc: Face, i: number, j: number): CellFill => {
    const c = clsOf(fc, i, j);
    if (c === 'mid') return green > 0 ? { c: C.primary, o: 0.6 * green } : undefined;
    const hi = c === 'edge' ? edgeHi : corHi;
    const gone = c === 'edge' ? edgeGone : corGone;
    if (gone > 0) return { c: '#ffffff', o: gone };
    return hi > 0 ? { c: c === 'edge' ? AMB : '#8a4b00', o: hi } : undefined;
  };
  return (
    <>
      <Stage>
        <IsoBox p={s2p} d={D4} grid cell={cell} />
        <g opacity={0.75 * (1 - blockGone) * ease(f, s(1), 14)}>
          <IsoBox p={s2p} d={BLK} off={[1, 1, 1]} base={VIOL} stroke={VIO} sw={3} dash="12 10" />
        </g>
        <G t={s(1)}>
          {['4', '5', '7'].map((t, i) => (
            <Lbl key={t} p={sides(s2p, D4)[i]} text={t} size={56} />
          ))}
        </G>
      </Stage>
      <Eq x={940} y={190} t={wf(scene, 1, 'one hundred')} tex={'4 \\times 5 \\times 7 = 140'} size={68} />
      <Eq x={940} y={310} t={wf(scene, 2, 'leaves')} tex={'140 - 30 = 110'} size={68} />
      <Eq x={940} y={430} t={wf(scene, 3, 'seventy')} tex={'110 - 40 = 70'} size={68} />
      <Eq x={940} y={550} t={wf(scene, 4, 'sixty two')} tex={`70 - 8 = ${G_}{62}`} size={76} />
      <Tag x={1520} y={328} t={wf(scene, 2, 'thirty')} size={48} color={VIO}>bare</Tag>
      <Tag x={1520} y={448} t={s(3)} size={48} color={'#c76f00'}>two faces</Tag>
      <Tag x={1520} y={572} t={wf(scene, 4, 'corners')} size={48} color={'#8a4b00'}>corners</Tag>
      <Card x={940} y={660} w={940} size={48} t={wf(scene, 5, 'already')} border={VIO}>
        Best if you know all other groups.
      </Card>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ y: number; letter: string; val: number; t: number; strikeAt: number; tex: string; texAt: number }> = ({ y, letter, val, t, strikeAt, tex, texAt }) => (
  <>
    <H t={t}>
      <div style={{ position: 'absolute', left: 90, top: y, width: 230, textAlign: 'center', background: RED, color: '#fff', borderRadius: 999, padding: '4px 0', fontSize: 52, fontWeight: 900 }}>
        {letter} · {val}
      </div>
    </H>
    <H t={t}>
      <Strike x={100} y={y + 34} w={210} t={strikeAt} />
    </H>
    <Eq x={360} y={y} t={texAt} tex={tex} size={60} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const pairs = wf(scene, 1, 'two of each');
  const tick = wf(scene, 5, 'twice');
  const f = useCurrentFrame();
  return (
    <>
      <Trap y={170} letter="A" val={40} t={s(0)} strikeAt={wf(scene, 0, 'already')} tex={'\\text{the two-face cubes (given)}'} texAt={wf(scene, 0, 'number')} />
      {['6', '10', '15'].map((n, i) => (
        <H key={n} t={pairs + i * 8}>
          <div style={{ position: 'absolute', left: 360 + i * 480, top: 300, width: 400, height: 110, display: 'flex', gap: 24, alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 28, border: `5px solid ${f >= tick ? OK : 'transparent'}` }}>
            {[0, 1].map((k) => (
              <div key={k} style={{ background: C.primary, color: '#fff', borderRadius: 16, width: 110, textAlign: 'center', fontSize: 60, fontWeight: 900 }}>{n}</div>
            ))}
            <div style={{ fontSize: 60, fontWeight: 900, color: OK, opacity: ease(f, tick + i * 6, 8) }}>✓</div>
          </div>
        </H>
      ))}
      <Trap y={470} letter="B" val={52} t={s(2)} strikeAt={wf(scene, 2, 'only five')} tex={`6 + 6 + 10 + ${R_}{\\boxed{\\phantom{10}}} + 15 + 15 = 52`} texAt={wf(scene, 2, 'lost')} />
      <Trap y={590} letter="D" val={68} t={s(3)} strikeAt={wf(scene, 3, 'seven faces')} tex={`6 + 6 + ${R_}{6} + 10 + 10 + 15 + 15 = 68`} texAt={wf(scene, 3, 'third six')} />
      <Trap y={710} letter="E" val={74} t={s(4)} strikeAt={wf(scene, 4, 'eight faces')} tex={`6 + 6 + ${R_}{6 + 6} + 10 + 10 + 15 + 15 = 74`} texAt={wf(scene, 4, 'four sixes')} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Smooth u={48} cx={450} cy={490} t={wf(scene, 0, 'box')} q />
    </Stage>
    <Card x={940} y={160} w={900} size={50} t={4}>
      A new painted box of unit cubes, every edge at least 3 cubes long.
    </Card>
    <Badge x={940} y={420} t={wf(scene, 1, 'forty two')} color={INK}>0 faces: 42</Badge>
    <Badge x={940} y={540} t={wf(scene, 1, 'forty eight')} color={'#c76f00'}>2 faces: 48</Badge>
    <Badge x={940} y={660} t={wf(scene, 1, 'how many')} color={OK}>1 face: ?</Badge>
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const tiles: [number, number, string][] = [[4, 5, '2 \\times 3 = 6'], [4, 9, '2 \\times 7 = 14'], [5, 9, '3 \\times 7 = 21']];
  const said = sq(scene, 2, 'six fourteen twenty');
  const win = wf(scene, 1, 'fit');
  const reveal = s(4);
  return (
    <>
      <Eq x={100} y={180} t={wf(scene, 0, 'forty two')} tex={'a \\times b \\times c = 42'} size={68} />
      <Eq x={100} y={290} t={wf(scene, 0, 'twelve')} tex={'48 \\div 4 = 12'} size={68} />
      <Eq x={100} y={400} t={wf(scene, 0, 'add up')} tex={'a + b + c = 12'} size={68} color={VIO} />
      <Triples
        w={600}
        x={90}
        y={540}
        rows={[
          { t: '2,\\;3,\\;7', sum: '12', at: wf(scene, 1, 'two three'), sumAt: win, col: win, ok: true },
          { t: '1,\\;6,\\;7', sum: '14', at: wf(scene, 1, 'one six'), sumAt: wf(scene, 1, 'fourteen'), col: wf(scene, 1, 'fourteen') },
        ]}
      />
      {tiles.map(([cols, rows, tex], i) => {
        const x = 790 + i * 360;
        return (
          <span key={i}>
            <Stage>
              <G t={s(2) + i * 10}>
                <NetFace x={x + 60} y={190} cols={cols} rows={rows} cell={28} fill={(a, b) => (isMid(a, b, cols, rows) ? MID : undefined)} />
              </G>
            </Stage>
            <Eq x={x} y={460} t={said[i]} tex={tex} size={56} />
            <H t={wf(scene, 3, 'two of each')}>
              <div style={{ position: 'absolute', left: x + 90, top: 532, background: BLU, color: '#fff', borderRadius: 999, padding: '0 24px', fontSize: 52, fontWeight: 900 }}>×2</div>
            </H>
          </span>
        );
      })}
      <Eq x={800} y={640} t={wf(scene, 3, 'forty one')} tex={'6 + 14 + 21 = 41'} size={64} />
      <Eq x={800} y={750} t={reveal} tex={`2 \\times 41 = ${G_}{82}`} size={72} />
      <Confetti x={1515} y={742} start={reveal} seed={7} />
      <Answer x={1515} y={742} value="82" start={reveal} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const p = mkProj(...D4, 52, 460, 500);
  const pp = ease(f, s(0, 0.25), 40);
  const trim = ease(f, wf(scene, 1, 'trim'), 14);
  return (
    <>
      <Stage>
        <G t={0} out={s(1)}>
          <PeelBox p={p} d={D4} pp={pp} blockGrid />
        </G>
        <G t={s(1)} out={s(2)}>
          <NetFace x={310} y={250} cols={5} rows={7} cell={66} fill={(i, j) => (isMid(i, j, 5, 7) ? MID : trim > 0 ? { c: AMB, o: 0.55 * trim } : undefined)} />
        </G>
        <G t={s(2)}>
          <Smooth u={50} cx={960} cy={420} />
        </G>
      </Stage>
      <Card x={930} y={340} w={900} size={56} t={s(0, 0.3)} out={s(1)} border={VIO}>
        Peel one layer off every side to find the hidden block.
      </Card>
      <Card x={880} y={340} w={960} size={56} t={s(1, 0.2)} out={s(2)} border={OK}>
        One-face cubes are the face middles. Trim each border, then add them up.
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  find: Find,
  list: List,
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

// Thumbnail: the smooth painted box with one corner lifted off and a few loose cubes. No numbers, no answer.
export const Thumb: React.FC = () => {
  const p = mkProj(...GEN, 46, 300, 370);
  const off: Dims = [GEN[0] - 1.4, GEN[1] - 1.4, GEN[2] - 1.4];
  const cube: Dims = [1.4, 1.4, 1.4];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Only one', <span key="f" style={{ color: RED }}>face?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <IsoBox p={p} d={GEN} />
        {/* the hole the corner came out of: floor and two inner walls */}
        {([
          [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], GREY.top],
          [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], GREY.right],
          [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1], GREY.left],
        ] as [Dims, Dims, Dims, Dims, string][]).map(([q0, q1, q2, q3, fill], k) => (
          <polygon key={k} points={pts([q0, q1, q2, q3].map((v) => p(off[0] + v[0] * cube[0], off[1] + v[1] * cube[1], off[2] + v[2] * cube[2])))} fill={fill} stroke="#7b8190" strokeWidth={3.5} strokeLinejoin="round" />
        ))}
        <g transform="translate(60 -140)">
          <IsoBox p={p} d={cube} off={off} />
        </g>
        <CubeIcon x={90} y={560} u={46} paint={['left']} />
        <CubeIcon x={555} y={545} u={46} paint={[]} />
      </svg>
    </ThumbFrame>
  );
};
