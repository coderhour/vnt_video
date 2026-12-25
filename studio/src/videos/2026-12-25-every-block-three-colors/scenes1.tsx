import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Blk, Chip, Choices, Grid, L, Lbl, Mk, PURPLE, QCard, Svg, TICK, V1, win } from './parts';

const X = ['RW', 'WR', 'BB', 'RW'];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0.35), l1 = L(scene, 1, 0);
  return (
    <>
      <Svg>
        <Grid x={600} y={200} cols={X} />
        <Blk x={600} y={200} w={360} h={360} op={ease(f, l1, 10)} />
      </Svg>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 640, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', opacity: ease(f, l0, 12) }}>
        <Tex tex="3 \times 3 \times 3 \times 3 \times 3 \times 3 \times 3 \times 3 =" size={60} />
        <span style={{ fontSize: 64, fontWeight: 900, position: 'relative' }}>
          6,561
          <span style={{ position: 'absolute', left: -6, top: 36, height: 8, width: `${ease(f, l1 + 20, 14) * 106}%`, background: C.ink, borderRadius: 4 }} />
        </span>
        <span style={{ fontSize: 64, fontWeight: 900 }}>paintings</span>
      </div>
      <Chip x={90} y={330} start={l1 + 8} color={C.red} solid size={56}>no blue!</Chip>
      <Mk x={420} y={332} ok={false} start={l1 + 8} size={64} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0.1);
  const sh = [L(scene, 3, 0.04), L(scene, 3, 0.37), L(scene, 3, 0.7), L(scene, 4, 0.06), L(scene, 4, 0.52)];
  const sw = (k: number) => 1 + 0.12 * win(f, l1 + k * 10, l1 + k * 10 + 20);
  return (
    <>
      <QCard x={90} y={126} w={1740} size={44} hl={[L(scene, 0, 0.6), L(scene, 1, 0.45)]} />
      <Svg>
        <Grid x={620} y={370} s={140} cols={['  ', '  ', '  ', '  ']} op={ease(f, L(scene, 0, 0.3), 14)} />
        <Blk x={620} y={370} w={280} h={280} op={ease(f, l1, 10)} />
        {['R', 'W', 'B'].map((c, k) => (
          <g key={c} opacity={ease(f, L(scene, 0, 0.75) + k * 8, 10)} transform={`translate(${1360 + k * 130} 460) scale(${sw(k)})`}>
            <rect x={-50} y={-50} width={100} height={100} fill={c === 'R' ? '#ef4343' : c === 'W' ? '#fff' : '#3b82f6'} stroke="#333" strokeWidth={4} />
            <text y={18} textAnchor="middle" fontSize={56} fontWeight={900} fill={c === 'W' ? '#555' : '#fff'}>{c}</text>
          </g>
        ))}
      </Svg>
      <Lbl x={590} y={460} w={200} align="right" start={L(scene, 0, 0.5)} size={52} color={C.muted}>2 rows</Lbl>
      <Lbl x={900} y={670} w={600} align="center" start={L(scene, 0, 0.5)} size={52} color={C.muted}>4 columns</Lbl>
      <Lbl x={1560} y={580} w={600} align="center" start={l1 + 20} size={64} color={PURPLE}>How many ways?</Lbl>
      <Choices x={100} y={756} start={(i) => sh[i]} size={56} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [L(scene, 0, 0.12), L(scene, 0, 0.45), L(scene, 0, 0.78)];
  const l1 = L(scene, 1, 0);
  const idx = f >= l1 ? 0 : f >= t[2] ? 2 : f >= t[1] ? 1 : f >= t[0] ? 0 : -1;
  const bx = [600, 780, 960];
  return (
    <>
      <Svg>
        <Grid x={600} y={200} cols={V1} />
        {f < l1 && [0, 1, 2].map((k) => k < idx && <Blk key={k} x={bx[k]} y={200} w={360} h={360} dash op={0.28} sw={5} />)}
        {idx >= 0 && <Blk x={bx[idx]} y={200} w={360} h={360} />}
      </Svg>
      <Lbl x={960} y={620} w={700} align="center" start={t[2]} end={l1} size={64} color={PURPLE}>3 blocks</Lbl>
      <Mk x={718} y={318} ok start={l1 + 14} size={56} />
      <Mk x={718} y={498} ok start={l1 + 34} size={56} />
      <Mk x={898} y={318} ok start={l1 + 54} size={56} />
      <Mk x={898} y={498} ok start={L(scene, 1, 0.62)} size={56} />
      <Chip x={800} y={590} start={L(scene, 1, 0.5)} color={PURPLE} size={52}>free</Chip>
      <Lbl x={1360} y={340} w={520} start={L(scene, 1, 0.7)} size={52} color={C.ink}>the two B's match,<br />and that's fine</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={100} y={126} w={1200} size={40} />
      <Svg><Grid x={100} y={412} s={120} cols={['  ', '  ', '  ', '  ']} op={ease(f, 5, 10)} /></Svg>
      <Choices x={100} y={730} start={() => 0} always size={52} />
      <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
    </>
  );
};
