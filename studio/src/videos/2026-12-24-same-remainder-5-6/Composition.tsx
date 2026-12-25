import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { AMB, CHIME, Card, ChoiceRow, ERR, Fx, GREY, GRN, MarkIcon, Rw, SLUG, Strike, TICK, TINT_EDGE, Tag, Tile, VIO, Vis, W, X } from './parts';
import { Cross, DISH_DX, DISH_DY, SameBracket, Tray } from './tray';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

/** Scene-relative frame where `phrase` starts in line i (word timing, words.json). `skip` = use a later word of the phrase. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- small pieces ----------
/** A round number chip (leftovers). */
const Chip: React.FC<{ x: number; y: number; d?: number; n: number; start?: number; okAt?: number; ring?: boolean }> = ({ x, y, d = 100, n, start = -99, okAt = 1e9, ring }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 12);
  if (a < 0.002) return null;
  const ok = f >= okAt;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: ok ? GRN : C.card, border: `6px solid ${ok ? GRN : '#c4cad6'}`, textAlign: 'center', lineHeight: `${d - 12}px`, fontSize: Math.max(48, d * 0.56), fontWeight: 900, color: ok ? '#fff' : C.ink, opacity: a, transform: `translateY(${(1 - a) * 14}px)`, outline: ring ? `7px solid ${AMB}` : undefined, outlineOffset: 3 }}>
      {n}
    </div>
  );
};

/** Centred text that fades in (and out). */
const T: React.FC<{ x?: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = 960, y, start, end, size = 56, color = C.ink, children }) => (
  <Rw x={x} y={y} c><W size={size} color={color} start={start} end={end}>{children}</W></Rw>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p < 0.01) return null;
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - Math.cos(ang + a) * 28;
  const hy = (a: number) => ey - Math.sin(ang + a) * 28;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={`M ${x1} ${y1} L ${ex} ${ey} M ${hx(0.5)} ${hy(0.5)} L ${ex} ${ey} L ${hx(-0.5)} ${hy(-0.5)}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** A row of equal block boxes, "…" before the last one. `label` inside each box. */
const Blocks: React.FC<{ y: number; start: number; label: string; x0?: number; end?: number }> = ({ y, start, label, x0 = 390, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => {
        const x = x0 + (k < 4 ? k * 210 : 4 * 210 + 110);
        return <Tile key={k} cx={x + 95} cy={y} w={190} h={110} size={64} digits={label} tint={k % 2} start={start + k * 4} o={end === undefined ? 1 : 1 - ease(f, end, 10)} />;
      })}
      <Fx start={start + 14} end={end} style={{ position: 'absolute', left: x0 + 4 * 210, top: y - 45, width: 90, textAlign: 'center', fontSize: 80, lineHeight: '80px', fontWeight: 900, color: GREY }}>…</Fx>
    </>
  );
};

/** The numbers after 2010 as tiles in one row, first at x. */
const Stretch: React.FC<{ y: number; from?: number; to: number; start: number; green?: (number | undefined)[]; x?: number; step?: number }> = ({ y, from = 2011, to, start, green = [], x, step = 175 }) => {
  const n = to - from + 1;
  const x0 = x ?? 960 - ((n - 1) * step) / 2;
  return (
    <>
      {range(n).map((k) => (
        <Tile key={k} cx={x0 + k * step} cy={y} w={step - 15} digits={String(from + k)} tint={k % 2} start={start + k * 3} green={green[k]} />
      ))}
    </>
  );
};

// ---------- shared prompt card ----------
const OFF = 1e9;
const QCard: React.FC<{ marks?: number[] }> = ({ marks = [OFF, OFF, OFF, OFF] }) => (
  <Card x={90} y={135} w={1740} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 50, fontWeight: 600, lineHeight: 1.4, whiteSpace: 'nowrap' }}>
    How many whole numbers from <Mark on={marks[0]}>1 to 2025</Mark> leave <Mark on={marks[1]}>the same remainder</Mark>
    <br />
    when divided by <Mark on={marks[2]}>5</Mark> as when divided by <Mark on={marks[3]}>6</Mark>?
  </Card>
);
const CY = 340; // choice row

// ---------- intro ----------
const IX = [600, 1320];
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <Tray cx={IX[0]} cy={420} n={5} scale={1.2} start={wf(scene, 0, 'fives')} />
    <Tray cx={IX[1]} cy={420} n={6} scale={1.2} start={wf(scene, 0, 'sixes')} />
    <SameBracket xs={IX.map((x) => x + DISH_DX * 1.2)} y={420 + DISH_DY * 1.2 + 110} start={wf(scene, 0, 'match')} label="same?" size={60} />
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <Bg>
      <QCard marks={[w(0, 'one to'), w(1, 'same remainder'), w(1, 'five'), w(1, 'six')]} />
      <ChoiceRow cx={960} y={CY} size={56} pulse={range(5).map((i) => w(2, 'choices') + 2 + i * 7)} />
      <Tray cx={IX[0]} cy={640} n={5} />
      <Tray cx={IX[1]} cy={640} n={6} />
    </Bg>
  );
};

// ---------- asked ----------
const AX = [390, 1530];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const t5 = w(0, 'fives');
  const t6 = w(0, 'sixes');
  return (
    <Bg>
      <QCard marks={[-99, -99, -99, -99]} />
      <ChoiceRow cx={960} y={CY} size={56} />
      <Tray cx={AX[0]} cy={590} n={5} glow={f >= t5 && f < t6} />
      <Tray cx={AX[1]} cy={590} n={6} glow={f >= t6 && f < t6 + 40} />
      <Tag x={960} y={555} c size={48} start={t6 + 14}>leftover = remainder</Tag>
      <Card x={140} y={725} w={1000} start={w(1, 'count')} color={GRN} style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, padding: '12px 20px' }}>
        Count the pile sizes from <span style={{ color: VIO }}>1 to 2025</span>
      </Card>
      <Tag x={1490} y={733} c size={50} start={w(1, 'zero')} color={GRN}>a leftover of 0 is allowed</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
/** The shared ring, slightly smaller so it sits between the choices and the captions. */
const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'translateY(-20px) scale(0.75)', transformOrigin: '960px 668px' }}>
    <Countdown scene={scene} seconds={5} x={960} y={668} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard marks={[-99, -99, -99, -99]} />
    <ChoiceRow cx={960} y={CY} size={56} />
    <Pause scene={scene} />
  </Bg>
);

// ---------- sol1-left ----------
const CX = (k: number) => 960 + (k - 2) * 180;
const Sol1Left: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <Bg>
      <Tray cx={960} cy={245} n={5} />
      {['zero', 'one', 'two', 'three', 'four'].map((s, k) => (
        <Chip key={k} x={CX(k)} y={445} d={120} n={k} start={w(0, s)} okAt={w(1, 'shared')} />
      ))}
      <Tray cx={960} cy={700} n={6} start={w(1, 'sixes')} />
      <Arrow x1={700} y1={594} x2={700} y2={526} start={w(1, 'match')} />
      <Arrow x1={1220} y1={594} x2={1220} y2={526} start={w(1, 'match')} />
      <Tag x={1520} y={404} c size={52} start={w(1, 'shared')} color={GRN}>shared</Tag>
    </Bg>
  );
};

// ---------- leftover header ----------
const HX = (j: number) => 960 + (j - 2) * 120;
const HY = 170;
const Header: React.FC<{ ring?: number }> = ({ ring }) => (
  <>
    {range(5).map((j) => (
      <Chip key={j} x={HX(j)} y={HY} d={84} n={j} okAt={-99} ring={ring === j} />
    ))}
  </>
);

// ---------- sol1-list ----------
const SX = (k: number) => 370 + k * 250;
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const t = [w(0, 'sixes one', 1), w(0, 'seven'), w(0, 'thirteen'), w(0, 'nineteen'), w(0, 'twenty five')];
  const t31 = w(3, 'thirty one');
  const lt = [w(1, 'one leaves one', 2), w(1, 'seven leaves two', 2), w(1, 'thirteen leaves three', 2), w(2, 'nineteen leaves four', 2), w(2, 'five leaves zero', 2), w(3, 'leaves one', 1)];
  const r = [1, 2, 3, 4, 0, 1];
  return (
    <Bg>
      <Header ring={1} />
      {[1, 7, 13, 19, 25].map((v, k) => (
        <Tile key={v} cx={SX(k)} cy={380} digits={String(v)} size={60} tint={k % 2} start={t[k]} />
      ))}
      <Fx start={w(0, 'going')} end={t31} style={{ position: 'absolute', left: SX(5) - 60, width: 120, textAlign: 'center', top: 325, fontSize: 90, lineHeight: '90px', fontWeight: 900, color: GREY }}>…</Fx>
      <Tile cx={SX(5)} cy={380} digits="31" size={60} tint={1} start={t31} glow={f >= w(3, 'leaves one')} />
      {range(5).map((k) => (
        <Tag key={k} x={SX(k) + 125} y={250} c size={48} start={k < 4 ? t[k + 1] - 4 : w(0, 'going')}>+6</Tag>
      ))}
      <Tag x={180} y={470} c size={52} start={w(1, 'fives')}>÷ 5</Tag>
      {r.map((v, k) => (
        <Fx key={k} start={lt[k]} style={{ position: 'absolute', left: SX(k) - 120, top: 480, width: 240, textAlign: 'center', fontSize: 50, fontWeight: 800, color: v === 1 ? GRN : C.ink }}>leaves {v}</Fx>
      ))}
      {r.map((v, k) => (
        <MarkIcon key={k} ok={v === 1} size={64} x={SX(k) - 32} y={560} start={lt[k] + 8} />
      ))}
      <Rw x={620} y={740} c><X tex="31 = 30 + 1" size={80} start={w(3, "it's thirty", 1)} /></Rw>
      <Rw x={1340} y={740} c><X tex="30 = 5 \times 6" size={80} start={w(3, 'five sixes')} /></Rw>
    </Bg>
  );
};

// ---------- sol1-count ----------
const RY = [280, 380, 480, 580, 690];
const TXS = [440, 610, 780, 1090];
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const t2 = w(4, 'leftovers two', 1);
  const t3 = w(4, 'three');
  const t4 = w(4, 'and four');
  const t0 = w(6, 'leftover zero');
  const rowT = [w(1, 'one', 0), t2, t3, t4];
  const ring = f >= l(8, 0) ? undefined : f >= t0 ? 0 : f >= t4 ? 4 : f >= t3 ? 3 : f >= t2 ? 2 : f >= l(1, 0) ? 1 : undefined;
  const rows = [1, 2, 3, 4];
  const dots = (y: number, start: number) => (
    <Fx start={start} style={{ position: 'absolute', left: 880, width: 110, textAlign: 'center', top: y - 50, fontSize: 80, lineHeight: '80px', fontWeight: 900, color: GREY }}>…</Fx>
  );
  const label = (n: number, y: number, start: number) => (
    <Fx start={start} style={{ position: 'absolute', left: 60, top: y - 34, fontSize: 52, fontWeight: 800 }}>leftover {n}</Fx>
  );
  const count = (y: number, start: number, n: number) => (
    <Fx start={start} style={{ position: 'absolute', left: 1640, width: 160, textAlign: 'center', top: y - 40, fontSize: 64, lineHeight: '76px', fontWeight: 900, color: GRN }}>{n}</Fx>
  );
  const bottom = 800;
  return (
    <Bg>
      <Header ring={ring} />
      {/* line 0: the step */}
      <Vis b={l(1, 0)}>
        <Rw x={960} y={380} c gap={20}>
          <X tex="30 = 6 \times 5" size={100} start={w(0, 'six fives')} />
          <X tex="= 5 \times 6" size={100} start={w(0, 'five sixes')} />
        </Rw>
        <Arrow x1={560} y1={680} x2={1360} y2={680} start={w(0, 'adding')} />
        <Tag x={960} y={555} c size={64} start={w(0, 'adding')}>+30</Tag>
      </Vis>
      {/* table */}
      <Vis a={l(1, 0)}>
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, l(8, 0), 10) }}>
          <Fx start={w(3, 'sixty eight')} style={{ position: 'absolute', left: 1600, width: 240, textAlign: 'center', top: 160, fontSize: 48, fontWeight: 800, color: C.muted }}>count</Fx>
          {rows.map((n, i) => {
            const s = rowT[i];
            const last = i === 0 ? w(2, 'two thousand eleven') : s + 14;
            return (
              <div key={n}>
                {label(n, RY[i], s)}
                {[n, n + 30, n + 60].map((v, k) => (
                  <Tile key={k} cx={TXS[k]} cy={RY[i]} digits={String(v)} tint={(i + k) % 2} start={i === 0 ? [w(1, 'one'), w(1, 'thirty one'), w(1, 'sixty one')][k] : s + k * 4} />
                ))}
                {dots(RY[i], i === 0 ? w(1, 'and on') : s + 10)}
                <Tile cx={TXS[3]} cy={RY[i]} digits={String(2010 + n)} tint={(i + 1) % 2} start={last} glow={i === 3 && f >= w(4, 'fits')} />
                {count(RY[i], i === 0 ? w(3, 'sixty eight') : s + 20, 68)}
              </div>
            );
          })}
          <Tile cx={1270} cy={RY[0]} digits="2041" ghost start={w(3, 'two thousand forty one')} />
          <Fx start={w(3, 'too big')} style={{ position: 'absolute', left: 1360, top: RY[0] - 32, fontSize: 52, fontWeight: 900, color: ERR }}>&gt; 2025</Fx>
          <Cross x={1335} y={RY[0] - 38} start={w(3, 'too big')} size={52} />
          <Tag x={1350} y={RY[3] - 36} c size={48} start={w(4, 'fits')} color={GRN}>✓ ≤ 2025</Tag>
          {label(0, RY[4], t0)}
          <Tile cx={TXS[0]} cy={RY[4]} digits="0" ghost start={w(6, "zero isn't")} />
          <Cross x={TXS[0] + 72} y={RY[4] - 38} start={w(6, 'range')} size={52} />
          <Tile cx={TXS[1]} cy={RY[4]} digits="30" tint={1} start={w(6, 'at thirty', 1)} />
          <Tile cx={TXS[2]} cy={RY[4]} digits="60" tint={0} start={w(6, 'at thirty', 1) + 6} />
          {dots(RY[4], w(6, 'at thirty') + 10)}
          <Tile cx={TXS[3]} cy={RY[4]} digits="2010" tint={1} start={w(6, 'only')} />
          {count(RY[4], w(6, 'sixty seven'), 67)}
        </div>
      </Vis>
      {/* bottom strip */}
      <T y={bottom} start={w(1, 'going up')} end={l(2, 0)} color={VIO} size={64}>+30 each step</T>
      <Rw x={960} y={bottom} c><X tex="67 \times 30 = 2010" size={72} start={w(2, 'two thousand ten')} end={l(3, 0)} /></Rw>
      <Rw x={960} y={bottom} c gap={18}>
        <W size={56} start={w(3, 'from zero')} end={l(5, 0)}>0 to 67 thirties</W>
        <W size={56} start={w(3, 'sixty eight')} end={l(5, 0)}>→ 68 numbers</W>
      </Rw>
      <Rw x={960} y={bottom} c gap={18}>
        <X tex="4 \times 68" size={80} start={w(5, 'four lists')} end={l(7, 0)} />
        <X tex="= 272" size={80} color={C.green} start={w(5, 'two hundred seventy two')} end={l(7, 0)} />
      </Rw>
      <Rw x={960} y={bottom} c gap={18}>
        <X tex="272" size={96} start={w(7, 'two hundred')} end={l(8, 0)} />
        <X tex="+\ 67 = \,?" size={96} start={w(7, 'plus')} end={l(8, 0)} />
      </Rw>
      <Rw x={960} y={bottom} c><X tex="272 + 67 = 339" size={88} start={l(8, 0)} /></Rw>
      <Confetti x={960} y={470} start={w(8, 'choice')} seed={5} />
      <Answer x={960} y={450} value="339" start={l(8, 0) + 2} chime={CHIME} />
      <Tag x={960} y={610} c size={64} start={w(8, 'choice')} color={GRN}>Choice C</Tag>
    </Bg>
  );
};

// ---------- sol2 ----------
const BX = 460;
const BW = 1260;
const Cells: React.FC<{ y: number; c: number; start: number; label: string }> = ({ y, c, start, label }) => (
  <Fx start={start} style={{ position: 'absolute', left: 0, top: y - 50, width: 1920, height: 100, display: 'block' }}>
    <div style={{ position: 'absolute', left: 60, top: 20, width: 370, textAlign: 'right', fontSize: 52, fontWeight: 800, color: C.ink }}>{label}</div>
    {[0, 1, 2, BW / c - 1].map((k) => (
      <div key={k} style={{ position: 'absolute', left: BX + k * c, top: 0, width: c, height: 100, boxSizing: 'border-box', borderRadius: 14, background: '#fbf3e6', border: `5px solid ${TINT_EDGE[1]}` }} />
    ))}
    <div style={{ position: 'absolute', left: BX + 3 * c, width: BW - 4 * c, top: -16, textAlign: 'center', fontSize: 70, fontWeight: 900, color: GREY }}>…</div>
  </Fx>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const slide = ease(f, w(0, 'off'), 22);
  const g = [w(4, 'block one', 1), w(4, 'two'), w(4, 'three'), w(4, 'four'), w(4, 'and thirty', 1)];
  const green = (n: number) => (n <= 4 ? g[n - 1] : n === 30 ? g[4] : undefined);
  return (
    <Bg>
      {/* L0: the pile */}
      <Vis b={l(1, 0)}>
        <div style={{ position: 'absolute', left: 280, top: 390, width: 1100, height: 110, borderRadius: 20, background: '#fbf3e6', border: '5px solid #b9854a', boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 1380 + 260 * slide, top: 390, width: 180, height: 110, borderRadius: 20, background: 'rgba(12,194,129,0.22)', border: `5px solid ${GRN}`, boxSizing: 'border-box' }} />
        <T x={830} y={330} start={w(0, 'leftover')}>pile</T>
        <T x={1470 + 260 * slide} y={550} start={w(0, 'leftover')} size={52} color={GRN}>leftover</T>
      </Vis>
      {/* L1: cut both ways */}
      <Vis a={l(1, 0)} b={l(2, 0)}>
        <Cells y={320} c={140} start={w(1, 'fives')} label="boxes of 5" />
        <Cells y={480} c={180} start={w(1, 'sixes')} label="boxes of 6" />
        <Tag x={1090} y={640} c size={60} start={w(1, 'multiple')}>a multiple of 5 and of 6</Tag>
      </Vis>
      {/* L2 */}
      <Vis a={l(2, 0)} b={l(3, 0)}>
        <T y={300} start={w(2, 'smallest')}>smallest common multiple of 5 and 6</T>
        <T y={470} start={w(2, 'thirty')} size={180} color={VIO}>30</T>
        <T y={660} start={w(2, "what's left")}>what's left = a multiple of 30</T>
      </Vis>
      {/* L3 */}
      <Vis a={l(3, 0)} b={w(4, 'blocks')}>
        <T y={360} start={w(3, 'multiple')} size={72}>a pile that works =</T>
        <Rw x={960} y={520} c gap={24}>
          <W size={80} color={VIO} start={w(3, 'multiple')}>multiple of 30</W>
          <W size={80} start={w(3, 'plus')}>+</W>
          {['0,', '1,', '2,', '3,', 'or 4'].map((s, k) => (
            <W key={k} size={80} color={GRN} start={w(3, ['plus zero', 'one', 'two', 'three', 'or four'][k], k === 0 ? 1 : 0)}>{s}</W>
          ))}
        </Rw>
      </Vis>
      {/* L4-L5: first block */}
      <Vis a={l(4, 0)} b={l(5, 0)}>
        <T y={215} start={w(4, 'blocks')}>first block: 1 to 30</T>
        {range(30).map((k) => (
          <Tile key={k} cx={420 + (k % 10) * 120} cy={360 + Math.floor(k / 10) * 130} w={108} h={100} digits={String(k + 1)} tint={(Math.floor(k / 10) + k) % 2} start={w(4, 'blocks') + k} green={green(k + 1)} />
        ))}
      </Vis>
      <Vis a={l(5, 0)} b={l(6, 0)}>
        <T y={260} start={w(5, 'five matches')} size={72} color={GRN}>5 matches per block</T>
        <Blocks y={470} start={w(5, 'every block')} label="5" />
        <T y={660} start={w(5, 'repeats')}>every block of 30 repeats them</T>
      </Vis>
      {/* L6 */}
      <Vis a={l(6, 0)} b={l(7, 0)}>
        <T y={250} start={w(6, 'sixty seven')}>67 full blocks</T>
        <Blocks y={420} start={l(6, 0) + 4} label="5" />
        <T x={1435} y={540} start={w(6, 'two thousand ten')} size={52} color={VIO}>ends at 2010</T>
        <Rw x={960} y={710} c gap={22}>
          <X tex="67 \times 5" size={100} start={w(6, 'sixty seven times')} />
          <X tex="= 335" size={100} color={C.green} start={w(6, 'is three')} />
        </Rw>
      </Vis>
      {/* L7 */}
      <Vis a={l(7, 0)} b={l(8, 0)}>
        <T y={250} start={l(7, 0)}>67 full blocks: 335</T>
        <Stretch y={420} to={2018} start={w(7, 'eleven') - 6} green={[w(7, 'eleven'), w(7, 'twelve'), w(7, 'thirteen'), w(7, 'fourteen')]} />
        <Stretch y={540} from={2019} to={2025} start={w(7, 'eleven') + 16} x={960 - 3.5 * 175} />
        <T y={710} start={w(7, 'four more')} size={80} color={GRN}>+ 4 more</T>
      </Vis>
      {/* L8 */}
      <Vis a={l(8, 0)}>
        <Rw x={960} y={380} c gap={22}>
          <X tex="335 + 4" size={130} start={l(8, 0)} />
          <X tex="= 339" size={130} color={C.green} start={w(8, 'is three')} />
        </Rw>
        <Rw x={960} y={580} c gap={18}>
          <MarkIcon ok size={70} start={w(8, 'again')} />
          <W size={60} start={w(8, 'again')}>same as Solution 1</W>
        </Rw>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; value: string; a: number; b?: number; children: React.ReactNode }> = ({ letter, value, a, b, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, height: 690, borderRadius: 36, background: C.card, border: `6px solid ${ERR}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <div style={{ position: 'absolute', left: 140, top: 180, display: 'flex', alignItems: 'center', gap: 18, background: ERR, color: '#fff', borderRadius: 999, padding: '6px 30px 6px 16px', fontSize: 62, fontWeight: 900 }}>
      <span style={{ background: '#fff', color: ERR, borderRadius: '50%', width: 72, height: 72, lineHeight: '72px', textAlign: 'center', fontSize: 54 }}>{letter}</span>
      {value}
    </div>
    {children}
  </Vis>
);

/** A red idea that gets struck through. */
const Idea: React.FC<{ y: number; start: number; strike: number; children: React.ReactNode }> = ({ y, start, strike, children }) => (
  <Rw x={960} y={y} c>
    <Fx start={start} style={{ fontSize: 56, fontWeight: 800, color: ERR }}>
      <Strike at={strike}>{children}</Strike>
    </Fx>
  </Rw>
);

const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const nums = [w(2, 'them eleven', 1), w(2, 'twelve'), w(2, 'thirteen'), w(2, 'thirteen fourteen', 1)];
  return (
    <Bg>
      <TrapCard letter="A" value="335" a={l(0, 0)} b={l(1, 0)}>
        <Blocks y={390} x0={220} start={w(0, 'full') - 10} label="5" />
        <Tile cx={1600} cy={390} w={320} h={110} digits="2011–2025" ghost start={w(0, 'forgets')} />
        <Cross x={1760} y={330} start={w(0, 'forgets') + 10} size={70} />
        <Rw x={960} y={570} c><X tex="67 \times 5 = 335" size={90} start={w(0, 'counts')} /></Rw>
        <Idea y={720} start={w(0, 'forgets')} strike={w(0, 'two thousand ten')}>stop after 2010</Idea>
      </TrapCard>

      <TrapCard letter="B" value="338" a={l(1, 0)} b={l(3, 0)}>
        <Stretch y={370} to={2014} start={l(1, 0) + 4} green={[w(1, 'only three', 1), w(1, 'only three', 1) + 6, w(1, 'matches')]} step={240} />
        <Vis b={l(2, 0)}>
          <Rw x={960} y={560} c><X tex="335 + 3 = 338" size={90} start={w(1, 'three matches')} /></Rw>
          <T y={720} start={w(1, 'last stretch')} color={ERR}>only 3 of them?</T>
        </Vis>
        <Vis a={l(2, 0)}>
          {[1, 2, 3, 4].map((n, k) => (
            <Fx key={n} start={nums[k]} style={{ position: 'absolute', left: 960 + (k - 1.5) * 240 - 60, width: 120, textAlign: 'center', top: 430, fontSize: 64, fontWeight: 900, color: VIO }}>{n}</Fx>
          ))}
          <Tile cx={960 + 1.5 * 240} cy={370} w={225} digits="2014" green={nums[3]} tint={1} start={l(2, 0)} />
          <Rw x={960} y={575} c><X tex="14 - 11 = 3" size={80} start={w(2, 'fourteen minus')} /></Rw>
          <Idea y={680} start={w(2, 'is three')} strike={w(2, 'but')}>so 3 numbers</Idea>
          <T y={775} start={w(2, "that's four", 1)} color={GRN} size={64}>4 numbers!</T>
        </Vis>
      </TrapCard>

      <TrapCard letter="D" value="340" a={l(3, 0)} b={l(5, 0)}>
        <Vis b={l(4, 0)}>
          <Stretch y={400} to={2015} start={l(3, 0) + 4} green={range(5).map((k) => w(3, 'five') + k * 5)} step={230} />
          <Rw x={960} y={580} c><X tex="335 + 5 = 340" size={90} start={w(3, 'five matches')} /></Rw>
          <T y={720} start={w(3, 'last stretch')} color={ERR}>all 5 match?</T>
        </Vis>
        <Vis a={l(4, 0)}>
          <Tile cx={960} cy={350} w={260} h={120} size={76} digits="2015" tint={1} start={w(4, 'two thousand fifteen')} />
          <T y={500} start={w(4, 'fives')} size={64}>2015 ÷ 5 → leftover 0</T>
          <T y={620} start={w(4, 'sixes')} size={64}>2015 ÷ 6 → leftover 5</T>
          <Rw x={960} y={750} c gap={18}>
            <MarkIcon ok={false} size={64} start={w(4, 'leave five', 1)} />
            <W size={60} color={ERR} start={w(4, 'leave five', 1)}>0 ≠ 5: no match</W>
          </Rw>
        </Vis>
      </TrapCard>

      <TrapCard letter="E" value="405" a={l(5, 0)}>
        <Rw x={960} y={310} c><X tex="2025 \div 5 = 405" size={90} start={w(5, 'counts')} /></Rw>
        <Idea y={440} start={w(5, 'every multiple')} strike={w(5, 'but')}>every multiple of 5 matches</Idea>
        <Tile cx={960} cy={560} w={180} h={110} size={72} digits="5" tint={1} start={w(5, 'packing five', 1)} />
        <T x={520} y={690} start={w(5, 'packing five')} size={60}>5 ÷ 5 → leftover 0</T>
        <T x={1400} y={690} start={w(5, 'leaves five')} size={60}>5 ÷ 6 → leftover 5</T>
        <Rw x={960} y={785} c gap={18}>
          <MarkIcon ok={false} size={60} start={w(5, 'not zero')} />
          <W size={56} color={ERR} start={w(5, 'not zero')}>no match</W>
        </Rw>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ restAt: number }> = ({ restAt }) => {
  const f = useCurrentFrame();
  return (
    <Card x={90} y={135} w={1740} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 52, fontWeight: 600, lineHeight: 1.35 }}>
      How many whole numbers from 1 to 200{' '}
      <span style={{ opacity: ease(f, restAt, 14) }}>leave the same remainder when divided by 3 as when divided by 4?</span>
    </Card>
  );
};
const VTrays: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <>
    <Tray cx={IX[0]} cy={560} n={3} start={a} />
    <Tray cx={IX[1]} cy={560} n={4} start={b} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard restAt={L(scene)(1, 0)} />
    <Vis b={L(scene)(1, 0)}>
      {['1', '2', '3', '…', '200'].map((d, k) => (
        <Tile key={d} cx={560 + k * 200} cy={560} w={170} h={110} size={64} digits={d} start={wf(scene, 0, k < 4 ? 'whole numbers' : 'two hundred') + (k < 4 ? k * 4 : 0)} />
      ))}
    </Vis>
    <VTrays a={wf(scene, 1, 'three')} b={wf(scene, 1, 'four')} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard restAt={-99} />
    <Tray cx={390} cy={600} n={3} />
    <Tray cx={1530} cy={600} n={4} />
    <Pause scene={scene} />
  </Bg>
);

// ---------- variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const g: Record<number, number> = { 1: w(1, 'are one', 1), 2: w(1, 'two and'), 12: w(1, 'and twelve', 1) };
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Tray cx={960} cy={260} n={3} />
        {['zero', 'one', 'two'].map((s, k) => (
          <Chip key={k} x={780 + k * 180} y={480} d={120} n={k} start={w(0, s)} okAt={w(0, 'smallest')} />
        ))}
        <T y={640} start={w(0, 'smallest')}>smallest common multiple of 3 and 4</T>
        <T y={750} start={w(0, 'twelve')} size={100} color={VIO}>12</T>
      </Vis>
      <Vis a={l(1, 0)} b={l(2, 0)}>
        <T y={260} start={w(1, 'block')}>first block: 1 to 12</T>
        {range(12).map((k) => (
          <Tile key={k} cx={300 + k * 120} cy={450} w={108} h={100} digits={String(k + 1)} tint={k % 2} start={w(1, 'block') + k * 2} green={g[k + 1]} />
        ))}
        <T y={650} start={w(1, 'three per')} size={72} color={GRN}>3 matches per block</T>
      </Vis>
      <Vis a={l(2, 0)} b={l(3, 0)}>
        <T y={250} start={w(2, 'sixteen')}>16 full blocks</T>
        <Blocks y={420} start={l(2, 0) + 4} label="3" />
        <T x={1435} y={540} start={w(2, 'one hundred')} size={52} color={VIO}>ends at 192</T>
        <Rw x={960} y={710} c gap={22}>
          <X tex="16 \times 3" size={100} start={w(2, 'sixteen times')} />
          <X tex="= 48" size={100} color={C.green} start={w(2, 'is forty')} />
        </Rw>
      </Vis>
      <Vis a={l(3, 0)} b={l(4, 0)}>
        <T y={260} start={l(3, 0)}>16 full blocks: 48</T>
        <Stretch y={460} from={193} to={200} start={l(3, 0) + 4} green={[w(3, 'one hundred ninety three'), w(3, 'and one', 1)]} />
        <Rw x={960} y={740} c><X tex="48 + 2 = \,?" size={100} start={w(3, "that's two")} /></Rw>
      </Vis>
      <Vis a={l(4, 0)}>
        <Rw x={960} y={740} c><X tex="48 + 2 = 50" size={100} start={l(4, 0)} /></Rw>
        <Confetti x={960} y={400} start={l(4, 0) + 6} seed={9} />
        <Answer x={960} y={400} value="50" start={l(4, 0) + 2} chime={CHIME} />
      </Vis>
      <Fx start={f >= l(4, 0) ? l(4, 0) : 1e9} style={{ position: 'absolute', left: 0, width: 1920, top: 560, textAlign: 'center', fontSize: 56, fontWeight: 800 }}>numbers</Fx>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Card x={130} y={200} w={1660} start={w(0, 'big')} color={GRN} style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, padding: '26px 30px' }}>
          A shared leftover repeats every smallest common multiple.
        </Card>
        {[1, 31, 61, 91].map((v, k) => (
          <Tile key={v} cx={510 + k * 300} cy={600} digits={String(v)} size={60} tint={k % 2} start={w(0, 'here') + k * 4} />
        ))}
        {range(3).map((k) => (
          <Tag key={k} x={660 + k * 300} y={440} c size={52} start={w(0, 'here') + k * 4}>+30</Tag>
        ))}
      </Vis>
      <Vis a={l(1, 0)}>
        <Rw x={520} y={300}><W size={68} start={w(1, 'one block')}>1. count the matches in one block</W></Rw>
        <Rw x={520} y={470}><W size={68} start={w(1, 'full blocks')}>2. count the full blocks</W></Rw>
        <Rw x={520} y={640}><W size={68} start={w(1, 'then check')}>3. check the last stretch by hand</W></Rw>
      </Vis>
      <SignOff start={at(scene, 2, 0.1)} text="Happy packing!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-left': Sol1Left,
  'sol1-list': Sol1List,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['When do', 'they', <span key="a" style={{ color: ERR }}>match?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <Tray cx={330} cy={130} n={5} scale={1.2} />
      <Tray cx={330} cy={420} n={6} scale={1.2} />
      <div style={{ position: 'absolute', left: 330, top: 575, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '0 40px', fontSize: 60, fontWeight: 900, lineHeight: '84px', whiteSpace: 'nowrap' }}>1 to 2025</div>
    </div>
  </ThumbFrame>
);
