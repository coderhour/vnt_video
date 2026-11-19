import { AbsoluteFill, Audio, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Arc, At, Badge, Eq, GA, GB, GC, INK, PairGrid, Pal, Signs, Terms, tileX, we, wf, wgap, lineEnd } from './kit';
import { Card, Chime, ChoiceRow, DT, ERR, Fx, MarkIcon, OK, Rw, SLUG, TICK, Tag, Vis } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const SOFT = '#cfd5e2';

const QCard: React.FC<{ a?: number; b?: number; c?: number; d?: number; y?: number; w?: number; size?: number; x?: number; start?: number; both?: boolean }> = ({ a = 1e9, b = 1e9, c = 1e9, y = 150, w = 1680, size = 54, x = 120, start = -99, both = true }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: '22px 40px', textAlign: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    {both && (
      <>
        A palindrome <Mark on={a}>reads the same forward and backward</Mark>.{' '}
      </>
    )}
    How many <Mark on={b}>five-digit</Mark> palindromes are <Mark on={c}>divisible by 11</Mark>?
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'Eleven never');
  const k = Math.floor((f - t0) / 4);
  const flick = k >= 0 && k < 10;
  return (
    <Bg>
      <Pal cx={900} y={430} t={['1', '6', flick ? String(k) : '?', '6', '1']} w={150} h={180} size={100} gap={20} bgs={[undefined, undefined, flick ? '#fff' : 'rgba(245,159,10,0.18)', undefined, undefined]} />
      <Tag x={1470} y={400} start={-99} color={C.violet} size={64}>÷ 11</Tag>
      {flick && <MarkIcon ok={false} size={70} x={tileX(900, 2, 150, 20) + 40} y={290} start={t0 + k * 4} />}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard a={wf(scene, 0, 'reads the same')} b={wf(scene, 1, 'five-digit')} c={wf(scene, 1, 'divisible')} y={170} start={-99} />
    <ChoiceRow cx={960} y={470} size={64} starts={-99}
      pulse={[wf(scene, 2, 'seventy-four'), wf(scene, 2, 'eighty-one'), wf(scene, 2, 'eighty-two'), wf(scene, 2, 'eighty-six'), wf(scene, 2, 'ninety')]} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 960;
  const y = 400;
  const s0 = wf(scene, 0, 'a, b, c, b, a');
  const e0 = we(scene, 0, 'a, b, c, b, a');
  const ex0 = wf(scene, 0, 'one, two, three');
  const ex1 = we(scene, 0, 'two, one');
  const zero = wf(scene, 1, "can't be zero");
  const ex = ['1', '2', '3', '2', '1'];
  const exOut = zero - 4;
  return (
    <Bg>
      <ChoiceRow cx={1250} y={150} size={40} starts={-99} />
      <Pal cx={cx} y={y} t={['a', 'b', 'c', 'b', 'a']} starts={range(5).map((i) => s0 + Math.round(((e0 - s0) * i) / 5))} />
      <Arc cx={cx} y={y} i={0} j={4} start={e0} color={GA} depth={70} />
      <Arc cx={cx} y={y} i={1} j={3} start={e0 + 10} color={GB} depth={44} />
      {/* example 1 2 3 2 1 */}
      <Vis a={ex0 - 4} b={exOut}>
        {ex.map((t, i) => (
          <DT key={i} x={cx + (i - 2) * 92} y={650} w={80} h={92} size={56} t={t} color={['#0cc281', '#7b61ff', '#f59f0a', '#7b61ff', '#0cc281'][i]} border={['#0cc281', '#7b61ff', '#f59f0a', '#7b61ff', '#0cc281'][i]} start={ex0 + Math.round(((ex1 - ex0) * i) / 5)} />
        ))}
      </Vis>
      {/* leading zero */}
      <Vis a={zero}>
        {['0', '', '', '', '0'].map((t, i) => (
          <DT key={i} x={cx + (i - 2) * 92} y={650} w={80} h={92} size={56} t={t || ''} color="#9aa3ad" bg="#eceef3" dashed={t === ''} border="#c4cad6" />
        ))}
        <div style={{ position: 'absolute', left: cx - 2 * 92 - 52, top: 650 - 3, width: 104, height: 6, background: ERR, borderRadius: 3 }} />
        <MarkIcon ok={false} size={64} x={cx - 2 * 92 - 100} y={612} start={zero + 6} />
      </Vis>
      <Tag x={tileX(cx, 0)} y={250} c start={zero} color={ERR} size={48}>a ≠ 0</Tag>
      <Tag x={cx + 340} y={620} start={wf(scene, 1, "isn't five")} color={ERR} size={44}>not 5 digits</Tag>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard y={150} x={120} w={1180} size={50} start={0} both={false} />
    <ChoiceRow cx={700} y={470} size={46} starts={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: the eleven rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 960;
  const y = 420;
  const sp0 = wf(scene, 0, 'add and subtract');
  const sp1 = we(scene, 0, 'in turn');
  const signStarts = range(5).map((i) => sp0 + Math.round(((sp1 - sp0) * i) / 5));
  const l2 = at(scene, 2, 0);
  const tr0 = wf(scene, 2, 'one, two, two');
  const tr1 = we(scene, 2, 'two, two, one');
  const dig = ['1', '2', '2', '2', '1'];
  const filled = f >= tr0 - 2;
  return (
    <Bg>
      <Tag x={720} y={150} start={wf(scene, 0, 'test for eleven')} color={C.violet} size={52}>Test for 11</Tag>
      <Pal cx={cx} y={y} t={filled ? dig : ['', '', '', '', '']} w={130} h={150} dashed={!filled} starts={filled ? range(5).map((i) => tr0 + Math.round(((tr1 - tr0) * i) / 5)) : [wf(scene, 0, 'add and'), wf(scene, 0, 'add and'), wf(scene, 0, 'add and'), wf(scene, 0, 'add and'), wf(scene, 0, 'add and')]} />
      <Signs cx={cx} y={300} starts={signStarts} />
      <Vis a={at(scene, 1, 0)} b={l2}>
        <Card x={160} y={600} w={1600} start={at(scene, 1, 0.05)} style={{ textAlign: 'center', fontSize: 58, fontWeight: 800, padding: '18px 20px', lineHeight: 1.35 }}>
          <Fx start={at(scene, 1, 0.05)}>Land on 0, 11, −11, or any multiple of 11</Fx>
          <br />
          <Fx start={wf(scene, 1, 'then eleven')} style={{ color: GA }}>→ 11 divides the number</Fx>
        </Card>
      </Vis>
      <Vis a={l2 - 2}>
        <Terms cx={cx} y={600} size={80} items={[
          { s: '1', start: wf(scene, 2, 'One minus') },
          { s: '− 2', start: wf(scene, 2, 'minus two', 6) },
          { s: '+ 2', start: wf(scene, 2, 'plus two,') },
          { s: '− 2', start: wf(scene, 2, 'minus two', 6, 'plus two') },
          { s: '+ 1', start: wf(scene, 2, 'plus one') },
          { s: '= 0', start: wf(scene, 2, 'is zero') },
        ]} />
        <Rw x={cx - 260} y={720} c={false} gap={20} style={{ left: cx - 270, opacity: ease(f, we(scene, 2, 'is zero', 4), 10) }}>
          <MarkIcon ok size={60} />
          <span style={{ fontSize: 52, fontWeight: 800, color: OK }}>a multiple of 11</span>
        </Rw>
      </Vis>
    </Bg>
  );
};

// ---------- Solution 1: the score ----------
const SolScore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 960;
  const l2 = at(scene, 2, 0);
  const s = (p: string, o = 0, after?: string) => wf(scene, 0, p, o, after);
  const r1: { s: string; start: number }[] = [
    { s: 'a', start: s('a minus b') },
    { s: '− b', start: s('minus b') },
    { s: '+ c', start: s('plus c') },
    { s: '− b', start: s('minus b', 0, 'plus c') },
    { s: '+ a', start: s('plus a') },
  ];
  const sg0 = s('a minus b');
  const sg1 = we(scene, 0, 'plus a');
  return (
    <Bg>
      <Pal cx={cx} y={290} t={['a', 'b', 'c', 'b', 'a']} start={-99} />
      <Signs cx={cx} y={170} starts={range(5).map((i) => sg0 + Math.round(((sg1 - sg0) * i) / 5))} />
      <Vis b={l2}>
        <Terms cx={cx} y={500} size={84} items={r1} />
      </Vis>
      <Vis a={at(scene, 1, 0)} b={l2}>
        <Terms cx={cx} y={620} size={84} items={[
          { s: '2a', start: wf(scene, 1, 'two a') },
          { s: '− 2b', start: wf(scene, 1, 'minus two b') },
          { s: '+ c', start: wf(scene, 1, 'plus c') },
        ]} />
        <Tag x={1400} y={585} start={wf(scene, 1, 'the score')} color={C.violet} size={46}>score</Tag>
      </Vis>
      <Vis a={l2}>
        <Terms cx={cx} y={500} size={84} items={[
          { s: '2a − 2b', start: wf(scene, 2, 'Two a minus') },
          { s: '= 2(a − b)', start: wf(scene, 2, 'is two times') },
        ]} />
        <Tag x={1160} y={548} c start={wf(scene, 2, 'the difference')} color={C.violet} size={42}>difference</Tag>
        <div style={{ position: 'absolute', left: cx - 380, top: 690, width: 760, textAlign: 'center', border: `6px solid ${GA}`, borderRadius: 24, background: '#fff', padding: '8px 0', opacity: ease(f, wf(scene, 2, 'So the score'), 14) }}>
          <Eq s="score = 2(a − b) + c" size={68} />
        </div>
      </Vis>
    </Bg>
  );
};

// ---------- Solution 1: the table ----------
const LX = { d: 100, c: 290, s: 770, band: 80, bw: 840 };
const RX = { d: 1010, c: 1215, s: 1690, band: 990, bw: 880 };
const rowY = (right: boolean, j: number) => 275 + 52 * j + (j > (right ? 4 : 6) ? 52 : 0) + 26;
type Cell = { s: string; start: number; color?: string; end?: number };
const TRow: React.FC<{ right?: boolean; j: number; diff: Cell; c?: Cell[]; score?: Cell; ann?: { s: string; start: number; line: 1 | 2; dx: number }[]; pill?: number; band?: number }> = ({ right, j, diff, c = [], score, ann = [], pill, band }) => {
  const X = right ? RX : LX;
  const y = rowY(!!right, j);
  const f = useCurrentFrame();
  return (
    <>
      {band !== undefined && (
        <div style={{ position: 'absolute', left: X.band, top: y - 30, width: X.bw, height: 112, borderRadius: 20, background: 'rgba(239,67,67,0.10)', border: `4px solid ${ERR}`, opacity: ease(f, band, 10) }} />
      )}
      <At x={X.d} y={y} s={diff.s} size={50} start={diff.start} color={diff.color} />
      {c.map((q, i) => <At key={i} x={X.c + (i === 0 ? 0 : 0)} y={y} s={q.s} size={48} start={q.start} color={q.color} />)}
      {score && <At x={X.s} y={y} s={score.s} size={50} start={score.start} />}
      {ann.map((q, i) => <At key={i} x={X.c + q.dx} y={y + (q.line === 2 ? 52 : 0)} s={q.s} size={44} start={q.start} color={ERR} />)}
      {pill !== undefined && (
        <Tag x={X.c + 330} y={y + 52 - 26} start={pill} color={ERR} size={36}>STUCK</Tag>
      )}
    </>
  );
};
const TableHead: React.FC<{ right?: boolean; start: number }> = ({ right, start }) => {
  const X = right ? RX : LX;
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, start, 12) }}>
      <At x={X.d} y={245} s="difference" size={34} color={C.muted} />
      <At x={X.c} y={245} s="middle digit" size={34} color={C.muted} />
      <At x={X.s} y={245} s="score" size={34} color={C.muted} />
      <div style={{ position: 'absolute', left: X.d - 10, top: 270, width: right ? 840 : 800, height: 4, background: C.line }} />
    </div>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0, after?: string) => wf(scene, i, p, o, after);
  const l1 = at(scene, 1, 0);
  const l6 = at(scene, 6, 0);
  const diffs3 = [2, 3, 4, 5];
  const cs3 = ['7', '5', '3', '1'];
  const w3 = [w(3, 'Seven'), w(3, 'five', 0, 'Seven'), w(3, 'three'), w(3, 'one', 0, 'three')];
  const c5 = ['8', '6', '4'];
  const w5 = [w(5, 'eight', 0, 'equal to'), w(5, 'six', 0, 'equal to'), w(5, 'four', 0, 'equal to')];
  const rc = ['2', '4', '6', '8'];
  const w6 = [w(6, 'two', 0, 'equal to'), w(6, 'four', 0, 'equal to'), w(6, 'six', 0, 'equal to'), w(6, 'eight', 0, 'equal to')];
  const c8 = ['1', '3', '5'];
  const w8 = [w(8, 'one', 0, 'equal to'), w(8, 'three', 0, 'equal to'), w(8, 'five', 0, 'equal to')];
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 780, top: 122, width: 760, textAlign: 'center', border: `6px solid ${GA}`, borderRadius: 24, background: '#fff', padding: '0', opacity: ease(f, 4, 14) }}>
        <Eq s="score = 2(a − b) + c" size={50} />
      </div>
      <TableHead start={w(0, 'make a table')} />
      <TableHead right start={at(scene, 6, 0)} />
      {/* L0: the range */}
      <Vis a={w(0, 'one minus nine')} b={l1}>
        <At x={120} y={380} s="1 − 9 = −8" size={64} start={w(0, 'one minus nine')} />
        <At x={120} y={470} s="9 − 0 = 9" size={64} start={w(0, 'nine minus zero')} />
        <Tag x={120} y={540} start={w(0, 'runs from')} color={C.violet} size={44}>difference: −8 … 9</Tag>
      </Vis>
      {/* L1 */}
      <TRow j={0} diff={{ s: '0', start: w(1, 'difference is zero') }} c={[{ s: 'c = 0', start: w(1, 'So c is zero') }]} score={{ s: '0', start: w(1, 'So c is zero') }} />
      {/* L2 */}
      <TRow j={1} diff={{ s: '1', start: w(2, 'Difference one') }} c={[{ s: '2 + c', start: w(2, 'two plus c') }]} score={{ s: '11', start: w(2, 'eleven') }} />
      <At x={LX.c + 150} y={rowY(false, 1)} s="→ c = 9" size={48} start={w(2, 'c is nine')} />
      {/* L3 */}
      {diffs3.map((d, i) => (
        <TRow key={d} j={d} diff={{ s: String(d), start: w3[i] }} c={[{ s: `c = ${cs3[i]}`, start: w3[i] }]} score={{ s: '11', start: w3[i] }} />
      ))}
      {[0, 1, 2].map((i) => (
        <Tag key={i} x={LX.c + 220} y={rowY(false, diffs3[i]) + 26 - 24} start={w3[i + 1]} color={C.violet} size={34}>−2</Tag>
      ))}
      {/* L4 stuck 6 */}
      <TRow j={6} diff={{ s: '6', start: w(4, 'Difference six') }} c={[{ s: '12 + c', start: w(4, 'twelve plus') }]} band={w(4, 'Eleven is')}
        ann={[{ s: '11 → too small', start: w(4, 'Eleven is'), line: 1, dx: 190 }, { s: '22 → c = 10 ✗', start: w(4, 'twenty-two'), line: 2, dx: 0 }]} pill={w(4, 'No digit')} />
      {/* L5 */}
      {[7, 8, 9].map((d, i) => (
        <TRow key={d} j={d} diff={{ s: String(d), start: w5[i] }} c={[{ s: `c = ${c5[i]}`, start: w5[i] }]} score={{ s: '22', start: w5[i] }} />
      ))}
      {/* L6 */}
      {[1, 2, 3, 4].map((d, i) => (
        <TRow key={d} right j={d - 1} diff={{ s: `−${d}`, start: w6[i] }} c={[{ s: `c = ${rc[i]}`, start: w6[i] }]} score={{ s: '0', start: w6[i] }} />
      ))}
      {/* L7 stuck -5 */}
      <TRow right j={4} diff={{ s: '−5', start: w(7, 'minus five') }} c={[{ s: '−10 + c', start: w(7, 'minus ten') }]} band={w(7, 'Zero needs')}
        ann={[{ s: '0 → c = 10 ✗', start: w(7, 'Zero needs'), line: 1, dx: 235 }, { s: '−11 → too low', start: w(7, 'minus eleven'), line: 2, dx: 0 }]} pill={w(7, 'Stuck again')} />
      {/* L8 */}
      {[6, 7, 8].map((d, i) => (
        <TRow key={d} right j={d - 1} diff={{ s: `−${d}`, start: w8[i] }} c={[{ s: `c = ${c8[i]}`, start: w8[i] }]} score={{ s: '−11', start: w8[i] }} />
      ))}
    </Bg>
  );
};

// ---------- Solution 1: count the pairs ----------
const G = { x0: 330, y0: 330, dx: 68, dy: 58 };
const gx = (b: number) => G.x0 + b * G.dx;
const gy = (a: number) => G.y0 + (a - 1) * G.dy;
const PairList: React.FC<{ pairs: [number, number][]; starts: number[]; x: number; y: number }> = ({ pairs, starts, x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, whiteSpace: 'nowrap' }}>
    {pairs.map(([a, b], i) => (
      <Fx key={i} start={starts[i]} style={{ fontSize: 50, fontWeight: 900, color: ERR }}>({a}, {b})</Fx>
    ))}
  </div>
);
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0, after?: string) => wf(scene, i, p, o, after);
  const p6: [number, number][] = [[6, 0], [7, 1], [8, 2], [9, 3]];
  const p5: [number, number][] = [[1, 6], [2, 7], [3, 8], [4, 9]];
  const s6 = [w(1, 'six zero'), w(1, 'seven one'), w(1, 'eight two'), w(1, 'nine three')];
  const s5 = [w(2, 'one six'), w(2, 'two seven'), w(2, 'three eight'), w(2, 'four nine')];
  const reds = [...p6.map(([a, b], i) => ({ a, b, at: s6[i] })), ...p5.map(([a, b], i) => ({ a, b, at: s5[i] }))];
  const l3 = at(scene, 3, 0);
  const reveal = wgap(scene, 3, 'minus eight is');
  const flash = w(2, "There's our");
  const pulse = f >= flash && f < flash + 40 ? 1 + 0.08 * Math.sin(((f - flash) / 40) * Math.PI * 4) : 1;
  const end = lineEnd(scene, 3);
  const ring = f >= flash && f < flash + 36;
  return (
    <Bg>
      {f >= reveal && <Confetti x={1700} y={380} start={reveal} seed={11} />}
      <PairGrid x0={G.x0} y0={G.y0} dx={G.dx} dy={G.dy} r={21} start={w(0, 'Digit a')} stagger={8} reds={reds} labelSize={48} rowLabels={w(0, 'one to nine')} colLabels={w(0, 'zero to nine')} />
      <At x={95} y={300} s="a" size={56} start={w(0, 'Digit a')} />
      <At x={600} y={195} s="b" size={56} start={w(0, 'digit b')} />
      <Vis a={w(0, 'Nine times ten')} b={l3}>
        <At x={1010} y={290} s="9 × 10" size={80} start={w(0, 'Nine times ten')} />
        <At x={1300} y={290} s="= 90" size={80} start={w(0, 'ninety pairs')} />
      </Vis>
      {/* the 90 stays for the final subtraction; we rebuild it in L3 */}
      <Vis a={w(1, 'The difference')} b={l3}>
        <Tag x={1010} y={380} start={w(1, 'is six')} color={ERR} size={44}>difference 6</Tag>
        <PairList pairs={p6} starts={s6} x={1010} y={450} />
        <Tag x={1010} y={525} start={w(1, 'Four stuck')} color={ERR} size={40}>4 stuck</Tag>
      </Vis>
      <Vis a={w(2, 'minus five')} b={l3}>
        <Tag x={1010} y={600} start={w(2, 'minus five')} color={ERR} size={44}>difference −5</Tag>
        <PairList pairs={p5} starts={s5} x={1010} y={670} />
        <div style={{ position: 'absolute', left: 1010, top: 748, display: 'flex', gap: 12, alignItems: 'center', transform: `scale(${pulse})`, transformOrigin: 'left center', opacity: ease(f, flash - 4, 8), outline: ring ? `5px solid ${GC}` : undefined, borderRadius: 14, padding: ring ? 4 : 0 }}>
          {['1', '6', '?', '6', '1'].map((t, i) => (
            <div key={i} style={{ width: 62, height: 70, borderRadius: 12, background: '#fff', border: `4px solid ${['#0cc281', '#7b61ff', '#f59f0a', '#7b61ff', '#0cc281'][i]}`, color: ['#0cc281', '#7b61ff', '#f59f0a', '#7b61ff', '#0cc281'][i], fontSize: 46, fontWeight: 900, textAlign: 'center', lineHeight: '62px', boxSizing: 'border-box' }}>{t}</div>
          ))}
        </div>
      </Vis>
      {/* L3 */}
      <Vis a={l3}>
        <At x={1010} y={290} s="4 + 4 = 8" size={80} start={w(3, 'Four plus four')} />
        <At x={1010} y={420} s="90 − 8 =" size={96} start={w(3, 'ninety minus')} />
        <At x={1420} y={420} s="82" size={96} start={reveal} color={OK} />
        <ChoiceRow cx={1450} y={560} size={46} starts={reveal} lit={2} litAt={w(3, 'Choice C')} />
      </Vis>
      <Badge x={1700} y={350} value="82" start={reveal + 4} size={220} />
      <Chime at={end} />
    </Bg>
  );
};

// ---------- Solution 2 ----------
const NL = { x0: 250, dx: 56, y: 400 };
const nlx = (i: number) => NL.x0 + i * NL.dx;
const Lock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={64} height={72} viewBox="0 0 64 72" style={{ position: 'absolute', left: x - 32, top: y - 36, opacity: ease(f, start, 10) }}>
      <path d="M16 32 V22 a16 16 0 0 1 32 0 V32" fill="none" stroke="#6b7280" strokeWidth={7} />
      <rect x={6} y={32} width={52} height={36} rx={9} fill="#6b7280" />
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0, after?: string) => wf(scene, i, p, o, after);
  const l1 = at(scene, 1, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const l6 = at(scene, 6, 0);
  const cx = 560;
  // L0: c steps
  const cs0 = w(0, 'raise c');
  const cstep = Math.max(0, Math.min(4, Math.floor((f - cs0) / 20)));
  const cShown = f >= cs0 ? String(cstep) : '?';
  const meter = f >= cs0 ? cstep + 1 : 0;
  // number line (L1-L3): 26 marks, window 5..14 (c = 0..9); violet ticks at 2, 13, 24
  const slide = ease(f, w(3, 'A pair is stuck'), 22);
  const win0 = interpolate(slide, [0, 1], [5, 3]);
  const winA = w(1, 'ten scores');
  const dashed = w(2, 'Pretend');
  const stuckRed = w(3, 'needs c');
  return (
    <Bg>
      <Vis b={l1}>
        <Pal cx={cx} y={330} t={['a', 'b', cShown === '?' ? '?' : cShown, 'b', 'a']} start={-99} bgs={[undefined, undefined, cShown === '?' ? 'rgba(245,159,10,0.18)' : '#fff', undefined, undefined]} />
        <Lock x={tileX(cx, 0)} y={210} start={w(0, 'Fix a')} />
        <Lock x={tileX(cx, 1)} y={210} start={w(0, 'Fix a')} />
        <Lock x={tileX(cx, 3)} y={210} start={w(0, 'Fix a')} />
        <Lock x={tileX(cx, 4)} y={210} start={w(0, 'Fix a')} />
        {/* score meter */}
        <div style={{ position: 'absolute', left: 1280, top: 135, fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, cs0, 10) }}>score</div>
        {range(5).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 1280, top: 540 - i * 66 - 50, width: 150, height: 56, borderRadius: 12, background: GA, opacity: i < meter ? 1 : 0.1 }} />
        ))}
        <Tag x={cx} y={610} c start={w(0, 'The score goes')} color={C.violet} size={50}>c + 1 → score + 1</Tag>
      </Vis>
      {/* number line */}
      <Vis a={l1} b={l4}>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          {range(26).map((i) => {
            const inWin = i >= Math.round(win0) && i <= Math.round(win0) + 9 && f >= winA;
            const extra = i === Math.round(win0) + 10 && f >= dashed;
            const mult = [2, 13, 24].includes(i) && f >= w(1, 'Multiples of');
            const redSlot = extra && f >= stuckRed && mult;
            return (
              <g key={i}>
                {mult && <rect x={nlx(i) - 6} y={NL.y - 52} width={12} height={104} rx={6} fill={GB} />}
                <circle cx={nlx(i)} cy={NL.y} r={extra ? 18 : 15} fill={redSlot ? ERR : inWin ? GA : extra ? '#fff' : SOFT} stroke={extra ? (redSlot ? ERR : GC) : 'none'} strokeWidth={5} strokeDasharray={extra ? '6 6' : undefined} />
              </g>
            );
          })}
        </svg>
        <Vis b={w(2, 'Pretend')}>
          <Tag x={nlx(9.5)} y={NL.y + 90} c start={winA} color={GA} size={42}>10 scores in a row</Tag>
          <Tag x={1450} y={NL.y + 90} c start={w(1, 'at most one')} color={C.violet} size={42}>at most one c</Tag>
        </Vis>
        <Tag x={nlx(7.5)} y={NL.y - 150} c start={w(1, 'eleven apart')} color={GB} size={42}>multiples of 11: 11 apart</Tag>
        <Vis a={dashed}>
          <Tag x={nlx(13)} y={NL.y + 170} c start={dashed} color={GC} size={42}>c = 10?</Tag>
        </Vis>
        <Vis a={w(2, 'eleven scores')} b={w(3, 'A pair is')}>
          <Tag x={nlx(10)} y={NL.y + 90} c start={w(2, 'eleven scores')} color={GA} size={42}>11 in a row</Tag>
          <Tag x={1450} y={NL.y + 170} c start={w(2, 'exactly one')} color={GB} size={42}>exactly one multiple of 11</Tag>
        </Vis>
        <Vis a={stuckRed}>
          <Tag x={nlx(13)} y={NL.y + 170} c start={stuckRed} color={ERR} size={42}>stuck: needs c = 10</Tag>
          <At x={960} y={680} c s="score = 2(a − b) + 10" size={72} start={w(3, 'That score')} />
        </Vis>
      </Vis>
      {/* L4 */}
      <Vis a={l4} b={l5}>
        <At x={560} y={380} c s="2(−8) + 10 = −6" size={64} start={w(4, 'minus eight')} />
        <At x={1340} y={380} c s="2(9) + 10 = 28" size={64} start={w(4, 'to nine')} />
        <Tag x={960} y={520} c start={w(4, 'minus six')} color={C.violet} size={56}>score: −6 … 28</Tag>
      </Vis>
      {/* L5 */}
      <Vis a={l5} b={l6}>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          {range(35).map((i) => {
            const v = i - 6;
            const X = 260 + (i * 1400) / 34;
            const ev = v % 2 === 0;
            const hit = (v === 0 || v === 22) && f >= (v === 0 ? w(5, 'zero or') : w(5, 'twenty-two'));
            return <circle key={i} cx={X} cy={330} r={hit ? 22 : 10} fill={hit ? GA : ev ? '#aab3c5' : '#fff'} stroke={hit ? GA : '#aab3c5'} strokeWidth={4} />;
          })}
          {[0, 22, 28, -6].map((v) => (
            <text key={v} x={260 + ((v + 6) * 1400) / 34} y={410} fontSize={48} fontWeight={800} textAnchor="middle" fill={INK}>{v === -6 ? '−6' : v}</text>
          ))}
          <text x={260 + (17 * 1400) / 34} y={410} fontSize={48} fontWeight={800} textAnchor="middle" fill={ERR} opacity={ease(f, w(5, "can't be"), 10)}>11</text>
          <g opacity={ease(f, w(5, "can't be"), 10)}>
            <path d={`M ${260 + (17 * 1400) / 34 - 24} 296 L ${260 + (17 * 1400) / 34 + 24} 344 M ${260 + (17 * 1400) / 34 + 24} 296 L ${260 + (17 * 1400) / 34 - 24} 344`} stroke={ERR} strokeWidth={8} strokeLinecap="round" />
          </g>
        </svg>
        <Tag x={1450} y={450} c start={w(5, 'always even')} color={C.violet} size={42}>always even</Tag>
        <Tag x={260 + (17 * 1400) / 34} y={450} c start={w(5, "can't be")} color={ERR} size={42}>odd</Tag>
        <At x={960} y={580} c s="2(a − b) + 10 = 0 → a − b = −5" size={60} start={w(5, 'negative five')} />
        <At x={960} y={690} c s="2(a − b) + 10 = 22 → a − b = 6" size={60} start={w(5, 'or six')} />
      </Vis>
      {/* L6 */}
      <Vis a={l6}>
        <PairGrid x0={330} y0={330} dx={36} dy={32} r={11} start={w(6, 'Same eight')} stagger={2} reds={[[6, 0], [7, 1], [8, 2], [9, 3], [1, 6], [2, 7], [3, 8], [4, 9]].map(([a, b]) => ({ a, b, at: w(6, 'Same eight') + 8 }))} />
        <Card x={860} y={360} w={960} start={w(6, 'Pick this way')} color={GA} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, padding: '18px 24px', lineHeight: 1.35 }}>
          Few failing cases? Skip the table.
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; why: string; why2?: React.ReactNode; eq?: { s: string; start: number } }> = ({ x, y, letter, value, start, why, eq }) => (
  <Card x={x} y={y} w={800} start={start} color={ERR} style={{ padding: '10px 28px', height: 250 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{letter}</span>
      <span style={{ fontSize: 88, fontWeight: 900, color: ERR, lineHeight: 1.05 }}>{value}</span>
      <div style={{ flex: 1 }} />
      <MarkIcon ok={false} size={64} start={start} />
    </div>
    <div style={{ fontSize: 40, fontWeight: 700, color: INK, marginTop: 2 }}>{why}</div>
    {eq && <At x={28} y={212} s={eq.s} size={50} start={eq.start} style={{ position: 'absolute' }} />}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0, after?: string) => wf(scene, i, p, o, after);
  const l5 = at(scene, 5, 0);
  const strike = ease(f, w(3, 'Six zero'), 12);
  return (
    <Bg>
      <Vis b={l5}>
        <TrapCard x={110} y={150} letter="E" value="90" start={w(0, 'Choice E')} why="every pair, no middle-digit check" eq={{ s: '9 × 10 = 90', start: w(0, 'counted every') }} />
        <TrapCard x={1010} y={150} letter="D" value="86" start={w(1, 'Choice D')} why="forgot negative differences" eq={{ s: '90 − 4 = 86', start: w(1, 'Ninety minus') }} />
        <TrapCard x={110} y={430} letter="B" value="81" start={w(2, 'Choice B')} why="b can't be 0, and no check" eq={{ s: '9 × 9 = 81', start: w(2, 'nine times nine') }} />
        <Card x={1010} y={430} w={800} start={w(3, 'Choice A')} color={ERR} style={{ padding: '10px 28px', height: 250 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>A</span>
            <span style={{ fontSize: 88, fontWeight: 900, color: ERR, lineHeight: 1.05 }}>74</span>
            <div style={{ flex: 1 }} />
            <MarkIcon ok={false} size={64} start={w(3, 'Choice A')} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 700, color: INK }}>same slip + the check</div>
          <div style={{ position: 'absolute', left: 28, top: 176, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
            <Fx start={w(3, 'Six zero')} style={{ fontSize: 46, fontWeight: 900, color: ERR, position: 'relative' }}>
              (6, 0)
              <span style={{ position: 'absolute', left: -6, top: '52%', height: 6, width: `calc(${strike * 100}% + 12px)`, background: INK, borderRadius: 3 }} />
            </Fx>
            <Fx start={w(3, 'seven stuck')} end={w(4, 'Eighty-one minus')} style={{ fontSize: 44, fontWeight: 800, color: INK }}>7 stuck pairs</Fx>
            <Fx start={w(4, 'Eighty-one minus')} style={{ fontSize: 50, fontWeight: 900, position: 'absolute', left: 260 }}>81 − 7 = 74</Fx>
          </div>
        </Card>
        {/* b CAN be zero */}
        <Vis a={w(4, 'But b CAN')}>
          {['1', '0', '9', '0', '1'].map((t, i) => (
            <DT key={i} x={190 + i * 92} y={775} w={80} h={92} size={56} t={t} color={['#0cc281', '#7b61ff', '#f59f0a', '#7b61ff', '#0cc281'][i]} border={['#0cc281', '#7b61ff', '#f59f0a', '#7b61ff', '#0cc281'][i]} start={w(4, 'one, zero, nine') + i * 14} />
          ))}
          <Tag x={1300} y={745} start={w(4, 'But b CAN')} color={C.violet} size={42}>b can be 0</Tag>
          <Rw x={1640} y={775} style={{ opacity: ease(f, we(scene, 4, 'one, zero, nine, zero, one'), 12) }}>
            <MarkIcon ok size={64} />
          </Rw>
        </Vis>
      </Vis>
      <Vis a={l5}>
        <Card x={260} y={300} w={1400} start={w(5, "Here's the habit")} color={GA} style={{ textAlign: 'center', fontSize: 62, fontWeight: 800, padding: '36px 40px', lineHeight: 1.35 }}>
          A middle digit only goes up to 9.
          <br />
          <Fx start={w(5, 'Always check')} style={{ color: GA }}>Check that the digit you need exists.</Fx>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ s?: number; mark?: number; w?: number; x?: number; y?: number; size?: number }> = ({ s = -99, mark = 1e9, w = 1680, x = 120, y = 170, size = 52 }) => (
  <Card x={x} y={y} w={w} start={s} style={{ padding: '22px 40px', textAlign: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    How many five-digit palindromes are <Mark on={mark}>EVEN</Mark> and divisible by 11?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VarCard s={0} mark={wf(scene, 0, 'EVEN')} />
    <Pal cx={960} y={560} t={['a', 'b', 'c', 'b', 'a']} start={at(scene, 0, 0.3)} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VarCard s={0} w={1180} size={50} mark={0} />
    <Pal cx={600} y={560} t={['a', 'b', 'c', 'b', 'a']} start={-99} w={110} h={130} gap={14} size={72} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0, after?: string) => wf(scene, i, p, o, after);
  const p6: [number, number][] = [[6, 0], [8, 2]];
  const p5: [number, number][] = [[2, 7], [4, 9]];
  const reveal = wgap(scene, 3, 'Forty minus four is');
  const end = lineEnd(scene, 3);
  return (
    <Bg>
      {f >= reveal && <Confetti x={880} y={700} start={reveal} seed={5} />}
      <Pal cx={500} y={330} t={['a', 'b', 'c', 'b', 'a']} start={-99} w={110} h={130} gap={14} size={72} />
      <Tag x={tileX(500, 4, 110, 14)} y={190} c start={w(0, 'last digit')} color={C.violet} size={44}>even</Tag>
      <Arc cx={500} y={330} i={0} j={4} start={w(0, 'matches')} color={GA} depth={60} w={110} h={130} gap={14} />
      <At x={150} y={520} s="a = 2, 4, 6, 8" size={64} start={w(0, 'So digit')} color={GA} />
      <At x={1050} y={300} s="4 × 10" size={72} start={w(1, 'Four choices')} />
      <At x={1330} y={300} s="= 40" size={72} start={w(1, "That's forty")} />
      <Vis a={w(2, 'Six gives')}>
        <Tag x={1050} y={400} start={w(2, 'Six gives')} color={ERR} size={42}>difference 6</Tag>
        <PairList pairs={p6} starts={[w(2, 'six zero'), w(2, 'eight two')]} x={1050} y={465} />
      </Vis>
      <Vis a={w(3, 'Minus five')}>
        <Tag x={1050} y={560} start={w(3, 'Minus five')} color={ERR} size={42}>difference −5</Tag>
        <PairList pairs={p5} starts={[w(3, 'two seven'), w(3, 'four nine')]} x={1050} y={625} />
      </Vis>
      <Vis a={w(3, 'Forty minus')}>
        <At x={150} y={680} s="40 − 4 =" size={90} start={w(3, 'Forty minus')} />
        <At x={560} y={680} s="36" size={90} start={reveal} color={OK} />
      </Vis>
      <Badge x={880} y={720} value="36" start={reveal + 4} size={200} />
      <Chime at={end} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={200} w={1600} start={wf(scene, 0, 'the eleven rule')} color={GA} style={{ textAlign: 'center', padding: '28px 30px' }}>
      <Eq s="11 rule → score = 2(a − b) + c" size={64} />
    </Card>
    <Card x={160} y={440} w={1600} start={wf(scene, 0, 'Then count')} style={{ textAlign: 'center', fontSize: 60, fontWeight: 800, padding: '28px 30px' }}>
      Count the pairs where a middle digit fits
    </Card>
    <SignOff start={at(scene, 1, 0.1)} text="Happy palindrome hunting!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': SolRule,
  'sol1-score': SolScore,
  'sol1-table': SolTable,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">No Digit</span>, <span key="b" style={{ color: ERR }}>Fits?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {['1', '6', '?', '6', '1'].map((t, i) => (
        <DT key={i} x={60 + i * 130} y={230} w={116} h={150} size={88} t={t} color={['#0cc281', '#7b61ff', '#f59f0a', '#7b61ff', '#0cc281'][i]} border={['#0cc281', '#7b61ff', '#f59f0a', '#7b61ff', '#0cc281'][i]} bg={i === 2 ? 'rgba(245,159,10,0.18)' : '#fff'} />
      ))}
      <div style={{ position: 'absolute', left: 320, top: 360, transform: 'translateX(-50%)', background: C.violet, color: '#fff', borderRadius: 999, padding: '0 44px', fontSize: 72, fontWeight: 900, lineHeight: '104px', whiteSpace: 'nowrap' }}>÷ 11</div>
    </div>
  </ThumbFrame>
);
