import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Board, EVN, EVN_D, EVN_T, type Entry, G, MiniMap, ODD, ODD_D, ODD_T, Q, Sums, Tile, Tiles, TRAY, cellX, cellY } from './board';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, MarkIcon, OK, SLUG, Say, TICK, Tag, VIO, range } from './parts';
import { SPEECH } from './speech';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame (scene-relative) where `phrase` starts (w = 0) or ends (w = 1) in line i: character share of the VOICED part of the WAV, silence gaps removed. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  const sp = SPEECH[`${s.id}:${i}`];
  const p = (k + w * phrase.length) / t.length;
  if (!sp) return at(s, i, Math.min(0.97, p * 0.9 + 0.03));
  const gapTot = sp.g.reduce((x, [u, v]) => x + (v - u), 0);
  const V = sp.e - sp.s - gapTot;
  let remaining = p * V, cur = sp.s;
  for (const [u, v] of sp.g) {
    const seg = u - cur;
    if (remaining <= seg) break;
    remaining -= seg;
    cur = v;
  }
  return s.lines[i].from + Math.round(cur + remaining) - 2;
};
/** Frame just after line i ends. */
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

const QText: React.FC<{ m1?: number; m2?: number; m3?: number }> = ({ m1, m2, m3 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      <M on={m1}>The numbers 1 to 9 are placed in a 3 × 3 grid, one in each square.</M> Out of the <M on={m2}>3 rows and 3 columns</M>, <M on={m3}>what's the largest number that can have an odd sum?</M>
    </>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 900, y = 140, w = 960, size = 44, m1, m2, m3 }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 32px' }}>
    <QText m1={m1} m2={m2} m3={m3} />
  </Card>
);
const CH = [2, 3, 4, 5, 6];

const six = (start: (i: number) => number | undefined, kind: Entry['kind'], t?: (i: number) => string): { rows: Entry[][]; cols: Entry[][] } => ({
  rows: range(3).map((i) => [Q, { at: start(i) ?? 0, kind, t: t?.(i) }]),
  cols: range(3).map((i) => [Q, { at: start(3 + i) ?? 0, kind, t: t?.(3 + i) }]),
});

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wt(scene, 0, 'How many', 0);
  const pulse = 1 + 0.06 * Math.sin(f / 6);
  const pop5 = ease(f, Math.max(2, a), 12);
  return (
    <Bg>
      <Board />
      <Sums rows={range(3).map(() => [Q])} cols={range(3).map(() => [Q])} />
      <div style={{ position: 'absolute', left: 1000, top: 250, width: 760, whiteSpace: "nowrap", textAlign: "center", fontSize: 200, fontWeight: 900, lineHeight: 1, color: ODD_D, opacity: pop5, transform: `scale(${(0.8 + 0.2 * pop5) * pulse})` }}>? odd</div>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const rowsHi = wt(scene, 1, 'three rows', 0), colsHi = wt(scene, 1, 'three columns', 0);
  return (
    <Bg>
      <Board />
      <Sums rows={range(3).map(() => [Q, { at: rowsHi + 0, kind: 'hi', t: '?' }])} cols={range(3).map(() => [Q, { at: colsHi, kind: 'hi', t: '?' }])} />
      <QCard m1={at(scene, 0, 0.1)} m2={wt(scene, 1, 'three rows', 0)} m3={wt(scene, 1, "what's the largest", 0)} />
      <ChoiceRow x={900} y={500} items={CH} size={56} start={() => 4} pulse={(i) => at(scene, 2, 0.1 + 0.1 * i)} />
      <Tiles show={wt(scene, 0, 'one to nine', 0)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r0 = wt(scene, 0, 'Each row'), c0 = wt(scene, 0, 'each column'), s6 = wt(scene, 0, 'six sums');
  const brace = ease(f, s6, 14);
  return (
    <Bg>
      <Board />
      <Sums
        rows={range(3).map((i) => [Q, { at: r0 + i * 6, kind: 'hi', t: '?' }])}
        cols={range(3).map((i) => [Q, { at: c0 + i * 6, kind: 'hi', t: '?' }])}
      />
      <QCard size={34} w={960} />
      <Card x={900} y={560} w={960} start={at(scene, 1, 0.1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '26px 30px' }}>
        Make as many of the <span style={{ color: VIO }}>6 sums</span> odd as possible
      </Card>
      <Tag x={900} y={440} start={s6} size={52} color={VIO}>6 sums</Tag>
      <div style={{ opacity: 0 * brace }} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Board />
    <Sums rows={range(3).map(() => [Q])} cols={range(3).map(() => [Q])} />
    <QCard size={32} />
    <ChoiceRow x={900} y={318} items={CH} size={40} start={() => -5} />
    <Countdown scene={scene} seconds={5} x={1530} y={640} tick={TICK} />
  </Bg>
);

// ---------- sol1-rule ----------
const BoxQ: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => (
  <Card x={x} y={y} w={150} start={start} end={end} style={{ height: 150, padding: 0, border: '5px dashed #c4cad6', boxShadow: 'none', borderRadius: 26, background: 'transparent' }} />
);
const S1R: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const sx = 330;
  const o3 = (a: number) => ease(f, a, 10) * (1 - ease(f, l4, 10));
  const q = wt(scene, 0, 'sum of three', 0);
  return (
    <Bg>
      {/* line 0: three blank numbers */}
      <Say x={960} y={150} center start={at(scene, 0, 0.05)} end={l1} size={56}>When is a sum of three numbers odd?</Say>
      <BoxQ x={300} y={330} start={q} end={l1} />
      <Say x={500} y={365} start={q} end={l1} size={86} color={C.muted}>+</Say>
      <BoxQ x={580} y={330} start={q + 6} end={l1} />
      <Say x={780} y={365} start={q + 6} end={l1} size={86} color={C.muted}>+</Say>
      <BoxQ x={860} y={330} start={q + 12} end={l1} />
      <Say x={1050} y={365} start={wt(scene, 0, 'odd?', 0)} end={l1} size={86} color={C.muted}>=</Say>
      <Tag x={1130} y={370} start={wt(scene, 0, 'odd?', 0)} end={l1} color={ODD} size={64}>odd?</Tag>
      {/* line 1: evens don't matter */}
      <Card x={300} y={320} w={1320} start={l1 + 4} end={l2} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 60, fontWeight: 900 }}>
          <span style={{ color: EVN_D }}>even</span> numbers change nothing
        </div>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginTop: 10 }}>
          Only the <span style={{ color: ODD_D }}>odd</span> numbers matter
        </div>
      </Card>
      {/* line 2: two odds make even; one or three odds */}
      <Say x={960} y={190} center start={l2 + 6} end={l3} size={62}>
        <span style={{ color: ODD_D }}>odd</span> + <span style={{ color: ODD_D }}>odd</span> = <span style={{ color: EVN_D }}>even</span>
      </Say>
      <Card x={420} y={340} w={1080} start={wt(scene, 2, 'a line is odd', 0)} end={l3} style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.5, padding: '26px 40px' }}>
        <div style={{ opacity: ease(f, wt(scene, 2, 'one odd number', 0), 10) }}>
          <span style={{ color: ODD_D }}>1 odd</span> → odd sum <span style={{ color: OK }}>✓</span>
        </div>
        <div style={{ opacity: ease(f, wt(scene, 2, 'or three', 0), 10) }}>
          <span style={{ color: ODD_D }}>3 odds</span> → odd sum <span style={{ color: OK }}>✓</span>
        </div>
      </Card>
      {/* line 3: 1 + 2 + 4 = 7 */}
      <Tile n={1} x={sx + 20} y={330} size={130} o={ease(f, wt(scene, 3, 'one plus', 0), 10) * (1 - ease(f, l4, 10))} oddAt={wt(scene, 3, 'one odd number', 0)} />
      <Say x={sx + 190} y={345} start={wt(scene, 3, 'plus two', 0)} end={l4} size={80} color={C.muted}>+</Say>
      <Tile n={2} x={sx + 290} y={330} size={130} o={o3(wt(scene, 3, 'two plus', 0))} />
      <Say x={sx + 460} y={345} start={wt(scene, 3, 'plus four', 0)} end={l4} size={80} color={C.muted}>+</Say>
      <Tile n={4} x={sx + 560} y={330} size={130} o={o3(wt(scene, 3, 'four,', 0))} />
      <Say x={sx + 730} y={345} start={wt(scene, 3, 'which is', 0)} end={l4} size={80} color={C.muted}>=</Say>
      <Say x={sx + 830} y={322} start={wt(scene, 3, 'seven', 0)} end={l4} size={140} color={ODD_D} weight={900}>7</Say>
      <Tag x={sx + 20} y={540} start={wt(scene, 3, 'Just one odd', 0)} end={l4} size={50} color={ODD}>1 odd → odd sum</Tag>
      {/* line 4: the five odds */}
      {range(9).map((i) => {
        const n = i + 1;
        const odd = n % 2 === 1;
        const k = odd ? wt(scene, 4, ['one,', 'three,', 'five,', 'seven', 'nine.'][(n - 1) / 2], 0) : 0;
        return <Tile key={n} n={n} x={160 + i * 180} y={340} size={140} o={ease(f, wt(scene, 4, 'one to nine', 0), 10)} oddAt={odd ? k + 6 : undefined} greyAt={odd ? undefined : wt(scene, 4, 'the odds are', 0)} />;
      })}
      <Tag x={720} y={560} start={wt(scene, 4, 'five odds', 0)} size={64} color={ODD}>5 odds</Tag>
    </Bg>
  );
};

// ---------- sol1-build ----------
const FLY = (s: Scene, i: number, items: [number, string, number][]) => {
  const o: Record<number, { t0: number; t1: number; cell: number }> = {};
  for (const [n, ph, cell] of items) {
    const t0 = wt(s, i, ph, 0);
    o[n] = { t0, t1: t0 + 24, cell };
  }
  return o;
};
const S1B: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const fly = {
    ...FLY(scene, 1, [[1, 'put one', 0], [3, 'three and', 1], [5, 'five across', 2]]),
    ...FLY(scene, 3, [[7, 'Put both', 3], [9, 'under the', 6]]),
    ...FLY(scene, 5, [[2, 'two,', 4], [4, 'four,', 5], [6, 'six', 7], [8, 'eight.', 8]]),
  };
  fly[9] = { ...fly[9], t0: fly[9].t0 + 8, t1: fly[9].t1 + 8 };
  const tD = (i: number, ph: string) => wt(scene, i, ph, 0);
  const rowT = (r: number, text: string, at0: number): Entry => ({ at: at0, kind: 'tag', t: text, size: 36, mark: 'ok' });
  const sum = (t: string, a: number): Entry => ({ at: a, kind: 'odd', t, mark: 'ok' });
  const rows: Entry[][] = [
    [Q, rowT(0, '3 odds', tD(2, 'three odds')), sum('9', tD(6, 'nine,'))],
    [Q, rowT(1, '1 odd', tD(4, 'middle row')), sum('13', tD(6, 'thirteen,'))],
    [Q, rowT(2, '1 odd', tD(4, 'bottom row')), sum('23', tD(6, 'twenty-three.'))],
  ];
  const colTag = (a: number): Entry => ({ at: a, kind: 'tag', t: '1 odd', size: 38 });
  const cols: Entry[][] = [
    [Q, colTag(tD(2, 'each column')), { at: tD(3, 'three odds'), kind: 'tag', t: '3 odds', size: 38 }, sum('17', tD(6, 'seventeen,'))],
    [Q, colTag(tD(2, 'each column') + 5), sum('11', tD(6, 'eleven,'))],
    [Q, colTag(tD(2, 'each column') + 10), sum('17', tD(6, 'seventeen.'))],
  ];
  const e = L(7) - 10;
  const pieces: [string, number, string][] = [['1', 940, 'One plus'], ['+', 1015, 'plus one'], ['1', 1090, 'plus one'], ['+', 1165, 'plus three'], ['3', 1240, 'plus three'], ['=', 1330, 'makes five'], ['5', 1430, 'makes five']];
  const pw: Record<number, number> = { 0: 0, 1: 0, 2: 0.55, 3: 0.4, 4: 1, 5: 0, 6: 0.55 };
  return (
    <Bg>
      <Board tint={() => undefined} />
      <Sums rows={rows} cols={cols} />
      <Tiles fly={fly} oddAt={(n) => (n % 2 ? -1 : undefined)} pulse={(n) => (n === 7 ? tD(3, 'Seven') : n === 9 ? tD(3, 'nine must') : undefined)} />
      {/* line 0: the goal */}
      <Say x={910} y={160} start={tD(0, 'all six')} end={L(2)} size={54}>all <span style={{ color: VIO }}>6</span> sums odd</Say>
      <Say x={910} y={245} start={tD(0, 'every row')} end={L(2)} size={54}>every row: <span style={{ color: ODD_D }}>1</span> or <span style={{ color: ODD_D }}>3</span> odds</Say>
      <Say x={910} y={330} start={tD(0, 'five in total')} end={L(2)} size={54}><span style={{ color: ODD_D }}>5</span> odds in total</Say>
      {/* line 1: 1 + 1 + 3 = 5 */}
      {pieces.map(([t, x, ph], k) => (
        <Say key={k} x={x} y={450} start={tD(1, ph) + (k === 1 || k === 3 ? 0 : 0) + (ph === 'plus one' && t === '1' ? 8 : 0) + (ph === 'plus three' && t === '3' ? 8 : 0) + (ph === 'makes five' && t === '5' ? 8 : 0)} end={L(3)} size={100} weight={900} color={t === '+' || t === '=' ? C.muted : ODD_D}>{t}</Say>
      ))}
      {/* line 4 */}
      <Say x={910} y={560} start={tD(4, 'One odd each')} end={L(6)} size={54}><span style={{ color: ODD_D }}>1 odd</span> in each</Say>
      {/* line 6 */}
      <Say x={910} y={160} start={tD(6, 'All six')} end={L(7)} size={64} weight={900} color={OK}>6 of 6 odd</Say>
      {/* line 7: the answer */}
      <ChoiceRow x={900} y={160} items={CH} size={56} start={() => L(7)} pulse={(i) => (i === 4 ? tD(7, 'Choice E') : 99999)} />
      <Confetti x={1400} y={480} start={tD(7, 'six!') + 4} seed={7} />
      <Badge x={1400} y={470} start={tD(7, 'six!') + 4} text="6" />
      <Chime at={endOf(scene, 7) - 4} />
      <div style={{ opacity: 0 * f }} />
    </Bg>
  );
};

// ---------- sol2 ----------
const MAP_X = (c: number) => 1110 + c * 180;
const MAP_Y = (r: number) => 290 + r * 150;
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const t = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const tP = t(6, 'plus sign');
  const plus = f >= tP;
  const tint = (r: number, c: number) => {
    const inL = r === 0 || c === 0;
    const inP = r === 1 || c === 1;
    if (!plus) return inL ? { at: r === 0 ? t(3, 'one whole row') : t(3, 'one whole column') } : undefined;
    return inP ? { at: inL ? -1 : tP } : undefined;
  };
  const odd = (a: number): Entry => ({ at: a, kind: 'odd', t: 'odd', size: 42 });
  const tag = (a: number, s: string): Entry => ({ at: a, kind: 'tag', t: s, size: 38 });
  const one = [t(1, 'One,'), t(1, 'one and'), t(1, 'one is')];
  const rows: Entry[][] = [
    [Q, odd(t(0, 'are odd')), tag(one[0], '1 odd'), tag(t(2, 'Two rows of three'), '3 odds'), tag(t(2, 'hold three'), '3 odds')],
    [Q, odd(t(0, 'are odd') + 4), tag(one[1], '1 odd'), tag(t(2, 'Two rows of three') + 8, '3 odds'), tag(t(2, 'one and'), '1 odd')],
    [Q, odd(t(0, 'are odd') + 8), tag(one[2], '1 odd')],
  ];
  const cols: Entry[][] = range(3).map((i) => [Q, odd(t(0, 'are odd') + 12 + 4 * i)]);
  const eqY = 330, eqS = 96;
  const e1: [string, number, number, string][] = [['1', 940, one[0], '#'], ['+', 1010, one[1], ''], ['1', 1080, one[1] + 8, '#'], ['+', 1150, one[2] - 4, ''], ['1', 1220, one[2], '#'], ['=', 1300, t(1, 'only three odd numbers'), ''], ['3', 1380, t(1, 'only three odd numbers') + 6, '#']];
  const e2: [string, number, number, string][] = [['3', 940, t(2, 'Two rows of three', 0.8), '#'], ['+', 1010, t(2, 'Two rows of three', 0.9), ''], ['3', 1080, t(2, 'Two rows of three', 1), '#'], ['=', 1150, t(2, 'six odd numbers'), ''], ['6', 1230, t(2, 'six odd numbers') + 6, '#']];
  const sh = t(4, 'shared square');
  const e3: [string, number, number, string][] = [['3', 930, t(4, 'Three plus'), '#'], ['+', 995, t(4, 'Three plus', 0.8), ''], ['3', 1060, t(4, 'plus three', 0.5), '#'], ['−', 1125, t(4, 'minus'), ''], ['=', 1445, t(4, 'is five'), ''], ['5', 1525, t(4, 'is five') + 6, '#']];
  const mapStart = t(5, 'Three rows', 0);
  const mapEnd = t(5, 'nine odd maps', 0);
  return (
    <Bg>
      <Board tint={tint} pulse={(r, c) => (r === 0 && c === 0 ? t(4, 'one square') : undefined)} />
      <Sums rows={rows} cols={cols} />
      <Say x={910} y={160} start={t(0, 'all six lines')} end={L(1)} size={54}>Suppose all <span style={{ color: VIO }}>6</span> lines are odd</Say>
      {e1.map(([s, x, a], k) => <Say key={`a${k}`} x={x} y={eqY} start={a} end={L(2)} size={eqS} weight={900} color={s === '1' || s === '3' ? ODD_D : C.muted}>{s}</Say>)}
      <Tag x={1000} y={470} start={t(1, 'Too few')} end={L(2)} color={ERR} size={52}>too few ✗</Tag>
      {e2.map(([s, x, a], k) => <Say key={`b${k}`} x={x} y={eqY} start={a} end={L(3)} size={eqS} weight={900} color={s === '3' || s === '6' ? ODD_D : C.muted}>{s}</Say>)}
      <Tag x={1000} y={470} start={t(2, 'Too many')} end={L(3)} color={ERR} size={52}>too many ✗</Tag>
      <Say x={910} y={200} start={t(3, 'one whole row')} end={L(4)} size={54}><span style={{ color: ODD_D }}>one whole row</span></Say>
      <Say x={910} y={290} start={t(3, 'one whole column')} end={L(4)} size={54}><span style={{ color: ODD_D }}>one whole column</span></Say>
      {e3.map(([s, x, a], k) => <Say key={`c${k}`} x={x} y={eqY} start={a} end={L(5)} size={eqS} weight={900} color={s === '3' || s === '5' ? ODD_D : C.muted}>{s}</Say>)}
      <Tag x={1205} y={eqY + 14} start={sh} end={L(5)} color={VIO} size={44}>shared</Tag>
      <Tag x={1000} y={470} start={t(4, 'five odds')} end={L(5)} color={ODD} size={56}>5 odds ✓</Tag>
      {/* line 5: nine maps */}
      <Say x={910} y={160} start={mapStart} size={50}>
        <span style={{ color: VIO }}>3</span> rows × <span style={{ color: VIO }}>3</span> columns
      </Say>
      <Say x={1440} y={160} start={mapEnd} size={50} weight={900} color={OK}>= 9 maps</Say>
      {range(9).map((k) => {
        const r = Math.floor(k / 3), c = k % 3;
        return <MiniMap key={k} x={MAP_X(c)} y={MAP_Y(r)} s={125} r={r} c={c} at={mapStart + 4 + Math.round(((mapEnd - mapStart) * k) / 9)} hi={(k === 0 ? t(5, 'Every one') : k === 4 ? tP : undefined)} />;
      })}
      <Card x={910} y={745} w={940} start={t(7, 'every answer grid')} style={{ fontSize: 38, fontWeight: 800, textAlign: 'center', lineHeight: 1.25, padding: '12px 20px', whiteSpace: 'nowrap' }}>
        Want <span style={{ color: VIO }}>every</span> grid that works? Work backwards
      </Card>
    </Bg>
  );
};

// ---------- parity ----------
const FIN = [1, 3, 5, 7, 2, 4, 9, 6, 8];
const Fade2: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Par: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const t = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const od = (txt: string, a: number): Entry[] => [Q, { at: a, kind: 'odd', t: txt }];
  const rs = t(0, 'row sums');
  return (
    <Bg>
      <Board vals={FIN} />
      <Sums
        rows={[od('9', rs), od('13', rs + 5), od('23', rs + 10)]}
        cols={range(3).map(() => [Q, { at: t(2, 'the columns'), kind: 'hi', t: '?' } as Entry])}
      />
      <Eq x={910} y={150} start={t(0, 'one to nine')} end={L(2)} tex="1+2+\cdots+9" size={80} />
      <Eq x={1560} y={150} start={t(0, 'forty-five')} end={L(2)} tex="=\ 45" size={80} color={ODD_D} />
      <Say x={910} y={300} start={t(1, 'Forty-five is odd')} end={L(2)} size={64} weight={900} color={ODD_D}>45 is odd</Say>
      <Say x={910} y={400} start={t(1, 'An odd total')} end={L(2)} size={44}>odd total → odd count of odd parts</Say>
      <Tag x={910} y={500} start={t(1, 'one or three rows')} end={L(2)} color={ODD} size={54}>1 or 3 rows are odd</Tag>
      {/* line 2 */}
      <Say x={910} y={180} start={t(2, 'One or three,')} size={64} weight={900}><span style={{ color: ODD_D }}>(1 or 3)</span></Say>
      <Say x={1230} y={180} start={t(2, 'plus')} size={64} weight={900} color={C.muted}>+</Say>
      <Say x={1310} y={180} start={t(2, 'plus one or three')} size={64} weight={900}><span style={{ color: ODD_D }}>(1 or 3)</span></Say>
      <Say x={910} y={300} start={t(2, 'always even')} size={64} weight={900}><span style={{ color: EVN_D }}>always even</span></Say>
      <Say x={910} y={420} start={t(2, 'two,')} size={100} weight={900} color={VIO}>2</Say>
      <Say x={1030} y={420} start={t(2, 'four')} size={100} weight={900} color={VIO}>4</Say>
      <Say x={1150} y={420} start={t(2, 'or six')} size={100} weight={900} color={VIO}>6</Say>
    </Bg>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ cur: [number, number][]; struck: [number, number][] }> = ({ cur, struck }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((v, i) => {
        const sk = struck.find(([k]) => k === i);
        const sp = sk ? ease(f, sk[1], 10) : 0;
        const cu = cur.some(([k, a]) => k === i && f >= a) && !(sk && f > sk[1] + 40) ? 1 : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 900 + i * 172, top: 150, width: 152, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '10px 0', fontSize: 52, fontWeight: 800, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${sp > 0.5 ? ERR : cu ? VIO : 'transparent'}`, opacity: 1 - 0.45 * sp }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
            {sp > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: ERR, transform: `scaleX(${sp}) rotate(-8deg)` }} />}
          </div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const t = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const oddOk = (a: number, s = 'odd'): Entry[] => [Q, { at: a, kind: 'odd', t: s, mark: 'ok', size: 44 }];
  const GRID3 = [1, 3, 5, 7, 2, 4, 6, 9, 8];
  const ORD = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const a3 = t(4, 'Only the middle');
  return (
    <Bg>
      <TrapRow cur={[[3, L(0)], [1, L(1)], [2, L(2)], [0, L(3)]]} struck={[[3, t(0, 'never possible')], [1, L(2) - 6], [2, L(3) - 6], [0, L(6) - 6]]} />
      {/* line 0 */}
      <Fade2 a={-1} b={L(1)}>
        <Board />
        <Sums rows={range(3).map(() => [Q])} cols={range(3).map(() => [Q])} />
        <Say x={910} y={300} start={t(0, 'never possible')} end={L(1)} size={58} color={ERR} weight={900}>5 odd sums: never</Say>
        <Say x={910} y={400} start={t(0, "three isn't")} end={L(1)} size={58} color={ERR} weight={900}>3 odd sums: never</Say>
      </Fade2>
      {/* line 1 */}
      <Fade2 a={L(1)} b={L(2)}>
        <Board vals={FIN} />
        <Sums rows={[oddOk(t(1, 'counted only')), oddOk(t(1, 'counted only') + 6), oddOk(t(1, 'counted only') + 12)]} cols={range(3).map(() => [Q, { at: t(1, "Don't forget"), kind: 'hi', t: '?' } as Entry])} />
        <Say x={910} y={300} start={t(1, 'only the rows')} end={L(2)} size={58} weight={900} color={ODD_D}>3 rows counted</Say>
        <Say x={910} y={400} start={t(1, 'the columns!')} end={L(2)} size={58} weight={900} color={VIO}>don't forget the columns</Say>
      </Fade2>
      {/* line 2 */}
      <Fade2 a={L(2)} b={L(3)}>
        <Board vals={GRID3} tint={(r, c) => ((r === 1 && c === 0) || (r === 2 && c === 1) ? { at: t(2, 'seven and nine'), kind: 'ring' } : undefined)} />
        <Sums
          rows={[oddOk(L(2) + 4), oddOk(L(2) + 8), oddOk(L(2) + 12)]}
          cols={[
            [Q, { at: t(2, 'Two columns'), kind: 'even', t: '14', mark: 'x' }],
            [Q, { at: t(2, 'Two columns') + 6, kind: 'even', t: '14', mark: 'x' }],
            [Q, { at: t(2, 'Two columns') + 12, kind: 'odd', t: '17', mark: 'ok' }],
          ]}
        />
        <Say x={910} y={300} start={t(2, 'seven and nine')} end={L(3)} size={54} weight={900} color={VIO}>7 and 9 in different columns</Say>
        <Say x={910} y={400} start={t(2, 'Two columns')} end={L(3)} size={58} weight={900} color={EVN_D}>2 columns turn even</Say>
      </Fade2>
      {/* line 3 */}
      <Fade2 a={L(3)} b={L(5)}>
        <Board vals={ORD} valAt={() => t(3, 'writing')} tint={(r, c) => (r === 1 || c === 1 ? { at: t(4, 'both fifteen') } : undefined)} />
        <Sums
          rows={[
            [Q, { at: a3, kind: 'even', t: '6' }],
            [Q, { at: a3, kind: 'odd', t: '15' }, { at: t(4, 'both fifteen'), kind: 'odd', t: '15', mark: 'ok' }],
            [Q, { at: a3, kind: 'even', t: '24' }],
          ]}
          cols={[
            [Q, { at: a3, kind: 'even', t: '12' }],
            [Q, { at: a3, kind: 'odd', t: '15' }, { at: t(4, 'both fifteen'), kind: 'odd', t: '15', mark: 'ok' }],
            [Q, { at: a3, kind: 'even', t: '18' }],
          ]}
        />
        <Say x={910} y={300} start={t(4, 'Only the middle')} end={L(5)} size={54} weight={900} color={ODD_D}>middle row + middle column</Say>
        <Say x={910} y={400} start={t(4, 'are odd')} end={L(5)} size={58} weight={900} color={VIO}>just 2 odd lines</Say>
      </Fade2>
      {/* line 4 */}
      <Fade2 a={L(5)} b={L(6)}>
        <Board tint={(r, c) => (r === 0 || c === 0 ? { at: t(5, 'all three numbers') } : undefined)} />
        <Sums
          rows={[[Q, { at: t(5, 'all three numbers'), kind: 'tag', t: '3 odds', size: 38, mark: 'ok' }], [Q], [Q]]}
          cols={[[Q, { at: t(5, 'all three numbers') + 6, kind: 'tag', t: '3 odds', size: 38 }], [Q], [Q]]}
        />
        <Say x={910} y={300} start={t(5, 'needs all three')} end={L(6)} size={54} weight={900} color={ODD_D}>needs all 3 numbers odd?</Say>
        <Say x={910} y={400} start={t(5, 'stop at two')} end={L(6)} size={58} weight={900} color={VIO}>only 2 lines qualify</Say>
      </Fade2>
      {/* line 5 */}
      <Card x={490} y={320} w={940} start={t(6, 'For odd and even')} style={{ textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.3 }}>
        <div>Odd or even question?</div>
        <div style={{ color: C.muted }}>Forget the <span style={{ color: EVN_D }}>evens</span>.</div>
        <div style={{ opacity: ease(useCurrentFrame(), t(6, 'follow the odds'), 10) }}>Follow the <span style={{ color: ODD_D }}>odds</span>.</div>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Board />
    <Sums rows={range(3).map(() => [Q])} cols={range(3).map(() => [Q])} />
    <Card x={900} y={160} w={960} start={at(scene, 1, 0.1)} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '28px 34px' }}>
      Most rows and columns with an <span style={{ color: EVN_D }}>EVEN</span> sum?
    </Card>
    <Tiles show={-1} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Board />
    <Sums rows={range(3).map(() => [Q])} cols={range(3).map(() => [Q])} />
    <Card x={900} y={150} w={960} start={-5} style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '20px 30px' }}>
      Most rows and columns with an <span style={{ color: EVN_D }}>EVEN</span> sum?
    </Card>
    <Countdown scene={scene} seconds={5} x={1530} y={640} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const t = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const fly = {
    ...FLY(scene, 2, [[1, 'Put one', 0], [3, 'and three', 1], [5, 'five and', 3], [7, 'seven in', 4], [9, 'nine bottom', 8]]),
    ...Object.fromEntries(([[2, 2], [4, 5], [6, 6], [8, 7]] as [number, number][]).map(([n, cell], k) => [n, { t0: L(3) + 2 + k * 3, t1: L(3) + 26 + k * 3, cell }])),
  };
  const sum = (kind: 'even' | 'odd', s: string, a: number): Entry[] => [Q, { at: a, kind, t: s, mark: kind === 'even' ? 'ok' : undefined }];
  return (
    <Bg>
      <Board />
      <Sums
        rows={[sum('even', '6', t(3, 'six,')), sum('even', '16', t(3, 'sixteen,')), sum('odd', '23', t(3, 'twenty-three.'))]}
        cols={[sum('even', '12', t(3, 'twelve,')), sum('even', '18', t(3, 'eighteen,')), sum('odd', '15', t(3, 'fifteen.'))]}
      />
      <Tiles fly={fly} oddAt={(n) => (n % 2 ? -1 : undefined)} />
      <Say x={910} y={160} start={t(0, 'An even line')} end={L(1)} size={54}>even line: <span style={{ color: EVN_D }}>0</span> or <span style={{ color: EVN_D }}>2</span> odds</Say>
      <Say x={910} y={250} start={t(0, 'to five')} end={L(1)} size={54}>never add up to <span style={{ color: ODD_D }}>5</span></Say>
      <Tag x={910} y={350} start={t(0, 'some row is odd')} end={L(1)} color={ODD} size={52}>some row is odd</Tag>
      <Say x={910} y={160} start={t(1, 'one or three rows')} end={L(3)} size={54}><span style={{ color: ODD_D }}>1</span> or <span style={{ color: ODD_D }}>3</span> rows are odd</Say>
      <Say x={910} y={250} start={t(1, 'at most two rows')} end={L(3)} size={54}>at most <span style={{ color: EVN_D }}>2</span> even rows</Say>
      <Say x={910} y={340} start={t(1, 'at most two columns')} end={L(3)} size={54}>at most <span style={{ color: EVN_D }}>2</span> even columns</Say>
      <Tag x={910} y={160} start={t(3, 'Four even sums')} size={54} color={EVN}>4 even sums</Tag>
      <Confetti x={1400} y={470} start={t(3, 'four', 0) + 0} seed={11} />
      <Badge x={1400} y={470} start={t(3, 'is four', 0) + 14} text="4" />
      <Chime at={endOf(scene, 3) - 4} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const steps: [string, string][] = [['Map the odds', 'map the odds'], ['Count them in each line', 'count them'], ['Check what the totals allow', 'check what']];
  return (
    <Bg>
      <Card x={240} y={180} w={1440} start={at(scene, 0, 0.05)} color={VIO} style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '34px 44px' }}>
        A line's sum is <span style={{ color: ODD_D }}>odd</span> exactly when it holds an <span style={{ color: ODD_D }}>odd number</span> of odd numbers
      </Card>
      {steps.map(([s, ph], k) => (
        <Tag key={k} x={960} y={470 + k * 100} center start={t(1, ph)} size={52} color={[ODD, VIO, OK][k]}>{s}</Tag>
      ))}
      <div style={{ opacity: 0 * f }} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': S1R,
  'sol1-build': S1B,
  sol2: S2,
  parity: Par,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: empty 3x3 grid with six "?" sums, tiles 1-9 ----------
export const Thumb: React.FC = () => {
  const s = 128, gp = 10, x0 = 30, y0 = 40;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How many</span>, <span key="b">odd sums?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        {range(3).flatMap((r) =>
          range(3).map((c) => <rect key={`${r}${c}`} x={x0 + c * (s + gp)} y={y0 + r * (s + gp)} width={s} height={s} rx={20} fill="#fff" stroke="#c4cad6" strokeWidth={6} />),
        )}
        {range(3).map((r) => (
          <g key={`r${r}`}>
            <rect x={x0 + 3 * s + 2 * gp + 22} y={y0 + r * (s + gp) + 24} width={110} height={80} rx={20} fill="none" stroke={ODD} strokeWidth={6} strokeDasharray="12 10" />
            <text x={x0 + 3 * s + 2 * gp + 77} y={y0 + r * (s + gp) + 82} fontSize={56} fontWeight={900} textAnchor="middle" fill={ODD_D}>?</text>
          </g>
        ))}
        {range(3).map((c) => (
          <g key={`c${c}`}>
            <rect x={x0 + c * (s + gp) + 14} y={y0 + 3 * s + 2 * gp + 20} width={100} height={76} rx={20} fill="none" stroke={ODD} strokeWidth={6} strokeDasharray="12 10" />
            <text x={x0 + c * (s + gp) + 64} y={y0 + 3 * s + 2 * gp + 76} fontSize={54} fontWeight={900} textAnchor="middle" fill={ODD_D}>?</text>
          </g>
        ))}
        {range(9).map((i) => (
          <g key={`t${i}`}>
            <rect x={30 + i * 66} y={560} width={58} height={58} rx={12} fill="#fff" stroke={(i + 1) % 2 ? ODD : '#c4cad6'} strokeWidth={5} />
            <text x={30 + i * 66 + 29} y={603} fontSize={38} fontWeight={900} textAnchor="middle" fill={C.ink}>{i + 1}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
