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

export const SLUG = '2026-11-29-mean-meets-median';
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
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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


const XV = vc('x');
const sm = (t: number) => t * t * (3 - 2 * t);
/** Smooth keyframes: [frame, value] pairs, eased between neighbours, held outside. */
const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    if (f < pts[i + 1][0]) return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * sm((f - pts[i][0]) / (pts[i + 1][0] - pts[i][0]));
  }
  return pts[pts.length - 1][1];
};
const Vx: React.FC<{ color?: string }> = ({ color = VIO }) => <span style={{ color, fontStyle: 'italic', fontWeight: 900 }}>x</span>;

// ---------- the question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const NUMS = ['1', '5', '11', '11'];
/** The list "1, 5, 11, 11, x" in the card: each number fades in when it is spoken (nums = frames). */
const ListSeq: React.FC<{ vals: string[]; nums: number[]; xAt: number }> = ({ vals, nums, xAt }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ whiteSpace: 'nowrap' }}>
      {vals.map((v, i) => <span key={i} style={{ opacity: ease(f, nums[i], 6) }}>{v}, </span>)}
      <span style={{ opacity: ease(f, xAt, 6) }}><Vx /></span>
    </span>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; nums?: number[]; xAt?: number; m1?: number; m2?: number; m2b?: number; m3?: number }> = ({
  x = 60, y = 150, w, sz, start = -100, nums = [-100, -100, -100, -100], xAt = -100, m1 = INF, m2 = INF, m2b = INF, m3 = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      The list {mk(m1, <ListSeq vals={NUMS} nums={nums} xAt={xAt} />)} has {mk(m2, 'a mean equal to its median')}, and {mk(m2b, <><Vx /> is a positive number</>)}. What is {mk(m3, <>the sum of all possible values of <Vx /></>)}?
    </div>
  );
};
const VNUMS = ['1', '7', '12', '12'];
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; nums?: number[]; xAt?: number; second?: number }> = ({
  x = 60, y = 340, w, sz, start = -100, nums = [-100, -100, -100, -100], xAt = -100, second = -100,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      The list <ListSeq vals={VNUMS} nums={nums} xAt={xAt} /> has a mean equal to its median.
      <span style={{ opacity: ease(f, second, 8) }}> Again, <Vx /> is positive. What is the sum of all possible values of <Vx />?</span>
    </div>
  );
};
const CH = ['7', '27', '31', '34', '41'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; lit?: number[]; greenAt?: number; end?: number }> = ({ x, y, size, start = -100, lit = [-100, -100, -100, -100, -100], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const on = f >= lit[i];
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lit[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: on ? 1 : 0.4, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number line with dots ----------
type Dot = { v: number; start: number; color?: string; n?: number; label?: boolean };
const NL: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; dots: Dot[]; r?: number; start?: number; zero?: boolean; end?: number; labelsAt?: number[] }> = ({
  x0, x1, y, lo, hi, dots, r = 26, start = 0, zero = true, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 20);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 13, width: 4, height: 26, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {zero && lo <= 0 && hi < 30 && <div style={{ position: 'absolute', left: px(0) - 40, top: y + 22, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: p }}>0</div>}
      {dots.map((d, i) => {
        const s = d.start;
        if (f < s) return null;
        const col = d.color ?? GRN;
        const lab = d.label !== false;
        return (
          <div key={i}>
            {Array.from({ length: d.n ?? 1 }, (_, k) => (
              <div key={k} style={{ position: 'absolute', left: px(d.v) - r, top: y - r - k * (2 * r + 4) + (1 - Math.min(1, pop(f, s + k * 6))) * -90, width: 2 * r, height: 2 * r, borderRadius: '50%', background: col, opacity: ease(f, s + k * 6, 5), boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }} />
            ))}
            {lab && <div style={{ position: 'absolute', left: px(d.v) - 70, top: y + r + 6, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 900, color: col, opacity: ease(f, s, 8) }}>{d.v < 0 ? '−' + Math.abs(d.v) : d.v}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** The purple "x?" tile floating above the line (never on it). */
const XTile: React.FC<{ cx: number; y: number; start?: number; size?: number; end?: number }> = ({ cx, y, start = 0, size = 150, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bob = Math.sin(f / 13) * 9;
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: y + bob, width: size, height: size * 0.78, boxSizing: 'border-box', borderRadius: 24, background: VT, border: `6px dashed ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, opacity: ease(f, start, 10), boxShadow: `0 0 ${10 + 8 * Math.sin(f / 9)}px ${VIO}` }}>
      <span style={{ fontStyle: 'italic' }}>x</span>?
    </div>
  );
};

// ---------- sorted-list tiles ----------
type Tile = { t: string; kind?: 'n' | 'x' | 'q'; start?: number };
const Tiles: React.FC<{ tiles: Tile[]; cx: number; y: number; tw?: number; start?: number; end?: number; glowAt?: number; glowIdx?: number; pos?: number[]; ring?: { idx: number; from: number; to: number }; mark?: { idx: number; at: number; text: string; color?: string } }> = ({
  tiles, cx, y, tw = 150, start = 0, end = INF, glowAt = INF, glowIdx = 2, pos, ring, mark,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const gap = 12;
  const th = Math.round(tw * 1.15);
  const total = tiles.length * tw + (tiles.length - 1) * gap;
  const lx = (i: number) => cx - total / 2 + i * (tw + gap);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {tiles.map((t, i) => {
        const s = t.start ?? start;
        if (f < s) return null;
        const k = t.kind ?? 'n';
        const letter = k !== 'n';
        const slot = pos ? pos[i] : i;
        const glow = k === 'q' && f >= glowAt ? 10 + 12 * Math.sin(f / 6) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: lx(slot), top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: tw * 0.6, fontWeight: 900,
            background: letter ? VT : NEU, color: letter ? VIO : C.ink, fontStyle: t.t === 'x' ? 'italic' : 'normal', border: `6px solid ${letter ? VIO : '#cfd4e2'}`, boxShadow: `0 0 ${glow}px ${VIO}`, opacity: ease(f, s, 8), transform: `scale(${0.9 + 0.1 * ease(f, s, 10)})` }}>
            {t.t === 'x' ? <Vx /> : t.t}
          </div>
        );
      })}
      {ring && f >= ring.from && f < ring.to && (
        <div style={{ position: 'absolute', left: lx(ring.idx) - 12, top: y - 12, width: tw + 24, height: th + 24, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${RED}`, opacity: ease(f, ring.from, 8) * (1 - ease(f, ring.to - 8, 8)) }} />
      )}
      {mark && f >= mark.at && (
        <div style={{ position: 'absolute', left: lx(mark.idx) + tw / 2 - 200, top: y + th + 16, width: 400, textAlign: 'center', fontSize: 52, fontWeight: 900, color: mark.color ?? OK, opacity: ease(f, mark.at, 8) }}>{mark.text}</div>
      )}
    </div>
  );
};

// ---------- the three-pill trio (5 / x / 11) ----------
type PillState = 'act' | 'ok' | 'bad';
const Trio: React.FC<{ cx: number; y: number; labels: string[]; starts: number[]; states?: [number, PillState][][]; size?: number; gap?: number; end?: number; tags?: string[] }> = ({
  cx, y, labels, starts, states = [[], [], []], size = 56, gap = 230, end = INF, tags,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {labels.map((l, i) => {
        if (f < starts[i]) return null;
        let st: PillState | 'idle' = 'idle';
        for (const [t, s] of states[i]) if (f >= t) st = s;
        const filled = st === 'ok' || st === 'bad';
        const bg = st === 'ok' ? OK : st === 'bad' ? RED : '#fff';
        const border = st === 'act' ? AMB : filled ? 'transparent' : '#cfd4e2';
        const lastT = states[i].length ? Math.max(...states[i].filter(([t]) => f >= t).map(([t]) => t), starts[i]) : starts[i];
        const enter = pop(f, starts[i]);
        const bump = lastT > starts[i] ? 1 + 0.08 * Math.sin(Math.min(1, (f - lastT) / 8) * Math.PI) : 1;
        const sc = Math.min(1.1, enter) * bump * (st === 'act' ? 1.08 : 1);
        return (
          <div key={i} style={{ position: 'absolute', left: cx + (i - 1) * gap - 90, top: y, width: 180, height: size * 1.5, boxSizing: 'border-box', borderRadius: 999, background: bg, border: `6px solid ${border}`, color: filled ? '#fff' : C.ink, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: 1 - ease(f, end - 7, 7) }}>
            {l === 'x' ? <Vx color={filled ? '#fff' : VIO} /> : l}
            {tags && (
              <div style={{ position: 'absolute', top: size * 1.5 + 4, left: -100, width: 380, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#5b6580', whiteSpace: 'nowrap', opacity: ease(f, starts[i] + 6, 8) }}>{tags[i].split('x').map((t, k) => (k ? <span key={k}><Vx color="#5b6580" />{t}</span> : t))}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

const Soft: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = (p) => <Chip {...p} soft />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'average'), m = wf(scene, 0, 'middle');
  const dots: Dot[] = [{ v: 1, start: 4 }, { v: 5, start: 10 }, { v: 11, start: 16, n: 2 }];
  return (
    <>
      <Eq x={960} y={140} center start={wf(scene, 0, "list's")} size={92} tex={T`1,\; 5,\; 11,\; 11,\; ${XV}`} />
      {[[a, 520, 'average'], [m, 1400, 'middle']].map(([t, x, w]) => (
        <div key={w as string} style={{ position: 'absolute', left: (x as number) - 150, top: 300, width: 300, textAlign: 'center', opacity: ease(f, t as number, 10), transform: `translateY(${(1 - ease(f, t as number, 12)) * 16}px)` }}>
          <div style={{ display: 'inline-block', background: GRN, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 52, fontWeight: 900 }}>{w as string}</div>
          <div style={{ fontSize: 60, color: GRN, lineHeight: 1, marginTop: 6 }}>▾</div>
        </div>
      ))}
      <XTile cx={960} y={440} start={wf(scene, 0, 'x')} size={170} />
      <NL x0={260} x1={1660} y={700} lo={0} hi={12} r={30} dots={dots} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const lit = ['seven', 'twenty-seven', 'thirty-one', 'thirty-four', 'forty-one'].map((w) => wf(scene, 4, w));
  const dots: Dot[] = [{ v: 1, start: -100 }, { v: 5, start: -100 }, { v: 11, start: -100, n: 2 }];
  return (
    <>
      <NL x0={lerp(260, 300)} x1={lerp(1660, 1560)} y={lerp(700, 215)} lo={0} hi={12} r={lerp(30, 24)} dots={dots} start={-40} />
      <XTile cx={lerp(960, 1720)} y={lerp(440, 110)} size={lerp(170, 120)} start={-40} />
      <QCard y={345} w={1800} sz={52} start={22} nums={[wf(scene, 1, 'one'), wf(scene, 1, 'five'), wf(scene, 1, 'eleven'), wf(scene, 1, 'eleven', 0, 0, 1)]} xAt={wf(scene, 1, 'x')}
        m1={wf(scene, 1, 'one')} m2={wf(scene, 2, 'mean')} m2b={wf(scene, 2, 'positive', 0, -20)} m3={wf(scene, 3, 'sum')} />
      <ChoiceRow x={80} y={600} size={60} start={26} lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={130} />
    <ChoiceRow x={80} y={330} size={48} />
    <Soft x={100} y={470} start={wf(scene, 0, 'mean')} color={GRN} size={54}>Mean = total ÷ how many</Soft>
    <Soft x={100} y={580} start={wf(scene, 0, 'median')} color={GRN} size={54}>Median = middle number, once sorted</Soft>
    <Soft x={100} y={690} start={wf(scene, 1, 'every')} color={VIO} size={54}>Goal: every positive <Vx /> with mean = median → add them</Soft>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={430} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TRIO_X = 1350;
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L4 = at(scene, 3);
  const plan = [['mean = middle', w(3, 'mean')], ['↓ solve for x', w(3, 'each')], ['↓ check x lands there', w(3, 'check')]] as const;
  return (
    <>
      <EqSplit x={100} y={180} parts={[[T`1`, w(0, 'one')], [T`+ 5`, w(0, 'five')], [T`+ 11`, w(0, 'eleven')], [T`+ 11`, w(0, 'eleven', 1)], [T`= 28`, w(0, 'twenty-eight')]]} lastColor={OK} />
      <EqSplit x={100} y={280} parts={[[T`\text{total} =`, w(1, 'total')], [T`28 + ${XV}`, w(1, 'twenty-eight')]]} />
      <EqSplit x={100} y={375} parts={[[T`\text{mean} = \dfrac{28 + ${XV}}{5}`, w(1, 'mean')]]} />
      <Tiles tiles={[{ t: '1', start: w(2, 'sort') + 6 }, { t: '5', start: w(2, 'sort') + 12 }, { t: '?', kind: 'q', start: w(2, 'sort') }, { t: '11', start: w(2, 'sort') + 18 }, { t: '11', start: w(2, 'sort') + 24 }]}
        cx={960} y={490} glowAt={w(2, 'middle')} />
      <Trio cx={960} y={690} gap={380} tags={['x ≤ 5', '5 ≤ x ≤ 11', 'x ≥ 11']} labels={['5', 'x', '11']} starts={[w(2, 'five'), w(2, 'x'), w(2, 'eleven')]} />
      <Win from={L4}>
        <div style={{ position: 'absolute', left: 1020, top: 170, width: 800, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '20px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          {plan.map(([t, s], i) => <div key={i} style={{ opacity: ease(f, s, 10), color: i === 0 ? GRN : C.ink }}>{t.includes('x') ? <>{t.split('x')[0]}<Vx />{t.split('x')[1]}</> : t}</div>)}
        </div>
      </Win>
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const neg = w(2, 'negative');
  const dots: Dot[] = [{ v: 1, start: 0 }, { v: 5, start: 0, color: AMB }, { v: 11, start: 0, n: 2 }, { v: -3, start: w(1, 'negative'), color: VIO }];
  return (
    <>
      <Trio cx={TRIO_X} y={125} labels={['5', 'x', '11']} starts={[0, 0, 0]} states={[[[0, 'act'], [neg, 'bad']], [], []]} />
      <EqSplit x={100} y={230} parts={[[T`\text{mean} =`, w(0, 'mean')], [T`5`, w(0, 'five', 1)]]} />
      <EqSplit x={100} y={320} parts={[[T`\text{total} = 5`, w(0, 'five', 2)], [T`\times 5 =`, w(0, 'times')], [T`25`, w(0, 'twenty-five')]]} lastColor={OK} />
      <EqSplit x={100} y={430} parts={[[T`28 + ${XV}`, w(1, 'twenty-eight')], [T`= 25`, w(1, 'equals')]]} />
      <EqSplit x={100} y={520} end={neg} parts={[[T`${XV} =`, w(1, 'x', 1)], [T`-3`, w(1, 'negative')]]} />
      <EqSplit x={100} y={520} parts={[[T`${XV} =`, neg], [rc('-3'), neg]]} />
      <Chip x={376} y={615} center start={w(2, 'must')} color={RED} size={48}><Vx color="#fff" /> must be positive</Chip>
      <NL x0={200} x1={1700} y={740} lo={-5} hi={12} dots={dots} />
    </>
  );
};

const XCase: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const dots: Dot[] = [{ v: 1, start: 0 }, { v: 5, start: 0 }, { v: 11, start: 0, n: 2 }, { v: 7, start: w(2, 'seven'), color: VIO }];
  return (
    <>
      <Trio cx={TRIO_X} y={125} labels={['5', 'x', '11']} starts={[0, 0, 0]} states={[[], [[0, 'act'], [w(2, 'works'), 'ok']], []]} />
      <EqSplit x={100} y={230} parts={[[T`\text{total} =`, w(0, 'total')], [T`5 ${XV}`, w(0, 'five')]]} />
      <EqSplit x={100} y={320} parts={[[T`28 + ${XV}`, w(1, 'twenty-eight')], [T`= 5 ${XV}`, w(1, 'five')]]} />
      <EqSplit x={100} y={410} parts={[[T`28 + ${XV} - ${XV} = 5 ${XV} - ${XV}`, w(1, 'take')]]} />
      <EqSplit x={100} y={500} parts={[[T`28 =`, w(1, 'twenty-eight', 1)], [T`4 ${XV}`, w(1, 'four')]]} />
      <EqSplit x={100} y={590} parts={[[T`${XV} =`, w(1, 'x', 4)], [T`7`, w(1, 'seven')]]} lastColor={OK} />
      <Tiles tw={110} cx={1380} y={250} tiles={[{ t: '1', start: w(2, 'one') }, { t: '5', start: w(2, 'five') }, { t: '7', kind: 'x', start: w(2, 'seven') }, { t: '11', start: w(2, 'eleven') }, { t: '11', start: w(2, 'eleven', 1) }]}
        mark={{ idx: 2, at: w(2, 'middle'), text: 'middle ✓' }} />
      <NL x0={300} x1={1600} y={740} lo={0} hi={12} dots={dots} />
    </>
  );
};

const Eleven: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const dots: Dot[] = [{ v: 1, start: 0 }, { v: 5, start: 0 }, { v: 11, start: 0, n: 2 }, { v: 27, start: w(1, 'twenty-seven'), color: VIO }];
  return (
    <>
      <Trio cx={TRIO_X} y={125} labels={['5', 'x', '11']} starts={[0, 0, 0]} states={[[], [], [[0, 'act'], [w(2, 'works'), 'ok']]]} />
      <EqSplit x={100} y={230} parts={[[T`\text{total} = 5`, w(0, 'five')], [T`\times 11 =`, w(0, 'times')], [T`55`, w(0, 'fifty-five')]]} lastColor={OK} />
      <EqSplit x={100} y={330} parts={[[T`28 + ${XV}`, w(1, 'twenty-eight')], [T`= 55`, w(1, 'fifty-five')]]} />
      <EqSplit x={100} y={420} parts={[[T`${XV} =`, w(1, 'x', 1)], [T`27`, w(1, 'twenty-seven')]]} lastColor={OK} />
      <Tiles tw={110} cx={1380} y={250} tiles={[{ t: '1', start: w(2, 'one') }, { t: '5', start: w(2, 'five') }, { t: '11', start: w(2, 'eleven') }, { t: '11', start: w(2, 'eleven', 1) }, { t: '27', kind: 'x', start: w(2, 'twenty-seven') }]}
        mark={{ idx: 2, at: w(2, 'middle'), text: 'middle ✓' }} />
      <EqSplit x={960} y={480} parts={[[T`\dfrac{55}{5} =`, w(2, 'fifty-five')], [T`11`, w(2, 'eleven', 3)]]} lastColor={OK} />
      <NL x0={300} x1={1600} y={740} lo={0} hi={30} dots={dots} />
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const s34 = wf(scene, 1, 'thirty-four');
  return (
    <>
      <Chip x={430} y={225} center start={wf(scene, 0, 'seven')} color={OK} size={70}><Tex tex={T`\textcolor{#ffffff}{x} = 7`} size={70} color="#fff" /></Chip>
      <Label x={660} y={225} start={wf(scene, 0, 'add')} size={90} weight={900}>+</Label>
      <Chip x={920} y={225} center start={wf(scene, 0, 'twenty-seven')} color={OK} size={70}><Tex tex={T`\textcolor{#ffffff}{x} = 27`} size={70} color="#fff" /></Chip>
      <Eq x={1190} y={215} start={s34} tex={T`= 34`} size={110} color={OK} />
      <ChoiceRow x={190} y={470} size={72} start={at(scene, 1)} greenAt={s34} lit={[-1, -1, -1, -1, -1]} />
      <Confetti x={960} y={720} start={s34} seed={7} />
      <Badge x={960} y={720} value="34" start={s34} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the seesaw ----------
const BX0 = 150, BX1 = 1770, BLO = -5, BHI = 30, BY = 520;
const bpx = (v: number) => BX0 + ((v - BLO) / (BHI - BLO)) * (BX1 - BX0);
type Wt = { v: number | ((f: number) => number); stack?: number; start: number; end?: number; color: string; label: string; glowAt?: number; glowTo?: number };
const Bracket: React.FC<{ v0: number; v1: number; y: number; start: number; end?: number; color: string; text: string; dx?: number }> = ({ v0, v1, y, start, end = INF, color, text, dx = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const a = bpx(Math.min(v0, v1)), b = bpx(Math.max(v0, v1));
  const w = (b - a) * p;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: a, top: y - 8, width: w, height: 8, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: a - 3, top: y - 30, width: 8, height: 30, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: a + w - 5, top: y - 30, width: 8, height: 30, borderRadius: 4, background: color, opacity: p > 0.95 ? 1 : 0 }} />
      <div style={{ position: 'absolute', left: (a + b) / 2 - 150 + dx, top: y + 4, width: 300, textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.05, fontSize: 50, fontWeight: 900, color, opacity: ease(f, start + 8, 8) }}>{text}</div>
    </div>
  );
};
const Seesaw: React.FC<{ weights: Wt[]; pivot: (f: number) => number; pivotAt: number; pivotColor?: (f: number) => string; beamAt: number; leftExt?: [number, number]; children?: React.ReactNode }> = ({
  weights, pivot, pivotAt, pivotColor = () => GRN, beamAt, leftExt = [INF, INF], children,
}) => {
  const f = useCurrentFrame();
  const p = pivot(f);
  const pres = (w: Wt) => ease(f, w.start, 14) * (1 - ease(f, w.end ?? INF, 10));
  const val = (w: Wt) => (typeof w.v === 'number' ? w.v : w.v(f));
  const torque = weights.reduce((s, w) => s + pres(w) * (val(w) - p), 0);
  const angle = Math.max(-9, Math.min(9, torque * 0.35)) * ease(f, pivotAt + 2, 10);
  const level = Math.abs(torque) < 1.5;
  const left = kf(f, [[leftExt[0], 0], [leftExt[1], 1]]);
  const lv = -0.4 - 4.6 * left; // left end of the beam, in values
  const beamL = bpx(lv), beamR = bpx(30.6);
  const bp = ease(f, beamAt, 20);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${bpx(p)}px ${BY}px`, transform: `rotate(${angle}deg)`, opacity: bp }}>
        <div style={{ position: 'absolute', left: beamL, top: BY - 7, width: beamR - beamL, height: 14, borderRadius: 7, background: MET }} />
        {Array.from({ length: 36 }, (_, k) => {
          const v = BLO + k;
          if (v < Math.ceil(lv) || v > 30) return null;
          return <div key={k} style={{ position: 'absolute', left: bpx(v) - 2, top: BY + 6, width: 4, height: 16, borderRadius: 2, background: MET }} />;
        })}
        {weights.map((w, i) => {
          if (f < w.start - 1) return null;
          const dropY = (1 - Math.min(1, ease(f, w.start, 16))) * -260;
          const gl = w.glowAt !== undefined && f >= w.glowAt && f < (w.glowTo ?? INF);
          return (
            <div key={i} style={{ position: 'absolute', left: bpx(val(w)) - 40, top: BY - 7 - 80 - (w.stack ?? 0) * 84 + dropY, width: 80, height: 80, borderRadius: '50%', boxSizing: 'border-box', background: w.color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pres(w) > 0 || f < (w.end ?? INF) ? ease(f, w.start, 6) * (1 - ease(f, w.end ?? INF, 10)) : 0, border: gl ? `6px solid ${AMB}` : 'none', boxShadow: gl ? `0 0 22px ${AMB}` : '0 4px 12px rgba(30,40,80,0.25)' }}>
              {w.label === 'x' ? <Vx color="#fff" /> : w.label}
            </div>
          );
        })}
        {children}
      </div>
      {f >= pivotAt && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g transform={`translate(${bpx(p)} ${BY})`} opacity={ease(f, pivotAt, 8)}>
            <path d="M -30 4 L 30 4 L 150 124 L -150 124 Z" fill={pivotColor(f)} />
            <text x={0} y={level ? 90 : 108} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{level ? 'mean' : 'middle?'}</text>
          </g>
        </svg>
      )}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 6), L7 = at(scene, 8);
  const s0 = w(0, 'seesaw'), bal = w(0, 'balances');
  const t3 = w(2, 'eleven'), t5 = w(4, 'itself'), t6 = w(6, 'five');
  const drop = w(3, 'twenty-seven');
  const pivot = (ff: number) => kf(ff, [[s0, 16], [s0 + 35, 3], [s0 + 60, 12], [bal + 6, 7], [t3, 7], [t3 + 26, 11], [t5, 11], [t5 + 40, 7], [t6, 7], [t6 + 26, 5]]);
  const xv1 = (ff: number) => kf(ff, [[drop, 27], [t5, 27], [t5 + 40, 7]]);
  const weights: Wt[] = [
    { v: 1, start: w(0, 'weights'), color: GRN, label: '1' },
    { v: 5, start: w(0, 'weights', 0, 7), color: GRN, label: '5' },
    { v: 11, start: w(0, 'weights', 0, 14), color: GRN, label: '11' },
    { v: 11, stack: 1, start: w(0, 'weights', 0, 21), color: GRN, label: '11', glowAt: w(3, 'nothing'), glowTo: L5 },
    { v: xv1, start: drop, end: t6, color: VIO, label: 'x' },
    { v: -3, start: w(7, 'negative'), color: VIO, label: 'x' },
  ];
  const purple = (ff: number) => (ff >= t5 && ff < t6 ? VIO : GRN);
  const cardAt = w(1, 'below');
  return (
    <>
      <Chip x={960} y={185} center start={cardAt} end={L3} color={VIO} soft size={52}>distance below the middle = distance above</Chip>
      <EqSplit x={960} y={190} center size={64} end={L4} parts={[[T`10 + 6`, w(2, 'six')], [T`= 16`, w(2, 'sixteen')]]} />
      <EqSplit x={960} y={190} center size={64} end={L5} parts={[[T`11 + 16`, w(3, 'eleven', 0)], [T`= 27`, w(3, 'twenty-seven')]]} />
      <Chip x={1500} y={310} center start={w(3, 'same')} end={L5} color={OK} size={56}>Same answer!</Chip>
      <EqSplit x={960} y={180} center size={64} end={L6} parts={[[T`${XV} = \dfrac{28}{4}`, w(5, 'twenty-eight')], [T`= 7`, w(5, 'seven')]]} />
      <Eq x={960} y={190} center start={w(7, 'negative')} end={L7} tex={T`5 - 8 = -3`} size={64} />
      <Chip x={960} y={170} center start={L7} color={VIO} size={52}>When to use it</Chip>
      <Label x={960} y={260} start={w(8, 'distances')} size={50} weight={800}>the distances to the middle are small and quick to add</Label>
      <Seesaw weights={weights} pivot={pivot} pivotAt={s0 - 4} pivotColor={purple} beamAt={w(0, 'picture')} leftExt={[w(7, 'eight') - 14, w(7, 'eight')]}>
        <Bracket v0={1} v1={11} y={BY + 150} start={w(2, 'ten')} end={L4} color={RED} text="10" />
        <Bracket v0={5} v1={11} y={BY + 240} start={w(2, 'six')} end={L4} color={RED} text="6" />
        <Bracket v0={11} v1={27} y={BY + 150} start={w(3, 'sixteen')} end={L5} color={OK} text="16" />
        <Label x={bpx(11) + 70} y={BY - 150} start={w(3, 'nothing')} end={L5} size={56} color={AMB} weight={900}>0</Label>
        <Bracket v0={5} v1={11} y={BY + 150} start={w(6, 'twelve')} end={L7} color={OK} text={"two 11s:\n12 above"} />
        <Bracket v0={1} v1={5} y={BY + 150} start={w(6, 'four')} end={L7} color={RED} text="4 below" dx={-40} />
        <Bracket v0={-3} v1={5} y={BY + 240} start={w(7, 'eight')} end={L7} color={RED} text="8 below" />
        <Chip x={bpx(-3)} y={BY - 190} center start={w(7, 'positive')} end={L7} color={RED} size={48}>not positive</Chip>
      </Seesaw>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; dim?: number; end?: number; head?: string; headAt: number; children?: React.ReactNode }> = ({ x, y, start, dim = 1, end = INF, head, headAt, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim }}>
      <div style={{ position: 'absolute', left: 30, top: 18, fontSize: 64, fontWeight: 900, color: RED, opacity: ease(f, headAt, 8) }}>{head}</div>
      {children}
    </div>
  );
};
const NegTerm: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return <Tex tex={f >= at ? rc('- 3') : T`- 3`} size={60} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4);
  const dimA = f >= L2 ? 0.35 : 1, dimB = f >= L3 ? 0.35 : 1, dimC = f >= L5 ? 0.35 : 1;
  const sortAt = w(1, 'sorting', 1);
  const pos = [0, 1, kf(f, [[sortAt, 2], [sortAt + 24, 3]]), kf(f, [[sortAt, 3], [sortAt + 24, 4]]), kf(f, [[sortAt, 4], [sortAt + 24, 2]])];
  const neg = w(3, 'negative');
  return (
    <>
      <TCard x={60} y={130} start={0} dim={dimA} head="A · 7" headAt={w(0, 'seven')}>
        <Label x={30} y={140} center={false} size={50} color={C.ink} start={w(0, 'just')}>only the middle-<Vx /> case</Label>
      </TCard>
      <TCard x={980} y={130} start={w(0, 'choice', 1)} dim={dimB} head="B · 27" headAt={w(0, 'twenty-seven')}>
        <Label x={30} y={140} center={false} size={50} color={C.ink} start={w(0, 'just')}>only the middle-11 case</Label>
        <Tiles tw={90} cx={270} y={215} start={w(1, 'took')} end={INF}
          tiles={[{ t: '1' }, { t: '5' }, { t: '11' }, { t: '11' }, { t: 'x', kind: 'x' }]} pos={pos} ring={{ idx: 2, from: w(1, 'middle'), to: sortAt }} />
        <Label x={550} y={225} center={false} size={48} color={RED} start={w(1, 'before')} end={sortAt}>not sorted!</Label>
      </TCard>
      <TCard x={60} y={490} start={L3} dim={dimC} head="C · 31" headAt={w(2, 'thirty-one')}>
        <EqSplit x={30} y={125} size={60} parts={[[T`7`, w(2, 'seven')], [T`+ 27`, w(2, 'twenty-seven')], [<NegTerm key="n" at={neg} />, w(2, 'minus')], [T`= 31`, w(2, 'three', 1, 6)]]} />
        <Chip x={30} y={235} start={w(3, 'must')} color={RED} size={48}><Vx color="#fff" /> must be positive</Chip>
      </TCard>
      <TCard x={980} y={490} start={L5} head="E · 41" headAt={w(4, 'forty-one')}>
        <Chip x={30} y={235} start={w(4, 'second')} color={RED} size={48}>counted twice</Chip>
        <EqSplit x={30} y={125} size={60} parts={[[T`7`, w(4, 'seven', 1)], [T`+ 27`, w(4, 'twenty-seven')], [T`+`, w(4, 'seven', 2, -4)], [rc('7'), w(4, 'seven', 2)], [T`= 41`, w(4, 'seven', 2, 12)]]} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const dots: Dot[] = [{ v: 1, start: w(0, 'one') }, { v: 7, start: w(0, 'seven') }, { v: 12, start: w(0, 'twelve'), n: 2 }];
  return (
    <>
      <NL x0={300} x1={1560} y={215} lo={0} hi={13} r={24} dots={dots} />
      <XTile cx={1720} y={110} size={120} start={w(0, 'x')} />
      <VCard y={345} w={1800} sz={56} start={10} nums={[w(0, 'one'), w(0, 'seven'), w(0, 'twelve'), w(0, 'twelve', 1)]} xAt={w(0, 'x')} second={at(scene, 1)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={50} y={180} second={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 5);
  const t39 = w(5, 'thirty-nine');
  const cx = [380, 960, 1540];
  return (
    <>
      <EqSplit x={80} y={150} size={58} parts={[[T`1`, w(0, 'one')], [T`+ 7`, w(0, 'seven')], [T`+ 12`, w(0, 'twelve')], [T`+ 12`, w(0, 'twelve', 1)], [T`= 32`, w(0, 'thirty-two')]]} lastColor={OK} />
      <Tiles tw={96} cx={1450} y={125} start={w(0, 'first')} tiles={[{ t: '1' }, { t: '7' }, { t: '?', kind: 'q' }, { t: '12' }, { t: '12' }]} glowAt={w(0, 'thirty-two')} />
      <Trio cx={960} y={285} gap={580} labels={['7', 'x', '12']} starts={[w(0, 'thirty-two', 0, 8), w(0, 'thirty-two', 0, 8), w(0, 'thirty-two', 0, 8)]}
        states={[[[L2, 'act'], [w(1, 'counts'), 'ok']], [[L3, 'act'], [w(2, 'between'), 'ok']], [[L4, 'act'], [w(3, 'works'), 'ok']]]} />
      {/* middle seven */}
      <EqSplit x={cx[0] - 230} y={385} size={58} parts={[[T`\text{total} =`, w(1, 'total')], [T`35`, w(1, 'thirty-five')]]} />
      <EqSplit x={cx[0] - 230} y={470} size={58} parts={[[T`${XV} =`, w(1, 'three')], [T`3`, w(1, 'three')]]} lastColor={OK} />
      <Label x={cx[0]} y={560} start={w(1, 'positive')} size={48} color={OK}>positive, below 7 ✓</Label>
      {/* middle x */}
      <EqSplit x={cx[1] - 270} y={380} size={58} parts={[[T`${XV} =`, w(2, 'mean')], [T`\dfrac{32}{4}`, w(2, 'thirty-two')], [T`= 8`, w(2, 'eight')]]} lastColor={OK} />
      <Label x={cx[1]} y={560} start={w(2, 'between')} size={48} color={OK}>between 7 and 12 ✓</Label>
      {/* middle twelve */}
      <EqSplit x={cx[2] - 230} y={385} size={58} parts={[[T`\text{total} =`, w(3, 'total')], [T`60`, w(3, 'sixty')]]} />
      <EqSplit x={cx[2] - 230} y={470} size={58} parts={[[T`${XV} =`, w(3, 'x')], [T`28`, w(3, 'twenty-eight')]]} lastColor={OK} />
      <Label x={cx[2]} y={560} start={w(3, 'above')} size={48} color={OK}>above 12 ✓</Label>
      <Chip x={960} y={625} center start={w(4, 'all')} color={OK} size={64}>All 3 cases work!</Chip>
      <EqSplit x={960} y={725} center size={72} parts={[[T`3`, w(4, 'three', 1)], [T`+ 8`, w(4, 'eight')], [T`+ 28`, w(4, 'twenty-eight')], [T`= 39`, t39]]} lastColor={OK} />
      <Confetti x={1650} y={760} start={t39} seed={11} />
      <Badge x={1650} y={760} value="39" start={t39} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={220} start={wf(scene, 0, 'one')} end={L2} size={72} weight={900}>One unknown in a list</Label>
      <Label x={960} y={330} start={wf(scene, 0, 'middle')} end={L2} size={60} weight={800} color={C.muted}>→ the middle can only be a few numbers</Label>
      <Chip x={960} y={480} center start={wf(scene, 0, 'try')} end={L2} color={GRN} size={64}>Try each one</Chip>
      <Chip x={960} y={200} center start={wf(scene, 1, 'solve')} end={L3 + 400} color={GRN} soft size={60}>Solve for <Vx /></Chip>
      <Chip x={960} y={340} center start={wf(scene, 1, 'check')} end={L3 + 400} color={VIO} soft size={60}>check <Vx /> lands in the middle</Chip>
      <Chip x={960} y={480} center start={wf(scene, 1, 'keep')} end={L3 + 400} color={OK} size={60}>keep every value that fits</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy balancing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-five': Five,
  'sol1-x': XCase,
  'sol1-eleven': Eleven,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the number line with a floating "x?" tile. No answer, no choices.
export const Thumb: React.FC = () => {
  const px = (v: number) => 30 + (v / 12) * 600;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Average', <span key="m" style={{ color: VIO }}>= Middle?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <div style={{ position: 'absolute', left: 340 - 95, top: 70, width: 190, height: 150, borderRadius: 30, background: VT, border: `8px dashed ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900 }}>
          <span style={{ fontStyle: 'italic' }}>x</span>?
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={560}>
          <path d="M 60 270 Q 330 200 600 270" fill="none" stroke={VIO} strokeWidth={9} strokeDasharray="22 16" strokeLinecap="round" />
          <path d="M 600 270 l -34 -4 m 34 4 l -12 -32" stroke={VIO} strokeWidth={9} strokeLinecap="round" fill="none" />
        </svg>
        <div style={{ position: 'absolute', left: 30, top: 396, width: 600, height: 10, borderRadius: 5, background: MET }} />
        {[1, 5, 11, 11].map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: px(v) - 34, top: 401 - 34 - (i === 3 ? 76 : 0), width: 68, height: 68, borderRadius: '50%', background: GRN, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />
        ))}
        {[1, 5, 11].map((v) => (
          <div key={v} style={{ position: 'absolute', left: px(v) - 50, top: 450, width: 100, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GRN }}>{v}</div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void Strike;
void Card;
void sq;
void gc;
void W;
