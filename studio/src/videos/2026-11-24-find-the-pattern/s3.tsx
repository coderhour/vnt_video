import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Chs } from './choices';
import { CheckRow, Laps, Marker, markerPos, Parts, Place, Reason, Tile, Wheel, divParts, spotAt, type Spot } from './kit';
import { AMB, BLU, Chime, GRN, Say, TICK, Tag, VIO, sq, wf } from './parts';

const Tick: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={0.35} />
  </Sequence>
);

export const LUC = ['1', '3', '4', '7', '11', '18', '29', '47'];
export const REM = [1, 0, 1, 1, 2, 0, 2, 2, 1, 0];
const CH3 = ['12', '14', '15', '16', '20'];
const Q3 = 'Each number is the sum of the two before. How many of the first 60 numbers are multiples of 3?';
const X3 = (k: number) => 210 + k * 150;

// ================================================================= EXAMPLE 3
const Ex3Fig: React.FC<{ t: number[]; q: number; ch: number }> = ({ t, q, ch }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '18px 40px', fontSize: 54, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, q, 12), boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{Q3}</div>
      {LUC.map((s, k) => (
        <div key={k}>
          <Tile cx={X3(k)} cy={470} w={120} t={s} fs={58} ring={k < 2 ? VIO : C.line} o={ease(f, t[k], 10)} scale={0.8 + 0.2 * Math.min(1, pop(f, t[k]))} />
          <Place cx={X3(k)} y={530} t={String(k + 1)} o={ease(f, t[k], 10)} />
        </div>
      ))}
      <Tile cx={X3(8)} cy={470} w={120} t="…" fs={58} o={ease(f, t[7] + 6, 10)} />
      <Chs x={100} y={650} size={64} gap={20} items={CH3.map((c, i) => ({ label: c, start: ch + 5 * i }))} />
    </>
  );
};

export const Ex3: SceneComponent = ({ scene }) => {
  const S = scene;
  const T = sq(S, 0, 'one three four seven eleven eighteen', 'list');
  return <Ex3Fig t={[...T, T[5] + 8, T[5] + 16]} q={4} ch={14} />;
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Ex3Fig t={LUC.map(() => 0)} q={0} ch={0} />
    <Countdown scene={scene} seconds={5} x={1650} y={582} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex3-remainders
const RX = (k: number) => 150 + k * 165;
const Sq: React.FC<{ k: number; cy: number; start: number; fill?: string; ring?: string; size?: number }> = ({ k, cy, start, fill = '#eef0ff', ring = VIO, size = 100 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  return <Tile cx={RX(k)} cy={cy} w={size} h={size} t={String(REM[k])} fs={64} fill={fill} ring={ring} ink={fill === GRN ? '#fff' : C.ink} o={o} scale={0.7 + 0.3 * Math.min(1, pop(f, start))} />;
};

export const Ex3Remainders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const tTiles = [2, 8, 14, 20, 26, 32];
  const tBig = wf(S, 0, 'too');
  const tLens = wf(S, 1, 'remainders');
  const tOut = wf(S, 4, 'keep');
  const r6 = sq(S, 3, 'one zero one one two zero', 'remainders');
  const r4 = sq(S, 4, 'two two one zero', 'remainders');
  const tR = [...r6, ...r4];
  const lens = ease(f, tLens, 22);
  const fade = 1 - ease(f, tOut, 12);
  const tLook = wf(S, 5, 'ninth');
  const flash = ease(f, tLook, 8);
  const place = (k: number) => (k < 6 ? tTiles[k] : tR[k]);
  const SQY = 510;
  return (
    <>
      {/* the numbers */}
      {LUC.slice(0, 6).map((s, k) => <Tile key={k} cx={RX(k)} cy={300} w={120} t={s} fs={58} ring={k < 2 ? VIO : C.line} o={ease(f, tTiles[k], 10) * fade} />)}
      <Tile cx={1480} cy={300} w={720} t="3,461,452,808,002" fs={58} ring={AMB} o={ease(f, tBig, 10) * fade} />
      <Place cx={1480} y={374} t="60" o={ease(f, tBig, 10) * fade} />
      <Tag x={1190} y={146} start={tBig} out={tOut} color={AMB} size={52}>far too big</Tag>
      {/* the ÷ 3 lens */}
      <div style={{ position: 'absolute', left: 74, top: 236, width: 1782, height: 128, boxSizing: 'border-box', border: `7px solid ${AMB}`, borderRadius: 34, background: 'rgba(245,158,11,0.10)', transformOrigin: '0 50%', transform: `scaleX(${lens})`, opacity: lens * fade }} />
      <Say x={110} y={170} w={900} start={tLens} out={tOut} size={56} color={AMB} weight={900}>÷ 3, keep the remainder</Say>
      {/* places + remainders */}
      {REM.map((_, k) => <Place key={k} cx={RX(k)} y={374} t={String(k + 1)} o={ease(f, place(k), 8) * (k < 6 ? 1 : 1)} />)}
      {REM.map((_, k) => {
        const inPair = k === 0 || k === 1 || k === 8 || k === 9;
        return <Sq key={k} k={k} cy={SQY} start={tR[k]} fill={inPair && flash > 0.5 ? GRN : '#eef0ff'} ring={inPair && flash > 0.5 ? '#089a66' : VIO} />;
      })}
      <Stage>
        {REM.map((_, k) => {
          if (k < 6) return null;
          const o = ease(f, tR[k], 10);
          return o <= 0 ? null : (
            <g key={k} opacity={o} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 12">
              <path d={`M ${RX(k - 2)} 575 Q ${(RX(k - 2) + RX(k)) / 2} 650 ${RX(k)} 575`} />
              <path d={`M ${RX(k - 1)} 575 Q ${(RX(k - 1) + RX(k)) / 2} 635 ${RX(k)} 575`} />
            </g>
          );
        })}
      </Stage>
      <Say x={960} y={640} w={1700} align="center" start={wf(S, 2, 'remainder')} out={tOut} size={54} color={VIO} weight={900}>the remainder of a sum depends only on the remainders</Say>
      <Parts x={110} y={720} size={76} parts={[['2+2=4', wf(S, 4, 'two plus two')], ['\\;\\to\\;1', wf(S, 4, 'remainder')]]} />
      <Say x={960} y={740} w={1000} start={tLook} size={64} color={GRN} weight={900}>1, 0 is back!</Say>
      <Chime at={tLook} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-jump
export const W3 = { cx: 1290, cy: 520, R: 165, sr: 50 };
export const Ex3Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const tFold = wf(S, 0, 'every');
  const p = ease(f, tFold, 30);
  const tZero = wf(S, 1, 'zero');
  const sp: [number, number, number] = [wf(S, 3, 'seven'), wf(S, 3, 'fourteen'), 7];
  const hops = sq(S, 3, 'one zero one one', 'go');
  const pos = markerPos(f, 8, -1, sp, hops);
  const tAns = wf(S, 4, 'answer');
  const spots: Spot[] = REM.slice(0, 8).map((r, k) => ({
    t: String(r),
    fill: f >= hops[k] && k < 4 ? AMB : undefined,
    ink: f >= hops[k] && k < 4 ? '#fff' : undefined,
    ring: r === 0 && f >= tZero ? GRN : undefined,
  }));
  const RY = 400;
  return (
    <>
      <Reason y={160} start={wf(S, 0, 'each remainder')} end={wf(S, 1, 'in each')}>built from the two before</Reason>
      {REM.map((r, k) => {
        const to = k < 8 ? spotAt(W3.cx, W3.cy, W3.R, 8, k) : [RX(k), RY];
        const x = RX(k) + (to[0] - RX(k)) * p;
        const y = RY + (to[1] - RY) * p;
        const pair = k === 0 || k === 1 || k === 8 || k === 9;
        const o = k < 8 ? 1 - ease(f, tFold + 24, 8) : 1 - p;
        return (
          <div key={k}>
            <Tile cx={x} cy={y} w={100 - 42 * p} h={100 - 42 * p} t={String(r)} fs={64} fill="#eef0ff" ring={pair && f >= wf(S, 0, 'pair') ? GRN : VIO} o={o} />
            <Place cx={RX(k)} y={RY + 60} t={String(k + 1)} o={o * (1 - p)} />
          </div>
        );
      })}
      <Stage>
        <Wheel {...W3} spots={spots} fs={50} o={ease(f, tFold + 10, 18)} />
        <Marker {...W3} n={8} pos={pos} o={ease(f, sp[0] - 6, 8)} />
      </Stage>
      <Say x={W3.cx} y={206} w={700} align="center" start={wf(S, 1, 'two remainders')} size={56} color={GRN} weight={900}>2 zeros per block</Say>
      <Parts x={90} y={370} size={72} parts={divParts(60, 8, 7, 4, { say: wf(S, 2, 'divided'), q: wf(S, 2, 'seven'), r: wf(S, 2, 'remainder') })} />
      <Parts x={90} y={465} size={72} parts={[['{\\color{#3b82f6}7}\\times2', wf(S, 3, 'seven times')], ['=14', wf(S, 3, 'fourteen')], ['\\quad{\\color{#f59e0b}+1}', wf(S, 3, 'one more')]]} />
      <Parts x={90} y={560} size={72} parts={[['14+{}', wf(S, 4, 'fourteen')], ['{\\color{#f59e0b}1}', wf(S, 4, 'one')], ['={\\color{#21c45d}15}', wf(S, 4, 'fifteen')]]} />
      <Laps center x={W3.cx} y={W3.cy - 45} n={Math.floor(7 * ease(f, sp[0], sp[1] - sp[0]) + 1e-6)} start={sp[0]} />
      {hops.map((h, i) => <Tick key={i} at={h} />)}
      <Chs x={90} y={690} size={56} gap={16} items={CH3.map((c, i) => ({ label: c, start: S.lines[1].from, right: i === 2 ? tAns : undefined }))} />
      <Chime at={tAns} />
      {f >= tAns && <Confetti x={400} y={790} start={tAns} seed={5} />}
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const S = scene;
  const W = { cx: 480, cy: 570, R: 190, sr: 58 };
  const spots: Spot[] = REM.slice(0, 8).map((r) => ({ t: String(r), ring: r === 0 ? GRN : undefined }));
  return (
    <>
      <Parts x={110} y={160} size={72} parts={[['60=8\\times{\\color{#3b82f6}7}+{\\color{#f59e0b}4}', 0]]} />
      <Stage>
        <Wheel {...W} spots={spots} fs={52} />
      </Stage>
      <CheckRow x={900} y={160} w={960} letter="B" v="14" why="forgot the last 4 places" start={wf(S, 0, 'fourteen')} />
      <CheckRow x={900} y={310} w={960} letter="D" v="16" why="8 blocks? only 7 fit in 60" start={wf(S, 0, 'sixteen')} />
      <CheckRow x={900} y={460} w={960} letter="E" v="20" why="60 ÷ 3: not every 3rd one works" start={wf(S, 1, 'twenty')} />
      <CheckRow x={900} y={610} w={960} letter="A" v="12" why="fewer than the 14 in full blocks" start={wf(S, 2, 'twelve')} />
    </>
  );
};

void [BLU, Laps, Tag];
