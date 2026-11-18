import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Brk, Card, F, FlowRow, GRN, RAD, Role, RowStack, TL, TM, TagEq, TileFig, VIO, formTex, ta, tb, tc, tD, type RowDef, type TT } from './common';
import { Chime, Eq, Mk, Say, Tag, TokRow, pulse, type Tok } from './parts';

const fr = (n: string, d: string) => `\\dfrac{${n}}{${d}}`;
const RED = (t: string) => `{\\color{#ef4343}${t}}`;
const GREEN = (t: string) => `{\\color{#21c45d}${t}}`;
const EQ0 = `${ta}x^2 + ${tb}x + ${tc} = 0`;

// ======================================================================= intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = 0.5 + 0.5 * Math.sin(f / 6);
  const chip = (txt: string, x: number, i: number) => (
    <div key={txt} style={{ position: 'absolute', left: x, top: 420, width: 480, textAlign: 'center', background: C.card, borderRadius: 999, padding: '14px 0', fontSize: 62, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', transform: `scale(${1 + 0.05 * Math.sin(f / 7 + i * 2)})` }}>
      {txt}
    </div>
  );
  return (
    <>
      <Say x={960} y={105} w={1600} align="center" size={96} weight={900} start={at(scene, 1, 0.05)}>
        The Quadratic Formula
      </Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 235, display: 'flex', justifyContent: 'center' }}>
        <Tex tex="x^2 + 4x + 5 = 0" size={130} />
      </div>
      {chip('2 solutions', 150, 0)}
      {chip('1 solution', 720, 1)}
      {chip('none', 1290, 2)}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 540, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.violet, opacity: 0.4 + 0.6 * q }}>?</div>
      <Card x={0} cx={960} y={650} tex={formTex('plain')} size={56} o={F(f, at(scene, 1, 0.4), 14)} pad={30} />
    </>
  );
};

// ======================================================================= says
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (t: number) => F(f, at(scene, 0, t), 10);
  const toks = [
    { tex: `${ta}x^2`, show: g(0.45) } as { tex: string; show?: number; strike?: number },
    { tex: '+', show: g(0.55) },
    { tex: `${tb}x`, show: g(0.65) },
    { tex: '+', show: g(0.75) },
    { tex: tc, show: g(0.85) },
    { tex: '= 0', show: g(0.93) },
  ];
  // ax^2 greys out with a red cross on line 1
  const no = F(f, at(scene, 1, 0.6), 12);
  const eqOut = F(f, at(scene, 2, 0.0), 14);
  toks[0].strike = no;
  // formula card built term by term (identical layout via phantoms)
  const PH = `\\phantom{{}\\pm\\sqrt{${RAD}}}`;
  const v = [
    `x = \\dfrac{-${tb}${PH}}{\\phantom{2${ta}}}`,
    `x = \\dfrac{-${tb}\\pm\\phantom{\\sqrt{${RAD}}}}{\\phantom{2${ta}}}`,
    `x = \\dfrac{-${tb}\\pm\\sqrt{${RAD}}}{\\phantom{2${ta}}}`,
    formTex('plain'),
  ];
  const vt = [at(scene, 2, 0.12), at(scene, 2, 0.34), at(scene, 2, 0.58), at(scene, 2, 0.86)];
  const pmGlow = pulse(f, at(scene, 2, 0.55), at(scene, 2, 0.8));
  const cardX = 440;
  const cardY = 250;
  return (
    <>
      <div style={{ opacity: 1 - 0.55 * eqOut, position: 'absolute', left: 0, width: 1920, top: eqOut > 0 ? 120 - 20 * eqOut : 150, display: 'flex', justifyContent: 'center', transform: `scale(${1 - 0.35 * eqOut})`, transformOrigin: '50% 0' }}>
        <FlowRow toks={toks} size={120} />
      </div>
      <Tag x={800} y={340} start={at(scene, 0, 0.55)} color={VIO} size={46} out={at(scene, 1, 0.0)}>quadratic equation</Tag>
      <Tag x={800} y={330} start={at(scene, 1, 0.1)} color={VIO} size={56} out={at(scene, 2, 0.0)}>{'a ≠ 0'}</Tag>
      <Say x={1100} y={337} start={at(scene, 1, 0.65)} out={at(scene, 2, 0.0)} size={52} color={C.red} w={560}>no x² if a = 0</Say>
      {vt.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: cardX, top: cardY, background: C.card, borderRadius: 36, padding: '22px 46px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: i === 0 ? F(f, t - 6, 8) : F(f, t, 6), display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', zIndex: i }}>
          <Tex tex={v[i]} size={88} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: cardX + 395, top: cardY + 60, width: 70, height: 80, borderRadius: 20, background: `rgba(12,194,129,${0.35 * pmGlow})`, zIndex: 0 }} />
      <Eq x={330} y={620} start={at(scene, 2, 0.9)} tex={`x = \\dfrac{-${tb} ${'{\\color{#0cc281}+}'} \\sqrt{${RAD}}}{2${ta}}`} size={56} />
      <Eq x={1060} y={620} start={at(scene, 2, 0.94)} tex={`x = \\dfrac{-${tb} ${'{\\color{#ef4343}-}'} \\sqrt{${RAD}}}{2${ta}}`} size={56} />
    </>
  );
};

// ======================================================================= check
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = (t: number, i = 0) => F(f, at(scene, i, t), 10);
  const toks: TT[] = [
    { tex: 'x^2', tag: { text: 'a = 1', color: VIO, start: at(scene, 0, 0.55) } },
    { tex: '{}- 5x', tag: { text: 'b = −5', color: AMB, start: at(scene, 0, 0.7) } },
    { tex: '{}+ 6', tag: { text: 'c = 6', color: BLU, start: at(scene, 0, 0.85) } },
    { tex: '{}= 0' },
  ];
  return (
    <>
      <div style={{ opacity: sh(0.08) }}>
        <TagEq x={130} y={230} toks={toks} size={100} tagSize={40} />
      </div>
      <Eq x={140} y={420} start={at(scene, 1, 0.3)} tex={`${tb}^2 = (-5)^2 = 25`} size={60} />
      <Eq x={140} y={520} start={at(scene, 1, 0.5)} tex={`4${ta}${tc} = 4 \\cdot 1 \\cdot 6 = 24`} size={60} />
      <Eq x={140} y={620} start={at(scene, 1, 0.72)} tex={`25 - 24 = ${tD.replace('D', '1')}`} size={60} />
      <Eq x={140} y={720} start={at(scene, 1, 0.9)} tex={`\\sqrt{1} = 1`} size={60} />
      <Eq x={1080} y={215} start={at(scene, 2, 0.0)} tex={`x = ${fr('5 \\pm 1', '2')}`} size={72} />
      <Eq x={1080} y={460} start={at(scene, 2, 0.04)} tex={`${GREEN('+')}:\\;\\; ${fr('5 + 1', '2')} = ${fr('6', '2')}`} size={58} />
      <Eq x={1080} y={660} start={at(scene, 2, 0.5)} tex={`${RED('-')}:\\;\\; ${fr('5 - 1', '2')} = ${fr('4', '2')}`} size={58} />
      {[['x = 3', 460, 0.5], ['x = 2', 660, 0.93]].map(([t, y, q]) => (
        <div key={t as string} style={{ position: 'absolute', left: 1620, top: (y as number) + 8, background: C.green, color: '#fff', borderRadius: 30, padding: '6px 34px', fontSize: 62, fontWeight: 900, opacity: sh(q as number, 2), transform: `scale(${pop(f, at(scene, 2, q as number))})` }}>{t}</div>
      ))}
    </>
  );
};

// ======================================================================= proof1
const PX = 1100;
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cutT = at(scene, 2, 0.04);
  const legT = at(scene, 2, 0.2);
  const D = 22;
  const leg = [0, 1, 2, 3, 4].reduce((a, k) => a + ease(f, legT + k * D, D), 0);
  const fillT = at(scene, 4, 0.06);
  const cLbl: 0 | 1 | 2 = f >= at(scene, 3, 0.8) ? 2 : 1;
  const sqT = at(scene, 4, 0.4);
  return (
    <>
      <TileFig
        s={F(f, at(scene, 1, 0.1), 14)}
        r={F(f, at(scene, 1, 0.55), 14)}
        cut={F(f, cutT, 14)}
        leg={leg}
        corner={F(f, at(scene, 3, 0.05), 12)}
        cornerLbl={cLbl}
        fill={F(f, fillT, 12)}
        sq={F(f, sqT, 14)}
      />
      <Eq x={PX} y={135} start={at(scene, 0, 0.5)} tex="x^2 + 6x = 7" size={60} />
      <Eq x={PX} y={225} start={at(scene, 4, 0.12)} tex="x^2 + 6x + 9 = 7 + 9" size={50} />
      <Eq x={PX} y={315} start={at(scene, 4, 0.6)} tex="(x + 3)^2 = 16" size={60} />
      {/* helper square: side 4, area 16 */}
      {(() => {
        const o = F(f, at(scene, 4, 0.78), 12);
        const side = F(f, at(scene, 5, 0.0), 12);
        return (
          <div style={{ position: 'absolute', left: 1700, top: 215, width: 150, height: 150, background: 'rgba(12,194,129,0.16)', border: `5px solid ${C.primary}`, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.primary, borderRadius: 4 }}>
            16
            <div style={{ position: 'absolute', left: -48, top: 50, fontSize: 56, fontWeight: 900, color: C.ink, opacity: side }}>4</div>
            <div style={{ position: 'absolute', left: 56, top: -66, fontSize: 52, fontWeight: 900, color: C.ink, opacity: side }}>4</div>
          </div>
        );
      })()}
      <Eq x={PX} y={430} start={at(scene, 5, 0.12)} tex="x + 3 = 4 \;\text{or}\; x + 3 = -4" size={46} />
      <Say x={PX + 30} y={500} start={at(scene, 5, 0.3)} size={40} color={C.muted} weight={800} w={600}>{'(−4)² = 16 too'}</Say>
      <Eq x={PX} y={570} start={at(scene, 5, 0.58)} tex="x = 1 \;\text{or}\; x = -7" size={60} />
      <Tag x={PX} y={710} start={at(scene, 5, 0.45)} color={VIO} size={60}>Completing the square</Tag>
    </>
  );
};

// ======================================================================= proof2
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cutT = at(scene, 2, 0.4);
  const legT = at(scene, 2, 0.52);
  const D = 14;
  const leg = [0, 1, 2, 3, 4].reduce((a, k) => a + ease(f, legT + k * D, D), 0);
  const rows: RowDef[] = [
    { tex: EQ0, start: at(scene, 0, 0.7) },
    { tex: `x^2 + ${fr(tb, ta)}x + ${fr(tc, ta)} = 0`, start: at(scene, 1, 0.12) },
    { tex: `x^2 + ${fr(tb, ta)}x = -${fr(tc, ta)}`, start: at(scene, 1, 0.55) },
    { tex: `\\left(x + ${fr(tb, `2${ta}`)}\\right)^2 = ${fr(`${tb}^2`, `4${ta}^2`)} - ${fr(tc, ta)}`, start: at(scene, 4, 0.55), size: 48 },
    { tex: `${fr(tc, ta)} = ${fr(`4${ta}${tc}`, `4${ta}^2`)}`, start: at(scene, 5, 0.3) },
    { tex: `\\left(x + ${fr(tb, `2${ta}`)}\\right)^2 = ${fr(RAD, `4${ta}^2`)}`, start: at(scene, 6, 0.4), size: 48 },
    { tex: `x + ${fr(tb, `2${ta}`)} = \\pm${fr(`\\sqrt{${RAD}}`, `2${ta}`)}`, start: at(scene, 7, 0.4), size: 48 },
  ];
  const cardT = at(scene, 8, 0.38);
  const big = F(f, cardT, 16);
  const side = F(f, at(scene, 9, 0.0), 20);
  const rowsO = 1 - F(f, cardT - 6, 10);
  const pp = pop(f, cardT);
  // card centre: (960, 380) big -> (1390, 330) small
  const cx = 960 + 430 * side;
  const cy = 420 - 90 * side;
  const sc = (0.75 + 0.25 * Math.min(1.08, pp)) * (1 - 0.42 * side);
  const dim = 1 - 0.85 * big * (1 - side);
  return (
    <>
      <TileFig abc cut={F(f, cutT, 14)} leg={leg} rl={F(f, at(scene, 2, 0.1), 12)} corner={F(f, at(scene, 3, 0.1), 12)} cornerLbl={f >= at(scene, 3, 0.4) ? 2 : 1} fill={F(f, at(scene, 4, 0.05), 12)} sq={F(f, at(scene, 4, 0.35), 14)} dim={dim} s={F(f, 2, 14)} r={F(f, 8, 14)} lbl={1} />
      <div style={{ opacity: rowsO }}>
        <RowStack x={1090} y={130} gap={178} rows={rows} slots={3} />
        <Say x={1090} y={730} start={at(scene, 7, 0.62)} size={42} color={C.muted} weight={800} w={780}>
          <Tex tex="\sqrt{4a^2} = 2|a|" size={44} color={C.muted} />
          {'   '}the ± covers the sign
        </Say>
      </div>
      {big > 0.01 && (
        <div style={{ position: 'absolute', left: cx, top: cy, opacity: big, transform: `translate(-50%,-50%) scale(${sc})`, background: C.card, borderRadius: 44, border: `6px solid ${C.primary}`, padding: '34px 70px', boxShadow: `0 0 ${60 * (1 - side)}px rgba(12,194,129,0.45)`, whiteSpace: 'nowrap' }}>
          <Tex tex={formTex('plain')} size={108} />
        </div>
      )}
      <Say x={1390} y={560} w={700} align="center" start={at(scene, 9, 0.35)} size={50} weight={900} color={C.primary}>completing the square, once with letters</Say>
      <Chime at={at(scene, 8, 0.93)} />
    </>
  );
};

void [Brk, TL, TM, Chime, GRN, Eq];
