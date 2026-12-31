import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { Badge, Board, CC, Card, Ctr, DK, Die, Fork, GREY, Hi, LIVE, Lb, Mk, P, RED, Roll, Snd, type Sq, Stamp, Svg, T, TICK, TWIN, Tok, at, beat, face, same, touch, tw, useOn, wordsOf } from './kit';

export const CORNERS = FIG.corners as Sq[];
export const SIDES = FIG.sides as Sq[];
export const kind = (s: Sq) => ['center', 'side', 'corner'][Math.abs(s[0] - 1) + Math.abs(s[1] - 1)];
const TINT: Record<string, string> = { center: '#d9dce4', corner: '#ffe7a8', side: '#ddd6ff' };

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const [, L1, L2, L3, L4] = scene.lines.map((l) => l.from);
  const roll = f > 3 && f < 28; // tumble once, land on 2, 3, 6 again
  const prod = wf(0, 'product');
  const big = 1 - on(L1 - 5, undefined, 5);
  const fall = wf(1, 'only two'), cards = on(fall + 6, L2 - 5);
  const tree = wf(3, 'split'), kids = wf(3, 'small cases');
  const chips: [string, number][] = [['best split', wf(4, 'pick')], ['split again', wf(4, 'split again')], ['count twins once', wf(4, 'count twins')]];
  return (
    <>
      <Svg o={big}>
        {[2, 3, 6].map((v, i) => <Die key={i} v={roll ? face(f, i) : v} x={660 + i * 300} y={430} s={180} c={(['r', 'w', 'b'] as const)[i]} rot={roll ? Math.sin(f * 0.7 + i * 2) * 16 : 0} hot={beat(f, wf(0, 'one number'), 1, 20) * (i === 2 ? 1 : 0) + beat(f, wf(0, 'other two'), 1, 20) * (i < 2 ? 0.7 : 0)} />)}
        <Lb x={960} y={220} s={92} col={C.violet} o={on(wf(0, 'how often'))}>How often?</Lb>
        <P x={960} y={665} s={110} ps={[['6 = ', on(prod - 4)], ['2 × 3', on(prod)]]} />
      </Svg>
      {f >= L1 - 2 && f < L2 && (
        <Svg>
          {f < fall + 30 && range(216).map((i) => {
            const col = i % 18, r = Math.floor(i / 18), p = ease(f, fall + (i % 7), 16), side = i % 2;
            const x = 130 + col * 98, y = 250 + r * 50;
            const v = [1 + Math.floor(i / 36), 1 + (Math.floor(i / 6) % 6), 1 + (i % 6)];
            return <Roll key={i} v={v} x={x + ((side ? 1310 : 610) - x) * p} y={y + (500 - y) * p} s={27} step={29} o={on(L1 + col * 0.6 + r * 0.6, undefined, 4) * (1 - p)} />;
          })}
          <Lb x={960} y={170} s={84} o={on(L1)}>216 rolls</Lb>
          {[360, 1060].map((x) => <CC key={x} x={x} y={360} w={500} h={300} o={cards}><Lb x={250} y={155} s={130} col={C.muted}>?</Lb></CC>)}
          <Lb x={960} y={750} s={84} col={DK} o={on(wf(1, 'two cases'), L2 - 5)}>Only 2 cases!</Lb>
        </Svg>
      )}
      <Snd at={fall + 10} src={TICK} v={0.25} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 350, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: on(L2, L3 - 6), transform: `scale(${0.9 + 0.1 * pop(f, L2)})` }}>
        <div style={{ fontSize: 100, fontWeight: 900 }}>Hi, I'm Vantee!</div>
        <BrandMark size={110} />
      </div>
      <T x={960} y={135} s={60} col={C.primary} c o={on(L3 + 4)}>Today's strategy</T>
      <T x={960} y={210} s={116} c o={on(wf(3, 'casework level'))}>Casework, Level 2</T>
      <Svg o={on(L3, L4 - 6)}>
        <rect x={810} y={420} width={300} height={100} rx={22} fill="#fff" stroke={C.violet} strokeWidth={7} opacity={on(wf(3, 'casework means'))} /><Lb x={960} y={473} s={60} o={on(wf(3, 'casework means'))}>count</Lb>
        <Fork x={960} y={523} to={[[500, 640], [960, 640], [1420, 640]]} p={ease(f, tree, 16)} />
        {[500, 960, 1420].map((x, i) => <CC key={x} x={x - 140} y={640} w={280} h={120} o={on(kids + i * 5)}><Lb x={140} y={63} s={60}>case</Lb></CC>)}
        {[730, 1190].map((x) => <Lb key={x} x={x} y={702} s={84} col={DK} o={on(wf(3, 'add'))}>+</Lb>)}
      </Svg>
      <Svg o={on(L4)}>
        {chips.map(([s, t], i) => {
          const x = 100 + i * 590, p = on(t), b = t + 16;
          return (
            <g key={s} opacity={p} transform={`translate(0 ${20 * (1 - p)})`}>
              <rect x={x} y={420} width={540} height={390} rx={28} fill="#fff" stroke={i === 2 ? TWIN : LIVE} strokeWidth={7} /><Lb x={x + 270} y={480} s={58}>{s}</Lb>
              {i === 0 && <><Fork x={x + 270} y={530} to={range(4).map((k) => [x + 90 + k * 120, 610])} p={ease(f, b, 12)} />{range(4).map((k) => { const d = k > 1 ? on(wf(4, 'kills') + (k - 2) * 8) : 0; return <g key={k} opacity={on(b + 8) * (1 - 0.35 * d)}><rect x={x + 42 + k * 120} y={610} width={96} height={130} rx={14} fill={d > 0.5 ? '#eceef2' : '#fff'} stroke={d > 0.5 ? GREY : LIVE} strokeWidth={6} />{d > 0 && <Mk x={x + 90 + k * 120} y={675} o={d} />}</g>; })}</>}
              {i === 1 && <><rect x={x + 90} y={540} width={360} height={230} rx={20} fill="#fff" stroke={LIVE} strokeWidth={6} opacity={on(b)} /><Fork x={x + 270} y={560} to={[[x + 185, 640], [x + 355, 640]]} p={ease(f, wf(4, 'inside'), 12)} />{[0, 1].map((k) => <rect key={k} x={x + 125 + k * 170} y={640} width={120} height={100} rx={14} fill="#dcf7ec" stroke={LIVE} strokeWidth={6} opacity={on(wf(4, 'inside') + 8 + k * 5)} />)}</>}
              {i === 2 && (() => { const j = ease(f, wf(4, 'once') - 4, 14); return <>{range(4).map((k) => <rect key={k} x={x + 60 + k * 110 + (212 - 60 - k * 110 + (3 - k) * 11 - 16) * j} y={620 - (3 - k) * 11 * j} width={96} height={130} rx={14} fill="#fff" stroke={TWIN} strokeWidth={6} />)}<Badge x={x + 340} y={625} n={4} p={on(wf(4, 'once') + 8)} /></>; })()}
            </g>
          );
        })}
      </Svg>
    </>
  );
};

const Head: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900 }}>
    <span style={{ width: 72, height: 72, borderRadius: '50%', background: C.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50 }}>{n}</span>{children}
  </div>
);

export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const y = (i: number) => 125 + i * 240;
  const L = scene.lines.map((l) => l.from);
  const snip = { display: 'flex', gap: 60, marginTop: 30, paddingLeft: 94, fontSize: 54 } as const;
  const S: React.FC<{ t: number; a?: string; h: string; b?: string }> = ({ t, a, h, b }) => <span style={{ opacity: on(t - 6) }}>{a} <Hi at={t}>{h}</Hi>{b}</span>;
  const ch = wf(1, 'change it');
  const v = f < ch ? 1 : 1 + Math.min(5, Math.floor((f - ch) / 9));
  const bar = FIG.minRolls[v - 1] * 5; // rolls with this smallest number, 5 px each
  return (
    <>
      <Card y={y(0)} h={224} o={on(-9)}>
        <Head n={1}><span style={{ opacity: on(wf(0, 'several')) }}>several rules at once</span></Head>
        <div style={snip}><S t={wf(0, 'multiple')} a="…" h="multiple of 5" b="," /><S t={wf(0, 'all digits')} h="all digits different" b="," /><S t={wf(0, 'with a given')} h="digits add to …" /></div>
      </Card>
      <Card y={y(1)} h={224} o={on(L[1])}>
        <Head n={2}><span style={{ opacity: on(wf(1, 'one thing')) }}>one thing controls the rest</span></Head>
        <div style={snip}><S t={wf(1, 'smallest')} a="the" h="smallest" b=" die" /></div>
      </Card>
      <Card y={y(2)} h={224} o={on(L[2])}>
        <Head n={3}><span style={{ opacity: on(wf(2, 'nobody')) }}>nobody is special</span></Head>
        <div style={snip}><S t={wf(2, 'every kid')} h="each" b=" friend goes …" /><S t={wf(2, 'every corner')} h="every" b=" corner" /></div>
      </Card>
      <Svg>
        <g opacity={on(wf(1, 'smallest'))}><Die v={v} x={1060} y={475} s={130} /></g>
        <g opacity={on(wf(1, 'smallest') + 10)}><Lb x={1180} y={425} s={48} a="start">how many rolls?</Lb><rect x={1180} y={462} width={bar} height={70} rx={12} fill={C.violet} /></g>
        {['N', 'O', 'R', 'T'].map((n, i) => <Tok key={n} n={n} grey={1} x={1190 + i * 96} y={717} r={40} o={on(wf(2, 'every kid') + i * 4)} hot={beat(f, wf(2, 'same'), 2, 14)} />)}
        <Board x={1690} y={717} q={58} o={on(wf(2, 'every corner'))} fill={(s) => (kind(s) === 'corner' ? (beat(f, wf(2, 'follows'), 5, 24) > 0.3 || f >= wf(2, 'expect') ? '#ffd76a' : '#ffe7a8') : undefined)} />
        <Lb x={1334} y={640} s={50} col={DK} o={on(wf(2, 'expect'))}>equal cases!</Lb>
      </Svg>
    </>
  );
};

export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const t = [wf(0, 'step one'), wf(1, 'step two'), wf(2, 'step three'), wf(3, 'step four')];
  const text = [['Best split: fewest live cases', wf(0, 'choose')], ['Cross out dead cases', wf(1, 'cross')], ['Twins: count one, multiply', wf(2, 'find')], ['Count still changes? Split again', wf(3, 'does')]] as [string, number][];
  const row = (i: number) => 209 + i * 178;
  const box = (x: number, y: number, o: number, col = LIVE, bg = '#fff') => <rect x={x - 45} y={y - 45} width={90} height={90} rx={16} fill={bg} stroke={col} strokeWidth={6} opacity={o} />;
  const few = wf(0, 'fewest'), dead = wf(1, 'dead'), brk = wf(1, 'must break');
  const tw1 = wf(2, 'twins'), one = ease(f, wf(2, 'count one'), 14), sp = wf(3, 'split that'), add = wf(3, 'then add');
  return (
    <>
      {text.map(([s, ts], i) => {
        const p = on(t[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: 130 + i * 178, width: 1720, height: 160, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${p > 0.5 ? LIVE : 'transparent'}`, opacity: 0.3 + 0.7 * p, padding: '0 40px', display: 'flex', alignItems: 'center', gap: 32, fontSize: 56, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
            <span style={{ width: 92, height: 92, borderRadius: '50%', background: p > 0.5 ? LIVE : GREY, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{i + 1}</span>
            <span style={{ opacity: on(ts) }}>{s}</span>
          </div>
        );
      })}
      <Svg>
        {/* 1: two splits, many live cases against two */}
        {range(5).map((k) => <rect key={k} x={1200 + k * 56} y={row(0) - 28} width={44} height={60} rx={9} fill="#fff" stroke={f >= few ? GREY : LIVE} strokeWidth={5} opacity={on(wf(0, 'ask') + k * 3) * (f >= few ? 0.5 : 1)} />)}
        <Lb x={1522} y={row(0)} s={48} col={C.muted} o={on(few - 6)}>or</Lb>
        {range(2).map((k) => <rect key={k} x={1580 + k * 56} y={row(0) - 28} width={44} height={60} rx={9} fill="#dcf7ec" stroke={LIVE} strokeWidth={5} opacity={on(few - 4 + k * 3)} />)}
        <Mk x={1745} y={row(0)} ok o={on(wf(0, 'alive'))} />
        {/* 2 */}
        {range(3).map((k) => <g key={k}>{box(1330 + k * 170, row(1), on(wf(1, 'cross')) * (k === 1 ? 1 - 0.45 * on(dead) : 1), k === 1 && f >= dead ? GREY : LIVE, k === 1 && f >= dead ? '#eceef2' : '#fff')}</g>)}
        <Stamp x={1500} y={row(1)} s={0.66 + 0.15 * beat(f, brk, 2)} p={on(dead)} />
        {/* 3 */}
        {range(4).map((k) => <g key={k}>{box(1270 + k * 130 + (1450 + (3 - k) * 11 - 1270 - k * 130) * one, row(2) + 6 - (3 - k) * 9 * one, on(tw1 + k * 4), TWIN)}</g>)}
        <Badge x={1580} y={row(2)} n={4} p={on(wf(2, 'multiply'))} />
        {/* 4 */}
        <rect x={1340} y={row(3) - 66} width={250} height={132} rx={18} fill="#fff" stroke={LIVE} strokeWidth={6} opacity={on(wf(3, 'inside'))} />
        <Fork x={1465} y={row(3) - 56} to={[[1405, row(3) - 14], [1525, row(3) - 14]]} p={ease(f, sp, 12)} />
        {[1405, 1525].map((x) => <rect key={x} x={x - 38} y={row(3) - 14} width={76} height={62} rx={11} fill="#dcf7ec" stroke={LIVE} strokeWidth={5} opacity={on(sp + 6)} />)}
        <Lb x={1465} y={row(3) + 18} s={48} col={DK} o={on(add)}>+</Lb><Lb x={1700} y={row(3)} s={56} col={DK} o={on(add)}>add</Lb>
      </Svg>
    </>
  );
};

const BX = 620, BY = 540, Q = 170;
const px = (s: Sq): [number, number] => [BX + (s[0] - 1) * Q, BY + (s[1] - 1) * Q];
const CY = [135, 350, 565];

export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o0 = on(-9, L[1] - 6), o1 = on(L[1], L[2] - 6), dead = wf(3, 'dead');
  const slide = ease(f, wf(1, 'corner'), 12);
  const nine = wf(2, 'nine squares'), three = wf(2, 'only three');
  const kt: Record<string, number> = { center: wf(2, 'center'), corner: wf(2, 'corner'), side: wf(2, 'side') };
  // where red stands: center, then round the corners, then round the sides
  const hop = (i: number, t: number, sq: Sq[]) => (f < t ? sq[0] : sq[Math.floor((f - t) / 13) % 4]);
  const c0 = wf(4, 'four corner'), s0 = wf(5, 'four side'), ce = wf(4, 'five is'), se = wf(5, 'three is');
  const red: Sq | undefined = f < wf(3, 'red') ? undefined : f < wf(4, 'corner') ? [1, 1] : f < L[5] ? (f < ce ? hop(4, c0, CORNERS) : CORNERS[0]) : f < se ? hop(5, s0, SIDES) : SIDES[0];
  const tp = (k: number) => (f < L[4] ? on(wf(3, 'every other') + k * 3, L[4] - 4, 5) : f < L[5] ? on(wf(4, 'three squares') + k * 6, undefined, 5) : on(wf(5, 'five squares') + k * 5, undefined, 5));
  const fp = (k: number) => (f < L[4] ? 0 : f < L[5] ? on(wf(4, 'blue') + k * 4, undefined, 5) : on(wf(5, 'blue') + k * 5, undefined, 5));
  const no = wf(3, 'nowhere'), sum = [wf(6, 'twenty'), wf(6, 'twelve'), wf(6, 'thirty')];
  const [bx, by] = tw(f, [[0, 960, 455], [no, 790, 540], [no + 14, 960, 455], [no + 24, 620, 370], [no + 36, 960, 455]], 10);
  const X = 1060, W = 720, H = 195;
  const card = on(three + 4);
  return (
    <>
      <Svg>
        <Board x={BX} y={BY} q={Q} red={red} tp={tp} fp={fp} label={(s) => `${s[1] * 3 + s[0] + 1}`} lo={0}
          fill={(s) => { const k = kind(s); return f >= kt[k] && f < L[3] ? TINT[k] : f >= L[6] && k !== 'center' ? TINT[k] : undefined; }} />
        {range(9).map((i) => { const [x, y] = px([i % 3, Math.floor(i / 3)]); return <Lb key={i} x={x} y={y + 3} s={70} col={C.muted} o={on(nine + i * 4, three)}>{i + 1}</Lb>; })}
        {/* line 0: any two different squares */}
        {(() => { const a = px([0, 1]), b = px([2, 0]); return <><Ctr x={a[0]} y={a[1] - 200 * (1 - ease(f, wf(0, 'red'), 10))} l="R" o={on(wf(0, 'red')) * o0} /><Ctr x={b[0]} y={b[1] - 200 * (1 - ease(f, wf(0, 'blue'), 10))} l="B" o={on(wf(0, 'blue')) * o0} /></>; })()}
        {/* line 1: side by side, then corner to corner */}
        <g opacity={o1}>
          <Ctr x={450} y={370} l="R" /><Ctr x={620} y={370 + 170 * slide} l="B" />
          <Mk x={535} y={370 + 85 * slide} s={1.15} o={on(wf(1, 'touch'))} />
        </g>
        <Ctr x={bx} y={by} l="B" o={on(wf(3, 'blue'), L[4] - 4)} />
      </Svg>
      <T x={1420} y={250} s={64} c o={on(wf(0, 'red'), three - 2)}><span style={{ color: RED }}>one red</span>, <span style={{ opacity: on(wf(0, 'blue')), color: '#3b82f6' }}>one blue</span></T>
      <T x={1420} y={345} s={64} c o={on(wf(0, 'different'), three - 2)}>different squares</T>
      <T x={1420} y={443} s={56} c o={on(wf(1, "can't"), three - 2)}>can't touch, <span style={{ opacity: on(wf(1, 'corner')) }}>not even at corners</span></T>
      <T x={1420} y={575} s={84} c col={C.violet} o={on(wf(1, 'how many'), three - 2)}>How many ways?</T>
      <Svg o={card}>
        <CC x={X} y={CY[0]} w={W} h={H} s={60} title="center" tO={on(kt.center)} dead={on(dead)} st={[380, 105, 1.1]}><Lb x={W - 40} y={H - 55} s={72} a="end" o={on(dead)}>0</Lb></CC>
        <CC x={X} y={CY[1]} w={W} h={H} s={60} title="corner" tO={on(kt.corner)} n={4} tp={on(wf(4, 'twins'))} hot={f >= L[4] && f < L[5] ? 0.6 : 0}>
          <P x={W - 40} y={H - 55} s={72} a="end" ps={[['4 × ', on(wf(4, 'four times'))], ['5 ', on(wf(4, 'five four'))], ['= 20', on(wf(4, 'twenty')), DK]]} />
        </CC>
        <CC x={X} y={CY[2]} w={W} h={H} s={60} title="side" tO={on(kt.side)} n={4} tp={on(wf(5, 'twins'))} hot={f >= L[5] && f < L[6] ? 0.6 : 0}>
          <P x={W - 40} y={H - 55} s={72} a="end" ps={[['4 × ', on(wf(5, 'four times'))], ['3 ', on(wf(5, 'three four'))], ['= 12', on(wf(5, 'twelve')), DK]]} />
        </CC>
        <P x={X + W / 2} y={828} s={80} ps={[['20', on(sum[0])], [' + 12', on(sum[1])], [' = 32', on(sum[2]), DK]]} />
      </Svg>
      <Snd at={dead} src={TICK} v={0.25} /><Snd at={sum[2] + 6} />
    </>
  );
};

export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o0 = on(-9, L[1] - 6), o1 = on(L[1], L[2] - 6), o2 = on(L[2]);
  const ways: [Sq, Sq][] = [[[0, 0], [2, 1]], [[1, 0], [0, 2]], [[2, 2], [0, 1]]];
  const wt = [wf(0, 'red'), wf(0, 'so every'), wf(0, 'one case')];
  const w = at(f, wt), k = w < 0 ? '' : kind(ways[w][0]);
  const rot = 90 * ease(f, wf(1, 'one corner', 1), 24); // red is still on "this corner" when it is named
  const q = 150, A = [480, 510], B = [1440, 510], a0: Sq = [0, 0], b0: Sq = [2, 0];
  const free = range(9).map((i): Sq => [i % 3, Math.floor(i / 3)]).filter((s) => !same(s, a0) && !touch(a0, s));
  const turn = (s: Sq): Sq => [2 - s[1], s[0]]; // a quarter turn clockwise
  const mt = free.map((_, i) => wf(2, 'one case') + i * 20);
  return (
    <>
      <Svg o={o0}>
        <Board x={BX} y={BY} q={Q} red={w >= 0 ? ways[w][0] : undefined} />
        {w >= 0 && <Ctr x={px(ways[w][1])[0]} y={px(ways[w][1])[1]} l="B" />}
        {['center', 'corner', 'side'].map((n, i) => { const hot = n === k; return <g key={n} opacity={hot || w < 0 ? 1 : 0.35}><CC x={1060} y={CY[i]} w={720} h={H0} s={60} title={n} hot={hot ? 1 : 0} />{hot && <Mk x={1700} y={CY[i] + H0 / 2} ok o={1} s={1.4} />}</g>; })}
      </Svg>
      <T x={BX} y={150} s={60} c o={on(wf(0, 'exactly one square')) * o0}>one square → <span style={{ opacity: on(wf(0, 'exactly one case')), color: DK }}>one case</span></T>
      <Svg o={o1}>
        <Board x={960} y={530} q={140} rot={rot} red={[0, 0]} fill={(s) => (kind(s) === 'corner' && beat(f, wf(1, 'corners'), 2, 20) > 0.15 ? '#ffd76a' : kind(s) === 'corner' ? TINT.corner : undefined)} />
        <path d="M 1290 330 A 385 385 0 0 1 1345 560 M 1310 520 L 1345 562 L 1376 516" fill="none" stroke={TWIN} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={on(wf(1, 'turn'))} />
        <Lb x={960} y={195} s={64} o={on(wf(1, 'corners'))}>Why are corners twins?</Lb>
        <Lb x={1400} y={640} s={60} col={TWIN} a="start" o={on(wf(1, 'turn'))}>turn it</Lb>
        <Lb x={640} y={390} s={56} a="end" o={on(wf(1, 'turn'), wf(1, 'one corner', 1))}>this corner</Lb>
        <Lb x={1325} y={285} s={56} a="start" col={DK} o={on(wf(1, 'another') - 4)}>that corner</Lb>
      </Svg>
      <Svg o={o2}>
        <Board x={A[0]} y={A[1]} q={q} red={a0} fp={1} /><Board x={B[0]} y={B[1]} q={q} red={b0} fp={1} />
        {free.map((s, i) => {
          const t = turn(s), p = ease(f, mt[i], 12), x1 = A[0] + (s[0] - 1) * q, y1 = A[1] + (s[1] - 1) * q, x2 = B[0] + (t[0] - 1) * q, y2 = B[1] + (t[1] - 1) * q;
          const now = i === at(f, mt);
          return p > 0 && <g key={i}><line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={TWIN} strokeWidth={now ? 10 : 6} opacity={now ? 1 : 0.35} />{[[x1, y1], [x2, y2]].map(([x, y], j) => <g key={j} opacity={j ? p : 1}><circle cx={x} cy={y} r={42} fill={TWIN} /><Lb x={x} y={y + 2} s={46} col="#fff">{i + 1}</Lb></g>)}</g>;
        })}
        <Lb x={A[0]} y={215} s={56}>one corner</Lb><Lb x={B[0]} y={215} s={56}>its twin</Lb>
        <Lb x={960} y={790} s={68} col={DK} o={on(wf(2, 'counts'))}>same count!</Lb>
      </Svg>
    </>
  );
};
const H0 = 195;
