import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import {
  BIG2, BIG3, CELLS, CubeAt, FigE, GAP, Halves, ID, Mover, ob, PIECES3, Piece, piece3Pts, SH_AMB, SH_BLU, SH_WAM, SH_WAT, shift, T, TEAL, BoxOutline,
} from './figs';
import { AMB, Arc, BLU, Chime, Counter, Cross, Eq, F, Lbl, Mk, Pg, Say, Seg, Tag, TokRow, VIO, cl, pulse, tK, view, win, Ticks, type Tok } from './parts';

export const PINK = '#e056a8';

/** Tex centred on a pixel point (HTML over the stage). */
export const TexAt: React.FC<{ p: Pt; tex: string; size?: number; start: number; out?: number; color?: string }> = ({ p, tex, size = 52, start, out, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0] - 300, width: 600, top: p[1] - size * 0.8, textAlign: 'center', opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Little pill with a red border (rules that must be exact). */
export const RedPill: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, out, size = 46, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `6px solid ${C.red}`, color: C.red, borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: op }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------
// A water tank made of n×n×n unit cells; `fills[i]` = how full cell i is (0..1), in CELLS(n) order.
// ---------------------------------------------------------------------------------------------
export const Tank: React.FC<{ m: (p: Pt) => Pt; n: number; sh: [string, string, string]; edge: string; fills: number[]; o?: number }> = ({ m, n, sh, edge, fills, o = 1 }) => (
  <g opacity={o}>
    {CELLS(n).map(([x, y, z], i) => (
      <CubeAt key={i} m={m} x={x} y={y} z={z} sh={sh} o={fills[i] ?? 0} dy={(1 - (fills[i] ?? 0)) * 70} edge="rgba(51,51,51,0.35)" w={2} />
    ))}
    <BoxOutline m={m} n={[n, n, n]} color={edge} grid={n > 1} w={7} />
  </g>
);

// =====================================================================================
// Intro: the water in two cubes
// =====================================================================================
const IU = 170;
const IS = view(240, 720, IU);
const IB = view(720, 720, IU);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const small = F(f, at(scene, 0, 0.14), 14);
  const sc = CELLS(2).map((_, i) => F(f, at(scene, 0, 0.34 + i * 0.05), 10));
  const n = sc.filter((v) => v > 0.5).length;
  const tOut = at(scene, 1, 0.0);
  const ttl = F(f, tOut + 4, 14);
  const tanks = 1 - F(f, tOut, 10);
  const struck = F(f, at(scene, 0, 0.8), 10);
  const eight = pop(f, at(scene, 0, 0.9));
  return (
    <>
      <div style={{ opacity: tanks }}>
        <Stage>
          <Tank m={IS} n={1} sh={SH_WAM} edge={AMB} fills={[small]} />
          <Tank m={IB} n={2} sh={SH_WAT} edge={BLU} fills={sc} />
        </Stage>
        <Say x={1360} y={190} start={at(scene, 0, 0.8)} size={56} weight={900} w={500}>
          <span style={{ color: C.red }}>Not two.</span>
        </Say>
        <div style={{ position: 'absolute', left: 1360, top: 280, opacity: F(f, at(scene, 0, 0.78), 8) }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <Tex tex="\times 2" size={130} color={C.red} />
            <div style={{ position: 'absolute', left: -8, top: '52%', height: 12, width: `${(struck * 100).toFixed(1)}%`, background: C.red, borderRadius: 6 }} />
          </div>
        </div>
        {eight > 0 && (
          <div style={{ position: 'absolute', left: 1360, top: 440, transform: `scale(${eight})`, transformOrigin: 'left center', opacity: Math.min(1, eight * 2) }}>
            <Tex tex="\times 8" size={170} color={C.green} />
          </div>
        )}
        <Counter x={1360} y={680} n={Math.max(1, n)} start={at(scene, 0, 0.32)} out={at(scene, 0, 0.8)} />
      </div>
      {ttl > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 190, textAlign: 'center', opacity: ttl, transform: `translateY(${(1 - ttl) * 24}px)` }}>
          <div style={{ fontSize: 110, fontWeight: 900 }}>Area &amp; Volume Scaling</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, marginTop: 36 }}>
            <Tex tex={`\\text{lengths} \\times ${tK()}`} size={64} />
            <Tex tex={`\\text{areas} \\times ${tK()}^2`} size={64} />
            <Tex tex={`\\text{volumes} \\times ${tK()}^3`} size={64} />
          </div>
        </div>
      )}
    </>
  );
};

// =====================================================================================
// Names: scaled copy, scale factor k
// =====================================================================================
const NL = view(130, 700, 75);
const NB = view(560, 700, 75);

export const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = F(f, 6, 26);
  const g = F(f, at(scene, 0, 0.3), 40);
  const tags = F(f, at(scene, 0, 0.8), 10);
  const two = f >= at(scene, 1, 0.55);
  const lab = (p: Pt, d: Pt): Pt => NB([p[0] * g + d[0], p[1] * g + d[1]]);
  void lab;
  const kt = two ? '×2' : '×k';
  return (
    <>
      <Stage>
        <Poly pts={T.map(NL)} color={AMB} fill={AMB} fillOpacity={0.25} progress={draw} />
        {g > 0 && <Pg p={BIG2} m={(p) => NB([p[0] * g, p[1] * g])} fill={BLU} fo={0.1} stroke={BLU} w={8} />}
        <Lbl p={NB([4, -0.8])} text={kt} color={VIO} o={tags} />
        <Lbl p={NB([6.3, 3.1])} text={kt} color={VIO} o={tags} />
        <Lbl p={NB([-0.1, 3.5])} text={kt} color={VIO} o={tags} />
      </Stage>
      <Say x={1330} y={300} start={at(scene, 1, 0.05)} size={60} weight={900} w={540}>scale factor</Say>
      <Tag x={1330} y={400} start={at(scene, 1, 0.5)} color={VIO} size={84}>k = 2</Tag>
    </>
  );
};

// =====================================================================================
// Formula: three rows
// =====================================================================================
const FL = view(1050, 640, 42);
const FB2 = view(1260, 640, 42);

export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = pulse(f, at(scene, 0, 0.36), at(scene, 0, 0.66));
  const rows = [
    [`\\text{lengths} \\times ${tK()}`, 0.04],
    [`\\text{areas} \\times ${tK()}^2`, 0.36],
    [`\\text{volumes} \\times ${tK()}^3`, 0.68],
  ] as const;
  const cm = view(720, 540, 60);
  return (
    <>
      <Stage>
        <Piece p={T} m={FL} fo={0.25} />
        <Pg p={BIG2} m={FB2} fill={BLU} fo={0.1 + 0.25 * glow} stroke={BLU} w={7} />
        <g opacity={F(f, at(scene, 0, 0.68), 10)}>
          <CubeAt m={cm} x={0} y={0} z={0} sh={SH_AMB} edge={C.ink} w={3} />
        </g>
        <Lbl p={FB2([4, -1.1])} text="×k" color={VIO} o={F(f, at(scene, 0, 0.04), 10)} size={48} />
      </Stage>
      {rows.map(([t, p], i) => (
        <Eq key={i} x={90} y={170 + i * 150} start={at(scene, 0, p)} tex={t} size={80} />
      ))}
      <RedPill x={90} y={700} start={at(scene, 1, 0.1)} size={48}>EVERY length × the same k → similar shapes</RedPill>
    </>
  );
};

// =====================================================================================
// Check: square of side 3 → 6
// =====================================================================================
const CS = view(170, 690, 60);
const CB = view(520, 690, 60);

const Grid: React.FC<{ m: (p: Pt) => Pt; n: number; color: string; blocks?: boolean; o?: number }> = ({ m, n, color, blocks, o = 1 }) => (
  <g opacity={o} stroke={color} strokeWidth={2.5}>
    {Array.from({ length: n - 1 }, (_, i) => {
      const t = i + 1;
      return (
        <g key={i} strokeWidth={blocks && t % 3 === 0 ? 0 : 2.5}>
          <line x1={m([t, 0])[0]} y1={m([t, 0])[1]} x2={m([t, n])[0]} y2={m([t, n])[1]} />
          <line x1={m([0, t])[0]} y1={m([0, t])[1]} x2={m([n, t])[0]} y2={m([n, t])[1]} />
        </g>
      );
    })}
  </g>
);

export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = (n: number): Pt[] => [[0, 0], [n, 0], [n, n], [0, n]];
  const small = F(f, 6, 20);
  const big = F(f, at(scene, 1, 0.05), 24);
  const blk = [0, 1, 2, 3].map((i) => pulse(f, at(scene, 2, 0.04 + i * 0.1), at(scene, 2, 0.12 + i * 0.1)));
  const blkPts = (i: number): Pt[] => {
    const x = (i % 2) * 3;
    const y = Math.floor(i / 2) * 3;
    return [[x, y], [x + 3, y], [x + 3, y + 3], [x, y + 3]];
  };
  return (
    <>
      <Stage>
        <Pg p={sq(3)} m={CS} fill={AMB} fo={0.25} stroke={AMB} w={8} o={small} />
        <Grid m={CS} n={3} color={AMB} o={small} />
        <g opacity={big}>
          <Pg p={sq(6)} m={CB} fill={BLU} fo={0.12} stroke={BLU} w={8} />
          <Grid m={CB} n={6} color={BLU} />
          {/* thicker lines between the four 3×3 blocks */}
          <g stroke={BLU} strokeWidth={9}>
            <line x1={CB([3, 0])[0]} y1={CB([3, 0])[1]} x2={CB([3, 6])[0]} y2={CB([3, 6])[1]} />
            <line x1={CB([0, 3])[0]} y1={CB([0, 3])[1]} x2={CB([6, 3])[0]} y2={CB([6, 3])[1]} />
          </g>
        </g>
        {blk.map((b, i) => <Pg key={i} p={blkPts(i)} m={CB} fill={VIO} fo={0.4 * b} stroke="none" o={b} />)}
        <Lbl p={CS([1.5, -0.6])} text="3" o={F(f, 14, 8)} />
        <Lbl p={CS([1.5, 3.7])} text="area 9" o={F(f, at(scene, 0, 0.55), 10)} />
        <Lbl p={CB([3, -0.6])} text="6" o={F(f, at(scene, 1, 0.45), 8)} />
        <Lbl p={CB([3, 6.7])} text="area 36" o={F(f, at(scene, 1, 0.75), 10)} />
      </Stage>
      <Eq x={1060} y={320} start={at(scene, 2, 0.28)} tex="36 = 4 \times 9" size={84} />
      <Eq x={1060} y={450} start={at(scene, 2, 0.62)} tex={`4 = ${tK('2')}^2`} size={84} />
      <Mk x={1440} y={478} ok start={at(scene, 2, 0.85)} />
    </>
  );
};

// =====================================================================================
// Proof 1: ×2 triangle from four copies
// =====================================================================================
const PL = view(110, 650, 75);
const PBm = view(520, 650, 75);
const SIDES: { gap: [Pt, Pt]; t: [Pt, Pt]; n: number; nb: number }[] = [
  { gap: [[4, 0], [1, 3]], t: [[4, 0], [1, 3]], n: 2, nb: 0 }, // borders P1
  { gap: [[4, 0], [5, 3]], t: [[0, 0], [1, 3]], n: 3, nb: 1 }, // borders P2
  { gap: [[1, 3], [5, 3]], t: [[0, 0], [4, 0]], n: 1, nb: 2 }, // borders P3
];
const V3: Pt[] = [[0, 0], [4, 0], [1, 3]];

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = F(f, at(scene, 1, 0.48), 30);
  const t0 = at(scene, 2, 0.04);
  const mv = V3.map((_, i) => F(f, t0 + i * 38, 32));
  const landed = mv.filter((v) => v >= 0.999).length;
  const ticks2 = F(f, at(scene, 2, 0.5), 10);
  const gapIn = F(f, at(scene, 3, 0.0), 14);
  const flash = SIDES.map((_, i) => pulse(f, at(scene, 3, 0.1 + i * 0.25), at(scene, 3, 0.32 + i * 0.25)));
  const shown = SIDES.map((_, i) => F(f, at(scene, 3, 0.1 + i * 0.25), 8));
  const q = PBm([10.4, 1.2]);
  const c4 = at(scene, 4, 0.0);
  const rot = F(f, c4 + 12, 30);
  const mv4 = F(f, c4 + 48, 38);
  const copyO = F(f, c4, 8);
  const done4 = mv4 >= 0.999;
  const n = done4 ? 4 : landed;
  return (
    <>
      <Stage>
        <Piece p={T} m={PL} fo={0.25} />
        <Poly pts={BIG2.map(PBm)} color={BLU} width={8} progress={F(f, at(scene, 1, 0.5), 30)} />
        {out > 0 && <Pg p={BIG2} m={PBm} fill={BLU} fo={0.05} stroke="none" o={out} />}
        {/* P4: the gap, dashed, until the fourth copy lands */}
        <Pg p={GAP} m={PBm} stroke={C.ink} w={5} dash="14 10" o={gapIn * (1 - (done4 ? 1 : 0))} />
        {V3.map((v, i) => (
          <Mover key={i} from={PL} to={PBm} tgt={shift(T, v)} mvS={mv[i]} o={mv[i] > 0 ? 1 : 0} fo={0.25 + 0.3 * flash[SIDES.findIndex((s) => s.nb === i)]} />
        ))}
        <Halves p={[0, 0]} q={[8, 0]} m={PBm} o={ticks2} />
        <Halves p={[8, 0]} q={[2, 6]} m={PBm} o={ticks2} />
        <Halves p={[2, 6]} q={[0, 0]} m={PBm} o={ticks2} />
        {SIDES.map((s, i) => (
          <g key={i}>
            <Seg a={PBm(s.gap[0])} b={PBm(s.gap[1])} color={PINK} w={14} o={flash[i]} />
            <Seg a={PL(s.t[0])} b={PL(s.t[1])} color={PINK} w={14} o={flash[i]} />
            <Ticks p={PBm(s.gap[0])} q={PBm(s.gap[1])} n={s.n} color={C.ink} o={shown[i] * (done4 ? 0.6 : 1)} />
            <Ticks p={PL(s.t[0])} q={PL(s.t[1])} n={s.n} color={C.ink} o={shown[i]} />
          </g>
        ))}
        <Mover from={PBm} to={PBm} tgt={GAP} start={q} rotS={rot} mvS={mv4} o={copyO} fo={0.3} />
      </Stage>
      <Counter x={1250} y={230} n={Math.max(1, n)} start={t0 + 40} unit="copy" />
      <Eq x={300} y={712} start={at(scene, 5, 0.12)} tex={`\\text{area} \\times 4 = \\text{area} \\times ${tK('2')}^2`} size={72} />
      <Chime at={at(scene, 5, 0.95)} />
    </>
  );
};

// =====================================================================================
// Proof 2: ×3 triangle (1 + 3 + 5), then the cubes
// =====================================================================================
const SL = view(110, 720, 55);
const SB = view(420, 720, 55);
const CU1 = view(90, 700, 140);
const CU2 = view(560, 720, 140);

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const triOut = 1 - F(f, at(scene, 2, 0.0), 10);
  const st = (i: number) => at(scene, 0, 0.22 + i * 0.075);
  const mvs = PIECES3.map((_, i) => F(f, st(i), 22));
  const rowEnd = [0, 3, 8];
  const rowDone = rowEnd.map((i) => mvs[i] >= 0.999);
  const cubeStart = at(scene, 4, 0.12);
  const cells = CELLS(2).map((_, i) => F(f, cubeStart + i * 12, 10));
  const n = cells.filter((c) => c > 0.5).length;
  return (
    <>
      <div style={{ opacity: triOut }}>
        <Stage>
          <Piece p={T} m={SL} />
          <Poly pts={BIG3.map(SB)} color={BLU} width={8} progress={F(f, 4, 26)} />
          {PIECES3.map((p, i) => (
            <Mover key={i} from={SL} to={SB} tgt={piece3Pts(p)} rotS={p.down ? mvs[i] : 0} mvS={mvs[i]} o={mvs[i] > 0 ? 1 : 0} />
          ))}
        </Stage>
        {[1, 3, 5].map((c, r) => {
          const y = 3 * (2 - r) + 1.5;
          const p = SB([12 - y + 0.9, y]);
          return (
            <div key={c} style={{ position: 'absolute', left: p[0], top: p[1] - 36, fontSize: 64, fontWeight: 900, opacity: rowDone[r] ? 1 : 0, color: C.ink }}>
              {c}
            </div>
          );
        })}
        <Eq x={1150} y={270} start={at(scene, 1, 0.3)} tex={`1 + 3 + 5 = 9 = ${tK('3')}^2`} size={72} out={at(scene, 2, 0.0)} />
      </div>
      {/* cubes */}
      <Stage>
        <g opacity={F(f, at(scene, 2, 0.1), 10)}>
          <CubeAt m={CU1} x={0} y={0} z={0} sh={SH_AMB} w={4} />
        </g>
        <Lbl p={ob(CU1)(0.5, -0.4, 0)} text="1" o={F(f, at(scene, 2, 0.5), 10)} />
        <g>
          <BoxOutline m={CU2} n={[2, 2, 2]} color={BLU} o={F(f, at(scene, 3, 0.05), 16)} w={8} tint={0.06} />
          {CELLS(2).map(([x, y, z], i) => (
            <CubeAt key={i} m={CU2} x={x} y={y} z={z} sh={SH_AMB} o={cells[i]} dy={(1 - cells[i]) * 140} w={3} />
          ))}
          <BoxOutline m={CU2} n={[2, 2, 2]} color={BLU} o={F(f, at(scene, 3, 0.05), 16)} w={8} />
        </g>
        <Lbl p={ob(CU2)(1, -0.45, 0)} text="2 long" o={F(f, at(scene, 3, 0.2), 8)} size={52} />
        <Lbl p={ob(CU2)(2.15, -0.1, 1.2)} text="2 wide" o={F(f, at(scene, 3, 0.5), 8)} anchor="start" size={52} />
        <Lbl p={ob(CU2)(-0.2, 1, 0)} text="2 tall" o={F(f, at(scene, 3, 0.76), 8)} anchor="end" size={52} />
      </Stage>
      <Counter x={1100} y={230} n={Math.max(1, n)} start={cubeStart} unit="cube" />
      <Eq x={1100} y={400} start={at(scene, 4, 0.5)} tex={`2 \\times 2 \\times 2 = 8 = ${tK('2')}^3`} size={80} />
      <Chime at={at(scene, 4, 0.95)} />
    </>
  );
};

// =====================================================================================
// Proof 3: why it always works (rectangle, blob, box)
// =====================================================================================
const RU = view(330, 620, 70);
const BLOB = 'M 120 40 C 260 -10 420 30 470 150 C 520 270 400 380 250 390 C 110 400 20 310 30 190 C 40 110 70 60 120 40 Z';
const CELL = 40;

export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rect = 1 - F(f, at(scene, 3, 0.0), 10);
  const scale = F(f, at(scene, 1, 0.2), 30);
  const blob = F(f, at(scene, 3, 0.0), 12) * (1 - F(f, at(scene, 4, 0.0), 10));
  const hi = pulse(f, at(scene, 3, 0.35), at(scene, 3, 0.58));
  const fly = F(f, at(scene, 3, 0.55), 22);
  const bx = 100;
  const by = 230;
  const cx = 6;
  const cy = 5; // the chosen tiny square
  const rects = (n: number, w: number): Pt[] => [[0, 0], [n, 0], [n, w], [0, w]];
  const k3 = (i: number, a: number, b: number): Tok => ({ tex: tK(), hl: pulse(f, a, b) + 0 * i });
  const ks = [at(scene, 4, 0.5), at(scene, 4, 0.64), at(scene, 4, 0.78)];
  const last = at(scene, 5, 0.1);
  const box: Tok[] = [
    { tex: '(' },
    k3(0, ks[0], ks[0] + 14),
    { tex: '\\,l)(' },
    k3(1, ks[1], ks[1] + 14),
    { tex: '\\,w)(' },
    k3(2, ks[2], ks[2] + 14),
    { tex: '\\,h)\\;=\\;' },
    { tex: `${tK()}^3\\,lwh` },
  ];
  const pk = [pulse(f, last, last + 14), pulse(f, last + 16, last + 30), pulse(f, last + 32, last + 46)];
  const box2: Tok[] = box.map((t, i) => (i === 1 ? { ...t, hl: Math.max(t.hl ?? 0, pk[0]) } : i === 3 ? { ...t, hl: Math.max(t.hl ?? 0, pk[1]) } : i === 5 ? { ...t, hl: Math.max(t.hl ?? 0, pk[2]) } : t));
  return (
    <>
      <div style={{ opacity: rect }}>
        <Stage>
          <Pg p={rects(3, 2)} m={RU} fill={AMB} fo={0.25} stroke={AMB} w={8} />
          <Pg p={rects(6, 4)} m={(p) => RU([p[0] * scale, p[1] * scale])} fill={BLU} fo={0.06} stroke={BLU} w={8} o={scale} />
          <Lbl p={RU([1.5, -0.6])} text="length" o={F(f, at(scene, 0, 0.55), 10) * (1 - F(f, at(scene, 1, 0.3), 8))} size={52} />
          <Lbl p={RU([-0.2, 1])} text="width" o={F(f, at(scene, 0, 0.75), 10) * (1 - F(f, at(scene, 1, 0.5), 8))} anchor="end" size={52} />
        </Stage>
        <TexAt p={RU([3, -0.62])} tex={`${tK()} \\cdot \\text{length}`} start={at(scene, 1, 0.45)} />
        <TexAt p={[RU([0, 0])[0] - 150, RU([0, 2])[1]]} tex={`${tK()} \\cdot \\text{width}`} start={at(scene, 1, 0.75)} />
        <Eq x={760} y={200} start={at(scene, 0, 0.2)} tex="\text{area} = \text{length} \times \text{width}" size={62} />
        <Eq x={90} y={742} start={at(scene, 2, 0.1)} tex={`(${tK()}\\cdot\\text{length})(${tK()}\\cdot\\text{width}) = ${tK()}^2 \\cdot (\\text{length}\\times\\text{width})`} size={54} />
      </div>
      {blob > 0 && (
        <div style={{ opacity: blob }}>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <defs>
              <clipPath id="blobclip"><path d={BLOB} transform={`translate(${bx} ${by})`} /></clipPath>
            </defs>
            <path d={BLOB} transform={`translate(${bx} ${by})`} fill={AMB} fillOpacity={0.22} stroke={AMB} strokeWidth={8} />
            <g clipPath="url(#blobclip)" stroke={AMB} strokeWidth={2} opacity={0.8}>
              {Array.from({ length: 14 }, (_, i) => (
                <g key={i}>
                  <line x1={bx + i * CELL} y1={by} x2={bx + i * CELL} y2={by + 420} />
                  <line x1={bx} y1={by + i * CELL} x2={bx + 560} y2={by + i * CELL} />
                </g>
              ))}
            </g>
            <rect x={bx + cx * CELL} y={by + cy * CELL} width={CELL} height={CELL} fill={VIO} fillOpacity={0.5 * Math.max(hi, fly > 0 ? 1 : 0)} stroke={VIO} strokeWidth={5} opacity={Math.max(hi, fly > 0 ? 1 : 0)} />
            {/* one tiny square (amber) and its ×k² block (2 × 2 tiny squares) beside the blob */}
            {fly > 0 && (
              <g opacity={fly}>
                <rect x={760} y={330} width={CELL * 2} height={CELL * 2} fill={AMB} fillOpacity={0.35} stroke={AMB} strokeWidth={6} />
                <g stroke={BLU} strokeWidth={5} fill={BLU} fillOpacity={0.15}>
                  {[0, 1, 2, 3].map((i) => (
                    <rect key={i} x={1000 + (i % 2) * CELL * 2} y={290 + Math.floor(i / 2) * CELL * 2} width={CELL * 2} height={CELL * 2} />
                  ))}
                </g>
                <path d="M 870 410 L 960 410 M 940 390 L 962 410 L 940 430" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
              </g>
            )}
          </svg>
          <div style={{ position: 'absolute', left: 760, top: 500, opacity: F(f, at(scene, 3, 0.7), 10) }}>
            <div style={{ background: VIO, borderRadius: 999, padding: '8px 32px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 46, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>
              each tiny square: <Tex tex={`\\times k^2`} size={50} color="#fff" />
            </div>
          </div>
        </div>
      )}
      <Eq x={200} y={230} start={at(scene, 4, 0.05)} tex="\text{volume} = \text{length} \times \text{width} \times \text{height}" size={60} />
      <div style={{ opacity: 1 - F(f, last - 2, 2) }}>
        <TokRow x={200} y={380} tight toks={box.map((t) => ({ ...t, show: F(f, at(scene, 4, 0.42), 10) }))} size={84} />
      </div>
      <div style={{ opacity: F(f, last - 2, 2) }}>
        <TokRow x={200} y={380} tight toks={box2} size={84} />
      </div>
    </>
  );
};

// =====================================================================================
// Similar triangles
// =====================================================================================
const SIL = view(110, 640, 55);
const SIB = view(360, 640, 55);
const EM = view(180, 720, 55);
const ANG: [Pt, number, number, number][] = [
  [[0, 0], 0, 71.57, 1],
  [[4, 0], 135, 180, 2],
  [[1, 3], 251.57, 315, 3],
];

const Angles: React.FC<{ m: (p: Pt) => Pt; o: number; s?: number }> = ({ m, o, s = 1 }) => (
  <g>
    {ANG.map(([v, a0, a1, n], i) =>
      Array.from({ length: n }, (_, j) => <Arc key={`${i}${j}`} c={m([v[0] * s, v[1] * s])} r={34 + j * 13} a0={a0} a1={a1} color={C.ink} w={5} o={o} />),
    )}
  </g>
);

export const Similar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri12 = 1 - F(f, at(scene, 2, 0.0), 10);
  const e = F(f, at(scene, 2, 0.05), 26);
  return (
    <>
      <div style={{ opacity: tri12 }}>
        <Stage>
          <Piece p={T} m={SIL} fo={0.25} stroke={AMB} w={7} />
          <Pg p={BIG2} m={SIB} fill={BLU} fo={0.1} stroke={BLU} w={7} />
          <Angles m={SIL} o={F(f, at(scene, 0, 0.5), 10)} />
          <Angles m={SIB} s={2} o={F(f, at(scene, 0, 0.62), 10)} />
        </Stage>
        <Eq x={880} y={260} start={at(scene, 1, 0.25)} tex="\dfrac{\text{area}}{\text{area}} = \left(\dfrac{\text{side}}{\text{side}}\right)^2" size={64} />
      </div>
      <Stage>
        <FigE
          m={EM}
          tri={e}
          de={F(f, at(scene, 2, 0.5), 20)}
          letters={e > 0.9 ? F(f, at(scene, 2, 0.2), 10) : 0}
          par={F(f, at(scene, 2, 0.86), 8)}
          shared={F(f, at(scene, 3, 0.45), 12)}
          arcDB={F(f, at(scene, 4, 0.42), 12)}
          arcEC={F(f, at(scene, 4, 0.7), 12)}
          tint={F(f, at(scene, 5, 0.1), 14)}
          big={F(f, at(scene, 5, 0.2), 14)}
        />
      </Stage>
      <Tag x={900} y={300} start={at(scene, 3, 0.5)} color={VIO} size={48}>shared angle</Tag>
      <Tag x={900} y={420} start={at(scene, 4, 0.72)} color={C.ink} size={46}>parallel lines → equal angles</Tag>
      <Tag x={900} y={540} start={at(scene, 5, 0.5)} color={C.primary} size={52}>scaled copy</Tag>
    </>
  );
};

void [ease, TEAL, BIG3, ID, cl, win, Cross, Confetti, PIECES3, Arc, Ticks];
export type { Scene };
