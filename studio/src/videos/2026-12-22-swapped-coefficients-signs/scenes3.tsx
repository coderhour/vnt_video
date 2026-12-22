import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { A, B, BoxTex, CHIME, Card, Chip, GA, GB, Grid, L, Lbl, Mk, OK, RED, TICK, TexRow, win } from './parts';

// ============================================================ traps
const TrapCard: React.FC<{ start: number; end: number; name: string; children: React.ReactNode }> = ({ start, end, name, children }) => (
  <Card x={940} y={120} w={900} h={560} start={start} end={end} color={RED}>
    <div style={{ padding: '14px 30px' }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: RED }}>{name}</div>
      {children}
    </div>
  </Card>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e3 = L(scene, 3, 0.0) - 2, e4 = L(scene, 4, 0.0) - 2, e5 = L(scene, 5, 0.0) - 2;
  const ledger = [L(scene, 3, 0.0), L(scene, 4, 0.0), L(scene, 5, 0.0), L(scene, 5, 0.95)];
  const flash = f < e3 ? ({ kind: 'boundary', from: L(scene, 0, 0.55), to: e3 } as const) : f < e4 ? ({ kind: 'diag', from: e3, to: e4 } as const) : undefined;
  return (
    <>
      <Grid start={-60} k={2} crossAt={-60} t1={(a, b) => (a >= 2 * b ? -50 : 1e9)} t2={(a, b) => (b >= 2 * a ? -50 : 1e9)} line1={-30} line2={-30} flash={flash} />
      {/* A */}
      <TrapCard start={L(scene, 0, 0.5)} end={e3} name="Choice A · 180">
        <Lbl x={30} y={90} size={46} color={C.muted} start={L(scene, 0, 0.6)}>x &gt; 0 and y &gt; 0 (strict)</Lbl>
        <TexRow x={30} y={190} tex={`(${A},${B})=(2,1):\\ x=0,\\ y=1`} size={54} start={L(scene, 1, 0.3)} w={800} />
        <Chip x={30} y={290} start={L(scene, 1, 0.6)} color={OK} size={46}>0 is allowed ✓</Chip>
        <TexRow x={30} y={380} size={72} tex={`200-20=180`} start={L(scene, 2, 0.5)} w={700} />
        <Lbl x={30} y={490} size={40} color={C.muted} start={L(scene, 2, 0.6)}>10 + 10 boundary pairs removed</Lbl>
      </TrapCard>
      {/* C */}
      <TrapCard start={L(scene, 3, 0.05)} end={e4} name="Choice C · 220">
        <TexRow x={30} y={130} size={72} tex={`200+20=220`} start={L(scene, 3, 0.35)} w={700} />
        <Lbl x={30} y={260} size={46} color={RED} start={L(scene, 3, 0.55)}>adds the a = b pairs</Lbl>
        <Chip x={30} y={350} start={L(scene, 3, 0.7)} color={RED} size={46}>no solution there</Chip>
      </TrapCard>
      <TrapCard start={L(scene, 4, 0.05)} end={e5} name="Choice D · 380">
        <TexRow x={30} y={130} size={72} tex={`400-20=380`} start={L(scene, 4, 0.35)} w={700} />
        <Lbl x={30} y={260} size={46} color={RED} start={L(scene, 4, 0.5)}>drops only a = b</Lbl>
        <Chip x={30} y={350} start={L(scene, 4, 0.65)} color={RED} size={46}>no sign check</Chip>
      </TrapCard>
      <TrapCard start={L(scene, 5, 0.05)} end={9999} name="Choice E · 400">
        <TexRow x={30} y={130} size={72} tex={`20\\times20=400`} start={L(scene, 5, 0.35)} w={700} />
        <Lbl x={30} y={260} size={46} color={RED} start={L(scene, 5, 0.5)}>every pair counted</Lbl>
        <Chip x={30} y={350} start={L(scene, 5, 0.65)} color={RED} size={46}>no checks at all</Chip>
      </TrapCard>
      {['A', 'C', 'D', 'E'].map((l, i) => (
        <Chip key={l} x={940 + i * 225} y={730} start={ledger[i]} color={RED} solid={false} size={44}>{l} ✗</Chip>
      ))}
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={300} y={150} w={1320} start={4} color={GB}>
      <div style={{ padding: '24px 40px', textAlign: 'center' }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: GB, marginBottom: 14 }}>Your turn</div>
        <Tex tex={`1\\le ${A},${B}\\le20`} size={64} />
      </div>
    </Card>
    <TexRow x={960} y={400} w={1200} align="center" size={78} tex={`${A}x+${B}y=1\\qquad ${B}x+${A}y={\\color{#ef4343}3}`} start={L(scene, 1, 0.1)} />
    <Chip x={640} y={560} start={L(scene, 1, 0.65)} color={C.amber} size={60}>How many pairs?</Chip>
  </>
);

// ============================================================ try2
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={120} w={1250} start={0}>
      <div style={{ padding: '24px 40px', textAlign: 'center' }}>
        <Tex tex={`1\\le ${A},${B}\\le20`} size={56} />
        <div style={{ height: 10 }} />
        <Tex tex={`${A}x+${B}y=1\\qquad ${B}x+${A}y=3`} size={62} />
        <div style={{ fontSize: 50, fontWeight: 900, marginTop: 14 }}>How many pairs with x ≥ 0, y ≥ 0?</div>
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e2 = L(scene, 2, 0.0) - 2;
  const rowT = (b: number) => L(scene, 2, 0.1 + (b - 1) * 0.11);
  const t1 = (a: number, b: number) => rowT(b) + (a - 3 * b) * 1.4;
  const t2 = (a: number, b: number) => L(scene, 3, 0.1) + (a - 1) * 4 + (b - 3 * a) * 0.5;
  const counts = [18, 15, 12, 9, 6, 3];
  return (
    <>
      <TexRow x={940} y={120} size={64} tex={`x+y=\\dfrac{4}{${A}+${B}}`} start={L(scene, 0, 0.3)} end={e2} w={880} />
      <TexRow x={940} y={300} size={64} tex={`|x-y|=\\dfrac{2}{|${A}-${B}|}`} start={L(scene, 0, 0.7)} end={e2} w={880} />
      <TexRow x={940} y={490} size={60} tex={`${A}+${B}\\le2|${A}-${B}|`} start={L(scene, 1, 0.25)} end={e2} w={880} />
      <BoxTex x={940} y={590} size={64} tex={`${A}\\ge3${B}\\ \\text{or}\\ ${B}\\ge3${A}`} start={L(scene, 1, 0.6)} end={e2} />
      <Grid start={L(scene, 1, 0.5)} k={3} crossAt={L(scene, 1, 0.7)} t1={t1} t2={t2} line1={L(scene, 2, 0.0)} line2={L(scene, 3, 0.05)} />
      <Chip x={940} y={130} start={L(scene, 2, 0.05)} color={GA} size={44}>a ≥ 3b</Chip>
      {counts.map((n, i) => {
        const o = win(f, rowT(i + 1) + 8);
        return o > 0 ? (
          <div key={i} style={{ position: 'absolute', left: 960, top: 215 + i * 62, opacity: o, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', gap: 16 }}>
            <span style={{ color: GB, width: 160 }}>b = {i + 1}</span>
            <span style={{ color: GA }}>{n}</span>
          </div>
        ) : null;
      })}
      <TexRow x={960} y={620} size={52} tex={`18+15+12+9+6+3=63`} start={L(scene, 3, 0.0)} w={860} />
      <TexRow x={960} y={720} size={64} tex={`63\\times2=126`} start={L(scene, 3, 0.45)} w={560} />
      <Answer x={1620} y={420} value="126" start={L(scene, 3, 0.8)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={260} y={140} w={1400} start={L(scene, 0, 0.15)} color={GA}>
      <div style={{ padding: '30px 40px', textAlign: 'center', fontSize: 70, fontWeight: 900, lineHeight: 1.2 }}>
        Swapped coefficients?<br />
        <span style={{ color: GA }}>Add</span> and <span style={{ color: GB }}>subtract</span>
      </div>
    </Card>
    <TexRow x={960} y={460} size={64} tex={`x+y\\ \\text{and}\\ x-y`} start={L(scene, 1, 0.2)} w={700} align="center" />
    <TexRow x={960} y={580} size={68} tex={`x,y\\ge0\\iff|x-y|\\le x+y`} start={L(scene, 1, 0.55)} w={1200} align="center" />
    <Lbl x={960} y={700} w={1200} align="center" size={48} color={C.muted} start={L(scene, 1, 0.7)}>gap ≤ total</Lbl>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </>
);
void ease; void range; void Mk; void GB;
