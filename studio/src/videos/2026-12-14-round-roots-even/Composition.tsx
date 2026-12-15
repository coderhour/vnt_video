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

export const SLUG = '2026-12-14-round-roots-even';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (words.json = whisper-aligned word frames). `skip` = which word of the phrase, `nth` = which occurrence. */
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
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tok(after);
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

// ---------- small building blocks ----------
type Part = [string | React.ReactNode, number, number?, boolean?];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. A part may end (3rd) and pulse (4th). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; center?: boolean }> = ({
  x, y, parts, size = 56, color = C.ink, lastColor, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, e, pulse], i) => {
        if (f < s || (e !== undefined && f >= e)) return null;
        const sc = pulse ? 1 + 0.1 * Math.sin(f / 4) : 1;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px) scale(${sc})`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
          </span>
        );
      })}
    </div>
  );
};

/** Two pieces in fixed slots (left at x, right at x + dx), each with its own start (a count said before its label). */
const Pair: React.FC<{ x: number; y: number; dx: number; left: string; right: string; ls: number; rs: number; end?: number; size?: number; rc?: string }> = ({ x, y, dx, left, right, ls, rs, end = INF, size = 56, rc }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = 1 - ease(f, end - 7, 7);
  const piece = (tex: string, s: number, px: number, color?: string) => (f < s ? null : (
    <div style={{ position: 'absolute', left: px, top: y, whiteSpace: 'nowrap', opacity: ease(f, s, 8) * o, transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color ?? C.ink} />
    </div>
  ));
  return <>{piece(left, ls, x)}{piece(right, rs, x + dx, rc)}</>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Seg: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

// ---------- tex pieces ----------
const sqL = (k: number) => T`\left(${k}\dfrac{1}{2}\right)^2 =`;
const sqR = (a: number) => T`${a}\dfrac{1}{4}`;
const half = (k: number) => T`${k}\dfrac{1}{2}`;

// ---------- the hundred chart ----------
type Rng = { lo: number; hi: number; c: 'g' | 'v' | 'n'; s: number; st?: number };
const FILL = { g: '#b9ecd8', v: '#d6cfff', n: NEU } as const;
const EDGE = { g: GRN, v: VIO, n: '#cfd4e2' } as const;
type Out = { n: number; s: number; e?: number };
type Cut = { n: number; s: number; e?: number };
type Ghost = { lo: number; hi: number; s: number; e?: number };
/** Group k (rounds to k) = cells k*k-k+1 .. k*k+k; even groups green, odd violet. */
const grp = (k: number, s: number, st = 0, max = 100): Rng => ({ lo: k * k - k + 1, hi: Math.min(k * k + k, max), c: k % 2 ? 'v' : 'g', s, st });
const ALL = (max = 100, s = 0): Rng[] => Array.from({ length: 10 }, (_, i) => i + 1).filter((k) => k * k - k + 1 <= max).map((k) => grp(k, s, 0, max));

const Chart: React.FC<{
  ox: number; oy: number; cell?: number; gap?: number; max?: number; nums?: boolean; numCells?: number[]; r0?: number;
  rngs?: Rng[]; outs?: Out[]; cuts?: Cut[]; ghosts?: Ghost[];
}> = ({ ox, oy, cell = 58, gap = 5, max = 100, nums = true, numCells = [], r0 = 0, rngs = [], outs = [], cuts = [], ghosts = [] }) => {
  const f = useCurrentFrame();
  const pitch = cell + gap;
  const pos = (n: number) => ({ x: ox + ((n - 1) % 10) * pitch, y: oy + (Math.floor((n - 1) / 10) - r0) * pitch });
  const fs = Math.max(22, Math.round(cell * 0.46));
  const cells = Array.from({ length: max - r0 * 10 }, (_, i) => i + 1 + r0 * 10);
  return (
    <>
      {cells.map((n) => {
        const p = pos(n);
        let act: { r: Rng; t: number } | null = null;
        for (const r of rngs) {
          if (n >= r.lo && n <= r.hi) {
            const t = r.s + (n - r.lo) * (r.st ?? 0);
            if (f >= t) act = { r, t };
          }
        }
        const o = act ? ease(f, act.t, 8) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: p.x, top: p.y, width: cell, height: cell, boxSizing: 'border-box', borderRadius: Math.round(cell * 0.2), background: NEU, border: '3px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: MET }}>
            {act && <div style={{ position: 'absolute', inset: -3, borderRadius: Math.round(cell * 0.2), background: FILL[act.r.c], border: `3px solid ${EDGE[act.r.c]}`, opacity: o }} />}
            {(nums || numCells.includes(n)) && <span style={{ position: 'relative', color: act && o > 0.5 ? '#2a3340' : MET }}>{n}</span>}
          </div>
        );
      })}
      {ghosts.map((g, gi) => (f < g.s || (g.e !== undefined && f >= g.e) ? null : (
        <div key={gi} style={{ opacity: ease(f, g.s, 10) * (g.e !== undefined ? 1 - ease(f, g.e - 7, 7) : 1) }}>
          {Array.from({ length: g.hi - g.lo + 1 }, (_, i) => g.lo + i).map((n) => {
            const p = pos(n);
            return (
              <div key={n} style={{ position: 'absolute', left: p.x, top: p.y, width: cell, height: cell, boxSizing: 'border-box', borderRadius: Math.round(cell * 0.2), border: `4px dashed ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: RED }}>
                {nums ? n : ''}
              </div>
            );
          })}
        </div>
      )))}
      {cuts.map((c, ci) => {
        if (f < c.s || (c.e !== undefined && f >= c.e)) return null;
        const p = pos(c.n);
        const wrap = c.n % 10 === 0;
        const o = ease(f, c.s, 8) * (c.e !== undefined ? 1 - ease(f, c.e - 7, 7) : 1);
        return wrap ? (
          <div key={ci} style={{ position: 'absolute', left: ox - 4, top: p.y + cell + gap / 2 - 3, width: 10 * pitch - gap + 8, height: 0, borderTop: `6px dashed ${C.ink}`, opacity: o }} />
        ) : (
          <div key={ci} style={{ position: 'absolute', left: p.x + cell + gap / 2 - 3, top: p.y - 6, width: 0, height: cell + 12, borderLeft: `6px dashed ${C.ink}`, opacity: o }} />
        );
      })}
      {outs.map((c, ci) => {
        if (f < c.s || (c.e !== undefined && f >= c.e)) return null;
        const p = pos(c.n);
        const pu = 1 + 0.06 * Math.sin((f - c.s) / 4);
        return <div key={ci} style={{ position: 'absolute', left: p.x - 6, top: p.y - 6, width: cell + 12, height: cell + 12, boxSizing: 'border-box', borderRadius: Math.round(cell * 0.28), border: `7px solid ${AMB}`, boxShadow: '0 0 18px rgba(245,159,10,0.55)', transform: `scale(${pu})`, opacity: ease(f, c.s, 8) * (c.e !== undefined ? 1 - ease(f, c.e - 7, 7) : 1) }} />;
      })}
    </>
  );
};

const Cross: React.FC<{ cx: number; cy: number; size: number; start: number; end?: number }> = ({ cx, cy, size, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, transform: `scale(${p})` }} width={size} height={size} viewBox="0 0 100 100">
      <line x1={12} y1={12} x2={88} y2={88} stroke={RED} strokeWidth={14} strokeLinecap="round" />
      <line x1={88} y1={12} x2={12} y2={88} stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};

// ---------- the number line with halfway ticks ----------
const NLine: React.FC<{ x1: number; step: number; y: number; lo?: number; hi?: number; start: number; end?: number; halves?: Record<number, number>; glow?: Record<number, number> }> = ({
  x1, step, y, lo = 1, hi = 5, start, end = INF, halves = {}, glow = {},
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x1 + (v - lo) * step;
  const p = ease(f, start, 20);
  const wholes = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: px(lo) - 40, top: y - 4, width: (px(hi) - px(lo) + 80) * p, height: 8, borderRadius: 4, background: MET }} />
      {wholes.map((v) => (
        <div key={v} style={{ opacity: ease(f, start + 6, 10) }}>
          <div style={{ position: 'absolute', left: px(v) - 3, top: y - 18, width: 6, height: 36, borderRadius: 3, background: MET }} />
          <div style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{v}</div>
        </div>
      ))}
      {Object.entries(halves).map(([k, s]) => {
        const v = Number(k) + 0.5;
        const g = glow[Number(k)];
        const gp = g === undefined || f < g ? 0 : Math.sin(Math.PI * Math.min(1, (f - g) / 40));
        return f < s ? null : (
          <div key={k}>
            {g !== undefined && f >= g && <div style={{ position: 'absolute', left: px(v) - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', background: 'rgba(123,97,255,0.25)', transform: `scale(${0.8 + 0.5 * gp})`, opacity: 0.4 + 0.6 * gp }} />}
            <div style={{ position: 'absolute', left: px(v) - 3, top: y - 22, width: 0, height: 44, borderLeft: `6px dashed ${VIO}`, opacity: ease(f, s, 8) }} />
            <div style={{ position: 'absolute', left: px(v) - 70, top: y - 180, width: 140, textAlign: 'center', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>
              <Tex tex={half(Number(k))} size={56} color={VIO} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; start: number; end?: number; color?: string }> = ({ x, y, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 19, top: y - 19, width: 38, height: 38, borderRadius: '50%', background: color, border: '5px solid #fff', boxSizing: 'border-box', transform: `scale(${pop(f, start)})`, boxShadow: '0 4px 12px rgba(30,40,80,0.3)', opacity: 1 - ease(f, end - 7, 7) }} />;
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; odd?: boolean }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, odd = false }) => {
  const f = useCurrentFrame();
  const rt = <>{mk(m3, 'rounded to the nearest whole number')}</>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {odd ? (
        <>
          From 1 to 50: for how many <Tex tex="n" size={sz} /> does {mk(m2, <Tex tex={T`\sqrt{n}`} size={sz} />)}, {rt}, give an {mk(m4, 'ODD')} number?
        </>
      ) : (
        <>
          For how many whole numbers <Tex tex="n" size={sz} /> {mk(m1, 'from 1 to 100')} does {mk(m2, <Tex tex={T`\sqrt{n}`} size={sz} />)}, {rt}, give an {mk(m4, 'even')} number?
        </>
      )}
    </div>
  );
};
const CHOICES = ['40', '45', '50', '55', '60'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** "√n → round → even?" chip (intro) / ODD variant. */
const BigChip: React.FC<{ x: number; y: number; start: number; pulse: number; word: string }> = ({ x, y, start, pulse, word }) => {
  const f = useCurrentFrame();
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '8px 44px', fontSize: 78, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      <Tex tex={T`\sqrt{n}`} size={82} />
      <span style={{ color: C.muted }}>→</span>
      <span>round</span>
      <span style={{ color: C.muted }}>→</span>
      <span style={{ color: VIO, display: 'inline-block', transform: `scale(${1 + 0.18 * pl})` }}>{word}</span>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chart ox={110} oy={125} />
      <div style={{ position: 'absolute', left: 840, top: 205, whiteSpace: 'nowrap', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 52, fontWeight: 900, ...fadeUp(f, 4, 10) }}>Rowan's challenge</div>
      <BigChip x={790} y={400} start={0} pulse={wf(scene, 0, 'even', 0, -4)} word="even?" />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'forty'), wf(scene, 3, 'forty-five'), wf(scene, 3, 'fifty'), wf(scene, 3, 'fifty-five'), wf(scene, 3, 'sixty')];
  return (
    <>
      <Chart ox={60} oy={140} cell={52} gap={5} />
      <QCard x={720} y={140} w={1160} sz={52} m1={wf(scene, 1, 'from one')} m2={wf(scene, 1, 'square root')} m3={wf(scene, 2, 'round it')} m4={wf(scene, 2, 'even number')} />
      <ChoiceRow x={720} y={450} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const NY = 520, X1 = 700, ST = 270;
  const px = (v: number) => X1 + (v - 1) * ST;
  const d10 = wf(scene, 0, 'ten');
  const d20 = wf(scene, 1, 'twenty');
  return (
    <>
      <QCard y={110} w={1800} sz={48} />
      <ChoiceRow x={60} y={300} size={48} />
      <Chart ox={60} oy={410} cell={38} gap={4} nums={false} numCells={[10, 20]} outs={[{ n: 10, s: d10, e: L2 }, { n: 20, s: d20 }]} />
      <NLine x1={X1} step={ST} y={NY} start={0} />
      {/* L1: sqrt(10) just right of 3 */}
      <Dot x={px(3.16)} y={NY} start={wf(scene, 0, 'a bit more')} end={L2} />
      <Label x={px(3.16)} y={NY + 82} center start={wf(scene, 0, 'a bit more')} end={L2}> <Tex tex={T`\sqrt{10}`} size={56} /></Label>
      <EqSplit x={640} y={722} end={L2} parts={[[T`\sqrt{10} \to`, wf(scene, 0, 'it rounds')], [T`3`, wf(scene, 0, 'to three', 1)]]} />
      <Label x={1130} y={730} start={wf(scene, 0, 'odd')} end={L2} color={VIO} size={52} weight={900}>odd</Label>
      {/* L2: sqrt(20) between 4 and 5, with a "?" */}
      <Dot x={px(4.47)} y={NY} start={wf(scene, 1, 'sits')} />
      <Label x={px(4.47)} y={NY + 82} center start={wf(scene, 1, 'sits')}> <Tex tex={T`\sqrt{20}`} size={56} /></Label>
      <Label x={px(4.47)} y={NY - 120} center start={wf(scene, 1, 'which way')} size={80} weight={900} color={VIO}>?</Label>
      <EqSplit x={640} y={722} parts={[[T`\sqrt{20} \to`, wf(scene, 1, 'between')], [T`4 \text{ or } 5\ ?`, wf(scene, 1, 'five')]]} />
    </>
  );
};

const PauseWithScene = (extra: React.ReactNode): SceneComponent => ({ scene }) => (
  <>
    {extra}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause1 = PauseWithScene(
  <>
    <QCard w={1240} sz={48} y={120} />
    <ChoiceRow x={60} y={385} size={48} />
    <Chart ox={60} oy={470} cell={32} gap={4} nums={false} />
  </>,
);

// ---------- solution 1: halfway points ----------
const RX = 790;
const RB = 1330;
const Halfway: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 6);
  const L4 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const g2 = sq(scene, 2, 'three four five six', 'so');
  const rngs: Rng[] = [
    ...g2.map((s, i): Rng => ({ lo: 3 + i, hi: 3 + i, c: 'g', s })),
    { lo: 7, hi: 12, c: 'v', s: w(4, 'seven'), st: 3 },
    { lo: 13, hi: 20, c: 'g', s: w(5, 'thirteen'), st: 3 },
  ];
  const cuts: Cut[] = [{ n: 6, s: w(1, 'six') }, { n: 2, s: w(2, 'two', 0, 0, 0) + 3 }, { n: 12, s: w(4, 'twelve') }, { n: 20, s: w(5, 'twenty') }];
  // one group pill at a time under the chart: "3-6 -> 2" then its count
  const p2 = w(2, 'round to two', 2), p3 = w(4, 'round to three', 2), p4 = w(5, 'round to four', 2);
  const pill = (color: string, text: string, s: number, cnt: string, cs: number, e: number) => (
    <>
      <Chip x={70} y={755} start={s} end={e} color={color} size={48}>{text}</Chip>
      <Label x={70 + 330} y={767} start={cs} end={e} color={color} size={48} weight={900}>{cnt}</Label>
    </>
  );
  return (
    <>
      <Chart ox={70} oy={115} rngs={rngs} cuts={cuts} />
      <NLine x1={900} step={230} y={285} start={0} halves={{ 2: w(0, 'two'), 1: w(2, 'one'), 3: w(4, 'three'), 4: w(5, 'four') }} glow={{ 2: w(0, 'two'), 1: w(2, 'one'), 3: w(4, 'three'), 4: w(5, 'four') }} />
      <EqSplit x={RX} y={385} end={L6} parts={[[sqL(2), w(1, 'two')], [sqR(6), w(1, 'six')]]} />
      <EqSplit x={RX} y={565} end={L6} parts={[[sqL(1), w(2, 'one')], [sqR(2), w(2, 'two', 0, 0, 0)]]} />
      <EqSplit x={RB} y={385} end={L6} parts={[[sqL(3), w(4, 'three')], [sqR(12), w(4, 'twelve')]]} />
      <EqSplit x={RB} y={565} end={L6} parts={[[sqL(4), w(5, 'four')], [sqR(20), w(5, 'twenty')]]} />
      {pill(GRN, '3–6 → 2', p2, '4 numbers', w(3, 'four'), p3)}
      <Chip x={RX} y={750} start={w(3, 'first')} end={L4} color={GRN} soft size={48}>first even group</Chip>
      {pill(VIO, '7–12 → 3', p3, '6 numbers', w(4, 'six', 0, 0, 0), p4)}
      {pill(GRN, '13–20 → 4', p4, '8 numbers', w(5, 'eight'), L6)}
      {/* L7: the pattern table */}
      <Label x={RX} y={400} start={w(6, 'each')} color={C.muted} size={48}>rounds to → how many</Label>
      {[2, 3, 4].map((k, i) => {
        const cnt = sq(scene, 6, 'four six eight', 'rounds to')[i];
        const lab = sq(scene, 6, 'two three four', 'four')[i];
        return <Pair key={k} x={RX} y={485 + 105 * i} dx={330} left={T`${k} \xrightarrow{\;\times 2\;}`} right={`${2 * k}`} ls={lab} rs={cnt} />;
      })}
    </>
  );
};

// ---------- solution 1: add up ----------
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const counts = sq(scene, 0, 'four eight twelve sixteen', 'hold');
  const labs = sq(scene, 0, 'two four six eight', 'for');
  const sumT = sq(scene, 4, 'four eight twelve sixteen ten', 'up');
  const rngs: Rng[] = [
    grp(2, 0), grp(3, 0), grp(4, 0),
    grp(1, 6, 1), grp(5, 8, 1), grp(6, 16, 1), grp(7, 28, 1), grp(8, 44, 1),
    grp(9, w(1, 'eight') + 30, 1),
    grp(10, L4 + 2, 2),
  ];
  const cuts: Cut[] = [{ n: 72, s: w(1, 'seventy-two') }, { n: 90, s: w(2, 'ninety') }];
  return (
    <>
      <Chart ox={70} oy={125} rngs={rngs} cuts={cuts} outs={[{ n: 91, s: w(2, 'ninety-one'), e: L4 }, ...[91, 92, 93, 94, 95, 96, 97, 98, 99, 100].map((n) => ({ n, s: w(3, 'only') + 8, e: w(3, 'only') + 50 }))]}
        ghosts={[{ lo: 101, hi: 110, s: L4 + 6 }]} />
      {/* even groups */}
      {[0, 1, 2, 3].map((i) => (
        <Pair key={i} x={800} y={150 + 85 * i} dx={210} left={`${2 * (i + 1)} \\to`} right={`${4 * (i + 1)}`} ls={labs[i]} rs={counts[i]} />
      ))}
      <EqSplit x={800} y={500} end={L4} parts={[[sqL(8) + ' ', w(1, 'eight')], [sqR(72), w(1, 'seventy-two')]]} />
      <EqSplit x={1330} y={500} end={L4} parts={[[sqL(9), w(2, 'nine')], [sqR(90), w(2, 'ninety')]]} />
      <Chip x={1330} y={700} start={w(2, 'ninety-one')} end={L4} color={GRN} size={52}>starts at 91</Chip>
      {/* ten's group: 20 numbers, list stops at 100 */}
      <div style={{ position: 'absolute', left: 70 + 625 + 14, top: 125 + 9 * 63 - 2, width: 0, height: 2 * 63 + 2, borderRight: `8px solid ${GRN}`, borderRadius: 4, opacity: ease(f, w(3, 'twenty'), 8) * (f < L5 ? 1 : 0) }} />
      <Chip x={770} y={705} start={w(3, 'twenty')} end={L5} color={GRN} size={48}>20 numbers</Chip>
      <Chip x={770} y={595} start={w(3, 'stops')} end={L5} color={RED} soft size={48}>list stops at 100</Chip>
      <Cross cx={70 + 312} cy={125 + 10 * 63 + 29} size={90} start={w(3, 'stops')} end={w(3, 'only')} />
      {/* the sum */}
      <EqSplit x={800} y={510} size={64} parts={[
        [T`4`, sumT[0]], [T`{}+ 8`, sumT[1]], [T`{}+ 12`, sumT[2]], [T`{}+ 16`, sumT[3]], [T`{}+ 10`, sumT[4]],
        [T`= \,?`, L6 + 8, L7, true], [T`= 50`, L7],
      ]} lastColor={OK} />
      <ChoiceRow x={800} y={690} size={52} start={L7} greenAt={L7 + 4} />
      <Confetti x={1400} y={400} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: multiply neighbors ----------
const Neighbors: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const nb = (a: number, b: number) => T`${a * b} = \textcolor{#7b61ff}{${a}} \times \textcolor{#7b61ff}{${b}}`;
  return (
    <>
      <Chip x={960} y={140} center start={w(0, 'faster')} color={GRN} soft size={56}>Where does each group end?</Chip>
      <EqSplit x={120} y={275} parts={[[sqL(2), w(1, 'two')], [sqR(6), w(1, 'six')]]} />
      <EqSplit x={120} y={490} parts={[[nb(2, 3), w(1, 'six', 0, 0, 1)]]} />
      <EqSplit x={1010} y={275} parts={[[sqL(3), w(2, 'three')], [sqR(12), w(2, 'twelve')]]} />
      <EqSplit x={1010} y={490} parts={[[nb(3, 4), w(2, 'twelve', 0, 0, 1)]]} />
      <div style={{ position: 'absolute', left: 120, top: 590, width: 1680, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '12px 36px', display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 800, opacity: ease(useCurrentFrame(), w(3, 'halfway'), 10) }}>
        <span>halfway square = number × next one +</span>
        <Tex tex={T`\dfrac{1}{4}`} size={60} color={GRN} />
        <span style={{ color: C.muted }}>that is</span>
        <Tex tex={T`k(k+1) + \dfrac{1}{4}`} size={56} />
      </div>
      <Chip x={1650} y={140} center start={w(4, 'quarter')} color={VIO} size={48}>¼ left over: no ties</Chip>
    </>
  );
};

// ---------- solution 2: gaps ----------
const GX = (v: number) => 120 + v * 16.8;
const Gaps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const ends = [2, 6, 12, 20, 30, 42, 56, 72, 90];
  const tm = sq(scene, 0, 'two six twelve twenty thirty forty-two fifty-six seventy-two ninety', 'at');
  const hundredAt = w(3, 'one hundred');
  const spans: [number, number, number][] = [[0, 2, 0], [2, 6, 1], [6, 12, 2], [12, 20, 3], [20, 30, 4], [30, 42, 5], [42, 56, 6], [56, 72, 7], [72, 90, 8], [90, 100, 9]];
  const lightAt = w(5, 'odd');
  return (
    <>
      {/* strip */}
      <div style={{ position: 'absolute', left: GX(0), top: 296, width: (GX(100) - GX(0)) * ease(f, 0, 20), height: 8, borderRadius: 4, background: MET }} />
      {spans.map(([a, b, k]) => {
        const even = k % 2 === 1;
        const s = k === 0 ? tm[0] : k === 9 ? hundredAt : tm[k];
        if (f < s) return null;
        const lit = !even ? Math.min(1, ease(f, lightAt, 14)) : 1;
        return <div key={k} style={{ position: 'absolute', left: GX(a) + 2, top: 244, width: (GX(b) - GX(a)) * ease(f, s, 12) - 4, height: 34, borderRadius: 10, background: even ? GRN : VIO, opacity: even ? 0.9 : 0.25 + 0.65 * lit }} />;
      })}
      {ends.map((v, i) => (
        f < tm[i] ? null : (
          <div key={v} style={{ opacity: ease(f, tm[i], 8) }}>
            <div style={{ position: 'absolute', left: GX(v) - 3, top: 282, width: 6, height: 36, borderRadius: 3, background: C.ink }} />
            <div style={{ position: 'absolute', left: GX(v) - 50, top: 326, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, tm[i])})` }}>{v}</div>
          </div>
        )
      ))}
      <div style={{ opacity: ease(f, hundredAt, 8) }}>
        <div style={{ position: 'absolute', left: GX(100) - 3, top: 282, width: 6, height: 36, borderRadius: 3, background: C.ink }} />
        <div style={{ position: 'absolute', left: GX(100) - 50, top: 326, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 900 }}>100</div>
      </div>
      {/* the gaps */}
      <Seg from={0} to={L5}>
        <EqSplit x={110} y={420} parts={[[T`\text{for } 2\colon`, w(1, 'for two')], [T`6 - 2`, w(1, 'six')], [T`= 4`, w(1, 'is four', 1)]]} />
        <EqSplit x={720} y={420} parts={[[T`\text{for } 4\colon`, w(1, 'for four', 1)], [T`20 - 12`, w(1, 'twenty')], [T`= 8`, w(1, 'is eight', 1)]]} />
        <EqSplit x={110} y={530} parts={[[T`\text{for } 6\colon`, w(2, 'for six')], [T`42 - 30`, w(2, 'forty-two')], [T`= 12`, w(2, 'is twelve', 1)]]} />
        <EqSplit x={720} y={530} parts={[[T`\text{for } 8\colon`, w(2, 'for eight')], [T`72 - 56`, w(2, 'seventy-two')], [T`= 16`, w(2, 'is sixteen', 1)]]} />
        <EqSplit x={110} y={640} parts={[[T`\text{for } 10\colon`, w(3, 'ten')], [T`100 - 90`, w(3, 'one hundred')], [T`= 10`, w(3, 'is ten', 1)]]} />
        <EqSplit x={800} y={640} parts={[[T`\text{total}`, w(3, 'same')], [T`50`, w(3, 'fifty')]]} lastColor={OK} size={64} />
      </Seg>
      <Seg from={L5} to={L6}>
        <div style={{ position: 'absolute', left: 560, top: 450, width: 800, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '14px 30px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap',  }}>
          <div style={{ color: GRN, fontWeight: 900 }}>When to pick it</div>
          <div>long lists →</div>
          <div>multiply neighbors</div>
        </div>
      </Seg>
      {/* odd groups */}
      {[2, 6, 10, 14, 18].map((n, i) => {
        const sp = [[0, 2], [6, 12], [20, 30], [42, 56], [72, 90]][i];
        const sIdx = sq(scene, 5, 'two six ten fourteen eighteen', 'hold');
        return <Label key={n} x={(GX(sp[0]) + GX(sp[1])) / 2} y={176} center start={sIdx[i]} size={52} weight={900} color={VIO}>{n}</Label>;
      })}
      <EqSplit x={420} y={450} size={60} parts={[[T`2 + 6 + 10 + 14 + 18 =`, w(5, 'fourteen')], [T`50`, w(5, 'fifty')]]} lastColor={OK} />
      <EqSplit x={620} y={580} size={60} parts={[[T`50 + 50 =`, w(5, 'so')], [T`100`, w(5, 'one hundred')]]} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  void f;
  const L2 = at(scene, 2), L4 = at(scene, 4), L6 = at(scene, 6);
  const dim = w(0, 'leave');
  const back = w(1, 'even');
  const rngs: Rng[] = [
    ...ALL(100, 0),
    { lo: 91, hi: 100, c: 'n', s: dim },
    { lo: 91, hi: 100, c: 'g', s: back, st: 1 },
  ];
  const CX = 650, CW = 1230;
  const title = (t: string, s: number, e: number) => <Label x={CX + 40} y={140} start={s} end={e} size={84} weight={900} color={RED}>{t}</Label>;
  const NY = 665, X1 = 800, ST = 700;
  const px = (v: number) => X1 + (v - 2) * ST;
  return (
    <>
      <Chart ox={60} oy={140} cell={36} gap={4} nums={false} rngs={rngs} ghosts={[{ lo: 101, hi: 110, s: w(2, 'twenty'), e: L4 }]} />
      <div style={{ position: 'absolute', left: 60 + 396 + 12, top: 140 + 9 * 40 - 2, width: 0, height: 80, borderRight: `8px solid ${GRN}`, borderRadius: 4, opacity: ease(f, w(2, 'twenty'), 8) * (f < L4 ? 1 : 0) }} />
      <Chip x={60} y={610} start={w(2, 'twenty')} end={L4} color={GRN} size={48}>20 numbers</Chip>
      <Chip x={60} y={700} start={w(3, 'past')} end={L4} color={RED} soft size={48}>half past 100</Chip>
      {/* card A */}
      <Card x={CX} y={130} w={CW} h={340} start={0} end={L2} />
      {title('A · 40', 0, L2)}
      <Label x={CX + 40} y={250} start={w(0, 'leave')} end={L2} color={C.muted} size={48}>skips the group that rounds to 10</Label>
      <EqSplit x={CX + 40} y={340} end={L2} parts={[[T`91 \text{ to } 100`, w(1, 'ninety-one')]]} />
      <Label x={CX + 560} y={345} start={back} end={L2} color={GRN} size={56} weight={900}>10 is even!</Label>
      <Strike x={CX + 30} y={196} w={340} start={w(1, 'all')} end={L2} />
      {/* card E */}
      <Card x={CX} y={130} w={CW} h={340} start={L2} end={L4} />
      {title('E · 60', L2, L4)}
      <Label x={CX + 40} y={250} start={w(2, 'counting')} end={L4} color={C.muted} size={48}>counts all 20 numbers in 10's group</Label>
      <Label x={CX + 40} y={340} start={w(3, 'half')} end={L4} color={RED} size={56} weight={900}>so they are not in our list</Label>
      <Strike x={CX + 30} y={196} w={340} start={w(3, 'not')} end={L4} />
      {/* card B */}
      <Card x={CX} y={130} w={CW} h={340} start={L4} end={L6} />
      {title('B · 45', L4, L6)}
      <Label x={CX + 40} y={250} start={w(4, 'down')} end={L6} color={C.muted} size={56} weight={900}>round DOWN</Label>
      <Strike x={CX + 30} y={196} w={340} start={w(5, 'rounding')} end={L6} />
      <NLine x1={X1} step={ST} y={NY} lo={2} hi={3} start={w(5, 'root')} end={L6} />
      <Label x={px(2.83)} y={NY - 120} center start={w(5, 'eight')} end={L6}> <Tex tex={T`\sqrt{8}`} size={56} /></Label>
      <Dot x={px(2.83)} y={NY} start={w(5, 'eight')} end={L6} />
      <Label x={px(3)} y={NY + 92} center start={w(5, 'nearer')} end={L6} color={OK} size={48} weight={900}>nearest: 3 ✓</Label>
      <Label x={px(2)} y={NY + 92} center start={w(5, 'rounding')} end={L6} color={RED} size={48} weight={900}>down: 2 ✗</Label>
      {/* card D */}
      <Card x={CX} y={130} w={CW} h={340} start={L6} />
      {title('D · 55', L6, INF)}
      <Label x={CX + 40} y={250} start={w(6, 'up')} color={C.muted} size={56} weight={900}>round UP</Label>
      <Strike x={CX + 30} y={196} w={340} start={w(6, 'instead')} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1800} sz={52} odd m4={wf(scene, 0, 'odd')} />
    <Chart ox={60} oy={390} max={50} />
    <BigChip x={790} y={480} start={wf(scene, 0, 'how many')} pulse={wf(scene, 0, 'odd')} word="ODD?" />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={120} w={1240} sz={48} odd />
    <Chart ox={60} oy={400} max={50} cell={38} gap={4} nums={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const rngs: Rng[] = [
    { lo: 1, hi: 2, c: 'v', s: w(0, 'two'), st: 3 },
    { lo: 7, hi: 12, c: 'v', s: w(0, 'six'), st: 3 },
    { lo: 21, hi: 30, c: 'v', s: w(0, 'ten'), st: 2 },
    { lo: 43, hi: 50, c: 'v', s: w(1, 'forty-three'), st: 4 },
  ];
  const sum = sq(scene, 2, 'two six ten eight', 'so');
  return (
    <>
      <Chart ox={70} oy={125} max={50} rngs={rngs} cuts={[{ n: 42, s: w(1, 'forty-two') }]} ghosts={[{ lo: 51, hi: 56, s: w(1, 'fifty') + 6 }]} />
      <Label x={800} y={140} start={w(0, 'odd')} color={C.muted} size={48}>rounds to → how many</Label>
      <Pair x={800} y={215} dx={250} left={T`1 \to`} right="2" ls={w(0, 'one', 0, 0, 0)} rs={w(0, 'two')} />
      <Pair x={800} y={300} dx={250} left={T`3 \to`} right="6" ls={w(0, 'three')} rs={w(0, 'six')} />
      <Pair x={800} y={385} dx={250} left={T`5 \to`} right="10" ls={w(0, 'five')} rs={w(0, 'ten')} />
      <Chip x={70} y={540} start={w(1, 'forty-three')} color={VIO} size={52}>43–50 → 7</Chip>
      <EqSplit x={800} y={485} parts={[[T`6 \times 7 = 42`, w(1, 'six')]]} />
      <Pair x={800} y={570} dx={250} left={T`7 \to`} right="8" ls={w(1, 'seven')} rs={w(1, 'eight')} />
      <EqSplit x={800} y={680} size={64} parts={[
        [T`2`, sum[0]], [T`{}+ 6`, sum[1]], [T`{}+ 10`, sum[2]], [T`{}+ 8`, sum[3]], [T`= 26`, L4],
      ]} lastColor={OK} />
      <Confetti x={1400} y={420} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={190} center start={wf(scene, 0, 'square the')} end={L2} size={74} weight={900}>Square the halfway points</Label>
      <Label x={960} y={300} center start={wf(scene, 0, 'find')} end={L2} size={60} weight={800} color={GRN}>→ where each group ends</Label>
      <EqSplit x={960} y={460} center end={L2} parts={[[sqL(2), wf(scene, 0, 'halfway')], [sqR(6), wf(scene, 0, 'ends')]]} />
      <Label x={960} y={190} center start={wf(scene, 1, 'count')} end={L3 + 400} size={70} weight={900}>Count only the part that fits</Label>
      <Seg from={wf(scene, 1, 'part')} to={L3 + 400}>
        <Chart ox={560} oy={330} r0={9} max={100} rngs={[grp(10, 0)]} ghosts={[{ lo: 101, hi: 110, s: 0 }]} nums />
        <Label x={1220} y={335} start={wf(scene, 1, 'inside')} color={GRN} size={52} weight={900}>in our list</Label>
        <Label x={1220} y={398} start={wf(scene, 1, 'list')} color={RED} size={52} weight={900}>past 100</Label>
      </Seg>
      <SignOff start={at(scene, 2, 0.1)} text="Round a few roots in your head tonight. Happy rounding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-halfway': Halfway,
  'sol1-add': Add,
  'sol2-neighbors': Neighbors,
  'sol2-gaps': Gaps,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the plain hundred chart with three cells pulled out, "?" on each. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 96 }}>Nearer</span>, <span key="b" style={{ color: RED, fontSize: 84 }}>4 or 5?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <div style={{ position: 'relative', width: 340, height: 340 }}>
        <Chart ox={0} oy={0} cell={30} gap={4} nums={false} outs={[{ n: 20, s: 0 }, { n: 42, s: 0 }, { n: 91, s: 0 }]} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {[20, 42, 91].map((n) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: `6px solid ${AMB}`, borderRadius: 24, padding: '8px 22px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.15)', whiteSpace: 'nowrap' }}>
            <Tex tex={T`\sqrt{${n}}`} size={64} />
            <span style={{ color: VIO }}>→ ?</span>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
