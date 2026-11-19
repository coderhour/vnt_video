import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { pop } from '../../lib/anim';
import { AMB, BLU, Brace, Chime, Ch, F, Say, Tag, TICK, Tx, VIO, cl, tM, tN, type CS } from './parts';

const sp = ' ';

// ---------------------------------------------------------------------------
/** Scales its children (placed at 0,0) by k and puts the origin at (x, y). */
const Scaled: React.FC<{ k: number; x: number; y: number; children: React.ReactNode }> = ({ k, x, y, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
);

const BigQ: React.FC<{ tex: string; y: number; size: number; start: number; out?: number }> = ({ tex, y, size, start, out }) => (
  <Tx x={960} y={y} mid center tex={tex} size={size} start={start} out={out} />
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const rewrite = T(3, 0.8);
  const clear = T(5, 0.0);
  const hit = T(5, 0.96);
  const chip = pop(f, hit);
  return (
    <>
      <BigQ tex="\dfrac{20^{10}}{5^9 \times 8^3} = \;?" y={190} size={96} start={T(0, 0.45)} out={rewrite} />
      <BigQ tex="\dfrac{2^{20} \times 5^{10}}{5^9 \times 2^9} = \;?" y={190} size={96} start={rewrite + 6} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, clear, 10) }}>
        <Tag x={150} y={382} start={T(1, 0.15)} color={C.primary} size={38}>break bases into primes</Tag>
        <Tx x={820} y={410} mid tex="20 = 2^2 \times 5" size={60} start={T(1, 0.7)} />
        <Tx x={200} y={510} mid tex="20^{10} = (2^2)^{10} \times 5^{10}" size={58} start={T(2, 0.45)} />
        <Tag x={800} y={490} start={T(2, 0.75)} color={VIO} size={34}>rule 4</Tag>
        <Tx x={200} y={610} mid tex="(2^2)^{10} = 2^{20}" size={58} start={T(3, 0.2)} />
        <Tx x={820} y={610} mid tex="8^3 = (2^3)^3 = 2^9" size={58} start={T(3, 0.55)} />
        <Tag x={1400} y={584} start={T(3, 0.3)} color={VIO} size={34}>rule 3</Tag>
        <Tx x={200} y={745} mid tex="\dfrac{2^{20}}{2^9} = 2^{20-9} = 2^{11}" size={58} start={T(4, 0.2)} />
        <Tx x={1000} y={745} mid tex="\dfrac{5^{10}}{5^9} = 5^{10-9} = 5^1" size={58} start={T(4, 0.6)} />
        <Tag x={1600} y={720} start={T(4, 0.3)} color={VIO} size={34}>rule 2</Tag>
      </div>
      <Tx x={200} y={470} mid tex="2^{11} = 2048" size={72} start={T(5, 0.12)} />
      <Tx x={200} y={600} mid tex={`2048 \\times 5 \\phantom{= 10240}`} size={72} start={T(5, 0.55)} />
      <Tx x={200} y={600} mid tex={`\\phantom{2048 \\times 5} = 10240`} size={72} start={T(5, 0.68)} />
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 1180, top: 520, transform: `scale(${chip})`, background: C.green, color: '#fff', borderRadius: 40, padding: '2px 44px', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{`10${sp}240`}</div>
      )}
      <Stage>
        <Confetti x={1450} y={580} start={hit} seed={7} />
      </Stage>
      <Chime at={hit} />
    </>
  );
};

// ---------------------------------------------------------------------------
const EX2Q = (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 58, fontWeight: 800 }}>
    <span>How many digits does</span>
    <Tex tex="4^{12} \times 5^{20}" size={88} />
    <span>have?</span>
  </div>
);
const CH2 = ['20', '21', '22', '24', '32'];
const chipTex = (s: string) => s;

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const o = F(f, T(0, 0.25), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>{EX2Q}</div>
      <Ch x={420} y={470} items={CH2.map(chipTex)} st={CH2.map((_, i) => ({ show: F(f, T(1, 0.2 + 0.14 * i), 10) }))} size={64} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center' }}>{EX2Q}</div>
    <Ch x={420} y={470} items={CH2.map(chipTex)} st={CH2.map(() => ({ show: 1 }))} size={64} />
    <Scaled k={0.7} x={1650} y={602}><Countdown scene={scene} seconds={5} x={0} y={0} tick={TICK} /></Scaled>
  </>
);

const ZERO = '0'.repeat(20).match(/.{5}/g)!;

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const clear = T(3, 0.0);
  const fin = T(4, 0.97);
  const st: CS[] = CH2.map(() => ({ show: 1 }));
  st[2] = { show: 1, right: F(f, fin, 8) };
  st[0] = { show: 1, dim: F(f, T(5, 0.12), 8), tag: 'only the zeros', tagShow: F(f, T(5, 0.12), 8) };
  st[1] = { show: 1, dim: F(f, T(5, 0.35), 8), tag: '16 as one digit', tagShow: F(f, T(5, 0.35), 8) };
  st[3] = { show: 1, dim: F(f, T(5, 0.58), 8), tag: 'the power of 2', tagShow: F(f, T(5, 0.58), 8) };
  st[4] = { show: 1, dim: F(f, T(5, 0.8), 8), tag: <Tex tex="12 + 20" size={40} color={C.muted} />, tagShow: F(f, T(5, 0.8), 8) };
  const dig = F(f, T(3, 0.5), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontSize: 44, fontWeight: 800 }}>
        <span>How many digits does</span>
        <Tex tex="4^{12} \times 5^{20}" size={60} />
        <span>have?</span>
      </div>
      <Ch x={110} y={190} items={CH2.map(chipTex)} st={st} size={48} gap={150} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, clear, 10) }}>
        <Tx x={200} y={430} mid tex="4^{12} = (2^2)^{12} = 2^{24}" size={64} start={T(0, 0.4)} />
        <Tx x={200} y={530} mid tex="2^{24} = 2^{4} \times 2^{20}" size={64} start={T(1, 0.45)} />
        <Tag x={1000} y={504} start={T(1, 0.6)} color={VIO} size={36}>rule 1 backwards</Tag>
        <Tx x={200} y={630} mid tex="4^{12} \times 5^{20} = 2^4 \times 2^{20} \times 5^{20}" size={64} start={T(1, 0.8)} />
        <Tx x={200} y={730} mid tex="2^{20} \times 5^{20} = (2 \times 5)^{20} = 10^{20}" size={64} start={T(2, 0.4)} />
        <Tag x={1400} y={704} start={T(2, 0.65)} color={C.primary} size={36}>rule 4 backwards</Tag>
      </div>
      <Tx x={200} y={385} mid tex="2^4 = 16" size={64} start={T(3, 0.05)} />
      <Tx x={200} y={470} mid tex="4^{12} \times 5^{20} = 16 \times 10^{20}" size={72} start={T(3, 0.3)} />
      <div style={{ position: 'absolute', left: 200, top: 525, display: 'flex', gap: 24, alignItems: 'center', opacity: dig, fontSize: 80, fontWeight: 900, letterSpacing: 2 }}>
        <span style={{ color: C.violet }}>16</span>
        {ZERO.map((z, i) => <span key={i} style={{ color: C.ink }}>{z}</span>)}
      </div>
      <Brace x1={200} x2={285} y={618} dir="down" color={AMB} label="\text{2 digits}" labelSize={40} o={F(f, T(4, 0.15))} />
      <Brace x1={320} x2={1392} y={618} dir="down" color={C.red} label="\text{20 zeros}" labelSize={40} o={F(f, T(3, 0.7))} />
      <Tx x={200} y={755} mid tex="2 + 20 \phantom{= 22}" size={76} start={T(4, 0.3)} color={C.green} />
      <Tx x={200} y={755} mid tex="\phantom{2 + 20} = 22" size={76} start={T(4, 0.62)} color={C.green} />
      <Chime at={fin} />
    </>
  );
};

// ---------------------------------------------------------------------------
const CH3 = ['x<y<z', 'x<z<y', 'y<z<x', 'z<x<y', 'z<y<x'];

const Defs: React.FC<{ a: number; b: number; c: number; q: number; size?: number }> = ({ a, b, c, q }) => (
  <>
    <Tx x={150} y={230} mid tex="x = 2^{21}" size={92} start={a} />
    <Tx x={150} y={360} mid tex="y = 3^{14}" size={92} start={a + 4} />
    <Tx x={150} y={490} mid tex="z = 5^{9}" size={92} start={b} />
    <Say x={150} y={590} size={60} color={C.ink} start={q}>Which is true?</Say>
    {void c}
  </>
);

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const show = [T(1, 0.5), T(1, 0.6), T(1, 0.7), T(1, 0.8), T(1, 0.9)];
  return (
    <>
      <Defs a={T(0, 0.55)} b={T(1, 0.15)} c={0} q={T(1, 0.42)} />
      <ChGrid show={show.map((s) => F(f, s, 10))} st={undefined} />
    </>
  );
};

/** Chips in a 2-column grid (A B / C D / E) for the question and pause scenes. */
const ChGrid: React.FC<{ show: number[]; st?: CS[] }> = ({ show }) => (
  <>
    {CH3.map((c, i) => {
      const x = 600 + (i % 2) * 410;
      const y = 220 + Math.floor(i / 2) * 130;
      return (
        <div key={i} style={{ position: 'absolute', left: x, top: y, opacity: show[i], transform: `translateY(${(1 - show[i]) * 20}px)`, background: C.card, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={56} />
        </div>
      );
    })}
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Defs a={0} b={0} c={0} q={0} />
    <ChGrid show={[1, 1, 1, 1, 1]} />
    <Scaled k={0.8} x={1690} y={488}><Countdown scene={scene} seconds={5} x={0} y={0} tick={TICK} /></Scaled>
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const fin = T(8, 0.97);
  const bigAt = T(8, 0.2);
  const panels = 1 - ease(f, bigAt, 12);
  const big = pop(f, bigAt);
  const st: CS[] = CH3.map(() => ({ show: 1 }));
  st[3] = { show: 1, right: F(f, fin, 8) };
  st[0] = { show: 1, dim: F(f, T(9, 0.1), 8), tag: 'bases 2, 3, 5', tagShow: F(f, T(9, 0.1), 8) };
  st[4] = { show: 1, dim: F(f, T(9, 0.6), 8), tag: 'exponents 9, 14, 21', tagShow: F(f, T(9, 0.6), 8) };
  st[1] = { show: 1, dim: F(f, T(10, 0.15), 8), tag: <Tex tex="125^3 < 128^3" size={40} color={C.red} />, tagShow: F(f, T(10, 0.15), 8) };
  st[2] = { show: 1, dim: F(f, T(10, 0.55), 8), tag: <Tex tex="8^7 < 9^7" size={40} color={C.red} />, tagShow: F(f, T(10, 0.55), 8) };
  const hl7 = F(f, T(3, 0.3), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 96, display: 'flex', justifyContent: 'center', opacity: 1 }}>
        <Tex tex="x = 2^{21},\quad y = 3^{14},\quad z = 5^{9}" size={54} />
      </div>
      <Ch x={70} y={180} items={CH3} st={st} size={44} gap={30} />
      <div style={{ position: 'absolute', inset: 0, opacity: panels }}>
        <Tag x={980} y={330} start={T(0, 0.1)} color={C.primary} size={36} out={T(4, 0.0)}>too big to multiply out</Tag>
        {/* left panel x vs y */}
        <Tx x={500} y={350} center mid tex="x \;\text{vs}\; y" size={60} start={T(0, 0.25)} color={VIO} />
        <Tx x={500} y={425} center mid tex="21 = 3 \times 7,\;\; 14 = 2 \times 7" size={50} start={T(0, 0.6)} />
        <Tx x={500} y={510} center mid tex="x = 2^{21} = (2^3)^7 = 8^7" size={52} start={T(1, 0.35)} />
        <Tx x={500} y={590} center mid tex="y = 3^{14} = (3^2)^7 = 9^7" size={52} start={T(2, 0.35)} />
        <Tx x={500} y={675} center mid tex="8^7 < 9^7 \Rightarrow x < y" size={60} start={T(3, 0.5)} color={C.green} />
        {hl7 > 0 && <div style={{ position: 'absolute', left: 120, top: 590, width: 760, height: 100, border: `5px solid ${AMB}`, borderRadius: 24, opacity: 0 }} />}
        {/* right panel x vs z */}
        <Tx x={1400} y={350} center mid tex="x \;\text{vs}\; z" size={60} start={T(4, 0.15)} color={VIO} />
        <Tx x={1400} y={425} center mid tex="21 = 7 \times 3,\;\; 9 = 3 \times 3" size={50} start={T(4, 0.45)} />
        <Tx x={1400} y={510} center mid tex="x = 2^{21} = (2^7)^3 = 128^3" size={52} start={T(5, 0.4)} />
        <Tx x={1400} y={590} center mid tex="z = 5^9 = (5^3)^3 = 125^3" size={52} start={T(6, 0.4)} />
        <Tx x={1400} y={675} center mid tex="125^3 < 128^3 \phantom{\Rightarrow z < x}" size={60} start={T(7, 0.3)} color={C.green} />
        <Tx x={1400} y={675} center mid tex="\phantom{125^3 < 128^3} \Rightarrow z < x" size={60} start={T(7, 0.7)} color={C.green} />
        <Tag x={1400} y={745} start={T(7, 0.75)} color={AMB} size={34} center>close!</Tag>
      </div>
      {big > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 560, display: 'flex', justifyContent: 'center', transform: `scale(${big})`, opacity: Math.min(1, big * 2) }}>
          <Tex tex="z < x < y" size={190} color={C.green} />
        </div>
      )}
      <Stage>
        <Confetti x={960} y={600} start={fin} seed={11} />
      </Stage>
      <Chime at={fin} />
    </>
  );
};

export { BLU, cl, tM, tN };
