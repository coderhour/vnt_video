import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Angles, BIG2, BIG3, FigS, GAP, Halves, Mover, MiniCube, ParMark, PIECES3, Piece, piece3Pts, scl, shift, SMAP, T, tiling, verts,
} from './figs';
import { AMB, Arc, BLU, Chime, Counter, Eq, F, Lbl, Mk, Pg, Seg, Say, Tag, Ticks, VIO, away, cl, pulse, tK, view, win } from './parts';

export const PX = 1010;

/** Little pill with a coloured border (rules that must be exact). */
export const BorderPill: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, out, size = 46, color = C.red, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `6px solid ${color}`, color, borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: op }}>
      {children}
    </div>
  );
};

// =====================================================================================
// Intro: the shadows
// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const g = F(f, s(0, 0.14), 24);
  const t = F(f, s(0, 0.42), 36);
  const qOn = F(f, s(0, 0.78), 8);
  const pul = f > s(0, 0.78) ? 0.78 + 0.22 * Math.sin((f - s(0, 0.78)) / 4) : 1;
  return (
    <>
      <Stage>
        <FigS m={SMAP} g={g} t={t} l6={F(f, s(0, 0.05), 8)} l4={F(f, s(0, 0.3), 8)} l18={F(f, s(0, 0.64), 8)} lq={qOn * pul} />
      </Stage>
      <div style={{ position: 'absolute', left: 880, top: 190, fontSize: 116, fontWeight: 900, lineHeight: 1.04, ...fadeUp(f, s(1, 0.05)) }}>
        Similar
        <br />
        Triangles
      </div>
      <div style={{ position: 'absolute', left: 880, top: 490, background: C.card, borderRadius: 999, padding: '10px 36px', fontSize: 56, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, s(1, 0.3)) }}>
        and the scale factor <span style={{ color: VIO, fontWeight: 900 }}>k</span>
      </div>
    </>
  );
};

// =====================================================================================
// Names: same angles, scaled copy, scale factor k
// =====================================================================================
const NL = view(60, 620, 55);
const NB = view(380, 620, 55);

export const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const draw = F(f, 6, 28);
  const big = F(f, 22, 30);
  const arcs = [F(f, s(0, 0.3), 10), F(f, s(0, 0.5), 10), F(f, s(0, 0.7), 10)];
  const two = f >= s(2, 0.3);
  const kt = two ? '×2' : '×k';
  const cen = (ps: Pt[]): Pt => [(ps[0][0] + ps[1][0] + ps[2][0]) / 3, (ps[0][1] + ps[1][1] + ps[2][1]) / 3];
  const bc = NB(cen(BIG2));
  const bp = BIG2.map(NB);
  const tag = (i: number, d: number) => {
    const [p, q] = [bp[i], bp[(i + 1) % 3]];
    return away(p, q, bc, d);
  };
  const flash = PAIRS.map((_, i) => pulse(f, s(2, 0.58 + i * 0.13), s(2, 0.68 + i * 0.13)));
  return (
    <>
      <Stage>
        <Poly pts={T.map(NL)} color={AMB} fill={AMB} fillOpacity={0.25} progress={draw} />
        <Poly pts={bp} color={BLU} fill={BLU} fillOpacity={0.12} progress={big} />
        <Angles v={verts(NL, 1)} o={arcs} />
        <Angles v={verts(NB, 2)} o={arcs} />
        <Lbl p={tag(0, 52)} text={kt} color={VIO} o={F(f, s(1, 0.45), 8)} />
        <Lbl p={tag(1, 62)} text={kt} color={VIO} o={F(f, s(1, 0.62), 8)} />
        <Lbl p={tag(2, 62)} text={kt} color={VIO} o={F(f, s(1, 0.8), 8)} />
        {PAIRS.map((p, i) => (
          <g key={i}>
            <Seg a={NL(p[0])} b={NL(p[1])} color={AMB} w={16} o={flash[i]} />
            <Seg a={NB(p[2])} b={NB(p[3])} color={BLU} w={16} o={flash[i]} />
          </g>
        ))}
      </Stage>
      <Tag x={PX} y={250} start={s(0, 0.72)} out={s(2, 0.0)} color={C.ink} size={56}>same 3 angles</Tag>
      <Say x={PX} y={330} start={s(2, 0.05)} size={64} weight={900} w={600}>scale factor</Say>
      <Tag x={PX} y={410} start={s(2, 0.25)} color={VIO} size={92}>k = 2</Tag>
      <Eq x={PX} y={590} start={s(2, 0.5)} tex={`\\dfrac{${cl('#3c83f6', '\\text{big side}')}}{${cl('#f59f0a', '\\text{small side}')}} = ${tK()}`} size={64} />
    </>
  );
};

// =====================================================================================
// Formula: ratio, lengths / area / volume, match by angles, two angles are enough
// =====================================================================================
const FL = view(60, 620, 55);
const FB = view(380, 620, 55);
const PAIRS: [Pt, Pt, Pt, Pt][] = [
  [[0, 0], [5, 0], [0, 0], [10, 0]],
  [[5, 0], [2, 3], [10, 0], [4, 6]],
  [[0, 0], [2, 3], [0, 0], [4, 6]],
];

export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const rows: [string, number, number][] = [
    [`\\text{lengths} \\times ${tK()}`, 0, 0.06],
    [`\\text{area} \\times ${tK()}^2`, 1, 0.08],
    [`\\text{volume} \\times ${tK()}^3`, 1, 0.55],
  ];
  const rowsOut = s(3, 0.0);
  const rot = F(f, s(2, 0.15), 40) * 120;
  const bcPx = FB([14 / 3, 2]);
  const hgt = F(f, s(0, 0.4), 12) * (1 - F(f, s(0, 0.85), 10));
  const per = pulse(f, s(0, 0.55), s(0, 0.8));
  const third = F(f, s(3, 0.45), 14);
  const pa = pulse(f, s(3, 0.1), s(3, 0.25));
  const pb = pulse(f, s(3, 0.2), s(3, 0.35));
  const blueOut = 1 - F(f, s(3, 0.0), 10);
  return (
    <>
      <Stage>
        <Piece p={T} m={FL} fo={0.25} stroke={AMB} w={7} />
        <g opacity={blueOut}>
          <g transform={`rotate(${rot} ${bcPx[0]} ${bcPx[1]})`}>
            <Pg p={BIG2} m={FB} fill={BLU} fo={0.12} stroke={BLU} w={7} />
            <Angles v={verts(FB, 2)} />
          </g>
        </g>
        <Angles v={verts(FL, 1)} o={[1, 1, 1]} />
        <Angles v={verts(FL, 1)} o={[pa, pb, 0]} color={C.primary} w={13} />
        <g opacity={third}>
          <Angles v={verts(FL, 1)} o={[0, 0, 1]} color={C.primary} w={12} />
        </g>
        {/* heights (and a perimeter pulse) on both */}
        <Seg a={FL([2, 3])} b={FL([2, 0])} color={C.ink} w={5} dash="10 8" o={hgt} />
        <Seg a={FB([4, 6])} b={FB([4, 0])} color={C.ink} w={5} dash="10 8" o={hgt * blueOut} />
        <Pg p={T} m={FL} stroke={AMB} w={14} o={per} />
        <Pg p={BIG2} m={FB} stroke={BLU} w={14} o={per * blueOut} />
        <MiniCube x={1620} y={575} o={F(f, s(1, 0.6), 10) * (1 - ease(f, rowsOut, 10))} />
      </Stage>
      <Eq x={PX} y={100} start={-30} tex={`\\dfrac{${cl('#3c83f6', '\\text{big side}')}}{${cl('#f59f0a', '\\text{small side}')}} = ${tK()}`} size={72} />
      {rows.map(([t, l, p], i) => (
        <Eq key={i} x={PX} y={340 + i * 105} start={s(l, p)} out={rowsOut} tex={t} size={68} />
      ))}
      <Say x={1500} y={350} start={s(0, 0.2)} out={rowsOut} w={380} size={38} weight={800} color={C.muted}>heights and perimeters too</Say>
      <BorderPill x={PX} y={675} start={s(2, 0.3)} out={rowsOut} color={C.red} size={46}>✗ match by position</BorderPill>
      <BorderPill x={PX} y={765} start={s(2, 0.6)} out={rowsOut} color={C.primary} size={46}>✓ match by angles</BorderPill>
      <Eq x={PX} y={470} start={s(3, 0.5)} tex="180^\circ - \angle 1 - \angle 2 = \angle 3" size={66} />
      <Tag x={PX} y={370} start={s(3, 0.08)} color={C.ink} size={48}>two equal angles</Tag>
    </>
  );
};

// =====================================================================================
// Check: 3-4-5 and 6-8-10
// =====================================================================================
const CS = view(90, 540, 45);
const CB = view(360, 540, 45);
const R3: Pt[] = [[0, 0], [4, 0], [0, 3]];
const R6: Pt[] = [[0, 0], [8, 0], [0, 6]];

export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const a = F(f, 6, 24);
  const b = F(f, s(0, 0.45), 24);
  const L = (p: Pt, text: string, mp: (q: Pt) => Pt, st: number, color = C.ink) => <Lbl p={mp(p)} text={text} color={color} o={F(f, st, 8)} size={48} />;
  const fl = [pulse(f, s(1, 0.1), s(1, 0.3)), pulse(f, s(1, 0.3), s(1, 0.5)), pulse(f, s(1, 0.5), s(1, 0.7))];
  const sides: [Pt, Pt, Pt, Pt][] = [
    [[0, 0], [4, 0], [0, 0], [8, 0]],
    [[0, 0], [0, 3], [0, 0], [0, 6]],
    [[4, 0], [0, 3], [8, 0], [0, 6]],
  ];
  return (
    <>
      <Stage>
        <Poly pts={R3.map(CS)} color={AMB} fill={AMB} fillOpacity={0.25} progress={a} />
        <Poly pts={R6.map(CB)} color={BLU} fill={BLU} fillOpacity={0.12} progress={b} />
        <RM m={CS} o={a} />
        <RM m={CB} o={b} />
        {sides.map((p, i) => (
          <g key={i}>
            <Seg a={CS(p[0])} b={CS(p[1])} color={AMB} w={16} o={fl[i]} />
            <Seg a={CB(p[2])} b={CB(p[3])} color={BLU} w={16} o={fl[i]} />
          </g>
        ))}
        {L([2, -0.65], '4', CS, s(0, 0.3))}
        {L([-0.65, 1.5], '3', CS, s(0, 0.4))}
        {L([2.65, 2.05], '5', CS, s(0, 0.5))}
        {L([4, -0.65], '8', CB, s(0, 0.75))}
        {L([-0.65, 3], '6', CB, s(0, 0.85))}
        {L([5.2, 4.05], '10', CB, s(0, 0.95))}
      </Stage>
      <Eq x={800} y={150} start={s(1, 0.05)} tex="\dfrac{6}{3} = \dfrac{8}{4} = \dfrac{10}{5} = 2" size={72} />
      <Eq x={800} y={380} start={s(1, 0.75)} tex={`${tK()} = 2`} size={80} />
    </>
  );
};

/** Right-angle mark at the bottom-left corner of a right triangle drawn with map m. */
const RM: React.FC<{ m: (p: Pt) => Pt; o: number }> = ({ m, o }) => {
  const a = m([0, 0]);
  const x = m([0.35, 0]);
  const y = m([0, 0.35]);
  const c: Pt = [x[0], y[1]];
  return o <= 0 ? null : <path d={`M ${x[0]} ${x[1]} L ${c[0]} ${c[1]} L ${y[0]} ${y[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} data-a={a[0]} />;
};

// =====================================================================================
// Proof 1: ×2 triangle from four copies, then ×3 from nine
// =====================================================================================
const PL = view(60, 640, 60);
const PBm = view(420, 640, 60);
const P3L = view(60, 660, 50);
const P3B = view(380, 660, 50);
const SIDES: { gap: [Pt, Pt]; t: [Pt, Pt]; n: number; nb: number }[] = [
  { gap: [[5, 0], [2, 3]], t: [[5, 0], [2, 3]], n: 2, nb: 0 }, // borders P1
  { gap: [[5, 0], [7, 3]], t: [[0, 0], [2, 3]], n: 3, nb: 1 }, // borders P2
  { gap: [[2, 3], [7, 3]], t: [[0, 0], [5, 0]], n: 1, nb: 2 }, // borders P3
];
const V3: Pt[] = [[0, 0], [5, 0], [2, 3]];

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const g2 = 1 - F(f, s(5, 0.0), 10);
  const t0 = s(2, 0.04);
  const mv = V3.map((_, i) => F(f, t0 + i * 46, 32));
  const landed = mv.filter((v) => v >= 0.999).length;
  const ticks2 = F(f, s(1, 0.85), 10);
  const gapIn = F(f, s(3, 0.0), 14);
  const flash = SIDES.map((_, i) => pulse(f, s(3, 0.1 + i * 0.25), s(3, 0.32 + i * 0.25)));
  const shown = SIDES.map((_, i) => F(f, s(3, 0.1 + i * 0.25), 8));
  const q = PBm([12.3, 1.6]);
  const c4 = s(3, 0.8);
  const rot = F(f, c4 + 8, 26);
  const mv4 = F(f, s(4, 0.0), 30);
  const copyO = F(f, c4, 8);
  const done4 = mv4 >= 0.999;
  const n = done4 ? 4 : Math.max(1, landed);
  // x3
  const g3 = F(f, s(5, 0.0), 10);
  const st = (i: number) => s(5, 0.12) + i * 12;
  const mvs = PIECES3.map((p, i) => F(f, st(i) + (p.down ? 12 : 0), 22));
  const rots = PIECES3.map((p, i) => (p.down ? F(f, st(i), 14) : 0));
  const rowEnd = [0, 3, 8];
  const rowDone = rowEnd.map((i) => mvs[i] >= 0.999);
  const n3 = Math.max(1, mvs.filter((v) => v >= 0.999).length);
  return (
    <>
      <div style={{ opacity: g2 }}>
        <Stage>
          <Piece p={T} m={PL} fo={0.25} />
          <Poly pts={BIG2.map(PBm)} color={BLU} width={8} progress={F(f, s(1, 0.45), 30)} />
          <Pg p={GAP} m={PBm} stroke={C.ink} w={5} dash="14 10" o={gapIn * (done4 ? 0 : 1)} />
          {V3.map((v, i) => (
            <Mover key={i} from={PL} to={PBm} tgt={shift(T, v)} mvS={mv[i]} o={mv[i] > 0 ? 1 : 0} fo={0.25 + 0.3 * flash[SIDES.findIndex((sd) => sd.nb === i)]} />
          ))}
          <Halves p={[0, 0]} q={[10, 0]} m={PBm} o={ticks2} />
          <Halves p={[10, 0]} q={[4, 6]} m={PBm} o={ticks2} />
          <Halves p={[4, 6]} q={[0, 0]} m={PBm} o={ticks2} />
          {SIDES.map((sd, i) => (
            <g key={i}>
              <Seg a={PBm(sd.gap[0])} b={PBm(sd.gap[1])} color={C.primary} w={14} o={flash[i]} />
              <Seg a={PL(sd.t[0])} b={PL(sd.t[1])} color={C.primary} w={14} o={flash[i]} />
              <Ticks p={PBm(sd.gap[0])} q={PBm(sd.gap[1])} n={sd.n} color={C.ink} o={shown[i] * (done4 ? 0.6 : 1)} />
              <Ticks p={PL(sd.t[0])} q={PL(sd.t[1])} n={sd.n} color={C.ink} o={shown[i]} />
            </g>
          ))}
          <Mover from={PBm} to={PBm} tgt={GAP} start={q} rotS={rot} mvS={mv4} o={copyO} fo={0.3} />
        </Stage>
        <Counter x={1180} y={170} n={n} unit="copy" start={t0 + 30} out={s(5, 0.0)} />
        <Eq x={300} y={708} start={s(4, 0.55)} out={s(5, 0.0)} tex={`\\text{area} \\times 4 = \\text{area} \\times ${tK('2')}^2`} size={72} />
      </div>
      <div style={{ opacity: g3 }}>
        <Stage>
          <Piece p={T} m={P3L} fo={0.25} />
          <Poly pts={BIG3.map(P3B)} color={BLU} width={8} progress={g3} />
          {PIECES3.map((p, i) => (
            <Mover key={i} from={P3L} to={P3B} tgt={piece3Pts(p)} rotS={rots[i]} mvS={mvs[i]} o={mvs[i] > 0 || rots[i] > 0 ? 1 : 0} />
          ))}
        </Stage>
        {[1, 3, 5].map((c, r) => {
          const y = 3 * (2 - r) + 1.5;
          const p = P3B([15 - y + 0.8, y]);
          return (
            <div key={c} style={{ position: 'absolute', left: p[0], top: p[1] - 36, fontSize: 64, fontWeight: 900, opacity: rowDone[r] ? 1 : 0 }}>
              {c}
            </div>
          );
        })}
        <Counter x={1180} y={170} n={n3} unit="copy" start={st(0)} />
        <Eq x={420} y={722} start={s(5, 0.86)} tex={`1 + 3 + 5 = 9 = ${tK('3')}^2`} size={72} />
      </div>
      <Chime at={s(5, 0.95)} />
    </>
  );
};

// =====================================================================================
// Proof 2: the parallel lines (×3 tiling stays on screen)
// =====================================================================================
const N1: Pt[] = [[4, 6], [9, 6], [6, 9]];
const N2: Pt[] = [[2, 3], [12, 3], [6, 9]];
const IN = view(1250, 640, 32);

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const th = F(f, s(0, 0.1), 12);
  const glow1 = F(f, s(1, 0.1), 12) * (1 - F(f, s(2, 0.0), 10));
  const dash4 = F(f, s(1, 0.55), 12) * (1 - F(f, s(2, 0.0), 10));
  const nest = [F(f, s(2, 0.1), 12), F(f, s(2, 0.4), 12), F(f, s(2, 0.7), 12)];
  const nestOut = 1 - F(f, s(3, 0.0), 8);
  const e = F(f, s(3, 0.3), 40);
  const off: Pt = [13.4 + (2 - 13.4) * e, 1.6 + (3 - 1.6) * e];
  const NT = shift(BIG2, off);
  const nv = shift(scl(T, 2), off).map(P3B);
  const NTo = F(f, s(3, 0.2), 10) * (1 - F(f, s(6, 0.0), 10));
  const bigArcs = [F(f, s(5, 0.0), 8), F(f, s(5, 0.0), 8), F(f, s(4, 0.1), 10)];
  const topGlow = pulse(f, s(4, 0.3), s(4, 0.75));
  const sideGlow = pulse(f, s(5, 0.1), s(5, 0.4));
  const inset = F(f, s(6, 0.1), 14) * (1 - F(f, s(7, 0.0), 10));
  const card = F(f, s(7, 0.2), 14);
  return (
    <>
      <Stage>
        {PIECES3.map((p, i) => (
          <Piece key={i} p={piece3Pts(p)} m={P3B} fo={0.2} />
        ))}
        <Piece p={T} m={P3L} fo={0.25} />
        <Pg p={BIG3} m={P3B} stroke={BLU} w={8} />
        {/* the row lines */}
        <Seg a={P3B([2, 3])} b={P3B([12, 3])} color={C.ink} w={9} o={th} />
        <Seg a={P3B([4, 6])} b={P3B([9, 6])} color={C.ink} w={9} o={th} />
        <ParMark p={P3B([2, 3])} q={P3B([12, 3])} o={th} />
        <ParMark p={P3B([4, 6])} q={P3B([9, 6])} o={th} />
        <ParMark p={P3B([0, 0])} q={P3B([15, 0])} o={th} />
        {/* one copy / four copies */}
        <Pg p={N1} m={P3B} fill={AMB} fo={0.55} stroke={AMB} w={8} o={glow1} />
        <Pg p={N2} m={P3B} stroke={BLU} w={10} dash="16 12" o={dash4} />
        {/* nested triangles from the apex */}
        <g opacity={nestOut}>
          <Pg p={N1} m={P3B} fill={BLU} fo={0.1} stroke={BLU} w={7} o={nest[0]} />
          <Pg p={N2} m={P3B} fill={BLU} fo={0.06} stroke={BLU} w={7} o={nest[1]} />
          <Pg p={BIG3} m={P3B} fill={BLU} fo={0.04} stroke={BLU} w={7} o={nest[2]} />
        </g>
        {/* the new triangle with our angles */}
        <g opacity={NTo}>
          <Pg p={NT} m={P3B} fill={AMB} fo={0.12} stroke={AMB} w={8} />
          <Angles v={nv} s={0.9} />
          <Angles v={nv} s={0.9} o={[sideGlow, sideGlow, topGlow]} color={C.primary} w={13} />
        </g>
        <g opacity={bigArcs[2]}>
          <Angles v={verts(P3B, 3)} s={0.9} o={[bigArcs[0], bigArcs[1], bigArcs[2]]} />
          <Angles v={verts(P3B, 3)} s={0.9} o={[sideGlow, sideGlow, topGlow]} color={C.primary} w={13} />
        </g>
        <Seg a={P3B([2, 3])} b={P3B([12, 3])} color={AMB} w={14} o={sideGlow * NTo} />
        {/* finer steps inset */}
        <g opacity={inset}>
          {tiling(4, 0.5).map((p, i) => (
            <Piece key={i} p={p} m={IN} fo={0.12} stroke="#9aa0ad" w={1.6} />
          ))}
          <Pg p={BIG2} m={IN} stroke={BLU} w={6} />
        </g>
      </Stage>
      <Tag x={1180} y={200} start={s(1, 0.12)} out={s(2, 0.0)} color={AMB} size={46}>1 copy</Tag>
      <Tag x={1180} y={300} start={s(1, 0.55)} out={s(2, 0.0)} color={BLU} size={46}>4 copies</Tag>
      <Tag x={1430} y={300} start={s(1, 0.7)} out={s(2, 0.0)} color={VIO} size={46}>= ×2</Tag>
      <Tag x={1180} y={230} start={s(2, 0.6)} out={s(3, 0.0)} color={C.primary} size={44}>parallel cut → scaled copy</Tag>
      <BorderPill x={1180} y={230} start={s(5, 0.1)} out={s(6, 0.0)} color={C.primary} size={44}>same angle → parallel</BorderPill>
      <Tag x={1180} y={340} start={s(5, 0.55)} out={s(6, 0.0)} color={AMB} size={44}>= our cut-off triangle</Tag>
      <Say x={1250} y={690} start={s(6, 0.5)} out={s(7, 0.0)} size={44} weight={800} color={C.muted} w={420}>tinier copies, finer steps</Say>
      {card > 0 && (
        <div style={{ position: 'absolute', left: 1180, top: 470, background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: '22px 40px', fontSize: 50, fontWeight: 900, opacity: card, transform: `translateY(${(1 - card) * 24}px)`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          Same angles
          <br />
          → a scaled copy.
        </div>
      )}
    </>
  );
};

void [win, Arc, GAP, BIG3, Tex, away];
export type { Scene };
