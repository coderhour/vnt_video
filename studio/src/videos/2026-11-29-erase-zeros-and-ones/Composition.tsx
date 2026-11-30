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

export const SLUG = '2026-11-29-erase-zeros-and-ones';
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
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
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
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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

// ---------- digits: amber zeros, purple ones/fives, green survivors, grey-struck erased ----------
type DS = Record<number, [string, number, number?]>; // digit index -> [kind, colored at, struck at]
const KC: Record<string, string> = { z: AMB, o: VIO, f: VIO, g: OK, r: RED };
const GREY = '#b3b9c7';
/** State for every digit of `t` that is in `which`: zeros amber, ones/fives purple (kind by digit). */
const st = (t: string, which: string, a: number, s?: number): DS => {
  const o: DS = {};
  [...t].forEach((c, i) => {
    if (which.includes(c)) o[i] = [c === '0' ? 'z' : 'o', a, s];
  });
  return o;
};
/** State for the single digit at index i. */
const one = (i: number, kind: string, a: number, s?: number): DS => ({ [i]: [kind, a, s] });

const Digits: React.FC<{ s: string; size: number; ds?: DS }> = ({ s, size, ds = {} }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', fontSize: size, fontWeight: 900, lineHeight: 1 }}>
      {[...s].map((c, i) => {
        const d = ds[i];
        let color: string = C.ink;
        let deco = 'none';
        if (d && f >= d[1]) {
          color = KC[d[0]] ?? C.ink;
          if (d[2] !== undefined && f >= d[2]) {
            color = GREY;
            deco = 'line-through';
          }
        }
        return <span key={i} style={{ color, textDecoration: deco, textDecorationColor: GREY, textDecorationThickness: Math.max(4, size / 12) }}>{c}</span>;
      })}
    </span>
  );
};

// ---------- the number tape ----------
type TI = { t: string; ds?: DS; at?: number; bg?: string };
const cw = (t: string, size: number) => (t === '…' ? size * 0.95 : t.length * size * 0.64 + size * 0.62);
const tapeW = (items: TI[], size: number, gap = 14) => items.reduce((a, it) => a + cw(it.t, size) + gap, -gap);
const tapeXs = (items: TI[], size: number, gap = 14) => {
  let x = 0;
  return items.map((it) => {
    const p = x;
    x += cw(it.t, size) + gap;
    return p;
  });
};
const Tape: React.FC<{ cx: number; y: number; items: TI[]; size?: number; scale?: number; start?: number; end?: number; gap?: number }> = ({
  cx, y, items, size = 64, scale = 1, start = 0, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xs = tapeXs(items, size, gap);
  const total = tapeW(items, size, gap);
  return (
    <div style={{ position: 'absolute', left: cx - total / 2, top: y, width: total, height: size * 1.45, transformOrigin: '50% 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {items.map((it, i) => {
        const at0 = it.at ?? start;
        if (f < at0) return null;
        const p = ease(f, at0, 8);
        const ell = it.t === '…';
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i], top: 0, width: cw(it.t, size), height: size * 1.45, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p,
            background: ell ? 'transparent' : it.bg ?? NEU, border: ell ? 'none' : '4px solid #cfd4e2', color: C.muted, fontSize: size, fontWeight: 900 }}>
            {ell ? '…' : <Digits s={it.t} size={size} ds={it.ds} />}
          </div>
        );
      })}
    </div>
  );
};
const tapeCx = (x: number, items: TI[], size: number) => x + tapeW(items, size) / 2;

/** A little eraser that slides along x0 -> x1 -> ... (waypoints at frames). */
const Eraser: React.FC<{ pts: [number, number][]; y: number; start: number; end: number }> = ({ pts, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = pts.length - 1;
  const t = Math.min(n, Math.max(0, ((f - start) / (end - start)) * n));
  const k = Math.min(n - 1, Math.floor(t));
  const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * (t - k);
  return (
    <div style={{ position: 'absolute', left: x - 55, top: y, width: 110, height: 70, borderRadius: 14, background: 'linear-gradient(90deg, #f7a8c0 0 62%, #5b6ee8 62%)', boxShadow: '0 6px 16px rgba(30,40,80,0.28)', transform: `rotate(-8deg)`, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)) }} />
  );
};

const Dot: React.FC<{ x: number; y: number; val: string; color: string; start: number; end?: number; d?: number; size?: number }> = ({ x, y, val, color, start, end = INF, d = 120, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{val}</div>
  );
};

const Boxed: React.FC<{ color: string; size?: number; children: React.ReactNode }> = ({ color, size = 60, children }) => (
  <span style={{ display: 'inline-block', border: `6px solid ${color}`, borderRadius: 18, padding: '0 20px', color, fontSize: size, fontWeight: 900, lineHeight: 1.25 }}>{children}</span>
);
/** The "?" box that turns into the green answer at `fill`. */
const AnsBox: React.FC<{ fill: number; value: string; size?: number }> = ({ fill, value, size = 64 }) => {
  const f = useCurrentFrame();
  const done = f >= fill;
  const p = done ? Math.min(1.1, pop(f, fill)) : 1;
  return (
    <span style={{ display: 'inline-block', transform: `scale(${p})`, border: `6px solid ${done ? OK : VIO}`, background: done ? OK : '#fff', color: done ? '#fff' : VIO, borderRadius: 18, padding: '0 22px', fontSize: size, fontWeight: 900, lineHeight: 1.25, minWidth: 90, textAlign: 'center' }}>
      {done ? value : '?'}
    </span>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
// ---------- question card and the five choices ----------
const Zd: React.FC<{ c: string; k?: string }> = ({ c, k }) => <span style={{ color: k ?? (c === '0' ? AMB : VIO), fontWeight: 900 }}>{c}</span>;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Leo writes all the whole numbers {mk(m1, 'from 1 to 500')}. Then he erases {mk(m2, <>every digit <Zd c="0" /> and every digit <Zd c="1" /></>)}. How many digits are left?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Leo writes 1 to 400 and erases every <Zd c="0" /> and every <Zd c="5" />. How many digits are left?
    </div>
  );
};
const CHOICES = ['1092', '1101', '1111', '1192', '1301'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; strikes?: Record<number, number> }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// the full tape of written numbers (ellipses: never all 500)
const BIG: TI[] = ['1', '2', '3', '…', '9', '10', '11', '12', '…', '99', '100', '101', '…', '500'].map((t) => ({ t }));
const TAPE_Y = 105;
const TAPE_S = 0.75;

// ---------- 10-digit survivor strip ----------
const Strip10: React.FC<{ cx: number; y: number; dims: number[]; start: number; dimAt: number; g0: number; g1: number; end?: number }> = ({ cx, y, dims, start, dimAt, g0, g1, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W = 78, G = 12, total = 10 * W + 9 * G;
  const live = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !dims.includes(d));
  return (
    <div style={{ position: 'absolute', left: cx - total / 2, top: y, width: total, height: 84, display: 'flex', gap: G, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
        const isDim = dims.includes(d);
        const gt = g0 + (live.indexOf(d) / Math.max(1, live.length - 1)) * (g1 - g0);
        const green = !isDim && f >= gt;
        const dimmed = isDim && f >= dimAt;
        return (
          <div key={d} style={{ width: W, height: 84, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
            background: green ? 'rgba(33,196,93,0.16)' : NEU, border: `5px solid ${green ? OK : '#cfd4e2'}`, color: green ? OK : dimmed ? GREY : C.ink, opacity: dimmed ? 0.5 : 1, textDecoration: dimmed ? 'line-through' : 'none' }}>{d}</div>
        );
      })}
    </div>
  );
};

// ---------- place-value table: hundreds | tens | ones ----------
const COLX = [360, 960, 1560];
const COLN = ['Hundreds', 'Tens', 'Ones'];
const PVTable: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)) }}>
      {COLX.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x - 250, top: 215, width: 500, height: 540, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 28 }} />
          <div style={{ position: 'absolute', left: x - 250, top: 226, width: 500, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>{COLN[i]}</div>
        </div>
      ))}
    </div>
  );
};
const SY1 = 565, SY2 = 650; // column foot rows
const digRow = (digs: string, kind: string, at: number): TI[] => [...digs].map((t) => ({ t, ds: { 0: [kind, at] } as DS, at }));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E0 = wf(scene, 0, 'erases every');
  const pill = wf(scene, 0, 'how many');
  const k = ease(f, 196, 26); // tape slides up and shrinks as the question card arrives
  const size = 64;
  const xs = tapeXs(BIG, size);
  const total = tapeW(BIG, size);
  const left = 960 - total / 2;
  const mid = (i: number) => left + xs[i] + cw(BIG[i].t, size) / 2;
  const i10 = 5, i11 = 6, i100 = 10;
  const t1 = E0 + 16, t2 = E0 + 32, t3 = E0 + 50;
  const items: TI[] = BIG.map((it, i) => {
    if (i === i10) return { ...it, ds: st('10', '01', t1, t1 + 16) };
    if (i === i11) return { ...it, ds: st('11', '01', t2, t2 + 16) };
    if (i === i100) return { ...it, ds: st('100', '01', t3, t3 + 16) };
    return it;
  });
  return (
    <>
      <Tape cx={960 + 10 * Math.sin(f / 50)} y={300 + (TAPE_Y - 300) * k} items={items} size={size} scale={1 - (1 - TAPE_S) * k} />
      <Eraser pts={[[mid(i10) - 60, 0], [mid(i10), 0], [mid(i11), 0], [mid(i100), 0], [mid(i100) + 60, 0]]} y={238} start={E0 + 10} end={t3 + 34} />
      <Chip x={960} y={520} center start={pill} end={210} color={VIO} size={64}>How many digits stay?</Chip>
      <QCard w={1800} sz={50} y={205} start={206} />
      <ChoiceRow x={90} y={420} size={54} start={214} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [
    wf(scene, 2, 'one thousand ninety-two'),
    wf(scene, 2, 'one thousand one hundred one'),
    wf(scene, 2, 'one thousand one hundred eleven'),
    wf(scene, 2, 'one thousand one hundred ninety-two'),
    wf(scene, 2, 'one thousand three hundred one'),
  ];
  return (
    <>
      <Tape cx={960} y={TAPE_Y} items={BIG} scale={TAPE_S} />
      <QCard w={1800} sz={50} y={205} start={-30} m1={wf(scene, 1, 'one to five hundred')} m2={wf(scene, 1, 'every digit zero')} />
      <ChoiceRow x={90} y={420} size={54} start={-30} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const two = wf(scene, 0, 'two digits');
  const s11 = wf(scene, 0, 'both of them');
  const i10 = wf(scene, 1, 'its one');
  const i100 = wf(scene, 1, 'one hundred loses');
  const c11: TI[] = [{ t: '11', at: wf(scene, 0, 'eleven'), ds: { 0: ['o', two, s11], 1: ['o', two, s11 + 8] } }];
  const c10: TI[] = [{ t: '10', at: wf(scene, 1, 'ten loses'), ds: { 0: ['o', i10, i10 + 40], 1: ['z', wf(scene, 1, 'its zero'), wf(scene, 1, 'its zero') + 30] } }];
  const c100: TI[] = [{ t: '100', at: i100, ds: { 0: ['o', i100 + 4, i100 + 70], 1: ['z', i100 + 20, i100 + 80], 2: ['z', i100 + 36, i100 + 90] } }];
  return (
    <>
      <QCard w={1800} sz={48} y={135} start={-30} />
      <ChoiceRow x={90} y={345} size={48} start={-30} />
      <Label x={100} y={450} center={false} size={56} weight={900} color={GRN} start={wf(scene, 0, 'we count')}>Count DIGITS, not numbers</Label>
      <Tape cx={400} y={520} items={c11} size={140} />
      <Chip x={400} y={735} center start={two} color={VIO} soft size={48}>2 digits</Chip>
      <Tape cx={1250} y={500} items={c10} size={96} start={wf(scene, 1, 'ten loses')} />
      <Tape cx={1250} y={670} items={c100} size={96} start={i100} />
      <Chip x={1640} y={715} center start={wf(scene, 1, 'of its digits')} color={RED} soft size={48}>3 digits gone</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} start={-30} />
    <ChoiceRow x={60} y={450} size={48} start={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: total digits written ----------
const WRITTEN = (start: number) => (
  <Chip x={1330} y={110} start={start} color={GRN} soft size={48}>written: 1392</Chip>
);
const Total: SceneComponent = ({ scene }) => {
  const rows: [string[], number, number][] = [[['1', '…', '9'], 1, 215], [['10', '…', '99'], 2, 385], [['100', '…', '500'], 3, 555]];
  return (
    <>
      <Label x={100} y={120} center={false} size={60} weight={900} color={GRN} start={wf(scene, 0, 'step one')}>Step 1: all digits written</Label>
      {rows.map(([ts, li, y]) => {
        const items = ts.map((t) => ({ t }));
        return <Tape key={li} cx={tapeCx(100, items, 64)} y={y} items={items} size={64} start={at(scene, li)} />;
      })}
      <EqSplit x={760} y={227} size={64} parts={[[T`9 \times 1 =`, wf(scene, 1, 'nine numbers')], [T`9`, wf(scene, 1, 'nine digits')]]} lastColor={GRN} />
      <EqSplit x={760} y={397} size={64} parts={[[T`90 \times 2 =`, wf(scene, 2, 'ninety numbers')], [T`180`, wf(scene, 2, 'one hundred eighty')]]} lastColor={GRN} />
      <EqSplit x={760} y={567} size={64} parts={[[T`401 \times 3 =`, wf(scene, 3, 'four hundred one numbers')], [T`1203`, wf(scene, 3, 'one thousand two hundred three')]]} lastColor={GRN} />
      <EqSplit x={100} y={725} size={64} parts={[[T`9 + 180 + 1203 =`, wf(scene, 4, 'nine plus')], [<Boxed key="b" color={GRN} size={66}>1392</Boxed>, wf(scene, 4, 'ninety-two', 0, -14)]]} />
    </>
  );
};

// ---------- solution 1: zeros ----------
const Zeros: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const t10 = wf(scene, 0, 'ten'), t20 = wf(scene, 0, 'twenty'), t90 = wf(scene, 0, 'ninety');
  const row1: TI[] = [
    { t: '10', at: t10, ds: st('10', '0', t10) }, { t: '20', at: t20, ds: st('20', '0', t20) }, { t: '…', at: t20 + 6 }, { t: '90', at: t90, ds: st('90', '0', t90) },
  ];
  // 100-199 grid
  const a1 = wf(scene, 1, 'ones place'), b1 = wf(scene, 1, 'and so on');
  const a2 = wf(scene, 2, 'tens place'), b2 = wf(scene, 2, 'one hundred nine');
  const GX = 100, GY = 290, CWID = 112, RH = 54;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const n = 100 + 10 * r + c;
      const s = String(n);
      const ds: DS = {};
      if (c === 0) ds[2] = ['z', a1 + Math.round((r / 9) * (b1 - a1))];
      if (r === 0) ds[1] = ['z', a2 + Math.round((c / 9) * (b2 - a2))];
      cells.push(
        <div key={n} style={{ position: 'absolute', left: GX + c * CWID, top: GY + r * RH, width: CWID, textAlign: 'center' }}>
          <Digits s={s} size={48} ds={ds} />
        </div>,
      );
    }
  }
  const t500 = wf(scene, 3, 'five hundred');
  return (
    <>
      {WRITTEN(0)}
      <Label x={100} y={120} center={false} size={60} weight={900} color={AMB} start={wf(scene, 0, 'step two')}>Step 2: zeros</Label>
      <Tape cx={tapeCx(100, row1, 64)} y={230} items={row1} size={64} start={wf(scene, 0, 'ten')} end={L1} />
      <Dot x={1100} y={300} val="9" color={AMB} start={wf(scene, 0, 'nine zeros')} end={L1} />
      <Win from={L1} to={L3}>
        <Label x={100} y={225} center={false} size={48} color={C.muted} start={L1}>100 to 199</Label>
        {cells}
      </Win>
      <Dot x={1560} y={400} val="10" color={AMB} start={wf(scene, 1, 'ten times')} end={L2} />
      <Dot x={1560} y={400} val="10" color={AMB} start={wf(scene, 2, 'ten times')} end={L3} />
      <EqSplit x={1300} y={560} size={64} end={L3} parts={[[T`10 + 10 =`, wf(scene, 2, "that's")], [T`20`, wf(scene, 2, 'twenty')]]} lastColor={AMB} />
      <Label x={1300} y={660} center={false} size={48} color={C.muted} start={wf(scene, 2, 'per hundred')} end={L3}>per hundred</Label>
      <Win from={L3}>
        <EqSplit x={400} y={240} size={64} parts={[[T`4 \times 20 =`, wf(scene, 3, 'four hundreds')], [T`80`, wf(scene, 3, 'eighty')]]} lastColor={AMB} />
        <Label x={400} y={320} center={false} size={48} color={C.muted} start={wf(scene, 3, 'four hundreds')}>100s, 200s, 300s, 400s</Label>
        <Tape cx={500} y={410} size={64} items={[{ t: '500', at: t500, ds: { 1: ['z', wf(scene, 3, 'two more')], 2: ['z', wf(scene, 3, 'two more')] } }]} start={t500} />
        <EqSplit x={700} y={420} size={64} parts={[[T`\rightarrow 2`, wf(scene, 3, 'two more')]]} lastColor={AMB} />
        <EqSplit x={400} y={560} size={64} parts={[[T`9 + 80 + 2 =`, wf(scene, 3, 'nine plus')], [<Boxed key="b" color={AMB} size={66}>91</Boxed>, wf(scene, 3, 'ninety-one')]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: ones ----------
const Ones: SceneComponent = ({ scene }) => {
  const rowY = [230, 400, 570];
  const o1 = wf(scene, 1, 'one'), o11 = wf(scene, 1, 'eleven'), o21 = wf(scene, 1, 'twenty-one');
  const rowO: TI[] = [
    { t: '1', at: o1, ds: one(0, 'o', o1) }, { t: '11', at: o11, ds: one(1, 'o', o11) }, { t: '21', at: o21, ds: one(1, 'o', o21) }, { t: '…', at: o21 + 6 },
  ];
  const p10 = wf(scene, 2, 'ten'), p19 = wf(scene, 2, 'nineteen'), p110 = wf(scene, 2, 'hundred ten', 1), p119 = wf(scene, 2, 'hundred nineteen', 1);
  const rowT: TI[] = [
    { t: '10', at: p10, ds: one(0, 'o', p10) }, { t: '…', at: p19 - 6 }, { t: '19', at: p19, ds: one(0, 'o', p19) },
    { t: '110', at: p110, ds: one(1, 'o', p110) }, { t: '…', at: p119 - 6 }, { t: '119', at: p119, ds: one(1, 'o', p119) },
  ];
  const h0 = wf(scene, 3, 'one hundred to');
  const rowH: TI[] = [{ t: '100', at: h0, ds: one(0, 'o', h0 + 4) }, { t: '…', at: h0 + 20 }, { t: '199', at: wf(scene, 3, 'ninety-nine'), ds: one(0, 'o', wf(scene, 3, 'ninety-nine')) }];
  return (
    <>
      {WRITTEN(0)}
      <Label x={100} y={120} center={false} size={60} weight={900} color={VIO} start={wf(scene, 0, 'step three')}>Step 3: ones</Label>
      <Label x={100} y={rowY[0]} center={false} size={48} color={VIO} start={wf(scene, 1, 'ones place')}>Ones place</Label>
      <Tape cx={tapeCx(100, rowO, 56)} y={rowY[0] + 60} items={rowO} size={56} start={o1} />
      <EqSplit x={800} y={rowY[0] + 60} size={60} parts={[[T`500 \div 10 =`, wf(scene, 1, 'in every ten')], [T`50`, wf(scene, 1, 'fifty')]]} lastColor={VIO} />
      <Label x={100} y={rowY[1]} center={false} size={48} color={VIO} start={wf(scene, 2, 'tens place')}>Tens place</Label>
      <Tape cx={tapeCx(100, rowT, 56)} y={rowY[1] + 60} items={rowT} size={56} start={p10} />
      <EqSplit x={1000} y={rowY[1] + 60} size={60} parts={[[T`10 \text{ per hundred} \times 5 =`, wf(scene, 2, 'ten in each')], [T`50`, wf(scene, 2, 'fifty ones')]]} lastColor={VIO} />
      <Label x={100} y={rowY[2]} center={false} size={48} color={VIO} start={wf(scene, 3, 'hundreds place')}>Hundreds place</Label>
      <Tape cx={tapeCx(100, rowH, 56)} y={rowY[2] + 60} items={rowH} size={56} start={h0} />
      <EqSplit x={800} y={rowY[2] + 60} size={60} parts={[[T`100`, wf(scene, 3, 'one hundred more')]]} lastColor={VIO} />
      <EqSplit x={100} y={770} size={64} parts={[[T`50 + 50 + 100 =`, wf(scene, 4, 'fifty plus')], [<Boxed key="b" color={VIO} size={66}>200</Boxed>, wf(scene, 4, 'two hundred')]]} />
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const zero = wf(scene, 0, 'a zero'), onee = wf(scene, 0, 'a one');
  const f = useCurrentFrame();
  return (
    <>
      {WRITTEN(0)}
      <div style={{ position: 'absolute', left: 140, top: 250, width: 170, height: 180, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${C.line}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, zero - 10, 10), fontSize: 120, fontWeight: 900, color: f >= onee ? VIO : AMB }}>
        {f >= onee ? '1' : '0'}
      </div>
      <Label x={560} y={262} center={false} size={56} weight={900} start={zero}>a digit is <span style={{ color: AMB }}>0</span> or <span style={{ color: VIO }}>1</span></Label>
      <Label x={560} y={338} center={false} size={56} weight={900} color={GRN} start={wf(scene, 0, 'so no digit')}>never both</Label>
      <EqSplit x={140} y={500} size={64} parts={[[T`91 + 200 =`, wf(scene, 0, 'ninety-one', 0, 0, 1) - 10], [T`291`, wf(scene, 0, 'ninety-one', 0, 0, 1)]]} />
      <EqSplit x={140} y={610} size={64} parts={[[T`1392 -`, at(scene, 1)], [T`291 =`, wf(scene, 1, 'minus', 0, 8)], [<AnsBox key="a" fill={L2 + 4} value="1101" size={66} />, wf(scene, 1, 'leaves')]]} />
      <ChoiceRow x={90} y={730} size={54} start={at(scene, 1)} greenAt={end - 10} />
      <Confetti x={1500} y={560} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: survivors column by column ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L7 = at(scene, 7);
  const g0 = wf(scene, 1, 'two through'), g1 = wf(scene, 1, 'through nine', 1);
  const d2 = wf(scene, 2, 'every digit');
  const block1 = [...'12345'].map((t) => ({ t, ds: { 0: ['g', d2] } as DS }));
  const block1b = [...'67890'].map((t) => ({ t, ds: (t === '0' ? { 0: ['z', d2, d2 + 12] } : { 0: ['g', d2] }) as DS }));
  // the 1 is erased too
  block1[0] = { t: '1', ds: { 0: ['o', d2, d2 + 12] } };
  const tens = (s: string): TI[] => [...s].map((t) => ({ t, ds: { 0: ['g', wf(scene, 3, 'two through')] } as DS }));
  const t4 = wf(scene, 4, 'tens digit');
  return (
    <>
      <PVTable start={wf(scene, 0, 'second way')} end={L7} />
      <Strip10 cx={960} y={118} dims={[0, 1]} start={wf(scene, 1, 'survivors')} dimAt={g0 - 6} g0={g0} g1={g1} end={L7} />
      <Chip x={1520} y={125} start={wf(scene, 1, 'eight')} end={L7} color={OK} soft size={48}>8 of 10</Chip>
      {/* ones column */}
      <Label x={COLX[2]} y={285} size={48} color={C.muted} start={wf(scene, 2, 'one to ten')} end={L7}>1 to 10</Label>
      <Tape cx={COLX[2]} y={345} items={block1} size={56} start={wf(scene, 2, 'one to ten')} end={L7} gap={10} />
      <Tape cx={COLX[2]} y={430} items={block1b} size={56} start={wf(scene, 2, 'one to ten')} end={L7} gap={10} />
      <EqSplit x={COLX[2]} y={SY2} center size={56} end={L7} parts={[[T`50 \times 8 =`, wf(scene, 2, 'fifty blocks')], [T`400`, wf(scene, 2, 'four hundred')]]} lastColor={OK} />
      {/* tens column */}
      <Label x={COLX[1]} y={285} size={48} color={C.muted} start={wf(scene, 3, 'each hundred')} end={at(scene, 4)}>each hundred</Label>
      <Tape cx={COLX[1]} y={345} items={tens('2345')} size={56} start={wf(scene, 3, 'tens digits')} end={at(scene, 4)} gap={10} />
      <Tape cx={COLX[1]} y={430} items={tens('6789')} size={56} start={wf(scene, 3, 'tens digits')} end={at(scene, 4)} gap={10} />
      <EqSplit x={COLX[1]} y={SY1} center size={56} end={L7} parts={[[T`8 \times 10 =`, wf(scene, 3, 'ten times')], [T`80`, wf(scene, 3, 'eighty')]]} lastColor={OK} />
      <Chip x={COLX[1]} y={290} center start={wf(scene, 4, 'even one')} end={L7} color={OK} soft size={48}>20 to 99: 80</Chip>
      <Tape cx={COLX[1]} y={385} items={[{ t: '500', at: wf(scene, 4, "five hundred's"), ds: { 1: ['z', t4, t4 + 24] } }]} size={64} start={wf(scene, 4, "five hundred's")} end={L7} />
      <EqSplit x={COLX[1]} y={SY2} center size={56} end={L7} parts={[[T`5 \times 80 =`, wf(scene, 4, 'five groups')], [T`400`, wf(scene, 4, 'make four hundred')]]} lastColor={OK} />
      {/* hundreds column */}
      <Chip x={COLX[0]} y={290} center start={wf(scene, 5, 'two hundred to')} end={L7} color={OK} soft size={48}>200 to 499</Chip>
      <EqSplit x={COLX[0]} y={SY1} center size={56} end={L7} parts={[[T`300`, wf(scene, 5, 'three hundred')]]} lastColor={OK} />
      <Chip x={COLX[0]} y={380} center start={wf(scene, 5, 'two hundred to')} end={L7} color={C.muted} soft size={48}>100 to 199</Chip>
      <Strike x={COLX[0] - 120} y={420} w={240} start={wf(scene, 5, 'two hundred to') + 10} end={L7} />
      <Tape cx={COLX[0]} y={462} items={[{ t: '500', at: wf(scene, 5, 'five hundred adds'), ds: one(0, 'g', wf(scene, 5, 'its five')) }]} size={64} start={wf(scene, 5, 'five hundred adds')} end={L7} />
      <EqSplit x={COLX[0]} y={SY2} center size={56} end={L7} parts={[[T`300 + 1 =`, wf(scene, 5, 'and five hundred')], [T`301`, wf(scene, 5, 'three hundred one')]]} lastColor={OK} />
      {/* total */}
      <EqSplit x={960} y={765} center size={64} end={L7} parts={[[T`400 + 400 + 301 =`, wf(scene, 6, 'four hundred plus')], [T`1101`, wf(scene, 6, 'one thousand one hundred one')]]} lastColor={OK} />
      <Chip x={1650} y={770} center start={wf(scene, 6, 'same answer')} end={L7} color={OK} size={52}>Same answer!</Chip>
      {/* when to use */}
      <Card x={160} y={330} w={1600} h={360} start={L7 + 6} color={VIO} />
      <Label x={960} y={365} size={56} weight={900} color={VIO} start={wf(scene, 7, 'when would')}>When to use it</Label>
      <Label x={960} y={470} w={1480} size={60} weight={900} start={wf(scene, 7, 'the digits you')}>the digits you keep repeat in the same pattern in every column</Label>
    </>
  );
};

// ---------- traps ----------
const HEADS = ['1192', '1301', '1092', '1111'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [0, at(scene, 1), at(scene, 2), at(scene, 5)];
  const ends = [at(scene, 1), at(scene, 2), at(scene, 5), INF];
  const hx = [330, 770, 1210, 1650];
  const act = starts.findIndex((s, i) => f >= s && f < ends[i]);
  const struckAt = [at(scene, 1) - 20, at(scene, 2) - 20, at(scene, 5) - 20, INF];
  const L = (i: number) => at(scene, i);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const nB = t(2, 'one hundred zeros');
  // mini tape 1..99 with its nine amber zeros
  const ws = t(3, 'only nine') - 40;
  const mini: TI[] = [{ t: '1' }, { t: '…' }, ...[10, 20, 30, 40, 50, 60, 70, 80, 90].map((n, k) => ({ t: String(n), ds: st(String(n), '0', ws + k * 4) })), { t: '…' }, { t: '99' }].map((x, i) => ({ ...x, at: t(3, 'one to ninety-nine') + i * 2 }));
  const tens19: TI[] = [{ t: '10', at: t(5, 'ten tens-place') - 6, ds: one(0, 'o', t(5, 'ten tens-place')) }, { t: '11', at: t(5, 'ten tens-place'), ds: one(0, 'o', t(5, 'ten tens-place') + 4) }, { t: '…', at: t(5, 'nineteen') - 6 }, { t: '19', at: t(5, 'nineteen'), ds: one(0, 'o', t(5, 'nineteen') + 4) }];
  return (
    <>
      {HEADS.map((h, i) =>
        f >= starts[i] ? (
          <div key={h} style={{ opacity: act === i ? 1 : 0.35 }}>
            <Chip x={hx[i]} y={125} center start={starts[i]} color={RED} soft size={56}>{h}</Chip>
            <Strike x={hx[i] - 100} y={160} w={200} start={struckAt[i]} />
          </div>
        ) : null,
      )}
      <Card x={60} y={240} w={1800} h={520} start={0} color={RED} />
      {/* 1192 */}
      <EqSplit x={160} y={330} size={72} end={L(1)} parts={[[T`1392 -`, t(0, 'three hundred ninety-two')], [T`200 =`, t(0, 'minus', 0, 6)], [rc('1192'), t(0, 'two hundred', 0, 6)]]} />
      <Chip x={160} y={470} start={t(0, 'erasing only')} end={L(1)} color={RED} soft size={52}>zeros forgotten</Chip>
      {/* 1301 */}
      <EqSplit x={160} y={330} size={72} end={L(2)} parts={[[T`1392 -`, t(1, 'ninety-two')], [T`91 =`, t(1, 'minus', 0, 6)], [rc('1301'), t(1, 'ninety-one', 0, 6)]]} />
      <Chip x={160} y={470} start={t(1, 'erased only')} end={L(2)} color={RED} soft size={52}>ones forgotten</Chip>
      {/* 1092: 100 zeros */}
      <EqSplit x={160} y={330} size={72} end={L(3)} parts={[[rc('100 \\text{ zeros?}'), nB]]} />
      <Strike x={150} y={376} w={420} start={t(2, 'instead')} end={L(3)} />
      <EqSplit x={900} y={330} size={72} end={L(3)} parts={[[T`91 \text{ zeros}`, t(2, 'ninety-one')]]} lastColor={OK} />
      {/* 1092: 20 each, but only 9 */}
      <EqSplit x={160} y={310} size={64} end={L(4)} parts={[[T`5 \times 20 =`, t(3, 'twenty zeros')], [rc('100'), t(3, 'five hundreds')]]} />
      <Chip x={1300} y={310} start={t(3, 'none for')} end={L(4)} color={AMB} soft size={52}>500 → 0?</Chip>
      <Tape cx={960} y={450} items={mini} size={60} start={L(3) + 2} end={L(4)} />
      <Chip x={960} y={600} center start={t(3, 'only nine')} end={L(4)} color={OK} soft size={52}>only 9</Chip>
      {/* 1092: the subtraction */}
      <EqSplit x={160} y={330} size={72} end={L(5)} parts={[[T`100 + 200 =`, t(4, 'one hundred zeros')], [T`300`, t(4, 'three hundred')]]} />
      <EqSplit x={160} y={470} size={72} end={L(5)} parts={[[T`1392 - 300 =`, t(4, 'three hundred ninety-two')], [rc('1092'), t(4, 'one thousand ninety-two')]]} />
      {/* 1111 */}
      <Tape cx={960} y={330} items={tens19} size={72} start={t(5, 'ten tens-place') - 6} end={L(6)} />
      <Chip x={960} y={500} center start={t(5, 'ten tens-place', 0, 8)} end={L(6)} color={RED} soft size={52}>left out: 10</Chip>
      <EqSplit x={160} y={310} size={64} parts={[[T`200 - 10 =`, t(6, 'one hundred ninety')], [T`190`, t(6, 'ones', 0, 4)]]} />
      <EqSplit x={160} y={410} size={64} parts={[[T`91 + 190 =`, t(6, 'two hundred eighty-one')], [T`281`, t(6, 'two hundred eighty-one', 0, 20)]]} />
      <EqSplit x={160} y={510} size={64} parts={[[T`1392 - 281 =`, t(6, 'two hundred eighty-one', 0, 30)], [rc('1111'), t(6, 'in all', 0, 8)]]} />
      <Chip x={160} y={640} start={t(6, 'ten too few')} color={RED} soft size={52}>10 too few erased</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const items: TI[] = [{ t: '1' }, { t: '2' }, { t: '…' }, { t: '400' }];
  return (
    <>
      <VCard w={1800} sz={50} y={200} start={wf(scene, 0, 'your turn')} />
      <Tape cx={960} y={470} items={items} size={84} start={wf(scene, 0, 'writes')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={200} start={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const g0 = wf(scene, 0, 'one through'), g1 = wf(scene, 0, 'six through nine', 2);
  const t3 = wf(scene, 2, "four hundred's");
  return (
    <>
      <PVTable start={0} />
      <Strip10 cx={960} y={118} dims={[0, 5]} start={wf(scene, 0, 'eight digits')} dimAt={wf(scene, 0, 'again')} g0={g0} g1={g1} />
      <Chip x={1520} y={125} start={wf(scene, 0, 'survive')} color={OK} soft size={48}>8 survive</Chip>
      {/* ones */}
      <Label x={COLX[2]} y={290} size={48} color={C.muted} start={wf(scene, 1, 'forty blocks')}>40 blocks of 10</Label>
      <EqSplit x={COLX[2]} y={SY2} center size={56} parts={[[T`40 \times 8 =`, wf(scene, 1, 'eight survivors')], [T`320`, wf(scene, 1, 'three hundred twenty')]]} lastColor={OK} />
      {/* tens */}
      <Label x={COLX[1]} y={290} size={48} color={C.muted} start={wf(scene, 2, 'each hundred')}>4 hundreds</Label>
      <EqSplit x={COLX[1]} y={SY2} center size={56} parts={[[T`4 \times 80 =`, wf(scene, 2, 'four of them')], [T`320`, wf(scene, 2, 'three hundred twenty')]]} lastColor={OK} />
      <Tape cx={COLX[1]} y={385} items={[{ t: '400', at: t3 - 6, ds: { 1: ['z', t3 + 20, t3 + 44] } }]} size={64} start={t3 - 6} />
      {/* hundreds */}
      <Chip x={COLX[0]} y={290} center start={wf(scene, 3, 'one hundred to')} color={OK} soft size={48}>100 to 399</Chip>
      <EqSplit x={COLX[0]} y={SY1} center size={56} parts={[[T`300`, wf(scene, 3, 'gives three hundred', 1)]]} lastColor={OK} />
      <Tape cx={COLX[0]} y={385} items={[{ t: '400', at: wf(scene, 3, 'four hundred'), ds: one(0, 'g', wf(scene, 3, 'the four')) }]} size={64} start={wf(scene, 3, 'four hundred')} />
      <EqSplit x={COLX[0]} y={SY2} center size={56} parts={[[T`300 + 1 =`, wf(scene, 3, 'plus the four')], [T`301`, wf(scene, 3, 'three hundred one')]]} lastColor={OK} />
      {/* total */}
      <EqSplit x={960} y={765} center size={64} parts={[[T`320 + 320 + 301 =`, wf(scene, 4, 'three hundred twenty plus')], [<AnsBox key="a" fill={at(scene, 5) + 6} value="941" size={66} />, wf(scene, 4, 'makes')]]} />
      <Confetti x={1560} y={560} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Chip x={960} y={220} center start={wf(scene, 0, 'count everything')} end={L2 + 300} color={GRN} size={64}>Count everything</Chip>
      <Chip x={960} y={380} center start={wf(scene, 0, 'subtract')} end={L2 + 300} color={VIO} size={64}>Subtract what's erased</Chip>
      <Chip x={960} y={540} center start={wf(scene, 0, 'each erased digit')} end={L2 + 300} color={AMB} size={64}>Each erased digit once</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy erasing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-zeros': Zeros,
  'sol1-ones': Ones,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the number tape with half-erased digits. No answer, no choices.
export const Thumb: React.FC = () => {
  const row = (t: string, ds: DS) => (
    <div style={{ background: NEU, border: '6px solid #cfd4e2', borderRadius: 26, padding: '6px 40px' }}>
      <Digits s={t} size={130} ds={ds} />
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Survive?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ fontSize: 100, fontWeight: 900, color: C.muted, lineHeight: 0.6 }}>…</div>
        {row('99', {})}
        {row('100', { 0: ['o', 0, 0], 1: ['z', 0], 2: ['z', 0] })}
        {row('101', { 0: ['o', 0], 1: ['z', 0, 0], 2: ['o', 0] })}
        <div style={{ fontSize: 100, fontWeight: 900, color: C.muted, lineHeight: 0.6 }}>…</div>
        <div style={{ position: 'absolute', right: -10, top: 250, width: 190, height: 110, borderRadius: 24, background: 'linear-gradient(90deg, #f7a8c0 0 62%, #5b6ee8 62%)', boxShadow: '0 10px 24px rgba(30,40,80,0.3)', transform: 'rotate(-12deg)' }} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
