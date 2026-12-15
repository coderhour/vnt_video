import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-cube-from-divisors';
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

const NUMS8 = [1, 2, 3, 4, 6, 8, 12, 24];
const BLUE = C.blue;
const SOFT = '#9aa4bd';
const ARC_COLS = [RED, AMB, OK, VIO, BLUE];
const pulse = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- divisor tiles + rainbow arcs (visual 1) ----------
const tcx = (i: number, n: number, cx: number, tw: number, gap: number) => cx - (n * tw + (n - 1) * gap) / 2 + i * (tw + gap) + tw / 2;
const Tiles: React.FC<{ nums: number[]; cx: number; top: number; tw: number; th?: number; gap: number; fs: number; starts: number[]; colors?: Record<number, [number, string]>; hot?: Record<number, number>; end?: number; sep?: string; sepO?: number }> = ({
  nums, cx, top, tw, th = 140, gap, fs, starts, colors = {}, hot = {}, end = INF, sep, sepO = 1,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {nums.map((n, i) => {
        if (f < starts[i]) return null;
        const p = pop(f, starts[i]);
        const col = colors[i] && f >= colors[i][0] ? colors[i][1] : '#cfd4e2';
        const h = hot[i] === undefined ? 0 : pulse(f, hot[i]);
        const x = tcx(i, nums.length, cx, tw, gap);
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: x - tw / 2, top, width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `7px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${p * (1 + 0.12 * h)})` }}>{n}</div>
            {sep && i > 0 && (
              <div style={{ position: 'absolute', left: x - tw / 2 - gap, width: gap, top, height: th, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, starts[i], 8) * sepO }}>{sep}</div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Arcs: React.FC<{ n: number; cx: number; top: number; tw: number; gap: number; hs: number[]; starts: number[]; labels?: string[]; flipAt?: number[]; flipText?: string; pulseAt?: number; end?: number }> = ({
  n, cx, top, tw, gap, hs, starts, labels, flipAt = [], flipText = '= 24', pulseAt = INF, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const pairs = hs.length;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(pairs).map((k) => {
          const xi = tcx(k, n, cx, tw, gap), xj = tcx(n - 1 - k, n, cx, tw, gap);
          const h = hs[k];
          const p = ease(f, starts[k], 18);
          if (f < starts[k]) return null;
          const pl = pulse(f, pulseAt + k * 4, 22);
          return <path key={k} d={`M ${xi} ${top} C ${xi} ${top - h}, ${xj} ${top - h}, ${xj} ${top}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={ARC_COLS[k]} strokeWidth={8 + 8 * pl} strokeLinecap="round" />;
        })}
      </svg>
      {labels && range(pairs).map((k) => {
        const s = starts[k] + 14;
        if (f < s) return null;
        const flipped = flipAt[k] !== undefined && f >= flipAt[k];
        const pp = flipped ? pop(f, flipAt[k]) : pop(f, s);
        return (
          <div key={k} style={{ position: 'absolute', left: cx, top: top - 0.75 * hs[k] - 30, transform: `translateX(-50%) scale(${pp})`, background: '#fff', border: `5px solid ${ARC_COLS[k]}`, borderRadius: 999, padding: '0 22px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: '54px', color: flipped ? OK : C.ink }}>
            {flipped ? flipText : labels[k]}
          </div>
        );
      })}
    </div>
  );
};

// ---------- triplet blocks (visual 2) ----------
const SQ = 44, BGP = 8, BPD = 8, BXG = 12;
const BOXW = 3 * SQ + 2 * BGP + 2 * BPD;
const BOXH = SQ + 2 * BPD;
const rowW = (boxes: number) => boxes * BOXW + (boxes - 1) * BXG;
const BlockRow: React.FC<{
  x: number; y: number; boxes: number; count: number; color: string; startFn: (i: number) => number; boxesAt?: number; emptyAt?: number;
  extras?: [number, number][]; extraLabels?: string[]; glow?: [number, number]; checkAt?: number; wobble?: [number, number]; blinkAt?: number; label?: string; labelAt?: number; red?: boolean; end?: number;
}> = ({ x, y, boxes, count, color, startFn, boxesAt = -1, emptyAt = INF, extras = [], extraLabels = [], glow, checkAt = INF, wobble, blinkAt = INF, label, labelAt = 0, red = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const bo = boxesAt < 0 ? 1 : ease(f, boxesAt, 10);
  const blink = f >= blinkAt ? 0.45 + 0.55 * Math.abs(Math.sin((f - blinkAt) / 7)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: 1 - ease(f, end - 7, 7) }}>
      {label && f >= labelAt && (
        <div style={{ position: 'absolute', left: -150, top: -2, width: 130, textAlign: 'right', opacity: ease(f, labelAt, 8) }}><Tex tex={label} size={56} color={color} /></div>
      )}
      {range(boxes).map((b) => (
        <div key={b} style={{ position: 'absolute', left: b * (BOXW + BXG), top: 0, width: BOXW, height: BOXH, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${red ? RED : SOFT}`, opacity: bo }} />
      ))}
      {range(boxes * 3).map((idx) => {
        const bx = Math.floor(idx / 3) * (BOXW + BXG) + BPD + (idx % 3) * (SQ + BGP);
        const base: React.CSSProperties = { position: 'absolute', left: bx, top: BPD, width: SQ, height: SQ, boxSizing: 'border-box', borderRadius: 8 };
        if (idx < count) {
          const s = startFn(idx);
          if (f < s) return null;
          const wb = wobble && wobble[0] === idx && f >= wobble[1] ? Math.sin((f - wobble[1]) / 2.2) * 14 * (1 - ease(f, wobble[1] + 10, 40)) : 0;
          return <div key={idx} style={{ ...base, background: color, transform: `scale(${pop(f, s)}) rotate(${wb}deg)` }} />;
        }
        const ex = extras.findIndex((e) => e[0] === idx);
        if (ex >= 0 && f >= extras[ex][1]) {
          const p = ease(f, extras[ex][1], 16);
          const g = glow && f >= glow[0] && f < glow[1] ? 0.5 + 0.5 * Math.sin((f - glow[0]) / 5) : 0;
          return (
            <div key={idx} style={{ ...base, background: VT, border: `4px solid ${VIO}`, transform: `translateY(${(1 - p) * -150}px)`, opacity: p, boxShadow: `0 0 ${10 + 22 * g}px ${4 + 8 * g}px rgba(123,97,255,${0.15 + 0.5 * g})`, }} />
          );
        }
        if (f >= emptyAt && !(ex >= 0 && f >= extras[ex][1])) return <div key={idx} style={{ ...base, border: `3px dashed ${SOFT}`, opacity: ease(f, emptyAt, 8) * blink }} />;
        return null;
      })}
      {f >= checkAt && <div style={{ position: 'absolute', left: rowW(boxes) + 18, top: -6, fontSize: 64, fontWeight: 900, color: OK, transform: `scale(${pop(f, checkAt)})`, whiteSpace: 'nowrap' }}>✓</div>}
    </div>
  );
};

// ---------- isometric blocks ----------
type IsoBlock = { i: number; j: number; k: number; start: number; mode?: 'solid' | 'ghost' | 'q' };
const IsoBlocks: React.FC<{ cx: number; cy: number; s: number; blocks: IsoBlock[]; faces?: [string, string, string]; qSize?: number }> = ({ cx, cy, s, blocks, faces = ['#7fe3bc', '#34d399', '#0cc281'], qSize = 60 }) => {
  const f = useCurrentFrame();
  const P = (i: number, j: number, k: number) => `${cx + (i - j) * 0.866 * s},${cy + (i + j) * 0.5 * s - k * s}`;
  const sorted = [...blocks].sort((a, b) => (a.i + a.j) * 10 + a.k - ((b.i + b.j) * 10 + b.k));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {sorted.map((b, n) => {
        if (f < b.start) return null;
        const { i, j, k } = b;
        const mode = b.mode ?? 'solid';
        const top = [P(i, j, k + 1), P(i + 1, j, k + 1), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1)].join(' ');
        const right = [P(i + 1, j, k), P(i + 1, j + 1, k), P(i + 1, j + 1, k + 1), P(i + 1, j, k + 1)].join(' ');
        const left = [P(i, j + 1, k), P(i + 1, j + 1, k), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1)].join(' ');
        const fills = mode === 'solid' ? faces : mode === 'ghost' ? ['#fff', '#f1f3f9', '#e3e6ee'] : [VT, 'rgba(123,97,255,0.22)', 'rgba(123,97,255,0.30)'];
        const stroke = mode === 'q' ? VIO : mode === 'ghost' ? '#8d9ab3' : '#fff';
        const [qx, qy] = P(i + 0.5, j + 0.5, k + 0.5).split(',').map(Number);
        const pp = pop(f, b.start);
        return (
          <g key={n} opacity={Math.min(1, pp)} transform={`translate(0 ${(1 - Math.min(1, pp)) * -30})`}>
            {[top, left, right].map((pts, q) => (
              <polygon key={q} points={pts} fill={fills[q]} stroke={stroke} strokeWidth={mode === 'q' ? 5 : 4} strokeLinejoin="round" strokeDasharray={mode === 'q' ? '12 9' : undefined} />
            ))}
            {mode !== 'solid' && <text x={qx} y={qy + qSize * 0.35} fontSize={qSize} fontWeight={900} textAnchor="middle" fill={mode === 'q' ? VIO : '#8d9ab3'}>?</text>}
          </g>
        );
      })}
    </svg>
  );
};

const BigCube: React.FC<{ cx: number; cy: number; u: number; n: number; start: number }> = ({ cx, cy, u, n, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const P = (i: number, j: number, k: number): [number, number] => [cx + (i - j) * 0.866 * u, cy + (i + j) * 0.5 * u - k * u];
  const poly = (pts: [number, number][]) => pts.map((p) => p.join(',')).join(' ');
  const line = (a: [number, number], b: [number, number], key: string) => <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#7b61ff" strokeWidth={2} opacity={0.55} />;
  const grid: React.ReactNode[] = [];
  for (let t = 1; t < n; t++) {
    grid.push(line(P(t, 0, n), P(t, n, n), `t1${t}`), line(P(0, t, n), P(n, t, n), `t2${t}`));
    grid.push(line(P(n, t, 0), P(n, t, n), `r1${t}`), line(P(n, 0, t), P(n, n, t), `r2${t}`));
    grid.push(line(P(t, n, 0), P(t, n, n), `l1${t}`), line(P(0, n, t), P(n, n, t), `l2${t}`));
  }
  const o = ease(f, start, 14);
  return (
    <g opacity={o}>
      <polygon points={poly([P(0, 0, n), P(n, 0, n), P(n, n, n), P(0, n, n)])} fill="#fff" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
      <polygon points={poly([P(n, 0, 0), P(n, n, 0), P(n, n, n), P(n, 0, n)])} fill="#eef0f8" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
      <polygon points={poly([P(0, n, 0), P(n, n, 0), P(n, n, n), P(0, n, n)])} fill="#f6f7fb" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
      {grid}
    </g>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; num?: number; m1?: number; m2?: number; m3?: number; t0?: number }> = ({ x = 60, y = 150, w, sz, num = 24, m1 = INF, m2 = INF, m3 = INF, t0 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, t0, 8) }}>
      Let <Tex tex="P" size={sz} /> be {mk(m1, 'the product of all positive divisors')} of <Tex tex={`${num}`} size={sz} />. What is {mk(m2, <>the smallest positive integer <Tex tex="n" size={sz} /></>)}, such that <Tex tex="nP" size={sz} /> is {mk(m3, 'a perfect cube')}?
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const CHOICES = ['3', '6', '9', '18', '24'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: number[]; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, reds = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        const gp = green ? pop(f, greenAt) : red ? pop(f, reds[i]) : 1;
        const bg = green ? OK : red ? RED : C.card;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: bg, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green || red ? '#fff' : VIO, marginRight: 12 }}>{LETTERS[i]}</span>{c}{green ? ' ✓' : red ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Cube3Q: React.FC = () => null;
void Cube3Q;

const Chime2: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Check: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: OK, transform: `scale(${pop(f, start)})` }}>✓</div>;
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; children?: React.ReactNode }> = ({ x, y, start, end = INF, size = 70, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: RED, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>✗{children ? <span style={{ fontSize: 52, marginLeft: 16 }}>{children}</span> : null}</div>;
};

// ---------- peel row (sol2, variant) ----------
const PeelRow: React.FC<{ x: number; y: number; size: number; head: string; box: string; tail: string; t: [number, number, number]; peelAt: number; checkAt: number; label: string; end?: number }> = ({ x, y, size, head, box, tail, t, peelAt, checkAt, label, end = INF }) => {
  const f = useCurrentFrame();
  if (f < t[0] || f >= end) return null;
  const p = ease(f, peelAt, 20);
  const fade = (s: number): React.CSSProperties => ({ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` });
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={fade(t[0])}><Tex tex={head} size={size} /></div>
      <div style={{ position: 'relative', ...fade(t[1]), transform: `translate(${p * 40}px, ${p * 190}px) rotate(${-3 * p}deg)`, border: `6px solid ${p > 0.5 ? OK : VIO}`, background: p > 0.5 ? 'rgba(33,196,93,0.12)' : VT, borderRadius: 22, padding: '2px 22px' }}>
        <Tex tex={box} size={size} />
        {f >= checkAt && <div style={{ position: 'absolute', left: '100%', top: 6, marginLeft: 30, fontSize: 52, fontWeight: 900, color: OK, transform: `scale(${pop(f, checkAt)})`, transformOrigin: '0 50%' }}>✓ {label}</div>}
      </div>
      <div style={fade(t[2])}><Tex tex={tail} size={size} /></div>
    </div>
  );
};

// ---------- scenes ----------
const Cyrus: React.FC = () => (
  <div style={{ position: 'absolute', left: 60, top: 180, display: 'flex', alignItems: 'center', gap: 18, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 999, padding: '8px 36px 8px 22px', fontSize: 54, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <svg width={56} height={64} viewBox="0 0 56 64"><rect x={4} y={2} width={48} height={60} rx={9} fill={BLUE} /><rect x={11} y={9} width={34} height={14} rx={3} fill="#fff" />{range(9).map((q) => <circle key={q} cx={16 + (q % 3) * 12} cy={33 + Math.floor(q / 3) * 11} r={4} fill="#fff" />)}</svg>
    Cyrus
  </div>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = NUMS8.map(() => -5);
  const p = wf(scene, 0, "twenty-four's");
  const cube = wf(scene, 0, 'cube');
  return (
    <>
      <Cyrus />
      <Tiles nums={NUMS8} cx={540} top={330} tw={88} th={84} gap={34} fs={48} starts={starts} sep="×" hot={{ 7: p }} colors={{ 7: [p, AMB] }} />
      <div style={{ position: 'absolute', left: 1040, top: 322, fontSize: 100, fontWeight: 900, opacity: 1 }}>= <span style={{ color: VIO, fontStyle: 'italic' }}>P</span></div>
      <IsoBlocks cx={1560} cy={380} s={100} blocks={[{ i: 0, j: 0, k: 0, start: -5, mode: 'ghost' }]} qSize={100} />
      {f >= cube + 4 && <QCard y={QY0} w={1800} sz={52} t0={cube + 4} />}
      <ChoiceRow x={150} y={CY0} size={60} start={cube + 10} />
    </>
  );
};
const QY0 = 540, CY0 = 745, QY1 = 290, CY1 = 490;

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'three'), wf(scene, 3, 'six'), wf(scene, 3, 'nine'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty-four')];
  return (
    <>
      <Tiles nums={NUMS8} cx={540 + 420 * k} top={330 - 180 * k} tw={88} th={84} gap={34 - 16 * k} fs={48} starts={NUMS8.map(() => -5)} sep="×" sepO={1 - k} />
      <QCard y={QY0 + (QY1 - QY0) * k} w={1800} sz={52} t0={-30} m1={wf(scene, 1, 'product of all')} m2={wf(scene, 2, 'smallest positive')} m3={wf(scene, 2, 'perfect cube')} />
      <ChoiceRow x={150} y={CY0 + (CY1 - CY0) * k} size={60} start={-30} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eight = wf(scene, 1, 'eight');
  const two3 = sq(scene, 1, 'two two two', 'like eight');
  const order: [number, number, number][] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={330} size={48} />
      <EqSplit x={100} y={470} parts={[[T`P =`, wf(scene, 0, 'p is')], [T`(\text{one giant product})`, wf(scene, 0, 'giant')]]} size={64} />
      <EqSplit x={100} y={590} parts={[[T`n \cdot P =`, wf(scene, 0, 'n times')], [T`\textcolor{#7b61ff}{\square}^{3}`, wf(scene, 0, 'cubed')]]} size={64} />
      <EqSplit x={100} y={720} parts={[[T`8 =`, eight], [T`2`, two3[0]], [T`\times 2`, two3[1]], [T`\times 2`, two3[2]]]} size={64} />
      <IsoBlocks cx={1500} cy={640} s={96} blocks={order.map(([i, j, k], n) => ({ i, j, k, start: eight - 4 + n * 7 }))} />
      {f < 0 && null}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={140} />
    <ChoiceRow x={60} y={330} size={48} />
    <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} />
  </>
);

const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = sq(scene, 1, 'one two three four six eight twelve twenty-four');
  const L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const arcStarts = [w(3, 'one times'), w(3, 'two times'), w(3, 'three times'), w(3, 'four times')];
  const flip = w(4, 'every');
  const colors: Record<number, [number, string]> = {};
  arcStarts.forEach((s, k) => { colors[k] = [s, ARC_COLS[k]]; colors[7 - k] = [s, ARC_COLS[k]]; });
  void f;
  return (
    <>
      <Chip x={960} y={330} center start={w(0, 'divisors')} end={t[0] - 2} color={GRN} soft size={64}>divisors of 24</Chip>
      <Tiles nums={NUMS8} cx={960} top={450} tw={150} gap={40} fs={60} starts={t.map((x) => x - 2)} colors={colors} />
      <Arcs n={8} cx={960} top={450} tw={150} gap={40} hs={[400, 300, 200, 100]} starts={arcStarts} labels={['1 × 24', '2 × 12', '3 × 8', '4 × 6']} flipAt={[flip, flip + 8, flip + 16, flip + 24]} flipText="= 24" pulseAt={w(4, 'four pairs')} />
      <Chip x={960} y={640} center start={w(1, "that's")} end={L3} color={GRN} size={54}>8 divisors</Chip>
      <Chip x={960} y={640} center start={L3 + 14} end={arcStarts[0] - 4} color={VIO} size={54}>pair them up</Chip>
      <Eq x={960} y={700} center start={w(4, 'twenty-four to the')} tex={T`P = 24^{4}`} size={84} />
    </>
  );
};

const SolPrimes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end7 = lineEnd(scene, 6);
  const tw = w(1, 'twelfth'), th = w(1, 'fourth', 0, 0, 1);
  const boxesAt = w(2, 'cube when');
  const two = sq(scene, 4, 'three three', 'two more threes');
  const ex = w(4, 'two more');
  const RX = 1010;
  return (
    <>
      <ChoiceRow x={60} y={135} size={48} greenAt={L7 + 6} />
      {/* left: triplet blocks */}
      <BlockRow x={200} y={330} boxes={4} count={12} color={BLUE} startFn={(i) => tw - 4 + i * 2} boxesAt={boxesAt} label={T`2^{12}`} labelAt={tw - 4} checkAt={w(3, 'so the')} />
      <BlockRow x={200} y={450} boxes={2} count={4} color={AMB} startFn={(i) => th - 4 + i * 5} boxesAt={boxesAt} emptyAt={boxesAt + 6} wobble={[3, w(3, 'but four')]} blinkAt={w(3, 'but four')}
        extras={[[4, ex], [5, ex + 14]]}  glow={[L6, L7]} label={T`3^{4}`} labelAt={th - 4} checkAt={end7} />
      {/* right: phase A */}
      <EqSplit x={RX} y={250} end={L6} size={64} parts={[[T`24 =`, w(0, 'split')], [T`2^{3}`, w(0, 'two cubed')], [T`\times 3`, w(0, 'times three')]]} />
      <EqSplit x={RX} y={350} end={L6} size={64} parts={[[T`24^{4} =`, w(1, 'raise')], [T`2^{12}`, tw], [T`\times 3^{4}`, w(1, 'times three')]]} />
      {f >= boxesAt && f < L6 && (
        <div style={{ position: 'absolute', left: RX, top: 450, opacity: ease(f, boxesAt, 10) * (1 - ease(f, L6 - 7, 7)), background: '#fff', border: `5px solid ${GRN}`, borderRadius: 24, padding: '8px 28px', fontSize: 52, fontWeight: 900, lineHeight: 1.25, color: GRN, whiteSpace: 'nowrap' }}>
          cube when the exponent is<br />a multiple of 3
        </div>
      )}
      <Chip x={RX} y={620} start={w(4, 'is six', 1)} end={L6} color={VIO} soft size={50}>next multiple of 3: 6</Chip>
      <EqSplit x={RX} y={730} end={L6} size={72} parts={[[T`${vc('3')}`, two[0]], [T`\times ${vc('3')}`, two[1]]]} />
      {/* phase B */}
      <Eq x={RX} y={230} start={L6 + 4} end={L7} size={110} tex={T`n = ${vc('?')}`} />
      {f >= L7 && (
        <div style={{ position: 'absolute', left: RX, top: 230, transform: `scale(${Math.min(1.1, pop(f, L7 + 2))})`, transformOrigin: '0 50%' }}>
          <Tex tex={T`n = 9`} size={120} color={OK} />
        </div>
      )}
      <EqSplit x={RX} y={400} size={64} parts={[[T`9P =`, w(7, 'nine')], [T`2^{12}`, w(7, 'twelfth')], [T`\times 3^{6}`, w(7, 'times three')]]} />
      <EqSplit x={RX} y={510} size={64} parts={[[T`= (2^{4}`, w(8, 'two to the fourth')], [T`\times 3^{2})^{3}`, w(8, 'times three')]]} />
      <EqSplit x={RX} y={620} size={72} lastColor={OK} parts={[[T`= 144^{3}`, w(8, 'one hundred')]]} />
      <Confetti x={1800} y={230} start={end7} seed={5} />
      <Chime2 start={end7} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  void f;
  return (
    <>
      {/* L1-L3 */}
      <Eq x={960} y={170} center start={w(0, 'break p', 1)} end={L4} size={100} tex={T`P = 24^{4}`} />
      <PeelRow x={300} y={330} size={80} head={T`24^{4} =`} box={T`24^{3}`} tail={T`\times 24`} t={[w(1, 'fourth'), w(1, 'cubed'), w(1, 'one more')]} peelAt={w(2, 'twenty-four cubed')} checkAt={w(2, 'already')} label="already a cube" end={L4} />
      <Eq x={960} y={710} center start={w(2, 'so we only')} end={L4} size={72} tex={T`n \times 24 = ${vc('\\square')}^{3}`} />
      {/* L4 */}
      <Eq x={960} y={170} center start={L4} end={L5} size={72} tex={T`n \times 24 = ${vc('\\square')}^{3}`} />
      <div style={{ position: 'absolute', left: 300, top: 330, opacity: ease(f, L4, 10) * (1 - ease(f, L5 - 7, 7)), display: f >= L4 && f < L5 ? 'flex' : 'none', alignItems: 'center', gap: 20 }}>
        <Tex tex={T`24 =`} size={80} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: ease(f, w(3, 'two cubed'), 8) }}><Tex tex={T`2^{3}`} size={80} /><span style={{ fontSize: 64, fontWeight: 900, color: OK }}>✓</span></div>
        <Tex tex={T`\times`} size={80} />
        <div style={{ position: 'relative', opacity: ease(f, w(3, 'lonely'), 8), border: `7px solid ${AMB}`, borderRadius: '50%', width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={T`3`} size={80} />
          <div style={{ position: 'absolute', top: 128, left: -20, display: 'flex', gap: 16 }}>
            {[w(3, 'two more'), w(3, 'two more', 0, 12)].map((s, q) => (
              <div key={q} style={{ width: 70, height: 70, borderRadius: 12, background: VT, border: `5px solid ${VIO}`, color: VIO, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 10), transform: `scale(${pop(f, s)})` }}>3</div>
            ))}
          </div>
        </div>
      </div>
      {/* L5 */}
      <EqSplit x={160} y={220} start={L5} size={84} end={L6} parts={[[T`${vc('9')} \times 24 =`, w(4, 'nine times')], [T`216`, w(4, 'two hundred')]]} />
      <EqSplit x={160} y={360} end={L6} size={84} parts={[[T`216 =`, w(4, 'which is')], [T`6^{3}`, w(4, 'six cubed')]]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, L6 - 7, 7) }}>
        <BigCube cx={1450} cy={290} u={40} n={6} start={w(4, 'six cubed')} />
        {f >= w(4, 'six cubed') + 10 && [[1450 - 142, 520, '6'], [1450 + 142, 520, '6'], [1450 + 262, 380, '6']].map(([x, y, t], q) => <text key={q} x={x as number} y={y as number} fontSize={52} fontWeight={900} fill={VIO} textAnchor="middle">{t}</text>)}
      </svg>
      <Chip x={160} y={520} start={w(4, 'same answer')} end={L6} color={OK} size={56}>Same answer!</Chip>
      {/* L6 */}
      {f >= L6 && (
        <div style={{ position: 'absolute', left: 960, top: 230, transform: 'translateX(-50%)', width: 1300, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 32, padding: '28px 44px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, L6 + 8, 12), fontWeight: 900 }}>
          <div style={{ fontSize: 56, color: GRN }}>When to use it</div>
          <div style={{ fontSize: 60, marginTop: 14 }}>a big power hides a cube</div>
          <div style={{ fontSize: 60, marginTop: 6, opacity: ease(f, w(5, 'peel'), 10) }}>→ peel it off</div>
        </div>
      )}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const reds = [w(0, 'choice a'), L5 + 6, INF, L4 + 6, L6 + 6];
  const e6 = lineEnd(scene, 6);
  void f;
  return (
    <>
      <ChoiceRow x={60} y={135} size={52} reds={reds} greenAt={e6 - 30} />
      {/* A */}
      <EqSplit x={100} y={290} end={L2} size={64} parts={[[T`3P =`, w(0, 'adds')], [T`2^{12}`, w(0, 'adds', 0, 14)], [T`\times 3^{5}`, w(0, 'fifth')]]} />
      <BlockRow x={250} y={410} boxes={2} count={5} color={AMB} end={L2} startFn={(i) => w(0, 'fifth') - 4 + i * 4} boxesAt={w(0, 'fifth') - 8} emptyAt={w(0, 'fifth') + 18} label={T`3^{5}`} labelAt={w(0, 'fifth') - 8} red />
      <Cross x={670} y={402} start={w(0, 'not a')} end={L2}>not a cube</Cross>
      {/* A again: 8 pairs */}
      <Label x={100} y={250} center={false} size={52} start={L2 + 4} end={L3} color={C.muted}>what you'd get if you counted 8 pairs:</Label>
      <Eq x={100} y={330} start={w(1, 'eight pairs')} end={L3} size={64} tex={T`24^{8} = 2^{24} \times 3^{8}`} />
      <Chip x={100} y={450} start={w(1, 'one more')} end={L3} color={AMB} soft size={52}>needs just one more 3</Chip>
      <Tiles nums={[1, 24]} cx={330} top={590} tw={120} th={100} gap={26} fs={52} starts={[w(2, 'each'), w(2, 'each')]} end={L4} />
      {f >= w(2, 'each') && f < L4 && <div style={{ position: 'absolute', left: 200, top: 700, width: 260, height: 26, boxSizing: 'border-box', borderLeft: `7px solid ${VIO}`, borderRight: `7px solid ${VIO}`, borderBottom: `7px solid ${VIO}`, borderRadius: '0 0 16px 16px', opacity: ease(f, w(2, 'each'), 10) }} />}
      <Label x={560} y={600} center={false} size={56} color={VIO} start={w(2, 'each pair')} end={L4}>each pair = 2 divisors</Label>
      {/* D */}
      <EqSplit x={100} y={260} start={L4} end={L5} size={64} parts={[[T`18P =`, w(3, 'eighteen')], [T`2^{13} \times 3^{6}`, w(3, 'thirteen')]]} />
      <BlockRow x={250} y={400} boxes={5} count={13} color={BLUE} end={L5} startFn={(i) => (i < 12 ? w(3, 'twelve') - 4 + i * 2 : w(3, 'thirteen'))} boxesAt={w(3, 'twelve') - 8} emptyAt={w(3, 'thirteen') + 10} label={T`2^{13}`} labelAt={w(3, 'twelve') - 8} red />
      <Cross x={1160} y={392} start={w(3, 'thirteen', 0, 6)} end={L5} />
      {/* B */}
      <EqSplit x={100} y={260} start={L5} end={L6} size={64} parts={[[T`6P =`, w(4, 'six')], [T`2^{13}`, w(4, 'one of')], [T`\times 3^{5}`, w(4, 'fifth')]]} />
      <BlockRow x={250} y={380} boxes={5} count={13} color={BLUE} end={L6} startFn={(i) => w(4, 'one of') - 4 + i * 2} boxesAt={w(4, 'one of') - 8} emptyAt={w(4, 'one of') + 30} label={T`2^{13}`} labelAt={w(4, 'one of') - 8} red />
      <BlockRow x={250} y={500} boxes={2} count={5} color={AMB} end={L6} startFn={(i) => w(4, 'fifth') - 4 + i * 3} boxesAt={w(4, 'fifth') - 8} emptyAt={w(4, 'fifth') + 18} label={T`3^{5}`} labelAt={w(4, 'fifth') - 8} red />
      <Cross x={1160} y={440} start={w(4, 'fails')} end={L6} />
      {/* E */}
      <Eq x={960} y={300} center start={L5 + (L6 - L5) + 6} size={96} tex={T`24P = 24^{5}`} />
      <Eq x={960} y={450} center start={L7 + 6} size={72} tex={T`24^{5} = 2^{15} \times ${rc('3^{5}')}`} />
      <Cross x={560} y={580} start={w(6, 'five', 0, 4)} size={72}>5 is not a multiple of 3</Cross>
      <Chip x={960} y={730} center start={e6 - 30} color={OK} size={56}>C is the only one left</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={150} center start={0} color={GRN} size={60}>Your turn!</Chip>
    <QCard num={48} w={1800} sz={56} y={290} m1={wf(scene, 0, 'product of')} m2={wf(scene, 1, 'smallest positive')} m3={wf(scene, 1, 'perfect cube')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard num={48} w={1000} sz={52} y={250} />
    <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end5 = lineEnd(scene, 4);
  const NUMS = [1, 2, 3, 4, 6, 8, 12, 16, 24, 48];
  const t0 = w(0, 'ten');
  const arcAt = w(0, 'five pairs');
  const arcStarts = range(5).map((k) => arcAt + k * 8);
  const RX = 1100;
  void f;
  return (
    <>
      <Tiles nums={NUMS} cx={960} top={470} tw={120} gap={26} fs={52} starts={NUMS.map((_, i) => t0 + i * 3)} end={L2} />
      <Arcs n={10} cx={960} top={470} tw={120} gap={26} hs={[400, 320, 240, 160, 80]} starts={arcStarts} labels={['= 48', '= 48', '= 48', '= 48', '= 48']} end={L2} />
      <Chip x={60} y={640} start={w(0, 'ten')} end={L2} color={GRN} size={54}>10 divisors</Chip>
      <Chip x={560} y={640} start={arcAt} end={L2} color={VIO} size={54}>5 pairs</Chip>
      <Eq x={1060} y={625} start={w(0, 'forty-eight to the')} end={L2} size={80} tex={T`P = 48^{5}`} />
      <PeelRow x={300} y={230} size={80} head={T`48^{5} =`} box={T`48^{3}`} tail={T`\times 48^{2}`} t={[L2 + 4, w(1, 'forty-eight cubed'), w(1, 'forty-eight squared')]} peelAt={w(1, 'we need')} checkAt={w(1, 'we need', 0, 20)} label="a cube" end={L3} />
      <Eq x={960} y={640} center start={w(1, 'we need')} end={L3} size={72} tex={T`n \times 48^{2} = ${vc('\\square')}^{3}`} />
      {/* L3-L5 */}
      <Eq x={960} y={150} center start={L3} end={L6} size={60} tex={T`n \times 48^{2} = ${vc('\\square')}^{3}`} />
      <EqSplit x={960} y={250} center end={L6} size={64} parts={[[T`48^{2} =`, w(2, 'forty-eight squared')], [T`2^{8}`, w(2, 'eighth')], [T`\times 3^{2}`, w(2, 'three squared')]]} />
      <BlockRow x={330} y={400} boxes={3} count={8} color={BLUE} end={L6} startFn={(i) => w(2, 'eighth') - 4 + i * 3} boxesAt={w(2, 'eighth') - 8} emptyAt={w(2, 'eighth') + 30} blinkAt={L4 + 8} extras={[[8, w(4, 'six')]]}  label={T`2^{8}`} labelAt={w(2, 'eighth') - 8} checkAt={end5} />
      <BlockRow x={330} y={520} boxes={1} count={2} color={AMB} end={L6} startFn={(i) => w(2, 'three squared') - 4 + i * 5} boxesAt={w(2, 'three squared') - 8} emptyAt={w(2, 'three squared') + 20} blinkAt={L4 + 8} extras={[[2, w(4, 'six')]]}  label={T`3^{2}`} labelAt={w(2, 'three squared') - 8} checkAt={end5} />
      <Eq x={RX + 130} y={400} start={w(3, 'so n')} end={L5} size={110} tex={T`n = ${vc('?')}`} />
      {f >= L5 && f < L6 && <div style={{ position: 'absolute', left: RX + 130, top: 400, transform: `scale(${Math.min(1.1, pop(f, L5 + 2))})`, transformOrigin: '0 50%' }}><Tex tex={T`n = 6`} size={120} color={OK} /></div>}
      <Confetti x={1700} y={300} start={end5} seed={7} />
      <Chime2 start={end5} />
      {/* L6 */}
      <EqSplit x={960} y={290} center size={84} parts={[[T`6 \times 48^{2} =`, w(5, 'six times')], [T`13824`, w(5, 'hundred')]]} end={INF} />
      <Eq x={960} y={430} center start={w(5, 'twenty-four', 0, 0, 1)} size={84} tex={T`13824 = 24^{3}`} />
      {f < L6 && null}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const s0 = w(0, 'divisors pair');
  return (
    <>
      <Tiles nums={NUMS8} cx={960} top={420} tw={88} th={84} gap={20} fs={48} starts={NUMS8.map((_, i) => s0 + i * 3)} end={L2} />
      <Arcs n={8} cx={960} top={420} tw={88} gap={20} hs={[250, 190, 130, 70]} starts={[s0 + 20, s0 + 28, s0 + 36, s0 + 44]} end={L2} />
      <Label x={960} y={580} start={w(0, 'each pair')} end={L2} size={60} weight={900}>each pair multiplies to the number</Label>
      <BlockRow x={580} y={320} boxes={4} count={12} color={BLUE} end={L3} startFn={(i) => w(1, 'then') + i * 2} boxesAt={w(1, 'then')} />
      <BlockRow x={580} y={430} boxes={2} count={4} color={AMB} end={L3} startFn={(i) => w(1, 'then') + 10 + i * 3} boxesAt={w(1, 'then')} emptyAt={w(1, 'then') + 24} extras={[[4, w(1, 'next')], [5, w(1, 'next', 0, 12)]]} />
      <Label x={960} y={600} start={w(1, 'top up')} end={L3} size={60} weight={900}>top up each exponent to a multiple of 3</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Go build a cube!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': SolPairs,
  'sol1-primes': SolPrimes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): eight divisor tiles under rainbow arcs, "= P", and a cube with one block missing. No answer, no choices.
export const Thumb: React.FC = () => {
  const tw = 66, gap = 8, top = 250, cx = 330;
  const blocks: IsoBlock[] = [];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) blocks.push({ i, j, k, start: -1, mode: i === 1 && j === 1 && k === 1 ? 'q' : 'solid' });
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What’s', <span key="u" style={{ color: RED }}>Missing?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1, 2, 3].map((k) => {
            const xi = tcx(k, 8, cx, tw, gap), xj = tcx(7 - k, 8, cx, tw, gap);
            const h = [210, 160, 110, 60][k];
            return <path key={k} d={`M ${xi} ${top} C ${xi} ${top - h}, ${xj} ${top - h}, ${xj} ${top}`} fill="none" stroke={ARC_COLS[k]} strokeWidth={9} strokeLinecap="round" />;
          })}
        </svg>
        {NUMS8.map((n, i) => (
          <div key={i} style={{ position: 'absolute', left: tcx(i, 8, cx, tw, gap) - tw / 2, top, width: tw, height: 84, boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: '5px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: n > 9 ? 34 : 40, fontWeight: 900 }}>{n}</div>
        ))}
        <div style={{ position: 'absolute', left: 10, top: 430, fontSize: 120, fontWeight: 900 }}>= <span style={{ color: VIO, fontStyle: 'italic' }}>P</span></div>
        <svg width={380} height={360} viewBox="0 0 380 360" style={{ position: 'absolute', right: -10, top: 318, transform: 'scale(0.9)', transformOrigin: '100% 100%' }}>
          <ThumbCube blocks={blocks} />
        </svg>
      </div>
    </ThumbFrame>
  );
};

const ThumbCube: React.FC<{ blocks: IsoBlock[] }> = ({ blocks }) => {
  const s = 84, cx = 190, cy = 175;
  const P = (i: number, j: number, k: number) => `${cx + (i - j) * 0.866 * s},${cy + (i + j) * 0.5 * s - k * s}`;
  const sorted = [...blocks].sort((a, b) => (a.i + a.j) * 10 + a.k - ((b.i + b.j) * 10 + b.k));
  return (
    <>
      {sorted.map((b, n) => {
        const { i, j, k } = b;
        const q = b.mode === 'q';
        const top = [P(i, j, k + 1), P(i + 1, j, k + 1), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1)].join(' ');
        const right = [P(i + 1, j, k), P(i + 1, j + 1, k), P(i + 1, j + 1, k + 1), P(i + 1, j, k + 1)].join(' ');
        const left = [P(i, j + 1, k), P(i + 1, j + 1, k), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1)].join(' ');
        const fills = q ? [VT, 'rgba(123,97,255,0.22)', 'rgba(123,97,255,0.30)'] : ['#7fe3bc', '#34d399', '#0cc281'];
        const [qx, qy] = P(i + 0.5, j + 0.5, k + 0.5).split(',').map(Number);
        return (
          <g key={n}>
            {[top, left, right].map((pts, t) => <polygon key={t} points={pts} fill={fills[t]} stroke={q ? VIO : '#fff'} strokeWidth={q ? 7 : 4} strokeDasharray={q ? '14 10' : undefined} strokeLinejoin="round" />)}
            {q && <text x={qx} y={qy + 34} fontSize={90} fontWeight={900} textAnchor="middle" fill={VIO}>?</text>}
          </g>
        );
      })}
    </>
  );
};

export type { Scene };
void interpolate;
void clamp;
void V;
