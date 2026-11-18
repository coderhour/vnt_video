import { useCurrentFrame } from 'remotion';
import { clamp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { CH, CW, Cell, F, Brace, Txt, colX } from './fig';
import { at, AMB, Chime, Eq, GRN, Tag, TokRow, VIO, pulse, tA, tN, tR, tS, type Tok } from './parts';

const Y1 = 300;
const Y2 = 470;
const LW = 150;
const lx = (k: number) => 160 + 180 * k;
const NUM1 = ['2', '6', '18', '54'];
const NUM2 = ['6', '18', '54', '162'];
const sumS = (s = 'S') => tS(s);
const tint = (p: number, x: number, y: number, w: number, h: number) =>
  p <= 0 ? null : <div key={x} style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 30, background: `rgba(12,194,129,${0.16 * p})`, border: `5px solid rgba(12,194,129,${p})`, boxSizing: 'border-box' }} />;
const Lab: React.FC<{ y: number; tex: string; o: number }> = ({ y, tex, o }) => (
  <div style={{ position: 'absolute', left: 30, width: 120, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
    <Tex tex={tex} size={64} />
  </div>
);
const Minus: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <div style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
    <Tex tex="-" size={110} color={C.ink} />
  </div>
);

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // ---- numeric phase (lines 0-4) ----
  const c1 = [0.38, 0.5, 0.62, 0.74].map((t) => at(scene, 0, t));
  const dropT = at(scene, 1, 0.06);
  const drop = F(f, dropT, 20);
  const mt = [0.34, 0.46, 0.58, 0.7].map((t) => at(scene, 1, t));
  const slideT = at(scene, 2, 0.08);
  const slide = F(f, slideT, 35);
  const twinP = (c: number) => pulse(f, at(scene, 2, 0.45 + (c - 1) * 0.11), at(scene, 2, 0.54 + (c - 1) * 0.11));
  const st = [0, 0.3, 0.38, 0.46].map((t) => at(scene, 3, t));
  const sk = (c: number) => F(f, st[c], 10);
  const gone = (c: number) => 1 - F(f, st[c] + 12, 10);
  const numOut = 1 - F(f, at(scene, 5, 0.0), 10);
  const numTwinOn = (c: number) => twinP(c) * gone(c);
  const glow2 = F(f, at(scene, 3, 0.62), 10);
  const glow1 = F(f, at(scene, 3, 0.8), 10);

  // ---- letter phase (lines 5-9) ----
  const L1 = [`${tA()}`, `${tA()}${tR()}`, `${tA()}${tR()}^{2}`, '\\cdots', `${tA()}${tR()}^{${tN('n-1')}}`];
  const L2 = [`${tA()}${tR()}`, `${tA()}${tR()}^{2}`, `${tA()}${tR()}^{3}`, '\\cdots', `${tA()}${tR()}^{${tN('n')}}`];
  const l1t = [0.3, 0.38, 0.44, 0.5, 0.64].map((t) => at(scene, 5, t));
  const dropL = at(scene, 6, 0.06);
  const dropLp = F(f, dropL, 20);
  const mtL = [0.24, 0.34, 0.44, 0.5, 0.64].map((t) => at(scene, 6, t));
  const slideL = F(f, at(scene, 7, 0.04), 35);
  const stL = [0, 0.26, 0.34, 0.42, 0.5].map((t) => at(scene, 7, t));
  const skL = (c: number) => F(f, stL[c], 10);
  const goneL = (c: number) => 1 - F(f, stL[c] + 12, 10);
  const letOn = F(f, at(scene, 5, 0.0), 10);
  const letOut = 1 - F(f, at(scene, 9, 0.0), 12);
  const glowL = F(f, at(scene, 7, 0.62), 10);

  // ---- final box ----
  const boxT = at(scene, 9, 0.28);
  const bp = F(f, boxT, 14);
  const pop = bp < 1 ? 0.6 + 0.4 * bp + 0.1 * Math.sin(bp * Math.PI) : 1;

  const hlS = pulse(f, at(scene, 8, 0.18), at(scene, 8, 0.4));
  const hlA = pulse(f, at(scene, 8, 0.5), at(scene, 8, 0.75));
  const eqToks: Tok[] = [
    { tex: sumS(), hl: hlS },
    { tex: `(${tR()} - 1)`, show: 1 },
    { tex: '=', show: 1 },
    { tex: tA(), hl: hlA },
    { tex: `(${tR()}^{${tN()}} - 1)`, show: 1 },
  ];

  return (
    <>
      {/* ---------------- numbers ---------------- */}
      <div style={{ position: 'absolute', inset: 0, opacity: numOut * (letOn < 1 ? 1 : 0) }}>
        {[1, 2, 3].map((c) => tint(numTwinOn(c), colX(c) - 10, Y1 - 10, CW + 20, Y2 + CH - Y1 + 20))}
        <Stage>
          <Brace x0={colX(0)} x1={colX(3) + CW} y={Y1 - 14} dir={-1} o={F(f, at(scene, 0, 0.84), 10)} label="S" />
        </Stage>
        <Lab y={Y1 + 22} tex={sumS()} o={F(f, at(scene, 0, 0.84), 10)} />
        {NUM1.map((t, c) => (
          <Cell key={c} x={colX(c)} y={Y1} tex={t} o={F(f, c1[c], 8) * (c >= 1 && c <= 3 ? gone(c) : 1)} strike={c >= 1 && c <= 3 ? sk(c) : 0} edge={c === 0 && glow1 > 0 ? GRN : C.line} edgeW={4 + 5 * (c === 0 ? glow1 : 0)} />
        ))}
        {NUM2.map((t, j) => {
          const c = j + 1; // column after the slide
          const prev = NUM1[j];
          const m = F(f, mt[j], 12);
          const x = colX(j) + 220 * slide;
          const y = Y1 + (Y2 - Y1) * drop;
          const stk = c >= 1 && c <= 3 ? sk(c) : 0;
          return (
            <Cell key={j} x={x} y={y} tex={prev} tex2={t} m={m} edge={j === 3 && glow2 > 0 ? GRN : AMB} edgeW={j === 3 && glow2 > 0 ? 9 : 5} o={F(f, dropT, 6) * (c >= 1 && c <= 3 ? gone(c) : 1)} strike={stk} fill={m > 0.5 ? '#fff7e8' : C.card} />
          );
        })}
        {mt.map((t, j) => {
          const o = Math.max(0, 1 - Math.abs(f - t - 8) / 14);
          return <div key={j} style={{ position: 'absolute', left: colX(j) + CW / 2 - 40 + 220 * slide * 0, top: Y2 - 50, width: 80, textAlign: 'center', fontSize: 40, fontWeight: 900, color: AMB, opacity: o * (1 - F(f, slideT, 6)) }}>×3</div>;
        })}
        <Lab y={Y2 + 22} tex={`3${sumS()}`} o={F(f, at(scene, 1, 0.9), 10)} />
        <Minus x={colX(0) + CW / 2} y={Y2 + CH / 2} o={F(f, at(scene, 3, 0.06), 10) * (1 - F(f, at(scene, 5, 0), 6))} />
        <Eq x={1290} y={300} start={at(scene, 4, 0.04)} size={56} tex={`3${sumS()} - ${sumS()} = 162 - 2`} />
        <Eq x={1290} y={400} start={at(scene, 4, 0.45)} size={56} tex={`2${sumS()} = 160`} />
        <Eq x={1290} y={500} start={at(scene, 4, 0.84)} size={72} tex={`${sumS()} = ${tS('80')}`} />
      </div>

      {/* ---------------- letters ---------------- */}
      <div style={{ position: 'absolute', inset: 0, opacity: letOn * letOut }}>
        {[1, 2, 3, 4].map((c) => tint(slideL >= 1 ? goneL(c) * Math.min(1, F(f, at(scene, 7, 0.12), 8)) : 0, lx(c) - 10, Y1 - 10, LW + 20, Y2 + CH - Y1 + 20))}
        <Stage>
          <Brace x0={lx(0)} x1={lx(4) + LW} y={Y1 - 14} dir={-1} o={F(f, at(scene, 5, 0.84), 10)} label="S" />
        </Stage>
        <Lab y={Y1 + 22} tex={sumS()} o={F(f, at(scene, 5, 0.84), 10)} />
        {L1.map((t, c) => (
          <Cell key={c} x={lx(c)} y={Y1} w={LW} tex={t} size={48} o={F(f, l1t[c], 8) * (c >= 1 && c <= 4 ? goneL(c) : 1)} strike={c >= 1 && c <= 4 ? skL(c) : 0} edge={c === 0 && glowL > 0 ? GRN : C.line} edgeW={4 + 5 * (c === 0 ? glowL : 0)} />
        ))}
        {L2.map((t, j) => {
          const c = j + 1;
          const m = j === 3 ? 0 : F(f, mtL[j], 12);
          const isLast = j === 4;
          const last = F(f, mtL[4], 12);
          return (
            <Cell key={j} x={lx(j) + 180 * slideL} y={Y1 + (Y2 - Y1) * dropLp} w={LW} tex={isLast ? L1[4] : L1[j]} tex2={isLast ? t : t} m={j === 3 ? 0 : isLast ? last : m} size={48} edge={isLast && glowL > 0 ? GRN : AMB} edgeW={isLast && glowL > 0 ? 9 : 5} o={F(f, dropL, 6) * (c <= 4 ? goneL(c) : 1)} strike={c <= 4 ? skL(c) : 0} fill={C.card} />
          );
        })}
        {mtL.slice(0, 3).map((t, j) => {
          const o = Math.max(0, 1 - Math.abs(f - t - 8) / 14);
          return <div key={j} style={{ position: 'absolute', left: lx(j) + LW / 2 - 40, top: Y2 - 50, width: 80, textAlign: 'center', fontSize: 40, fontWeight: 900, color: AMB, opacity: o * (1 - F(f, at(scene, 7, 0.04), 6)) }}>×r</div>;
        })}
        <Lab y={Y2 + 22} tex={`${tR()}${sumS()}`} o={F(f, at(scene, 6, 0.8), 10)} />
        <Minus x={lx(0) + LW / 2} y={Y2 + CH / 2} o={F(f, at(scene, 7, 0.18), 10) * (1 - F(f, at(scene, 9, 0), 8))} />
        <Eq x={1210} y={300} start={at(scene, 7, 0.64)} size={50} tex={`${tR()}${sumS()} - ${sumS()} = ${tA()}${tR()}^{${tN()}} - ${tA()}`} />
        <div style={{ opacity: F(f, at(scene, 8, 0.04), 10) }}>
          <TokRow x={1210} y={420} toks={eqToks} size={50} />
        </div>
      </div>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />

      {/* ---------------- the boxed formula ---------------- */}
      {bp > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', opacity: Math.min(1, bp * 2), transform: `scale(${pop})` }}>
          <div style={{ background: C.card, border: `9px solid ${GRN}`, borderRadius: 44, padding: '26px 80px', boxShadow: '0 20px 70px rgba(12,194,129,0.35)' }}>
            <Tex tex={`${tS()} = ${tA()} \\cdot \\dfrac{${tR()}^{${tN()}} - 1}{${tR()} - 1}`} size={132} />
          </div>
        </div>
      )}
      <Tag x={560} y={700} start={at(scene, 9, 0.62)} color={GRN} size={52}>the row minus its shifted row</Tag>
      <Confetti x={960} y={380} start={boxT + 4} seed={5} />
      <Chime at={at(scene, 9, 0.93)} />
    </>
  );
};
void [clamp, Txt];
