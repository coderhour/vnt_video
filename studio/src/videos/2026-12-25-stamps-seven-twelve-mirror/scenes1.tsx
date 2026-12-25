import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  A, ChoicePills, Chip, COIN7, DownArrow, Envelope, GridView, L, Lbl, Mk, NEVER, OK, PURPLE, QuestionCard, RED, STARTER, STARTS, Stamp, TICK, TexRow,
  Reveal, ax, ay, gapsAbove, isGapA, win, GAPTXT,
} from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const ok = L(scene, 0, 0.8);
  return (
    <>
      <Envelope x={140} y={150} label="31¢" start={2} color={OK} />
      <Envelope x={1220} y={150} label="41¢" start={6} color={RED} dashed />
      <Stamp x={800} y={230} v={7} start={4} />
      <Stamp x={970} y={230} v={12} start={9} />
      <Stamp x={170} y={340} v={12} start={L(scene, 0, 0.3)} fx={970} fy={230} />
      <Stamp x={320} y={340} v={12} start={L(scene, 0, 0.45)} fx={970} fy={230} />
      <Stamp x={470} y={340} v={7} start={L(scene, 0, 0.6)} fx={800} fy={230} />
      <TexRow x={480} y={560} w={900} tex={'12+12+7=31'} start={L(scene, 0, 0.7)} size={80} color={OK} />
      <Mk x={730} y={310} ok start={ok} size={80} />
      <Mk x={1700} y={110} ok={false} start={L(scene, 1, 0.45)} size={80} />
      <Chip x={1290} y={520} start={L(scene, 1, 0.55)} color={RED} size={56} solid>41¢: no way</Chip>
    </>
  );
};

// ============================================================ question / asked / try1
const Pair: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <>
    <Stamp x={x} y={y} v={7} start={start} w={170} h={110} size={64} />
    <Stamp x={x + 220} y={y} v={12} start={start + 6} w={170} h={110} size={64} />
  </>
);

export const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={110} w={1760} size={54} hl={[NEVER, L(scene, 1, 0.1), L(scene, 1, 0.65)]} />
    <Pair x={170} y={560} start={4} />
    <ChoicePills x={760} y={590} start={(i) => L(scene, 2, 0.18 + i * 0.14)} />
    <Chip x={1520} y={780} start={L(scene, 3, 0.1)} color={PURPLE} size={64} solid>Hi!</Chip>
  </>
);

export const Asked: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={90} w={1760} size={48} hl={[L(scene, 0, 0.05), L(scene, 2, 0.2), NEVER]} />
    <Chip x={100} y={310} start={L(scene, 0, 0.35)} color={COIN7} size={48}>any number of each</Chip>
    <Chip x={720} y={310} start={L(scene, 0, 0.7)} color={PURPLE} size={48}>0 of one kind is OK</Chip>
    <TexRow x={100} y={415} tex={'31=12+12+7'} start={L(scene, 1, 0.05)} size={60} color={OK} />
    <Mk x={760} y={439} ok start={L(scene, 1, 0.2)} size={60} />
    <TexRow x={920} y={415} tex={'41'} start={L(scene, 1, 0.42)} size={60} color={RED} />
    <Chip x={1060} y={415} start={L(scene, 1, 0.55)} color={RED} size={48} solid>gap</Chip>
    <TexRow x={100} y={515} tex={'41\\xrightarrow{-12}29\\xrightarrow{-12}17\\xrightarrow{-12}5'} start={L(scene, 1, 0.7)} size={64} />
    <Chip x={100} y={635} start={L(scene, 1, 0.9)} color={RED} size={48}>none is a multiple of 7</Chip>
    <Chip x={100} y={735} start={L(scene, 2, 0.35)} color={PURPLE} size={56} solid>How many gaps?</Chip>
  </>
);

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={110} w={1240} size={44} />
    <Pair x={140} y={420} start={-999} />
    <ChoicePills x={100} y={610} start={() => 0} always size={46} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ Grid A scenes
const rowShow = (scene: any) => (r: number) => L(scene, 0, 0.05) + r * 14;

export const Sol1Table: SceneComponent = ({ scene }) => (
  <>
    <GridView {...A} show={rowShow(scene)}
      green={(n) => (n % 7 === 5 && n >= 12 ? L(scene, 2, 0.05 + ((n - 12) / 7) * 0.07) : NEVER)}
      rings={[{ n: 12, at: L(scene, 3, 0.15), color: PURPLE }]} />
    <Lbl x={860} y={120} start={L(scene, 0, 0.5)} size={48} color={C.muted} w={900}>amounts 0 to 76, rows of seven</Lbl>
    <Stamp x={880} y={240} v={7} start={L(scene, 1, 0.1)} />
    <DownArrow n={5} start={L(scene, 1, 0.25)} end={L(scene, 2, 0.0)} color={COIN7} />
    <Chip x={1060} y={250} start={L(scene, 1, 0.45)} color={COIN7} size={52}>5 → 12 : +7¢</Chip>
    <Lbl x={860} y={360} start={L(scene, 2, 0.3)} size={56} color={COIN7} w={1000}>works → all below work</Lbl>
    <Chip x={860} y={470} start={L(scene, 3, 0.15)} color={PURPLE} size={56} solid>starter = first that works</Chip>
  </>
);

const GREEN_FINAL = (n: number) => !isGapA(n);
const startAt = (scene: any): Record<number, number> => ({
  0: L(scene, 0, 0.3), 12: L(scene, 2, 0.1), 24: L(scene, 2, 0.4), 36: L(scene, 2, 0.7), 48: L(scene, 3, 0.1), 60: L(scene, 3, 0.4), 72: L(scene, 3, 0.7),
});

export const Sol1Starters: SceneComponent = ({ scene }) => {
  const st = startAt(scene);
  const green = (n: number) => {
    const s = STARTER[n % 7];
    return n >= s ? st[s] + (Math.floor(n / 7) - Math.floor(s / 7)) * 4 : NEVER;
  };
  const f = useCurrentFrame();
  const g4 = ease(f, L(scene, 4, 0.1), 14);
  return (
    <>
      <GridView {...A} show={() => -999} green={green}
        rings={STARTS.slice(1).map((s) => ({ n: s, at: st[s], color: PURPLE }))} />
      <Lbl x={110 + 7 * 96 + 10} y={130} start={L(scene, 0, 0.3)} size={44} color={OK} w={400}>0 = no stamps</Lbl>
      <Stamp x={880} y={210} v={7} start={L(scene, 1, 0.1)} />
      <Lbl x={1040} y={218} start={L(scene, 1, 0.2)} size={52} color={COIN7} w={800}>+7 stays in the column</Lbl>
      <Stamp x={880} y={330} v={12} start={L(scene, 1, 0.55)} />
      <Lbl x={1040} y={338} start={L(scene, 1, 0.65)} size={52} color={PURPLE} w={800}>12 changes the column</Lbl>
      {STARTS.slice(1).map((s, i) => (
        <Lbl key={s} x={1000} y={440 + i * 66} start={st[s]} size={48} color={PURPLE} w={700}>{`${i + 1} × 12 = ${s}`}</Lbl>
      ))}
      {range(7).map((c) => {
        const pl = g4 * Math.max(0, Math.sin(((f - L(scene, 4, 0.1)) - c * 8) / 6));
        return g4 > 0 ? <div key={c} style={{ position: 'absolute', left: 110 + c * 96, top: 120, width: 96, height: 66, borderRadius: 12, boxShadow: `0 0 ${24 * pl}px ${12 * pl}px ${PURPLE}88`, pointerEvents: 'none' }} /> : null;
      })}
      <Chip x={1330} y={620} start={L(scene, 4, 0.3)} color={PURPLE} size={48} solid>7 columns, 7 starters</Chip>
      <Lbl x={1360} y={440} start={L(scene, 5, 0.2)} size={44} color={C.muted} w={520}>0–5 twelves</Lbl>
      <Lbl x={1360} y={495} start={L(scene, 5, 0.25)} size={44} color={C.muted} w={520}>→ other columns</Lbl>
    </>
  );
};
void GREEN_FINAL; void win; void GAPTXT; void ax; void ay;

export const Sol1Count: SceneComponent = ({ scene }) => {
  const redAt = (n: number): number => {
    // frame each gap turns red, by column starter, in spoken order
    const s = STARTER[n % 7];
    const idx = Math.floor(n / 7);
    const cnt = Math.floor(s / 7);
    const base: Record<number, number> = {
      12: L(scene, 1, 0.15), 24: L(scene, 1, 0.55), 36: L(scene, 2, 0.02), 48: L(scene, 2, 0.4), 60: L(scene, 3, 0.02), 72: L(scene, 3, 0.5),
    };
    const span: Record<number, number> = { 12: 0.01, 24: 0.14, 36: 0.07, 48: 0.1, 60: 0.06, 72: 0.07 };
    if (s === 0) return NEVER;
    const line = s === 12 || s === 24 ? 1 : s === 36 || s === 48 ? 2 : 3;
    const fr = base[s] + Math.round(scene.lines[line].frames * span[s] * idx);
    void cnt;
    return fr;
  };
  const countsX = 1020;
  const sums = [
    { t: '1+3+5=9', a: L(scene, 4, 0.05), b: L(scene, 4, 0.3) },
    { t: '9+6=15', a: L(scene, 4, 0.3), b: L(scene, 4, 0.55) },
    { t: '15+8=23', a: L(scene, 4, 0.55), b: L(scene, 4, 0.78) },
  ];
  return (
    <>
      <GridView {...A} show={() => -999} green={(n) => (isGapA(n) ? NEVER : -999)}
        outRed={(n) => (isGapA(n) ? L(scene, 0, 0.4) : NEVER)} red={(n) => (isGapA(n) ? redAt(n) : NEVER)}
        rings={[{ n: 41, at: L(scene, 2, 0.8), end: L(scene, 2, 1), color: C.ink, w: 8 }, { n: 65, at: L(scene, 5, 0.5), color: C.ink, w: 9 }]} />
      {[[12, 1, L(scene, 1, 0.3)], [24, 3, L(scene, 1, 0.9)], [36, 5, L(scene, 2, 0.35)], [48, 6, L(scene, 2, 0.9)], [60, 8, L(scene, 3, 0.45)], [72, 10, L(scene, 3, 0.95)]].map(([s, k, t], i) => (
        <Lbl key={s} x={countsX} y={120 + i * 66} start={t} size={48} color={RED} w={800}>{`above ${s}: ${k} ${k === 1 ? 'gap' : 'gaps'}`}</Lbl>
      ))}
      {sums.map((s, i) => (
        <TexRow key={i} x={countsX} y={560} tex={s.t} start={s.a} end={s.b} size={64} />
      ))}
      <TexRow x={countsX} y={560} tex={'23+10=33'} start={L(scene, 4, 0.78)} size={72} color={OK} />
      <Lbl x={countsX} y={670} start={L(scene, 5, 0.5)} end={L(scene, 6, 0.0) - 8} size={48} color={C.muted} w={800}>1 … 65 … 100</Lbl>
      <Lbl x={countsX} y={740} start={L(scene, 5, 0.7)} end={L(scene, 6, 0.0) - 8} size={48} color={OK} w={800}>no gaps from 66 on</Lbl>
      <ChoicePills x={820} y={730} start={(i) => L(scene, 6, 0.05 + i * 0.05)} size={48} gap={18} greenAt={L(scene, 6, 0.85)} />
      <Reveal x={0} y={0} w={0} tex="" start={NEVER} chimeAt={L(scene, 6, 0.92)} />
    </>
  );
};
void Mk; void TexRow; void ease;
