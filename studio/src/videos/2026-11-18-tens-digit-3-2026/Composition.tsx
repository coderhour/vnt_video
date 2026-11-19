import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { AMB, Card, ChoiceChip, ChoiceRow, CHIME, ERR, GREY, GRN, Say, SLUG, Tag, TICK, VIO, Vis } from './parts';
import { CalcRow, CellArc, Clock, Counter, DigitRow, FigA, Grid, type CellMark } from './figs';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [0, 2, 4, 8, 9];
const AMBER_TEX = '{\\color{#f59f0a}01}';
const VIO_TEX = (t: string) => `{\\color{#7b61ff}${t}}`;

/** The question prompt as a card: "What is the tens digit of 3^2026?" */
const Prompt: React.FC<{ size: number; mark?: number; base: string }> = ({ size, mark, base }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.28, whiteSpace: 'nowrap', fontSize: size, fontWeight: 700 }}>
    <span>
      What is the {mark !== undefined ? <Mark on={mark}>tens digit</Mark> : 'tens digit'} of
    </span>
    <Tex tex={`${base}^{2026}?`} size={size * 1.2} />
  </div>
);
const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; mark?: number; base?: string; start?: number }> = ({ x, y, w, size, mark, base = '3', start = 0 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: `${size * 0.3}px 40px`, display: 'flex', justifyContent: 'center' }}>
    <Prompt size={size} mark={mark} base={base} />
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <FigA y={150} typeAt={at(scene, 0, 0.02)} typeDur={Math.round(scene.lines[0].frames * 0.28)} braceAt={at(scene, 0, 0.38)} pulseAt={at(scene, 0, 0.62)} />
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <PromptCard x={160} y={150} w={1600} size={60} mark={at(scene, 1, 0.45)} />
    <FigA y={330} k={0.56} />
    <ChoiceRow x={560} y={705} items={CH} size={60} start={() => 4} pulse={(i) => at(scene, 2, 0.2 + 0.16 * i)} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const e1 = at(scene, 1, 0);
  const cells = [
    { d: '3', place: 'hundreds', x: 640 },
    { d: '6', place: 'tens', x: 920 },
    { d: '5', place: 'ones', x: 1200 },
  ];
  return (
    <Bg>
      <PromptCard x={160} y={140} w={1600} size={44} start={-10} />
      <ChoiceRow x={640} y={255} items={CH} size={40} start={() => -10} />
      <Vis b={e1}>
        {cells.map((c, i) => (
          <div key={c.d} style={{ position: 'absolute', left: c.x - 130, top: 400, width: 260, textAlign: 'center' }}>
            <Digit big start={at(scene, 0, 0.5 + 0.1 * i)} text={c.d} />
            <Label start={at(scene, 0, 0.62 + 0.08 * i)} text={c.place} color={i === 1 ? VIO : C.muted} />
          </div>
        ))}
        <Box on={at(scene, 0, 0.78)} x={920 - 100} y={385} w={200} h={250} />
      </Vis>
      <Vis a={e1}>
        <DigitRow y={420} greenAt={at(scene, 1, 0.55)} labelAt={-100} tag />
      </Vis>
      <Tag x={960} y={650} center start={at(scene, 1, 0.58)} color={GRN} size={50}>just the last two digits</Tag>
      <div style={{ display: 'none' }}>{at(scene, 0, 0)}</div>
    </Bg>
  );
};
const Digit: React.FC<{ big?: boolean; start: number; text: string }> = ({ start, text }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return <div style={{ fontSize: 230, fontWeight: 900, lineHeight: 1.1, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>{text}</div>;
};
const Label: React.FC<{ start: number; text: string; color: string }> = ({ start, text, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return <div style={{ fontSize: 46, fontWeight: 800, color, opacity: o, marginTop: 2 }}>{text}</div>;
};
const Box: React.FC<{ on: number; x: number; y: number; w: number; h: number }> = ({ on, x, y, w, h }) => {
  const f = useCurrentFrame();
  const o = ease(f, on, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, border: `8px solid ${VIO}`, opacity: o, transform: `scale(${1.25 - 0.25 * o})`, background: C.violetSoft }} />;
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <PromptCard x={120} y={160} w={1100} size={50} />
    <ChoiceRow x={150} y={400} items={CH} size={56} start={() => 4} />
    <FigA y={520} k={0.38} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- keep ----------
const GX = 110;
const GY = 215;
const Keep: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const cellT: Record<number, number> = { 1: s(1, 0.04), 2: s(1, 0.14), 3: s(1, 0.25), 4: s(1, 0.37), 5: s(2, 0.12), 6: s(4, 0.72) };
  const fill = (k: number) => cellT[k] ?? 1e9;
  const dropAt = s(2, 0.12);
  return (
    <Bg>
      <Grid x={GX} y={GY} show={0} fill={fill} />
      <Tag x={GX} y={148} start={s(0, 0.45)} color={GRN} size={44}>keep the last two digits</Tag>
      <CalcRow x={1060} y={215} start={s(1, 0.6)} lead="81 \times 3 =" digits={[{ ch: '2', mode: 'drop' }, { ch: '4', mode: 'keep' }, { ch: '3', mode: 'keep' }]} markAt={dropAt} lift={34} />
      <Tag x={1060} y={345} start={s(2, 0.5)} color={VIO} size={48}>drop the 200?</Tag>
      <CalcRow x={1060} y={450} start={s(3, 0.1)} lead="200 \times 3 =" digits={[{ ch: '6', mode: 'drop' }, { ch: '0', mode: 'drop' }, { ch: '0', mode: 'drop' }]} markAt={s(3, 0.14)} lift={0} />
      <Tag x={1060} y={565} start={s(3, 0.5)} color={GREY} size={40}>whole hundreds stay whole hundreds</Tag>
      <CalcRow x={1060} y={650} start={s(4, 0.28)} lead="43 \times 3 =" digits={[{ ch: '1', mode: 'drop' }, { ch: '2', mode: 'keep' }, { ch: '9', mode: 'keep' }]} markAt={s(4, 0.62)} lift={34} />
    </Bg>
  );
};

// ---------- list ----------
const List: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const T: Record<number, number> = {};
  [7, 8, 9, 10].forEach((k, i) => (T[k] = s(0, 0.06 + 0.12 * i)));
  [11, 12, 13, 14, 15, 16].forEach((k, i) => (T[k] = s(1, 0.04 + 0.14 * i)));
  T[17] = s(2, 0.08);
  T[18] = s(2, 0.24);
  T[19] = s(2, 0.4);
  T[20] = s(2, 0.64);
  const fill = (k: number) => (k <= 6 ? -100 : (T[k] ?? 1e9));
  const flip = s(4, 0.0);
  const clockT = (j: number) => flip + 6 + j * 3;
  return (
    <Bg>
      <Grid
        x={GX}
        y={GY}
        show={-100}
        fill={fill}
        fadeAt={flip}
        pulse={(k) => (k === 10 ? s(0, 0.8) : k === 20 ? s(2, 0.88) : k === 1 ? s(3, 0.72) : undefined)}
      />
      <CalcRow x={1060} y={250} start={s(3, 0.1)} end={flip} lead={`${AMBER_TEX} \\times 3 =`} digits={[{ ch: '0', color: C.ink }, { ch: '3', color: C.ink }]} size={84} />
      <Clock cx={520} cy={505} R={285} appear={clockT} arrowAt={s(4, 0.45)} />
      <Tag x={1060} y={400} start={s(4, 0.6)} color={VIO} size={54}>repeats every 20 powers</Tag>
    </Bg>
  );
};

// ---------- laps ----------
const Laps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  // Phase 1: three slow laps. Phase 2: fast-forward the counter to 101. Phase 3: parked on 01.
  const a = s(0, 0.04);
  const b = s(0, 0.26);
  const c = s(0, 0.6);
  const p1 = ease(f, a, b - a);
  const fast = f >= b && f < c;
  const parked = f >= c;
  let pos: number | null = null;
  let laps = 0;
  if (f >= a) {
    if (f < b) {
      pos = (60 * p1) % 20;
      laps = Math.floor((60 * p1) / 20);
    } else if (fast) {
      pos = ((f - b) * 2.2) % 20;
      laps = Math.min(100, Math.round(3 + 98 * ease(f, b, c - b)));
    } else {
      pos = 0;
      laps = 101;
    }
  }
  // Phase 4: six steps from 01, one spot at a time.
  const stepAt = (n: number) => s(2, 0.18 + 0.11 * n);
  let steps = 0;
  let sp = 0;
  for (let n = 0; n < 6; n++) {
    sp += ease(f, stepAt(n), 9);
    if (f >= stepAt(n) + 5) steps = n + 1;
  }
  const stepping = f >= s(2, 0);
  if (stepping) pos = sp;
  const centre = stepping ? (steps > 0 ? <Counter n={steps} label={steps === 1 ? 'step' : 'steps'} color={VIO} /> : <Counter n={101} label="laps" />) : f >= a ? <Counter n={laps} label="laps" /> : null;
  const ans = s(3, 0.78);
  return (
    <Bg>
      <ChoiceRow x={1010} y={140} items={CH} size={40} start={() => -10} lit={(i) => (i === 1 ? s(3, 0.86) : 1e9)} />
      <Clock cx={520} cy={505} R={285} appear={() => -100} pos={pos} ghost={fast} glow={{ j: 6, at: s(3, 0.0) }}>
        {centre}
      </Clock>
      <CalcRow x={1010} y={222} start={s(0, 0.02)} lead="3^{2026}" digits={[]} size={72} />
      <CalcRow x={1010} y={330} start={s(0, 0.55)} lead={`${VIO_TEX('20')} \\times 101 = 2020`} digits={[]} size={64} />
      <CalcRow x={1010} y={425} start={s(1, 0.45)} lead="2026 - 2020 = 6" digits={[]} size={64} />
      <Tag x={1010} y={520} start={s(1, 0.72)} color={VIO} size={46}>101 laps + 6 steps</Tag>
      <CalcRow x={1010} y={592} start={s(2, 0.5)} lead="3^{2026} \to \text{ends like } 3^{6}" digits={[]} size={58} />
      <CalcRow x={1010} y={700} start={s(3, 0.1)} lead="3^{6} \to" digits={[{ ch: '2', ring: VIO, ringAt: s(3, 0.5) }, { ch: '9' }]} size={88} />
      <Confetti x={1750} y={500} start={ans} seed={5} />
      <Answer x={1750} y={500} value="2" start={ans} chime={CHIME} />
    </Bg>
  );
};

// ---------- square ----------
const Square: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  return (
    <Bg>
      <Tag x={120} y={150} start={s(0, 0.45)} color={VIO} size={48}>jump ahead by squaring</Tag>
      <CalcRow x={120} y={235} start={s(1, 0.1)} lead="3^{5} = 3 \times 3 \times 3 \times 3 \times 3 =" digits={[{ ch: '2' }, { ch: '4' }, { ch: '3' }]} size={68} />
      <CalcRow x={120} y={350} start={s(2, 0.12)} lead="3^{5} \times 3^{5} = 3^{10}" digits={[]} size={68} />
      <Tag x={1050} y={365} start={s(2, 0.3)} color={C.blue} size={44}>5 + 5 = 10 threes</Tag>
      <CalcRow x={120} y={470} start={s(2, 0.62)} lead="3^{5} \to" digits={[{ ch: '2', mode: 'drop' }, { ch: '4', mode: 'keep' }, { ch: '3', mode: 'keep' }]} markAt={s(2, 0.72)} size={68} lift={26} />
      <CalcRow x={120} y={595} start={s(3, 0.1)} lead="43 \times 43 =" digits={[{ ch: '1', mode: 'drop' }, { ch: '8', mode: 'drop' }, { ch: '4', mode: 'keep' }, { ch: '9', mode: 'keep' }]} markAt={s(3, 0.55)} size={68} lift={26} />
      <Card x={1010} y={595} w={760} start={s(3, 0.72)} color={GRN} style={{ padding: '10px 28px' }}>
        <Tex tex="3^{10} \text{ ends in } 49" size={60} color={GRN} />
      </Card>
      <CalcRow x={120} y={720} start={s(4, 0.35)} lead="49 \times 49 =" digits={[{ ch: '2', mode: 'drop' }, { ch: '4', mode: 'drop' }, { ch: '0', mode: 'keep', color: AMB }, { ch: '1', mode: 'keep', color: AMB }]} markAt={s(4, 0.7)} size={68} lift={26} />
      <Card x={1010} y={720} w={760} start={s(4, 0.78)} color={AMB} style={{ padding: '10px 28px' }}>
        <Tex tex={`3^{20} \\text{ ends in } ${AMBER_TEX}`} size={60} />
      </Card>
    </Bg>
  );
};

// ---------- jump ----------
const Jump: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  return (
    <Bg>
      <CalcRow x={120} y={170} start={s(0, 0.3)} lead={`\\cdots ${AMBER_TEX} \\times \\cdots ${AMBER_TEX} = \\cdots ${AMBER_TEX}`} digits={[]} size={72} />
      <CalcRow x={120} y={300} start={s(1, 0.2)} lead="3^{2020} = \underbrace{3^{20} \times 3^{20} \times \cdots \times 3^{20}}_{101 \text{ copies}}" digits={[]} size={60} />
      <CalcRow x={120} y={485} start={s(1, 0.7)} lead={`\\Rightarrow\\ \\text{ends in } ${AMBER_TEX}`} digits={[]} size={60} />
      <CalcRow x={120} y={590} start={s(2, 0.25)} lead="3^{6} = 243 \times 3 = 729" digits={[]} size={68} />
      <CalcRow x={120} y={690} start={s(3, 0.1)} lead={`${AMBER_TEX} \\times 29 \\to`} digits={[{ ch: '2', ring: VIO, ringAt: s(3, 0.62) }, { ch: '9' }]} size={80} />
      <Tag x={820} y={710} start={s(3, 0.82)} color={VIO} size={46}>2 again!</Tag>
      <Card x={1020} y={190} w={800} start={s(4, 0.35)} color={VIO} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>
        long list? square to jump ahead
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TX = 730;
const TY = 170;
const TrapCard: React.FC<{ a: number; b?: number; color?: string; children: React.ReactNode }> = ({ a, b, color = ERR, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: TX, top: TY, width: 1110, height: 640, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${color}`, background: 'rgba(255,255,255,0.7)' }} />
    {children}
  </Vis>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const CX = TX + 50;
  const marks: CellMark[] = [
    { k: 20, color: AMB, at: s(0, 0.2), end: s(1, 0.0) },
    { k: 5, color: ERR, at: s(2, 0.3), end: s(3, 0.0) },
    { k: 6, color: GRN, at: s(2, 0.3), end: s(3, 0.0) },
    { k: 7, color: ERR, at: s(3, 0.3), end: s(4, 0.0) },
    { k: 6, color: GRN, at: s(3, 0.3), end: s(4, 0.0) },
    { k: 6, color: GRN, at: s(4, 0.0), end: s(5, 0.0) },
  ];
  return (
    <Bg>
      <Grid x={90} y={225} s={0.68} fill={() => -100} marks={marks} hops={false} labelPulse={(k) => s(5, 0.3 + 0.026 * k)}>
        <CellArc flat a={6} b={5} color={ERR} start={s(2, 0.55)} end={s(3, 0.0)} />
        <CellArc flat a={6} b={7} color={ERR} start={s(3, 0.55)} end={s(4, 0.0)} />
      </Grid>
      {/* A */}
      <TrapCard a={s(0, 0)} b={s(2, 0)}>
        <ChoiceChip x={CX} y={TY + 40} letter="A" value={0} start={s(0, 0.05)} />
        <CalcRow x={CX} y={TY + 175} start={s(0, 0.5)} lead="3^{2020} \to" digits={[{ ch: '0', ring: ERR, ringAt: s(0, 0.72), round: true, color: AMB }, { ch: '1', color: AMB }]} size={104} />
        <CalcRow x={CX} y={TY + 340} start={s(1, 0.15)} lead="2020 \xrightarrow{+6 \text{ steps}} 2026" digits={[]} size={76} />
        <Tag x={CX} y={TY + 490} start={s(1, 0.55)} color={ERR} size={48}>don't drop the leftover</Tag>
      </TrapCard>
      {/* C */}
      <TrapCard a={s(2, 0)} b={s(3, 0)}>
        <ChoiceChip x={CX} y={TY + 40} letter="C" value={4} start={s(2, 0.05)} />
        <CalcRow x={CX} y={TY + 190} start={s(2, 0.5)} lead="3^{5} \to" digits={[{ ch: '4', ring: ERR, ringAt: s(2, 0.78), round: true }, { ch: '3' }]} size={104} />
        <Tag x={CX} y={TY + 380} start={s(2, 0.45)} color={ERR} size={48}>one step early</Tag>
      </TrapCard>
      {/* D */}
      <TrapCard a={s(3, 0)} b={s(4, 0)}>
        <ChoiceChip x={CX} y={TY + 40} letter="D" value={8} start={s(3, 0.05)} />
        <CalcRow x={CX} y={TY + 190} start={s(3, 0.5)} lead="3^{7} \to" digits={[{ ch: '8', ring: ERR, ringAt: s(3, 0.78), round: true }, { ch: '7' }]} size={104} />
        <Tag x={CX} y={TY + 380} start={s(3, 0.45)} color={ERR} size={48}>one step too far</Tag>
      </TrapCard>
      {/* E */}
      <TrapCard a={s(4, 0)} b={s(5, 0)}>
        <ChoiceChip x={CX} y={TY + 40} letter="E" value={9} start={s(4, 0.05)} />
        <Place x={CX + 120} y={TY + 170} start={s(4, 0.35)} />
      </TrapCard>
      {/* habit */}
      <TrapCard a={s(5, 0)} color={GRN}>
        <Say x={TX + 555} y={TY + 150} center start={s(5, 0.08)} size={64}>number every ending</Say>
        <CalcRow x={TX + 150} y={TY + 300} start={s(5, 0.3)} lead="3^{1},\ 3^{2},\ 3^{3},\ \ldots" digits={[]} size={92} />
      </TrapCard>
    </Bg>
  );
};
/** "29" big, tens label violet, ones label red with the 9 circled. */
const Place: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const r = ease(f, start + 24, 10);
  const v = ease(f, start + 6, 10);
  const cell = (dx: number, d: string, col: string, ring: number, label: string, lc: string) => (
    <div style={{ position: 'absolute', left: dx, top: 0, width: 190, textAlign: 'center' }}>
      <div style={{ position: 'relative', height: 230, boxSizing: 'border-box', borderRadius: 36, border: `8px solid ${col}`, borderColor: `rgba(${col === VIO ? '123,97,255' : '239,67,67'},${ring})`, fontSize: 190, fontWeight: 900, lineHeight: '214px', color: C.ink }}>{d}</div>
      <div style={{ marginTop: 14, fontSize: 52, fontWeight: 800, color: lc, opacity: ring }}>{label}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {cell(0, '2', VIO, v, 'tens', VIO)}
      {cell(230, '9', ERR, r, 'ones', ERR)}
    </div>
  );
};

// ---------- variant ----------
const DIGITS7 = <DigitRow y={560} k={0.8} tag={false} />;
const Variant: SceneComponent = () => (
  <Bg>
    <PromptCard x={160} y={230} w={1600} size={66} base="7" />
    {DIGITS7}
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <PromptCard x={120} y={160} w={1100} size={50} base="7" />
    <DigitRow y={380} k={0.6} tag={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const V7 = [7, 49, 43, 1];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const cellT = [s(0, 0.2), s(0, 0.85), s(1, 0.8), s(2, 0.8)];
  const stepA = s(4, 0.2);
  const stepB = s(4, 0.45);
  const pos = f < stepA ? null : ease(f, stepA, 9) + ease(f, stepB, 9);
  const clockSpot = [0, 1, 2, 3];
  void clockSpot;
  const ans = s(4, 0.94);
  const cx = 1480;
  const cy = 440;
  const R = 170;
  const r = 52;
  const sp = (j: number) => {
    const a = ((-90 + 90 * j) * Math.PI) / 180;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  };
  const clockOn = s(2, 0.8);
  const labels: Record<number, string> = { 0: '01', 1: '7', 2: '49', 3: '43' };
  return (
    <Bg>
      {/* 4-cell table */}
      {V7.map((e, i) => {
        const k = i + 1;
        const amber = e === 1;
        const v = ease(f, cellT[i], 10);
        return (
          <div key={k} style={{ position: 'absolute', left: 110 + i * 240, top: 175, width: 180, height: 108, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `5px solid ${v > 0.5 && amber ? AMB : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', textAlign: 'center' }}>
            <div style={{ marginTop: 4, color: GREY, lineHeight: 1.1 }}>
              <Tex tex={`7^{${k}}`} size={38} />
            </div>
            <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.1, color: amber ? AMB : GRN, opacity: v, transform: `scale(${0.6 + 0.4 * v})` }}>{amber ? '01' : String(e)}</div>
          </div>
        );
      })}
      <CalcRow x={120} y={330} start={s(0, 0.45)} lead="7 \times 7 = 49" digits={[]} size={70} />
      <CalcRow x={120} y={440} start={s(1, 0.2)} lead="49 \times 7 =" digits={[{ ch: '3', mode: 'drop' }, { ch: '4', mode: 'keep' }, { ch: '3', mode: 'keep' }]} markAt={s(1, 0.55)} size={70} />
      <CalcRow x={120} y={550} start={s(2, 0.2)} lead="43 \times 7 =" digits={[{ ch: '3', mode: 'drop' }, { ch: '0', mode: 'keep', color: AMB }, { ch: '1', mode: 'keep', color: AMB }]} markAt={s(2, 0.45)} size={70} />
      <CalcRow x={120} y={660} start={s(3, 0.15)} lead="4 \times 506 = 2024" digits={[]} size={70} />
      <CalcRow x={120} y={760} start={s(3, 0.6)} lead="2026 - 2024 = 2" digits={[]} size={70} />
      {/* loop of 4 */}
      <Vis a={clockOn}>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={6} />
          {(() => {
            const a = sp(0);
            const b = sp(1);
            const ang0 = (-90 + 20) * (Math.PI / 180);
            const ang1 = (-90 + 70) * (Math.PI / 180);
            const Ri = R - 70;
            void a; void b;
            return (
              <g>
                <path d={`M ${cx + Ri * Math.cos(ang0)} ${cy + Ri * Math.sin(ang0)} A ${Ri} ${Ri} 0 0 1 ${cx + Ri * Math.cos(ang1)} ${cy + Ri * Math.sin(ang1)}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
                <path d={`M ${cx + Ri * Math.cos(ang1) - 24} ${cy + Ri * Math.sin(ang1) - 6} L ${cx + Ri * Math.cos(ang1) + 2} ${cy + Ri * Math.sin(ang1) + 12} L ${cx + Ri * Math.cos(ang1) - 4} ${cy + Ri * Math.sin(ang1) - 18}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })()}
        </svg>
        {[0, 1, 2, 3].map((j) => {
          const p = sp(j);
          const amber = j === 0;
          return (
            <div key={j} style={{ position: 'absolute', left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: C.card, border: `5px solid ${amber ? AMB : GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: amber ? AMB : GRN }}>
              {labels[j]}
            </div>
          );
        })}
        {pos !== null && (() => {
          const a = ((-90 + 90 * pos) * Math.PI) / 180;
          const px = cx + R * Math.cos(a);
          const py = cy + R * Math.sin(a);
          return <div style={{ position: 'absolute', left: px - r - 10, top: py - r - 10, width: 2 * r + 20, height: 2 * r + 20, boxSizing: 'border-box', borderRadius: '50%', border: `9px solid ${VIO}`, boxShadow: '0 0 18px rgba(123,97,255,0.45)' }} />;
        })()}
      </Vis>
      <Tag x={cx} y={690} center start={s(2, 0.85)} color={VIO} size={46}>loop of 4</Tag>
      <Tag x={cx} y={775} center start={s(3, 0.78)} color={C.blue} size={46}>2 steps left</Tag>
      <CalcRow x={1000} y={600} start={s(4, 0.55)} lead="" digits={[{ ch: '4', ring: VIO, ringAt: s(4, 0.6) }, { ch: '9' }]} size={84} />
      <Confetti x={1090} y={470} start={ans} seed={9} />
      <Answer x={1090} y={470} value="4" start={ans} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={180} y={220} w={1560} start={at(scene, 0, 0.3)} color={GRN} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '26px 36px' }}>
      keep only the last two digits as you multiply
    </Card>
    <Card x={180} y={440} w={1560} start={at(scene, 1, 0.1)} color={AMB} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '24px 36px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <span>reach</span>
        <Tex tex={AMBER_TEX} size={60} />
        <span>→ it starts over</span>
      </div>
      <div style={{ marginTop: 10 }}>take whole laps off the power, count what's left</div>
    </Card>
    <Loop x={960} y={780} start={at(scene, 1, 0.5)} />
    <SignOff start={at(scene, 2, 0.1)} text="Happy loop counting!" />
  </Bg>
);
const Loop: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 30);
  const R = 56;
  const circ = 2 * Math.PI * R;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: p }}>
      <circle cx={x} cy={y} r={R} fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * 0.12} transform={`rotate(${-90 + (f - start) * 4} ${x} ${y})`} />
      <circle cx={x} cy={y - R} r={0} />
    </svg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  keep: Keep,
  list: List,
  laps: Laps,
  square: Square,
  jump: Jump,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

// Keep a number glued to the word after it ("last 2 / digits" never splits).
const glue = (t: Timeline): Timeline => ({ ...t, scenes: t.scenes.map((sc) => ({ ...sc, lines: sc.lines.map((l) => ({ ...l, caption: l.caption.replace(/(\d) (?=\S)/g, '$1\u00a0') })) })) });
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={glue(timeline)} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: 3^2026 over digit slots ending in "? ?" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a">Guess the</span>, <span key="b" style={{ color: VIO }}>tens</span>, <span key="c">digit</span>]}
  >
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', opacity: 0.2, whiteSpace: 'nowrap' }}>
        <Tex tex="3 \times 3 \times 3 \times 3 \times \cdots" size={72} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex="3^{2026}" size={210} />
      </div>
      <svg viewBox="0 0 660 200" style={{ position: 'absolute', left: 0, top: 410, width: '100%', height: 200 }}>
        {[0, 1].map((i) => <rect key={i} x={30 + i * 100} y={20} width={84} height={104} rx={16} fill="#fff" stroke={GREY} strokeWidth={6} opacity={0.6} />)}
        <text x={282} y={90} textAnchor="middle" fontSize={64} fontWeight={900} fill={GREY}>⋯</text>
        <rect x={330} y={14} width={140} height={120} rx={22} fill={C.violetSoft} stroke={VIO} strokeWidth={9} />
        <text x={400} y={104} textAnchor="middle" fontSize={96} fontWeight={900} fill={VIO}>?</text>
        <rect x={500} y={20} width={100} height={104} rx={18} fill="#fff" stroke={GREY} strokeWidth={6} />
        <text x={550} y={94} textAnchor="middle" fontSize={72} fontWeight={900} fill={GREY}>?</text>
        <rect x={360} y={150} width={80} height={6} rx={3} fill={VIO} />
      </svg>
    </div>
  </ThumbFrame>
);
