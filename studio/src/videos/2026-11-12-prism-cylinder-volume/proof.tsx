import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Big, Counter, F, FORM, L, PP, T, clamp01, lerp } from './common';
import { proj, pts } from './iso';
import { AMB, Chime, Eq, GRN, Lbl, Mk, Say, Tag, VIO, pulse } from './parts';
import { BoxSolid, Cubes, Cyl, Line3, Prism, SLATE, gridCubes, type CubeSpec } from './solids';

const P = PP;
const cell = (cx: number, cz: number) => [P(cx, 0, cz), P(cx + 1, 0, cz), P(cx + 1, 0, cz + 1), P(cx, 0, cz + 1)];

/** Left ruler along the box's front-left edge. n ticks lit so far. */
export const Ruler: React.FC<{ n: number[]; upTo?: number; glow?: number; label?: number; hY?: number }> = ({ n, upTo = 5, glow = 0, label = 0 }) => {
  const a = P(0, 0, 0);
  const x = a[0] - 40;
  const top = n.length ? Math.max(...n) : 0;
  return (
    <g>
      {top > 0 && <line x1={x} x2={x} y1={a[1]} y2={P(0, top, 0)[1]} stroke={AMB} strokeWidth={7 + 6 * glow} strokeLinecap="round" />}
      {n.map((k) => (
        <g key={k}>
          <line x1={x - 14} x2={x + 14} y1={P(0, k, 0)[1]} y2={P(0, k, 0)[1]} stroke={AMB} strokeWidth={6} strokeLinecap="round" />
          <text x={x - 24} y={P(0, k - 0.5, 0)[1]} fontSize={48} fontWeight={900} fill={AMB} textAnchor="end" dominantBaseline="central">{k}</text>
        </g>
      ))}
      {label > 0 && (
        <g opacity={label}>
          <rect x={75} y={236} width={170} height={72} rx={36} fill="#fff" stroke={AMB} strokeWidth={4} />
          <text x={160} y={273} fontSize={52} fontWeight={900} fill={AMB} textAnchor="middle" dominantBaseline="central">h = 5</text>
        </g>
      )}
    </g>
  );
};

/** Dropped cubes of layer y, in far-first order. t0 = first drop frame, gap = frames between cubes. */
export const layerCubes = (f: number, y: number, t0: number, gap: number, d = 9, rise = 1.3): CubeSpec[] => {
  const order = [2, 1, 0].flatMap((z) => [0, 1, 2, 3].map((x) => ({ x, z })));
  return order.map(({ x, z }, i) => {
    const s = t0 + i * gap;
    const p = clamp01((f - s) / d);
    return { x, y, z, dy: (1 - ease(f, s, d)) * rise, o: f >= s ? Math.min(1, p * 3) : 0, tint: p < 1 ? 1 : 0 };
  });
};

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L2: base grid lights 12 cells, 3 frames each
  const tg = L(scene, 2, 0.28);
  const lit = (i: number) => f >= tg + i * 3;
  const nLit = Math.min(12, Math.max(0, Math.floor((f - tg) / 3) + 1));
  const cellsIn = F(f, L(scene, 2, 0), 10);
  // L3: bottom layer
  const t3 = L(scene, 3, 0.2);
  const bottom = layerCubes(f, 0, t3, 6);
  const nCubes3 = bottom.filter((c, i) => f >= t3 + i * 6 + 9).length;
  // L4: slabs
  const t4 = L(scene, 4, 0.05);
  const slabs: CubeSpec[] = [];
  const land: number[] = [];
  for (let k = 1; k <= 4; k++) {
    const s = t4 + (k - 1) * 30;
    const p = clamp01((f - s) / 22);
    land.push(s + 22);
    for (const c of gridCubes(4, 1, 3).map((c) => ({ ...c, y: k }))) {
      slabs.push({ ...c, dy: (1 - ease(f, s, 22)) * 1.6, o: f >= s ? Math.min(1, p * 4) : 0, tint: p < 1 ? 1 : 0 });
    }
  }
  const landed = 1 + land.filter((l) => f >= l).length;
  const ruler = [1, ...land.map((l, i) => (f >= l ? i + 2 : 0)).filter(Boolean)];
  const showRuler = f >= t3 + 12 * 6 + 9;
  const rulerNums = showRuler || f >= L(scene, 4, 0) ? ruler : [];
  const count = f >= L(scene, 4, 0) ? landed * 12 : nCubes3;
  const five = land[3];
  const g5 = pulse(f, L(scene, 5, 0.1), L(scene, 5, 0.5));
  const all: CubeSpec[] = [...bottom, ...slabs].map((c) => (c.y === 0 && g5 > 0 ? { ...c, tint: Math.max(c.tint ?? 0, g5) } : c));
  const inL1 = f < L(scene, 2, 0);
  const cubeIn = F(f, L(scene, 1, 0.35), 12);
  return (
    <>
      <Stage>
        {/* L1: one unit cube */}
        <g opacity={inL1 ? 1 : 1 - F(f, L(scene, 2, 0), 10)} transform={`translate(${1010} ${560}) scale(${0.7 + 0.3 * cubeIn}) translate(${-1010} ${-560})`}>
          <Cubes p={(x, y, z) => [1010 + 150 * (x + 0.5 * z), 640 - 150 * (y + 0.35 * z)] as const} cubes={[{ x: 0, y: 0, z: 0, o: cubeIn }]} />
        </g>
        {/* L2: floor grid */}
        {f >= L(scene, 2, 0) && f < t3 + 6 && (
          <g opacity={cellsIn}>
            {[0, 1, 2].flatMap((z) => [0, 1, 2, 3].map((x) => {
              const i = z * 4 + x;
              return <polygon key={i} points={pts(cell(x, z))} fill={lit(i) ? C.violetSoft : 'none'} stroke={VIO} strokeWidth={4} strokeLinejoin="round" />;
            }))}
          </g>
        )}
        <Cubes p={P} cubes={all} />
        {f >= L(scene, 2, 0) && f < t4 && (
          <>
            <Lbl p={[P(2, 0, 0)[0], P(2, 0, 0)[1] + 52]} text="4" size={56} o={F(f, L(scene, 2, 0.12))} />
            <Lbl p={[P(4, 0, 1.5)[0] + 48, P(4, 0, 1.5)[1] + 8]} text="3" size={56} o={F(f, L(scene, 2, 0.2))} />
          </>
        )}
        {/* amber tick for the first layer */}
        <Ruler n={rulerNums} label={F(f, five, 10)} />
        {f >= L(scene, 5, 0) && f < L(scene, 5, 0.6) && <Line3 a={P(0, 0, 0)} b={P(4, 0, 0)} color={VIO} w={8} o={g5} />}
      </Stage>
      <Eq x={860} y={130} start={0} size={54} tex="{\color{#0cc281}\text{volume}} = \text{number of unit cubes}" />
      <Say x={1270} y={400} start={L(scene, 1, 0.45)} out={L(scene, 2, 0)} size={52} weight={900} w={620}>1 cubic unit</Say>
      <Counter x={900} y={215} n={f < L(scene, 3, 0) ? nLit : count} label={f < L(scene, 3, 0) ? 'base squares' : 'cubes'} color={f < L(scene, 3, 0) ? VIO : C.ink} o={F(f, L(scene, 2, 0.28), 8) * (1 - F(f, L(scene, 5, 0.995), 4))} />
      <Eq x={900} y={385} start={L(scene, 2, 0.72)} size={64} tex={`${T.B} = 4 \\times 3 = 12`} />
      <Eq x={900} y={485} start={L(scene, 4, 0.86)} size={60} tex="5 \times 12 = 60" />
      <Eq x={900} y={580} start={L(scene, 5, 0.3)} size={60} tex={`${T.V} = 12 \\times 5 = ${T.B} \\times ${T.h}`} />
      <Eq x={900} y={675} start={L(scene, 5, 0.62)} size={60} tex={`4 \\times 3 \\times 5 = 60 = l \\times w \\times ${T.h}`} />
      <Mk x={1835} y={688} ok start={L(scene, 5, 0.9)} />
    </>
  );
};


// =====================================================================================
const T1: [number, number][] = [[0, 0], [4, 0], [4, 3]]; // front-right half (x, z)
const T2: [number, number][] = [[0, 0], [4, 3], [0, 3]]; // back-left half
const sh = (b: [number, number][], dx: number): [number, number][] => b.map(([x, z]) => [x + dx, z]);
const blobPts = (cx: number, cy: number, k: number) =>
  Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    return [cx + 180 * k * (1 + 0.16 * Math.cos(3 * a + 0.5)) * Math.cos(a), cy + 105 * k * (1 + 0.2 * Math.sin(2 * a + 1)) * Math.sin(a)] as const;
  });

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lf = (n: number) => scene.lines[n - 1].frames;
  // L1: cut
  const cut1 = F(f, L(scene, 1, 0.04), 30);
  const cut2 = F(f, L(scene, 1, 0.3), 24);
  const plane = F(f, L(scene, 1, 0.45), 12);
  const sep = F(f, L(scene, 1, 0.62), 30);
  const dx = 2.6 * sep;
  const l4 = L(scene, 4, 0);
  const boxO = 1 - F(f, l4, 10);
  const along = (t: number, y: number) => P(4 * t, y, 3 * t);
  const frontV = f >= L(scene, 1, 0.62);
  // L2/L3
  const triO = F(f, L(scene, 2, 0.05), 12);
  const tri = T1.map(([x, z]) => P(x + 2.6, 0, z));
  const cen = P(2.6 + 8 / 3, 0, 1);
  const t3 = L(scene, 3, 0.4);
  const bands = [0, 1, 2, 3, 4].map((k) => ({ y0: k, y1: k + 1, color: VIO, o: pulse(f, t3 + k * 6, t3 + k * 6 + 14) }));
  const nFlash = Math.min(5, Math.max(0, Math.floor((f - t3) / 6) + 1));
  const rightOut = F(f, l4, 10);
  // L4: blob inset
  const BC = [1400, 470] as const;
  const u = 36;
  const bp = proj(BC[0] - 108, BC[1] + 5, u); // a cell near the centre of the blob (cell at x=0..1, z=0), drawn at the blob's lower-left of centre
  const blobIn = F(f, l4, 12) * (1 - F(f, L(scene, 5, 0), 10));
  const cubeUp = F(f, L(scene, 4, 0.18), 16);
  const thick = F(f, L(scene, 4, 0.55), 30);
  const blob = blobPts(BC[0], BC[1], 1);
  const polyStr = (dy: number) => blob.map((q) => `${q[0]},${q[1] - dy}`).join(' ');
  const cellX = BC[0] - 108;
  const cellY = BC[1] - 6;
  // L5: coins
  const CXc = 520;
  const CYc = 730;
  const coinT = (k: number) => L(scene, 5, 0.03) + k * 24;
  const split = F(f, L(scene, 5, 0.66), 24);
  // L6
  const l6 = L(scene, 6, 0);
  const card = F(f, l6, 12);
  const popS = 0.8 + 0.2 * Math.min(1.12, ease(f, l6, 10) * 1.1);
  void lf;
  return (
    <>
      <Stage>
        <g opacity={boxO * (1 - F(f, L(scene, 5, 0), 10) * 0)}>
          {sep <= 0 && !frontV && <BoxSolid p={P} x1={4} y1={5} z1={3} layers={[1, 2, 3, 4]} />}
          {frontV && (
            <>
              <Prism p={P} base={T2} y1={5} stroke={SLATE} layers={[1, 2, 3, 4]} />
              <Prism p={P} base={sh(T1, dx)} y1={5} stroke={VIO} sw={5} layers={[1, 2, 3, 4]} bands={bands} />
            </>
          )}
          {!frontV && (
            <>
              <Line3 a={P(0, 5, 0)} b={along(cut1, 5)} color={C.ink} w={5} dash="12 9" />
              <Line3 a={P(0, 0, 0)} b={along(cut2, 0)} color={C.ink} w={5} dash="12 9" />
              <polygon points={pts([P(0, 0, 0), P(4, 0, 3), P(4, 5, 3), P(0, 5, 0)])} fill={C.ink} fillOpacity={0.2 * plane} />
            </>
          )}
          {triO > 0 && (
            <g opacity={triO}>
              <polygon points={pts(tri)} fill={VIO} fillOpacity={0.4} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
              <Lbl p={[cen[0], cen[1]]} text="B" size={64} color={VIO} />
            </g>
          )}
        </g>
        {/* L4 inset */}
        {blobIn > 0 && (
          <g opacity={blobIn}>
            {Array.from({ length: 8 }, (_, i) => Math.round(thick * 36 * (1 - i / 8))).map((dy, i) => (
              <polygon key={i} points={polyStr(dy)} fill={i === 0 ? '#c9bff9' : '#d8d0fb'} stroke={VIO} strokeWidth={i === 0 ? 4 : 1.5} strokeLinejoin="round" opacity={i === 0 ? 1 : thick} />
            )).reverse()}
            <polygon points={polyStr(thick * 36)} fill={C.violetSoft} stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
            <clipPath id="blobclip"><polygon points={polyStr(thick * 36)} /></clipPath>
            <g clipPath="url(#blobclip)" opacity={0.5 * (1 - thick)}>
              {Array.from({ length: 14 }, (_, i) => <line key={`v${i}`} x1={BC[0] - 200 + i * u} x2={BC[0] - 200 + i * u} y1={BC[1] - 140} y2={BC[1] + 140} stroke={VIO} strokeWidth={1.5} />)}
              {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} y1={BC[1] - 140 + i * u} y2={BC[1] - 140 + i * u} x1={BC[0] - 220} x2={BC[0] + 220} stroke={VIO} strokeWidth={1.5} />)}
            </g>
            <g transform={`translate(0 ${cellY + u}) scale(1 ${cubeUp}) translate(0 ${-(cellY + u)})`} opacity={cubeUp > 0 ? 1 - thick : 0}>
              <Cubes p={proj(cellX, cellY + u, u)} cubes={[{ x: 0, y: 0, z: 0 }]} />
            </g>
          </g>
        )}
        {/* L5 coins */}
        {[0, 1, 2, 3, 4].map((k) => {
          const p = ease(f, coinT(k), 14);
          return p > 0 && <Cyl key={k} cx={CXc} cy={CYc - 60 * k - (1 - p) * 260} rx={150} h={60} o={Math.min(1, p * 3)} hidden={k === 0} />;
        })}
        {split > 0 && [0, 1, 2, 3, 4].map((k) => {
          const cy = CYc - 60 * k - 30;
          return <path key={k} d={`M ${CXc - 150} ${cy} A 150 45 0 0 0 ${CXc + 150} ${cy}`} fill="none" stroke={SLATE} strokeWidth={3} opacity={split} />;
        })}
      </Stage>
      {/* L2/L3 panel */}
      <div style={{ opacity: 1 - rightOut }}>
        <Eq x={900} y={140} start={L(scene, 2, 0.35)} size={64} tex={'{\\color{#7b61ff}B} = \\dfrac{1}{2} \\times 4 \\times 3 = 6'} />
        <Counter x={900} y={330} n={nFlash * 6} label="cubic units" o={F(f, t3, 8)} />
        <Eq x={900} y={490} start={L(scene, 3, 0.62)} size={64} tex="6 \times 5 = 30" />
        <Eq x={900} y={595} start={L(scene, 3, 0.8)} size={64} tex="60 \div 2 = 30" />
        <Mk x={1350} y={610} ok start={L(scene, 3, 0.95)} />
      </div>
      {blobIn > 0 && (
        <>
          <Lbl2 />
          <Say x={BC[0] - 330} y={250} w={660} align="left" start={L(scene, 4, 0.2)} out={L(scene, 4, 0.5)} size={52} weight={900} color={VIO}>1 square unit</Say>
          <Say x={BC[0] - 330} y={320} w={660} start={L(scene, 4, 0.34)} out={L(scene, 4, 0.55)} size={52} weight={900} color={C.ink}>1 cubic unit</Say>
          <div style={{ position: 'absolute', left: BC[0] - 60, top: BC[1] - 60, width: 120, textAlign: 'center', fontSize: 80, fontWeight: 900, color: VIO, opacity: F(f, L(scene, 4, 0.6)) * blobIn }}>B</div>
          <Tag x={BC[0] - 190} y={BC[1] + 150} start={L(scene, 4, 0.78)} color={VIO} size={52}>B cubic units</Tag>
        </>
      )}
      {/* L5 labels */}
      {[0, 1, 2, 3, 4].map((k) => {
        const p = ease(f, coinT(k), 14);
        const next = k < 4 ? ease(f, coinT(k + 1), 14) : 0;
        return p > 0.9 && next < 0.5 ? (
          <div key={k} style={{ position: 'absolute', left: CXc - 140, top: CYc - 60 * (k + 1) - 38, width: 280, textAlign: 'center', opacity: (p - 0.9) * 10 }}>
            <Tex tex={'\\pi {\\color{#3c83f6}r}^2'} size={52} color={VIO} />
          </div>
        ) : null;
      })}
      <Tag x={900} y={330} start={L(scene, 5, 0.7)} color={VIO} size={52}>thinner layers</Tag>
      <Eq x={900} y={470} start={L(scene, 5, 0.86)} size={72} tex={'{\\color{#0cc281}V} = \\pi {\\color{#3c83f6}r}^2 \\times {\\color{#f59f0a}h}'} />
      {/* L6 tie-back */}
      {card > 0 && (
        <>
          <div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: card }} />
          <div style={{ position: 'absolute', left: 260, top: 230, width: 1400, height: 470, borderRadius: 48, background: C.card, boxShadow: '0 12px 40px rgba(30,40,80,0.12)', opacity: card, transform: `scale(${popS})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
            <Tex tex={FORM} size={180} />
            <div style={{ fontSize: 66, fontWeight: 900, color: C.ink }}>the base, stacked <span style={{ color: AMB }}>h</span> high</div>
          </div>
          <Chime at={L(scene, 6, 0.85)} />
        </>
      )}
    </>
  );
};
const Lbl2 = () => null;
