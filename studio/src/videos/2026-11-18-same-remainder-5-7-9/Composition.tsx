import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { AMB, Card, ChoiceRow, ERR, Fx, GRN, GREY, MarkIcon, Rw, SLUG, Strike, TICK, CHIME, Tag, Tile, VIO, Vis, W, X, TINT, TINT_EDGE, Chime } from './parts';
import { Cross, DISH_DX, DISH_DY, Dish, SameBracket, Tray } from './tray';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

/** Scene-relative frame where `phrase` starts in line i, from the WAV's speech timing (words.json). */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

const TX = [360, 960, 1560]; // tray centres
const NS = [5, 7, 9];
const SOFT_RED = '#fde4e4';

// ---------- small pieces ----------
/** Dims everything inside to `to` from frame `a`. */
const Dim: React.FC<{ a: number; to?: number; children: React.ReactNode }> = ({ a, to = 0.28, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - (1 - to) * ease(f, a, 12) }}>{children}</div>;
};

/** A round chip with a number: leftover chips. */
const Chip: React.FC<{ x: number; y: number; d?: number; n: string | number; start?: number; end?: number; kind?: 'plain' | 'ok' | 'bad' | 'dashed'; ring?: boolean; strikeAt?: number; unstrikeAt?: number; o?: number }> = ({
  x, y, d = 100, n, start, end, kind = 'plain', ring, strikeAt, unstrikeAt, o = 1,
}) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 12)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a < 0.002) return null;
  const struck = strikeAt !== undefined && f >= strikeAt && (unstrikeAt === undefined || f < unstrikeAt);
  const k = struck ? 'bad' : kind;
  const bg = { plain: C.card, ok: GRN, bad: SOFT_RED, dashed: '#fff' }[k];
  const edge = { plain: '#c4cad6', ok: GRN, bad: ERR, dashed: ERR }[k];
  const col = { plain: C.ink, ok: '#fff', bad: ERR, dashed: C.ink }[k];
  const sp = strikeAt === undefined ? 0 : ease(f, strikeAt, 10);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: bg, border: `${Math.max(5, d / 16)}px ${k === 'dashed' ? 'dashed' : 'solid'} ${edge}`, boxSizing: 'border-box', opacity: a, transform: `translateY(${(1 - a) * 14}px)`, outline: ring ? `7px solid ${AMB}` : undefined, outlineOffset: 3 }}>
      <div style={{ position: 'absolute', inset: 0, textAlign: 'center', lineHeight: `${d - 10}px`, fontSize: d * 0.56, fontWeight: 900, color: col }}>{n}</div>
      {struck && <div style={{ position: 'absolute', left: d * 0.12, top: d / 2 - 4, width: (d * 0.76) * sp, height: 8, background: ERR, borderRadius: 4, transform: 'rotate(-35deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};

/** Empty (or ghosted) number slot used where the voice does not say the number. */
const Blank: React.FC<{ x: number; y: number; w?: number; h?: number; tint?: number; start?: number; glow?: boolean; ghost?: boolean; text?: string; o?: number }> = ({ x, y, w = 100, h = 66, tint = 0, start, glow, ghost, text, o = 1 }) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 10)) * o;
  if (a < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 18, boxSizing: 'border-box', background: ghost ? 'rgba(154,163,173,0.14)' : TINT[tint], border: `5px ${ghost ? 'dashed' : 'solid'} ${ghost ? '#c4cad6' : TINT_EDGE[tint]}`, opacity: a, boxShadow: glow ? '0 0 0 8px rgba(12,194,129,0.35)' : undefined, textAlign: 'center', lineHeight: `${h - 10}px`, fontSize: h * 0.62, fontWeight: 900, color: ghost ? GREY : C.ink }}>
      {text}
    </div>
  );
};

const GreyX: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 54 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      <circle cx={27} cy={27} r={27} fill="#c4cad6" />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const Ico: React.FC<{ x: number; y: number; ok: boolean; start: number; grey?: boolean; size?: number }> = ({ x, y, ok, start, grey, size = 54 }) =>
  grey ? <GreyX x={x} y={y} start={start} size={size} /> : <MarkIcon ok={ok} size={size} x={x - size / 2} y={y - size / 2} start={start} />;

const Hop: React.FC<{ x: number; y: number; start: number; label: string; size?: number }> = ({ x, y, start, label, size = 32 }) => (
  <Tag x={x} y={y} start={start} c size={size} color={VIO}>{label}</Tag>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string }> = ({ x1, y1, x2, y2, start, color = VIO }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p < 0.01) return null;
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - Math.cos(ang + a) * 28;
  const hy = (a: number) => ey - Math.sin(ang + a) * 28;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <path d={`M ${x1} ${y1} L ${ex} ${ey} M ${hx(0.5)} ${hy(0.5)} L ${ex} ${ey} L ${hx(-0.5)} ${hy(-0.5)}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Dashed vertical line (e.g. the end of 1 to 999) with a label on top. */
const Marker: React.FC<{ x: number; y1: number; y2: number; start: number; label: string }> = ({ x, y1, y2, start, label }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.01) return null;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
        <path d={`M ${x} ${y1} V ${y2}`} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" />
      </svg>
      <div style={{ position: 'absolute', left: x, top: y1 - 52, transform: 'translateX(-50%)', fontSize: 40, fontWeight: 900, color: C.ink, opacity: p }}>{label}</div>
    </>
  );
};

// header strip of the four allowed leftovers (stays for Solution 1)
const HX = (j: number) => 960 + (j - 1.5) * 120;
const HY = 150;
const Header: React.FC<{ ring?: number[]; start?: number; ringAt?: number }> = ({ ring = [], start, ringAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(4).map((j) => (
        <Chip key={j} x={HX(j)} y={HY} d={80} n={j + 1} kind="ok" start={start} ring={ring.includes(j + 1) && f >= ringAt} />
      ))}
    </>
  );
};

// ---------- shared prompt card ----------
const QCard: React.FC<{ marks?: [number, number, number, number]; size?: number }> = ({ marks = [1e9, 1e9, 1e9, 1e9], size = 46 }) => (
  <Card x={90} y={135} w={1740} start={-99} style={{ padding: '20px 36px', textAlign: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    How many whole numbers from <Mark on={marks[0]}>1 to 999</Mark> leave <Mark on={marks[1]}>the same remainder</Mark> when divided by <Mark on={marks[2]}>5, by 7 and by 9</Mark>, where that remainder is <Mark on={marks[3]}>not 0</Mark>?
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const same = wf(scene, 0, 'same');
  return (
    <Bg>
      {NS.map((n, i) => (
        <Tray key={n} cx={TX[i]} cy={430} n={n} start={wf(scene, 0, ['five', 'seven', 'nine'][i])} />
      ))}
      <SameBracket xs={TX.map((x) => x + DISH_DX)} y={430 + DISH_DY + 78} start={same + 10} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 1;
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <Bg>
      <QCard marks={[w(0, 'from one'), w(1, 'the same'), w(1, 'five'), w(2, 'zero')]} />
      <ChoiceRow cx={960} y={340} size={52} pulse={range(5).map((i) => w(2, 'choices') + 4 + i * 7)} />
      {NS.map((n, i) => (
        <Tray key={n} cx={TX[i]} cy={430 + 235 * k} n={n} scale={1 - 0.38 * k} />
      ))}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  const t5 = w(1, 'fives');
  const t7 = w(1, 'sevens');
  const t9 = w(1, 'nines');
  const g = (a: number, b: number) => f >= a && f < b;
  const cy = 400;
  const out = ease(f, l(2, 0), 12);
  return (
    <Bg>
      <div style={{ opacity: 1 - 0.6 * out }}>
        {NS.map((n, i) => {
          const [a, b] = [[t5, t7], [t7, t9], [t9, t9 + 40]][i];
          return <Tray key={n} cx={TX[i]} cy={cy} n={n} scale={0.85} glow={g(a, b)} />;
        })}
      </div>
      <Tag x={960} y={600} c size={50} start={w(1, 'leftover') + 0} end={l(2, 0)}>leftover = remainder</Tag>
      <Dish cx={470} cy={740} r={70} text="0" start={w(2, 'zero')} ring={ERR} />
      <Cross x={528} y={686} start={w(2, 'zero') + 14} size={64} />
      <Card x={640} y={680} w={1180} start={w(2, 'we')} color={GRN} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, padding: '16px 30px' }}>
        Count the pile sizes from <span style={{ color: VIO }}>1 to 999</span>
      </Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard marks={[-99, -99, -99, -99]} />
    <ChoiceRow cx={960} y={340} size={52} />
    <Countdown scene={scene} seconds={5} x={960} y={668} tick={TICK} />
  </Bg>
);

// ---------- sol1-left ----------
const CX = (k: number) => 560 + k * 200;
const Sol1Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  const move = ease(f, w(1, 'so'), 24);
  const nums = ['zero', 'one', 'two', 'three', 'four'];
  const t = (k: number) => w(0, nums[k]);
  return (
    <Bg>
      <Tray cx={960} cy={290} n={5} scale={0.78} end={w(1, 'so')} />
      {range(5).map((k) => {
        const x = k === 0 ? CX(0) : CX(k) + (HX(k - 1) - CX(k)) * move;
        const y = k === 0 ? 560 : 560 + (HY - 560) * move;
        const d = 120 - 40 * move * (k === 0 ? 0 : 1);
        return <Chip key={k} x={x} y={y} d={d} n={k} start={t(k)} kind={k === 0 ? 'plain' : f >= w(1, 'so') ? 'ok' : 'plain'} strikeAt={k === 0 ? w(1, 'zero') + 6 : undefined} o={k === 0 ? 1 - ease(f, w(1, 'so'), 12) : 1} />;
      })}
      <Tray cx={330} cy={800} n={7} scale={0.5} start={w(1, 'sevens')} end={w(1, 'so')} />
      <Tray cx={1590} cy={800} n={9} scale={0.5} start={w(1, 'nines')} end={w(1, 'so')} />
      <Fx start={w(1, 'must')} end={w(1, 'so')} style={{ position: 'absolute', left: 0, top: 0 }}>
        <svg width={1920} height={1080}>
          <path d="M 440 740 L 700 640" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M 1480 740 L 1220 640" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" />
        </svg>
      </Fx>
      <Tag x={960} y={650} c size={44} start={w(1, 'match')} end={w(1, 'so')} color={VIO}>match</Tag>
    </Bg>
  );
};

// ---------- sol1-list ----------
const SX0 = (k: number) => 295 + k * 190; // +9 strip
const SX1 = (k: number) => 330 + k * 250; // +63 strip
const SY = 345;
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  const v0 = [1, 10, 19, 28, 37, 46, 55, 64];
  const t0 = [w(0, 'one ten'), w(0, 'ten'), w(0, 'nineteen'), w(0, 'twenty eight')];
  const tileStart0 = (k: number) => (k < 4 ? t0[k] : l(1, 0) + (k - 4) * 6);
  // sevens check: 1 ok, 37..55 grey x, 64 ok
  const base = w(1, 'and the');
  const endx = w(1, 'sixty four');
  const stepx = (endx - base) / 7;
  const v1 = [1, 64, 127, 190, 253, 316];
  const r1 = [1, 4, 2, 0, 3, 1];
  const lt = [w(3, 'one works'), w(3, 'leaves four'), w(3, 'leaves two'), w(4, 'leaves zero'), w(4, 'leaves three'), w(5, 'leaves one')];
  const lit = [0, 0, 0, w(4, 'ninety'), w(4, 'fifty three'), w(5, 'three hundred sixteen')];
  return (
    <Bg>
      <Header ring={[1]} />
      <Vis b={l(3, 0)}>
        <Dim a={l(2, 0)}>
          {range(8).map((k) => (
            <Tile key={k} cx={SX0(k)} cy={SY} digits={String(v0[k])} size={60} tint={k % 2} start={tileStart0(k)} />
          ))}
          {range(7).map((k) => (
            <Hop key={k} x={SX0(k) + 95} y={248} start={tileStart0(k + 1) - 2} label="+9" />
          ))}
          <Fx start={w(0, 'going')} end={l(1, 0)} style={{ position: 'absolute', left: SX0(4) - 40, top: SY - 50, fontSize: 90, fontWeight: 900, color: GREY, lineHeight: '90px' }}>…</Fx>
          <Tag x={150} y={410} c size={44} start={w(1, 'sevens')}>÷ 7</Tag>
          {range(8).map((k) => {
            const ok = k === 0 || k === 7;
            const st = k === 0 ? w(1, 'one works') : k === 7 ? endx : base + (k - 1) * stepx;
            return <Ico key={k} x={SX0(k)} y={436} ok={ok} grey={!ok} start={st} />;
          })}
        </Dim>
        <Rw x={620} y={640} c><X tex="64 = 63 + 1" size={72} start={w(2, 'sixty four')} /></Rw>
        <Rw x={1330} y={640} c><X tex="63 = 7 \times 9" size={72} start={w(2, 'seven times')} /></Rw>
        <Arrow x1={420} y1={790} x2={1500} y2={790} start={w(2, 'adding')} />
        <Tag x={960} y={715} c size={52} start={w(2, 'adding')} color={VIO}>+63</Tag>
      </Vis>
      <Vis a={l(3, 0)}>
        {range(6).map((k) => {
          const dimmed = k >= 3;
          const o = dimmed ? 0.35 + 0.65 * ease(f, lit[k], 10) : 1;
          return <Tile key={k} cx={SX1(k)} cy={SY} digits={String(v1[k])} size={60} tint={k % 2} start={l(3, 0) + k * 4} o={o} />;
        })}
        {range(5).map((k) => (
          <Hop key={k} x={SX1(k) + 125} y={248} start={l(3, 0) + 6 + k * 4} label="+63" />
        ))}
        <Tag x={150} y={420} c size={44} start={w(3, 'fives')}>÷ 5</Tag>
        {range(6).map((k) => {
          const ok = r1[k] === 1;
          return (
            <Fx key={k} start={lt[k]} style={{ position: 'absolute', left: SX1(k) - 100, top: 418, width: 200, textAlign: 'center', fontSize: 42, fontWeight: 800, color: ok ? GRN : C.ink }}>
              leaves {r1[k]}
            </Fx>
          );
        })}
        {range(6).map((k) => (
          <Ico key={k} x={SX1(k)} y={520} ok={r1[k] === 1} start={lt[k] + 8} />
        ))}
        <Rw x={650} y={710} c><X tex="316 = 315 + 1" size={68} start={w(5, 'three hundred fifteen')} /></Rw>
        <Rw x={1340} y={710} c><X tex="315 = 5 \times 63" size={68} start={w(5, 'five sixty')} /></Rw>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-count ----------
const COLX = [620, 890, 1160, 1430];
const ROWY = [290, 430, 570, 710];
const GHX = 1700;
const MKX = 1555;
const ROWS = [
  [1, 316, 631, 946],
  [2, 317, 632, 947],
  [3, 318, 633, 948],
  [4, 319, 634, 949],
];
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  const t1 = [w(1, 'one'), w(1, 'three hundred sixteen'), w(1, 'six hundred'), w(1, 'nine hundred')];
  const rowT = [0, w(3, 'leftovers two'), w(3, 'three'), w(3, 'and four')];
  const shrink = ease(f, l(4, 0), 26);
  const sc = 1 - 0.3 * shrink;
  const ring = f < l(3, 0) ? [1] : f < w(3, 'three') ? [2] : f < w(3, 'and four') ? [3] : [4];
  return (
    <Bg>
      <Header ring={f < l(4, 0) ? ring : []} />
      {/* line 0: the big step */}
      <Vis b={l(1, 0)}>
        <Rw x={960} y={330} c><X tex="315 = 5 \times 63" size={88} start={w(0, 'three hundred')} /></Rw>
        <Arrow x1={560} y1={560} x2={1360} y2={560} start={w(0, 'so')} />
        <Tag x={960} y={440} c size={60} start={w(0, 'so')} color={VIO}>+315</Tag>
        {range(3).map((k) => (
          <Ico key={k} x={800 + k * 160} y={700} ok start={w(0, 'keeps') + k * 8} size={70} />
        ))}
        <Tag x={1180} y={668} start={w(0, 'keeps') + 16} size={46} color={GRN}>same leftover</Tag>
      </Vis>
      {/* table */}
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${sc})`, transformOrigin: '60px 235px' }}>
        {range(4).map((r) => {
          const rs = r === 0 ? l(2, 0) : rowT[r];
          return (
            <Fx key={`lab${r}`} start={rs} style={{ position: 'absolute', left: 60, top: ROWY[r] - 26, fontSize: 42, fontWeight: 800 }}>
              leftover {r + 1}
            </Fx>
          );
        })}
        {range(4).map((r) =>
          range(4).map((k) => {
            const s = r === 0 ? t1[k] : rowT[r] + 6 + k * 5;
            const lastGlow = r === 3 && k === 3 && f >= w(3, 'nine hundred');
            return <Tile key={`${r}-${k}`} cx={COLX[k]} cy={ROWY[r]} digits={String(ROWS[r][k])} size={56} tint={(r + k) % 2} start={s} glow={lastGlow} />;
          })
        )}
        {range(3).map((k) => (
          <Hop key={k} x={(COLX[k] + COLX[k + 1]) / 2} y={ROWY[0] - 78} start={t1[k + 1] - 2} label="+315" size={30} />
        ))}
        <Vis b={l(4, 0)}>
          <Tile cx={GHX} cy={ROWY[0]} digits="1261" size={56} ghost start={w(2, 'one thousand')} />
          <Ico x={GHX} y={ROWY[0] + 84} ok={false} start={w(2, 'too big')} />
          <Marker x={MKX} y1={ROWY[0] - 50} y2={ROWY[3] + 60} start={w(2, 'one thousand')} label="999" />
          <Tag x={170} y={ROWY[0] + 40} c size={36} start={w(2, 'four numbers')} color={GRN}>4 numbers</Tag>
        </Vis>
        <Ico x={1503} y={ROWY[3] - 56} ok start={w(3, 'fits')} size={50} />
      </div>
      {/* line 4: the multiplication */}
      <Rw x={1485} y={300} c><W size={46} start={w(4, 'four leftovers')}>4 leftovers × 4 numbers each</W></Rw>
      <Rw x={1485} y={410} c gap={18}>
        <X tex="4 \times 4 =" size={100} start={w(4, 'four times four')} />
        <X tex="16" size={110} color={C.green} start={w(4, 'sixteen')} />
      </Rw>
      <Confetti x={1485} y={640} start={w(4, 'choice')} seed={5} />
      <Answer x={1485} y={640} value="16" start={w(4, 'choice')} chime={CHIME} />
      <Tag x={1485} y={780} c size={50} start={w(4, 'choice')} color={GRN}>Choice D</Tag>
    </Bg>
  );
};

// ---------- sol2 ----------
const BX = 420;
const BW = 1100;
const Cells: React.FC<{ y: number; n: number; c: number; start: number; label: string }> = ({ y, n, c, start, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.002) return null;
  const cell = (x: number, key: string) => (
    <div key={key} style={{ position: 'absolute', left: x, top: 0, width: c, height: 80, boxSizing: 'border-box', borderRadius: 14, background: '#fbf3e6', border: `4px solid ${TINT_EDGE[1]}` }} />
  );
  return (
    <div style={{ position: 'absolute', left: 0, top: y - 40, width: 1920, height: 80, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ position: 'absolute', left: 40, top: 12, width: 340, textAlign: 'right', fontSize: 44, fontWeight: 800, color: C.ink }}>{label}</div>
      {[0, 1, 2].map((k) => cell(BX + k * c, `a${k}`))}
      <div style={{ position: 'absolute', left: BX + 3 * c, top: 4, width: BW - 4 * c, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GREY, lineHeight: '64px' }}>…</div>
      {cell(BX + BW - c, 'z')}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  const slide = ease(f, w(0, 'off'), 22);
  // line 4/5 row
  const MX = [430, 760, 1090, 1420];
  const mv = ease(f, l(6, 0), 22);
  const my = 450 + (300 - 450) * mv;
  const GX = [560, 800, 1040, 1280];
  const GY = [420, 515, 610, 705];
  const mT = [w(4, 'zero'), w(4, 'three hundred fifteen'), w(4, 'six hundred thirty'), w(4, 'nine hundred')];
  return (
    <Bg>
      {/* L0: the pile bar */}
      <Vis b={l(1, 0)}>
        <div style={{ position: 'absolute', left: 300, top: 340, width: 1100, height: 100, borderRadius: 20, background: '#fbf3e6', border: `5px solid ${COOKIE_EDGE_}` }} />
        <div style={{ position: 'absolute', left: 1400 + 280 * slide, top: 340, width: 160, height: 100, borderRadius: 20, background: 'rgba(12,194,129,0.22)', border: `5px solid ${GRN}`, opacity: 1 - 0.6 * slide }} />
        <Fx start={w(0, 'pile')} style={{ position: 'absolute', left: 300, top: 255, width: 1100, textAlign: 'center', fontSize: 56, fontWeight: 800 }}>pile</Fx>
        <Fx start={w(0, 'leftover')} style={{ position: 'absolute', left: 1400 + 280 * slide, top: 455, width: 160, textAlign: 'center', fontSize: 40, fontWeight: 800, color: GRN }}>leftover</Fx>
      </Vis>
      {/* L1: three cut bars */}
      <Vis a={l(1, 0)} b={l(2, 0)}>
        <Cells y={250} n={5} c={140} start={w(1, 'fives')} label="boxes of 5" />
        <Cells y={380} n={7} c={110} start={w(1, 'sevens')} label="boxes of 7" />
        <Cells y={510} n={9} c={90} start={w(1, 'nines')} label="boxes of 9" />
        <Tag x={970} y={620} c size={54} start={w(1, 'multiple')} color={VIO}>multiple of 5, 7 and 9</Tag>
      </Vis>
      {/* L2: factors */}
      <Vis a={l(2, 0)} b={l(3, 0)}>
        <Rw x={360} y={350} c><X tex="5" size={120} start={w(2, 'five and')} /></Rw>
        <Rw x={700} y={350} c><X tex="7" size={120} start={w(2, 'seven share')} /></Rw>
        <Rw x={1280} y={350} c><X tex="9 = 3 \times 3" size={120} start={w(2, 'nine is')} /></Rw>
        <Fx start={w(2, 'share')} style={{ position: 'absolute', left: 0, top: 0 }}>
          <svg width={1920} height={1080}>
            <path d="M 360 430 L 480 540 M 700 430 L 580 540" stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" />
          </svg>
        </Fx>
        <Tag x={530} y={550} c size={48} start={w(2, 'share')} color={VIO}>no shared factor</Tag>
      </Vis>
      {/* L3: product */}
      <Vis a={l(3, 0)} b={l(4, 0)}>
        <Rw x={960} y={380} c gap={20}>
          <X tex="5 \times 7 \times 9" size={110} start={w(3, 'five times')} />
          <X tex="= 315" size={110} color={C.green} start={w(3, 'which')} />
        </Rw>
        <Tag x={960} y={540} c size={58} start={w(3, 'smallest')} color={VIO}>smallest common multiple</Tag>
      </Vis>
      {/* L4-L7 */}
      <Vis a={l(4, 0)} b={l(8, 0)}>
        <Fx start={w(4, 'pile minus')} end={l(6, 0)} style={{ position: 'absolute', left: 260, top: 250, width: 1400, textAlign: 'center', fontSize: 58, fontWeight: 800 }}>pile − leftover</Fx>
        {[0, 315, 630, 945].map((v, k) => (
          <Tile key={k} cx={MX[k] + (GX[k] - MX[k]) * mv} cy={my} digits={String(v)} size={64} tint={k % 2} start={mT[k]} />
        ))}
        <Vis a={w(5, 'one thousand')} b={l(6, 0)}>
          <Tile cx={1750} cy={450} digits="1260" size={64} ghost start={w(5, 'one thousand')} />
          <Ico x={1750} y={540} ok={false} start={w(5, 'too big')} />
          <Marker x={1590} y1={390} y2={520} start={w(5, 'one thousand')} label="999" />
        </Vis>
        {/* L6 grid */}
        <Tag x={900} y={160} c size={44} start={w(6, 'less')} color={GRN}>1, 2, 3, 4 &lt; 5, 7, 9</Tag>
        {range(4).map((r) =>
          range(4).map((c) => <Blank key={`${r}-${c}`} x={GX[c]} y={GY[r]} w={84} h={84} ghost start={l(6, 0) + 14 + r * 4} />)
        )}
        {range(4).map((j) => (
          <Chip key={j} x={330} y={GY[j]} d={76} n={j + 1} kind="ok" start={w(6, 'from one') + j * 9} />
        ))}
      </Vis>
      <Vis a={l(7, 0)} b={l(8, 0)}>
        <div style={{ position: 'absolute', left: 260, top: 240, width: 1130, height: 545, borderRadius: 30, border: `6px dashed ${GRN}`, boxSizing: 'border-box' }} />
        <Rw x={825} y={830} c><W size={50} start={w(7, 'four multiples')}>4 multiples × 4 leftovers = 16</W></Rw>
        <Check2 x={1330} y={802} start={w(7, 'sixteen')} />
      </Vis>
      {/* L8 */}
      <Vis a={l(8, 0)}>
        <Card x={260} y={360} w={1400} start={w(8, 'pick')} color={VIO} style={{ textAlign: 'center', fontSize: 70, fontWeight: 800, padding: '30px 40px' }}>
          Big numbers? Take the leftover away first.
        </Card>
      </Vis>
    </Bg>
  );
};
const COOKIE_EDGE_ = '#b9854a';

const Check2: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Fx start={start} style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, fontSize: 44, fontWeight: 800 }}>
    <MarkIcon ok size={50} />
    same as Solution 1
  </Fx>
);

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; value: string; a: number; b?: number; children: React.ReactNode }> = ({ letter, value, a, b, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 185, width: 1720, height: 640, borderRadius: 36, background: C.card, border: `6px solid ${ERR}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <div style={{ position: 'absolute', left: 140, top: 215, display: 'flex', alignItems: 'center', gap: 18, background: ERR, color: '#fff', borderRadius: 999, padding: '6px 30px 6px 16px', fontSize: 62, fontWeight: 900 }}>
      <span style={{ background: '#fff', color: ERR, borderRadius: '50%', width: 72, height: 72, lineHeight: '72px', textAlign: 'center', fontSize: 54 }}>{letter}</span>
      {value}
    </div>
    {children}
  </Vis>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  const ay = [350, 450, 550, 650];
  const aUnfold = w(0, 'each');
  const bt = w(2, 'three per');
  const e0 = w(3, 'let in');
  return (
    <Bg>
      <TrapCard letter="A" value="4" a={l(0, 0)} b={l(1, 0)}>
        {range(4).map((j) => (
          <Chip key={j} x={620} y={ay[j]} d={76} n={j + 1} kind="ok" start={w(0, 'possible') + j * 5} />
        ))}
        <Rw x={960} y={760} c>
          <Strike at={w(0, 'but')}>
            <X tex="4 \text{ leftovers} = 4" size={64} start={w(0, 'counts')} />
          </Strike>
        </Rw>
        {range(4).map((j) =>
          range(4).map((k) => <Blank key={`${j}-${k}`} x={800 + k * 120} y={ay[j]} w={96} h={62} tint={k % 2} start={aUnfold + j * 6 + k * 3} />)
        )}
        <Tag x={1370} y={ay[1] + 40} size={64} start={w(0, 'four numbers')} color={GRN}>× 4</Tag>
      </TrapCard>

      <TrapCard letter="B" value="12" a={l(1, 0)} b={l(3, 0)}>
        <Vis b={w(2, 'so')}>
          <Rw x={760} y={430} c gap={14}>
            <X tex="999" size={110} start={w(1, 'split')} />
            <X tex="\div 315" size={110} start={w(1, 'into')} />
          </Rw>
          <Tag x={1400} y={400} c size={56} start={l(2, 0)} color={VIO}>3 and a bit</Tag>
        </Vis>
        <Vis a={w(2, 'so')}>
          <Blank x={520} y={400} w={110} h={80} ghost text="1" start={w(2, 'so')} glow={f >= w(2, 'starts')} />
          {range(3).map((k) => (
            <Blank key={k} x={700 + k * 150} y={400} w={110} h={80} tint={k % 2} start={bt + k * 6} />
          ))}
          <Ico x={600 - 90} y={470} ok start={w(2, 'starts') + 4} size={50} />
          <Tag x={960} y={500} c size={50} start={w(2, 'four')} color={GRN}>4 per leftover</Tag>
        </Vis>
        <Rw x={960} y={680} c>
          <Strike at={w(2, 'but')}>
            <X tex="4 \times 3 = 12" size={86} start={bt} />
          </Strike>
        </Rw>
      </TrapCard>

      <TrapCard letter="E" value="19" a={l(3, 0)}>
        <Chip x={f < l(4, 0) ? 960 : 480} y={400} d={140} n={0} kind="dashed" strikeAt={l(3, 0) + 6} unstrikeAt={e0} start={l(3, 0) + 2} />
        {[315, 630, 945].map((v, k) => (
          <Tile key={k} cx={800 + k * 300} cy={400} digits={String(v)} size={64} tint={k % 2} start={w(4, ['three hundred', 'six hundred', 'nine hundred'][k])} />
        ))}
        <Rw x={960} y={620} c>
          <Strike at={w(5, 'must')}>
            <X tex="16 + 3 = 19" size={96} start={w(5, 'sixteen')} />
          </Strike>
        </Rw>
        <Tag x={960} y={710} c size={56} start={w(5, 'not')} color={ERR}>not 0</Tag>
      </TrapCard>
    </Bg>
  );
};

// ---------- the C card lives in its own component so Traps stays readable ----------
const TrapsC: React.FC<{ scene: Scene }> = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  const cy = [310, 400, 490, 580, 670];
  return (
    <>
      <TrapCard letter="C" value="15" a={l(6, 0)}>
        <Vis b={l(7, 0)}>
          {range(5).map((r) => (
            <div key={r}>
              <Chip x={520} y={cy[r]} d={70} n={r} kind={r === 0 ? 'dashed' : 'ok'} start={w(6, 'zero') + r * 3} />
              {r > 0 && <Blank x={700} y={cy[r]} w={110} h={66} ghost text={String(r)} start={w(6, 'per') + r * 3} />}
              {range(3).map((k) => (
                <Blank key={k} x={850 + k * 140} y={cy[r]} w={110} h={66} tint={k % 2} start={w(6, 'counts') + k * 3} />
              ))}
            </div>
          ))}
        </Vis>
        <Vis a={l(7, 0)}>
          <Rw x={960} y={330} c>
            <Strike at={w(7, 'but')}>
              <X tex="5 \times 3 = 15" size={96} start={w(7, 'five leftovers')} />
            </Strike>
          </Rw>
          <Tray cx={640} cy={600} n={5} scale={0.9} start={w(7, 'starts')} emptyBoxes dishCookies={1} dish="" />
          <Rw x={1340} y={600} c><X tex="1 = 0 \times 5 + 1" size={70} start={w(7, 'starts')} /></Rw>
        </Vis>
      </TrapCard>
    </>
  );
};

const TrapsAll: SceneComponent = ({ scene }) => (
  <>
    <Traps scene={scene} />
    <TrapsC scene={scene} />
  </>
);

// ---------- variant ----------
const VCard: React.FC<{ restAt: number }> = ({ restAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, restAt, 14);
  return (
    <Card x={90} y={135} w={1740} start={-99} style={{ padding: '20px 36px', textAlign: 'center', fontSize: 46, fontWeight: 600, lineHeight: 1.3 }}>
      How many whole numbers from 1 to 500{' '}
      <span style={{ opacity: o }}>leave the same remainder when divided by 3, by 4 and by 5, where that remainder is not 0?</span>
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <Bg>
      <VCard restAt={l(1, 0)} />
      {[3, 4, 5].map((n, i) => (
        <Tray key={n} cx={TX[i]} cy={620} n={n} scale={0.7} start={w(1, ['three', 'four', 'five'][i])} />
      ))}
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard restAt={-99} />
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VY = 420;
const V2Y = 640;
const VX = [460, 700, 950, 1170, 1400];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  const r1 = [w(2, 'one sixty'), w(2, 'sixty one'), w(2, 'one hundred'), w(2, 'and on')];
  const t481 = w(3, 'ends at');
  const ring = f < l(5, 0) ? [1] : [2];
  const tag = (x: number, y: number, start: number, text: string) => <Tag x={x} y={y} c size={40} start={start} color={GRN}>{text}</Tag>;
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Tray cx={960} cy={300} n={3} scale={0.78} />
        {[0, 1, 2].map((k) => (
          <Chip key={k} x={760 + k * 200} y={580} d={120} n={k} start={w(0, ['zero', 'one or', 'or two'][k])} strikeAt={k === 0 ? w(0, 'is out') : undefined} kind={k > 0 && f >= w(0, 'shared') ? 'ok' : 'plain'} />
        ))}
      </Vis>
      <Vis a={l(1, 0)}>
        {[1, 2].map((v) => (
          <Chip key={v} x={960 + (v - 1.5) * 120} y={HY} d={80} n={v} kind="ok" start={l(1, 0)} ring={ring.includes(v)} />
        ))}
        <Rw x={900} y={265} c gap={16}>
          <X tex="3 \times 4 \times 5" size={78} start={w(1, 'three times')} />
          <X tex="= 60" size={78} color={C.green} start={w(1, 'sixty')} />
        </Rw>
        <Fx start={w(2, 'leftover')} style={{ position: 'absolute', left: 70, top: VY - 26, fontSize: 42, fontWeight: 800 }}>leftover 1</Fx>
        {[1, 61, 121].map((v, k) => (
          <Tile key={k} cx={VX[k]} cy={VY} digits={String(v)} size={56} tint={k % 2} start={r1[k]} />
        ))}
        <Fx start={r1[3]} style={{ position: 'absolute', left: VX[3] - 40, top: VY - 46, fontSize: 80, fontWeight: 900, color: GREY, lineHeight: '80px' }}>…</Fx>
        <Tile cx={VX[4]} cy={VY} digits="481" size={56} tint={0} start={t481} />
        {[0, 1, 2].map((k) => (
          <Hop key={k} x={(VX[k] + VX[k + 1]) / 2} y={VY - 82} start={r1[k + 1] - 2} label="+60" size={30} />
        ))}
        <Hop x={(VX[3] + VX[4]) / 2} y={VY - 82} start={t481 - 2} label="+60" size={30} />
        <Rw x={960} y={540} c><X tex="8 \times 60 = 480" size={64} start={w(3, 'eight sixties')} end={w(4, 'zero sixties')} /></Rw>
        <Tile cx={1700} cy={VY} digits="541" size={56} ghost start={w(4, 'five hundred')} />
        <Ico x={1700} y={VY + 84} ok={false} start={w(4, 'too big')} />
        <Marker x={1560} y1={VY - 40} y2={VY + 60} start={w(4, 'five hundred')} label="500" />
        <Rw x={820} y={540} c><W size={52} start={w(4, 'zero sixties')} end={w(5, 'leftover two')}>0 to 8 sixties → 9 numbers</W></Rw>
        {tag(190, VY + 40, w(4, 'nine numbers'), '9')}
        {/* row 2 */}
        <Fx start={w(5, 'leftover two')} style={{ position: 'absolute', left: 70, top: V2Y - 26, fontSize: 42, fontWeight: 800 }}>leftover 2</Fx>
        <Tile cx={VX[0]} cy={V2Y} digits="2" size={56} tint={1} start={w(5, 'leftover two')} />
        <Tile cx={VX[1]} cy={V2Y} digits="62" size={56} tint={0} start={w(5, 'leftover two') + 8} />
        <Fx start={w(5, 'leftover two') + 16} style={{ position: 'absolute', left: VX[2] - 40, top: V2Y - 46, fontSize: 80, fontWeight: 900, color: GREY, lineHeight: '80px' }}>…</Fx>
        <Tile cx={VX[4]} cy={V2Y} digits="482" size={56} tint={1} start={w(5, 'ending')} />
        {tag(190, V2Y + 40, w(5, 'gives nine'), '9')}
        <Rw x={800} y={790} c gap={16}>
          <X tex="9 + 9 =" size={84} start={w(5, 'nine plus')} />
          <X tex="18" size={92} color={C.green} start={w(5, 'eighteen')} />
        </Rw>
        <Confetti x={1650} y={740} start={l(5, 0.9)} seed={9} />
        <Answer x={1650} y={740} value="18" start={l(5, 0.9)} chime={CHIME} />
      </Vis>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const w = (i: number, p: string) => wf(scene, i, p);
  const HXs = [380, 670, 960, 1250, 1540];
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Card x={210} y={200} w={1500} start={w(0, 'big')} color={GRN} style={{ textAlign: 'center', fontSize: 58, fontWeight: 800, padding: '26px 40px' }}>
          A shared leftover repeats every smallest common multiple.
        </Card>
        {HXs.map((x, k) => <Blank key={k} x={x} y={560} w={120} h={84} tint={k % 2} start={w(0, 'here') + k * 4} />)}
        {range(4).map((k) => <Hop key={k} x={(HXs[k] + HXs[k + 1]) / 2} y={470} start={w(0, 'three hundred') + k * 4} label="+315" size={40} />)}
      </Vis>
      <Vis a={l(1, 0)}>
        <Rw x={300} y={290}><W size={58} start={w(1, 'count')}>1. count the possible leftovers</W></Rw>
        <Rw x={300} y={410}><W size={58} start={w(1, 'then')}>2. count each list: first AND last</W></Rw>
        {range(4).map((k) => <Blank key={k} x={640 + k * 210} y={640} w={120} h={84} tint={k % 2} start={w(1, "don't")} glow={k === 0 || k === 3} />)}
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
  traps: TrapsAll,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'Leftover', <span key="a" style={{ color: ERR }}>Every Time?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      {[5, 7, 9].map((n, i) => (
        <Tray key={n} cx={215} cy={95 + i * 190} n={n} scale={0.78} label={`÷ ${n}`} />
      ))}
      <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M 440 ${95 + 12} h 30 V ${95 + 380 + 12} h -30`} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="16 12" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 485, top: 95 + 190 - 30, fontSize: 62, fontWeight: 900, color: VIO }}>same</div>
      <div style={{ position: 'absolute', left: 215, top: 575, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '0 40px', fontSize: 60, fontWeight: 900, lineHeight: '84px', whiteSpace: 'nowrap' }}>1 to 999</div>
    </div>
  </ThumbFrame>
);
