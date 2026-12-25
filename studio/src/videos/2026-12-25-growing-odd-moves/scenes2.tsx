import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { ANS, bx, Cells, CHIME, GREY, HOLE, Lbl, RIGHT, Route, Svg, TexAt, Tile, TileBox, tx, UP, win } from './parts';

const L = at;
export type Item = { t: number; n?: number | string; col?: string; hole?: boolean; op?: number; dx?: number; sc?: number };
/** A row of tiles at height y. */
export const Row: React.FC<{ y: number; items: Item[]; w?: number }> = ({ y, items, w }) => (
  <>
    {items.map((it, i) => {
      const t: Tile = { n: it.n ?? it.t, col: it.col ?? RIGHT, hole: it.hole, op: it.op, sc: it.sc };
      return <TileBox key={i} x={tx(it.t) + (it.dx ?? 0)} y={y} t={t} w={w} />;
    })}
  </>
);
export const Brackets: React.FC<{ y: number; a: [number, number]; b: [number, number]; op: number }> = ({ y, a, b, op }) => (
  <g opacity={op} stroke={C.amber} strokeWidth={7} fill="none" strokeLinecap="round">
    <path d={`M ${tx(a[0])} ${y} v 18 H ${tx(a[1])} v -18`} />
    <path d={`M ${tx(b[0])} ${y} v 18 H ${tx(b[1])} v -18`} />
  </g>
);
const Y1 = 300;
const Y2 = 440;
const Y3 = 640;
const Side: React.FC = () => (
  <>
    <Lbl x={30} y={Y1 - 28} size={48} start={0} color={RIGHT} w={190}>old</Lbl>
    <Lbl x={30} y={Y2 - 28} size={48} start={0} color={UP} w={190}>copy</Lbl>
    <Lbl x={20} y={Y3 - 28} size={48} start={0} color={C.ink} w={200}>merged</Lbl>
  </>
);
const Brk: React.FC<{ a: string; b: string; start: number; bx: number }> = ({ a, b, start, bx: bxx }) => (
  <>
    <Lbl x={tx(0) - 30} y={735} size={44} start={start} color={C.amber} w={520}>{a}</Lbl>
    <Lbl x={bxx} y={735} size={44} start={start + 20} color={C.amber} w={520}>{b}</Lbl>
  </>
);

// ============================================================ sol1-small
export const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const B = L(scene, 3, 0);
  const sw = ease(f, B, 12);
  const a = 1 - sw; // stage A (2 moves) fades out when stage B (3 moves) begins
  const s1 = ease(f, L(scene, 1, 0.25), 24);
  const s3 = ease(f, L(scene, 3, 0.3), 30);
  const m = (op: number): Item[] => [
    { t: 0, op }, { t: 1, op }, { t: 2, hole: true, op: op * ease(f, L(scene, 2, 0.45), 8) },
    { t: 3, col: UP, op }, { t: 4, col: UP, op },
  ];
  return (
    <>
      <Side />
      <Svg>
        <g opacity={a}>
          <Row y={Y1} items={[{ t: 0, op: ease(f, L(scene, 0, 0.1), 8) }, { t: 1, op: ease(f, L(scene, 0, 0.5), 8) }]} />
          <Row y={Y2} items={[3, 4].map((t, i) => ({ t, col: UP, op: ease(f, L(scene, 1, 0.2 + 0.1 * i), 8), dx: -3 * 88 * (1 - s1) }))} />
          <Row y={Y3} items={m(1).map((it, i) => ({ ...it, op: i === 2 ? it.op : ease(f, L(scene, 2, 0.05 + 0.08 * i), 8) }))} />
        </g>
        <g opacity={sw}>
          <Row y={Y1} items={[{ t: 0 }, { t: 1 }, { t: 2, hole: true }, { t: 3 }, { t: 4 }]} />
          <Row y={Y2} items={[5, 6, 7, 8, 9].map((t) => ({ t, col: UP, hole: t === 7, dx: -5 * 88 * (1 - s3), op: ease(f, L(scene, 3, 0.2), 8) }))} />
          <Row y={Y3} items={[
            { t: 0 }, { t: 1 }, { t: 2, hole: true }, { t: 3 }, { t: 4 },
            ...[5, 6, 8, 9].map((t) => ({ t, col: UP, op: ease(f, L(scene, 3, 0.7), 10) })), { t: 7, hole: true, op: ease(f, L(scene, 3, 0.8), 10) },
          ]} />
        </g>
        <Brackets y={690} a={[0, 2]} b={[7, 9]} op={ease(f, L(scene, 4, 0.35), 10)} />
      </Svg>
      <Lbl x={tx(4) + 70} y={Y2 - 30} size={48} start={L(scene, 1, 0.5)} end={B} color={UP} w={300}>slide +3</Lbl>
      <Lbl x={tx(9) + 70} y={Y2 - 30} size={48} start={L(scene, 3, 0.4)} color={UP} w={300}>slide +5</Lbl>
      <Brk a="2 above the bottom" b="2 below the top" start={L(scene, 4, 0.35)} bx={tx(5.2)} />
    </>
  );
};

// ============================================================ sol1-slide
export const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = ease(f, L(scene, 0, 0.35), 40);
  const old: Item[] = [0, 1, 3, 4, 5, 6, 8, 9].map((t) => ({ t })).concat([{ t: 2, hole: true } as Item, { t: 7, hole: true } as Item]);
  const cp: Item[] = ([7, 8, 10, 11, 12, 13, 15, 16].map((t) => ({ t, col: UP, dx: -7 * 88 * (1 - s) })) as Item[]).concat([{ t: 9, hole: true, col: UP, dx: -7 * 88 * (1 - s) } as Item, { t: 14, hole: true, col: UP, dx: -7 * 88 * (1 - s) } as Item]);
  const d7 = ease(f, L(scene, 1, 0.1), 16);
  const d9 = ease(f, L(scene, 1, 0.55), 16);
  const col7 = win(f, L(scene, 1, 0.05), L(scene, 1, 0.5));
  const col9 = win(f, L(scene, 1, 0.5), L(scene, 2, 0));
  const full = ease(f, L(scene, 4, 0.1), 12);
  const merged: Item[] = [0, 1, 3, 4, 5, 6, 8].map((t) => ({ t })).concat(
    [10, 11, 12, 13, 15, 16].map((t) => ({ t, col: UP }) as Item),
  );
  return (
    <>
      <Side />
      <Svg>
        <rect x={tx(7) - 44} y={250} width={88} height={440} rx={16} fill={C.amber} opacity={0.2 * col7} />
        <rect x={tx(9) - 44} y={250} width={88} height={440} rx={16} fill={C.amber} opacity={0.2 * col9} />
        <Row y={Y1} items={old} />
        <Row y={Y2} items={cp.map((c) => ({ ...c, op: ease(f, L(scene, 0, 0.3), 10) }))} />
        <Row y={Y3} items={merged.map((m) => ({ ...m, op: full }))} />
        <Row y={Y2 + (Y3 - Y2) * d7} items={[{ t: 7, col: UP, op: d7 > 0.01 ? 1 : 0 }]} />
        <Row y={Y1 + (Y3 - Y1) * d9} items={[{ t: 9, col: RIGHT, op: d9 > 0.01 ? 1 : 0 }]} />
        <Row y={Y3} items={[{ t: 2, hole: true, op: ease(f, L(scene, 2, 0), 8) }, { t: 14, hole: true, op: ease(f, L(scene, 3, 0), 8) }]} />
        <Brackets y={690} a={[0, 2]} b={[14, 16]} op={ease(f, L(scene, 4, 0.4), 10)} />
        <g opacity={win(f, L(scene, 3, 0.05), L(scene, 4, 0))}>
          <path d={`M ${tx(9) + 50} ${Y1} H ${tx(11)} `} stroke={GREY} strokeWidth={7} strokeDasharray="12 10" fill="none" />
          <text x={tx(11) + 20} y={Y1 + 4} dominantBaseline="central" fontSize={56} fontWeight={900} fill={HOLE}>✗</text>
          <rect x={tx(14) - 44} y={Y2 + 52 - 8} width={88} height={16} rx={8} fill={HOLE} />
        </g>
        <circle cx={tx(2)} cy={Y3} r={52} fill="none" stroke={HOLE} strokeWidth={6} opacity={win(f, L(scene, 2, 0.05), L(scene, 3, 0))} />
        <circle cx={tx(14)} cy={Y3} r={52} fill="none" stroke={HOLE} strokeWidth={6} opacity={win(f, L(scene, 3, 0.05), L(scene, 4, 0))} />
      </Svg>
      <Lbl x={tx(10)} y={346} size={44} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)} color={UP} w={300}>slide +7</Lbl>
      <Lbl x={tx(1) - 40} y={525} size={48} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} color={HOLE} w={600}>1 is too small</Lbl>
      <Lbl x={tx(6)} y={525} size={48} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} color={HOLE} w={700}>3, 5, 7, … are too long</Lbl>
      <Lbl x={tx(3)} y={525} size={48} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} color={HOLE} w={900}>old list stops at 9, can't reach 14</Lbl>
      <Brk a="2 above the bottom" b="2 below the top" start={L(scene, 4, 0.4)} bx={tx(11)} />
    </>
  );
};

// ============================================================ sol1-answer
const BAR_Y = { a: 260, b: 400, c: 600 };
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = win(f, L(scene, 0, 0.05), L(scene, 1, 0));
  const old = win(f, L(scene, 1, 0.1));
  const cp = ease(f, L(scene, 2, 0.15), 14);
  const sl = ease(f, L(scene, 2, 0.2), 40);
  const f79 = ease(f, L(scene, 2, 0.6), 8);
  const f21 = ease(f, L(scene, 2, 0.8), 8);
  const m = ease(f, L(scene, 3, 0.05), 14);
  const labs = ease(f, L(scene, 3, 0.4), 10);
  const l4 = L(scene, 4, 0);
  const oc = 1 - ease(f, l4, 12);
  const Hl = ({ t, y, col, op, up }: { t: number; y: number; col: string; op: number; up?: boolean }) => (
    <g opacity={op}>
      <line x1={bx(t) + 7.8} y1={up ? y : y + 80} x2={bx(t) + 7.8} y2={up ? y - 34 : y + 114} stroke={col} strokeWidth={4} />
      <text x={bx(t) + 7.8} y={up ? y - 44 : y + 168} textAnchor="middle" fontSize={48} fontWeight={900} fill={col}>{t}</text>
    </g>
  );
  return (
    <>
      <Svg>
        {[[25, 23, 220], [36, 34, 340], [49, 47, 460]].map(([end, h, y], i) => (
          <g key={i} opacity={three * ease(f, L(scene, 0, 0.1 + 0.2 * i), 10)}>
            <Cells from={0} to={end} y={y} col={RIGHT} holes={[2, h]} />
            <text x={bx(end) + 30} y={y + 44} dominantBaseline="central" fontSize={56} fontWeight={900} fill={C.ink}>0–{end}</text>
          </g>
        ))}
        <g opacity={old * oc}>
          <Cells from={0} to={81} y={BAR_Y.a} col={RIGHT} holes={[2, 79]} />
          <Cells from={0} to={0} y={BAR_Y.a} col={RIGHT} />
          <text x={bx(0)} y={BAR_Y.a + 128} fontSize={48} fontWeight={900} fill={C.muted}>0</text>
          <text x={bx(81)} y={BAR_Y.a + 128} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.muted}>81</text>
          <Hl t={2} y={BAR_Y.a} col={HOLE} op={1} up />
          <Hl t={79} y={BAR_Y.a} col={HOLE} op={1 - f79} up />
        </g>
        <g opacity={cp * oc} transform={`translate(${-(19 * 15.6) * (1 - sl)} 0)`}>
          <Cells from={19} to={100} y={BAR_Y.b} col={UP} holes={[21, 98]} />
        </g>
        <g opacity={oc}>
          {/* a hole filled by the other list turns solid in that list's colour */}
          <rect x={bx(79)} y={BAR_Y.a} width={15.6} height={80} fill={UP} opacity={f79} />
          <rect x={bx(21) + 0} y={BAR_Y.b} width={15.6} height={80} fill={RIGHT} opacity={f21 * cp * sl} />
        </g>
        <g opacity={m}>
          <Cells from={0} to={100} y={BAR_Y.c} col={RIGHT} holes={[2, 98]} />
          <Cells from={82} to={100} y={BAR_Y.c} col={UP} holes={[98]} />
          <rect x={bx(79)} y={BAR_Y.c} width={15.6} height={80} fill={UP} />
          <text x={bx(0)} y={BAR_Y.c - 14} fontSize={48} fontWeight={900} fill={C.muted} opacity={labs}>0</text>
          <text x={bx(100) + 16} y={BAR_Y.c - 14} textAnchor="end" fontSize={48} fontWeight={900} fill={C.muted} opacity={labs}>100</text>
          <Hl t={2} y={BAR_Y.c} col={HOLE} op={labs} />
          <Hl t={98} y={BAR_Y.c} col={HOLE} op={labs} />
        </g>
      </Svg>
      <TexAt x={bx(40)} y={510} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} tex={'60+19=79'} size={56} color={UP} w={500} />
      <Lbl x={bx(19) + 10} y={505} size={48} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} color={RIGHT} w={500}>21: old list</Lbl>
      <TexAt x={560} y={330} start={L(scene, 4, 0.3)} end={L(scene, 4, 0.6)} tex={'101'} size={96} color={ANS} w={800} />
      <TexAt x={560} y={330} start={L(scene, 4, 0.6)} end={L(scene, 4, 0.77)} tex={'101-2'} size={96} color={ANS} w={800} />
      <TexAt x={560} y={330} start={L(scene, 4, 0.77)} tex={'101-2=99'} size={96} color={ANS} w={800} />
      <Answer x={1500} y={440} value="C" start={L(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-flip
export const Sol2Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bar = win(f, 0, L(scene, 1, 0));
  const glow = ease(f, L(scene, 0, 0.5), 20);
  const st = win(f, L(scene, 1, 0), L(scene, 2, 0));
  const prog = ease(f, L(scene, 1, 0.1), 60) * 10;
  const A: [number, number][] = [[0, 0], [0, 1], [3, 1], [3, 6], [3, 13], [3, 22], [3, 33], [3, 46], [3, 61], [3, 78], [3, 97]];
  const Bm: [number, number][] = A.map(([x, y]) => [y, x]);
  const X = (x: number) => 180 + 6.8 * x;
  const Y = (y: number) => 820 - 6.8 * y;
  const arcs = win(f, L(scene, 2, 0.1));
  const arc = (a: number, b: number, h: number) => `M ${bx(a) + 8} 400 C ${bx(a) + 8} ${400 - h}, ${bx(b) + 8} ${400 - h}, ${bx(b) + 8} 400`;
  return (
    <>
      <Svg>
        <g opacity={bar * (1 - arcs * 0)}>
          <Cells from={0} to={100} y={400} col="#c3c8d4" />
          <rect x={bx(0) - 4} y={396} width={bx(51) - bx(0) + 4} height={88} rx={6} fill="none" stroke={RIGHT} strokeWidth={8} opacity={glow} />
          <rect x={bx(0)} y={400} width={bx(51) - bx(0)} height={80} fill={RIGHT} opacity={0.5 * glow} />
          <text x={bx(0)} y={540} fontSize={48} fontWeight={900} fill={C.muted}>0</text>
          <text x={bx(50) + 8} y={540} textAnchor="middle" fontSize={48} fontWeight={900} fill={RIGHT} opacity={glow}>50</text>
          <text x={bx(100)} y={540} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.muted}>100</text>
        </g>
        <g opacity={st}>
          <rect x={180} y={140} width={680} height={680} fill="#fff" stroke={C.line} strokeWidth={3} />
          <line x1={180} y1={820} x2={860} y2={140} stroke={GREY} strokeWidth={4} strokeDasharray="14 10" />
          <g opacity={0.5}><Route pts={Bm} p={prog} w={7} X={X} Y={Y} /></g>
          <Route pts={A} p={prog} w={9} X={X} Y={Y} />
          <circle cx={X(3)} cy={Y(97)} r={14} fill={C.blue} opacity={ease(f, L(scene, 1, 0.55), 8)} />
          <circle cx={X(97)} cy={Y(3)} r={14} fill={C.blue} opacity={ease(f, L(scene, 1, 0.55), 8)} />
        </g>
        <g opacity={arcs}>
          <Cells from={0} to={100} y={400} col="#c3c8d4" />
          {[[0, 100, 240, 'a'], [3, 97, 170, 'b'], [45, 55, 90, 'c']].map(([a, b, h], i) => (
            <path key={i} d={arc(a as number, b as number, h as number)} fill="none" stroke={C.violet} strokeWidth={6} opacity={ease(f, L(scene, 2, 0.2 + 0.2 * i), 10)} />
          ))}
          {[0, 45, 55, 100].map((t) => <text key={t} x={bx(t) + 8} y={540} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink}>{t}</text>)}
          {[3, 97].map((t) => <text key={t} x={bx(t) + 8} y={600} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink}>{t}</text>)}
        </g>
      </Svg>
      <Lbl x={235} y={150} size={48} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} color={C.blue} w={500}>(3, 97)</Lbl>
      <Lbl x={830} y={735} size={48} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} color={C.blue} w={300} align="right">(97, 3)</Lbl>
      <TexAt x={1010} y={380} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)} tex={'3\\to 97'} size={72} color={C.blue} w={500} />
      <TexAt x={700} y={680} start={L(scene, 2, 0.6)} tex={'t\\leftrightarrow 100-t'} size={72} color={C.violet} w={700} />
    </>
  );
};
