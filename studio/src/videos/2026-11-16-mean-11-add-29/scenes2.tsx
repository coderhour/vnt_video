import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { Answer, Confetti } from '../../lib/ui';
import {
  CHIME, Card, CheckMark, Blk, G, Greens, HopBlock, INK, Level, LevelLine, O, OK, Pill2, RED, Stack, TICK, TexAt, Txt, V, bump, px, py, tx, type Cfg,
} from './parts';

const NEVER = 1e9;
const N_CHIP = `${'n'}`;

// ---------------- solution 1: count the towers ----------------
export const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const divs = ['1', '2', '3', '6', '9', '18'];
  const dT = [0.36, 0.48, 0.58, 0.68, 0.78, 0.9].map((t) => s(0, t));
  const strike = ease(f, s(1, 0.2), 10);
  const rowY = [372, 452, 532, 612, 692];
  const rows: { towers: string; each: string; mean: string; at: number }[] = [
    { towers: '2', each: `${tx(V, '18')} \\div 2 = 9`, mean: `${tx(G, '11')} + 9 = ${tx(O, '20')}`, at: s(2, 0.45) },
    { towers: '3', each: `${tx(V, '18')} \\div 3 = 6`, mean: `${tx(G, '11')} + 6 = ${tx(O, '17')}`, at: s(3, 0.2) },
    { towers: '6', each: `${tx(V, '18')} \\div 6 = 3`, mean: `${tx(G, '11')} + 3 = ${tx(O, '14')}`, at: s(3, 0.6) },
    { towers: '9', each: `${tx(V, '18')} \\div 9 = 2`, mean: `${tx(G, '11')} + 2 = ${tx(O, '13')}`, at: s(4, 0.2) },
    { towers: '18', each: `${tx(V, '18')} \\div 18 = 1`, mean: `${tx(G, '11')} + 1 = ${tx(O, '12')}`, at: s(4, 0.6) },
  ];
  // inset: 17 green towers + the 29 tower levelled into 18 towers of 12
  const ci: Cfg = { x0: 1100, baseY: 720, bw: 36, bh: 8, gap: 6 };
  const insetO = ease(f, s(5, 0.02), 12) * (1 - ease(f, s(6, 0), 10));
  const means = ['20', '17', '14', '13', '12'];
  const mT = [0.04, 0.12, 0.2, 0.28, 0.36];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 168, display: 'flex', gap: 22 }}>
        {divs.map((d, i) => (
          <div key={d} style={{ position: 'relative', background: V, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 60, fontWeight: 900, ...fadeUp(f, dT[i], 10) }}>
            {d}
            {d === '1' && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 9, borderRadius: 5, background: RED, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />}
          </div>
        ))}
      </div>
      <Txt x={1020} y={158} w={830} size={46} start={s(1, 0.25)} end={s(2, 0)}>
        at least <span style={{ color: G }}>1</span> old number → at least <span style={{ color: V }}>2</span> towers
      </Txt>
      <Txt x={110} y={298} size={46} weight={900} color={C.muted} start={s(2, 0.3)}>towers</Txt>
      <Txt x={290} y={298} size={46} weight={900} color={C.muted} start={s(2, 0.3)}>each gets</Txt>
      <Txt x={720} y={298} size={46} weight={900} color={O} start={s(2, 0.3)}>new mean</Txt>
      {rows.map((r, i) => (
        <div key={i}>
          <Txt x={140} y={rowY[i] + 4} size={56} weight={900} start={r.at}>{r.towers}</Txt>
          <TexAt x={290} y={rowY[i]} size={52} start={r.at} tex={r.each} />
          <TexAt x={720} y={rowY[i]} size={52} start={r.at + 6} tex={r.mean} />
        </div>
      ))}
      <Stage>
        <g opacity={insetO}>
          <Greens c={ci} n={17} />
          <Stack c={ci} t={17} n={11} color={G} />
          <Level c={ci} f={f} T={18} start={s(5, 0.5)} stagger={2} dur={20} />
          <LevelLine c={ci} n={18} h={12} color={O} o={ease(f, s(5, 0.88), 10)} />
        </g>
      </Stage>
      <Txt x={1100} y={560} size={50} weight={900} color={G} start={s(5, 0.1)} end={s(6, 0)}>17 × 11</Txt>
      <Txt x={1620} y={420} size={50} weight={900} color={V} start={s(5, 0.2)} end={s(5, 0.55)}>29</Txt>
      <Txt x={1500} y={530} size={52} weight={900} color={O} start={s(5, 0.9)} end={s(6, 0)}>mean 12</Txt>
      {means.map((m, i) => (
        <div key={m} style={{ position: 'absolute', left: 1110 + i * 148, top: 300, background: O, color: '#fff', borderRadius: 999, padding: '0 20px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, s(6, mT[i]), 8), transform: `scale(${1 + 0.18 * bump(f, s(6, mT[i]), 16)})` }}>
          {m}
        </div>
      ))}
      <Pill2 x={1100} y={480} color={OK} size={66} start={s(6, 0.78)}>5 values ✓</Pill2>
      <Confetti x={1700} y={690} start={s(6, 0.88)} seed={11} />
      <Answer x={1700} y={690} value="C" start={s(6, 0.88)} chime={CHIME} />
    </>
  );
};

// ---------------- solution 2: write the total ----------------
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const ci: Cfg = { x0: 130, baseY: 640, bw: 40, bh: 10, gap: 10 };
  const X = 720;
  return (
    <>
      <Stage>
        <Greens c={ci} n={3} />
        <Stack c={ci} t={3} n={11} color={G} />
        <Level c={ci} f={f} T={4} start={NEVER} />
        <LevelLine c={ci} n={4} h={11} color={G} />
      </Stage>
      <Card x={X} y={150} color={G} size={48} start={s(0, 0.3)} end={s(3, 0)}>
        let <Tex tex="n" size={56} /> = how many numbers
      </Card>
      <TexAt x={X} y={290} start={s(1, 0.55)} end={s(3, 0)} tex={`\\text{total} = ${tx(G, '11')}n`} />
      <TexAt x={X} y={380} start={s(2, 0.15)} end={s(3, 0)} tex={`\\text{new total} = ${tx(G, '11')}n + ${tx(V, '29')}`} />
      <TexAt x={X} y={480} start={s(2, 0.62)} end={s(6, 0.5)} tex={`\\text{new mean} = \\dfrac{${tx(G, '11')}n + ${tx(V, '29')}}{n + 1}`} moveTo={{ at: s(3, 0), y: 160 }} />
      {/* L4 */}
      <TexAt x={X} y={330} start={s(3, 0.3)} end={s(5, 0.02)} tex={`${tx(V, '29')} = ${tx(G, '11')} + ${tx(V, '18')}`} />
      <TexAt x={X} y={430} start={s(3, 0.62)} end={s(4, 0.08)} tex={`11n + ${tx(V, '29')} = 11n + ${tx(G, '11')} + ${tx(V, '18')}`} />
      <TexAt x={X} y={430} start={s(4, 0.08)} end={s(5, 0.02)} tex={`11n + 29 = \\boxed{11n + 11} + ${tx(V, '18')}`} />
      <TexAt x={X} y={540} start={s(4, 0.6)} end={s(5, 0.02)} tex={`\\phantom{11n + 29\\,} = \\boxed{11(n + 1)} + ${tx(V, '18')}`} />
      {/* L6 */}
      <TexAt x={X} y={330} start={s(5, 0.12)} end={s(5, 0.4)} tex={`\\text{new mean} = \\dfrac{11(n + 1)}{n + 1} + \\dfrac{${tx(V, '18')}}{n + 1}`} />
      <TexAt x={X} y={330} start={s(5, 0.4)} end={s(6, 0)} tex={`\\text{new mean} = \\dfrac{11\\cancel{(n + 1)}}{\\cancel{n + 1}} + \\dfrac{${tx(V, '18')}}{n + 1}`} />
      <TexAt x={X} y={500} start={s(5, 0.65)} moveTo={{ at: s(6, 0), y: 190 }} tex={`\\text{new mean} = ${tx(G, '11')} + \\dfrac{${tx(V, '18')}}{n + 1}`} />
      {/* L7 */}
      <TexAt x={X} y={360} start={s(6, 0.1)} tex={`n + 1 \\text{ divides } ${tx(V, '18')}`} />
      <TexAt x={X} y={470} start={s(6, 0.55)} tex={`n \\ge 1 \\;\\Rightarrow\\; n + 1 \\ge 2`} />
      {/* L8 */}
      <TexAt x={X} y={590} start={s(7, 0.1)} tex={`n + 1 = 2,\\ 3,\\ 6,\\ 9,\\ ${tx(V, '18')}`} />
      <Pill2 x={1450} y={598} color={OK} size={52} start={s(7, 0.72)}>5 values</Pill2>
      {/* L9 */}
      <Card x={X} y={720} w={1120} color={O} size={46} start={s(8, 0.2)}>when to pick it: numbers too big to picture</Card>
    </>
  );
};

// ---------------- traps ----------------
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cr: Cfg = { x0: 1100, baseY: 470, bw: 40, bh: 8, gap: 10 };
  const RX = 1040;
  const tableRows = [1, 2, 3, 4, 5];
  const wholes: Record<number, string> = { 1: '20', 2: '17', 5: '14' };
  const wAt: Record<number, number> = { 1: s(6, 0.15), 2: s(6, 0.28), 5: s(6, 0.42) };
  const rightOut = s(7, 0);
  return (
    <>
      <Card x={90} y={165} w={880} size={44} color={RED} start={s(0, 0.5)}>(D) 6 — used <span style={{ color: RED }}>1</span>, 2, 3, 6, 9, 18</Card>
      <Card x={90} y={290} w={880} size={44} color={RED} start={s(2, 0.45)}>(B) 4 — forgot 18</Card>
      <Card x={90} y={410} w={880} size={44} color={RED} start={s(4, 0.45)}>(E) 18 — the gap 29 − 11</Card>
      <Card x={90} y={530} w={880} size={44} color={RED} start={s(5, 0.4)}>(A) 3 — only tried lists of 1 to 5 numbers</Card>
      <Card x={90} y={730} w={1700} size={50} color={OK} start={s(7, 0.15)}>list every divisor → check each can happen</Card>
      {/* L2: the lone 29 tower */}
      <Stage>
        <g opacity={ease(f, s(1, 0.15), 12) * (1 - ease(f, s(2, 0), 8))}>
          <rect x={px(cr, 0)} y={py(cr, 10)} width={cr.bw} height={11 * cr.bh} rx={4} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" />
          <Stack c={cr} t={1} n={29} color={V} />
          <text x={px(cr, 1) + cr.bw / 2} y={py(cr, 28) - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={V}>29</text>
        </g>
      </Stage>
      <Txt x={1240} y={250} size={48} color={C.muted} start={s(1, 0.2)} end={s(2, 0)}>0 old numbers</Txt>
      <Txt x={1240} y={330} w={620} size={50} color={RED} start={s(1, 0.5)} end={s(2, 0)}>empty list: no mean ✗</Txt>
      {/* L3: chips 2 3 6 9 and the missing 18 */}
      <div style={{ position: 'absolute', left: RX, top: 200, display: 'flex', gap: 20, opacity: ease(f, s(2, 0.55), 10) * (1 - ease(f, s(3, 0), 8)) }}>
        {['2', '3', '6', '9'].map((d) => (
          <div key={d} style={{ background: V, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 62, fontWeight: 900 }}>{d}</div>
        ))}
        <div style={{ border: `6px dashed ${RED}`, color: RED, borderRadius: 999, padding: '0 22px', fontSize: 62, fontWeight: 900 }}>18</div>
      </div>
      {/* L4: allowed */}
      <Card x={RX} y={200} w={760} size={50} color={OK} start={s(3, 0.1)} end={s(4, 0)}>18 towers: 17 × 11</Card>
      {f < s(4, 0) && <CheckMark x={1810} y={214} start={s(3, 0.5)} size={56} />}
      <Txt x={RX} y={330} size={50} weight={800} color={OK} start={s(3, 0.5)} end={s(4, 0)}>allowed</Txt>
      {/* L5: the gap */}
      <Card x={RX} y={200} w={800} size={46} color={V} start={s(4, 0.35)} end={s(5, 0)}>
        <span style={{ color: V }}>18</span> = extra blocks, not a count of means
      </Card>
      {/* L6/L7: the mini table */}
      <div style={{ position: 'absolute', left: RX + 20, top: 150, opacity: ease(f, s(5, 0.5), 12) * (1 - ease(f, rightOut, 8)) }}>
        <div style={{ display: 'flex', gap: 60, fontSize: 48, fontWeight: 900, color: C.muted, marginBottom: 6 }}>
          <div style={{ width: 80 }}>n</div>
          <div>new mean</div>
        </div>
        {tableRows.map((n) => (
          <div key={n} style={{ display: 'flex', gap: 60, height: 76, alignItems: 'center', fontSize: 58, fontWeight: 900 }}>
            <div style={{ width: 80 }}>{n}</div>
            <div style={{ color: O, minWidth: 90, opacity: f >= (wAt[n] ?? 1e9) ? 1 : 0 }}>{wholes[n] ?? ''}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 1500, top: 220, display: 'flex', flexDirection: 'column', gap: 18, opacity: 1 - ease(f, rightOut, 8) }}>
        {['13', '12'].map((d, i) => (
          <div key={d} style={{ border: `6px solid ${RED}`, color: RED, borderRadius: 999, padding: '0 34px', fontSize: 70, fontWeight: 900, width: 'fit-content', opacity: ease(f, s(6, 0.62 + i * 0.1), 10) }}>{d}</div>
        ))}
      </div>
      <Txt x={1460} y={450} w={400} size={48} color={RED} start={s(6, 0.85)} end={rightOut}>need longer lists</Txt>
    </>
  );
};

// ---------------- variant ----------------
const CV: Cfg = { x0: 300, baseY: 700, bw: 56, bh: 22, gap: 14 };

export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Greens c={CV} n={4} h={10} />
        <Stack c={CV} t={4} n={2} color={V} />
        <LevelLine c={CV} n={5} h={10} color={G} label="mean 10" />
        <text x={px(CV, 4) + CV.bw / 2} y={py(CV, 1) - 12} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={58} fill={V}>2</text>
      </Stage>
      <Card x={780} y={190} w={1040} size={54} color={V} start={s(0, 0.1)}>
        <div>A list of whole numbers has <span style={{ color: G }}>mean 10</span>. The number <span style={{ color: V }}>2</span> is added.</div>
        <div style={{ marginTop: 14, display: f >= s(1, 0.05) ? 'block' : 'none', opacity: ease(f, s(1, 0.05), 12) }}>The new mean is still a whole number. How many different values could it be?</div>
      </Card>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Greens c={CV} n={4} h={10} />
      <Stack c={CV} t={4} n={2} color={V} />
      <LevelLine c={CV} n={5} h={10} color={G} label="mean 10" />
    </Stage>
    <Card x={700} y={200} w={690} size={46} color={V} start={-30}>
      A list has <span style={{ color: G }}>mean 10</span>. The number <span style={{ color: V }}>2</span> is added. The new mean is still whole. How many values?
    </Card>
    <Countdown scene={scene} seconds={5} x={1650} y={500} tick={TICK} />
  </>
);

export const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const X = 800;
  const hopStart = s(1, 0.55);
  const dashO = ease(f, s(0, 0.55), 12) * (1 - ease(f, hopStart + 40, 12));
  const hops = range(4).flatMap((t) => range(2).map((j) => ({ t, j })));
  return (
    <>
      <Stage>
        {range(4).map((t) => <Stack key={t} c={CV} t={t} n={8} color={G} />)}
        <Stack c={CV} t={4} n={2} color={V} />
        <LevelLine c={CV} n={5} h={10} color={G} label="mean 10" o={1 - ease(f, hopStart + 50, 10)} />
        {hops.map(({ t, j }, i) => (
          <HopBlock key={i} c={CV} f={f} from={[t, 9 - j]} to={[4, 2 + t * 2 + j]} start={hopStart + i * 6} dur={22} color={G} />
        ))}
        <g opacity={dashO}>
          {range(8).map((r) => <Blk key={r} c={CV} t={4} row={2 + r} color={RED} dashed />)}
        </g>
        <LevelLine c={CV} n={5} h={8} color={O} o={ease(f, hopStart + 55, 10)} />
      </Stage>
      <Txt x={px(CV, 4) + CV.bw + 24} y={py(CV, 9) + 10} size={52} weight={900} color={RED} start={s(0, 0.6)} end={hopStart + 30}>8 short</Txt>
      <Card x={X} y={130} color={G} size={48} start={s(1, 0.02)}>
        <Tex tex="n" size={54} /> = how many old numbers
      </Card>
      <TexAt x={X} y={300} start={s(0, 0.35)} end={s(1, 0.1)} tex={`${tx(G, '10')} - ${tx(V, '2')} = ${tx(RED, '8')}`} />
      <TexAt x={X} y={290} start={s(1, 0.15)} tex={`\\text{new mean} = ${tx(G, '10')} - \\dfrac{${tx(RED, '8')}}{n + 1}`} />
      <div style={{ position: 'absolute', left: X, top: 450, display: 'flex', gap: 20 }}>
        <div style={{ position: 'relative', background: RED, color: '#fff', borderRadius: 999, padding: '0 28px', fontSize: 62, fontWeight: 900, opacity: ease(f, s(2, 0.1), 8) * 0.9 }}>
          1
          <div style={{ position: 'absolute', left: 4, right: 4, top: '50%', height: 8, borderRadius: 4, background: '#fff', transform: `scaleX(${ease(f, s(2, 0.3), 8)})`, transformOrigin: 'left' }} />
        </div>
        {['2', '4', '8'].map((d, i) => (
          <div key={d} style={{ background: V, color: '#fff', borderRadius: 999, padding: '0 28px', fontSize: 62, fontWeight: 900, opacity: ease(f, s(2, 0.55 + i * 0.14), 8) }}>{d}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: X, top: 550, display: 'flex', gap: 40 }}>
        {['2', '4', '8'].map((d, i) => (
          <TexAt key={d} x={0} y={0} start={s(3, 0.1 + i * 0.3)} size={52} style={{ position: 'static' }} tex={`${tx(RED, '8')} \\div ${d} = ${8 / +d}`} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: X, top: 650, display: 'flex', gap: 40 }}>
        {[4, 2, 1].map((d, i) => (
          <TexAt key={d} x={0} y={0} start={s(4, 0.12 + i * 0.28)} size={52} style={{ position: 'static' }} tex={`${tx(G, '10')} - ${d} = ${tx(O, String(10 - d))}`} />
        ))}
      </div>
      <Confetti x={420} y={300} start={s(5, 0.85)} seed={7} />
      <Answer x={420} y={300} value="3" start={s(5, 0.85)} chime={CHIME} />
      <Txt x={310} y={430} size={52} weight={900} color={OK} start={s(5, 0.85)}>values ✓</Txt>
    </>
  );
};

// ---------------- recap ----------------
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cr: Cfg = { x0: 220, baseY: 780, bw: 44, bh: 12, gap: 12 };
  return (
    <>
      <Stage>
        <Greens c={cr} n={2} />
        <Stack c={cr} t={2} n={11} color={G} />
        <Level c={cr} f={f} T={3} start={s(0, 0.45)} stagger={2} dur={20} />
      </Stage>
      <Card x={640} y={190} w={1160} size={56} color={V} start={s(0, 0.08)}>a new number’s gap is shared by everyone</Card>
      <TexAt x={640} y={410} size={52} start={s(1, 0.2)} tex={`\\text{new mean} = \\text{old mean} + \\dfrac{\\text{gap}}{\\text{new count}}`} />
      <Card x={640} y={600} w={1160} size={50} color={OK} start={s(2, 0.2)}>
        whole old mean: the new mean is whole exactly when the new count divides the gap
      </Card>
      <SignOff start={at(scene, 3, 0.1)} text="Try the variant again without me!" />
    </>
  );
};

void N_CHIP;
void INK;
void CheckMark;
void C;
