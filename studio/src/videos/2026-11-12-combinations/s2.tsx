import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, Chp, F, SvgText, Tk, lerp, rng } from './fig';
import { HFig, HP } from './hfig';
import { AMB, BLU, Chime, Eq, GRN, Say, Tag, TEAL, TokRow, VIO, pulse, ta, tg, tn, tk, tt, win, type Tok } from './parts';

// =====================================================================================
// Figure P: teams of three from five kids.
const HX = [200, 340, 480, 620, 760];
const HY = 200;
const SL = [1150, 1340, 1530];
const SC: [number, number][] = SL.map((x) => [x + 75, 335]);
const TEAMS = ['ABC', 'ABD', 'ABE', 'ACD', 'ACE', 'ADE', 'BCD', 'BCE', 'BDE', 'CDE'];
const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const orderOf = (team: string, o: number[]) => o.map((i) => team[i]).join('');
const GX = (c: number) => 120 + 156 * c;
const GY = (r: number) => 150 + 66 * r;
const SJT = [[0, 1, 2], [0, 2, 1], [2, 0, 1], [2, 1, 0], [1, 2, 0], [1, 0, 2]]; // adjacent swaps only (letter index per slot)

/** The proof is two scenes (the reveal "ten teams!" gets a hold). L(o, t) takes the ORIGINAL 13-line numbering:
 * part 1 = lines 0-4, 6 ("Every team...") and 7 ("Sixty over six"); old line 5 ("Here they are") was cut and maps to 6;
 * part 2 = old lines 8-12; anything in the other part counts as long past (-1000) or never (scene end). */
const ProofImpl: React.FC<{ scene: Scene; part: 1 | 2 }> = ({ scene, part }) => {
  const f = useCurrentFrame();
  const L = (o: number, t = 0) => {
    if (part === 2) return o < 8 ? -1000 : at(scene, o - 8, t);
    if (o >= 8) return scene.frames;
    return at(scene, o <= 4 ? o : o === 5 ? 5 : o - 1, t);
  };
  const g = (i: number, t: number, d = 10) => F(f, L(i, t), d);

  // --- stage 1 (lines 0-4)
  const stageOut = 1 - g(6, 0.0, 12);
  const tokIn = [0.4, 0.52, 0.64, 0.76, 0.88].map((t) => g(0, t));
  const fly = rng(3).map((k) => F(f, L(1, 0.3 + 0.27 * k), 20));
  const back = F(f, L(2, 0.0), 16);
  const tokPos = (k: number): [number, number, number] => {
    if (k > 2) return [HX[k], HY, 0];
    const p = fly[k] * (1 - back);
    return [lerp(HX[k], SC[k][0], p), lerp(HY, SC[k][1], p), p];
  };
  const listChip = win(f, L(1, 0.92), L(2, 0.0));
  const cnt = [0.08, 0.22, 0.36].map((t) => pop(f, L(2, t)));
  const t3 = [L(3, 0.4), L(3, 0.68)];
  const frameO = g(3, 0.85);
  const chipsOut = 1 - g(4, 0.0);

  // mini row swaps (line 4)
  const swapT = rng(5).map((i) => L(4, 0.4) + i * 10);
  const miniX = (letter: number) => {
    let slot = SJT[0].indexOf(letter);
    let x = 300 + 150 * slot;
    let dy = 0;
    for (let i = 0; i < 5; i++) {
      const to = SJT[i + 1].indexOf(letter);
      const p = ease(f, swapT[i], 8);
      if (to !== slot) {
        x += 150 * (to - slot) * p;
        if (p > 0 && p < 1) dy = (to > slot ? -1 : 1) * Math.sin(Math.PI * p) * 30;
      }
      slot = to;
    }
    return [x, dy] as const;
  };
  const miniO = g(4, 0.1);

  // --- grid (lines 5-9)
  const gridIn = g(6, 0.0, 12);
  const gridDim = 1 - 0.5 * g(8, 0.0, 12);
  const gridOut = 1 - g(10, 0.0, 14);
  const t0 = L(6, 0.02);
  const rowStart = (r: number) => (r === 0 ? t0 : L(6, 0.3) + (r - 1) * 9);
  const chipStart = (r: number, c: number) => (r === 0 ? t0 + c * 6 : rowStart(r) + c * 1.2);
  const pillStart = (r: number) => (r === 0 ? t0 + 6 * 6 + 8 : rowStart(r) + 9);
  const lastRow = rowStart(9) + 14;
  const braceO = F(f, t0 + 40, 10) * (1 - g(7, 0.0, 10));
  const tick = (r: number) => L(7, 0.14) + 4 * r;
  const wave = (r: number) => pulse(f, L(7, 0.5) + 3 * r, L(7, 0.5) + 3 * r + 12);
  let counter = 0;
  for (let r = 0; r < 10; r++) if (f >= tick(r)) counter = r + 1;
  const sideRows1 = 1 - g(8, 0.0, 10);

  // --- late scenes
  const sideO = F(f, L(8, 0.05), 10) * (1 - g(10, 0.0, 10));
  const strike = g(11, 0.3, 8);
  const flash = pulse(f, L(11, 0.9), L(11, 0.99));
  const tie = g(12, 0.08, 12);


  return (
    <>
      {/* ---------- stage 1 ---------- */}
      <div style={{ opacity: stageOut }}>
        <Stage>
          {SL.map((x, i) => (
            <g key={x} opacity={g(0, 0.85) * 1}>
              <rect x={x} y={260} width={150} height={150} rx={22} fill={C.card} stroke={C.line} strokeWidth={4} />
              <SvgText x={x + 75} y={225} t={['1st', '2nd', '3rd'][i]} size={44} color={C.muted} />
              {i < 2 && <SvgText x={x + 170} y={335} t="×" size={70} color={C.muted} />}
            </g>
          ))}
          {HX.map((x, k) => {
            const [px, py, p] = tokPos(k);
            return (
              <g key={k}>
                {k < 3 && p > 0.02 && <Tk cx={x} cy={HY} l={'ABCDE'[k]} o={0.22} />}
                <Tk cx={px} cy={py} l={'ABCDE'[k]} o={tokIn[k]} ring={Math.min(1, p * 2)} />
              </g>
            );
          })}
          {cnt.map((s, i) => (
            <SvgText key={i} x={SC[i][0]} y={338} t={['5', '4', '3'][i]} size={96} color={TEAL} o={Math.min(1, s * 1.5)} />
          ))}
          <Chp cx={1415} cy={470} w={250} h={84} t="A B C" stroke={TEAL} o={listChip} />
          <Chp cx={1240} cy={705} w={220} h={84} t="A B C" stroke={TEAL} o={ease(f, t3[0], 8) * chipsOut} sc={0.9 + 0.1 * pop(f, t3[0])} />
          <Chp cx={1500} cy={705} w={220} h={84} t="B A C" stroke={TEAL} o={ease(f, t3[1], 8) * chipsOut} sc={0.9 + 0.1 * pop(f, t3[1])} />
          <g opacity={frameO * chipsOut}>
            <rect x={1100} y={640} width={540} height={130} rx={30} fill="rgba(12,194,129,0.10)" stroke={GRN} strokeWidth={7} />
            <SvgText x={1370} y={805} t="same team" size={50} color={GRN} />
          </g>
          {/* mini row: three kids line up */}
          {rng(3).map((k) => {
            const [mx, dy] = miniX(k);
            return <Tk key={k} cx={mx} cy={560 + dy} l={'ABC'[k]} o={miniO} />;
          })}
        </Stage>
        <Tag x={200} y={330} start={L(0, 0.34)} color={VIO} size={50}>k = 3</Tag>
        <Tag x={420} y={330} start={L(0, 0.52)} color={BLU} size={50}>n = 5</Tag>
        <TokRow x={1150} y={500} size={80} toks={[
          { tex: tt('5'), show: g(2, 0.1) },
          { tex: '\\times', show: g(2, 0.2) },
          { tex: tt('4'), show: g(2, 0.24) },
          { tex: '\\times', show: g(2, 0.34) },
          { tex: tt('3'), show: g(2, 0.38) },
          { tex: '=', show: g(2, 0.56) },
          { tex: tt('60'), show: g(2, 0.68) },
        ]} />
        <Say x={1560} y={600} start={L(2, 0.76)} out={L(3, 0.3)} w={260} size={56} weight={900} color={TEAL}>lists</Say>
        <TokRow x={1150} y={680} size={80} out={undefined} toks={[
          { tex: ta('3'), show: g(4, 0.55) },
          { tex: '\\times', show: g(4, 0.62) },
          { tex: ta('2'), show: g(4, 0.66) },
          { tex: '\\times', show: g(4, 0.72) },
          { tex: ta('1'), show: g(4, 0.76) },
          { tex: '=', show: g(4, 0.84) },
          { tex: ta('6'), show: g(4, 0.9) },
        ]} />
      </div>

      {/* ---------- grid ---------- */}
      <div style={{ opacity: gridIn * gridDim * gridOut }}>
        <Stage>
          <g opacity={braceO}>
            <path d={`M ${GX(0)} 146 V 126 H ${GX(5) + 140} V 146`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
            <SvgText x={(GX(0) + GX(5) + 140) / 2} y={96} t="6 orders" size={44} color={AMB} />
          </g>
          {TEAMS.map((team, r) => {
            const rp = ease(f, rowStart(r), 10);
            return (
              <g key={team}>
                <rect x={GX(0) - 8} y={GY(r) - 3} width={1080} height={66} rx={14} fill={`hsl(${r * 36} 80% 93%)`} opacity={rp} />
                {ORD[0] && ORD.map((o, c) => (
                  <Chp key={c} cx={GX(c) + 70} cy={GY(r) + 30} w={140} h={58} t={orderOf(team, o)} stroke={TEAL} fs={44} o={ease(f, chipStart(r, c), 6)} sc={0.85 + 0.15 * pop(f, chipStart(r, c))} sw={3.5} />
                ))}
                <Chp
                  cx={1130}
                  cy={GY(r) + 30}
                  w={106}
                  h={56}
                  t={team}
                  stroke={GRN}
                  fill={`rgba(12,194,129,${0.16 + 0.5 * wave(r)})`}
                  fs={38}
                  o={ease(f, pillStart(r), 8)}
                  sc={0.9 + 0.1 * pop(f, pillStart(r)) + 0.2 * wave(r)}
                  sw={4}
                />
                {counter === r + 1 && f < L(7, 0.5) && <rect x={GX(0) - 8} y={GY(r) - 3} width={1230 - GX(0) + 8} height={66} rx={14} fill="none" stroke={GRN} strokeWidth={5} />}
              </g>
            );
          })}
        </Stage>
        {/* the countdown + repeats rows, right panel */}
        <div style={{ opacity: sideRows1 * 1 }}>
          <Eq x={1290} y={170} start={t0 - 20} tex={`${tt('5 \\times 4 \\times 3')} = ${tt('60')}`} size={64} />
          <Eq x={1290} y={260} start={t0 - 10} tex={`${ta('3 \\times 2 \\times 1')} = ${ta('6')}`} size={64} />
          <TokRow x={1290} y={340} size={72} toks={[
            { tex: tt('60'), show: g(7, 0.02) }, { tex: '\\div', show: g(7, 0.12) }, { tex: ta('6'), show: g(7, 0.16) }, { tex: '=', show: g(7, 0.3) }, { tex: tg('10'), show: g(7, 0.38) },
          ]} />
          <Eq x={1290} y={440} start={L(7, 0.68)} tex={`\\binom{${tn('5')}}{${tk('3')}} = ${tg('10')}`} size={80} />
        </div>
        <div style={{ position: 'absolute', left: 1480, top: 560, width: 220, height: 220, borderRadius: 110, background: GRN, color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: win(f, L(7, 0.12), L(8, 0.0)) }}>
          {counter}
        </div>
      </div>
      {/* glow on the 60 row when the last row lands */}
      <div style={{ position: 'absolute', left: 1270, top: 160, width: 520, height: 90, borderRadius: 24, border: `6px solid ${TEAL}`, opacity: pulse(f, lastRow, lastRow + 30) * sideRows1 * 0 + pulse(f, lastRow, lastRow + 40) * sideRows1 }} />

      {/* ---------- lines 8-9: general formula ---------- */}
      <div style={{ opacity: sideO }}>
        <Say x={1230} y={170} start={L(8, 0.1)} w={400} size={56} weight={900} color={TEAL}>lists</Say>
        <Eq x={1230} y={235} start={L(8, 0.18)} tex={`${tt(`\\underbrace{${tn('n')} \\times (${tn('n')}-1) \\times \\cdots}_{${tk('k')}\\text{ numbers}}`)}`} size={56} />
        <Eq x={1230} y={420} start={L(8, 0.58)} tex={`\\text{each group appears}`} size={52} color={AMB} />
        <Eq x={1230} y={485} start={L(8, 0.66)} tex={`${ta(`${tk('k')}!`)} \\text{ times}`} size={60} color={AMB} />
        <div style={{ position: 'absolute', left: 1210, top: 590, whiteSpace: 'nowrap', padding: '8px 20px', borderRadius: 26, border: `6px solid ${GRN}`, background: `rgba(12,194,129,${0.10 + 0.25 * pulse(f, L(9, 0.55), L(9, 0.9))})`, opacity: F(f, L(9, 0.2), 10) }}>
          <Tex tex={`\\binom{${tn('n')}}{${tk('k')}} = \\dfrac{${tt(`${tn('n')} \\times (${tn('n')}-1) \\times \\cdots`)}}{${ta(`${tk('k')}!`)}}`} size={50} />
        </div>
      </div>

      {/* ---------- lines 10-11: factorials ---------- */}
      <div style={{ position: 'absolute', left: 150, top: 150, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: 1 - g(12, 0, 10) }}>
        <div style={{ opacity: g(10, 0.15), transform: `translateY(${(1 - g(10, 0.15)) * 20}px)` }}>
          <Tex tex={`\\dfrac{${tn('5')}!}{${ta('2')}!}`} size={76} />
        </div>
        <div style={{ opacity: g(11, 0.0) }}><Tex tex="=" size={76} /></div>
        <div style={{ opacity: g(11, 0.0) }}>
          <Tex tex={`\\dfrac{5 \\times 4 \\times 3 \\times ${strike > 0.5 ? '\\cancel{2 \\times 1}' : '2 \\times 1'}}{${strike > 0.5 ? '\\cancel{2 \\times 1}' : '2 \\times 1'}}`} size={76} />
        </div>
        <div style={{ opacity: g(11, 0.5) }}><Tex tex="=" size={76} /></div>
        <div style={{ opacity: g(11, 0.52) }}><Tex tex={tt('5 \\times 4 \\times 3')} size={76} /></div>
      </div>
      <Eq x={420} y={215} start={L(10, 0.72)} out={L(11, 0.0)} tex={`${ta('2')} = ${tn('5')} - ${tk('3')}`} size={64} />
      <TokRow x={150} y={400} size={68} out={L(12, 0)} toks={[
        { tex: `\\binom{${tn('5')}}{${tk('3')}}`, show: g(11, 0.62) },
        { tex: '=', show: g(11, 0.64) },
        { tex: `\\dfrac{${tn('5')}!}{${ta('3!')}\\,${ta('2!')}}`, show: g(11, 0.72) },
        { tex: '=', show: g(11, 0.8) },
        { tex: `\\dfrac{${tt('60')}}{${ta('6')}}`, show: g(11, 0.82) },
        { tex: '=', show: g(11, 0.88) },
        { tex: `${tg('10')}`, show: g(11, 0.92) },
      ]} />
      <div style={{ position: 'absolute', left: 150, top: 610, opacity: g(11, 0.45, 12) * (1 - g(12, 0, 10)), transform: `scale(${1 + 0.05 * flash})`, transformOrigin: 'left center' }}>
        <Card x={-30} y={-14} w={1160} h={230} border={flash > 0.1 ? GRN : undefined} />
        <Tex tex={`\\binom{${tn('n')}}{${tk('k')}} = \\dfrac{${tn('n')}!}{${ta(`${tk('k')}!`)}\\,${ta(`(${tn('n')}-${tk('k')})!`)}}`} size={72} />
      </div>

      {/* ---------- line 11: tie-back ---------- */}
      <div style={{ position: 'absolute', left: 200, top: 250, width: 1520, height: 420, background: C.card, borderRadius: 44, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, opacity: tie, transform: `scale(${0.96 + 0.04 * tie})` }}>
        <div style={{ fontSize: 100, fontWeight: 900, color: TEAL }}>Count in order,</div>
        <div style={{ fontSize: 100, fontWeight: 900, color: AMB }}>then divide out the repeats.</div>
      </div>
      {part === 1 && <Chime at={L(7, 0.97)} />}
    </>
  );
};
export const Proof: SceneComponent = ({ scene }) => <ProofImpl scene={scene} part={1} />;
export const Proof2: SceneComponent = ({ scene }) => <ProofImpl scene={scene} part={2} />;

// =====================================================================================
export const Hands: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const sp = rng(6).map((k) => F(f, at(scene, 1, 0.1 + 0.07 * k), 8));
  const allT = at(scene, 1, 0.78);
  const allO = F(f, allT, 10) * (f < at(scene, 2, 0.78) ? 1 : 1);
  const green = f >= at(scene, 2, 0.78);
  const glow = pulse(f, at(scene, 2, 0.08), at(scene, 2, 0.5));
  const twice = win(f, at(scene, 2, 0.14), at(scene, 2, 0.55));
  return (
    <>
      <Stage>
        <g opacity={g(0, 0.0)}>
          <HFig
            p0={sp}
            p0o={green ? 0 : 1}
            all={allO}
            allColor={green ? GRN : TEAL}
            allW={green ? 5 : 3}
            glow={glow}
            mark={g(1, 0.3)}
          />
        </g>
        <g opacity={g(1, 0.34)} transform="translate(400 130)">
          <circle r={46} fill={TEAL} />
          <text x={0} y={2} fontSize={60} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">6</text>
        </g>
      </Stage>
      <Eq x={1090} y={190} start={at(scene, 0, 0.12)} tex={`\\binom{${tn('n')}}{${tk('2')}} = \\dfrac{${tn('n')}(${tn('n')}-1)}{${ta('2')}}`} size={100} />
      <Tag x={380} y={440} start={at(scene, 0, 0.8)} color={BLU} size={50}>7 friends</Tag>
      <Eq x={1090} y={440} start={at(scene, 1, 0.5)} tex={`${tn('7')} \\times 6 = ${tt('42')}`} size={84} />
      <Eq x={1090} y={560} start={at(scene, 2, 0.5)} tex={`${tt('42')} \\div ${ta('2')} = ${tg('21')}`} size={84} />
      <Tag x={640} y={140} start={at(scene, 2, 0.12)} out={at(scene, 2, 0.6)} color={AMB} size={44}>counted twice</Tag>
      <Tag x={1090} y={720} start={at(scene, 2, 0.86)} color={GRN} size={44}>count, then divide by the repeats</Tag>
    </>
  );
};
void HP;
