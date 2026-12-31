import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Ball } from './ball';
import { PAINT, type P2, SPOT } from './geo';
import { BLU, bump, Card, Crown, DARK, DKG, Dot, Eq, GREY, GRN, Kid, Lb, Ln, LOST, Match, Painted, path, PUR, RED, Stamp, Strike, Svg, T, To, vis, wordsOf, X } from './kit';
import { Mini } from './s2';

const Title: React.FC<{ n: number; o: number; on: number; children: React.ReactNode }> = ({ n, o, on, children }) => (
  <Card x={80} y={124} w={1760} h={110} pad="0 36px" s={60} o={o}>
    <div style={{ display: 'flex', alignItems: 'center', height: '100%', fontWeight: 900 }}><span style={{ color: RED }}>Trap {n}:</span><span style={{ marginLeft: 22, opacity: on }}>{children}</span></div>
  </Card>
);
/** The digits 0–9; `pick` = [digit, frame] turns green; `off` = frame at which 0 fades. */
const Digits: React.FC<{ y: number; pick: [number, number][]; off: number; o: number; lead?: number }> = ({ y, pick, off, o, lead }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {range(10).map((d) => {
        const t = pick.find((p) => p[0] === d)?.[1] ?? 1e6;
        const up = ease(f, t, 8);
        return (
          <g key={d} opacity={d === 0 ? 1 - 0.7 * ease(f, off, 10) : 1} transform={`translate(${375 + 130 * d} ${y - 14 * up - (lead ? 10 * bump(f, lead + 3 * d, 16) : 0)})`}>
            <rect x={-50} y={-50} width={100} height={100} rx={20} fill={up > 0.5 ? GRN : '#fff'} stroke={up > 0.5 ? GRN : GREY} strokeWidth={5} />
            <Lb x={0} y={2} s={60} col={up > 0.5 ? '#fff' : C.ink}>{d}</Lb>
            {d === 0 && <Ln a={[-44, 44]} b={[44, -44]} col={RED} w={9} p={ease(f, off, 10)} />}
          </g>
        );
      })}
    </g>
  );
};
const Num: React.FC<{ x: number; y: number; t: string; o: number; col: string; w?: number }> = ({ x, y, t, o, col, w = 250 }) =>
  o <= 0 ? null : <g opacity={o}><rect x={x - w / 2} y={y - 58} width={w} height={116} rx={26} fill={col} /><Lb x={x} y={y + 2} s={64} col="#fff">{t}</Lb></g>;

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const [, L1, L2, L3, L4, L5, L6, L7] = scene.lines.map((l) => l.from);
  const A = vis(f, L1, L2 - 4), B = vis(f, L2, L3 - 4), CC = vis(f, L3, L4 - 4);
  const sixAt = w(5, 'there are');
  const Q = (k: number): P2 => [230 + 292 * k, 610];
  const one = w(6, 'one red'), all = w(6, 'all red'), rest = w(6, 'use');
  const turn = 90 * ease(f, w(4, 'turned'), 24);
  const stampAt = (k: number) => (k === 1 ? w(6, 'four times') : k === 5 ? w(6, 'once') : rest + 3 * k);
  const cnt = w(7, 'count');
  return (
    <>
      <T x={960} y={380} s={110} c o={vis(f, 0, w(0, 'trap one') - 6)}>3 traps</T>
      <Title n={1} o={vis(f, w(0, 'trap one'), L4 - 4)} on={vis(f, w(0, 'a match'))}>a match that works <span style={{ opacity: vis(f, w(0, 'only')) }}>only one way</span></Title>
      <Title n={2} o={vis(f, L4, L7 - 4)} on={vis(f, w(4, 'dividing'))}>dividing uneven counts</Title>
      <Title n={3} o={vis(f, L7)} on={vis(f, w(7, 'using'))}>using it when the opposite is faster</Title>
      <Svg>
        {/* one-way match in general: there, but not back */}
        <g opacity={vis(f, w(0, 'a match'), L1 - 4)}>
          <Dot p={[560, 500]} r={60} /><rect x={1300} y={440} width={120} height={120} rx={26} fill={PUR} />
          <Match a={[640, 500]} b={[1280, 500]} go={w(0, 'works')} back={w(0, 'one way') - 8} fail={w(0, 'way') + 4} />
        </g>
        <Digits y={420} o={Math.max(A, B)} off={1e6} lead={f < L2 ? w(1, 'the ten') : undefined} pick={f < L2 - 2 ? [[8, w(1, 'pick')], [5, w(1, 'any three')], [2, w(1, 'three of')]] : [[0, w(2, 'zero')], [1, w(2, 'one and')], [2, w(2, 'and two', 1)]]} />
        <Digits y={420} o={CC} off={w(3, "aren't")} pick={[]} lead={w(3, 'nine')} />
        <g opacity={A}>
          <Num x={560} y={650} t="8, 5, 2" col={GRN} o={vis(f, w(1, 'of the'))} />
          <Num x={1100} y={650} t="852" col={PUR} w={200} o={vis(f, w(1, 'ten digits', 1))} />
          <Match a={[700, 650]} b={[985, 650]} go={w(1, 'one hundred')} back={w(1, 'one hundred') + 18} />
        </g>
        <g opacity={B}>
          <Num x={560} y={650} t="0, 1, 2" col={GRN} o={vis(f, w(2, 'and two', 1) + 4)} />
          <Num x={1360} y={650} t="012" col={RED} w={200} o={vis(f, w(2, 'the number'))} />
          <Match a={[700, 650]} b={[1245, 650]} go={w(2, 'the number')} back={w(2, 'start')} fail={w(2, 'not')} />
        </g>
        {/* paint the corners, turn the square */}
        <g opacity={vis(f, w(4, 'paint') - 6, L5 - 4)}>
          <g opacity={vis(f, w(4, 'turned') + 4)}><Painted k={1} p={[1300, 520]} h={130} deg={turn} /><Lb x={960} y={520} s={100} o={vis(f, w(4, 'same') - 8)}>=</Lb></g>
          <rect x={490} y={390} width={260} height={260} fill="#fff" stroke={C.ink} strokeWidth={7} />
          {PAINT[1].c.map((c, i) => <circle key={i} cx={[490, 750, 750, 490][i]} cy={[390, 390, 650, 650][i]} r={47} fill={f < w(4, c ? 'red' : 'blue') ? '#fff' : c ? RED : BLU} stroke={f < w(4, c ? 'red' : 'blue') ? GREY : '#fff'} strokeWidth={6} />)}
        </g>
        {/* the six different squares */}
        <g opacity={vis(f, sixAt, L7 - 4)}>
          {PAINT.map((_, k) => {
            const hot = k === 1 ? bump(f, one, 60) : k === 5 ? bump(f, all, 50) : 0;
            const o = vis(f, sixAt + 5 * k) * (f >= one && f < rest ? (k === 1 || (k === 5 && f >= all) ? 1 : 0.35) : 1);
            return <g key={k} transform={`translate(0 ${-10 * hot})`}><Painted k={k} p={Q(k)} h={62} o={o} />{f >= L6 && <Stamp p={[Q(k)[0], Q(k)[1] + 145]} n={PAINT[k].n} t={stampAt(k)} r={42} col={DARK} />}</g>;
          })}
        </g>
        {/* its four turned copies, one after another; all red has only itself */}
        <g opacity={vis(f, one, all - 6)}>{range(4).map((i) => <Painted key={i} k={1} p={[470 + 330 * i, 380]} h={58} deg={90 * i} o={vis(f, one + 9 + 9 * i)} />)}</g>
        <g opacity={vis(f, all, rest - 4)}><Painted k={5} p={[960, 380]} h={58} /></g>
        {/* contains a 7 */}
        <g opacity={vis(f, w(7, 'numbers'))}>
          {['7 0 3', '1 7 7', '4 5 7'].map((t, i) => (
            <g key={t} opacity={vis(f, w(7, 'numbers') + 5 * i)}>
              <rect x={400 + 400 * i} y={350} width={320} height={120} rx={26} fill="#fff" stroke={GREY} strokeWidth={5} />
              {t.split(' ').map((d, j) => <Lb key={j} x={475 + 400 * i + 85 * j} y={412} s={76} col={d === '7' && f >= w(7, 'seven') ? PUR : C.ink}>{d}</Lb>)}
            </g>
          ))}
        </g>
      </Svg>
      <T x={960} y={262} s={56} c o={A}>digits going <span style={{ opacity: vis(f, w(1, 'down')), color: PUR }}>down</span></T>
      <T x={960} y={262} s={56} c o={Math.max(B, CC)}>digits going <span style={{ opacity: f < L3 ? vis(f, w(2, 'up')) : 1, color: PUR }}>up</span></T>
      <Eq x={1250} y={578} s={50} out={L2 - 4} ps={[['\\dbinom{10}{3}', w(1, 'any three')], ['=120', w(1, 'one hundred'), DKG]]} />
      <T x={1360} y={735} s={52} c col={RED} o={vis(f, w(2, 'not'), L3 - 4)}>not a three-digit number</T>
      <T x={960} y={530} s={56} c o={vis(f, w(3, 'nine'), L4 - 4)}>pick 3 of the 9 digits left</T>
      <Eq x={960} y={640} s={76} c out={L4 - 4} ps={[['\\dbinom{9}{3}', w(3, 'digits')], ['=84', w(3, 'eighty four'), DKG]]} />
      <T x={960} y={730} s={56} c o={vis(f, w(4, 'the same'), L5 - 4)}>a turned copy counts as the same</T>
      <T x={960} y={275} s={56} c o={vis(f, L5, L6 - 4)}>16 paintings<span style={{ opacity: vis(f, w(5, 'four turns')) }}>, 4 turns</span></T>
      {f >= w(5, 'sixteen over') - 2 && f < one + 6 && <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, textAlign: 'center', fontSize: 84, fontWeight: 900, opacity: vis(f, w(5, 'sixteen over'), one - 2) }}><Strike at={w(5, 'no')}>16 ÷ 4 = <span style={{ opacity: vis(f, w(5, 'just four', 1)) }}>4</span></Strike><span style={{ color: DKG, marginLeft: 60, opacity: vis(f, w(5, 'six')) }}>6</span></div>}
      <T x={960} y={350} s={56} k="chip" col={C.primary} c o={vis(f, rest, L7 - 4)}>Core Strategy: Casework</T>
      <T x={960} y={262} s={56} c o={vis(f, w(7, 'numbers'))}>three-digit numbers with a <span style={{ color: PUR, opacity: vis(f, w(7, 'seven')) }}>7</span></T>
      <Eq x={960} y={540} s={72} c ps={[[<Tag key="a" t="all">900</Tag>, cnt], [<Tag key="b" t="with no 7">− 648</Tag>, w(7, "don't")], [<Tag key="c" t="with a 7" col={DKG}>= 252</Tag>, w(7, 'subtract') + 6]]} />
      <T x={960} y={745} s={52} k="chip" col={C.primary} c o={vis(f, w(7, 'and subtract'))}>Core Formula: Complementary Counting</T>
    </>
  );
};
const Tag: React.FC<{ t: string; col?: string; children: React.ReactNode }> = ({ t, col = C.ink, children }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', color: col, padding: '0 18px' }}>{children}<span style={{ fontSize: 48, color: col === C.ink ? C.muted : col }}>{t}</span></span>
);

// ================================================================= TIPS
const PX = (i: number) => 60 + 610 * i;
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const [, L1, L2] = scene.lines.map((l) => l.from);
  const lose = w(0, 'three losers'), gm = w(0, 'three games');
  const head = (i: number, o: number, t: string) => <Card key={i} x={PX(i)} y={130} w={580} h={705} o={o} s={54} pad="18px 32px"><b style={{ fontWeight: 900 }}><span style={{ color: C.primary }}>{i + 1}. </span>{t}</b></Card>;
  // four players: game 1 = 0 beats 1, game 2 = 3 beats 2, game 3 = 0 beats 3
  const py = [280, 390, 500, 610];
  const J: [P2, number, number][] = [[[330, 335], 0, 1], [[330, 555], 2, 3], [[480, 445], 0, 3]];
  const outAt: Record<number, number> = { 1: lose, 2: lose + 7, 3: lose + 14 };
  const o1 = vis(f, w(0, 'a tiny'));
  const R = 38;
  return (
    <>
      <T x={960} y={400} s={90} c o={vis(f, 0, w(0, 'tip one') - 6)}>3 quick tips</T>
      {head(0, vis(f, w(0, 'tip one')), 'Test a tiny case')}
      {head(1, vis(f, L1), 'Remainder: stop!')}
      {head(2, vis(f, L2), 'Describe it!')}
      <Svg>
        <g opacity={o1}>
          {[[0, 0], [1, 0], [2, 1], [3, 1]].map(([k, g]) => <path key={k} d={path([[170, py[k]], [J[g][0][0], py[k]], J[g][0]], false)} fill="none" stroke={GREY} strokeWidth={7} strokeLinejoin="round" />)}
          {[0, 1].map((g) => <path key={g} d={path([J[g][0], [480, J[g][0][1]], J[2][0]], false)} fill="none" stroke={GREY} strokeWidth={7} strokeLinejoin="round" />)}
          <Ln a={J[2][0]} b={[560, 445]} col={GREY} w={7} />
          {py.map((y, k) => <Dot key={k} p={[160, y]} r={R} col={outAt[k] !== undefined && f >= outAt[k] ? LOST : GRN} />)}
          <Crown p={[160, 236]} s={0.9} o={vis(f, lose + 20)} />
          {J.map(([p], g) => <Dot key={g} p={p} r={26 * (1 + 0.35 * bump(f, gm + 7 * g, 20))} col={f >= gm + 7 * g ? PUR : GREY} />)}
        </g>
        <X p={[350, 792]} r={32} ok o={vis(f, w(0, 'it works'))} />
        <g opacity={vis(f, w(1, 'stop'))} transform={`translate(960 545) scale(${1 + 0.12 * bump(f, w(1, 'stop'), 24)})`}>
          <path d={path(range(8).map((i): P2 => [125 * Math.cos(Math.PI / 8 + (i * Math.PI) / 4), 125 * Math.sin(Math.PI / 8 + (i * Math.PI) / 4)]))} fill={RED} stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
          <Lb x={0} y={3} s={74} col="#fff">STOP</Lb>
        </g>
        {/* short descriptions: a spot for each kid; four corners */}
        {range(6).map((i) => <g key={i} opacity={vis(f, w(2, 'describe') + 4 * i)}><Kid i={i} r={34} p={[1330 + 88 * i, 290]} bench={SPOT[i] === 0 && f >= w(2, 'few')} ring={f >= w(2, 'few') ? [GREY, RED, BLU][SPOT[i]] : GREY} /></g>)}
        <Mini c={[1550, 580]} k={0.33} q={f >= w(2, 'words') ? [0, 2, 4, 7] : []} pairs={[[0, 4], [2, 7]]} o={vis(f, w(2, 'object') + 6)} />
      </Svg>
      <T x={PX(0) + 40} y={690} s={52} o={vis(f, lose)}>3 losers<span style={{ color: PUR, opacity: vis(f, gm) }}> = 3 games</span></T>
      <Eq x={960} y={262} s={64} c ps={[['25\\div 2=12', w(1, 'dividing')], [<span key="r" style={{ color: RED }}>R 1</span>, w(1, 'a remainder')]]} />
      <T x={960} y={690} s={50} c o={vis(f, w(1, 'something'))}>miscounted?</T>
      <T x={960} y={758} s={50} c o={vis(f, w(1, 'the counts'))}>uneven counts?</T>
      <T x={1550} y={350} s={50} c col={DKG} o={vis(f, w(2, 'few'))}>“a spot for each kid”</T>
      <T x={1550} y={698} s={50} c col={DKG} o={vis(f, w(2, 'words'))}>“4 corners”</T>
      <T x={1550} y={760} s={48} c o={vis(f, w(2, 'then count'))}>then count those!</T>
    </>
  );
};

// ================================================================= SUMMARY
const SIG = ['a simple choice decides it', 'equal pieces share it', 'no names, no order'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const tS = [w(0, 'a simple'), w(0, 'pieces'), w(0, 'no names')];
  const tT = [w(1, 'ask'), w(1, 'check'), w(2, 'counted')];
  const extra = [null, <span key="a" style={{ color: DKG, opacity: vis(f, w(2, 'the counts')) }}> <To /> same count</span>, <span key="b" style={{ color: DKG, opacity: vis(f, w(2, 'divide')) }}> <To /> divide</span>];
  const STP = ['What decides one object?', 'Match both ways', 'Counted equally'];
  const col = (x: number, head: string, c: string, items: string[], t: number[], mark: (i: number) => string, ex?: (React.ReactNode | null)[]) => (
    <div style={{ position: 'absolute', left: x, top: 240, ...fadeUp(f, t[0] - 24, 12) }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: c, letterSpacing: 3 }}>{head}</div>
      {items.map((s, i) => <div key={s} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.34, whiteSpace: 'nowrap', opacity: ease(f, t[i], 10) }}><span style={{ color: c }}>{mark(i)} </span>{s}{ex?.[i]}</div>)}
    </div>
  );
  const tR = [w(1, 'decides'), w(1, 'the match'), w(2, 'each one')];
  return (
    <>
      <Card x={60} y={124} w={1800} h={712} pad="8px 50px"><div style={{ fontSize: 80, fontWeight: 900, color: DKG, lineHeight: 1.2 }}>Count something easier</div></Card>
      {col(110, 'SIGNALS', PUR, SIG, tS, () => '●')}
      {col(890, 'STEPS', DKG, STP, tT, (i) => `${i + 1}.`, extra)}
      <Svg>
        <Ball c={[210, 632]} yaw={0} k={18} seam={0.9} o={vis(f, tR[0])} id="sb" />
        <Mini c={[790, 632]} k={0.28} q={[0, 2, 4, 7]} pairs={[[0, 4], [2, 7]]} o={vis(f, tR[1])} />
        <g opacity={vis(f, tR[2])}>
          {[0, 1].map((r) => [0, 1].map((c) => <g key={`${r}${c}`}><rect x={1300 + 125 * c} y={556 + 84 * r} width={112} height={70} rx={16} fill={r === c ? RED : BLU} fillOpacity={0.15} stroke={r === c ? RED : BLU} strokeWidth={5} />{(c ? [1, 3] : [0, 4]).map((k, j) => <Kid key={k} i={k} r={20} ring={r === c ? RED : BLU} p={[1330 + 125 * c + 52 * j, 591 + 84 * r]} />)}</g>))}
        </g>
      </Svg>
      <T x={320} y={565} s={50} o={vis(f, tR[0])}>seams:</T><T x={320} y={630} s={50} col={DKG} o={vis(f, tR[0])}>sides ÷ 2</T>
      <T x={905} y={565} s={50} o={vis(f, tR[1])}>crossings:</T><T x={905} y={630} s={50} col={DKG} o={vis(f, tR[1])}>4 corners</T>
      <T x={1560} y={565} s={50} o={vis(f, tR[2])}>no names:</T><T x={1560} y={630} s={50} col={DKG} o={vis(f, tR[2])}>name, ÷ 2</T>
      <T x={960} y={742} s={62} c o={vis(f, w(3, 'too'))}>Too hard to count? <span style={{ color: DKG, opacity: vis(f, w(3, 'count something')) }}>Count something easier!</span></T>
      <SignOff start={w(3, 'happy')} text="Happy counting!" />
    </>
  );
};
