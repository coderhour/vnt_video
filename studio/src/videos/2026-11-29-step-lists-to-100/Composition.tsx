import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-step-lists-to-100';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // ones
const OK = C.green;
const VIO = C.violet; // steps
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word in line i (words.json, whisper-aligned). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const STEPS = (n: string | number, w = 'steps') => vc(T`${n}\text{ ${w}}`);

// ---------- building blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a number shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A big green "N lists" pill (the strong motion beat of an answer line). */
const CountBadge: React.FC<{ cx: number; cy: number; text: string; start: number }> = ({ cx, cy, text, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: cx - 260, top: cy - 80, width: 520, height: 160, borderRadius: 80, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {text}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A round number chip (list entries, factors, lengths). */
const Dot: React.FC<{ x: number; y: number; text: string | number; start: number; end?: number; color?: string; d?: number; size?: number; ring?: string; strike?: number; dim?: number; textColor?: string; soft?: boolean }> = ({
  x, y, text, start, end = INF, color = GRN, d = 100, size = 56, ring, strike, dim = 1, textColor, soft = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim }}>
      <div style={{ width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: soft ? '#fff' : color, border: `${ring ? 7 : 5}px solid ${ring ?? color}`, color: textColor ?? (soft ? color : '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.16)' }}>{text}</div>
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: d * 0.78, width: (d + 12) * ease(f, strike, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-18deg)' }} />}
    </div>
  );
};

/** A block of the "ones + steps" stacks: green = a one, purple = a step. */
const Blk: React.FC<{ x: number; y: number; color: string; start: number; end?: number; w?: number; h?: number; label?: React.ReactNode; labelAt?: number }> = ({
  x, y, color, start, end = INF, w = 150, h = 84, label, labelAt,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, background: color, border: '5px solid #fff', boxShadow: '0 3px 10px rgba(30,40,80,0.18)', transform: `scale(${Math.min(1.08, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900 }}>
      {label !== undefined && <span style={{ opacity: ease(f, labelAt ?? start, 8) }}>{label}</span>}
    </div>
  );
};

// ---------- the staircase of bars (the list) ----------
const BAR_H = [40, 90, 140, 190, 240, 290];
const Stair: React.FC<{ x0: number; base: number; s?: number; starts?: number[]; labels?: number; oneAt?: number; tagsAt?: number; dotsAt?: number; still?: boolean; ls?: number }> = ({
  x0, base, s = 1, starts = [0, 0, 0, 0, 0, 0], labels = 1, oneAt = 0, tagsAt = 0, dotsAt = 0, still = false, ls = 1,
}) => {
  const f = useCurrentFrame();
  const g = (a: number, d = 10) => (still ? 1 : ease(f, a, d));
  return (
    <>
      {BAR_H.map((h, k) => {
        const p = g(starts[k], 14);
        const w = 110 * s, hh = h * s * p;
        const left = x0 + k * 138 * s;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left, top: base - hh, width: w, height: hh, boxSizing: 'border-box', borderRadius: `${14 * s}px ${14 * s}px 0 0`, background: k === 0 ? GRN : 'rgba(123,97,255,0.22)', border: `${Math.max(3, 5 * s)}px solid ${k === 0 ? GRN : VIO}`, borderBottom: 'none' }} />
            {k === 0 && labels > 0 && (
              <div style={{ position: 'absolute', left, top: base - hh - 78 * ls, width: w, textAlign: 'center', fontSize: 64 * ls, fontWeight: 900, color: GRN, opacity: g(oneAt, 8) * labels }}>1</div>
            )}
            {k > 0 && labels > 0 && (
              <div style={{ position: 'absolute', left: left - 10 * s, top: base - hh - 74 * ls, width: w + 20 * s, textAlign: 'center', fontSize: 56 * ls, fontWeight: 900, color: VIO, opacity: g(tagsAt + k * 3, 8) * labels }}>+?</div>
            )}
          </div>
        );
      })}
      {labels > 0 && <div style={{ position: 'absolute', left: x0 + 6 * 138 * s - 14 * s, top: base - 290 * s - 70 * ls, fontSize: 90 * ls, fontWeight: 900, color: MET, opacity: g(dotsAt, 14) * 0.9 * labels }}>…</div>}
    </>
  );
};
const TotalPill: React.FC<{ cx: number; cy: number; start: number; total?: string; size?: number; still?: boolean }> = ({ cx, cy, start, total = '100', size = 64, still = false }) => {
  const f = useCurrentFrame();
  const p = still ? 1 : ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * p})`, opacity: p, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '6px 38px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      total = <span style={{ color: GRN }}>{total}</span>
    </div>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; fade?: number }> = ({ x = 60, y = 150, w, sz, fade = 8, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, fade) }}>
      A list of {mk(m1, <>whole numbers starts with <Tex tex="1" size={sz} /></>)}, and each number is {mk(m2, 'the same amount more')} than the one before. That amount is a {mk(m3, 'positive whole number')}. The list has {mk(m4, 'at least two numbers')}, and they {mk(m5, <>add up to <Tex tex="100" size={sz} /></>)}. How many such lists are there?
    </div>
  );
};
const CHOICES = ['2', '3', '4', '5', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; fade?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, fade = 8 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, fade) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = [0, 1, 2, 3, 4, 5].map((k) => wd(scene, 0, 'climbs') + k * 9);
  return (
    <>
      <Stair x0={560} base={760} starts={st} oneAt={wd(scene, 0, 'one')} tagsAt={wd(scene, 0, 'equal')} dotsAt={wd(scene, 0, 'steps') + 6} />
      <div style={{ position: 'absolute', left: 540, top: 380, opacity: ease(f, 0, 10), transform: `translateY(${(1 - ease(f, 0, 12)) * 14}px)`, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.16)' }}>Iris</div>
      <TotalPill cx={1560} cy={330} start={wd(scene, 0, 'hundred', 0, -2)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['two', 'three', 'four', 'five', 'nine'].map((w) => wd(scene, 4, w));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, 20, 10) }}>
        <Stair x0={930} base={290} s={0.45} starts={[-99, -99, -99, -99, -99, -99]} labels={0} oneAt={-99} tagsAt={-99} dotsAt={-99} />
        <TotalPill cx={1560} cy={205} start={-99} size={56} />
      </div>
      <QCard y={312} w={1800} sz={50} fade={3} m1={wd(scene, 1, 'whole')} m2={wd(scene, 2, 'same')} m3={wd(scene, 2, 'positive')} m4={wd(scene, 3, 'at')} m5={wd(scene, 3, 'add')} />
      <ChoiceRow x={120} y={700} size={56} pulses={pulses} fade={3} />
    </>
  );
};

// ---------- asked ----------
const Tile: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, w, start, children, color = C.line }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `6px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) }}>{children}</div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tot = wd(scene, 1, 'hundred');
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={470} size={48} />
      <Tile x={100} y={600} w={140} start={wd(scene, 0, 'one')} color={GRN}><Tex tex={gc('1')} size={64} /></Tile>
      <Tile x={290} y={600} w={330} start={wd(scene, 0, 'one', 1)} color={VIO}><Tex tex={T`${gc('1')} + ${vc('\\text{step}')}`} size={60} /></Tile>
      <Tile x={670} y={600} w={440} start={wd(scene, 0, 'one', 2)} color={VIO}><Tex tex={T`${gc('1')} + ${vc('2\\text{ steps}')}`} size={60} /></Tile>
      <Tile x={1160} y={600} w={140} start={wd(scene, 0, 'and')}><Tex tex={T`\dots`} size={64} /></Tile>
      <Chip x={100} y={745} start={wd(scene, 1, 'step')} color={VIO} soft size={52}>step = ?</Chip>
      <Chip x={540} y={745} start={wd(scene, 1, 'length')} color={GRN} soft size={52}>length = ?</Chip>
      <div style={{ position: 'absolute', left: 1040, top: 730, opacity: ease(f, tot, 10) }}>
        <div style={{ position: 'absolute', left: -16, top: -14, width: 440, height: 108, borderRadius: 60, border: `6px dashed ${AMB}`, transform: `scale(${1 + 0.05 * Math.sin((f - tot) / 6)})` }} />
        <div style={{ background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 34px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>total = <span style={{ color: GRN }}>100</span></div>
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} sz={48} y={150} />
    <ChoiceRow x={60} y={650} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: ones plus steps ----------
const CX4 = [420, 790, 1160, 1530];
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  // L1
  const sep = ease(f, w(0, 'split'), 22) * 36;
  const GY = 650;
  // L3: ones slide to a row, step columns close up
  const slide = ease(f, w(2, 'four'), 26);
  const close = ease(f, w(2, 'plus'), 26);
  const pxCol = (k: number) => lerp(close, CX4[k] - 75, 140 + k * 158);
  const label4 = [w(2, 'zero'), w(2, 'one'), w(2, 'two'), w(2, 'three')];
  // L4 list chips
  const chipAt = [w(3, 'one', 1), w(3, 'seventeen'), w(3, 'thirty-three'), w(3, 'forty-nine')];
  const chipVal = ['1', '17', '33', '49'];
  const colPurple = [0, 1, 2, 3];
  const p2 = [[], [w(1, 'step')], [w(1, 'two'), w(1, 'steps', 0)], [w(1, 'three'), w(1, 'three', 0, 8), w(1, 'three', 0, 16)]];
  return (
    <>
      {/* L1: one number split into a one and steps */}
      <Win from={0} to={L2}>
        <Label x={960} y={190} start={w(0, 'number')} size={56}>one number from the list</Label>
        {[0, 1, 2].map((i) => (
          <Blk key={i} x={885} y={GY - 84 - 84 * (i + 1) - sep} color={VIO} start={w(0, 'every', 0, i * 4)} />
        ))}
        <Blk x={885} y={GY - 84} color={GRN} start={w(0, 'every')} label="1" labelAt={w(0, 'one')} />
        <Label x={1130} y={GY - 84 - 126 - sep} start={w(0, 'some')} center={false} size={56} color={VIO}>some steps</Label>
      </Win>
      {/* L2: four columns */}
      <Win from={L2} to={L3}>
        <Chip x={960} y={160} center start={w(1, 'four')} color={GRN} soft size={56}>4 numbers</Chip>
        {CX4.map((cx, k) => {
          const g = [w(1, 'one', 0), w(1, 'one', 1), w(1, 'one', 2), w(1, 'one', 3)][k];
          return (
            <div key={k}>
              <Blk x={cx - 75} y={620} color={GRN} start={g} />
              {colPurple[k] > 0 && p2[k].map((st, j) => <Blk key={j} x={cx - 75} y={620 - 84 * (j + 1)} color={VIO} start={st} />)}
            </div>
          );
        })}
        <Label x={CX4[0]} y={725} start={w(1, 'one', 0)} color={GRN} size={56}>1</Label>
        <Label x={CX4[1]} y={725} start={w(1, 'step', 0)} size={52}><Tex tex={T`${gc('1')} + ${vc('\\text{step}')}`} size={52} /></Label>
        <Label x={CX4[2]} y={725} start={w(1, 'two')} size={52}><Tex tex={T`${gc('1')} + ${vc('2\\text{ steps}')}`} size={52} /></Label>
        <Label x={CX4[3]} y={725} start={w(1, 'three')} size={52}><Tex tex={T`${gc('1')} + ${vc('3\\text{ steps}')}`} size={52} /></Label>
      </Win>
      {/* L3: four ones plus six steps */}
      <Win from={L3} to={L4}>
        {CX4.map((cx, k) => (
          <Blk key={k} x={lerp(slide, cx - 75, 140 + k * 158)} y={lerp(slide, 620, 200)} color={GRN} start={-5} />
        ))}
        <Label x={820} y={206} start={w(2, 'ones')} center={false} size={64} color={GRN}>4 ones</Label>
        {[1, 2, 3].map((k) =>
          Array.from({ length: k }, (_, j) => <Blk key={`${k}-${j}`} x={pxCol(k)} y={620 - 84 * (j + 1)} color={VIO} start={-5} />),
        )}
        {[0, 1, 2, 3].map((k) => (
          <Label key={k} x={140 + k * 158 + 75} y={715} start={label4[k]} size={56} color={VIO}>{k}</Label>
        ))}
        <EqSplit x={940} y={330} size={64} parts={[[T`0`, w(2, 'zero')], [T`+ 1`, w(2, 'one')], [T`+ 2`, w(2, 'two')], [T`+ 3`, w(2, 'three')], [T`= ${STEPS(6)}`, w(2, 'six')]]} />
        <EqSplit x={940} y={470} size={64} parts={[[T`${gc(4)} +`, w(2, 'four', 1)], [STEPS(6), w(2, 'steps', 1)], [T`= 100`, w(2, 'hundred')]]} />
      </Win>
      {/* L4: six steps make 96, so a step is 16 */}
      <Win from={L4} to={INF}>
        <EqSplit x={140} y={200} size={72} parts={[[STEPS(6), w(3, 'six')], [T`= 96`, w(3, 'ninety-six')]]} />
        <EqSplit x={140} y={340} size={72} parts={[[STEPS(1, 'step'), w(3, 'one', 0)], [T`= 16`, w(3, 'sixteen')]]} />
        <Chip x={880} y={338} start={w(3, 'whole')} color={OK} size={56}>whole! ✓</Chip>
        {chipVal.map((v, k) => (
          <div key={k}>
            <Dot x={200 + k * 250} y={640} d={120} size={60} text={v} start={chipAt[k]} color={k === 0 ? GRN : VIO} />
            {k > 0 && <Label x={200 + k * 250 - 125} y={540} start={chipAt[k]} size={52} color={VIO}>+16</Label>}
          </div>
        ))}
      </Win>
    </>
  );
};

// ---------- solution 1: how long can a list get? ----------
const Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const cs = [w(0, 'one', 1), w(0, 'two'), w(0, 'three')];
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={170} center size={64} parts={[[T`\text{smallest step}`, w(0, 'smallest')], [T`= 1`, w(0, 'one', 0)]]} />
        {[0, 1, 2].map((k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: 740 + k * 200, top: 780 - (k + 1) * 110, width: 150, height: (k + 1) * 110, boxSizing: 'border-box', borderRadius: '16px 16px 0 0', background: k === 0 ? GRN : 'rgba(123,97,255,0.22)', border: `5px solid ${k === 0 ? GRN : VIO}`, borderBottom: 'none', opacity: ease(f, cs[k] - 6, 8) }} />
            <Dot x={815 + k * 200} y={780 - (k + 1) * 110 - 60} d={100} size={60} text={k + 1} start={cs[k]} color={k === 0 ? GRN : VIO} soft />
          </div>
        ))}
        <Label x={1355} y={780 - 3 * 110 - 70} start={w(0, 'and')} size={90} color={MET}>…</Label>
      </Win>
      <Win from={L2} to={INF}>
        <EqSplit x={100} y={190} size={64} parts={[[T`1 + 2 + \dots +`, w(1, 'one', 0)], [T`13`, w(1, 'thirteen', 0)], [T`= 91`, w(1, 'ninety-one')]]} lastColor={OK} />
        <EqSplit x={100} y={340} size={64} parts={[[T`91 + \text{1 more number} =`, w(1, 'one', 1)], [T`105`, w(1, 'five')]]} color={RED} />
        <Label x={1280} y={345} start={w(1, 'too')} center={false} size={56} color={RED}>105 &gt; 100: too much</Label>
        <Chip x={960} y={560} center start={w(1, 'thirteen', 1)} color={OK} size={64}><Tex tex={T`\text{length} \le 13`} size={64} color="#fff" /></Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: test every length ----------
const TC = [95, 265, 455, 650]; // column centres inside a half table
const TRow: React.FC<{ n: number; x: number; y: number; tN: number; tS: number; tM: number; tOut?: number; ok?: boolean; fail?: number; dimAt?: number; glowAt?: number }> = ({
  n, x, y, tN, tS, tM, tOut = INF, ok = false, fail = INF, dimAt = INF, glowAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < tN) return null;
  const steps = (n * (n - 1)) / 2, make = 100 - n;
  const failed = f >= fail;
  const dim = !ok && f >= dimAt ? 0.28 : 1;
  const col = failed ? C.muted : C.ink;
  const cell = (cx: number, text: React.ReactNode, start: number, color: string) => (
    <div style={{ position: 'absolute', left: cx - 100, width: 200, top: 4, textAlign: 'center', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 10}px)`, whiteSpace: 'nowrap' }}>{text}</div>
  );
  const glow = ok && f >= glowAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 780, height: 74, borderRadius: 18, opacity: dim * ease(f, tN, 6), background: ok && f >= tOut ? 'rgba(33,196,93,0.16)' : 'transparent', border: glow ? `5px solid ${OK}` : '5px solid transparent', boxSizing: 'border-box' }}>
      {cell(TC[0], n, tN, ok && f >= tOut ? OK : col)}
      {cell(TC[1], steps, tS, ok && f >= tOut ? OK : col)}
      {cell(TC[2], make, tM, ok && f >= tOut ? OK : col)}
      {ok && cell(TC[3], <>{n === 2 ? 98 : n === 4 ? 16 : 2} ✓</>, tOut, OK)}
      {failed && <div style={{ position: 'absolute', left: TC[3] - 40, top: 4, width: 80, textAlign: 'center', fontSize: 60, fontWeight: 900, color: RED, transform: `scale(${Math.min(1.2, pop(f, fail))})` }}>✗</div>}
    </div>
  );
};
const THEAD = ['length', 'steps', 'to make', 'step'];
const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const RY0 = 140, RH = 78;
  const LX = 60, RX = 1010;
  const ry = (i: number) => RY0 + RH * (i + 1) + 8;
  const dimAt = w(7, 'only');
  const glow = (word: string, l = 7) => w(l, word);
  const end9 = lineEnd(scene, 8);
  const head = (x: number, start: number) => (
    <div style={{ position: 'absolute', left: x, top: RY0, width: 780, height: 70, opacity: ease(f, start, 10), borderBottom: `4px solid ${C.line}`, boxSizing: 'border-box' }}>
      {THEAD.map((h, i) => <div key={h} style={{ position: 'absolute', left: TC[i] - 110, width: 220, textAlign: 'center', top: 4, fontSize: 48, fontWeight: 800, color: C.muted }}>{h}</div>)}
    </div>
  );
  const fadeAll = 1 - 0.7 * ease(f, L9, 12);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: fadeAll }}>
        {head(LX, 0)}
        {head(RX, w(3, 'eight') - 10)}
        {/* left table: lengths 2..7 */}
        <TRow n={2} x={LX} y={ry(0)} tN={w(0, 'two')} tS={w(0, 'one', 0)} tM={w(0, 'ninety-eight')} tOut={w(0, 'ninety-eight', 0, 8)} ok dimAt={dimAt} glowAt={glow('two')} />
        <TRow n={3} x={LX} y={ry(1)} tN={w(1, 'three')} tS={w(1, 'three', 1)} tM={w(1, 'ninety-seven')} fail={w(1, 'no')} dimAt={dimAt} />
        <TRow n={4} x={LX} y={ry(2)} tN={w(2, 'four')} tS={w(2, 'gave')} tM={w(2, 'gave', 0, 4)} tOut={w(2, 'sixteen')} ok dimAt={dimAt} glowAt={glow('four')} />
        <TRow n={5} x={LX} y={ry(3)} tN={w(2, 'five')} tS={w(2, 'ten')} tM={w(2, 'ninety-five')} fail={w(2, 'not')} dimAt={dimAt} />
        <TRow n={6} x={LX} y={ry(4)} tN={w(3, 'six')} tS={w(3, 'fifteen')} tM={w(3, 'ninety-four')} fail={w(4, 'none', 0, 0)} dimAt={dimAt} />
        <TRow n={7} x={LX} y={ry(5)} tN={w(3, 'seven')} tS={w(3, 'twenty-one')} tM={w(3, 'ninety-three')} fail={w(4, 'none', 0, 8)} dimAt={dimAt} />
        {/* right table: lengths 8..13 */}
        <TRow n={8} x={RX} y={ry(0)} tN={w(3, 'eight')} tS={w(3, 'twenty-eight')} tM={w(3, 'ninety-two')} fail={w(4, 'none', 0, 16)} dimAt={dimAt} />
        <TRow n={9} x={RX} y={ry(1)} tN={w(4, 'nine')} tS={w(4, 'thirty-six')} tM={w(4, 'ninety-one')} fail={w(4, 'evenly')} dimAt={dimAt} />
        <TRow n={10} x={RX} y={ry(2)} tN={w(4, 'ten')} tS={w(4, 'forty-five')} tM={w(4, 'ninety')} tOut={w(4, 'two')} ok dimAt={dimAt} glowAt={glow('ten')} />
        <TRow n={11} x={RX} y={ry(3)} tN={w(6, 'eleven')} tS={w(6, 'fifty-five')} tM={w(6, 'eighty-nine')} fail={w(6, 'no')} dimAt={dimAt} />
        <TRow n={12} x={RX} y={ry(4)} tN={w(6, 'twelve')} tS={w(6, 'sixty-six')} tM={w(6, 'eighty-eight')} fail={w(6, 'no', 0, 6)} dimAt={dimAt} />
        <TRow n={13} x={RX} y={ry(5)} tN={w(6, 'thirteen')} tS={w(6, 'seventy-eight')} tM={w(6, 'eighty-seven')} fail={w(6, 'no', 0, 12)} dimAt={dimAt} />
      </div>
      <Label x={60} y={705} start={w(3, 'fifteen')} end={L5} center={false} size={52} color={VIO}>steps: 0+1+2+3+4+5 = 15</Label>
      {/* chips under the tables */}
      <Dot x={150} y={770} d={100} size={56} text="1" start={w(0, 'one', 1)} end={L3} color={GRN} />
      <Dot x={290} y={770} d={100} size={56} text="99" start={w(0, 'ninety-nine')} end={L3} color={VIO} />
      {[['1', 'one', 0], ['3', 'three', 0], ['5', 'five', 0], ['19', 'nineteen', 0]].map(([v, word], k) => (
        <Dot key={k} x={150 + k * 140} y={770} d={100} size={56} text={v} start={w(5, word as string)} end={L7} color={k === 0 ? GRN : VIO} />
      ))}
      <Label x={150 + 4 * 140 - 20} y={735} start={w(5, 'all')} end={L7} size={90} color={MET} center={false}>…</Label>
      <ChoiceRow x={100} y={745} size={60} start={L9} greenAt={L9 + 6} />
      <CountBadge cx={1480} cy={775} text="3 lists" start={L9 + 6} />
      <Chime start={end9} />
      <div style={{ display: 'none' }}>{L2 + L4 + L5 + L6 + L8}</div>
    </>
  );
};

// ---------- solution 2: pair the ends ----------
const COLX = [620, 960, 1300];
const PTile: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color: string; fromRight?: number }> = ({ x, y, start, children, color, fromRight = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: x - 140 + (1 - p) * fromRight, top: y, width: 280, height: 100, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `6px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color, opacity: p }}>{children}</div>
  );
};
const FIVE = [2, 4, 5, 8, 10];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L4 = at(scene, 3), L7 = at(scene, 6);
  const chipAt = FIVE.map((_, k) => [w(3, 'two'), w(3, 'four'), w(3, 'five'), w(3, 'eight'), w(3, 'ten')][k]);
  const chipCol = (v: number) => {
    if (v === 5) return f >= w(4, 'not') ? RED : f >= w(4, 'five') ? AMB : VIO;
    if (v === 8) return f >= w(5, 'not') ? RED : f >= w(5, 'eight') ? AMB : VIO;
    const t = v === 2 ? w(5, 'two') : v === 4 ? w(5, 'four') : w(5, 'ten');
    return f >= t ? OK : VIO;
  };
  return (
    <>
      {/* L1-L3: write it twice */}
      <Win from={0} to={L4}>
        {['first', '…', 'last'].map((t, k) => (
          <PTile key={k} x={COLX[k]} y={190} start={w(0, 'forwards', 0, k * 3)} color={GRN}>{t}</PTile>
        ))}
        {['last', '…', 'first'].map((t, k) => (
          <PTile key={k} x={COLX[k]} y={320} start={w(0, 'again')} color={VIO} fromRight={700}>{t}</PTile>
        ))}
        <Label x={300} y={215} start={w(0, 'forwards')} size={52} color={GRN}>forwards</Label>
        <Label x={300} y={345} start={w(0, 'backwards')} size={52} color={VIO}>backwards</Label>
        {COLX.map((cx, k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: cx - 130, top: 440, width: 260, height: 14, borderLeft: `6px solid ${MET}`, borderRight: `6px solid ${MET}`, borderBottom: `6px solid ${MET}`, boxSizing: 'border-box', opacity: ease(f, w(1, 'first') + k * 5, 8) }} />
            <Label x={cx} y={462} start={w(1, 'first') + k * 5} size={48} color={C.ink}>first + last</Label>
          </div>
        ))}
        <EqSplit x={960} y={545} center size={64} parts={[[T`2\text{ copies} =`, w(1, 'two')], [T`200`, w(1, 'hundred')]]} />
        <EqSplit x={960} y={640} center size={64} parts={[[T`\text{length} \times`, w(2, 'length')], [T`(\text{first} + \text{last})`, w(2, 'first')], [T`= 200`, w(2, 'hundred')]]} />
        <EqSplit x={960} y={735} center size={64} parts={[[T`\text{length is a factor of}`, w(2, 'length', 1)], [T`200`, w(2, 'hundred', 1)]]} lastColor={GRN} />
      </Win>
      {/* L4-L6: test only the factors */}
      <Win from={L4} to={L7}>
        <EqSplit x={100} y={150} size={60} parts={[[T`\text{length} \times (\text{first} + \text{last}) = 200`, 0]]} />
        <Chip x={1180} y={150} start={w(3, 'thirteen')} color={GRN} soft size={52}><Tex tex={T`\text{length} \le 13`} size={56} color={GRN} /></Chip>
        {FIVE.map((v, k) => (
          <Dot key={v} x={560 + k * 200} y={310} d={110} size={60} text={v} start={chipAt[k]} color={chipCol(v)} />
        ))}
        <EqSplit x={100} y={430} size={60} parts={[[T`\text{first} + \text{last} =`, w(4, 'first')], [T`2`, w(4, 'two')], [T`+ \text{step} \times \text{gaps}`, w(4, 'plus', 1)]]} />
        {/* length 5 */}
        <EqSplit x={100} y={530} size={60} parts={[[T`200 \div 5 =`, w(4, 'five')], [T`40`, w(4, 'forty')]]} />
        <EqSplit x={100} y={620} size={60} parts={[[T`40 - 2 =`, w(4, 'thirty-eight', 0, -10)], [T`38`, w(4, 'thirty-eight')]]} />
        <EqSplit x={100} y={710} size={60} parts={[[T`38 \div 4\text{ gaps}`, w(4, 'four')]]} />
        <Label x={640} y={715} start={w(4, 'not')} center={false} size={52} color={RED}>✗ not whole</Label>
        {/* length 8 */}
        <EqSplit x={1010} y={530} size={60} parts={[[T`200 \div 8 =`, w(5, 'eight')], [T`25`, w(5, 'twenty-five')]]} />
        <EqSplit x={1010} y={620} size={60} parts={[[T`25 - 2 =`, w(5, 'twenty-five', 0, 8)], [T`23`, w(5, 'twenty-three', 0, 12)]]} />
        <EqSplit x={1010} y={710} size={60} parts={[[T`23 \div 7\text{ gaps}`, w(5, 'seven')]]} />
        <Label x={1500} y={715} start={w(5, 'not')} center={false} size={52} color={RED}>✗ not whole</Label>
      </Win>
      {/* L7: when to use it */}
      <Win from={L7} to={INF}>
        <Card x={300} y={230} w={1320} h={420} start={L7} color={VIO} />
        <Label x={960} y={290} start={w(6, 'when', 0)} size={64} weight={900}>When to use it</Label>
        <Label x={960} y={440} start={w(6, 'big')} size={62} weight={900} color={VIO}>big total → test only its factors</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const hs = [
    { v: 'A 2', x: 120, s: w(0, 'two'), on: [0, L2] },
    { v: 'C 4', x: 480, s: w(1, 'four'), on: [L2, L4] },
    { v: 'D 5', x: 840, s: w(3, 'five'), on: [L4, L6] },
    { v: 'E 9', x: 1200, s: w(5, 'nine'), on: [L6, INF] },
  ];
  const big = [2, 4, 5, 8, 10, 20, 25, 40, 50];
  const cAt = big.map((_, k) => w(5, 'two', 1) + 0 + k * 3);
  return (
    <>
      {hs.map((h) => {
        const cur = f >= h.on[0] && f < h.on[1];
        return (
          <Chip key={h.v} x={h.x} y={150} start={h.s} color={RED} size={56}>
            <span style={{ opacity: cur ? 1 : 0.35 }}>{h.v}</span>
          </Chip>
        );
      })}
      <Card x={100} y={250} w={1720} h={560} start={0} />
      {/* A: leave out (1, 99) */}
      <Win from={0} to={L2}>
        {[['1,\\ 17,\\ 33,\\ 49', 400, 'get'], ['1,\\ 3,\\ 5,\\ \\dots,\\ 19', 510, 'get']].map(([t, y, word]) => (
          <EqSplit key={t} x={200} y={Number(y)} size={64} parts={[[t as string, w(0, word as string)]]} />
        ))}
        <EqSplit x={200} y={620} size={64} parts={[[T`1,`, w(0, 'one')], [T`99`, w(0, 'ninety-nine')]]} color={f >= w(0, 'but') ? OK : C.ink} />
        <Strike x={190} y={656} w={250} start={w(0, 'ninety-nine', 0, 6)} end={w(0, 'but')} />
        <Label x={880} y={625} start={w(0, 'two', 1)} center={false} size={52} color={OK}>2 numbers allowed</Label>
        <Label x={1280} y={450} start={w(0, 'left')} center={false} size={56} color={RED}>left out: count 2</Label>
      </Win>
      {/* C: step zero */}
      <Win from={L2} to={L4}>
        <Label x={200} y={320} start={w(1, 'get')} center={false} size={56} color={VIO}>a 4th list?</Label>
        <Chip x={200} y={430} start={w(1, 'zero')} color={VIO} soft size={56}>step = 0</Chip>
        <EqSplit x={200} y={560} size={64} parts={[[T`1 + 1 + \dots + 1`, w(1, 'ones')], [T`= 100`, w(1, 'hundred', 1)]]} />
        <Strike x={190} y={450} w={330} start={w(2, 'out')} />
        <Label x={640} y={440} start={w(2, 'positive')} center={false} size={56} color={RED}>step must be positive</Label>
      </Win>
      {/* D: every factor up to 13 */}
      <Win from={L4} to={L6}>
        <EqSplit x={200} y={290} size={60} parts={[[T`\text{factors of}`, w(3, 'factor')], [T`200`, w(3, 'hundred')], [T`\text{up to } 13`, w(3, 'thirteen')]]} />
        {[2, 4, 5, 8, 10].map((v, k) => (
          <Dot key={v} x={300 + k * 200} y={425} d={110} size={60} text={v} start={w(3, 'every') + k * 6} color={VIO} soft ring={(v === 5 || v === 8) && f >= w(4, 'not') ? RED : VIO} strike={(v === 5 || v === 8) ? w(4, 'not') : undefined} />
        ))}
        <EqSplit x={200} y={520} size={60} parts={[[T`\text{length 5:}\ `, w(4, 'five')], [T`\text{step} = 9\text{ and a half}`, w(4, 'nine')]]} color={RED} />
        <EqSplit x={200} y={630} size={60} parts={[[T`\text{length 8:}\ `, w(4, 'eight')], [T`\text{step} = \dfrac{23}{7}`, w(4, 'twenty-three')]]} color={RED} />
      </Win>
      {/* E: factors from 2 to 50 */}
      <Win from={L6} to={INF}>
        <EqSplit x={200} y={290} size={60} parts={[[T`\text{factors of}`, w(5, 'factors')], [T`200`, w(5, 'hundred')]]} />
        <Label x={720} y={290} start={w(5, 'fifty')} center={false} size={52} color={C.muted}>first + last &gt; 2</Label>
        {big.map((v, k) => (
          <Dot key={v} x={260 + k * 160} y={450} d={110} size={50} text={v} start={cAt[k]} color={VIO} soft ring={v >= 20 && f >= w(6, 'long') ? RED : VIO} strike={v >= 20 ? w(6, 'long') + (v - 20) / 6 : undefined} />
        ))}
        <EqSplit x={200} y={620} size={60} parts={[[T`20 \text{ numbers}`, w(6, 'twenty')], [T`\to \text{step} < 1`, w(6, 'smaller')]]} color={RED} />
      </Win>
      <div style={{ display: 'none' }}>{L3 + L5 + L7}</div>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; m1?: number; m2?: number; m3?: number }> = ({ w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const sz = 52;
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A list starts with {mk(m1, <Tex tex="1" size={sz} />)} and climbs by the same positive whole-number step. It adds up to {mk(m2, <Tex tex="120" size={sz} />)}. It has {mk(m3, <>at least <Tex tex="2" size={sz} /> numbers</>)}. How many such lists are there?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const st = [0, 1, 2, 3, 4, 5].map((k) => 20 + k * 6);
  return (
    <>
      <Chip x={60} y={640} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard w={1060} m1={wd(scene, 0, 'one')} m2={wd(scene, 0, 'hundred')} m3={wd(scene, 1, 'two')} />
      <Stair x0={1260} base={560} s={0.5} starts={st} labels={0} />
      <TotalPill cx={1560} cy={640} start={wd(scene, 0, 'hundred')} total="120" size={56} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={720} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1240} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const FACT = [4, 5, 6, 10, 12];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const gAt = [w(3, 'two'), w(3, 'three'), w(3, 'eight'), w(3, 'fifteen')];
  const sAt = [w(3, 'eighteen'), w(3, 'thirty-nine'), w(3, 'four'), w(3, 'one', 1)];
  const sVal = ['118', '39', '4', '1'];
  return (
    <>
      <EqSplit x={100} y={160} size={60} parts={[[T`2 \times 120 =`, w(0, 'double')], [T`240`, w(0, 'forty')]]} />
      <EqSplit x={100} y={250} size={60} parts={[[T`\text{length} \times`, w(0, 'length')], [T`(\text{first} + \text{last})`, w(0, 'first')], [T`= 240`, w(0, 'makes')]]} />
      <EqSplit x={100} y={345} size={60} parts={[[T`1 + 2 + \dots +`, w(1, 'one')], [T`15`, w(1, 'fifteen')], [T`= 120`, w(1, 'twenty')]]} />
      <Chip x={1250} y={340} start={w(1, 'fifteen', 1, -4)} color={GRN} soft size={52}><Tex tex={T`\text{length} \le 15`} size={56} color={GRN} /></Chip>
      <Label x={100} y={440} start={w(2, 'factors')} center={false} size={52} color={C.muted}>factors of 240 up to 15: 2, 3, 4, 5, 6, 8, 10, 12, 15</Label>
      {FACT.map((v, k) => (
        <Dot key={v} x={150 + k * 150} y={565} d={100} size={54} text={v} start={w(2, ['four', 'five', 'six', 'ten', 'twelve'][k])} color="#7d869a" strike={w(2, 'aren\'t') + k * 4} />
      ))}
      <Label x={150} y={635} start={w(2, 'factors')} center={false} size={48} color={C.muted}>steps not whole</Label>
      {gAt.map((s, k) => (
        <div key={k}>
          <Dot x={1010 + k * 230} y={565} d={110} size={60} text={[2, 3, 8, 15][k]} start={s} color={OK} />
          <Label x={1010 + k * 230} y={645} start={sAt[k]} size={52} color={VIO}>{`step ${sVal[k]}`}</Label>
        </div>
      ))}
      <CountBadge cx={960} cy={800} text="4 lists" start={L5 + 4} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L2 + L3 + L4 + f}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={260} y={200} w={1400} h={520} start={0} color={GRN} />
        <Label x={960} y={250} start={w(0, 'split')} size={64} weight={900}>List = ones + steps</Label>
        <Blk x={760} y={380} color={GRN} start={w(0, 'ones')} w={180} label="1" />
        <Blk x={960} y={380} color={VIO} start={w(0, 'steps')} w={180} />
        <Label x={960} y={540} start={w(0, 'keep')} size={56} weight={900} color={GRN}>Keep the lengths where</Label>
        <Label x={960} y={610} start={w(0, 'keep', 0, 12)} size={56} weight={900} color={GRN}>the step is whole</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Card x={260} y={200} w={1400} h={520} start={L2} color={VIO} />
        <Label x={960} y={260} start={w(1, 'pairing')} size={64} weight={900}>Pair the ends</Label>
        <Label x={960} y={400} start={w(1, 'length')} size={60} weight={900} color={VIO}>length is a factor of</Label>
        <EqSplit x={960} y={510} center size={72} parts={[[T`2 \times \text{total}`, w(1, 'double')]]} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy climbing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-bound': Bound,
  'sol1-test': Test,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the staircase of bars with "+?" rises. No count, no lists, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Equal', 'Steps', <span key="u" style={{ color: RED }}>Only?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <Stair x0={10} base={470} s={0.78} still ls={0.9} />
      <div style={{ position: 'absolute', left: 190, top: 500, background: GRN, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>= 100</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
