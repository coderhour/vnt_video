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

export const SLUG = '2026-11-29-consecutive-digits-by-36';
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
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  raw.forEach(([w, fr], k) => {
    const parts = w.split('-').filter(Boolean);
    const nxt = k + 1 < raw.length ? raw[k + 1][1] : fr + 14;
    parts.forEach((p, j) => out.push([p, Math.round(fr + ((nxt - fr) * 0.8 * j) / parts.length)]));
  });
  return out;
};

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


// ---------- number line ----------
const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; ends: [number, number]; marks?: [number, number][]; end?: number }> = ({ x0, x1, y, lo, hi, start, ends, marks = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {[lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{v}</div>
      ))}
      {marks.map(([v, s]) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', background: OK, transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(33,196,93,0.4)' }} />
          <div style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: OK, opacity: ease(f, s, 8) }}>{v}</div>
        </div>
      ))}
    </div>
  );
};

// ---------- digit tiles ----------
const TILE_W = 140, TILE_H = 170, GAP = 10;
const Tile: React.FC<{ t: string; w?: number; font?: number; color?: string; border?: string; bg?: string; italic?: boolean }> = ({ t, w = TILE_W, font = 112, color = C.ink, border = '#cfd4e2', bg = NEU, italic = false }) => (
  <div style={{ width: w, height: TILE_H, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, background: bg, color, border: `6px solid ${border}`, fontStyle: italic ? 'italic' : 'normal' }}>{t}</div>
);

/** A row of tiles; each pops at its own start (default: all at `start`). */
const DTiles: React.FC<{ digits: string[]; cx: number; y: number; scale?: number; start?: number; starts?: number[]; end?: number; tw?: number; font?: number; good?: boolean; italicFirst?: boolean }> = ({
  digits, cx, y, scale = 1, start = 0, starts, end = INF, tw = TILE_W, font = 112, good = false, italicFirst = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const W = digits.length * tw + (digits.length - 1) * GAP;
  return (
    <div style={{ position: 'absolute', left: cx - (W * scale) / 2, top: y, width: W, height: TILE_H, display: 'flex', gap: GAP, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {digits.map((d, i) => {
        const s = starts ? starts[i] : start;
        if (f < s) return <div key={i} style={{ width: tw, height: TILE_H }} />;
        return (
          <div key={i} style={{ transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6) }}>
            <Tile t={d} w={tw} font={font} color={good ? OK : C.ink} border={good ? OK : '#cfd4e2'} bg={good ? 'rgba(33,196,93,0.12)' : NEU} italic={italicFirst && i === 0} />
          </div>
        );
      })}
    </div>
  );
};

/** 5 6 7 8 with the "÷ 36 ?" badge. Hops swap neighbours (real arrangements), the last hop restores the order. */
const STATES = [[5, 6, 7, 8], [6, 5, 7, 8], [6, 5, 8, 7], [5, 6, 7, 8]];
const T36: React.FC<{ k?: number; hops?: number[]; badgeAt?: number }> = ({ k = 0, hops = [], badgeAt = 0 }) => {
  const f = useCurrentFrame();
  const cx = 700 + 260 * k, y = 300 - 240 * k, sc = 1 - 0.3 * k;
  const W = 4 * TILE_W + 3 * GAP;
  const prog = hops.map((h) => ease(f, h, 16));
  const arc = Math.max(0, ...prog.map((p) => (p > 0 && p < 1 ? Math.sin(Math.PI * p) : 0)));
  return (
    <>
      <div style={{ position: 'absolute', left: cx - (W * sc) / 2, top: y, width: W, height: TILE_H, transformOrigin: '0 0', transform: `scale(${sc})` }}>
        {[5, 6, 7, 8].map((d) => {
          let slot = STATES[0].indexOf(d);
          hops.forEach((_, i) => { slot += (STATES[i + 1].indexOf(d) - STATES[i].indexOf(d)) * prog[i]; });
          const moving = STATES.some((s, i) => i < hops.length && s.indexOf(d) !== STATES[i + 1].indexOf(d) && prog[i] > 0 && prog[i] < 1);
          return (
            <div key={d} style={{ position: 'absolute', left: slot * (TILE_W + GAP), top: moving ? -70 * arc : 0 }}>
              <Tile t={String(d)} />
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: cx + (W * sc) / 2 + 60 * sc, top: y + 22 * sc, opacity: ease(f, badgeAt, 10), transform: `scale(${0.9 + 0.1 * ease(f, badgeAt, 12)})`, transformOrigin: '0 50%', background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: `4px ${36 * sc}px`, fontSize: 100 * sc, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>÷ 36 ?</div>
    </>
  );
};

// ---------- question card, choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A four-digit number uses {mk(m1, 'four consecutive digits')}, {mk(m3, 'such as 5, 6, 7, 8')}, {mk(m2, 'in some order')}. How many such numbers are {mk(m4, 'divisible by 36')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A four-digit number uses {mk(m1, 'four consecutive digits')} in some order. How many are {mk(m2, 'divisible by 18')}?
    </div>
  );
};
const CHOICES = ['2', '3', '4', '6', '24'];
const ChoiceRow: React.FC<{ x?: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; center?: boolean }> = ({ x = 60, y, size, pulses = [], greenAt = INF, start = 0, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 3 && f >= greenAt;
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
              <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}{green ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- digit circles ----------
const DR = 32;
const DigRow: React.FC<{ x: number; y: number; digits: number[]; starts: number[]; color: string; end?: number }> = ({ x, y, digits, starts, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {digits.map((d, i) => {
        if (f < starts[i]) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (2 * DR + 10), top: y, width: 2 * DR, height: 2 * DR, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, starts[i]))})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)), background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

/** A chip in a box that can turn green or red at a given frame. Optionally flies to (tx, ty). */
const EChip: React.FC<{ x: number; y: number; label: string; start: number; okAt?: number; badAt?: number; flyAt?: number; tx?: number; ty?: number; size?: number; w?: number; end?: number; dimGrid?: boolean }> = ({
  x, y, label, start, okAt = INF, badAt = INF, flyAt = INF, tx = 0, ty = 0, size = 56, w = 150, end = INF, dimGrid = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ok = f >= okAt, bad = f >= badAt;
  const col = ok ? OK : bad ? RED : '#6b7280';
  const p = ease(f, flyAt, 22);
  const faded = dimGrid && !ok && f >= flyAt;
  return (
    <div style={{ position: 'absolute', left: x + (tx - x) * p, top: y + (ty - y) * p, width: w, height: 84, boxSizing: 'border-box', borderRadius: 20, background: ok ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${col}`, color: col, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6) * (faded ? 0.3 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {label}
    </div>
  );
};

/** A digit box ("slot") whose text changes over time: texts = [[text, fromFrame], ...]. */
const Slot: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; texts?: [string, number][]; color?: string }> = ({ x, y, w = 170, h = 130, start, end = INF, texts = [], color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let t = '';
  texts.forEach(([s, from]) => { if (f >= from) t = s; });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `6px dashed ${t ? color : '#b9bfd0'}`, background: t ? 'rgba(123,97,255,0.10)' : '#fff', color: C.ink, fontSize: t.length > 2 ? 52 : 88, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      {t}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const h = wf(scene, 0, 'shuffle');
  return <T36 hops={[h, h + 24, h + 48]} badgeAt={wf(scene, 0, 'multiple')} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'two'), wf(scene, 3, 'three'), wf(scene, 3, 'four'), wf(scene, 3, 'six'), wf(scene, 3, 'twenty four')];
  return (
    <>
      <T36 k={k} badgeAt={0} />
      <QCard y={215} w={1800} sz={50} m1={wf(scene, 1, 'four consecutive digits')} m2={wf(scene, 1, 'in some order')} m3={wf(scene, 2, 'five six seven eight')} m4={wf(scene, 2, 'divisible by thirty six')} />
      <ChoiceRow y={620} size={60} pulses={pulses} start={20} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const d = sq(scene, 0, 'two three four five', 'like');
  return (
    <>
      <QCard w={1800} sz={48} y={100} />
      <Chip x={100} y={380} start={wf(scene, 0, 'back to back')} color={GRN} soft size={50}>Consecutive = back to back, no gaps</Chip>
      <DTiles digits={['2', '3', '4', '5']} cx={960} y={490} scale={0.55} starts={d} />
      <Chip x={100} y={620} start={wf(scene, 1, 'any run')} color={VIO} soft size={50}>Any run of 4 digits, any order</Chip>
      <Chip x={100} y={730} start={wf(scene, 1, 'thirty six')} color={GRN} soft size={50}>Goal: count the numbers 36 divides</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow y={500} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split 36 ----------
const Split: SceneComponent = ({ scene }) => {
  const e = sq(scene, 0, 'six four nine', 'welcome back thirty');
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={960} y={150} center size={120} parts={[[T`36`, wf(scene, 0, 'thirty six', 1)], [T`= 4`, e[1]], [T`\times 9`, e[2]]]} lastColor={GRN} />
      <Label x={960} y={320} size={52} color={C.muted} start={wf(scene, 0, 'share no factor')}>4 and 9 share no factor bigger than 1</Label>
      <Card x={100} y={470} w={820} h={340} start={wf(scene, 1, 'for nine')} color={GRN} />
      <Label x={510} y={520} size={96} weight={900} color={GRN} start={wf(scene, 1, 'for nine')}>÷ 9</Label>
      <Label x={510} y={650} w={700} size={54} start={wf(scene, 1, 'digit sum')}>digit sum is a multiple of 9</Label>
      <Card x={1000} y={470} w={820} h={340} start={L2 + 4} color={MET} />
      <Label x={1410} y={520} size={96} weight={900} color={MET} start={L2 + 4}>÷ 4</Label>
    </>
  );
};

// ---------- solution 1: sums ----------
const RUNS = [[0, 1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 7], [5, 6, 7, 8], [6, 7, 8, 9]];
const SUMS = [6, 10, 14, 18, 22, 26, 30];
const SX = 740;
const SumRow: React.FC<{ k: number; dT: number; sT: number; gT: number; rT: number }> = ({ k, dT, sT, gT, rT }) => {
  const f = useCurrentFrame();
  if (f < dT) return null;
  const y = 140 + k * 98;
  const win = k === 3;
  const green = win && f >= gT;
  const red = !win && f >= rT;
  const dim = red ? 1 - 0.6 * ease(f, rT, 14) : 1;
  return (
    <div style={{ opacity: dim }}>
      {green && <div style={{ position: 'absolute', left: SX - 24, top: y - 12, width: 590, height: 88, borderRadius: 44, border: `5px solid ${OK}`, background: 'rgba(33,196,93,0.12)', opacity: ease(f, gT, 10) }} />}
      {RUNS[k].map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: SX + i * 74, top: y, width: 64, height: 64, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, dT))})`, background: red ? '#fff' : green ? OK : VIO, border: red ? `5px solid ${RED}` : 'none', color: red ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{d}</div>
      ))}
      <div style={{ position: 'absolute', left: SX + 320, top: y - 2, opacity: ease(f, sT, 8), fontSize: 60, fontWeight: 900, color: green ? OK : red ? RED : C.ink, whiteSpace: 'nowrap' }}>→ {SUMS[k]}</div>
      {k === 5 && f >= rT + 8 && <div style={{ position: 'absolute', left: SX + 540, top: y + 2, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, rT + 8))})` }}>out</div>}
    </div>
  );
};
const FlyStrip: React.FC<{ from: number; dur?: number; a: [number, number, number]; b: [number, number, number] }> = ({ from, dur = 24, a, b }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const p = ease(f, from, dur);
  const m = (i: number) => a[i] + (b[i] - a[i]) * p;
  return <DTiles digits={['3', '4', '5', '6']} cx={m(0)} y={m(1)} scale={m(2)} start={from} good />;
};
const Sums: SceneComponent = ({ scene }) => {
  const rT = wf(scene, 2, 'every other');
  const gT = wf(scene, 2, 'eighteen');
  const dT = [wf(scene, 0, 'zero to three'), wf(scene, 0, 'one to four'), wf(scene, 1, 'fourteen'), wf(scene, 1, 'eighteen'), wf(scene, 1, 'twenty two'), wf(scene, 1, 'twenty six'), wf(scene, 1, 'six to nine')];
  const sT = [wf(scene, 0, 'adds to six', 2), wf(scene, 0, 'adds to ten', 2), dT[2] + 4, dT[3] + 4, wf(scene, 1, 'twenty two', 1), wf(scene, 1, 'twenty six', 1), wf(scene, 1, 'adds to thirty', 2)];
  const fl = wf(scene, 2, 'from three');
  return (
    <>
      {RUNS.map((_, k) => <SumRow key={k} k={k} dT={dT[k]} sT={sT[k]} gT={gT} rT={rT} />)}
      <FlyStrip from={fl} a={[SX + 130, 440, 0.3]} b={[228, 125, 0.5]} />
    </>
  );
};

// ---------- solution 1: endings ----------
const GX = 820, GY = 230, GDX = 165, GDY = 125;
const TOPSTRIP = <DTiles digits={['3', '4', '5', '6']} cx={228} y={125} scale={0.5} good />;
const Endings: SceneComponent = ({ scene }) => {
  const L = (r: number, c: number) => ({ x: GX + c * GDX, y: GY + r * GDY });
  const rows = [['34', '35', '36'], ['43', '45', '46'], ['53', '54', '56'], ['63', '64', '65']];
  const nums = [
    sq(scene, 2, 'thirty four thirty five thirty six'),
    sq(scene, 3, 'forty three forty five forty six'),
    sq(scene, 4, 'fifty three fifty four fifty six'),
    sq(scene, 5, 'sixty three sixty four sixty five'),
  ];
  const chipT = (r: number, c: number) => nums[r][2 * c + 1] + 2;
  const verdict = [wf(scene, 2, 'only thirty six passes'), wf(scene, 3, 'not one'), wf(scene, 4, 'fifty six passes'), wf(scene, 5, 'sixty four passes')];
  const passAt = [wf(scene, 2, 'only thirty six passes', 3), 0, wf(scene, 4, 'fifty six passes', 2), wf(scene, 5, 'sixty four passes', 2)];
  const fly = [wf(scene, 6, 'thirty six'), wf(scene, 6, 'fifty six'), wf(scene, 6, 'sixty four')];
  const good: [number, number][] = [[0, 2], [2, 2], [3, 1]];
  const e1 = sq(scene, 1, 'four three twelve');
  return (
    <>
      {TOPSTRIP}
      <Card x={660} y={118} w={1200} h={96} start={wf(scene, 0, 'test for four')} color={GRN} />
      <Label x={1260} y={132} size={52} start={wf(scene, 0, 'last two digits')}>÷ 4: last 2 digits make a multiple of 4</Label>
      {/* L2: slots */}
      <Label x={200} y={228} size={48} color={C.muted} start={wf(scene, 1, 'tens digit')}>tens</Label>
      <Label x={450} y={228} size={48} color={C.muted} start={wf(scene, 1, 'ones digit')}>ones</Label>
      <Slot x={110} y={290} start={wf(scene, 1, 'four choices')} w={180} />
      <Slot x={360} y={290} start={wf(scene, 1, 'four choices')} w={180} />
      <Label x={200} y={435} size={48} color={GRN} start={wf(scene, 1, 'four choices')}>4 choices</Label>
      <Label x={450} y={435} size={48} color={GRN} start={wf(scene, 1, 'three for the ones')}>3 choices</Label>
      <EqSplit x={110} y={495} size={70} parts={[[T`4`, e1[0]], [T`\times 3`, e1[1]], [T`= 12`, e1[2]]]} lastColor={GRN} />
      {/* grid */}
      {rows.map((row, r) => row.map((lab, c) => {
        const p = L(r, c);
        const g = good.findIndex(([gr, gc]) => gr === r && gc === c);
        return (
          <EChip key={lab} x={p.x} y={p.y} label={lab} start={chipT(r, c)} okAt={g >= 0 ? passAt[r] : INF} badAt={g >= 0 ? INF : verdict[r]} flyAt={g >= 0 ? fly[g] : at(scene, 6)} tx={g >= 0 ? 110 + g * 180 : p.x} ty={g >= 0 ? 670 : p.y} dimGrid />
        );
      }))}
      <Label x={GX + 3 * GDX + 20} y={GY + 14} center={false} size={46} color={C.ink} start={wf(scene, 2, 'four times nine')}><Tex tex={T`36 = 4 \times 9`} size={56} /></Label>
      <Label x={GX + 3 * GDX + 20} y={GY + GDY + 12} center={false} size={46} start={wf(scene, 3, 'four times eleven')}><Tex tex={T`46 = 4 \times 11 + 2`} size={56} /></Label>
      <Label x={GX + 3 * GDX + 20} y={GY + 2 * GDY + 14} center={false} size={46} start={wf(scene, 4, 'four times fourteen')}><Tex tex={T`56 = 4 \times 14`} size={56} /></Label>
      <Label x={GX + 3 * GDX + 20} y={GY + 3 * GDY + 14} center={false} size={46} start={wf(scene, 5, 'four times sixteen')}><Tex tex={T`64 = 4 \times 16`} size={56} /></Label>
      <Label x={110} y={600} center={false} size={52} weight={900} color={OK} start={wf(scene, 6, 'good endings')}>good endings</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const six = wf(scene, 4, 'six');
  const sl = wf(scene, 0, 'each ending');
  const t3 = wf(scene, 1, 'ending thirty', 1), t6 = wf(scene, 1, 'thirty six', 1);
  const f4 = wf(scene, 1, 'four and five'), f5 = wf(scene, 1, 'four and five', 2);
  const c1 = wf(scene, 1, 'forty five thirty six', 3, -2), c2 = wf(scene, 1, 'fifty four thirty six', 3, -2);
  const e = sq(scene, 2, 'three times two', 'as well');
  const cols = [480, 960, 1440];
  const heads = [t6, wf(scene, 2, 'fifty six'), wf(scene, 2, 'sixty four')];
  const bd = [wf(scene, 2, 'as well', 1), wf(scene, 2, 'two orders'), wf(scene, 2, 'two orders', 0, 4)];
  const Q: React.FC = () => {
    const g = useCurrentFrame();
    return g >= six ? <span style={{ color: OK, fontSize: 120, fontWeight: 900 }}>6</span> : <span>?</span>;
  };
  return (
    <>
      {TOPSTRIP}
      <Win from={0} to={L3}>
        <Slot x={560} y={230} w={150} start={sl} texts={[['4', f4]]} />
        <Slot x={730} y={230} w={150} start={sl} texts={[['5', f5]]} />
        <div style={{ position: 'absolute', left: 943, top: 215, width: 6, height: 160, borderRadius: 3, background: MET, opacity: ease(f, sl, 8) }} />
        <Slot x={1010} y={230} w={150} start={sl} texts={[['3', t3]]} />
        <Slot x={1180} y={230} w={150} start={sl} texts={[['6', t6]]} />
        <Label x={1255} y={385} size={52} color={GRN} start={sl}>ending</Label>
        <Label x={720} y={385} size={52} color={VIO} start={wf(scene, 0, 'in front')}>in front</Label>
        <Chip x={700} y={470} center start={c1} color={OK} soft size={76}>4536</Chip>
        <Chip x={1190} y={470} center start={c2} color={OK} soft size={76}>5436</Chip>
      </Win>
      {/* L3: three columns */}
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={cols[i]} y={200} center start={i === 0 ? L3 + 4 : heads[i]} color={GRN} size={64}>{['36', '56', '64'][i]}</Chip>
      ))}
      <Chip x={cols[0]} y={290} center start={L3 + 8} color={OK} soft size={50}>4536</Chip>
      <Chip x={cols[0]} y={382} center start={L3 + 10} color={OK} soft size={50}>5436</Chip>
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={cols[i]} y={480} center start={bd[i]} color={AMB} soft size={54}>2 orders</Chip>
      ))}
      <EqSplit x={960} y={575} center size={96} parts={[[T`3`, e[0]], [T`\times 2`, e[1]], [T`=`, L4 + 4], [<Q key="q" />, wf(scene, 3, 'divisible by thirty six')]]} />
      <Label x={960} y={705} size={48} color={C.muted} start={wf(scene, 3, 'thirty six', 1)} end={L5}>numbers divisible by 36</Label>
      <ChoiceRow center x={960} y={765} size={50} start={L4} greenAt={six} />
      <Confetti x={1700} y={460} start={six} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L7 = at(scene, 6);
  const nT = wf(scene, 0, 'digit n', 1), fd = wf(scene, 0, 'four digits');
  const s = sq(scene, 0, 'four n plus six', 'add to');
  const lab = ['n', 'n+1', 'n+2', 'n+3'];
  const d3 = sq(scene, 2, 'three four five six', 'the digits');
  return (
    <>
      <Win from={0} to={L3}>
        <DTiles digits={lab} cx={960} y={120} scale={0.8} tw={200} font={72} starts={[nT, fd, fd + 8, fd + 16]} italicFirst />
        <EqSplit x={960} y={300} center size={84} parts={[[T`\text{sum} = 4n`, s[1]], [T`+ 6`, s[3]]]} />
        <Chip x={960} y={440} center start={wf(scene, 1, 'always even')} color={VIO} soft size={54}>always even</Chip>
        <Label x={960} y={548} size={52} color={GRN} start={wf(scene, 1, 'multiple of nine')}>a multiple of 9</Label>
        <NumLine x0={300} x1={1620} y={660} lo={6} hi={30} start={wf(scene, 1, 'six to thirty')} ends={[wf(scene, 1, 'six to thirty'), wf(scene, 1, 'six to thirty', 2)]} marks={[[18, wf(scene, 1, 'is eighteen', 1)]]} />
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={170} center size={96} parts={[[T`4n + 6`, wf(scene, 2, 'four n plus six')], [T`= 18`, wf(scene, 2, 'plus six equals eighteen', 3)]]} />
        <EqSplit x={960} y={320} center size={96} parts={[[T`n =`, wf(scene, 2, 'gives n equals three', 1)], [T`3`, wf(scene, 2, 'equals three', 1)]]} lastColor={GRN} />
        <DTiles digits={['3', '4', '5', '6']} cx={960} y={480} starts={d3} good />
      </Win>
      <Win from={L4} to={INF}>{TOPSTRIP}</Win>
      <Win from={L4} to={L7}>
        <Label x={790} y={232} size={48} color={C.muted} start={L4 + 6}>tens</Label>
        <Label x={1060} y={232} size={48} color={C.muted} start={L4 + 6}>ones</Label>
        <Slot x={700} y={300} w={180} start={L4 + 6} texts={[['6', wf(scene, 4, 'is six', 1)], ['3 or 5', wf(scene, 5, 'three or five')]]} />
        <Slot x={970} y={300} w={180} start={L4 + 6} texts={[['?', L4 + 8], ['4', wf(scene, 4, 'in four', 1)], ['6', wf(scene, 5, 'in six', 1)]]} />
        <EqSplit x={1060} y={470} center size={64} parts={[[W('even:'), wf(scene, 3, 'must be even', 2)], [T`4`, wf(scene, 3, 'four or six')], [W('or'), wf(scene, 3, 'four or six', 1)], [T`6`, wf(scene, 3, 'four or six', 2)]]} />
        <Chip x={1420} y={280} start={wf(scene, 4, 'sixty four', 1)} color={OK} size={70}>64</Chip>
        <Chip x={1420} y={410} start={wf(scene, 5, 'thirty six', 1)} color={OK} size={70}>36</Chip>
        <Chip x={1420} y={540} start={wf(scene, 5, 'fifty six', 1)} color={OK} size={70}>56</Chip>
      </Win>
      <Win from={L7} to={INF}>
        <Card x={360} y={240} w={1200} h={400} start={L7} color={VIO} />
        <Label x={960} y={280} start={L7 + 10} size={72} weight={900}>When to use it</Label>
        <Label x={960} y={400} start={wf(scene, 6, 'list is long')} size={64} weight={900} color={VIO}>a long list</Label>
        <Label x={960} y={500} start={wf(scene, 6, 'the clock')} size={64} weight={900} color={VIO}>or the clock is ticking</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const mul = sq(scene, 0, 'four times three times two times one', 'five six');
  const dg = sq(scene, 0, 'three four five six', 'order of');
  const six = sq(scene, 4, 'thirty four thirty five thirty six forty five forty six fifty six');
  const cx = (i: number) => 150 + i * 175;
  const win2 = [2, 5];
  const wk = [wf(scene, 6, 'those two'), wf(scene, 6, 'those two', 0, 8)];
  const e7 = sq(scene, 6, 'three thousand four hundred fifty six is thirty six times ninety six');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('E: 24', wf(scene, 0, 'twenty four'), L(2))}
      {hdr('B: 3', wf(scene, 2, 'b three', 1), L(3))}
      {hdr('C: 4', wf(scene, 3, 'c four', 1), L(5))}
      {hdr('A: 2', wf(scene, 5, 'a two', 1), INF)}
      {/* E */}
      <DigRow x={150} y={310} digits={[3, 4, 5, 6]} starts={dg} color={VIO} end={L(2)} />
      <EqSplit x={150} y={410} end={L(2)} parts={[[T`4`, mul[0]], [T`\times 3`, mul[2]], [T`\times 2`, mul[4]], [T`\times 1`, mul[6]], [T`= 24`, mul[6] + 10]]} />
      <Strike x={150} y={224} w={200} start={wf(scene, 1, 'skips')} end={L(2)} />
      <Chip x={150} y={540} start={wf(scene, 1, 'sixty five', 1)} end={L(2)} color={RED} soft size={60}>3465</Chip>
      <Label x={500} y={552} center={false} size={50} color={RED} start={wf(scene, 1, 'is odd')} end={L(2)}>odd, so 4 can&apos;t divide it</Label>
      {/* B */}
      {['36', '56', '64'].map((v, i) => (
        <Chip key={v} x={150 + i * 200} y={320} start={wf(scene, 2, 'good endings') + i * 6} end={L(3)} color={GRN} soft size={60}>{v}</Chip>
      ))}
      <Label x={150} y={440} center={false} size={52} color={C.muted} start={wf(scene, 2, 'in front')} end={L(3)}>front orders?</Label>
      <Chip x={150} y={520} start={wf(scene, 2, 'two orders')} end={L(3)} color={RED} soft size={54}>forgotten: × 2</Chip>
      {/* C */}
      <Chip x={150} y={320} start={wf(scene, 3, 'sixty four', 1)} end={L(4)} color={RED} soft size={60}>64</Chip>
      <Label x={330} y={332} center={false} size={54} color={RED} start={wf(scene, 3, 'sixty four', 1, 8)} end={L(4)}>missed!</Label>
      <Label x={150} y={450} center={false} size={50} color={C.muted} start={wf(scene, 3, 'smaller digit')} end={L(4)}>tried only: smaller digit first</Label>
      {['34', '35', '36', '45', '46', '56'].map((v, i) => (
        <EChip key={v} x={cx(i)} y={320} label={v} start={six[2 * i + 1] + 2} okAt={win2.includes(i) ? wf(scene, 4, 'two of them work') : INF} w={150} end={L(5)} />
      ))}
      <EqSplit x={150} y={470} end={L(5)} parts={[[T`2`, wf(scene, 4, 'two of them work')], [T`\times 2`, wf(scene, 4, 'times two', 1)], [T`= 4`, wf(scene, 4, 'is four', 1)]]} />
      {/* A */}
      <Label x={150} y={320} center={false} size={66} color={RED} start={wf(scene, 5, 'must end in thirty six')} end={L(6)}>must end in 36?</Label>
      <Chip x={150} y={310} start={wk[0]} color={OK} soft size={66}>4536</Chip>
      <Chip x={560} y={310} start={wk[1]} color={OK} soft size={66}>5436</Chip>
      <Label x={950} y={322} center={false} size={54} color={OK} start={wf(scene, 6, 'do work')}>these 2 work</Label>
      <EqSplit x={150} y={450} size={72} parts={[[T`3456`, e7[5]], [T`= 36`, e7[8]], [T`\times 96`, e7[11]]]} />
      <Chip x={150} y={590} start={wf(scene, 6, 'ends in fifty six')} color={OK} size={54}>ends in 56</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={330} w={1800} sz={58} m1={wf(scene, 0, 'four consecutive digits')} m2={wf(scene, 1, 'eighteen')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard y={290} w={1240} sz={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const d = sq(scene, 0, 'three four five six', 'only');
  const e = sq(scene, 0, 'two times nine', 'eighteen is');
  const m = sq(scene, 2, 'three times two times one', 'front in');
  const l2 = (p: string, sk = 0) => wf(scene, 1, p, sk);
  const sl = l2('test for two');
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={960} y={150} center size={84} parts={[[T`18`, wf(scene, 0, 'eighteen')], [T`= 2`, e[0]], [T`\times 9`, e[2]]]} />
        <DTiles digits={['3', '4', '5', '6']} cx={960} y={290} scale={0.7} starts={d} good />
        {[0, 1, 2].map((i) => <Slot key={i} x={560 + i * 180} y={470} w={150} h={120} start={sl} />)}
        <Slot x={1140} y={470} w={150} h={120} start={sl} color={GRN} />
        <EqSplit x={1215} y={610} center size={64} parts={[[W('even:'), l2('must be even', 2)], [T`4`, l2('four or six')], [W('or'), l2('four or six', 1)], [T`6`, l2('four or six', 2)]]} />
        <EqSplit x={960} y={700} center size={70} parts={[[T`3`, m[0]], [T`\times 2`, m[2]], [T`\times 1`, m[4]], [T`= 6`, wf(scene, 2, 'six orders')]]} lastColor={GRN} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={960} y={330} center size={130} parts={[[T`2`, wf(scene, 3, 'two endings')], [T`\times 6`, wf(scene, 3, 'times six')], [T`= ?`, wf(scene, 3, 'that makes')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={780} y={330} center size={130} parts={[[T`2 \times 6 =`, L5], [T`12`, wf(scene, 4, 'twelve')]]} lastColor={OK} />
        <Chip x={1100} y={640} center start={wf(scene, 4, 'twelve numbers', 1)} color={OK} size={64}>12 numbers</Chip>
        <Confetti x={1500} y={430} start={wf(scene, 4, 'twelve')} seed={9} />
        <Badge x={1500} y={430} value="12" start={wf(scene, 4, 'twelve')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const e = sq(scene, 0, 'thirty six four times nine', 'big idea');
  return (
    <>
      <EqSplit x={960} y={200} center size={120} end={L2} parts={[[T`36`, wf(scene, 0, 'thirty six', 1)], [T`= 4`, e[2]], [T`\times 9`, e[4]]]} lastColor={GRN} />
      <Chip x={960} y={400} center start={wf(scene, 0, 'digit sum')} end={L2} color={GRN} size={62}>digit-sum test first</Chip>
      <Chip x={960} y={240} center start={wf(scene, 1, 'digit sum')} end={L3 + 400} color={GRN} soft size={60}>digit sum → the digits</Chip>
      <Chip x={960} y={380} center start={wf(scene, 1, 'ending test')} end={L3 + 400} color={VIO} soft size={60}>ending test → the last 2</Chip>
      <Chip x={960} y={520} center start={wf(scene, 1, 'count the orders')} end={L3 + 400} color={AMB} soft size={60}>count the orders in front</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy shuffling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-sums': Sums,
  'sol1-endings': Endings,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): shuffled tiles with swap arrows. No answer, no choices.
const Arrow: React.FC<{ d: string; hx: number; hy: number; up: boolean }> = ({ d, hx, hy, up }) => (
  <>
    <path d={d} fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" />
    <polygon points={up ? `${hx},${hy - 4} ${hx - 22},${hy + 26} ${hx + 22},${hy + 26}` : `${hx},${hy + 4} ${hx - 22},${hy - 26} ${hx + 22},${hy - 26}`} fill={AMB} />
  </>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['4 Digits', <span key="u" style={{ color: VIO }}>in a Row</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: '50%', top: 6, transform: 'translateX(-50%) rotate(-3deg)', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>÷ 36 ?</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={560}>
        <Arrow d="M109 238 C 109 130, 387 130, 387 232" hx={387} hy={236} up={false} />
        <Arrow d="M248 436 C 248 540, 526 540, 526 442" hx={526} hy={438} up />
      </svg>
      <div style={{ position: 'absolute', left: 47, top: 250, display: 'flex', gap: 14 }}>
        {['5', '6', '7', '8'].map((t) => (
          <div key={t} style={{ width: 125, height: 170, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, background: NEU, color: C.ink, border: '7px solid #cfd4e2' }}>{t}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void VT;
