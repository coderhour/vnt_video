import { useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Cb, Card, DTile, E, EqC, GRID, SLATE, Layer, Txt, R, VIO, AMB, BLU, lerp, pitch, pulse } from './kit';
import { Mk, Tag, tA, tB, tC, tG } from './parts';

const ab = `\\overline{${tA()}${tB()}}`;
const ba = `\\overline{${tB()}${tA()}}`;
const abc = `\\overline{${tA()}${tB()}${tC()}}`;
const cba = `\\overline{${tC()}${tB()}${tA()}}`;
const red = (s: string) => `{\\color{#ef4343}${s}}`;

const Pg: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = E(f, from, 10) * (to === undefined ? 1 : 1 - E(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ opacity: o, position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>{children}</div>;
};
const Title: React.FC<{ y?: number; children: React.ReactNode }> = ({ y = 120, children }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.red }}>{children}</div>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc = scene;
  const p1e = at(sc, 1, 0);
  const p2e = at(sc, 3, 0);
  const sw = lerp(f, at(sc, 1, 0.45), at(sc, 1, 0.45) + 30);
  const arc = 60 * Math.sin(Math.PI * sw);
  const P = pitch(1);
  const zeroRed = E(f, at(sc, 1, 0.62), 10);
  const bGlow = E(f, at(sc, 3, 0.5), 8) * pulse(f);
  return (
    <>
      <Pg from={2} to={p1e}>
        <Title>Trap 1: reading ab as a × b</Title>
        <DTile x={850} y={260} ch="3" color={VIO} />
        <DTile x={850 + P} y={260} ch="6" color={AMB} />
        <EqC y={430} start={at(sc, 0, 0.5)} tex={`36 \\ne 3 \\times 6 = ${red('\\cancel{18}')}`} size={88} />
        <EqC y={590} start={at(sc, 0, 0.75)} tex={`\\overline{ab} \\ne a \\times b`} size={72} />
      </Pg>
      <Pg from={p1e + 4} to={p2e}>
        <Title>Trap 2: a first digit of 0</Title>
        <DTile x={850} y={240} ch="4" color={VIO} />
        <DTile x={850 + P} y={240} ch="0" color={AMB} />
        <DTile x={850 + P * sw} y={240 + 150 * sw - arc} ch="4" color={VIO} z={2} o={sw > 0 ? 1 : 0} />
        <DTile x={850 + P - P * sw} y={240 + 150 * sw + arc} ch="0" color={AMB} red={zeroRed} z={1} o={sw > 0 ? 1 : 0} />
        <EqC y={560} start={at(sc, 1, 0.75)} tex={`04 = 4`} size={88} />
        <Tag x={1260} y={585} start={at(sc, 1, 0.8)} color={C.red} size={48}>one digit</Tag>
        <Card x={560} y={730} start={at(sc, 2, 0.15)} size={52} border={C.red}>
          both two-digit → <span style={{ color: C.red }}>40 is out</span>
        </Card>
      </Pg>
      <Pg from={p2e + 4}>
        <Title>Trap 3: using 9 for three digits</Title>
        <DTile x={120} y={300} ch="a" color={VIO} s={0.9} />
        <DTile x={120 + pitch(0.9)} y={300} ch="b" color={AMB} s={0.9} glow={bGlow} />
        <DTile x={120 + 2 * pitch(0.9)} y={300} ch="c" color={BLU} s={0.9} />
        <div style={{ position: 'absolute', left: 120 + pitch(0.9) - 24, top: 425, width: 140, textAlign: 'center', fontSize: 40, fontWeight: 900, color: AMB, opacity: E(f, at(sc, 3, 0.5), 8) }}>cancels</div>
        <R x={560} y={250} start={at(sc, 3, 0.35)} tex={`${abc} - ${cba} = ${tG('99')}(${tA()} - ${tC()})`} size={64} />
        <R x={560} y={390} start={at(sc, 3, 0.7)} tex={red(`\\cancel{9(a - c)}`)} size={64} />
        <R x={560} y={540} start={at(sc, 4, 0.2)} tex={`${red('594 \\div 9 = 66')}`} size={72} />
        <Tag x={1260} y={560} start={at(sc, 4, 0.5)} color={C.red} size={48}>not a digit</Tag>
      </Pg>
    </>
  );
};

export const Tips: SceneComponent = ({ scene }) => {
  const sc = scene;
  const l2 = at(sc, 2, 0);
  return (
    <>
      <EqC y={200} start={at(sc, 0, 0.45)} out={l2} framed tex={`${ab} + ${ba} = 11(${tA()} + ${tB()})`} size={88} />
      <EqC y={420} start={at(sc, 1, 0.1)} out={l2} tex={`36 + 63 = 99 = 11 \\times 9`} size={80} />
      <Mk x={1450} y={450} ok start={at(sc, 1, 0.8)} out={l2} />
      <EqC y={230} start={at(sc, 2, 0.15)} framed tex={`n - (\\text{digit sum}) = \\text{multiple of } 9`} size={72} />
      <EqC y={450} start={at(sc, 2, 0.65)} tex={`84 - 12 = 72`} size={88} />
      <Tag x={1340} y={480} start={at(sc, 2, 0.85)} color={VIO} size={52}>÷ 9 ✓</Tag>
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc = scene;
  const X = 110;
  const ex = (y: number, a: string, b: string, st: number) => (
    <Card x={990} y={y} w={900} start={st} size={48}>
      <span style={{ color: C.muted, fontWeight: 800 }}>{a}</span> <span style={{ color: C.primary }}>→ {b}</span>
    </Card>
  );
  return (
    <>
      <R x={X} y={140} start={at(sc, 0, 0.5)} tex={`${ab} = 10${tA()} + ${tB()}`} size={64} />
      <R x={X} y={250} start={at(sc, 0, 0.78)} tex={`${abc} = 100${tA()} + 10${tB()} + ${tC()}`} size={64} />
      <R x={X} y={360} start={at(sc, 1, 0.25)} tex={`${ab} - ${ba} = 9(${tA()} - ${tB()})`} size={64} />
      <R x={X} y={470} start={at(sc, 1, 0.6)} tex={`${abc} - ${cba} = 99(${tA()} - ${tC()})`} size={64} />
      <div style={{ position: 'absolute', left: X, top: 698, opacity: E(f, at(sc, 2, 0.3), 12) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, background: C.card, border: `5px solid ${C.primary}`, borderRadius: 28, padding: '12px 30px', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
          <svg width={120} height={140} viewBox="0 0 120 140">
            {Array.from({ length: 10 }, (_, k) => (
              <rect key={k} x={10} y={4 + k * 13} width={13} height={13} fill="rgba(12,194,129,0.6)" stroke={GRID} strokeWidth={1.2} />
            ))}
            <rect x={60} y={121} width={13} height={13} fill="rgba(12,194,129,0.6)" stroke={GRID} strokeWidth={1.2} />
          </svg>
          <div style={{ fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>A rod and a cube differ by <span style={{ color: C.primary }}>9</span></div>
        </div>
      </div>
      <Card x={X} y={578} start={at(sc, 1, 0.8)} size={48} border={SLATE}>
        digits 0–9 · first digit ≠ 0
      </Card>
      {ex(200, '7 × digit sum', '84', at(sc, 2, 0.15))}
      {ex(340, "Lena's flip", '8', at(sc, 2, 0.4))}
      {ex(480, 'first digit to the end', '7 numbers', at(sc, 2, 0.65))}
      <SignOff start={at(sc, 3, 0.1)} text="See you at the next one!" />
      <Layer>
        <Txt x={0} y={0} text="" o={0} />
        <Cb x={0} y={0} size={0} fill="none" stroke="none" o={0} />
      </Layer>
    </>
  );
};
