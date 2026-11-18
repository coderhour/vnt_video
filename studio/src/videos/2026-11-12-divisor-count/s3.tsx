import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ALL, AMB, BLU, GRN, Grid100, Mk, P1, Pl, RED, Row, SLATE, TEAL, VIO, tB, tG, tR, tT, tV, Tile } from './parts';

const RedCard: React.FC<{ x: number; y: number; w: number; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, out, size = 54, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: RED, color: '#fff', borderRadius: 26, padding: '12px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 8px 26px rgba(239,67,67,0.28)', ...s, opacity: o }}>
      {children}
    </div>
  );
};

// ======================= traps =======================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const l5 = t(4, 0);
  const l7 = t(6, 0);
  const figO = 1 - ease(f, l5, 10);
  const rowLit = (i: number) => {
    const s = t(3, 0.12 + i * 0.22);
    return ease(f, s, 6) * (1 - ease(f, s + 0.2 * scene.lines[3].frames, 8));
  };
  const sweepOn = ease(f, t(3, 0.1), 4);
  return (
    <>
      <div style={{ opacity: figO }}>
        <Stage>
          <Grid100 ox={230} oy={400} s={0.62} words={false} vals={ALL(-100)} zero={[t(1, 0.62), t(1, 0.62) + 110]} tint={(i) => (sweepOn > 0 ? rowLit(i) : 0)} />
        </Stage>
      </div>
      <RedCard x={1000} y={200} w={830} start={t(0, 0.1)} out={l5}>Trap 1: forgetting the + 1</RedCard>
      <Row x={1000} y={310} tex={tR(`2^2 \\times 5^2 \\to 2 \\times 2 = 4`)} start={t(1, 0.4)} out={l5} size={52} />
      <Mk x={1570} y={316} ok={false} start={t(1, 0.55)} out={l5} />
      <Row x={1000} y={390} tex={`${tG('9')} \\text{ divisors}`} start={t(1, 0.7)} out={l5} size={64} />
      <Mk x={1330} y={398} ok start={t(1, 0.78)} out={l5} />
      <RedCard x={1000} y={490} w={830} start={t(2, 0.05)} out={l5}>Trap 2: adding</RedCard>
      <Row x={1000} y={590} tex={tR('3 + 3 = 6')} start={t(2, 0.6)} out={l5} size={64} />
      <Mk x={1400} y={598} ok={false} start={t(2, 0.78)} out={l5} />
      <Row x={1000} y={680} tex={`3 \\times 3`} start={t(3, 0.55)} out={l5} size={64} />
      <Mk x={1230} y={688} ok start={t(3, 0.7)} out={l5} />
      {/* trap 3 */}
      <RedCard x={260} y={210} w={1400} start={t(4, 0.05)} out={l7}>Trap 3: a power of a number that isn't prime</RedCard>
      <Row x={380} y={340} tex={`${tR('10')}^3 \\to 3 + 1 = 4`} start={t(4, 0.45)} out={l7} size={72} />
      <Mk x={1040} y={352} ok={false} start={t(4, 0.65)} out={l7} />
      <Row x={380} y={470} tex={`${tR('10')}^3 = ${tB('2^3')} \\times ${tT('5^3')}`} start={t(5, 0.12)} out={l7} size={72} />
      <Row x={380} y={590} tex={`4 \\times 4 = ${tG('16')}`} start={t(5, 0.5)} out={l7} size={72} />
      <Mk x={840} y={602} ok start={t(5, 0.62)} out={l7} />
      {/* trap 4 */}
      <RedCard x={260} y={210} w={1400} start={t(6, 0.05)}>Trap 4: the same prime twice</RedCard>
      <Row x={380} y={340} tex={`8 \\times 4 = ${tB('2^3')} \\times ${tB('2^2')}`} start={t(6, 0.55)} size={72} />
      <Row x={380} y={450} tex={`${tB('2^3')} \\times ${tB('2^2')} = ${tB('2^5')} = 32`} start={t(7, 0.08)} size={72} />
      <Row x={380} y={560} tex={`${tB('5')} ${P1} = ${tG('6')}`} start={t(7, 0.5)} size={72} />
      <Mk x={780} y={572} ok start={t(7, 0.6)} />
      <Row x={380} y={670} tex={tR('(3 + 1)(2 + 1) = 4 \\times 3 = 12')} start={t(7, 0.86)} size={64} />
      <Mk x={1335} y={678} ok={false} start={t(7, 0.9)} />
    </>
  );
};

// ======================= tips =======================
const DIV = [1, 2, 4, 5, 10, 20, 25, 50, 100];
const TX = (i: number) => 230 + i * 182.5;
const TY = 520;
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const l3 = t(2, 0);
  const dim = (1 - 0.7 * ease(f, l3, 10)) * (1 - ease(f, t(3, 0), 10));
  const arcT = [0.15, 0.35, 0.55, 0.75].map((p) => t(1, p));
  const loop = ease(f, t(2, 0.15), 20);
  return (
    <>
      {DIV.map((n, i) => (
        <Tile key={n} x={TX(i)} y={TY} text={String(n)} start={t(0, 0.25 + i * 0.06)} w={130} h={90} size={52} outline={i === 4 && f >= l3 ? AMB : SLATE} />
      ))}
      <Stage>
        <g opacity={dim}>
          {[0, 1, 2, 3].map((k) => {
            const xa = TX(k);
            const xb = TX(8 - k);
            const h = 270 - 62 * k;
            const p = ease(f, arcT[k], 16);
            return <path key={k} d={`M ${xa} ${TY - 45} A ${(xb - xa) / 2} ${h} 0 0 1 ${xb} ${TY - 45}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
          })}
        </g>
        <path d={`M ${TX(4) - 40} ${TY + 45} C ${TX(4) - 110} ${TY + 170}, ${TX(4) + 110} ${TY + 170}, ${TX(4) + 40} ${TY + 45}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - loop} opacity={1 - ease(f, t(3, 0), 10)} />
      </Stage>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 960 - 130, width: 260, top: TY - 45 - (270 - 62 * k) - 50, textAlign: 'center', opacity: ease(f, arcT[k] + 12, 8) * dim, background: C.bg, borderRadius: 12 }}>
          <Tex tex={`${DIV[k]} \\times ${DIV[8 - k]}`} size={40} color={GRN} />
        </div>
      ))}
      <Row x={150} y={690} tex={`10 \\times 10 = 100`} start={t(2, 0.35)} out={t(3, 0)} size={64} />
      <Row x={1000} y={690} tex={`4 \\text{ pairs} + 1 = ${tG('9')}`} start={t(2, 0.7)} out={t(3, 0)} size={64} />
      <Pl cx={960} y={650} start={t(3, 0.55)} color={VIO} size={56}>Odd count ⇔ perfect square</Pl>
    </>
  );
};

// ======================= summary =======================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const tags: [string, number][] = [
    ['6⁴: primes first', 420],
    ['360: odd = no 2s', 960],
    ['2n: one more row', 1500],
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 700, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Row x={960} y={165} center w={1760} tex={`n = ${tB('p')}^{${tB('a')}}\\,${tV('q')}^{${tV('b')}}\\,${tT('r')}^{${tT('c')}} \\Rightarrow (${tB('a')}${P1})(${tV('b')}${P1})(${tT('c')}${P1})`} start={t(0, 0.25)} size={84} />
      <Stage>
        <Grid100 ox={250} oy={460} s={0.55} words={false} vals={ALL(-100)} zero={[t(1, 0.35), t(1, 0.35) + 50]} hdr={ease(f, t(0, 0.5), 10)} />
      </Stage>
      <Row x={660} y={470} tex={`${tB('3')} \\times ${tT('3')} = ${tG('9')}`} start={t(0, 0.6)} size={88} />
      <Pl cx={1160} y={600} start={t(1, 0.2)} color={AMB} size={50}>+ 1 = the zero choice</Pl>
      {tags.map(([text, x], i) => (
        <Pl key={text} cx={x} y={725} start={t(2, 0.2 + i * 0.25)} color={[BLU, VIO, TEAL][i]} size={44}>
          {text}
        </Pl>
      ))}
      <SignOff start={t(3, 0.6)} text="Happy dividing!" />
    </>
  );
};

void [pop, Tile, tG];
