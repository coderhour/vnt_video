import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-fold-and-snip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const PAPER = '#fffdf7';
const BACK = '#efe9d2';
const GREY = '#9aa0a6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(' ').filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

// ---------- the folding paper (panels that fold about their creases) ----------
type Fold = { x?: number; y?: number };
type Cfg = { folds: Fold[]; xb: number[]; yb: number[]; stack: [number, number, number, number] };
type View = { bx: number; by: number; s: number }; // unit point (0, 16) sits at pixel (bx, by); s px per unit; y grows downward
type Cut = { k: 'd' | 'a'; v: number; t?: number; fl?: number; m?: boolean }; // m: a mirror copy, drawn faint until its flash

const MAIN: Cfg = { folds: [{ x: 8 }, { x: 4 }, { x: 2 }, { y: 8 }], xb: [0, 2, 4, 6, 8, 10, 12, 14, 16], yb: [0, 8, 16], stack: [0, 2, 8, 16] };
const VAR: Cfg = { folds: [{ x: 8 }, { x: 4 }, { y: 8 }, { y: 12 }, { y: 14 }], xb: [0, 4, 8, 12, 16], yb: [0, 2, 4, 6, 8, 10, 12, 14, 16], stack: [0, 4, 14, 16] };
const DOWNS = [0.7, 3.3, 4.7, 7.3, 8.7, 11.3, 12.7, 15.3];
const ACROSS = [3, 13];
const VDOWNS = [1.3, 6.7, 9.3, 14.7];
const VACROSS = [0.6, 3.4, 4.6, 7.4, 8.6, 11.4, 12.6, 15.4];
const CUTS_ALL: Cut[] = [...DOWNS.map((v): Cut => ({ k: 'd', v })), ...ACROSS.map((v): Cut => ({ k: 'a', v }))];
const VCUTS_ALL: Cut[] = [...VDOWNS.map((v): Cut => ({ k: 'd', v })), ...VACROSS.map((v): Cut => ({ k: 'a', v }))];
const FOLDED = [1, 1, 1, 1];

/** Which fold's hinge the panel edge at coordinate e sits on (-1: an outer edge of the sheet). */
const hinge = (cfg: Cfg, axis: 'x' | 'y', e: number) => {
  let p = e;
  for (let k = 0; k < cfg.folds.length; k++) {
    const fo = cfg.folds[k];
    if (axis === 'x' && fo.x !== undefined) {
      if (Math.abs(p - fo.x) < 1e-6) return k;
      if (p > fo.x) p = 2 * fo.x - p;
    }
    if (axis === 'y' && fo.y !== undefined) {
      if (Math.abs(p - fo.y) < 1e-6) return k;
      if (p < fo.y) p = 2 * fo.y - p;
    }
  }
  return -1;
};

const Fr: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 1920, h = 1080 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** The sheet as panels (one per pair of creases) that flip about their creases: prog[k] = how far fold k is closed (0 flat, 1 folded).
 *  Cuts are lines on the sheet (they pass through every layer, so they show up wherever a layer is on top). `rev` draws the stack's
 *  two cuts on (down cut top to bottom, across cut left to right). Layer edges peek out lower-right of the folded stack. */
const Paper: React.FC<{ cfg: Cfg; v: View; prog: number[]; cuts?: Cut[]; rev?: { d: number; a: number }; edges?: number; op?: number; id: string; cr?: number }> = ({
  cfg, v, prog, cuts = [], rev, edges = 0, op = 1, id, cr = 1,
}) => {
  const f = useCurrentFrame();
  if (op <= 0.01) return null;
  const X = (x: number) => v.bx + x * v.s;
  const Y = (y: number) => v.by + (y - 16) * v.s;
  const [sx0, sx1, sy0, sy1] = cfg.stack;
  const panels: { key: number; node: React.ReactNode }[] = [];
  for (let ci = 0; ci < cfg.xb.length - 1; ci++) {
    for (let ri = 0; ri < cfg.yb.length - 1; ri++) {
      const x0 = cfg.xb[ci], x1 = cfg.xb[ci + 1], y0 = cfg.yb[ri], y1 = cfg.yb[ri + 1];
      let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const mv: boolean[] = [];
      cfg.folds.forEach((fo, k) => {
        const c = Math.cos(Math.PI * (prog[k] ?? 0));
        if (fo.x !== undefined) {
          if (cx > fo.x) { mv[k] = true; cx = fo.x + (cx - fo.x) * c; }
        } else if (cy < (fo.y as number)) { mv[k] = true; cy = (fo.y as number) + (cy - (fo.y as number)) * c; }
      });
      const map = (x: number, y: number): [number, number] => {
        cfg.folds.forEach((fo, k) => {
          if (!mv[k]) return;
          const c = Math.cos(Math.PI * (prog[k] ?? 0));
          if (fo.x !== undefined) x = fo.x + (x - fo.x) * c;
          else y = (fo.y as number) + (y - (fo.y as number)) * c;
        });
        return [X(x), Y(y)];
      };
      let key = 0, flips = 0;
      cfg.folds.forEach((_, k) => {
        if (mv[k] && (prog[k] ?? 0) > 0) key += 2 ** k;
        if (mv[k] && (prog[k] ?? 0) > 0.5) flips++;
      });
      const pts = [map(x0, y0), map(x1, y0), map(x1, y1), map(x0, y1)];
      const edge = (a: [number, number], b: [number, number], axis: 'x' | 'y', e: number, kk: string) => {
        const h = hinge(cfg, axis, e);
        const dashed = h >= 0 && (prog[h] ?? 0) < 0.5;
        return <line key={kk} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={dashed ? GREY : '#333'} strokeWidth={3} strokeDasharray={dashed ? '10 8' : undefined} opacity={dashed ? cr : 1} strokeLinecap="round" />;
      };
      const segs: React.ReactNode[] = [];
      cuts.forEach((c, ci2) => {
        let a: [number, number] | null = null, b: [number, number] | null = null;
        if (c.k === 'd' && c.v > x0 && c.v < x1) { a = map(c.v, y0); b = map(c.v, y1); }
        if (c.k === 'a' && c.v > y0 && c.v < y1) { a = map(x0, c.v); b = map(x1, c.v); }
        if (!a || !b) return;
        const o = ease(f, c.t ?? -9999, 6) * (c.m && c.fl !== undefined ? 0.3 + 0.7 * ease(f, c.fl - 4, 6) : 1);
        if (o <= 0) return;
        const fl = c.fl === undefined || f < c.fl ? 0 : Math.max(0, 1 - (f - c.fl) / 28);
        segs.push(
          <g key={ci2} opacity={o} clipPath={rev ? `url(#c${c.k}-${id})` : undefined}>
            {fl > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={RED} strokeWidth={8 + 26 * fl} opacity={0.3 * fl} strokeLinecap="round" />}
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={RED} strokeWidth={6 + 4 * fl} strokeLinecap="butt" />
          </g>,
        );
      });
      panels.push({
        key,
        node: (
          <g key={`${ci}-${ri}`}>
            <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={flips % 2 ? BACK : PAPER} />
            {segs}
            {edge(pts[0], pts[1], 'y', y0, 't')}
            {edge(pts[3], pts[2], 'y', y1, 'b')}
            {edge(pts[0], pts[3], 'x', x0, 'l')}
            {edge(pts[1], pts[2], 'x', x1, 'r')}
          </g>
        ),
      });
    }
  }
  panels.sort((a, b) => a.key - b.key);
  const L = X(sx0) - 8, R = X(sx1) + 8, Tp = Y(sy0) - 8, B = Y(sy1) + 8;
  return (
    <g opacity={op}>
      {rev && (
        <defs>
          <clipPath id={`cd-${id}`}><rect x={L} y={Tp} width={R - L} height={(B - Tp) * rev.d} /></clipPath>
          <clipPath id={`ca-${id}`}><rect x={L} y={Tp} width={(R - L) * rev.a} height={B - Tp} /></clipPath>
        </defs>
      )}
      {Array.from({ length: edges }, (_, i) => edges - i).map((n) => (
        <rect key={n} x={X(sx0) + n * 7} y={Y(sy0) + n * 7} width={(sx1 - sx0) * v.s} height={(sy1 - sy0) * v.s} fill="#f4f0e1" stroke="#333" strokeWidth={2.5} />
      ))}
      {panels.map((p) => p.node)}
    </g>
  );
};

const Scis: React.FC<{ x: number; y: number; rot?: number; o: number }> = ({ x, y, rot = 0, o }) =>
  o <= 0.02 ? null : <div style={{ position: 'absolute', left: x - 34, top: y - 40, fontSize: 68, lineHeight: '80px', color: '#444', opacity: o, transform: `rotate(${rot}deg)` }}>✂</div>;

/** A flat sheet (16 × 16 units) with red cut lines that draw on (k 'd': top to bottom, 'a': left to right), optional exploded pieces and cell tints. */
type Line2 = { k: 'd' | 'a'; v: number; t: number; dur: number };
const Sheet: React.FC<{ v: View; lines: Line2[]; allD: number[]; allA: number[]; g?: number; fill?: (i: number, j: number) => string | undefined; hl?: [number, number]; hlT?: number; op?: number }> = ({
  v, lines, allD, allA, g = 0, fill, hl, hlT = 0, op = 1,
}) => {
  const f = useCurrentFrame();
  const X = (x: number) => v.bx + x * v.s;
  const Y = (y: number) => v.by + (y - 16) * v.s;
  const xs = [0, ...[...allD].sort((a, b) => a - b), 16];
  const ys = [0, ...[...allA].sort((a, b) => a - b), 16];
  const nx = xs.length - 1, ny = ys.length - 1;
  const ex = g > 0.5;
  return (
    <g opacity={op}>
      {!ex && <rect x={X(0)} y={Y(0)} width={16 * v.s} height={16 * v.s} fill={PAPER} />}
      {Array.from({ length: nx * ny }, (_, n) => {
        const i = n % nx, j = Math.floor(n / nx);
        const dx = (i - (nx - 1) / 2) * g, dy = (j - (ny - 1) / 2) * g;
        const c = fill?.(i, j);
        if (!ex && !c) return null;
        return (
          <g key={n}>
            {ex && <rect x={X(xs[i]) + dx} y={Y(ys[j]) + dy} width={(xs[i + 1] - xs[i]) * v.s} height={(ys[j + 1] - ys[j]) * v.s} fill={PAPER} stroke="#333" strokeWidth={2.5} />}
            {c && <rect x={X(xs[i]) + dx} y={Y(ys[j]) + dy} width={(xs[i + 1] - xs[i]) * v.s} height={(ys[j + 1] - ys[j]) * v.s} fill={c} />}
          </g>
        );
      })}
      {!ex && <rect x={X(0)} y={Y(0)} width={16 * v.s} height={16 * v.s} fill="none" stroke="#333" strokeWidth={3} />}
      {lines.map((l, i) => {
        const p = l.dur <= 0 ? (f >= l.t ? 1 : 0) : ease(f, l.t, l.dur);
        if (p <= 0) return null;
        const o = 1 - Math.min(1, g / 4);
        if (o <= 0) return null;
        return l.k === 'd'
          ? <line key={i} x1={X(l.v)} y1={Y(0)} x2={X(l.v)} y2={Y(16 * p)} stroke={RED} strokeWidth={6} opacity={o} />
          : <line key={i} x1={X(0)} y1={Y(l.v)} x2={X(16 * p)} y2={Y(l.v)} stroke={RED} strokeWidth={6} opacity={o} />;
      })}
      {hl && f >= hlT && (() => {
        const [i, j] = hl;
        const q = ease(f, hlT, 8);
        return <rect x={X(xs[i]) + 3} y={Y(ys[j]) + 3} width={(xs[i + 1] - xs[i]) * v.s - 6} height={(ys[j + 1] - ys[j]) * v.s - 6} fill="rgba(245,159,10,0.25)" stroke={AMB} strokeWidth={8} opacity={q} />;
      })()}
    </g>
  );
};
const linesOf = (D: number[], A: number[]): Line2[] => [...D.map((v): Line2 => ({ k: 'd', v, t: -9999, dur: 0 })), ...A.map((v): Line2 => ({ k: 'a', v, t: -9999, dur: 0 }))];
const GT = 'rgba(12, 194, 129, 0.30)';
const VT2 = 'rgba(123, 97, 255, 0.28)';

/** A paper ribbon cut in pieces (pieces slide apart a little at each cut). */
const Ribbon: React.FC<{ x: number; y: number; w: number; h: number; cuts: [number, number][] }> = ({ x, y, w, h, cuts }) => {
  const f = useCurrentFrame();
  const act = cuts.filter(([, t]) => f >= t).sort((a, b) => a[0] - b[0]);
  const bounds = [0, ...act.map((c) => c[0]), 1];
  return (
    <>
      {bounds.slice(0, -1).map((b0, i) => {
        const shift = act.slice(0, i).reduce((s, [, t]) => s + 16 * ease(f, t + 2, 10), 0);
        return <div key={i} style={{ position: 'absolute', left: x + w * b0 + shift, top: y, width: w * (bounds[i + 1] - b0), height: h, boxSizing: 'border-box', background: PAPER, border: '4px solid #333', borderRadius: 8 }} />;
      })}
    </>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, children: React.ReactNode) => (m[i] === undefined ? <span>{children}</span> : <Mark on={m[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A 16 by 16 square of paper is {mk(0, 'folded in half three times')}, each time bringing the right edge onto the left edge, to make a strip 2 wide and 16 tall. Then the strip is folded in half by {mk(1, 'bringing its top edge down onto its bottom edge')}. Two straight cuts are made through all the layers: {mk(2, 'one from the left side to the right side, and one from the top to the bottom')}. After unfolding, {mk(3, 'how many pieces are there?')}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Fold a 16 by 16 square of paper right edge onto left edge twice. Then fold top edge onto bottom edge three times. Make one cut from side to side and one cut from top to bottom. After unfolding, how many pieces are there?
    </div>
  );
};
const CHOICES = ['16', '17', '18', '24', '27'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'baseline', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: size * 0.6, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Big number counter that pops at each step. */
const Count: React.FC<{ x: number; y: number; steps: [string, number][]; end?: number; color?: string }> = ({ x, y, steps, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  const cur = [...steps].reverse().find(([, t]) => f >= t);
  if (!cur || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 150, fontWeight: 900, lineHeight: 1, color, transform: `scale(${0.8 + 0.2 * Math.min(1.15, pop(f, cur[1]))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>{cur[0]}</div>;
};

const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: '50%', border: `6px solid ${RED}`, boxSizing: 'border-box', opacity: ease(f, start, 8), transform: `scale(${1.3 - 0.3 * ease(f, start, 10)})` }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fs = [4, 20, 36, 52];
  const prog = fs.map((s) => ease(f, s, 12));
  const z = ease(f, 66, 28);
  const v: View = { s: 40 + 40 * z, bx: 330 + 230 * z, by: 800 };
  const tA = wf(scene, 0, 'snips', 0, 14), tD = wf(scene, 0, 'snips', 0, -6);
  const rev = { a: ease(f, tA, 14), d: ease(f, tD, 14) };
  const X = (x: number) => v.bx + x * v.s;
  const Y = (y: number) => v.by + (y - 16) * v.s;
  return (
    <>
      <Fr>
        <Paper cfg={MAIN} v={v} prog={prog} cuts={CUTS_ALL} rev={rev} id="intro" />
      </Fr>
      <Scis x={v.bx + 2 * v.s * rev.a} y={Y(13) - 44} rot={-20} o={(1 - ease(f, tA + 14, 8)) * ease(f, tA - 4, 6)} />
      <Scis x={X(0.7) + 40} y={Y(8) + 8 * v.s * rev.d - 20} rot={90} o={(1 - ease(f, tD + 14, 8)) * ease(f, tD - 4, 6)} />
      <Chip x={1060} y={380} start={wf(scene, 0, 'twice')} color={RED} soft size={64}>2 snips</Chip>
      <Chip x={1060} y={560} start={wf(scene, 0, 'pieces')} color={GRN} size={110}>?</Chip>
    </>
  );
};

// ---------- question ----------
const QV: View = { s: 30, bx: 250, by: 700 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1), l3 = at(scene, 2), l4 = at(scene, 3);
  const z = ease(f, 6, 50);
  const va: View = { s: 80 - 50 * z, bx: 560 - 310 * z, by: 800 - 100 * z };
  const aOp = 1 - ease(f, l2 - 14, 14);
  const bOp = ease(f, l2 - 2, 10);
  const prog = [
    ease(f, wf(scene, 1, 'right'), 12),
    ease(f, wf(scene, 1, 'onto'), 12),
    ease(f, wf(scene, 1, 'each'), 12),
    ease(f, wf(scene, 3, 'top'), 14),
  ];
  const rev = { a: ease(f, wf(scene, 4, 'side', 0, 0, 0), 16), d: ease(f, wf(scene, 4, 'top'), 16) };
  const pulses = ['sixteen', 'seventeen', 'eighteen', 'twenty-four', 'twenty-seven'].map((w) => wf(scene, 5, w));
  const tA = wf(scene, 4, 'side');
  const tD = wf(scene, 4, 'top');
  const X = (x: number) => QV.bx + x * QV.s;
  const Y = (y: number) => QV.by + (y - 16) * QV.s;
  return (
    <>
      <Fr>
        <Paper cfg={MAIN} v={va} prog={FOLDED} cuts={CUTS_ALL} id="qa" op={aOp} />
        <Paper cfg={MAIN} v={QV} prog={prog} cuts={CUTS_ALL} rev={rev} id="qb" op={bOp} />
      </Fr>
      <Scis x={QV.bx + 2 * QV.s * rev.a} y={Y(13) - 40} rot={-20} o={(1 - ease(f, tA + 18, 8)) * ease(f, tA - 4, 6)} />
      <Scis x={X(0.7) + 36} y={Y(8) + 8 * QV.s * rev.d - 16} rot={90} o={(1 - ease(f, tD + 18, 8)) * ease(f, tD - 4, 6)} />
      <QCard x={860} y={104} w={1020} sz={44} m={[wf(scene, 1, 'folded'), wf(scene, 3, 'top'), wf(scene, 4, 'one'), wf(scene, 5, 'how')]} />
      <ChoiceRow x={860} y={762} size={52} pulses={pulses} />
      <Chip x={330} y={118} center start={wf(scene, 1, 'sixteen')} end={l3} color={VIO} soft size={50}>16 × 16</Chip>
      <Chip x={600} y={118} center start={wf(scene, 1, 'three')} end={l3} color={GRN} soft size={50}>fold × 3</Chip>
      <Label x={X(1)} y={140} start={wf(scene, 2, 'two')} end={l4} size={60} color={GRN}>2</Label>
      <Label x={X(2) + 30} y={440} center={false} start={wf(scene, 2, 'sixteen')} end={l4} size={60} color={VIO}>16</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const v: View = { s: 60, bx: 250, by: 800 };
  return (
    <>
      <Fr><Paper cfg={MAIN} v={v} prog={FOLDED} cuts={CUTS_ALL} edges={5} id="asked" /></Fr>
      <Label x={560} y={150} center={false} start={wf(scene, 0, 'so')} size={66} weight={900}>What we know</Label>
      <Chip x={560} y={260} start={wf(scene, 0, 'two')} color={GRN} soft size={56}>2 wide</Chip>
      <Chip x={560} y={360} start={wf(scene, 0, 'eight')} color={GRN} soft size={56}>8 tall</Chip>
      <Chip x={560} y={460} start={wf(scene, 0, 'many')} color={GRN} soft size={56}>many layers thick</Chip>
      <Chip x={560} y={620} start={wf(scene, 1, 'goal')} color={VIO} size={56}>Goal: unfold, then count the pieces</Chip>
      <Label x={560} y={730} center={false} start={wf(scene, 1, 'open')} size={52} color={VIO}>↶ unfold?</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={44} />
    <ChoiceRow x={60} y={690} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SV: View = { s: 80, bx: 300, by: 800 };
const Stack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const t2 = wf(scene, 1, 'two'), t4 = wf(scene, 1, 'four'), t8 = wf(scene, 1, 'eight'), t16 = wf(scene, 1, 'sixteen');
  const edges = f >= t16 ? 5 : f >= t8 ? 3 : f >= t4 ? 2 : f >= t2 ? 1 : 0;
  const tD = wf(scene, 2, 'cut', 0, -2), tA = tD + 30;
  const rev = { d: 1, a: 1 };
  const sd = ease(f, tD, 24), sa = ease(f, tA, 24);
  const cuts: Cut[] = CUTS_ALL.map((c) => ({ ...c, fl: c.k === 'd' ? tD : tA }));
  const X = (x: number) => SV.bx + x * SV.s;
  const Y = (y: number) => SV.by + (y - 16) * SV.s;
  return (
    <>
      <Fr><Paper cfg={MAIN} v={SV} prog={FOLDED} cuts={cuts} rev={rev} edges={edges} id="stack" /></Fr>
      <Scis x={X(0.7) + 40} y={Y(8) + 8 * SV.s * sd - 16} rot={90} o={(1 - ease(f, tD + 24, 8)) * ease(f, tD - 4, 6)} />
      <Scis x={SV.bx + 2 * SV.s * sa} y={Y(13) - 44} rot={-20} o={(1 - ease(f, tA + 24, 8)) * ease(f, tA - 4, 6)} />
      <Label x={700} y={200} center={false} start={wf(scene, 0, 'each fold')} end={L2} size={68} weight={900}>Each fold doubles the layers</Label>
      <Chip x={700} y={330} start={wf(scene, 1, 'three')} end={L3} color={GRN} soft size={56}>3 side folds</Chip>
      <EqSplit x={700} y={420} size={80} end={L3} parts={[[T`2`, t2], [T`\to 4`, t4], [T`\to 8`, t8]]} />
      <Chip x={700} y={560} start={wf(scene, 1, 'top fold')} end={L3} color={VIO} soft size={56}>top fold</Chip>
      <EqSplit x={700} y={650} size={80} end={L3} lastColor={OK} parts={[[T`8 \times 2 =`, wf(scene, 1, 'top fold', 0, 8)], [T`16`, t16]]} />
      <Chip x={700} y={250} start={wf(scene, 2, 'sixteen layers')} color={GRN} size={60}>16 layers per cut</Chip>
      <Chip x={700} y={430} start={wf(scene, 2, 'last')} color={VIO} soft size={56}>undo: last fold first</Chip>
    </>
  );
};

const TopFold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, 0, 100);
  const v: View = { s: 80 - 40 * z, bx: 300 + 620 * z, by: 800 };
  const p3 = 1 - ease(f, 44, 44);
  const tA = wf(scene, 1, 'mirror'), tD = wf(scene, 2, 'runs');
  const cuts: Cut[] = [...DOWNS.map((x): Cut => ({ k: 'd', v: x, fl: tD })), ...ACROSS.map((y): Cut => ({ k: 'a', v: y, fl: tA, m: y === 3 }))];
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Fr>
        <Paper cfg={MAIN} v={v} prog={[1, 1, 1, p3]} cuts={cuts} id="top" />
        <g opacity={ease(f, wf(scene, 1, 'two'), 10)}>
          <path d="M1060 282 L1078 282 L1078 678 L1060 678" stroke={GRN} strokeWidth={6} fill="none" />
        </g>
        <g opacity={ease(f, wf(scene, 2, 'sixteen'), 10)}>
          <path d="M860 160 L842 160 L842 800 L860 800" stroke={VIO} strokeWidth={6} fill="none" />
        </g>
      </Fr>
      <Label x={1100} y={450} center={false} start={wf(scene, 1, 'two')} end={L3} size={60} color={GRN}>2 cuts across</Label>
      <Label x={760} y={440} start={wf(scene, 2, 'sixteen')} size={72} weight={900} color={VIO}>16</Label>
      <Label x={1100} y={250} center={false} start={wf(scene, 0, 'top half')} end={L2} size={56} color={C.muted}>top half flips up</Label>
    </>
  );
};

const SideFolds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const e4 = wf(scene, 0, 'four'), e8 = wf(scene, 0, 'eight'), e16 = wf(scene, 0, 'sixteen');
  const p2 = 1 - ease(f, e4 - 22, 22), p1 = 1 - ease(f, e8 - 22, 22), p0 = 1 - ease(f, e16 - 24, 24);
  const w = 2 + 2 * (1 - p2) + 4 * (1 - p1) + 8 * (1 - p0);
  const v: View = { s: 40, bx: 960 - 20 * w, by: 790 };
  const t1 = wf(scene, 1, 'one'), t2 = wf(scene, 1, 'two'), t4 = wf(scene, 1, 'four'), t8 = wf(scene, 1, 'eight');
  const tS = wf(scene, 2, 'stretch');
  const flashOf = (x: number) => (x === 0.7 ? t1 : x === 3.3 ? t2 : x === 4.7 || x === 7.3 ? t4 : t8);
  const cuts: Cut[] = [...DOWNS.map((x): Cut => ({ k: 'd', v: x, fl: flashOf(x), m: x !== 0.7 })), ...ACROSS.map((y): Cut => ({ k: 'a', v: y, fl: tS }))];
  return (
    <>
      <Fr><Paper cfg={MAIN} v={v} prog={[p0, p1, p2, 0]} cuts={cuts} id="side" cr={1 - ease(f, L3 + 10, 20)} /></Fr>
      <Label x={960} y={62} start={e4} end={e8} size={56} weight={900}>4 wide</Label>
      <Label x={960} y={62} start={e8} end={e16} size={56} weight={900}>8 wide</Label>
      <Label x={960} y={62} start={e16} end={L2} size={56} weight={900}>16 wide</Label>
      <Label x={1330} y={170} center={false} start={t1 - 8} end={L3} size={50} color={C.muted}>cuts down</Label>
      <EqSplit x={1330} y={240} size={60} end={L3} parts={[[T`1`, t1], [T`\to 2`, t2], [T`\to 4`, t4], [T`\to 8`, t8]]} />
      <Chip x={1330} y={420} start={wf(scene, 2, 'stay')} end={L4} color={VIO} soft size={56}>still 2</Chip>
      <Chip x={1330} y={290} start={wf(scene, 3, 'two')} color={GRN} soft size={56}>2 across</Chip>
      <Chip x={1330} y={420} start={wf(scene, 3, 'eight')} color={VIO} soft size={56}>8 down</Chip>
    </>
  );
};

const CV: View = { s: 40, bx: 300, by: 790 };
const CountScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const v: View = { s: 40, bx: 640 - 340 * ease(f, 0, 36), by: 790 };
  const tr = wf(scene, 1, 'make');
  const tc = wf(scene, 2, 'make');
  const g = 7 * ease(f, wf(scene, 4, 'opens'), 22);
  const six = f >= L6;
  const fill = (i: number, j: number) => {
    if (six) return 'rgba(33,196,93,0.28)';
    if (f >= L2 && f < L3) return f >= tr + 14 * j ? (j % 2 ? VT2 : GT) : undefined;
    if (f >= L3 && f < L4) return f >= tc + 6 * i ? (i % 2 ? VT2 : GT) : undefined;
    return undefined;
  };
  const tR = wf(scene, 3, 'rectangle');
  const t27 = wf(scene, 5, 'twenty-seven');
  const A = wf(scene, 0, 'one', 0, 0, 0), t1 = wf(scene, 0, 'cut'), t2c = wf(scene, 0, 'extra');
  return (
    <>
      <Fr>
        <Sheet v={v} lines={linesOf(DOWNS, ACROSS)} allD={DOWNS} allA={ACROSS} g={g} fill={fill} hl={f >= L4 && f < L5 ? [4, 1] : undefined} hlT={tR} op={1 - 0.65 * (ease(f, 40, 10) * (1 - ease(f, L2 - 8, 14)))} />
      </Fr>
      <Chip x={1000} y={170} start={A} end={L2} color={VIO} soft size={52}>1 cut</Chip>
      <Chip x={1240} y={170} start={wf(scene, 0, 'two')} end={L2} color={GRN} soft size={52}>2 pieces</Chip>
      <Chip x={1530} y={170} start={wf(scene, 0, 'adds')} end={L2} color={OK} size={52}>+1</Chip>
      <Win from={40} to={L2}>
        <RibbonScene t1={t1} t2={t2c} />
      </Win>
      <EqSplit x={1000} y={230} size={64} parts={[[T`2 + 1 =`, wf(scene, 1, 'plus', 0, -4)], [T`3`, wf(scene, 1, 'three')], [W('rows'), wf(scene, 1, 'rows')]]} />
      <EqSplit x={1000} y={320} size={64} parts={[[T`8 + 1 =`, wf(scene, 2, 'plus', 0, -6)], [T`9`, wf(scene, 2, 'nine')], [W('columns'), wf(scene, 2, 'columns')]]} />
      <Eq x={1000} y={430} start={wf(scene, 3, 'three')} end={wf(scene, 4, 'pieces')} tex={T`3 \times 9`} size={76} />
      <Eq x={1000} y={430} start={wf(scene, 4, 'pieces')} end={L6} tex={T`3 \times 9 = ?`} size={76} />
      <Eq x={1000} y={430} start={t27} tex={T`3 \times 9 = 27`} size={84} color={OK} />
      <ChoiceRow x={1000} y={720} size={52} start={L5} greenAt={t27} />
      <Confetti x={1680} y={500} start={t27} seed={27} />
      <Badge x={1680} y={500} value="27" start={t27} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};
const RibbonScene: React.FC<{ t1: number; t2: number }> = ({ t1, t2 }) => (
  <>
    <Ribbon x={1000} y={270} w={800} h={100} cuts={[[0.4, t1], [0.72, t2]]} />
  </>
);

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const v = CV;
  const X = (x: number) => v.bx + x * v.s;
  const Y = (y: number) => v.by + (y - 16) * v.s;
  const tA1 = wf(scene, 1, 'across'), tA2 = wf(scene, 1, 'across', 0, 0, 1);
  const t0 = wf(scene, 2, 'crosses');
  const pops = [wf(scene, 3, 'three'), ...DOWNS.slice(1).map((_, i) => wf(scene, 3, 'eight') + i * 11)];
  const lines: Line2[] = [
    { k: 'a', v: 3, t: tA1, dur: 16 }, { k: 'a', v: 13, t: tA2, dur: 16 }, { k: 'd', v: 0.7, t: t0, dur: 20 },
    ...DOWNS.slice(1).map((x, i): Line2 => ({ k: 'd', v: x, t: pops[i + 1], dur: 9 })),
  ];
  const bands: [number, number][] = [[0, 3], [3, 13], [13, 16]];
  const tBand = wf(scene, 2, 'all');
  const dots = ease(f, wf(scene, 2, 'both'), 8);
  // inset square with slanted cuts
  const IX = 1250, IY = 400, IS = 340;
  const sl = (x0: number, y0: number, x1: number, y1: number, t: number, key: string) => {
    const p = ease(f, t, 16);
    return p > 0 ? <line key={key} x1={IX + x0} y1={IY + y0} x2={IX + x0 + (x1 - x0) * p} y2={IY + y0 + (y1 - y0) * p} stroke={RED} strokeWidth={6} /> : null;
  };
  const tX = wf(scene, 6, 'crosses');
  return (
    <>
      <Fr>
        <Sheet v={v} lines={lines} allD={[]} allA={[]} />
        {bands.map(([a, b], i) => f >= tBand + 8 * i && f < L4 ? <rect key={i} x={X(0)} y={Y(a)} width={16 * v.s} height={(b - a) * v.s} fill={i % 2 ? VT2 : GT} opacity={ease(f, tBand + 8 * i, 8)} /> : null)}
        {f >= L3 && f < L4 && [3, 13].map((y) => <circle key={y} cx={X(0.7)} cy={Y(y)} r={13} fill={AMB} stroke="#fff" strokeWidth={3} opacity={dots} />)}
        {f >= L6 && (
          <g opacity={ease(f, wf(scene, 5, 'cuts'), 10)}>
            <rect x={IX} y={IY} width={IS} height={IS} fill={PAPER} stroke="#333" strokeWidth={3} />
            {sl(0, 90, IS, 150, wf(scene, 5, 'cuts'), 'c1')}
            {sl(60, 0, 120, IS, wf(scene, 5, 'neat') - 4, 'c2')}
            {f >= L7 && sl(0, 230, IS, 40, wf(scene, 6, 'each', 0, 0), 'c3')}
            {f >= tX && [[168, 123.6], [94, 170.5]].map(([a, b], i) => <circle key={i} cx={IX + a} cy={IY + b} r={14 + 8 * Math.max(0, 1 - (f - tX) / 20)} fill={AMB} stroke="#fff" strokeWidth={3} />)}
          </g>
        )}
      </Fr>
      <Label x={1000} y={170} center={false} start={wf(scene, 0, 'one')} end={L3} size={52} color={C.muted}>pieces</Label>
      <Count x={1000} y={235} end={L3} steps={[['1', wf(scene, 0, 'one')], ['2', wf(scene, 1, 'two')], ['3', wf(scene, 1, 'three')]]} />
      <Chip x={1000} y={200} start={wf(scene, 2, 'three')} end={L4} color={GRN} soft size={56}>3 rows</Chip>
      {pops.map((t, i) => <Label key={i} x={X(DOWNS[i])} y={794} start={t} end={t + 16} size={52} weight={900} color={OK}>+3</Label>)}
      <EqSplit x={1000} y={260} size={80} end={L5} lastColor={OK} parts={[[T`8 \times 3 =`, wf(scene, 3, 'eight', 0, 0, 1)], [T`24`, wf(scene, 3, 'twenty-four')]]} />
      <EqSplit x={1000} y={260} size={80} end={L6} lastColor={OK} parts={[[T`3 + 24 =`, wf(scene, 4, 'three')], [T`27`, wf(scene, 4, 'twenty-seven')]]} />
      <Chime start={lineEnd(scene, 4)} />
      <Chip x={1000} y={170} start={wf(scene, 5, 'when')} color={VIO} size={56}>When to use it</Chip>
      <Chip x={1000} y={270} start={wf(scene, 5, 'cuts')} end={L7} color={VIO} soft size={52}>Cuts not a neat grid</Chip>
      <Label x={1000} y={260} center={false} w={860} start={wf(scene, 6, 'each')} size={50} weight={800}>Each new edge-to-edge cut: +1, plus 1 per earlier cut it crosses</Label>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; end: number; head: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8) * (1 - 0.6 * ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 28, top: 10, fontSize: 56, fontWeight: 900, color: RED }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const tr = wf(scene, 1, 'cuts');
  const tr2 = wf(scene, 5, 'but');
  return (
    <>
      <TCard x={50} y={130} w={900} h={400} start={wf(scene, 0, 'choice')} end={L3} head="A · 16">
        <EqSplit x={28} y={90} size={64} parts={[[T`2 \times 8`, wf(scene, 0, 'two')], [T`= 16`, wf(scene, 0, 'eight')]]} />
        <Chip x={28} y={200} start={wf(scene, 0, 'but')} color={RED} soft size={50}>lines, not pieces</Chip>
        <Win from={tr - 6} to={INF}>
          <Ribbon x={510} y={110} w={330} h={64} cuts={[[0.33, tr], [0.66, tr + 10]]} />
        </Win>
        <Label x={510} y={195} center={false} start={wf(scene, 1, 'three')} size={48} color={C.ink}>2 cuts, 3 pieces</Label>
        <Chip x={28} y={280} start={wf(scene, 1, 'one', 0, 0, 0)} color={GRN} soft size={50}>2 + 1</Chip>
        <Chip x={290} y={280} start={wf(scene, 1, 'direction')} color={GRN} soft size={50}>8 + 1</Chip>
      </TCard>
      <TCard x={990} y={130} w={880} h={400} start={wf(scene, 2, 'choice')} end={L4} head="C · 18">
        <EqSplit x={28} y={100} size={64} parts={[[T`2 \times (8 + 1)`, wf(scene, 2, 'eight', 0, -8)], [T`= 2 \times 9`, wf(scene, 2, 'two')], [T`= 18`, wf(scene, 2, 'nine', 0, 10)]]} />
        <Ring x={6} y={88} w={82} h={92} start={wf(scene, 2, 'two')} />
        <Label x={28} y={220} center={false} start={wf(scene, 2, 'two', 0, 6)} size={52} color={RED}>forgot +1 on the 2</Label>
      </TCard>
      <TCard x={50} y={550} w={900} h={300} start={wf(scene, 3, 'choice')} end={L5} head="D · 24">
        <EqSplit x={28} y={100} size={64} parts={[[T`(2 + 1) \times 8`, wf(scene, 3, 'two')], [T`= 3 \times 8`, wf(scene, 3, 'three')], [T`= 24`, wf(scene, 3, 'eight', 0, 10)]]} />
        <Ring x={326} y={100} w={76} h={86} start={wf(scene, 3, 'three')} />
        <Label x={28} y={220} center={false} start={wf(scene, 3, 'three', 0, 6)} size={52} color={RED}>forgot +1 on the 8</Label>
      </TCard>
      <TCard x={990} y={550} w={880} h={300} start={wf(scene, 4, 'choice')} end={INF} head="B · 17">
        <EqSplit x={28} y={90} size={64} parts={[[T`2 \times 8`, wf(scene, 4, 'two')], [T`+ 1`, wf(scene, 4, 'plus')], [T`= 17`, wf(scene, 4, 'plus', 0, 12)]]} />
        <Strike x={20} y={132} w={480} start={tr2} />
        <EqSplit x={28} y={190} size={60} color={OK} parts={[[T`(2 + 1) \times (8 + 1)`, wf(scene, 5, 'belongs')]]} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VV: View = { s: 24, bx: 330, by: 780 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const fx = [44, 76], fy = [122, 168, 214];
  const prog = [ease(f, fx[0], 14), ease(f, fx[1], 14), ease(f, fy[0], 14), ease(f, fy[1], 14), ease(f, fy[2], 14)];
  const z = ease(f, L2 - 6, 24), zf = ease(f, 30, 200);
  const v: View = { s: 24 + 16 * zf + 40 * z, bx: VV.bx - 180 * zf, by: VV.by - 180 * zf };
  const tA = wf(scene, 1, 'side'), tD = wf(scene, 1, 'top');
  const rev = { a: ease(f, tA, 16), d: ease(f, tD, 16) };
  const Y = (y: number) => v.by + (y - 16) * v.s;
  const X = (x: number) => v.bx + x * v.s;
  return (
    <>
      <Fr><Paper cfg={VAR} v={v} prog={prog} cuts={VCUTS_ALL} rev={rev} id="var" /></Fr>
      <Scis x={v.bx + 4 * v.s * rev.a} y={Y(15.4) - 40} rot={-20} o={(1 - ease(f, tA + 18, 8)) * ease(f, tA - 4, 6)} />
      <Scis x={X(1.3) + 36} y={Y(14) + 2 * v.s * rev.d - 16} rot={90} o={(1 - ease(f, tD + 18, 8)) * ease(f, tD - 4, 6)} />
      <VCard x={900} y={140} w={980} sz={46} />
      <Chip x={60} y={130} start={wf(scene, 0, 'sixteen')} end={L2} color={VIO} soft size={50}>16 × 16</Chip>
      <Chip x={60} y={215} start={fx[0]} end={L2} color={GRN} soft size={50}>right onto left: twice</Chip>
      <Chip x={60} y={300} start={fy[0]} end={L2} color={GRN} soft size={50}>top onto bottom: 3 times</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={170} w={1240} sz={46} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const AV: View = { s: 40, bx: 300, by: 790 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const k0 = wf(scene, 1, 'undoing');
  const a2 = wf(scene, 1, 'two'), a4 = wf(scene, 1, 'four'), a8 = wf(scene, 1, 'eight');
  const s2 = a2 + 2, e2 = Math.max(a4, a2 + 22);
  // three unfolds, one after another, each ending on its word
  const u1 = 1 - ease(f, k0, a2 - k0), u2 = 1 - ease(f, s2, e2 - s2), u3 = 1 - ease(f, a8 - 22, 22);
  const d2 = wf(scene, 2, 'two'), d4 = wf(scene, 2, 'four');
  const prog = [1 - ease(f, d4 - 22, 22), 1 - ease(f, d2 - 14, 22), u3, u2, u1];
  const flashY = (y: number) => (y === 15.4 || y === 12.6 ? a2 : y === 8.6 || y === 11.4 ? e2 : a8);
  const flashX = (x: number) => (x === 1.3 || x === 6.7 ? d2 : d4);
  const cuts: Cut[] = [...VDOWNS.map((x): Cut => ({ k: 'd', v: x, fl: flashX(x) })), ...VACROSS.map((y): Cut => ({ k: 'a', v: y, fl: flashY(y) }))];
  const X = (x: number) => AV.bx + x * AV.s;
  const Y = (y: number) => AV.by + (y - 16) * AV.s;
  const ys = [0, ...VACROSS, 16], xs = [0, ...VDOWNS, 16];
  const tRow = wf(scene, 3, 'nine'), tCol = wf(scene, 3, 'five');
  const t45 = wf(scene, 5, 'forty-five');
  return (
    <>
      <Fr>
        <Paper cfg={VAR} v={AV} prog={prog} cuts={cuts} id="vans" cr={1 - ease(f, L3, 12)} />
        {f >= L3 && f < tCol && ys.slice(0, -1).map((y, j) => f >= tRow + 3 * j ? <rect key={j} x={X(0)} y={Y(y)} width={16 * AV.s} height={(ys[j + 1] - y) * AV.s} fill={j % 2 ? VT2 : GT} opacity={ease(f, tRow + 3 * j, 6)} /> : null)}
        {f >= tCol && f < L4 && xs.slice(0, -1).map((x, i) => f >= tCol + 4 * i ? <rect key={i} x={X(x)} y={Y(0)} width={(xs[i + 1] - x) * AV.s} height={16 * AV.s} fill={i % 2 ? VT2 : GT} opacity={ease(f, tCol + 4 * i, 6)} /> : null)}
      </Fr>
      <Label x={1000} y={170} center={false} start={wf(scene, 1, 'undoing')} end={L3} size={48} color={C.muted}>lines across</Label>
      <EqSplit x={1000} y={225} size={76} end={L3} parts={[[T`2`, a2], [T`\to 4`, e2], [T`\to 8`, a8]]} />
      <Label x={1000} y={330} center={false} start={d2 - 6} end={L3} size={48} color={C.muted}>lines down</Label>
      <EqSplit x={1000} y={385} size={76} end={L3} parts={[[T`2`, d2], [T`\to 4`, d4]]} />
      <EqSplit x={1000} y={400} size={64} parts={[[T`8 + 1 =`, wf(scene, 3, 'make', 0, -6)], [T`9`, tRow], [W('rows'), wf(scene, 3, 'rows')]]} />
      <EqSplit x={1000} y={490} size={64} parts={[[T`4 + 1 =`, wf(scene, 3, 'make', 0, -6, 1)], [T`5`, tCol], [W('columns'), wf(scene, 3, 'columns')]]} />
      <Eq x={1000} y={610} start={L4} end={L5} tex={T`9 \times 5 = ?`} size={80} />
      <Eq x={1000} y={610} start={t45} tex={T`9 \times 5 = 45`} size={84} color={OK} />
      <Confetti x={1660} y={620} start={t45} seed={45} />
      <Badge x={1660} y={620} value="45" start={t45} />
      <Label x={1660} y={760} start={t45 + 6} size={52} weight={900} color={OK}>pieces</Label>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const tD = wf(scene, 0, 'double'), tS = wf(scene, 0, 'stretch');
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'undo')} end={L2} size={74} weight={900}>Undo one fold at a time</Label>
      <Chip x={450} y={680} center start={tD} end={L2} color={GRN} size={52}>parallel to the crease: DOUBLE</Chip>
      <Chip x={1440} y={680} center start={tS} end={L2} color={VIO} size={56}>across it: STRETCH</Chip>
      <Fr>
        <g opacity={ease(f, tD, 10) * (1 - ease(f, L2 - 7, 7))}>
          <rect x={300} y={330} width={240} height={280} fill={PAPER} stroke="#333" strokeWidth={3} />
          <line x1={420} y1={320} x2={420} y2={620} stroke={GREY} strokeWidth={4} strokeDasharray="12 9" />
          <line x1={370} y1={330} x2={370} y2={610} stroke={RED} strokeWidth={7} />
          <line x1={470} y1={330} x2={470} y2={610} stroke={RED} strokeWidth={7} opacity={ease(f, tD + 8, 10)} />
        </g>
        <g opacity={ease(f, tS, 10) * (1 - ease(f, L2 - 7, 7))}>
          <rect x={1220} y={330} width={440} height={280} fill={PAPER} stroke="#333" strokeWidth={3} />
          <line x1={1440} y1={320} x2={1440} y2={620} stroke={GREY} strokeWidth={4} strokeDasharray="12 9" />
          <line x1={1220} y1={470} x2={1220 + 440 * ease(f, tS + 4, 16)} y2={470} stroke={RED} strokeWidth={7} />
        </g>
      </Fr>
      <Label x={960} y={200} start={wf(scene, 1, 'then')} end={L3 + 400} size={70} weight={900} color={GRN}>Count the lines each way</Label>
      <Chip x={960} y={330} center start={wf(scene, 1, 'add')} end={L3 + 400} color={VIO} soft size={64}>add 1 to each</Chip>
      <Chip x={960} y={470} center start={wf(scene, 1, 'multiply')} end={L3 + 400} color={GRN} size={64}>multiply</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun unfolding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-stack': Stack,
  'sol1-topfold': TopFold,
  'sol1-sidefolds': SideFolds,
  'sol1-count': CountScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the folded stack with its two cuts over a faint ghost of the sheet (creases only). No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Open It', <span key="u" style={{ color: RED }}>Up?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Fr w={640} h={600}>
        <Paper cfg={MAIN} v={{ s: 25, bx: 40, by: 500 }} prog={[0, 0, 0, 0]} id="thost" op={0.55} />
        <Paper cfg={MAIN} v={{ s: 62, bx: 390, by: 560 }} prog={FOLDED} cuts={CUTS_ALL} edges={4} id="thumb" />
      </Fr>
      <div style={{ position: 'absolute', left: 332, top: 300, fontSize: 96, lineHeight: '96px', color: '#444', transform: 'rotate(-30deg)', textShadow: '0 3px 8px rgba(30,40,80,0.25)' }}>✂</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void AbsoluteFill;
void Audio;
void VV;
void QV;
void Tex;
