import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { Badge, Board, CC, Card, DK, Die, Fork, GREY, LIVE, Lb, Mk, P, RED, Roll, Snd, type Sq, Stamp, Svg, T, TICK, TWIN, at, beat, useOn, wordsOf } from './kit';
import { kind } from './s1';
import { Box } from './s2';

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const oA = on(wf(0, 'trap one'), L[2] - 6), oB = on(L[2], L[4] - 6), oC = on(L[4], L[6] - 6), oD = on(L[6]);
  const head = (n: number, t: number, s: string) => <T x={135} y={130} s={56} k="solid" col={RED}>Trap {n}{f >= t && <span style={{ opacity: on(t) }}>: {s}</span>}</T>;
  const co = wf(0, 'corners'), si = wf(0, 'and sides', 1), wrong = wf(1, "that's wrong");
  const cut = ease(f, wf(2, 'cut'), 24), put = wf(2, 'put red');
  const near = [wf(3, 'next to'), wf(3, 'three squares')], far = [wf(3, 'on the'), wf(3, 'only two')];
  const ts = [put, near[1], far[0], far[1] - 6], sq: Sq[] = [[1, 0], [0, 1], [2, 1], [1, 2]];
  const k = at(f, ts);
  const eight = wf(4, 'eight of');
  const one = wf(5, 'all ones'), t236 = wf(5, 'two three');
  const roll4 = wf(6, 'roll'), c4 = wf(6, "that's");
  return (
    <>
      <T x={960} y={400} s={96} c col={RED} o={on(-9, wf(0, 'trap one') - 6)}>3 traps!</T>
      <div style={{ opacity: oA }}>
        {head(1, wf(0, 'false'), 'false twins')}
        <Svg>
          <Board x={620} y={535} q={165} red={f >= wf(1, 'from') ? [1, 0] : undefined} ro={on(wf(1, 'from'))} tp={(i) => on(wf(1, 'side') + i * 3)} fp={(i) => on(wf(1, 'three') + i * 5)}
            fill={(s) => (f >= co && kind(s) === 'corner' ? '#ffe7a8' : f >= si && kind(s) === 'side' ? '#ddd6ff' : undefined)} />
          <Lb x={1080} y={360} s={64} a="start" o={on(co)}>corners: <tspan fillOpacity={on(wf(0, 'four'))}>4</tspan></Lb><rect x={1010} y={332} width={50} height={50} rx={8} fill="#ffe7a8" stroke="#8f97a8" strokeWidth={4} opacity={on(co)} />
          <Lb x={1080} y={450} s={64} a="start" o={on(si)}>sides: <tspan fillOpacity={on(wf(0, 'four'))}>4</tspan></Lb><rect x={1010} y={422} width={50} height={50} rx={8} fill="#ddd6ff" stroke="#8f97a8" strokeWidth={4} opacity={on(si)} />
          <P x={1010} y={585} s={84} a="start" ps={[['8 × 5', on(wf(1, 'eight')), f >= wrong ? RED : C.ink], [' = 40', on(wf(1, 'forty')), f >= wrong ? RED : C.ink]]} /><Mk x={1500} y={583} s={1.4} o={on(wrong)} />
          <Lb x={1010} y={710} s={64} a="start" col={DK} o={on(wf(1, 'three'))}>from a side: 3,<tspan fillOpacity={on(wf(1, 'not five'))}> not 5</tspan></Lb>
        </Svg>
      </div>
      <div style={{ opacity: oB }}>
        {head(2, wf(2, 'a special'), 'a special rule breaks twins')}
        <Svg>
          <Board x={620} y={535} q={165} fill={(s) => (kind(s) === 'side' && f >= wf(2, 'twins') && f < put ? '#ddd6ff' : undefined)} cut={cut} red={k >= 0 ? sq[k] : undefined} tp={f >= L[3] ? (i) => on(near[0] + 14 + i * 3) : 0} fp={f >= L[3] ? (i) => on(wf(3, 'blue') + i * 4) : 0} />
          <path d="M 372 287 H 537 V 452 H 372 Z" fill="none" stroke={RED} strokeWidth={6} strokeDasharray="18 13" opacity={on(wf(2, 'cut') + 18)} />
          <CC x={1050} y={250} w={660} h={210} title="next to the cut" tO={on(near[0])} s={54} o={on(near[0])}><Lb x={330} y={140} s={76} col={DK} o={on(near[1])}>3 squares</Lb></CC>
          <CC x={1050} y={540} w={660} h={210} title="other two sides" tO={on(far[0])} s={54} o={on(far[0])}><Lb x={330} y={140} s={76} col={RED} o={on(far[1])}>2 squares</Lb></CC>
          <Lb x={1380} y={350} s={58} o={on(put, near[0] - 6)}>4 sides: still twins?</Lb>
          <g opacity={on(put + 10)}><Badge x={1380} y={500 - 60 * (1 - on(near[0]))} n={4} p={1} s={1.1} />{f >= far[1] && <path d="M1388 454 L1370 484 L1394 498 L1374 548" stroke={RED} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />}</g>
        </Svg>
      </div>
      <div style={{ opacity: oC }}>
        {head(3, wf(4, "aren't"), 'cases not equally likely')}
        <Svg>
          {FIG.wins.map((r, i) => {
            const x = 390 + (i % 4) * 380, y = 330 + Math.floor(i / 4) * 160, sp = i === 0 ? on(one) : i === 7 ? on(t236) : 0, dim = f >= one && !sp ? 0.35 : 1;
            return <g key={i} opacity={on(wf(4, 'equally') + i * 7) * dim}><rect x={x - 165} y={y - 62} width={330} height={124} rx={20} fill="#fff" stroke={sp ? C.violet : LIVE} strokeWidth={6 + 5 * sp} />{r.map((d, j) => <Die key={j} v={d} x={x + (j - 1) * 98} y={y} s={84} />)}</g>;
          })}
          <Lb x={960} y={625} s={66} o={on(eight, L[5] - 4)}>8 of the <tspan fillOpacity={on(wf(4, 'fifty'))}>56 groups</tspan></Lb>
          <g opacity={on(wf(5, 'the chance'))}><P x={960} y={625} s={66} ps={[['chance = ', 1], ['8/56', on(wf(5, 'eight')), RED]]} /><Mk x={1230} y={623} s={1.1} o={on(wf(5, 'fifty'))} /></g>
          <P x={390} y={755} s={56} ps={[['1, 1, 1: ', on(one), C.violet], ['1 roll', on(wf(5, 'one roll')), C.violet]]} />
          <P x={1520} y={755} s={56} ps={[['2, 3, 6: ', on(t236), C.violet], ['6 rolls', on(wf(5, 'six rolls')), C.violet]]} />
          <Lb x={960} y={755} s={66} col={DK} o={on(wf(5, 'count rolls'))}>Count rolls!</Lb>
        </Svg>
      </div>
      <div style={{ opacity: oD }}>
        <T x={135} y={130} s={56} k="solid" col={C.violet} o={on(L[6] + 4)}>When NOT to use it</T>
        <Svg>
          {range(4).map((i) => { const go = roll4 + i * 4, v = f < go + 26 ? 1 + ((Math.floor(f / 4) * 5 + i * 2) % 6) : [3, 6, 1, 4][i]; return <Die key={i} v={v} x={720 + i * 160} y={300} s={112} o={on(go)} hot={i === 1 ? beat(f, wf(6, 'a six') + 6, 2) : 0} ring={i === 1 && f >= wf(6, 'a six') && f < L[7] ? C.violet : undefined} />; })}
          <Lb x={960} y={418} s={60} o={on(wf(6, 'at least'))}>a 6 at least once</Lb>
          {range(4).map((i) => <CC key={i} x={150 + i * 310} y={475} w={280} h={140} o={on(c4 + i * 5) * (1 - 0.5 * on(L[7]))}><Lb x={140} y={73} s={54}>{i ? `${i + 1} sixes` : '1 six'}</Lb></CC>)}
          <g opacity={on(wf(7, 'no six'))}><rect x={1450} y={475} width={320} height={140} rx={22} fill="#fff" stroke={C.violet} strokeWidth={9 + 5 * beat(f, wf(7, 'just one'), 2)} /><Lb x={1610} y={548} s={60} col={C.violet}>no six</Lb></g>
          <P x={960} y={672} s={60} ps={[['at least one six = all − ', on(wf(7, 'subtract'))], ['no six', on(wf(7, 'subtract')), C.violet]]} />
        </Svg>
        <T x={960} y={730} s={52} c k="chip" col={C.primary} o={on(wf(7, 'complementary') - 4)}>Core Formula: Complementary Counting</T>
      </div>
      <Snd at={wrong} src={TICK} v={0.25} />
    </>
  );
};

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o0 = on(wf(0, "can't") - 4, L[1] - 6), o1 = on(L[1]);
  const few = wf(0, 'fewest'), num = wf(1, 'check'), first = wf(1, 'by the');
  const cols = ['4', '6', '7', '9', '8'];
  const ct = [wf(2, 'four'), wf(2, 'six'), wf(2, 'seven'), wf(2, 'nine'), wf(2, 'eight')], give = wf(2, 'two numbers'), g4 = wf(2, 'gives four', 1);
  return (
    <>
      <T x={960} y={400} s={96} c col={C.primary} o={on(-9, wf(0, "can't") - 8)}>2 quick tips</T>
      <Svg o={o0}>
        <Lb x={960} y={200} s={68} o={on(wf(0, 'find a'))}>No good split? <tspan fill={DK} fillOpacity={on(few - 6)}>Fewest options!</tspan></Lb>
        {range(4).map((i) => { const h = i === 0 ? beat(f, wf(0, 'look'), 1, 24) : i === 3 ? beat(f, few, 2) : 0; return <Box key={i} x={600 + i * 240} y={470} q={170} hot={h} lock={i === 3 && f >= few} />; })}
        <Lb x={600} y={620} s={62} col={C.muted} o={on(wf(0, 'look'))}>9 options</Lb><Lb x={1320} y={620} s={62} col={DK} o={on(few - 8)}>2 options</Lb>
        <Mk x={1320} y={720} ok s={1.3} o={on(few + 4)} />
      </Svg>
      <Svg o={o1}>
        <Lb x={960} y={158} s={60} o={on(L[1] + 4)}>Check with a different split</Lb>
        {[...FIG.numbers].map((n, i) => {
          const c = cols.indexOf(n[0]), r = FIG.numbers.filter((m) => m[0] === n[0]).indexOf(n), p = ease(f, first + i * 2, 18);
          const x0 = 435 + (i % 6) * 210, y0 = 340 + Math.floor(i / 6) * 130, x = 460 + c * 250, y = 318 + r * 86;
          return <g key={n} opacity={on(num + i * 2)} transform={`translate(${x0 + (x - x0) * p} ${y0 + (y - y0) * p})`}><rect x={-88} y={-39} width={176} height={78} rx={16} fill="#fff" stroke={f >= ct[c] ? LIVE : GREY} strokeWidth={5} /><text textAnchor="middle" dominantBaseline="central" y={3} fontSize={56} fontWeight={900} fill={C.ink}><tspan fill={p > 0.5 ? C.violet : C.ink}>{n[0]}</tspan>{n.slice(1)}</text></g>;
        })}
        {cols.map((d, c) => <g key={d}><Lb x={460 + c * 250} y={236} s={60} col={C.violet} o={on(first + 24)}>{`${d} …`}</Lb><Lb x={460 + c * 250} y={672} s={64} col={DK} o={on(c < 4 ? give + c * 3 : g4)}>{c < 4 ? '2' : '4'}</Lb></g>)}
        <P x={960} y={785} s={84} ps={[['8', on(wf(2, 'eight plus'))], [' + 4', on(wf(2, 'plus four'))], [' = 12', on(wf(2, 'twelve')), DK]]} />
        <Mk x={1235} y={783} ok s={1.3} o={on(wf(2, 'matches'))} />
      </Svg>
      <Snd at={wf(2, 'matches')} v={0.2} />
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const sig: [string, number][] = [['several rules at once', wf(0, 'several')], ['one thing controls the rest', wf(0, 'one thing')], ['nobody is special', wf(0, 'nobody')]];
  const stp: [string, number][] = [['Best split', wf(1, 'choose')], ['Cross out dead cases', wf(1, 'cross')], ['Twins: count one, multiply', wf(2, 'count one')], ['Split again, then add', wf(2, 'split again')]];
  const list = (x: number, head: string, col: string, items: [string, number][], num: boolean, t: number) => (
    <div style={{ position: 'absolute', left: x, top: 255, opacity: on(t) }}>
      <div style={{ fontSize: 50, fontWeight: 900, letterSpacing: 3, color: col }}>{head}</div>
      {items.map(([s, tt], i) => <div key={s} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.4, whiteSpace: 'nowrap', opacity: on(tt) }}><span style={{ color: col, fontWeight: 900 }}>{num ? `${i + 1}. ` : '● '}</span>{s}</div>)}
    </div>
  );
  const y = 665;
  return (
    <>
      <Card x={80} y={125} w={1760} h={712} o={on(-9)} />
      <T x={130} y={148} s={76} col={C.primary} o={on(-9)}>Casework, Level 2</T>
      {list(130, 'SIGNALS', C.primary, sig, false, wf(0, 'the signals'))}
      {list(985, 'STEPS', C.violet, stp, true, wf(1, 'the steps'))}
      <Svg>
        <g opacity={on(wf(1, 'split'))}><rect x={200} y={y - 75} width={90} height={48} rx={10} fill="#fff" stroke={C.violet} strokeWidth={6} /><Fork x={245} y={y - 27} to={[[195, y + 8], [295, y + 8]]} p={ease(f, wf(1, 'split'), 12)} />{[195, 295].map((x) => <rect key={x} x={x - 38} y={y + 8} width={76} height={56} rx={10} fill="#dcf7ec" stroke={LIVE} strokeWidth={5} />)}</g>
        <g opacity={on(wf(1, 'cross'))}><rect x={420} y={y - 60} width={150} height={120} rx={16} fill="#eceef2" stroke={GREY} strokeWidth={6} /><Stamp x={495} y={y} s={0.72} p={on(wf(1, 'dead'))} /></g>
        <g opacity={on(wf(2, 'count one'))}>{[2, 1, 0].map((k) => <rect key={k} x={690 + k * 11} y={y - 55 - k * 11} width={130} height={110} rx={16} fill="#fff" stroke={TWIN} strokeWidth={6} />)}<Badge x={830} y={y - 45} n={4} p={on(wf(2, 'multiply'))} /></g>
      </Svg>
      <T x={130} y={748} s={58} o={on(L[3])}>Split smart, <span style={{ color: DK, opacity: on(wf(3, 'and count')) }}>and count twins once!</span></T>
      <SignOff start={wf(3, 'keep hunting')} text="Keep hunting for twins!" />
    </>
  );
};
