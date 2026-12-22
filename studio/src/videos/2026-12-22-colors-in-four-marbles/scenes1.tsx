import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Badge, Bag, Chime, Choices5, Chip, Fly, L, Lbl, MiniHand, Mk, Pinned, PURPLE, QCard, ROWC, Svg, TICK, TRow, TableM, TexRow, Tray, bagAbs, lerp, slotXY, tG, win, ORANGE, Marble, LABELS } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = (k: number) => 10 + k * 16;
  const idx = [0, 4, 1, 8]; // R R W R
  const f2 = L(scene, 0, 0.52), f3 = L(scene, 0, 0.68), l1 = L(scene, 1, 0);
  const phase = f >= l1 ? 3 : f >= f3 ? 2 : f >= f2 ? 1 : 0;
  const hand = ['RRWR', 'WWBB', 'RBBR', 'RWBB'][phase];
  const miss = ['B', 'R', 'W', ''][phase];
  const showMiss = phase > 0 || f >= t0(3) + 18;
  const ts = phase === 0 ? idx.map((_, k) => t0(k) + 16) : phase === 1 ? [f2, f2, f2, f2] : phase === 2 ? [f3, f3, f3, f3] : [l1, l1, l1, l1];
  const bx = [990, 1300, 1610];
  return (
    <>
      <Svg>
        <Bag cx={430} cy={450} sc={1} st={(i) => ({ hide: idx.includes(i) && f >= t0(idx.indexOf(i)) })} />
        <Tray hand={phase === 0 ? hand.split('').map((c, k) => (f >= t0(k) + 16 ? c : ' ')).join('') : hand} t={ts} />
        {idx.map((bi, k) => <Fly key={k} from={bagAbs(bi, 430, 450, 1)} to={slotXY(k)} t0={t0(k)} c={'RRWR'[k]} />)}
        {phase < 3 && showMiss && <Badge x={1300} y={440} c={miss} val={null} dashed />}
        {phase === 3 && ['R', 'W', 'B'].map((c, k) => <Badge key={c} x={bx[k]} y={440} c={c} val={1} op={ease(f, l1 + 6 + k * 6, 8)} />)}
      </Svg>
      <Lbl x={1300} y={150} w={700} align="center" size={44} color={C.muted} start={f2} end={l1}>{phase === 2 ? 'another hand' : 'another hand'}</Lbl>
      <Chip x={720} y={620} start={L(scene, 0, 0.8)} end={l1} color={C.red} solid size={48}>a color goes missing over 40% of the time</Chip>
      <Lbl x={1300} y={520} w={700} align="center" size={92} color={PURPLE} start={l1 + 24}>? colors</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, L(scene, 0, 0.4), 16);
  const sh = [L(scene, 4, 0.1), L(scene, 4, 0.5), L(scene, 5, 0.12), L(scene, 5, 0.42), L(scene, 5, 0.72)];
  return (
    <>
      <QCard x={90} y={100} w={1060} size={46} />
      <Svg><Bag cx={1560} cy={330} sc={0.62} op={o} /></Svg>
      <Choices5 x={110} y={620} start={(i) => sh[i]} size={64} gap={34} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.45);
  const o = ease(f, L(scene, 0, 0.1), 14);
  const n = f >= t0 + 16 ? 11 : 12;
  return (
    <>
      <QCard x={90} y={100} w={1740} size={44} hl={[L(scene, 0, 0.1), L(scene, 1, 0.15)]} />
      <Svg>
        <Bag cx={430} cy={560} sc={0.6} op={o} st={(i) => ({ hide: i === 4 && f >= t0 })} />
        <Tray cx={1300} cy={560} hand={f >= t0 + 16 ? 'R   ' : '    '} t={[t0 + 16, 0, 0, 0]} op={o} />
        <Fly from={bagAbs(4, 430, 560, 0.6)} to={slotXY(0, 1300, 560)} t0={t0} c="R" r0={18} />
      </Svg>
      <Lbl x={430} y={700} w={500} align="center" size={48} color={C.muted} start={L(scene, 0, 0.1)}>{`${n} marbles`}</Lbl>
      <Lbl x={1300} y={655} w={700} align="center" size={44} color={C.red} start={t0 + 20}>it stays out</Lbl>
      <Chip x={830} y={745} start={L(scene, 1, 0.7)} color={PURPLE} solid size={52}>average # of colors in the hand</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1180} size={42} />
    <Choices5 x={110} y={560} start={() => 0} always size={50} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-total
const TX = 1110, TY = 220;
export const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: TRow[] = ROWC.map((c, i) => ({ lab: String(i + 1), color: c, ways: '', tL: L(scene, 1, 0.7 + i * 0.05), tV: NEVER_ }));
  return (
    <>
      <Svg>
        <Bag cx={430} cy={450} sc={1} st={(i) => ({ label: f >= L(scene, 0, 0.1 + i * 0.06) ? LABELS[i] : undefined })} />
      </Svg>
      <TexRow x={700} y={95} tex={'\\binom{12}{4} = 495'} size={92} start={L(scene, 1, 0.12)} end={L(scene, 1, 0.78)} />
      <Pinned start={L(scene, 1, 0.78)} />
      <TableM x={TX} y={TY} rows={rows} tH={L(scene, 1, 0.6)} />
    </>
  );
};
const NEVER_ = 1e9;

// ============================================================ sol1-cases
const BC = { x: 290, y: 500, s: 0.7 };
const rowsCases = (scene: Parameters<SceneComponent>[0]['scene']): TRow[] => [
  { lab: '1', color: ROWC[0], ways: '3', tL: -999, tV: L(scene, 0, 0.85) },
  { lab: '2', color: ROWC[1], ways: '204', tL: -999, tV: L(scene, 4, 0.8) },
  { lab: '3', color: ROWC[2], ways: '288', tL: -999, tV: L(scene, 5, 0.85) },
];
export const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const rw = f >= a(2, 0) && f < a(5, 0);
  const dim = f >= a(6, 0) ? 0.5 : 1;
  const px = [490, 690, 890];
  const slotX = (j: number) => 560 + 150 * j;
  const SY = 380;
  return (
    <>
      <Pinned start={-999} />
      <TableM x={TX} y={TY} rows={rowsCases(scene)} tH={-999} />
      <Svg>
        <Bag cx={BC.x} cy={BC.y} sc={BC.s} st={(i) => {
          const c = 'RWBBRWWBRBWR'[i];
          if (rw) return c === 'B' ? { op: 0.2 } : { glow: true };
          return { op: dim };
        }} />
        {/* L0: three one-colour hands */}
        {['RRRR', 'WWWW', 'BBBB'].map((h, k) => <MiniHand key={k} x={510} y={265 + k * 85} hand={h} op={win(f, a(0, 0.2 + k * 0.2), a(1, 0.05))} />)}
        {/* L3: two crossed hands */}
        {['RRRR', 'WWWW'].map((h, k) => <MiniHand key={k} x={490 + k * 310} y={590} hand={h} op={win(f, a(3, 0.12 + k * 0.12), a(5, 0))} />)}
        {[0, 1].map((k) => <line key={k} x1={478 + k * 310} y1={590} x2={750 + k * 310} y2={590} stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={win(f, a(3, 0.3 + k * 0.15), a(5, 0))} />)}
        {/* L6-8: R R W B in a tray */}
        {f >= a(6, 0) && (
          <g opacity={win(f, a(6, 0.05))}>
            <Tray cx={560 + 225} cy={SY} gap={150} r={46} hand="RRWB" ring={false} t={[a(6, 0.05), a(6, 0.05), a(6, 0.05), a(6, 0.05)]} />
            <rect x={slotX(0) - 78} y={SY - 76} width={150 + 156} height={152} rx={76} fill="none" stroke={PURPLE} strokeWidth={7} strokeDasharray="16 10" opacity={ease(f, a(6, 0.4), 10)} />
          </g>
        )}
      </Svg>
      <Lbl x={510} y={150} size={52} color={C.muted} start={a(0, 0.15)} end={a(1, 0.05)}>one color:</Lbl>
      <Lbl x={810} y={295} size={60} color={ROWC[0]} start={a(0, 0.75)} end={a(1, 0.05)}>3 hands</Lbl>
      {['R+W', 'R+B', 'W+B'].map((s, k) => <Chip key={s} x={490 + k * 200} y={190} start={a(1, 0.35 + k * 0.15)} end={a(5, 0)} color={PURPLE} size={44}>{s}</Chip>)}
      <Chip x={490} y={190} start={a(2, 0.02)} end={a(5, 0)} color={PURPLE} solid size={44}>R+W</Chip>
      <TexRow x={490} y={290} tex={'\\binom{8}{4} = 70'} size={76} start={a(2, 0.45)} end={a(5, 0)} />
      <TexRow x={490} y={420} tex={'70 - 2 = 68'} size={76} start={a(3, 0.5)} end={a(5, 0)} />
      <TexRow x={490} y={670} tex={`3 \\times 68 = 204`} size={84} start={a(4, 0.35)} end={a(5, 0)} />
      <TexRow x={490} y={250} tex={`495 - 3 - 204`} size={76} start={a(5, 0.3)} end={a(6, 0)} />
      <TexRow x={490} y={360} tex={`= 288`} size={100} start={a(5, 0.62)} end={a(6, 0)} />
      <Lbl x={500} y={500} size={52} color={PURPLE} start={a(6, 0.5)} end={a(7, 0)}>one color twice</Lbl>
      {[['\\binom{4}{2} = 6', slotX(0) + 75, 300, 1], ['4', slotX(2), 220, 2], ['4', slotX(3), 220, 3]].map(([t, x, w, j]) => (
        <TexRow key={String(j)} x={x as number} y={SY + 85} w={w as number} tex={String(t)} size={60} color={PURPLE} start={a(7, 0.15 + (j as number) * 0.2)} />
      ))}
      <Lbl x={500} y={SY + 175} size={52} color={PURPLE} start={a(7, 0.15)} end={a(8, 0)}>× 3 colors to choose</Lbl>
      <TexRow x={490} y={600} tex={'3 \\times 6 \\times 4 \\times 4 = 288'} size={68} start={a(8, 0.2)} />
      <Mk x={1530} y={514} ok start={a(8, 0.75)} size={64} />
    </>
  );
};

// ============================================================ sol1-avg
export const Avg: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => L(scene, i, t);
  const rows: TRow[] = [
    { lab: '1', color: ROWC[0], ways: '3', tL: -999, tV: -999, ex: '1 \\times 3', ex2: '3', tE: a(1, 0.15), tE2: a(2, 0.1) },
    { lab: '2', color: ROWC[1], ways: '204', tL: -999, tV: -999, ex: '2 \\times 204', ex2: '408', tE: a(1, 0.45), tE2: a(2, 0.25) },
    { lab: '3', color: ROWC[2], ways: '288', tL: -999, tV: -999, ex: '3 \\times 288', ex2: '864', tE: a(1, 0.75), tE2: a(2, 0.4) },
  ];
  return (
    <>
      <Pinned start={-999} />
      <TableM x={TX} y={TY} rows={rows} tH={-999} tX={a(0, 0.45)} />
      <Lbl x={90} y={130} size={48} color={C.muted} start={a(0, 0.5)}>count the colors in every hand</Lbl>
      <TexRow x={TX} y={600} tex={'3 + 408 + 864 = 1275'} size={60} start={a(2, 0.5)} />
      <TexRow x={90} y={230} tex={'\\dfrac{1275}{495}'} size={84} start={a(3, 0.05)} />
      <TexRow x={380} y={230} tex={'= \\dfrac{15 \\times 85}{15 \\times 33}'} size={72} start={a(3, 0.55)} />
      <TexRow x={90} y={470} tex={`= ${tG('\\dfrac{85}{33}')}`} size={84} start={a(4, 0.12)} />
      <Choices5 x={110} y={720} start={() => a(3, 0.7)} size={52} gap={16} flat green={2} greenT={a(4, 0.9)} />
      <Chime at={scene.lines[4].from + scene.lines[4].frames - 14} />
    </>
  );
};
void [lerp, Marble, ORANGE, range];
