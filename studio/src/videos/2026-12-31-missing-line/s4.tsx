import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { AMB, BLU, BLU_T, Corner, DKG, Dot, FigS, GRN, HH, lerp, map, mid, Miss, mS, Ov, type P, Pill, pulse, RED, Seg, Shape, span, SS, T, Tick, TT, Wedge } from './kit';
import { EqRow, Say, wf } from './parts';

const [A, B, Cc, D, E, F, Mm] = [SS.A, SS.B, SS.C, SS.D, SS.E, SS.F, SS.M].map(mS);

// ================================================================= TRAPS
const TrapCard: React.FC<{ n: number; s: number; s2: number; o: number; children: React.ReactNode }> = ({ n, s, s2, o, children }) => {
  const f = useCurrentFrame();
  return o <= 0 ? null : (
    <div style={{ opacity: o }}>
      <div style={{ ...fadeUp(f, s, 10), position: 'absolute', left: 1000, top: 150, width: 860, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, padding: '20px 36px 28px', minHeight: 250 }}>
        <div style={{ fontSize: 60, fontWeight: 900, color: RED }}>Trap {n}</div>
        <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.25, opacity: ease(f, s2, 10) }}>{children}</div>
      </div>
    </div>
  );
};
/** Lines that join named points or middles of figure S: all true, none of them useful. */
const EXTRA: [P, P][] = [[A, Mm], [B, D], [B, Mm], [D, mid(A, B)], [Cc, mid(A, D)], [Cc, mid(A, B)], [Mm, mid(A, D)]];
const PG: P[] = [[1, 1], [6, 0], [9, 3], [6, 6], [3, 4]];
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const o1 = 1 - ease(f, L(2) - 6, 8);
  const o2 = span(f, L(2), L(3) - 6);
  const o3 = span(f, L(3), L(4) - 6);
  const o4 = ease(f, L(4), 8);
  // one line that should be the height AND go to the middle; then it splits into two lines
  const t1 = w(0, 'one line', 0);
  const [tH, tM] = [w(1, 'drop'), w(1, 'or go')];
  const both = lerp(Mm, F, 0.5);
  const e1 = lerp(both, F, ease(f, tH, 22));
  const er = w(3, 'erase');
  const mg = map(1090, 680, 62);
  const pg = PG.map(mg);
  return (
    <>
      {o1 > 0 && (
        <div style={{ opacity: o1 }}>
          <Ov>
            <FigS three={0} eleven={0} />
            <Seg a={Cc} b={D} w={13} o={pulse(f, w(1, 'c d'), 34)} />
            <Miss a={A} b={f < tH ? both : e1} t={t1} d={24} w={8} />
            {f >= tM && <Miss a={A} b={lerp(both, Mm, ease(f, tM, 22))} t={-60} w={8} />}
            <T x={620} y={742} s={56} c={RED} o={span(f, w(0, 'two jobs'), tH)}>two jobs?</T>
            <Corner v={F} a={A} b={D} o={ease(f, tH + 20, 8)} />
            <T x={722} y={630} s={50} c={AMB} o={ease(f, w(1, 'height'), 8)}>height</T>
            <Tick a={Cc} b={Mm} n={2} o={ease(f, w(1, 'middle'), 8)} />
            <Tick a={Mm} b={D} n={2} o={ease(f, w(1, 'middle'), 8)} />
            <T x={440} y={630} s={50} c={AMB} o={ease(f, w(1, 'middle'), 8)}>middle</T>
            <Dot p={Mm} o={ease(f, w(1, 'middle'), 8)} ring={pulse(f, w(1, 'two different'), 30)} />
            <Dot p={F} o={ease(f, tH + 20, 8)} ring={pulse(f, w(1, 'two different'), 30)} />
          </Ov>
          <Say x={1000} y={160} w={860} start={0} out={w(0, 'trap one') - 8} size={80} weight={900}>Three traps</Say>
          <TrapCard n={1} s={w(0, 'trap one')} s2={w(0, 'asking')} o={1}>one line, two jobs</TrapCard>
          <Say x={1000} y={470} w={860} start={w(1, 'two different')} size={60} weight={900} color={DKG}>two jobs = two lines</Say>
        </div>
      )}
      {o2 > 0 && (
        <div style={{ opacity: o2 }}>
          <Ov>
            <Shape pts={[A, E, Cc, F]} fill={GRN} o={0.18 * ease(f, w(2, 'our'), 10)} />
            <FigS fill="none" three={0} eleven={0} />
            <Miss a={A} b={F} t={-60} /><Miss a={B} b={E} t={-60} /><Miss a={A} b={E} t={-60} />
            <Shape pts={[A, E, Cc, F]} c={GRN} w={12} o={pulse(f, w(2, 'our'), 50)} />
            <T x={315} y={480} s={150} c={C.muted} halo="none" o={span(f, w(2, 'looked'), w(2, 'prove'))}>?</T>
            <Tick a={A} b={E} n={2} o={ease(f, w(2, 'prove'), 8)} />
            <Tick a={A} b={F} n={2} o={ease(f, w(2, 'prove') + 6, 8)} />
          </Ov>
          <TrapCard n={2} s={w(2, 'trap')} s2={w(2, 'trusting')} o={1}>trusting your eyes</TrapCard>
          <Say x={1000} y={470} w={860} start={w(2, 'looked')} size={64} weight={900}>looks square <span style={{ color: RED, opacity: ease(f, w(2, 'but'), 8) }}>≠ is square</span></Say>
          <Say x={1000} y={570} w={860} start={w(2, 'had to')} size={64} weight={900} color={DKG}>prove it!</Say>
        </div>
      )}
      {o3 > 0 && (
        <div style={{ opacity: o3 }}>
          <Ov>
            <FigS three={0} eleven={0} />
            {EXTRA.map(([a, b], i) => <Miss key={i} a={a} b={b} t={w(3, 'adding') + 7 * i} d={12} w={5} o={1 - ease(f, er + 3 * i, 6)} />)}
            <Miss a={A} b={F} t={w(3, 'try')} d={14} w={9} />
          </Ov>
          <TrapCard n={3} s={w(3, 'trap')} s2={w(3, 'adding')} o={1}>too many lines</TrapCard>
          <Say x={1000} y={470} w={860} start={w(3, 'no shape')} size={60} weight={900}>no familiar shape?</Say>
          <Say x={1000} y={560} w={860} start={er} size={60} weight={900} color={AMB}>erase it, try another</Say>
        </div>
      )}
      {o4 > 0 && (
        <div style={{ opacity: o4 }}>
          <Say x={960} y={130} w={1500} align="center" start={w(4, 'learn')} size={72} weight={900}>When <span style={{ color: RED }}>not</span> to add a line</Say>
          <Ov>
            <g>
              <Shape pts={[[130, 640], [830, 640], [620, 320]]} fill={mix2(f, w(4, 'use'))} c={C.ink} w={7} />
              <Seg a={[620, 320]} b={[620, 640]} dash w={6} />
              <Corner v={[620, 640]} a={[620, 320]} b={[130, 640]} />
              <Seg a={[130, 640]} b={[830, 640]} w={14} o={pulse(f, w(4, 'base'), 40)} />
              <Seg a={[620, 320]} b={[620, 640]} w={14} o={pulse(f, w(4, 'height'), 40)} />
              <T x={480} y={680} s={60} o={ease(f, w(4, 'base'), 8)}>b</T>
              <T x={576} y={520} s={60} halo="none" o={ease(f, w(4, 'height'), 8)}>h</T>
            </g>
            <g opacity={ease(f, L(5), 10)}>
              {range(10).flatMap((x) => range(7).map((y) => <circle key={`${x}-${y}`} cx={mg([x, y])[0]} cy={mg([x, y])[1]} r={5} fill={C.muted} />))}
              <Shape pts={pg} fill={BLU_T} o={ease(f, w(5, 'area'), 10)} />
              <Shape pts={pg} c={C.ink} w={7} />
              {pg.map((p, i) => <Dot key={i} p={p} c={BLU} r={14} o={ease(f, w(5, 'coordinates') + 7 * i, 8)} ring={pulse(f, w(5, 'every') + 4 * i, 24)} />)}
            </g>
          </Ov>
          <EqRow x={110} y={236} size={64} ps={['\\text{area}=\\dfrac12\\,b\\,h']} ts={[w(4, 'formula')]} />
          <Pill x={130} y={740} w={760} t="Core Formula: Triangle area" color={BLU} size={48} o={ease(f, w(4, 'triangle'), 10) * (1 - ease(f, w(5, 'the shoelace') - 10, 8))} />
          <Pill x={260} y={740} w={1400} t="Core Formula: Pick’s theorem and the shoelace formula" color={BLU} size={48} o={ease(f, w(5, 'the shoelace'), 10)} />
        </div>
      )}
    </>
  );
};
const mix2 = (f: number, t: number) => (f < t ? C.card : BLU_T);

// ================================================================= TIPS
const PX = (i: number) => 40 + i * 620;
const Panel: React.FC<{ i: number; o: number; title: string; s: number }> = ({ i, o, title, s }) => (
  <>
    <div style={{ position: 'absolute', left: PX(i), top: 130, width: 580, height: 700, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', opacity: o }} />
    <Pill x={PX(i) + 24} y={150} t={title} color={C.ink} size={48} o={ease(useCurrentFrame(), s, 10)} />
  </>
);
const mt = map(PX(2) + 215, 690, 19);
const [tA, tB, tO1, tO2, tK] = [TT.A, TT.B, TT.O1, TT.O2, TT.K].map(mt);
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const c: P = [330, 480];
  const spoke = (d: number): P => [c[0] + 190 * Math.cos((d * Math.PI) / 180), c[1] - 190 * Math.sin((d * Math.PI) / 180)];
  const tR = w(0, 'a radius');
  const ang = [30, 45, 60];
  const say = [w(1, 'thirty'), w(1, 'forty five'), w(1, 'sixty')];
  const tT = w(1, 'right');
  const up = ease(f, w(2, 'as a side'), 30);
  return (
    <>
      <Panel i={0} o={ease(f, 0, 10)} s={w(0, 'see')} title="1. Circle: center!" />
      <Panel i={1} o={ease(f, L(1), 10)} s={w(1, 'thirty')} title="2. Friendly angle" />
      <Panel i={2} o={ease(f, L(2), 10)} s={w(2, 'start')} title="3. Start from blue" />
      <Ov>
        <circle cx={c[0]} cy={c[1]} r={190} fill="none" stroke={C.ink} strokeWidth={6} opacity={ease(f, w(0, 'tips'), 10)} />
        {[20, 140, 265].map((d, i) => <Miss key={d} a={c} b={spoke(d)} t={i ? w(0, 'gives') + 12 * (i - 1) : tR} d={18} w={8} />)}
        {[20, 140, 265].map((d, i) => <Tick key={d} a={c} b={spoke(d)} o={ease(f, i ? w(0, 'again') + 4 * i : w(0, 'length'), 8)} />)}
        <Dot p={c} r={13} o={ease(f, w(0, 'mark'), 8)} ring={pulse(f, w(0, 'center'), 30)} />
        {ang.map((a, i) => {
          const r = (a * Math.PI) / 180;
          const h = [105, 140, 156][i];
          const b0: P = [930, 410 + 195 * i];
          const b1: P = [b0[0] + h / Math.tan(r), b0[1]];
          const b2: P = [b1[0], b0[1] - h];
          return (
            <g key={a} opacity={ease(f, say[i], 8)}>
              <Shape pts={[b0, b1, b2]} fill={GRN} o={0.18 * ease(f, tT + 26 + 8 * i, 8)} />
              <Seg a={b0} b={b1} w={6} /><Seg a={b0} b={b2} w={6} />
              <Wedge v={b0} a={b1} b={b2} r={36} c={C.ink} open />
              <Miss a={b2} b={b1} t={tT + 8 * i} w={7} />
              <Corner v={b1} a={b0} b={b2} s={20} w={4} o={ease(f, tT + 22 + 8 * i, 8)} />
              <T x={800} y={b0[1] - 50} s={64} halo={C.card} >{a}°</T>
            </g>
          );
        })}
        <g opacity={ease(f, w(2, 'start'), 10)}>
          <circle cx={tO1[0]} cy={tO1[1]} r={9 * 19} fill="none" stroke={C.ink} strokeWidth={5} />
          <circle cx={tO2[0]} cy={tO2[1]} r={4 * 19} fill="none" stroke={C.ink} strokeWidth={5} />
          <Seg a={[PX(2) + 30, tA[1]]} b={[PX(2) + 550, tA[1]]} />
        </g>
        <Shape pts={[tO1, tK, tO2]} fill={GRN} o={0.25 * ease(f, w(2, 'a triangle'), 10)} />
        <Miss a={tO1} b={tK} t={w(2, 'look')} w={6} />
        <Miss a={tO1} b={tO2} t={w(2, 'look') + 6} w={5} />
        <Miss a={tK} b={tO2} t={w(2, 'a triangle')} w={6} />
        <Corner v={tK} a={tO1} b={tO2} s={18} w={4} o={ease(f, w(2, 'triangle') + 14, 8)} />
        <Seg a={tA} b={tB} c={BLU} w={10} o={ease(f, w(2, 'length'), 8) * (1 - 0.6 * up)} />
        <Seg a={lerp(tA, tK, up)} b={lerp(tB, tO2, up)} c={BLU} w={10 + 6 * pulse(f, w(2, 'side'), 24)} o={up > 0 ? 1 : 0} />
      </Ov>
      <Say x={PX(0) + 290} y={730} w={560} align="center" start={w(0, 'length')} size={52} weight={900} color={AMB}>equal radii</Say>
      <Say x={PX(2) + 290} y={735} w={560} align="center" start={w(2, 'as a side')} size={50} weight={900} color={BLU}>blue is a side!</Say>
    </>
  );
};

// ================================================================= SUMMARY
const SIG = ['a point or line touches a circle', 'odd shape, friendly angle', 'equal sides + right angles'];
const STP = ['Mark it', 'Which shape is almost there?', 'Draw the line', 'Solve'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const tS = [w(0, 'a circle'), w(0, 'an odd'), w(0, 'equal')];
  const tT = [w(1, 'mark'), w(1, 'find'), w(1, 'draw'), w(1, 'solve')];
  const mv = [w(2, 'join'), w(2, 'stretch'), w(2, 'drop')];
  const t = map(190, 722, 8.6);
  const h = map(740, 726, 8.8);
  const s = map(1270, 718, 17);
  const [a, b, o1, o2, k] = [TT.A, TT.B, TT.O1, TT.O2, TT.K].map(t);
  const [ha, hb, hc, hd, he] = [HH.A, HH.B, HH.C, HH.D, HH.E].map(h);
  const [sa, sb, sc, sd, se, sf] = [SS.A, SS.B, SS.C, SS.D, SS.E, SS.F].map(s);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 124, width: 1800, height: 712, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '8px 50px' }}>
        <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Draw the <span style={{ color: AMB }}>missing line</span></div>
        <div style={{ display: 'flex', gap: 30, marginTop: 6 }}>
          <div style={{ width: 860, ...fadeUp(f, w(0, 'signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: BLU, letterSpacing: 3 }}>SIGNALS</div>
            {SIG.map((x, i) => <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: ease(f, tS[i], 10) }}><span style={{ color: BLU }}>● </span>{x}</div>)}
          </div>
          <div style={{ flex: 1, ...fadeUp(f, w(1, 'steps'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.muted, letterSpacing: 3 }}>STEPS</div>
            {STP.map((x, i) => <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: ease(f, tT[i], 10) }}><span style={{ color: C.muted }}>{i + 1}. </span>{x}</div>)}
          </div>
        </div>
      </div>
      <Ov>
        <g opacity={ease(f, w(0, 'touched'), 10)}>
          <circle cx={o1[0]} cy={o1[1]} r={9 * 8.6} fill="none" stroke={C.ink} strokeWidth={4} />
          <circle cx={o2[0]} cy={o2[1]} r={4 * 8.6} fill="none" stroke={C.ink} strokeWidth={4} />
          <Seg a={[a[0] - 85, a[1]]} b={[b[0] + 42, a[1]]} w={4} />
        </g>
        <Shape pts={[o1, k, o2]} fill={GRN} o={0.25 * ease(f, mv[0] + 14, 10)} />
        <Miss a={o1} b={o2} t={mv[0]} w={5} /><Miss a={o2} b={k} t={mv[0] + 6} w={5} />
        <Miss a={o1} b={a} t={mv[0] + 6} w={5} /><Miss a={o2} b={b} t={mv[0] + 6} w={5} />
        <g opacity={ease(f, w(0, 'friendly'), 10)}><Shape pts={[ha, hb, hc, hd]} c={C.ink} w={4} /><Wedge v={ha} a={hb} b={hd} r={28} c={C.ink} open w={4} /></g>
        <Shape pts={[ha, hb, he]} fill={GRN} o={0.25 * ease(f, mv[1] + 20, 10)} />
        <Miss a={hd} b={he} t={mv[1]} w={5} /><Miss a={hc} b={he} t={mv[1]} w={5} />
        <g opacity={ease(f, w(0, 'right angles'), 10)}>
          <Shape pts={[sa, sb, sc, sd]} c={C.ink} w={4} /><Tick a={sa} b={sb} h={9} w={4} /><Tick a={sa} b={sd} h={9} w={4} />
          <Corner v={sa} a={sb} b={sd} s={14} w={4} /><Corner v={sc} a={sb} b={sd} s={14} w={4} />
        </g>
        <Shape pts={[sa, se, sc, sf]} fill={GRN} o={0.25 * ease(f, mv[2] + 20, 10)} />
        <Miss a={sa} b={sf} t={mv[2]} w={5} /><Miss a={sa} b={se} t={mv[2] + 14} w={5} /><Miss a={sb} b={se} t={mv[2] + 14} w={5} />
      </Ov>
      <Say x={360} y={590} w={300} start={mv[0]} size={50} weight={900} color={AMB}>join centers</Say>
      <Say x={865} y={590} w={380} start={mv[1]} size={50} weight={900} color={AMB}>stretch sides</Say>
      <Say x={1480} y={590} w={340} start={mv[2]} size={50} weight={900} color={AMB}>drop a height</Say>
      <Say x={960} y={746} w={1700} align="center" start={w(3, 'strange')} size={62} weight={900} color={DKG}>Strange figure? <span style={{ opacity: ease(f, w(3, 'ask'), 8) }}>Ask what&apos;s missing.</span></Say>
      <SignOff start={w(3, 'keep your')} text="Keep your pencil moving!" />
    </>
  );
};
