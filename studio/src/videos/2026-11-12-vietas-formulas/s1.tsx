import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { BoxFig, Card, Dotx, Eqb, F, Parabola, Pillx, TexAt, Tk } from './kit';
import { AMB, B, BLU, Cc, Chime, Dd, Eq, MAG, Mk, R, S, SLT, Say, Tag, TokRow, VIO, pulse, type Tok } from './parts';

const INK = '#333333';

// =====================================================================================
// intro: x^2 - 10x + 1 has ugly roots, but sum 10 and product 1
// =====================================================================================
const IG = { ox: 210, oy: 442, kx: 60, ky: 14 };
const R1 = 5 - 2 * Math.sqrt(6);
const R2 = 5 + 2 * Math.sqrt(6);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = (x: number) => IG.ox + x * IG.kx;
  const wob = Math.sin(f / 5) * 4;
  const d1 = at(scene, 0, 0.55);
  const d2 = at(scene, 0, 0.74);
  return (
    <>
      <TexAt x={960} y={150} tex="x^2 - 10x + 1 = 0" size={104} start={-30} />
      <Parabola ox={IG.ox} oy={IG.oy} kx={IG.kx} ky={IG.ky} fn={(x) => x * x - 10 * x + 1} x0={-1} x1={11} ymin={-26} ymax={8} color={C.ink} />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <line x1={px(R1)} y1={IG.oy} x2={px(R1) + 62} y2={IG.oy - 52} stroke={VIO} strokeWidth={4} opacity={F(f, d1 + 6)} />
        <line x1={px(R2)} y1={IG.oy} x2={px(R2) - 62} y2={IG.oy - 52} stroke={AMB} strokeWidth={4} opacity={F(f, d2 + 6)} />
      </svg>
      <Dotx x={px(R1)} y={IG.oy} color={VIO} start={d1} />
      <Dotx x={px(R2)} y={IG.oy} color={AMB} start={d2} />
      <TexAt x={px(R1) + 150} y={IG.oy - 82} tex={R('5 - 2\\sqrt{6}')} size={56} start={d1 + 4} />
      <TexAt x={px(R2) - 150} y={IG.oy - 82} tex={S('5 + 2\\sqrt{6}')} size={56} start={d2 + 4} />
      <div style={{ position: 'absolute', left: px(5) - 100, width: 200, top: IG.oy + 135, textAlign: 'center', fontSize: 66, fontWeight: 900, color: C.red, opacity: F(f, at(scene, 0, 0.84)), transform: `rotate(${-7 + wob}deg)` }}>ugly!</div>
      <Tk at={d1} />
      <Tk at={d2} />
      <Eqb x={1000} y={330} tex="\text{sum} = 10" box={BLU} size={84} start={at(scene, 1, 0.24)} pop />
      <Eqb x={1000} y={490} tex="\text{product} = 1" box={MAG} size={84} start={at(scene, 1, 0.55)} pop />
      <Tk at={at(scene, 1, 0.24)} />
      <Tk at={at(scene, 1, 0.55)} />
      <div style={{ position: 'absolute', left: 940, top: 660, fontSize: 104, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.78)) }}>
        <span style={{ color: C.violet }}>Vieta's</span> Formulas
      </div>
    </>
  );
};

// =====================================================================================
// says: the formula, built term by term
// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gx = { ox: 1000, oy: 400, kx: 90, ky: 42 };
  const fn = (x: number) => ((x - 2) * (x - 6)) / 4;
  return (
    <>
      <Card x={90} y={130} s0={72} s1={84} gap1={125} gap2={375} t={{ a: at(scene, 0, 0.5), b: at(scene, 0, 0.62), c: at(scene, 0, 0.74), eq: at(scene, 0, 0.88), roots: at(scene, 1, 0.12), sum: at(scene, 1, 0.45), sumR: at(scene, 1, 0.66), pro: at(scene, 2, 0.12), proR: at(scene, 2, 0.4) }} />
      <div style={{ opacity: F(f, at(scene, 1, 0.0), 14) }}>
        <Parabola ox={gx.ox} oy={gx.oy} kx={gx.kx} ky={gx.ky} fn={fn} x0={0} x1={8} ymin={-4.5} ymax={3} color={C.ink} />
        <Dotx x={gx.ox + 2 * gx.kx} y={gx.oy} color={VIO} start={at(scene, 1, 0.15)} />
        <Dotx x={gx.ox + 6 * gx.kx} y={gx.oy} color={AMB} start={at(scene, 1, 0.27)} />
        <TexAt x={gx.ox + 2 * gx.kx} y={gx.oy - 52} tex={R('r')} size={64} start={at(scene, 1, 0.17)} />
        <TexAt x={gx.ox + 6 * gx.kx} y={gx.oy - 52} tex={S('s')} size={64} start={at(scene, 1, 0.29)} />
      </div>
      <Pillx x={680} y={615} color={C.primary} size={48} start={at(scene, 2, 0.7)}>no solving!</Pillx>
      <Pillx x={1000} y={620} color={SLT} size={44} start={at(scene, 3, 0.12)}>{'a ≠ 0'}</Pillx>
      <Pillx x={1000} y={700} color={SLT} size={44} start={at(scene, 3, 0.4)}>{'= 0 on one side'}</Pillx>
      <Pillx x={1000} y={775} color={SLT} size={44} start={at(scene, 3, 0.68)}>double root counts twice</Pillx>
      <Tk at={at(scene, 3, 0.12)} />
      <Tk at={at(scene, 3, 0.4)} />
      <Tk at={at(scene, 3, 0.68)} />
    </>
  );
};

// =====================================================================================
// check: x^2 - 5x + 6 and x^2 - 6x + 9
// =====================================================================================
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 780;
  const o3 = at(scene, 3, 0);
  const toks: Tok[] = [
    { tex: 'x^2', show: F(f, at(scene, 0, 0.05), 10) },
    { tex: `${B('-5')}x`, show: F(f, at(scene, 0, 0.1), 10) },
    { tex: `${Cc('+6')}`, show: F(f, at(scene, 0, 0.15), 10) },
    { tex: '= (x - 2)(x - 3)', show: F(f, at(scene, 0, 0.4), 10) },
  ];
  const fo = 1 - F(f, o3, 10);
  return (
    <>
      <Card x={70} y={140} s0={44} s1={52} gap1={80} gap2={275} t={{ a: 0, b: 0, c: 0, eq: 0, sum: 0, sumR: 0, pro: 0, proR: 0 }} />
      <div style={{ opacity: fo }}>
        <TokRow x={x0} y={130} toks={toks} size={64} />
        <Tag x={x0} y={245} start={at(scene, 0, 0.22)} color={INK} size={38}>a = 1</Tag>
        <Tag x={x0 + 170} y={245} start={at(scene, 0, 0.28)} color={BLU} size={38}>{'b = −5'}</Tag>
        <Tag x={x0 + 400} y={245} start={at(scene, 0, 0.34)} color={MAG} size={38}>c = 6</Tag>
        <Eq x={x0} y={335} start={at(scene, 0, 0.78)} tex={R('r = 2')} size={58} />
        <Eq x={x0 + 260} y={335} start={at(scene, 0, 0.88)} tex={S('s = 3')} size={58} />
        <Eq x={x0} y={460} start={at(scene, 1, 0.05)} tex={`${R('2')} + ${S('3')} = 5`} size={58} />
        <Eqb x={x0} y={560} start={at(scene, 1, 0.42)} tex={`-\\dfrac{${B('-5')}}{1} = 5`} box={BLU} label="sum" size={58} />
        <Mk x={x0 + 420} y={615} ok start={at(scene, 1, 0.88)} />
        <Eq x={1370} y={460} start={at(scene, 2, 0.05)} tex={`${R('2')} \\times ${S('3')} = 6`} size={58} />
        <Eqb x={1370} y={560} start={at(scene, 2, 0.42)} tex={`\\dfrac{${Cc('6')}}{1} = 6`} box={MAG} label="product" size={58} />
        <Mk x={1370 + 300} y={615} ok start={at(scene, 2, 0.8)} />
      </div>
      <Eq x={x0} y={170} start={o3 + 6} tex="x^2 - 6x + 9 = (x - 3)^2" size={64} />
      <Eq x={x0} y={300} start={at(scene, 3, 0.25)} tex="\text{one root: } x = 3" size={60} />
      <Tag x={x0} y={440} start={at(scene, 3, 0.42)} color={VIO} size={46}>count it twice</Tag>
      <Eq x={x0} y={550} start={at(scene, 3, 0.62)} tex={`${R('3')} + ${S('3')} = 6`} size={72} />
    </>
  );
};

// =====================================================================================
// proof1: the multiplication box
// =====================================================================================
const PX = 860;
const BX = 330;
const BY = 330;

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // lines 4 and 6 of the first script were split in two: map the old (line, fraction) cues to the new lines
  const a = (i: number, t = 0) => {
    if (i === 4 || i === 6) {
      const base = i === 4 ? 4 : 7;
      return t < 0.5 ? at(scene, base, t * 2) : at(scene, base + 1, (t - 0.5) * 2);
    }
    const n = i === 5 ? 6 : i === 7 ? 9 : i === 8 ? 10 : i;
    return at(scene, n, t);
  };
  const fl1 = pulse(f, a(1, 0.28), a(1, 0.42));
  const fl2 = pulse(f, a(1, 0.6), a(1, 0.74));
  const subOut = 1 - F(f, a(2, 0.0), 10);
  const rowOut = a(5, 0);
  // row (x - r)(x - s) = x^2 - (r + s)x + rs, built over idx1 and idx3
  const row: Tok[] = [
    { tex: `(x - ${R()})`, hlColor: `rgba(123,97,255,${0.3 * fl1})`, sub: { tex: '= 0', show: F(f, a(1, 0.3), 8) * subOut, color: C.ink } },
    { tex: `(x - ${S()})`, hlColor: `rgba(245,159,10,${0.34 * fl2})`, sub: { tex: '= 0', show: F(f, a(1, 0.62), 8) * subOut, color: C.ink } },
    { tex: '= x^2', show: F(f, a(3, 0.28), 10) },
    { tex: `- (${R()} + ${S()})x`, show: F(f, a(3, 0.5), 10) },
    { tex: `+ ${R()}${S()}`, show: F(f, a(3, 0.8), 10) },
  ];
  const merge = pulse(f, a(3, 0.1), a(3, 0.55));
  const boxOut = 1 - F(f, a(6, 0), 10);
  const gx = { ox: 150, oy: 470, k: 95 };
  const P = (x: number, y = 0): [number, number] => [gx.ox + x * gx.k, gx.oy - y * gx.k];
  // line swings through the violet dot (x = 2)
  const tS = a(6, 0.5);
  const sw1 = F(f, tS, 25);
  const sw2 = F(f, tS + 37, 25);
  const sw3 = F(f, tS + 74, 25);
  const m = 1 + (-0.7 - 1) * sw1 + (0.4 + 0.7) * sw2 + (0 - 0.4) * sw3;
  const gap1 = F(f, a(6, 0.5), 8) * (1 - F(f, tS, 6));
  const gap2 = F(f, tS + 27, 8) * (1 - F(f, tS + 37, 6));
  const gap3 = F(f, tS + 64, 8) * (1 - F(f, tS + 74, 6));
  const gapY = gap1 > 0.01 ? 1 : gap2 > 0.01 ? -0.7 : 0.4;
  const gapO = Math.max(gap1, gap2, gap3);
  const ring = pulse(f, tS + 99, tS + 140);
  const p0 = P(-0.8);
  const p1 = P(7.2);
  const lineO = F(f, a(6, 0.03), 10);
  const dR = F(f, a(6, 0.22), 6);
  const dS = F(f, a(6, 0.3), 6);
  const matchGlow = (i: number) => pulse(f, a(7, i === 0 ? 0.3 : 0.76), a(7, i === 0 ? 0.62 : 0.98));
  const colX = [450, 960, 1470];
  const rowY = [160, 320];
  return (
    <>
      <Tk at={a(2, 0.22)} />
      <Tk at={a(2, 0.36)} />
      <Tk at={a(2, 0.47)} />
      <Tk at={a(2, 0.84)} />
      {/* idx0: chips r and s */}
      <div style={{ opacity: 1 - F(f, a(5, 0), 10) }}>
        <Eq x={PX} y={125} start={a(0, 0.45)} tex={`${R('r')}\\qquad ${S('s')}`} size={76} />
        <Say x={PX + 300} y={140} start={a(0, 0.65)} out={a(4, 0.5)} size={46} color={C.muted} w={700}>build it from the roots</Say>
        <Eq x={PX + 320} y={135} start={a(4, 0.78)} tex="a \times 0 = 0" size={56} />
        <div style={{ opacity: 1 - F(f, rowOut, 10) }}>
          <TokRow x={PX} y={270} toks={row} size={52} />
        </div>
      </div>
      {/* idx2-5: the box */}
      <div style={{ opacity: boxOut * F(f, a(2, 0.0), 8) }}>
        <BoxFig x={BX} y={BY} hdr={a(2, 0.03)} hdrFrom={420} cells={[a(2, 0.22), a(2, 0.36), a(2, 0.47), a(2, 0.84)]} merge={merge} />
      </div>
      <TexAt x={BX + 230} y={720} tex={`(-${R()})(-${S()}) = +${R()}${S()}`} size={52} start={a(2, 0.64)} out={a(3, 0)} />
      <TexAt x={BX + 230} y={730} tex={`-(${R()} + ${S()})x`} size={64} start={a(3, 0.32)} out={a(6, 0)} />
      {/* idx4: times a */}
      <Eq x={PX} y={450} start={a(4, 0.0)} out={rowOut} tex={`a\\,(x - ${R()})(x - ${S()})`} size={56} />
      <TokRow x={PX} y={540} toks={[{ tex: '= a x^2', show: F(f, a(4, 0.12), 10) }, { tex: `- a(${R()} + ${S()})x`, show: F(f, a(4, 0.24), 10) }, { tex: `+ a\\,${R()}${S()}`, show: F(f, a(4, 0.4), 10) }]} size={56} out={rowOut} />
      {/* idx5: subtract */}
      <div style={{ opacity: F(f, a(5, 0.0), 10) * (1 - F(f, a(6, 0.0), 10)) }}>
        <TokRow x={PX} y={240} toks={[{ tex: '(' }, { tex: 'a x^2', hl: F(f, a(5, 0.5), 10), strike: F(f, a(5, 0.62), 12) }, { tex: `+ ${B()}x + ${Cc()}` }, { tex: ')' }]} size={56} />
        <TokRow x={PX} y={350} toks={[{ tex: '-(' }, { tex: 'a x^2', hl: F(f, a(5, 0.5), 10), strike: F(f, a(5, 0.62), 12) }, { tex: `- a(${R()} + ${S()})x + a\\,${R()}${S()}` }, { tex: ')' }]} size={56} />
      </div>
      <div style={{ opacity: 1 }}>
        <Eq x={PX} y={470} start={a(5, 0.78)} out={a(7, 0)} tex={`(${B()} + a(${R()} + ${S()}))\\,x + (${Cc()} - a${R()}${S()})`} size={56} />
        <Tag x={PX - 40} y={590} start={a(5, 0.9)} out={a(6, 0.3)} color={C.violet} size={38}>only x-terms and numbers left = a straight line</Tag>
      </div>
      {/* idx6: line graph */}
      <div style={{ opacity: F(f, a(6, 0.0), 10) * (1 - F(f, a(7, 0), 10)) }}>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible' }}>
          <defs>
            <clipPath id="lg"><rect x={P(0)[0]} y={P(0, 3)[1]} width={7 * gx.k} height={6 * gx.k} /></clipPath>
          </defs>
          <line x1={P(-0.3)[0]} x2={P(7.3)[0]} y1={gx.oy} y2={gx.oy} stroke={C.muted} strokeWidth={5} />
          <line x1={P(2)[0]} x2={P(2)[0]} y1={P(2, 0)[1] - 18} y2={P(2, 0)[1] - 290} stroke={C.line} strokeWidth={3} strokeDasharray="6 6" opacity={0} />
          <line x1={P(5)[0]} x2={P(5)[0]} y1={P(5, 0)[1] - 18} y2={P(5, 0)[1] - 290} stroke={C.line} strokeWidth={3} strokeDasharray="6 6" opacity={0} />
          <g clipPath="url(#lg)" opacity={lineO}>
            <line x1={p0[0]} y1={gx.oy + (P(2)[0] - p0[0]) * m} x2={p1[0]} y2={gx.oy - (p1[0] - P(2)[0]) * m} stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
          </g>
          <line x1={P(5)[0]} x2={P(5)[0]} y1={gx.oy} y2={gx.oy - 3 * gapY * gx.k} stroke={C.red} strokeWidth={10} strokeLinecap="round" strokeDasharray="3 14" opacity={gapO} />
          <circle cx={P(2)[0]} cy={gx.oy} r={18 + 14 * ring} fill="none" stroke="#fff" strokeWidth={8} opacity={ring} />
          <circle cx={P(5)[0]} cy={gx.oy} r={18 + 14 * ring} fill="none" stroke="#fff" strokeWidth={8} opacity={ring} />
        </svg>
        <Dotx x={P(2)[0]} y={gx.oy} color={VIO} start={a(6, 0.22)} r={19} />
        <Dotx x={P(5)[0]} y={gx.oy} color={AMB} start={a(6, 0.3)} r={19} />
        <TexAt x={P(2)[0]} y={gx.oy + 62} tex={R('r')} size={60} start={a(6, 0.24)} />
        <TexAt x={P(5)[0]} y={gx.oy + 62} tex={S('s')} size={60} start={a(6, 0.32)} />
        <TexAt x={P(2)[0] - 50} y={gx.oy - 80} tex="= 0" size={56} start={a(6, 0.38)} out={a(6, 0.5)} />
        <TexAt x={P(5)[0]} y={gx.oy - 80} tex="= 0" size={56} start={a(6, 0.46)} out={a(6, 0.5)} />
      </div>
      <Eq x={PX} y={620} start={a(6, 0.82)} out={a(7, 0)} tex="\text{line} = 0" size={64} />
      <Tag x={PX} y={740} start={a(6, 0.9)} out={a(7, 0)} color={C.primary} size={44}>same quadratic!</Tag>
      <Mk x={PX + 450} y={742} ok start={a(6, 0.95)} out={a(7, 0)} />
      {/* idx7: match the parts */}
      <Say x={60} y={rowY[0] + 25} start={a(7, 0.0)} size={36} w={260} color={C.muted}>ours</Say>
      <Say x={60} y={rowY[1] + 25} start={a(7, 0.1)} size={36} w={260} color={C.muted}>from roots</Say>
      <TexAt x={colX[0] + 20} y={rowY[0] + 55} tex="a x^2" size={72} start={a(7, 0.0)} />
      <TexAt x={colX[1]} y={rowY[0] + 55} tex={`+ ${B()}\\,x`} size={72} start={a(7, 0.04)} />
      <TexAt x={colX[2]} y={rowY[0] + 55} tex={`+ ${Cc()}`} size={72} start={a(7, 0.08)} />
      <TexAt x={colX[0] + 20} y={rowY[1] + 55} tex="a x^2" size={72} start={a(7, 0.12)} />
      <TexAt x={colX[1]} y={rowY[1] + 55} tex={`- a(${R()} + ${S()})x`} size={72} start={a(7, 0.16)} />
      <TexAt x={colX[2]} y={rowY[1] + 55} tex={`+ a\\,${R()}${S()}`} size={72} start={a(7, 0.2)} />
      <TexAt x={colX[1]} y={rowY[0] + 138} tex="=" size={60} start={a(7, 0.22)} />
      <TexAt x={colX[2]} y={rowY[0] + 138} tex="=" size={60} start={a(7, 0.22)} />
      <Eqb centre={colX[1]} x={0} y={430} start={a(7, 0.34)} out={a(8, 0)} tex={`${B()} = -a(${R()} + ${S()})`} box={BLU} size={64} glow={matchGlow(0)} />
      <Eqb centre={colX[2]} x={0} y={430} start={a(7, 0.78)} out={a(8, 0)} tex={`${Cc()} = a\\,${R()}${S()}`} box={MAG} size={64} glow={matchGlow(1)} />
      {/* idx8: divide by a */}
      <Pillx centre={960} y={545} start={a(8, 0.04)} color={C.violet} size={48}>{'÷ a'}</Pillx>
      <Eqb centre={560} x={0} y={608} start={a(8, 0.28)} tex={`${R()} + ${S()} = -\\dfrac{${B()}}{a}`} box={BLU} label="sum" size={68} pop />
      <Eqb centre={1380} x={0} y={608} start={a(8, 0.6)} tex={`${R()}\\,${S()} = \\dfrac{${Cc()}}{a}`} box={MAG} label="product" size={68} pop />
      <Tk at={a(8, 0.28)} />
      <Tk at={a(8, 0.6)} />
      <Chime at={a(8, 0.93)} />
      <Confetti x={960} y={690} start={a(8, 0.62)} seed={12} />
    </>
  );
};

// =====================================================================================
// proof2: the quadratic formula check
// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // line 0 of the first script was split in two (after "every case."): map old cues to the new lines
  const a = (i: number, t = 0) => (i === 0 ? (t < 0.65 ? at(scene, 0, t / 0.65) : at(scene, 1, (t - 0.65) / 0.35)) : at(scene, i + 1, t));
  const g = F(f, a(5, 0), 10);
  const sumCancel = F(f, a(2, 0.3), 10);
  return (
    <>
      <div style={{ opacity: 1 - g }}>
        <Pillx x={90} y={140} color={SLT} size={40} start={a(0, 0.05)} out={a(0, 0.98)}>box proof needed r ≠ s</Pillx>
        <Eqb x={760} y={120} tex={`${Dd('D')} = ${B()}^2 - 4a${Cc()}`} size={56} start={a(0, 0.7)} />
        <Eqb centre={540} x={0} y={225} tex={`${R()} = \\dfrac{-${B()} + \\sqrt{${Dd()}}}{2a}`} box={VIO} size={56} start={a(1, 0.1)} />
        <Eqb centre={1380} x={0} y={225} tex={`${S()} = \\dfrac{-${B()} - \\sqrt{${Dd()}}}{2a}`} box={AMB} size={56} start={a(1, 0.5)} />
        {/* sum */}
        <Eqb centre={960} x={0} y={440} start={a(2, 0.05)} out={a(2, 0.3)} tex={`${R()} + ${S()} = \\dfrac{-${B()} + \\sqrt{${Dd()}}}{2a} + \\dfrac{-${B()} - \\sqrt{${Dd()}}}{2a}`} size={56} />
        <Eqb centre={960} x={0} y={440} start={a(2, 0.3)} out={a(3, 0)} tex={`${R()} + ${S()} = \\dfrac{-${B()} {\\color{#ef4343}\\cancel{+ \\sqrt{${Dd()}}}}}{2a} + \\dfrac{-${B()} {\\color{#ef4343}\\cancel{- \\sqrt{${Dd()}}}}}{2a}`} size={56} />
        <Eqb centre={960} x={0} y={615} start={a(2, 0.55)} out={a(3, 0)} tex={`= \\dfrac{-2${B()}}{2a} = -\\dfrac{${B()}}{a}`} box={BLU} size={60} glow={sumCancel * 0} />
        {/* product */}
        <Eqb centre={960} x={0} y={440} start={a(3, 0.05)} out={a(4, 0.0)} tex={`${R()}\\,${S()} = \\dfrac{(-${B()} + \\sqrt{${Dd()}})(-${B()} - \\sqrt{${Dd()}})}{2a \\cdot 2a}`} size={56} />
        <Pillx x={1440} y={480} color={C.violet} size={36} start={a(3, 0.3)} out={a(4, 0.3)}>difference of squares</Pillx>
        <Eqb x={700} y={615} start={a(3, 0.38)} out={a(4, 0)} tex={`= \\dfrac{${B()}^2 - ${Dd()}}{2a \\cdot 2a}`} size={60} />
        <Eqb x={1330} y={620} start={a(3, 0.74)} tex={`${B()}^2 - ${Dd()} = 4a${Cc()}`} size={52} />
        <Eqb x={700} y={440} start={a(4, 0.06)} tex="2a \cdot 2a = 4a^2" size={60} />
        <Eqb x={700} y={580} start={a(4, 0.3)} out={a(4, 0.55)} tex={`= \\dfrac{4a${Cc()}}{4a^2}`} size={60} />
        <Eqb x={700} y={580} start={a(4, 0.55)} tex={`= \\dfrac{4a${Cc()}}{4a^2} = \\dfrac{${Cc()}}{a}`} box={MAG} size={60} />
      </div>
      {/* idx5: tie-back */}
      <div style={{ opacity: g }}>
        <BoxFig x={520} y={330} cw={190} ch={120} hs={52} cs={46} hdr={undefined} cells={[-99, -99, -99, -99]} />
      </div>
      <Pillx centre={960} y={150} color={C.primary} size={52} start={a(5, 0.1)}>factored form, multiplied out</Pillx>
      <Eqb x={1000} y={400} start={a(5, 0.3)} tex={`a(x - ${R()})(x - ${S()}) = a x^2 + ${B()}x + ${Cc()}`} size={50} />
    </>
  );
};

void [ease, pop, Tex, Chime];
