import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { SFX, Sfx } from '../../lib/Short';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NumLine, Walk, XDot, px, type NLView } from './NL';
import { EqC, F, Ring, TagC, TxtC } from './bits';
import { AMB, BLU, Chime, Mk, TokRow, VIO, cFloor, cFrac, cue, tF, tN, tX, type Tok } from './parts';

export const fl = (inner: string) => `${tN('\\lfloor\\,')}${tX(inner)}${tN('\\,\\rfloor')}`;
export const fr = (inner: string) => `${tF('\\{')}${tX(inner)}${tF('\\}')}`;
export const FORM = `${tX('x')} = ${cFloor()} + ${cFrac()}`;
export const COND = `0 \\le ${tF('\\{x\\}')} < 1`;
export const STEP = `${cFloor()} = ${tN('n')} \\iff ${tN('n')} \\le ${tX('x')} < ${tN('n')} + 1`;
const NEG = '−';

/** Full-size Figure N. */
export const VN: NLView = { ox: 960, oy: 640, k: 160 };
/** Small Figure N (says / check). */
export const VS: NLView = { ox: 960, oy: 280, k: 120, bh: 56, ts: 40 };

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sS = cue(scene, 0, 'rounded down');
  const sE = cue(scene, 0, 'is two', { end: true });
  const nA = cue(scene, 0, 'negative two point seven');
  const gA = cue(scene, 0, 'Negative two?');
  const no = cue(scene, 0, 'NO!');
  const n3 = cue(scene, 0, 'Negative three.', { last: true });
  const slide = F(f, sS, Math.max(10, sE - sS));
  const x1 = 2.7 - 0.7 * slide;
  const a1 = F(f, sE, 6);
  const sl2 = F(f, n3, 16);
  const x2 = -2.7 - 0.3 * sl2;
  const shake = f >= no && f < no + 18 ? Math.sin((f - no) * 1.9) * 8 * (1 - (f - no) / 18) : 0;
  const red = F(f, no, 4);
  const ghost = F(f, gA, 8) * (1 - F(f, n3, 6));
  const wob = f < no ? Math.sin(f * 0.5) * 3 : 0;
  const popf = F(f, n3 + 6, 8);
  const v = VN;
  const gy = v.oy - 35;
  return (
    <>
      <Sfx at={no} src={SFX.buzz} volume={0.3} />
      <Sfx at={n3} src={SFX.whoosh} volume={0.3} />
      <Sfx at={n3 + 10} src={SFX.click} volume={0.35} />
      <Sfx at={sE} src={SFX.click} volume={0.3} />
      <Stage>
        <NumLine v={v} lo={-4} hi={4} tick={(t) => (t === 2 ? a1 : t === -3 ? sl2 : 0)} lit={(n) => (n === 2 ? a1 : n === -3 ? sl2 : 0)} />
        {/* ghost arrow toward -2 */}
        {ghost > 0.01 && (
          <g opacity={ghost} transform={`translate(${shake} 0)`}>
            <line x1={px(v, -2.7) + 20} x2={px(v, -2) - 12} y1={gy} y2={gy} stroke={red > 0.5 ? C.red : C.muted} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" />
            <path d={`M ${px(v, -2) - 36} ${gy - 16} L ${px(v, -2) - 8} ${gy} L ${px(v, -2) - 36} ${gy + 16}`} fill="none" stroke={red > 0.5 ? C.red : C.muted} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        <XDot v={v} x={x1} label={slide < 0.99 ? '2.7' : undefined} />
        <XDot v={v} x={x2} label={NEG + '2.7'} o={F(f, nA, 8)} />
      </Stage>
      {ghost > 0.01 && (
        <div style={{ position: 'absolute', left: px(v, -2) + 10, top: 410, transform: `translateX(-50%) translateX(${shake}px) rotate(${wob}deg)`, opacity: ghost, background: red > 0.5 ? C.red : '#fff', color: red > 0.5 ? '#fff' : C.muted, border: `4px dashed ${red > 0.5 ? C.red : C.muted}`, borderRadius: 999, padding: '4px 30px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {NEG}2 ?
        </div>
      )}
      <EqC cx={px(v, 2) + 20} y={340} start={sE} tex={`\\lfloor 2.7 \\rfloor = ${tN('2')}`} size={76} card />
      <div style={{ position: 'absolute', left: px(v, -3) + 150, top: 330, transform: `translateX(-50%) scale(${0.6 + 0.4 * popf})`, opacity: popf }}>
        <div style={{ background: C.card, borderRadius: 30, padding: '8px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>
          <Tex tex={`\\lfloor -2.7 \\rfloor = ${tN('-3')}`} size={76} />
        </div>
      </div>
      <TxtC cx={960} y={120} start={at(scene, 1, 0.0)} size={112} weight={900} w={1400}>
        The Floor Function
      </TxtC>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0 }}>
        <Chime at={n3 + 24} />
      </div>
    </>
  );
};

// =====================================================================================
/** Small figure for says/check: dot at 3.7, step [3,4) violet, walk 3 -> 3.7. */
const Fig37: React.FC<{ band: number; dot: number; lit: number; walk: number; label: number; o?: number }> = ({ band, dot, lit, walk, label, o = 1 }) => (
  <g opacity={o}>
    <NumLine v={VS} lo={-4} hi={4} band={() => band} axis={band} tick={(t) => (t === 3 ? lit : 0)} lit={(n) => (n === 3 ? lit : 0)} />
    <XDot v={VS} x={3.7} label="3.7" o={dot} r={11} ls={46} />
    <Walk v={VS} a={3} b={3 + 0.7 * walk} label={label > 0 ? '0.7' : undefined} o={walk} ls={44} />
  </g>
);

const Brk: React.FC<{ l: string; r: string; mid: string; size: number; p: number }> = ({ l, r, mid, size, p }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
    <span style={{ display: 'inline-block', transform: `scale(${1 + 0.28 * p})` }}>
      <Tex tex={l} size={size} color={l.includes('\\{') ? AMB : VIO} />
    </span>
    <Tex tex={mid} size={size} color={BLU} />
    <span style={{ display: 'inline-block', transform: `scale(${1 + 0.28 * p})` }}>
      <Tex tex={r} size={size} color={l.includes('\\{') ? AMB : VIO} />
    </span>
  </div>
);

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSym = cue(scene, 0, 'This bracket');
  const l1 = at(scene, 1);
  const l3 = at(scene, 3);
  const pulse1 = 0.5 + 0.5 * Math.sin(((f - tSym) / 15) * Math.PI);
  const sym1 = F(f, tSym, 10) * (1 - F(f, l1, 8));
  const dotT = cue(scene, 1, 'three point seven');
  const litT = cue(scene, 1, 'is three');
  const walkT = cue(scene, 2, 'Three point seven minus');
  const labT = cue(scene, 2, 'zero point seven');
  const sym2 = cue(scene, 2, 'The leftover');
  const pulse2 = 0.5 + 0.5 * Math.sin(((f - sym2) / 15) * Math.PI);
  const rowsOut = l3;
  const fTok = (t: number): number => F(f, t, 10);
  const toks: Tok[] = [
    { tex: tX('x'), show: fTok(cue(scene, 3, 'x equals')) },
    { tex: '=', show: fTok(cue(scene, 3, 'equals')) },
    { tex: cFloor(), show: fTok(cue(scene, 3, 'its floor')) },
    { tex: '+', show: fTok(cue(scene, 3, 'plus')) },
    { tex: cFrac(), show: fTok(cue(scene, 3, 'its fractional')) },
  ];
  return (
    <>
      <Sfx at={dotT} src={SFX.click} volume={0.3} />
      <Stage>
        <Fig37 band={F(f, 0, 6)} dot={F(f, dotT, 8)} lit={F(f, litT, 8)} walk={F(f, walkT, 14)} label={F(f, labT, 6)} />
      </Stage>
      {/* L1: the symbol */}
      <div style={{ position: 'absolute', left: 960, top: 405, transform: 'translateX(-50%)', opacity: sym1, whiteSpace: 'nowrap' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 44, fontWeight: 900, marginBottom: 6 }}>floor function</div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Brk l="\lfloor" r="\rfloor" mid="x" size={140} p={pulse1} />
          </div>
        </div>
      </div>
      <EqC cx={1000} y={440} start={at(scene, 1, 0.04)} out={rowsOut} tex={`${fl('x')} = \\text{greatest whole number} \\le ${tX('x')}`} size={62} />
      <EqC cx={1000} y={555} start={litT} out={rowsOut} tex={`${fl('3.7')} = ${tN('3')}`} size={80} />
      {/* L3 symbol {x} */}
      <div style={{ position: 'absolute', left: 330, top: 630, transform: 'translateX(-50%)', opacity: F(f, sym2, 10) * (1 - F(f, rowsOut, 8)), whiteSpace: 'nowrap' }}>
        <Brk l="\{" r="\}" mid="x" size={110} p={pulse2} />
      </div>
      <EqC cx={1050} y={685} start={walkT} out={rowsOut} tex={`${fr('3.7')} = 3.7 - 3 = 0.7`} size={72} />
      {/* L4: the formula */}
      <div style={{ opacity: 1 }}>
        <TokRow x={575} y={430} toks={toks} size={104} />
      </div>
      <TagC cx={960} y={590} start={cue(scene, 3, 'The floor is always')} color={VIO} size={46}>
        <Tex tex={`\\lfloor x \\rfloor`} size={46} color="#fff" /> is a whole number
      </TagC>
      <EqC cx={900} y={705} start={at(scene, 4, 0.05)} tex={COND} size={80} />
      <TagC cx={1420} y={720} start={cue(scene, 4, 'It never')} color={C.red} size={46}>
        never = 1
      </TagC>
    </>
  );
};

// =====================================================================================
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const o1 = 1 - F(f, l1, 8);
  const v2: NLView = { ox: 960, oy: 330, k: 300, c: 5, bh: 90, ts: 52 };
  const tFive = cue(scene, 1, 'five');
  const i2 = F(f, l1 + 4, 10);
  return (
    <>
      <Stage>
        <Fig37 band={1} dot={1} lit={1} walk={1} label={1} o={o1} />
        <g opacity={i2}>
          <NumLine v={v2} lo={4} hi={6} tick={(t) => (t === 5 ? F(f, tFive, 8) : 0)} lit={(n) => (n === 5 ? F(f, tFive, 8) : 0)} />
          <XDot v={v2} x={5} label="5" o={F(f, tFive, 8)} r={16} ls={60} />
        </g>
      </Stage>
      <EqC cx={900} y={500} start={at(scene, 0, 0.1)} out={l1} tex={`${tN('3')} + ${tF('0.7')} = ${tX('3.7')}`} size={104} />
      <Mk x={1290} y={522} ok start={at(scene, 0, 0.85)} out={l1} />
      <EqC cx={620} y={520} start={cue(scene, 1, 'has floor')} tex={`${fl('5')} = ${tN('5')}`} size={88} card />
      <EqC cx={1300} y={520} start={cue(scene, 1, 'fractional part zero')} tex={`${fr('5')} = ${tF('0')}`} size={88} card />
      <Mk x={1610} y={540} ok start={cue(scene, 1, 'fractional part zero', { end: true })} />
      <TagC cx={960} y={730} start={cue(scene, 1, 'Zero is allowed')} color={AMB} size={54}>0 is allowed</TagC>
    </>
  );
};

// =====================================================================================
const GEN = { ox: 550, oy: 285, k: 300, bh: 80 };

/** Generic step [n, n+1) for the step card. */
const GenStep: React.FC = () => {
  const x0 = GEN.ox - 150;
  const x1 = GEN.ox + 150;
  return (
    <g>
      <rect x={x0} y={GEN.oy - 80} width={300} height={80} rx={10} fill="rgba(123,97,255,0.2)" stroke={VIO} strokeWidth={4} />
      <line x1={x0 - 90} x2={x1 + 90} y1={GEN.oy} y2={GEN.oy} stroke="#64748b" strokeWidth={4} strokeLinecap="round" />
      <circle cx={x0 + 22} cy={GEN.oy - 22} r={12} fill={VIO} />
      <circle cx={x1 - 22} cy={GEN.oy - 22} r={10} fill={C.bg} stroke={VIO} strokeWidth={4} />
      <text x={x0} y={GEN.oy + 58} textAnchor="middle" fontSize={62} fontWeight={900} fill={VIO}>n</text>
      <text x={x1} y={GEN.oy + 58} textAnchor="middle" fontSize={62} fontWeight={900} fill={VIO}>n+1</text>
    </g>
  );
};

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = VN;
  const dotOff = 17;
  const t0 = cue(scene, 0, 'cut');
  const band = (n: number) => F(f, t0 + (n + 4) * 6, 8);
  // L2: the glide
  const g0 = at(scene, 2);
  const gMid = g0 + 40;
  const gEnd = cue(scene, 2, 'The floor is');
  const hop = cue(scene, 2, 'at x');
  const back = cue(scene, 2, 'just to its left');
  const stop = cue(scene, 4, 'You stop before');
  const l6 = at(scene, 6);
  const l7 = at(scene, 7);
  const l8 = at(scene, 8);
  let x = 0.4 + 1.2 * F(f, g0, 40);
  x += 0.9 * F(f, gMid, Math.max(20, gEnd - gMid));
  x += (2 - 2.5) * F(f, hop, 6);
  x += 0.5 * F(f, back, 8);
  x += 0.4 * F(f, stop, 20);
  const m27 = F(f, l6, 18);
  const xx = x + (-2.7 - x) * m27;
  const dotO = F(f, g0, 8);
  const fl_ = Math.floor(xx + 1e-9);
  const leT = cue(scene, 6, 'The left end');
  const hid = f >= l6 && f < leT;
  const lit = (n: number) => (n === fl_ && f >= g0 && !hid ? 1 : 0);
  const tick = (t: number) => (t === fl_ && f >= g0 && !hid ? 1 : 0);
  // pulses (L1)
  const p1 = at(scene, 1, 0.2);
  const p2 = cue(scene, 1, 'but not its right end');
  const p3 = cue(scene, 1, 'That belongs');
  const pEnd = at(scene, 2);
  const yDot = v.oy - 14;
  const lab = f < g0 ? undefined : f >= l6 ? NEG + '2.7' : 'x';
  // walk
  const w4 = at(scene, 3, 0.3);
  const walkA = 2 + 0 * x;
  const walkO = F(f, w4, 10) * (1 - F(f, l6, 8));
  const walkB = x;
  const labW = f >= l6 ? undefined : '{x}';
  // L6-L7 negative walk
  const w7 = cue(scene, 7, 'zero point three');
  const negWalkO = F(f, w7 - 10, 8);
  const rowT = (t: string, o = {}) => cue(scene, 7, t, o);
  const toks: Tok[] = [
    { tex: tN(`${'-3'}`), show: F(f, rowT('Negative three plus'), 10) },
    { tex: '+', show: F(f, rowT('plus', { last: true }), 10) },
    { tex: tF('0.3'), show: F(f, rowT('zero point three', { last: true }), 10) },
    { tex: '=', show: F(f, rowT('negative two point seven', { last: true, shift: -20 }), 8) },
    { tex: tX('-2.7'), show: F(f, rowT('negative two point seven', { last: true }), 10) },
  ];
  // step card moves to the top right
  const card = F(f, l6, 24);
  const cardIn = F(f, at(scene, 5, 0.1), 12);
  const cw = 1100;
  return (
    <>
      <Sfx at={t0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={g0} src={SFX.click} volume={0.25} />
      <Sfx at={l6} src={SFX.whoosh} volume={0.25} />
      <Sfx at={cue(scene, 6, 'The left end')} src={SFX.click} volume={0.3} />
      <Stage>
        <NumLine v={v} lo={-4} hi={4} band={band} lit={lit} tick={tick} />
        {/* L0 bracket over [0,1) */}
        <g opacity={F(f, cue(scene, 0, 'each one'), 8) * (1 - F(f, at(scene, 1), 8))}>
          <path d={`M ${px(v, 0)} 556 L ${px(v, 0)} 540 L ${px(v, 1)} 540 L ${px(v, 1)} 556`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        </g>
        {/* L1: pulsing end dots */}
        <Ring cx={px(v, 1) + dotOff} cy={yDot} start={p1} end={p2} color={C.primary} r={22} />
        <Ring cx={px(v, 2) - dotOff} cy={yDot} start={p2} end={p3 + 20} color={C.muted} r={22} />
        <Ring cx={px(v, 2) + dotOff} cy={yDot} start={p3} end={pEnd - 6} color={VIO} r={22} />
        <g opacity={F(f, p1, 8) * (1 - F(f, p2, 8))}>
          <line x1={px(v, 1) + dotOff} x2={px(v, 1) + dotOff - 40} y1={yDot - 24} y2={500} stroke={C.primary} strokeWidth={4} />
        </g>
        <g opacity={F(f, p2, 8) * (1 - F(f, pEnd - 4, 8))}>
          <line x1={px(v, 2) - dotOff} x2={px(v, 2) + 40} y1={yDot - 24} y2={500} stroke={C.muted} strokeWidth={4} />
        </g>
        <Walk v={v} a={walkA} b={walkB} label={labW} o={walkO} />
        <XDot v={v} x={xx} label={lab} o={dotO} />
        {/* L6/L7: the walk from -3 */}
        <Walk v={v} a={-3} b={-3 + 0.3} label="0.3" o={negWalkO * (1 - F(f, l8, 8))} />
        {/* L6: left end arrow */}
        <g opacity={F(f, cue(scene, 6, 'The left end'), 8) * (1 - F(f, l7, 8))}>
          <path d={`M ${px(v, -3)} 762 L ${px(v, -3)} 716 M ${px(v, -3) - 14} 732 L ${px(v, -3)} 714 L ${px(v, -3) + 14} 732`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <TxtC cx={1040} y={455} start={cue(scene, 0, 'each one')} out={at(scene, 1)} size={50} color={C.ink}>steps, 1 unit long</TxtC>
      <TagC cx={1040} y={445} start={p1} out={p2} color={C.primary} size={44}>in</TagC>
      <TagC cx={1400} y={445} start={p2} out={pEnd - 4} color="#64748b" size={44}>out → next step</TagC>
      <TagC cx={px(v, -3) + 120} y={768} start={cue(scene, 6, 'The left end')} out={l7} color={VIO} size={46}>left end</TagC>
      <TagC cx={1200} y={440} start={cue(scene, 4, 'at least zero')} out={at(scene, 5)} color={AMB} size={46}>
        <Tex tex="\ge 0" size={46} color="#fff" />
      </TagC>
      <TagC cx={1540} y={440} start={cue(scene, 4, "so it's less")} out={at(scene, 5)} color={AMB} size={46}>
        <Tex tex="< 1" size={46} color="#fff" />
      </TagC>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Ring cx={px(v, 2) + dotOff} cy={yDot} start={cue(scene, 4, 'You start')} end={cue(scene, 4, 'You start') + 45} color={AMB} r={22} />
        <Ring cx={px(v, 3) - dotOff} cy={yDot} start={stop} end={stop + 60} color={AMB} r={22} />
      </svg>
      {/* step card */}
      <div style={{ position: 'absolute', left: 410, top: 120, width: cw, height: 370, transformOrigin: '0 0', transform: `translate(${860 * card}px, ${-15 * card}px) scale(${1 - 0.5 * card})`, opacity: cardIn }}>
        <div style={{ position: 'absolute', left: 0, width: cw, top: 0, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={STEP} size={80} />
        </div>
        <svg width={cw} height={370} viewBox={`0 0 ${cw} 370`} style={{ position: 'absolute', left: 0, top: 0 }}>
          <GenStep />
        </svg>
      </div>
      {/* L7 row */}
      <TokRow x={330} y={225} toks={toks} size={84} out={l8} />
      <Mk x={900} y={248} ok start={rowT('negative two point seven', { last: true, end: true })} out={l8} />
      {/* L8 tie-back */}
      <EqC cx={740} y={185} start={cue(scene, 8, 'The floor is')} tex={`${cFloor()} = \\text{the step you're on}`} size={80} />
      <EqC cx={740} y={305} start={cue(scene, 8, 'the fractional part')} tex={`${cFrac()} = \\text{how far along}`} size={80} />
    </>
  );
};

// =====================================================================================
export const Method: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <EqC cx={960} y={230} start={cue(scene, 0, 'Write x')} tex={`${tX('x')} = ${tN('n')} + ${tF('f')}`} size={170} card />
      <TagC cx={600} y={560} start={cue(scene, 1, 'n is a whole')} color={VIO} size={54}>
        <Tex tex="n" size={54} color="#fff" /> is a whole number
      </TagC>
      <TagC cx={1360} y={560} start={cue(scene, 1, 'f is from')} color={AMB} size={54}>
        <Tex tex="0 \le f < 1" size={54} color="#fff" />
      </TagC>
      <TagC cx={960} y={710} start={cue(scene, 1, 'Solve, then')} color={C.primary} size={54}>
        solve → keep the values of <Tex tex="f" size={54} color="#fff" /> that fit
      </TagC>
    </>
  );
};

void ease;
