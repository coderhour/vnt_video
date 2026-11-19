import { useCurrentFrame } from 'remotion';
import { ease, fadeTo } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import {
  AMB, BLU, Brk, CATC, Chime, Chip, Cube1, FormulaCard, G, H, IsoBox, IsoCubes, Lbl, N, OK, SHADES, TAN, TANC, TEAL, Tag, Tx, VIO, mkProj, paintCount, rng, tl, visibleEdges,
  type CubeFill,
} from './parts';

const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
const inBite = (i: number, j: number, k: number) => i >= 6 && j >= 6 && k >= 6;

// ================= intro =================
const bigP = mkProj(10, 10, 10, 36, 960, 470);
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const p = bigP;
  const u = 36;
  const cutT = s(0, 0.3);
  const biteT = s(0, 0.66);
  const gridO = ease(f, cutT, 20);
  const lift = ease(f, biteT, 25);
  return (
    <>
      <Stage>
        <g>
          {f < cutT ? (
            <IsoBox p={p} d={[10, 10, 10]} sw={2.2} />
          ) : (
            <>
              <IsoCubes p={p} n={10} present={(i, j, k) => (f < biteT ? true : !inBite(i, j, k))} gridO={gridO} sw={2.2} />
              {f >= biteT && lift < 1 && <IsoCubes p={p} n={10} present={inBite} gridO={gridO} sw={2.2} dx={70 * lift * (u / 36)} dy={-70 * lift * (u / 36)} opacity={1 - lift} />}
              <IsoBox p={p} d={[10, 10, 10]} fill={false} opacity={1 - lift} sw={2} />
            </>
          )}
        </g>
      </Stage>
      <Chip x={120} y={150} t={cutT} color="#555b6b" size={46}>
        1000 little cubes
      </Chip>
      <Chip x={120} y={250} t={biteT + 10} color={TANC} ink size={46}>
        no paint: over half?
      </Chip>
    </>
  );
};

// ================= hello =================
export const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const q = ease(f, s(0, 0), 26);
  const u = lerp(36, 18, q);
  const p = mkProj(10, 10, 10, u, lerp(960, 1580, q), lerp(470, 300, q));
  const fadeAll = fadeTo(f, s(1, 1.0), 0, 14);
  return (
    <>
      <Stage>
        <g opacity={fadeAll}>
          <IsoCubes p={p} n={10} present={(i, j, k) => !inBite(i, j, k)} sw={u > 30 ? 2.2 : 1.4} />
        </g>
      </Stage>
      <Tag x={120} y={120} t={s(0, 0.05)} size={104} color={C.ink}>
        Painted Cubes
      </Tag>
      <Chip x={120} y={300} t={s(1, 0.1)} color={VIO} size={56}>
        AMC 8: again and again
      </Chip>
      {[3, 2, 1, 0].map((c, i) => (
        <Chip key={c} x={200 + i * 230} y={520} t={s(1, 0.5 + 0.09 * i)} color={CATC[c]} ink={c === 0} size={80}>
          {c}
        </Chip>
      ))}
      <Tag x={1130} y={545} t={s(1, 0.8)} size={52} color={C.muted}>
        painted faces
      </Tag>
    </>
  );
};

// ================= says =================
export const K5P = mkProj(5, 5, 5, 56, 470, 470);
const cornerIdx = (i: number, j: number, k: number) => (i > 0 ? 4 : 0) + (j > 0 ? 2 : 0) + (k > 0 ? 1 : 0);
const E5 = visibleEdges(5);
const edgeIdx5 = (i: number, j: number, k: number) => E5.findIndex((e) => e.cubes.some((c) => c[0] === i && c[1] === j && c[2] === k));

/** The 5-cube, tinted by category as the script names them. `ghost` 0..1 turns it into a 25% ghost. */
export const K5Tinted: React.FC<{ t3: number; t2: number; t1: number; ghost?: number; opacity?: number }> = ({ t3, t2, t1, ghost = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  const fill = (i: number, j: number, k: number): CubeFill => {
    const c = paintCount(5, i, j, k);
    let t: number | undefined;
    if (c === 3) t = i + j + k === 0 ? undefined : t3 + (cornerIdx(i, j, k) - 1) * 9;
    else if (c === 2) {
      const e = edgeIdx5(i, j, k);
      t = e < 0 ? undefined : t2 + e * 11;
    } else if (c === 1) t = t1 + (k === 4 ? 0 : j === 4 ? 1 : 2) * 28;
    return t === undefined ? undefined : { s: SHADES[c], o: ease(f, t, 8) };
  };
  return <IsoCubes p={K5P} n={5} fill={fill} opacity={opacity * (1 - 0.75 * ghost)} />;
};

export const FormulaChips: React.FC<{ s: (i: number, t?: number) => number }> = () => null;

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const p = K5P;
  const ghost = ease(f, s(4, 0.05), 20);
  const core = ease(f, s(4, 0.15), 22);
  const gridPulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(0, 0.62)) / 24)));
  const unitHL = f > s(0, 0.05);
  void unitHL;
  const teal1 = fadeTo(f, s(1, 0), 0, 10);
  const brk4 = ease(f, s(2, 0.55), 12);
  return (
    <>
      <Stage>
        <G t={0}>
          <g>
            <K5Tinted t3={s(1, 0.1)} t2={s(2, 0.08)} t1={s(3, 0.12)} ghost={ghost} />
          </g>
        </G>
        {/* L1 brackets: n along the bottom-right edge and the left vertical edge */}
        <g opacity={ease(f, s(0, 0.2), 14) * teal1}>
          <Brk a={p(0, 5, 0)} b={p(5, 5, 0)} off={[0, 36]} label="n" size={60} gap={1.5} />
          <Brk a={p(0, 5, 0)} b={p(0, 5, 5)} off={[-40, 0]} label="n" size={60} gap={1.2} />
        </g>
        {/* L3: the hidden 8th corner, drawn beside the cube */}
        <G t={s(1, 0.45)} out={s(2, 0.0)}>
          <Cube1 x={880} y={560} u={52} sh={SHADES[3]} ghost={VIO} />
          <Lbl p={[880, 640]} text="hidden" size={40} color={VIO} />
        </G>
        {/* L4: n - 2 between two violet ends */}
        <g opacity={brk4 * fadeTo(f, s(3, 0.0), 0, 10)}>
          <Brk a={p(1, 5, 0)} b={p(4, 5, 0)} off={[0, 36]} label="n − 2" size={52} gap={1.5} />
        </g>
        {/* L6: tan core */}
        {core > 0 && (
          <g opacity={core}>
            <IsoBox p={p} d={[3, 3, 3]} off={[1, 1, 1]} base={TAN} grid sw={2.5} />
            <IsoBox p={p} d={[3, 3, 3]} off={[1, 1, 1]} fill={false} stroke={TANC} sw={4} />
          </g>
        )}
        {/* the cut: grid pulse */}
        {gridPulse > 0 && f < s(1, 0) && (
          <g opacity={gridPulse * 0.9}>
            <IsoBox p={p} d={[5, 5, 5]} fill={false} grid stroke={C.ink} sw={3} />
          </g>
        )}
      </Stage>
      <Tag x={1000} y={280} t={s(0, 0.2)} out={s(1, 0.0)} size={52} color={TEAL}>
        n little cubes on every edge
      </Tag>
      <H t={s(0, 0.82)} out={s(1, 0.0)}>
        <Tx x={1000} y={400} tex={`${N}^3 \\text{ little cubes}`} size={64} />
      </H>
      <Tag x={870} y={690} t={s(1, 0.45)} out={s(2, 0.0)} size={44} color={VIO}>
        4 on top + 4 on bottom = 8
      </Tag>
      <FormulaCard
        ox={1000}
        tRow={[s(1, 0.05), s(2, 0.05), s(3, 0.05), s(4, 0.05)]}
        tCount={[s(1, 0.68), s(2, 0.5), s(3, 0.55), s(4, 0.4)]}
        tTotal={s(4, 0.75)}
        hl={-1}
      />
      <Chip x={1380} y={690} t={s(5, 0.25)} color="#555b6b" size={38}>
        all 6 faces painted
      </Chip>
      <Chip x={1380} y={775} t={s(5, 0.6)} color="#555b6b" size={38}>
        <Tex tex={`${N} \\ge 2`} size={40} color="#fff" />
      </Chip>
    </>
  );
};

// ================= check =================
const K3P = mkProj(3, 3, 3, 100, 470, 470);
const H10C = mkProj(10, 10, 10, 36, 470, 470);
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const swapT = [s(0, 0.28), s(0, 0.37), s(0, 0.48), s(0, 0.58)];
  const k5out = 1 - ease(f, s(0, 0.05), 18);
  const k3in = ease(f, s(0, 0.1), 18) * fadeTo(f, s(1, 0.0), 0, 14);
  const hIn = ease(f, s(1, 0.05), 16);
  const fill3 = (i: number, j: number, k: number): CubeFill => {
    const c = paintCount(3, i, j, k);
    if (c === 0) return undefined;
    const t = swapT[c === 3 ? 0 : c === 2 ? 1 : 2];
    return { s: SHADES[c], o: ease(f, t + 4, 10) };
  };
  return (
    <>
      <Stage>
        {k5out > 0 && (
          <g opacity={k5out}>
            <IsoCubes p={K5P} n={5} opacity={0.25} />
            <IsoBox p={K5P} d={[3, 3, 3]} off={[1, 1, 1]} base={TAN} grid sw={2.5} />
          </g>
        )}
        <g opacity={k3in}>
          <IsoCubes p={K3P} n={3} fill={fill3} sw={3} />
        </g>
        <G t={swapT[3] + 6} out={s(1, 0.0)}>
          <Cube1 x={880} y={600} u={56} sh={TAN} ghost={TAND} />
          <Lbl p={[880, 690]} text="1 inside" size={44} color={TAND} />
        </G>
        {hIn > 0 && (
          <g opacity={hIn}>
            <IsoCubes p={H10C} n={10} present={(i, j, k) => !inBite(i, j, k)} sw={2.2} />
          </g>
        )}
      </Stage>
      <H t={s(0, 0.12)} out={s(1, 0.0)}>
        <Tx x={1000} y={120} tex={`${N} = 3 \\;\\to\\; ${tl('n-2')} = 1`} size={56} />
      </H>
      <FormulaCard
        ox={1000}
        tRow={[-60, -60, -60, -60]}
        tCount={[-60, -60, -60, -60]}
        tTotal={-60}
        swap={swapT}
        totalNum={{ t: s(0, 0.7), tex: `8 + 12 + 6 + 1 = {\\color{${OK}}27} = ${tl('3')}^3` }}
        out={s(1, 0.0)}
      />
      <H t={s(1, 0.12)}>
        <Tx x={1000} y={230} tex={`${N} = 10`} size={72} />
      </H>
      <H t={s(1, 0.42)}>
        <Tx x={1000} y={350} tex={`${tl('(10-2)')}^3 = ${tl('8')}^3 = 512`} size={72} />
      </H>
      <Chip x={1000} y={520} t={s(1, 0.78)} color={OK} size={56}>
        512 of 1000: over half!
      </Chip>
      <Chime at={s(1, 0.93)} />
    </>
  );
};

const TAND = '#a8854a';
void AMB;
void BLU;
void rng;
