import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, AMB, BLU, Card, Chip, F, GRN, GridG, INK, MUT, Mark, Parchment, RED, Show, TEAL, VIO, tA, tB, tG, tR, tT, tV, cellX, cellY } from './parts';

const Title: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => (
  <Show x={960} y={125} c w={1600} a={a} b={b}><span style={{ fontSize: 58, fontWeight: 900, color: INK }}>{children}</span></Show>
);

// ===================================================================================== traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = A(scene, 1, 0);
  const l4 = A(scene, 2, 0);
  const p1 = (1 - F(f, l3 - 4, 8));
  const p3 = F(f, l3, 8) * (1 - F(f, l4 - 4, 8));
  return (
    <>
      <div style={{ opacity: p1 }}>
        <Title a={A(scene, 0, 0.02)}>Trap one: the sign</Title>
        <Card x={80} y={215} w={880} h={190} a={A(scene, 0, 0.25)} border={RED}>
          <div style={{ padding: '14px 20px', textAlign: 'center', whiteSpace: 'nowrap' }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: RED }}>plug in +1</div>
            <Tex tex={`P(${tR('+1')})=1+2-5=${tR('-2')}`} size={58} />
          </div>
        </Card>
        <Mark x={895} y={205} a={A(scene, 0, 0.6)} ok={false} />
        <Card x={990} y={215} w={850} h={190} a={A(scene, 0, 0.68)} border={C.green}>
          <div style={{ padding: '14px 30px', textAlign: 'center' }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: C.green }}>plug in −1</div>
            <Tex tex={`P(${tA('-1')})=${tG('-4')}`} size={62} />
          </div>
        </Card>
        <Mark x={1775} y={205} a={A(scene, 0, 0.74)} ok />
        <Show x={960} y={470} c w={1500} a={A(scene, 0, 0.74)}>
          <div style={{ border: `6px solid ${C.green}`, borderRadius: 999, padding: '10px 44px', fontSize: 54, fontWeight: 900, background: C.card }}>plug in the number that makes the divisor <span style={{ color: AMB }}>0</span></div>
        </Show>
        <Show x={960} y={600} c w={1500} a={A(scene, 0, 0.9)}><Tex tex={`x+1=0\\ \\Rightarrow\\ x=${tA('-1')}`} size={64} /></Show>
      </div>
      <div style={{ opacity: p3 }}>
        <Title a={l3 + 4}>Trap two: a shared factor</Title>
        <Card x={300} y={225} w={1320} h={400} a={A(scene, 1, 0.2)} border={RED} />
        <Show x={380} y={260} a={A(scene, 1, 0.28)}>
          <span style={{ fontSize: 58, fontWeight: 900 }}><span style={{ color: GRN }}>1</span> by <span style={{ color: VIO }}>4</span></span>
        </Show>
        <Show x={800} y={260} a={A(scene, 1, 0.5)}><span style={{ fontSize: 58, fontWeight: 900 }}>→ <span style={{ color: RED }}>odd</span></span></Show>
        <Show x={380} y={400} a={A(scene, 1, 0.34)}>
          <span style={{ fontSize: 58, fontWeight: 900 }}><span style={{ color: GRN }}>2</span> by <span style={{ color: BLU }}>6</span></span>
        </Show>
        <Show x={800} y={400} a={A(scene, 1, 0.66)}><span style={{ fontSize: 58, fontWeight: 900 }}>→ <span style={{ color: RED }}>even</span></span></Show>
        <Show x={380} y={520} a={A(scene, 1, 0.46)}><span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 42, fontWeight: 900 }}><span>4, 6 share 2</span></span></Show>
        <Mark x={1330} y={300} a={A(scene, 1, 0.88)} ok={false} s={150} />
        <Show x={1180} y={470} a={A(scene, 1, 0.9)}><span style={{ fontSize: 48, fontWeight: 900, color: RED }}>No such number!</span></Show>
      </div>
      <TrapThree scene={scene} a={l4} />
    </>
  );
};

const TrapThree: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; a: number }> = ({ scene, a }) => {
  const f = useCurrentFrame();
  const o = F(f, a, 10);
  const tiles = [{ n: 8, t: 0.62 }, { n: 23, t: 0.74 }, { n: 38, t: 0.86 }];
  return (
    <div style={{ opacity: o }}>
      <Title a={a + 4}>Trap three: one remainder, not one number</Title>
      <GridG s={0.6} tx={-144} ty={132} numAt={() => -100} hl={[{ r: 2, c: 3, color: GRN, a: A(scene, 2, 0.3), w: 9 }]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 477 526 V 556 Q 477 568 489 568 H 700 Q 740 568 740 528 V 440 Q 740 405 780 405 H 818" fill="none" stroke={GRN} strokeWidth={6} strokeDasharray="10 8" opacity={F(f, A(scene, 2, 0.55), 10)} />
      </svg>
      {tiles.map((t, i) => (
        <Show key={t.n} x={820 + i * 300} y={330} a={A(scene, 2, t.t)}>
          <div style={{ width: 230, height: 150, borderRadius: 28, background: i === 0 ? C.green : C.card, color: i === 0 ? '#fff' : INK, border: `5px solid ${C.green}`, fontSize: 86, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(30,40,80,0.1)', transform: `scale(${pop(f, A(scene, 2, t.t))})` }}>{t.n}</div>
        </Show>
      ))}
      <Show x={820} y={520} a={A(scene, 2, 0.9)}><span style={{ background: C.card, borderRadius: 999, padding: '6px 32px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>one remainder by <span style={{ color: BLU }}>15</span></span></Show>
      <Show x={820} y={620} a={A(scene, 2, 0.92)}><span style={{ fontSize: 42, fontWeight: 800, color: MUT }}>each step adds 15</span></Show>
    </div>
  );
};

// ===================================================================================== tips
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Show x={960} y={235} c w={1700} a={A(scene, 0, 0.18)}>
        <div style={{ background: C.card, borderRadius: 28, padding: '16px 46px', boxShadow: '0 8px 26px rgba(30,40,80,0.08)' }}>
          <Tex tex={`P(x)\\div(x-${tA('1')})\\ \\to\\ P(${tA('1')})=\\text{sum of the coefficients}`} size={56} />
        </div>
      </Show>
      <Show x={960} y={400} c w={1700} a={A(scene, 0, 0.55)}>
        <div style={{ background: C.card, borderRadius: 28, padding: '16px 46px', boxShadow: '0 8px 26px rgba(30,40,80,0.08)' }}>
          <Tex tex={`x^2+3x+5\\ \\div\\ (x-${tA('1')}):\\ \\ 1+3+5=${tG('9')}`} size={56} />
        </div>
      </Show>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ===================================================================================== summary
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = F(f, A(scene, 0, 0.0), 12);
  const l2 = F(f, A(scene, 1, 0.0), 12);
  return (
    <>
      <Card x={80} y={130} w={880} h={525} a={0} border={l1 > 0.5 && l2 < 0.5 ? AMB : undefined} style={{ opacity: 0.55 + 0.45 * l1 }}>
        <div style={{ padding: '24px 30px', textAlign: 'center' }}>
          <div style={{ fontSize: 52, fontWeight: 900, color: AMB }}>Polynomials</div>
          <div style={{ marginTop: 56 }}><Tex tex={`P(x)\\div(x-${tA('a')})\\to ${tG('P(')}${tA('a')}${tG(')')}`} size={60} /></div>
          <div style={{ marginTop: 56, background: AMB, color: '#fff', borderRadius: 28, padding: '12px 28px', fontSize: 40, fontWeight: 900, lineHeight: 1.25 }}>plug in the number that makes the divisor 0</div>
        </div>
      </Card>
      <Card x={980} y={130} w={880} h={525} a={0} border={l2 > 0.5 ? VIO : undefined} style={{ opacity: 0.55 + 0.45 * l2 }}>
        <div style={{ padding: '24px 30px', textAlign: 'center' }}>
          <div style={{ fontSize: 52, fontWeight: 900, color: VIO }}>Whole numbers</div>
        </div>
      </Card>
      <GridG s={0.5} tx={1030 - 340 * 0.5 + 60} ty={222 - 130 * 0.5} numAt={() => -100} hdrCaptions={false} dim={0.55 + 0.45 * l2} />
      <Show x={990} y={490} a={0} w={860} style={{ justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', fontSize: 40, fontWeight: 800, lineHeight: 1.35, whiteSpace: 'normal', width: 840, opacity: 0.55 + 0.45 * l2 }}>
          <Tex tex={`${tV('m')},\\ ${tB('n')}`} size={48} /> share no factor but 1<br />→ one remainder by <Tex tex={`${tV('m')}\\cdot${tB('n')}`} size={48} />
        </div>
      </Show>
      <Show x={90} y={672} a={A(scene, 2, 0.12)}><span style={{ background: C.card, borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><span style={{ color: MUT }}>Ex 1:</span> plug in <Tex tex="-1" size={52} /></span></Show>
      <Show x={560} y={672} a={A(scene, 2, 0.45)}><span style={{ background: C.card, borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><span style={{ color: MUT }}>Ex 2:</span> match three values</span></Show>
      <Show x={90} y={764} a={A(scene, 2, 0.72)}><span style={{ background: C.card, borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><span style={{ color: MUT }}>Ex 3:</span> <Tex tex="2^{100}" size={52} /> from three remainders</span></Show>
      <SignOff start={A(scene, 3, 0.1)} text="Keep those remainders in line!" />
    </>
  );
};

void ease;
void Chip;
void cellX;
void cellY;
