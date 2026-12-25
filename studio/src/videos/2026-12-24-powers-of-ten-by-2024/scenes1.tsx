import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { BL, Box, Card, ChoiceRow, CHIME, GR, L, OR, PillW, Runner, Sfx, Svg, TE, TICK, Trail, W, X, type Mode } from './parts';

// ============================================================ intro (figure A)
const DX = (n: number) => 177 + 18 * (n % 88);
const DY = (n: number) => 330 + 18 * Math.floor(n / 88);
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = L(scene, 1, 0);
  const glow = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - 6) / (g1 - 6))));
  const mix = (a: number, b: number) => Math.round(a + (b - a) * glow);
  const fill = `rgb(${mix(197, 12)},${mix(202, 194)},${mix(214, 129)})`;
  const lit = [[10, 0.12], [100, 0.34], [1000, 0.56]] as const;
  return (
    <>
      <W x={960} y={150} a={2} size={60} center><Tex tex="10,\;100,\;1000,\;10000,\;\dots\;\div\;2024" size={60} /></W>
      <Svg>
        <g fill={fill} opacity={ease(f, 0, 8)}>
          {range(2024).map((n) => <circle key={n} cx={DX(n)} cy={DY(n)} r={5} />)}
        </g>
        {lit.map(([n, t]) => {
          const p = ease(f, L(scene, 1, t), 10);
          return p > 0 ? <g key={n}><circle cx={DX(n)} cy={DY(n)} r={22 * p} fill="rgba(12,194,129,0.25)" /><circle cx={DX(n)} cy={DY(n)} r={9} fill={TE} /></g> : null;
        })}
      </Svg>
      <W x={DX(0)} y={290} a={2} size={32} color={C.muted} center>0</W>
      <W x={DX(2023)} y={742} a={2} size={32} color={C.muted} center>2023</W>
      <W x={DX(10)} y={286} a={L(scene, 1, 0.12)} size={36} color={TE} center>10</W>
      <W x={DX(100) + 22} y={DY(100) - 22} a={L(scene, 1, 0.34)} size={36} color={TE} style={{ background: C.bg, padding: '0 8px', borderRadius: 8 }}>100</W>
      <W x={DX(1000) + 22} y={DY(1000) - 22} a={L(scene, 1, 0.56)} size={36} color={TE} style={{ background: C.bg, padding: '0 8px', borderRadius: 8 }}>1000</W>
      <W x={960} y={760} a={4} size={52} center>2024 possible remainders</W>
    </>
  );
};

// ============================================================ question
const QCard: React.FC<{ scene: Scene; live?: boolean; variant?: boolean }> = ({ scene, live = true, variant }) => {
  const f = useCurrentFrame();
  const m = (i: number, t: number) => (live ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 600, lineHeight: 1.3, ...fadeUp(f, live ? 3 : -99) }}>
      {variant ? (
        <>
          <div>How many <Mark on={m(1, 0.1)}>different remainders</Mark> appear when</div>
          <div style={{ textAlign: 'center', padding: '6px 0' }}><Tex tex="10,\;10^2,\;10^3,\;\dots" size={60} /></div>
          <div>are divided by <Mark on={m(0, 0.55)}>1232</Mark>?</div>
        </>
      ) : (
        <>
          <div>How many <Mark on={m(1, 0.25)}>different remainders</Mark> appear when the numbers</div>
          <div style={{ textAlign: 'center', padding: '6px 0' }}><Mark on={m(0, 0.45)}><Tex tex="10,\;10^2,\;10^3,\;10^4,\;\dots" size={60} /></Mark></div>
          <div>are divided by <Mark on={m(1, 0.6)}>2024</Mark>?</div>
        </>
      )}
    </div>
  );
};

export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <ChoiceRow x={80} y={520} start={(i) => L(scene, 1, 0.75 + i * 0.04)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.05);
  const m = ease(f, L(scene, 1, 0.5), 30);
  const xs = [700, 960, 1220].map((x) => x + (960 - x) * m);
  return (
    <>
      {range(4).map((k) => <Box key={k} cx={250 + 320 * k} cy={260} w={300} h={110} a={t0 + k * 14} text="2024" fill="rgba(12,194,129,0.14)" border={TE} size={56} />)}
      <W x={1450} y={190} a={t0 + 56} size={80} center color={C.muted}>…</W>
      <Box cx={1620} cy={260} w={150} h={110} a={t0 + 70} fill="rgba(60,131,246,0.16)" border={BL} text="" />
      <W x={1620} y={330} a={t0 + 78} size={44} color={BL} center>remainder</W>
      <W x={960} y={430} a={L(scene, 0, 0.7)} size={48} color={C.muted} center>whole copies, then a leftover piece</W>
      {xs.map((x, i) => <Box key={i} cx={x} cy={590} w={170} h={120} a={L(scene, 1, 0.1 + i * 0.1)} text="?" fill="#eef0f6" border="#c5cad6" color={C.muted} size={80} b={i > 0 ? L(scene, 1, 0.5) + 30 : 1e9} />)}
      <PillW x={960} y={690} a={L(scene, 1, 0.72)} color={BL} size={52} center>counts once</PillW>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} live={false} />
    <ChoiceRow x={80} y={520} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ s1-start
export const S1Start: SceneComponent = ({ scene }) => (
  <>
    {[10, 100, 1000].map((n, i) => <W key={n} x={160} y={130 + 100 * i} a={L(scene, 0, 0.3 + 0.17 * i)} size={72}>{n} → leaves {n}</W>)}
    <PillW x={900} y={245} a={L(scene, 0, 0.8)} color={BL} size={50}>smaller than 2024</PillW>
    <X x={160} y={470} tex="10000=4\times2024+1904" size={76} a={L(scene, 1, 0.45)} />
    <X x={160} y={580} tex="4\times2024=8096" size={60} color={C.muted} a={L(scene, 1, 0.3)} />
    <Box cx={1560} cy={590} w={230} h={110} a={L(scene, 1, 0.7)} text="1904" size={64} />
    <W x={1560} y={480} a={L(scene, 1, 0.7)} size={44} color={C.muted} center>10000 → leaves</W>
  </>
);

// ============================================================ s1-machine
export const S1Machine: SceneComponent = ({ scene }) => {
  const e = L(scene, 1, 0);
  const e2 = L(scene, 2, 0);
  return (
    <>
      <Card x={140} y={170} w={620} h={190} a={L(scene, 0, 0.1)} b={e}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.4 }}><Tex tex="100000" size={80} /></div>
      </Card>
      <W x={450} y={375} a={L(scene, 0, 0.12)} b={e} size={40} color={C.muted} center>too big to carry</W>
      <Card x={840} y={170} w={930} h={190} a={L(scene, 0, 0.45)} b={e} border={TE}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex="1904\times10=19040" size={80} /></div>
      </Card>
      <X x={60} y={190} tex="10000=" size={64} a={e + 4} />
      <Box cx={850} cy={225} w={700} h={110} a={e + 8} text="4 × 2024" fill="rgba(12,194,129,0.14)" border={TE} size={56} />
      <Box cx={1400} cy={225} w={400} h={110} a={e + 16} text="1904" size={56} />
      <X x={60} y={390} tex="\times10" size={64} a={L(scene, 1, 0.4)} />
      <Box cx={850} cy={445} w={700} h={110} a={L(scene, 1, 0.45)} text="40 × 2024" fill="rgba(12,194,129,0.14)" border={TE} size={56} />
      <Box cx={1400} cy={445} w={400} h={110} a={L(scene, 1, 0.5)} text="19040" size={56} />
      <PillW x={850} y={525} a={L(scene, 1, 0.75)} color={TE} size={46} center>still whole copies</PillW>
      <X x={140} y={620} tex="19040-9\times2024=19040-18216=824" size={64} a={e2 + 6} />
      <Box cx={1650} cy={655} w={200} h={110} a={e2 + 70} text="824" size={60} />
    </>
  );
};

// ============================================================ s1-list (figure B)
const FILL0 = 5; // cells 0..4 known, 5..23 fill during line 1
export const S1List: SceneComponent = ({ scene }) => {
  const known = [0.08, 0.26, 0.44, 0.62, 0.8];
  const ap = (k: number) => (k < FILL0 ? L(scene, 0, known[k]) : L(scene, 1, 0.05 + (k - FILL0) * 0.0475));
  const g = L(scene, 3, 0.5);
  const lastGlow = L(scene, 1, 0.9);
  return (
    <>
      <Trail ap={ap} mode={() => 'n'} glow={(k) => (k === 23 ? lastGlow : k === 2 ? g : -999)} close={L(scene, 3, 0.4)} />
      <Box cx={1090} cy={465} w={640} h={92} a={L(scene, 0, 0.9)} b={L(scene, 2, 0)} text="× 10, remove 2024s" size={44} fill="#f1f3f9" border="#aab2c3" />
      <X x={300} y={430} tex="1112\times10=11120" size={52} a={L(scene, 2, 0.25)} b={L(scene, 3, 0.05)} />
      <X x={1060} y={430} tex="5\times2024=10120" size={52} a={L(scene, 2, 0.6)} b={L(scene, 3, 0.05)} />
      <X x={960} y={428} tex="11120-10120=1000" size={56} a={L(scene, 3, 0.1)} center />
    </>
  );
};

// ============================================================ s1-count
export const S1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tl = L(scene, 2, 0.05);
  const to = L(scene, 2, 0.5);
  const mode = (k: number): Mode => (k >= 2 ? (f >= tl ? 't' : 'n') : f >= to ? 'o' : 'n');
  const br = (y: number, d: number) => `M364 ${y + d * 12} V${y} H1816 V${y + d * 12}`;
  const bA = L(scene, 2, 0.3);
  return (
    <>
      <Trail ap={() => -99} mode={mode} close={-99} />
      <Runner start={L(scene, 0, 0.25)} dur={L(scene, 0, 0.95) - L(scene, 0, 0.25)} />
      <W x={1090} y={440} a={L(scene, 1, 0.4)} b={bA} size={60} color={C.muted} center>nothing new</W>
      <Svg>
        {ease(f, bA, 14) > 0 && (
          <g opacity={ease(f, bA, 14)} fill="none" stroke={TE} strokeWidth={6} strokeLinecap="round">
            <path d={br(270, 1)} />
            <path d={br(660, -1)} />
          </g>
        )}
      </Svg>
      <W x={1090} y={205} a={bA + 4} size={44} color={TE} center>11</W>
      <W x={1650} y={668} a={bA + 8} size={44} color={TE} center>11</W>
      <W x={1090} y={438} a={bA} size={64} color={TE} center>22 in the loop</W>
      <W x={170} y={400} a={to} size={44} color={OR} center>2 in front</W>
      <X x={540} y={712} tex="22+2=\\phantom{24}" size={80} a={L(scene, 3, 0.05)} />
      <X x={540} y={712} tex="\\phantom{22+2=}24" size={80} color={GR} a={L(scene, 3, 0.5)} />
      <Sfx src={CHIME} a={L(scene, 3, 1)} />
      {f >= L(scene, 3, 0.65) && (
        <div style={{ position: 'absolute', left: 1460, top: 705, width: 135, height: 135, borderRadius: '50%', background: GR, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${ease(f, L(scene, 3, 0.65), 12)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>C ✓</div>
      )}
    </>
  );
};
