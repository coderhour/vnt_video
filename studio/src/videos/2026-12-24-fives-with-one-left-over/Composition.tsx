import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fives-with-one-left-over';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

/** Frame (scene-relative) a fraction t into line i. */
const A = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the voice ends in line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + s.lines[i].frames - 20);
/** The chime goes at the very end of the voice. */
const chimeAt = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 2;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const Tk = <span style={{ color: OK, fontWeight: 900 }}>✓</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- coins ----------
const BLU = C.blue;
const COIN_W = 100, COIN_H = 24, COIN_STEP = 28, STACK_GAP = 124;
const Coin: React.FC<{ x: number; y: number; color: string; start?: number; lift?: number; op?: number; cw?: number }> = ({ x, y, color, start = 0, lift = 0, op = 1, cw = COIN_W }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y - lift, width: cw, height: COIN_H, boxSizing: 'border-box', borderRadius: 12, background: color, border: '3px solid rgba(0,0,0,0.22)', opacity: op * ease(f, start, 6), transform: `scale(${pop(f, start)})` }} />;
};
/** `n` stacks of `k` coins, then `loose` gold coins in one column. Bottom edge at y. */
const Stacks: React.FC<{ x: number; y: number; k: number; n: number; color: string; loose?: number; start?: number; looseLift?: number; looseOp?: number; cw?: number; gap?: number }> = ({ x, y, k, n, color, loose = 0, start = 0, looseLift = 0, looseOp = 1, cw = COIN_W, gap = STACK_GAP }) => (
  <>
    {Array.from({ length: n }, (_, s) => Array.from({ length: k }, (_, c) => (
      <Coin key={`${s}-${c}`} cw={cw} x={x + s * gap} y={y - (c + 1) * COIN_STEP} color={color} start={start + s * 5 + c} />
    )))}
    {Array.from({ length: loose }, (_, c) => (
      <Coin key={`l${c}`} cw={cw} x={x + n * gap} y={y - (c + 1) * COIN_STEP} color={AMB} start={start + n * 5 + 6} lift={looseLift} op={looseOp} />
    ))}
  </>
);

// ---------- number tiles ----------
type Tone = 'ok' | 'grey' | 'red' | 'amb' | 'blu' | 'vio' | 'num';
const TONES: Record<Tone, { bg: string; fg: string; bd: string }> = {
  ok: { bg: 'rgba(33,196,93,0.16)', fg: OK, bd: OK },
  grey: { bg: '#f1f2f6', fg: C.muted, bd: '#d9dce6' },
  red: { bg: '#fff', fg: RED, bd: RED },
  amb: { bg: 'rgba(245,159,10,0.16)', fg: '#b86e00', bd: AMB },
  blu: { bg: 'rgba(60,131,246,0.14)', fg: BLU, bd: BLU },
  vio: { bg: VT, fg: VIO, bd: VIO },
  num: { bg: NEU, fg: C.ink, bd: '#cfd4e2' },
};
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; text: string; tone?: Tone; start?: number; end?: number; tone2?: Tone; at2?: number; strike?: number; size?: number }> = ({
  x, y, w = 150, h = 100, text, tone = 'num', start = 0, end = INF, tone2, at2 = INF, strike = INF, size = 56,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = TONES[tone2 && f >= at2 ? tone2 : tone];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${t.bd}`, background: t.bg, color: t.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap',
      opacity: ease(f, start, 8), transform: `scale(${0.88 + 0.12 * pop(f, start)})` }}>
      {text}
      {f >= strike && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 10, borderRadius: 5, background: RED, transform: 'rotate(-14deg)', opacity: ease(f, strike, 6) }} />}
    </div>
  );
};
type TI = { text: string; tone?: Tone; start?: number; tone2?: Tone; at2?: number; strike?: number };
const Tiles: React.FC<{ x: number; y: number; items: TI[]; w?: number; h?: number; gap?: number; size?: number; end?: number }> = ({ x, y, items, w = 150, h = 100, gap = 16, size = 56, end = INF }) => (
  <>{items.map((it, i) => <Tile key={i} x={x + i * (w + gap)} y={y} w={w} h={h} size={size} end={end} {...it} />)}</>
);

// ---------- question card and choices ----------
const Hl: React.FC<{ at: number; color: string; children: React.ReactNode }> = ({ at: a, color, children }) => {
  const f = useCurrentFrame();
  const al = Math.round(ease(f, a, 14) * 0x38).toString(16).padStart(2, '0');
  return <span style={{ background: `${color}${al}`, borderRadius: 10, padding: '0 8px', color: f >= a ? color : C.ink }}>{children}</span>;
};
const QCard: React.FC<{ y?: number; w: number; sz: number; m1?: number; m5?: number; m3?: number; m4?: number }> = ({ y = 150, w, sz, m1 = INF, m5 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, whiteSpace: 'nowrap', ...fadeUp(f, 0, 12) }}>
      <div>How many whole numbers from <Hl at={m1} color={VIO}>1 to 500</Hl></div>
      <div>are <Hl at={m5} color={GRN}>multiples of 5</Hl> and leave a remainder of 1</div>
      <div>when divided by <Hl at={m3} color={BLU}>3</Hl> and also by <Hl at={m4} color={VIO}>4</Hl>?</div>
    </div>
  );
};
const CHOICES = ['7', '8', '9', '41', '42'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; redAt?: Record<number, number>; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, redAt = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${gp * (1 + 0.08 * p)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}{red ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const GX = [140, 528, 1164]; // the three columns of coin stacks
const HEAP: [number, number][] = Array.from({ length: 24 }, (_, i) => [760 + ((i * 97) % 380), 330 + ((i * 53) % 190)]);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = A(scene, 0, 0.3), s2 = A(scene, 0, 0.55), s3 = A(scene, 0, 0.78);
  const heapOp = 1 - ease(f, s1 - 6, 10);
  return (
    <>
      {HEAP.map(([hx, hy], i) => <Coin key={i} x={hx} y={hy + 28} color={i % 3 === 0 ? AMB : '#c9ced9'} start={i} op={heapOp} />)}
      <Label x={960} y={570} start={2} end={s1} size={64} color={VIO} weight={900}>a pile of coins</Label>
      {/* one real pile of 25, three ways */}
      <Stacks x={100} y={540} k={5} n={5} color={GRN} start={s1} cw={70} gap={78} />
      <Label x={100 + 195} y={290} start={s1} size={56} color={GRN} weight={900}>stacks of 5</Label>
      <Stacks x={530} y={540} k={3} n={8} color={BLU} loose={1} start={s2} cw={70} gap={78} />
      <Label x={530 + 351} y={290} start={s2} size={56} color={BLU} weight={900}>stacks of 3</Label>
      <Stacks x={1272} y={540} k={4} n={6} color={VIO} loose={1} start={s3} cw={70} gap={78} />
      <Label x={1272 + 273} y={290} start={s3} size={56} color={VIO} weight={900}>stacks of 4</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L4 = A(scene, 3);
  const pulses = [0.1, 0.3, 0.5, 0.68, 0.88].map((t) => A(scene, 3, t));
  return (
    <>
      <QCard y={190} w={1800} sz={54} m1={A(scene, 1, 0.55)} m5={A(scene, 2, 0.2)} m3={A(scene, 2, 0.55)} m4={A(scene, 2, 0.8)} />
      <Chip x={60} y={545} start={A(scene, 2, 0.25)} color={GRN} size={52}>multiple of 5</Chip>
      <Chip x={560} y={545} start={A(scene, 2, 0.55)} color={BLU} size={52}>÷ 3 leaves 1</Chip>
      <Chip x={1010} y={545} start={A(scene, 2, 0.8)} color={VIO} size={52}>÷ 4 leaves 1</Chip>
      <ChoiceRow x={60} y={720} size={54} start={L4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = A(scene, 1);
  return (
    <>
      <Stacks x={GX[0]} y={540} k={5} n={2} color={GRN} start={A(scene, 0, 0.05)} />
      <Stacks x={GX[1]} y={540} k={3} n={3} color={BLU} loose={1} start={A(scene, 0, 0.35)} />
      <Stacks x={GX[2]} y={540} k={4} n={2} color={VIO} loose={1} start={A(scene, 0, 0.65)} />
      <Coin x={GX[2] + 2 * STACK_GAP} y={540 - 2 * COIN_STEP} color={AMB} start={A(scene, 1, 0.6)} />
      <Label x={GX[0] + 124} y={300} start={A(scene, 0, 0.05)} size={56} color={GRN} weight={900}>stacks of 5</Label>
      <Label x={GX[1] + 248} y={300} start={A(scene, 0, 0.35)} size={56} color={BLU} weight={900}>stacks of 3</Label>
      <Label x={GX[2] + 186} y={300} start={A(scene, 0, 0.65)} size={56} color={VIO} weight={900}>stacks of 4</Label>
      <Chip x={60} y={170} start={L2} color={AMB} size={52}>10 coins</Chip>
      <Label x={GX[0] + 124} y={600} start={A(scene, 1, 0.2)} size={60} color={OK} weight={900}>0 left ✓</Label>
      <Label x={GX[1] + 248} y={600} start={A(scene, 1, 0.38)} size={60} color={OK} weight={900}>1 left ✓</Label>
      <Label x={GX[2] + 186} y={600} start={A(scene, 1, 0.7)} size={60} color={RED} weight={900}>2 left ✗</Label>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: merge ----------
const Merge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = A(scene, 1), L3 = A(scene, 2), L4 = A(scene, 3);
  const lift = ease(f, L2, 18) * (1 - ease(f, L4, 18)) * 170;
  const lop = 1 - 0.55 * lift / 170;
  return (
    <>
      {/* L1: the two rules slide together */}
      <Chip x={60} y={170} start={0} color={BLU} size={52}>3 → 1 left</Chip>
      <Chip x={470} y={170} start={A(scene, 0, 0.15)} color={VIO} size={52}>4 → 1 left</Chip>
      <Chip x={900} y={170} start={A(scene, 0, 0.7)} color={GRN} soft size={52}>same leftover!</Chip>
      <Stacks x={150} y={560} k={3} n={4} color={BLU} loose={1} start={A(scene, 0, 0.25)} looseLift={lift} looseOp={lop} />
      <Stacks x={1000} y={560} k={4} n={3} color={VIO} loose={1} start={A(scene, 0, 0.45)} looseLift={lift} looseOp={lop} />
      <Label x={380} y={300} start={A(scene, 0, 0.25)} size={52} color={BLU} weight={900}>stacks of 3</Label>
      <Label x={1190} y={300} start={A(scene, 0, 0.45)} size={52} color={VIO} weight={900}>stacks of 4</Label>
      <Label x={960} y={605} start={L3} end={L4} size={60} color={OK} weight={900}>a multiple of 12</Label>
      <Label x={960} y={690} start={A(scene, 2, 0.5)} end={L4} size={52} color={C.muted}>the smallest common multiple of 3 and 4</Label>
      <Tiles x={330} y={640} w={190} gap={22} items={[
        { text: '1', tone: 'amb', start: L4 + 4 }, { text: '13', tone: 'amb', start: A(scene, 3, 0.45) }, { text: '25', tone: 'amb', start: A(scene, 3, 0.62) },
        { text: '37', tone: 'amb', start: A(scene, 3, 0.8) }, { text: '…', tone: 'grey', start: A(scene, 3, 0.9) },
      ]} />
    </>
  );
};

// ---------- solution 1: the fives ----------
const WINS = ['25', '85', '145', '205', '265', '325', '385', '445'];
const Fives: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => A(scene, i, t);
  const L7 = L(6), end7 = lineEnd(scene, 6);
  const tw = 170, gp = 24, x0 = 60;
  // the winning list: 25, 85, 145, ..., 445, and 505 struck beyond the 500 line
  const row2 = [
    { text: '25', tone: 'ok' as Tone, start: L(2, 0.55) }, { text: '85', tone: 'ok' as Tone, start: L(2, 0.7) }, { text: '145', tone: 'ok' as Tone, start: L(2, 0.85) },
    { text: '…', tone: 'grey' as Tone, start: L(2, 0.95) }, { text: '445', tone: 'ok' as Tone, start: L(3, 0.55) },
    { text: '505', tone: 'red' as Tone, start: L(4, 0.1), strike: L(4, 0.55) },
  ];
  return (
    <>
      <Tiles x={x0} y={170} w={tw} gap={gp} end={L(5)} items={[
        { text: '1', tone: 'num', start: 0, tone2: 'grey', at2: L(0, 0.35), strike: L(0, 0.35) },
        { text: '13', tone: 'num', start: 4, tone2: 'grey', at2: L(0, 0.6), strike: L(0, 0.6) },
        { text: '25', tone: 'num', start: 8, tone2: 'ok', at2: L(0, 0.85) },
        { text: '37', tone: 'grey', start: 12 }, { text: '49', tone: 'grey', start: 16 }, { text: '…', tone: 'grey', start: 20 },
      ]} />
      <Label x={x0 + 2 * (tw + gp) + tw / 2} y={285} start={L(0, 0.85)} end={L(5)} size={52} color={OK} weight={900}>✓ a multiple of 5</Label>
      <Label x={900} y={285 + 0} start={L(1, 0.3)} end={L(2)} size={48} color={VIO} weight={900} center={false}>what we add: a multiple of 12 and of 5</Label>
      <Chip x={800} y={280} start={L(2, 0.1)} color={VIO} soft size={48}>smallest common multiple of 12 and 5: 60</Chip>
      <Tiles x={x0} y={450} w={tw} gap={gp} items={row2} />
      <Label x={x0 + 1.5 * (tw + gp)} y={560} start={L(2, 0.7)} size={48} color={VIO} weight={900}>+60 each step</Label>
      <Win from={L(4, 0.1)}><div style={{ position: 'absolute', left: x0 + 5 * (tw + gp) - 12, top: 440, width: 0, height: 140, borderLeft: `6px dashed ${RED}` }} /></Win>
      <Label x={x0 + 5 * (tw + gp) - 12} y={585} start={L(4, 0.2)} size={48} color={RED} weight={900}>500</Label>
      <EqSplit x={60} y={640} parts={[[T`7 \times 60 =`, L(3, 0.1)], [T`420`, L(3, 0.35)]]} />
      <EqSplit x={60} y={730} parts={[[T`420 + 25 =`, L(3, 0.45)], [T`445`, L(3, 0.65)]]} />
      <Label x={1080} y={700} start={L(5, 0.15)} end={L7} size={72} color={VIO} weight={900} center={false}>7 steps + 1 = ?</Label>
      <ChoiceRow x={60} y={170} size={54} start={L7} greenAt={end7} />
      <Confetti x={1500} y={600} start={end7} seed={4} />
      <Badge x={1560} y={560} value="8" start={end7} />
      <Chime start={chimeAt(scene, 6)} />
    </>
  );
};

// ---------- solution 2: the last digit ----------
const DIG = Array.from({ length: 10 }, (_, d) => String(d));
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => A(scene, i, t);
  const dw = 110, dg = 14, dx = 60;
  const mult = ['2', '7', '12', '17', '22', '27', '32', '37'];
  const endA = L(2);
  return (
    <>
      {/* rows of digits: first for the number, then for the multiplier */}
      <Label x={dx} y={140} start={0} end={endA} size={48} color={C.muted} weight={800} center={false}>last digit of the number</Label>
      <Tiles x={dx} y={222} w={dw} h={100} gap={dg} end={endA} items={DIG.map((d, i) => ({
        text: d, tone: i === 0 || i === 5 ? ('ok' as Tone) : ('num' as Tone), start: i * 2,
        tone2: i === 0 ? ('red' as Tone) : undefined, at2: L(1, 0.3), strike: i === 0 ? L(1, 0.3) : INF,
      }))} />
      <Label x={dx + 6 * (dw + dg) + 20} y={140} start={L(0, 0.6)} end={endA} size={48} color={OK} weight={900} center={false}>zero or five</Label>
      <Label x={dx} y={345} start={L(1, 0.3)} end={endA} size={52} color={RED} weight={900} center={false}>0 is even ✗</Label>
      <Label x={dx + 700} y={345} start={L(1, 0.65)} end={endA} size={52} color={OK} weight={900} center={false}>an odd number ends in 5 ✓</Label>
      {/* L3: the coin comes off */}
      <Chip x={60} y={170} start={endA} color={AMB} size={52}>coin off</Chip>
      <EqSplit x={60} y={290} parts={[[T`5 \to 4`, L(2, 0.35)]]} />
      <Label x={620} y={300} start={L(2, 0.6)} size={52} color={GRN} weight={900} center={false}>still a multiple of 12</Label>
      {/* L4: double the last digit */}
      <Label x={60} y={420} start={L(3, 0.05)} size={48} color={C.muted} weight={800} center={false}>12 × k ends in 4. Last digit of k?</Label>
      <EqSplit x={60} y={490} parts={[[T`2 \times 2 =`, L(3, 0.45)], [T`4`, L(3, 0.58)]]} lastColor={OK} />
      <EqSplit x={560} y={490} parts={[[T`2 \times 7 =`, L(3, 0.7)], [T`14`, L(3, 0.85)]]} lastColor={OK} />
      {/* L5: only 2 and 7 */}
      <Tiles x={60} y={690} w={dw} gap={dg} h={100} items={mult.map((m, i) => ({ text: m, tone: 'ok' as Tone, start: L(4, 0.35 + i * 0.07) }))} />
      <Label x={60} y={615} start={L(4, 0.3)} size={48} color={C.muted} weight={800} center={false}>so the multipliers k are</Label>
      <Label x={1100} y={420} start={L(4, 0.1)} end={L(5)} size={48} color={RED} weight={800} center={false}>no other digit works ✗</Label>
      {/* L6 */}
      <EqSplit x={1000} y={490} parts={[[T`12 \times 42 =`, L(5, 0.2)], [T`504`, L(5, 0.4)]]} lastColor={RED} />
      <Mark2 at={L(5, 0.4)} x={1000} y={490} w={430} />
      <Chip x={1000} y={580} start={L(5, 0.6)} color={OK} size={52}>8 multipliers ✓</Chip>
    </>
  );
};
const Mark2: React.FC<{ at: number; x: number; y: number; w: number }> = ({ at: a, x, y, w }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return <div style={{ position: 'absolute', left: x - 10, top: y + 38, width: w * ease(f, a, 10), height: 10, borderRadius: 5, background: RED }} />;
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => A(scene, i, t);
  const endAll = scene.frames - 8;
  const redAt = { 0: L(0), 2: L(1), 4: L(2), 3: L(4) };
  const tw = 140, gp = 14;
  const win = (n: number, extra: Partial<TI> = {}): TI[] => WINS.slice(0, n).map((t, i) => ({ text: t, tone: 'ok' as Tone, start: i * 3, ...extra }));
  const list = ['1', '13', '25', '37', '49', '61', '73', '85', '97', '109', '…'];
  return (
    <>
      <ChoiceRow x={60} y={160} size={52} greenAt={0} redAt={redAt} />
      {/* A 7 and C 9 */}
      <Card x={60} y={290} w={1800} h={330} start={0} end={L(2)} />
      <Tiles x={100} y={370} w={170} gap={20} end={L(2)} items={[...win(7), { text: '445', tone: 'amb', start: L(0, 0.15), tone2: 'ok', at2: L(0, 0.55) }]} />
      <Label x={100} y={310} start={L(0, 0.1)} end={L(1)} center={false} size={48} color={C.muted}>choice A stops at 385</Label>
      <Label x={100} y={500} start={L(0, 0.55)} end={L(1)} center={false} size={52} color={RED} weight={900}>445 is under 500, so it counts</Label>
      <Tile x={1650} y={370} w={170} text="505" tone="red" start={L(1, 0.1)} end={L(2)} strike={L(1, 0.5)} />
      <Label x={1500} y={500} start={L(1, 0.5)} end={L(2)} center={false} size={52} color={RED} weight={900}>past 500 ✗</Label>
      {/* E 42 and D 41 */}
      <Card x={60} y={290} w={1800} h={390} start={L(2)} end={endAll} />
      <Label x={100} y={305} start={L(2, 0.2)} end={endAll} center={false} size={52} color={RED} weight={900}>forgot the rule about 5</Label>
      <Tiles x={100} y={400} w={tw} gap={gp} h={100} size={50} end={endAll} items={list.map((t, i) => ({
        text: t, tone: 'num' as Tone, start: L(2, 0.35) + i * 2,
        tone2: i % 5 === 2 && i < 10 ? ('ok' as Tone) : undefined, at2: L(3, 0.6),
        strike: i === 0 ? L(4, 0.35) : INF,
      }))} />
      <Label x={100} y={520} start={L(3, 0.1)} end={L(4)} center={false} size={52} color={VIO} weight={900}>1, 13, …, 493: 42 numbers</Label>
      <Label x={1000} y={600} start={L(3, 0.65)} end={L(4)} center={false} size={52} color={OK} weight={900}>only every 5th is green ✓</Label>
      <Label x={100} y={520} start={L(4, 0.35)} end={endAll} center={false} size={52} color={RED} weight={900}>forgot the 1 at the start too</Label>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ y: number; sz: number; w: number; m?: number[] }> = ({ y, sz, w, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, whiteSpace: 'nowrap', ...fadeUp(f, 0, 12) }}>
      <div>How many whole numbers from <Hl at={m[0]} color={VIO}>1 to 600</Hl></div>
      <div>are <Hl at={m[1]} color={GRN}>multiples of 7</Hl> and leave a remainder of 2</div>
      <div>when divided by <Hl at={m[2]} color={BLU}>3</Hl> and also by <Hl at={m[3]} color={VIO}>5</Hl>?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard y={290} sz={54} w={1500} m={[A(scene, 0, 0.5), A(scene, 1, 0.2), A(scene, 1, 0.55), A(scene, 1, 0.8)]} />
    <Chip x={60} y={640} start={A(scene, 1, 0.2)} color={GRN} soft size={52}>multiple of 7</Chip>
    <Chip x={520} y={640} start={A(scene, 1, 0.55)} color={BLU} soft size={52}>÷ 3 leaves 2</Chip>
    <Chip x={950} y={640} start={A(scene, 1, 0.8)} color={VIO} soft size={52}>÷ 5 leaves 2</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VarCard y={280} sz={48} w={1240} m={[0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => A(scene, i, t);
  const end = lineEnd(scene, 5);
  const lift = ease(f, L(0, 0.2), 18) * 150;
  const figEnd = L(1);
  const tw = 150, gp = 18;
  const q = ['2', '17', '32', '47', '62', '77'];
  const v = ['77', '182', '287', '392', '497'];
  return (
    <>
      <Win to={figEnd}>
        <Stacks x={100} y={520} k={3} n={5} color={BLU} loose={2} start={0} looseLift={lift} looseOp={1 - 0.5 * lift / 150} />
        <Stacks x={1040} y={520} k={5} n={3} color={GRN} loose={2} start={6} looseLift={lift} looseOp={1 - 0.5 * lift / 150} />
        <Label x={400} y={290} start={4} size={52} color={BLU} weight={900}>stacks of 3</Label>
        <Label x={1220} y={290} start={8} size={52} color={GRN} weight={900}>stacks of 5</Label>
        <Chip x={60} y={170} start={L(0, 0.3)} color={AMB} size={52}>2 coins off</Chip>
        <Chip x={1040} y={620} start={L(0, 0.6)} color={VIO} soft size={52}>a multiple of 15</Chip>
      </Win>
      <Tiles x={60} y={180} w={tw} gap={gp} items={q.map((t, i) => ({ text: t, tone: 'amb' as Tone, start: L(1, 0.05 + i * 0.1), tone2: i === 5 ? ('ok' as Tone) : undefined, at2: L(1, 0.75) }))} />
      <Label x={1200} y={200} start={L(1, 0.75)} size={52} color={OK} weight={900} center={false}>first multiple of 7</Label>
      <EqSplit x={60} y={330} parts={[[T`15 \times 7 =`, L(2, 0.35)], [T`105`, L(2, 0.65)]]} />
      <Tiles x={60} y={450} w={tw} gap={gp} items={[...v.map((t, i) => ({ text: t, tone: 'ok' as Tone, start: L(3, 0.05 + i * 0.15) })), { text: '602', tone: 'red' as Tone, start: L(4, 0.1), strike: L(4, 0.5) }]} />
      <Label x={60} y={580} start={L(4, 0.5)} size={52} color={RED} weight={900} center={false}>602 is past 600 ✗</Label>
      <Confetti x={1500} y={650} start={end} seed={9} />
      <Badge x={1500} y={650} value="5" start={end} />
      <Chime start={chimeAt(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = A(scene, 1), L3 = A(scene, 2);
  return (
    <>
      <Label x={960} y={260} start={A(scene, 0, 0.3)} end={L2} size={64} weight={900}>same leftover? take it off</Label>
      <Label x={960} y={380} start={A(scene, 0, 0.7)} end={L2} size={60} weight={800} color={VIO}>→ merge the rules into one list</Label>
      <Label x={960} y={260} start={L2 + 20} end={L3 + 400} size={64} weight={900} color={GRN}>find the first number that fits</Label>
      <Label x={960} y={380} start={A(scene, 1, 0.55)} end={L3 + 400} size={60} weight={800} color={VIO}>→ step by the smallest common multiple</Label>
      <SignOff start={A(scene, 2, 0.3)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-merge': Merge,
  'sol1-fives': Fives,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): stacks of 3 and 4 each with one gold coin beside them, stacks of 5 with none, "?" over the heap. No numbers from the solution.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count', <span key="u" style={{ color: RED }}>the Pile?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 560 }}>
      <div style={{ position: 'absolute', left: 350, top: 20, transform: 'translateX(-50%)', fontSize: 150, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
      {[{ k: 3, c: BLU, loose: 1, x: 0 }, { k: 4, c: VIO, loose: 1, x: 235 }, { k: 5, c: GRN, loose: 0, x: 490 }].map(({ k, c, loose, x }) => (
        <div key={x} style={{ position: 'absolute', left: x, top: 0 }}>
          {[0, 1].map((s) => Array.from({ length: k }, (_, i) => (
            <div key={`${s}-${i}`} style={{ position: 'absolute', left: s * 66 + (loose ? 0 : 30), top: 500 - (i + 1) * 40, width: 60, height: 34, borderRadius: 17, background: c, border: '4px solid rgba(0,0,0,0.22)', boxSizing: 'border-box' }} />
          )))}
          {loose ? <div style={{ position: 'absolute', left: 132, top: 500 - 40, width: 60, height: 34, borderRadius: 17, background: AMB, border: '4px solid rgba(0,0,0,0.22)', boxSizing: 'border-box' }} /> : null}
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
