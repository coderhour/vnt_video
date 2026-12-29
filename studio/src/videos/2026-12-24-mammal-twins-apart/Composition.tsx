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

export const SLUG = '2026-12-24-mammal-twins-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const AMBD = '#a35f00';
const AMBT = 'rgba(245, 159, 10, 0.22)';
const RED = C.red;
const RT = 'rgba(239, 67, 67, 0.12)';
const DARKG = '#0a9b68';
const GREY = '#8a91a0';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). Throws if it is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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
/** `n` evenly spaced frames from a to b (inclusive). */
const lin = (a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1)));

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textDecoration: f >= strike ? 'line-through' : 'none', textDecorationThickness: 8, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Dashed bin with an optional label in its top-left corner. */
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string; label?: string; ls?: number; solid?: boolean }> = ({ x, y, w, h, start, end = INF, color, label, ls, solid = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const lp = label ? ease(f, ls ?? start, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `6px ${solid ? 'solid' : 'dashed'} ${color}`, background: solid ? '#fff' : `${color}10`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), boxShadow: solid ? '0 6px 24px rgba(30,40,80,0.08)' : undefined }}>
      {label && <div style={{ position: 'absolute', left: 20, top: 6, fontSize: 48, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: lp, transform: `translateY(${(1 - lp) * 8}px)` }}>{label}</div>}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const BigBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 130, width: 300, height: 260, borderRadius: 130, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- letter tiles ----------
const TS = 120; // tile edge at scale 1
const PITCH = 134; // tile pitch at scale 1 (tile + gap)
type Kind = 'n' | 'o' | 'r' | 'a' | 'b';
const MM: Record<string, Kind> = { M: 'o', A: 'n', L: 'a' }; // MAMMAL: M purple, L amber (the odd letter)
const LV: Record<string, Kind> = { L: 'o', E: 'n', V: 'a' }; // LEVEL: L purple, V amber
const WORD = 'MAMMAL';
const kd = (ch: string): Kind => MM[ch];
const rx = (j: number, s = 1, cx = 960, n = 6) => cx + (j - (n - 1) / 2) * PITCH * s;

const TileBox: React.FC<{ ch: string; kind: Kind; size: number; glow?: number; hot?: boolean }> = ({ ch, kind, size, glow = 0, hot = false }) => {
  const col = kind === 'o' ? VIO : kind === 'r' ? RED : kind === 'a' ? AMBD : kind === 'b' ? '#b9bfd0' : C.ink;
  const bg = kind === 'o' ? VT : kind === 'r' ? RT : kind === 'a' ? AMBT : kind === 'b' ? 'transparent' : '#fff';
  return (
    <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.7), fontWeight: 900,
      background: bg, color: col, border: `${size > 80 ? 5 : 4}px ${kind === 'b' ? 'dashed' : 'solid'} ${hot ? AMB : kind === 'n' ? '#333' : col}`, boxShadow: glow > 0 ? `0 0 ${glow}px ${RED}` : hot ? `0 0 22px ${AMB}` : kind === 'b' ? undefined : '0 3px 10px rgba(30,40,80,0.12)' }}>
      {ch}
    </div>
  );
};

type KF = number[]; // [frame, x, y, scale]
const posAt = (kf: KF[], f: number, arc: number) => {
  let i = 0;
  while (i < kf.length - 1 && f >= kf[i + 1][0]) i++;
  const a = kf[i];
  if (i >= kf.length - 1) return { x: a[1], y: a[2], s: a[3] };
  const b = kf[i + 1];
  const p = ease(f, a[0], Math.max(1, b[0] - a[0]));
  const moved = a[1] !== b[1] || a[2] !== b[2];
  return { x: a[1] + (b[1] - a[1]) * p, y: a[2] + (b[2] - a[2]) * p - (moved ? arc * Math.sin(Math.PI * p) : 0), s: a[3] + (b[3] - a[3]) * p };
};
/** A tile on keyframes [frame, x, y, scale] (x, y = centre). `kinds` switches colour, `hot` pulses amber from each listed frame, `flash` glows red. */
const Tl: React.FC<{ ch: string; kind?: Kind; kf: KF[]; end?: number; arc?: number; kinds?: [number, Kind][]; hot?: number[]; flash?: number[] }> = ({
  ch, kind = 'n', kf, end = INF, arc = 0, kinds, hot = [], flash = [],
}) => {
  const f = useCurrentFrame();
  if (f < kf[0][0] || f >= end) return null;
  const { x, y, s } = posAt(kf, f, arc);
  const k = kinds ? ([...kinds].reverse().find(([t]) => f >= t)?.[1] ?? kind) : kind;
  const h = hot.some((t) => f >= t && f < t + 26);
  const g = flash.some((t) => f >= t && f < t + 24) ? 22 : 0;
  const size = TS * s;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: ease(f, kf[0][0], 6) * (1 - ease(f, end - 7, 7)), transform: h ? 'scale(1.12)' : undefined }}>
      <TileBox ch={ch} kind={k} size={size} glow={g} hot={h} />
    </div>
  );
};

/** A static row of tiles centred on cx (centre height cy). `bars`: frame (all touching pairs) or {pair index: frame}; `ins` drops a tile in at idx. */
const Rw: React.FC<{ cx: number; cy: number; l: string; s?: number; start?: number; end?: number; km?: Record<string, Kind>; bars?: number | Record<number, number>; ins?: { idx: number; ch: string; at: number } }> = ({
  cx, cy, l, s = 72, start = 0, end = INF, km = MM, bars = INF, ins,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pitch = s + 10;
  const n = l.length;
  const e = ins ? ease(f, ins.at, 14) : 0;
  const d = ins ? ease(f, ins.at, 10) : 0;
  const W = (n + (ins ? 1 : 0)) * pitch - 10;
  const base = ins ? ((1 - e) * pitch) / 2 : 0;
  const xs = l.split('').map((_, j) => j * pitch + base + (ins && j >= ins.idx ? e * pitch : 0));
  return (
    <div style={{ position: 'absolute', left: cx - W / 2, top: cy - s / 2, width: W, height: s, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {l.split('').map((ch, j) => {
        const ap = ease(f, start + j * 3, 8);
        return <div key={j} style={{ position: 'absolute', left: xs[j], top: (1 - ap) * 12, opacity: ap }}><TileBox ch={ch} kind={km[ch]} size={s} /></div>;
      })}
      {ins && <div style={{ position: 'absolute', left: ins.idx * pitch, top: -(1 - d) * s * 1.8, opacity: d }}><TileBox ch={ins.ch} kind={km[ins.ch]} size={s} /></div>}
      {l.split('').map((ch, i) => {
        if (i === 0 || l[i - 1] !== ch) return null;
        const at0 = typeof bars === 'number' ? bars : bars[i] ?? INF;
        const b = ease(f, at0, 10) * (ins && ins.idx === i ? 1 - e : 1);
        if (b < 0.01) return null;
        const th = Math.max(8, s * 0.12);
        return <div key={`b${i}`} style={{ position: 'absolute', left: xs[i - 1] + s * 0.5, width: xs[i] - xs[i - 1], top: s + 6, height: th, borderRadius: th, background: RED, opacity: b }} />;
      })}
    </div>
  );
};

// ---------- the waiting tray (top right) ----------
const TRAY = { x: 1730, y: 217 };
const Tray: React.FC<{ start: number; end?: number; label?: string }> = ({ start, end = INF, label = 'L waits' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 1580, top: 150, width: 300, height: 190, boxSizing: 'border-box', border: `5px dashed ${VIO}`, borderRadius: 26, background: 'rgba(123,97,255,0.06)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontSize: 48, fontWeight: 800, color: VIO }}>{label}</div>
    </div>
  );
};

// ---------- gap arrows ----------
const Arrow: React.FC<{ x: number; top: number; start: number; end?: number; color?: string; ring?: boolean; alpha?: (f: number) => number }> = ({ x, top, start, end = INF, color = GRN, ring = false, alpha }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const o = ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (alpha ? alpha(f) : 1);
  return (
    <div style={{ position: 'absolute', left: x - 40, top, width: 80, height: 100, opacity: o, transform: `translateY(${(1 - Math.min(1, p)) * -30}px)` }}>
      <svg width={80} height={100} viewBox="0 0 80 100"><path d="M28 0 H52 V52 H72 L40 98 L8 52 H28 Z" fill={color} /></svg>
      {ring && <div style={{ position: 'absolute', left: -16, top: -14, width: 112, height: 128, borderRadius: 999, border: `5px dashed ${color}`, boxSizing: 'border-box' }} />}
    </div>
  );
};

// ---------- the six-spot strip ----------
const SP = 140;
const spx = (i: number) => 960 + (i - 2.5) * SP;
const Strip: React.FC<{ cy: number; start?: number; end?: number; numsAt?: number }> = ({ cy, start = 0, end = INF, numsAt = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: spx(i) - 55, top: cy - 55, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: '4px solid #b9bfd0' }} />
          <div style={{ position: 'absolute', left: spx(i) - 40, top: cy + 62, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, numsAt, 10) }}>{i + 1}</div>
        </div>
      ))}
    </div>
  );
};
/** Red glow around n spots from spot i. */
const Glow: React.FC<{ cy: number; i: number; n?: number; start: number; end?: number }> = ({ cy, i, n = 2, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: spx(i) - 66, top: cy - 66, width: SP * (n - 1) + 132, height: 132, boxSizing: 'border-box', borderRadius: 30, border: `8px solid ${RED}`, background: RT, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
/** A tile sitting on spot i of the strip. */
const OnSpot: React.FC<{ i: number; cy: number; ch: string; kind: Kind; start: number; end?: number }> = ({ i, cy, ch, kind, start, end = INF }) => (
  <Tl ch={ch} kind={kind} end={end} kf={[[start, spx(i), cy, 0.85]]} />
);

// ---------- question card + choice chips ----------
const CH = ['6', '8', '10', '12', '20'];
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many arrangements of the letters in {mk(m1, 'the word MAMMAL')} have {mk(m2, 'no two identical letters next to each other')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, w, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#d7dbe6'}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            ({'ABCDE'[i]}) {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const so = wf(scene, 0, 'so');
  const tc = wf(scene, 0, 'touches');
  const TG = [0, 2, 1, 4, 5, 3]; // MAMMAL -> M M A L M A (the two M's touch)
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} arc={45} flash={i === 0 || i === 2 ? [Math.max(tc, so + 34)] : []} kf={[[0, rx(i), 420, 1], [so, rx(i), 420, 1], [so + 34, rx(TG[i]), 420, 1]]} />
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const wN = wf(scene, 1, 'the word mammal');
  const pulses = [wf(scene, 3, 'six'), wf(scene, 3, 'eight'), wf(scene, 3, 'ten'), wf(scene, 3, 'twelve'), wf(scene, 3, 'twenty')];
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} hot={[wN + 18]} kf={[[0, rx(i, 0.6), 150, 0.6]]} />
      ))}
      <Chip x={1330} y={112} start={wf(scene, 1, 'six')} color={VIO} soft size={50}>6 letters</Chip>
      <QCard y={260} w={1800} sz={54} m1={wN} m2={wf(scene, 2, 'no two identical letters')} />
      <ChoiceRow x={60} y={540} w={1800} size={56} pulses={pulses} />
    </>
  );
};

const Pair: React.FC<{ x: number; y: number; ch: string; start: number; end: number }> = ({ x, y, ch, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 640, height: 140, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 30, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${p})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <TileBox ch={ch} kind={ch === 'M' ? 'o' : 'n'} size={100} />
      <TileBox ch={ch} kind={ch === 'M' ? 'o' : 'n'} size={100} />
      <span style={{ fontSize: 90, lineHeight: 1, fontWeight: 900, color: RED, marginLeft: 40 }}>✗</span>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const AY = 515;
  const L3 = at(scene, 2);
  const grp = (i: number): [number, number] => {
    const m = [0, 2, 3].indexOf(i);
    if (m >= 0) return [400 + (m - 1) * PITCH, AY];
    const a = [1, 4].indexOf(i);
    if (a >= 0) return [960 + (a - 0.5) * PITCH, AY];
    return [1500, AY];
  };
  const pos = (i: number): KF[] => {
    const [gx, gy] = grp(i);
    return [[0, rx(i), AY, 1], [4, rx(i), AY, 1], [30, gx, gy, 1], [L3, gx, gy, 1], [L3 + 26, rx(i), AY, 1]];
  };
  const fails = wf(scene, 2, 'fails');
  return (
    <>
      <QCard y={140} w={1800} sz={50} />
      <ChoiceRow x={60} y={335} w={1800} size={50} />
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} arc={25} kf={pos(i)} kinds={i === 2 || i === 3 ? [[fails, 'r']] : undefined} />
      ))}
      <Label x={400} y={590} start={wf(scene, 0, 'three')} end={L3} size={56} color={VIO}>3 M's</Label>
      <Label x={960} y={590} start={wf(scene, 0, 'two')} end={L3} size={56}>2 A's</Label>
      <Label x={1500} y={590} start={wf(scene, 0, 'just one')} end={L3} size={56} color={AMBD}>1 L</Label>
      <Pair x={170} y={680} ch="M" start={wf(scene, 1, 'rule')} end={L3} />
      <Pair x={1110} y={680} ch="A" start={wf(scene, 1, 'and an')} end={L3} />
      <Label x={960} y={610} start={wf(scene, 2, 'two')} size={64} color={RED} weight={900}>M M touch!</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={250} y={430} w={860} size={48} />
    {WORD.split('').map((ch, i) => (
      <Tl key={i} ch={ch} kind={kd(ch)} kf={[[0, rx(i, 0.7, 660), 730, 0.7]]} />
    ))}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: set the L aside ----------
const x5 = (j: number) => rx(j, 1, 960, 5);
const Aside: SceneComponent = ({ scene }) => {
  const ta = wf(scene, 0, 'aside');
  const lu = wf(scene, 0, 'line up');
  const drop = wf(scene, 1, 'goes');
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const sortF = wf(scene, 2, 'sort');
  const BY = 560;
  return (
    <>
      <Tray start={ta + 4} end={drop + 14} />
      <Tray start={L3} />
      {[0, 1, 2, 3, 4].map((j) => {
        const afterX = j < 3 ? rx(j) : rx(j + 1);
        return (
          <Tl key={j} ch={WORD[j]} kind={kd(WORD[j])} arc={0}
            kf={[[0, rx(j), 420, 1], [lu, rx(j), 420, 1], [lu + 24, x5(j), 420, 1], [drop, x5(j), 420, 1], [drop + 24, afterX, 420, 1], [L3, afterX, 420, 1], [L3 + 26, x5(j), 420, 1]]} />
        );
      })}
      <Tl ch="L" kind="a" arc={70}
        kf={[[0, rx(5), 420, 1], [ta, rx(5), 420, 1], [ta + 28, TRAY.x, TRAY.y, 0.6], [drop, TRAY.x, TRAY.y, 0.6], [drop + 26, rx(3), 420, 1], [L3, rx(3), 420, 1], [L3 + 26, TRAY.x, TRAY.y, 0.6]]} />
      <Win from={L2} to={drop + 10}>
        <div style={{ position: 'absolute', left: x5(2), width: PITCH, top: 486, height: 14, borderRadius: 14, background: RED }} />
      </Win>
      <Label x={960} y={600} start={wf(scene, 1, 'split')} end={L3} size={56} color={VIO} weight={900}>one spot splits ONE pair</Label>
      <Box x={70} y={BY} w={560} h={245} start={sortF} color={GRN} label="0 touching pairs" ls={sortF} />
      <Box x={680} y={BY} w={560} h={245} start={sortF + 10} color={AMB} label="1 touching pair" ls={sortF + 10} />
      <Box x={1290} y={BY} w={560} h={245} start={sortF + 20} color={GREY} label="2 or more" ls={sortF + 20} />
    </>
  );
};

const Zero: SceneComponent = ({ scene }) => {
  const rowF = wf(scene, 0, 'one row');
  const ax = (g: number) => 960 + (g - 2.5) * PITCH;
  const four = wf(scene, 1, 'four');
  const endF = wf(scene, 1, 'either');
  const order = [1, 2, 3, 4, 0, 5];
  const times: number[] = [];
  [four, four + 8, four + 16, four + 24, endF, endF + 12].forEach((t, k) => times.push(k === 0 ? t : Math.max(t, times[k - 1] + 10)));
  const kf: KF[] = [[0, TRAY.x, TRAY.y, 0.6], [times[0] - 10, TRAY.x, TRAY.y, 0.6]];
  order.forEach((g, k) => { kf.push([times[k] + 6, ax(g), 274, 0.6], [times[k] + 10, ax(g), 274, 0.6]); });
  return (
    <>
      <Tray start={0} end={times[0] + 6} />
      <Box x={380} y={170} w={1160} h={410} start={wf(scene, 0, 'zero')} color={GRN} label="0 touching pairs" />
      {'MAMAM'.split('').map((ch, j) => (
        <Tl key={j} ch={ch} kind={kd(ch)} kf={[[rowF + j * 3, x5(j), 490, 1]]} />
      ))}
      <Tl ch="L" kind="a" arc={40} kf={kf} />
      {order.map((g, k) => <Arrow key={g} x={ax(g)} top={325} start={times[k]} ring={g === 0 || g === 5} color={g === 0 || g === 5 ? DARKG : GRN} />)}
      <EqSplit x={960} y={640} center size={84} parts={[[T`4`, four], [T`+ 2`, endF], [T`= 6`, wf(scene, 1, 'six')]]} lastColor={OK} />
    </>
  );
};

// ---------- onepair ----------
const P1 = { x: 70, y: 330, w: 620, h: 490 };
const P2 = { x: 1150, y: 330, w: 700, h: 490 };
const ONE = ['AMMAM', 'MMAMA', 'AMAMM', 'MAMMA'];
const TWO = ['MMMAA', 'AAMMM', 'MMAAM', 'MAAMM', 'AMMMA'];
const OneP: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const rowF = [wf(scene, 2, 'goes'), wf(scene, 2, 'first'), wf(scene, 2, 'last'), wf(scene, 2, 'ends')];
  const insAt = (k: number) => wf(scene, 4, 'takes') + k * 10;
  const pairIdx = [2, 1, 4, 3];
  const touchA = wf(scene, 0, "a's");
  const touchM = wf(scene, 0, 'so', 0, 6);
  return (
    <>
      {/* L1: M A A M M, two pairs shown one by one */}
      <Rw cx={960} cy={225} l="MAAMM" s={110} start={wf(scene, 0, 'touching', 0, 0, 1)} end={L1} bars={{ 2: touchA, 4: touchM }} />
      {/* L2: the core M M A M */}
      <Rw cx={960} cy={225} l="MMAM" s={110} start={wf(scene, 1, 'pair')} end={L2} bars={{ 1: wf(scene, 1, 'two') }} />
      <Label x={960} y={320} start={wf(scene, 1, 'alone')} end={L2} size={52} color={VIO}>the third M stands alone</Label>
      {/* L3-L5: the one-pair panel */}
      <Box x={P1.x} y={P1.y} w={P1.w} h={P1.h} start={L2} color={AMB} label="1 touching pair" />
      {ONE.map((r, k) => (
        <Rw key={r} cx={P1.x + P1.w / 2} cy={452 + k * 96} l={r} s={72} start={rowF[k]} bars={rowF[k] + 8} ins={{ idx: pairIdx[k], ch: 'L', at: insAt(k) }} />
      ))}
      <EqSplit x={910} y={440} center size={80} end={L5} parts={[[T`2 \times 2 =`, wf(scene, 2, 'times')], [T`4`, wf(scene, 2, 'four')]]} lastColor={AMBD} />
      <Rw cx={960} cy={225} l="MAMMA" s={110} start={wf(scene, 3, 'row')} end={L5} bars={wf(scene, 3, 'touch')} ins={{ idx: 3, ch: 'L', at: wf(scene, 3, 'go') }} />
      {/* L6: the rows one L cannot save (no count) */}
      <Box x={P2.x} y={P2.y} w={P2.w} h={P2.h} start={wf(scene, 5, 'every')} color={GREY} label="2 or more pairs" />
      {TWO.map((r, k) => (
        <Rw key={r} cx={P2.x + P2.w / 2} cy={443 + k * 78} l={r} s={60} start={wf(scene, 5, 'every') + 10 + k * 8} bars={wf(scene, 5, 'every') + 16 + k * 8} />
      ))}
      {/* L7-L8 */}
      <EqSplit x={910} y={440} center size={80} parts={[[T`6 +`, wf(scene, 6, 'six')], [T`4 =`, wf(scene, 6, 'four')]]} />
      <BigBadge x={910} y={690} value="10" start={wf(scene, 7, 'ten')} />
      <Confetti x={910} y={690} start={wf(scene, 7, 'ten')} seed={10} />
      <ChoiceRow x={60} y={160} w={1800} size={56} start={L7} greenAt={wf(scene, 7, 'choice')} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: place the M's first ----------
const QX = (g: number) => 960 + (g - 1.5) * 150;
const M2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const mF = wf(scene, 0, "m's");
  const dark = lin(wf(scene, 2, 'so'), wf(scene, 2, 'patterns', 0, 8), 5);
  const darkAt = (f: number) => { let d = -1; dark.slice(0, 4).forEach((t, k) => { if (f >= t) d = k; }); return d; };
  const gs = [wf(scene, 1, 'ends'), wf(scene, 1, 'gaps'), wf(scene, 1, 'gaps', 0, 8), wf(scene, 1, 'ends', 0, 8)];
  const two = wf(scene, 2, 'two');
  const f = useCurrentFrame();
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} hot={ch === 'M' ? [mF] : []} end={L2 + 10} kf={[[0, rx(i), 420, 1]]} />
      ))}
      {[0, 1, 2].map((j) => (
        <Tl key={j} ch="" kind="b" kf={[[wf(scene, 1, 'other') + j * 4, 960 + (j - 1) * 150, 480, 1]]} />
      ))}
      <Chip x={960} y={170} center start={wf(scene, 1, 'three')} end={L3} color={VIO} soft size={52}>3 other letters</Chip>
      {[0, 1, 2, 3].map((g) => (
        <Arrow key={g} x={QX(g)} top={305} start={gs[g]} ring={g === 0 || g === 3} color={g === 0 || g === 3 ? DARKG : GRN} alpha={(fr) => (darkAt(fr) === g ? 0.2 : 1)} />
      ))}
      <EqSplit x={960} y={640} center size={80} end={dark[0]} parts={[[T`2`, wf(scene, 1, 'two')], [T`+ 2`, wf(scene, 1, 'plus')], [T`= 4 \text{ places}`, wf(scene, 1, 'four')]]} lastColor={OK} />
      {/* L3: two M's in one place touch; then one place stays empty */}
      <Tl ch="M" kind="r" kf={[[two, QX(1) - 38, 235, 0.55]]} end={dark[0] - 4} />
      <Tl ch="M" kind="r" kf={[[two + 4, QX(1) + 38, 235, 0.55]]} end={dark[0] - 4} />
      {[0, 1, 2, 3].map((g) => (f >= dark[0] && darkAt(f) !== g ? <Tl key={g} ch="M" kind="o" kf={[[dark[0], QX(g), 235, 0.55]]} /> : null))}
      <Chip x={960} y={640} center start={wf(scene, 2, 'four patterns')} color={GRN} size={56}>4 patterns</Chip>
    </>
  );
};

const FCY = 330;
const OPEN_A = [0, 2, 4];
const Fill: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5] = [2, 3, 4, 5].map((i) => at(scene, i));
  const s0 = sq(scene, 0, 'one three five two four six');
  const s2 = sq(scene, 2, 'one three six one four six');
  const stepsA = lin(wf(scene, 1, 'can take', 0, 10), wf(scene, 1, 'three ways', 0, -10), 3);
  const soB = wf(scene, 3, 'so');
  const takes = wf(scene, 3, 'takes');
  const those = wf(scene, 3, 'those');
  const sum = sq(scene, 4, 'three three two two');
  const spots = (ms: number[], starts: number[], end: number) => ms.map((m, k) => <OnSpot key={`${m}-${starts[k]}`} i={m} cy={FCY} ch="M" kind="o" start={starts[k]} end={end} />);
  return (
    <>
      <Strip cy={FCY} numsAt={0} end={L4} />
      {/* L1 */}
      {spots([0, 2, 4], s0.slice(0, 3), s0[3] - 2)}
      {spots([1, 3, 5], s0.slice(3), L2)}
      {/* L2: L steps through the three open spots */}
      {OPEN_A.map((o, k) => (
        <Win key={o} from={stepsA[k]} to={k === 2 ? L2 : stepsA[k + 1]}>
          {OPEN_A.map((p) => <OnSpot key={p} i={p} cy={FCY} ch={p === o ? 'L' : 'A'} kind={p === o ? 'a' : 'n'} start={0} />)}
        </Win>
      ))}
      <Chip x={510} y={620} center start={wf(scene, 1, 'three ways')} end={L5} color={GRN} size={52}>end empty: 3 ways each</Chip>
      {/* L3 */}
      {spots([0, 2, 5], [s2[0], s2[1], s2[2]], s2[3] - 2)}
      {spots([0, 3, 5], [s2[3], s2[4], s2[5]], soB)}
      {/* L4: touching open spots glow, the L takes one of them */}
      <Glow cy={FCY} i={1} start={wf(scene, 3, 'touch')} end={soB} />
      {spots([0, 2, 5], [soB, soB, soB], L4)}
      <Glow cy={FCY} i={3} start={soB} end={L4} />
      <Win from={takes} to={those}>
        <OnSpot i={3} cy={FCY} ch="L" kind="a" start={0} />
        <OnSpot i={4} cy={FCY} ch="A" kind="n" start={0} />
        <OnSpot i={1} cy={FCY} ch="A" kind="n" start={0} />
      </Win>
      <Win from={those} to={L4}>
        <OnSpot i={4} cy={FCY} ch="L" kind="a" start={0} />
        <OnSpot i={3} cy={FCY} ch="A" kind="n" start={0} />
        <OnSpot i={1} cy={FCY} ch="A" kind="n" start={0} />
      </Win>
      <Chip x={1400} y={620} center start={wf(scene, 3, 'two ways')} end={L5} color={VIO} size={52}>inside empty: 2 ways each</Chip>
      {/* L5 */}
      <EqSplit x={960} y={300} center size={84} parts={[[T`3`, sum[0]], [T`+ 3`, sum[1]], [T`+ 2`, sum[2]], [T`+ 2 =`, sum[3]], [T`10`, wf(scene, 4, 'ten')]]} lastColor={OK} />
      <Chip x={960} y={470} center start={wf(scene, 4, 'matches')} color={GRN} soft size={60}>Same answer ✓</Chip>
      {/* L6 */}
      <Win from={L5} to={INF}>
        <Label x={960} y={600} start={L5} size={64} weight={900}>When to pick it</Label>
        <Chip x={690} y={705} center start={wf(scene, 5, 'when one')} color={VIO} soft size={52}>one letter shows up a lot</Chip>
        <Chip x={1330} y={705} center start={wf(scene, 5, 'place')} color={GRN} soft size={52}>place it first</Chip>
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const CARD = { x: 150, y: 140, w: 1620, h: 670 };
const TrapHead: React.FC<{ letter: string; value: string; start: number; strike?: number }> = ({ letter, value, start, strike }) => (
  <Label x={CARD.x + 60} y={CARD.y + 30} center={false} start={start} size={104} weight={900} color={RED} strike={strike}>({letter}) {value}</Label>
);
const Traps: SceneComponent = ({ scene }) => {
  const [L2, L3, L4] = [1, 2, 3].map((i) => at(scene, i));
  const cx = CARD.x + 60;
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const cy4 = CARD.y + 400;
  return (
    <>
      {/* D 12 */}
      <Win from={0} to={L2}>
        <Box x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={0} color={RED} solid />
        <TrapHead letter="D" value="12" start={w(0, 'twelve')} strike={w(0, 'each')} />
        <Label x={cx} y={CARD.y + 190} center={false} start={w(0, 'touch')} size={56}>the A's may touch</Label>
        <Rw cx={960} cy={CARD.y + 400} l="MLMAAM" s={110} start={w(0, 'touch')} bars={w(0, 'touch', 0) + 10} />
        <EqSplit x={cx} y={CARD.y + 530} size={84} parts={[[T`4 \times`, w(0, 'four')], [T`3 =`, w(0, 'three')], [T`12`, w(0, 'three') + 8]]} lastColor={RED} />
      </Win>
      {/* A 6 */}
      <Win from={L2} to={L3}>
        <Box x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L2} color={RED} solid />
        <TrapHead letter="A" value="6" start={w(1, 'six')} strike={w(1, 'misses')} />
        <Label x={cx} y={CARD.y + 160} center={false} start={w(1, 'perfect')} size={56}>only the perfect row, plus the L</Label>
        <Rw cx={960} cy={CARD.y + 300} l="MAMAM" s={110} start={w(1, 'perfect')} />
        <Label x={cx} y={CARD.y + 400} center={false} start={w(1, 'misses')} size={56} color={RED}>misses rows like this one:</Label>
        <Rw cx={960} cy={CARD.y + 555} l="MAMLMA" s={110} start={w(1, 'misses')} />
      </Win>
      {/* B 8 */}
      <Win from={L3} to={L4}>
        <Box x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L3} color={RED} solid />
        <TrapHead letter="B" value="8" start={w(2, 'eight')} strike={w(2, 'two of')} />
        <EqSplit x={cx} y={CARD.y + 200} size={84} parts={[[T`4 \times 2 =`, w(2, 'two spots')], [T`8`, w(2, 'two spots', 0) + 14]]} lastColor={RED} />
        <Label x={cx} y={CARD.y + 360} center={false} start={w(2, 'every')} size={56}>the real spots for the L:</Label>
        {lin(wf(scene, 2, 'pattern', 0, 14), w(2, 'have'), 4).map((t, k) => (
          <Chip key={k} x={cx + 120 + k * 200} y={CARD.y + 450} start={t} color={k < 2 ? GRN : AMB} size={84}>{k < 2 ? 3 : 2}</Chip>
        ))}
      </Win>
      {/* E 20 */}
      <Win from={L4} to={INF}>
        <Box x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L4} color={RED} solid />
        <TrapHead letter="E" value="20" start={w(3, 'twenty')} strike={w(3, 'even')} />
        <Label x={cx} y={CARD.y + 190} center={false} start={w(3, 'choose three')} size={56}>any 3 of the 6 spots for the M's</Label>
        <Strip cy={cy4 - 10} start={w(3, 'choose three')} />
        {[0, 1, 2].map((i) => (
          <OnSpot key={i} i={i} cy={cy4 - 10} ch="M" kind="o" start={w(3, 'choose three') + 8 + i * 6} />
        ))}
        <Label x={960} y={CARD.y + 560} start={w(3, 'touching')} size={60} color={RED} weight={900}>even touching ones</Label>
        <Glow cy={cy4 - 10} i={0} n={3} start={w(3, 'touching')} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const LEV = 'LEVEL';
const vx = (j: number, s = 1, cx = 960) => rx(j, s, cx, 5);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    {LEV.split('').map((ch, j) => (
      <Tl key={j} ch={ch} kind={LV[ch]} arc={40} kf={[[wf(scene, 0, 'take'), vx(j), 380, 1]]} />
    ))}
    <Chip x={960} y={520} center start={wf(scene, 0, 'five')} color={VIO} soft size={56}>5 letters</Chip>
    <Label x={960} y={640} start={wf(scene, 1, 'how')} size={64} weight={900}>No two matching letters side by side.</Label>
    <Label x={960} y={730} start={wf(scene, 1, 'how')} size={64} weight={900} color={GRN}>How many arrangements?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    {LEV.split('').map((ch, j) => (
      <Tl key={j} ch={ch} kind={LV[ch]} kf={[[0, vx(j, 0.9, 640), 350, 0.9]]} />
    ))}
    <Label x={640} y={470} start={0} size={56} weight={900}>No two matching letters side by side.</Label>
    <Label x={640} y={550} start={0} size={56} weight={900} color={GRN}>How many arrangements?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [L2, L3, L4] = [1, 2, 3].map((i) => at(scene, i));
  const aside = wf(scene, 0, 'aside');
  const x4 = (j: number) => rx(j, 1, 960, 4);
  const ax = (g: number) => 750 + (g - 2) * 110;
  const gaps = [wf(scene, 1, 'gaps'), wf(scene, 1, 'gaps', 0, 7), wf(scene, 1, 'gaps', 0, 14)];
  const must = wf(scene, 2, 'must');
  const endF = wf(scene, 1, 'ends');
  const eqR = sq(scene, 3, 'ten plus two is');
  return (
    <>
      <Tray start={aside + 4} end={must + 8} label="V waits" />
      {/* L1: V aside, the two perfect rows */}
      {LEV.split('').map((ch, j) => {
        const k = j < 2 ? j : j - 1;
        return ch === 'V' ? (
          <Tl key={j} ch="V" kind="a" arc={60} end={must + 8} kf={[[0, vx(j), 420, 1], [aside, vx(j), 420, 1], [aside + 28, TRAY.x, TRAY.y, 0.6]]} />
        ) : (
          <Tl key={j} ch={ch} kind={LV[ch]} end={wf(scene, 0, 'no touching')} kf={[[0, vx(j), 420, 1], [aside, vx(j), 420, 1], [aside + 24, x4(k), 420, 1]]} />
        );
      })}
      <Box x={200} y={150} w={1100} h={480} start={wf(scene, 0, 'no touching')} end={L3} color={GRN} label="0 touching pairs" />
      <Rw cx={750} cy={415} l="LELE" s={100} km={LV} start={wf(scene, 0, 'l e l e')} end={L3} />
      <Rw cx={750} cy={540} l="ELEL" s={100} km={LV} start={wf(scene, 0, 'e l e l')} end={L3} />
      {/* L2: five spots for the V */}
      {[0, 1, 2, 3, 4].map((g) => {
        const st = g === 0 ? endF : g === 4 ? endF + 8 : gaps[g - 1];
        return <Arrow key={g} x={ax(g)} top={262} start={st} end={L3} ring={g === 0 || g === 4} color={g === 0 || g === 4 ? DARKG : GRN} />;
      })}
      <EqSplit x={750} y={670} center size={84} end={L3} parts={[[T`2 \times 5 =`, wf(scene, 1, 'two times')], [T`10`, wf(scene, 1, 'ten')]]} lastColor={GRN} />
      <Chip x={1130} y={370} center start={wf(scene, 1, 'five spots')} end={L3} color={GRN} soft size={52}>5 spots</Chip>
      <Chip x={1595} y={370} center start={wf(scene, 1, 'ten')} color={GRN} size={52}>0 pairs: 10 rows</Chip>
      {/* L3: one-pair rows */}
      <Box x={200} y={150} w={1100} h={480} start={L3} end={L4} color={AMB} label="1 touching pair" />
      <Rw cx={750} cy={415} l="LEEL" s={100} km={LV} start={wf(scene, 2, 'l e e l')} end={L4} bars={wf(scene, 2, 'l e e l', 0, 10)} ins={{ idx: 2, ch: 'V', at: must }} />
      <Rw cx={750} cy={540} l="ELLE" s={100} km={LV} start={wf(scene, 2, 'e l l e')} end={L4} bars={wf(scene, 2, 'e l l e', 0, 10)} ins={{ idx: 2, ch: 'V', at: must }} />
      <Chip x={1595} y={480} center start={wf(scene, 2, 'that\'s two')} color={AMB} size={52}>1 pair: 2 rows</Chip>
      {/* L4: two-pair rows, then the sum */}
      <Box x={200} y={150} w={1100} h={480} start={L4} color={GREY} label="2 pairs" />
      <Rw cx={750} cy={415} l="LLEE" s={100} km={LV} start={wf(scene, 3, 'l l e e')} bars={wf(scene, 3, 'l l e e', 0, 10)} />
      <Rw cx={750} cy={540} l="EELL" s={100} km={LV} start={wf(scene, 3, 'e e l l')} bars={wf(scene, 3, 'e e l l', 0, 10)} />
      <EqSplit x={750} y={670} center size={84} parts={[[T`10 +`, eqR[0]], [T`2 =`, eqR[2]]]} />
      {/* L5 */}
      <BigBadge x={1595} y={720} value="12" start={wf(scene, 4, 'twelve')} />
      <Confetti x={1595} y={720} start={wf(scene, 4, 'twelve')} seed={12} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const ta = wf(scene, 0, 'aside');
  const lu = wf(scene, 0, 'line up');
  const back = wf(scene, 1, 'back');
  const L2 = at(scene, 1);
  return (
    <>
      <Tray start={ta + 4} end={back + 14} />
      <Label x={960} y={190} start={wf(scene, 0, 'big')} size={64} weight={900}>Set the odd letter aside</Label>
      {[0, 1, 2, 3, 4].map((j) => (
        <Tl key={j} ch={WORD[j]} kind={kd(WORD[j])} kf={[[0, rx(j), 420, 1], [lu, rx(j), 420, 1], [lu + 24, x5(j), 420, 1], [back, x5(j), 420, 1], [back + 24, j < 3 ? rx(j) : rx(j + 1), 420, 1]]} />
      ))}
      <Tl ch="L" kind="a" arc={70} kf={[[0, rx(5), 420, 1], [ta, rx(5), 420, 1], [ta + 28, TRAY.x, TRAY.y, 0.6], [back, TRAY.x, TRAY.y, 0.6], [back + 26, rx(3), 420, 1]]} />
      <Win from={L2} to={back + 10}>
        <div style={{ position: 'absolute', left: x5(2), width: PITCH, top: 486, height: 14, borderRadius: 14, background: RED }} />
      </Win>
      <Label x={960} y={600} start={wf(scene, 1, 'split')} size={56} color={VIO} weight={900}>it splits ONE pair</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  aside: Aside,
  zero: Zero,
  onepair: OneP,
  'sol2-m': M2,
  'sol2-fill': Fill,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the six tiles, the touching M M pair outlined in red.
export const Thumb: React.FC = () => {
  const s = 96;
  const pitch = 106;
  const x0 = 22;
  const colors: Record<string, [string, string, string]> = { M: ['rgba(123,97,255,0.2)', '#7b61ff', '#5238e0'], A: ['#fff', '#333', '#333'], L: ['rgba(245,159,10,0.25)', '#f59f0a', '#a35f00'] };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Who Sits</span>, <span key="b"><span style={{ color: RED }}>Where?</span></span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {'MAMMAL'.split('').map((ch, j) => {
          const [bg, bd, fg] = colors[ch];
          return (
            <g key={j}>
              <rect x={x0 + j * pitch} y={250} width={s} height={s} rx={22} fill={bg} stroke={bd} strokeWidth={5} />
              <text x={x0 + j * pitch + s / 2} y={250 + s / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={62} fontWeight={900} fill={fg}>{ch}</text>
            </g>
          );
        })}
        <rect x={x0 + 2 * pitch - 5} y={245} width={2 * pitch} height={s + 10} rx={26} fill="none" stroke={RED} strokeWidth={8} />
      </svg>
    </ThumbFrame>
  );
};
