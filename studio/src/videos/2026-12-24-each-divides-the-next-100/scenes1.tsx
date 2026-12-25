import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, CA, CB, CC, Card, Cuts, CHIME, Choices5, Chip, Item, Items, Lbl, Mk, NEVER, QCard, RunTable, TICK, TexAt, win } from './parts';

const L = at;

// ============================================================ intro
const BigCard: React.FC<{ cx: number; color: string; txt: React.ReactNode; name: string; flip?: number; txt2?: React.ReactNode }> = ({ cx, color, txt, name, flip = NEVER, txt2 }) => {
  const f = useCurrentFrame();
  const p = ease(f, flip, 14);
  const sx = Math.abs(Math.cos(p * Math.PI));
  const shown = p > 0.5 && txt2 !== undefined ? txt2 : txt;
  return (
    <>
      <div style={{ position: 'absolute', left: cx - 120, top: 230, width: 240, height: 300, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `8px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color, boxShadow: '0 8px 28px rgba(30,40,80,0.1)', transform: `scaleX(${sx})` }}>{shown}</div>
      <div style={{ position: 'absolute', left: cx - 150, top: 545, width: 300, textAlign: 'center', fontSize: 44, fontWeight: 900, color }}>{name}</div>
    </>
  );
};
export const Intro: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <BigCard cx={480} color={CA} txt="3" txt2="4" flip={l1} name="a first" />
      <BigCard cx={820} color={CB} txt="?" name="b middle" />
      <BigCard cx={1160} color={CC} txt="?" name="c last" />
      <Lbl x={650} y={320} w={80} align="center" size={110} color={C.muted} start={2}>+</Lbl>
      <Lbl x={990} y={320} w={80} align="center" size={110} color={C.muted} start={2}>+</Lbl>
      <Lbl x={1330} y={340} w={400} size={100} color={C.ink} start={2}>= 100</Lbl>
      <Lbl x={480} y={640} w={500} align="center" size={50} color={C.red} start={L(scene, 0, 0.5)} end={l1}>no answers</Lbl>
      <Lbl x={480} y={640} w={560} align="center" size={50} color={C.green} start={l1 + 14}>the most answers</Lbl>
      <Lbl x={960} y={760} w={1400} align="center" size={56} color={C.ink} start={4}>each one divides the next</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [0.1, 0.3, 0.5, 0.68, 0.86].map((t) => L(scene, 3, t));
  return (
    <>
      <QCard x={110} y={150} w={1700} t={[L(scene, 2, 0.75), L(scene, 1, 0.1), L(scene, 1, 0.55), L(scene, 2, 0.12), L(scene, 2, 0.45)]} />
      <Choices5 x={110} y={560} show={() => L(scene, 3, 0.02)} light={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
const Eq: React.FC<{ x: number; start: number; end?: number; tex: string; color?: string }> = ({ x, start, end, tex, color }) => (
  <TexAt x={x} y={735} w={560} size={56} start={start} end={end} tex={tex} color={color} />
);
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const l2 = L(scene, 2, 0);
  return (
    <>
      <TexAt x={120} y={170} w={900} align="left" size={64} start={L(scene, 0, 0.05)} tex={'a \\mid b \\;=\\; b \\text{ is a multiple of } a'} />
      <TexAt x={120} y={290} w={900} align="left" size={64} start={L(scene, 0, 0.55)} tex={'b \\mid c \\;=\\; c \\text{ is a multiple of } b'} />
      <Bar start={l1 + 4} end={l2} segs={[{ v: 4, color: CA, name: 'a' }, { v: 8, color: CB, name: 'b' }, { v: 88, color: CC, name: 'c' }]} />
      <Eq x={380} start={L(scene, 1, 0.35)} end={l2} tex={'8 = 2 \\times 4'} />
      <Eq x={900} start={L(scene, 1, 0.55)} end={l2} tex={'88 = 11 \\times 8'} />
      <Eq x={1450} start={L(scene, 1, 0.8)} end={l2} tex={'4 + 8 + 88 = 100'} />
      <div style={{ opacity: win(f, 0, l2) }}><Mk x={1740} y={735} ok start={L(scene, 1, 0.85)} /></div>
      <Bar start={l2 + 4} segs={[{ v: 20, color: CA, name: 'a' }, { v: 40, color: CB, name: 'b' }, { v: 40, color: CC, name: 'c' }]} />
      <Eq x={380} start={L(scene, 2, 0.15)} tex={'40 = 2 \\times 20'} />
      <Eq x={900} start={L(scene, 2, 0.3)} tex={'40 = 1 \\times 40'} />
      <Eq x={1450} start={L(scene, 2, 0.5)} tex={'20 + 40 + 40 = 100'} />
      <Mk x={1740} y={735} ok start={L(scene, 2, 0.6)} />
      <Chip x={760} y={820} color={C.green} start={L(scene, 2, 0.7)}>equal is fine</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1200} size={44} t={[0, 0, 0, 0, 0]} />
    <Choices5 x={100} y={560} w={1200} size={58} show={() => 0} light={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-start
const U = 14;
const X0 = 260;
export const SolStart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0);
  const l4 = L(scene, 4, 0);
  const bx = (v: number) => X0 + v * U;
  // cut lines: b into 4s (inside b: 316..428), c into 8s then 4s
  const cutB = [bx(4) + 56];
  const cutC8 = range(10).map((k) => bx(12) + 112 * (k + 1));
  const cutC4 = range(21).map((k) => bx(12) + 56 * (k + 1)).filter((x) => !cutC8.includes(x));
  const barO = (1 - ease(f, l3, 10) * 0.55) * (1 - ease(f, l4 - 6, 10));
  return (
    <>
      <div style={{ opacity: barO }}>
        <Bar start={2} segs={[{ v: 4, color: CA, name: 'a' }, { v: 8, color: CB, name: 'b' }, { v: 88, color: CC, name: 'c' }]} hideNums={f > L(scene, 0, 0.1)} />
        <Cuts xs={cutB} t0={L(scene, 0, 0.3)} t1={L(scene, 0, 0.6)} />
        <Cuts xs={cutC8} t0={L(scene, 1, 0.2)} t1={L(scene, 1, 0.5)} />
        <Cuts xs={cutC4} t0={L(scene, 1, 0.6)} t1={L(scene, 1, 0.9)} />
      </div>
      <Lbl x={X0} y={470} w={1400} size={44} color={C.muted} start={L(scene, 2, 0.1)} end={l4 - 6}>25 equal tiles of 4</Lbl>
      <TexAt x={X0} y={722} w={900} align="left" size={64} start={L(scene, 2, 0.5)} end={l4 - 6} tex={'a \\mid 100'} />
      <Card x={120} y={190} w={1000} start={l3 + 6} end={l4 - 6} border={C.red} size={46}>
        <div>3 + 3 + 3 + …</div>
        <div><Tex tex={'33 \\times 3 = 99'} size={52} /> <span style={{ color: C.red }}>1 left over</span></div>
      </Card>
      <Lbl x={X0 + 300} y={738} w={900} size={44} color={C.red} start={L(scene, 3, 0.55)} end={l4 - 6}>a = 3 can't work</Lbl>
      <RunTable t0={l4 + 4} stagger={6} />
    </>
  );
};

// ============================================================ sol1-one
const W7 = { x0: 150, u: 7, y: 230, h: 80 };
export const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const tiles = [{ v: 33, color: CB, name: 'b' }, { v: 33, color: CC }, { v: 33, color: CC }];
  const it = (v: string, i: number): Item => ({ v, t: L(scene, 2, 0.2 + i * 0.1), strike: v === '99' ? L(scene, 3, 0.35) : undefined, ring: v === '3' ? L(scene, 4, 0.6) : undefined });
  const ringT = L(scene, 4, 0.6);
  void f;
  return (
    <>
      <Bar {...W7} start={2} end={l1} size={44} segs={[{ v: 1, color: CA, name: 'a' }, { v: 99, color: CB, stripe: true, label: 'b + c' }]} />
      <Bar {...W7} start={l1 + 4} size={44} segs={[{ v: 1, color: CA, name: 'a' }, ...tiles]} />
      <TexAt x={150} y={380} w={600} align="left" size={56} start={L(scene, 0, 0.5)} tex={'b + c = 99'} />
      <TexAt x={150} y={470} w={600} align="left" size={56} start={L(scene, 1, 0.5)} tex={'b \\mid 99'} />
      <Items x={150} y={560} size={48} items={['1', '3', '9', '11', '33', '99'].map(it)} />
      <TexAt x={150} y={660} w={700} align="left" size={52} color={C.red} start={L(scene, 3, 0.5)} tex={'c = 99 - 99 = 0 \\;\\times'} />
      <TexAt x={150} y={750} w={700} align="left" size={52} start={ringT} tex={'1 + 3 + 96 = 100'} />
      <Mk x={760} y={757} ok start={ringT + 10} size={48} />
      <RunTable t0={-100} ct={{ 0: L(scene, 4, 0.3) }} hi={[0, L(scene, 4, 0.3)]} />
    </>
  );
};

// ============================================================ sol1-two
export const SolTwo: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 2, 0);
  const it = (v: string, i: number): Item => ({
    v,
    t: L(scene, 1, 0.55 + i * 0.07),
    grey: ['1', '7', '49'].includes(v) ? l2 + 6 : undefined,
    green: ['2', '14'].includes(v) ? L(scene, 2, 0.25) : undefined,
    strike: v === '98' ? L(scene, 2, 0.55) : undefined,
  });
  return (
    <>
      <TexAt x={150} y={190} w={700} align="left" size={64} start={L(scene, 0, 0.1)} tex={'b + c = 98'} />
      <Lbl x={150} y={300} w={300} size={44} color={C.muted} start={L(scene, 0, 0.6)}>two jobs</Lbl>
      <Chip x={150} y={370} color={CB} size={52} start={L(scene, 1, 0.1)}>b ∣ 98</Chip>
      <Chip x={470} y={370} color={CA} size={52} start={L(scene, 1, 0.3)}>2 ∣ b</Chip>
      <Items x={150} y={520} size={48} items={['1', '2', '7', '14', '49', '98'].map(it)} />
      <Lbl x={150} y={610} w={400} size={40} color={C.muted} start={l2 + 12}>odd: not multiples of 2</Lbl>
      <Lbl x={150} y={680} w={900} size={44} color={C.red} start={L(scene, 2, 0.6)}>98: c = 0, out</Lbl>
      <RunTable t0={-100} ct={{ 0: 0, 1: L(scene, 2, 0.8) }} hi={[1, L(scene, 2, 0.8)]} />
    </>
  );
};

// ============================================================ sol1-four
export const SolFour: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const vs = ['4', '8', '12', '16', '24', '32', '48', '96'];
  const items = vs.map((v, i): Item => ({ v, t: l1 + 8 + Math.round(i * 0.07 * scene.lines[1].frames), strike: v === '96' ? L(scene, 1, 0.85) : undefined }));
  return (
    <>
      <TexAt x={150} y={190} w={700} align="left" size={64} start={L(scene, 0, 0.1)} tex={'b + c = 96'} />
      <Chip x={150} y={300} color={CB} size={52} start={L(scene, 0, 0.45)}>b ∣ 96</Chip>
      <Chip x={470} y={300} color={CA} size={52} start={L(scene, 0, 0.65)}>4 ∣ b</Chip>
      <Items x={130} y={470} pitch={124} size={46} items={items} />
      <Lbl x={130} y={570} w={1000} size={40} color={C.red} start={L(scene, 1, 0.9)}>96: c = 0, out</Lbl>
      <RunTable t0={-100} ct={{ 0: 0, 1: 0, 2: L(scene, 1, 0.92) }} hi={[2, L(scene, 1, 0.92)]} />
      <Chip x={1330} y={96} color={C.green} size={40} solid start={L(scene, 1, 0.95)}>biggest group</Chip>
    </>
  );
};

// ============================================================ sol1-rest
const REST: { tex: string; ok: string[]; bad?: string; row: number }[] = [
  { tex: '100 - 5 = 95', ok: ['5'], bad: '95', row: 3 },
  { tex: '100 - 10 = 90', ok: ['10', '30'], bad: '90', row: 4 },
  { tex: '100 - 20 = 80', ok: ['20', '40'], bad: '80', row: 5 },
  { tex: '100 - 25 = 75', ok: ['25'], bad: '75', row: 6 },
  { tex: '100 - 50 = 50', ok: [], bad: '50', row: 7 },
  { tex: '100 - 100 = 0', ok: [], row: 8 },
];
export const SolRest: SceneComponent = ({ scene }) => {
  const ct: Record<number, number> = { 0: 0, 1: 0, 2: 0 };
  REST.forEach((r, i) => { ct[r.row] = L(scene, Math.min(4, i), i === 5 ? 0.9 : 0.8); });
  return (
    <>
      {REST.map((r, i) => {
        const li = Math.min(4, i);
        const y = 140 + 110 * i;
        const t0 = L(scene, li, i === 5 ? 0.6 : 0.05);
        return (
          <div key={i}>
            <TexAt x={110} y={y + 6} w={420} align="left" size={50} start={t0} tex={r.tex} />
            <Items x={540} y={y} pitch={120} size={48} items={[...r.ok.map((v): Item => ({ v, t: t0 + 14, green: t0 + 20 })), ...(r.bad ? [{ v: r.bad, t: t0 + 14, strike: t0 + 28 } as Item] : [])]} />
            <Lbl x={1100} y={y + 8} w={120} size={48} color={r.ok.length ? C.green : C.red} start={ct[r.row]}>{`→ ${r.ok.length}`}</Lbl>
          </div>
        );
      })}
      <RunTable t0={-100} ct={ct} hi={undefined} />
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const mk = L(scene, 1, 1);
  const sh = l1 + 4;
  return (
    <>
      <RunTable t0={-100} ct={{ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 }} out={L(scene, 0, 0.45)} />
      <TexAt x={110} y={190} w={1100} align="left" size={72} start={L(scene, 0, 0.5)} tex={'5 + 2 + 7 + 1 + 2 + 2 + 1 ='} />
      <Lbl x={1190} y={185} w={200} size={80} color={C.violet} start={L(scene, 0, 0.7)} end={l1 + 2}>?</Lbl>
      <Lbl x={1190} y={185} w={200} size={80} color={C.green} start={sh}>20</Lbl>
      <Choices5 x={100} y={705} size={48} gap={18} w={1720} show={() => 0} light={() => NEVER} markC={mk} />
      <Answer x={1500} y={400} value="C" start={mk} chime={CHIME} />
    </>
  );
};
void [win, Tex, Mk];
