import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Coin, Grid, Spinner, T } from './figs';
import { AMB, BLU, Eq, F, GRN, Mk, NEUTRAL, Say, Tag, VIO, mix, tB, tG, tV, win } from './parts';

const Cardy: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, out, color = C.line, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: C.card, border: `6px solid ${color}`, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const s1 = win(f, at(scene, 0, 0), at(scene, 4, 0));
  const s2 = win(f, at(scene, 4, 0), at(scene, 7, 0));
  const s3 = win(f, at(scene, 7, 0));
  const split = g(2, 0.1);
  const tag3 = win(f, at(scene, 1, 0.55), at(scene, 3, 0.0));
  // dice grid
  const D0 = { x: 300, y: 300, c: 70 };
  const inB = (r: number, c: number) => r < 5 && c < 5;
  const v8 = (r: number, c: number) => (inB(r, c) ? F(f, at(scene, 6, 0.05) + r * 4 + c * 2, 8) : 0);
  const gr9 = (r: number, c: number) => (inB(r, c) ? 0 : F(f, at(scene, 6, 0.65) + (r + c), 8));
  const red7 = g(5, 0.35);
  const badO = win(f, at(scene, 8, 0.05));
  return (
    <>
      {/* ---------- trap 1 ---------- */}
      <Say x={140} y={125} w={1000} start={at(scene, 0, 0.1)} out={at(scene, 4, 0)} size={64} weight={900} color={C.red}>Trap 1: not equally likely</Say>
      <Stage>
        <g opacity={s1}>
          <Coin x={200} y={265} r={34} face="H" o={g(1, 0.05)} />
          <Coin x={285} y={265} r={34} face="T" o={g(1, 0.05)} />
        </g>
      </Stage>
      <div style={{ opacity: s1 }}>
        <Cardy x={140} y={330} w={420} h={110} start={at(scene, 1, 0.3)} color={C.red}>2 heads</Cardy>
        {split < 0.5 && <Cardy x={140} y={480} w={420} h={110} start={at(scene, 1, 0.45)} out={at(scene, 2, 0.1)} color={C.red}>1 of each</Cardy>}
        <Cardy x={140} y={480} w={200} h={110} start={at(scene, 2, 0.15)} color={C.red}><Coin2 a="H" b="T" /></Cardy>
        <Cardy x={360} y={480} w={200} h={110} start={at(scene, 2, 0.3)} color={C.red}><Coin2 a="T" b="H" /></Cardy>
        <Cardy x={140} y={630} w={420} h={110} start={at(scene, 1, 0.6)} color={C.red}>2 tails</Cardy>
        {[330, 480, 630].map((ty, k) => (
          <div key={k} style={{ position: 'absolute', left: 600, top: ty + 2, opacity: tag3 }}>
            <Tex tex={'\\color{#ef4343}\\dfrac13'} size={50} />
          </div>
        ))}
        {[330, 480, 630].map((ty, k) => (
          <Mk key={'m' + k} x={700} y={ty + 28} ok={false} start={at(scene, 2, 0.05 + k * 0.08)} out={at(scene, 3, 0)} />
        ))}
        <Eq x={1000} y={290} start={at(scene, 3, 0.3)} size={68} tex={`P(\\text{2 heads}) = \\dfrac{${tG('1')}}{${tB('4')}}`} />
        <Eq x={1000} y={500} start={at(scene, 3, 0.65)} size={68} tex={`P(\\text{1 of each}) = \\dfrac{${tG('2')}}{${tB('4')}}`} />
        <Mk x={1740} y={540} ok start={at(scene, 3, 0.9)} />
      </div>
      {/* ---------- trap 2 ---------- */}
      <Say x={140} y={125} w={1200} start={at(scene, 4, 0.1)} out={at(scene, 7, 0)} size={64} weight={900} color={C.red}>Trap 2: adding for at least one</Say>
      <Stage>
        <g opacity={s2}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <T key={'r' + i} x={265} y={D0.y + i * D0.c + 35} s={i + 1} size={48} o={g(4, 0.35 + i * 0.04)} />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <T key={'c' + i} x={D0.x + i * D0.c + 35} y={D0.y - 32} s={i + 1} size={48} o={g(4, 0.35 + i * 0.04)} />
          ))}
          <Grid
            x0={D0.x}
            y0={D0.y}
            cw={D0.c}
            ch={D0.c}
            rows={6}
            cols={6}
            o={() => g(4, 0.4, 14)}
            fill={(r, c) => (inB(r, c) ? mix(NEUTRAL, VIO, 0.85 * v8(r, c)) : mix(NEUTRAL, GRN, 0.75 * gr9(r, c)))}
            ring={(r, c) => ((r === 5 || c === 5) && red7 > 0.05 && gr9(r, c) < 0.05 ? { color: C.red, w: 6 * red7 } : undefined)}
          />
          <T x={D0.x + 5 * D0.c + 35} y={D0.y + 5 * D0.c + 35} s="×2" size={44} color={C.red} o={g(5, 0.7) * (1 - g(6, 0))} />
        </g>
      </Stage>
      <div style={{ opacity: s2 }}>
        <Eq x={1000} y={230} start={at(scene, 4, 0.78)} out={at(scene, 6, 0)} size={84} tex={`${'{\\color{#ef4343}'}\\dfrac16 + \\dfrac16}`} />
        <Eq x={1000} y={470} start={at(scene, 5, 0.2)} out={at(scene, 6, 0)} size={60} tex={`${'{\\color{#ef4343}'}= \\dfrac{6}{36} + \\dfrac{6}{36} = \\dfrac{12}{36}}`} />
        <Eq x={1000} y={230} start={at(scene, 6, 0.3)} size={84} tex={`5 \\times 5 = ${tV('25')}`} />
        <Eq x={1000} y={360} start={at(scene, 6, 0.55)} size={84} tex={`36 - 25 = ${tG('11')}`} />
        <Eq x={1000} y={500} start={at(scene, 6, 0.74)} size={84} tex={`\\dfrac{${tG('11')}}{${tB('36')}}`} />
        <Mk x={1250} y={540} ok start={at(scene, 6, 0.92)} />
      </div>
      {/* ---------- trap 3 ---------- */}
      <Say x={140} y={125} w={1200} start={at(scene, 7, 0.05)} size={64} weight={900} color={C.red}>Trap 3: the wrong opposite</Say>
      <div style={{ opacity: s3 }}>
        <Cardy x={140} y={280} w={560} h={120} start={at(scene, 7, 0.3)} color={C.green}><span style={{ color: GRN }}>at least one head</span></Cardy>
        <div style={{ position: 'absolute', left: 740, top: 295, opacity: ease(f, at(scene, 7, 0.45), 10) }}><Tex tex="\leftrightarrow" size={96} /></div>
        <Cardy x={920} y={280} w={460} h={120} start={at(scene, 7, 0.55)} color={VIO}><span style={{ color: VIO }}>no heads</span></Cardy>
        <Mk x={1410} y={313} ok start={at(scene, 7, 0.8)} />
        <Cardy x={140} y={470} w={560} h={120} start={at(scene, 8, 0.1)} color={C.red}><span style={{ color: C.red }}>at least one tail</span></Cardy>
        <Mk x={730} y={503} ok={false} start={at(scene, 8, 0.25)} />
      </div>
      <Stage>
        <g opacity={badO}>
          {(['H', 'T', 'T', 'T'] as const).map((fc, j) => (
            <Coin key={j} x={960 + j * 100} y={560} r={40} face={fc} o={g(8, 0.3 + j * 0.05)} />
          ))}
          <T x={960} y={660} s="has a head ✓" size={48} color={AMB} anchor="start" o={g(8, 0.6)} />
          <T x={960} y={730} s="has a tail ✓" size={48} color="#64748b" anchor="start" o={g(8, 0.8)} />
        </g>
      </Stage>
    </>
  );
};

const Coin2: React.FC<{ a: 'H' | 'T'; b: 'H' | 'T' }> = ({ a, b }) => (
  <svg width={150} height={64} viewBox="0 0 150 64">
    <Coin x={32} y={32} r={28} face={a} />
    <Coin x={110} y={32} r={28} face={b} />
  </svg>
);

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const sp = win(f, at(scene, 1, 0.0), at(scene, 2, 0.0));
  const G1 = { x: 300, y: 330, c: 80 };
  const gv = (r: number, c: number) => (r < 4 && c < 4 ? F(f, at(scene, 2, 0.35) + r * 4 + c * 2, 8) : 0);
  return (
    <>
      <Cardy x={150} y={130} w={1500} h={140} start={at(scene, 0, 0.3)} color={C.line}>
        <Tex tex={`${tG('\\text{at least one}')} \\quad\\to\\quad ${tB('1')} - ${tV('\\text{none}')}`} size={84} />
      </Cardy>
      <Stage>
        <g opacity={sp}>
          <Spinner cx={480} cy={540} r={200} n={5} numbers numSize={60} fill={(k) => (k < 4 ? mix(NEUTRAL, VIO, 0.85 * F(f, at(scene, 1, 0.55 + k * 0.05), 10)) : NEUTRAL)} appear={() => g(1, 0.05)} />
        </g>
        <g opacity={g(2, 0.05)}>
          {[0, 1, 2, 3, 4].map((i) => (
            <T key={'r' + i} x={G1.x - 35} y={G1.y + i * G1.c + 40} s={i + 1} size={48} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <T key={'c' + i} x={G1.x + i * G1.c + 40} y={G1.y - 35} s={i + 1} size={48} />
          ))}
          <Grid x0={G1.x} y0={G1.y} cw={G1.c} ch={G1.c} rows={5} cols={5} fill={(r, c) => mix(NEUTRAL, VIO, 0.85 * gv(r, c))} />
        </g>
      </Stage>
      <Tag x={1000} y={330} start={at(scene, 1, 0.2)} out={at(scene, 2, 0)} color={C.ink} size={46}>separate spins: chances multiply</Tag>
      <Eq x={1000} y={450} start={at(scene, 1, 0.75)} out={at(scene, 2, 0)} size={80} tex={`P(\\text{no } 5) = \\dfrac{${tV('4')}}{${tB('5')}}`} />
      <Eq x={820} y={470} start={at(scene, 2, 0.45)} size={80} tex={`\\dfrac{${tV('4')}}{${tB('5')}} \\times \\dfrac{${tV('4')}}{${tB('5')}} = \\dfrac{${tV('16')}}{${tB('25')}}`} out={undefined} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const reminders: [string, string][] = [
    ['Coins: list them', GRN],
    ['Two spins: grid', BLU],
    ['6 flips: count the opposite', VIO],
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 710, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <Spinner cx={330} cy={440} r={200} fill={(k) => (k < 3 ? GRN : mix(NEUTRAL, VIO, 0.85))} />
      </Stage>
      <Eq x={640} y={135} start={at(scene, 0, 0.25)} size={80} tex={`P = \\dfrac{${tG('\\text{favorable}')}}{${tB('\\text{total}')}}`} />
      <Eq x={640} y={385} start={at(scene, 1, 0.25)} size={80} tex={`P(${tV('\\text{not }A')}) = ${tB('1')} - P(${tG('A')})`} />
      <Tag x={640} y={560} start={at(scene, 0, 0.8)} color={BLU} size={50}>equally likely outcomes</Tag>
      <div style={{ position: 'absolute', left: 100, top: 710, display: 'flex', gap: 24 }}>
        {reminders.map(([t, c], i) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', opacity: g(1, 0.45 + i * 0.17), transform: `translateY(${(1 - g(1, 0.45 + i * 0.17)) * 20}px)` }}>
            {t}
          </div>
        ))}
      </div>
      <Tag x={640} y={642} start={at(scene, 1, 0.85)} color={C.ink} size={48}>at least one → 1 − none</Tag>
      <SignOff start={at(scene, 2, 0.6)} text="Keep flipping!" />
    </>
  );
};
