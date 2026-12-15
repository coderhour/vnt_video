import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-three-seats-spaced-out';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = '#21c45d';
const VIO = '#7b61ff';
const AMB = '#f59e0b';
const RED = '#ef4343';
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const PILE = [VIO, GRN, AMB]; // remainder 0 / 1 / 2

type Words = Record<string, [string, number][]>;
/** Words of line i with hyphenated numbers split ("thirty-six" -> thirty, six at the same frame). */
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] as [string, number][]).flatMap(([w, fr]) => w.toLowerCase().split('-').filter(Boolean).map((p) => [p, fr] as [string, number]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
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
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- seat geometry: 30 tiles, 60 px pitch, x from 60 to 1860 ----------
const PX = 60, PITCH = 60, TW = 56, TH = 64;
const sxL = (k: number) => PX + (k - 1) * PITCH;
const sxC = (k: number) => sxL(k) + TW / 2;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- the seat row ----------
const Seats: React.FC<{ y: number; n?: number; start?: number; end?: number; tint?: Record<number, string>; tintAt?: number; greyFrom?: number; greyAt?: number; greyEnd?: number; gone?: Record<number, number> }> = ({
  y, n = 30, start = 0, end = INF, tint, tintAt = 0, greyFrom = 99, greyAt = INF, greyEnd = INF, gone = {},
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {range(n).map((i) => {
        const k = i + 1;
        if (gone[k] !== undefined && f >= gone[k]) return null;
        const t = tint && f >= tintAt ? tint[k] : undefined;
        const g = k >= greyFrom ? ease(f, greyAt, 12) * (1 - ease(f, greyEnd, 8)) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: sxL(k), top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 12, background: t ?? NEU, border: t ? 'none' : '3px solid #cfd4e2', color: t ? '#fff' : C.ink, opacity: 1 - 0.72 * g,
            fontSize: 48, fontWeight: 800, letterSpacing: -2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {k}
          </div>
        );
      })}
    </div>
  );
};

/** A picked seat: a filled tile over the row, with a name above. `text` replaces the seat number in the tile. */
const Tok: React.FC<{ y: number; seat: number; hop?: number; label?: string; labelAt?: number; text?: string; start?: number; end?: number; color?: string; labelColor?: string }> = ({
  y, seat, hop = 0, label, labelAt = 0, text, start = 0, end = INF, color = GRN, labelColor = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  const o = ease(f, start, 6) * (1 - ease(f, end - 6, 6));
  return (
    <div style={{ position: 'absolute', left: sxL(seat), top: y - hop * 16, width: TW, height: TH, opacity: o, transform: `scale(${p})` }}>
      <div style={{ width: TW, height: TH, boxSizing: 'border-box', borderRadius: 12, background: color, color: '#fff', fontSize: 48, fontWeight: 900, letterSpacing: -2, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }}>
        {text ?? seat}
      </div>
      {label && <div style={{ position: 'absolute', left: -30, width: TW + 60, top: -58, textAlign: 'center', fontSize: 48, fontWeight: 900, fontStyle: 'italic', color: labelColor, whiteSpace: 'nowrap', opacity: ease(f, labelAt, 8) }}>{label}</div>}
    </div>
  );
};

/** Seat-by-seat slide: the seat the token is on at frame f (integer), plus a hop value 0..1 for the arc. */
const slide = (f: number, from: number, to: number, start: number, step = 7) => {
  if (f < start) return { s: from, hop: 0 };
  const d = to - from;
  const n = Math.min(Math.abs(d), Math.floor((f - start) / step) + 1);
  const done = n >= Math.abs(d) && f - start >= Math.abs(d) * step;
  const frac = done ? 0 : ((f - start) / step) % 1;
  return { s: from + Math.sign(d) * n, hop: Math.sin(Math.PI * frac) };
};

/** A bracket under the row between seats a and b, with a label. */
const Bracket: React.FC<{ a: number; b: number; y: number; label: string; start?: number; end?: number; color?: string; pulse?: number; size?: number }> = ({
  a, b, y, label, start = 0, end = INF, color = MET, pulse = INF, size = 48,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = sxC(Math.min(a, b)), x2 = sxC(Math.max(a, b));
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const pl = f >= pulse ? Math.sin(Math.PI * Math.min(1, ((f - pulse) % 40) / 40)) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, height: 6, borderRadius: 3, background: color }} />
      <div style={{ position: 'absolute', left: x1 - 3, top: y - 18, width: 6, height: 24, borderRadius: 3, background: color }} />
      <div style={{ position: 'absolute', left: x2 - 3, top: y - 18, width: 6, height: 24, borderRadius: 3, background: color }} />
      {label && <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y + 10, transform: `translateX(-50%) scale(${1 + 0.12 * pl})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color }}>{label}</div>}
    </div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end = INF, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const tx = lerp(x1, x2, p), ty = lerp(y1, y2, p);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hs = 22;
  const pts = [[tx, ty], [tx - hs * Math.cos(ang - 0.45), ty - hs * Math.sin(ang - 0.45)], [tx - hs * Math.cos(ang + 0.45), ty - hs * Math.sin(ang + 0.45)]].map((q) => q.join(',')).join(' ');
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={tx} y2={ty} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <polygon points={pts} fill={color} />
    </svg>
  );
};

const Dot: React.FC<{ c: string; d?: number }> = ({ c, d = 40 }) => <span style={{ display: 'inline-block', width: d, height: d, borderRadius: '50%', background: c, boxShadow: '0 2px 6px rgba(30,40,80,0.2)' }} />;

/** A pill of three colored dots (a "mix" of remainders), optionally with a ✓ / ✗ that lands at `markAt`. */
const MixChip: React.FC<{ x: number; y: number; cols: string[]; start: number; end?: number; mark?: string; markAt?: number; markColor?: string; d?: number; frame?: string }> = ({
  x, y, cols, start, end = INF, mark, markAt = INF, markColor = OK, d = 40, frame = C.line,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', gap: Math.round(d * 0.3), background: '#fff', border: `5px solid ${frame}`, borderRadius: 999, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
      {cols.map((c, i) => <Dot key={i} c={c} d={d} />)}
      <span style={{ width: 54, textAlign: 'center', fontSize: 50, fontWeight: 900, color: markColor, opacity: ease(f, markAt, 8), transform: `scale(${0.6 + 0.4 * pop(f, markAt)})` }}>{mark ?? ''}</span>
    </div>
  );
};

// ---------- pile cards ----------
const CX3 = [560, 960, 1360];
const PileCards: React.FC<{ y: number; texts: string[]; cx?: number[]; start: number; end?: number; glow?: Record<number, number>; grey?: number[] }> = ({ y, texts, cx = CX3, start, end = INF, glow = {}, grey = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {texts.map((t, i) => {
        const col = grey.includes(i) ? '#aab1c2' : PILE[i];
        const g = glow[i] !== undefined ? ease(f, glow[i], 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: cx[i] - 150, top: y, width: 300, height: 88, boxSizing: 'border-box', borderRadius: 24, background: grey.includes(i) ? '#f1f2f6' : '#fff', border: `${5 + 4 * g}px ${grey.includes(i) ? 'dashed' : 'solid'} ${col}`, color: col, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: g > 0 ? `0 0 ${26 * g}px ${col}` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.05 * g})` }}>
            {t}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      {mk(m6, 'How many')} {t(T`3`)}-element subsets {t(T`\{x, y, z\}`)} of {mk(m1, t(T`\{1, 2, \ldots, 30\}`))} with {mk(m2, t(T`x < y < z`))} satisfy {mk(m3, t(T`y - x \ge 4`))}, {mk(m4, t(T`z - y \ge 4`))}, and {mk(m5, <>{t(T`x + y + z`)} divisible by {t(T`3`)}</>)}?
    </div>
  );
};

const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; secondAt?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, secondAt = 0 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      Same rules: {mk(m1, <>{t(T`1`)} to {t(T`30`)}</>)}, {mk(m3, <>{t(T`x + y + z`)} divisible by {t(T`3`)}</>)},
      <span style={{ opacity: ease(f, secondAt, 10) }}> but {mk(m2, <>{t(T`y - x \ge 7`)} and {t(T`z - y \ge 7`)}</>)}. How many sets?</span>
    </div>
  );
};

const CH = ['A 680', 'B 736', 'C 848', 'D 981', 'E 1360'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; green?: Record<number, number>; red?: Record<number, number>; start?: number; end?: number }> = ({ x, y, size, pulses = [], green = {}, red = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const g = green[i] !== undefined && f >= green[i];
        const r = red[i] !== undefined && f >= red[i];
        const gp = g ? pop(f, green[i]) : 1;
        const bg = g ? OK : r ? RED : C.card;
        return (
          <div key={i} style={{ background: bg, color: g || r ? '#fff' : C.ink, border: `4px solid ${g ? OK : r ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{g ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const IR = 340;
const Intro: SceneComponent = ({ scene }) => {
  const b = wf(scene, 0, 'at least four apart');
  return (
    <>
      <Chip x={960} y={170} center start={wf(scene, 0, 'ramona')} color={VIO} size={56}>Ramona&apos;s seats</Chip>
      <Seats y={IR} />
      {[4, 8, 27].map((k) => <Tok key={k} y={IR} seat={k} />)}
      <Bracket a={4} b={8} y={IR + TH + 22} label="≥ 4" start={b} color={RED} />
      <Bracket a={8} b={27} y={IR + TH + 22} label="≥ 4" start={b + 8} color={RED} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = IR - 200 * ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'six hundred eighty'), wf(scene, 4, 'seven hundred thirty six'), wf(scene, 4, 'eight hundred forty eight'), wf(scene, 5, 'nine hundred eighty one'), wf(scene, 5, 'one thousand three hundred sixty')];
  return (
    <>
      <Seats y={y} />
      {[4, 8, 27].map((k) => <Tok key={k} y={y} seat={k} />)}
      <QCard y={236} w={1800} sz={50} m1={wf(scene, 1, 'one to thirty')} m2={wf(scene, 1, 'x less than y')} m3={wf(scene, 2, 'y minus x')} m4={wf(scene, 2, 'z minus y')} m5={wf(scene, 2, 'divisible by three')} m6={wf(scene, 3, 'how many')} />
      <ChoiceRow x={120} y={560} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const AR = 300;
const Asked: SceneComponent = ({ scene }) => {
  const l1 = [wf(scene, 0, 'listed'), wf(scene, 0, 'small'), wf(scene, 0, 'big')];
  return (
    <>
      <Seats y={AR} />
      <Tok y={AR} seat={4} label="x" labelAt={l1[0]} />
      <Tok y={AR} seat={8} label="y" labelAt={l1[1]} />
      <Tok y={AR} seat={27} label="z" labelAt={l1[2]} />
      <Bracket a={4} b={8} y={AR + TH + 22} label="4 apart ✓ allowed" start={wf(scene, 1, 'four or more apart')} color={GRN} />
      <Chip x={960} y={600} center soft color={VIO} start={wf(scene, 1, 'multiple of three')}>total: multiple of 3</Chip>
      <Label x={960} y={740} start={l1[2] + 10} end={at(scene, 1)} size={56} color={C.muted}>x &lt; y &lt; z, small to big</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={48} y={150} />
    <ChoiceRow x={60} y={540} size={48} />
    <Seats y={770} />
    {[4, 8, 27].map((k) => <Tok key={k} y={770} seat={k} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

// ---------- solution 1: squeeze ----------
const R1 = 270, R2 = 540;
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ys = wf(scene, 1, 'slide y down'), zs = wf(scene, 1, 'slide z down');
  const reset = at(scene, 3);
  const one = wf(scene, 2, 'one or more');
  const yS = slide(f, 8, 5, ys), zS = slide(f, 27, 21, zs);
  const sq1 = f < reset;
  const ySeat = sq1 ? yS.s : 8, zSeat = sq1 ? zS.s : 27;
  const [p4, p5, p21] = sq(scene, 3, 'four five twenty one', 'squeezes to');
  const lab = f < ys ? '≥ 4' : f < one ? '' : '≥ 1';
  const bc = f < ys ? RED : GRN;
  const bEnd = reset;
  const eq1 = wf(scene, 5, 'three plus six');
  const L7 = at(scene, 6);
  const arrowY = R1 + TH + 6, arrowB = R2 - 8;
  return (
    <>
      <Seats y={R1} greyFrom={25} greyAt={wf(scene, 2, 'at most thirty')} greyEnd={reset} />
      <Tok y={R1} seat={4} label="x" />
      <Tok y={R1} seat={ySeat} hop={sq1 ? yS.hop : 0} label="y" />
      <Tok y={R1} seat={zSeat} hop={sq1 ? zS.hop : 0} label="z" />
      {/* L1: the gap brackets are the hard part */}
      <Bracket a={4} b={ySeat} y={R1 + TH + 22} label={lab} start={wf(scene, 0, 'gap rule')} end={bEnd} color={bc} pulse={f < ys ? wf(scene, 0, 'hard part') : INF} />
      <Bracket a={ySeat} b={zSeat} y={R1 + TH + 22} label={lab} start={wf(scene, 0, 'gap rule')} end={bEnd} color={bc} pulse={f < ys ? wf(scene, 0, 'hard part') + 10 : INF} />
      {/* L2: the slides */}
      <Chip x={sxC(5)} y={R1 - 150} center start={ys} end={reset} color={VIO} size={52}>−3</Chip>
      <Chip x={sxC(21)} y={R1 - 150} center start={zs} end={reset} color={VIO} size={52}>−6</Chip>
      {/* L3: z <= 30 becomes z - 6 <= 24 */}
      <Chip x={1650} y={R1 - 150} center start={wf(scene, 2, 'at most thirty')} end={reset} color={f < wf(scene, 2, 'now at most') ? MET : OK} size={52}>
        {f < wf(scene, 2, 'now at most') ? 'z ≤ 30' : 'z − 6 ≤ 24'}
      </Chip>
      <Seats y={R2} n={24} start={wf(scene, 2, 'now at most')} />
      {/* L4: the example */}
      <Tok y={R2} seat={4} start={p4} />
      <Tok y={R2} seat={5} start={p5} />
      <Tok y={R2} seat={21} start={p21} />
      <Arrow x1={sxC(8)} y1={arrowY} x2={sxC(5)} y2={arrowB} start={p5 - 6} end={wf(scene, 4, 'works backwards')} color={MET} />
      <Arrow x1={sxC(27)} y1={arrowY} x2={sxC(21)} y2={arrowB} start={p21 - 6} end={wf(scene, 4, 'works backwards')} color={MET} />
      {/* L5: and back again */}
      <Arrow x1={sxC(5)} y1={arrowB} x2={sxC(8)} y2={arrowY} start={wf(scene, 4, 'works backwards')} color={OK} />
      <Arrow x1={sxC(21)} y1={arrowB} x2={sxC(27)} y2={arrowY} start={wf(scene, 4, 'works backwards') + 6} color={OK} />
      <Chip x={960} y={670} center soft color={VIO} start={wf(scene, 4, 'any three numbers')} end={at(scene, 5)} size={52}>any 3 of 1–24 ↔ one good set</Chip>
      {/* L6 */}
      <EqSplit x={100} y={640} end={wf(scene, 6, 'thirty nine', 0, -24)} parts={[[T`3 + 6 =`, eq1], [T`9`, wf(scene, 5, 'is nine')]]} />
      <EqSplit x={100} y={735} end={wf(scene, 6, 'thirty nine', 0, -24)} parts={[[T`9 = 3 \times 3`, wf(scene, 5, 'multiple of three')]]} />
      <Chip x={620} y={735} start={wf(scene, 5, 'multiple of three', 0, 8)} end={wf(scene, 6, 'thirty nine', 0, -24)} color={OK} soft size={50}>multiple of 3</Chip>
      {/* L7 */}
      <EqSplit x={100} y={640} parts={[[T`4 + 8 + 27 =`, wf(scene, 6, 'thirty nine', 0, -16)], [T`39`, wf(scene, 6, 'thirty nine')]]} />
      <EqSplit x={100} y={735} parts={[[T`4 + 5 + 21 =`, wf(scene, 6, 'became thirty', 0, -4)], [T`30`, wf(scene, 6, 'became thirty', 1)]]} />
      <Chip x={800} y={640} start={wf(scene, 6, 'multiples of three')} color={OK} soft size={50}>multiple of 3</Chip>
      <Chip x={800} y={735} start={wf(scene, 6, 'multiples of three', 0, 8)} color={OK} soft size={50}>multiple of 3</Chip>
    </>
  );
};

// ---------- solution 1: piles ----------
const PCX = [480, 840, 1200];
const slotY = (j: number) => 290 + j * 60;
const RWY = 140;
const STG = 2;
const Piles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = wf(scene, 0, 'remainder zero', 1), s1 = wf(scene, 0, 'zero one or two', 1), s2 = wf(scene, 0, 'zero one or two', 3);
  const b0 = s0 - 10, b1 = Math.max(s1, b0 + 8 * STG + 2), b2 = Math.max(s2, b1 + 8 * STG + 2);
  const base = [b0, b1, b2];
  const info = range(24).map((i) => {
    const n = i + 1, r = n % 3;
    const j = r === 0 ? n / 3 - 1 : (n - r) / 3;
    return { n, r, j, start: base[r] + j * STG };
  });
  const gone: Record<number, number> = {};
  info.forEach((c) => { gone[c.n] = c.start; });
  const each = wf(scene, 0, 'eight in each pile');
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      <Seats y={RWY} n={24} gone={gone} />
      {range(3).map((r) => (
        <Label key={r} x={PCX[r]} y={225} start={base[r] - 4} size={50} color={PILE[r]} weight={900}>remainder {r}</Label>
      ))}
      {info.map((c) => {
        if (f < c.start) return null;
        const p = ease(f, c.start, 14);
        return (
          <div key={c.n} style={{ position: 'absolute', left: lerp(sxL(c.n), PCX[c.r] - 42, p), top: lerp(RWY, slotY(c.j), p), width: lerp(TW, 84, p), height: lerp(TH, 56, p), boxSizing: 'border-box', borderRadius: 12, background: PILE[c.r], color: '#fff', fontSize: 48, fontWeight: 900, letterSpacing: -2, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }}>
            {c.n}
          </div>
        );
      })}
      {range(3).map((r) => (
        <Label key={r} x={PCX[r]} y={782} start={each + r * 8} size={52} color={PILE[r]} weight={900}>8 each</Label>
      ))}
      {/* L2: which mixes work */}
      <Win from={L2} to={L4}>
        <Label x={1580} y={225} start={wf(scene, 1, 'which mixes work')} end={L4} size={50} color={C.ink}>mixes that work</Label>
      </Win>
      <MixChip x={1330} y={300} cols={[VIO, VIO, VIO]} start={wf(scene, 1, 'three from the remainder')} end={L4} mark="✓" markAt={wf(scene, 1, 'pile works')} />
      <MixChip x={1330} y={400} cols={[GRN, GRN, GRN]} start={wf(scene, 1, 'three ones')} end={L4} mark="✓" markAt={wf(scene, 1, 'three ones', 1, 8)} />
      <MixChip x={1330} y={500} cols={[AMB, AMB, AMB]} start={wf(scene, 1, 'three twos')} end={L4} mark="✓" markAt={wf(scene, 1, 'three twos', 1, 8)} />
      {/* L3: one of each */}
      <MixChip x={1330} y={620} cols={[VIO, GRN, AMB]} start={wf(scene, 2, 'one from each pile')} mark="✓" markAt={wf(scene, 2, 'is three', 0, -8)} />
      <EqSplit x={1330} y={715} parts={[[T`0 + 1 + 2 =`, wf(scene, 2, 'zero plus one plus two')], [T`3`, wf(scene, 2, 'is three', 1)]]} />
      {/* L4: the six that miss */}
      <Label x={1600} y={225} start={wf(scene, 3, 'six mixes')} size={50} color={RED} weight={900}>6 mixes</Label>
      {[[VIO, VIO, GRN], [VIO, VIO, AMB], [GRN, GRN, VIO], [GRN, GRN, AMB], [AMB, AMB, VIO], [AMB, AMB, GRN]].map((cols, k) => {
        const st = wf(scene, 3, 'six mixes') + k * 14;
        return <MixChip key={k} x={1290 + (k % 2) * 300} y={300 + Math.floor(k / 2) * 110} cols={cols} start={st} mark="✗" markAt={st + 8} markColor={RED} frame={RED} />;
      })}
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const dots = sq(scene, 1, 'eight eight eight', 'from each pile');
  const ans = wf(scene, 3, 'six hundred eighty');
  return (
    <>
      <PileCards y={150} texts={['8 numbers', '8 numbers', '8 numbers']} start={0} glow={{ 0: wf(scene, 0, 'one pile') }} />
      {/* L1 */}
      <EqSplit x={100} y={330} parts={[[T`8 \text{ choose } 3 =`, wf(scene, 0, 'eight choose three')], [T`56`, wf(scene, 0, 'fifty six')]]} />
      <EqSplit x={100} y={440} parts={[[T`3 \times 56 =`, wf(scene, 0, 'three piles make')], [T`168`, wf(scene, 0, 'sixty eight')]]} lastColor={VIO} />
      {/* L2 */}
      {dots.map((s, k) => (
        <Chip key={k} x={CX3[k]} y={262} center start={s} color={PILE[k]} size={48}>●</Chip>
      ))}
      <EqSplit x={1000} y={380} parts={[[T`8 \times 8 \times 8 =`, wf(scene, 1, 'eight times eight')], [T`512`, wf(scene, 1, 'five hundred twelve')]]} lastColor={VIO} />
      {/* L3 + L4 */}
      <EqSplit x={100} y={600} size={72} parts={[[T`168 + 512 =`, wf(scene, 2, 'one hundred sixty eight')], [<Swap key="s" q={wf(scene, 2, 'gives')} a={ans} />, wf(scene, 2, 'gives')]]} />
      <ChoiceRow x={120} y={765} size={54} start={L4} green={{ 0: ans }} />
      <Confetti x={1560} y={620} start={end} seed={5} />
      <Badge x={1560} y={620} value="680" start={end} />
      <Chime start={end} />
    </>
  );
};
const Swap: React.FC<{ q: number; a: number }> = ({ q, a }) => {
  const f = useCurrentFrame();
  void q;
  return f < a ? <span>?</span> : <span style={{ color: OK, fontWeight: 900, display: 'inline-block', transform: `scale(${Math.min(1.2, pop(f, a))})` }}>680</span>;
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const L7 = at(scene, 6);
  return (
    <>
      {/* L1 */}
      <EqSplit x={100} y={135} parts={[[T`24 \text{ choose } 3 =`, wf(scene, 0, 'twenty four choose three')], [T`2024`, wf(scene, 0, 'two thousand twenty four')]]} />
      <Label x={1000} y={190} center={false} start={wf(scene, 0, 'every squeezed set')} size={52} color={C.muted}>all squeezed sets</Label>
      {/* L2: a miss */}
      <MixChip x={100} y={250} cols={[VIO, VIO, GRN]} start={wf(scene, 1, 'misses')} frame={RED} />
      <Label x={530} y={256} center={false} start={wf(scene, 1, 'exactly two')} size={52} color={RED}>a miss: 2 share a pile</Label>
      {/* L3, L4: pile cards glow */}
      <PileCards y={350} texts={['pile', 'pile', 'pile']} start={wf(scene, 2, 'pick that pile')} glow={{ 0: wf(scene, 2, 'pick that pile'), 1: wf(scene, 3, 'other sixteen'), 2: wf(scene, 3, 'other sixteen') }} />
      <Label x={100} y={480} center={false} start={wf(scene, 2, 'three ways')} size={52} color={VIO}>3 ways</Label>
      <Eq x={420} y={470} start={wf(scene, 2, 'twenty eight ways', 0, -22)} tex={T`8 \text{ choose } 2 = 28`} size={60} />
      <Label x={1150} y={480} center={false} start={wf(scene, 3, 'sixteen ways')} size={52} color={AMB}>16 ways</Label>
      {/* L5 */}
      <EqSplit x={100} y={590} parts={[[T`3 \times 28 \times 16 =`, wf(scene, 4, 'three times')], [T`1344`, wf(scene, 4, 'one thousand three hundred forty four')], [<span key="m" style={{ color: RED, fontWeight: 900 }}>misses</span>, wf(scene, 4, 'misses')]]} />
      {/* L6 */}
      <EqSplit x={100} y={690} parts={[[T`2024 - 1344 =`, wf(scene, 5, 'two thousand twenty four')], [T`680`, wf(scene, 5, 'six hundred eighty')], [<span key="c" style={{ color: OK, fontWeight: 900 }}>✓</span>, wf(scene, 5, 'matches')]]} lastColor={OK} />
      <Chime start={end} />
      {/* L7 */}
      <Chip x={1150} y={590} start={wf(scene, 6, 'misses are easier')} color={VIO} soft size={50}>misses are easy to count</Chip>
      <Chip x={1150} y={690} start={wf(scene, 6, 'quick check')} color={GRN} soft size={50}>or a quick check</Chip>
      {L7 < 0 ? null : null}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tE = wf(scene, 0, 'one thousand three hundred sixty');
  const tD = wf(scene, 2, 'nine hundred eighty one');
  const tC = wf(scene, 4, 'eight hundred forty eight');
  const tB = wf(scene, 5, 'seven hundred thirty six');
  const L3 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const zs = wf(scene, 2, 'only three');
  const z = slide(f, 30, 27, zs, 10);
  const CY = 270, CH2 = 580;
  return (
    <>
      <ChoiceRow x={120} y={150} size={54} red={{ 4: tE, 3: tD, 2: tC, 1: tB }} />
      {/* E: skipped the gap rule */}
      <Card x={40} y={CY} w={1840} h={CH2} start={tE} end={L3} />
      <Label x={960} y={320} start={wf(scene, 0, 'skipped the gap rule')} end={L3} size={60} color={RED} weight={900}>gap rule ≥ 4</Label>
      <Strike x={715} y={354} w={500} start={wf(scene, 0, 'skipped the gap rule', 1)} end={L3} />
      <Label x={960} y={410} start={wf(scene, 1, 'ten per pile')} end={L3} size={60}>1 to 30: 10 per pile</Label>
      <EqSplit x={960} y={510} center end={L3} size={64} parts={[[T`10 \text{ choose } 3 = 120`, wf(scene, 1, 'ten choose three')]]} />
      <EqSplit x={960} y={640} center end={L3} size={72} parts={[[T`3 \times 120`, wf(scene, 1, 'three times ten')], [T`+ 10^3`, wf(scene, 1, 'ten cubed', 0, -6)], [T`= 1360`, wf(scene, 1, 'ten cubed', 1, -4)]]} lastColor={RED} />
      {/* D: z slid only 3 */}
      <Card x={40} y={CY} w={1840} h={CH2} start={tD} end={L4} />
      <Seats y={400} start={tD} end={L4} greyFrom={28} greyAt={wf(scene, 2, 'up to twenty seven')} />
      <Tok y={400} seat={z.s} hop={z.hop} text="z" start={tD} end={L4} />
      <Chip x={sxC(28)} y={310} center start={zs} end={L4} color={RED} size={52}>−3</Chip>
      <Label x={1500} y={500} start={wf(scene, 2, 'up to twenty seven')} end={L4} size={52} color={RED}>row ends at 27</Label>
      <Label x={960} y={620} start={wf(scene, 2, 'nine per pile')} end={L4} size={64}>9 per pile</Label>
      <EqSplit x={960} y={725} center end={L4} size={72} parts={[[T`252 + 729 =`, wf(scene, 3, 'two hundred fifty two')], [T`981`, wf(scene, 3, 'seven hundred twenty nine', 2, 0)]]} lastColor={RED} />
      {/* C: same-pile sets counted twice */}
      <Card x={40} y={CY} w={1840} h={CH2} start={tC} end={L5} />
      <Chip x={620} y={330} center start={wf(scene, 4, 'counting same pile sets twice')} end={L5} color={RED} soft size={64}>168</Chip>
      <Chip x={900} y={330} center start={wf(scene, 4, 'sets twice', 1, 4)} end={L5} color={RED} soft size={64}>168</Chip>
      <Label x={1320} y={338} start={wf(scene, 4, 'sets twice', 1)} end={L5} size={56} color={RED}>counted twice</Label>
      <EqSplit x={960} y={520} center end={L5} size={72} parts={[[T`336`, wf(scene, 4, 'three hundred thirty six')], [T`+ 512`, wf(scene, 4, 'five hundred twelve')], [T`= 848`, wf(scene, 4, 'five hundred twelve', 2, 0)]]} lastColor={RED} />
      {/* B: four piles */}
      <Card x={40} y={CY} w={1840} h={CH2} start={tB} />
      <PileCards y={330} cx={[360, 720, 1080, 1440]} texts={['pile', 'pile', 'pile', '?']} start={wf(scene, 5, 'four piles')} grey={[3]} />
      <Strike x={1290} y={365} w={300} start={wf(scene, 5, 'only three')} />
      <Label x={960} y={450} start={wf(scene, 5, 'only three')} size={60} color={RED} weight={900}>only 3 piles</Label>
      <EqSplit x={960} y={580} center size={72} parts={[[T`224`, wf(scene, 5, 'two hundred twenty four')], [T`+ 512`, wf(scene, 5, 'five hundred twelve')], [T`= 736`, wf(scene, 5, 'five hundred twelve', 2, 0)]]} lastColor={RED} />
    </>
  );
};

// ---------- variant ----------
const VR = 190;
const VCP = 440;
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const b = wf(scene, 1, 'at least seven');
  return (
    <>
      <Seats y={VR} />
      {[2, 9, 16].map((k) => <Tok key={k} y={VR} seat={k} />)}
      <Bracket a={2} b={9} y={VR + TH + 22} label="≥ 7" start={b} color={RED} />
      <Bracket a={9} b={16} y={VR + TH + 22} label="≥ 7" start={b + 8} color={RED} />
      <VCard y={VCP} w={1800} sz={52} m1={wf(scene, 0, 'one to thirty')} m3={wf(scene, 0, 'multiple of three')} m2={b} secondAt={L2} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard y={260} w={1300} sz={48} />
    <Seats y={770} />
    {[2, 9, 16].map((k) => <Tok key={k} y={770} seat={k} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const TINT: Record<number, string> = Object.fromEntries(range(18).map((i) => [i + 1, PILE[(i + 1) % 3]]));
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const VY = 270;
  const ys = wf(scene, 0, 'slide y down'), zs = wf(scene, 0, 'z down');
  const yS = slide(f, 9, 3, ys, 7), zS = slide(f, 16, 4, zs, 6);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Win from={0} to={wf(scene, 1, 'now z')}>
        <Seats y={VY} n={30} />
        <Tok y={VY} seat={2} label="x" />
        <Tok y={VY} seat={yS.s} hop={yS.hop} label="y" />
        <Tok y={VY} seat={zS.s} hop={zS.hop} label="z" />
        <Chip x={sxC(9)} y={VY - 150} center start={ys} color={VIO} size={52}>−6</Chip>
        <Chip x={sxC(16)} y={VY - 150} center start={zs} color={VIO} size={52}>−12</Chip>
        <Bracket a={2} b={3} y={VY + TH + 22} label="" start={w(1, 'shrinks by six')} color={RED} />
        <Bracket a={3} b={4} y={VY + TH + 22} label="" start={w(1, 'shrinks by six', 0, 8)} color={RED} />
        <Label x={sxC(4) + 40} y={VY + TH + 16} center={false} start={w(1, 'shrinks by six', 0, 8)} end={INF} size={52} color={RED} weight={900}>both gaps ≥ 1</Label>
        <EqSplit x={100} y={560} parts={[[T`6 + 12 =`, w(0, 'six plus twelve')], [T`18`, w(0, 'is eighteen')]]} />
        <Chip x={620} y={560} start={w(0, 'multiple of three')} color={OK} soft size={50}>multiple of 3</Chip>
      </Win>
      <Win from={wf(scene, 1, 'now z')} to={INF}>
        <Seats y={170} n={18} tint={TINT} tintAt={w(1, 'six per pile')} />
        <PileCards y={290} texts={['6 each', '6 each', '6 each']} start={w(1, 'six per pile')} />
      </Win>
      <EqSplit x={100} y={400} parts={[[T`6 \text{ choose } 3 =`, w(2, 'six choose three')], [T`20`, w(2, 'is twenty')]]} />
      <EqSplit x={100} y={500} parts={[[T`3 \times 20 =`, w(2, 'times three piles')], [T`60`, w(2, 'sixty')]]} />
      <EqSplit x={1000} y={400} parts={[[T`6^3 =`, w(2, 'six cubed')], [T`216`, w(2, 'two hundred sixteen')]]} />
      <EqSplit x={100} y={640} size={76} end={INF} parts={[[T`60 + 216 =`, w(3, 'sixty plus')], [<Swap2 key="s" a={w(4, 'two hundred seventy six')} />, w(3, 'gives')]]} lastColor={OK} />
      <Confetti x={1500} y={640} start={end} seed={11} />
      <Badge x={1500} y={640} value="276" start={end} />
      <Chime start={end} />
      {L4 < 0 ? null : null}
    </>
  );
};
const Swap2: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  return f < a ? <span>?</span> : <span style={{ color: OK, fontWeight: 900, display: 'inline-block', transform: `scale(${Math.min(1.2, pop(f, a))})` }}>276</span>;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const a1 = wf(scene, 0, 'squeeze the gaps');
  return (
    <>
      <Win from={0} to={L2}>
        <Seats y={190} />
        <Tok y={190} seat={4} start={a1} />
        <Tok y={190} seat={8} start={a1} />
        <Tok y={190} seat={27} start={a1} />
        <Seats y={430} n={24} />
        <Tok y={430} seat={4} start={a1 + 6} />
        <Tok y={430} seat={5} start={a1 + 6} />
        <Tok y={430} seat={21} start={a1 + 6} />
        <Arrow x1={sxC(8)} y1={262} x2={sxC(5)} y2={420} start={a1 + 6} color={MET} />
        <Arrow x1={sxC(27)} y1={262} x2={sxC(21)} y2={420} start={a1 + 6} color={MET} />
        <Chip x={sxC(5) + 150} y={322} start={wf(scene, 0, 'by multiples of three')} color={VIO} size={52}>−3</Chip>
        <Chip x={sxC(21) + 70} y={322} start={wf(scene, 0, 'by multiples of three', 0, 6)} color={VIO} size={52}>−6</Chip>
        <Chip x={960} y={600} center soft color={GRN} start={wf(scene, 0, 'remainder stays put')} size={52}>slide by multiples of 3 → remainder stays</Chip>
      </Win>
      <Win from={L2} to={INF}>
        <MixChip x={380} y={260} cols={[VIO, VIO, VIO]} start={wf(scene, 1, 'one pile')} d={64} mark="✓" markAt={wf(scene, 1, 'one pile', 1, 6)} />
        <Label x={545} y={400} start={wf(scene, 1, 'all three')} end={INF} size={56} color={C.ink}>all 3 from one pile</Label>
        <MixChip x={1000} y={260} cols={[VIO, GRN, AMB]} start={wf(scene, 1, 'one comes from each')} d={64} mark="✓" markAt={wf(scene, 1, 'from each', 0, 6)} />
        <Label x={1165} y={400} start={wf(scene, 1, 'one comes from each')} size={56} color={C.ink}>one from each</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Leave room to squeeze!" />
      {L3 < 0 ? null : null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-squeeze': Squeeze,
  'sol1-piles': Piles,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a seat row with three picked seats and "≥ 4" gaps. No answer, no choices.
export const Thumb: React.FC = () => {
  const TWt = 60, PIt = 66, n = 10;
  const picks = [1, 5, 9];
  const x0 = 10;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Seats', 'Spaced', <span key="u" style={{ color: RED }}>Out?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 560 }}>
        {range(n).map((i) => {
          const k = i + 1;
          const on = picks.includes(k);
          return (
            <div key={k} style={{ position: 'absolute', left: x0 + i * PIt, top: on ? 200 : 211, width: TWt, height: on ? 100 : 78, boxSizing: 'border-box', borderRadius: 10, background: on ? GRN : NEU, border: on ? 'none' : '3px solid #cfd4e2', color: on ? '#fff' : C.ink, fontSize: 56, fontWeight: 900, letterSpacing: -1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{on ? k : ''}</div>
          );
        })}
        {[[1, 5], [5, 9]].map(([a, b]) => {
          const x1 = x0 + (a - 1) * PIt + TWt / 2, x2 = x0 + (b - 1) * PIt + TWt / 2;
          return (
            <div key={a}>
              <div style={{ position: 'absolute', left: x1, top: 320, width: x2 - x1, height: 8, borderRadius: 4, background: RED }} />
              <div style={{ position: 'absolute', left: x1 - 4, top: 304, width: 8, height: 24, background: RED, borderRadius: 4 }} />
              <div style={{ position: 'absolute', left: x2 - 4, top: 304, width: 8, height: 24, background: RED, borderRadius: 4 }} />
              <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 60, width: 120, top: 332, textAlign: 'center', fontSize: 52, fontWeight: 900, color: RED }}>≥ 4</div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 200, top: 440, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 96, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 3 ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
