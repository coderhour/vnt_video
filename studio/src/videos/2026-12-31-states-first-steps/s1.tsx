import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { AMB, Ans, BLU, Bead, Bug, Card, Chime, Disc, End, Eq, First, Flip, GREY, Go, Hi, Lb, Lines, Mk, OK, OK_D, type P, PUR, RED, Svg, T, W_COIN, Walk, beat, g, mapPos, mix, useOn, wordsOf } from './kit';

/** Player card of the coin game. */
const Player: React.FC<{ x: number; name: string; sub?: string; so?: number; col: string; o: number; hot?: number }> = ({ x, name, sub, so = 1, col, o, hot = 0 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - 180, top: 340, width: 360, height: 240, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `8px solid ${col}`, boxShadow: `0 0 0 ${14 * hot}px ${col}33`, opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, lineHeight: 1.2 }}>
      {name}
      {sub && <span style={{ fontSize: 48, color: PUR, opacity: so, height: so > 0 ? undefined : 0 }}>{sub}</span>}
    </div>
  );

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L2 = scene.lines[2].from, L3 = scene.lines[3].from;
  const o = 1 - ease(f, L2 - 6, 6);
  const t1 = wf(0, 'take'), t2 = wf(0, 'flipping'), t3 = wf(0, 'first head'), tY = wf(1, 'flip first');
  // the coin goes to you (tails), to your friend (tails), back to the middle (heads)
  const x = 960 - 260 * ease(f, t1 - 14, 12) + 520 * ease(f, t2 - 14, 12) - 260 * ease(f, t3 - 12, 12) - 260 * ease(f, tY - 6, 14);
  const turn = [t1, t2, t3].map((t) => ease(f, t, 16)).find((p) => p > 0 && p < 1) ?? 0;
  const face = f < t1 + 8 ? 'H' : f < t3 + 8 ? 'T' : 'H';
  const tT = wf(3, 'the strategy');
  const tree = 1 - ease(f, tT - 8, 8);
  const go = f - wf(3, 'game');
  return (
    <>
      <Player x={360} name="You" sub="flip first" so={on(tY)} col={PUR} o={o} hot={beat(f, t1, 1, 26) + on(tY)} />
      <Player x={1560} name="Friend" col={GREY} o={o} hot={beat(f, t2, 1, 26)} />
      <Svg><Flip x={x} y={460} r={120 + 30 * Math.max(0, 1 - Math.abs(x - 960) / 260)} face={face} turn={turn} o={o} /></Svg>
      <T x={960} y={635} s={60} k="solid" col={OK_D} c o={on(t3) * o}>first head wins</T>
      <T x={960} y={742} s={76} c o={on(wf(1, "what's")) * o}>Your chance = <span style={{ color: RED }}>?</span></T>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 350, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: on(L2, L3 - 6), transform: `scale(${0.9 + 0.1 * pop(f, L2)})` }}>
        <div style={{ fontSize: 100, fontWeight: 900 }}>Hi, I'm Vantee!</div>
        <BrandMark size={110} />
      </div>
      {/* tails, tails, tails … off the right edge */}
      <Svg>
        <g opacity={tree * on(L3)}>
          {range(8).map((i) => {
            const a: P = [200 + i * 240, 330], b: P = [a[0] + 240, 330], p = ease(go, i * 9, 9);
            return (
              <g key={i}>
                <Go a={a} b={[a[0], 560]} p={ease(go, i * 9 + 3, 9)} col={i % 2 ? '#5b6478' : OK_D} ra={64} rb={50} />
                <Lb x={a[0] + 34} y={450} s={44} col={i % 2 ? '#5b6478' : OK_D} o={ease(go, i * 9 + 8, 6)}>H</Lb>
                <Lb x={a[0]} y={590} s={38} col={i % 2 ? '#5b6478' : OK_D} o={ease(go, i * 9 + 8, 6)}>{i % 2 ? 'friend wins' : 'you win'}</Lb>
                <Go a={a} b={b} p={p} col="#5b6478" ra={64} rb={66} />
                <Flip x={a[0]} y={330} r={54} face="T" o={ease(go, i * 9 - 4, 6)} />
              </g>
            );
          })}
        </g>
      </Svg>
      <T x={960} y={680} s={64} c k="chip" col={PUR} o={on(wf(3, 'one short')) * tree}>one short equation</T>
      <T x={960} y={215} s={64} col={C.primary} c o={on(tT)}>Today's strategy</T>
      <T x={960} y={320} s={136} c o={on(wf(3, 'states'))}>States and first steps</T>
      <Svg>
        <Bead at={[660, 650]} l="x" r={64} t={wf(3, 'states')} />
        <Bead at={[960, 650]} l="y" r={64} t={wf(3, 'states') + 5} />
        <Bead at={[1260, 650]} l="z" r={64} t={wf(3, 'states') + 10} />
        <Go a={[660, 650]} b={[960, 650]} p={on(wf(3, 'first steps'), undefined, 12)} col={BLU} ra={76} rb={80} w={11} />
      </Svg>
      <Chime at={wf(3, 'states')} v={0.2} />
    </>
  );
};

const Num: React.FC<{ n: number; col: string }> = ({ n, col }) => (
  <span style={{ width: 76, height: 76, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, flex: 'none' }}>{n}</span>
);

export const Signals: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const y = (i: number) => 128 + i * 238;
  const head = [<span key="a">the word <span style={{ color: PUR }}>until</span></span>, 'random moves, a few situations', 'a chance to end, or an average'];
  const t = [wf(0, 'the word'), wf(1, 'random'), wf(2, 'chance')];
  const tri: Record<string, P> = { a: [1500, 540], b: [1700, 540], c: [1600, 420] };
  const back = wf(1, 'come back');
  const line = (o: number, c: React.ReactNode) => <span style={{ opacity: o }}>{c}</span>;
  return (
    <>
      {head.map((h, i) => (
        <Card key={i} y={y(i)} h={222} o={on(L[i])}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900 }}><Num n={i + 1} col={C.primary} /><span style={{ opacity: on(t[i]) }}>{h}</span></div>
          <div style={{ display: 'flex', gap: 60, marginTop: 24, paddingLeft: 98, fontSize: 50, whiteSpace: 'nowrap', color: '#565d6d' }}>
            {i === 0 && <>{line(on(wf(0, 'they play')), <>They take turns <Hi at={wf(0, 'until someone')}>until</Hi> one wins.</>)}{line(on(wf(0, 'a bug')), <>A bug walks <Hi at={wf(0, 'until it')}>until</Hi> it’s home.</>)}</>}
            {i === 1 && line(on(wf(1, 'moves')), <>Each minute it moves <Hi at={wf(1, 'moves') + 14}>at random</Hi> to a neighbor.</>)}
            {i === 2 && <>{line(on(wf(2, 'to end')), <><Hi at={wf(2, 'to end') + 8}>What is the chance</Hi> it ends at C?</>)}{line(on(wf(2, 'average')), <><Hi at={wf(2, 'average') + 6}>Average number</Hi> of steps?</>)}</>}
          </div>
        </Card>
      ))}
      <Svg>
        <g opacity={on(wf(1, 'just a few'))}>
          {[['a', 'b'], ['b', 'c'], ['c', 'a']].map(([p, q]) => <line key={p} x1={tri[p][0]} y1={tri[p][1]} x2={tri[q][0]} y2={tri[q][1]} stroke="#c3c9d6" strokeWidth={8} />)}
          {Object.values(tri).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={17} fill="#7b8496" />)}
          <circle cx={1500} cy={540} r={32} fill="none" stroke={PUR} strokeWidth={7} opacity={on(back + 14)} />
          <Walk pos={tri} s={0.85} legs={[[wf(1, 'situations') - 6, 'a', 'c'], [wf(1, 'situations') + 16, 'c', 'b'], [back, 'b', 'a']]}><Bug /></Walk>
        </g>
      </Svg>
    </>
  );
};

export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const t = [wf(0, 'step one'), wf(1, 'step two'), wf(2, 'step three'), wf(2, 'step four')];
  const text = ['List the states: a letter each', 'Merge twins', 'One step from each → an equation', 'Solve'];
  const show = [wf(0, 'list the'), wf(1, 'merge'), wf(2, 'from each'), wf(2, 'solve')];
  const y = (i: number) => 128 + i * 178;
  const tL = wf(0, 'give each'), m = ease(f, wf(1, 'can share'), 20), tY = wf(1, 'letter');
  const tS = wf(2, 'one step'), tE = wf(2, 'an equation');
  return (
    <>
      {text.map((s, i) => {
        const p = on(t[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: y(i), width: 1720, height: 160, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${p > 0.5 ? PUR : 'transparent'}`, opacity: 0.3 + 0.7 * p, padding: '0 40px', display: 'flex', alignItems: 'center', gap: 32, fontSize: 58, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
            <Num n={i + 1} col={p > 0.5 ? PUR : GREY} /><span style={{ opacity: on(show[i]) }}>{s}</span>
          </div>
        );
      })}
      <Svg>
        {['x', 'y', 'z'].map((l, i) => <g key={l}><Bead at={[1450 + i * 120, y(0) + 80]} t={wf(0, 'the states') + i * 6} /><Bead at={[1450 + i * 120, y(0) + 80]} l={l} t={tL + i * 8} /></g>)}
        {/* the merge: two twins become one bead */}
        {m < 1 && [0, 1].map((i) => <Bead key={i} at={mix([1450 + i * 240, y(1) + 80], [1570, y(1) + 80], m)} col={f >= wf(1, 'same future') ? AMB : undefined} t={wf(1, 'twins') + i * 6} />)}
        {m >= 1 && <Bead at={[1570, y(1) + 80]} col={AMB} l={f >= tY ? 'y' : undefined} t={wf(1, 'can share') + 19} />}
        <Bead at={[1330, y(2) + 80]} l="x" r={38} t={wf(2, 'each state')} />
        <Go a={[1330, y(2) + 80]} b={[1470, y(2) + 38]} p={on(tS, undefined, 12)} col={BLU} ra={46} rb={8} />
        <Go a={[1330, y(2) + 80]} b={[1470, y(2) + 122]} p={on(tS + 5, undefined, 12)} col={BLU} ra={46} rb={8} />
      </Svg>
      <Eq x={1540} y={y(2) + 80} s={62} ps={[['x=\\dots', on(tE)]]} />
      <Eq x={1540} y={y(3) + 80} s={62} ps={[['x=', on(wf(2, 'step four'))], ['\\checkmark', on(wf(2, 'solve'))]]} />
    </>
  );
};

/** The coin map: two states, two ends, every arrow with its chance. pp / pf = arrows from you / from the friend. */
const CoinMap: React.FC<{ pos?: Record<string, P>; pp: number[]; pf: number[]; gp?: number[]; gf?: number[]; letter?: number; friend?: number; ends?: [number, number]; glow?: number; r?: number; fs?: number }> = ({ pos = g.coin.pos, pp, pf, gp, gf, letter = 1, friend = 1, ends = [1, 1], glow = 0, r = 50, fs = 42 }) => (
  <>
    <First m={g.coin} s="you" p={pp} ways={W_COIN} pos={pos} col={PUR} glow={gp} ra={r + 8} rb={r + 14} fs={fs} />
    <First m={g.coin} s="friend" p={pf} ways={W_COIN} pos={pos} glow={gf} ra={r + 8} rb={r + 14} fs={fs} />
    <Bead at={pos.friend} r={r} o={friend} />
    <Bead at={pos.you} r={r} l={letter > 0.5 ? 'p' : undefined} col={PUR} glow={glow} />
    <End at={pos.W} v={1} col={OK} r={r} o={ends[0]} />
    <End at={pos.L} v={0} col={RED} r={r} o={ends[1]} />
  </>
);

export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const tH = wf(1, 'heads'), tT = wf(2, 'tails'), tFH = wf(2, "that's heads", 1), tTT = wf(3, 'tails again'), tSame = wf(3, 'the very same');
  const t4 = wf(4, 'two tails'), q = wf(5, 'one fourth');
  const gT = Math.max(beat(f, wf(4, 'one half'), 1, 22), beat(f, t4, 1, 22));
  const gT2 = Math.max(beat(f, wf(4, 'one half times', 3), 1, 22), beat(f, t4 + 12, 1, 22));
  const pos = g.coin.pos;
  const hist = (y: number, a: number, two: number, faces: ('H' | 'T')[], out: string, col: string, to: number) => (
    <>
      <Svg>{faces.map((c, i) => <Flip key={i} x={1130 + i * 150} y={y} r={56} face={c} turn={ease(f, i ? two : a, 14) % 1} o={on(i ? two : a, t4 - 6, 5)} />)}</Svg>
      <T x={1390} y={y - 36} s={56} col={col} o={on(to, t4 - 6)}>{out}</T>
    </>
  );
  return (
    <>
      <T x={330} y={205} s={48} col={PUR} c o={on(wf(0, "it's your"))}>your turn</T>
      <T x={330} y={748} s={48} col="#5b6478" c o={on(wf(2, 'your friend'))}>friend's turn</T>
      <T x={800} y={205} s={48} col={OK_D} c o={on(wf(1, 'you win'))}>you win</T>
      <T x={800} y={748} s={48} col={RED} c o={on(wf(2, 'you lose'))}>you lose</T>
      <Svg>
        <CoinMap pp={[on(tH, undefined, 16), on(tT, undefined, 16)]} pf={[on(tFH, undefined, 16), on(tTT, undefined, 20)]}
          gp={[beat(f, wf(5, 'one half'), 1, 24), Math.max(gT, beat(f, q, 1, 24))]} gf={[0, Math.max(gT2, beat(f, q, 1, 24))]}
          letter={on(wf(0, 'p'))} friend={on(wf(2, 'your friend'))} ends={[on(wf(1, 'you win')), on(wf(2, 'you lose') - 8)]} glow={Math.max(beat(f, wf(0, 'your chance'), 2), beat(f, tSame, 3))} />
        <Walk pos={pos} ways={W_COIN} hide d={22} s={0.9} legs={[[wf(1, 'and you'), 'you', 'W'], [wf(2, 'your friend'), 'you', 'friend'], [wf(2, 'you lose') - 14, 'friend', 'L'], [L[3] + 2, 'you', 'friend'], [wf(3, 'your turn'), 'friend', 'you'], [t4 + 2, 'you', 'friend'], [t4 + 26, 'friend', 'you']]}><circle r={20} fill={C.ink} stroke="#fff" strokeWidth={5} /></Walk>
      </Svg>
      <T x={490} y={468} s={48} k="chip" col={PUR} o={on(tSame)}>same state: p</T>
      <T x={1040} y={130} s={52} o={on(wf(0, 'p'))}><span style={{ color: PUR }}>p</span> = your chance on your turn</T>
      {hist(290, tH - 4, 0, ['H'], 'you win', OK_D, wf(1, 'you win'))}
      {hist(440, tT - 4, tFH - 2, ['T', 'H'], 'you lose', RED, wf(2, 'you lose'))}
      {hist(590, L[3] + 6, tTT - 2, ['T', 'T'], 'your turn again', PUR, wf(3, 'your turn'))}
      <T x={1040} y={255} s={48} col={C.muted} o={on(t4)}>two tails:</T>
      <Eq x={1300} y={287} ps={[['\\dfrac12', on(wf(4, 'one half'))], ['{}\\times\\dfrac12', on(wf(4, 'times'))], ['=\\dfrac14', on(wf(4, 'one fourth'))]]} />
      <Eq x={1040} y={435} s={62} ps={[['p=', on(wf(5, 'p'))], ['\\dfrac12', on(wf(5, 'one half')), beat(f, wf(5, 'one half'), 1, 30)], ['+\\,\\dfrac14\\,p', on(q), beat(f, q, 1, 30)]]} />
      <Eq x={1040} y={583} s={62} ps={[['p-\\dfrac14\\,p', on(wf(6, 'take')), beat(f, wf(6, 'take'), 1, 40)], ['=\\dfrac12', on(wf(6, 'both sides'))]]} />
      <Eq x={1040} y={735} s={62} ps={[['\\dfrac34\\,p', on(wf(6, 'three fourths'))], ['=\\dfrac12', on(wf(6, 'one half'))]]} />
      <Ans x={1480} y={735} t={wf(6, 'two thirds')} tex="p=\dfrac23" />
    </>
  );
};

const MINI = {
  zoe: mapPos(g.zoe.pos, ([x, y]) => [80 + (x - 200) * 0.43, 380 + (y - 330)]),
  pyr: mapPos(g.pyr.pos, ([x, y]) => [760 + (x - 230) * 0.78, 200 + (y - 280) * 0.78]),
  dots: mapPos(g.dots.pos, ([x, y]) => [1400 + (x - 190) * 0.75, 200 + (y - 250) * 0.75]),
};

export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const tB = wf(0, 'the branches');
  const o1 = 1 - on(L[2] - 6), o2 = on(L[2], L[3] - 6), o3 = on(L[3]);
  const mem = wf(1, 'no memory'), aft = wf(1, 'two tails');
  const lit = (i: number) => beat(f, tB + i * 14, 1, 26);
  const bars: [number, number][] = [[1 / 4, wf(2, 'one fourth')], [1 / 16, wf(2, 'one sixteenth')], [1 / 64, wf(2, 'shrinks')], [1 / 256, wf(2, 'shrinks') + 8]];
  const four = wf(3, 'four steps');
  const way: [string, string][] = [['00', '01'], ['01', '02'], ['02', '12'], ['12', '22']];
  const nev = wf(4, 'missing');
  return (
    <>
      <div style={{ opacity: o1 }}>
        <Svg>
          <CoinMap pp={[1, 1]} pf={[1, 1]} gp={[lit(0), lit(1)]} gf={[lit(2), lit(3)]} glow={beat(f, wf(1, 'your chances'), 3, 20)} />
          <Walk pos={g.coin.pos} ways={W_COIN} hide d={20} s={0.9} legs={[[aft - 6, 'you', 'friend'], [aft + 16, 'friend', 'you']]}><circle r={20} fill={C.ink} stroke="#fff" strokeWidth={5} /></Walk>
        </Svg>
        <T x={330} y={205} s={48} col={PUR} c>your turn</T><T x={330} y={748} s={48} col="#5b6478" c>friend's turn</T>
        <T x={800} y={205} s={48} col={OK_D} c>you win</T><T x={800} y={748} s={48} col={RED} c>you lose</T>
        <T x={1130} y={170} s={64} c={false} o={on(8, L[1] - 6)}>Why is it safe?</T>
        <Mk x={1130} y={350} ok o={on(wf(0, 'cover'), L[1] - 6)} /><Mk x={1130} y={480} ok o={on(wf(0, 'never'), L[1] - 6)} />
        <T x={1215} y={343} s={56} o={on(wf(0, 'cover'), L[1] - 6)}>cover everything</T>
        <T x={1215} y={473} s={56} o={on(wf(0, 'never'), L[1] - 6)}>never overlap</T>
        <Svg>
          <g opacity={on(L[1])}>
            <Flip x={1250} y={560} r={120} face="T" turn={ease(f, aft, 20) % 1} />
            <g opacity={on(wf(1, 'has'))}>
              <circle cx={1380} cy={430} r={14} fill="#fff" stroke={GREY} strokeWidth={5} /><circle cx={1420} cy={395} r={20} fill="#fff" stroke={GREY} strokeWidth={5} />
              <rect x={1400} y={210} width={400} height={160} rx={80} fill="#fff" stroke={GREY} strokeWidth={6} />
              <Lb x={1600} y={290} s={56} col={C.muted}>memory</Lb>
              <path d={`M 1440 350 L ${1440 + 320 * on(mem, undefined, 12)} ${350 - 120 * on(mem, undefined, 12)}`} stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={on(mem)} />
            </g>
          </g>
        </Svg>
        <T x={1420} y={480} s={54} o={on(aft)}>after T, T:</T>
        <T x={1420} y={560} s={54} col={PUR} o={on(wf(1, 'just what'))}>same chances<br />as at the start</T>
      </div>
      <div style={{ opacity: o2 }}>
        <T x={960} y={130} s={60} c>chance of still playing</T>
        <Svg>
          <line x1={330} x2={1590} y1={720} y2={720} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          {bars.map(([v, t], i) => { const h = 1400 * v * ease(f, t, 14); return <rect key={i} x={400 + i * 280} y={720 - h} width={150} height={h} fill={PUR} opacity={on(t)} />; })}
        </Svg>
        <Eq x={475} y={296} s={62} c ps={[['\\dfrac14', on(bars[0][1])]]} />
        <Eq x={755} y={556} s={62} c ps={[['\\dfrac1{16}', on(bars[1][1])]]} />
        <T x={475} y={740} s={52} c o={on(wf(2, 'two tails'))}>2 tails</T>
        <T x={755} y={740} s={52} c o={on(wf(2, 'four tails'))}>4 tails</T>
        <T x={1500} y={600} s={84} col={PUR} c o={on(wf(2, 'to zero'))}>→ 0</T>
      </div>
      <div style={{ opacity: o3 }}>
        <Svg>
          {(['zoe', 'pyr', 'dots'] as const).map((k) => {
            const pos = MINI[k];
            return (
              <g key={k}>
                <Lines m={g[k]} pos={pos} />
                {k === 'zoe' && <Go a={pos['1']} b={pos['0']} p={on(wf(3, 'an end'), undefined, 14)} col={OK_D} ra={26} rb={34} />}
                {k === 'pyr' && <Go a={pos.A} b={pos.T} p={on(wf(3, 'an end') + 8, undefined, 14)} col={OK_D} ra={26} rb={34} />}
                {k === 'dots' && way.map(([a, b], i) => <Go key={a} a={pos[a]} b={pos[b]} p={on(four - 26 + i * 12, undefined, 12)} col={OK_D} ra={26} rb={34} />)}
                {Object.keys(g[k].steps).map((s) => <circle key={s} cx={pos[s][0]} cy={pos[s][1]} r={19} fill="#7b8496" />)}
                {Object.entries(g[k].ends).map(([s, v]) => <End key={s} at={pos[s]} r={24} col={k === 'dots' || v === 1 ? OK : RED} glow={beat(f, wf(3, 'an end'), 2)} />)}
              </g>
            );
          })}
          <Walk pos={MINI.dots} s={0.9} d={11} legs={way.map(([a, b], i): [number, string, string] => [wf(3, 'so you') + i * 13, a, b])}><Bug /></Walk>
          <Walk pos={MINI.pyr} s={0.9} d={13} legs={[[wf(3, 'so you'), 'A', 'B'], [wf(3, 'so you') + 18, 'B', 'A'], [wf(3, 'chances'), 'A', 'T']]}><Bug /></Walk>
          <Walk pos={MINI.zoe} s={0.85} d={13} legs={[[wf(3, 'so you'), '1', '2'], [wf(3, 'so you') + 18, '2', '1'], [wf(3, 'chances'), '1', '0']]}><Disc /></Walk>
        </Svg>
        <T x={960} y={615} s={56} k="chip" col={OK_D} c o={on(four, L[4] - 6)}>an end: at most 4 steps away</T>
        <T x={960} y={585} s={56} c o={on(nev)}>never reaching an end: <span style={{ color: PUR, opacity: on(wf(4, 'chance zero')) }}>chance 0</span></T>
        <T x={960} y={660} s={56} c o={on(wf(4, 'averages'))}>averages stay finite <span style={{ color: OK_D, opacity: on(wf(4, 'finite')) }}>✓</span></T>
        <T x={960} y={746} s={52} k="solid" col={OK_D} c o={on(wf(4, 'safe'))}>safe to solve</T>
      </div>
    </>
  );
};
