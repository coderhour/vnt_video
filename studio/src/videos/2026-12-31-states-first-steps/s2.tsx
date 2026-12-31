import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, Ans, BLU, Bead, Bug, Card, Chime, Choice, Chs, Disc, End, Eq, First, Fr, Hi, Lb, Lines, OK, OK_D, type P, POS3, PUR, RED, Svg, T, TICK, W_PYR, W_ZOE, Walk, beat, g, linesOf, mix, useOn, wordsOf } from './kit';

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const pos = g.zoe.pos;
  const tx1 = wf(3, 'x'), ty1 = wf(3, 'y');
  const up = wf(0, 'wins one'), dn = wf(0, 'loses one'), a4 = wf(4, 'goes up'), b4 = wf(4, "she's out"), a5 = wf(5, 'goes up'), b5 = wf(5, 'drops back');
  const swap = wf(7, 'two thirds'), slide = ease(f, wf(7, 'for x'), 16), n9 = wf(7, 'now y');
  const again = wf(1, 'or zero') - 16;
  const early = 1 - on(L[1] - 4);
  const o3 = 1 - on(L[8] - 6); // room for the last rows
  return (
    <>
      <Svg>
        <Lines m={g.zoe} o={on(4)} />
        <First m={g.zoe} s="1" p={[on(up, undefined, 14), on(dn, undefined, 14)]} ways={W_ZOE} col="#5b6478" o={early} ra={52} rb={58} fs={42} />
        <First m={g.zoe} s="1" p={[on(a4, undefined, 14), on(b4 - 4, undefined, 14)]} ways={W_ZOE} glow={[Math.max(beat(f, wf(4, 'two thirds')), beat(f, wf(9, 'two thirds'))), 0]} ra={52} rb={58} fs={42} />
        <First m={g.zoe} s="2" p={[on(a5, undefined, 14), on(b5, undefined, 18)]} ways={W_ZOE} glow={[beat(f, wf(6, 'two thirds')), beat(f, wf(6, 'one third'))]} ra={52} rb={58} fs={42} />
        {(['1', '2'] as const).map((s, i) => (
          <g key={s}>
            <circle cx={pos[s][0]} cy={pos[s][1]} r={26} fill="#c3c9d6" opacity={on(4)} />
            <Bead at={pos[s]} t={wf(2, i ? 'two tokens' : 'one token')} />
            <Bead at={pos[s]} l={i ? 'y' : 'x'} t={i ? ty1 : tx1} glow={i ? 0 : beat(f, wf(9, 'four sevenths'), 2)} />
          </g>
        ))}
        <circle cx={pos['3'][0]} cy={pos['3'][1]} r={26} fill="#c3c9d6" opacity={on(4)} /><circle cx={pos['0'][0]} cy={pos['0'][1]} r={26} fill="#c3c9d6" opacity={on(4)} />
        <End at={pos['3']} v={1} vo={on(wf(3, "it's one"))} col={OK} o={on(wf(1, 'three tokens'))} glow={beat(f, wf(2, 'three and'), 2)} />
        <End at={pos['0']} v={0} vo={on(wf(3, "it's zero"))} col={RED} o={on(wf(1, 'zero'))} glow={beat(f, wf(2, 'zero are'), 2)} />
        {/* tokens under each spot */}
        {(['1', '2', '3'] as const).map((s) => Array.from({ length: Number(s) }, (_, i) => <g key={s + i} transform={`translate(${pos[s][0] + (i - (Number(s) - 1) / 2) * 46} 478)`} opacity={on(wf(0, 'one token') + 6 * (Number(s) - 1) + 4)}><Disc s={0.72} /></g>))}
        <Walk pos={pos} ways={W_ZOE} d={16} to={again} s={1.2} from={wf(0, 'zoe')} legs={[[L[1] + 4, '1', '2'], [wf(1, 'has three') - 4, '2', '3']]}><Disc /></Walk>
        {/* a second game, then back to the question: a new token pops up at 1, none jumps or leaves an end */}
        <Walk pos={pos} ways={W_ZOE} d={16} from={again} to={wf(1, "what's")} s={1.2} legs={[[wf(1, 'or zero') - 4, '1', '0']]}><Disc s={pop(f, again)} /></Walk>
        <Walk pos={pos} from={wf(1, "what's")} to={wf(2, 'one token')} s={1.2} legs={[[1e9, '1', '2']]}><Disc s={pop(f, wf(1, "what's"))} /></Walk>
        <Walk pos={pos} ways={W_ZOE} hide d={20} s={0.7} legs={[[a4 + 6, '1', '2'], [b4, '1', '0'], [a5 + 6, '2', '3'], [b5 + 4, '2', '1']]}><Disc /></Walk>
      </Svg>
      {(['0', '1', '2', '3'] as const).map((s) => <T key={s} x={pos[s][0]} y={396} s={44} col="#5b6478" c o={on(wf(0, 'one token') + 6 * Number(s))}>{s === '1' ? '1 token' : s === '0' ? '0 tokens' : `${s} tokens`}</T>)}
      <T x={200} y={196} s={48} k="chip" col={RED} c o={on(wf(1, 'zero') + 4, L[4] - 6)}>stop</T>
      <T x={1160} y={196} s={48} k="chip" col={OK_D} c o={on(wf(1, 'three tokens') + 4, L[4] - 6)}>stop</T>
      <T x={1330} y={150} s={52} o={on(wf(0, 'zoe'))}>Zoe has 1 token.</T>
      <T x={1330} y={228} s={52} o={on(wf(1, 'until'))}><Hi at={wf(2, 'until')}>Until</Hi> she has 3 or 0:</T>
      <T x={1330} y={306} s={52} o={on(wf(1, "what's"))}>chance of <span style={{ color: OK_D }}>3</span> = {f < wf(9, 'four sevenths') ? <span style={{ color: RED }}>?</span> : <span style={{ color: OK_D }}><Fr n={4} d={7} /></span>}</T>
      <T x={1330} y={414} s={48} o={on(wf(2, 'the states'))} col={PUR}>2 states<span style={{ opacity: on(wf(2, 'the ends')), color: C.ink }}>, 2 ends</span></T>
      <T x={960} y={600} s={56} c o={on(tx1, L[4] - 6)}><span style={{ color: BLU }}>x</span> = chance of 3, from 1 token</T>
      <T x={960} y={690} s={56} c o={on(ty1, L[4] - 6)}><span style={{ color: AMB }}>y</span> = chance of 3, from 2 tokens</T>
      <Eq x={110} y={600} ps={[['x=', on(wf(4, 'x is'))], ['\\dfrac23\\,y', on(wf(4, 'two thirds')), Math.max(beat(f, swap, 1, 40), beat(f, wf(9, 'two thirds'), 1, 40))]]} />
      <Eq x={500} y={600} ps={[['y=', on(wf(6, 'y'))], ['\\dfrac23', on(wf(6, 'two thirds')), beat(f, wf(6, 'two thirds'), 1, 26)], ['+', on(wf(6, 'plus'))], ['\\dfrac13\\,x', on(wf(6, 'one third')), Math.max(beat(f, wf(6, 'one third'), 1, 26), beat(f, wf(7, 'swap'), 1, 60))]]} />
      {/* the 2/3 y slides from the x row into x's place */}
      <Eq x={960} y={600} ps={[['y=\\dfrac23+\\dfrac13\\cdot{}', on(wf(7, 'for x') - 8)], ['\\dfrac23\\,y', slide >= 1 ? 1 : 0, 1 - on(n9)]]} />
      {slide > 0 && slide < 1 && <Eq x={210 + (1245 - 210) * Math.min(1, slide * 1.4)} y={600 + 130 * Math.sin(Math.PI * slide)} ps={[['\\dfrac23\\,y', 1, 1]]} />}
      <Eq x={1435} y={600} ps={[['=\\dfrac23', on(n9)], ['+\\,\\dfrac29\\,y', on(wf(7, 'two ninths')), beat(f, wf(7, 'two ninths'), 1, 30)]]} />
      <T x={110} y={715} s={48} col={C.muted} o={on(L[4] + 4, wf(4, "she's out")) * o3}>no twins</T>
      <Eq x={110} y={755} ps={[['\\dfrac79\\,y', on(wf(8, 'seven ninths'))], ['=\\dfrac23', on(wf(8, 'is two'))], ['=\\dfrac69', on(wf(8, 'six ninths'))]]} />
      <Eq x={620} y={755} ps={[['y=\\dfrac67', on(wf(8, 'six sevenths')), beat(f, wf(8, 'six sevenths'), 1, 30)]]} />
      <Eq x={960} y={755} ps={[['x=\\dfrac23', on(wf(9, 'two thirds'))], ['{}\\cdot\\dfrac67', on(wf(9, 'of that'))]]} />
      <Ans x={1330} y={755} t={wf(9, 'four sevenths')} tex="x=\dfrac47" />
    </>
  );
};

const CH2: [string, string][] = [['1', '8'], ['2', '9'], ['2', '7'], ['3', '7'], ['1', '2']];

/** The pyramid; m = 0 in 3D, m = 1 flattened to the view from above. */
const Pyramid: React.FC<{ m?: number; ring?: number; top?: number; tags?: number; hot?: number; dots?: boolean }> = ({ m = 0, ring = 0, top = 0, tags = 1, hot = 0, dots = true }) => {
  const pos = Object.fromEntries(Object.keys(POS3).map((k) => [k, mix(POS3[k], g.pyr.pos[k], m)])) as Record<string, P>;
  const hidden = (a: string, b: string) => (a === 'D' || b === 'D') && m < 0.6;
  const tag: Record<string, P> = { A: [-70, 0], B: [70, 0], C: [70, 0], D: [-70, 0] };
  return (
    <>
      {m < 1 && <path d={`M ${pos.A} L ${pos.B} L ${pos.T} Z`} fill="#dfe6fb" opacity={0.7 * (1 - m)} />}
      {m < 1 && <path d={`M ${pos.B} L ${pos.C} L ${pos.T} Z`} fill="#c9d4f5" opacity={0.7 * (1 - m)} />}
      {[...linesOf(g.pyr), ['C', 'T'] as [string, string]].filter(([a, b], i, all) => all.findIndex(([p, q]) => (p === a && q === b) || (p === b && q === a)) === i).map(([a, b]) => (
        <line key={a + b} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} stroke={hot > 0 && (a === 'A' || b === 'A') ? BLU : m < 0.5 ? '#5b6478' : '#c3c9d6'} strokeWidth={7 + (a === 'A' || b === 'A' ? 5 * hot : 0)} strokeDasharray={hidden(a, b) ? '16 14' : undefined} strokeLinecap="round" />
      ))}
      {dots && Object.entries(pos).map(([k, p]) => <circle key={k} cx={p[0]} cy={p[1]} r={14} fill="#5b6478" />)}
      {ring > 0 && <circle cx={pos.C[0]} cy={pos.C[1]} r={30} fill="none" stroke={OK} strokeWidth={9} opacity={ring} />}
      {top > 0 && <circle cx={pos.T[0]} cy={pos.T[1]} r={30} fill="none" stroke={RED} strokeWidth={9} opacity={top} />}
      {ring > 0 && <Lb x={pos.C[0] + 52} y={pos.C[1]} s={44} col={OK_D} o={ring * (1 - m)} a="start">here?</Lb>}
      {top > 0 && <Lb x={pos.T[0] + 48} y={pos.T[1]} s={44} col={RED} o={top * (1 - m)} a="start">top</Lb>}
      {tags > 0 && m >= 1 && Object.keys(tag).map((k) => <Lb key={k} x={pos[k][0] + tag[k][0]} y={pos[k][1] + tag[k][1]} o={tags}>{k}</Lb>)}
    </>
  );
};
const Q2: React.FC<{ on?: [number, number, number]; children?: React.ReactNode }> = ({ on = [1, 1, 1] }) => (
  <Card x={90} y={118} w={1740} s={47}>
    A bug sits at a base corner of a square pyramid. <span style={{ opacity: on[0] }}>Each minute, it picks an edge at its corner at random and walks along it. </span>
    <span style={{ opacity: on[1] }}>What is the chance it reaches the opposite base corner </span><span style={{ opacity: on[2] }}>before the top?</span>
  </Card>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const e = wf(1, 'an edge'), wk = wf(1, 'walks');
  const lab: Record<string, P> = { B: [430, 735], D: [320, 712], T: [285, 560] };
  const lo = on(wf(1, 'at random'), wf(2, "what's"));
  return (
    <>
      <Q2 on={[on(wf(1, 'each minute')), on(wf(2, "what's")), on(wf(2, 'before'))]} />
      <Svg>
        <g opacity={on(4)}>
          <Pyramid ring={on(wf(2, 'opposite'))} top={on(wf(2, 'the top'))} hot={Math.max(on(e, wk), beat(f, wf(1, 'at random')))} />
          {lo > 0 && Object.entries(lab).map(([k, [x, y]]) => <g key={k} transform={`translate(${x} ${y})`} opacity={lo} fontWeight={900} fontSize={36} fill={BLU} textAnchor="middle" dominantBaseline="central"><rect x={-22} y={-38} width={44} height={78} rx={12} fill="#fff" fillOpacity={0.92} /><text y={-18}>1</text><line x1={-14} x2={14} stroke={BLU} strokeWidth={4} /><text y={22}>3</text></g>)}
          <circle cx={POS3.A[0]} cy={POS3.A[1]} r={56} fill="none" stroke={BLU} strokeWidth={8} opacity={beat(f, wf(0, 'base corner'), 2, 24)} />
          <Walk pos={POS3} from={wf(0, 'a bug')} legs={[[wk, 'A', 'B'], [wf(1, 'next corner') + 6, 'B', 'A']]} d={24}><Bug s={1.25 * pop(f, wf(0, 'a bug'))} /></Walk>
        </g>
      </Svg>
      <Chs x={960} y={450} w={600} items={CH2} o={on(wf(2, 'chance'))} s={54} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Q2 />
    <Svg><Pyramid ring={1} top={1} /><g transform={`translate(${POS3.A.join(' ')})`}><Bug s={1.25} /></g></Svg>
    <Chs x={960} y={450} w={480} items={CH2} s={54} />
    <Timer scene={scene} />
  </>
);
export const Timer: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 1630, top: 600, transform: 'scale(0.76)', transformOrigin: '0 0' }}><Countdown scene={scene} seconds={5} x={0} y={0} tick={TICK} /></div>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const pos = g.pyr.pos;
  const m = ease(f, wf(0, 'random moves'), 34);
  const tM = wf(1, 'mirror'), tY = wf(1, 'y'), tOne = wf(1, 'share one');
  const tA = [wf(2, 'two edges'), wf(2, 'two edges') + 8, wf(2, 'one edge')];
  const tB = [wf(3, 'one edge'), wf(3, 'one goes'), wf(3, 'one goes back')];
  const oA = 1 - 0.99 * on(L[3] - 6), tC = wf(6, 'answer') + 15;
  const two = beat(f, wf(2, 'two thirds'), 2), sw = wf(5, 'swap');
  const meet = 40 * ease(f, tOne, 12) * (1 - ease(f, tOne + 22, 12)); // the twins lean towards each other over the mirror
  const along = (p: P): P => mix(p, pos.T, meet / 325);
  return (
    <>
      <Svg>
        <Pyramid m={m} tags={on(wf(0, 'the far corner'))} dots={f < tM} />
        {m >= 1 && <line x1={150} y1={820} x2={770} y2={200} stroke={PUR} strokeWidth={6} strokeDasharray="18 14" opacity={on(tM, L[2] - 6)} />}
        <line x1={pos.B[0]} y1={pos.B[1]} x2={pos.D[0]} y2={pos.D[1]} stroke={AMB} strokeWidth={8} opacity={0.55 * on(tOne, L[2])} />
        <First m={g.pyr} s="A" p={tA.map((t) => on(t, undefined, 14))} ways={W_PYR} glow={[two, two, 0]} o={oA > 0.02 ? oA : 0} />
        <First m={g.pyr} s="B" p={tB.map((t) => on(t, undefined, 16))} ways={W_PYR} glow={[beat(f, wf(4, 'one third')), 0, beat(f, wf(4, 'one third of'))]} />
        <End at={pos.C} v={1} vo={on(wf(0, 'worth one'))} col={OK} o={on(wf(0, 'the far corner'))} glow={beat(f, wf(0, 'worth one'))} />
        <End at={pos.T} v={0} vo={on(wf(0, 'worth zero'))} col={RED} o={on(wf(0, 'the top'))} glow={beat(f, wf(0, 'worth zero'))} />
        <Bead at={pos.A} l="x" t={wf(1, 'a')} glow={beat(f, wf(6, 'two sevenths'), 2)} />
        <Bead at={along(pos.B)} t={wf(1, 'corners b')} col={f >= tM ? AMB : undefined} l={f >= tY ? 'y' : undefined} glow={beat(f, wf(1, 'twins'), 2)} />
        <Bead at={along(pos.D)} t={wf(1, 'and d')} col={f >= tM ? AMB : undefined} l={f >= tY ? 'y' : undefined} glow={beat(f, wf(1, 'twins'), 2)} />
        {f < wf(1, 'a') && <g transform={`translate(${mix(POS3.A, pos.A, m).join(' ')})`}><Bug s={1.25} /></g>}
        <Walk pos={pos} ways={W_PYR} hide d={20} s={1.1} legs={[[tA[2] + 4, 'A', 'T'], [tA[0] + 2, 'A', 'B'], [tA[0] + 26, 'A', 'D'], [tB[0] + 4, 'B', 'C'], [tB[1] + 4, 'B', 'T'], [tB[2] + 4, 'B', 'A']]}><Bug /></Walk>
      </Svg>
      <T x={1000} y={150} s={54} k="chip" col={C.primary} o={on(wf(0, 'random moves'), L[2] - 6)}>random moves</T>
      <T x={1000} y={250} s={54} k="chip" col={C.primary} o={on(wf(0, 'until'), L[2] - 6)}>until it hits an end</T>
      <T x={1000} y={380} s={56} o={on(wf(1, 'a'), L[2] - 6)}><span style={{ color: BLU }}>x</span> = chance from A</T>
      <T x={1000} y={470} s={56} o={on(tY, L[2] - 6)}><span style={{ color: AMB }}>y</span> = chance from B or D</T>
      <Eq x={1000} y={195} ps={[['x=', on(L[2] + 4)], ['\\dfrac13\\cdot0', on(wf(2, 'worth zero')), beat(f, wf(2, 'worth zero'), 1, 26)], ['+\\,\\dfrac23\\,y', on(wf(2, 'two thirds')), beat(f, wf(2, 'two thirds'), 1, 30)]]} />
      <Eq x={1000} y={325} ps={[['y=', on(wf(4, 'y'))], ['\\dfrac13', on(wf(4, 'one third')), beat(f, wf(4, 'one third'), 1, 26)], ['+\\,\\dfrac13\\,x', on(wf(4, 'one third of')), beat(f, wf(4, 'one third of'), 1, 30)]]} />
      <Eq x={1000} y={465} ps={[['x=\\dfrac23', on(sw)], ['\\left(\\dfrac13+\\dfrac13\\,x\\right)', on(wf(5, 'that in')), on(wf(5, 'that in'), wf(5, 'now x') + 20)]]} />
      <Eq x={1462} y={465} ps={[['=\\dfrac29', on(wf(5, 'two ninths'))], ['+\\,\\dfrac29\\,x', on(wf(5, 'two ninths of'))]]} />
      <Eq x={1000} y={605} ps={[['\\dfrac79\\,x', on(wf(6, 'seven ninths'))], ['=\\dfrac29', on(wf(6, 'is two'))]]} />
      <Ans x={1440} y={610} t={wf(6, 'two sevenths')} tex="x=\dfrac27" />
      <Chs x={960} y={715} items={CH2} o={on(L[6])} right={tC} ri={2} s={52} />
      <Chime at={tC} /><Confetti x={1400} y={760} start={tC} seed={5} />
    </>
  );
};

export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const pos = g.pyr.pos;
  const t = [wf(0, 'one eighth'), wf(1, 'two ninths'), wf(2, 'three sevenths'), wf(2, 'one half')];
  const rows: [number, React.ReactNode][] = [
    [0, <span key="a" style={{ opacity: on(wf(0, 'only one')) }}>one twin</span>],
    [1, <span key="b" style={{ opacity: on(wf(1, 'one trip')) }}>one trip, no second try</span>],
    [3, <span key="d" style={{ opacity: on(wf(2, 'the chance')) }}>the chance from B, not A</span>],
    [4, <span key="e" style={{ opacity: on(wf(2, 'two ends')) }}>2 ends ≠ 50–50</span>],
  ];
  const sB = wf(0, 'but two'), tS = wf(1, 'twin') - 2;
  const back = wf(1, 'come back');
  return (
    <>
      <Svg>
        <Lines m={g.pyr} /><line x1={pos.C[0]} y1={pos.C[1]} x2={pos.T[0]} y2={pos.T[1]} stroke="#c3c9d6" strokeWidth={7} />
        {/* one state at a time: first A's three arrows, then B's */}
        {f < tS && <First m={g.pyr} s="A" p={[1, f < L[1] ? on(sB, undefined, 14) : 1, 1]} ways={W_PYR} glow={[beat(f, wf(0, 'only one')), beat(f, sB + 12, 2), 0]} />}
        {f >= tS && <First m={g.pyr} s="B" p={[on(tS), on(tS), on(back, undefined, 18)]} ways={W_PYR} glow={[beat(f, tS + 6), 0, beat(f, back + 14, 2)]} />}
        <End at={pos.C} v={1} col={OK} glow={beat(f, wf(2, 'two ends'))} /><End at={pos.T} v={0} col={RED} glow={beat(f, wf(2, 'two ends'))} />
        <Bead at={pos.A} l="x" /><Bead at={pos.B} l="y" glow={beat(f, wf(2, 'y'), 3)} /><Bead at={pos.D} l="y" />
        {(['A', 'B', 'C', 'D'] as const).map((k) => <Lb key={k} x={pos[k][0] + (k === 'A' || k === 'D' ? -70 : 70)} y={pos[k][1]}>{k}</Lb>)}
        <Walk pos={pos} ways={W_PYR} hide d={18} s={1.1} legs={[[wf(0, 'only one'), 'A', 'B'], [sB + 12, 'A', 'D'], [wf(1, 'one trip'), 'A', 'B'], [tS + 8, 'B', 'C'], [back + 8, 'B', 'A']]}><Bug /></Walk>
      </Svg>
      {rows.map(([ci, why], i) => {
        const y = 125 + i * 180, p = on(t[i]);
        return (
          <div key={i}>
            <Card x={890} y={y} w={950} h={166} o={0.35 + 0.65 * p} />
            <div style={{ position: 'absolute', left: 912, top: y + 26 }}><Choice i={ci} n={CH2[ci][0]} d={CH2[ci][1]} s={50} state={p > 0.5 ? 'red' : undefined} /></div>
            <T x={1120} y={y + 50} s={50} col={RED} o={p}>{why}</T>
          </div>
        );
      })}
      <Eq x={1370} y={208} s={56} ps={[[f >= sB ? '\\cancel{x=\\dfrac13\\,y}' : 'x=\\dfrac13\\,y', on(wf(0, 'if x'))], ['\\;x=\\dfrac23\\,y', on(sB + 8)]]} />
    </>
  );
};
