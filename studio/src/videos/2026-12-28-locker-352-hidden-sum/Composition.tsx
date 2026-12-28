import { Fragment } from 'react';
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

export const SLUG = '2026-12-28-locker-352-hidden-sum';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number, string?];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are shown as they are. */
const Toks: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; sx?: number; gap?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, end = INF, sx = 1, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scaleX(${sx})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={col ?? color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** Plain text node (>= 48 px). */
const tx = (t: string, color?: string, s = 48) => <span style={{ fontSize: s, fontWeight: 800, color: color ?? C.ink }}>{t}</span>;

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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: [number, number] }> = ({ x, y, w, h, start, end = INF, color = RED, dim }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = dim ? 1 - 0.62 * ease(f, dim[0], 10) + 0.62 * ease(f, dim[1], 10) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * d }} />;
};

/** A group that fades in at `from` and out at `to`, optionally dimmed between `dim[0]` and `dim[1]`. */
const Win: React.FC<{ from?: number; to?: number; dim?: [number, number]; children: React.ReactNode }> = ({ from = 0, to = INF, dim, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const d = dim ? 1 - 0.62 * ease(f, dim[0], 10) : 1;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * d }}>{children}</div>;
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

/** Shows `a` until frame `at`, then `b` (the "?" turning into the answer). */
const Swap: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode }> = ({ at: t, a, b }) => {
  const f = useCurrentFrame();
  if (f < t) return <>{a}</>;
  const p = pop(f, t);
  return <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.25, 0.6 + 0.4 * p)})` }}>{b}</span>;
};

// ---------- digit tiles, number chips, the locker plate ----------
const Tile: React.FC<{ x: number; y: number; d: string; s?: number; hotAt?: number; start?: number; end?: number; led?: boolean; ring?: string }> = ({
  x, y, d, s = 110, hotAt = INF, start = 0, end = INF, led = false, ring,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const hot = f >= hotAt;
  const sc = hot ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - hotAt) / 14)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s * 1.15, boxSizing: 'border-box', borderRadius: s * 0.2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.62, fontWeight: 900,
      transform: `scale(${pop(f, start) * sc})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: hot ? VIO : led ? '#0f172a' : NEU, color: hot ? '#fff' : led ? '#ffd666' : C.ink,
      border: `${s > 100 ? 6 : 4}px solid ${ring ?? (hot ? VIO : led ? '#334155' : '#cfd4e2')}`, boxShadow: hot ? `0 0 ${14}px ${VIO}` : 'none' }}>
      {d}
    </div>
  );
};

/** A three-digit number in a pill; `hot` = index of the sum digit (purple). */
const NumChip: React.FC<{ x: number; y: number; n: string; hot?: number; start: number; end?: number; border?: string; size?: number; dashed?: boolean; drop?: number; center?: boolean; strike?: boolean }> = ({
  x, y, n, hot = -1, start, end = INF, border = C.line, size = 52, dashed = false, drop = 0, center = false, strike = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y - (1 - p) * drop, transform: `translateX(${center ? '-50%' : '0'})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `4px ${dashed ? 'dashed' : 'solid'} ${border}`, borderRadius: 20, padding: '2px 20px', fontSize: size, fontWeight: 900, letterSpacing: 3, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', color: dashed ? '#b6bccb' : C.ink }}>
      {n.split('').map((c, i) => <span key={i} style={{ color: i === hot ? VIO : undefined }}>{c}</span>)}
      {strike && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 9, marginTop: -4, borderRadius: 5, background: RED, transform: 'rotate(-6deg)' }} />}
    </div>
  );
};

/** Three small slot squares with one purple (the sum digit's place). */
const Slots: React.FC<{ x: number; y: number; hot: number; start: number; end?: number; sq?: number }> = ({ x, y, hot, start, end = INF, sq = 44 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ width: sq, height: sq, borderRadius: 10, boxSizing: 'border-box', background: i === hot ? VIO : '#fff', border: `4px solid ${i === hot ? VIO : '#b9bfd0'}` }} />)}
    </div>
  );
};

/** A locker door with a dark number plate "352" in three LED tiles. Origin top-left, 800 wide. */
const Locker: React.FC<{ left: number; top: number; scale?: number; hotAt?: number; body?: number; start?: number }> = ({ left, top, scale = 1, hotAt = INF, body = 1, start = -100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left, top, width: 800, height: 500, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 800, height: 500, borderRadius: 36, background: '#7f95b8', border: '8px solid #566c91', boxSizing: 'border-box', opacity: body }} />
      {[22, 42, 62].map((y) => <div key={y} style={{ position: 'absolute', left: 250, top: y, width: 300, height: 10, borderRadius: 5, background: '#566c91', opacity: body }} />)}
      <div style={{ position: 'absolute', left: 70, top: 90, width: 660, height: 270, borderRadius: 24, background: '#1f2a44', boxShadow: '0 10px 30px rgba(30,40,80,0.25)' }} />
      {['3', '5', '2'].map((d, i) => <Tile key={i} x={106 + i * 204} y={122} s={180} d={d} led start={-100} hotAt={i === 1 ? hotAt : INF} />)}
      <div style={{ position: 'absolute', left: 690, top: 390, width: 36, height: 84, borderRadius: 18, background: '#f2c14e', border: '6px solid #c9972a', boxSizing: 'border-box', opacity: body }} />
    </div>
  );
};

// ---------- question card and the five-choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 135, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, '3-digit numbers')} have {mk(m2, 'one digit equal to the sum of the other two digits')}, like {mk(m3, <Tex tex="352" size={sz} />)} or {mk(m4, <Tex tex="770" size={sz} />)}?
    </div>
  );
};
const CHOICES = ['96', '108', '114', '126', '144'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the place board: three columns ----------
const COLX = [45, 660, 1275];
const COLW = 590;
const HEADS = ['FIRST', 'MIDDLE', 'LAST'];
const Board: React.FC<{ start: number; act: [number, number, number]; hy?: number; bodyH: number; minis?: boolean; labels?: string[] }> = ({ start, act, hy = 135, bodyH, minis = true, labels }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (f < start) return null;
  return (
    <>
      {COLX.map((x, i) => {
        const lit = 0.38 + 0.62 * ease(f, act[i], 14);
        const by = hy + (minis ? 120 : 76);
        return (
          <div key={i} style={{ opacity: o * lit }}>
            {minis && <Slots x={x + COLW / 2 - 76} y={hy} hot={i} start={start} />}
            <div style={{ position: 'absolute', left: x, top: hy + (minis ? 56 : 0), width: COLW, textAlign: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: C.ink }}>
              {labels ? labels[i] : <>sum digit <span style={{ color: VIO }}>{HEADS[i]}</span></>}
            </div>
            <div style={{ position: 'absolute', left: x, top: by, width: COLW, height: bodyH, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `5px solid ${f >= act[i] ? (i === 0 ? GRN : i === 1 ? VIO : AMB) : C.line}` }} />
          </div>
        );
      })}
    </>
  );
};

/** Digit circles for the digit sets (sum digit purple). */
const DR = 32;
const Dots: React.FC<{ x: number; y: number; digits: number[]; starts: number[]; hot?: number; end?: number }> = ({ x, y, digits, starts, hot = -1, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {digits.map((d, i) => {
        if (f < starts[i]) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (2 * DR + 10), top: y, width: 2 * DR, height: 2 * DR, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, starts[i]))})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)),
            background: i === hot ? VIO : NEU, border: `4px solid ${i === hot ? VIO : '#cfd4e2'}`, color: i === hot ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const five = wf(scene, 0, 'five'), is = wf(scene, 0, 'is'), three = wf(scene, 0, 'three', 0, 0, 1), plus = wf(scene, 0, 'plus'), two = wf(scene, 0, 'two');
  const rare = wf(scene, 0, 'that');
  return (
    <>
      <Locker left={560} top={130} hotAt={five} />
      <Toks x={960} y={690} center size={90} parts={[['5', five, VIO], ['=', is], ['3', three], ['+', plus], ['2', two]]} />
      <div style={{ position: 'absolute', left: 1420, top: 200, width: 150, height: 150, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, rare, 8), transform: `scale(${pop(f, rare)})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['ninety-six', 'one hundred eight', 'one hundred fourteen', 'one hundred twenty-six', 'one hundred forty-four'].map((p) => wf(scene, 3, p));
  return (
    <>
      <Locker left={560 - 500 * k} top={130 + 5 * k} scale={1 - 0.55 * k} hotAt={-100} body={1 - k} />
      <Toks x={960} y={690} center size={90} end={10} parts={[['5', -50, VIO], ['=', -50], ['3', -50], ['+', -50], ['2', -50]]} />
      <QCard y={330} w={1800} sz={50} m1={wf(scene, 1, 'three-digit')} m2={wf(scene, 1, 'one digit')} m3={wf(scene, 2, 'three hundred fifty-two')} m4={wf(scene, 2, 'seven hundred seventy')} />
      <ChoiceRow x={60} y={650} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t5 = wf(scene, 0, 'five');
  const L1 = at(scene, 1);
  const t7 = wf(scene, 1, 'seven hundred seventy');
  const z1 = wf(scene, 2, 'zero'), z2 = wf(scene, 2, 'zero', 0, 0, 1);
  const blank = at(scene, 2);
  return (
    <>
      <QCard w={1800} sz={48} y={135} />
      <ChoiceRow x={60} y={395} size={48} />
      {['5', '2', '3'].map((d, i) => <Tile key={d} x={100 + i * 140} y={520} s={120} d={d} start={t5 + i * 6} end={L1} hotAt={i === 0 ? t5 + 14 : INF} />)}
      <Label x={100} y={680} start={wf(scene, 0, 'any')} end={L1} color={VIO}>the sum digit: any place</Label>
      {['7', '7', '0'].map((d, i) => <Tile key={i} x={100 + i * 140} y={520} s={120} d={d} start={t7 + i * 6} hotAt={i === 0 ? t7 + 14 : INF} />)}
      <Toks x={100} y={675} size={64} parts={[['7', wf(scene, 1, 'seven', 0, 0, 1), VIO], ['=', wf(scene, 1, 'is')], ['7', wf(scene, 1, 'seven', 0, 0, 2)], ['+', wf(scene, 1, 'plus')], ['0', wf(scene, 1, 'zero')]]} />
      <Label x={100} y={765} start={wf(scene, 1, 'repeat')} color={VIO}>a digit may repeat</Label>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 1000 + i * 160, top: 520, width: 120, height: 138, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed #b9bfd0`, background: '#fff', opacity: ease(f, blank, 10) }} />
      ))}
      <Label x={1060} y={680} center start={z1} color={RED} weight={900}>≠ 0</Label>
      {[1220, 1380].map((x) => <Label key={x} x={x} y={680} center start={z2} color={OK} weight={900}>0 OK</Label>)}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={48} y={135} />
    <ChoiceRow x={60} y={410} size={48} />
    <Locker left={100} top={540} scale={0.5} hotAt={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: place by place ----------
const Ar = <Tex tex="\rightarrow" size={48} />;
const tg = (a: string, b: string) => <span style={{ fontSize: 48, fontWeight: 800 }}>{a} {Ar} {b}</span>;

const Sol1First: SceneComponent = ({ scene }) => {
  const c = COLX[0] + 30;
  const L2 = at(scene, 1);
  return (
    <>
      <Board start={wf(scene, 0, 'sort')} act={[L2, INF, INF]} bodyH={500} />
      <Label x={c} y={265} start={wf(scene, 1, 'other')} size={50}><span style={{ color: VIO }}>first</span> = middle + last</Label>
      <Label x={c} y={322} start={wf(scene, 2, 'two ways')}>{tg('1', '2 ways')}</Label>
      <NumChip x={c} y={386} n="110" hot={0} start={wf(scene, 2, 'one hundred ten')} drop={40} />
      <NumChip x={c + 190} y={386} n="101" hot={0} start={wf(scene, 2, 'one hundred one')} drop={40} />
      <Label x={c} y={468} start={wf(scene, 2, 'three')}>{tg('2', '3 ways')}</Label>
      <Label x={c} y={526} start={wf(scene, 3, 'ten')}>… {tg('9', '10 ways')}</Label>
      <Toks x={c} y={588} parts={[[T`2 + 3 + \cdots + 10 =`, wf(scene, 3, 'two')]]} />
      <Toks x={c} y={652} size={72} parts={[[T`54`, wf(scene, 3, 'fifty-four'), '#0a9e68']]} />
    </>
  );
};

const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = COLX[0] + 30, c1 = COLX[1] + 30, c2 = COLX[2] + 30;
  const r1 = COLX[1] + 14, r2 = COLX[2] + 14;
  const mirror = wf(scene, 3, 'mirror');
  const gp = ease(f, mirror, 32);
  const gx = r1 + (r2 - r1) * gp;
  const flip = Math.abs(Math.cos(Math.PI * gp));
  const e45 = wf(scene, 3, 'forty-five', 0, 0, 1);
  return (
    <>
      <Board start={-20} act={[-20, wf(scene, 0, 'middle'), mirror]} bodyH={500} />
      <Toks x={c0} y={652} size={72} parts={[[T`54`, -50, '#0a9e68']]} />
      <Label x={c1} y={265} start={wf(scene, 0, 'now')} size={50}><span style={{ color: VIO }}>middle</span> = first + last</Label>
      <Toks x={c1} y={322} parts={[[tg('1', 'last'), wf(scene, 1, 'one')], [tx('0'), wf(scene, 1, 'zero')], [tx('to'), wf(scene, 1, 'to')], [tx('8'), wf(scene, 1, 'eight')]]} />
      <Label x={c1 + 300} y={389} start={wf(scene, 1, 'eight')} color={C.muted}>middle ≤ 9</Label>
      <Label x={c1} y={382} start={wf(scene, 1, 'nine')}>{tg('1', '9 ways')}</Label>
      <Label x={c1} y={442} start={wf(scene, 2, 'eight')}>{tg('2', '8 ways')}</Label>
      <NumChip x={c1 + 345} y={508} n="990" hot={1} start={wf(scene, 2, 'nine hundred ninety')} drop={40} />
      <Label x={c1} y={512} start={wf(scene, 2, 'nine')}>… {tg('9', '1 way')}</Label>
      <Toks x={r1} y={665} gap={4} parts={[[T`9 + 8`, wf(scene, 3, 'nine')], [T`+ \cdots + 1`, wf(scene, 3, 'down')], [T`= 45`, wf(scene, 3, 'forty-five'), '#0a9e68']]} />
      <Toks x={gx} y={665} gap={4} sx={flip} parts={[[T`9 + 8`, mirror - 1], [T`+ \cdots + 1`, mirror - 1], [T`= 45`, e45, '#0a9e68']]} />
      <Label x={c2} y={265} start={wf(scene, 3, 'last')} size={50}><span style={{ color: VIO }}>last</span> = first + middle</Label>
      <Toks x={960} y={775} center size={60} parts={[[T`54`, wf(scene, 4, 'fifty-four')], [T`{}+ 45`, wf(scene, 4, 'forty-five')], [T`{}+ 45`, wf(scene, 4, 'forty-five', 0, 0, 1)], [T`=`, wf(scene, 4, 'is')], [T`144`, wf(scene, 4, 'one hundred forty-four'), '#d98a00']]} />
      <Chip x={1330} y={768} start={wf(scene, 4, 'done')} color={AMB} size={52}>Done?</Chip>
    </>
  );
};

// ---------- solution 1: the doubles ----------
const Sol1Doubles: SceneComponent = ({ scene }) => {
  const c0 = COLX[0] + 25, c1 = COLX[1] + 25, c2 = COLX[2] + 25;
  const L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const rev = L6 + 22;
  const eq = (x: number, y: number, a: number, b: number, c: number, d: number, e: number) => (
    <Toks x={x} y={y} parts={[['7', a, VIO], ['=', b], ['7', c], ['+', d], ['0', e]]} />
  );
  return (
    <>
      <Board start={-20} act={[-20, -20, -20]} bodyH={318} />
      {/* L1 */}
      <NumChip x={c0} y={290} n="770" hot={0} start={wf(scene, 0, 'seven hundred seventy')} drop={90} border={VIO} />
      {eq(c0, 375, wf(scene, 0, 'seven', 0, 0, 1), wf(scene, 0, 'is'), wf(scene, 0, 'seven', 0, 0, 2), wf(scene, 0, 'plus'), wf(scene, 0, 'zero'))}
      {/* L2 */}
      <NumChip x={c1} y={290} n="770" hot={1} start={wf(scene, 1, 'middle')} drop={90} border={VIO} />
      {eq(c1, 375, wf(scene, 1, 'seven'), wf(scene, 1, 'is'), wf(scene, 1, 'seven', 0, 0, 1), wf(scene, 1, 'plus'), wf(scene, 1, 'zero'))}
      <Label x={c1} y={465} start={wf(scene, 1, 'counts')} color={RED} weight={900}>counted AGAIN</Label>
      {/* L3 */}
      <NumChip x={c0} y={465} n="707" hot={0} start={wf(scene, 2, 'seven hundred seven')} drop={90} border={VIO} />
      <NumChip x={c2} y={290} n="707" hot={2} start={wf(scene, 2, 'last')} drop={90} border={VIO} />
      {/* L4 */}
      <Card x={60} y={590} w={1800} h={96} start={wf(scene, 3, 'that')} end={L4} color={AMB} />
      <Label x={100} y={608} start={wf(scene, 3, 'that')} end={L4} size={52}>Counted twice when one digit is 0 and the other two match</Label>
      <Toks x={60} y={700} size={56} end={L4} parts={[[T`\text{Digits } a, b, c\text{: if } a = b + c \text{ and } b = a + c\text{, then } c = 0 \text{ and } a = b`, wf(scene, 3, 'happens')]]} />
      {/* L5 */}
      {[['110', '220', '990', 100], ['101', '202', '909', 1000]].map(([a, b, d, x], k) => {
        const s0 = k === 0 ? wf(scene, 4, 'like') : wf(scene, 4, 'like', 0, 0, 1);
        const nx = Number(x);
        return (
          <Win key={k} from={s0 - 12} to={L5}>
            <NumChip x={nx} y={600} n={a as string} hot={0} start={s0} border={GRN} />
            <NumChip x={nx + 165} y={600} n={b as string} hot={0} start={s0 + 8} border={GRN} />
            <Label x={nx + 335} y={606} start={s0 + 14} color={C.muted}>…</Label>
            <NumChip x={nx + 400} y={600} n={d as string} hot={0} start={s0 + 20} border={GRN} />
            <Chip x={nx + 590} y={598} start={s0 + 28} color={GRN} size={52}>9</Chip>
          </Win>
        );
      })}
      <Chip x={960} y={715} center start={wf(scene, 4, 'eighteen')} end={L5} color={RED} size={56}>18 counted twice</Chip>
      {/* L6 */}
      <Label x={960} y={595} center start={wf(scene, 5, 'nothing')} end={L6} color={AMB} size={56} weight={900}>never counted 3 times</Label>
      <Toks x={100} y={702} size={72} parts={[['144', wf(scene, 5, 'one hundred forty-four')], ['{}- 18', wf(scene, 5, 'eighteen')], ['=', wf(scene, 5, 'eighteen', 0, 8)], [<Swap key="s" at={rev} a={<Tex tex="?" size={72} />} b={<Tex tex="126" size={72} color={OK} />} />, wf(scene, 5, 'eighteen', 0, 8)]]} />
      {/* L7 */}
      <ChoiceRow x={60} y={592} size={48} start={L6} greenAt={rev} />
      <Confetti x={1640} y={700} start={rev} seed={5} />
      <Badge x={1640} y={700} value="126" start={rev} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: digit sets ----------
/** "(1,2) … (1,8) → 7 pairs"; t = frames of first pair, last pair, count. */
const PairRow: React.FC<{ x: number; y: number; a: string; b?: string; n: string; t: [number, number, number] }> = ({ x, y, a, b, n, t }) => (
  <>
    <Toks x={x} y={y} parts={b ? [[tx(a), t[0]], [tx(`… ${b}`), t[1]]] : [[tx(a), t[0]]]} />
    <Toks x={x + 290} y={y} parts={[[tx('→', C.muted), t[2]], [tx(n, '#0a9e68'), t[2]]]} />
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const c0 = COLX[0] + 30, c1 = COLX[1] + 30, c2 = COLX[2] + 30;
  const L2 = at(scene, 1), L5 = at(scene, 4), L7 = at(scene, 6), L4 = at(scene, 3), L11 = at(scene, 10) + 20;
  const rev = at(scene, 9) + 12;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const orders: [string, number][] = [['123', 2], ['132', 1], ['213', 2], ['231', 1], ['312', 0], ['321', 0]];
  const set224 = [w(4, 'two'), w(4, 'two', 0, 0, 1), w(4, 'four')];
  return (
    <>
      <Win from={-20} to={L11}>
        <Board start={-20} act={[L2, L5, L7]} hy={200} bodyH={470} minis={false} labels={['different digits', 'a digit with itself', 'with zero']} />
        {/* L1 */}
        <Toks x={960} y={135} center size={56} parts={[[tx('small', GRN, 56), w(0, 'smaller')], [tx('+', undefined, 56), w(0, 'digits')], [tx('small', GRN, 56), w(0, 'digits', 0, 6)], [tx('= big', VIO, 56), w(0, 'sum')], [tx('≤ 9', undefined, 56), w(0, 'nine')]]} />
        {/* L2: bin 1 */}
        {/* L3 */}
        <Win from={-20} to={L4}>
          <PairRow x={c0} y={295} a="(1,2)" b="(1,8)" n="7 pairs" t={[w(1, 'two', 0, 0, 1), w(1, 'eight'), w(1, 'seven')]} />
          <PairRow x={c0} y={355} a="(2,3)" b="(2,7)" n="5 pairs" t={[w(2, 'three'), w(2, 'seven'), w(2, 'five')]} />
          <PairRow x={c0} y={415} a="(3,4)" b="(3,6)" n="3 pairs" t={[w(2, 'three', 0, 0, 1), w(2, 'three', 0, 0, 1), w(2, 'three', 0, 0, 1)]} />
          <PairRow x={c0} y={475} a="(4,5)" n="1 pair" t={[w(2, 'one'), w(2, 'one'), w(2, 'one')]} />
        </Win>
        <Toks x={c0} y={540} size={56} parts={[[T`7 + 5 + 3 + 1 =`, w(2, 'one')], [T`16`, w(2, 'sixteen'), '#0a9e68']]} />
        {/* L4 */}
        <Dots x={c0} y={295} digits={[1, 2, 3]} starts={[w(3, 'three'), w(3, 'three'), w(3, 'three')]} hot={2} />
        {orders.map(([n, h], k) => (
          <NumChip key={n} x={c0 + (k % 3) * 175} y={367 + Math.floor(k / 3) * 84} n={n} hot={h} size={48} start={w(3, 'line') + k * 5} border={GRN} />
        ))}
        <Toks x={c0} y={640} parts={[[T`16 \times 6 =`, w(3, 'sixteen')], [T`96`, w(3, 'ninety-six'), '#0a9e68']]} />
        {/* L5-L6: bin 2 */}
        <Dots x={c1} y={365} digits={[2, 2, 4]} starts={set224} hot={2} />
        <Dots x={c1} y={295} digits={[1, 1, 2]} starts={[0, 1, 2].map(() => w(5, 'one'))} hot={2} />
        <Dots x={c1} y={435} digits={[3, 3, 6]} starts={[0, 1, 2].map(() => w(5, 'through', 0, 3))} hot={2} />
        <Dots x={c1} y={505} digits={[4, 4, 8]} starts={[0, 1, 2].map(() => w(5, 'four'))} hot={2} />
        {[0, 1, 2].map((i) => <Slots key={i} x={c1 + i * 190} y={590} hot={i} start={w(5, 'three', 0, 0, 0) + i * 8} sq={44} />)}
        <Toks x={c1} y={655} parts={[[T`4 \times 3 =`, w(5, 'orders')], [T`12`, w(5, 'twelve'), '#0a9e68']]} />
        {/* L7-L8: bin 3 */}
        <Dots x={c2} y={295} digits={[0, 7, 7]} starts={[w(6, 'zero', 0, 0, 2), w(6, 'seven', 0, 0, 1), w(6, 'seven', 0, 0, 2)]} hot={2} />
        <NumChip x={c2} y={380} n="077" start={w(7, 'zero')} border={RED} />
        <Strike x={c2 - 8} y={420} w={160} start={w(7, 'first')} />
        <NumChip x={c2 + 175} y={380} n="770" hot={0} start={w(7, 'seven hundred seventy')} border={OK} />
        <NumChip x={c2 + 350} y={380} n="707" hot={0} start={w(7, 'seven hundred seven')} border={OK} />
        <Toks x={c2} y={480} parts={[[T`9 \times 2 =`, w(7, 'nine')], [T`18`, w(7, 'eighteen'), '#0a9e68']]} />
        {/* L9-L10 */}
        <Toks x={960} y={770} center size={64} parts={[[T`96`, w(8, 'ninety-six')], [T`{}+ 12`, w(8, 'twelve')], [T`{}+ 18`, w(8, 'eighteen')], [T`=`, w(8, 'eighteen', 0, 8)], [<Swap key="s" at={rev} a={<Tex tex="?" size={64} />} b={<Tex tex="126" size={64} color={OK} />} />, w(8, 'comes')]]} />
        <Confetti x={960} y={770} start={rev} seed={11} />
      </Win>
      {/* L11 */}
      <Card x={160} y={250} w={1600} h={420} start={L11} color={GRN} />
      <Label x={960} y={290} center start={L11 + 4} color={GRN} size={64} weight={900}>When to use it</Label>
      <Label x={960} y={400} center start={w(10, 'when', 0, 0, 1)} size={60}>when counting by place repeats numbers,</Label>
      <Label x={960} y={500} center start={w(10, 'count')} size={64} weight={900} color={VIO}>count each set once.</Label>
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; next: number; letter: string; value: string; strikeAt: number; children: React.ReactNode }> = ({ x, y, start, next, letter, value, strikeAt, children }) => (
  <Win from={start} dim={[next, 0]}>
    <Card x={x} y={y} w={890} h={335} start={-20} color={RED} />
    <Chip x={x + 30} y={y + 14} start={start} color={RED} soft size={48}>{letter} {value}</Chip>
    <Strike x={x + 26} y={y + 56} w={105 + 33 * value.length} start={strikeAt} />
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const P = [{ x: 60, y: 135 }, { x: 970, y: 135 }, { x: 60, y: 490 }, { x: 970, y: 490 }];
  const bins: [string, number][] = [['different digits', 330], ['a digit with itself', 440], ['with zero', 245]];
  return (
    <>
      <TrapCard {...P[0]} start={L[0]} next={L[1]} letter="A" value="96" strikeAt={w(0, 'only')}>
        {bins.map(([b, bw], k) => (
          <Fragment key={b}>
            <Label x={P[0].x + 30} y={P[0].y + 112 + k * 70} start={k === 0 ? w(0, 'different') : w(0, 'no')} color={k === 0 ? OK : C.muted}>{b}</Label>
            {k > 0 && <Strike x={P[0].x + 24} y={P[0].y + 112 + k * 70 + 28} w={bw} start={w(0, 'zero')} />}
          </Fragment>
        ))}
      </TrapCard>
      <TrapCard {...P[1]} start={L[1]} next={L[3]} letter="B" value="108" strikeAt={w(1, 'leaves')}>
        <Toks x={P[1].x + 30} y={P[1].y + 125} end={L[2]} parts={[[T`96 + 12 = 108`, w(1, 'ninety-six')]]} />
        <Dots x={P[1].x + 30} y={P[1].y + 235} digits={[0, 7, 7]} starts={[w(1, 'leaves'), w(1, 'leaves'), w(1, 'leaves')]} hot={2} end={L[2]} />
        <Strike x={P[1].x + 22} y={P[1].y + 266} w={230} start={w(1, 'zero')} end={L[2]} />
        <NumChip x={P[1].x + 30} y={P[1].y + 125} n="770" hot={0} start={w(2, 'seven hundred seventy')} border={OK} />
        <Label x={P[1].x + 300} y={P[1].y + 131} start={w(2, 'question')} color={C.muted}>from the question</Label>
        <Label x={P[1].x + 30} y={P[1].y + 235} start={w(2, 'zero')} color={OK} weight={900} size={56}>0 OK</Label>
      </TrapCard>
      <TrapCard {...P[2]} start={L[3]} next={L[4]} letter="C" value="114" strikeAt={w(3, 'leaves')}>
        <Toks x={P[2].x + 30} y={P[2].y + 125} parts={[[T`96 + 18 = 114`, w(3, 'ninety-six')]]} />
        <Dots x={P[2].x + 30} y={P[2].y + 235} digits={[2, 2, 4]} starts={[w(3, 'like'), w(3, 'like'), w(3, 'like')]} hot={2} />
        <Strike x={P[2].x + 22} y={P[2].y + 266} w={230} start={w(3, 'four')} />
      </TrapCard>
      <TrapCard {...P[3]} start={L[4]} next={INF} letter="E" value="144" strikeAt={w(4, 'forgets')}>
        <Toks x={P[3].x + 30} y={P[3].y + 125} parts={[[T`54 + 45 + 45 = 144`, w(4, 'forgets')]]} />
        <NumChip x={P[3].x + 30} y={P[3].y + 225} n="770" hot={0} start={w(4, 'seven hundred seventy')} border={RED} />
        <NumChip x={P[3].x + 215} y={P[3].y + 225} n="770" hot={1} start={w(4, 'seven hundred seventy', 0, 12)} border={RED} />
        <Label x={P[3].x + 410} y={P[3].y + 230} start={w(4, 'seven hundred seventy', 0, 20)} color={RED} weight={900} size={56}>×2</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Same rule, {mk(m1, 'every digit 0 to 7')}. {mk(m2, 'How many three-digit numbers have one digit equal to the sum of the other two?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const t = wf(scene, 1, 'three-digit');
  return (
    <>
      <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={160} y={250} w={1600} sz={60} m1={wf(scene, 0, 'seven')} m2={wf(scene, 1, 'how')} />
      {['?', '?', '?'].map((d, i) => <Tile key={i} x={750 + i * 150} y={620} d={d} s={120} start={t + i * 5} />)}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={-20} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={250} w={1280} sz={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const c0 = COLX[0] + 30, c1 = COLX[1] + 30, c2 = COLX[2] + 30;
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4), L6 = at(scene, 6);
  const rev = L6 + 8;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Win from={-20} to={L6}>
        <Board start={-20} act={[L1, L3, L4]} hy={200} bodyH={470} minis={false} labels={['different digits', 'a digit with itself', 'with zero']} />
        <Toks x={960} y={135} center size={56} parts={[[tx('small', GRN, 56), w(0, 'digit')], [tx('+', undefined, 56), w(0, 'sets')], [tx('small', GRN, 56), w(0, 'again')], [tx('= big', VIO, 56), w(0, 'big')], [tx('≤ 7', undefined, 56), w(0, 'seven')]]} />
        {/* L2: bin 1 */}
        <PairRow x={c0} y={295} a="(1,2)" b="(1,6)" n="5 pairs" t={[w(1, 'two'), w(1, 'six'), w(1, 'five')]} />
        <PairRow x={c0} y={365} a="(2,3)" b="(2,5)" n="3 pairs" t={[w(1, 'three'), w(1, 'five', 0, 0, 1), w(1, 'three', 0, 0, 1)]} />
        <PairRow x={c0} y={435} a="(3,4)" n="1 pair" t={[w(2, 'four'), w(2, 'four'), w(2, 'four')]} />
        <Toks x={c0} y={540} parts={[[T`5 + 3 + 1 =`, w(2, 'nine')], [T`9`, w(2, 'nine', 0, 8), '#0a9e68']]} />
        <Toks x={c0} y={620} parts={[[T`9 \times 6 =`, w(2, 'six')], [T`54`, w(2, 'fifty-four'), '#0a9e68']]} />
        {/* L4: bin 2 */}
        <Dots x={c1} y={295} digits={[1, 1, 2]} starts={[0, 1, 2].map(() => w(3, 'one'))} hot={2} />
        <Dots x={c1} y={365} digits={[2, 2, 4]} starts={[0, 1, 2].map(() => w(3, 'two'))} hot={2} />
        <Dots x={c1} y={435} digits={[3, 3, 6]} starts={[0, 1, 2].map(() => w(3, 'three'))} hot={2} />
        <Toks x={c1} y={540} parts={[[T`3 \times 3 =`, w(3, 'orders')], [T`9`, w(3, 'nine'), '#0a9e68']]} />
        {/* L5: bin 3 */}
        <Toks x={c2} y={295} parts={[[tx('0 with 1'), w(4, 'one')], [tx('… 7'), w(4, 'seven')]]} />
        <Chip x={c2} y={365} start={w(4, 'seven', 0, 0, 1)} color={GRN} size={52}>7 sets</Chip>
        <Toks x={c2} y={540} parts={[[T`7 \times 2 =`, w(4, 'orders')], [T`14`, w(4, 'fourteen'), '#0a9e68']]} />
      </Win>
      <Toks x={960} y={770} center size={64} parts={[[T`54`, w(5, 'fifty-four')], [T`{}+ 9`, w(5, 'nine')], [T`{}+ 14`, w(5, 'fourteen')], [T`=`, w(5, 'fourteen', 0, 8)], [<Swap key="s" at={rev} a={<Tex tex="?" size={64} />} b={<Tex tex="77" size={64} color={OK} />} />, w(5, 'comes')]]} />
      <Confetti x={960} y={420} start={rev} seed={9} />
      <Badge x={960} y={420} value="77" start={rev} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const sign = wf(scene, 2, 'happy', 0, -4);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const bins: [string, number][] = [['different digits', 60], ['a digit with itself', 680], ['with zero', 1300]];
  return (
    <>
      <Label x={960} y={190} center start={wf(scene, 0, 'count')} end={L1} size={64} weight={900}>Count each place where the rule can hold,</Label>
      <Label x={960} y={290} center start={wf(scene, 0, 'then')} end={L1} size={64} weight={900} color={GRN}>then take away what you counted twice.</Label>
      {[0, 1, 2].map((i) => <Slots key={i} x={606 + i * 250} y={450} hot={i} start={wf(scene, 0, 'place') + i * 8} end={L1} sq={64} />)}
      <Chip x={960} y={580} center start={wf(scene, 0, 'take')} end={L1} color={AMB} size={60}>− counted twice</Chip>
      <Win from={L1} to={L2}>
        {bins.map(([b, x], k) => (
          <div key={b} style={{ position: 'absolute', left: x, top: 330, width: 560, height: 130, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `5px solid ${[GRN, VIO, AMB][k]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{b}</div>
        ))}
        <Label x={960} y={540} center start={wf(scene, 1, 'once')} size={64} weight={900} color={VIO}>each set once, then its orders</Label>
      </Win>
      <Locker left={560} top={140} hotAt={wf(scene, 2, 'hidden')} start={wf(scene, 2, 'locker')} />
      <Toks x={960} y={680} center size={80} parts={[['5', wf(scene, 2, 'hidden'), VIO], ['=', wf(scene, 2, 'hidden')], ['3', wf(scene, 2, 'sum')], ['+', wf(scene, 2, 'sum')], ['2', wf(scene, 2, 'sum')]]} />
      <SignOff start={sign} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': Sol1First,
  'sol1-middle': Sol1Middle,
  'sol1-doubles': Sol1Doubles,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the locker plate 352 with the 5 purple. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["What's the", <span key="u" style={{ color: RED }}>Secret?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Locker left={4} top={60} scale={0.82} hotAt={-100} />
    </div>
  </ThumbFrame>
);

export type { Scene };
