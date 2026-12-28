import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-paint-n-cube-over-half';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = '#c97a00'; // "too few" marks
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (0-based); nth = which match. Throws if the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const from = (s: Scene, i: number) => s.lines[i].from;
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
const mix = (a: string, b: string, t: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * t)).join(', ')})`;
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** KaTeX parts on one baseline, each fading in when it is spoken. */
const Eq: React.FC<{ parts: [string, number][]; size?: number; color?: string }> = ({ parts, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </span>
  );
};
const Badge: React.FC<{ x: number; y: number; t: number; out?: number; color: string; children: React.ReactNode }> = ({ x, y, t, out, color, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.25 }}>{children}</div>
  </H>
);
const CHOICES = [6, 7, 8, 9, 10];
const ChoiceRow: React.FC<{ x: number; y: number; read?: (i: number) => number }> = ({ x, y, read }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const q = read ? pulse(f, read(i)) : 0;
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.12 * q})`, background: C.card, borderRadius: 20, padding: '10px 22px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- cubes ----------
const WOOD = { top: '#f3e3c8', left: '#dcc49b', right: '#c9ad7f' };
/** Smooth painted n-cube; `ghost` shows the hidden block, `pp` peels the painted faces off. floor = bottom unpainted (block reaches it). */
const PeelBox: React.FC<{ p: Proj; n: number; ghost?: number; pp?: number; floor?: boolean }> = ({ p, n, ghost = 0, pp = 0, floor }) => {
  const off: Dims = [1, 1, floor ? 0 : 1];
  const bd: Dims = [n - 2, n - 2, floor ? n - 1 : n - 2];
  const dist = 46;
  const vis = Math.max(ghost, pp);
  return (
    <g>
      {vis > 0 && <IsoBox p={p} d={bd} off={off} base={VIOL} stroke={VIO} opacity={vis} />}
      <IsoBox p={p} d={[n, n, n]} opacity={1 - 0.22 * ghost - 0.7 * pp} shift={{ top: [0, -dist * pp], left: [-dist * 0.8 * pp, dist * 0.5 * pp], right: [dist * 0.8 * pp, dist * 0.5 * pp] }} />
      {vis > 0 && (
        <g opacity={vis}>
          {FACES.map((fc) => {
            const [ni, nj] = faceSize(bd, fc);
            return <polygon key={fc} points={pts(cellPts(p, off, bd, fc, 0, 0, ni, nj))} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" />;
          })}
        </g>
      )}
    </g>
  );
};
const EdgeLabels: React.FC<{ p: Proj; d: Dims; texts: [string, string, string]; size?: number; color?: string; off?: Dims }> = ({ p, d, texts, size = 54, color = INK, off = [0, 0, 0] }) => {
  const [a0, b0, h0] = off;
  const [A, B, Hh] = d;
  const m1 = p(a0 + A / 2, b0 + B, h0);
  const m2 = p(a0 + A, b0 + B / 2, h0);
  const m3 = p(a0 + A, b0, h0 + Hh / 2);
  return (
    <g>
      <Lbl p={[m1[0] - 36, m1[1] + 40]} text={texts[0]} color={color} size={size} />
      <Lbl p={[m2[0] + 36, m2[1] + 40]} text={texts[1]} color={color} size={size} />
      <Lbl p={[m3[0] + 28, m3[1]]} text={texts[2]} color={color} size={size} anchor="start" />
    </g>
  );
};
const TableSlab: React.FC<{ p: Proj; n: number }> = ({ p, n }) => <IsoBox p={p} d={[n + 2, n + 2, 0.4]} off={[-1, -1, -0.4]} base={WOOD} stroke="#a58a5c" />;
/** Whole cube (faint paint) with its bare block, both cut into real unit cubes. */
const RealCube: React.FC<{ n: number; u: number; cx: number; cy: number; t0: number; tb: number; out: number; floor?: boolean }> = ({ n, u, cx, cy, t0, tb, out, floor }) => {
  const p = mkProj(n, n, n, u, cx, cy);
  const bh = floor ? n - 1 : n - 2;
  const off: Dims = [1, 1, floor ? 0 : 1];
  return (
    <G t={t0} out={out}>
      {floor && <TableSlab p={p} n={n} />}
      <IsoBox p={p} d={[n, n, n]} grid sw={1.6} opacity={0.42} />
      <G t={tb}>
        <IsoBox p={p} d={[n - 2, n - 2, bh]} off={off} base={VIOL} stroke={VIO} grid sw={2} />
        <Lbl p={p(1 + (n - 2) / 2, n - 1, off[2] + 1.2)} text={String(n - 2)} color={VIO} size={56} />
        <Lbl p={p(n - 1, 1 + (n - 2) / 2, off[2] + 1.2)} text={String(n - 2)} color={VIO} size={56} />
        <Lbl p={p(n - 1, n - 1, off[2] + bh * 0.62)} text={String(bh)} color={VIO} size={56} />
      </G>
      <Lbl p={[p(n / 2, n, 0)[0] - 44, p(n / 2, n, 0)[1] + 40]} text={String(n)} size={56} />
    </G>
  );
};
const Little: React.FC<{ x: number; y: number; u: number; t: number; base: Record<Face, string> }> = ({ x, y, u, t, base }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, t)})`}>
      <IsoBox p={mkProj(1, 1, 1, u, 0, 0)} d={[1, 1, 1]} base={base} />
    </g>
  );
};
/** One edge as a row of n unit squares: the two end ones painted. */
const Strip: React.FC<{ x: number; y: number; w: number; h?: number; n: number }> = ({ x, y, w, h = 64, n }) => (
  <g>
    {rng(n).map((i) => (
      <rect key={i} x={x + (i * w) / n} y={y} width={w / n} height={h} fill={i === 0 || i === n - 1 ? PAINT.right : VIOL.right} stroke="#fff" strokeWidth={4} />
    ))}
  </g>
);

// ================= before the pause: only a smooth cube, every edge labelled n =================
const GEN = 5;
const D5: Dims = [GEN, GEN, GEN];
const NNN: [string, string, string] = ['n', 'n', 'n'];

const Cut: React.FC<{ e: number }> = ({ e }) => {
  const n = 5;
  const k = 1 + 0.28 * e;
  const span = 1 + (n - 1) * k;
  const p = mkProj(span, span, span, 54, 480, 500);
  const cells = rng(n).flatMap((a) => rng(n).flatMap((b) => rng(n).map((h): Dims => [a, b, h]))).sort((x, y) => x[0] + x[1] + x[2] - y[0] - y[1] - y[2]);
  return (
    <g>
      {cells.map(([a, b, h]) => (
        <IsoBox key={`${a}-${b}-${h}`} p={p} d={[1, 1, 1]} off={[a * k, b * k, h * k]} sw={1.2} base={{ top: h === n - 1 ? PAINT.top : GREY.top, left: b === n - 1 ? PAINT.left : GREY.left, right: a === n - 1 ? PAINT.right : GREY.right }} />
      ))}
    </g>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = wf(scene, 0, 'cut it up');
  const e = ease(f, cut, 34);
  const bare = wf(scene, 0, 'bare cubes');
  return (
    <>
      <Stage>
        {e < 1 && (
          <g opacity={1 - ease(f, cut, 10)}>
            <IsoBox p={mkProj(...D5, 54, 480, 500)} d={D5} />
          </g>
        )}
        {e > 0 && (
          <g opacity={ease(f, cut, 10)} style={{ filter: `blur(${7 * e}px)` }}>
            <Cut e={e} />
          </g>
        )}
        <Little x={1210} y={420} u={100} t={wf(scene, 0, 'when')} base={PAINT} />
        <Little x={1640} y={420} u={100} t={bare} base={GREY} />
        <G t={wf(scene, 0, 'when')}>
          <Lbl p={[1210, 590]} text="painted" size={60} color={C.primary} />
        </G>
        <G t={bare}>
          <Lbl p={[1640, 590]} text="bare" size={60} />
        </G>
        <G t={wf(scene, 0, 'win')}>
          <Lbl p={[1425, 420]} text="?" size={130} color={VIO} />
        </G>
      </Stage>
    </>
  );
};

/** Highlighter that keeps the text weight (lib Mark goes bold, which re-wraps the card). */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [-60, -60, -60] }) => (
  <Card x={x} y={y} w={w} size={50} t={-20}>
    An n by n by n cube is painted on <Mark on={m[0]}>all six faces</Mark> and cut into unit cubes. What is the <Mark on={m[1]}>smallest n</Mark> for which <Mark on={m[2]}>more than half</Mark> of the unit cubes have no paint?
  </Card>
);
const sp = mkProj(...D5, 54, 440, 490);
const Smooth: React.FC = () => (
  <>
    <IsoBox p={sp} d={D5} />
    <EdgeLabels p={sp} d={D5} texts={NNN} />
  </>
);
const Question: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Smooth />
    </Stage>
    <QCard x={930} y={140} w={930} m={[wf(scene, 1, 'all six faces'), wf(scene, 2, 'smallest n'), wf(scene, 2, 'more than half')]} />
    <ChoiceRow x={930} y={620} read={(i) => wf(scene, 3, ['six', 'seven', 'eight', 'nine', 'ten'][i])} />
  </>
);

const Bar: React.FC<{ x: number; y: number; w: number; fill: string; text: string; color?: string }> = ({ x, y, w, fill, text, color = INK }) => (
  <g>
    <rect x={x} y={y} width={w} height={84} rx={14} fill={fill} stroke="#7b8190" strokeWidth={4} />
    <Lbl p={[x + w / 2, y + 44]} text={text} size={50} color={color} stroke={false} />
  </g>
);
const Asked: SceneComponent = ({ scene }) => {
  const l2 = from(scene, 1);
  const n = (k: number) => wf(scene, 0, 'n', k);
  return (
    <>
      <Stage>
        <Smooth />
        <G t={wf(scene, 1, 'double')}>
          <Bar x={930} y={632} w={320} fill={GREY.left} text="no paint" />
          <Bar x={1250} y={632} w={320} fill={GREY.left} text="no paint" />
        </G>
        <G t={wf(scene, 1, 'more', 1)}>
          <Bar x={930} y={736} w={640} fill={PAINT.top} text="whole cube" />
          <Lbl p={[1715, 694]} text="more" size={56} color={VIO} />
          <Lbl p={[1715, 760]} text="than?" size={56} color={VIO} />
        </G>
      </Stage>
      <QCard x={930} y={120} w={930} m={[-60, -60, wf(scene, 1, 'more than half')]} />
      <ChoiceRow x={930} y={510} />
      <H t={0} out={l2}>
        <div style={{ position: 'absolute', left: 930, top: 670 }}>
          <Eq size={72} parts={[['\\text{whole cube}', wf(scene, 0, 'whole cube')], ['{} = n', n(1)], ['{} \\times n', n(2)], ['{} \\times n', n(3)]]} />
        </div>
      </H>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={130} w={1180} />
    <Stage>
      <g transform="translate(280 640) scale(0.6) translate(-440 -490)">
        <IsoBox p={sp} d={D5} />
        <EdgeLabels p={sp} d={D5} texts={NNN} size={84} />
      </g>
    </Stage>
    <ChoiceRow x={560} y={600} />
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);

// ---------- comparison table ----------
type RowT = { n: string; tn: number; bare: [string, number][]; whole: string; tw: number; dbl: string; td: number; ok: boolean; tm: number };
const CW = [120, 516, 194, 210];
const TX = 740;
const RowMark: React.FC<{ ok: boolean; t: number }> = ({ ok, t }) => {
  const f = useCurrentFrame();
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ transform: `scale(${pop(f, t)})`, flex: 'none' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : AMB} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const CompareTable: React.FC<{ rows: RowT[]; t: number; y?: number; win?: number }> = ({ rows, t, y = 140, win = 1e6 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <H t={t}>
        <div style={{ position: 'absolute', left: TX + 14, top: y, display: 'flex', fontSize: 48, fontWeight: 800, color: '#6b7280' }}>
          {['n', 'no paint', 'whole', '2 × no paint'].map((h, i) => (
            <div key={h} style={{ width: CW[i], whiteSpace: 'nowrap', color: i === 1 ? VIO : undefined }}>{h}</div>
          ))}
        </div>
      </H>
      {rows.map((r, i) => (
        <H key={i} t={r.tn}>
          <div style={{ position: 'absolute', left: TX, top: y + 76 + i * 104, height: 92, width: 1120, paddingLeft: 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', borderRadius: 18, background: r.ok ? `rgba(33,196,93,${0.18 * ease(f, win, 14)})` : undefined, borderTop: `3px solid ${C.line}` }}>
            <div style={{ width: CW[0], flex: 'none' }}>
              <Tex tex={r.n} size={60} />
            </div>
            <div style={{ width: CW[1], flex: 'none' }}>
              <Eq parts={r.bare} color={VIO} />
            </div>
            <div style={{ width: CW[2], flex: 'none' }}>
              <Eq parts={[[r.whole, r.tw]]} size={60} />
            </div>
            <div style={{ width: CW[3], flex: 'none' }}>
              <Eq parts={[[r.dbl, r.td]]} size={60} color={r.ok ? '#138a3e' : AMB} />
            </div>
            <RowMark ok={r.ok} t={r.tm} />
          </div>
        </H>
      ))}
    </>
  );
};
const X = '{} \\times ';

// ---------- solution 1 ----------
const CX = 390;
const CY = 500;
const gp = mkProj(...D5, 54, CX, 490);
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, nth = 0) => wf(scene, i, ph, nth);
  const L = (i: number) => from(scene, i);
  const pp = ease(f, w(1, 'peel'), 40);
  const ends = w(1, 'both ends');
  const lift = ease(f, ends, 22);
  const cube = (i: number, word: string, total: string): [string, number][] => {
    const d = { four: '4', five: '5', six: '6', seven: '7', eight: '8' }[word] as string;
    return [[d, w(i, word)], [X + d, w(i, word, 1)], [X + d, w(i, word, 2)], [`{} = ${total}`, i === 2 ? w(2, 'sixty four') : i === 4 ? w(4, 'one hundred') : i === 5 ? w(5, 'two hundred') : i === 6 ? w(6, 'three hundred') : w(8, 'five hundred')]];
  };
  const rows: RowT[] = [
    { n: '6', tn: w(2, 'six'), bare: cube(2, 'four', '64'), whole: '216', tw: w(3, 'two hundred'), dbl: '128', td: w(3, 'one hundred'), ok: false, tm: w(3, 'too few') },
    { n: '7', tn: w(4, 'seven'), bare: cube(4, 'five', '125'), whole: '343', tw: w(4, 'three hundred'), dbl: '250', td: w(4, 'two hundred'), ok: false, tm: w(4, 'no') },
    { n: '8', tn: w(5, 'eight'), bare: cube(5, 'six', '216'), whole: '512', tw: w(5, 'five hundred'), dbl: '432', td: w(5, 'four hundred'), ok: false, tm: w(5, 'no') },
    { n: '9', tn: w(6, 'nine'), bare: cube(6, 'seven', '343'), whole: '729', tw: w(6, 'seven hundred'), dbl: '686', td: w(7, 'six hundred'), ok: false, tm: w(7, 'too few') },
    { n: '10', tn: w(8, 'size up'), bare: cube(8, 'eight', '512'), whole: '1000', tw: w(8, 'one thousand'), dbl: '1024', td: w(9, 'one thousand'), ok: true, tm: w(9, 'more') },
  ];
  const outs = [L(4), L(5), L(6), L(8), L(11)];
  const small: [string, string, number][] = [
    ['5', '27 \\text{ of } 125', w(11, 'five')],
    ['4', '8 \\text{ of } 64', w(11, 'four')],
    ['3', '1 \\text{ of } 27', w(11, 'three')],
    ['1,\\ 2', '\\text{none}', w(11, 'smaller')],
  ];
  const sx = 980;
  const sq = 100;
  return (
    <>
      <Stage>
        <G t={-20} out={L(2)}>
          <PeelBox p={gp} n={GEN} ghost={0.9 * ease(f, w(0, 'hidden'), 14)} pp={pp} />
          <G t={-20} out={w(1, 'peel')}>
            <EdgeLabels p={gp} d={D5} texts={NNN} />
          </G>
          <G t={w(1, 'n minus two')}>
            <EdgeLabels p={gp} d={[3, 3, 3]} off={[1, 1, 1]} texts={['n − 2', 'n − 2', 'n − 2']} size={52} color={VIO} />
          </G>
          {/* one edge as a row of cubes */}
          <G t={w(1, 'each edge')}>
            {rng(7).map((i) => {
              const end = i === 0 || i === 6;
              const mid = i === 3;
              return (
                <g key={i} transform={`translate(${sx + i * 112 + (i === 0 ? -20 : i === 6 ? 20 : 0) * lift} ${360 - (end ? 70 * lift : 0)})`} opacity={end ? 1 - 0.45 * lift : 1}>
                  {mid ? <Lbl p={[sq / 2, sq / 2 - 8]} text="…" size={80} color={VIO} /> : <rect width={sq} height={sq} rx={10} fill={end ? PAINT.right : VIOL.right} stroke={end ? '#1b9a6e' : VIO} strokeWidth={4} />}
                </g>
              );
            })}
          </G>
        </G>
        {[6, 7, 8, 9, 10].map((n, i) => (
          <RealCube key={n} n={n} u={33} cx={CX} cy={CY} t0={rows[i].tn} tb={rows[i].bare[0][1]} out={outs[i]} />
        ))}
      </Stage>
      <Badge x={1000} y={400} t={w(0, 'hidden')} out={L(1)} color={VIO}>
        hidden inside = no paint
      </Badge>
      <H t={w(1, 'n becomes')} out={L(2)}>
        <div style={{ position: 'absolute', left: 1170, top: 540 }}>
          <Eq size={92} parts={[['n', w(1, 'n becomes')], ['{} \\to n - 2', w(1, 'n minus two')]]} />
        </div>
      </H>
      <CompareTable rows={rows} t={L(2)} win={w(10, 'ten')} />
      <Badge x={1560} y={750} t={w(3, 'too few')} out={L(4)} color={AMB}>
        too few
      </Badge>
      <Badge x={1560} y={750} t={w(7, 'close')} out={L(8)} color={AMB}>
        so close!
      </Badge>
      <Badge x={1140} y={750} t={w(10, 'ten')} color={OK}>
        n = 10 · <span style={{ opacity: ease(f, w(10, 'e'), 6) }}>Choice E</span>
      </Badge>
      <Chime at={lineEnd(scene, 10)} />
      <Card x={76} y={210} w={620} size={52} t={L(11)}>
        <div style={{ color: AMB, fontWeight: 900 }}>Below 6: still too few</div>
        {small.map(([n, tx, t]) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', height: 92, opacity: ease(f, t, 8) }}>
            <div style={{ width: 200 }}>
              <Tex tex={n} size={60} />
            </div>
            <Tex tex={tx} size={60} color={VIO} />
          </div>
        ))}
      </Card>
    </>
  );
};

// ---------- solution 2: the share of one edge ----------
const SX = 310;
const SW = 900;
const NLab: React.FC<{ y: number; n: string }> = ({ y, n }) => <Lbl p={[SX - 40, y + 34]} text={`n = ${n}`} size={56} anchor="end" />;
const Cubed: React.FC<{ y: number; fr: string; t: number[]; names?: boolean; ops: [number, number]; res: string; tr: number }> = ({ y, fr, t, names, ops, res, tr }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: SX, top: y, display: 'flex', alignItems: 'flex-start', whiteSpace: 'nowrap' }}>
      {['length', 'width', 'height'].map((nm, i) => (
        <div key={nm} style={{ display: 'flex' }}>
          {i > 0 && (
            <div style={{ width: 70, textAlign: 'center', paddingTop: 28, opacity: ease(f, ops[i - 1], 8) }}>
              <Tex tex="\times" size={64} />
            </div>
          )}
          <div style={{ width: 160, textAlign: 'center', opacity: ease(f, t[i], 8) }}>
            <Tex tex={fr} size={60} color={VIO} />
            {names && <div style={{ fontSize: 48, fontWeight: 800, color: '#6b7280', lineHeight: 1.1, marginTop: 12 }}>{nm}</div>}
          </div>
        </div>
      ))}
      <div style={{ marginLeft: 24, opacity: ease(f, tr, 8) }}>
        <Tex tex={`= ${res}`} size={60} />
      </div>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, nth = 0) => wf(scene, i, ph, nth);
  const L = (i: number) => from(scene, i);
  const R1 = 150;
  const R2 = 490;
  return (
    <>
      <Stage>
        <G t={L(0)} out={L(1)}>
          <G t={w(0, 'one edge')}>
            <Strip x={SX} y={400} w={1300} h={120} n={8} />
            <Lbl p={[SX + 1300 / 16, 570]} text="paint" color="#138a62" size={52} />
            <Lbl p={[SX + (1300 * 15) / 16, 570]} text="paint" color="#138a62" size={52} />
          </G>
          <G t={w(0, 'share')}>
            <Line a={[SX + 1300 / 8 + 8, 360]} b={[SX + (1300 * 7) / 8 - 8, 360]} color={VIO} w={7} head />
            <Line b={[SX + 1300 / 8 + 8, 360]} a={[SX + (1300 * 7) / 8 - 8, 360]} color={VIO} w={7} head />
            <Lbl p={[SX + 650, 300]} text="what share is left?" color={VIO} size={60} />
          </G>
        </G>
        <G t={w(1, 'peel')} out={L(3)}>
          <G t={w(1, 'six')}>
            <NLab y={180} n="6" />
            <Strip x={SX} y={180} w={SW} n={6} />
          </G>
          <G t={w(2, 'n grows')}>
            <NLab y={340} n="8" />
            <Strip x={SX} y={340} w={SW} n={8} />
          </G>
          <G t={w(1, 'ten')}>
            <NLab y={500} n="10" />
            <Strip x={SX} y={500} w={SW} n={10} />
          </G>
          <G t={w(2, 'bigger share')}>
            <NLab y={660} n="14" />
            <Strip x={SX} y={660} w={SW} n={14} />
          </G>
          <G t={w(1, 'six')} out={L(2)}>
            <Lbl p={[SX + SW + 50, 214]} text="2 out of 6: big bite" anchor="start" color="#138a62" size={52} />
          </G>
          <G t={w(1, 'ten')} out={L(2)}>
            <Lbl p={[SX + SW + 50, 534]} text="2 out of 10: smaller" anchor="start" color="#138a62" size={52} />
          </G>
          <G t={w(2, 'bigger share')}>
            <Line a={[1300, 190]} b={[1300, 724]} color={VIO} w={9} head />
            <Lbl p={[1350, 430]} text="bigger share" anchor="start" color={VIO} size={60} />
            <Lbl p={[1350, 500]} text="left" anchor="start" color={VIO} size={60} />
          </G>
        </G>
        <G t={L(3)} out={L(9)}>
          <G t={w(3, 'spot')}>
            <NLab y={R1} n="9" />
            <Strip x={SX} y={R1} w={SW} n={9} />
          </G>
          <G t={w(3, 'spot')}>
            <NLab y={R2} n="10" />
            <Strip x={SX} y={R2} w={SW} n={10} />
          </G>
          <G t={w(3, 'flips')} out={L(4)}>
            <Lbl p={[SX + SW / 2, 352]} text="flips here?" color={VIO} size={72} />
          </G>
        </G>
      </Stage>
      <H t={L(4)} out={L(9)}>
        <div style={{ position: 'absolute', left: 1260, top: R1 - 48 }}>
          <Eq size={60} color={VIO} parts={[['\\dfrac{7}{9}', w(4, 'seven ninths')], ['\\text{ left}', w(4, 'left')]]} />
        </div>
        <Cubed names y={R1 + 80} fr="\dfrac{7}{9}" t={[w(4, 'length'), w(4, 'width'), w(4, 'height')]} ops={[w(5, 'times', 0), w(5, 'times', 1)]} res="\dfrac{343}{729}" tr={w(5, 'three hundred')} />
      </H>
      <Badge x={1300} y={R1 + 126} t={w(5, 'under half')} out={L(9)} color={AMB}>
        under half ✗
      </Badge>
      <H t={L(6)} out={L(9)}>
        <div style={{ position: 'absolute', left: 1260, top: R2 - 48 }}>
          <Eq size={60} color={VIO} parts={[['\\dfrac{8}{10}', w(6, 'eight tenths')], ['{} = \\dfrac{4}{5}', w(6, 'four fifths')], ['\\text{ left}', w(6, 'four fifths')]]} />
        </div>
        <Cubed y={R2 + 80} fr="\dfrac{4}{5}" t={[w(7, 'four fifths', 0), w(7, 'four fifths', 1), w(7, 'four fifths', 2)]} ops={[w(7, 'times', 0), w(7, 'times', 1)]} res="\dfrac{64}{125}" tr={w(7, 'sixty four')} />
        <div style={{ position: 'absolute', left: 1290, top: R2 + 130 }}>
          <Eq size={56} parts={[['2 \\times 64', w(8, 'double')], ['{} = 128', w(8, 'one hundred', 0)], ['{} > 125', w(8, 'more than')]]} />
        </div>
      </H>
      <Badge x={1290} y={R2 + 236} t={w(8, 'ten wins')} out={L(9)} color={OK}>
        n = 10 ✓
      </Badge>
      <Chime at={lineEnd(scene, 8)} />
      <Card x={360} y={300} w={1200} size={64} t={L(9)} border={VIO}>
        <div style={{ textAlign: 'center' }}>
          Pick this way when the share is a friendly fraction
          <div style={{ marginTop: 26, opacity: ease(f, w(9, 'four fifths'), 8) }}>
            <Tex tex="\dfrac{8}{10} = \dfrac{4}{5}" size={84} color={VIO} />
          </div>
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ letter: string; val: string; t: number; strike: number; out?: number }> = ({ letter, val, t, strike, out }) => {
  const f = useCurrentFrame();
  return (
    <H t={t} out={out}>
      <div style={{ position: 'absolute', left: 1000, top: 150, background: RED, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
        {letter} · {val}
        <div style={{ position: 'absolute', left: -14, top: '50%', height: 9, borderRadius: 5, background: INK, width: `calc(${ease(f, strike, 10) * 100}% + ${28 * ease(f, strike, 10)}px)`, opacity: ease(f, strike, 3) }} />
      </div>
    </H>
  );
};
/** Violet part of a whole bar, to scale, with a dashed mark at `mark`. */
const ShareBar: React.FC<{ part: number; whole: number; mark: number; label: string; tm: number; tp: number }> = ({ part, whole, mark, label, tm, tp }) => {
  const f = useCurrentFrame();
  const x0 = 160;
  const W0 = 1600;
  const mx = x0 + (mark / whole) * W0;
  return (
    <g>
      <rect x={x0} y={620} width={W0} height={110} fill={PAINT.top} stroke="#7b8190" strokeWidth={4} />
      <rect x={x0} y={620} width={(part / whole) * W0 * ease(f, tp, 20)} height={110} fill={VIO} />
      <G t={tm}>
        <line x1={mx} y1={590} x2={mx} y2={760} stroke={INK} strokeWidth={7} strokeDasharray="14 9" />
        <Lbl p={[mx, 796]} text={label} size={52} />
      </G>
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, nth = 0) => wf(scene, i, ph, nth);
  const L = (i: number) => from(scene, i);
  const p10 = mkProj(10, 10, 10, 33, CX, CY);
  const lift = ease(f, w(5, 'top'), 24);
  const p7 = mkProj(7, 7, 7, 34, CX, 530);
  return (
    <>
      <Stage>
        <G t={L(0)} out={L(2)}>
          <ShareBar part={343} whole={729} mark={364.5} label="half" tp={w(0, 'three hundred')} tm={w(1, 'falls short')} />
        </G>
        <G t={L(2)} out={L(3)}>
          <IsoBox p={p10} d={[10, 10, 10]} grid sw={1.6} opacity={0.42} />
          <IsoBox p={p10} d={[8, 8, 8]} off={[1, 1, 1]} base={VIOL} stroke={VIO} grid sw={2} />
          <G t={w(2, 'eight')}>
            <Lbl p={p10(5, 9, 5)} text="8" color={VIO} size={84} />
          </G>
          <G t={w(2, 'whole cube')}>
            <Lbl p={[p10(5, 10, 0)[0] - 50, p10(5, 10, 0)[1] + 44]} text="10" size={64} />
          </G>
        </G>
        <G t={L(3)} out={L(5)}>
          <NetFace x={CX - 245} y={240} cols={7} rows={7} cell={70} fill={(i, j) => ({ c: i > 0 && i < 6 && j > 0 && j < 6 ? mix(PAINT.right, VIOL.right, ease(f, w(4, 'twenty five'), 14)) : PAINT.right })} />
          <G t={w(4, 'seven')}>
            <Lbl p={[CX, 780]} text="7 × 7 face" size={56} />
          </G>
        </G>
        <G t={L(5)} out={L(6)}>
          <g transform={`translate(0 ${58 * lift})`}>
            <IsoBox p={p7} d={[7, 7, 1]} grid sw={2} />
          </g>
          <IsoBox p={p7} d={[7, 7, 5]} off={[0, 0, 1]} base={{ ...PAINT, top: GREY.top }} grid sw={2} cell={(fc, i, j) => (fc === 'top' && i > 0 && i < 6 && j > 0 && j < 6 ? { c: VIOL.right } : fc === 'top' ? { c: PAINT.right } : undefined)} />
          <g transform={`translate(0 ${-150 * lift})`} opacity={1 - 0.35 * lift}>
            <IsoBox p={p7} d={[7, 7, 1]} off={[0, 0, 6]} grid sw={2} />
          </g>
        </G>
        <G t={L(6)}>
          <ShareBar part={64} whole={216} mark={72} label="one third" tp={w(6, 'sixty four')} tm={w(6, 'less than')} />
        </G>
      </Stage>
      <TrapChip letter="D" val="9" t={L(0)} strike={w(1, 'falls short')} out={L(2)} />
      <H t={L(0)} out={L(2)}>
        <div style={{ position: 'absolute', left: 160, top: 290 }}>
          <Eq size={72} color={VIO} parts={[['343', w(0, 'three hundred')], ['\\text{ of } 729', w(0, 'seven hundred')]]} />
          <Eq size={72} parts={[['\\text{: half?}', w(0, 'half')]]} />
        </div>
        <div style={{ position: 'absolute', left: 160, top: 420 }}>
          <Eq size={72} parts={[['700 \\div 2', w(1, 'half of seven hundred')], ['{} = 350', w(1, 'three hundred', 0)]]} />
        </div>
        <div style={{ position: 'absolute', left: 1000, top: 420 }}>
          <Eq size={72} color={RED} parts={[['343 < 350', w(1, 'three hundred', 1)]]} />
        </div>
      </H>
      <TrapChip letter="C" val="8" t={L(2)} strike={w(2, 'we want')} out={L(3)} />
      <Tag x={1000} y={320} t={w(2, 'hidden block')} out={L(3)} size={60} color={VIO}>
        hidden block edge: 8
      </Tag>
      <Tag x={1000} y={440} t={w(2, 'edge of the whole')} out={L(3)} size={60}>
        whole cube edge:
      </Tag>
      <H t={w(2, 'whole cube')} out={L(3)}>
        <Tx x={1000} y={560} tex="8 + 2 = 10" size={84} />
      </H>
      <TrapChip letter="B" val="7" t={L(3)} strike={w(5, 'cube')} out={L(6)} />
      <Tag x={1000} y={320} t={w(3, 'one flat face')} out={L(5)} size={60}>
        one flat face
      </Tag>
      <H t={L(4)} out={L(5)}>
        <div style={{ position: 'absolute', left: 1000, top: 440 }}>
          <Eq size={76} color={VIO} parts={[['25', w(4, 'twenty five')], ['\\text{ of } 49', w(4, 'forty nine')]]} />
        </div>
      </H>
      <Tag x={1000} y={580} t={w(4, 'just over half')} out={L(5)} size={60}>
        just over half
      </Tag>
      <Tag x={1000} y={320} t={w(5, 'top')} out={L(6)} size={60}>
        a cube also loses
        <br />
        its top and bottom
      </Tag>
      <Tag x={1000} y={520} t={w(5, 'its share')} out={L(6)} size={60} color={RED}>
        smaller share
      </Tag>
      <TrapChip letter="A" val="6" t={L(6)} strike={w(6, 'close')} />
      <H t={L(6)}>
        <div style={{ position: 'absolute', left: 160, top: 400 }}>
          <Eq size={76} color={VIO} parts={[['64', w(6, 'sixty four')], ['\\text{ of } 216', w(6, 'two hundred')]]} />
        </div>
      </H>
      <Tag x={1000} y={400} t={w(6, 'less than')} size={60} color={RED}>
        less than a third
      </Tag>
    </>
  );
};

// ---------- variant: no paint on the bottom ----------
const vp = mkProj(...D5, 50, CX, 430);
const VQ: React.FC<{ x: number; w: number; m?: number[]; t2?: number }> = ({ x, w, m = [-60, -60, -60], t2 = -20 }) => (
  <>
    <Card x={x} y={140} w={w} size={52} t={-20}>
      An n by n by n cube sits on a table. Everything <Mark on={m[0]}>but the bottom</Mark> gets paint.
    </Card>
    <Card x={x} y={410} w={w} size={52} t={t2}>
      It's cut into unit cubes. What is the <Mark on={m[1]}>smallest n</Mark> for which <Mark on={m[2]}>more than half</Mark> of them have no paint?
    </Card>
  </>
);
const OnTable: React.FC<{ tag: number }> = ({ tag }) => (
  <g>
    <TableSlab p={vp} n={GEN} />
    <IsoBox p={vp} d={D5} />
    <EdgeLabels p={vp} d={D5} texts={NNN} />
    <G t={tag}>
      <Line a={[CX, 768]} b={[CX, vp(5, 5, 0)[1] + 12]} color={RED} w={7} head />
      <Lbl p={[CX, 800]} text="bottom: no paint" size={52} color={RED} />
    </G>
  </g>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <OnTable tag={wf(scene, 0, 'bottom')} />
    </Stage>
    <VQ x={930} w={930} t2={from(scene, 1)} m={[wf(scene, 0, 'but the bottom'), wf(scene, 1, 'smallest n'), wf(scene, 1, 'more than half')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <g transform="translate(290 470) scale(0.68) translate(-390 -460)">
        <TableSlab p={vp} n={GEN} />
        <IsoBox p={vp} d={D5} />
        <EdgeLabels p={vp} d={D5} texts={NNN} size={76} />
      </g>
      <Lbl p={[290, 790]} text="bottom: no paint" size={50} color={RED} />
    </Stage>
    <VQ x={580} w={740} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, nth = 0) => wf(scene, i, ph, nth);
  const L = (i: number) => from(scene, i);
  const pp = ease(f, w(0, 'lose two'), 34);
  const rows: RowT[] = [
    { n: '7', tn: w(1, 'seven'), bare: [['5', w(1, 'five', 0)], [X + '5', w(1, 'five', 1)], [X + '6', w(1, 'six')], ['{} = 150', w(1, 'one hundred')]], whole: '343', tw: w(1, 'three hundred', 1), dbl: '300', td: w(1, 'three hundred', 0), ok: false, tm: w(1, 'less than') },
    { n: '8', tn: w(2, 'eight'), bare: [['6', w(2, 'six', 0)], [X + '6', w(2, 'six', 1)], [X + '7', w(2, 'seven')], ['{} = 252', w(2, 'two hundred')]], whole: '512', tw: w(2, 'five hundred', 1), dbl: '504', td: w(2, 'five hundred', 0), ok: false, tm: w(2, 'short') },
    { n: '9', tn: w(3, 'nine'), bare: [['7', w(3, 'seven', 1)], [X + '7', w(3, 'seven', 2)], [X + '8', w(3, 'eight')], ['{} = 392', w(3, 'three hundred')]], whole: '729', tw: w(4, 'seven hundred', 1), dbl: '784', td: w(4, 'seven hundred', 0), ok: true, tm: w(4, 'more than') },
  ];
  const outs = [L(2), rows[2].tn, 1e6];
  return (
    <>
      <Stage>
        <G t={-20} out={L(1)}>
          <TableSlab p={vp} n={GEN} />
          <PeelBox p={vp} n={GEN} pp={pp} floor />
          <G t={-20} out={w(0, 'lose two')}>
            <EdgeLabels p={vp} d={D5} texts={NNN} />
          </G>
          <G t={w(0, 'two')}>
            <EdgeLabels p={vp} d={[3, 3, 4]} off={[1, 1, 0]} texts={['n − 2', 'n − 2', '']} size={52} color={VIO} />
          </G>
          <G t={w(0, 'just one')}>
            <EdgeLabels p={vp} d={[3, 3, 4]} off={[1, 1, 0]} texts={['', '', 'n − 1']} size={52} color={VIO} />
          </G>
        </G>
        {[7, 8, 9].map((n, i) => (
          <RealCube key={n} n={n} u={34} cx={CX} cy={480} t0={rows[i].tn} tb={rows[i].bare[0][1]} out={outs[i]} floor />
        ))}
      </Stage>
      <Tag x={900} y={260} t={w(0, 'length')} out={L(1)} size={60}>
        length, width: lose <span style={{ color: RED, opacity: ease(f, w(0, 'two'), 8) }}>2</span>
      </Tag>
      <Tag x={900} y={400} t={w(0, 'only the top')} out={L(1)} size={60}>
        height: only the top comes off,
        <br />
        so it loses <span style={{ color: RED, opacity: ease(f, w(0, 'just one'), 8) }}>1</span>
      </Tag>
      <CompareTable rows={rows} t={L(1)} win={w(5, 'nine')} />
      <Tag x={756} y={600} t={w(3, 'below seven')} out={L(4)} size={52} color={AMB}>
        Below 7: paint takes an even bigger share
      </Tag>
      <Tag x={1190} y={660} t={w(5, 'n')} size={96} color={OK}>
        n =
      </Tag>
      <Confetti x={1530} y={710} start={lineEnd(scene, 5)} seed={7} />
      <H t={w(5, 'nine')}>
        <Answer x={1530} y={710} value="9" start={-60} chime={CHIME} />
      </H>
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
/** An n-cube sliced through the middle: the cut face shows the one-cube-thick paint layer around the bare inside. */
const CutOpen: React.FC<{ n: number; u: number; cx: number; cy: number }> = ({ n, u, cx, cy }) => {
  const d: Dims = [n, n / 2, n];
  return <IsoBox p={mkProj(...d, u, cx, cy)} d={d} grid sw={2} cell={(fc, i, j) => (fc === 'left' && i > 0 && i < n - 1 && j > 0 && j < n - 1 ? { c: VIOL.right } : undefined)} />;
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, nth = 0) => wf(scene, i, ph, nth);
  const L1 = from(scene, 1);
  return (
    <>
      <Stage>
        <G t={-20} out={L1}>
          <PeelBox p={gp} n={GEN} ghost={0.9 * ease(f, 4, 14)} pp={ease(f, w(0, 'peel'), 40)} />
        </G>
        <G t={L1}>
          <CutOpen n={4} u={36} cx={430} cy={540} />
          <Lbl p={[430, 790]} text="big share of paint" size={52} color="#138a62" />
        </G>
        <G t={w(1, 'bigger cube')}>
          <CutOpen n={10} u={36} cx={1280} cy={450} />
          <Lbl p={[1280, 800]} text="smaller share of paint" size={52} color="#138a62" />
        </G>
      </Stage>
      <Card x={960} y={320} w={860} size={64} t={w(0, 'peel')} out={L1} border={VIO}>
        1. Peel every painted side.
        <div style={{ marginTop: 20, opacity: ease(f, w(0, 'compare'), 10) }}>2. Compare what's left with the whole cube.</div>
      </Card>
      <SignOff start={wf(scene, 2, 'see you')} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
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

// YouTube thumbnail (`<slug>-thumb`): the smooth painted cube, every edge n, and a "?". No grid, no hidden block, no answer.
export const Thumb: React.FC = () => {
  const p = mkProj(...D5, 54, 290, 330);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['More Than', <span key="h" style={{ color: RED }}>Half?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <IsoBox p={p} d={D5} />
        <EdgeLabels p={p} d={D5} texts={NNN} size={64} />
        <g transform="translate(550 90)">
          <circle r={62} fill="#fff" stroke={VIO} strokeWidth={9} />
          <Lbl p={[0, 4]} text="?" color={VIO} size={96} stroke={false} />
        </g>
      </svg>
    </ThumbFrame>
  );
};
