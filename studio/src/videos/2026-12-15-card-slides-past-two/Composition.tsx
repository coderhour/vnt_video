import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-card-slides-past-two';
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
const BLUE = C.blue;
const NAVY = '#1f2a5c';
const FELT = '#2f8f5d';
const MUTE = '#5b6479';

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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

// ---------- small building blocks ----------
const fade = (f: number, from: number, to: number) => ease(f, from, 10) * (1 - ease(f, to - 7, 7));

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number, number?];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, e], i) => {
        if (e !== undefined && f >= e) return null;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8) * (e !== undefined ? 1 - ease(f, e - 5, 5) : 1), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; border?: number }> = ({ x, y, w, h, start, end = INF, color = RED, border = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `${border}px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const Padlock: React.FC<{ x: number; y: number; size?: number; from: number; to?: number; color?: string; breakAt?: number }> = ({ x, y, size = 64, from, to = INF, color = MUTE, breakAt = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const b = ease(f, breakAt, 18);
  const shake = f >= breakAt && f < breakAt + 8 ? Math.sin(f * 2.4) * 5 : 0;
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 64 77" style={{ position: 'absolute', left: x - size / 2 + shake, top: y - size * 0.6 + b * 70, opacity: ease(f, from, 8) * (1 - b) * (1 - ease(f, to - 7, 7)), transform: `scale(${pop(f, from)}) rotate(${b * 25}deg)`, overflow: 'visible' }}>
      <path d={`M16 34 V22 a16 16 0 0 1 32 0 V34`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" transform={`translate(${b * -10} ${b * -16}) rotate(${b * -30} 32 22)`} />
      <rect x={6} y={32} width={52} height={40} rx={9} fill={color} />
      <circle cx={32} cy={50} r={6} fill="#fff" />
    </svg>
  );
};

// ---------- the card row ----------
const PITCH = 186, CW = 150, CH = 210, LIFT = 120;
type Mv = { at: number; i: number; dur?: number; kind?: 'first' | 'last' | 'swap' };
const applyMv = (o: number[], m: Mv) => {
  const p = [...o];
  if (m.kind === 'last') p.splice(m.i, 3, o[m.i + 2], o[m.i], o[m.i + 1]);
  else if (m.kind === 'swap') p.splice(m.i, 2, o[m.i + 1], o[m.i]);
  else p.splice(m.i, 3, o[m.i + 1], o[m.i + 2], o[m.i]);
  return p;
};
type Gold = { v: number; from: number; to?: number };
type WinR = { i: number; from: number; to: number; len?: number };
type Arc = { a: number; b: number; from: number; to?: number; color?: string; below?: boolean };
type Dim = { slots: number[]; from: number; to?: number };
const ROW7 = [1, 2, 3, 4, 5, 6, 7];

const CardRow: React.FC<{
  init?: number[]; moves?: Mv[]; cx: number; cy: number; scale?: number; start?: number; end?: number; blue?: boolean; felt?: boolean;
  wins?: WinR[]; gold?: Gold[]; arcs?: Arc[]; dims?: Dim[]; hide?: number[];
}> = ({ init = ROW7, moves = [], cx, cy, scale = 1, start = 0, end = INF, blue = false, felt = true, wins = [], gold = [], arcs = [], dims = [], hide = [] }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const n = init.length;
  let ord = init;
  let act: { m: Mv; d: number; before: number[] } | null = null;
  for (const m of moves) {
    const d = m.dur ?? 18;
    if (f >= m.at + d) ord = applyMv(ord, m);
    else { if (f >= m.at) act = { m, d, before: ord }; break; }
  }
  const before = act ? act.before : ord;
  const after = act ? applyMv(before, act.m) : ord;
  const t = act ? Math.min(1, Math.max(0, (f - act.m.at) / act.d)) : 0;
  const te = t * t * (3 - 2 * t);
  const sx = (s: number) => (s - (n - 1) / 2) * PITCH;
  const pos = (v: number) => {
    const sb = before.indexOf(v), sa = after.indexOf(v);
    const jump = act !== null && (Math.abs(sa - sb) >= 2 || (act.m.kind === 'swap' && sa > sb));
    return { x: sx(sb + (sa - sb) * te), lift: jump ? -LIFT * Math.sin(Math.PI * t) : 0, slot: sb };
  };
  const fw = (n - 1) * PITCH + CW + 80;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${scale})`, transformOrigin: '0 0', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {felt && <div style={{ position: 'absolute', left: -fw / 2, top: -CH / 2 - 40, width: fw, height: CH + 80, borderRadius: 40, background: FELT, boxShadow: 'inset 0 0 0 6px rgba(255,255,255,0.18), 0 8px 24px rgba(30,40,80,0.16)' }} />}
      {wins.map((w, k) => {
        const len = w.len ?? 3;
        const o = ease(f, w.from, 8) * (1 - ease(f, w.to - 6, 6));
        if (o <= 0) return null;
        return <div key={k} style={{ position: 'absolute', left: sx(w.i) - CW / 2 - 14, top: -CH / 2 - 14, width: (len - 1) * PITCH + CW + 28, height: CH + 28, boxSizing: 'border-box', border: `8px solid ${VIO}`, borderRadius: 28, background: VT, opacity: o }} />;
      })}
      {init.map((v) => {
        if (hide.includes(v)) return null;
        const p = pos(v);
        const g = gold.find((q) => q.v === v && f >= q.from && f < (q.to ?? INF));
        const dim = dims.some((d) => d.slots.includes(p.slot) && f >= d.from && f < (d.to ?? INF));
        return (
          <div key={v} style={{ position: 'absolute', left: p.x - CW / 2, top: -CH / 2 + p.lift, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 18, background: blue ? '#e1ecff' : '#fff', border: `${g ? 9 : 5}px solid ${g ? AMB : blue ? BLUE : '#cfd4e2'}`, boxShadow: g ? `0 0 26px ${AMB}` : p.lift ? '0 20px 28px rgba(0,0,0,0.28)' : '0 5px 10px rgba(0,0,0,0.22)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: blue ? '#244a9a' : NAVY, zIndex: p.lift ? 5 : 1, opacity: dim ? 0.45 : 1 }}>
            {v}
          </div>
        );
      })}
      {arcs.map((a, k) => {
        const o = ease(f, a.from, 8) * (1 - ease(f, (a.to ?? INF) - 6, 6));
        if (o <= 0) return null;
        const pa = pos(a.a), pb = pos(a.b);
        const dir = a.below ? 1 : -1;
        const y0 = dir * (CH / 2 + 8) + (a.below ? 0 : Math.min(pa.lift, pb.lift));
        const h = dir * (70 + Math.abs(pa.x - pb.x) * 0.22);
        return (
          <svg key={k} width={1} height={1} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o, zIndex: 8 }}>
            <path d={`M ${pa.x} ${y0} C ${pa.x} ${y0 + h}, ${pb.x} ${y0 + h}, ${pb.x} ${y0}`} fill="none" stroke={a.color ?? RED} strokeWidth={11} strokeLinecap="round" />
          </svg>
        );
      })}
    </div>
  );
};
const slotX = (n: number, cx: number, scale: number, s: number) => cx + (s - (n - 1) / 2) * PITCH * scale;

const Spots: React.FC<{ n?: number; cx: number; cy: number; scale: number; from: number; to?: number; hot?: number[] }> = ({ n = 7, cx, cy, scale, from, to = INF, hot = [] }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <>
      {Array.from({ length: n }, (_, s) => (
        <div key={s} style={{ position: 'absolute', left: slotX(n, cx, scale, s), top: cy + (CH / 2 + 40) * scale + 10, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: hot.includes(s) ? VIO : MUTE, opacity: fade(f, from + s, to) }}>
          spot {s + 1}
        </div>
      ))}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const ab = <Tex tex={T`a,\,b,\,c`} size={48} />;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 290, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      Seven cards numbered 1 to 7 lie in a row in order. A move takes {mk(m1, 'three cards that are next to each other')} and {mk(m2, 'moves the first of them to the right of the other two')}, so <i>a</i>, <i>b</i>, <i>c</i> becomes <i>b</i>, <i>c</i>, <i>a</i>. {mk(m3, 'How many different orders')} of the seven cards can be reached, {mk(m4, 'counting the starting order')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; start?: number }> = ({ x = 60, y = 130, w, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      Five cards numbered 1 to 5 lie in a row in order. A move takes three cards next to each other and slides the last one to the front, so <i>a</i>, <i>b</i>, <i>c</i> becomes <i>c</i>, <i>a</i>, <i>b</i>. How many orders can be reached?
    </div>
  );
};
const CHOICES = ['360', '720', '1260', '2520', '5040'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; end?: number; pulses?: number[]; greenAt?: number; redAt?: Record<number, number>; strikeAt?: Record<number, number> }> = ({
  x, y, start = 0, end = INF, pulses = [], greenAt = INF, redAt = {}, strikeAt = {},
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const struck = strikeAt[i] !== undefined && f >= strikeAt[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : red ? RED : MUTE, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {struck && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, marginTop: -4, borderRadius: 4, background: RED, transform: 'rotate(-3deg)', opacity: ease(f, strikeAt[i], 8) }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- order chips and grids ----------
const perms = (a: number[]): number[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const OrdChip: React.FC<{ x: number; y: number; text: string; start: number; end?: number; size?: number; hlAt?: number; on?: boolean; padX?: number }> = ({ x, y, text, start, end = INF, size = 64, hlAt = INF, on = false, padX = 24 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const hl = f >= hlAt;
  const col = hl ? (on ? OK : '#aab0bf') : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: fade(f, start, end) * (hl && !on ? 0.5 : 1), whiteSpace: 'nowrap', background: hl && on ? 'rgba(33,196,93,0.16)' : '#fff', color: col, border: `5px solid ${hl ? (on ? OK : '#d5d9e4') : '#cfd4e2'}`, borderRadius: 18, padding: `4px ${padX}px`, fontSize: size, fontWeight: 900, letterSpacing: 2, boxShadow: hl && on ? `0 0 18px rgba(33,196,93,0.45)` : '0 3px 10px rgba(30,40,80,0.08)' }}>
      {text}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = wf(scene, 0, 'slide');
  return (
    <>
      <Label x={960} y={170} start={6} size={64} weight={900}>Dashiell's card game</Label>
      <CardRow cx={960} cy={470} wins={[{ i: 2, from: s - 12, to: s + 62 }]} moves={[{ at: s, i: 2, dur: 26 }, { at: s + 34, i: 2, dur: 24, kind: 'last' }]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L4 = at(scene, 3);
  const pulses = [wf(scene, 5, 'three hundred sixty'), wf(scene, 5, 'seven hundred twenty'), wf(scene, 5, 'one thousand'), wf(scene, 5, 'two thousand'), wf(scene, 5, 'five thousand')];
  return (
    <>
      <CardRow cx={960} cy={470 - 280 * k} scale={1 - 0.3 * k} wins={[{ i: 0, from: L4 + 4, to: L4 + 118 }]} moves={[{ at: L4 + 52, i: 0, dur: 30 }]} />
      <QCard y={304} w={1800} sz={48} start={8}
        m1={wf(scene, 2, 'three cards')} m2={wf(scene, 2, 'slides the first')} m3={wf(scene, 4, 'how many')} m4={wf(scene, 4, 'counting')} />
      <ChoiceRow x={96} y={724} start={20} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'moves'), b = wf(scene, 0, 'anywhere');
  return (
    <>
      <CardRow cx={520} cy={470} scale={0.6} wins={[{ i: 1, from: a - 10, to: a + 36 }, { i: 4, from: b - 10, to: b + 36 }]} moves={[{ at: a, i: 1, dur: 24 }, { at: b + 6, i: 4, dur: 24 }]} />
      <Label x={1010} y={170} start={6} size={60} weight={900} color={VIO} center={false}>What we know</Label>
      <Label x={1010} y={270} start={10} size={48} center={false} w={840}>Any number of moves, anywhere in the row</Label>
      <Label x={1010} y={440} start={wf(scene, 0, 'which', 0, -6)} size={48} center={false} w={840}>Goal: count every order that can show up (start included)</Label>
    </>
  );
};

// ---------- pauses ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={110} w={1800} sz={48} />
    <ChoiceRow x={96} y={520} />
    <CardRow cx={540} cy={750} scale={0.5} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.75)', transformOrigin: '1600px 900px' }}>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </div>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={130} w={1250} />
    <CardRow cx={700} cy={640} scale={0.9} blue init={[1, 2, 3, 4, 5]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1: smaller rows ----------
const ORD4 = perms([1, 2, 3, 4]).map((p) => p.join(''));
const REACH4 = new Set(['1234', '1342', '1423', '2143', '2314', '2431', '3124', '3241', '3412', '4132', '4213', '4321']);
const ORD3 = ['123', '132', '213', '231', '312', '321'];
const REACH3 = new Set(['123', '231', '312']);

const Sol1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const m1 = L2 + 10, m2 = wf(scene, 1, 'another', 0, 2), m3 = wf(scene, 1, 'third move', 0, 2);
  const c2 = wf(scene, 1, 'gives two', 1), c3 = wf(scene, 1, 'gives three', 1), home = wf(scene, 1, 'brings');
  const six = wf(scene, 2, 'six'), reach3 = wf(scene, 2, 'reach three', 1), half = wf(scene, 2, 'half');
  const tf = wf(scene, 3, 'twenty-four'), tw = wf(scene, 3, 'twelve'), half2 = wf(scene, 3, 'half again');
  const sevf = wf(scene, 4, 'seven factorial'), fk = wf(scene, 4, 'five thousand'), th = wf(scene, 4, "that's");
  const g = wf(scene, 5, 'two thousand', 0, 4);
  const pat = wf(scene, 6, 'pattern');
  return (
    <>
      {/* L1-L2: three cards and the column of orders */}
      <CardRow init={[1, 2, 3]} cx={520} cy={420} start={0} end={L3} wins={[{ i: 0, from: m1 - 8, to: m3 + 34 }]}
        moves={[{ at: m1, i: 0, dur: 24 }, { at: m2, i: 0, dur: 24 }, { at: m3, i: 0, dur: 24 }]} />
      <OrdChip x={1250} y={250} text="1 2 3" start={L2 + 2} end={L3} />
      <OrdChip x={1250} y={380} text="2 3 1" start={c2} end={L3} />
      <OrdChip x={1250} y={510} text="3 1 2" start={c3} end={L3} />
      <HomeArrow start={m3 + 4} end={L3} />
      <Label x={1700} y={355} start={home} end={L3} size={56} color={VIO}>home</Label>

      {/* L3: the six orders of 1, 2, 3 */}
      {ORD3.map((o, k) => (
        <OrdChip key={o} x={330 + (k % 3) * 250} y={290 + Math.floor(k / 3) * 140} text={o} start={L3 + 12 + k * 5} end={L4} hlAt={reach3} on={REACH3.has(o)} />
      ))}
      <Label x={1480} y={230} start={six} end={L4} size={64} weight={900}>6 orders</Label>
      <Label x={1480} y={340} start={reach3} end={L4} size={64} weight={900} color={OK}>3 reached</Label>
      <Chip x={1480} y={470} center start={half} end={L4} color={VIO} size={64}>Half!</Chip>

      {/* L4: the 24 orders of four cards */}
      {ORD4.map((o, k) => (
        <OrdChip key={o} x={230 + (k % 6) * 205} y={250 + Math.floor(k / 6) * 105} text={o} size={48} padX={16} start={tf + 2 + k * 2} end={L5} hlAt={tw} on={REACH4.has(o)} />
      ))}
      <Label x={1600} y={230} start={tf} end={L5} size={64} weight={900}>24 orders</Label>
      <Label x={1600} y={340} start={tw} end={L5} size={64} weight={900} color={OK}>12 reached</Label>
      <Chip x={1600} y={470} center start={half2} end={L5} color={VIO} size={64}>Half again!</Chip>

      {/* L5-L6: half of 7 factorial */}
      <EqSplit x={420} y={250} size={100} parts={[['7!', sevf], ['= 5040', fk]]} end={INF} />
      <EqSplit x={420} y={440} size={100} parts={[['5040 \\div 2 =', th], ['?', th, g], ['2520', g]]} />
      <DashBox x={380} y={420} w={1000} h={170} start={g + 20} />
      <Label x={880} y={610} start={g + 24} size={56} color={VIO}>our guess</Label>
      <Chime start={lineEnd(scene, 5)} />

      {/* L7: sticky note */}
      <StickyNote x={1180} y={610} start={pat} />
    </>
  );
};
const HomeArrow: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 22);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: fade(f, start, end) }}>
      <path d="M 1390 510 C 1560 510, 1560 250, 1400 250" fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - p)} />
      <path d="M 1420 224 L 1388 250 L 1420 276" fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.9 ? 1 : 0} />
    </svg>
  );
};
const DashBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 28, opacity: fade(f, start, end) }} />;
};
const StickyNote: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 620, boxSizing: 'border-box', background: '#ffe98a', borderRadius: 10, padding: '22px 30px', fontSize: 56, fontWeight: 900, lineHeight: 1.2, color: '#5a4300', transform: `rotate(${3 * (1 - ease(f, start, 10)) + 2}deg) scale(${pop(f, start)})`, boxShadow: '0 14px 30px rgba(30,40,80,0.22)', opacity: fade(f, start, end) }}>
      Pattern = guess, not proof
    </div>
  );
};

// ---------- sol2-pairs: count the wrong pairs ----------
const PR_CX = 700, PR_CY = 400, PR_S = 0.8;
const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const big = wf(scene, 0, 'bigger'), st = wf(scene, 0, 'at the start'), z = wf(scene, 0, 'zero', 0, 0);
  const [t3, t4, t5] = sq(scene, 1, 'three four five', 'move');
  const bec = wf(scene, 1, 'becomes');
  const [, fourA, fiveA] = sq(scene, 2, 'three four five');
  const two = wf(scene, 2, 'those two', 1);
  const flipped = wf(scene, 2, 'flipped');
  const every = wf(scene, 2, 'every other');
  const [p2, p0, pm] = [wf(scene, 3, 'changes the count by two', 4), wf(scene, 3, 'zero'), wf(scene, 3, 'minus two')];
  const strt = wf(scene, 3, 'starts at zero'), even = wf(scene, 3, 'stays even', 1);
  const swapF = wf(scene, 4, 'swap'), onlyF = wf(scene, 4, 'only that'), eoF = wf(scene, 4, 'even and odd');
  const exH = wf(scene, 5, 'exactly half'), atMost = wf(scene, 5, 'at most'), fin = wf(scene, 5, 'two thousand');
  const counter = f < two ? '0' : '2';
  const cStart = st - 2;
  const cShow = f >= cStart && f < L5 - 6;
  const tint = f >= even;
  void flipped; void L6; void t5;
  return (
    <>
      {/* main row, L1-L4 */}
      <CardRow cx={PR_CX} cy={PR_CY} scale={PR_S} start={0} end={L5} wins={[{ i: 2, from: t3 - 4, to: bec + 50 }]} moves={[{ at: bec, i: 2, dur: 26 }]}
        arcs={[{ a: 3, b: 4, from: fourA, to: L4 - 20 }, { a: 3, b: 5, from: fiveA, to: L4 - 20 },
          ...([[1, 4], [1, 5], [2, 4], [2, 5], [6, 4], [7, 5]] as [number, number][]).map(([a, b]) => ({ a, b, from: every, to: every + 46, color: '#b9bfce', below: true }))]} />
      <Label x={PR_CX} y={160} start={t4 - 2} end={bec} size={48} color={VIO}>3, 4, 5</Label>
      {/* sample pair */}
      <CardRow init={[2, 1]} cx={PR_CX} cy={650} scale={0.55} start={big} end={st - 4}
        arcs={[{ a: 2, b: 1, from: big + 14 }]} />
      <Label x={PR_CX} y={740} start={big + 8} end={st - 4} size={52} color={RED}>bigger card on the left</Label>
      {/* counter */}
      {cShow && (
        <div style={{ position: 'absolute', left: 1400, top: 250, width: 440, height: 250, boxSizing: 'border-box', background: tint ? 'rgba(33,196,93,0.16)' : '#fff', border: `6px solid ${tint ? OK : '#cfd4e2'}`, borderRadius: 30, textAlign: 'center', opacity: ease(f, cStart, 10), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <div style={{ fontSize: 52, fontWeight: 800, marginTop: 20, color: MUTE }}>wrong pairs</div>
          <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1.1, color: f >= two && f < L4 ? RED : tint ? OK : C.ink, opacity: f < z ? 0 : 1 }}>{counter}</div>
        </div>
      )}
      <Label x={1620} y={520} start={even} end={L5 - 6} size={64} weight={900} color={OK}>even</Label>
      {/* three change panels */}
      {([['Both flip to wrong', '+2', p2, RED], ['One each way', '0', p0, MUTE], ['Both flip to right', '−2', pm, GRN]] as [string, string, number, string][]).map(([t, v, s, col], k) => (
        <Win key={k} from={s} to={strt - 4}>
          <div style={{ position: 'absolute', left: 90 + k * 590, top: 580, width: 560, height: 250, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 28, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 48, fontWeight: 800, marginTop: 24 }}>{t}</div>
            <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1.1, color: col }}>{v}</div>
          </div>
        </Win>
      ))}
      <Label x={PR_CX + 20} y={650} start={strt} end={L5 - 6} size={84} weight={900}>start 0 → always even</Label>

      {/* L5: any order, swap the first two */}
      <CardRow init={[4, 2, 7, 1, 5, 3, 6]} cx={PR_CX} cy={PR_CY} scale={PR_S} start={L5} end={L6} wins={[{ i: 0, from: swapF - 4, to: swapF + 40, len: 2 }]} moves={[{ at: swapF + 8, i: 0, dur: 22, kind: 'swap' }]}
        arcs={[{ a: 4, b: 2, from: onlyF - 20, to: onlyF + 30 }]} />
      <Label x={PR_CX} y={650} start={eoF} end={L6} size={84} weight={900} color={VIO}>even ↔ odd</Label>

      {/* L6: two equal halves */}
      {[['even', OK, 130, ['1234567', '2471536', '6754321']], ['odd', RED, 1230, ['2134567', '4271536', '7654321']]].map(([nm, col, x0, items], k) => (
        <Win key={k} from={L6 + 4 + k * 6} to={INF}>
          <div style={{ position: 'absolute', left: x0 as number, top: 130, width: 560, height: 440, boxSizing: 'border-box', background: '#fff', border: `7px solid ${col}`, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center', fontSize: 64, fontWeight: 900, color: col as string }}>{nm}</div>
            {(items as string[]).map((it, r) => (
              <div key={r} style={{ position: 'absolute', left: 0, right: 0, top: 130 + r * 100, textAlign: 'center', fontSize: 56, fontWeight: 900, letterSpacing: 5, color: C.ink }}>{it}</div>
            ))}
          </div>
        </Win>
      ))}
      <PairLinks start={L6 + 14} end={exH + 40} />
      <EqSplit x={420} y={640} size={96} parts={[['5040 \\div 2 =', atMost], ['2520', fin]]} />
      <Chip x={1330} y={652} start={fin + 14} color={VIO} size={56}>at most 2520</Chip>
    </>
  );
};
const PairLinks: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  void end;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {[0, 1, 2].map((r) => {
        const p = ease(f, start + r * 8, 14);
        const y = 130 + 130 + r * 100 + 38;
        return <g key={r} opacity={p}><path d={`M 700 ${y} L 1230 ${y}`} stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 18" /><path d={`M 722 ${y - 18} L 700 ${y} L 722 ${y + 18} M 1208 ${y - 18} L 1230 ${y} L 1208 ${y + 18}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
      })}
    </svg>
  );
};

// ---------- sol2-build: can we reach them all? ----------
const BS = 0.9, BCX = 960, BCY = 420;
const L1ORD = [2, 5, 1, 6, 3, 4, 7]; // an even order: 6 inversions
const SolBuild: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const nb = wf(scene, 0, 'three neighbors'), mid = wf(scene, 0, 'middle card'), steps = wf(scene, 0, 'steps');
  const l3 = wf(scene, 1, 'last three'), hop = wf(scene, 1, 'hop'), lastC = wf(scene, 1, 'last card');
  const walk = wf(scene, 2, 'walk'), sp1 = wf(scene, 2, 'spot one'), sp2 = wf(scene, 2, 'spot two', 1);
  const free = wf(scene, 3, 'three free');
  const [f7, f6, f5, f4, f3] = [wf(scene, 4, 'seven choices'), wf(scene, 4, 'then six', 1), wf(scene, 4, 'five'), wf(scene, 4, 'four'), wf(scene, 4, 'and three', 1)];
  const forced = wf(scene, 4, 'forced');
  const least = wf(scene, 5, 'at least'), most = wf(scene, 5, 'at most');
  const two = wf(scene, 6, 'two thousand'), choice = wf(scene, 6, 'choice d', 1);
  const w1 = wf(scene, 7, 'when would'), w2 = wf(scene, 7, 'moves scramble'), w3 = wf(scene, 7, 'count what');
  const walkMoves: Mv[] = [3, 2, 1, 0].map((i, k) => ({ at: walk + 8 + k * 9, i, dur: 8 }));
  const xs = (s: number) => slotX(7, BCX, BS, s);
  const FY = 640;
  return (
    <>
      <ChoiceRow x={330} y={150} greenAt={choice} />
      {/* L1-L2: one order, window moves */}
      <CardRow init={L1ORD} cx={BCX} cy={BCY} scale={BS} end={L3}
        wins={[{ i: 2, from: nb - 6, to: steps + 40 }, { i: 4, from: l3, to: hop + 62 }]}
        moves={[{ at: steps + 4, i: 2, dur: 26 }, { at: hop - 4, i: 4, dur: 24 }, { at: hop + 24, i: 4, dur: 24 }]}
        gold={[{ v: 6, from: mid, to: L2 }, { v: 7, from: lastC, to: L3 }]} />
      {/* L3-L8: start again, walk card 5 to spot 1 */}
      <CardRow init={ROW7} cx={BCX} cy={BCY} scale={BS} start={L3} end={L8} moves={walkMoves}
        gold={[{ v: 5, from: walk - 4, to: sp2 }]}
        dims={[{ slots: [0, 1, 2, 3], from: L4 + 6, to: L5 }]} />
      <Spots cx={BCX} cy={BCY} scale={BS} from={4} to={L8} hot={[]} />
      <Padlock x={xs(0)} y={BCY - (CH / 2) * BS - 38} from={sp1 + 4} to={L5} />
      {[1, 2, 3].map((s) => <Padlock key={s} x={xs(s)} y={BCY - (CH / 2) * BS - 38} from={L4 + 6 + s * 5} to={L5} />)}
      <GoldArrow x={xs(1)} y={BCY - (CH / 2) * BS - 70} start={sp2} end={L4} />
      {/* L4: 3 free spots */}
      <Bracket x0={xs(4) - 60} x1={xs(6) + 60} y={BCY + (CH / 2 + 40) * BS + 78} start={free - 14} end={L5} />
      <Label x={xs(5)} y={BCY + (CH / 2 + 40) * BS + 92} start={free} end={L5} size={56} color={VIO} weight={900}>3 free spots</Label>
      {/* L5: seven times six times ... */}
      {[['7', f7], ['6', f6], ['5', f5], ['4', f4], ['3', f3]].map(([v, s], k) => (
        <Label key={k} x={xs(k)} y={FY} start={s as number} size={84} weight={900}>{v}</Label>
      ))}
      {[0, 1, 2, 3].map((k) => <Label key={k} x={(xs(k) + xs(k + 1)) / 2} y={FY + 6} start={[f6, f5, f4, f3][k] - 4} size={72} weight={800} color={MUTE}>×</Label>)}
      <Chip x={(xs(5) + xs(6)) / 2} y={FY + 6} center start={forced} end={L7} color={VIO} size={56}>no room for a move</Chip>
      {/* L6: two arrows */}
      <Label x={110} y={745} start={least} end={L8} size={56} center={false} color={VIO} weight={900}>at least 7 × 6 × 5 × 4 × 3</Label>
      <Label x={1110} y={745} start={most} end={L8} size={56} center={false} color={AMB} weight={900}>at most 2520</Label>
      <MeetArrows start={least + 10} end={L8} />
      {/* L7: the answer */}
      <Eq x={1230} y={FY - 12} start={two} end={L8} tex="=\;2520" size={84} color={OK} />
      <Chime start={lineEnd(scene, 6)} />
      {/* L8: when to use it */}
      <Win from={w1 - 6} to={INF}>
        <div style={{ position: 'absolute', left: 210, top: 250, width: 1500, height: 480, boxSizing: 'border-box', background: '#fff', border: `8px solid ${VIO}`, borderRadius: 40, boxShadow: '0 10px 36px rgba(30,40,80,0.12)' }} />
      </Win>
      <Label x={960} y={290} start={w1} size={72} weight={900} color={VIO}>When to use it</Label>
      <Label x={960} y={440} start={w2} size={64} weight={900}>Moves scramble everything</Label>
      <Label x={960} y={560} start={w3} size={64} weight={900} color={GRN}>→ count what they can't change</Label>
    </>
  );
};
const GoldArrow: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={80} height={90} viewBox="0 0 80 90" style={{ position: 'absolute', left: x - 40, top: y + Math.sin(f / 5) * 6, opacity: fade(f, start, end), overflow: 'visible' }}>
      <path d="M 40 4 V 70 M 12 44 L 40 74 L 68 44" fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Bracket: React.FC<{ x0: number; x1: number; y: number; start: number; end: number }> = ({ x0, x1, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: fade(f, start, end) }}>
      <path d={`M ${x0} ${y - 24} V ${y} H ${x1} V ${y - 24}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const MeetArrows: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: fade(f, start, end) }}>
      <path d={`M 140 825 H ${140 + 780 * p}`} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
      <path d={`M 1780 825 H ${1780 - 780 * p}`} stroke={AMB} strokeWidth={10} strokeLinecap="round" />
      {p > 0.95 && <circle cx={960} cy={825} r={16} fill={OK} />}
    </svg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const fk = wf(scene, 0, 'five thousand'), sw = wf(scene, 1, 'one swap'), wp = wf(scene, 1, 'one wrong pair'), nev = wf(scene, 1, 'never be reached');
  const oth = wf(scene, 2, 'one thousand'), hv = wf(scene, 2, 'halved twice'), tw = wf(scene, 2, 'halved twice', 1), bt = wf(scene, 2, 'but every'), ev = wf(scene, 2, 'but every', 1);
  const sh = wf(scene, 3, 'seven hundred'), nl = wf(scene, 3, 'never leave');
  const sends = wf(scene, 4, 'sends it'), [t2, t3, t1] = sq(scene, 4, 'two three one', 'sends it');
  const th = wf(scene, 5, 'three hundred'), hlv = wf(scene, 5, 'halved'), small = wf(scene, 5, 'too small');
  void L5;
  return (
    <>
      <ChoiceRow x={330} y={150} redAt={{ 4: fk, 2: oth, 1: sh, 0: th }} strikeAt={{ 4: nev, 2: bt + 8, 1: sends + 24, 0: small }} />
      {/* L1-L2: 5040 */}
      <Card x={330} y={250} w={1260} h={150} start={fk} end={L3} />
      <Eq x={960} y={274} start={fk + 4} end={L3} tex="7! = 5040" size={96} color={RED} center />
      <CardRow cx={960} cy={560} scale={0.7} start={sw} end={L3} wins={[{ i: 0, from: sw, to: wp, len: 2 }]} moves={[{ at: sw + 4, i: 0, dur: 22, kind: 'swap' }]}
        arcs={[{ a: 2, b: 1, from: wp }]} />
      <Label x={960} y={690} start={wp + 8} end={L3} size={64} weight={900} color={RED}>1 wrong pair: odd</Label>
      <Chip x={1560} y={700} center start={nev} end={L3} color={RED} size={56} rot={-8} soft>unreachable</Chip>
      {/* L3: 1260 */}
      <Card x={330} y={250} w={1260} h={150} start={hv} end={L4} />
      <Eq x={960} y={274} start={hv + 2} end={L4} tex="5040 \div 2 = 2520" size={84} center />
      <Card x={330} y={420} w={1260} h={150} start={tw} end={L4} />
      <Eq x={960} y={444} start={tw + 2} end={L4} tex="2520 \div 2 = 1260" size={84} color={RED} center />
      <Strike x={560} y={510} w={800} start={bt} end={L4} />
      <Label x={960} y={620} start={ev} end={L4} size={64} weight={900} color={OK}>every even order is reachable</Label>
      {/* L4-L5: 720 */}
      <CardRow cx={960} cy={480} scale={0.7} start={L4} end={L6} moves={[{ at: sends + 6, i: 0, dur: 26 }]} wins={[{ i: 0, from: sends - 14, to: sends + 40 }]} />
      <Padlock x={slotX(7, 960, 0.7, 0)} y={480 - 105 * 0.7 - 50} size={80} from={nl} to={L6} color={RED} breakAt={sends + 4} />
      <Eq x={960} y={640} start={sh + 14} end={L5} tex="6! = 720" size={96} color={RED} center />
      <EqSplit x={960} y={650} size={84} center end={L6 + 45} parts={[['1\\;2\\;3', wf(scene, 4, 'first three')], ['\\to', sends], ['2', t2], ['3', t3], ['1', t1]]} />
      {/* L6: 360 */}
      <Eq x={960} y={320} start={hlv} end={INF} tex="720 \div 2 = 360" size={96} color={RED} center />
      <Chip x={960} y={470} center start={small} color={RED} size={64}>too small</Chip>
    </>
  );
};

// ---------- variant ----------
const VCX = 960, VCY = 270, VS = 0.9;
const Variant: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const nb = wf(scene, 1, 'three neighbors'), sl = wf(scene, 1, 'slides the last');
  const one = wf(scene, 2, 'one two three'), bec = wf(scene, 2, 'becomes'), t312 = wf(scene, 2, 'three one two');
  return (
    <>
      <CardRow init={[1, 2, 3, 4, 5]} blue cx={VCX} cy={VCY} scale={VS} wins={[{ i: 0, from: nb, to: sl + 56 }]} moves={[{ at: sl, i: 0, dur: 30, kind: 'last' }]} />
      <EqSplit x={VCX} y={440} size={72} center parts={[['1\\;2\\;3', one], ['\\to', bec], [T`3\;1\;2`, t312]]} />
      <VCard x={60} y={550} w={1800} start={L4} />
    </>
  );
};

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const jumps = wf(scene, 0, 'jumps'), tp = wf(scene, 0, 'two pairs'), flip = wf(scene, 0, 'flip'), even = wf(scene, 0, 'stays even', 1);
  const fa = wf(scene, 1, 'five factorial'), ho = wf(scene, 1, 'one hundred twenty'), oe = wf(scene, 1, 'only the even');
  const [, , , nw] = [0, 0, 0, wf(scene, 2, 'two new moves')];
  const mk1 = wf(scene, 2, 'two new moves', 1), mk2 = wf(scene, 2, 'make one old', 2);
  const [v5, v4, v3] = sq(scene, 2, 'five four three', 'build still works');
  const sixty = wf(scene, 3, 'sixty');
  void nw;
  return (
    <>
      <CardRow init={[1, 2, 3, 4, 5]} blue cx={960} cy={300} scale={0.9} end={L2} wins={[{ i: 0, from: jumps - 10, to: jumps + 50 }]} moves={[{ at: jumps, i: 0, dur: 28, kind: 'last' }]}
        arcs={[{ a: 3, b: 1, from: tp, to: L2 - 8 }, { a: 3, b: 2, from: tp + 6, to: L2 - 8 }]} />
      <Label x={960} y={520} start={flip} end={L2 - 8} size={110} weight={900} color={RED}>+2</Label>
      <Label x={960} y={660} start={wf(scene, 0, 'the count')} end={L2 + 30} size={72} weight={900} color={OK}>Still even</Label>
      <Eq x={960} y={170} start={fa} end={L3} tex="5! = 120" size={110} center />
      <Label x={960} y={400} start={oe} end={L3} size={80} weight={900} color={VIO}>only the even half</Label>
      <EqSplit x={960} y={170} size={84} center end={L4 - 4} parts={[['1\\;2\\;3', L3 + 6], ['\\to\\;3\\;1\\;2', mk1], ['\\to\\;2\\;3\\;1', mk2]]} />
      <EqSplit x={560} y={380} size={110} end={INF} parts={[['5', v5], ['\\times 4', v4], ['\\times 3', v3], ['= 60', L4 + 2]]} />
      <Badge x={1560} y={470} value="60" start={sixty} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const find = wf(scene, 0, 'find a'), like = wf(scene, 0, 'like the wrong');
  const two = wf(scene, 1, 'two halves'), nev = wf(scene, 1, 'never cross');
  const sl = wf(scene, 2, 'slide'), hap = wf(scene, 2, 'happy');
  const bx = f - L2;
  const cardX = bx < 70 ? 520 + 330 * ease(bx, 20, 50) : 850 - 260 * ease(bx, 76, 30); // runs at the wall, bounces back
  return (
    <>
      <Win from={2} to={L2}>
        <div style={{ position: 'absolute', left: 210, top: 230, width: 1500, height: 480, boxSizing: 'border-box', background: '#fff', border: `8px solid ${VIO}`, borderRadius: 40, boxShadow: '0 10px 36px rgba(30,40,80,0.12)' }} />
      </Win>
      <Label x={960} y={265} start={4} end={L2} size={72} weight={900} color={VIO}>The big idea</Label>
      <Label x={960} y={390} start={find} end={L2} size={64} weight={900} w={1380}>Find a count that every move changes by an even amount</Label>
      <Label x={960} y={580} start={like} end={L2} size={64} weight={800} color={RED}>like the wrong pairs</Label>
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: 130, top: 190, width: 700, height: 480, boxSizing: 'border-box', background: 'rgba(33,196,93,0.12)', border: `7px solid ${OK}`, borderRadius: 36 }} />
        <div style={{ position: 'absolute', left: 1090, top: 190, width: 700, height: 480, boxSizing: 'border-box', background: 'rgba(239,67,67,0.10)', border: `7px solid ${RED}`, borderRadius: 36 }} />
        <div style={{ position: 'absolute', left: 936, top: 150, width: 48, height: 560, borderRadius: 12, background: '#7c8497', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }} />
      </Win>
      <Label x={480} y={215} start={two} end={L3} size={72} weight={900} color={OK}>even</Label>
      <Label x={1440} y={215} start={two + 8} end={L3} size={72} weight={900} color={RED}>odd</Label>
      {f >= L2 && f < L3 && (
        <div style={{ position: 'absolute', left: cardX - 75 * 0.9, top: 400, width: 150 * 0.9, height: 210 * 0.9, boxSizing: 'border-box', background: '#fff', border: '5px solid #cfd4e2', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: NAVY, boxShadow: '0 6px 12px rgba(0,0,0,0.22)', opacity: ease(f, L2 + 6, 8) * (1 - ease(f, L3 - 8, 8)), transform: `rotate(${bx > 76 && bx < 106 ? -8 : 0}deg)` }}>7</div>
      )}
      <Label x={960} y={740} start={nev} end={L3} size={56} weight={900} color={MUTE}>the wall never breaks</Label>
      <CardRow cx={960} cy={420} scale={0.8} start={L3} end={hap - 8} wins={[{ i: 2, from: sl - 14, to: sl + 36 }]} moves={[{ at: sl, i: 2, dur: 26 }]} />
      <SignOff start={hap - 6} text="Happy sliding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol2-pairs': SolPairs,
  'sol2-build': SolBuild,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the felt row, a window on three cards and the lifting arrow. No numbers beyond card faces, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Just One', <span key="u" style={{ color: RED }}>Move</span>]}>
    <div style={{ position: 'relative', width: 660, height: 420 }}>
      <div style={{ position: 'absolute', left: 0, top: 130, width: 660, height: 230, borderRadius: 34, background: FELT, boxShadow: 'inset 0 0 0 6px rgba(255,255,255,0.2), 0 10px 24px rgba(30,40,80,0.2)' }} />
      <div style={{ position: 'absolute', left: 6 + 2 * 90 - 10, top: 118, width: 3 * 90 + 8, height: 254, boxSizing: 'border-box', border: `9px solid ${VIO}`, borderRadius: 24, background: VT }} />
      {ROW7.map((v, k) => (
        <div key={v} style={{ position: 'absolute', left: 14 + k * 90, top: k === 2 ? 92 : 160, width: 82, height: 170, boxSizing: 'border-box', background: '#fff', border: k === 2 ? `6px solid ${AMB}` : '4px solid #cfd4e2', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: NAVY, boxShadow: '0 6px 12px rgba(0,0,0,0.25)', zIndex: k === 2 ? 3 : 1 }}>{v}</div>
      ))}
      <svg width={660} height={200} viewBox="0 0 660 200" style={{ position: 'absolute', left: 0, top: -20, overflow: 'visible', zIndex: 4 }}>
        <path d="M 150 100 C 190 -10, 330 -10, 372 90" fill="none" stroke={RED} strokeWidth={16} strokeLinecap="round" />
        <path d="M 340 58 L 376 100 L 392 46" fill="none" stroke={RED} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
