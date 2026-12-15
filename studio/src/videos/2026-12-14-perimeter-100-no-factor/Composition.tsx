import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-perimeter-100-no-factor';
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
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

const va = vc('a');
const GREY = '#6b7385';

// ---------- the rectangle figure (schematic, off-scale: no numeric side lengths) ----------
const RW = 640, RH = 300;
const rot2 = (x: number, y: number, deg: number): [number, number] => {
  const r = (deg * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};
const SideLabel: React.FC<{ x: number; y: number; size: number; children: React.ReactNode }> = ({ x, y, size, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', fontSize: size, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: 1 }}>{children}</div>
);
const PillBox: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 30px', fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
/** One plain rectangle with sides a (top) and b (right). `lit` = frames at which top, right, bottom, left light up; `dot` = [from, to] travel of a dot around it. */
const RectFig: React.FC<{ cx: number; cy: number; s?: number; rot?: number; start?: number; end?: number; lit?: number[]; dot?: [number, number]; labelSize?: number; labels?: string[]; labelStart?: number; q?: boolean }> = ({
  cx, cy, s = 1, rot = 0, start = 0, end = INF, lit = [], dot, labelSize = 80, labels = ['a', 'b'], labelStart = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = RW * s, h = RH * s;
  const [ax, ay] = rot2(0, -(h / 2 + 50), rot);
  const [bx, by] = rot2(w / 2 + 46, 0, rot);
  const bar = (k: number, st: React.CSSProperties) => {
    const t = lit[k];
    if (t === undefined) return null;
    return <div key={k} style={{ position: 'absolute', background: AMB, borderRadius: 6, opacity: ease(f, t, 6), ...st }} />;
  };
  let dp: [number, number] | null = null;
  if (dot) {
    const p = Math.min(4, Math.max(0, ((f - dot[0]) / (dot[1] - dot[0])) * 4));
    const k = Math.min(3, Math.floor(p)), u = p - k;
    const pts: [number, number][] = [[0, 0], [w, 0], [w, h], [0, h], [0, 0]];
    dp = [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u];
    if (f < dot[0] || f > dot[1] + 8) dp = null;
  }
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', border: '6px solid #333333', background: 'rgba(12,194,129,0.12)', borderRadius: 6, transform: `rotate(${rot}deg)` }}>
        {bar(0, { left: -6, top: -9, width: w, height: 12 })}
        {bar(1, { left: w - 12, top: -6, width: 12, height: h })}
        {bar(2, { left: -6, top: h - 15, width: w, height: 12 })}
        {bar(3, { left: -9, top: -6, width: 12, height: h })}
        {dp && <div style={{ position: 'absolute', left: dp[0] - 6 - 20, top: dp[1] - 6 - 20, width: 40, height: 40, borderRadius: '50%', background: RED, boxShadow: '0 3px 10px rgba(0,0,0,0.3)' }} />}
      </div>
      <div style={{ opacity: ease(f, Math.max(start, labelStart), 10) }}>
        <SideLabel x={cx + ax} y={cy + ay} size={labelSize}>{labels[0]}</SideLabel>
        <SideLabel x={cx + bx} y={cy + by} size={labelSize}>{labels[1]}</SideLabel>
      </div>
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; mA?: number; mB?: number; m2?: number; m3?: number; start?: number }> = ({
  x = 60, y = 120, w, sz = 48, mA = INF, mB = INF, m2 = INF, m3 = INF, start = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      How many rectangles with {mk(mA, 'whole-number side lengths')} have {mk(mB, 'perimeter 100')} and {mk(m2, 'side lengths with no common factor greater than 1')}? {mk(m3, 'Count a rectangle and the same rectangle turned sideways as one.')}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      Same question, perimeter 42: whole-number sides, no common factor greater than 1, sideways counts once. How many?
    </div>
  );
};
const CHOICES = ['8', '10', '12', '20', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number; pad?: string; wrap?: number }> = ({
  x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF, gap = 18, pad = '8px 24px', wrap,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: wrap ? 'wrap' : 'nowrap', width: wrap, gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: pad, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 5x5 table of pairs ----------
type TS = { appear?: number; strike?: number; glow?: number; hi?: number; fade?: number };
const Table: React.FC<{ x0: number; y0: number; cw: number; ch?: number; gx?: number; gy?: number; st: (a: number) => TS; dim?: number; start?: number; end?: number; size?: number }> = ({
  x0, y0, cw, ch = 100, gx = 14, gy = 14, st, dim = 1, start = 0, end = INF, size = 48,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 25 }, (_, k) => {
        const a = k + 1, b = 50 - a;
        const s = st(a);
        const ap = s.appear ?? start;
        if (f < ap) return null;
        const sk = ease(f, s.strike ?? INF, 12);
        const gl = f >= (s.glow ?? INF);
        const hi = f >= (s.hi ?? INF) && !gl;
        const fd = ease(f, s.fade ?? INF, 12);
        const x = x0 + (k % 5) * (cw + gx), y = y0 + Math.floor(k / 5) * (ch + gy);
        const col = gl ? OK : sk > 0 ? RED : hi ? AMB : '#cfd4e2';
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: cw, height: ch, boxSizing: 'border-box', borderRadius: 22, background: gl ? 'rgba(33,196,93,0.16)' : '#fff', border: `${gl || hi || sk > 0 ? 6 : 4}px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap',
            opacity: ease(f, ap, 6) * (1 - 0.65 * Math.max(sk, fd)), transform: `scale(${Math.min(1, pop(f, ap))})`, boxShadow: gl ? '0 0 22px rgba(33,196,93,0.55)' : '0 3px 10px rgba(30,40,80,0.08)' }}>
            <span style={{ color: VIO }}>{a}</span><span style={{ color: C.muted }}>×</span><span style={{ color: C.ink }}>{b}</span>
            {sk > 0.08 && <div style={{ position: 'absolute', left: 10, top: ch / 2 - 5, width: (cw - 20) * sk, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
    </div>
  );
};

const Stamp: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; rot?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color = RED, size = 64, rot = -6, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${1.6 - 0.6 * Math.min(1, p)})`, opacity: ease(f, start, 5) * (1 - ease(f, end - 7, 7)), border: `7px solid ${color}`, color, borderRadius: 18, padding: '2px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.9)' }}>{children}</div>
  );
};

/** A dashed empty answer box that fills with `value` at `fill`. */
const AnsBox: React.FC<{ x: number; y: number; start: number; fill?: number; value: string; w?: number; end?: number }> = ({ x, y, start, fill = INF, value, w = 130, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= fill;
  const p = on ? pop(f, fill) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : C.muted}`, background: on ? OK : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.12, p)})` }}>
      {on ? value : ''}
    </div>
  );
};

const Suspect: React.FC<{ x: number; y: number; n: string; start: number; end?: number; color?: string; w?: number }> = ({ x, y, n, start, end = INF, color = AMB, w = 240 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `6px solid ${color}`, borderRadius: 24, padding: '6px 10px', textAlign: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>suspect</div>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05, color }}>{n}</div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slip = wf(scene, 0, 'twenty five');
  const trap = wf(scene, 0, 'trap');
  return (
    <>
      <RectFig cx={760} cy={400} s={1} />
      <PillBox x={760} y={640} start={0}>perimeter = 100</PillBox>
      <div style={{ position: 'absolute', left: 1330, top: 270, width: 440, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 14, padding: '14px 30px', textAlign: 'center', transform: `rotate(5deg) scale(${Math.min(1.1, pop(f, slip))})`, opacity: ease(f, slip, 5), boxShadow: '0 8px 22px rgba(30,40,80,0.18)', fontWeight: 900, color: RED, fontSize: 72, whiteSpace: 'nowrap' }}>
        Indra: 25
      </div>
      <Stamp x={1550} y={470} start={trap} size={84} rot={-8}>trap?</Stamp>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const rotAt = wf(scene, 3, 'turned sideways');
  const rot = 90 * ease(f, rotAt, 22);
  const pulses = [wf(scene, 4, 'eight'), wf(scene, 4, 'ten'), wf(scene, 4, 'twelve'), wf(scene, 4, 'twenty'), wf(scene, 4, 'or twenty', 1)];
  const cx = 760 + (370 - 760) * k;
  const cy = 400 + (380 - 400) * k;
  return (
    <>
      <RectFig cx={cx} cy={cy} s={1 - 0.4 * k} rot={rot} labelSize={80 - 16 * k} />
      <PillBox x={370} y={690} start={0}>perimeter = 100</PillBox>
      <QCard x={760} y={130} w={1100} start={0} mA={wf(scene, 1, 'whole number')} mB={wf(scene, 1, 'perimeter')} m2={wf(scene, 2, 'no common factor')} m3={wf(scene, 3, 'a rectangle')} />
      <ChoiceRow x={760} y={600} pulses={pulses} start={0} />
      <Chip x={370} y={108} center start={rotAt + 24} color={GRN} size={50}>= same one</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a0 = wf(scene, 0, 'going');
  const a1 = wf(scene, 0, 'twice');
  const span = a1 - a0;
  return (
    <>
      <RectFig cx={470} cy={380} s={0.95} labelSize={80} lit={[a0 + span * 0.25, a0 + span * 0.5, a0 + span * 0.75, a0 + span]} dot={[a0, a1]} />
      <PillBox x={470} y={600} start={0}>perimeter = 100</PillBox>
      <Label x={1000} y={130} center={false} size={56} color={GRN} weight={900} start={wf(scene, 0, 'call the')}>What we know</Label>
      <Eq x={1000} y={225} start={wf(scene, 0, 'twice')} tex={T`2${vc('a')} + 2${vc('b')} = 100`} size={64} />
      <EqSplit x={1000} y={330} size={64} parts={[[T`${vc('a')} + ${vc('b')} =`, wf(scene, 0, 'plus')], [T`50`, wf(scene, 0, 'fifty')]]} lastColor={GRN} />
      <Label x={1000} y={450} center={false} w={860} size={48} start={wf(scene, 1, 'no common factor')}>common factor: divides both <V>a</V> and <V>b</V></Label>
      <Chip x={1000} y={540} start={wf(scene, 1, 'only one')} color={GRN} soft size={50}>only 1 is allowed</Chip>
      <Chip x={1000} y={650} start={wf(scene, 2, 'nine and fourteen')} color={OK} soft size={48}>9, 14: share nothing</Chip>
      <Chip x={1000} y={745} start={wf(scene, 2, 'nine and twelve')} color={RED} soft size={48}>9, 12: share 3</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} y={110} />
    <ChoiceRow x={60} y={370} start={0} />
    <RectFig cx={330} cy={640} s={0.5} labelSize={64} />
    <PillBox x={330} y={745} start={0}>perimeter = 100</PillBox>
    <Countdown scene={scene} seconds={5} x={1560} y={610} tick={TICK} />
  </>
);

// ---------- solution 1: the list ----------
const SolList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = wf(scene, 0, 'goes');
  const s1 = wf(scene, 0, 'twenty five', 0, 4);
  const L3 = at(scene, 2);
  const ap = (a: number) => Math.round(s0 + ((s1 - s0) * (a - 1)) / 24);
  const i1 = wf(scene, 1, 'one'), i2 = wf(scene, 1, 'two'), i25 = wf(scene, 1, 'way');
  const cur = Math.max(1, Math.min(25, 1 + Math.round(((f - s0) / (s1 - s0)) * 24)));
  const rot = 90 * ease(f, wf(scene, 2, 'turned') - 4, 22);
  const hi = (a: number) => (a === 1 ? i1 : a === 2 ? i2 : a === 25 ? i25 : INF);
  return (
    <>
      <Table x0={160} y0={130} cw={300} ch={100} st={(a) => ({ appear: ap(a), hi: hi(a) })} />
      <Label x={160} y={735} center={false} size={56} color={VIO} weight={900} start={s0} end={L3}>
        <span>a = {cur}</span><span style={{ color: C.muted }}> (up to 25)</span>
      </Label>
      <div style={{ position: 'absolute', left: 220 - 60, top: 775 - 28, width: 120, height: 56, opacity: ease(f, L3, 10), transform: `rotate(${rot}deg)`, boxSizing: 'border-box', border: '6px solid #333', background: 'rgba(12,194,129,0.12)', borderRadius: 6 }} />
      <Label x={330} y={748} center={false} size={50} color={C.ink} start={wf(scene, 2, 'turned')}>turned sideways = already listed</Label>
      <Chip x={1420} y={740} start={wf(scene, 2, 'twenty five', 0, 0, 1)} color={GRN} size={56}>25 rows</Chip>
    </>
  );
};

// ---------- solution 1: why only 2 and 5 ----------
const SolWhy: SceneComponent = ({ scene }) => {
  const f50 = sq(scene, 1, 'fifty two five five');
  return (
    <>
      <Table x0={160} y0={130} cw={300} st={() => ({ appear: 0 })} dim={0.08} />
      <Label x={700} y={130} size={56} start={wf(scene, 0, 'three divides')}><span>3 divides <V>a</V></span></Label>
      <Label x={1220} y={130} size={56} start={wf(scene, 0, 'both')}><span>3 divides <V>b</V></span></Label>
      <EqSplit x={960} y={220} center size={64} parts={[[<span key="x">→ 3 divides <V>a</V> + <V>b</V> =</span>, wf(scene, 0, 'also')], [T`50`, wf(scene, 0, 'fifty')]]} lastColor={GRN} />
      <EqSplit x={960} y={320} center size={64} parts={[[T`50 =`, f50[0]], [T`2 \times`, f50[1]], [T`5 \times`, f50[2]], [T`5`, f50[3]]]} />
      <Stamp x={1640} y={300} start={wf(scene, 1, 'three')} size={64} rot={-8}>3 ✗</Stamp>
      <Card x={210} y={430} w={1500} h={120} start={wf(scene, 2, 'any common')} color={OK} />
      <Label x={960} y={456} size={52} weight={800} start={wf(scene, 2, 'any common')}>Any common factor of <V>a</V> and <V>b</V> also divides 50.</Label>
      <Suspect x={600} y={580} n="2" start={wf(scene, 3, 'two')} />
      <Suspect x={1000} y={580} n="5" start={wf(scene, 3, 'and five', 1)} />
      <Label x={960} y={785} size={48} color={C.muted} start={wf(scene, 3, 'bigger')}>10 = 2 × 5, 25 = 5 × 5</Label>
    </>
  );
};

// ---------- solution 1: cross out ----------
const CW = 210, X0 = 40, Y0 = 130;
const evensStrike = (scene: Scene, i: number): Record<number, number> => {
  const w = sq(scene, i, 'two four six twenty four');
  const out: Record<number, number> = { 2: w[0], 4: w[1], 6: w[2] };
  for (let a = 8; a <= 24; a += 2) out[a] = Math.round(w[2] + ((w[3] - w[2]) * (a - 6)) / 18);
  return out;
};

const SolTwo: SceneComponent = ({ scene }) => {
  const ev = evensStrike(scene, 1);
  return (
    <>
      <Table x0={X0} y0={Y0} cw={CW} st={(a) => ({ appear: 0, strike: ev[a] ?? INF })} />
      <Suspect x={1200} y={130} n="2" start={wf(scene, 0, 'suspect')} />
      <Eq x={1470} y={170} start={wf(scene, 0, 'is even')} tex={T`${va}\ \text{even}`} size={62} />
      <Eq x={1200} y={330} start={wf(scene, 0, 'fifty')} tex={T`\to\ 50 - ${va}\ \text{even}`} size={62} />
      <Chip x={1200} y={450} start={wf(scene, 1, 'twelve')} color={RED} size={64}>−12</Chip>
      <EqSplit x={1200} y={560} size={64} parts={[[T`25 - 12 =`, wf(scene, 2, 'twenty five')], [T`13`, wf(scene, 2, 'thirteen')]]} lastColor={GRN} />
      <Label x={1200} y={665} center={false} size={50} color={C.muted} start={wf(scene, 2, 'odd')}>odd rows</Label>
    </>
  );
};

const SolFive: SceneComponent = ({ scene }) => {
  const ev = evensStrike2();
  const w1 = sq(scene, 1, 'five fifteen twenty');
  const five: Record<number, number> = { 5: w1[0], 15: w1[1], 25: w1[2] };
  const L4 = at(scene, 3);
  const end3 = lineEnd(scene, 3);
  const surv = [1, 3, 7, 9, 11, 13, 17, 19, 21, 23];
  const sv = sq(scene, 4, 'one three seven nine eleven thirteen seventeen nineteen twenty twenty');
  const ch = wf(scene, 3, 'ten');
  const SX = 20;
  return (
    <>
      <Table x0={X0} y0={Y0} cw={CW} st={(a) => ({ appear: 0, fade: ev[a], strike: five[a], glow: surv.includes(a) ? L4 : INF })} />
      <Suspect x={1200} y={130} n="5" start={wf(scene, 0, 'five')} />
      <Eq x={1200} y={320} start={wf(scene, 0, 'multiple')} tex={T`${va}\ \text{multiple of}\ 5`} size={60} />
      <Eq x={1200} y={405} start={wf(scene, 0, 'so is')} tex={T`50 - ${va}\ \text{multiple of}\ 5`} size={60} />
      <Chip x={1200} y={500} start={wf(scene, 1, 'three more')} color={RED} size={64}>−3</Chip>
      <Eq x={1200} y={585} start={wf(scene, 2, 'thirteen')} tex={T`13 - 3 =`} size={64} />
      <AnsBox x={1530} y={589} start={wf(scene, 2, 'leaves')} fill={ch} value="10" />
      <ChoiceRow x={1165} y={685} size={48} gap={6} pad="4px 9px" start={ch} greenAt={ch + 6} />
      {sv.length === 10 && surv.map((a, k) => (
        <Chip key={a} x={SX + (k < 4 ? k * 118 : 4 * 118 + (k - 4) * 128)} y={780} start={sv[k]} color={OK} size={52}>{a}</Chip>
      ))}
      <Chime start={end3} />
    </>
  );
};
function evensStrike2(): Record<number, number> {
  const out: Record<number, number> = {};
  for (let a = 2; a <= 24; a += 2) out[a] = 0;
  return out;
}

// ---------- solution 2: the 7x7 grid ----------
const GX = 700, GY = 110, GC = 100, GG = 4;
const gpos = (n: number): [number, number] => [GX + ((n - 1) % 7) * (GC + GG), GY + Math.floor((n - 1) / 7) * (GC + GG)];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = wf(scene, 0, 'any number'), g1 = wf(scene, 0, 'forty nine');
  const evenAt = wf(scene, 2, 'odd');
  const m5 = sq(scene, 3, 'five fifteen twenty five thirty five forty five', 'multiples of five');
  const m5f: Record<number, number> = { 5: m5[0], 15: m5[1], 25: m5[3 - 1], 35: m5[4], 45: m5[6] };
  const goodAt = wf(scene, 4, 'twenty good');
  const L6 = at(scene, 5), L7 = at(scene, 6), L4 = at(scene, 3), L8 = at(scene, 7);
  const arcAt = wf(scene, 5, 'seven by');
  const [x7, y7] = gpos(7), [, y43] = gpos(43);
  const cx7 = x7 + GC / 2, cy43 = y43 + GC / 2;
  const good = (n: number) => n % 2 === 1 && n % 5 !== 0;
  const endR = lineEnd(scene, 6);
  const P = ease(f, arcAt, 18);
  return (
    <>
      {Array.from({ length: 49 }, (_, k) => {
        const n = k + 1;
        const ap = Math.round(g0 + ((g1 - g0) * k) / 48);
        if (f < ap) return null;
        const [x, y] = gpos(n);
        const ev = n % 2 === 0 ? ease(f, evenAt + (k % 7) * 2, 10) : 0;
        const sk = ease(f, m5f[n] ?? INF, 10);
        const gl = good(n) && f >= goodAt;
        const hot = (n === 7 || n === 43) && f >= arcAt;
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: GC, height: GC, boxSizing: 'border-box', borderRadius: 18, background: gl ? 'rgba(33,196,93,0.18)' : '#fff', border: `${gl || sk > 0 || hot ? 6 : 3}px solid ${gl ? OK : sk > 0 ? RED : hot ? AMB : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: sk > 0 ? RED : C.ink,
            opacity: ease(f, ap, 5) * (1 - 0.65 * Math.max(ev, sk)), transform: `scale(${Math.min(1, pop(f, ap))})` }}>
            {n}
          </div>
        );
      })}
      {f >= arcAt && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <path d={`M ${cx7} ${y7 - 4} V 68 Q ${cx7} 50 ${cx7 - 18} 50 H 688 Q 670 50 670 68 V ${cy43 - 18} Q 670 ${cy43} 688 ${cy43} H ${GX}`} stroke={AMB} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="2400" strokeDashoffset={2400 * (1 - P)} opacity={0.9} />
        </svg>
      )}
      {/* left panel */}
      <Win from={0} to={L4}>
        <Chip x={60} y={140} start={wf(scene, 1, 'partner')} color={VIO} soft size={64}><span style={{ fontStyle: 'italic' }}>a</span></Chip>
        <Chip x={290} y={140} start={wf(scene, 1, 'fifty minus')} color={VIO} soft size={56}><span>50 − <i>a</i></span></Chip>
        <Label x={60} y={265} center={false} w={500} size={48} start={wf(scene, 1, 'exactly')}><span><V>a</V> and 50 − <V>a</V> share a factor exactly when <V>a</V> and 50 do</span></Label>
      </Win>
      <EqSplit x={60} y={140} size={64} parts={[[T`25 - 5 =`, wf(scene, 4, 'twenty five')], [T`20`, wf(scene, 4, 'leaves twenty', 1)]]} lastColor={GRN} />
      <Win from={L6} to={INF}>
        <EqSplit x={60} y={260} size={64} parts={[[T`20 \div 2 =`, wf(scene, 5, 'halve')]]} />
        <AnsBox x={400} y={264} start={wf(scene, 5, 'halve')} fill={L7 + 2} value="10" />
        <Label x={60} y={380} center={false} size={50} color={OK} weight={900} start={wf(scene, 6, 'ten')}>rectangles</Label>
      </Win>
      {/* right panel */}
      <Chip x={1470} y={130} start={wf(scene, 2, 'twenty five')} color={VIO} soft size={52}>odd: 25</Chip>
      <Win from={wf(scene, 5, 'seven by')} to={L8}>
        <Chip x={1470} y={290} start={wf(scene, 5, 'seven by')} color={VIO} soft size={52}>7 × 43</Chip>
        <Label x={1590} y={370} size={60} start={wf(scene, 5, 'forty three', 0, 0, 1)}>=</Label>
        <Chip x={1470} y={450} start={wf(scene, 5, 'forty three', 0, 0, 1)} color={VIO} soft size={52}>43 × 7</Chip>
      </Win>
      <Card x={1450} y={440} w={430} h={310} start={L8} color={GRN} />
      <Label x={1470} y={455} center={false} w={390} size={48} start={L8}>Pick this when: the total is big, listing is slow</Label>
      <Chime start={endR} />
    </>
  );
};

// ---------- traps ----------
const TW = 880, TH = 285;
const TrapCard: React.FC<{ x: number; y: number; start: number; title: React.ReactNode; children?: React.ReactNode }> = ({ x, y, start, title, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, padding: '12px 28px', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: RED, lineHeight: 1.15 }}>{title}</div>
      {children}
    </div>
  );
};
const MiniRect: React.FC<{ w: number; h: number }> = ({ w, h }) => <div style={{ width: w, height: h, boxSizing: 'border-box', border: '5px solid #333', background: 'rgba(12,194,129,0.12)', borderRadius: 4 }} />;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const t10 = wf(scene, 4, 'ten'), t20 = wf(scene, 4, 'twenty');
  return (
    <>
      <ChoiceRow x={60} y={115} start={0} greenAt={0} gap={14} pad="4px 18px" />
      {/* E */}
      <TrapCard x={60} y={215} start={L[0]} title={<span>E: 25, every split, no factor check</span>}>
        <div style={{ position: 'absolute', left: 30, top: 100, display: 'grid', gridTemplateColumns: 'repeat(5, 26px)', gap: 5 }}>
          {Array.from({ length: 25 }, (_, k) => <div key={k} style={{ width: 26, height: 26, borderRadius: 6, background: 'rgba(239,67,67,0.18)', border: `3px solid ${RED}`, opacity: ease(f, L[0] + 20 + k, 5) }} />)}
        </div>
        <div style={{ position: 'absolute', left: 330, top: 130, opacity: ease(f, L[1], 8), transform: `rotate(-4deg) scale(${Math.min(1.1, pop(f, L[1]))})`, background: '#fff', border: `5px solid ${RED}`, borderRadius: 12, padding: '4px 22px', fontSize: 56, fontWeight: 900, color: RED }}>Indra: 25</div>
      </TrapCard>
      {/* D */}
      <TrapCard x={980} y={215} start={L[2]} title={<span>D: 20, each counted twice</span>}>
        <div style={{ position: 'absolute', left: 36, top: 110, display: 'flex', alignItems: 'center', gap: 16 }}>
          <MiniRect w={140} h={70} /><span style={{ fontSize: 56, fontWeight: 900, color: OK }}>✓</span>
          <div style={{ width: 16 }} />
          <MiniRect w={70} h={140} /><span style={{ fontSize: 56, fontWeight: 900, color: OK }}>✓</span>
        </div>
        <div style={{ position: 'absolute', left: 440, top: 130, fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.15, width: 400 }}>standing, then sideways</div>
      </TrapCard>
      {/* A */}
      <TrapCard x={60} y={525} start={L[3]} title={<span>A: 8</span>}>
        <div style={{ position: 'absolute', left: 28, top: 82, opacity: ease(f, L[3] + 8, 10) }}><Tex tex={T`25 - 12 - 5 = 8`} size={60} /></div>
        <Chip x={40} y={185} start={t10} color={RED} soft size={52}>10 ×2</Chip>
        <Chip x={290} y={185} start={t20} color={RED} soft size={52}>20 ×2</Chip>
      </TrapCard>
      {/* C */}
      <TrapCard x={980} y={525} start={L[5]} title={<span>C: 12, only evens and the square crossed out</span>}>
        <Chip x={36} y={176} start={wf(scene, 6, 'five by')} color={RED} soft size={50}>5 × 45</Chip>
        <Chip x={270} y={176} start={wf(scene, 6, 'fifteen')} color={RED} soft size={50}>15 × 35</Chip>
        <Label x={560} y={184} center={false} size={50} color={RED} start={wf(scene, 6, 'sneak')}>share 5</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <RectFig cx={370} cy={430} s={0.6} labelSize={64} />
    <PillBox x={370} y={640} start={wf(scene, 0, 'perimeter')}>perimeter = 42</PillBox>
    <VCard x={760} y={170} w={1100} start={wf(scene, 0, 'same question')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={50}>Your turn!</Chip>
    <RectFig cx={330} cy={430} s={0.55} labelSize={64} />
    <PillBox x={330} y={620} start={0}>perimeter = 42</PillBox>
    <VCard x={760} y={170} w={1100} start={0} />
    <Countdown scene={scene} seconds={5} x={1500} y={680} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const vc3 = wf(scene, 0, 'three times');
  const vs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const ap = sq(scene, 1, 'one ten');
  const strikes: Record<number, number> = { 3: wf(scene, 1, 'three'), 6: wf(scene, 1, 'six'), 9: wf(scene, 1, 'nine'), 7: wf(scene, 1, 'then seven', 1) };
  const surv = [1, 2, 4, 5, 8, 10];
  void f;
  return (
    <>
      <EqSplit x={60} y={140} size={64} parts={[[T`${va} + ${vc('b')} =`, wf(scene, 0, 'sides')], [T`21`, wf(scene, 0, 'twenty')]]} lastColor={GRN} />
      <EqSplit x={60} y={240} size={64} parts={[[T`21 =`, wf(scene, 0, 'which')], [T`3 \times`, vc3], [T`7`, wf(scene, 0, 'times seven', 1)]]} />
      <Suspect x={140} y={350} n="3" start={wf(scene, 0, 'suspects')} />
      <Suspect x={420} y={350} n="7" start={wf(scene, 0, 'and seven', 1)} />
      {vs.map((a) => {
        const st = ap[0] + Math.round(((ap[1] - ap[0]) * (a - 1)) / 9);
        const k = a - 1, r = Math.floor(k / 5), c = k % 5;
        const sk = ease(f, strikes[a] ?? INF, 12);
        const gl = f >= L4 && surv.includes(a);
        if (f < st) return null;
        return (
          <div key={a} style={{ position: 'absolute', left: 880 + c * 200, top: 140 + r * 120, width: 190, height: 100, boxSizing: 'border-box', borderRadius: 22, background: gl ? 'rgba(33,196,93,0.16)' : '#fff', border: `${gl || sk > 0 ? 6 : 4}px solid ${gl ? OK : sk > 0 ? RED : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap',
            opacity: ease(f, st, 6) * (1 - 0.65 * sk), transform: `scale(${Math.min(1, pop(f, st))})`, boxShadow: gl ? '0 0 22px rgba(33,196,93,0.55)' : '0 3px 10px rgba(30,40,80,0.08)' }}>
            <span style={{ color: VIO }}>{a}</span><span style={{ color: C.muted }}>×</span><span>{21 - a}</span>
            {sk > 0.08 && <div style={{ position: 'absolute', left: 10, top: 45, width: 170 * sk, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
      <EqSplit x={60} y={620} size={64} parts={[[T`10 - 4 =`, wf(scene, 2, 'ten')]]} end={INF} />
      <AnsBox x={400} y={624} start={wf(scene, 2, 'ten')} fill={L4} value="6" />
      <Label x={560} y={634} center={false} size={50} color={OK} weight={900} start={wf(scene, 3, 'six')}>rectangles</Label>
      <Chip x={880} y={420} start={wf(scene, 4, 'two by')} color={OK} soft size={50}>2 × 19</Chip>
      <Label x={880} y={510} center={false} w={980} size={50} color={C.ink} start={wf(scene, 4, 'twenty one', 0, 0, 0)}>21 is odd → 2 is not a suspect</Label>
      <Confetti x={300} y={760} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={160} y={120} w={1600} h={150} start={wf(scene, 0, 'any factor')} color={GRN} />
      <Label x={960} y={150} size={60} weight={900} start={wf(scene, 0, 'any factor')} end={L2 + 120}><span><V>a</V> + <V>b</V> = total → a shared factor divides the total</span></Label>
      <RectFig cx={420} cy={520} s={0.6} labelSize={64} start={wf(scene, 0, 'two sides')} end={L2 + 120} />
      <EqSplit x={940} y={440} size={64} parts={[[T`${va} + ${vc('b')} =`, wf(scene, 0, 'total')], [T`50`, wf(scene, 0, 'total')]]} end={L2 + 120} lastColor={GRN} />
      <EqSplit x={940} y={555} size={64} parts={[[T`50 = 2 \times 5 \times 5`, wf(scene, 0, 'divide')]]} end={L2 + 120} />
      <SignOff start={at(scene, 1, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': SolList,
  'sol1-why': SolWhy,
  'sol1-two': SolTwo,
  'sol1-five': SolFive,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook plus the plain rectangle with "?" sides. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Indra Says', <span key="u" style={{ color: RED }}>25?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ position: 'relative', width: 480, height: 640 - 340, marginTop: 20 }}>
        <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', border: '10px solid #333', background: 'rgba(12,194,129,0.14)', borderRadius: 8 }} />
        <div style={{ position: 'absolute', left: '50%', top: -88, transform: 'translateX(-50%)', fontSize: 96, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: 1 }}>?</div>
        <div style={{ position: 'absolute', right: -64, top: '50%', transform: 'translateY(-50%)', fontSize: 96, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: 1 }}>?</div>
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 56, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)', marginTop: 50, whiteSpace: 'nowrap' }}>perimeter 100</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void Sequence;
