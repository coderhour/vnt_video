import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { SFX, Sfx } from '../../lib/Short';
import { C } from '../../lib/theme';
import { AMB, AMB_SOFT, Arc, BLU, Built, Cell, Chime, Chip, Coin, GAPS, GX, GY, Head, Lin, Tag, Txt, VIO, cue, gc, tA, tB, tG, tK, win } from './kit';
import { CountCard } from './s1';

const ac = (n: number): [number, number] => [GX(n % 5) + 100, GY(Math.floor(n / 5)) + 14];
const OPENER_OF = [0, 21, 7, 28, 14]; // column -> opener amount
const vArrow = (c: number, r: number): [[number, number], [number, number]] => [
  [GX(c) + 110, GY(r) + 24],
  [GX(c) + 110, GY(r + 1) + 62],
];

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean; shift?: number } = {}) => cue(scene, i, p, o);
  // pop-in
  const r01 = [t(0, 'zero to four'), t(0, 'five to nine')];
  const rows = t(0, 'and so on', { shift: -24 });
  const popT = (n: number) => (n < 5 ? r01[0] + n * 2 : n < 10 ? r01[1] + (n - 5) * 2 : rows + (Math.floor(n / 5) - 2) * 6 + (n % 5));
  // openers
  const A7 = t(5, 'A single seven');
  const A14 = t(6, 'Two sevens');
  const A21 = t(6, 'Three sevens');
  const A28 = t(7, 'Four sevens');
  const L = 35;
  const open: Record<number, [number, number]> = {
    0: [t(3, 'Zero can be made'), t(3, 'So the whole')],
    7: [A7 + L, Math.max(t(5, 'Seven, and'), A7 + L + 8)],
    14: [A14 + L, A14 + L + 10],
    21: [A21 + L, A21 + L + 10],
    28: [A28 + L, A28 + L + 10],
  };
  const green = (n: number) => {
    const m = OPENER_OF[n % 5];
    if (n < m) return undefined;
    const [tm, tf] = open[m];
    return n === m ? tm : tf + 5 * ((n - m) / 5 - 1);
  };
  const tAmb = t(9, 'above each');
  const pulse0 = t(8, 'so the four');
  const pul: Record<number, number> = { 7: pulse0, 14: pulse0 + 22, 21: pulse0 + 44, 28: pulse0 + 66 };
  const colOf = (m: number) => OPENER_OF.indexOf(m);
  const tL6 = t(5, 'A single seven');
  const tRowsOut = t(13, 'So the formula', { shift: -4 });
  const tal = [
    [7, '1 × 7 → column 2', A7 + L],
    [14, '2 × 7 → column 4', A14 + L],
    [21, '3 × 7 → column 1', A21 + L],
    [28, '4 × 7 → column 3', A28 + L],
  ] as const;
  const tOut9 = t(9, 'above each');
  const arcs: [number, number, number, number][] = [
    [0, 7, A7, A14 + 12],
    [7, 14, A14, A21 + 12],
    [14, 21, A21, A28 + 12],
    [21, 28, A28, tOut9],
  ];
  const bend = (a: number, b: number): [number, number] => (a === 14 ? [90, 70] : [0, -60]);
  const tMini = t(2, 'So once');
  const miniY = [200, 310, 420, 530];
  const t4 = scene.lines[3].from;
  return (
    <>
      <Sfx at={A7 + L - 6} src={SFX.click} volume={0.25} />
      <Sfx at={A14 + L - 6} src={SFX.click} volume={0.25} />
      <Sfx at={A21 + L - 6} src={SFX.click} volume={0.25} />
      <Sfx at={A28 + L - 6} src={SFX.click} volume={0.25} />
      {/* headers */}
      {range(5).map((c) => {
        const m = OPENER_OF[c];
        const ck = m === 0 ? open[0][0] + 20 : [pul[m] + 10];
        return (
          <Head key={c} cx={GX(c) + 64} y={120} label={`rem ${c}`} start={t(1, 'Each column')} check={typeof ck === 'number' ? ck : ck[0]} glow={c === 3 ? [t(7, 'the last column'), t(8, 'Five and seven')] : undefined} />
        );
      })}
      {/* Figure G */}
      {range(35).map((n) => {
        const g = green(n);
        const isGap = g === undefined;
        const m = OPENER_OF[n % 5];
        return (
          <Cell
            key={n}
            x={GX(n % 5)}
            y={GY(Math.floor(n / 5))}
            w={128}
            h={88}
            n={n}
            show={popT(n)}
            g={g}
            a={isGap ? tAmb : undefined}
            open={n > 0 && n === m ? open[m][0] : undefined}
            pulses={pul[n] !== undefined ? [pul[n]] : undefined}
            big={n === 23 ? t(10, 'twenty-three!', { last: true }) - 12 : undefined}
          />
        );
      })}
      <div style={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none' }}>
      <Stage>
        {/* L2 +5 hops down column 1 */}
        <Lin a={vArrow(1, 0)[0]} b={vArrow(1, 0)[1]} start={t(1, 'Going down')} color={BLU} coin="5" cr={20} out={tMini} w={7} />
        <Lin a={vArrow(1, 1)[0]} b={vArrow(1, 1)[1]} start={t(1, 'Going down') + 26} color={BLU} coin="5" cr={20} out={tMini} w={7} />
        {/* L5 +5 in column 0 */}
        <Lin a={vArrow(0, 1)[0]} b={vArrow(0, 1)[1]} start={t(4, 'Fives never')} color={BLU} coin="5" cr={20} out={tL6} w={7} />
        {/* L6-L8 violet arcs */}
        {arcs.map(([a, b, s, o]) => {
          const pa = ac(a);
          const pb = ac(b);
          return <Arc key={b} a={pa} b={pb} bend={bend(a, b)} start={s} dur={L} color={VIO} coin="7" out={o} />;
        })}
        {/* mini column arrows */}
        {[0, 1, 2].map((k) => (
          <Lin key={k} a={[1075, miniY[k] + 66]} b={[1075, miniY[k + 1] - 2]} start={tMini + 30 + k * 12} color={BLU} out={t4} w={6} />
        ))}
        {/* L10 -5 up from 28 to 23 */}
        <Lin a={[GX(3) + 110, GY(5) + 20]} b={[GX(3) + 110, GY(4) + 62]} start={t(10, 'The last gap')} color={BLU} out={t(11, 'In general')} w={8} />
      </Stage>
      </div>
      {/* violet coin waiting at cell 0 */}
      <Coin x={GX(0) + 112} y={GY(0) + 18} r={26} color={VIO} label="7" size={28} start={t(4, 'To reach')} out={tL6 + 2} />
      {/* L2 tag */}
      <Tag x={880} y={200} start={t(1, 'Going down')} out={tMini} color={BLU} light>+5 = one row down</Tag>
      {/* L3 mini column */}
      {['N', 'N+5', 'N+10', 'N+15'].map((lab, k) => (
        <Cell key={k} x={1000} y={miniY[k]} w={150} h={66} n={lab} size={48} show={tMini + k * 6} g={k === 0 ? tMini + 20 : tMini + 30 + k * 12 + 8} out={t4} />
      ))}
      <Tag x={880} y={625} start={tMini + 60} out={t4} color={C.primary} light>made ⇒ everything below is made</Tag>
      <Txt x={1190} y={331} start={tMini + 42} out={t4} size={40} color={BLU}>+5</Txt>
      {/* L4/L5 tags */}
      <Tag x={880} y={200} start={open[0][0]} out={tL6} color={C.primary} light>no coins</Tag>
      <Tag x={880} y={290} start={t(4, 'Fives never')} out={tL6} color={BLU} light>fives: same column</Tag>
      <Tag x={880} y={380} start={t(4, 'To reach')} out={tL6} color={VIO} light>sevens: change column</Tag>
      {/* L6-8 tally */}
      {tal.map(([n, label, s], k) => (
        <Tag key={n} x={880} y={200 + 82 * k} start={s} out={tOut9} color={VIO} light size={42}>{label}</Tag>
      ))}
      <Tag x={880} y={560} start={t(8, 'Five and seven')} out={tOut9} color={C.primary} size={38}>no common factor → 4 sevens, 4 different columns</Tag>
      {/* L10-L12 right panel */}
      <Built x={880} y={225} anchor="l" size={64} parts={[`28 - ${tA('5')}`, `= ${tG('23')}`]} starts={[t(10, 'The last gap'), t(10, 'twenty-three!', { last: true }) - 8]} out={t(11, 'In general')} />
      <Built x={880} y={330} anchor="l" size={52} parts={[`\\text{last column opens at } (${tA('a')}-1)\\cdot ${tB('b')}`]} starts={[t(11, 'In general')]} out={tRowsOut} />
      <Built x={880} y={405} anchor="l" size={48} parts={[`\\text{here: } ${tA('4')} \\cdot ${tB('7')} = 28`]} starts={[t(11, 'a minus one', { shift: 0 })]} out={t(12, "That's")} />
      <Built x={880} y={480} anchor="l" size={52} parts={[`\\text{one row up: } (${tA('a')}-1)${tB('b')} - ${tA('a')}`]} starts={[t(11, 'One row up')]} out={tRowsOut} />
      <Built x={880} y={575} anchor="l" size={56} parts={[`(${tA('a')}-1)${tB('b')} - ${tA('a')} = ${tA('a')}${tB('b')} - ${tB('b')} - ${tA('a')}`]} starts={[t(12, "That's")]} out={tRowsOut} />
      <Built x={1370} y={670} size={88} parts={[`${tA('a')}${tB('b')} - ${tA('a')} - ${tB('b')}`]} starts={[t(12, 'Our formula')]} card />
      <Chime at={scene.lines[12].from + scene.lines[12].frames - 20} />
      <FourWords scene={scene} start={tRowsOut} />
    </>
  );
};

const FourWords: React.FC<{ scene: { lines: { from: number }[] }; start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 880, top: 280, width: 960, opacity: p, transform: `translateY(${(1 - p) * 24}px)`, background: C.card, borderRadius: 30, padding: '22px 36px', fontSize: 56, fontWeight: 900, textAlign: 'center', border: `5px solid ${C.primary}`, boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>
      The last column to open, <span style={{ color: AMB }}>minus one coin</span>.
    </div>
  );
};

// ----------------------------------------------------------------------------------------------------------
const top = (j: number) => j;
const bot = (j: number) => 23 - j;
const PX = (j: number) => 222 + 124 * j;
const TOPY = 300;
const BOTY = 440;
const isGap = (n: number) => GAPS.includes(n);

export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean; shift?: number } = {}) => cue(scene, i, p, o);
  const b0 = scene.lines[0].from + 4;
  const sh = (j: number) => b0 + j * 7;
  const pair06 = t(1, 'Can both');
  const imp = t(1, 'Impossible');
  const t2 = scene.lines[2].from;
  const t3 = scene.lines[6].from; // 24 amounts
  const t4 = scene.lines[7].from; // half are gaps
  const tL3 = scene.lines[3].from; // the gap eleven
  const flash0 = t(5, 'so each pair has exactly');
  const order = [1, 2, 3, 4, 6, 8, 9, 11, 23, 18, 16, 13];
  const pulseAt = (n: number) => t4 + order.indexOf(n) * 7;
  const lift = ease(f, pair06, 10) * (1 - ease(f, t2, 10));
  const lift11 = ease(f, tL3, 10) * (1 - ease(f, t3, 10));
  const counter = Math.min(12, order.filter((n) => f >= pulseAt(n) + 4).length);
  const cell = (n: number, j: number, y: number) => {
    const pulses: number[] = [];
    if (j === 0) pulses.push(t(0, 'zero with'));
    if (j === 1) pulses.push(t(0, 'one with'));
    if (flash0 !== undefined) pulses.push(flash0 + j * 4);
    if (isGap(n)) pulses.push(pulseAt(n));
    return (
      <Cell
        key={n}
        x={PX(j)}
        y={y}
        w={112}
        h={96}
        n={n}
        size={50}
        show={sh(j)}
        g={isGap(n) ? undefined : -100}
        a={isGap(n) ? -100 : undefined}
        pulses={pulses}
        dy={j === 6 ? (y === TOPY ? -24 : 24) * lift : j === 11 ? (y === TOPY ? -24 : 24) * lift11 : 0}
        ring={j === 6 ? [pair06, t2 + 14, VIO] : j === 11 ? [tL3, t3, VIO] : n === 23 ? [t(1, 'make twenty-three'), imp + 30, AMB] : undefined}
        out={undefined}
      />
    );
  };
  const link = (j: number) => ease(f, sh(j) + 4, 8);
  return (
    <>
      <Sfx at={t4 + 70} src={SFX.click} volume={0.2} />
      <Txt x={8} y={345} start={b0} size={48} weight={800} color={C.muted}>sum = 23</Txt>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {range(12).map((j) => (
          <line key={j} x1={PX(j) + 56} x2={PX(j) + 56} y1={TOPY + 98 - (j === 6 ? 24 * lift : j === 11 ? 24 * lift11 : 0)} y2={BOTY - 2 + (j === 6 ? 24 * lift : j === 11 ? 24 * lift11 : 0)} stroke={C.line} strokeWidth={6} strokeLinecap="round" opacity={link(j)} />
        ))}
        {f >= t3 && (
          <g stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(f, t3, 14) * (1 - ease(f, t4, 10))}>
            <path d={`M ${PX(0)} 270 V 254 H ${PX(11) + 112} V 270`} pathLength={1} strokeDasharray={`${ease(f, t3, 24)} 2`} />
          </g>
        )}
      </svg>
      {range(12).map((j) => cell(top(j), j, TOPY))}
      {range(12).map((j) => cell(bot(j), j, BOTY))}
      {/* L2 */}
      <Tag x={960} y={578} anchor="c" start={pair06} out={t2} color={VIO} light>what if both could be made?</Tag>
      <Built x={960} y={650} size={56} parts={[`n \\text{ made}`, `+\\;(23 - n) \\text{ made}`, `\\Rightarrow ${tG('23')} \\text{ made}`]} starts={[pair06 + 8, t(1, 'Then together'), t(1, 'make twenty-three')]} out={t2} />
      {f >= imp && (
        <div style={{ position: 'absolute', left: 960, top: 745, transform: 'translateX(-50%)', opacity: ease(f, imp, 8) * (1 - ease(f, t2, 10)), color: C.red, fontSize: 52, fontWeight: 900 }}>✗ impossible</div>
      )}
      <Sfx at={imp} src={SFX.buzz} volume={0.2} />
      <Tag x={960} y={578} anchor="c" start={t2} out={tL3} color={C.red} size={40}>at most one green per pair</Tag>
      {/* L3-L5: why a gap's partner is always made */}
      <Built x={240} y={595} anchor="l" size={52} parts={[`11 = 3 \\cdot ${tB('7')}`, `- 2 \\cdot ${tA('5')}`]} starts={[t(3, 'three sevens'), t(3, 'two fives')]} out={t3} />
      <Built x={240} y={675} anchor="l" size={52} parts={[`12 = 1 \\cdot ${tB('7')}`, `+ 1 \\cdot ${tA('5')}`, tK('\\checkmark')]} starts={[t(4, 'one seven'), t(4, 'one five'), t(4, 'can be made')]} out={t3} />
      <Built x={240} y={760} anchor="l" size={50} parts={[`23 - (k \\cdot ${tB('7')} - j \\cdot ${tA('5')})`, `= (4 - k) \\cdot ${tB('7')} + (j - 1) \\cdot ${tA('5')}`]} starts={[t(5, 'works the same'), t(5, 'works the same') + 24]} out={t3} />
      <Tag x={1180} y={640} start={t(5, 'so each pair has exactly')} out={t3} color={C.green} size={44}>exactly one per pair</Tag>
      {/* L4 */}
      <Built x={960} y={150} size={56} parts={[`0 \\ldots 23:\\ 24 \\text{ amounts}`]} starts={[t3 + 6]} out={t4} />
      <Built x={960} y={560} size={64} parts={[`24`, `= ${tA('4')} \\cdot ${tB('6')}`, `= (${tA('a')}-1)(${tB('b')}-1)`]} starts={[t3 + 20, t(6, 'four times six'), t(6, 'or a minus one')]} out={t4} />
      {/* L5 */}
      <Chip x={120} y={560} start={t4} color={AMB} size={60}>{counter} gaps</Chip>
      <Built x={960} y={640} size={72} parts={[`\\#\\,\\text{gaps} = \\dfrac{(${tA('a')}-1)(${tB('b')}-1)}{2}`]} starts={[t(7, 'count formula')]} card ring={AMB} />
      <Chime at={t4 + scene.lines[7].frames - 12} />
    </>
  );
};
void [AMB_SOFT, CountCard, win, Coin];
