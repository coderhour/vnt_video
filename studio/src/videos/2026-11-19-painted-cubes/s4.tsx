import { useCurrentFrame } from 'remotion';
import { ease, fadeTo } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  AMB, BLU, Brk, Chip, Cube1, Ex, FormulaCard, G, H, INK, IsoBox, IsoCubes, Lbl, Line, N, N2, OK, PAINT, RED, SHADES, TAN, TANC, TAND, TEAL, Tag, Tx, VIO,
  mkProj, rng, tl, type CubeFill,
} from './parts';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// ================= traps =================
const K6T = mkProj(6, 6, 6, 40, 470, 540);
const K5D = mkProj(5, 5, 5, 50, 400, 470);

const quad = (p: ReturnType<typeof mkProj>, a: [number, number, number][]) => a.map((v) => p(...v).join(',')).join(' ');

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const A = (t0: number, t1: number) => ease(f, t0, 12) * fadeTo(f, t1, 0, 12);
  const a1 = A(-30, s(2, 0.0));
  const a4 = A(s(2, 0.0), 99999);
  // trap 1 geometry: left vertical edge's six cubes, its top corner and that corner's three edges
  const c0 = K6T(0.5, 5.5, 5.5);
  const ends: [number, number, number][] = [
    [5.5, 5.5, 5.5],
    [0.5, 0.5, 5.5],
    [0.5, 5.5, 0.5],
  ];
  const glow = ease(f, s(1, 0.3), 12);
  // trap 2: a bare face
  const t4a = ease(f, s(2, 0.45), 12);
  const t4b = ease(f, s(2, 0.7), 12);
  const fill4 = (i: number, j: number, k: number): CubeFill => {
    if (i === 4 && j === 4 && k === 4) return { s: SHADES[3], o: t4b };
    if (i === 4 && j === 4 && k === 0) return { s: SHADES[2], o: t4a };
    return undefined;
  };
  return (
    <>
      <Stage>
        {/* trap 1 */}
        <g opacity={a1}>
          <IsoCubes p={K6T} n={6} sw={2.4} />
          {rng(6).map((k) => (
            <polygon key={k} points={quad(K6T, [[0, 6, k], [1, 6, k], [1, 6, k + 1], [0, 6, k + 1]])} fill="none" stroke={RED} strokeWidth={6} strokeLinejoin="round" />
          ))}
          <polygon points={quad(K6T, [[0, 5, 6], [1, 5, 6], [1, 6, 6], [0, 6, 6]])} fill="none" stroke={RED} strokeWidth={6} strokeLinejoin="round" />
          <g opacity={glow}>
            <circle cx={c0[0]} cy={c0[1]} r={34} fill="none" stroke={VIO} strokeWidth={8} />
            {ends.map((e, i) => {
              const b = K6T(...e);
              return <Line key={i} a={[c0[0] + (b[0] - c0[0]) * 0.18, c0[1] + (b[1] - c0[1]) * 0.18]} b={b} color={VIO} w={7} head />;
            })}
          </g>
        </g>
        {/* trap 2 */}
        <g opacity={a4}>
          <IsoCubes p={K5D} n={5} fill={fill4} sw={2.2} />
          <Line a={[130, 722]} b={[670, 722]} color={INK} w={8} />
          <G t={s(2, 0.25)}>
            <Lbl p={[400, 770]} text="bottom: not painted" size={40} color={TAND} stroke={false} />
          </G>
          <g opacity={t4b}>
            <Line a={[440, 470]} b={[790, 350]} color={VIO} w={5} />
          </g>
          <g opacity={t4a}>
            <Line a={[430, 672]} b={[790, 640]} color={BLU} w={5} />
          </g>
        </g>
      </Stage>
      {/* trap 1 rows */}
      <H t={s(0, 0.55)} out={s(2, 0.0)}>
        <Tx x={1000} y={230} tex={`12 \\times 6 = 72`} size={76} color={RED} />
      </H>
      <H t={s(0, 0.55)} out={s(2, 0.0)}>
        <div style={{ position: 'absolute', left: 1500, top: 238 }}>
          <Ex x={0} y={0} t={s(0, 0.6)} size={62} />
        </div>
      </H>
      <H t={s(1, 0.55)} out={s(2, 0.0)}>
        <Tx x={1000} y={380} tex={`12 \\times (6 - 2) = {\\color{${OK}}48}`} size={76} color={OK} />
      </H>
      {/* trap 2 */}
      <Chip x={1000} y={500} t={s(2, 0.6)} color={RED} size={44}>
        count again
      </Chip>
      <Chip x={800} y={300} t={s(2, 0.72)} color={VIO} size={48}>
        3
      </Chip>
      <Chip x={800} y={590} t={s(2, 0.5)} color={BLU} size={48}>
        2
      </Chip>
    </>
  );
};

// ================= tips =================
const BOXP = mkProj(3, 4, 5, 60, 480, 480);
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const bIn = ease(f, s(0, 0.12), 16);
  const lab = ease(f, s(0, 0.3), 14);
  return (
    <>
      <Stage>
        {bIn > 0 && (
          <g opacity={bIn}>
            <IsoBox p={BOXP} d={[3, 4, 5]} opacity={0.3} grid sw={2} />
            <IsoBox p={BOXP} d={[1, 2, 3]} off={[1, 1, 1]} base={TAN} grid sw={2.6} />
            <IsoBox p={BOXP} d={[1, 2, 3]} off={[1, 1, 1]} fill={false} stroke={TANC} sw={4} />
            <g opacity={lab}>
              <Lbl p={[BOXP(1.5, 4, 0)[0] - 36, BOXP(1.5, 4, 0)[1] + 34]} text="3" size={40} />
              <Lbl p={[BOXP(3, 2, 0)[0] + 36, BOXP(3, 2, 0)[1] + 34]} text="4" size={40} />
              <Lbl p={[BOXP(0, 4, 2.5)[0] - 40, BOXP(0, 4, 2.5)[1]]} text="5" size={40} />
              <Line a={[BOXP(2, 2, 2.5)[0] + 4, BOXP(2, 2, 2.5)[1]]} b={[690, BOXP(2, 2, 2.5)[1]]} color={TAND} w={4} />
              <Lbl p={[705, BOXP(2, 2, 2.5)[1]]} text="1 × 2 × 3" size={40} color={TAND} anchor="start" />
            </g>
          </g>
        )}
      </Stage>
      <H t={s(0, 0.55)}>
        <Tx x={1000} y={300} tex={`${tl('(3-2)(4-2)(5-2)')}`} size={60} />
        <Tx x={1000} y={390} tex={`= 1 \\times 2 \\times 3 = 6`} size={64} />
      </H>
    </>
  );
};

// ================= summary =================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const hl = f < s(1, 0.0) ? -1 : f >= s(1, 0.76) ? 3 : f >= s(1, 0.42) ? 2 : f >= s(1, 0.13) ? 1 : 0;
  return (
    <>
      <FormulaCard ox={120} y0={200} pitch={110} tRow={[s(0, 0.2), s(0, 0.25), s(0, 0.3), s(0, 0.35)]} tCount={[s(0, 0.3), s(0, 0.35), s(0, 0.4), s(0, 0.45)]} tTotal={s(0, 0.5)} hl={hl} />
      <Chip x={120} y={112} t={s(0, 0.7)} color="#555b6b" size={40}>
        all 6 faces painted
      </Chip>
      <Tag x={1060} y={320} t={s(2, 0.2)} size={42} color={INK}>
        Ex 1: edges skip their corners
      </Tag>
      <Tag x={1060} y={420} t={s(2, 0.45)} size={42} color={INK}>
        Ex 2: run the face count backwards
      </Tag>
      <Tag x={1060} y={520} t={s(2, 0.7)} size={42} color={INK}>
        Ex 3: roll, then count the opposite
      </Tag>
      <SignOff start={at(scene, 3, 0.1)} text="Peel it, count it, check the total!" />
    </>
  );
};

// ================= thumbnail =================
export const ThumbFig: React.FC = () => {
  const p = mkProj(5, 5, 5, 58, 320, 310);
  return (
    <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
      <IsoCubes p={p} n={5} present={(i, j, k) => !(i >= 3 && j >= 3 && k >= 3)} sw={3} />
      <Brk a={p(0, 5, 0)} b={p(5, 5, 0)} off={[0, 34]} label="n" size={72} gap={1.6} />
    </svg>
  );
};
export const ThumbLines = ['Over Half', 'Get', <span key="n" style={{ color: TAND }}>No Paint?</span>];
export const ThumbChip = 'AMC 8 Formula';
void ThumbFrame;
void C;
void AMB;
void clamp01;
void Cube1;
