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

export const SLUG = '2026-11-29-even-digit-sum-nine';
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
const BLU = C.blue;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
// hyphenated words ("forty-five", "four-digit") become two entries at the same frame
const WSC: Record<string, [string, number][]> = {};
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!WSC[key]) WSC[key] = ((WORDS as unknown as Words)[key] ?? []).flatMap(([w, f]) => w.split('-').filter(Boolean).map((p) => [p, f] as [string, number]));
  return WSC[key];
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;


// ---------- the digit strip: four tiles, first 1-9, last even ----------
const TW = 150, TH = 180, TG = 14;
const SW = 4 * TW + 3 * TG;
const tileCx = (cx: number, sc: number, i: number) => cx - (SW * sc) / 2 + i * (TW + TG) * sc + (TW * sc) / 2;
type Tag = { tile: 0 | 3; text: string; at: number; end?: number; color?: string };
type StripProps = {
  cx: number; y: number; scale?: number; start?: number; end?: number;
  tiles?: string[]; tileAt?: number[]; over?: [number, string, number, number, string?][];
  glow?: number; tags?: Tag[]; badge?: { text: string; at: number; pos?: 'right' | 'below'; color?: string };
  red?: [number, number, number][];
};
const Strip: React.FC<StripProps> = ({ cx, y, scale = 1, start = -99, end = INF, tiles = ['?', '?', '?', '?'], tileAt = [], over = [], glow = INF, tags = [], badge, red = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const left0 = cx - (SW * scale) / 2;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const th = TH * scale;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      {tiles.map((t0, i) => {
        const ov = over.find(([k, , a, b]) => k === i && f >= a && f < b);
        const hidden = tileAt[i] !== undefined && f < tileAt[i];
        const t = hidden ? '' : ov ? ov[1] : t0;
        const rd = red.some(([k, a, b]) => k === i && f >= a && f < b);
        const unknown = t === '?';
        const g = i === 3 && f >= glow;
        const gl = g ? 8 + 10 * Math.sin(f / 6) : 0;
        const col = rd ? RED : ov && ov[4] ? ov[4] : unknown ? VIO : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: left0 + i * (TW + TG) * scale, top: y, width: TW * scale, height: th, boxSizing: 'border-box', borderRadius: 22 * scale, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 112 * scale, fontWeight: 900, fontStyle: unknown ? 'italic' : 'normal', color: col,
            background: g ? C.primarySoft : unknown ? VT : t === '' ? '#fff' : NEU,
            border: `${Math.max(3, 6 * scale)}px ${t === '' ? 'dashed' : 'solid'} ${rd ? RED : g ? GRN : unknown ? VIO : '#cfd4e2'}`,
            boxShadow: g ? `0 0 ${gl}px ${GRN}` : 'none' }}>
            {t}
            {rd && <div style={{ position: 'absolute', right: -6 * scale, top: -14 * scale, fontSize: 64 * Math.max(scale, 0.8), color: RED, fontWeight: 900 }}>✗</div>}
          </div>
        );
      })}
      {tags.map((tg, k) => {
        if (f < tg.at || f >= (tg.end ?? INF)) return null;
        const p = ease(f, tg.at, 8) * (1 - ease(f, (tg.end ?? INF) - 7, 7));
        return (
          <div key={k} style={{ position: 'absolute', left: tileCx(cx, scale, tg.tile), top: y + th + 6, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: tg.color ?? GRN, opacity: p, textAlign: 'center' }}>{tg.text}</div>
        );
      })}
      {badge && f >= badge.at && (() => {
        const p = pop(f, badge.at);
        const below = badge.pos === 'below';
        return (
          <div style={{ position: 'absolute', left: below ? cx : left0 + SW * scale + 30, top: below ? y + th + 74 : y + th / 2 - 44, transform: `${below ? 'translateX(-50%) ' : ''}scale(${Math.min(1.1, p)})`, transformOrigin: below ? '50% 50%' : '0 50%',
            background: badge.color ?? VIO, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{badge.text}</div>
        );
      })()}
    </div>
  );
};

// ---------- question card and the five lettered chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; n?: number; m1?: number; m2?: number; m3?: number; appear?: number }> = ({ x = 60, y = 150, w, sz, n = 9, m1 = INF, m2 = INF, m3 = INF, appear = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, appear, 10) }}>
      How many {mk(m1, 'four-digit')} {mk(m2, 'even')} numbers have digits that {mk(m3, `add up to ${n}`)}?
    </div>
  );
};
const CHOICES = ['45', '70', '95', '125', '165'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; appear?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, appear = -99, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, appear, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- dots ----------
const Dots: React.FC<{ x: number; y: number; n: number; start: number; step?: number; d?: number; pitch?: number; color?: string; end?: number }> = ({ x, y, n, start, step = 4, d = 36, pitch = 46, color = BLU, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const s = start + i * step;
        if (f < s) return null;
        return <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: color, transform: `scale(${Math.min(1, pop(f, s))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }} />;
      })}
    </>
  );
};

// ---------- the case table: last digit | first three add to | count ----------
const CT = { x: 70, hy: 165, y0: 245, rh: 88, w1: 250, w2: 590, w3: 250 };
type Cell = { at: number; node: React.ReactNode; pulse?: number };
const CaseTable: React.FC<{ digits?: number[]; c1at: number[]; c2?: (Cell | null)[]; c3?: (Cell | null)[]; hl?: [number, number, number][]; hdr?: number; head2?: string; end?: number }> = ({
  digits = [0, 2, 4, 6, 8], c1at, c2 = [], c3 = [], hl = [], hdr = -99, head2 = 'first 3 add to', end = INF,
}) => {
  const f = useCurrentFrame();
  const W = CT.w1 + CT.w2 + CT.w3;
  const ctr = [CT.x + CT.w1 / 2, CT.x + CT.w1 + CT.w2 / 2, CT.x + CT.w1 + CT.w2 + CT.w3 / 2];
  const cell = (c: Cell | null | undefined, k: number, col: number) => {
    if (!c || f < c.at) return null;
    const pl = c.pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - c.pulse) / 22)));
    return <div key={col} style={{ position: 'absolute', left: ctr[col], top: CT.y0 + k * CT.rh, height: CT.rh - 12, transform: `translateX(-50%) scale(${1 + 0.25 * pl}) translateY(${(1 - ease(f, c.at, 10)) * 14}px)`, opacity: ease(f, c.at, 8), display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{c.node}</div>;
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {['last digit', head2, 'count'].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: ctr[i], top: CT.hy, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, hdr, 10) }}>{t}</div>
      ))}
      {digits.map((e, k) => {
        if (f < c1at[k]) return null;
        const h = hl.some(([r, a, b]) => r === k && f >= a && f < b);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: CT.x, top: CT.y0 + k * CT.rh, width: W, height: CT.rh - 12, boxSizing: 'border-box', borderRadius: 20, background: h ? 'rgba(245,159,10,0.12)' : '#fff', border: `4px solid ${h ? AMB : C.line}`, opacity: ease(f, c1at[k], 8) }} />
            <div style={{ position: 'absolute', left: ctr[0], top: CT.y0 + k * CT.rh, height: CT.rh - 12, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, c1at[k], 8) }}>{e}</div>
            {cell(c2[k], k, 1)}
            {cell(c3[k], k, 2)}
          </div>
        );
      })}
    </div>
  );
};
const T2 = (t: number, e: number, color?: string) => <Tex tex={`${t} - ${e} = ${t - e}`} size={56} color={color} />;
const CNT = (v: string | number, color = OK) => <span style={{ fontSize: 64, fontWeight: 900, color }}>{v}</span>;

/** a stair of dot rows with the count in front of each row (descending) */
const Stair: React.FC<{ x: number; y: number; counts: number[]; starts: number[]; to?: number; rh?: number }> = ({ x, y, counts, starts, to = INF, rh = 62 }) => {
  const f = useCurrentFrame();
  if (f >= to) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, to - 7, 7) }}>
      {counts.map((c, i) => {
        if (f < starts[i]) return null;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y + i * rh - 28, width: 56, textAlign: 'right', fontSize: 52, fontWeight: 900, color: C.ink, opacity: ease(f, starts[i], 8) }}>{c}</div>
            <Dots x={x + 82} y={y + i * rh} n={c} start={starts[i] + 2} step={3} d={34} pitch={44} />
          </div>
        );
      })}
    </div>
  );
};

const Head: React.FC<{ x: number; y: number; letter: string; v: string; start: number; end: number; strikeAt: number }> = ({ x, y, letter, v, start, end, strikeAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 290, height: 88, borderRadius: 999, background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {letter} · {v}
      <Strike x={-6} y={42} w={302} start={strikeAt} />
    </div>
  );
};

// ---------- intro ----------
const SL = { cx: 620, y: 140, sc: 0.7 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 200, 30);
  const fFour = wf(scene, 0, 'four digits');
  const fEven = wf(scene, 0, 'even');
  const fNine = wf(scene, 0, 'adding to nine', 2);
  const fMany = wf(scene, 0, 'how many');
  const cx = 800 + (SL.cx - 800) * k, y = 300 + (SL.y - 300) * k, sc = 1 + (SL.sc - 1) * k;
  return (
    <>
      <Strip cx={cx} y={y} scale={sc} glow={fEven} tags={[{ tile: 3, text: 'even', at: fEven }]} badge={{ text: 'sum = 9', at: fNine }} />
      <Label x={800} y={205} start={fFour} end={204} size={60} weight={900} color={VIO}>4 digits</Label>
      <Chip x={800} y={620} center start={fMany} end={204} color={VIO} size={64}>How many?</Chip>
      <QCard y={370} w={1800} sz={50} appear={214} />
      <ChoiceRow x={60} y={590} size={56} appear={226} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 2, 'forty five'), wf(scene, 2, 'seventy'), wf(scene, 2, 'ninety five'), wf(scene, 2, 'one hundred twenty five'), wf(scene, 2, 'one hundred sixty five', 0, 0, 0)];
  return (
    <>
      <Strip cx={SL.cx} y={SL.y} scale={SL.sc} glow={-99} tags={[{ tile: 3, text: 'even', at: -99 }]} badge={{ text: 'sum = 9', at: -99 }} />
      <QCard y={370} w={1800} sz={50} m1={wf(scene, 1, 'four digit')} m2={wf(scene, 1, 'even')} m3={wf(scene, 1, 'add up to nine')} />
      <ChoiceRow x={60} y={590} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zero = wf(scene, 0, 'zero');
  const lastDig = [wf(scene, 0, 'is zero', 1), ...sq(scene, 0, 'two four six eight', 'is zero')];
  const sc = 0.7, cx = 1330, y = 420;
  const c3 = tileCx(cx, sc, 3), c0 = tileCx(cx, sc, 0);
  const ay = y + TH * sc + 12;
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={262} size={48} />
      <Chip x={60} y={430} start={wf(scene, 0, 'first digit')} color={GRN} soft size={52}>first digit: not 0</Chip>
      <Chip x={60} y={540} start={wf(scene, 0, 'last digit')} color={VIO} soft size={52}>last digit: 0, 2, 4, 6 or 8</Chip>
      <Label x={60} y={650} center={false} start={wf(scene, 1, 'all four digits')} size={52} weight={800}>all 4 digits add to 9</Label>
      <Eq x={60} y={725} start={wf(scene, 1, 'together')} tex={T`\square + \square + \square + \square = 9`} size={64} />
      <Strip cx={cx} y={y} scale={sc} start={wf(scene, 0, 'first digit')} glow={wf(scene, 0, 'even')} badge={{ text: 'sum = 9', at: wf(scene, 1, 'exactly nine', 1) }} />
      {/* struck 0 under tile 1 */}
      <div style={{ position: 'absolute', left: c0 - 32, top: ay, width: 64, height: 64, borderRadius: '50%', border: `5px solid ${RED}`, color: RED, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, zero, 8) }}>0</div>
      <Strike x={c0 - 40} y={ay + 28} w={80} start={zero + 6} />
      {[0, 2, 4, 6, 8].map((d, i) => (
        <Chip key={d} x={c3 - 225 + i * 90} y={ay} start={lastDig[i]} color={GRN} size={48}>{d}</Chip>
      ))}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={440} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1, step 1: fix the last digit ----------
const Split: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const rowT = [0, 1, 2, 3, 4].map((k) => w(0, 'five options') + k * 7);
  const z = w(1, 'zero'), t2 = w(1, "it's two"), f4 = w(2, 'four'), f6 = w(2, 'six'), f8 = w(2, 'eight');
  const c2 = [
    { at: w(1, 'add to nine', 2), node: T2(9, 0) },
    { at: w(1, 'add to seven', 2), node: T2(9, 2) },
    { at: w(2, 'leaves five', 1), node: T2(9, 4) },
    { at: w(2, 'leaves three', 1), node: T2(9, 6) },
    { at: w(2, 'leaves just one', 2), node: T2(9, 8) },
  ];
  return (
    <>
      <CaseTable c1at={rowT} c2={c2} hdr={w(0, 'last digit')} hl={[[0, z, t2], [1, t2, L3], [2, f4, f6], [3, f6, f8], [4, f8, INF]]} />
      <Strip cx={1560} y={250} scale={0.6} start={w(0, 'last digit')} tiles={['', '', '', '']}
        tags={[{ tile: 3, text: 'last digit', at: w(0, 'last digit') }, { tile: 0, text: 'first 3', at: w(1, 'first three'), color: C.ink }]}
        over={[[3, '0', z, t2, GRN], [3, '2', t2, f4, GRN], [3, '4', f4, f6, GRN], [3, '6', f6, f8, GRN], [3, '8', f8, INF, GRN]]} />
      <Chip x={1560} y={500} center start={w(0, 'five')} color={VIO} soft size={56}>5 cases</Chip>
    </>
  );
};

// ---------- solution 1, step 2: total 9 ----------
const NT = { x: 60, c1: 290, c2: 470, c3: 200 };
const NY = (a: number) => 235 + (a - 1) * 66;
const NC = [NT.x + NT.c1 / 2, NT.x + NT.c1 + NT.c2 / 2, NT.x + NT.c1 + NT.c2 + NT.c3 / 2];
const Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const [one, nine] = sq(scene, 0, 'one nine', 'from');
  const c1at = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((a) => Math.round(one + ((a - 1) / 8) * (nine - one)));
  const hdr = w(0, 'total of');
  const stepT = (a: number) => (a === 3 ? w(3, 'seven') : a === 9 ? w(3, 'down to one', 2) : w(3, 'seven') + 8 + (a - 4) * 7);
  const c2at = (a: number) => (a === 1 ? w(1, 'add to eight', 2) : a === 2 ? w(2, 'add to seven', 2) : stepT(a));
  const c3at = (a: number) => (a === 1 ? w(1, 'nine ways') : a === 2 ? w(2, 'eight ways') : stepT(a));
  const pairs: [React.ReactNode, number][] = [
    [<b key="a">(0,8)</b>, w(1, 'zero and eight')],
    [<b key="b">(1,7)</b>, w(1, 'one and seven')],
    ...[0, 1, 2, 3, 4, 5].map((i): [React.ReactNode, number] => [<span key={`d${i}`} style={{ display: 'inline-block', width: 34, height: 34, borderRadius: '50%', background: BLU }} />, w(1, 'one and seven', 2) + 6 + i * 5]),
    [<b key="c">(8,0)</b>, w(1, 'eight and zero')],
  ];
  return (
    <>
      <Label x={NC[0]} y={165} start={hdr} size={48} color={C.muted}>first digit</Label>
      <Label x={NC[1]} y={165} start={hdr} size={48} color={C.muted}>other two add to</Label>
      <Label x={NC[2]} y={165} start={hdr} size={48} color={C.muted}>ways</Label>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((a) => {
        const h = (a === 1 && f >= L2 && f < L3) || (a === 2 && f >= L3 && f < L4);
        const p3 = ease(f, c3at(a), 10);
        return (
          <div key={a}>
            {f >= c1at[a - 1] && (
              <>
                <div style={{ position: 'absolute', left: NT.x, top: NY(a), width: NT.c1 + NT.c2 + NT.c3, height: 58, boxSizing: 'border-box', borderRadius: 16, background: h ? 'rgba(245,159,10,0.12)' : '#fff', border: `4px solid ${h ? AMB : C.line}`, opacity: ease(f, c1at[a - 1], 8) }} />
                <div style={{ position: 'absolute', left: NC[0], top: NY(a), width: 100, marginLeft: -50, textAlign: 'center', fontSize: 52, lineHeight: '58px', fontWeight: 900, opacity: ease(f, c1at[a - 1], 8) }}>{a}</div>
              </>
            )}
            {f >= c2at(a) && <div style={{ position: 'absolute', left: NC[1], top: NY(a), width: 100, marginLeft: -50, textAlign: 'center', fontSize: 52, lineHeight: '58px', fontWeight: 800, color: C.muted, opacity: ease(f, c2at(a), 8) }}>{9 - a}</div>}
            {f >= c3at(a) && <div style={{ position: 'absolute', left: NC[2], top: NY(a), width: 100, marginLeft: -50, textAlign: 'center', fontSize: 52, lineHeight: '58px', fontWeight: 900, color: OK, opacity: p3, transform: `scale(${1 + 0.2 * Math.sin(Math.PI * Math.min(1, (f - c3at(a)) / 18))})` }}>{10 - a}</div>}
          </div>
        );
      })}
      <Chip x={1060} y={148} start={w(0, 'total of nine', 2)} end={L5} color={VIO} soft size={52}>total = 9</Chip>
      {/* row 1: the pairs, then plain dots */}
      <div style={{ position: 'absolute', left: 1050, top: NY(1) + 4, height: 50, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', fontSize: 48, color: BLU, opacity: 1 - ease(f, w(3, 'nine') - 6, 6) }}>
        {pairs.map(([n, at_], i) => <span key={i} style={{ opacity: ease(f, at_, 8), display: 'inline-flex' }}>{n}</span>)}
      </div>
      <Dots x={1060} y={NY(1) + 29} n={9} start={w(3, 'nine')} step={2} end={INF} />
      <Dots x={1060} y={NY(2) + 29} n={8} start={w(2, "that's")} step={4} />
      {[3, 4, 5, 6, 7, 8, 9].map((a) => <Dots key={a} x={1060} y={NY(a) + 29} n={10 - a} start={c3at(a)} step={3} />)}
      <Label x={1610} y={330} center={false} w={270} start={w(2, 'one fewer')} end={L5} size={50} weight={800} color={AMB}>1 less to share: 1 fewer way</Label>
      <EqSplit x={1060} y={135} parts={[[T`9 + 8 + 7 + \cdots + 1 =`, L5], [T`45`, w(4, 'forty five')]]} size={56} lastColor={OK} />
      <Label x={1450} y={520} center={false} start={w(4, 'forty five')} size={52} weight={800} color={C.muted}>last digit 0</Label>
      <Label x={1450} y={580} center={false} start={w(4, 'forty five')} size={120} weight={900} color={OK}>45</Label>
    </>
  );
};

// ---------- solution 1, step 3: the other totals ----------
const Rest: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const c1at = [-99, -99, -99, -99, -99];
  const c2 = [0, 2, 4, 6, 8].map((e) => ({ at: -99, node: T2(9, e) }));
  const c3 = [{ at: -99, node: CNT(45) }, { at: w(0, 'twenty') + 8, node: CNT(28), pulse: w(0, 'twenty') + 8 }, { at: w(1, 'fifteen'), node: CNT(15), pulse: w(1, 'fifteen') }, { at: w(2, 'six', 0), node: CNT(6), pulse: w(2, 'six') }, { at: w(3, 'one way', 1), node: CNT(1), pulse: w(3, 'one way', 1) }];
  const s1 = [w(0, 'go seven', 1), w(0, 'six'), ...[146, 152, 158, 163, 168].map((v) => scene.lines[0].from + v)];
  const s2 = sq(scene, 1, 'five four three two one', 'gives');
  const s3 = sq(scene, 2, 'three two one', 'gives');
  return (
    <>
      <CaseTable c1at={c1at} c2={c2} c3={c3} hdr={-99} hl={[[1, 0, L2], [2, L2, L3], [3, L3, L4], [4, L4, INF]]} />
      {/* L1: total 7 */}
      <Chip x={1530} y={170} center start={w(0, 'of seven', 1)} end={L2} color={VIO} soft size={56}>total 7</Chip>
      <Stair x={1250} y={300} counts={[7, 6, 5, 4, 3, 2, 1]} starts={s1} to={L2} />
      <EqSplit x={1200} y={730} end={L2} parts={[[T`7 + 6 + \cdots + 1 =`, w(0, 'down to')], [T`28`, w(0, 'twenty')]]} size={56} lastColor={OK} />
      {/* L2: total 5 */}
      <Chip x={1530} y={170} center start={w(1, 'of five', 1)} end={L3} color={VIO} soft size={56}>total 5</Chip>
      <Stair x={1250} y={300} counts={[5, 4, 3, 2, 1]} starts={s2} to={L3} />
      <EqSplit x={1200} y={730} end={L3} parts={[[T`5`, s2[0]], [T`{}+ 4`, s2[1]], [T`{}+ 3`, s2[2]], [T`{}+ 2`, s2[3]], [T`{}+ 1 =`, s2[4]], [T`15`, w(1, 'fifteen')]]} size={56} lastColor={OK} />
      {/* L3: total 3 */}
      <Chip x={1530} y={170} center start={w(2, 'of three', 1)} end={L4} color={VIO} soft size={56}>total 3</Chip>
      <Stair x={1250} y={300} counts={[3, 2, 1]} starts={s3} to={L4} />
      <EqSplit x={1200} y={730} end={L4} parts={[[T`3`, s3[0]], [T`{}+ 2`, s3[1]], [T`{}+ 1 =`, s3[2]], [T`6`, w(2, 'six')]]} size={56} lastColor={OK} />
      {/* L4: total 1 */}
      <Chip x={1530} y={170} center start={w(3, 'of one', 1)} color={VIO} soft size={56}>total 1</Chip>
      <Strip cx={1560} y={330} scale={0.6} start={w(3, 'of one', 1)} tiles={['1', '0', '0', '8']} tileAt={[w(3, 'must be one', 2), w(3, 'zeros'), w(3, 'zeros'), w(3, 'of one', 1)]} />
      <Chip x={1560} y={540} center start={w(3, 'one way', 1)} color={OK} size={60}>= 1 way</Chip>
    </>
  );
};

// ---------- solution 1, step 4: add them up ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const nums = ['45', '28', '15', '6', '1'];
  const ts = [w(0, 'forty five'), w(0, 'twenty eight'), w(0, 'fifteen'), w(0, 'six'), w(0, 'one')];
  const d = [0, 2, 4, 6, 8];
  const done = at(scene, 2) + 2;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 0 }}>
        {nums.map((n, i) => {
          const p = ease(f, ts[i], 8);
          const pl = 1 + 0.15 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ts[i]) / 20)));
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start' }}>
              {i > 0 && <div style={{ width: 70, textAlign: 'center', fontSize: 90, fontWeight: 800, color: C.muted, opacity: p }}>+</div>}
              <div style={{ width: 230, textAlign: 'center', opacity: p, transform: `scale(${pl})` }}>
                <div style={{ fontSize: 100, fontWeight: 900, color: OK, lineHeight: 1.1 }}>{n}</div>
                <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>ends in {d[i]}</div>
              </div>
            </div>
          );
        })}
      </div>
      <Label x={960} y={420} start={w(1, 'even')} end={L3} size={120} weight={900} color={C.muted}>= ?</Label>
      <Label x={960} y={400} start={L3} size={150} weight={900} color={OK}>= 95</Label>
      <ChoiceRow x={60} y={680} size={56} greenAt={L3 + 3} />
      <Confetti x={960} y={470} start={done} seed={5} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: dots and dividers ----------
const SX = (s: number) => 150 + 100 * s;
const YR = 480;
const SA = [0, 1, 2, 3, 4, 5, 6, 7], SB = [0, 1, 2, 4, 5, 7, 8, 9], SC = [1, 2, 3, 4, 5, 7, 8, 9];
const Brace: React.FC<{ a: number; b: number; label: string; start: number; end: number }> = ({ a, b, label, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: SX(a) - 42, top: YR + 62, width: SX(b) - SX(a) + 84, opacity: p }}>
      <div style={{ height: 18, borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderBottom: `6px solid ${VIO}`, borderRadius: '0 0 12px 12px' }} />
      <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO }}>{label}</div>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L4b = at(scene, 4), L5 = at(scene, 5), L7 = at(scene, 7);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const zero1 = w(0, 'zero');
  const tB = w(2, 'dividers'), tC = w(2, 'three');
  const dotT = (j: number) => w(1, 'picture eight') + j * 3;
  const boxT = w(3, 'make ten', 1), boxEnd = L5;
  const pickT = w(3, 'two of');
  const fadeDots = 1 - ease(f, boxT, 10);
  const dotSlot = (j: number) => SA[j] + (SB[j] - SA[j]) * ease(f, tB + 10, 16) + (SC[j] - SB[j]) * ease(f, tC, 18);
  const drop = (1 - Math.min(1, pop(f, tB))) * 200;
  const d0 = 3 - 3 * ease(f, tC, 18);
  const spT = sq(scene, 5, 'eight six four two');
  const cnT = sq(scene, 5, 'twenty eight fifteen six one', 'gives');
  const cnT2 = [cnT[0] + 8, cnT[2], cnT[3], cnT[4]];
  const tbl = [
    { d: 0, sp: '10', n: '45', s: L5 + 2, c: L5 + 10 },
    { d: 2, sp: '8', n: '28', s: spT[0], c: cnT2[0] },
    { d: 4, sp: '6', n: '15', s: spT[1], c: cnT2[1] },
    { d: 6, sp: '4', n: '6', s: spT[2], c: cnT2[2] },
    { d: 8, sp: '2', n: '1', s: spT[3], c: cnT2[3] },
  ];
  return (
    <>
      <Strip cx={1560} y={130} scale={0.6} end={L7} glow={-99} tiles={['?', '?', '?', '?']}
        tags={[{ tile: 0, text: 'now 0–8', at: w(0, 'zero'), color: GRN }]}
        over={[[3, '0', w(1, 'zero'), L5, GRN]]} />
      {/* L1 */}
      <Win from={0} to={L2}>
        <EqSplit x={100} y={230} parts={[[T`a \to a - 1`, w(0, 'take one away')]]} size={84} />
        <Label x={100} y={380} center={false} start={w(0, 'take one away')} size={64} color={C.muted}>was 1–9</Label>
        <Label x={470} y={380} center={false} start={zero1} size={64} weight={900} color={GRN}>now 0–8</Label>
      </Win>
      {/* L2-L4: the dot row */}
      <Eq x={100} y={290} start={w(1, 'first three')} end={L4} tex={T`\square + \square + \square=`} size={64} />
      <Eq x={560} y={290} start={w(1, 'add to eight', 2)} end={L4} tex={T`8`} size={64} color={GRN} />
      {SA.map((_, j) => {
        if (f < dotT(j) || f >= boxT + 10) return null;
        const p = Math.min(1, pop(f, dotT(j)));
        return <div key={j} style={{ position: 'absolute', left: SX(dotSlot(j)) - 32, top: YR - 32, width: 64, height: 64, borderRadius: '50%', background: BLU, transform: `scale(${p})`, opacity: fadeDots, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }} />;
      })}
      {f >= tB && f < boxT + 10 && [0, 1].map((k) => {
        const slot = k === 0 ? d0 : 6;
        return <div key={k} style={{ position: 'absolute', left: SX(slot) - 9, top: YR - 52 - drop, width: 18, height: 104, borderRadius: 9, background: VIO, opacity: fadeDots, boxShadow: '0 3px 10px rgba(123,97,255,0.4)' }} />;
      })}
      <Brace a={0} b={2} label="1st" start={w(2, 'before')} end={tC + 4} />
      <Brace a={4} b={5} label="2nd" start={w(2, 'between')} end={tC + 4} />
      <Brace a={7} b={9} label="3rd" start={w(2, 'after')} end={tC + 4} />
      <Label x={640} y={610} start={tC + 22} end={L4} size={52} weight={800} color={C.muted}>a group can be empty</Label>
      {/* L4: ten spots */}
      {Array.from({ length: 10 }, (_, s) => {
        if (f < boxT || f >= boxEnd) return null;
        const pick = (s === 2 || s === 7) && f >= pickT + (s === 2 ? 0 : 12);
        return <div key={s} style={{ position: 'absolute', left: SX(s) - 40, top: YR - 40, width: 80, height: 80, boxSizing: 'border-box', borderRadius: 16, background: pick ? VT : NEU, border: `5px solid ${pick ? VIO : '#cfd4e2'}`, opacity: ease(f, boxT + 4, 10) * (1 - ease(f, boxEnd - 7, 7)) }} />;
      })}
      <EqSplit x={100} y={640} end={L5} parts={[[T`8`, w(3, 'eight')], [T`{}+ 2`, w(3, 'two')], [T`= 10`, w(3, 'ten')]]} size={60} />
      <EqSplit x={100} y={730} end={L5} parts={[[T`10 \times 9`, w(4, 'ten times')], [T`{}\div 2`, w(4, 'over two', 1)], [T`= 45`, w(4, 'forty five')]]} size={66} lastColor={OK} />
      <Label x={SX(4.5)} y={235} start={w(4, 'over two', 1)} end={L5} size={52} weight={800} color={VIO}>each pair twice</Label>
      <Label x={SX(4.5)} y={YR - 150} start={w(4, 'twice')} end={L5} size={84} weight={900} color={VIO}>↔</Label>
      <Label x={860} y={745 + 0} center={false} start={w(4, 'forty five') + 14} end={L5} size={50} weight={800} color={OK}>✓ same as the table</Label>
      {/* L5: mini table */}
      <Win from={L5} to={L7 + 400}>
        {tbl.map((r, k) => (
          <div key={k}>
            <Label x={100} y={225 + k * 92} center={false} start={r.s} size={52} weight={800} color={C.muted}>last digit {r.d}</Label>
            <Eq x={570} y={222 + k * 92} start={r.s} tex={T`${r.sp}\text{ spots}`} size={56} />
            <Eq x={880} y={222 + k * 92} start={r.c} tex={T`\to`} size={56} />
            <Label x={990} y={223 + k * 92} center={false} start={r.c} size={60} weight={900} color={OK}>{r.n}</Label>
            <Label x={1100} y={223 + k * 92} center={false} start={r.c + 12} size={60} weight={900} color={OK}>✓</Label>
          </div>
        ))}
      </Win>
      {/* L6 / L7 notes */}
      <Chip x={100} y={730} start={w(6, 'at most')} end={L7} color={GRN} soft size={56}>at most 8 dots</Chip>
      <Chip x={640} y={730} start={w(6, 'no digit')} end={L7} color={VIO} soft size={56}>no digit can pass 9</Chip>
      <Chip x={100} y={730} start={L7} color={VIO} size={56}>When to use it</Chip>
      <Chip x={600} y={730} start={w(7, 'when the')} color={GRN} soft size={56}>big totals, long tables</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number }> = ({ start, end }) => <Card x={60} y={150} w={1800} h={660} start={start} end={end} />;
const DigitTile: React.FC<{ x: number; y: number; d: string; start: number; lit?: boolean; flash?: number; w?: number }> = ({ x, y, d, start, lit = false, flash, w = 200 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const fl = flash === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 30)));
  const on = lit || fl > 0.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, boxSizing: 'border-box', borderRadius: 24, background: on ? C.primarySoft : NEU, border: `6px solid ${on ? OK : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, opacity: ease(f, start, 8), transform: `scale(${1 + 0.1 * fl})` }}>{d}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const strikeA = L[1] - 12, strikeB = L[3] - 12, strikeD = L[5] - 12, strikeE = scene.frames - 20;
  // A
  const aT = sq(scene, 0, 'two four six eight', 'case alone');
  // B
  const bS = { cx: 520, y: 330, sc: 0.8 };
  const oddT = sq(scene, 1, 'one three five seven nine', 'odd digit instead');
  const tb = sq(scene, 2, 'eight six four two zero', 'totals of');
  const cb = sq(scene, 2, 'thirty six twenty one ten three none', 'giving');
  const cbt = [cb[0], cb[2], cb[4], cb[5], cb[6]];
  const rowsB: [string, string | null][] = [['8', '36'], ['6', '21'], ['4', '10'], ['2', '3'], ['0', null]];
  const endB = L[3];
  // D
  const dTag = w(3, 'zero');
  const zT = sq(scene, 4, 'zero three six zero', 'like');
  const lead = w(4, 'three hundred sixty');
  const sh = ease(f, lead, 16);
  const pitch = (TW + TG) * 0.8;
  const zx = (i: number) => 520 + (i - 1.5) * pitch - (i >= 1 ? 0.5 * pitch * sh : 0);
  return (
    <>
      {/* A: 45 */}
      <TrapCard start={0} end={L[1]} />
      <Head x={100} y={180} letter="A" v="45" start={0} end={L[1]} strikeAt={strikeA} />
      <Label x={140} y={335} center={false} start={w(0, 'zero case')} end={L[1]} size={52} weight={800} color={C.muted}>last digit</Label>
      {[0, 2, 4, 6, 8].map((d, i) => (
        <div key={d}>
          <DigitTile x={140 + i * 340} y={400} d={String(d)} start={w(0, 'zero case')} end={L[1]} lit={i === 0} flash={i === 0 ? undefined : aT[i - 1]} w={260} />
          {i === 0 && <Label x={140 + 130} y={580} start={0} end={L[1]} size={80} weight={900} color={OK}>45</Label>}
          {i > 0 && <Label x={140 + i * 340 + 130} y={580} start={aT[i - 1] + 4} end={L[1]} size={56} weight={900} color={OK}>forgot</Label>}
        </div>
      ))}
      {/* B: 70 */}
      <TrapCard start={L[1]} end={L[3]} />
      <Head x={100} y={180} letter="B" v="70" start={L[1]} end={L[3]} strikeAt={strikeB} />
      <Strip cx={bS.cx} y={bS.y} scale={bS.sc} start={L[1]} end={L[3]} tiles={['?', '?', '?', '?']} tags={[{ tile: 3, text: 'odd', at: w(1, 'odd'), color: RED }]} red={[[3, w(1, 'odd'), INF]]} />
      {oddT.map((t, i) => (
        <Chip key={i} x={tileCx(bS.cx, bS.sc, 3) - 225 + i * 90} y={bS.y + TH * bS.sc + 90} start={t} end={L[3]} color={RED} size={48}>{[1, 3, 5, 7, 9][i]}</Chip>
      ))}
      {rowsB.map(([tot, cnt], k) => (
        <div key={k}>
          <Eq x={1060} y={290 + k * 82} start={tb[k]} end={L[3]} tex={T`${tot} \to`} size={60} />
          <Label x={1230} y={292 + k * 82} center={false} start={cbt[k]} end={L[3]} size={60} weight={900} color={cnt ? C.ink : RED}>{cnt ?? 'none'}</Label>
        </div>
      ))}
      <Eq x={1060} y={720} start={cb[6] + 6} end={L[3]} tex={T`36 + 21 + 10 + 3 = 70`} size={60} />
      {/* D: 125 */}
      <TrapCard start={L[3]} end={L[5]} />
      <Head x={100} y={180} letter="D" v="125" start={L[3]} end={L[5]} strikeAt={strikeD} />
      <Win from={L[3]} to={L[4]}>
        <Strip cx={bS.cx} y={bS.y} scale={bS.sc} tiles={['?', '?', '?', '?']} tags={[{ tile: 0, text: '0–9', at: dTag, color: RED }]} red={[[0, dTag, INF]]} over={[[0, '0', dTag, INF, RED]]} />
        <Chip x={1060} y={400} start={w(3, 'thirty')} color={RED} size={60}>125 − 95 = 30 too short</Chip>
      </Win>
      <Win from={L[4]} to={L[5]}>
        {[0, 1, 2, 3].map((i) => {
          if (f < zT[i]) return null;
          const x0 = zx(i);
          const off = i === 0 ? 1 - ease(f, lead, 12) : 1;
          return <div key={i} style={{ position: 'absolute', left: x0 - TW * 0.4, top: bS.y, width: TW * 0.8, height: TH * 0.8, boxSizing: 'border-box', borderRadius: 18, background: NEU, border: `5px solid ${i === 0 ? RED : '#cfd4e2'}`, color: i === 0 ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, opacity: ease(f, zT[i], 8) * off }}>{[0, 3, 6, 0][i]}</div>;
        })}
        <Label x={bS.cx + 0.5 * 0 - 0} y={bS.y + TH * 0.8 + 14} start={w(4, 'three digit')} size={52} weight={900} color={RED}>3 digits</Label>
      </Win>
      {/* E: 165 */}
      <TrapCard start={L[5]} end={scene.frames} />
      <Head x={100} y={180} letter="E" v="165" start={L[5]} end={scene.frames} strikeAt={strikeE} />
      <Strip cx={bS.cx} y={bS.y} scale={bS.sc} start={L[5]} end={scene.frames} tiles={['?', '?', '?', '?']}
        tags={[{ tile: 3, text: 'even or odd', at: w(5, 'even'), color: RED }]} badge={{ text: 'sum = 9', at: w(5, 'add to nine', 2) }} />
      <Chip x={1180} y={360} start={w(5, 'four digit')} end={scene.frames} color={VIO} soft size={52}>4 digits</Chip>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 36 }}>
        {[
          { v: '95', c: OK, l: 'even', at: w(6, 'ninety five') },
          { v: '+', c: C.muted, l: '', at: w(6, 'plus') },
          { v: '70', c: RED, l: 'odd', at: w(6, 'seventy') },
          { v: '=', c: C.muted, l: '', at: w(6, 'seventy') + 20 },
          { v: '165', c: C.ink, l: '', at: w(6, 'one hundred sixty five') },
        ].map((p, i) => (
          <div key={i} style={{ textAlign: 'center', minWidth: p.l ? 200 : 0, opacity: ease(f, p.at, 8) * (f >= L[6] ? 1 : 0), transform: `scale(${0.9 + 0.1 * pop(f, p.at)})` }}>
            <div style={{ fontSize: 104, fontWeight: 900, color: p.c, lineHeight: 1.1 }}>{p.v}</div>
            <div style={{ fontSize: 52, fontWeight: 800, color: p.c }}>{p.l}</div>
          </div>
        ))}
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Strip cx={700} y={150} scale={0.8} glow={wf(scene, 0, 'even')} tags={[{ tile: 3, text: 'even', at: wf(scene, 0, 'even') }]} badge={{ text: 'sum = 6', at: wf(scene, 0, 'add up to six', 3) }} />
    <QCard y={470} w={1800} sz={52} n={6} m1={wf(scene, 0, 'four digit')} m2={wf(scene, 0, 'even')} m3={wf(scene, 0, 'add up to six')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} n={6} />
    <Strip cx={640} y={420} scale={0.8} glow={-99} badge={{ text: 'sum = 6', at: -99, pos: 'below' }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const z = sq(scene, 0, 'zero two four', 'last digit');
  const tt = sq(scene, 0, 'six four two', 'totals of');
  const stairT = [w(1, 'six'), w(1, 'five'), w(1, 'down') + 4, w(1, 'down') + 10, w(1, 'down') + 18, w(1, 'one', 0)];
  const row3 = w(2, 'zero');
  const c1at = [z[0], z[1], z[2], row3 - 6, w(2, 'eight') - 6];
  const c2 = [
    { at: tt[0], node: T2(6, 0) },
    { at: tt[1], node: T2(6, 2) },
    { at: tt[2], node: T2(6, 4) },
    { at: row3, node: <Tex tex={T`6 - 6 = 0`} size={56} /> },
    { at: w(2, 'too big'), node: <span style={{ fontSize: 52, fontWeight: 900, color: RED }}>too big</span> },
  ];
  const c3 = [
    { at: w(1, 'twenty one') + 8, node: CNT(21), pulse: w(1, 'twenty one') + 8 },
    { at: w(1, 'ten'), node: CNT(10), pulse: w(1, 'ten') },
    { at: w(1, 'three', 0), node: CNT(3), pulse: w(1, 'three') },
    { at: w(2, 'but') , node: CNT('✗', RED) },
    null,
  ];
  return (
    <>
      <CaseTable c1at={c1at} c2={c2} c3={c3} hdr={z[0] - 20}
        hl={[[0, z[0], L2], [1, L2 + 0, L3], [2, L3 - 1, L3]]} />
      <Strike x={CT.x + CT.w1 / 2 - 50} y={CT.y0 + 4 * CT.rh + 38} w={100} start={w(2, 'too big')} />
      <Stair x={1250} y={300} counts={[6, 5, 4, 3, 2, 1]} starts={stairT} to={L3} />
      <EqSplit x={1200} y={730} end={L3} parts={[[T`6 + 5 + \cdots + 1 =`, w(1, 'down')], [T`21`, w(1, 'twenty one')]]} size={56} lastColor={OK} />
      <Strip cx={1560} y={290} scale={0.6} start={row3} end={L4} tiles={['0', '', '', '6']} red={[[0, row3, INF]]} tileAt={[row3, 0, 0, 0]} />
      <Label x={1560} y={470} start={w(2, "can't")} end={L4} size={52} weight={800} color={RED}>first digit ≠ 0</Label>
      <EqSplit x={1190} y={330} parts={[[T`21`, w(3, 'twenty one')], [T`{}+ 10`, w(3, 'plus')], [T`{}+ 3`, w(3, 'ten') + 30], [T`=`, w(3, 'makes')], [T`34`, L5]]} size={64} lastColor={OK} />
      <Win from={L5} to={INF}>
        <Chip x={1520} y={470} center start={L5 + 8} color={OK} size={64}>34 numbers</Chip>
        <Confetti x={1520} y={560} start={L5 + 6} seed={12} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={230} start={w(0, 'fix the last')} size={84} weight={900} color={GRN}>Fix the last digit first</Label>
        <Label x={960} y={350} start={w(0, 'then count')} size={60} weight={800}>then count how the other digits share what's left</Label>
        <Strip cx={960} y={480} scale={0.8} glow={w(0, 'fix the last')} tiles={['?', '?', '?', '?']} tags={[{ tile: 3, text: 'fix this first', at: w(0, 'fix the last'), color: GRN }]} />
      </Win>
      <Win from={L2} to={INF}>
        <Label x={960} y={230} start={w(1, 'never')} size={84} weight={900} color={RED}>First digit ≠ 0</Label>
        <Eq x={960} y={360} center start={w(1, 'zero')} tex={T`0360 \to 360`} size={96} />
        <Chip x={960} y={540} center start={w(1, 'three digits', 0)} color={RED} soft size={60}>only 3 digits</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Next time you see a house number, add up its digits. Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-nine': Nine,
  'sol1-rest': Rest,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the digit strip with "?" tiles. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['1008,', <span key="u" style={{ color: VIO }}>3600, …?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'relative', width: 128, height: 170, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, fontStyle: 'italic', color: VIO,
            background: i === 3 ? C.primarySoft : VT, border: `7px solid ${i === 3 ? GRN : VIO}`, boxShadow: i === 3 ? `0 0 22px ${GRN}` : 'none' }}>
            ?
            {(i === 0 || i === 3) && <div style={{ position: 'absolute', top: 178, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, fontStyle: 'normal', color: i === 3 ? GRN : C.ink }}>{i === 0 ? '1–9' : 'even'}</div>}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 70, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 88, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>sum = 9</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
