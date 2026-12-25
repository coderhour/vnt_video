import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ArcArrow, CHIME, Choices5, Chip, DieFace, Lbl, NEVER, QCard, Svg, Table, TexAt, TICK, TX, Track, win } from './parts';

const L = at;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h2 = L(scene, 0, 0.65);
  return (
    <>
      <Svg>
        <Track y={560} hops={[{ a: 0, b: 3, at: L(scene, 0, 0.3) }, { a: 3, b: 5, at: h2 }]} lit={[{ k: 6, at: L(scene, 1, 0.3), color: C.violet }, { k: 7, at: L(scene, 1, 0.3), color: C.violet }]} />
        <DieFace cx={170} cy={330} s={130} v={f < h2 ? 3 : 2} />
      </Svg>
      <Lbl x={TX(6)} y={380} w={160} align="center" size={90} color={C.violet} start={L(scene, 1, 0.35)}>?</Lbl>
      <Lbl x={TX(7)} y={380} w={160} align="center" size={90} color={C.violet} start={L(scene, 1, 0.35)}>?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg><Track y={720} ring={{ k: 6, at: L(scene, 2, 0.55), color: C.green }} /></Svg>
    <QCard x={110} y={110} w={1700} size={46} marks={[L(scene, 0, 0.6), L(scene, 1, 0.45), L(scene, 2, 0.5)]} />
    <Choices5 x={110} y={380} light={{ 0: L(scene, 3, 0.15), 1: L(scene, 3, 0.4), 4: L(scene, 3, 0.7), 2: L(scene, 4, 0.15), 3: L(scene, 4, 0.55) }} />
    <Chip x={660} y={545} color={C.violet} size={52} start={L(scene, 4, 0.75)}>wait for it</Chip>
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = L(scene, 1, 0), e2 = L(scene, 2, 0);
  return (
    <>
      <Svg>
        <Track
          y={560}
          hops={[
            { a: 0, b: 2, at: L(scene, 0, 0.12), end: e1 }, { a: 2, b: 5, at: L(scene, 0, 0.25), end: e1 }, { a: 5, b: 6, at: L(scene, 0, 0.38), color: C.green, end: e1 },
            { a: 0, b: 4, at: L(scene, 1, 0.2), end: e2 }, { a: 4, b: 9, at: L(scene, 1, 0.4), color: C.red, end: e2 },
          ]}
          lit={[
            { k: 2, at: L(scene, 0, 0.55), color: C.violet, end: e1 }, { k: 5, at: L(scene, 0, 0.66), color: C.violet, end: e1 }, { k: 6, at: L(scene, 0, 0.78), color: C.green, end: e1 },
            { k: 4, at: L(scene, 1, 0.35), color: C.violet, end: e2 }, { k: 9, at: L(scene, 1, 0.7), color: C.violet, end: e2 },
          ]}
        />
        <ArcArrow x1={260} y1={740} x2={1640} y2={740} lift={0} prog={ease(f, L(scene, 2, 0.4), 30)} o={ease(f, L(scene, 2, 0.3), 8)} />
      </Svg>
      <Chip x={TX(6) - 55} y={250} color={C.green} solid size={56} start={L(scene, 0, 0.82)} end={e1}>hit</Chip>
      <Lbl x={TX(6)} y={640} w={400} align="center" size={52} color={C.red} start={L(scene, 1, 0.65)} end={e2}>jumped over</Lbl>
      <Lbl x={960} y={770} w={600} align="center" size={56} color={C.violet} start={L(scene, 2, 0.45)}>only up</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={100} w={1700} size={44} />
    <Choices5 x={110} y={350} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-ways
export const SolWays: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dieO = ease(f, L(scene, 1, 0.2), 8) * (1 - ease(f, L(scene, 2, 0), 8));
  const pairs = ['(1,5)', '(2,4)', '(3,3)', '(4,2)', '(5,1)'];
  return (
    <>
      <Table y={275} step={170} size={56} cols={[260, 560, 900]} headAt={L(scene, 0, 0.1)} rows={[{ n: '1', w: '1', c: '\\dfrac16', at: L(scene, 1, 0.4) }, { n: '2', w: '5', c: '\\dfrac1{36}', at: L(scene, 3, 0.3) }]} />
      <Chip x={1340} y={140} color={C.green} solid size={56} start={L(scene, 0, 0.55)}>add up to 6</Chip>
      <Svg><DieFace cx={1500} cy={360} s={140} v={6} o={dieO} /></Svg>
      {pairs.map((p, i) => <TexAt key={p} x={1500} y={250 + 85 * i} w={300} size={56} start={L(scene, 2, 0.22 + 0.14 * i)} tex={p.replace(/\((\d),(\d)\)/, '($1,\\,$2)')} />)}
      <TexAt x={1500} y={700} w={760} size={56} start={L(scene, 3, 0.55)} tex={'\\dfrac16\\times\\dfrac16=\\dfrac1{36}'} />
    </>
  );
};

// ============================================================ sol1-gaps
const DX = (k: number) => 310 + 200 * k;
const GX = (g: number) => 210 + 200 * g;
const DY = 270;
type Cut = { g: number; at: number; end?: number; o?: number };
export const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const cuts: Cut[] = [
    { g: 1, at: L(scene, 1, 0.2), end: l2 }, { g: 4, at: L(scene, 1, 0.4), end: l2 },
    ...[1, 2, 3, 4, 5].map((g) => ({ g, at: L(scene, 2, 0.1), end: L(scene, 2, 0.5), o: 0.3 })),
    { g: 1, at: L(scene, 2, 0.5), end: l3 },
    ...[2, 3, 4, 5].map((g) => ({ g, at: L(scene, 2, 0.6), end: l3, o: 0.3 })),
    { g: 1, at: L(scene, 3, 0.2), end: l4 }, { g: 4, at: L(scene, 3, 0.2), end: l4 },
    ...[1, 3, 5].map((g) => ({ g, at: L(scene, 4, 0.2), end: l5 })),
    ...[1, 2, 3, 4].map((g) => ({ g, at: L(scene, 5, 0.1), end: L(scene, 5, 0.55) })),
    ...[1, 2, 3, 4, 5].map((g) => ({ g, at: L(scene, 5, 0.6) })),
  ];
  const whole = [{ g: 2, at: L(scene, 4, 0.4), end: l5 }, { g: 4, at: L(scene, 4, 0.4), end: l5 }, { g: 5, at: L(scene, 5, 0.12), end: L(scene, 5, 0.55) }];
  const grp = (txt: string, x: number) => <Lbl key={x} x={x} y={335} w={120} align="center" size={52} color={C.violet} start={L(scene, 1, 0.55)} end={l2}>{txt}</Lbl>;
  return (
    <>
      <Svg>
        {[1, 2, 3, 4, 5].map((g) => <line key={g} x1={DX(g - 1)} y1={DY} x2={DX(g)} y2={DY} stroke="#cfd3df" strokeWidth={8} />)}
        {whole.map((w) => <line key={w.g} x1={DX(w.g - 1)} y1={DY} x2={DX(w.g)} y2={DY} stroke={C.green} strokeWidth={16} strokeLinecap="round" opacity={win(f, w.at, w.end)} />)}
        {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={DX(k)} cy={DY} r={34} fill={C.violet} />)}
        {cuts.map((c, i) => <rect key={i} x={GX(c.g) - 7} y={DY - 62} width={14} height={124} rx={7} fill={C.amber} opacity={win(f, c.at, c.end) * (c.o ?? 1)} />)}
      </Svg>
      {[1, 2, 3, 4, 5].map((g) => <Lbl key={g} x={GX(g)} y={155} w={80} align="center" size={44} color={C.muted} start={L(scene, 0, 0.3 + 0.12 * g)}>{g}</Lbl>)}
      {grp('1', DX(0))}{grp('3', DX(2))}{grp('2', DX(4.5))}
      <TexAt x={1640} y={225} w={480} size={56} start={L(scene, 1, 0.7)} end={l2} tex={'1+3+2=6'} />
      <Lbl x={100} y={350} w={800} size={46} color={C.amber} start={L(scene, 2, 0.1)} end={L(scene, 2, 0.5)}>first cut: 5 choices</Lbl>
      <Lbl x={100} y={350} w={800} size={46} color={C.amber} start={L(scene, 2, 0.55)} end={l3}>second cut: 4 choices</Lbl>
      <TexAt x={1640} y={225} w={480} size={56} start={L(scene, 3, 0.1)} end={L(scene, 3, 0.55)} tex={'5\\times4=20'} />
      <TexAt x={1640} y={225} w={480} size={56} start={L(scene, 3, 0.6)} end={l4} tex={'20\\div2=10'} />
      <Lbl x={310} y={350} w={1100} size={44} color={C.muted} start={L(scene, 3, 0.25)} end={l4}>cut gap 1 then 4 = cut gap 4 then 1</Lbl>
      <Lbl x={310} y={350} w={1100} size={46} color={C.green} start={L(scene, 4, 0.45)} end={l5}>2 gaps stay whole</Lbl>
      <Lbl x={310} y={350} w={1100} size={46} color={C.green} start={L(scene, 5, 0.15)} end={L(scene, 5, 0.55)}>1 gap stays whole</Lbl>
      <Lbl x={310} y={350} w={1100} size={46} color={C.amber} start={L(scene, 5, 0.62)}>every gap cut: 1, 1, 1, 1, 1, 1</Lbl>
      <Table y={470} step={58} size={48} cols={[260, 560, 900]} headAt={-100} rows={[
        { n: '1', w: '1', c: '1/6', at: -100 }, { n: '2', w: '5', c: '1/36', at: -100 },
        { n: '3', w: '10', at: L(scene, 3, 0.85) }, { n: '4', w: '10', at: L(scene, 4, 0.8) }, { n: '5', w: '5', at: L(scene, 5, 0.35) }, { n: '6', w: '1', at: L(scene, 5, 0.8) },
      ]} />
    </>
  );
};

// ============================================================ sol1-add
export const SolAdd: SceneComponent = ({ scene }) => {
  const ways = [1, 5, 10, 10, 5, 1];
  const mk = L(scene, 2, 1);
  return (
    <>
      <Table y={180} step={70} size={50} cols={[230, 430, 670]} headAt={-100} rows={ways.map((w, i) => ({ n: String(i + 1), w: String(w), c: i === 0 ? '1/6' : `1/6^${i + 1}`, at: -100, cAt: L(scene, 0, 0.08 + 0.09 * i) }))} />
      <TexAt x={1440} y={120} w={880} size={56} start={L(scene, 0, 0.62)} end={L(scene, 1, 0)} tex={'\\dfrac16+\\dfrac5{6^2}+\\dfrac{10}{6^3}'} />
      <TexAt x={1440} y={270} w={880} size={56} start={L(scene, 0, 0.78)} end={L(scene, 1, 0)} tex={'+\\dfrac{10}{6^4}+\\dfrac5{6^5}+\\dfrac1{6^6}'} />
      <TexAt x={1440} y={330} w={880} size={56} start={L(scene, 1, 0.1)} tex={'6^6=46656'} />
      <TexAt x={1420} y={470} w={880} size={48} start={L(scene, 1, 0.55)} tex={'\\dfrac{7776+6480+2160+360+30+1}{46656}'} />
      <TexAt x={1440} y={90} w={880} size={48} color={C.muted} start={L(scene, 1, 0.25)} tex={'7776=1\\cdot6^5,\\ 6480=5\\cdot6^4'} />
      <TexAt x={1440} y={160} w={880} size={48} color={C.muted} start={L(scene, 1, 0.3)} tex={'2160=10\\cdot6^3,\\ 360=10\\cdot6^2'} />
      <TexAt x={1440} y={230} w={880} size={48} color={C.muted} start={L(scene, 1, 0.35)} tex={'30=5\\cdot6,\\ 1=1'} />
      <TexAt x={330} y={640} w={600} size={64} start={L(scene, 2, 0.35)} tex={'\\dfrac{16807}{46656}'} />
      <Answer x={850} y={700} value="C" start={mk} chime={CHIME} />
      <Confetti x={850} y={700} start={mk} seed={7} />
    </>
  );
};
void [NEVER];
