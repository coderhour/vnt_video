import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AngMark, Dot2, FA, FB, FBp, FC, FD, FH, FM, FP, FQ, FigF, Glow, MF, RtMark, Under, flipPx, lerpP, mid, mixc, pul } from './figs';
import { AMB, BLU, Chime, Eq, GRN, GREY, Lbl, SLT, Say, Seg, Tag, TokRow, VIO, a2, hB, dS, v1, type Tok } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const PX = 1010; // right panel x

const m = MF;
const pB = m(FB);
const pC = m(FC);
const pA = m(FA);
const pD = m(FD);
const pM = m(FM);
const pH = m(FH);
const pP = m(FP);
const pQ = m(FQ);
const bcY = pB[1];
const pBD = mid(pB, pD);
const pDC = mid(pD, pC);

/** Letters under BC with a bracket (BD violet, DC amber). `lab` gives the text, `o` the fade. */
export const PieceLabels: React.FC<{ a: string; b: string; oa: number; ob: number; size?: number; ca?: string; cb?: string }> = ({ a, b, oa, ob, size = 54, ca = VIO, cb = AMB }) => (
  <>
    <Under x0={pB[0]} x1={pD[0]} y={bcY + 32} color={ca} o={oa} />
    <Under x0={pD[0]} x1={pC[0]} y={bcY + 32} color={cb} o={ob} />
    <Lbl p={[pBD[0], bcY + 74]} text={a} color={ca} size={size} o={oa} />
    <Lbl p={[pDC[0], bcY + 74]} text={b} color={cb} size={size} o={ob} />
  </>
);

export const CardBox: React.FC<{ x: number; y: number; w: number; h: number; o: number; border?: string }> = ({ x, y, w, h, o, border }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, border: border ? `6px solid ${border}` : undefined }} />
);

export const CARD_TEX = `\\dfrac{${v1('BD')}}{${a2('DC')}} = \\dfrac{${v1('AB')}}{${a2('AC')}}`;

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bis = F(f, 10, 36);
  const arcs = F(f, 40, 12);
  const mT = at(scene, 0, 0.66);
  const no = at(scene, 1, 0.0);
  const tickO = F(f, mT, 10) * (1 - F(f, no + 16, 14));
  const red = F(f, no, 6);
  const tc = mixc(GREY, C.red, red);
  const mm = mid(pB, pM);
  const mn = mid(pM, pC);
  const ar = F(f, no + 8, 12);
  const dl = F(f, no, 8);
  return (
    <>
      <Stage>
        <FigF m={m} bis={bis} arcs={arcs} dl={dl} />
        {/* equal-halves ticks + middle tick */}
        <g opacity={tickO} stroke={tc} strokeWidth={7} strokeLinecap="round">
          {[mm, mn].map((p, i) => (
            <line key={i} x1={p[0]} y1={p[1] - 18} x2={p[0]} y2={p[1] + 18} />
          ))}
        </g>
        <Lbl p={[mm[0], bcY - 52]} text="?" color={tc} size={52} o={tickO} />
        <Lbl p={[mn[0], bcY - 52]} text="?" color={tc} size={52} o={tickO} />
        <line x1={pM[0]} y1={bcY - 38} x2={pM[0]} y2={bcY + 38} stroke={tc} strokeWidth={5} strokeDasharray="9 7" opacity={tickO} />
        <Lbl p={[pM[0] + 28, bcY + 74]} text="middle?" color={GREY} size={44} anchor="start" o={tickO * (1 - red)} />
        {/* NO: D sits left of the middle */}
        <g opacity={ar} stroke={C.red} strokeWidth={7} strokeLinecap="round" fill="none">
          <line x1={pM[0] - 4} y1={bcY + 62} x2={pD[0] + 8} y2={bcY + 62} />
          <path d={`M ${pD[0] + 26} ${bcY + 48} L ${pD[0] + 6} ${bcY + 62} L ${pD[0] + 26} ${bcY + 76}`} />
        </g>
        <Lbl p={[pM[0] + 28, bcY + 74]} text="not the middle" color={C.red} size={44} anchor="start" o={ar} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 270, width: 860, fontSize: 104, fontWeight: 900, lineHeight: 1.1, opacity: F(f, at(scene, 1, 0.3), 14), transform: `translateY(${(1 - F(f, at(scene, 1, 0.3), 14)) * 24}px)` }}>
        The Angle
        <br />
        <span style={{ color: GRN }}>Bisector</span>
        <br />
        Theorem
      </div>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = pop(f, at(scene, 0, 0.55));
  const chipO = 1 - F(f, at(scene, 3, 0.0), 8);
  const arcP = pul(f, at(scene, 1, 0.25), at(scene, 1, 0.6));
  const bd = F(f, at(scene, 2, 0.5), 10);
  const dc = F(f, at(scene, 2, 0.8), 10);
  const dPulse = pul(f, at(scene, 2, 0.05), at(scene, 2, 0.35));
  const ab = F(f, at(scene, 4, 0.3), 10);
  const ac = F(f, at(scene, 4, 0.68), 10);
  const b0 = at(scene, 3, 0.4);
  const g = (t: number) => F(f, at(scene, 3, t), 10);
  const toks: Tok[] = [
    { tex: `\\dfrac{${v1('BD')}}{${a2('DC')}}`, pre: `\\dfrac{${v1('BD')}}{\\phantom{DC}}`, sw: at(scene, 3, 0.56), show: g(0.4) },
    { tex: '=', show: g(0.72) },
    { tex: `\\dfrac{${v1('AB')}}{${a2('AC')}}`, pre: `\\dfrac{${v1('AB')}}{\\phantom{AC}}`, sw: at(scene, 3, 0.92), show: g(0.82) },
  ];
  void b0;
  return (
    <>
      <Stage>
        <FigF m={m} arcs={1} arcW={7 + 5 * arcP} c={{ bd, dc, ab, ac }} />
        <Glow p={pD} color={GRN} o={dPulse} r={48} />
        <PieceLabels a="BD" b="DC" oa={bd} ob={dc} />
        <AngMark m={m} v={FB} p={FA} q={FC} r={62} color={VIO} o={ab * 0.9} w={8} tick={false} />
        <AngMark m={m} v={FC} p={FB} q={FA} r={62} color={AMB} o={ac * 0.9} w={8} tick={false} />
      </Stage>
      <Say x={440} y={500} w={200} size={40} color={GRN} weight={900} start={at(scene, 1, 0.78)} out={at(scene, 2, 0)}>
        angle
        <br />
        bisector
      </Say>
      <div style={{ position: 'absolute', right: 60, top: 118, opacity: chip * chipO, transform: `scale(${chip})`, transformOrigin: 'right center', background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 44, fontWeight: 900 }}>AMC 10</div>
      <CardBox x={PX - 30} y={235} w={720} h={330} o={F(f, at(scene, 3, 0.3), 8)} />
      <TokRow x={PX + 20} y={262} toks={toks} size={110} />
      <Tag x={PX - 30} y={610} start={at(scene, 4, 0.0)} color={VIO} size={44}>each piece pairs with the side it touches</Tag>
    </>
  );
};

// =====================================================================================
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = F(f, at(scene, 0, 0.5), 8);
  const eight = F(f, at(scene, 0, 0.85), 8);
  const letters = 1 - F(f, at(scene, 1, 0.05), 8);
  const three = F(f, at(scene, 1, 0.62), 8);
  const four = F(f, at(scene, 1, 0.9), 8);
  const sweepT = at(scene, 1, 0.05);
  const sweepOut = 1 - F(f, at(scene, 1, 0.7), 10);
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const gl = pul(f, at(scene, 3, 0.12), at(scene, 3, 0.8));
  const cen: [number, number] = [(pA[0] + pB[0] + pC[0]) / 3, (pA[1] + pB[1] + pC[1]) / 3];
  const nOut = (p: [number, number], q: [number, number], d: number): [number, number] => {
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let nx = -(q[1] - p[1]) / l;
    let ny = (q[0] - p[0]) / l;
    if ((mx - cen[0]) * nx + (my - cen[1]) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    return [mx + nx * d, my + ny * d];
  };
  const pAB = nOut(pA, pB, 52);
  const pAC = nOut(pA, pC, 52);
  return (
    <>
      <Stage>
        <FigF m={m} c={{ ab: 1, bd: 1, ac: 1, dc: 1 }} />
        <PieceLabels a="BD" b="DC" oa={letters} ob={letters} />
        {/* ruler-tick sweep along BC */}
        {Array.from({ length: 8 }, (_, i) => {
          const x = m([i, 0])[0];
          const o = F(f, sweepT + i * 4, 4) * sweepOut;
          return o > 0 ? <line key={i} x1={x} y1={bcY - 4} x2={x} y2={bcY - (i === 3 || i === 7 ? 34 : 22)} stroke={SLT} strokeWidth={5} strokeLinecap="round" opacity={o} /> : null;
        })}
        <Under x0={pB[0]} x1={pD[0]} y={bcY + 32} color={VIO} o={three} />
        <Under x0={pD[0]} x1={pC[0]} y={bcY + 32} color={AMB} o={four} />
        <Glow p={[pBD[0], bcY + 74]} color={VIO} o={gl} />
        <Glow p={pAB} color={VIO} o={gl} />
        <Lbl p={pAB} text="6" color={VIO} size={56} o={six} />
        <Lbl p={pAC} text="8" color={AMB} size={56} o={eight} />
        <Lbl p={[pBD[0], bcY + 74]} text="3" color={VIO} size={56} o={three} />
        <Lbl p={[pDC[0], bcY + 74]} text="4" color={AMB} size={56} o={four} />
      </Stage>
      <TokRow
        x={PX}
        y={160}
        size={72}
        toks={[
          { tex: `\\dfrac{${v1('BD')}}{${a2('DC')}}`, show: g(2, 0.02) },
          { tex: `= \\dfrac{${v1('3')}}{${a2('4')}}`, show: g(2, 0.13) },
        ]}
      />
      <TokRow
        x={PX}
        y={400}
        size={72}
        toks={[
          { tex: `\\dfrac{${v1('AB')}}{${a2('AC')}}`, show: g(2, 0.4) },
          { tex: `= \\dfrac{${v1('6')}}{${a2('8')}}`, show: g(2, 0.44) },
          { tex: '= \\dfrac{3}{4}', show: g(2, 0.66) },
        ]}
      />
      <div style={{ position: 'absolute', left: PX + 640, top: 440, opacity: F(f, at(scene, 2, 0.86), 8), transform: `scale(${pop(f, at(scene, 2, 0.86))})` }}>
        <svg width={64} height={64} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <Tag x={PX} y={640} start={at(scene, 3, 0.02)} color={VIO} size={46}>shorter side → shorter piece</Tag>
    </>
  );
};

// =====================================================================================
export const AREA_ROW = '\\text{area} = \\tfrac12 \\times \\text{base} \\times \\text{height}';
const R1_MID = `\\dfrac{\\tfrac12 \\cdot ${v1('BD')} \\cdot ${hB()}}{\\tfrac12 \\cdot ${a2('DC')} \\cdot ${hB()}}`;
const R1_CAN = `\\dfrac{{\\color{#ef4343}\\cancel{\\tfrac12}} \\cdot ${v1('BD')} \\cdot {\\color{#ef4343}\\cancel{h}}}{{\\color{#ef4343}\\cancel{\\tfrac12}} \\cdot ${a2('DC')} \\cdot {\\color{#ef4343}\\cancel{h}}}`;
export const R1_Y = 335;

export const Row1: React.FC<{ f: number; sc: Parameters<SceneComponent>[0]['scene']; i: number; t0: number; t1: number; ts: number; t2: number; y?: number }> = ({ f, sc, i, t0, t1, ts, t2, y = R1_Y }) => {
  void f;
  const g = (t: number) => F(f, at(sc, i, t), 10);
  return (
    <TokRow
      x={PX}
      y={y}
      size={54}
      toks={[
        { tex: `\\dfrac{[ABD]}{[ADC]}`, show: g(t0) },
        { tex: `= ${R1_CAN}`, pre: `= ${R1_MID}`, sw: at(sc, i, ts), show: g(t1) },
        { tex: `= \\dfrac{${v1('BD')}}{${a2('DC')}}`, show: g(t2) },
      ]}
    />
  );
};

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = 1 - F(f, at(scene, 0, 0.0), 10);
  const t1 = F(f, at(scene, 0, 0.38), 14);
  const t2 = F(f, at(scene, 0, 0.7), 14);
  const hP = F(f, at(scene, 1, 0.12), 20);
  const hp = pul(f, at(scene, 1, 0.42), at(scene, 1, 0.9));
  const tintP = 1 + 0.9 * hp;
  const baseP = pul(f, at(scene, 2, 0.68), at(scene, 2, 0.95));
  const hTop = lerpP(pA, pH, hP);
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const toks: Tok[] = [
    { tex: '\\text{area}', show: g(2, 0.06) },
    { tex: '=', show: g(2, 0.16) },
    { tex: '\\tfrac12', show: g(2, 0.24) },
    { tex: '\\times', show: g(2, 0.34) },
    { tex: `\\text{base}`, show: g(2, 0.38) },
    { tex: '\\times', show: g(2, 0.44) },
    { tex: `{\\color{#3c83f6}\\text{height}}`, show: g(2, 0.5) },
  ];
  return (
    <>
      <Stage>
        <FigF m={m} c={{ ab: 1, bd: 1, ac: 1, dc: 1 }} tint={[t1 * tintP, t2 * tintP]} />
        <Seg a={pB} b={pD} color={VIO} w={20} o={0.35 * baseP} />
        <Seg a={pD} b={pC} color={AMB} w={20} o={0.35 * baseP} />
        <PieceLabels a="BD" b="DC" oa={F(f, 6, 10) * (1 - 0 * nums)} ob={F(f, 10, 10)} />
        <line x1={pA[0]} y1={pA[1]} x2={hTop[0]} y2={hTop[1]} stroke={BLU} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" opacity={hP > 0 ? 1 : 0} />
        <RtMark at={pH} toward={pA} along={pC} o={F(f, at(scene, 1, 0.36), 8)} s={22} color={C.ink} />
        <Lbl p={[pH[0] + 34, mid(pA, pH)[1]]} text="h" color={BLU} size={56} o={F(f, at(scene, 1, 0.45), 8)} />
      </Stage>
      <Tag x={PX} y={150} start={at(scene, 0, 0.3)} color={C.violet} size={44}>same 2 areas, 2 ways</Tag>
      <TokRow x={PX} y={232} toks={toks} size={58} />
      <Row1 f={f} sc={scene} i={3} t0={0.02} t1={0.45} ts={0.62} t2={0.8} />
    </>
  );
};

// =====================================================================================
const R2_MID = `\\dfrac{\\tfrac12 \\cdot ${v1('AB')} \\cdot ${dS()}}{\\tfrac12 \\cdot ${a2('AC')} \\cdot ${dS()}}`;
const R2_CAN = `\\dfrac{{\\color{#ef4343}\\cancel{\\tfrac12}} \\cdot ${v1('AB')} \\cdot {\\color{#ef4343}\\cancel{d}}}{{\\color{#ef4343}\\cancel{\\tfrac12}} \\cdot ${a2('AC')} \\cdot {\\color{#ef4343}\\cancel{d}}}`;

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  // drops
  const dp = F(f, at(scene, 0, 0.3), 14);
  const dq = F(f, at(scene, 0, 0.58), 14);
  const marks = F(f, at(scene, 0, 0.74), 8);
  const qs = F(f, at(scene, 0, 0.82), 8) * (1 - F(f, at(scene, 3, 0.86), 6));
  const fold = F(f, at(scene, 1, 0.45), 14);
  const foldT = F(f, at(scene, 2, 0.45), 45) - F(f, at(scene, 3, 0.62), 28);
  const landed = F(f, at(scene, 2, 0.45) + 40, 6) * (1 - F(f, at(scene, 3, 0.62), 6));
  const flapOn = foldT > 0.003;
  const flash = pul(f, at(scene, 3, 0.4), at(scene, 3, 0.62));
  const dPulse = pul(f, at(scene, 3, 0.05), at(scene, 3, 0.3));
  const dLab = g(3, 0.88);
  const hSh = 1 - F(f, 0, 12);
  const baseAB = pul(f, at(scene, 4, 0.08), at(scene, 4, 0.3));
  const baseAC = pul(f, at(scene, 4, 0.3), at(scene, 4, 0.5));
  const fl = (p: [number, number]) => flipPx(p, pA, pD, foldT);
  const flap = [pA, pB, pD].map(fl);
  const dpEnd = fl(pP);
  const bp = fl(pB);
  const lhsGlow = pul(f, at(scene, 5, 0.12), at(scene, 5, 0.5));
  const rowsOut = 1 - g(5, 0.45);
  const cardIn = pop(f, at(scene, 5, 0.58));
  const rowsDim = 1 - g(5, 0.08);
  const showDropP = !flapOn;
  return (
    <>
      <Chime at={at(scene, 5, 0.97)} />
      <Stage>
        <FigF m={m} c={{ ab: 1, bd: 1, ac: 1, dc: 1 }} fold={fold} tint={[flapOn ? 0 : 0.8 + baseAB * 0.6, 0.8 + baseAC * 0.6]} />
        <PieceLabels a="BD" b="DC" oa={1} ob={1} />
        {/* the height, fading out */}
        {hSh > 0 && (
          <g opacity={hSh}>
            <line x1={pA[0]} y1={pA[1]} x2={pH[0]} y2={pH[1]} stroke={BLU} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
            <RtMark at={pH} toward={pA} along={pC} s={22} />
            <Lbl p={[pH[0] + 34, mid(pA, pH)[1]]} text="h" color={BLU} size={56} />
          </g>
        )}
        <Seg a={pA} b={pB} color={VIO} w={20} o={0.4 * baseAB} />
        <Seg a={pA} b={pC} color={AMB} w={20} o={0.4 * baseAC} />
        {/* the drops from D */}
        {showDropP && <Seg a={pD} b={lerpP(pD, pP, dp)} color={SLT} w={6} dash="12 9" o={dp > 0 ? 1 : 0} />}
        <Seg a={pD} b={lerpP(pD, pQ, dq)} color={SLT} w={6} dash="12 9" o={dq > 0 ? 1 : 0} />
        {flash > 0 && <Seg a={pD} b={pQ} color={C.green} w={16} o={0.55 * flash} />}
        {showDropP && <RtMark at={pP} toward={pD} along={pA} o={marks} s={20} />}
        <RtMark at={pQ} toward={pD} along={pA} o={marks} s={20} />
        {showDropP && <Lbl p={[mid(pD, pP)[0] - 10, mid(pD, pP)[1] - 40]} text="?" color={SLT} size={52} o={qs} />}
        <Lbl p={[mid(pD, pQ)[0] + 44, mid(pD, pQ)[1] + 26]} text="?" color={SLT} size={52} o={qs} />
        {/* ghost of the original left half */}
        {foldT > 0.003 && <polygon points={[pA, pB, pD].map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.07} stroke={GREY} strokeWidth={4} strokeDasharray="10 8" />}
        {/* the flipping flap */}
        {flapOn && (
          <g>
            <polygon points={flap.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.26} stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
            <line x1={pD[0]} y1={pD[1]} x2={dpEnd[0]} y2={dpEnd[1]} stroke={SLT} strokeWidth={8} strokeLinecap="round" />
            <Dot2 p={bp} color={VIO} r={11} o={landed} />
            <Lbl p={[bp[0] + 46, bp[1] - 14]} text="B′" color={VIO} size={50} o={landed} />
          </g>
        )}
        <Glow p={pD} color={GRN} o={dPulse} r={48} />
        {/* both drops are the same length d */}
        {dLab > 0 && (
          <>
            <Lbl p={[mid(pD, pP)[0] - 10, mid(pD, pP)[1] - 40]} text="d" color={SLT} size={56} o={dLab} />
            <Lbl p={[mid(pD, pQ)[0] + 44, mid(pD, pQ)[1] + 26]} text="d" color={SLT} size={56} o={dLab} />
          </>
        )}
      </Stage>
      <Say x={440} y={500} w={200} size={40} color={GRN} weight={900} start={at(scene, 1, 0.45)} out={at(scene, 4, 0.0)}>
        fold
        <br />
        line
      </Say>
      {/* row 1 stays */}
      <div style={{ opacity: rowsOut }}>
        <div style={{ opacity: 1 }}>
          <TokRow
            x={PX}
            y={165}
            size={54}
            toks={[
              { tex: `\\dfrac{[ABD]}{[ADC]}`, show: 1 },
              { tex: `= ${R1_CAN}`, show: 1 },
              { tex: `= \\dfrac{${v1('BD')}}{${a2('DC')}}`, show: 1 },
            ]}
          />
        </div>
        <div style={{ position: 'absolute', left: PX - 18, top: 150, width: 720, height: 170, borderRadius: 24, border: `5px solid ${GRN}`, opacity: 0.7 * lhsGlow }} />
        {/* small rows */}
        <div style={{ opacity: rowsDim }}>
          <Eq x={PX} y={385} start={at(scene, 4, 0.1)} size={58} tex={`[ABD] = \\tfrac12 \\cdot ${v1('AB')} \\cdot ${dS()}`} />
          <Eq x={PX} y={470} start={at(scene, 4, 0.3)} size={58} tex={`[ADC] = \\tfrac12 \\cdot ${a2('AC')} \\cdot ${dS()}`} />
        </div>
        <TokRow
          x={PX}
          y={585}
          size={54}
          toks={[
            { tex: `\\dfrac{[ABD]}{[ADC]}`, show: g(4, 0.5) },
            { tex: `= ${R2_CAN}`, pre: `= ${R2_MID}`, sw: at(scene, 4, 0.76), show: g(4, 0.62) },
            { tex: `= \\dfrac{${v1('AB')}}{${a2('AC')}}`, show: g(4, 0.84) },
          ]}
        />
        <div style={{ position: 'absolute', left: PX - 18, top: 570, width: 720, height: 170, borderRadius: 24, border: `5px solid ${GRN}`, opacity: 0.7 * lhsGlow }} />
      </div>
      {/* the boxed card */}
      {cardIn > 0 && (
        <div style={{ position: 'absolute', left: PX - 30, top: 250, width: 800, height: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 40, border: `8px solid ${GRN}`, boxShadow: '0 16px 60px rgba(12,194,129,0.35)', transform: `scale(${cardIn})`, opacity: Math.min(1, cardIn * 2) }}>
          <Tex tex={CARD_TEX} size={120} />
        </div>
      )}
      <Tag x={PX + 100} y={640} start={at(scene, 6, 0.1)} color={GRN} size={44}>one pair of areas, two ways</Tag>
    </>
  );
};
