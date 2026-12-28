import { Sequence, Audio, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { AM, Card, CHIME, ChoiceRow, Chip, Cross, GR, Lbl, NEVER, P, QCard, Seq, Svg, TexAt, TICK, Tiles, tx, WEND, WF, win } from './parts';

export const NumChip: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; fade?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 150, start, end, fade = NEVER, color = C.violet, size = 56, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * (1 - 0.7 * ease(f, fade, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', opacity: o, background: '#fff', border: `4px solid ${color}`, color: C.ink, borderRadius: 999, padding: '4px 0', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Plain neighbour row: three numbers in fixed cells; per-cell colour, strike-through and a ring. */
export const NbRow: React.FC<{ x: number; y: number; nums: number[]; start: number; end?: number; green?: [number, number][]; cross?: [number, number][]; ring?: [number, number][]; bracket?: [number, number][] }> = ({ x, y, nums, start, end, green = [], cross = [], ring = [], bracket = [] }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const on = (l: [number, number][], n: number) => l.some(([m, a]) => m === n && f >= a);
  const br = bracket.find(([, a]) => f >= a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 540, height: 76, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {br && <div style={{ position: 'absolute', left: br[0] === 0 ? -6 : 170 - 6, top: -4, width: 330, height: 84, boxSizing: 'border-box', border: `5px solid ${C.violet}`, borderRadius: 24, background: C.violetSoft }} />}
      {nums.map((n, k) => {
        const g = on(green, n), c = on(cross, n), r = on(ring, n);
        return (
          <div key={n} style={{ position: 'absolute', left: k * 170, top: 0, width: 150, height: 76, boxSizing: 'border-box', textAlign: 'center', lineHeight: '66px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', color: g ? C.green : c ? C.red : C.ink, textDecoration: c ? 'line-through' : undefined, border: r ? `6px solid ${C.violet}` : '6px solid transparent', borderRadius: 999, background: r ? '#fff' : undefined }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const turn = WF(scene, 0, 'zeros');
  const k = f >= turn ? P : (s: string) => s;
  const three = WF(scene, 1, 'three');
  return (
    <>
      <TexAt x={960} y={150} size={190} start={0} w={1700} tex={tx`25^2-25=6${k('00')}`} />
      <TexAt x={960} y={430} size={140} start={WF(scene, 1, 'which')} w={1700} tex={tx`n^2-n=\ldots${f >= three ? P('000') : '000'}`} />
      <Lbl x={960} y={640} w={1200} align="center" size={72} color={C.red} weight={900} start={three}>THREE zeros?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={135} w={1720} t={[WF(scene, 0, 'two'), WF(scene, 1, 'sum'), WF(scene, 1, 'divisible')]} />
    <ChoiceRow x={100} y={500} show={() => 14} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const e = scene.lines[1].from;
  const ten = WF(scene, 0, 'ten', 1);
  return (
    <>
      <Seq x={920} y={150} size={96} end={e} parts={[[tx`10^2-10`, ten], [tx`=100-10`, WF(scene, 0, 'squared')], [tx`=90`, WF(scene, 0, 'ninety')]]} />
      <Cross x={1640} y={125} start={WF(scene, 0, 'not')} end={e} size={150} />
      <Lbl x={960} y={330} w={1500} align="center" size={56} color={C.red} start={WF(scene, 0, 'not')} end={e}>not a multiple of 1000</Lbl>
      <TexAt x={960} y={170} size={110} start={WF(scene, 1, 'zeros')} w={1500} tex={tx`n^2-n=\ldots${P('000')}`} />
      <Lbl x={960} y={340} w={1700} align="center" size={56} color={C.muted} start={WF(scene, 1, 'least')}>a multiple of 1000 ends in at least three zeros</Lbl>
      <Card x={380} y={520} w={1160} border={C.primary} size={64} align="center" start={WF(scene, 1, 'every')}>find EVERY n, then add them all up</Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={135} w={1250} size={48} t={[0, 0, 0]} />
    <ChoiceRow x={100} y={460} w={1250} size={52} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-idea
export const Sol1Idea: SceneComponent = ({ scene }) => {
  const l = (i: number) => scene.lines[i].from;
  return (
    <>
      <Card x={560} y={170} w={800} size={56} align="center" start={WF(scene, 0, 'nine')} end={l(1)}>2 to 999: 998 numbers</Card>
      <Seq x={960} y={140} size={84} end={l(2)} parts={[[tx`n^2-n`, WF(scene, 1, 'squared')], [tx`=n\cdot n-n\cdot1`, WF(scene, 1, 'times')], [tx`=n(n-1)`, WF(scene, 1, 'before')]]} />
      <Tiles y={330} start={WF(scene, 1, 'neighbors')} end={l(2)} left={tx`n-1`} right={tx`n`} />
      <Tiles y={330} start={l(2)} end={l(3)} left={tx`24`} right={tx`25`} />
      <Seq x={960} y={540} size={84} end={l(3)} parts={[[tx`24\times25`, WF(scene, 2, 'twenty four')], [tx`=6${P('00')}`, WF(scene, 2, 'six')]]} />
      <TexAt x={960} y={660} size={56} color="#8a91a0" start={WF(scene, 2, 'example')} end={l(3)} tex={tx`25^2-25=600`} />
      <TexAt x={960} y={150} size={84} start={WF(scene, 3, 'multiple')} w={1400} tex={tx`\text{a multiple of }1000`} />
      <TexAt x={960} y={300} size={100} start={WF(scene, 3, 'eight')} w={1400} tex={tx`1000=8\times125`} />
      <TexAt x={560} y={470} size={72} start={WF(scene, 3, 'one hundred twenty five') + 10} w={700} tex={tx`8=\textcolor{${C.primary}}{2\cdot2\cdot2}`} />
      <TexAt x={1360} y={470} size={72} start={WF(scene, 3, 'one hundred twenty five') + 20} w={700} tex={tx`125=\textcolor{${C.amber}}{5\cdot5\cdot5}`} />
    </>
  );
};

// ============================================================ sol1-split
const XN = (i: number) => 360 + i * 120;
export const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => scene.lines[i].from;
  const e = WF(scene, 1, 'whole') - 4; // the dots stay up long enough to read
  const o = win(f, 4, e);
  const pairs: [number, number][] = [[3, 4], [4, 5], [5, 6], [9, 10]];
  const times = [WF(scene, 0, 'neighbors'), WF(scene, 0, 'only'), WF(scene, 0, 'apart'), WF(scene, 0, 'so')];
  const k = times.reduce((m, t, i) => (f >= t ? i : m), -1);
  const two = WF(scene, 0, 'two'), five = WF(scene, 0, 'five');
  const swap = WF(scene, 1, 'one hundred twenty five') + 32;
  const both = WF(scene, 2, 'both');
  const m = both - 8;
  return (
    <>
      <Svg>
        <g opacity={o}>
          <path d={`M ${XN(0) - 50} 420 H ${XN(10) + 50}`} stroke={C.muted} strokeWidth={6} />
          {range(11).map((i) => (
            <g key={i}>
              <path d={`M ${XN(i)} 405 V 435`} stroke={C.muted} strokeWidth={5} />
              <text x={XN(i)} y={492} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{i}</text>
              {i % 2 === 0 && <circle cx={XN(i)} cy={350} r={30} fill={C.primary} opacity={ease(f, two + i, 8)} />}
              {i % 5 === 0 && <circle cx={XN(i)} cy={560} r={30} fill={C.amber} opacity={ease(f, five + i, 8)} />}
            </g>
          ))}
          {k >= 0 && <rect x={XN(pairs[k][0]) - 62} y={300} width={XN(pairs[k][1]) - XN(pairs[k][0]) + 124} height={310} rx={30} fill="none" stroke={C.violet} strokeWidth={8} />}
        </g>
      </Svg>
      <Chip x={360} y={170} color={C.primary} solid size={48} start={two} end={e}>multiples of 2</Chip>
      <Chip x={900} y={170} color={C.amber} solid size={48} start={five} end={e}>multiples of 5</Chip>
      <Lbl x={960} y={660} w={1700} align="center" size={48} start={five + 8} end={e}>neighbors never share a color</Lbl>
      <Tiles y={400} start={e} end={m} left={tx`n-1`} right={tx`n`}
        tagsL={[['×8', C.primary, WF(scene, 1, 'eight'), swap], ['×125', C.amber, swap, m]]}
        tagsR={[['×125', C.amber, WF(scene, 1, 'one hundred twenty five'), swap], ['×8', C.primary, swap, m]]} />
      <Lbl x={960} y={600} w={1400} align="center" size={56} color={C.violet} start={swap + 6} end={m}>either way round</Lbl>
      <Tiles y={400} start={m} left={tx`n-1`} right={tx`n`}
        tagsL={[['×8', C.primary, both, undefined, 1], ['×125', C.amber, both + 6, undefined, 0]]} tagsR={[]} />
      <Cross x={1380} y={395} start={both + 20} size={130} />
      <Lbl x={960} y={570} w={1600} align="center" size={56} color={C.red} start={both + 20}>one tile = a multiple of 1000</Lbl>
      <TexAt x={960} y={660} size={56} start={WF(scene, 2, 'nine')} w={1400} tex={tx`1\le n-1<n\le999`} />
    </>
  );
};

// ============================================================ sol1-check
const MULT = [125, 250, 375, 500, 625, 750, 875];
const RY = (i: number) => 356 + i * 88;
export const Sol1Check: SceneComponent = ({ scene }) => {
  const l = (i: number) => scene.lines[i].from;
  const e3 = l(3), e4 = l(4);
  const g376 = WF(scene, 2, 'seventy six'), g624 = WF(scene, 2, 'twenty four'), xs = g624 + 26;
  const big = WF(scene, 2, 'bigger');
  const rows: [number, number[], [number, number][], [number, number][]][] = [
    [125, [124, 125, 126], [], [[124, xs], [126, xs]]],
    [375, [374, 375, 376], [[376, g376]], [[374, xs]]],
    [625, [624, 625, 626], [[624, g624]], [[626, xs]]],
    [875, [874, 875, 876], [], [[874, xs], [876, xs]]],
  ];
  return (
    <>
      {MULT.map((m, i) => (
        <NumChip key={m} x={375 + i * 170} y={190} start={WF(scene, 0, 'multiples') + i * 3} end={e3} fade={m % 250 === 0 ? WF(scene, 0, 'out') : NEVER}>{m}</NumChip>
      ))}
      <Lbl x={960} y={290} w={1700} align="center" size={48} color={C.muted} start={WF(scene, 0, 'because')} end={l(2)}>250, 500, 750: odd neighbors, so no 8</Lbl>
      {rows.map(([m, nums, gr, cr], i) => (
        <NbRow key={m} x={140} y={RY(i)} nums={nums} start={WF(scene, 1, 'four') + i * 22} end={e4} green={gr} cross={cr}
          ring={m === 375 ? [[376, big]] : m === 625 ? [[625, big]] : []} bracket={m === 375 ? [[1, big - 20]] : m === 625 ? [[0, big - 20]] : []} />
      ))}
      <TexAt x={700} y={RY(1)} w={420} align="left" size={52} start={g376} end={e3} tex={tx`${GR(tx`376=8\times47`)}`} />
      <TexAt x={700} y={RY(2)} w={420} align="left" size={52} start={g624} end={e3} tex={tx`${GR(tx`624=8\times78`)}`} />
      <TexAt x={700} y={RY(1)} w={1000} align="left" size={52} start={WF(scene, 3, 'three')} end={e4} tex={tx`376\times375=141${P('000')}\;\to\;n=376`} />
      <TexAt x={700} y={RY(2)} w={1000} align="left" size={52} start={WF(scene, 3, 'six')} end={e4} tex={tx`625\times624=390${P('000')}\;\to\;n=625`} />
      <Seq x={960} y={250} size={110} parts={[[tx`376+625`, WF(scene, 4, 'three')], [tx`=1001`, WF(scene, 4, 'one')]]} />
      <ChoiceRow x={150} y={460} w={1440} size={64} show={() => WF(scene, 4, 'one')} lit={(i) => (i === 2 ? WF(scene, 4, 'choice') : NEVER)} />
      <Answer x={1730} y={380} value="C" start={WEND(scene, 4)} chime={CHIME} />
    </>
  );
};
void [Sequence, Audio, AM, Tex];
