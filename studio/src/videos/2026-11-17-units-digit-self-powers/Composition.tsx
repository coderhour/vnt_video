import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import {
  ACC, Arrow, Brace, Card, ChoiceRow, Chime, DIGITS, ERR, Fx, Hop, HAND, Loop, Magnifier, MarkIcon, OK, PTile, Rw, SLUG, SX, Shelf, ShelfBig, SixChip, Slot, Spot, Stg, Strike, Strip, SUM, Tag, TEXS, TICK, Vis, W, X,
  type SlotSpec,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

/** The question sentence's sum with optional Mark sweeps. */
const QSum: React.FC<{ size?: number; a?: number; b?: number }> = ({ size = 56, a = 1e9, b = 1e9 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
    <Mark on={a}><Tex tex="1^{1} + 2^{2} + 3^{3}" size={size} /></Mark>
    <Tex tex="+" size={size} />
    <Tex tex="\cdots" size={size} />
    <Tex tex="+" size={size} />
    <Mark on={b}><Tex tex="12^{12}" size={size} /></Mark>
    <Tex tex="?" size={size} />
  </span>
);

const ChipsStarts = (s: number) => [s, s, s, s, s];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const sweep = ease(f, l(0, 0.55), 22);
  const mx = -520 * (1 - sweep);
  return (
    <Bg>
      <Rw x={960} y={380} c gap={22}>
        <Tex tex="1^{1} + 2^{2} + 3^{3}" size={70} />
        <Tex tex="+" size={70} />
        <span style={{ position: 'relative', display: 'inline-block' }}>
          <Tex tex="\cdots" size={70} />
          {f >= l(0, 0.5) && (
            <div style={{ position: 'absolute', left: '50%', top: '50%' }}>
              <Magnifier x={mx} y={0} size={150} o={ease(f, l(0, 0.5), 8)} />
            </div>
          )}
        </span>
        <Tex tex="+" size={70} />
        <Tex tex="12^{12}" size={70} />
      </Rw>
      <Rw x={960} y={560} c gap={20}>
        <W size={64} weight={800}>units digit =</W>
        <div style={{ width: 96, height: 96, borderRadius: 20, border: `5px dashed ${ACC}`, color: ACC, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </Rw>
      <SixChip x={1370} y={545} start={l(0, 0.08)} x2={l(0, 0.5)} size={70} />
    </Bg>
  );
};

// ---------- question ----------
const QCard: React.FC<{ y?: number; start: number; marks?: { u?: number; a?: number; b?: number }; size?: number }> = ({ y = 150, start, marks = {}, size = 52 }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '26px 40px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      What is the <Mark on={marks.u ?? 1e9}>units digit</Mark> of
    </div>
    <div style={{ marginTop: 16, textAlign: 'center' }}>
      <QSum size={70} a={marks.a} b={marks.b} />
    </div>
  </Card>
);

const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <QCard start={2} marks={{ a: l(1, 0.55), b: l(2, 0.55), u: l(3, 0.05) }} />
      <Tag x={960} y={425} c start={l(2, 0.05)} end={l(3, 0)} size={44}>each number to its own power</Tag>
      <ChoiceRow x={190} y={560} size={60} starts={ChipsStarts(l(3, 0.02))} pulse={[l(3, 0.42), l(3, 0.52), l(3, 0.64), l(3, 0.76), l(3, 0.9)]} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const bx = [250, 370, 490, 610];
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={-99} style={{ padding: '14px 40px', textAlign: 'center' }}>
        <QSum size={60} />
      </Card>
      <Vis a={l(0, 0.05)}>
        {bx.map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x - 50, top: 340, width: 100, height: 110, borderRadius: 20, background: '#fff', border: `5px solid ${i === 3 ? ACC : '#d3d8e0'}`, boxShadow: i === 3 ? `0 0 0 8px rgba(123,97,255,0.2)` : undefined, boxSizing: 'border-box' }} />
        ))}
        <Rw x={430} y={520} c><W size={44} start={l(0, 0.35)} color={ACC}>units digit = ones place</W></Rw>
      </Vis>
      <Vis a={l(1, 0.05)}>
        <Rw x={1330} y={380} c gap={14}>
          <X tex="12^{12} =" size={56} start={l(1, 0.05)} />
          <W size={58} color={C.ink} start={l(1, 0.1)}>8,916,100,448,256</W>
        </Rw>
        <Brace x1={1010} x2={1650} y={430} start={l(1, 0.5)} />
        <Rw x={1330} y={500} c><W size={44} start={l(1, 0.52)} color={ACC}>13 digits</W></Rw>
        <Tag x={1330} y={545} c start={l(1, 0.7)} color={C.amber} size={44}>too big by hand!</Tag>
      </Vis>
      <Card x={300} y={655} w={1320} start={l(2, 0.1)} color={OK} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, padding: '16px 30px' }}>
        Find just the last digit of the total
      </Card>
      <ChoiceRow x={190} y={775} size={50} starts={ChipsStarts(-99)} />
      <div style={{ opacity: 0 * f }} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px' }}>
      <div style={{ fontSize: 48, fontWeight: 600 }}>What is the units digit of</div>
      <div style={{ marginTop: 14, textAlign: 'center' }}>
        <Tex tex={`${SUM}\\,?`} size={52} />
      </div>
    </Card>
    <ChoiceRow x={130} y={520} size={52} starts={ChipsStarts(4)} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1-idea ----------
const Sol1Idea: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const gone = l(3, 0);
  return (
    <Bg>
      <Vis b={gone}>
        <Card x={290} y={150} w={1340} start={l(0, 0.1)} style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, padding: '14px 30px' }}>
          Add or multiply: <span style={{ color: ACC }}>only the last digits matter</span>
        </Card>
      </Vis>
      <Vis a={l(1, 0.02)} b={gone}>
        <Rw x={470} y={350} c gap={20}>
          <X tex="27 + 16 =" size={60} start={l(1, 0.12)} />
          <Fx start={l(1, 0.3)}><Spot s="43" size={72} at={l(1, 0.3)} /></Fx>
        </Rw>
        <Rw x={1400} y={350} c gap={20}>
          <X tex="7 + 6 =" size={60} start={l(1, 0.4)} />
          <Fx start={l(1, 0.55)}><Spot s="13" size={72} at={l(1, 0.62)} /></Fx>
        </Rw>
        <Rw x={960} y={460} c gap={16}>
          <W size={48} color={ACC} start={l(1, 0.78)}>both end in 3</W>
          <Fx start={l(1, 0.8)}><MarkIcon ok size={50} start={l(1, 0.8)} /></Fx>
        </Rw>
      </Vis>
      <Vis a={l(2, 0.02)} b={gone}>
        <Rw x={470} y={590} c gap={20}>
          <X tex="16 \times 16 =" size={60} start={l(2, 0.1)} />
          <Fx start={l(2, 0.25)}><Spot s="256" size={72} at={l(2, 0.27)} /></Fx>
        </Rw>
        <Rw x={1400} y={590} c gap={20}>
          <X tex="6 \times 6 =" size={60} start={l(2, 0.45)} />
          <Fx start={l(2, 0.6)}><Spot s="36" size={72} at={l(2, 0.66)} /></Fx>
        </Rw>
        <Rw x={960} y={700} c gap={16}>
          <W size={48} color={ACC} start={l(2, 0.82)}>both end in 6</W>
          <Fx start={l(2, 0.84)}><MarkIcon ok size={50} start={l(2, 0.84)} /></Fx>
        </Rw>
      </Vis>
      <Vis a={gone}>
        <Strip start={gone + 4} />
        <Tag x={960} y={520} c start={l(3, 0.4)} size={48}>track only the last digit</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-terms ----------
const BIG = { cx: 420, cy: 680, r: 105 };
const Sol1Terms: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const litAt = [l(0), l(0), l(0), l(1), l(2), l(2), l(3), l(4), l(5), l(6), l(6), l(7)];
  const litEnd = [l(1), l(1), l(1), l(2), l(3), l(3), l(4), l(5), l(6), l(7), l(7), scene.frames];
  const glow: Record<number, [number, number]> = {};
  litAt.forEach((a, i) => (glow[i] = [a, litEnd[i]]));
  const slots: Record<number, SlotSpec> = {
    0: { d: '1', at: l(0, 0.2) },
    1: { d: '4', at: l(0, 0.5) },
    2: { d: '7', at: l(0, 0.85) },
    3: { d: '6', at: l(1, 0.88) },
    4: { d: '5', at: l(2, 0.3) },
    5: { d: '6', at: l(2, 0.62) },
    6: { d: '3', at: l(3, 0.92) },
    7: { d: '6', at: l(4, 0.9) },
    8: { d: '9', at: l(5, 0.9), star: true },
    9: { d: '0', at: l(6, 0.3) },
    10: { d: '1', at: l(6, 0.85) },
    11: { d: '6', at: l(7, 0.9) },
  };
  const shelfAt = { '4': l(1, 1), '5': l(2, 1), '6': l(2, 1), '7': l(3, 1), '8': l(4, 1), '9': l(5, 1), '2': l(7, 1) };
  return (
    <Bg>
      <Strip litAt={litAt} glow={glow} slots={slots} />
      <Shelf at={shelfAt} />
      {/* L0 */}
      <Vis a={l(0, 0.05)} b={l(1, 0)}>
        <Rw x={960} y={640} c gap={110}>
          <X tex="1^{1} = 1" size={64} start={l(0, 0.1)} />
          <X tex="2^{2} = 4" size={64} start={l(0, 0.4)} />
          <Fx start={l(0, 0.62)} style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>
            <Tex tex="3^{3} =" size={64} />
            <Spot s="27" size={76} at={l(0, 0.8)} />
          </Fx>
        </Rw>
      </Vis>
      {/* L1: loop 4 */}
      <Loop {...BIG} base="powers of 4" digits={['4', '6']} start={l(1, 0.18)} end={l(1, 1)} dotAt={[l(1, 0.28), l(1, 0.42)]} hops={[l(1, 0.3), l(1, 0.4), l(1, 0.5), l(1, 0.6)]} land={{ k: 1, at: l(1, 0.8) }} />
      <Tag x={700} y={640} start={l(1, 0.72)} end={l(1, 1)} size={46}>power 4 is even → 6</Tag>
      {/* L2: loops 5 and 6 */}
      <Loop cx={330} cy={680} r={100} base="powers of 5" digits={['5']} start={l(2, 0.1)} end={l(2, 1)} labelSize={40} />
      <Loop cx={760} cy={680} r={100} base="powers of 6" digits={['6']} start={l(2, 0.45)} end={l(2, 1)} labelSize={40} />
      <Tag x={1000} y={650} start={l(2, 0.75)} end={l(2, 1)} size={46}>never change</Tag>
      {/* L3: loop 7 */}
      <Loop {...BIG} base="powers of 7" digits={['7', '9', '3', '1']} start={l(3, 0.12)} end={l(3, 1)} dotAt={[l(3, 0.2), l(3, 0.26), l(3, 0.32), l(3, 0.38)]} hops={[0.52, 0.58, 0.64, 0.7, 0.76, 0.82, 0.88].map((t) => l(3, t))} land={{ k: 2, at: l(3, 0.92) }} lapLabel />
      <Tag x={700} y={600} start={l(3, 0.4)} end={l(3, 0.5)} size={44} color={HAND}>then it repeats</Tag>
      <Vis a={l(3, 0.5)} b={l(3, 1)}>
        <Tag x={700} y={590} start={l(3, 0.52)} size={44} color={HAND}>4 steps</Tag>
        <Rw x={700} y={730} gap={14}>
          <X tex="7 = 4 + 3" size={60} start={l(3, 0.66)} />
        </Rw>
      </Vis>
      {/* L5: loop 8 */}
      <Loop {...BIG} base="powers of 8" digits={['8', '4', '2', '6']} start={l(4, 0.1)} end={l(4, 1)} dotAt={[l(4, 0.2), l(4, 0.28), l(4, 0.36), l(4, 0.44)]} hops={[0.54, 0.6, 0.66, 0.72, 0.78, 0.84, 0.9, 0.96].map((t) => l(4, t * 0.93))} land={{ k: 3, at: l(4, 0.9) }} lapLabel />
      <Vis a={l(4, 0.45)} b={l(4, 1)}>
        <Tag x={700} y={600} start={l(4, 0.5)} size={44} color={HAND}>power 8</Tag>
        <Rw x={700} y={730} gap={14}><W size={52} color={ACC} start={l(4, 0.7)}>2 laps</W></Rw>
      </Vis>
      {/* L6: loop 9 */}
      <Loop {...BIG} base="powers of 9" digits={['9', '1']} start={l(5, 0.1)} end={l(5, 1)} dotAt={[l(5, 0.28), l(5, 0.4)]} />
      <Tag x={700} y={640} start={l(5, 0.78)} end={l(5, 1)} size={46}>odd powers → 9</Tag>
      {/* L7: 10 and 11 */}
      <Loop cx={330} cy={680} r={100} base="powers of 10" digits={['0']} start={l(6, 0.1)} end={l(6, 1)} labelSize={40} />
      <Loop cx={760} cy={680} r={100} base="powers of 11" digits={['1']} start={l(6, 0.5)} end={l(6, 1)} labelSize={40} />
      {/* L7: 12^12 ends like 2^12, loop 2 */}
      <Vis a={l(7, 0.02)} b={l(7, 1)}>
        <Rw x={560} y={640} gap={16}>
          <X tex="12^{12}" size={56} start={l(7, 0.03)} />
          <W size={40} start={l(7, 0.08)} color={C.muted}>ends like</W>
          <X tex="2^{12}" size={56} start={l(7, 0.14)} />
        </Rw>
      </Vis>
      <Loop {...BIG} cx={300} base="powers of 2" digits={['2', '4', '8', '6']} start={l(7, 0.25)} end={l(7, 1)} dotAt={[l(7, 0.3), l(7, 0.35), l(7, 0.4), l(7, 0.45)]} hops={Array.from({ length: 12 }, (_, i) => l(7, 0.5 + 0.033 * i))} land={{ k: 3, at: l(7, 0.9) }} lapLabel />
      <Vis a={l(7, 0.62)} b={l(7, 1)}>
        <Tag x={560} y={740} start={l(7, 0.62)} size={44} color={HAND}>3 laps of 4</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-add ----------
const Sol1Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const drop = ease(f, l(0, 0.06), 26);
  const Y = 410 + 110 * drop;
  const slots: Record<number, SlotSpec> = {};
  DIGITS.forEach((d, i) => (slots[i] = { d, at: -99 }));
  const bx = (a: number, b: number) => [SX(a) - 55, SX(b) + 55] as const;
  return (
    <Bg>
      <Strip noSlots start={-99} o={1 - drop} />
      {/* the 12 slots, pulled down into a row */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {DIGITS.map((d, i) => (
          <div key={i}>
            <Slot x={SX(i)} y={Y} spec={{ d, at: -99, star: i === 8 && f > l(3, 0) ? true : false }} />
            {i < 11 && <div style={{ position: 'absolute', left: SX(i) + 73.5 - 20, top: Y - 24, width: 40, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted, opacity: drop }}>+</div>}
          </div>
        ))}
      </div>
      <Vis a={l(0, 0.45)}>
        <Brace x1={bx(0, 5)[0]} x2={bx(0, 5)[1]} y={Y + 46} start={l(0, 0.5)} />
        <Rw x={(SX(0) + SX(5)) / 2} y={Y + 128} c gap={12}>
          <X tex="=" size={56} start={l(0, 0.8)} />
          <W size={66} color={ACC} start={l(0, 0.8)}>29</W>
        </Rw>
      </Vis>
      <Vis a={l(1, 0.05)}>
        <Brace x1={bx(6, 11)[0]} x2={bx(6, 11)[1]} y={Y + 46} start={l(1, 0.1)} />
        <Rw x={(SX(6) + SX(11)) / 2} y={Y + 128} c gap={12}>
          <X tex="=" size={56} start={l(1, 0.2)} />
          <W size={66} color={ACC} start={l(1, 0.2)}>25</W>
        </Rw>
        <Rw x={300} y={760} c gap={18}>
          <X tex="29 + 25 =" size={64} start={l(1, 0.62)} />
          <Fx start={l(1, 0.8)}><Spot s="54" size={84} at={l(1, 0.88)} ring={f >= l(2, 0.5) ? OK : ACC} color={f >= l(2, 0.5) ? OK : ACC} /></Fx>
        </Rw>
      </Vis>
      <Vis a={l(2, 0)}>
        <Rw x={900} y={760} gap={16}>
          <W size={60} color={OK} start={l(2, 0.5)}>units digit = 4</W>
        </Rw>
        <ChoiceRow x={860} y={150} size={44} starts={ChipsStarts(l(2, 0.05))} lit={2} litAt={l(2, 0.9)} />
      </Vis>
      <Chime at={l(2, 0.9)} />
      {/* L3: the sneaky 9^9 */}
      <Vis a={l(3, 0.02)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <PTile x={760} y={430} tex="9^{9}" size={90} w={250} h={190} glow={C.amber} />
        <Fx start={l(3, 0.3)} style={{ position: 'absolute', left: 860, top: 285, fontSize: 64, color: C.amber }}>★</Fx>
        <SixChip x={1160} y={430} start={l(3, 0.5)} x2={l(3, 0.7)} size={80} rot={-6} />
        <Tag x={960} y={600} c start={l(3, 0.78)} size={48}>→ traps</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- sol2 ----------
type Row = { y: number };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const slots: Record<number, SlotSpec> = {
    0: { d: '1', at: l(1, 0.1) },
    1: { d: '4', at: l(1, 0.15) },
    2: { d: '7', at: l(1, 0.2) },
    3: { d: '6', at: l(1, 0.25) },
    4: { d: '5', at: l(1, 0.5) },
    5: { d: '6', at: l(1, 0.65) },
    6: { d: '3', at: l(2, 0.3) },
    7: { d: '6', at: l(2, 0.9) },
    8: { d: '9', at: l(3, 0.2) },
    9: { d: '0', at: l(3, 0.5) },
    10: { d: '1', at: l(3, 0.9) },
    11: { d: '6', at: l(4, 0.9) },
  };
  Object.keys(slots).forEach((k) => {
    const i = +k;
    slots[i].check = l(5, 0.08 + 0.045 * i);
  });
  const arrowRow = (y: number, a: number, base: string, e1: string, n: number, tail: React.ReactNode, tailAt: number) => (
    <Rw x={120} y={y} gap={22}>
      <X tex={`${base}^{${e1}}`} size={60} start={a} />
      <Hop n={n} start={a + 6} />
      <X tex={`${base}^{${+e1 - 4 * n}}`} size={60} start={a + 12} />
      <Fx start={tailAt} style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>{tail}</Fx>
    </Rw>
  );
  return (
    <Bg>
      <Strip slots={slots} start={-99} />
      <ShelfBig start={l(0, 0.15)} end={l(0, 0.45)} />
      {/* L0: add 4 to the power */}
      <Vis a={l(0, 0.45)} b={l(1, 0)}>
        <Shelf />
        <Loop cx={330} cy={690} r={105} base="powers of 7" digits={['7', '9', '3', '1']} start={l(0, 0.45)} hops={[0.58, 0.66, 0.74, 0.82, 0.9].map((t) => l(0, t))} land={{ k: 0, at: l(0, 0.93) }} lapLabel />
        <Card x={640} y={560} w={500} start={l(0, 0.6)} style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.3 }}>
          Add 4 to the power: <span style={{ color: ACC }}>same last digit</span>
        </Card>
      </Vis>
      <Vis a={l(1, 0)}><Shelf /></Vis>
      {/* L1: already small, 5 and 6, stop at 4 */}
      <Vis a={l(1, 0.05)} b={l(1, 0.4)}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: SX(i) - 22, top: 488 }}>
            <MarkIcon ok size={44} start={l(1, 0.1 + 0.05 * i)} />
          </div>
        ))}
        <Rw x={120} y={620} gap={16}><W size={48} color={ACC} start={l(1, 0.1)}>already small</W></Rw>
      </Vis>
      <Vis a={l(1, 0.4)} b={l(1, 0.72)}>
        {arrowRow(600, l(1, 0.42), '5', '5', 1, <Tex tex="= 5" size={60} />, l(1, 0.5))}
        {arrowRow(730, l(1, 0.55), '6', '6', 1, <><Tex tex="= " size={60} /><Spot s="36" size={72} at={l(1, 0.68)} /></>, l(1, 0.62))}
      </Vis>
      <Vis a={l(1, 0.72)} b={l(2, 0)}>
        <Rw x={120} y={640} gap={16}>
          <W size={44} start={l(1, 0.75)} color={C.ink}>stop at power</W>
          {[1, 2, 3, 4].map((p, i) => (
            <Fx key={p} start={l(1, 0.78 + 0.05 * i)} style={{ background: C.card, border: `4px solid ${ACC}`, borderRadius: 16, padding: '2px 22px', fontSize: 46, fontWeight: 900, color: ACC }}>
              {p}
            </Fx>
          ))}
        </Rw>
      </Vis>
      {/* L2: 7^7 and 8^8 */}
      <Vis a={l(2, 0.02)} b={l(3, 0)}>
        {arrowRow(600, l(2, 0.03), '7', '7', 1, <><Tex tex="= " size={60} /><Spot s="343" size={72} at={l(2, 0.3)} /></>, l(2, 0.25))}
        {arrowRow(730, l(2, 0.5), '8', '8', 1, <><Tex tex="= " size={60} /><Spot s="4,096" size={72} at={l(2, 0.9)} /></>, l(2, 0.8))}
      </Vis>
      {/* L4: 9^9, 10^10, 11^11 */}
      <Vis a={l(3, 0.02)} b={l(4, 0)}>
        {arrowRow(540, l(3, 0.03), '9', '9', 2, <Tex tex="= 9" size={60} />, l(3, 0.15))}
        {arrowRow(650, l(3, 0.22), '10', '10', 2, <><Tex tex="= " size={60} /><Spot s="100" size={72} at={l(3, 0.44)} /></>, l(3, 0.38))}
        {arrowRow(760, l(3, 0.52), '11', '11', 2, <><Tex tex="= " size={60} /><Spot s="1,331" size={72} at={l(3, 0.88)} /></>, l(3, 0.8))}
      </Vis>
      {/* L5 */}
      <Vis a={l(4, 0.02)} b={l(5, 0)}>
        {arrowRow(600, l(4, 0.05), '12', '12', 2, null, l(4, 0.05))}
        <Rw x={120} y={730} gap={18}>
          <W size={44} color={C.muted} start={l(4, 0.45)}>ends like</W>
          <X tex="2^{4} =" size={60} start={l(4, 0.5)} />
          <Fx start={l(4, 0.6)}><Spot s="16" size={72} at={l(4, 0.85)} /></Fx>
        </Rw>
      </Vis>
      {/* L6 */}
      <Vis a={l(5, 0.05)} b={l(6, 0)}>
        <Rw x={120} y={640} gap={20}>
          <W size={44} color={C.muted} start={l(5, 0.15)}>same 12 digits</W>
          <Arrow start={l(5, 0.55)} />
          <Fx start={l(5, 0.6)}><Spot s="54" size={84} at={l(5, 0.7)} /></Fx>
          <Arrow start={l(5, 0.78)} />
          <Fx start={l(5, 0.8)}><Spot s="4" size={84} at={l(5, 0.85)} ring={OK} color={OK} /></Fx>
        </Rw>
      </Vis>
      {/* L7 */}
      <Vis a={l(6, 0.1)}>
        <Card x={120} y={540} w={1000} start={l(6, 0.12)} color={ACC} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>Huge powers? Knock off fours.</Card>
        <Rw x={620} y={760} c><X tex="99^{99}" size={90} color={C.muted} start={l(6, 0.6)} /></Rw>
      </Vis>
      <div style={{ opacity: 0 * f }} />
    </Bg>
  );
};

// ---------- traps ----------
const TrapChoices: React.FC<{ bad: { i: number; at: number }[]; active?: [number, number, number] }> = ({ bad }) => <ChoiceRow x={380} y={150} size={44} starts={ChipsStarts(-99)} bad={bad} />;
const WrongRow: React.FC<{ x: number; y: number; at: number; strikeAt: number; children: React.ReactNode }> = ({ x, y, at, strikeAt, children }) => (
  <Rw x={x} y={y} gap={0}>
    <Fx start={at}>
      <Strike at={strikeAt}>{children}</Strike>
    </Fx>
  </Rw>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const bad = [
    { i: 3, at: l(0, 0.1) },
    { i: 0, at: l(2, 0.1) },
    { i: 1, at: l(5, 0.1) },
    { i: 4, at: l(7, 0.05) },
  ];
  const fourSlots = (cx: number) => cx;
  return (
    <Bg>
      <TrapChoices bad={bad} />
      {/* L0 + L1: nine to the ninth */}
      <Loop cx={470} cy={560} r={125} base="powers of 9" digits={['9', '1']} start={l(0, 0.55)} end={l(2, 0)} dotAt={[l(0, 0.58), l(0, 0.62)]} wrongAt={l(0, 0.78)} wrongK={1} />
      <Vis a={l(0, 0.3)} b={l(1, 0.02)}>
        <PTile x={1130} y={450} tex="9^{9}" size={70} w={170} h={130} />
        <Slot x={1130} y={600} spec={{ d: '1', at: l(0, 0.6), color: ERR }} />
        <Fx start={l(0, 0.82)} style={{ position: 'absolute', left: 1230, top: 560 }}><MarkIcon ok={false} size={60} start={l(0, 0.82)} /></Fx>
      </Vis>
      <Vis a={l(1, 0.1)} b={l(2, 0)}>
        <Tag x={470} y={745} c start={l(1, 0.15)} size={44}>even powers → 1</Tag>
        <Rw x={900} y={400} gap={16}><X tex="9 - 1 = 8" size={64} start={l(1, 0.5)} /></Rw>
        <WrongRow x={900} y={530} at={l(1, 0.75)} strikeAt={l(1, 0.92)}>
          <Tex tex="54 - 8 = 46" size={64} color={ERR} />
        </WrongRow>
        <Rw x={900} y={650} gap={16}><W size={48} color={ERR} start={l(1, 0.85)}>ends in 6</W></Rw>
      </Vis>
      {/* L2 + L3: 4^4, 8^8, 12^12 */}
      <Vis a={l(2, 0.05)} b={l(4, 0)}>
        {[0, 1, 2].map((i) => (
          <PTile key={i} x={430 + i * 530} y={330} tex={['4^{4}', '8^{8}', '12^{12}'][i]} size={56} w={190} h={110} />
        ))}
      </Vis>
      <Vis a={l(2, 0.05)} b={l(3, 0)}>
        {[0, 1, 2].map((i) => (
          <Slot key={i} x={430 + i * 530} y={480} size={80} spec={{ d: ['4', '8', '2'][i], at: l(2, 0.55 + 0.17 * i), color: ERR }} />
        ))}
      </Vis>
      <Loop cx={430} cy={610} r={95} base="powers of 4" digits={['4', '6']} start={l(3, 0.05)} end={l(4, 0)} dotAt={[l(3, 0.05), l(3, 0.05)]} hops={[0.2, 0.3, 0.4, 0.5].map((t) => l(3, t))} land={{ k: 1, at: l(3, 0.6), color: OK }} labelSize={36} />
      <Loop cx={960} cy={610} r={95} base="powers of 8" digits={['8', '4', '2', '6']} start={l(3, 0.05)} end={l(4, 0)} dotAt={[l(3, 0.05), l(3, 0.05), l(3, 0.05), l(3, 0.05)]} hops={[0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.56, 0.62].map((t) => l(3, t))} land={{ k: 3, at: l(3, 0.66), color: OK }} labelSize={36} />
      <Loop cx={1490} cy={610} r={95} base="powers of 2" digits={['2', '4', '8', '6']} start={l(3, 0.05)} end={l(4, 0)} dotAt={[l(3, 0.05), l(3, 0.05), l(3, 0.05), l(3, 0.05)]} hops={[0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.56, 0.62, 0.68, 0.72, 0.76, 0.8].map((t) => l(3, t))} land={{ k: 3, at: l(3, 0.7), color: OK }} labelSize={36} />
      <Tag x={960} y={765} c start={l(3, 0.74)} end={l(4, 0)} size={44}>full laps → last step</Tag>
      {/* L4 */}
      <Vis a={l(4, 0.03)} b={l(5, 0)}>
        <Rw x={140} y={330} gap={0}><X tex="6 + 6 + 6 = 18" size={64} start={l(4, 0.05)} /></Rw>
        <Rw x={140} y={450} gap={0}><X tex="4 + 8 + 2 = 14" size={64} start={l(4, 0.3)} /></Rw>
        <Rw x={1000} y={330} gap={0}><X tex="18 - 14 = 4" size={64} start={l(4, 0.55)} /></Rw>
        <WrongRow x={140} y={620} at={l(4, 0.72)} strikeAt={l(4, 0.92)}>
          <Tex tex="54 - 4 = 50" size={64} color={ERR} />
        </WrongRow>
        <Rw x={900} y={620} gap={0}><W size={48} color={ERR} start={l(4, 0.88)}>ends in 0</W></Rw>
      </Vis>
      {/* L5 + L6: 12^12 treated like 2^2 */}
      <Vis a={l(5, 0.05)} b={l(7, 0)}>
        <PTile x={330} y={360} tex="12^{12}" size={64} w={230} h={130} />
      </Vis>
      <Vis a={l(5, 0.35)} b={l(6, 0)}>
        <Rw x={470} y={360} gap={20}>
          <Fx start={l(5, 0.4)}><Strike at={l(5, 0.9)}><Arrow start={l(5, 0.4)} color={ERR} /><Tex tex="2^{2}" size={64} color={ERR} /></Strike></Fx>
        </Rw>
      </Vis>
      <Vis a={l(6, 0.05)} b={l(7, 0)}>
        <Tag x={1500} y={160} c start={l(6, 0.1)} size={44}>power: only knock off 4s</Tag>
        <Rw x={620} y={360} gap={0}><X tex="2^{2} = 4" size={64} start={l(6, 0.5)} color={ERR} /></Rw>
        <Rw x={1130} y={360} gap={14}><W size={44} color={C.muted} start={l(6, 0.58)}>true last digit</W><W size={60} color={ACC} start={l(6, 0.6)}>6</W></Rw>
        <Rw x={140} y={540} gap={0}><X tex="6 - 4 = 2" size={64} start={l(6, 0.68)} /></Rw>
        <WrongRow x={140} y={690} at={l(6, 0.8)} strikeAt={l(6, 0.95)}>
          <Tex tex="54 - 2 = 52" size={64} color={ERR} />
        </WrongRow>
        <Rw x={900} y={690} gap={0}><W size={48} color={ERR} start={l(6, 0.9)}>ends in 2</W></Rw>
      </Vis>
      {/* L7: stopped at 10^10, then the last two */}
      <Vis a={l(7, 0.02)}>
        <Strip y={340} start={-99} forgot={f < l(7, 0.62) ? [10, 11] : []} slots={Object.fromEntries(DIGITS.map((d, i) => [i, { d, at: -99 }]))} />
      </Vis>
      <Tag x={1500} y={508} c start={l(7, 0.2)} end={l(7, 0.62)} color={C.amber} size={40}>forgot these two</Tag>
      <Vis a={l(7, 0.33)} b={l(7, 0.62)}>
        <WrongRow x={140} y={650} at={l(7, 0.36)} strikeAt={l(7, 0.55)}>
          <Tex tex="1 + 4 + 7 + 6 + 5 + 6 + 3 + 6 + 9 + 0 = 47" size={56} color={ERR} />
        </WrongRow>
      </Vis>
      <Vis a={l(7, 0.62)}>
        <Rw x={300} y={600} gap={0}><X tex="1 + 6 = 7" size={64} start={l(7, 0.68)} /></Rw>
        <Rw x={300} y={730} gap={0}><X tex="47 + 7 = 54" size={64} start={l(7, 0.82)} color={OK} /></Rw>
        <Fx start={l(7, 0.92)} style={{ position: 'absolute', left: 780, top: 700 }}><MarkIcon ok size={60} start={l(7, 0.92)} /></Fx>
      </Vis>
      <div style={{ opacity: 0 * fourSlots(1) }} />
    </Bg>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ start: number; mark?: number }> = ({ start, mark = 1e9 }) => (
  <Card x={160} y={200} w={1600} start={start} style={{ padding: '30px 40px' }}>
    <div style={{ fontSize: 52, fontWeight: 600 }}>What is the units digit of</div>
    <div style={{ marginTop: 20, textAlign: 'center' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
        <Mark on={mark}><Tex tex="13^{13} + 14^{14}" size={66} /></Mark>
        <Tex tex="+ \cdots +" size={66} />
        <Mark on={mark + 10}><Tex tex="18^{18}" size={66} /></Mark>
        <Tex tex="?" size={66} />
      </span>
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <VQ start={l(0, 0.02)} mark={l(0, 0.4)} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={200} w={1180} start={0} style={{ padding: '26px 36px' }}>
      <div style={{ fontSize: 46, fontWeight: 600 }}>What is the units digit of</div>
      <div style={{ marginTop: 14, textAlign: 'center' }}>
        <Tex tex="13^{13} + 14^{14} + \cdots + 18^{18}\,?" size={52} />
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VX = (i: number) => 330 + 252 * i;
const VTEX = ['13^{13}', '14^{14}', '15^{15}', '16^{16}', '17^{17}', '18^{18}'];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const slots: Record<number, SlotSpec> = {
    0: { d: '3', at: l(0, 0.9) },
    1: { d: '6', at: l(1, 0.4) },
    2: { d: '5', at: l(1, 0.7) },
    3: { d: '6', at: l(1, 0.92) },
    4: { d: '7', at: l(2, 0.45) },
    5: { d: '4', at: l(2, 0.95) },
  };
  const done = f >= l(3, 0.5);
  return (
    <Bg>
      {VTEX.map((t, i) => (
        <div key={i}>
          <PTile x={VX(i)} y={290} tex={t} size={58} w={200} h={120} />
          {i < 5 && <div style={{ position: 'absolute', left: VX(i) + 126 - 20, top: 268, width: 40, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>+</div>}
          <Slot x={VX(i)} y={430} size={76} spec={slots[i]} />
        </div>
      ))}
      <Vis a={l(0, 0.05)} b={l(1, 0)}>
        <Rw x={160} y={640} gap={22}>
          <X tex="13^{13}" size={64} start={l(0, 0.05)} />
          <Hop n={3} start={l(0, 0.2)} />
          <X tex="13^{1}" size={64} start={l(0, 0.32)} />
        </Rw>
        <Rw x={160} y={760} gap={16}>
          <W size={48} color={ACC} start={l(0, 0.62)}>ends in 3</W>
        </Rw>
      </Vis>
      <Vis a={l(1, 0.03)} b={l(2, 0)}>
        <Loop cx={330} cy={700} r={95} base="powers of 14" digits={['4', '6']} start={l(1, 0.03)} dotAt={[l(1, 0.08), l(1, 0.12)]} labelSize={36} land={{ k: 1, at: l(1, 0.3) }} />
        <Tag x={620} y={640} start={l(1, 0.2)} size={42}>even power → 6</Tag>
        <Rw x={1000} y={620} gap={20}><X tex="15^{15}" size={60} start={l(1, 0.5)} /><W size={44} color={C.muted} start={l(1, 0.55)}>ends in</W><W size={60} color={ACC} start={l(1, 0.58)}>5</W></Rw>
        <Rw x={1000} y={740} gap={20}><X tex="16^{16}" size={60} start={l(1, 0.75)} /><W size={44} color={C.muted} start={l(1, 0.8)}>ends in</W><W size={60} color={ACC} start={l(1, 0.83)}>6</W></Rw>
      </Vis>
      <Vis a={l(2, 0.03)} b={l(3, 0)}>
        <Rw x={130} y={620} gap={20}>
          <X tex="17^{17}" size={58} start={l(2, 0.05)} />
          <Hop n={4} start={l(2, 0.12)} />
          <X tex="17^{1}" size={58} start={l(2, 0.22)} />
          <X tex="= 7" size={58} start={l(2, 0.32)} />
        </Rw>
        <Rw x={130} y={740} gap={20}>
          <X tex="18^{18}" size={58} start={l(2, 0.5)} />
          <Hop n={4} start={l(2, 0.55)} />
          <X tex="18^{2}" size={58} start={l(2, 0.62)} />
        </Rw>
        <Rw x={1040} y={740} gap={16}>
          <W size={42} color={C.muted} start={l(2, 0.7)}>ends like</W>
          <X tex="8^{2} =" size={58} start={l(2, 0.74)} />
          <Fx start={l(2, 0.8)}><Spot s="64" size={68} at={l(2, 0.92)} /></Fx>
        </Rw>
      </Vis>
      <Vis a={l(3, 0.03)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg, top: 500 }} />
        <Rw x={960} y={640} c gap={20}>
          <X tex="3 + 6 + 5 + 6 + 7 + 4 =" size={60} start={l(3, 0.3)} />
          <Fx start={l(3, 0.42)}><Spot s="31" size={80} at={l(3, 0.5)} ring={done ? OK : ACC} color={done ? OK : ACC} /></Fx>
        </Rw>
        <Rw x={960} y={760} c gap={16}><W size={60} color={OK} start={l(3, 0.62)}>units digit = 1</W></Rw>
      </Vis>
      <Chime at={l(3, 0.9)} />
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; children: React.ReactNode; extra: React.ReactNode }> = ({ y, start, children, extra }) => (
  <Card x={140} y={y} w={1640} start={start} style={{ display: 'flex', alignItems: 'center', gap: 36, padding: '24px 40px' }}>
    <div style={{ flex: 1, fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>{children}</div>
    <div style={{ minWidth: 420, display: 'flex', justifyContent: 'center' }}>{extra}</div>
  </Card>
);
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <RecapRow y={150} start={l(0, 0.1)} extra={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}><Tex tex="27 + 16 =" size={50} /><Spot s="43" size={60} /></span>}>
        Adding or multiplying? Only the last digits matter.
      </RecapRow>
      <RecapRow y={430} start={l(1, 0.1)} extra={<MiniLoops start={l(1, 0.3)} />}>
        Last digits of powers repeat every 1, 2 or 4 steps. Find where each power lands.
      </RecapRow>
      <SignOff start={l(2, 0.1)} text="Go hunt last digits!" />
    </Bg>
  );
};
const MiniLoop: React.FC<{ x: number; digits: string[]; base: string }> = ({ x, digits, base }) => {
  const n = digits.length;
  const R = n === 1 ? 0 : 36;
  return (
    <g>
      <circle cx={x} cy={62} r={n === 1 ? 38 : R} fill="none" stroke="#c9cfdb" strokeWidth={4} strokeDasharray={n === 1 ? '8 6' : undefined} />
      {digits.map((d, k) => {
        const a = ((-90 + (360 * k) / n) * Math.PI) / 180;
        const px = n === 1 ? x : x + R * Math.cos(a);
        const py = n === 1 ? 62 : 62 + R * Math.sin(a);
        return (
          <g key={k}>
            <circle cx={px} cy={py} r={20} fill="#fff" stroke="#b9c0cf" strokeWidth={3} />
            <text x={px} y={py + 8} textAnchor="middle" fontSize={24} fontWeight={900} fill={C.ink}>{d}</text>
          </g>
        );
      })}
      <text x={x} y={152} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted}>{base}</text>
    </g>
  );
};
const MiniLoops: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={420} height={165} viewBox="0 0 420 165" style={{ opacity: ease(f, start, 14) }}>
      <MiniLoop x={70} digits={['5']} base="5" />
      <MiniLoop x={210} digits={['9', '1']} base="9" />
      <MiniLoop x={350} digits={['7', '9', '3', '1']} base="7" />
    </svg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-idea': Sol1Idea,
  'sol1-terms': Sol1Terms,
  'sol1-add': Sol1Add,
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
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a">Think</span>, <span key="b">it's <span style={{ color: ERR }}>6?</span></span>]}
  >
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <Tex tex="1^{1} + 2^{2} + 3^{3}" size={62} />
      <Tex tex="+ \cdots +" size={62} />
      <div style={{ position: 'relative' }}>
        <Tex tex="12^{12}" size={104} />
        <Magnifier x={255} y={120} size={170} />
      </div>
      <div style={{ marginTop: 18, width: 120, height: 120, borderRadius: 24, border: `7px dashed ${ACC}`, color: ACC, fontSize: 86, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(123,97,255,0.08)' }}>?</div>
    </div>
  </ThumbFrame>
);
