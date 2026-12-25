import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ada-coins-in-bag';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';

// ---------- coins ----------
type Kind = 'p' | 'n' | 'd';
const FACE: Record<Kind, { fill: string; rim: string; label: string; r: number; v: number }> = {
  p: { fill: '#d98a4e', rim: '#9c5522', label: '1', r: 1.0, v: 1 },
  n: { fill: '#c3c9d4', rim: '#8791a3', label: '5', r: 1.12, v: 5 },
  d: { fill: '#a9cdea', rim: '#6a97c4', label: '10', r: 0.9, v: 10 },
};
const kindOf = (counts: number[], i: number): Kind => (i < counts[0] ? 'p' : i < counts[0] + counts[1] ? 'n' : 'd');

const Coin: React.FC<{ x: number; y: number; r: number; kind: Kind; ghost?: boolean; op?: number; ring?: string; text?: string }> = ({ x, y, r, kind, ghost = false, op = 1, ring, text }) => {
  const F = FACE[kind];
  const R = r * F.r;
  return (
    <div style={{ position: 'absolute', left: x - R, top: y - R, width: 2 * R, height: 2 * R, borderRadius: '50%', boxSizing: 'border-box', opacity: op,
      background: ghost ? `${F.fill}33` : `radial-gradient(circle at 34% 30%, #fff8 0%, #fff0 30%), ${F.fill}`,
      border: ghost ? `4px dashed ${F.rim}` : `${Math.max(3, R / 7)}px solid ${ring ?? F.rim}`,
      boxShadow: ring ? `0 0 0 5px ${ring}66` : ghost ? 'none' : '0 3px 6px rgba(30,40,80,0.22)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: R * 0.9, fontWeight: 900, color: F.rim }}>
      {text ?? F.label}
    </div>
  );
};

// ---------- the bag: coins in rows ----------
const BAGW = 560;
const coinBase = (counts: number[], i: number) => {
  let row = 0;
  let k = i;
  while (k >= counts[row]) { k -= counts[row]; row++; }
  return { x: BAGW / 2 + (k - (counts[row] - 1) / 2) * 70, y: 160 + row * 85 };
};
const C1 = [6, 5, 4];
const C2 = [3, 7, 5];

const Bag: React.FC<{ x: number; y: number; s?: number; counts?: number[]; open?: boolean; start?: number; gone?: Record<number, number>; show?: number[]; ring?: Record<number, string>; dim?: number[]; tag?: string }> = ({
  x, y, s = 1, counts = C1, open = true, start = 0, gone = {}, show, ring = {}, dim = [], tag,
}) => {
  const f = useCurrentFrame();
  const n = counts[0] + counts[1] + counts[2];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: BAGW, height: 430, transformOrigin: '0 0', transform: `scale(${s})`, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 190, top: 10, width: 180, height: 120, borderRadius: 40, background: '#e2cb9c', border: '6px solid #b8956a', boxSizing: 'border-box' }} />
      {!open && <div style={{ position: 'absolute', left: 168, top: 62, width: 224, height: 26, borderRadius: 13, background: '#8a6a43' }} />}
      <div style={{ position: 'absolute', left: 0, top: 80, width: BAGW, height: 350, boxSizing: 'border-box', background: '#e2cb9c', border: '6px solid #b8956a', borderRadius: '200px 200px 150px 150px' }} />
      {open && Array.from({ length: n }, (_, i) => {
        if (show && !show.includes(i)) return null;
        if (gone[i] !== undefined && f >= gone[i]) return null;
        const p = coinBase(counts, i);
        return <Coin key={i} x={p.x} y={p.y} r={30} kind={kindOf(counts, i)} ring={ring[i]} op={dim.includes(i) ? 0.3 : 1} />;
      })}
      {tag && (
        <div style={{ position: 'absolute', left: 330, top: 10, transform: 'rotate(8deg)', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 18, padding: '2px 26px', fontSize: 64, fontWeight: 900, color: VIO }}>{tag}</div>
      )}
    </div>
  );
};
const bagPos = (counts: number[], i: number, x: number, y: number, s: number) => {
  const p = coinBase(counts, i);
  return { x: x + p.x * s, y: y + p.y * s };
};

// ---------- small building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** One equation / phrase on a baseline: pieces fade in on their own frames. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 64, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: Math.max(50, size), fontWeight: 900, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, color: i === parts.length - 1 && lastColor ? lastColor : color }}>{t}</span>
      ))}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; dashed?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: dashed ? 'rgba(138,145,160,0.08)' : '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: dashed ? 'none' : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the money bar ----------
/** Step values: `steps` = [frame, value]; returns the target value and the animated fill. */
const track = (f: number, steps: [number, number][]) => {
  let prev = 0;
  let cur = 0;
  let from = -INF;
  for (const [t, v] of steps) {
    if (f >= t) { prev = cur; cur = v; from = t; }
  }
  return { shown: cur, anim: prev + (cur - prev) * ease(f, from, 12) };
};
const BX0 = 100;
const BARW = 1500;
const MoneyBar: React.FC<{ y: number; max: number; mark: number; steps: [number, number][]; color?: (v: number) => string; start?: number; markStart?: number; shadeStart?: number; label?: boolean; hideZero?: boolean }> = ({
  y, max, mark, steps, color = () => VIO, start = 0, markStart = 0, shadeStart = INF, label = true, hideZero = false,
}) => {
  const f = useCurrentFrame();
  const { shown, anim } = track(f, steps);
  const px = (v: number) => BX0 + (BARW * v) / max;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: BX0, top: y, width: BARW, height: 56, borderRadius: 28, background: '#e8ebf3' }} />
      {f >= shadeStart && <div style={{ position: 'absolute', left: px(mark), top: y, width: (px(max) - px(mark)) * ease(f, shadeStart, 14), height: 56, borderRadius: '0 28px 28px 0', background: C.primarySoft }} />}
      <div style={{ position: 'absolute', left: BX0, top: y, width: Math.max(0, px(anim) - BX0), height: 56, borderRadius: 28, background: color(shown), opacity: anim > 0.01 ? 1 : 0 }} />
      <div style={{ position: 'absolute', left: px(mark) - 4, top: y - 20, width: 8, height: 96, borderRadius: 4, background: C.ink, opacity: ease(f, markStart, 8) }} />
      <div style={{ position: 'absolute', left: px(mark), top: y + 76, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, markStart, 8) }}>{mark}¢</div>
      {label && !(hideZero && shown === 0) && f >= steps[0][0] && (
        <div style={{ position: 'absolute', left: px(anim), top: y - 108, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: color(shown) === VIO ? C.ink : color(shown), whiteSpace: 'nowrap' }}>{shown}¢</div>
      )}
    </div>
  );
};

// ---------- tray ----------
const TX = (k: number) => 120 + k * 92;
const TY = 560;
const Tray: React.FC<{ start?: number }> = ({ start = 0 }) => <Panel x={60} y={470} w={1150} h={170} start={start} color={MET} dashed />;

/** A coin that slides from `from` to the tray slot; before `t0` it is hidden (the bag still shows it). */
const Move: React.FC<{ kind: Kind; from: { x: number; y: number }; to: { x: number; y: number }; t0: number; back?: number; ghost?: boolean; tone?: string; r?: number }> = ({ kind, from, to, t0, back = INF, ghost, tone, r = 36 }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= back + 16) return null;
  const a = ease(f, t0, 16) - ease(f, back, 16);
  const arc = Math.sin(Math.PI * Math.min(1, Math.max(ease(f, t0, 16), ease(f, back, 16)))) * 70 * (f < back ? 1 : 1);
  return <Coin kind={kind} r={r} x={from.x + (to.x - from.x) * a} y={from.y + (to.y - from.y) * a - arc} ghost={ghost} ring={tone} />;
};

// ---------- question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; start?: number; v?: boolean; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz = 50, start = 0, v = false, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {v ? <>A bag has {mk(m1, '3 pennies, 7 nickels and 5 dimes')}. Without looking, what is the {mk(m2, 'fewest')} coins you must take to {mk(m3, 'be sure')} you have {mk(m4, 'at least 50 cents')}?</>
        : <>A bag has {mk(m1, '6 pennies, 5 nickels and 4 dimes')}. Without looking, what is the {mk(m2, 'fewest')} coins Ada must take to {mk(m3, 'be sure')} she has {mk(m4, 'at least 25 cents')}?</>}
    </div>
  );
};
const CHOICES = ['3', '9', '10', '11', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: Math.max(48, size), fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = at(scene, 0, 0.62);
  const pulse = 1 + 0.07 * Math.sin(Math.max(0, f - t) / 4) * ease(f, t, 6);
  return (
    <>
      <Bag x={200} y={190} s={1.2} open={false} tag="Ada" />
      <div style={{ position: 'absolute', left: 1180, top: 330, opacity: ease(f, t, 8), transform: `scale(${pulse})`, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 120, fontWeight: 900, boxShadow: '0 8px 24px rgba(123,97,255,0.35)' }}>25¢?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const bx = 330 + (50 - 330) * k;
  const by = 240 + (330 - 240) * k;
  const bs = 1.1 + (0.62 - 1.1) * k;
  const pulses = [0, 1, 2, 3, 4].map((i) => at(scene, 4, 0.12 + i * 0.17));
  return (
    <>
      <Bag x={bx} y={by} s={bs} open={f >= at(scene, 1, 0.1)} />
      <QCard x={420} y={140} w={1450} start={8} m1={at(scene, 1, 0.55)} m2={at(scene, 2, 0.3)} m3={at(scene, 2, 0.55)} m4={at(scene, 3, 0.2)} />
      <Chip x={450} y={480} start={at(scene, 2, 0.55)} end={at(scene, 3, 0)} color={VIO} soft size={52}>to be sure</Chip>
      <Chip x={450} y={480} start={at(scene, 3, 0.2)} color={GRN} soft size={52}>at least 25¢</Chip>
      <ChoiceRow x={430} y={620} size={56} start={at(scene, 4, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kinds: Kind[] = ['p', 'n', 'd'];
  const names = ['penny', 'nickel', 'dime'];
  return (
    <>
      {kinds.map((k, i) => {
        const s = at(scene, 0, 0.12 + i * 0.3);
        return (
          <div key={k} style={{ position: 'absolute', left: 150 + i * 560, top: 150, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, s, 10) }}>
            <Coin kind={k} r={50} x={50} y={50} />
            <div style={{ width: 110 }} />
            <div style={{ fontSize: 56, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{names[i]} = {FACE[k].v}¢</div>
          </div>
        );
      })}
      <MoneyBar y={420} max={40} mark={25} steps={[[INF, 0]]} start={at(scene, 1, 0)} markStart={at(scene, 1, 0.15)} shadeStart={at(scene, 1, 0.4)} label={false} />
      <Label x={BX0 + (BARW * 32.5) / 40} y={345} start={at(scene, 1, 0.5)} size={52} color={GRN} weight={900}>25 or more</Label>
      <Chip x={BX0} y={640} start={at(scene, 2, 0.4)} color={VIO} soft size={56}>even the unluckiest grab</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1260} sz={48} />
    <ChoiceRow x={70} y={570} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the unluckiest grab ----------
const BGX = 1330, BGY = 380, BGS = 0.62;
const barColor = (v: number) => (v >= 25 ? RED : VIO);
const Worst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const gone: Record<number, number> = {};
  const moves: React.ReactNode[] = [];
  const slotOf = (k: number) => ({ x: TX(k), y: TY });
  const take = (idx: number, slot: number, t0: number, back = INF) => {
    gone[idx] = t0;
    moves.push(<Move key={idx} kind={kindOf(C1, idx)} from={bagPos(C1, idx, BGX, BGY, BGS)} to={slotOf(slot)} t0={t0} back={back} />);
  };
  for (let k = 0; k < 6; k++) take(k, k, L(1, 0.3 + k * 0.07));
  for (let j = 0; j < 3; j++) take(6 + j, 6 + j, L(2, 0.3 + j * 0.23));
  // the fourth nickel: a ghost that crosses the line, turns red and goes back
  const ghostT = L(3, 0.15), ghostBack = L(3, 0.72);
  moves.push(<Move key="g" kind="n" from={bagPos(C1, 9, BGX, BGY, BGS)} to={slotOf(9)} t0={ghostT} back={ghostBack} ghost tone={RED} />);
  const steps: [number, number][] = [[L(0, 0.5), 0], [L(1, 0.9), 6], [L(2, 0.38), 11], [L(2, 0.6), 16], [L(2, 0.85), 21], [L(3, 0.4), 26], [L(3, 0.78), 21]];
  return (
    <>
      <MoneyBar y={240} max={30} mark={25} steps={steps} color={barColor} start={L(0, 0.05)} markStart={L(0, 0.3)} hideZero />
      <Chip x={60} y={345} start={L(0, 0.55)} color={GRN} soft size={52}>stay under 25¢</Chip>
      <Tray start={4} />
      <Bag x={BGX} y={BGY} s={BGS} gone={gone} start={0} />
      {moves}
      {f >= ghostT && f < ghostBack + 8 && <Label x={TX(9)} y={TY - 160} start={L(3, 0.4)} end={ghostBack} size={52} color={RED} weight={900}>too much!</Label>}
      <Chip x={60} y={680} start={L(4, 0.35)} color={OK} size={60}>9 coins · 21¢</Chip>
    </>
  );
};

// ---------- solution 1: plus one ----------
const Plus1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const gone: Record<number, number> = {};
  for (let i = 0; i < 9; i++) gone[i] = 0;
  const t1 = L(0, 0.22), back = L(2, 0.0), again = L(2, 0.5);
  gone[9] = t1;
  // the 10th coin: in at L1, back out at L3, in again at L3's second half
  const slot9 = { x: TX(9), y: TY };
  const from = bagPos(C1, 9, BGX, BGY, BGS);
  const steps: [number, number][] = [[0, 21], [L(0, 0.55), 26], [back, 21], [again + 8, 26]];
  const f = useCurrentFrame();
  const kinds = ['p', 'p', 'p', 'p', 'p', 'p', 'n', 'n', 'n'] as Kind[];
  const first = f < back ? <Move key="a" kind="n" from={from} to={slot9} t0={t1} back={back} /> : <Move key="b" kind="n" from={from} to={slot9} t0={again} />;
  const big = L(3, 0.3);
  return (
    <>
      <MoneyBar y={240} max={30} mark={25} steps={steps} color={(v) => (v >= 25 ? OK : VIO)} markStart={0} />
      <Tray />
      {kinds.map((k, i) => <Coin key={i} kind={k} r={36} x={TX(i)} y={TY} />)}
      <Bag x={BGX} y={BGY} s={BGS} gone={gone} />
      {first}
      {f >= back && f < again && <Coin kind="n" r={36} x={TX(9)} y={TY} ghost />}
      <Chip x={60} y={345} start={L(1, 0.2)} end={back} color={VIO} soft size={52}>the cheapest grab of this size</Chip>
      <Chip x={60} y={345} start={back + 6} end={again} color={RED} size={56}>9 can fail</Chip>
      {/* coin counter: "?" until the answer */}
      <Panel x={1300} y={690} w={520} h={150} start={L(0, 0.3)} color={VIO}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 8, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET }}>coins to take</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', fontSize: 72, lineHeight: 1, fontWeight: 900, color: f >= big ? OK : VIO, transform: `scale(${f >= big ? Math.min(1.12, pop(f, big)) : 1})` }}>{f >= big ? '10' : '?'}</div>
      </Panel>
      <ChoiceRow x={60} y={720} size={52} greenAt={L(4, 0.15)} pulses={[undefined as unknown as number, undefined as unknown as number, L(4, 0.05)]} start={L(3, 0.8)} />
      <Confetti x={1050} y={380} start={L(3, 0.85)} seed={4} />
      <Chime start={L(3, 0.85)} />
    </>
  );
};

// ---------- solution 2: look inside the bag ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dimes = [11, 12, 13, 14];
  const stay1 = [...dimes, 6]; // five coins left behind: 4 dimes + 1 nickel
  const stay2 = [...dimes, 6, 7]; // six coins: 4 dimes + 2 nickels
  const ring: Record<number, string> = {};
  let dim: number[] = [];
  if (f >= L(2, 0.25) && f < L(4, 0)) { stay1.forEach((i) => (ring[i] = VIO)); dim = Array.from({ length: 15 }, (_, i) => i).filter((i) => !stay1.includes(i)); }
  if (f >= L(4, 0.25)) { stay2.forEach((i) => (ring[i] = VIO)); dim = Array.from({ length: 15 }, (_, i) => i).filter((i) => !stay2.includes(i)); }
  const RX = 700;
  return (
    <>
      <div style={{ position: 'absolute', left: 40, top: 170, width: 600, height: 460, borderRadius: 40, border: `6px solid ${GRN}`, opacity: ease(f, L(0, 0.2), 10) * (1 - ease(f, L(1, 0.5), 10)) }} />
      <Bag x={60} y={190} s={1.0} counts={C1} ring={ring} dim={dim} start={0} />
      <Eq x={RX} y={200} parts={[['6', L(1, 0.35)], [' + 25', L(1, 0.55)], [' + 40', L(1, 0.75)], [' = 71¢', L(1, 0.9)]]} size={64} />
      <Eq x={RX} y={310} parts={[['4 dimes + 1 nickel', L(2, 0.5)], [' = 45¢', L(2, 0.85)]]} size={56} end={L(4, 0)} />
      <Eq x={RX} y={420} parts={[['71 − 45 = 26', L(3, 0.45)]]} size={64} lastColor={OK} end={L(4, 0)} />
      <Eq x={RX} y={310} parts={[['4 dimes + 2 nickels', L(4, 0.45)], [' = 50¢', L(4, 0.8)]]} size={56} />
      <Eq x={RX} y={420} parts={[['71 − 50 = 21', L(5, 0.25)]]} size={64} lastColor={RED} />
      <Chip x={RX} y={540} start={L(5, 0.55)} color={VIO} size={56}>9 can fail, 10 can't</Chip>
      <Panel x={RX - 20} y={660} w={1160} h={140} start={L(6, 0.25)} color={GRN}>
        <div style={{ padding: '28px 36px', fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>best when few coins stay in the bag</div>
      </Panel>
    </>
  );
};

// ---------- traps ----------
const MiniRow: React.FC<{ x: number; y: number; kinds: Kind[]; start: number }> = ({ x, y, kinds, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {kinds.map((k, i) => (f < start + i * 3 ? null : <Coin key={i} kind={k} r={17} x={x + i * 36} y={y} op={ease(f, start + i * 3, 4)} text="" />))}
    </>
  );
};
const rep = (k: Kind, n: number) => Array.from({ length: n }, () => k);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cw = 890, ch = 345;
  const P = [[60, 118], [970, 118], [60, 478], [970, 478]];
  const starts = [0, L(1, 0), L(2, 0), L(4, 0)];
  const dimOf = (i: number) => (f >= starts[i + 1] - 4 && i < 3 ? 0.38 : 1);
  const hdr = (i: number, v: string) => <Chip x={P[i][0] + 24} y={P[i][1] + 18} start={starts[i]} color={RED} soft size={56}>{'ABDE'[i]}  {v}</Chip>;
  const [ax, ay] = P[0], [bx, by] = P[1], [dx, dy] = P[2], [ex, ey] = P[3];
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Panel key={i} x={P[i][0]} y={P[i][1]} w={cw} h={ch} start={starts[i]} dim={dimOf(i)} />)}
      {/* A: 3 */}
      {hdr(0, '3')}
      <Strike x={ax + 24} y={ay + 64} w={150} start={L(0, 0.55)} />
      <Label x={ax + 270} y={ay + 22} center={false} w={600} start={L(0, 0.1)} size={48}>the lucky grab</Label>
      <MiniRow x={ax + 60} y={ay + 170} kinds={rep('d', 3)} start={L(0, 0.25)} />
      <Label x={ax + 230} y={ay + 140} center={false} start={L(0, 0.42)} size={56} color={OK} weight={900}>30¢</Label>
      <MiniRow x={ax + 60} y={ay + 255} kinds={rep('p', 3)} start={L(0, 0.68)} />
      <Label x={ax + 230} y={ay + 225} center={false} start={L(0, 0.8)} size={56} color={RED} weight={900}>3¢</Label>
      {/* B: 9 */}
      {hdr(1, '9')}
      <Strike x={bx + 24} y={by + 64} w={150} start={L(1, 0.55)} />
      <Label x={bx + 270} y={by + 22} center={false} w={600} start={L(1, 0.12)} size={48}>stops at the biggest grab that can fail</Label>
      <MiniRow x={bx + 40} y={by + 215} kinds={[...rep('p', 6), ...rep('n', 3)]} start={L(1, 0.3)} />
      <Label x={bx + 400} y={by + 250} center={false} start={L(1, 0.7)} size={52} color={MET} weight={900}>needs +1 coin</Label>
      {/* D: 11 */}
      {hdr(2, '11')}
      <Strike x={dx + 24} y={dy + 64} w={190} start={L(3, 0.0)} />
      <Label x={dx + 270} y={dy + 22} center={false} w={600} start={L(2, 0.15)} size={48}>ignores the pennies' value</Label>
      <MiniRow x={dx + 40} y={dy + 165} kinds={rep('p', 6)} start={L(2, 0.45)} />
      <MiniRow x={dx + 40} y={dy + 215} kinds={rep('n', 5)} start={L(2, 0.7)} />
      <Eq x={dx + 40} y={dy + 250} parts={[['6¢ + 4 nickels = 26¢', L(3, 0.3)]]} size={50} />
      {/* E: 15 */}
      {hdr(3, '15')}
      <Strike x={ex + 24} y={ey + 64} w={150} start={L(4, 0.55)} />
      <Bag x={ex + 24} y={ey + 130} s={0.38} start={L(4, 0.1)} />
      <Chip x={ex + 270} y={ey + 105} start={L(4, 0.3)} color={OK} soft size={48}>sure ✓</Chip>
      <Chip x={ex + 270} y={ey + 215} start={L(4, 0.55)} color={RED} soft size={48}>fewest ✗</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Bag x={70} y={230} s={0.72} counts={C2} start={4} />
    <QCard x={560} y={150} w={1310} v start={10} m1={at(scene, 0, 0.5)} m2={at(scene, 1, 0.2)} m3={at(scene, 1, 0.3)} m4={at(scene, 1, 0.75)} />
    <Chip x={560} y={520} start={at(scene, 1, 0.75)} color={GRN} soft size={56}>at least 50¢</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={230} w={1260} sz={48} v />
    <Bag x={90} y={540} s={0.45} counts={C2} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const VX = 1330, VY = 380, VS = 0.62;
  const gone: Record<number, number> = {};
  const moves: React.ReactNode[] = [];
  const take = (idx: number, slot: number, t0: number) => {
    gone[idx] = t0;
    moves.push(<Move key={idx} kind={kindOf(C2, idx)} from={bagPos(C2, idx, VX, VY, VS)} to={{ x: TX(slot), y: TY }} t0={t0} />);
  };
  for (let k = 0; k < 3; k++) take(k, k, L(0, 0.2 + k * 0.07));
  for (let j = 0; j < 7; j++) take(3 + j, 3 + j, L(0, 0.45 + j * 0.06));
  take(10, 10, L(1, 0.4));
  const gT = L(2, 0.2), gBack = L(2, 0.75);
  moves.push(<Move key="g" kind="d" from={bagPos(C2, 11, VX, VY, VS)} to={{ x: TX(11), y: TY }} t0={gT} back={gBack} ghost tone={RED} />);
  const steps: [number, number][] = [[L(0, 0.15), 0], [L(0, 0.35), 3], [L(1, 0.05), 38], [L(1, 0.62), 48], [L(2, 0.45), 58], [L(2, 0.82), 48]];
  const big = L(4, 0.2);
  return (
    <>
      <MoneyBar y={240} max={60} mark={50} steps={steps} color={(v) => (v >= 50 ? RED : VIO)} markStart={0} hideZero />
      <Tray />
      <Bag x={VX} y={VY} s={VS} counts={C2} gone={gone} />
      {moves}
      <Eq x={BX0 + 380} y={345} parts={[['3¢ + 35¢', L(0, 0.85)]]} size={52} color={MET} end={L(1, 0.5)} />
      {f >= gT && f < gBack + 8 && <Label x={TX(11)} y={TY - 160} start={L(2, 0.5)} end={gBack} size={52} color={RED} weight={900}>too much!</Label>}
      <Eq x={60} y={680} parts={[['3 + 7 + 1', L(3, 0.1)], [' = 11', L(3, 0.35)], [' coins can fail', L(3, 0.55)]]} size={64} />
      {f >= L(3, 0.6) && f < big && <Coin kind="d" r={36} x={TX(11)} y={TY} ghost text="?" />}
      <Panel x={1300} y={690} w={520} h={150} start={big} color={OK}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, lineHeight: 1, fontWeight: 900, color: OK }}>12 ✓</div>
      </Panel>
      <Confetti x={1050} y={380} start={L(4, 0.85)} seed={8} />
      <Chime start={L(4, 0.85)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const order: Kind[] = ['p', 'n', 'd'];
  return (
    <>
      <Panel x={160} y={150} w={1600} h={140} start={0} end={L(2, 0)} color={GRN}>
        <div style={{ padding: '28px 44px', fontSize: 56, fontWeight: 900, lineHeight: 1.25 }}>
          <span style={{ opacity: ease(f, L(0, 0.15), 8) }}>Biggest grab that can still fail, </span>
          <span style={{ opacity: ease(f, L(0, 0.6), 8), color: GRN }}>then add 1</span>
        </div>
      </Panel>
      <Panel x={160} y={330} w={1600} h={290} start={L(1, 0.1)} end={L(2, 0)} color={VIO}>
        <div style={{ padding: '24px 44px', fontSize: 52, fontWeight: 900, color: VIO }}>take the cheapest coins first</div>
        {order.map((k, i) => (
          <div key={k} style={{ position: 'absolute', left: 190 + i * 450, top: 130, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, L(1, 0.35 + i * 0.15), 8) }}>
            <Coin kind={k} r={44} x={50} y={50} />
            <div style={{ width: 100 }} />
            <div style={{ fontSize: 56, fontWeight: 900 }}>{FACE[k].v}¢{i < 2 ? '  →' : ''}</div>
          </div>
        ))}
      </Panel>
      <SignOff start={L(2, 0.1)} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-worst': Worst,
  'sol1-plus1': Plus1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a hand reaching into the bag, a few coins spilling out, a 25¢ tag. No count, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Worst', <span key="m" style={{ color: RED }}>Luck?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Bag x={20} y={90} s={0.95} open show={[]} start={-20} />
      <Coin kind="n" r={42} x={90} y={500} />
      <Coin kind="d" r={42} x={190} y={535} />
      <Coin kind="p" r={42} x={450} y={525} />
      <Coin kind="d" r={42} x={560} y={470} />
      <div style={{ position: 'absolute', left: 430, top: 60, transform: 'rotate(8deg)', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 20, padding: '0 26px', fontSize: 84, fontWeight: 900, color: VIO }}>25¢</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
