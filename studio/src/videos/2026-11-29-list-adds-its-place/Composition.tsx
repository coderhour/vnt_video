import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-list-adds-its-place';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // block teal
const OK = C.green; // correct answer
const VIO = C.violet; // extras
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3'; // places, grey
const NEU = '#e8eaf1';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json, from the WAV's voiced segments). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, start, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = start ?? parts[0][1];
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(52, size * 0.82), fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: center && !w ? 'translateX(-50%)' : undefined, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; dimAt?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * (1 - (1 - dim) * ease(f, dimAt, 10));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }} />;
};

/** A group that fades in at `from` and out at `to`. */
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** A curved arc hanging below the tiles from x1 to x2 (drawn in from `start`, faded out at `end`). */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number; color: string; dur?: number }> = ({ x1, x2, y, h, start, end = INF, color, dur = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 8, 8)}>
        <path d={`M ${x1} ${y} C ${x1} ${y + h * 1.33}, ${x2} ${y + h * 1.33}, ${x2} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <circle cx={x1} cy={y} r={11} fill={color} opacity={ease(f, start, 6)} />
        <circle cx={x2} cy={y} r={11} fill={color} opacity={ease(f, start + dur - 6, 6)} />
      </g>
    </Svg>
  );
};

/** Square bracket under a run of tiles. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <Svg>
      <path d={`M ${x1} ${y - 16} V ${y} H ${x2} V ${y - 16}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={1 - ease(f, end - 8, 8)} />
    </Svg>
  );
};

// ---------- list tiles ----------
type TileSpec = {
  place?: string | number; // grey label above
  v?: string | number; // value inside
  show?: number; // frame the tile (empty slot) appears
  val?: number; // frame the value appears (default = show)
  ghost?: boolean; // faded "?" tile
  tone?: 'norm' | 'red' | 'green' | 'amber';
  hot?: number[]; // pulse frames
  strike?: number;
  tag?: [string, number]; // teal tag under the tile
  noLabel?: boolean;
};
type Slot = TileSpec | { dots: true; show?: number };
const TONE = { norm: '#cfd4e2', red: RED, green: OK, amber: AMB };

const Tile: React.FC<{ x: number; y: number; w: number; h: number; fs: number; t: TileSpec }> = ({ x, y, w, h, fs, t }) => {
  const f = useCurrentFrame();
  const show = t.show ?? 0;
  if (f < show) return null;
  const va = t.val ?? show;
  const hasV = t.v !== undefined && f >= va;
  const hot = (t.hot ?? []).reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 24)))), 0);
  const tone = TONE[t.tone ?? 'norm'];
  const hotBorder = hot > 0.1 ? AMB : tone;
  const vs = hasV ? pop(f, va) : 1;
  const ghostO = t.ghost ? 0.5 : 1;
  const labelO = t.noLabel ? 0 : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, show, 8) * ghostO }}>
      <div style={{ height: 56, lineHeight: '56px', textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: labelO }}>{t.place}</div>
      <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: Math.min(22, w / 5), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
        background: hasV ? NEU : '#fff', color: t.ghost ? MET : C.ink, border: `6px ${hasV ? 'solid' : 'dashed'} ${hotBorder}`, transform: `scale(${(1 + 0.12 * hot) * Math.min(1.12, vs)})` }}>
        {hasV ? t.v : ''}
      </div>
      {t.strike !== undefined && f >= t.strike && (
        <div style={{ position: 'absolute', left: -6, top: 56 + h / 2 - 5, width: (w + 12) * ease(f, t.strike, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-12deg)' }} />
      )}
      {t.tag && f >= t.tag[1] && (
        <div style={{ position: 'absolute', left: 0, top: 56 + h + 6, width: w, height: 56, lineHeight: '56px', textAlign: 'center', borderRadius: 16, background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, t.tag[1])})` }}>{t.tag[0]}</div>
      )}
    </div>
  );
};

const Strip: React.FC<{ x: number; y: number; slots: Slot[]; w?: number; h?: number; gap?: number; fs?: number; dw?: number; end?: number }> = ({
  x, y, slots, w = 110, h = 110, gap = 12, fs = 64, dw = 70, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let cx = x;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {slots.map((s, i) => {
        const px = cx;
        cx += ('dots' in s ? dw : w) + gap;
        if ('dots' in s) {
          const sh = s.show ?? 0;
          return <div key={i} style={{ position: 'absolute', left: px, top: y + 56, width: dw, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: MET, opacity: ease(f, sh, 8) }}>…</div>;
        }
        return <Tile key={i} x={px} y={y} w={w} h={h} fs={fs} t={s} />;
      })}
    </div>
  );
};

/** Purple "extra" chip (value minus place) under a tile. */
const Extra: React.FC<{ x: number; y: number; w: number; v: string | number; start: number; end?: number; hot?: number }> = ({ x, y, w, v, start, end = INF, hot }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pulse = hot === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hot) / 22)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 56, lineHeight: '56px', textAlign: 'center', borderRadius: 999, background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start) * (1 + 0.15 * pulse)})` }}>{v}</div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A list {mk(m1, 'starts 1, 2')}. {mk(m2, 'Each later number is the number just before it, minus the number two places before it, plus its own place in the list')}. So the 3rd number is {'2 − 1 + 3 = 4'.replace(/ /g, '\u00a0')} and the 4th is {'4 − 2 + 4 = 6'.replace(/ /g, '\u00a0')}. What is {mk(m3, 'the sum of the first 100 numbers')} in the list?
    </div>
  );
};
const CHOICES = ['5047', '5050', '5149', '5150', '5252'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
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
  const pill = wd(scene, 0, 'add');
  const slots: Slot[] = [
    { place: 1, v: 1, show: 0 },
    { place: 2, v: 2, show: 5 },
    { place: 3, v: '?', ghost: true, show: 10 },
    { place: 4, v: '?', ghost: true, show: 15 },
    { place: 5, v: '?', ghost: true, show: 24 },
    { place: 6, v: '?', ghost: true, show: 28 },
    { place: 7, v: '?', ghost: true, show: 32 },
    { dots: true, show: 38 },
    { place: 100, v: '?', ghost: true, show: 44 },
  ];
  return (
    <>
      <Strip x={259} y={290} slots={slots} w={150} h={150} gap={14} fs={84} dw={90} />
      <div style={{ position: 'absolute', left: 960, top: 560, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, pill, 12)})`, opacity: ease(f, pill, 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 56px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>Sum = ?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => wd(scene, 4, 'five', k));
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const slots: Slot[] = [
    { place: 1, v: 1, show: 0, hot: [w(1, 'one'), w(3, 'one')] },
    { place: 2, v: 2, show: 0, hot: [w(1, 'two'), w(3, 'two'), w(3, 'two', 1)] },
    { place: 3, v: 4, show: 0, val: w(3, 'four'), hot: [w(3, 'three'), w(3, 'four', 1)] },
    { place: 4, v: 6, show: 0, val: w(3, 'six'), hot: [w(3, 'four', 2)] },
    { dots: true },
    { place: 100, v: '?', ghost: true, show: 0 },
  ];
  return (
    <>
      <Strip x={60} y={120} slots={slots} />
      {/* L3: the rule */}
      <Win from={at(scene, 2)} to={INF}>
        <Label x={860} y={132} center={false} size={56} start={wd(scene, 2, 'each') + 4}>
          new = last − one before + <span style={{ color: VIO }}>place</span>
        </Label>
      </Win>
      {/* L4: the two worked examples */}
      <EqSplit x={860} y={206} size={56} parts={[[T`2`, w(3, 'two')], [T`{}- 1`, w(3, 'one')], [T`{}+ 3`, w(3, 'three')], [T`= 4`, w(3, 'four')]]} />
      <EqSplit x={1340} y={206} size={56} parts={[[T`4`, w(3, 'four', 1)], [T`{}- 2`, w(3, 'two', 1)], [T`{}+ 4`, w(3, 'four', 2)], [T`= 6`, w(3, 'six')]]} />
      <QCard y={310} w={1800} sz={48} m1={w(1, 'starts')} m2={w(2, 'each')} m3={w(4, 'sum')} />
      <ChoiceRow x={60} y={700} size={52} start={8} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a4 = wd(scene, 0, 'two');
  const X = 1130, Y = 610;
  const cx = (i: number) => X + i * 122 + 55;
  const hun = wd(scene, 0, 'hundred');
  return (
    <>
      <QCard w={1800} sz={48} y={120} />
      <ChoiceRow x={60} y={520} size={48} />
      <Chip x={60} y={640} start={wd(scene, 0, 'total')} color={VIO} soft size={50}>Add all <span style={{ color: C.ink }}>{f >= hun ? '100' : ''}</span> numbers</Chip>
      <Chip x={60} y={750} start={wd(scene, 0, 'each')} color={GRN} soft size={50}>each new one needs the 2 before it</Chip>
      <Strip x={X} y={Y} slots={[{ place: 1, v: 1 }, { place: 2, v: 2 }, { place: 3, v: 4 }, { place: 4, v: 6 }]} />
      <Arc x1={cx(1)} x2={cx(3)} y={Y + 56 + 110} h={50} start={a4} color={VIO} />
      <Arc x1={cx(2)} x2={cx(3)} y={Y + 56 + 110} h={34} start={a4 + 8} color={GRN} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} sz={48} y={140} />
    <ChoiceRow x={60} y={620} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: write out more of the list ----------
const A = [1, 2, 4, 6, 7, 7, 7, 8, 10, 12, 13, 13];
const X0 = 228; // 12-tile strip
const tcx = (i: number) => X0 + (i - 1) * 122 + 55; // centre of the tile at place i

const SolList: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const vals: Record<number, number> = { 5: w(1, 'seven'), 6: w(1, 'seven', 2), 7: w(2, 'seven', 3), 8: w(2, 'eight'), 9: w(2, 'ten'), 10: w(2, 'twelve'), 11: w(2, 'thirteen'), 12: w(2, 'thirteen', 1) };
  const slots: Slot[] = A.map((v, k) => {
    const place = k + 1;
    if (place <= 4) return { place, v, show: 0 };
    return { place, v, show: w(0, 'write') + (place - 5) * 3, val: vals[place], tag: place >= 7 ? [`+6`, L5 + 24 + (place - 7) * 3] as [string, number] : undefined };
  });
  const arcs: [number, number, string][] = [[1, 7, '1 → 7'], [2, 8, '2 → 8'], [3, 9, '4 → 10']];
  const colors = [GRN, VIO, AMB];
  const heights = [100, 170, 240];
  const arcStart = [w(3, 'one'), w(3, 'two'), w(3, 'four')];
  const labStart = [w(3, 'seven'), w(3, 'eight'), w(3, 'ten')];
  const BY = 300;
  return (
    <>
      <Strip x={X0} y={130} slots={slots} />
      {/* L2 */}
      <EqSplit x={160} y={380} end={L3} parts={[[T`6`, w(1, 'six')], [T`{}- 4`, w(1, 'four')], [T`{}+ 5`, w(1, 'five')], [T`= 7`, w(1, 'seven')]]} />
      <EqSplit x={1000} y={380} end={L3} parts={[[T`7`, w(1, 'seven', 1)], [T`{}- 6`, w(1, 'six', 1)], [T`{}+ 6`, w(1, 'six', 2)], [T`= 7`, w(1, 'seven', 2)]]} />
      {/* L3 */}
      <EqSplit x={160} y={380} end={L4} parts={[[T`7`, w(2, 'seven')], [T`{}- 7`, w(2, 'seven', 1)], [T`{}+ 7`, w(2, 'seven', 2)], [T`= 7`, w(2, 'seven', 3)]]} />
      {/* L4: six places apart */}
      {arcs.map(([a, , lab], k) => (
        <div key={k}>
          <Arc x1={tcx(a)} x2={tcx(a + 6)} y={BY} h={heights[k]} start={arcStart[k]} end={L5 + 22} color={colors[k]} />
          <Label x={(tcx(a) + tcx(a + 6)) / 2} y={BY + heights[k] - 30} start={labStart[k]} end={L5 + 22} size={48} weight={900} color={colors[k]}>
            <span style={{ background: '#fff', borderRadius: 999, padding: '0 14px', border: `4px solid ${colors[k]}` }}>{lab}</span>
          </Label>
        </div>
      ))}
      <Label x={960} y={720} start={w(3, 'six')} end={L5 + 20} color={VIO} size={52}>every pair is 6 places apart</Label>
      {[4, 5, 6].map((a, k) => (
        <Arc key={a} x1={tcx(a)} x2={tcx(a + 6)} y={BY} h={heights[k]} start={L5 + 2 + k * 3} end={L5 + 22} color={colors[k]} dur={10} />
      ))}
      {/* L5 */}
      <Chip x={960} y={650} center start={w(4, 'solution')} color={VIO} soft size={52}>why? → Solution 2</Chip>
    </>
  );
};

// ---------- solution 1: blocks of six ----------
const BX = 100, BW = 80, BG = 8; // compact strip
const bx = (i: number) => BX + (i - 1) * (BW + BG);
const BAR_X = 96;
const Bar: React.FC<{ y: number; start: number; end?: number; blockAt: number[]; leftAt: number }> = ({ y, start, end = INF, blockAt, leftAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      {Array.from({ length: 100 }, (_, k) => {
        const blk = Math.floor(k / 6);
        const left = k >= 96;
        const x = BAR_X + (left ? 16 * 104 + 8 + (k - 96) * 16 : blk * 104 + (k % 6) * 16);
        const s = left ? leftAt : blockAt[blk];
        return <div key={k} style={{ position: 'absolute', left: x, top: y, width: 14, height: 56, borderRadius: 4, background: left ? MET : GRN, opacity: ease(f, s, 6) * (left ? 0.8 : 1), transform: `scaleY(${pop(f, s)})`, transformOrigin: '50% 100%' }} />;
      })}
    </div>
  );
};

const SolBlocks: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const slots: Slot[] = A.map((v, k) => {
    const place = k + 1;
    const termAt = [w(0, 'one'), w(0, 'two'), w(0, 'four'), w(0, 'six', 1), w(0, 'seven'), w(0, 'seven', 1)][k];
    return { place, v, show: 0, hot: termAt === undefined ? undefined : [termAt], tag: place >= 7 ? ['+6', w(1, 'six') + (place - 7) * 3] as [string, number] : undefined };
  });
  // blocks
  const bars = Array.from({ length: 16 }, (_, k) => w(2, 'sixteen') + 4 + k * 4);
  // L7 tiles
  const lt = [97, 98, 100, 102];
  const lvals = [w(6, 'ninety-seven'), w(6, 'ninety-eight'), w(6, 'one', 1), w(6, 'one', 2)];
  const lexpr = [w(6, 'one'), w(6, 'two'), w(6, 'four'), w(6, 'six')];
  const LX = 470, LW = 230, LG = 40;
  const end10 = lineEnd(scene, 9);
  const leftover = [0, 1, 2, 3];
  return (
    <>
      <Strip x={BX} y={120} slots={slots} w={BW} h={80} gap={BG} fs={52} />
      <Brace x1={bx(1) + 2} x2={bx(6) + BW - 2} y={336} start={w(0, 'of')} />
      <Brace x1={bx(7) + 2} x2={bx(12) + BW - 2} y={336} start={w(1, 'next') + 6} />
      {/* L1: block sum */}
      <EqSplit x={100} y={410} end={L(2)} size={66} parts={[[T`1`, w(0, 'one')], [T`{}+ 2`, w(0, 'two')], [T`{}+ 4`, w(0, 'four')], [T`{}+ 6`, w(0, 'six', 1)], [T`{}+ 7`, w(0, 'seven')], [T`{}+ 7`, w(0, 'seven', 1)], [T`= 27`, w(0, 'twenty-seven')]]} />
      {/* L2: each block is 36 more */}
      <Chip x={1180} y={190} start={w(1, 'six') - 2} end={L(2)} color={GRN} soft size={50}>6 more each</Chip>
      <Chip x={1180} y={270} start={w(1, 'thirty-six')} end={L(2)} color={VIO} size={50}>6 × 6 = +36 per block</Chip>
      <EqSplit x={100} y={560} end={L(2)} size={66} parts={[
        [T`27`, w(1, 'twenty-seven')],
        [<span key="a" style={{ color: VIO }}>+36 →</span>, w(1, 'sixty-three') - 10],
        [T`63`, w(1, 'sixty-three')],
        [<span key="b" style={{ color: VIO }}>+36 →</span>, w(1, 'ninety-nine') - 10],
        [T`99`, w(1, 'ninety-nine')],
        [T`\cdots`, w(1, 'ninety-nine') + 22],
      ]} />
      {/* L3-L6: the bar of 100 */}
      <Bar y={400} start={L(2)} end={L(4)} blockAt={bars} leftAt={w(2, 'four')} />
      <EqSplit x={100} y={490} start={w(2, 'sixteen')} end={L(3)} size={66} parts={[[T`16`, w(2, 'sixteen')], [T`{}\times 6`, w(2, 'six')], [T`= 96`, w(2, 'ninety-six')]]} />
      <Chip x={960} y={500} start={w(2, 'four')} end={L(3)} color={MET} soft size={50}>4 left over</Chip>
      {/* L4 */}
      <EqSplit x={100} y={490} end={L(4)} size={62} parts={[[W('16th block:'), w(3, 'sixteenth')], [T`27`, w(3, 'twenty-seven')], [T`{}+ 15`, w(3, 'fifteen')], [T`{}\times 36`, w(3, 'thirty-six')], [T`= 567`, w(3, 'five')]]} />
      {/* L5 */}
      <Win from={L(4)} to={L(6)}>
        <Label x={100} y={400} center={false} size={50} color={GRN} start={w(4, 'sixteen')}>16 block sums</Label>
        <Label x={540} y={394} center={false} size={66} start={w(4, 'twenty-seven', 0)}>27</Label>
        <Label x={680} y={394} center={false} size={66} color={MET} start={w(4, 'twenty-seven', 0) + 6}>⋯</Label>
        <Label x={820} y={394} center={false} size={66} start={w(4, 'five')}>567</Label>
        <Arc x1={578} x2={888} y={478} h={40} start={w(4, 'twenty-seven')} color={VIO} />
        <Label x={1000} y={490} center={false} size={56} color={VIO} start={w(5, 'pairs')}>63 + 531 = 594</Label>
        <Chip x={1000} y={400} start={w(5, 'eight')} color={GRN} soft size={50}>16 ÷ 2 = 8 pairs</Chip>
      </Win>
      <EqSplit x={100} y={560} start={L(4)} end={L(6)} size={66} parts={[[T`27`, w(4, 'twenty-seven')], [T`{}+ 567`, w(4, 'plus')], [T`= 594`, w(4, 'five', 1)]]} />
      {/* L6 */}
      <EqSplit x={100} y={680} end={L(6)} size={66} parts={[[T`8`, w(5, 'eight')], [T`{}\times 594`, w(5, 'five')], [T`= 4752`, w(5, 'four')]]} />
      {/* L7-L8: the four leftovers, zoomed */}
      <Win from={L(6)} to={L(8)}>
        <Label x={100} y={400} center={false} size={50} color={MET} start={w(6, 'leftovers')}>the 4 leftovers: 16 blocks later, 16 × 6 = 96 more</Label>
        {leftover.map((k) => {
          const x = LX + k * (LW + LG);
          return (
            <div key={k}>
              <Strip x={x} y={450} slots={[{ v: lt[k], show: w(6, 'leftovers') + k * 4, val: lvals[k], noLabel: true }]} w={LW} h={150} fs={84} />
              <EqSplit x={x + LW / 2} y={672} center start={lexpr[k]} size={52} parts={[[T`${[1, 2, 4, 6][k]} + 96`, lexpr[k]]]} />
            </div>
          );
        })}
      </Win>
      <EqSplit x={960} y={770} center end={L(8)} start={w(7, 'add')} size={66} parts={[[T`97 + 98 + 100 + 102`, w(7, 'add')], [T`= 397`, w(7, 'three')]]} />
      {/* L9-L10: add them up */}
      <EqSplit x={960} y={420} center start={L(8)} size={96} lastColor={OK} parts={[[T`4752`, w(8, 'four')], [T`{}+ 397`, w(8, 'plus')], [T`=`, w(8, 'makes')], [T`5149`, w(9, 'five')]]} />
      <ChoiceRow x={150} y={680} size={56} start={L(8)} greenAt={w(9, 'choice')} />
      <Confetti x={1500} y={470} start={end10} seed={4} />
      <Badge x={1560} y={560} value="5149" start={end10} />
      <Chime start={end10} />
    </>
  );
};

// ---------- solution 2: subtract the place ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const E = [0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1];
  const chipAt: Record<number, number> = {
    1: w(0, 'zero'), 2: w(0, 'zero', 1), 3: w(1, 'one'), 4: w(1, 'two'), 5: w(1, 'two', 1), 6: w(1, 'one', 1), 7: w(2, 'zero'), 8: w(2, 'zero', 1),
  };
  const pulse1 = [w(4, 'zero'), w(4, 'zero', 1), w(4, 'one'), w(4, 'two'), w(4, 'two', 1), w(4, 'one', 1)];
  const slots: Slot[] = A.map((v, k) => ({ place: k + 1, v, show: 0 }));
  const SY = 120, CY = 300;
  const end10 = lineEnd(scene, 9);
  return (
    <>
      <Strip x={X0} y={SY} slots={slots} />
      <Label x={60} y={CY} center={false} size={48} color={VIO} start={w(0, 'subtract')}>extra</Label>
      {E.map((v, k) => {
        const p = k + 1;
        const start = chipAt[p] ?? w(4, 'again') + (p - 9) * 4;
        return <Extra key={k} x={X0 + k * 122} y={CY} w={110} v={v} start={start} hot={p <= 6 ? pulse1[k] : undefined} />;
      })}
      {/* L1 */}
      <EqSplit x={140} y={560} end={L(1)} size={60} parts={[[T`1`, w(0, 'one')], [T`{}- 1`, w(0, 'one', 1)], [T`= 0`, w(0, 'zero')]]} />
      <EqSplit x={640} y={560} end={L(1)} size={60} parts={[[T`2`, w(0, 'two')], [T`{}- 2`, w(0, 'two', 1)], [T`= 0`, w(0, 'zero', 1)]]} />
      {/* L2 */}
      <EqSplit x={100} y={560} end={L(2)} size={60} parts={[[T`4`, w(1, 'four')], [T`{}- 3`, w(1, 'three')], [T`= 1`, w(1, 'one')]]} />
      <EqSplit x={540} y={560} end={L(2)} size={60} parts={[[T`6`, w(1, 'six')], [T`{}- 4`, w(1, 'four', 1)], [T`= 2`, w(1, 'two')]]} />
      <EqSplit x={980} y={560} end={L(2)} size={60} parts={[[T`7`, w(1, 'seven')], [T`{}- 5`, w(1, 'five')], [T`= 2`, w(1, 'two', 1)]]} />
      <EqSplit x={1420} y={560} end={L(2)} size={60} parts={[[T`7`, w(1, 'seven', 1)], [T`{}- 6`, w(1, 'six', 1)], [T`= 1`, w(1, 'one', 1)]]} />
      {/* L3 */}
      <EqSplit x={140} y={560} end={L(3)} size={60} parts={[[T`7`, w(2, 'seven')], [T`{}- 7`, w(2, 'seven', 1)], [T`= 0`, w(2, 'zero')]]} />
      <EqSplit x={640} y={560} end={L(3)} size={60} parts={[[T`8`, w(2, 'eight')], [T`{}- 8`, w(2, 'eight', 1)], [T`= 0`, w(2, 'zero', 1)]]} />
      <LoopArrow start={w(2, 'start')} end={L(3)} />
      {/* L4: the extras' own rule */}
      <EqSplit x={100} y={560} start={w(3, 'rule')} end={L(4)} size={60} color={VIO} parts={[[T`\text{extra} =`, w(3, 'rule')], [T`\text{last extra}`, w(3, 'last')], [T`{}- \text{one before}`, w(3, 'minus')], [T`{}+ 1`, w(3, 'plus')]]} />
      <EqSplit x={100} y={650} start={w(3, 'plus')} end={L(4)} size={52} parts={[[T`\text{places: } (p-1)-(p-2)+p = p+1`, w(3, 'plus')], [<span key="g" style={{ color: VIO }}>→ the extras get the + 1</span>, w(3, 'plus') + 30]]} />
      {/* L5: repeating blocks of extras */}
      <Brace x1={X0 + 2} x2={X0 + 5 * 122 + 108} y={400} start={w(4, 'again')} end={L(5)} color={VIO} />
      <Brace x1={X0 + 6 * 122 + 2} x2={X0 + 11 * 122 + 108} y={400} start={w(4, 'again', 1)} end={L(5)} color={VIO} />
      <Label x={X0 + 12 * 122 + 4} y={CY - 6} center={false} size={56} color={VIO} start={w(4, 'again', 1)}>⋯</Label>
      <Label x={960} y={470} w={1700} size={50} start={w(4, 'that\'s')} end={L(5)}>places 6 apart → same extra → number + 6</Label>
      {/* L6: the places */}
      <EqSplit x={100} y={470} end={L(6)} size={66} parts={[[T`1`, w(5, 'one')], [T`{}+ \cdots + 100`, w(5, 'one', 1)], [T`= 50`, w(5, 'fifty')], [T`{}\times 101`, w(5, 'one', 3)], [T`= 5050`, w(5, 'five')]]} />
      <EqSplit x={100} y={590} end={L(6)} size={56} color={VIO} parts={[[T`1 + 100`, w(5, 'pairs')], [T`= 101`, w(5, 'one', 2)]]} />
      {/* L7 */}
      <EqSplit x={100} y={470} end={L(7)} size={66} parts={[[T`0`, w(6, 'zero')], [T`{}+ 0`, w(6, 'zero', 1)], [T`{}+ 1`, w(6, 'one')], [T`{}+ 2`, w(6, 'two')], [T`{}+ 2`, w(6, 'two', 1)], [T`{}+ 1`, w(6, 'one', 1)], [T`= 6`, w(6, 'six')]]} />
      <EqSplit x={100} y={590} end={L(7)} size={66} parts={[[T`16`, w(6, 'sixteen')], [T`{}\times 6`, w(6, 'blocks')], [T`= 96`, w(6, 'ninety-six')]]} />
      {/* L8 */}
      <EqSplit x={100} y={470} end={L(8)} size={66} parts={[[W('last 4 extras:'), w(7, 'last')], [T`0`, w(7, 'zero')], [T`{}+ 0`, w(7, 'zero', 1)], [T`{}+ 1`, w(7, 'one')], [T`{}+ 2`, w(7, 'two')], [T`= 3`, w(7, 'three')]]} />
      {/* ledger: 5050 + 96 + 3 = 5149 */}
      <EqSplit x={100} y={730} end={L(10)} size={72} lastColor={OK} parts={[[T`5050`, w(5, 'five')], [T`{}+ 96`, w(6, 'ninety-six')], [T`{}+ 3`, w(7, 'three')], [T`=`, w(8, 'get')], [T`5149`, w(9, 'five')]]} />
      <ChoiceRow x={150} y={600} size={56} start={L(9)} end={L(10)} greenAt={w(9, 'forty-nine')} />
      <Chime start={end10} />
      {/* L11 */}
      <Chip x={960} y={470} center start={L(10)} color={GRN} size={56}>When to use it</Chip>
      <Label x={960} y={570} w={1780} size={54} start={w(10, 'when', 1)}>The rule adds the place → compare each number with its place</Label>
    </>
  );
};

const LoopArrow: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  const xa = X0 + 6 * 122 + 55, xb = X0 + 55;
  const y = 364;
  return (
    <>
      <Svg>
        <g opacity={1 - ease(f, end - 8, 8)}>
          <path d={`M ${xa + 122} ${y} C ${xa + 122} ${y + 120}, ${xb + 122} ${y + 120}, ${xb + 122} ${y + 20}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          <path d={`M ${xb + 122 - 18} ${y + 36} L ${xb + 122} ${y + 8} L ${xb + 122 + 18} ${y + 36}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start + 16, 6)} />
        </g>
      </Svg>
      <Label x={(xa + xb) / 2 + 122} y={y + 90} size={50} color={VIO} start={start + 6} end={end}>start over</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const Head: React.FC<{ x: number; y: number; letter: string; value: string; start: number }> = ({ x, y, letter, value, start }) => (
    <Label x={x} y={y} center={false} start={start} size={64} weight={900} color={RED}>
      <span style={{ background: RED, color: '#fff', borderRadius: 16, padding: '0 20px', marginRight: 20 }}>{letter}</span>{value}
    </Label>
  );
  const flat = [0, 1, 2, 3, 4, 5];
  const ex = [0, 0, 1, 2, 2, 1];
  return (
    <>
      {/* A */}
      <Card x={60} y={125} w={880} h={340} start={0} dim={0.4} dimAt={L(1)} />
      <Win from={0}><Dim at={L(1)}>
        <Head x={100} y={140} letter="A" value="5047" start={2} />
        <Label x={100} y={225} center={false} size={50} start={w(0, 'ninety-nine')}>only the first 99 numbers</Label>
        <Strip x={100} y={285} w={130} fs={52} slots={[{ place: 100, v: 102, show: w(0, 'hundredth'), val: w(0, 'one', 1), strike: w(0, 'one', 1) + 24, tone: 'red' }]} />
        <Label x={260} y={370} center={false} size={50} color={RED} start={w(0, 'missing')}>missing</Label>
      </Dim></Win>
      {/* B */}
      <Card x={980} y={125} w={880} h={340} start={L(1)} dim={0.4} dimAt={L(2)} />
      <Win from={L(1)}><Dim at={L(2)}>
        <Head x={1020} y={140} letter="B" value="5050" start={L(1) + 2} />
        <EqSplit x={1020} y={232} size={56} parts={[[T`1`, w(1, 'one')], [T`{}+ 2`, w(1, 'two')], [T`{}+ \cdots + 100`, w(1, 'one', 1)]]} />
        <Chip x={1020} y={340} start={w(1, 'extra')} color={VIO} soft size={50}>extras</Chip>
        <Strike x={1010} y={374} w={230} start={w(1, 'dropped')} />
      </Dim></Win>
      {/* D */}
      <Card x={60} y={495} w={1010} h={345} start={L(2)} dim={0.4} dimAt={L(4)} />
      <Win from={L(2)}><Dim at={L(4)}>
        <Head x={100} y={505} letter="D" value="5150" start={L(2) + 2} />
        <Win from={L(2)} to={L(3)}>
          <Label x={100} y={595} center={false} size={50} start={w(2, 'place')}>place + 1 each</Label>
          {flat.map((k) => (
            <Extra key={k} x={100 + k * 96} y={680} w={80} v="1" start={w(2, 'skips') - 30 + k * 4} />
          ))}
          <EqSplit x={700} y={668} size={60} color={RED} parts={[[T`= 5150`, w(2, 'skips')]]} />
        </Win>
        <Win from={L(3)}>
          {ex.map((v, k) => (
            <Extra key={k} x={100 + k * 96} y={590} w={80} v={v} start={w(3, 'extras') + k * 3} />
          ))}
          <Label x={700} y={592} center={false} size={50} color={VIO} start={w(3, 'average')}>average 1</Label>
          <EqSplit x={100} y={665} size={56} parts={[[T`0 + 0 + 1 + 2`, w(3, 'four', 0)], [T`= 3`, w(3, 'three')]]} />
          <EqSplit x={100} y={745} size={56} parts={[[T`1 + 1 + 1 + 1`, w(3, 'four', 1)], [T`= 4`, w(3, 'four', 1) + 4]]} />
          <Chip x={720} y={750} start={w(3, 'short')} color={RED} size={52}>−1</Chip>
        </Win>
      </Dim></Win>
      {/* E */}
      <Card x={1110} y={495} w={750} h={345} start={L(4)} />
      <Win from={L(4)}>
        <Head x={1150} y={505} letter="E" value="5252" start={L(4) + 2} />
        <Strip x={1150} y={595} w={130} fs={52} slots={[{ place: 100, v: 102, show: L(4) + 4 }]} />
        <SlideTile start={w(4, 'hundred-first')} val={w(4, 'three')} />
        <Label x={1490} y={760} center={false} size={50} color={RED} start={w(4, 'too')}>one too many</Label>
      </Win>
    </>
  );
};

/** Dims its children (fade to 0.4) from frame `at`. */
const Dim: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.6 * ease(f, a, 10) }}>{children}</div>;
};

const SlideTile: React.FC<{ start: number; val: number }> = ({ start, val }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 1500 + (1 - p) * 140, top: 595, width: 130, opacity: p }}>
      <div style={{ height: 56, lineHeight: '56px', textAlign: 'center', fontSize: 48, fontWeight: 800, color: RED }}>101</div>
      <div style={{ width: 130, height: 110, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${RED}`, background: '#fff', color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{f >= val ? '103' : ''}</div>
    </div>
  );
};

// ---------- variant ----------
const VarStrip = (x: number, y: number, one: number, three: number, w: number, h: number, fs: number, gap: number, dw: number, fortyAt: number): React.ReactNode => (
  <Strip x={x} y={y} w={w} h={h} fs={fs} gap={gap} dw={dw} slots={[
    { place: 1, v: 1, show: 0, val: one },
    { place: 2, v: 3, show: 0, val: three },
    { place: 3, v: '?', ghost: true, show: 0 },
    { place: 4, v: '?', ghost: true, show: 0 },
    { dots: true },
    { place: fortyAt >= 0 ? 40 : '', v: '?', ghost: true, show: 0 },
  ]} />
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wd(scene, 1, 'sum');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      {VarStrip(300, 280, wd(scene, 0, 'one'), wd(scene, 0, 'three'), 150, 150, 84, 14, 90, 1)}
      <Label x={960} y={570} start={wd(scene, 0, 'same')} size={52} color={VIO}>same rule: last − one before + place</Label>
      <div style={{ position: 'absolute', left: 960, top: 680, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, q, 12)})`, opacity: ease(f, q, 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 48px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>Sum of the first 40 = ?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    {VarStrip(60, 280, 0, 0, 110, 110, 64, 12, 70, 1)}
    <div style={{ position: 'absolute', left: 60, top: 560, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap' }}>Sum of the first 40 = ?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const end = lineEnd(scene, 4);
  const V = [1, 3, 5, 6, 6, 6];
  const vAt = [w(0, 'one'), w(0, 'three'), w(0, 'five'), w(0, 'six'), w(0, 'six', 1), w(0, 'six', 2)];
  const eAt = [w(0, 'zero'), w(0, 'one', 1), w(0, 'two'), w(0, 'two', 1), w(0, 'one', 2), w(0, 'zero', 1)];
  const E = [0, 1, 2, 2, 1, 0];
  const VX = 228;
  return (
    <>
      <Strip x={VX} y={125} slots={V.map((v, k) => ({ place: k + 1, v, show: 0, val: vAt[k] }))} />
      <Label x={60} y={305} center={false} size={48} color={VIO} start={w(0, 'subtract') - 2}>extra</Label>
      {E.map((v, k) => <Extra key={k} x={VX + k * 122} y={305} w={110} v={v} start={eAt[k]} />)}
      <Brace x1={VX + 2} x2={VX + 5 * 122 + 108} y={410} start={w(1, 'repeat')} color={VIO} />
      <Chip x={1060} y={190} start={w(1, 'every')} color={VIO} soft size={52}>repeats every 6</Chip>
      {/* L2 */}
      <EqSplit x={100} y={470} end={L(2)} size={66} parts={[[T`0 + 1 + 2 + 2 + 1 + 0`, w(1, 'adds')], [T`= 6`, w(1, 'six', 1)]]} />
      {/* L3 */}
      <EqSplit x={100} y={470} end={L(3)} size={66} parts={[[T`40`, w(2, 'forty')], [T`= 6 \times 6`, w(2, 'six')], [T`{}+ 4`, w(2, 'four')]]} />
      <EqSplit x={100} y={590} end={L(3)} size={66} parts={[[T`1 + \cdots + 40`, w(2, 'one')], [T`= 820`, w(2, 'eight')]]} />
      {/* L4 */}
      <EqSplit x={100} y={470} start={L(3)} end={L(4)} size={66} parts={[[T`6 \times 6`, w(3, 'six')], [T`= 36`, w(3, 'thirty-six')]]} />
      <EqSplit x={100} y={575} start={L(3)} end={L(4)} size={66} parts={[[W('last 4:'), w(3, 'last')], [T`0`, w(3, 'zero')], [T`{}+ 1`, w(3, 'one')], [T`{}+ 2`, w(3, 'two')], [T`{}+ 2`, w(3, 'two', 1)], [T`= 5`, w(3, 'five')]]} />
      {/* ledger */}
      <EqSplit x={100} y={720} size={78} lastColor={OK} parts={[[T`820`, w(2, 'eight')], [T`{}+ 36`, w(3, 'thirty-six')], [T`{}+ 5`, w(3, 'five')], [T`=`, w(3, 'sum')], [T`861`, w(4, 'eight')]]} />
      <Confetti x={1500} y={700} start={end} seed={7} />
      <Badge x={1560} y={700} value="861" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={220} start={wd(scene, 0, 'keeps')} end={L2 + 400} size={74} weight={900}>Keeps its shape as it climbs?</Label>
      <Label x={960} y={340} start={wd(scene, 0, 'cut')} end={L2 + 400} size={66} weight={800} color={GRN}>Cut it into repeating blocks</Label>
      <Chip x={960} y={480} center start={wd(scene, 0, 'blocks') - 20} end={L2 + 400} color={VIO} size={62}>then add the blocks</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Hunt for the repeat!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': SolList,
  'sol1-blocks': SolBlocks,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the list strip 1, 2, 4, 6 … and ghost tiles under a ×100 bracket. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Add Them', <span key="u" style={{ color: RED }}>All?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {[1, 2, 4, 6].map((v) => (
          <div key={v} style={{ width: 82, height: 108, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, background: NEU, border: '6px solid #cfd4e2' }}>{v}</div>
        ))}
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ width: 82, height: 108, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, background: '#fff', color: MET, opacity: 0.5, border: '6px dashed #cfd4e2' }}>?</div>
        ))}
        <div style={{ fontSize: 60, fontWeight: 900, color: MET, padding: '0' }}>…</div>
      </div>
      <svg width={640} height={30} viewBox="0 0 640 30"><path d="M 8 4 V 22 H 632 V 4" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ fontSize: 72, fontWeight: 900, color: GRN }}>×100</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
