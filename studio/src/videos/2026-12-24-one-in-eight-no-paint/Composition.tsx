import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-in-eight-no-paint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

// ---------- spoken-word cues (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `off` = frames later). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- isometric boxes: lattice point (a, b, h) -> pixels. +a runs right-down, +b left-down, +h up ----------
type Dims = [number, number, number];
type Face = 'top' | 'left' | 'right';
type Proj = (a: number, b: number, h: number) => Pt;
const C3 = 0.866;
const mkProj = (A: number, B: number, H: number, u: number, cx: number, cy: number): Proj => {
  const x0 = cx - ((A - B) / 2) * C3 * u;
  const y0 = cy - ((A + B) / 2 - H) * 0.5 * u;
  return (a, b, h) => [x0 + (a - b) * C3 * u, y0 + ((a + b) / 2 - h) * u];
};
const pts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
const PAINT = { top: '#cfe3ff', left: '#9bc2fb', right: '#6aa3f5' };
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
  shift?: Partial<Record<Face, Pt>>;
}> = ({ p, d, off = [0, 0, 0], base = PAINT, stroke = '#7b8190', grid = false, sw = 2.5, cell, opacity = 1, shift = {} }) => (
  <g opacity={opacity}>
    {FACES.map((fc) => {
      const [ni, nj] = faceSize(d, fc);
      const sh = shift[fc] ?? [0, 0];
      return (
        <g key={fc} transform={`translate(${sh[0]} ${sh[1]})`}>
          <polygon points={pts(cellPts(p, off, d, fc, 0, 0, ni, nj))} fill={base[fc]} stroke={stroke} strokeWidth={grid ? sw * 1.6 : sw * 1.4} strokeLinejoin="round" />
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
  const o = ease(f, t, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string }> = ({ x, y, tex, size = 64, color = INK }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; halo?: string }> = ({ p, text, color = INK, size = 48, anchor = 'middle', halo = C.bg }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={halo} strokeWidth={9} strokeLinejoin="round">
    {text}
  </text>
);
const Line: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string }> = ({ a, b, color = C.muted, w = 5, dash }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box' }}>{children}</div>
  </H>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 56, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15 }}>{children}</div>
  </H>
);
const CHOICES = [24, 48, 54, 64, 96];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; t?: number; pt?: number }> = ({ x, y, size = 48, start = () => 0, hi, t = 0, pt }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  const pl = pt === undefined ? 0 : pulse(f, pt, 40);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? hl : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: on > 0 ? `4px solid ${OK}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * pl})` }}>
            <span style={{ color: on > 0 ? INK : C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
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

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in when said. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 72, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={i ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

// ---------- the cube ----------
/** A painted cube of edge e; `ghost` makes it glassy round the hidden block (e - 2k wide); `pp` peels the shell off completely. */
const PeelBox: React.FC<{ p: Proj; e: number; k?: number; ghost?: number; pp?: number }> = ({ p, e, k = 1, ghost = 0, pp = 0 }) => {
  const n = e - 2 * k;
  const dist = 46;
  const vis = Math.max(ghost, pp);
  return (
    <g>
      <IsoBox p={p} d={[e, e, e]} opacity={(1 - 0.5 * ghost) * (1 - pp)} shift={{ top: [0, -dist * pp], left: [-dist * 0.8 * pp, dist * 0.5 * pp], right: [dist * 0.8 * pp, dist * 0.5 * pp] }} />
      {vis > 0 && <IsoBox p={p} d={[n, n, n]} off={[k, k, k]} base={VIOL} stroke={VIO} opacity={vis} />}
    </g>
  );
};
const QMark: React.FC<{ p: Pt; t: number }> = ({ p, t }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  if (s <= 0) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={40} fill={C.card} stroke={VIO} strokeWidth={6} />
      <Lbl p={[0, 3]} text="?" color={VIO} size={60} />
    </g>
  );
};
const CubeIcon: React.FC<{ x: number; y: number; u: number; paint: Face[]; ring?: number }> = ({ x, y, u, paint, ring = 0 }) => {
  const p = mkProj(1, 1, 1, u, x, y);
  const base = { top: paint.includes('top') ? PAINT.top : GREY.top, left: paint.includes('left') ? PAINT.left : GREY.left, right: paint.includes('right') ? PAINT.right : GREY.right };
  return (
    <g>
      {ring > 0 && <circle cx={x} cy={y} r={u * 1.2} fill="none" stroke={OK} strokeWidth={9} opacity={ring} />}
      <IsoBox p={p} d={[1, 1, 1]} base={base} sw={2.5} />
    </g>
  );
};
const MID = { c: C.primary, o: 0.9 };
const NetFace: React.FC<{ x: number; y: number; cols: number; rows: number; cell: number; fill?: (i: number, j: number) => CellFill; op?: number }> = ({ x, y, cols, rows, cell, fill, op = 1 }) => (
  <g opacity={op}>
    {rng(rows).flatMap((j) =>
      rng(cols).map((i) => {
        const cf = fill ? fill(i, j) : undefined;
        return <rect key={`${i}-${j}`} x={x + i * cell} y={y + j * cell} width={cell} height={cell} fill={cf ? cf.c : '#e9ecef'} fillOpacity={cf ? (cf.o ?? 1) : 1} stroke="#fff" strokeWidth={cell > 70 ? 4 : 3} />;
      }),
    )}
    <rect x={x} y={y} width={cols * cell} height={rows * cell} fill="none" stroke="#7b8190" strokeWidth={4} />
  </g>
);
/** Border cells fade (fade 0..1), the middle (m x m) keeps or gets colour. */
const trimFill = (n: number, fade: number, midCol: { c: string; o?: number } | undefined): ((i: number, j: number) => CellFill) => (i, j) => {
  const mid = i >= 1 && i <= n - 2 && j >= 1 && j <= n - 2;
  return mid ? midCol : { c: '#e9ecef', o: 1 - 0.85 * fade };
};

// ---------- shared layout ----------
const gp = mkProj(5, 5, 5, 62, 480, 480); // generic painted cube (no edge length)
const rp = mkProj(5, 5, 5, 44, 1400, 470); // the same cube, right column
const P4 = mkProj(4, 4, 4, 64, 450, 470); // 4 x 4 x 4 with grid
const QX = 60;
const QY = 140;
const QW = 1050;
const CY = 640; // choices row

const SEEN: [number, number, number] = [-30, -30, -30]; // key phrases already highlighted
const QCard: React.FC<{ marks?: [number, number, number] }> = ({ marks = [INF, INF, INF] }) => (
  <Card x={QX} y={QY} w={QW} size={48}>
    <span style={{ fontWeight: 600 }}>
    A cube is painted on <Mark on={marks[0]}>all six faces</Mark> and then cut into equal unit cubes. If one unit cube is picked at random, the probability that it has no paint is <Mark on={marks[1]}>1/8</Mark>. How many of the unit cubes have{' '}
    <Mark on={marks[2]}>exactly one painted face</Mark>?
    </span>
  </Card>
);

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = wf(scene, 0, 'cut');
  const one = wf(scene, 0, 'one chance');
  const kx = 215 + 530 * ease(f, cut, 45);
  const ko = ease(f, cut, 6) * (1 - ease(f, cut + 70, 15));
  return (
    <>
      <Stage>
        <IsoBox p={gp} d={[5, 5, 5]} />
        {ko > 0 && (
          <g opacity={ko}>
            <Line a={[kx, 150]} b={[kx, 810]} color={INK} w={8} dash="16 12" />
          </g>
        )}
      </Stage>
      <H t={one}>
        <div style={{ position: 'absolute', left: 1000, top: 400, background: VIO, color: '#fff', borderRadius: 999, padding: '16px 44px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>one chance: ?</div>
      </H>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const tag = wf(scene, 2, 'one over eight');
  return (
    <>
      <Stage>
        <IsoBox p={rp} d={[5, 5, 5]} />
        <G t={s(3, 0.1)}>
          <CubeIcon x={1740} y={330} u={64} paint={['top']} />
          <Lbl p={[1740, 440]} text="one face" size={48} color={VIO} />
        </G>
      </Stage>
      <QCard marks={[wf(scene, 1, 'all six faces'), tag, wf(scene, 3, 'exactly one painted face')]} />
      <ChoiceRow x={QX} y={CY} pt={s(4, 0.05)} />
      <Tag x={1210} y={725} t={tag} size={56} color={VIO}>
        no paint: 1/8
      </Tag>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const each = wf(scene, 1, 'each little');
  const bare = wf(scene, 1, 'no paint');
  const oneOut = wf(scene, 1, 'one out');
  const q = rp(5, 2.5, 0);
  return (
    <>
      <Stage>
        <G t={0} out={each}>
          <IsoBox p={rp} d={[5, 5, 5]} />
          <QMark p={[q[0] + 70, q[1] + 20]} t={wf(scene, 0, 'how big')} />
        </G>
        {rng(8).map((i) => {
          const x = 1235 + i * 86;
          const isBare = i === 4;
          return (
            <G key={i} t={each + 6 * i}>
              <CubeIcon x={x} y={430} u={36} paint={isBare ? [] : ['top', 'left', 'right']} ring={isBare ? ease(f, bare, 12) : 0} />
            </G>
          );
        })}
      </Stage>
      <QCard marks={SEEN} />
      <ChoiceRow x={QX} y={CY} />
      <Tag x={1230} y={560} t={oneOut} size={56} color={VIO}>
        1 in 8: no paint
      </Tag>
    </>
  );
};

const PauseCard: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <Stage>
      <IsoBox p={mkProj(5, 5, 5, 20, 1040, 690)} d={[5, 5, 5]} />
    </Stage>
    {variant ? <VCard fr={0} qs={0} /> : <QCard marks={SEEN} />}
    {!variant && <ChoiceRow x={QX} y={CY} />}
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} variant />;

// ---------- solution 1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const ghost = ease(f, wf(scene, 0, 'hidden'), 20);
  const pp = ease(f, wf(scene, 1, 'peel'), 40);
  const p3 = mkProj(3, 3, 3, 88, 480, 470);
  const p1 = mkProj(1, 1, 1, 90, 270, 470);
  const p2 = mkProj(2, 2, 2, 90, 640, 470);
  const hid3 = ease(f, wf(scene, 3, 'hidden'), 14);
  const hid4 = ease(f, wf(scene, 4, 'hidden inside'), 14);
  // line 7/8: one face of the 4 x 4 x 4
  const fade8 = ease(f, wf(scene, 8, 'trim'), 25);
  const mid7 = ease(f, wf(scene, 7, 'middle'), 14);
  const green8 = ease(f, wf(scene, 8, 'four cubes'), 14);
  const sixAt = wf(scene, 9, 'six sides');
  // each picture stays until the next one is spoken about
  const one2 = wf(scene, 2, 'one');
  const no6 = wf(scene, 6, 'no the peel');
  const ends = ease(f, wf(scene, 1, 'loses'), 25);
  const bars = [4, 5, 6];
  return (
    <>
      <Stage>
        <G t={0} out={one2 - 4}>
          <PeelBox p={gp} e={5} ghost={ghost} pp={pp} />
        </G>
        {/* one edge of that cube: the two end cubes go */}
        <G t={wf(scene, 1, 'every edge')} out={one2 - 4}>
          {rng(5).map((i) => {
            const end = i === 0 || i === 4;
            const x = 1030 + i * 90 + (i === 0 ? -24 : i === 4 ? 24 : 0) * ends;
            return (
              <g key={i}>
                <rect x={x} y={560} width={90} height={90} fill={end ? '#d8dce1' : '#d3c9ff'} stroke={end ? '#7b8190' : VIO} strokeWidth={4} />
                {end && <rect x={x} y={560} width={90} height={90} fill="none" stroke={RED} strokeWidth={9} opacity={ends} />}
              </g>
            );
          })}
          <Lbl p={[1540, 605]} text="one edge" color={C.muted} anchor="start" />
        </G>
        {/* 1 and 2 wide */}
        <G t={s(2, 0)} out={s(3, 0)}>
          <G t={wf(scene, 2, 'one')}>
            <IsoBox p={p1} d={[1, 1, 1]} grid />
            <Lbl p={[270, 700]} text="1" size={64} />
          </G>
          <G t={wf(scene, 2, 'two')}>
            <IsoBox p={p2} d={[2, 2, 2]} grid />
            <Lbl p={[640, 700]} text="2" size={64} />
          </G>
        </G>
        {/* 3 x 3 x 3 */}
        <G t={s(3, 0)} out={s(4, 0)}>
          <IsoBox p={p3} d={[3, 3, 3]} grid opacity={0.5} />
          {hid3 > 0 && (
            <g opacity={hid3}>
              <IsoBox p={p3} d={[1, 1, 1]} off={[1, 1, 1]} base={VIOL} stroke={VIO} sw={2} />
            </g>
          )}
        </G>
        {/* 4 x 4 x 4 with its hidden 2 x 2 x 2 */}
        <G t={s(4, 0)} out={no6 - 10}>
          <IsoBox p={P4} d={[4, 4, 4]} grid opacity={0.5} />
          {hid4 > 0 && (
            <g opacity={hid4}>
              <IsoBox p={P4} d={[2, 2, 2]} off={[1, 1, 1]} base={VIOL} stroke={VIO} grid sw={2} />
            </g>
          )}
        </G>
        {/* longer edges keep a bigger share */}
        <G t={no6} out={s(7, 0)}>
          {bars.map((n, r) => (
            <G key={n} t={no6 + 8 * r}>
              {rng(n).map((i) => (
                <rect key={i} x={120 + i * 90} y={250 + r * 140} width={90} height={90} fill={i === 0 || i === n - 1 ? '#d8dce1' : '#d3c9ff'} stroke={i === 0 || i === n - 1 ? '#7b8190' : VIO} strokeWidth={4} />
              ))}
            </G>
          ))}
        </G>
        {/* one face */}
        <G t={s(7, 0)} out={sixAt - 10}>
          <NetFace x={140} y={210} cols={4} rows={4} cell={120} fill={trimFill(4, fade8, green8 > 0 ? { c: C.primary, o: 0.9 * green8 } : mid7 > 0 ? { c: AMB, o: 0.7 * mid7 } : undefined)} />
        </G>
        {/* six sides of four */}
        {rng(6).map((k) => {
          const x = 150 + (k % 3) * 230;
          const y = 270 + Math.floor(k / 3) * 230;
          return (
            <G key={k} t={sixAt + 8 * k}>
              <NetFace x={x} y={y} cols={2} rows={2} cell={64} fill={() => MID} />
              <G t={wf(scene, 9, 'four cubes')}>
                <Lbl p={[x + 64, y + 170]} text="4" size={56} />
              </G>
            </G>
          );
        })}
      </Stage>
      {/* line 1 */}
      <Tag x={1000} y={300} t={wf(scene, 1, 'loses')} out={one2 - 4} size={60}>
        1 off each end
      </Tag>
      <Tag x={1000} y={400} t={wf(scene, 1, 'two shorter')} out={one2 - 4} size={64}>
        <span style={{ color: RED }}>2</span> shorter
      </Tag>
      {/* line 2 */}
      <Tag x={1000} y={330} t={wf(scene, 2, 'nothing')} out={s(3, 0)} size={64} color={RED}>
        nothing inside
      </Tag>
      <Tag x={1000} y={460} t={wf(scene, 2, 'three')} out={s(3, 0)} size={64}>
        start with 3
      </Tag>
      {/* line 3 */}
      <EqSplit x={1000} y={220} end={s(4, 0)} parts={[[T`3 \times 3 \times 3`, wf(scene, 3, 'three by three by three')], [T`= 27`, wf(scene, 3, 'twenty seven')]]} />
      <Tag x={1000} y={340} t={wf(scene, 3, 'just one')} out={s(4, 0)} size={64} color={VIO}>
        1 hidden
      </Tag>
      <EqSplit x={1000} y={460} end={s(4, 0)} parts={[[T`\dfrac{1}{27}`, wf(scene, 3, 'one over twenty seven')]]} size={84} />
      <Tag x={1300} y={490} t={wf(scene, 3, 'is too small')} out={s(4, 0)} size={64} color={RED}>
        too small
      </Tag>
      {/* lines 4-5 */}
      <EqSplit x={1000} y={200} end={no6} parts={[[T`4 \times 4 \times 4`, wf(scene, 4, 'four by four by four')], [T`= 64`, wf(scene, 4, 'sixty four')]]} />
      <EqSplit x={1000} y={310} end={no6} parts={[[T`2 \times 2 \times 2`, wf(scene, 4, 'two by two by two')], [T`= 8`, wf(scene, 4, 'which is eight', 2)]]} color={VIO} />
      <EqSplit x={1000} y={465} end={no6} parts={[[T`\dfrac{8}{64}`, wf(scene, 5, 'eight out of sixty four')], [T`= \dfrac{1}{8}`, wf(scene, 5, 'one over eight')]]} size={84} />
      <Tag x={1000} y={725} t={wf(scene, 5, 'our cube')} out={no6 - 10} size={64} color={OK}>
        our cube!
      </Tag>
      {/* line 6 */}
      <Tag x={1000} y={300} t={wf(scene, 6, 'takes two')} out={s(7, 0)} size={64}>
        the peel takes 2
      </Tag>
      <Tag x={1000} y={420} t={wf(scene, 6, 'longer edge')} out={s(7, 0)} size={64} color={VIO}>
        longer edge,
        <br />
        bigger share
      </Tag>
      {/* line 7-8 */}
      <Tag x={1000} y={300} t={wf(scene, 7, 'middle of')} out={s(8, 0)} size={64} color={AMB}>
        middle of a side
      </Tag>
      <EqSplit x={1000} y={250} end={sixAt} parts={[[T`4 \times 4`, wf(scene, 8, 'four by four')]]} />
      <EqSplit x={1000} y={370} end={sixAt} parts={[[T`2 \times 2`, wf(scene, 8, 'two by two')], [T`= 4`, wf(scene, 8, 'four cubes')]]} lastColor={OK} />
      {/* lines 9-10 */}
      <EqSplit x={1000} y={250} end={s(10, 0)} parts={[['6', sixAt], [T`\times 4`, wf(scene, 9, 'four cubes')], [T`= {?}`, wf(scene, 9, 'we get')]]} size={80} />
      <EqSplit x={1000} y={250} parts={[[T`6 \times 4 ={}`, s(10, 0)], ['24', wf(scene, 10, 'twenty four')]]} size={80} lastColor={OK} />
      <ChoiceRow x={1000} y={470} hi={0} t={wf(scene, 10, 'choice a')} start={() => wf(scene, 10, 'twenty four')} />
      <Chime at={lineEnd(scene, 10)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const p4 = mkProj(4, 4, 4, 70, 480, 470);
  const halfs = sq(scene, 1, 'half half half');
  const barAt = [wf(scene, 2, 'in length'), wf(scene, 2, 'in width'), wf(scene, 2, 'in height')];
  const names = ['length', 'width', 'height'];
  const BX = 1170;
  const bw = 150;
  const two = wf(scene, 3, 'shorter');
  const swap = two - 10; // the three half bars stay until here
  const six = wf(scene, 4, 'six sides');
  const half = wf(scene, 3, 'other half');
  const four = wf(scene, 3, 'is four', 1);
  const grey = ease(f, two, 12);
  return (
    <>
      <Stage>
        <PeelBox p={p4} e={4} k={1} ghost={ease(f, 0, 14)} />
        {names.map((n, r) => (
          <G key={n} t={barAt[r]} out={swap}>
            <rect x={BX} y={400 + r * 110} width={600} height={80} fill="#e9ecef" stroke="#7b8190" strokeWidth={4} />
            <rect x={BX} y={400 + r * 110} width={300} height={80} fill={VIO} />
            <Lbl p={[BX + 150, 440 + r * 110]} text="half" size={48} color="#fff" halo={VIO} />
          </G>
        ))}
        <G t={swap + 6} out={six - 10}>
          {rng(4).map((i) => (
            <rect key={i} x={BX + i * bw} y={520} width={bw} height={100} fill={i < 2 ? '#d3c9ff' : '#d8dce1'} stroke={i < 2 ? VIO : '#7b8190'} strokeWidth={5} />
          ))}
          {grey > 0 && <rect x={BX + 2 * bw} y={520} width={2 * bw} height={100} fill="none" stroke={RED} strokeWidth={9} opacity={grey} />}
          <G t={half}>
            <Lbl p={[BX + bw, 670]} text="2" size={64} color={VIO} />
          </G>
          <G t={two}>
            <Lbl p={[BX + 3 * bw, 670]} text="2" size={64} color={RED} />
          </G>
          <G t={four}>
            <Line a={[BX, 470]} b={[BX + 4 * bw, 470]} color={INK} w={7} />
            <Lbl p={[BX + 2 * bw, 425]} text="4" size={64} />
          </G>
        </G>
      </Stage>
      <Tag x={1000} y={180} t={wf(scene, 0, 'hidden block')} out={s(1, 0)} size={60} color={VIO}>
        hidden block: a cube too
      </Tag>
      <EqSplit
        x={1000}
        y={160}
        end={six}
        parts={[[T`\dfrac{1}{8}`, wf(scene, 1, 'one over eight')], [T`= \dfrac{1}{2}`, halfs[0]], [T`\times \dfrac{1}{2}`, halfs[1]], [T`\times \dfrac{1}{2}`, halfs[2]]]}
        size={80}
      />
      {names.map((n, r) => (
        <Tag key={n} x={930} y={412 + r * 110} t={barAt[r]} out={swap} size={48} color={C.muted}>
          {n}
        </Tag>
      ))}
      <EqSplit x={1000} y={300} parts={[['6', six], [T`\times 4`, wf(scene, 4, 'four cubes')], [T`= 24`, wf(scene, 4, 'twenty four')]]} size={80} lastColor={OK} />
      <Chime at={lineEnd(scene, 4)} />
      <Card x={930} y={520} w={900} size={52} t={wf(scene, 5, 'when the chance')} border={VIO}>
        Pick it when the chance is the same fraction, multiplied <span style={{ opacity: ease(f, wf(scene, 5, 'three times'), 8) }}>3 times</span>
      </Card>
    </>
  );
};

// ---------- traps ----------
type Cls = 'mid' | 'edge' | 'corner';
const clsOf = (i: number, j: number, n = 4): Cls => {
  const bi = i === 0 || i === n - 1;
  const bj = j === 0 || j === n - 1;
  return bi && bj ? 'corner' : bi || bj ? 'edge' : 'mid';
};
const TChip: React.FC<{ letter: string; val: string; t: number; strikeAt: number; out: number }> = ({ letter, val, t, strikeAt, out }) => (
  <>
    <H t={t} out={out}>
      <div style={{ position: 'absolute', left: 930, top: 170, background: RED, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
        {letter} · {val}
      </div>
    </H>
    <H t={t} out={out}>
      <Strike x={930} y={208} w={194} t={strikeAt} />
    </H>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const eAt = wf(scene, 3, 'ninety six'); // C stays until E's number, E until B's
  const bAt = wf(scene, 5, 'forty eight');
  const six = sq(scene, 1, 'six times nine');
  const four2 = sq(scene, 2, 'four minus two is two');
  const e6 = [wf(scene, 3, 'six sides'), 0, 0, wf(scene, 3, 'sixteen')];
  const t12 = sq(scene, 6, 'twelve two twenty four');
  const edgeE = ease(f, wf(scene, 4, 'two face'), 10);
  const corE = ease(f, wf(scene, 4, 'corner'), 10);
  const edgeB = ease(f, wf(scene, 5, 'two face'), 10);
  const cellE = (_: Face, i: number, j: number): CellFill => {
    const c = clsOf(i, j);
    if (c === 'mid') return undefined;
    if (c === 'edge') return edgeE > 0 ? { c: AMB, o: 0.8 * edgeE } : undefined;
    return corE > 0 ? { c: '#c76f00', o: 0.9 * corE } : undefined;
  };
  const cellB = (_: Face, i: number, j: number): CellFill => {
    const c = clsOf(i, j);
    return c === 'edge' ? { c: AMB, o: 0.8 * edgeB } : undefined;
  };
  const patch = ease(f, wf(scene, 1, 'three by three'), 12) * (1 - ease(f, wf(scene, 2, 'border'), 12));
  const trim = ease(f, wf(scene, 2, 'border'), 20);
  const midOn = ease(f, wf(scene, 2, 'four minus two'), 12);
  return (
    <>
      <Stage>
        <G t={0} out={s(1, 0)}>
          <IsoBox p={P4} d={[4, 4, 4]} grid />
        </G>
        <G t={s(1, 0)} out={eAt - 10}>
          <NetFace x={150} y={230} cols={4} rows={4} cell={110} fill={(i, j) => (patch > 0 && i < 3 && j < 3 ? { c: RED, o: 0.7 * patch } : trim > 0 ? trimFill(4, trim, midOn > 0 ? { c: C.primary, o: 0.9 * midOn } : undefined)(i, j) : undefined)} />
        </G>
        <G t={eAt} out={bAt - 10}>
          <IsoBox p={P4} d={[4, 4, 4]} grid cell={cellE} />
        </G>
        <G t={bAt}>
          <IsoBox p={P4} d={[4, 4, 4]} grid cell={cellB} />
        </G>
      </Stage>
      {/* D */}
      <TChip letter="D" val="64" t={wf(scene, 0, 'sixty four')} strikeAt={wf(scene, 0, 'we only')} out={s(1, 0)} />
      <Tag x={930} y={300} t={wf(scene, 0, 'every little cube')} out={s(1, 0)} size={64}>
        every cube
      </Tag>
      {/* C */}
      <TChip letter="C" val="54" t={wf(scene, 1, 'fifty four')} strikeAt={wf(scene, 2, 'four minus two')} out={eAt - 10} />
      <EqSplit x={930} y={300} end={eAt} parts={[['6', six[0]], [T`\times 9`, six[2]], [T`= 54`, six[2] + 10]]} />
      <EqSplit x={930} y={430} end={eAt} parts={[['4', four2[0]], [T`- 2`, four2[2]], [T`= 2`, four2[4]]]} />
      <Tag x={1400} y={440} t={wf(scene, 2, 'not three')} out={eAt - 10} size={60} color={RED}>
        not 3
      </Tag>
      {/* E */}
      <TChip letter="E" val="96" t={eAt} strikeAt={wf(scene, 4, 'twice')} out={bAt - 10} />
      <EqSplit x={930} y={300} end={bAt} parts={[['6', e6[0]], [T`\times 16`, e6[3]], [T`= 96`, e6[3] + 12]]} />
      <Tag x={930} y={460} t={wf(scene, 4, 'twice')} out={bAt - 10} size={56} color={AMB}>
        two-face cube: ×2
      </Tag>
      <Tag x={930} y={550} t={wf(scene, 4, 'three times')} out={bAt - 10} size={56} color="#b36b00">
        corner cube: ×3
      </Tag>
      {/* B */}
      <TChip letter="B" val="48" t={bAt} strikeAt={wf(scene, 6, 'they')} out={INF} />
      <EqSplit x={930} y={300} parts={[['12', t12[0]], [T`\times 2`, t12[1]], [T`= 24`, t12[3]]]} color={AMB} />
      <EqSplit x={930} y={430} parts={[[T`\textcolor{#21c45d}{24} + \textcolor{#f59f0a}{24} = 48`, wf(scene, 6, 'extra')]]} />
      <Tag x={930} y={560} t={wf(scene, 6, 'they')} size={56} color={RED}>
        the extra 24 don't belong
      </Tag>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ fr: number; qs: number }> = ({ fr, qs }) => {
  const f = useCurrentFrame();
  return (
    <Card x={QX} y={QY} w={QW} size={48}>
      Another painted cube is cut up. The chance of no paint is <span style={{ opacity: ease(f, fr, 8) }}>64/125.</span>{' '}
      <span style={{ opacity: ease(f, qs, 8) }}>How many of its unit cubes have exactly one painted face?</span>
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <IsoBox p={rp} d={[5, 5, 5]} />
        <G t={s(1, 0.1)}>
          <CubeIcon x={1740} y={330} u={64} paint={['top']} />
          <Lbl p={[1740, 440]} text="how many?" size={48} color={VIO} />
        </G>
      </Stage>
      <VCard fr={wf(scene, 0, 'sixty four over')} qs={s(1, 0)} />
    </>
  );
};

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const hides = wf(scene, 0, 'hides');
  const hid = ease(f, hides, 14);
  const lens = sq(scene, 1, 'sixty four over one hundred twenty five is four fifths times four fifths times four fifths');
  const fifths = [lens[8], lens[11], lens[14]];
  const share = lens[0]; // the 5-wide cube stays until here
  const tenBy = wf(scene, 3, 'ten by ten'); // the edge bar stays until here
  const done = lineEnd(scene, 5);
  const BX = 1000;
  const bw = 120;
  const fade = ease(f, wf(scene, 3, 'side'), 25);
  const green = ease(f, wf(scene, 3, 'sixty four'), 14);
  const four = wf(scene, 2, 'four fifths');
  const miss = ease(f, wf(scene, 2, 'missing fifth'), 12);
  const two = wf(scene, 2, 'two cubes');
  const ten = wf(scene, 2, 'is ten', 1);
  const six = sq(scene, 4, 'six sixty four make');
  const g = wf(scene, 5, 'three hundred', 0, 4);
  return (
    <>
      <Stage>
        <G t={0} out={share - 10}>
          <IsoBox p={gp} d={[5, 5, 5]} grid opacity={0.5} />
          {hid > 0 && (
            <g opacity={hid}>
              <IsoBox p={gp} d={[3, 3, 3]} off={[1, 1, 1]} base={VIOL} stroke={VIO} grid sw={2} />
            </g>
          )}
        </G>
        <G t={share} out={tenBy - 10}>
          <PeelBox p={gp} e={5} k={0.5} ghost={ease(f, share + 6, 14)} />
        </G>
        <G t={s(2, 0)} out={tenBy - 10}>
          {rng(5).map((i) => (
            <rect key={i} x={BX + i * bw} y={500} width={bw} height={80} fill={i < 4 ? '#d3c9ff' : '#d8dce1'} stroke={i < 4 ? VIO : '#7b8190'} strokeWidth={5} />
          ))}
          {/* each fifth is two cubes */}
          {rng(5).map((i) => (
            <G key={i} t={i === 4 ? two : ten}>
              <Line a={[BX + (i + 0.5) * bw, 506]} b={[BX + (i + 0.5) * bw, 574]} color={i < 4 ? VIO : '#7b8190'} w={4} />
            </G>
          ))}
          {miss > 0 && <rect x={BX + 4 * bw} y={500} width={bw} height={80} fill="none" stroke={RED} strokeWidth={9} opacity={miss} />}
          <G t={four}>
            <Lbl p={[BX + 2 * bw, 450]} text="4/5" size={64} color={VIO} />
          </G>
          <G t={two}>
            <Lbl p={[BX + 4.5 * bw, 628]} text="2" size={64} color={RED} />
          </G>
          <G t={ten}>
            <Line a={[BX, 685]} b={[BX + 5 * bw, 685]} color={INK} w={7} />
            <Lbl p={[BX + 2.5 * bw, 738]} text="10" size={64} />
          </G>
        </G>
        <G t={tenBy}>
          <NetFace x={240} y={190} cols={10} rows={10} cell={50} fill={trimFill(10, fade, green > 0 ? { c: C.primary, o: 0.9 * green } : undefined)} />
        </G>
      </Stage>
      {/* line 0 */}
      <H t={wf(scene, 0, 'one hundred twenty five')} out={share - 10}>
        <Tx x={1000} y={200} tex="125" size={110} color={INK} />
      </H>
      <H out={share - 10}>
        <Strike x={990} y={276} w={190} t={wf(scene, 0, 'that one')} />
      </H>
      <Tag x={1000} y={380} t={wf(scene, 0, 'five wide')} out={share - 10} size={64}>
        5 wide
      </Tag>
      <EqSplit x={1000} y={500} end={share} parts={[[T`\text{hides only}\ `, hides], ['27', wf(scene, 0, 'twenty seven')]]} size={72} lastColor={VIO} />
      {/* line 1-2 */}
      <EqSplit
        x={930}
        y={180}
        end={tenBy}
        parts={[
          [T`\dfrac{64}{125}`, lens[0]],
          [T`= \dfrac{4}{5}`, fifths[0]],
          [T`\times \dfrac{4}{5}`, fifths[1]],
          [T`\times \dfrac{4}{5}`, fifths[2]],
        ]}
        size={72}
      />
      {/* line 3-4 */}
      <EqSplit x={1000} y={230} end={INF} parts={[[T`10 \times 10`, tenBy]]} />
      <EqSplit x={1000} y={350} end={INF} parts={[[T`8 \times 8`, wf(scene, 3, 'eight by eight')], [T`= 64`, wf(scene, 3, 'sixty four')]]} color={VIO} lastColor={OK} />
      <EqSplit x={1000} y={490} end={s(5, 0)} parts={[['6', six[0]], [T`\times 64`, six[1]], [T`= {?}`, six[3]]]} size={80} />
      <EqSplit x={1000} y={490} parts={[[T`6 \times 64 ={}`, s(5, 0)], ['384', g]]} size={80} lastColor={OK} />
      <Confetti x={1700} y={400} start={done} seed={7} />
      <Answer x={1700} y={400} value="384" start={done} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <G t={0} out={s(1, 0)}>
          <PeelBox p={mkProj(4, 4, 4, 76, 480, 480)} e={4} k={1} ghost={ease(f, wf(scene, 0, 'hidden'), 14)} />
        </G>
        <G t={s(1, 0)}>
          <NetFace x={220} y={220} cols={4} rows={4} cell={130} fill={trimFill(4, ease(f, wf(scene, 1, 'trim'), 25), { c: C.primary, o: 0.9 })} />
        </G>
      </Stage>
      <Card x={930} y={300} w={900} size={56} t={wf(scene, 0, 'chance of no paint')} out={s(1, 0)} border={VIO}>
        chance of no paint =
        <br />
        the hidden share
      </Card>
      <Card x={930} y={300} w={900} size={56} t={s(1, 0.1)} border={OK}>
        find the edge,
        <br />
        then trim each side
      </Card>
      <SignOff start={wf(scene, 2, 'bye for now', 0, -6)} text="Bye for now!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a plain painted cube and a tag. No grid, no answer.
export const Thumb: React.FC = () => {
  const p = mkProj(5, 5, 5, 48, 320, 270);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How big', <span key="c" style={{ color: VIO }}>is it?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <IsoBox p={p} d={[5, 5, 5]} />
        <rect x={70} y={520} width={500} height={90} rx={45} fill={VIO} />
        <text x={320} y={566} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">
          1 in 8: no paint
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
