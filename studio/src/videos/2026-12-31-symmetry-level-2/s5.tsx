import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { along, Arc, BLU, Bracket, Card, CX, DKG, DKO, FIG, Flag, FRI, gaps, Gym, gm, HandMirror, lerp, map, Mirror, Ov, type P, Pill, play, Poly, PUR, PUR_T, pulse, RED, Ruby, Seg, sF, sO, span, Squares, sR, sU, sV, T, Tags, Wedge, YOU } from './kit';
import { Pile } from './s3';
import { Chime, Mk, Say, wf } from './parts';

// ================================================================= TRAPS
const Banner: React.FC<{ n: number; s: number; s2: number; children: React.ReactNode }> = ({ n, s, s2, children }) => (
  <div style={{ ...fadeUp(useCurrentFrame(), s, 10), position: 'absolute', left: 890, top: 120, width: 970, height: 104, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '10px 28px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
    <span style={{ color: RED }}>Trap {n}: </span><span style={{ opacity: ease(useCurrentFrame(), s2, 10) }}>{children}</span>
  </div>
);
const rv = map(FIG.river.o[0], FIG.river.o[1], FIG.river.k);
const S = FIG.river.S as P;
const E = FIG.river.E as P;
const EF: P = [E[0], -E[1]];
const [sS, sE, sEF] = [S, E, EF].map(rv);
const cross: P = rv(lerp(S, E, S[1] / (S[1] - E[1])));

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0, nth = 0) => wf(scene, i, s, skip, off, nth);
  const o1 = 1 - ease(f, L(2) - 6, 8);
  const o2 = span(f, L(2), L(4) - 6);
  const o3 = span(f, L(4), L(5) - 6);
  const o4 = ease(f, L(5), 8);
  const tM = w(1, 'mirror');
  const fl = ease(f, w(3, 'flip'), 26);
  const eNow: P = [sE[0], 500 + (sE[1] - 500) * Math.cos(Math.PI * fl)];
  const gw = [w(4, 'three', 0, 0, 1), w(4, 'zero'), w(4, 'four'), w(4, 'one'), w(4, 'and two', 1)];
  const G = gaps(FIG.cards.show);
  return (
    <>
      {o1 > 0 && (
        <div style={{ opacity: o1 }}>
          <Say x={960} y={300} w={1200} align="center" start={0} out={w(0, 'trap') - 6} size={100} weight={900}>3 traps</Say>
          <Banner n={1} s={w(0, 'trap one')} s2={w(0, 'copying')}>copying with no copy</Banner>
          <div style={{ opacity: ease(f, w(0, 'say you'), 10) }}><Tags y={270} on={f < w(1, 'crosses') - 10 ? undefined : f < tM - 4 ? 'friend' : 'you'} /></div>
          <Ov>
            <Squares o={ease(f, w(0, 'copying') - 4, 10)} moves={play(FIG.games.trap, [w(1, 'crosses out')])} hl={(k) => 0.8 * pulse(f, w(0, 'ten squares') + 2 * k, 24)} />
            <Mirror t={tM - 6} y0={390} y1={610} />
            <Arc a={[884, 422]} b={[1036, 422]} h={36} p={ease(f, w(1, 'the same'), 12)} two />
          </Ov>
          <Say x={660} y={640} w={300} align="center" start={w(0, 'you go')} out={w(1, 'the same') - 6} size={60} weight={900} color={DKG}>you: 2nd</Say>
          <Say x={1260} y={640} w={300} align="center" start={w(0, 'you go')} out={w(1, 'the same') - 6} size={60} weight={900} color={DKO}>friend: 1st</Say>
          <Say x={960} y={640} w={1300} align="center" start={w(1, 'the same')} size={64} weight={900} color={PUR}>mirror image = the same 2 squares</Say>
          <Say x={960} y={730} w={1300} align="center" start={w(1, 'nothing')} size={76} weight={900} color={RED}>nothing to copy</Say>
        </div>
      )}
      {o2 > 0 && (
        <div style={{ opacity: o2 }}>
          <Banner n={2} s={L(2)} s2={w(2, 'flipping')}>a flip you don&apos;t need</Banner>
          <Ov>
            <Seg a={[150, 500]} b={[1000, 500]} c="#7cc4f5" w={16} />
            <T x={210} y={456} s={50} c="#2f86c1">river</T>
            <Poly pts={[sS, sE]} c={YOU} w={8} o={ease(f, w(3, 'straight'), 10) * (1 - 0.6 * fl)} />
            {fl > 0 && <Poly pts={[sS, eNow]} c={PUR} w={8} o={ease(f, w(3, 'flip') + 20, 8)} />}
            <path d={`M ${sE[0] + 26} ${sE[1]} Q ${sE[0] + 110} 500 ${sEF[0] + 26} ${sEF[1]}`} fill="none" stroke={PUR} strokeWidth={5} strokeDasharray="14 12" opacity={fl * 0.8} />
            <circle cx={sS[0]} cy={sS[1]} r={15} fill={C.ink} opacity={ease(f, w(2, 'start'), 8)} />
            <T x={sS[0]} y={sS[1] - 48} s={52} o={ease(f, w(2, 'start'), 8)}>start</T>
            <circle cx={sE[0]} cy={sE[1]} r={15} fill={C.ink} opacity={ease(f, w(2, 'end'), 8)} />
            <T x={sE[0] - 80} y={sE[1] + 6} s={52} o={ease(f, w(2, 'end'), 8)}>end</T>
            {fl > 0 && <circle cx={eNow[0]} cy={eNow[1]} r={15} fill="#fff" stroke={PUR} strokeWidth={6} />}
            <circle cx={cross[0]} cy={cross[1]} r={14 + 10 * pulse(f, w(3, 'touches'), 30)} fill={DKG} opacity={ease(f, w(3, 'touches'), 8)} />
          </Ov>
          <Say x={1080} y={300} w={780} start={w(2, 'opposite')} size={60} weight={900}>opposite sides</Say>
          <Say x={1080} y={400} w={780} start={w(3, 'straight')} size={60} weight={900} color={DKG}>straight already touches</Say>
          <Mk x={1080} y={530} ok={false} start={w(3, 'comes out')} size={70} />
          <Say x={1170} y={525} w={690} start={w(3, 'comes out')} size={60} weight={900} color={RED}>flipped: too short</Say>
        </div>
      )}
      {o3 > 0 && (
        <div style={{ opacity: o3 }}>
          <Banner n={3} s={L(4)} s2={w(4, 'equal')}>equal on average</Banner>
          <Say x={960} y={265} w={1400} align="center" start={w(4, "isn't")} size={64} weight={900}>not equal every time</Say>
          <Ov>
            {[...FIG.cards.show].map((c, i) => <Card key={i} x={CX(i)} y={480 - (c === 'R' ? 40 : 0)} c={c} up={ease(f, w(4, 'in this') - 20 + 2 * i, 10)} />)}
            {G.map((g, i) => <g key={i}><Bracket g={g} p={ease(f, w(4, 'the gaps') - 6, 12)} w={7 + 5 * pulse(f, gw[i], 24)} /><T x={g.x} y={640} s={72} c={PUR} o={ease(f, gw[i], 8)}>{g.n}</T></g>)}
          </Ov>
          <Say x={960} y={740} w={1200} align="center" start={w(4, 'average')} size={60} weight={900} color={C.muted}>average: 2 each</Say>
        </div>
      )}
      {o4 > 0 && (
        <div style={{ opacity: o4 }}>
          <Say x={960} y={140} w={1500} align="center" start={L(5)} size={72} weight={900}>When <span style={{ color: RED }}>not</span> to use symmetry</Say>
          <Say x={960} y={270} w={1500} align="center" start={w(5, 'no swap')} size={64} weight={900} color={PUR}>no swap keeps every rule → don&apos;t use it</Say>
          <Ov>
            <g opacity={1 - ease(f, w(5, 'when', 0, 0, 1) + 4, 10)}>
              <HandMirror x={960} y={500} k={1.1} shine={ease(f, L(5) + 6, 26)} />
              <Seg a={[850, 640]} b={[1070, 390]} p={ease(f, w(5, 'not'), 10)} c={RED} w={18} />
            </g>
            <g opacity={ease(f, w(5, 'when', 0, 0, 1) + 14, 10)}><Pile x={620} y={630} p={f < L(6) ? 0 : ease(f, w(6, 'take one'), 20)} /></g>
          </Ov>
          <Say x={620} y={692} w={700} align="center" start={w(6, 'one')} out={w(6, 'use remainders') - 6} size={60} weight={900}>take 1<span style={{ opacity: ease(f, w(6, 'two'), 8) }}> or 2</span></Say>
          <Say x={1040} y={430} w={800} start={w(6, 'no halves')} size={64} weight={900} color={RED}>no halves to copy</Say>
          <Say x={1040} y={530} w={800} start={w(6, 'use remainders')} size={64} weight={900} color={DKG}>use remainders</Say>
          <Pill x={460} y={712} w={1000} t="Core Formula: Modular Arithmetic" color={BLU} size={52} o={ease(f, w(6, "that's"), 10)} />
        </div>
      )}
    </>
  );
};

// ================================================================= TIPS
const TC: P = [560, 480];
const TR = 335;
const CR = FIG.table.r * TR;
const pol = ([r, d]: number[]): P => [TC[0] + TR * r * Math.cos((d * Math.PI) / 180), TC[1] - TR * r * Math.sin((d * Math.PI) / 180)];
const opp = (p: P): P => [2 * TC[0] - p[0], 2 * TC[1] - p[1]];
const Coin: React.FC<{ p: P; c: string; t: number; o?: number }> = ({ p, c, t, o = 1 }) => {
  const e = ease(useCurrentFrame(), t, 10);
  return e <= 0 || o <= 0 ? null : <g transform={`translate(${p[0]} ${p[1]}) scale(${1.4 - 0.4 * e})`} opacity={e * o}><circle r={CR - 2} fill={c} stroke={C.ink} strokeWidth={4} /><circle r={CR - 14} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} /></g>;
};
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0, nth = 0) => wf(scene, i, s, skip, off, nth);
  const o1 = 1 - ease(f, L(1) - 6, 8);
  const o2 = span(f, L(1), L(3) - 6);
  const o3 = ease(f, L(3), 8);
  const run = ease(f, w(0, 'a shortest'), 26);
  const ball = ease(f, w(0, 'like'), 36);
  const [ha, la] = [w(0, 'hits'), w(0, 'leaves')];
  const [p1, p2] = FIG.table.coins.map(pol);
  const ex = 1 - ease(f, L(2) - 6, 8);
  const c2 = [w(2, 'then'), w(2, 'each coin'), w(2, 'on the exact') - 6, w(2, 'opposite') - 9];
  const share = w(3, 'ten blue');
  const bx = (i: number) => 320 + 320 * i;
  const X = 1180;
  return (
    <>
      {o1 > 0 && (
        <div style={{ opacity: o1 }}>
          <Ov>
            <Gym />
            <Wedge v={sU} a={gm([0, 7])} b={sR} r={70} c={PUR} o={0.55 * ease(f, ha, 8)} />
            <Wedge v={sU} a={sO} b={sV} r={70} c={PUR} o={0.55 * ease(f, la, 8)} />
            <Wedge v={sV} a={sO} b={sU} r={70} c={FRI} o={0.6 * ease(f, ha + 8, 8)} />
            <Wedge v={sV} a={gm([12, 0])} b={sF} r={70} c={FRI} o={0.6 * ease(f, la + 8, 8)} />
            {run > 0 && <path d={`M ${[sR, sU, sV, sF].map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke={YOU} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${run} 2`} />}
            <Ruby p={sR} /><Flag p={sF} />
            {ball > 0 && ball < 1 && <circle cx={along([sR, sU, sV, sF], ball)[0]} cy={along([sR, sU, sV, sF], ball)[1]} r={20} fill="#f97316" stroke={C.ink} strokeWidth={4} />}
          </Ov>
          <Say x={X} y={210} w={680} start={0} size={72} weight={900}>3 quick tips</Say>
          <Pill x={X} y={340} t="Tip 1" color={C.ink} size={52} o={ease(f, w(0, 'tip one'), 8)} />
          <Say x={X} y={450} w={680} start={w(0, 'the same')} size={60} weight={900} color={PUR}>same angle in and out</Say>
        </div>
      )}
      {o2 > 0 && (
        <div style={{ opacity: o2 }}>
          <Ov>
            <circle cx={TC[0]} cy={TC[1]} r={TR} fill="#e9cfa6" stroke="#8a5a2b" strokeWidth={10} />
            <g opacity={ex}>
              <Coin p={pol([0.55, 160])} c={FRI} t={w(1, 'placing')} /><Coin p={pol([0.55, 80])} c={YOU} t={w(1, 'equal')} />
              <g opacity={span(f, w(1, 'no overlaps'), w(1, 'last coin'))}><circle cx={pol([0.55, 95])[0] + 70} cy={pol([0.55, 95])[1] + 20} r={CR - 2} fill={FRI} fillOpacity={0.5} stroke={RED} strokeWidth={8} strokeDasharray="14 10" /></g>
            </g>
            <Coin p={TC} c={YOU} t={w(2, 'exact center')} />
            <Seg a={p1} b={opp(p1)} p={ease(f, c2[1] - 4, 10)} c={PUR} dash />
            <Seg a={p2} b={opp(p2)} p={ease(f, c2[3] - 2, 10)} c={PUR} dash />
            <Coin p={TC} c={YOU} t={w(2, 'exact center')} />
            <Coin p={p1} c={FRI} t={c2[0]} /><Coin p={opp(p1)} c={YOU} t={c2[1]} />
            <Coin p={p2} c={FRI} t={c2[2]} /><Coin p={opp(p2)} c={YOU} t={c2[3]} />
          </Ov>
          <Pill x={X - 100} y={200} t="Tip 2" color={C.ink} size={52} o={ease(f, L(1), 8)} />
          <Say x={X - 100} y={310} w={760} start={w(1, 'copying')} out={L(2) - 4} size={58} weight={900}>copying on a round table</Say>
          <Say x={X - 100} y={500} w={760} start={w(1, 'no overlaps')} out={L(2) - 4} size={60} weight={900} color={RED}>no overlaps</Say>
          <Say x={X - 100} y={590} w={760} start={w(1, 'last coin')} out={L(2) - 4} size={60} weight={900} color={DKG}>last coin wins</Say>
          <Say x={X - 100} y={330} w={760} start={w(2, 'exact center')} size={64} weight={900} color={DKG}>first: the center</Say>
          <Say x={X - 100} y={430} w={760} start={w(2, 'on the exact')} size={64} weight={900} color={PUR}>then: exact opposite</Say>
          <Pill x={X - 100} y={580} t="you" color={DKG} size={50} o={ease(f, w(2, 'exact center'), 8)} />
          <Pill x={X + 90} y={580} t="friend" color={DKO} size={50} o={ease(f, c2[0], 8)} />
        </div>
      )}
      {o3 > 0 && (
        <div style={{ opacity: o3 }}>
          <Pill x={110} y={150} t="Tip 3" color={C.ink} size={52} o={1} />
          <Say x={330} y={150} w={1500} start={w(3, 'chances')} size={64} weight={900}>equal chances: <span style={{ opacity: ease(f, w(3, 'total'), 8) }}>total first</span><span style={{ color: PUR, opacity: ease(f, w(3, 'then share'), 8) }}>, then share</span></Say>
          <Ov>
            {range(5).map((i) => <g key={i} opacity={ease(f, w(3, 'then share') + 3 * i, 8)}><rect x={bx(i) - 135} y={500} width={270} height={180} rx={24} fill={PUR_T} stroke={PUR} strokeWidth={6} /></g>)}
            {range(10).map((i) => {
              const p = ease(f, share + 2 * i, 18);
              const [a, b]: P[] = [[960 + (i - 4.5) * 125, 370], [bx(i % 5) + (i < 5 ? -58 : 58), 590]];
              const q = lerp(a, b, p);
              return <Card key={i} x={q[0]} y={q[1]} c="B" k={1 - 0.08 * p} o={ease(f, w(3, 'total') + 2 * i, 8)} />;
            })}
          </Ov>
          <Say x={960} y={725} w={1300} align="center" start={share} size={76} weight={900}>10 blue<span style={{ color: PUR, opacity: ease(f, w(3, 'five'), 8) }}> ÷ 5 gaps</span></Say>
        </div>
      )}
    </>
  );
};

// ================================================================= SUMMARY
const SIG = ['shortest path, touches a line', 'game with matching halves', 'random order'];
const STP = ['Find the mirror or swap', 'Check every rule', 'Use it'];
const gs = map(250, 716, 14);
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const tS = [w(0, 'a shortest'), w(0, 'a game'), w(0, 'a random')];
  const tT = [w(1, 'find'), w(1, 'check'), w(1, 'then use')];
  const mv = [w(2, 'straighten'), w(2, 'copy'), w(2, 'share')];
  const g = (p: number[]) => gs(p as P);
  const { R, F, U, V } = FIG.gym;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 124, width: 1800, height: 712, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '8px 50px' }}>
        <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Symmetry, <span style={{ color: PUR }}>Level 2</span></div>
        <div style={{ display: 'flex', gap: 30, marginTop: 14 }}>
          <div style={{ width: 860, ...fadeUp(f, w(0, 'signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: PUR, letterSpacing: 3 }}>SIGNALS</div>
            {SIG.map((x, i) => <div key={i} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.35, whiteSpace: 'nowrap', opacity: ease(f, tS[i], 10) }}><span style={{ color: PUR }}>● </span>{x}</div>)}
          </div>
          <div style={{ flex: 1, ...fadeUp(f, w(1, 'steps'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.muted, letterSpacing: 3 }}>STEPS</div>
            {STP.map((x, i) => <div key={i} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.35, whiteSpace: 'nowrap', opacity: ease(f, tT[i], 10) }}><span style={{ color: C.muted }}>{i + 1}. </span>{x}</div>)}
          </div>
        </div>
      </div>
      <Ov>
        <g opacity={ease(f, tS[0], 10)}>
          <Seg a={g([0, 8])} b={g([0, 0])} w={7} /><Seg a={g([0, 0])} b={g([14, 0])} w={7} />
          <Poly pts={[R, U, V, F].map(g)} c={YOU} w={7} />
          <circle cx={g(R)[0]} cy={g(R)[1]} r={9} fill={C.ink} /><circle cx={g(F)[0]} cy={g(F)[1]} r={9} fill={C.ink} />
        </g>
        <g opacity={ease(f, tS[1], 10)} transform="translate(960 640) scale(0.36) translate(-960 -500)"><Squares nums={0} moves={[{ s: [5, 6], who: 'you', t: mv[1] }]} quiet /></g>
        {range(4).map((i) => <Card key={i} x={1430 + 88 * i} y={644} k={0.72} c={'BRBR'[i]} up={ease(f, mv[2] + 4 * i, 10)} o={ease(f, tS[2] + 3 * i, 8)} />)}
      </Ov>
      {(['Straighten.', 'Copy.', 'Share.'] as const).map((t, i) => (
        <div key={t}>
          <Say x={[350, 960, 1562][i]} y={735} w={520} align="center" start={mv[i]} size={64} weight={900} color={PUR}>{t}</Say>
        </div>
      ))}
      <Chime at={mv[2] + 14} v={0.2} />
      <SignOff start={w(3, 'keep reflecting')} text="Hold up a mirror!" />
    </>
  );
};
