import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, Card, Choices, Chip, Eqs, EQ, EQC, GR, GX, GY, Lbl, NEVER, ON, OR, PU, BL, pulse, TexAt, TexM, Tile, TILES, TICK, lerp, tc, win } from './parts';

const L = at;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.22), b = L(scene, 0, 0.55), s = L(scene, 1, 0.15);
  const p = pulse(f, a, 0.08);
  const strike = ease(f, s + 10, 10);
  return (
    <>
      {EQ.map((e, i) => (
        <Ab key={i} x={560} y={100 + i * 235} start={ON} align="center"><div style={{ transform: `scale(${p})` }}><Tex tex={e} size={76} color={EQC[i]} /></div></Ab>
      ))}
      <Ab x={1400} y={150} start={ON} align="center" style={{ border: `6px solid ${GR}`, background: C.primarySoft, borderRadius: 28, padding: '8px 36px' }}>
        <Tex tex={String.raw`xyz=?`} size={100} color={GR} />
      </Ab>
      <TexAt x={1400} y={400} start={b} tex={`${tc(PU, '2')}\\times${tc(BL, '3')}\\times${tc(OR, String.raw`\dfrac{3}{2}`)}=9`} size={80} />
      <Ab x={1400} y={620} start={s} align="center">
        <div style={{ position: 'relative' }}>
          <Tex tex={String.raw`xyz=9`} size={96} />
          <div style={{ position: 'absolute', left: -20, top: '50%', width: `${strike * 112}%`, height: 12, borderRadius: 6, background: C.red, transform: 'rotate(-4deg)' }} />
        </div>
      </Ab>
    </>
  );
};

// ============================================================ question
const Under: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={120} w={1720} h={570} start={ON} />
    <Lbl x={150} y={145} start={ON} size={52} weight={700}>Real numbers <i>x</i>, <i>y</i> and <i>z</i> satisfy</Lbl>
    <Eqs y={235} size={56} xs={[420, 960, 1500]} hl={[[L(scene, 1, 0.1), 0], [L(scene, 2, 0.1), 1], [L(scene, 3, 0.1), 2], [L(scene, 4, 0), -1]]} />
    <Ab x={150} y={410} start={ON} style={{ fontSize: 52, fontWeight: 700 }}>
      What is the <Under on={L(scene, 4, 0.2)}>sum of all possible values of <i>xyz</i></Under>?
    </Ab>
    <Choices x={150} y={530} show={(i) => L(scene, 5, 0.04 + 0.15 * i)} glow={(i) => [L(scene, 5, 0.04 + 0.15 * i), L(scene, 5, 0.04 + 0.15 * (i + 1))]} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <Eqs y={110} />
    <Ab x={960} y={290} start={L(scene, 0, 0.2)} align="center" style={{ border: `6px solid ${GR}`, background: C.primarySoft, borderRadius: 28, padding: '8px 48px' }}>
      <Tex tex={String.raw`x\cdot y\cdot z`} size={100} color={GR} />
    </Ab>
    <Ab x={960} y={540} start={L(scene, 1, 0.1)} align="center" style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
      <div style={{ border: `6px solid ${GR}`, borderRadius: 24, padding: '14px 36px', fontSize: 56, fontWeight: 900, textAlign: 'center' }}>value 1<br />?</div>
      <Tex tex="+" size={80} />
      <div style={{ border: `6px dashed ${C.muted}`, borderRadius: 24, padding: '14px 36px', fontSize: 56, fontWeight: 900, textAlign: 'center', color: C.muted }}>value 2<br />?</div>
      <Tex tex="=\;?" size={80} />
    </Ab>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Eqs y={110} size={52} />
    <Lbl x={100} y={260} start={ON} size={52} weight={700}>What is the sum of all possible values of <i>xyz</i>?</Lbl>
    <Choices x={100} y={370} show={() => ON} />
    <Countdown scene={scene} seconds={5} x={1600} y={680} tick={TICK} />
  </>
);

// ============================================================ solution 1: multiply
export const SolMultiply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.7 * ease(f, L(scene, 2, 0.05), 12);
  const draw = (k: number) => ease(f, L(scene, 2, 0.35 + 0.15 * k), 16);
  const lines: [number, number][] = [[490, 490], [490, 640], [640, 490], [640, 640]];
  const prod: { tex: string; x: number }[] = [
    { tex: 'xy', x: GX[0] }, { tex: String.raw`\dfrac{x}{z}`, x: GX[1] }, { tex: '1', x: GX[2] }, { tex: String.raw`\dfrac{1}{yz}`, x: GX[3] },
  ];
  return (
    <>
      <Eqs y={110} />
      <Ab x={100} y={265} start={L(scene, 0, 0.2)} style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={String.raw`\left(x+\dfrac{1}{y}\right)`} size={56} color={PU} />
        <Tex tex={String.raw`\left(y+\dfrac{1}{z}\right)`} size={56} color={BL} />
        <span style={{ opacity: dim }}><Tex tex={String.raw`\left(z+\dfrac{1}{x}\right)`} size={56} color={OR} /></span>
      </Ab>
      <TexAt x={1000} y={280} start={L(scene, 1, 0.5)} align="left" tex={`=${tc(PU, '2')}\\cdot${tc(BL, '3')}\\cdot${tc(OR, String.raw`\dfrac{3}{2}`)}=9`} size={64} />
      <TexM x={620} cy={490} start={L(scene, 2, 0.2)} tex="x" size={64} color={PU} />
      <TexM x={620} cy={640} start={L(scene, 2, 0.2)} tex={String.raw`\dfrac{1}{y}`} size={64} color={PU} />
      <TexM x={1100} cy={490} start={L(scene, 2, 0.2)} tex="y" size={64} color={BL} />
      <TexM x={1100} cy={640} start={L(scene, 2, 0.2)} tex={String.raw`\dfrac{1}{z}`} size={64} color={BL} />
      <Svg>
        {lines.map(([a, b], k) => {
          const x2 = 700 + (1020 - 700) * draw(k);
          const y2 = a + (b - a) * draw(k);
          return draw(k) > 0 ? <line key={k} x1={700} y1={a} x2={x2} y2={y2} stroke={C.muted} strokeWidth={6} strokeLinecap="round" /> : null;
        })}
      </Svg>
      {prod.map((p, k) => (
        <TexM key={k} x={p.x} cy={790} start={L(scene, 3, 0.08 + 0.2 * k)} tex={p.tex} size={64} />
      ))}
      {[790, 1130, 1470].map((x, k) => <TexM key={k} x={x} cy={790} start={L(scene, 3, 0.1 + 0.2 * (k + 1))} tex="+" size={64} />)}
      <TexM x={1560} cy={520} start={L(scene, 3, 0.45)} tex={String.raw`\dfrac{1}{y}\cdot y=1`} size={56} color={C.muted} />
    </>
  );
};

// ============================================================ solution 1: grid
const COLH = ['xy', String.raw`\dfrac{x}{z}`, '1', String.raw`\dfrac{1}{yz}`];
export const SolGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tIn = (t: (typeof TILES)[number]) => (t.r === 0 ? L(scene, 0, 0.1 + 0.2 * t.c) : L(scene, 2, 0.1 + 0.2 * t.c));
  const cnt0 = L(scene, 3, 0.05), cnt1 = L(scene, 3, 0.6);
  const n = Math.max(0, Math.min(8, Math.floor(((f - cnt0) / (cnt1 - cnt0)) * 8) + 1));
  const green = f >= L(scene, 3, 0.7);
  return (
    <>
      <Eqs y={110} end={0} />
      {COLH.map((h, c) => <TexM key={c} x={GX[c]} cy={250} start={ON} tex={h} size={56} color={C.muted} />)}
      <TexM x={300} cy={GY[0]} start={ON} tex={String.raw`\times z`} size={64} />
      <TexM x={300} cy={GY[1]} start={L(scene, 1, 0.2)} tex={String.raw`\times\dfrac{1}{x}`} size={64} />
      {TILES.map((t, i) => {
        const k = t.r * 4 + t.c;
        const start = tIn(t);
        return (
          <Tile key={i} cx={GX[t.c]} cy={GY[t.r]} tex={t.tex} col={GR} lit={green && (i === 0 || i === 7)} start={start} scale={f >= cnt0 ? pulse(f, cnt0 + (k * (cnt1 - cnt0)) / 8, 0.12) : 1} />
        );
      })}
      {n > 0 && <Chip x={300} y={285} align="center" color={GR} solid size={52} start={cnt0}>{n} terms</Chip>}
      <TexM x={960} cy={815} start={L(scene, 3, 0.62)} tex={String.raw`\text{all 8 together}=9`} size={64} color={GR} />
    </>
  );
};

// ============================================================ solution 1: group (the aha)
export const SolGroup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GXD = [400, 960, 1520];
  // pairs: [left tile index, right tile index, group, start frame]
  const pairs: [number, number, number, number][] = [
    [1, 3, 0, L(scene, 0, 0.2)],
    [4, 5, 1, L(scene, 1, 0.08)],
    [2, 6, 2, L(scene, 1, 0.52)],
  ];
  const pos = (i: number) => {
    const t = TILES[i];
    let x = GX[t.c], y = GY[t.r], on = false, st = NEVER;
    // the two corner terms slide to their own row so they never read as part of the results
    if (i === 0 || i === 7) { x = lerp(f, x, i === 0 ? 300 : 1620, pairs[0][3], 20); y = lerp(f, y, 780, pairs[0][3], 20); }
    pairs.forEach(([l, r, g, s]) => {
      if (i === l || i === r) {
        x = lerp(f, x, GXD[g] + (i === l ? -150 : 150), s, 20);
        y = lerp(f, y, 250, s, 20);
        on = f >= s;
        st = s;
      }
    });
    return { x, y, on, st };
  };
  const res = [tc(PU, '=2'), tc(BL, '=3'), tc(OR, String.raw`=\dfrac{3}{2}`)];
  return (
    <>
      <Eqs y={110} end={0} />
      {TILES.map((t, i) => {
        const p = pos(i);
        const corner = i === 0 || i === 7;
        return <Tile key={i} cx={p.x} cy={p.y} tex={t.tex} col={t.col} lit={corner || p.on} start={ON} scale={corner ? pulse(f, L(scene, 4, 0.1), 0.1) : 1} />;
      })}
      {pairs.map(([, , g, s], k) => (
        <span key={k}>
          <TexM x={GXD[g]} cy={250} start={s + 14} tex="+" size={64} />
          <TexM x={GXD[g]} cy={410} start={s + 26} tex={res[k]} size={64} />
        </span>
      ))}
      <TexM x={960} cy={560} start={L(scene, 2, 0.15)} tex={`${tc(PU, '2')}+${tc(BL, '3')}+${tc(OR, String.raw`\dfrac{3}{2}`)}=\\dfrac{13}{2}`} size={64} />
      <TexM x={960} cy={770} start={L(scene, 3, 0.35)} end={L(scene, 4, 0)} tex={String.raw`9-\dfrac{13}{2}=\dfrac{18}{2}-\dfrac{13}{2}=\dfrac{5}{2}`} size={60} />
      <TexM x={960} cy={770} start={L(scene, 4, 0.15)} tex={String.raw`xyz+\dfrac{1}{xyz}=\dfrac{5}{2}`} size={64} color={GR} />
    </>
  );
};

// ============================================================ solution 1: solve
export const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = (i: number) => win(f, L(scene, 3, 0.35 + 0.2 * i));
  const vals = [String.raw`t=\dfrac{1}{2}`, 't=2'];
  return (
    <>
      <Eqs y={110} />
      <TexAt x={80} y={245} start={L(scene, 0, 0.15)} align="left" tex={`${tc(GR, 't=xyz')}\\;\\Rightarrow\\;t+\\dfrac{1}{t}=\\dfrac{5}{2}`} size={64} />
      <TexAt x={80} y={420} start={L(scene, 1, 0.2)} align="left" tex={String.raw`2t^2+2=5t`} size={64} />
      <TexAt x={80} y={510} start={L(scene, 1, 0.55)} align="left" tex={String.raw`2t^2-5t+2=0`} size={64} />
      <TexAt x={80} y={620} start={L(scene, 2, 0.3)} align="left" tex={String.raw`(2t-1)(t-2)=0`} size={64} />
      <TexAt x={80} y={730} start={L(scene, 1, 0.5)} align="left" tex={String.raw`t\neq 0,\ \text{since } x,y,z\neq 0`} size={48} color={C.muted} />
      {vals.map((v, i) => (
        <Card key={i} x={1090 + i * 400} y={380} w={380} h={320} start={L(scene, 3, 0.15 + 0.15 * i)} border={GR} style={{ textAlign: 'center', padding: '10px 10px' }}>
          <div style={{ fontSize: 40, color: C.muted }}>value {i + 1}</div>
          <div style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={v} size={64} /></div>
          <div style={{ fontSize: 38, color: C.muted, opacity: tag(i), border: `3px solid ${C.muted}`, borderRadius: 999, display: 'inline-block', padding: '0 18px', whiteSpace: 'nowrap' }}>really happens?</div>
        </Card>
      ))}
    </>
  );
};
void [range, fadeUp, NEVER, EQC];
