import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-eight-chairs-one-step';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);


const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // #0cc281
const OK = C.green; // #21c45d
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GREY = '#c4cad8';
const rad = (d: number) => (d * Math.PI) / 180;

// ---------- timing ----------
/** Frame (scene-relative) where `phrase` is spoken in line i, estimated from its place in the text. */
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length))) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));

// ---------- html building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>{children}</div>
  );
};
/** A white card with a coloured border; children are laid out inside. */
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * (value.length > 2 ? 0.85 : 1), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Cross: React.FC<{ x: number; y: number; size: number; start: number; end?: number }> = ({ x, y, size, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ease(f, start, 8);
  const b = ease(f, start + 6, 8);
  const h = size / 2;
  return (
    <g opacity={1 - ease(f, end - 7, 7)} stroke={RED} strokeWidth={12} strokeLinecap="round">
      <line x1={x - h} y1={y - h} x2={x - h + size * a} y2={y - h + size * a} />
      <line x1={x + h} y1={y - h} x2={x + h - size * b} y2={y - h + size * b} />
    </g>
  );
};

// ---------- figure: the round table (n chairs, clockwise numbering from the top) ----------
const KIDS = ['#ef6b6b', '#f59f0a', '#d9b800', '#21b45d', '#2bb5c9', '#3c83f6', '#7b61ff', '#d95fb5'];
const ang = (n: number, k: number) => -90 + (360 / n) * (k - 1);
const pt = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

/** A token key: from frame `f` on, the child glides to `seat` (unwrapped chair number) with radial offset `off`. */
type TK = { f: number; seat: number; off?: number; dur?: number; lane?: number };
type Link = { a: number; b?: number; start: number; end?: number; color?: string; w?: number; ghostUntil?: number; cross?: number; glow?: boolean; r?: number; m?: number; ticks?: boolean; pulse?: boolean };
type Arr = { from: number; to: number; start: number; end?: number; color?: string; r?: number; w?: number; color2?: string; c2at?: number };
type Mk = { k: number; text: string; start: number; end?: number; color?: string; size?: number; r?: number; da?: number };
type Hi = { k: number; color: string; start: number; end?: number; dashed?: boolean };
type Fx = { start: number; dur: number; amp: number };

/** Swap pairs: a = left chair of the pair (a = n wraps to chair 1), swapped from `on` until `off`. */
const swapKeys = (n: number, pairs: { a: number; on: number; off?: number }[], dur = 12): Record<number, TK[]> => {
  const out: Record<number, TK[]> = {};
  const push = (c: number, k: TK) => { (out[c] ??= []).push(k); };
  for (const p of pairs) {
    const A = p.a, B = (p.a % n) + 1;
    const tb = B === 1 ? A - n : A;
    push(A, { f: p.on, seat: A + 1, dur, lane: 1 });
    push(B, { f: p.on, seat: tb, dur, lane: -1 });
    if (p.off !== undefined) {
      push(A, { f: p.off, seat: A, dur, lane: 1 });
      push(B, { f: p.off, seat: B, dur, lane: -1 });
    }
  }
  Object.values(out).forEach((v) => v.sort((x, y) => x.f - y.f));
  return out;
};
const mergeKeys = (...rs: Record<number, TK[]>[]): Record<number, TK[]> => {
  const out: Record<number, TK[]> = {};
  rs.forEach((r) => Object.entries(r).forEach(([c, v]) => { (out[+c] ??= []).push(...v); }));
  Object.values(out).forEach((v) => v.sort((x, y) => x.f - y.f));
  return out;
};

const tokState = (c: number, keys: TK[] | undefined, f: number) => {
  let s0 = c, o0 = 0, seat = c, off = 0;
  for (const k of keys ?? []) {
    if (f < k.f) break;
    const d = k.dur ?? 12;
    const p = Math.min(1, (f - k.f) / d);
    const e = p * p * (3 - 2 * p);
    const to = k.off ?? 0;
    seat = s0 + (k.seat - s0) * e;
    off = o0 + (to - o0) * e + (k.lane ?? 0) * Math.sin(Math.PI * p) * 30;
    if (p >= 1) { s0 = k.seat; o0 = to; seat = s0; off = o0; } else break;
  }
  return { seat, off };
};

const arcD = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(cx, cy, r, a0);
  const [x1, y1] = pt(cx, cy, r, a1);
  return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1} ${y1}`;
};

const Ring: React.FC<{
  n?: number; cx: number; cy: number; s?: number; mini?: boolean; appear?: number; vanish?: number;
  tokens?: Record<number, TK[]>; hideTok?: boolean; links?: Link[]; arrows?: Arr[]; marks?: Mk[]; hi?: Hi[]; fx?: Fx[]; center?: React.ReactNode;
}> = ({ n = 8, cx, cy, s = 1, mini = false, appear = -10, vanish = INF, tokens = {}, hideTok = false, links = [], arrows = [], marks = [], hi = [], fx = [], center }) => {
  const f = useCurrentFrame();
  const op = ease(f, appear, 8) * (1 - ease(f, vanish, 14));
  if (op <= 0) return null;
  const ns = mini ? 0 : s >= 0.8 ? 48 : Math.max(32, Math.round(60 * s));
  const CS = 92 * s;
  const tr = Math.max(34 * s, mini ? 7 : 0);
  const fxs = fx.reduce((m, e) => m + e.amp * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - e.start) / e.dur))), 1);
  const rr = (r: number) => r * s;
  return (
    <g opacity={op}>
      <circle cx={cx} cy={cy} r={165 * s} fill="#eef0f6" stroke={mini ? '#c9cfdd' : C.ink} strokeWidth={mini ? 2 : 4} />
      {center}
      {Array.from({ length: n }, (_, i) => {
        const k = i + 1;
        const [x, y] = pt(cx, cy, rr(295), ang(n, k));
        const h = hi.filter((e) => e.k === k && f >= e.start && f < (e.end ?? INF)).pop();
        const stroke = h ? h.color : '#aeb5c6';
        return (
          <g key={k}>
            <rect x={x - CS / 2} y={y - CS / 2} width={CS} height={CS} rx={16 * s} fill={h && !h.dashed ? `${h.color}22` : '#fff'} stroke={stroke} strokeWidth={h ? (mini ? 3 : 7) : mini ? 2 : 4} strokeDasharray={h?.dashed ? `${12 * s} ${10 * s}` : undefined} />
            {!mini && <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={ns} fontWeight={900} fill={C.ink}>{k}</text>}
          </g>
        );
      })}
      {links.map((l, i) => {
        if (f < l.start) return null;
        const end = l.end ?? INF;
        const b = l.b ?? l.a + 1;
        const m = l.m ?? 0;
        const a0 = ang(n, l.a) - m, a1 = ang(n, b) + m;
        const r = rr(l.r ?? 358);
        const w = l.w ?? Math.max(5, 14 * s);
        const col = l.color ?? GRN;
        let o = ease(f, l.start, 8);
        if (f >= end) o = l.ghostUntil !== undefined && f < l.ghostUntil ? 0.22 : 0;
        if (o <= 0) return null;
        const glow = l.glow ? 0.65 + 0.35 * Math.sin(f / 4) : 1;
        const tk = l.ticks === false ? 0 : rr(18);
        const [ax, ay] = pt(cx, cy, r, a0), [ax2, ay2] = pt(cx, cy, r - tk, a0);
        const [bx, by] = pt(cx, cy, r, a1), [bx2, by2] = pt(cx, cy, r - tk, a1);
        const [mx, my] = pt(cx, cy, r, (a0 + a1) / 2);
        const cs = ease(f, l.cross ?? INF, 8);
        const xs = rr(30);
        return (
          <g key={i} opacity={o * glow} stroke={col} strokeWidth={w} strokeLinecap="round" fill="none">
            {l.glow && <path d={arcD(cx, cy, r, a0, a1)} strokeWidth={w * 2.2} opacity={0.25} />}
            <path d={arcD(cx, cy, r, a0, a1)} />
            {tk > 0 && <path d={`M${ax2} ${ay2} L${ax} ${ay} M${bx2} ${by2} L${bx} ${by}`} />}
            {l.cross !== undefined && f >= l.cross && (
              <g stroke={RED} strokeWidth={Math.max(6, 12 * s)}>
                <line x1={mx - xs} y1={my - xs} x2={mx - xs + 2 * xs * cs} y2={my - xs + 2 * xs * cs} />
                <line x1={mx + xs} y1={my - xs} x2={mx + xs - 2 * xs * cs} y2={my - xs + 2 * xs * cs} />
              </g>
            )}
          </g>
        );
      })}
      {arrows.map((a, i) => {
        if (f < a.start || f >= (a.end ?? INF)) return null;
        const sg = a.to > a.from ? 1 : -1;
        const r = rr(a.r ?? 358);
        const d = (a.r ?? 358) < 300 ? 0 : 7;
        const a0 = ang(n, a.from) + sg * d, a1 = ang(n, a.to) - sg * d;
        const p = ease(f, a.start, 14);
        const col = a.c2at !== undefined && f >= a.c2at ? a.color2! : a.color ?? GRN;
        const w = a.w ?? Math.max(5, 12 * s);
        const aEnd = a0 + (a1 - a0) * p;
        const [ex, ey] = pt(cx, cy, r, a1);
        const tx = -Math.sin(rad(a1)) * sg, ty = Math.cos(rad(a1)) * sg;
        const nx = Math.cos(rad(a1)), ny = Math.sin(rad(a1));
        const hl = Math.max(14, 28 * s), hw = Math.max(9, 17 * s);
        return (
          <g key={i} stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={1 - ease(f, (a.end ?? INF) - 7, 7)}>
            <path d={arcD(cx, cy, r, a0, aEnd)} />
            {p > 0.8 && <path d={`M${ex - hl * tx + hw * nx} ${ey - hl * ty + hw * ny} L${ex} ${ey} L${ex - hl * tx - hw * nx} ${ey - hl * ty - hw * ny}`} />}
          </g>
        );
      })}
      {!hideTok && Array.from({ length: n }, (_, i) => {
        const c = i + 1;
        const { seat, off } = tokState(c, tokens[c], f);
        const [x, y] = pt(cx, cy, rr(208 + off), ang(n, seat));
        const sc = fxs;
        return (
          <g key={c} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={tr} fill={KIDS[(c - 1) % 8]} stroke="#fff" strokeWidth={mini ? 1.5 : 4} />
            {!mini && <text textAnchor="middle" dominantBaseline="central" fontSize={Math.round(44 * Math.min(1, s / 0.8 + 0.1))} fontWeight={900} fill="#fff" stroke="rgba(0,0,0,0.25)" strokeWidth={1}>{c}</text>}
          </g>
        );
      })}
      {marks.map((m, i) => {
        if (f < m.start || f >= (m.end ?? INF)) return null;
        const [x, y] = pt(cx, cy, rr(m.r ?? 408), ang(n, m.k) + (m.da ?? 0));
        const sz = m.size ?? 56;
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={sz} fontWeight={900} fill={m.color ?? OK} opacity={ease(f, m.start, 8) * (1 - ease(f, (m.end ?? INF) - 7, 7))} transform={`translate(${x} ${y}) scale(${pop(f, m.start)}) translate(${-x} ${-y})`}>{m.text}</text>
        );
      })}
    </g>
  );
};

// ---------- a straight row of chairs ----------
const RowFig: React.FC<{ x0: number; y0: number; labels: number[]; pitch?: number; size?: number; start?: number; end?: number; tokens?: boolean; mini?: boolean; swaps?: { i: number; start: number; end?: number; color?: string }[]; hi?: { i: number; color: string; start: number }[]; dead?: { start: number; label?: boolean } }> = ({ x0, y0, labels, pitch = 112, size = 92, start = 0, end = INF, tokens = true, mini = false, swaps = [], hi = [], dead }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const op = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const xs = (i: number) => x0 + i * pitch;
  const tr = size * 0.37;
  const m = labels.length;
  return (
    <g opacity={op}>
      {labels.map((k, i) => {
        const h = hi.filter((e) => e.i === i && f >= e.start).pop();
        const sw = swaps.some((e) => (e.i === i || e.i + 1 === i) && f >= e.start + 6 && f < (e.end ?? INF));
        const kid = sw ? (swaps.find((e) => (e.i === i || e.i + 1 === i) && f >= e.start + 6)!.i === i ? labels[i + 1] : labels[i - 1]) : k;
        return (
          <g key={i}>
            <rect x={xs(i) - size / 2} y={y0 - size / 2} width={size} height={size} rx={size * 0.17} fill="#fff" stroke={h ? h.color : '#aeb5c6'} strokeWidth={h ? 7 : mini ? 3 : 4} />
            {!mini && <text x={xs(i)} y={y0} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink}>{k}</text>}
            {mini && <text x={xs(i)} y={y0} textAnchor="middle" dominantBaseline="central" fontSize={size * 0.55} fontWeight={900} fill={C.ink}>{k}</text>}
            {tokens && (
              <g transform={`translate(${xs(i)} ${y0 + size * 0.95})`}>
                <circle r={tr} fill={KIDS[(kid - 1) % 8]} stroke="#fff" strokeWidth={3} />
                {!mini && <text textAnchor="middle" dominantBaseline="central" fontSize={38} fontWeight={900} fill="#fff">{kid}</text>}
              </g>
            )}
          </g>
        );
      })}
      {swaps.map((e, j) => {
        if (f < e.start) return null;
        const yy = y0 - size * 0.62;
        return <path key={j} d={`M${xs(e.i)} ${yy + 14} L${xs(e.i)} ${yy} L${xs(e.i + 1)} ${yy} L${xs(e.i + 1)} ${yy + 14}`} fill="none" stroke={e.color ?? GRN} strokeWidth={mini ? 6 : 10} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, e.start, 8) * (1 - ease(f, (e.end ?? INF) - 7, 7))} />;
      })}
      {dead && f >= dead.start && (() => {
        const xa = xs(0), xb = xs(m - 1), top = y0 - size * 0.62, hh = size * 1.1;
        const mx = (xa + xb) / 2, my = top - hh * 0.75;
        const cs = ease(f, dead.start + 6, 8);
        const q = size * 0.3;
        return (
          <g opacity={ease(f, dead.start, 8)}>
            <path d={`M${xa} ${top} C${xa} ${top - hh} ${xb} ${top - hh} ${xb} ${top}`} fill="none" stroke="#b3b9c9" strokeWidth={mini ? 4 : 7} strokeDasharray="14 12" strokeLinecap="round" />
            <g stroke={RED} strokeWidth={mini ? 7 : 12} strokeLinecap="round">
              <line x1={mx - q} y1={my - q} x2={mx - q + 2 * q * cs} y2={my - q + 2 * q * cs} />
              <line x1={mx + q} y1={my - q} x2={mx + q - 2 * q * cs} y2={my - q + 2 * q * cs} />
            </g>
          </g>
        );
      })()}
    </g>
  );
};

// ---------- panel pieces ----------
const PX = 1020; // right panel left edge
type Row = { a: string; b: string; at: number };
const Table: React.FC<{ rows: Row[]; start?: number; w?: number; y?: number }> = ({ rows, start = 0, w = 680, y = 110 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 24, padding: '8px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }}>
      <div style={{ height: 64, display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 800, color: C.muted, borderBottom: `3px solid ${C.line}` }}>
        <div style={{ width: 230 }}>swaps</div><div>seatings</div>
      </div>
      {rows.map((r, i) => {
        const on = f >= r.at;
        const p = on ? pop(f, r.at) : 0;
        return (
          <div key={i} style={{ height: 64, display: 'flex', alignItems: 'center', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', opacity: on ? 1 : 0 }}>
            <div style={{ width: 230, color: C.ink }}>{r.a}</div>
            <div style={{ color: GRN, fontWeight: 900, transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: '0 50%' }}>{r.b}</div>
          </div>
        );
      })}
    </div>
  );
};
const Count: React.FC<{ x: number; y: number; times: number[]; prefix?: string; size?: number; color?: string }> = ({ x, y, times, prefix = '×', size = 72, color = GRN }) => {
  const f = useCurrentFrame();
  const k = times.filter((t) => f >= t).length;
  if (k === 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{prefix}{k}</div>;
};
const CHOICES = ['4', '34', '47', '48', '49'];
const ChoiceRow: React.FC<{ x: number; y: number; appear: number[]; tick?: number; pulse?: number[]; fs?: number; trap?: Record<number, number> }> = ({ x, y, appear, tick, pulse = [], fs = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const on = tick !== undefined && f >= tick && i === 4;
        const pl = pulse[i] !== undefined ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 14))) : 1;
        return (
          <div key={i} style={{ opacity: ease(f, appear[i], 8), transform: `translateY(${(1 - ease(f, appear[i], 10)) * 16}px) scale(${on ? 1.1 : pl})`, background: on ? OK : '#fff', color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: fs, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: fs * 0.72 }}>{'ABCDE'[i]}</span>{c}{on && ' ✓'}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; marks?: number[] }> = ({ x, y, w, size, start, marks = [] }) => {
  const f = useCurrentFrame();
  const M = (i: number, t: React.ReactNode) => (marks[i] !== undefined ? <Mark on={marks[i]}>{t}</Mark> : t);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      <b>8 children</b> sit in 8 chairs around a round table. They all stand up and sit again, one child per chair.{' '}
      {M(0, 'Each child takes their own chair, or one of the 2 chairs next to it.')}{' '}
      {M(1, 'How many seatings are possible, counting the one where everyone is back in their own chair?')}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, w = 840, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} center={false} weight={900} w={w}>{children}</Label>
);

const RCX = 560, RCY = 470;

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wrong = tf(scene, 0, "It's wrong");
  const strike = ease(f, wrong, 10);
  return (
    <>
      <Svg><Ring cx={RCX} cy={RCY} /></Svg>
      <Label x={1440} y={170} start={4} size={60} color={C.muted}>The tempting answer</Label>
      <div style={{ position: 'absolute', left: 1110, top: 260, width: 660, textAlign: 'center', fontSize: 300, fontWeight: 900, color: RED, lineHeight: 1.1, transform: `scale(${pop(f, 6)})`, opacity: ease(f, 4, 6) }}>
        47?
        <div style={{ position: 'absolute', left: 40, top: 160, height: 24, width: 580 * strike, background: C.ink, borderRadius: 12, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />
      </div>
      <Label x={1440} y={640} start={wrong} size={84} color={RED} weight={900}>✗ wrong!</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ap = ['four', 'thirty-four', 'forty-seven', 'forty-eight', 'forty-nine'].map((w) => tf(scene, 5, w));
  const s = 0.88, cx = 440, cy = 450;
  return (
    <>
      <Svg>
        <Ring cx={cx} cy={cy} s={s}
          fx={[{ start: L(1, 0.1), dur: 40, amp: 0.18 }, { start: L(2, 0.25), dur: 55, amp: 0.4 }]}
          hi={[{ k: 1, color: AMB, start: L(3, 0.3) }]}
          arrows={[{ from: 1, to: 2, start: L(3, 0.3), color: GRN }, { from: 1, to: 0, start: L(3, 0.3), color: GRN }]}
          marks={[{ k: 8, text: '✓', start: L(3, 0.45) }, { k: 1, text: '✓', start: L(3, 0.55) }, { k: 2, text: '✓', start: L(3, 0.65) }]} />
      </Svg>
      <QCard x={830} y={100} w={1050} size={40} start={2} marks={[L(3, 0.0), L(4, 0.0)]} />
      <ChoiceRow x={830} y={640} appear={ap} pulse={ap} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Ring cx={RCX} cy={RCY}
          hi={[{ k: 8, color: AMB, start: L(1, 0.3) }, { k: 1, color: AMB, start: L(1, 0.3) }]}
          links={[{ a: 8, start: L(1, 0.3), color: AMB, glow: true }]} />
      </Svg>
      <Label x={1450} y={170} start={4} size={62} color={C.ink} weight={900}>move at most 1 chair</Label>
      <Chip x={1040} y={290} start={tf(scene, 0, 'left')} color={GRN} soft size={54}>left</Chip>
      <Chip x={1270} y={290} start={tf(scene, 0, 'right')} color={GRN} soft size={54}>right</Chip>
      <Chip x={1510} y={290} start={tf(scene, 0, 'not at all')} color={GRN} soft size={54}>stay</Chip>
      <Label x={1450} y={520} start={L(1, 0.35)} size={76} color={AMB} weight={900}>neighbors too!</Label>
      <Label x={1450} y={620} start={L(1, 0.5)} size={46} color={C.muted}>chair 8 and chair 1</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Ring cx={330} cy={450} s={0.78} /></Svg>
    <QCard x={660} y={100} w={660} size={34} start={0} />
    <ChoiceRow x={660} y={700} appear={[0, 0, 0, 0, 0]} fs={44} />
    <Countdown scene={scene} seconds={5} x={1650} y={470} tick={TICK} />
  </>
);

const KeyFollow: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = tf(scene, 0, 'Child one moves');
  const t2a = tf(scene, 1, 'child two'), t2b = tf(scene, 1, 'child eight');
  const t3 = tf(scene, 2, 'child two takes'), tsw = tf(scene, 2, 'just swapped'), undo = lineEnd(scene, 2) - 22;
  const t4 = tf(scene, 3, 'child eight takes'), t7a = tf(scene, 3, 'Only child seven'), m7 = lineEnd(scene, 3) - 18;
  const m = [L(4) + 8, L(4) + 38, L(4) + 68, L(4) + 98, L(4) + 128]; // children 6,5,4,3,2
  const t6 = L(5, 0.02);
  const K = (f: number, seat: number, off = 0, dur = 16): TK => ({ f, seat, off, dur });
  const tokens: Record<number, TK[]> = {
    1: [K(t1, 2)],
    2: [K(t1, 2, 215), K(t3, 1), K(undo, 2, 215), K(m[4], 3)],
    8: [K(t4, 9)],
    7: [K(m7, 8)],
    6: [K(m[0], 7)], 5: [K(m[1], 6)], 4: [K(m[2], 5)], 3: [K(m[3], 4)],
  };
  const c2: Pick<Arr, 'color' | 'color2' | 'c2at'> = { color: AMB, color2: GRN, c2at: t6 };
  const arrows: Arr[] = [
    { from: 1, to: 2, start: t1, ...c2 },
    { from: 2, to: 1, start: t2a, end: t3, color: AMB },
    { from: 8, to: 9, start: t2b, ...c2 },
    { from: 7, to: 8, start: t7a, ...c2 },
    { from: 6, to: 7, start: m[0] - 4, ...c2 },
    { from: 5, to: 6, start: m[1] - 4, ...c2 },
    { from: 4, to: 5, start: m[2] - 4, ...c2 },
    { from: 3, to: 4, start: m[3] - 4, ...c2 },
    { from: 2, to: 3, start: m[4] - 4, ...c2 },
  ];
  const dash = (k: number, a: number, b: number): Hi => ({ k, color: '#9aa3b8', dashed: true, start: a, end: b });
  const hi: Hi[] = [
    dash(1, t1 + 8, t3 + 8), dash(1, undo + 10, t4 + 14),
    dash(8, t4 + 8, m7 + 14), dash(7, m7 + 4, m[0] + 14), dash(6, m[0] + 4, m[1] + 14), dash(5, m[1] + 4, m[2] + 14), dash(4, m[2] + 4, m[3] + 14), dash(3, m[3] + 4, m[4] + 14),
  ];
  return (
    <>
      <Svg>
        <Ring cx={RCX} cy={RCY} tokens={tokens} arrows={arrows} hi={hi}
          links={[{ a: 1, start: tsw, end: undo, color: OK, r: 396, w: 14 }]}
          marks={[{ k: 1, text: '?', r: 208, size: 76, color: AMB, start: L(1), end: t3 }, { k: 1, text: '?', r: 208, size: 76, color: AMB, start: undo + 10, end: t4 + 6 }]} />
      </Svg>
      <Label x={RCX + 290} y={50} start={tsw} end={undo} size={56} color={OK} weight={900}>swap</Label>
      <Label x={RCX} y={RCY - 30} start={t6 + 10} size={150} color={GRN} weight={900}>↻</Label>
      <Tag x={1050} y={120} start={t1} color={C.ink}>Child 1 steps into chair 2.</Tag>
      <Tag x={1050} y={215} start={L(1)} color={AMB}>Chair 1 is empty. Who fits? Only child 2 or child 8.</Tag>
      <Tag x={1050} y={380} start={tsw} color={OK}>Child 2: just a swap.</Tag>
      <Tag x={1050} y={470} start={t4} color={C.ink}>Child 8: chair 8 is empty, so child 7 fills it.</Tag>
      <Tag x={1050} y={635} start={L(4)} color={C.ink}>…and on around the ring.</Tag>
      <Tag x={1050} y={730} start={t6} color={GRN} size={72}>full shift ↻</Tag>
    </>
  );
};

const KeyTwo: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tCW = tf(scene, 1, 'Clockwise'), tCCW = tf(scene, 1, 'counterclockwise'), tEnd = L(2, 0.1);
  const ring = (dir: 1 | -1, start: number, end: number, color: string, step: number): Arr[] =>
    Array.from({ length: 8 }, (_, k) => (dir > 0 ? { from: k + 1, to: k + 2, start: start + k * step, end, color } : { from: k + 2, to: k + 1, start: start + k * step, end, color }));
  const ex = swapKeys(8, [{ a: 1, on: L(2, 0.45) }, { a: 4, on: L(2, 0.45) }]);
  const mini = (cx: number, cy: number, s: number, extra: Omit<React.ComponentProps<typeof Ring>, 'cx' | 'cy'>) => <Ring cx={cx} cy={cy} s={s} mini {...extra} />;
  return (
    <>
      <Svg>
        <Ring cx={RCX} cy={RCY} tokens={ex}
          arrows={[...ring(-1, L(0, 0.08), tCW, VIO, 5), ...ring(1, tCW, tCCW, GRN, 4), ...ring(-1, tCCW, tEnd, VIO, 4)]}
          links={[{ a: 1, start: L(2, 0.45), color: OK }, { a: 4, start: L(2, 0.45), color: OK }]} />
      </Svg>
      <Label x={RCX} y={RCY - 50} start={L(0, 0.1)} end={tCW} size={130} color={VIO} weight={900}>↺</Label>
      <Label x={RCX} y={RCY - 50} start={tCW} end={tCCW} size={130} color={GRN} weight={900}>↻</Label>
      <Label x={RCX} y={RCY - 50} start={tCCW} end={tEnd} size={130} color={VIO} weight={900}>↺</Label>
      <Box x={PX} y={110} w={860} h={230} start={L(1, 0.15)} color={GRN}>
        <div style={{ marginTop: 52 }}>Shift ↻ or ↺ = 2</div>
      </Box>
      <Box x={PX} y={370} w={860} h={470} start={L(2, 0.2)} color={VIO}>
        <div>Swaps that don't touch</div>
      </Box>
      <Svg>
        {mini(1630, 225, 0.2, { appear: tCW, arrows: ring(1, tCW + 4, INF, GRN, 3) })}
        {mini(1790, 225, 0.2, { appear: tCCW, arrows: ring(-1, tCCW + 4, INF, VIO, 3) })}
        <Ring cx={1230} cy={595} s={0.34} mini appear={L(2, 0.35)} tokens={ex} links={[{ a: 1, start: L(2, 0.45), color: OK }, { a: 4, start: L(2, 0.45), color: OK }]} />
        <Ring cx={1680} cy={595} s={0.34} mini appear={L(2, 0.6)} links={[{ a: 1, start: L(2, 0.65), color: RED }, { a: 2, start: L(2, 0.65), color: RED, cross: L(2, 0.8) }]} />
      </Svg>
      <Label x={1230} y={715} start={L(2, 0.45)} size={44} color={OK}>(1–2) (4–5) ✓</Label>
      <Label x={1680} y={715} start={L(2, 0.65)} size={44} color={RED}>(1–2) (2–3) ✗</Label>
      <Label x={1680} y={765} start={L(2, 0.8)} size={44} color={RED}>child 2 is in both</Label>
      <Tag x={1630} y={394} start={L(3, 0.4)} color={VIO} size={40} w={240}>How many?</Tag>
    </>
  );
};

const SolSmall: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const a0 = L(2) + 14, gap = 17;
  const pairs = Array.from({ length: 8 }, (_, i) => ({ a: i + 1, on: a0 + gap * i, off: a0 + gap * i + 10 }));
  const links: Link[] = pairs.map((p) => ({ a: p.a, start: p.on, end: p.off + 4, ghostUntil: INF }));
  return (
    <>
      <Svg><Ring cx={RCX} cy={RCY} tokens={swapKeys(8, pairs, 8)} links={links} /></Svg>
      <Table rows={[{ a: '0', b: '1', at: tf(scene, 1, "That's one") }, { a: '1', b: '8', at: tf(scene, 2, 'So eight') }]} />
      <Count x={PX} y={400} times={pairs.map((p) => p.on)} size={96} />
      <Tag x={PX + 220} y={430} start={pairs[0].on} color={C.muted} size={44}>neighbor pairs</Tag>
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = L(0, 0.35), tA = tf(scene, 1, 'that pair'), tB = tf(scene, 1, 'two beside');
  const links: Link[] = [
    { a: 1, start: t1, end: tA, color: OK },
    { a: 1, start: tA, color: RED, cross: tA + 4 },
    { a: 8, start: tB, color: RED, cross: tB + 4 },
    { a: 2, start: tB + 8, color: RED, cross: tB + 12 },
    ...[3, 4, 5, 6, 7].map((a, i): Link => ({ a, start: L(2, 0.0) + i * 6, color: '#52d9a3', glow: true, w: 18, m: -4 })),
  ];
  return (
    <>
      <Svg><Ring cx={RCX} cy={RCY} tokens={swapKeys(8, [{ a: 1, on: t1 }])} links={links} /></Svg>
      <Table w={720} rows={[{ a: '0', b: '1', at: 0 }, { a: '1', b: '8', at: 0 }, { a: '2', b: '8 × 5 ÷ 2 = 20', at: tf(scene, 3, 'is twenty') }]} />
      <Chip x={PX} y={470} start={t1} color={GRN} soft size={52}>8 choices</Chip>
      <Tag x={PX} y={570} start={tf(scene, 2, 'eight minus three')} color={C.ink} size={64}>8 − 3 = 5</Tag>
      <Tag x={PX} y={680} start={tf(scene, 2, 'counted twice')} color={AMB} size={46}>counted twice: (A, B) = (B, A)</Tag>
    </>
  );
};

const SolThree: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = L(0, 0.4), B = L(3), Cc = L(4);
  const tokens = swapKeys(8, [
    { a: 2, on: A, off: B }, { a: 3, on: B + 12, off: Cc }, { a: 2, on: Cc + 12 },
    { a: 5, on: A }, { a: 7, on: A },
  ]);
  const links: Link[] = [
    { a: 2, start: A, end: B }, { a: 3, start: B + 12, end: Cc }, { a: 2, start: Cc + 12 }, { a: 5, start: A }, { a: 7, start: A },
    { a: 2, b: 3, m: 16, r: 392, color: VIO, ticks: false, start: L(1, 0.35), end: B, w: 12 },
    { a: 5, b: 8, m: 16, r: 392, color: VIO, ticks: false, start: L(1, 0.35), end: B, w: 12 },
  ];
  const star = (k: number, a: number, b?: number): Mk => ({ k, text: '★', color: AMB, size: 60, start: a, end: b, da: k === 1 ? 10 : 0 });
  const marks = [star(1, L(0, 0.15)), star(4, L(0, 0.15), B), star(2, B + 4, Cc), star(4, Cc + 4)];
  return (
    <>
      <Svg><Ring cx={RCX} cy={RCY} tokens={tokens} links={links} marks={marks} /></Svg>
      <Label x={RCX + 388} y={RCY - 240} start={L(1, 0.4)} end={B} size={42} color={VIO} weight={900}>even</Label>
      <Label x={RCX - 420} y={RCY + 190} start={L(1, 0.4)} end={B} size={52} color={VIO} weight={900}>even</Label>
      <Table rows={[{ a: '0', b: '1', at: 0 }, { a: '1', b: '8', at: 0 }, { a: '2', b: '20', at: 0 }, { a: '3', b: '8 + 8 = 16', at: tf(scene, 5, 'Sixteen') }]} />
      <Tag x={PX} y={490} start={L(0, 0.2)} color={AMB} size={44}>★ = stays put</Tag>
      <Tag x={PX} y={570} start={tf(scene, 2, 'zero and six')} color={C.ink} size={60}>6 = 0 + 6 or 2 + 4</Tag>
      <Tag x={PX} y={665} start={B + 14} end={Cc} color={C.ink} size={46}>stay 1, 2: (3,4) (5,6) (7,8)</Tag>
      <Tag x={PX} y={735} start={tf(scene, 3, 'eight ways')} end={Cc} color={GRN} size={72}>× 8</Tag>
      <Tag x={PX} y={830} start={tf(scene, 3, 'eight ways')} end={Cc} color={C.muted} size={46}>first stay-put chair: 8 choices</Tag>
      <Tag x={PX} y={665} start={Cc + 14} color={C.ink} size={46}>stay 1, 4: (2,3) (5,6) (7,8)</Tag>
      <Tag x={PX} y={735} start={tf(scene, 4, 'eight more')} color={GRN} size={72}>× 8</Tag>
      <Tag x={PX} y={830} start={tf(scene, 4, 'eight more')} color={C.muted} size={46}>first stay-put chair: 8 choices</Tag>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tA = tf(scene, 0, 'chair one'), tB = tf(scene, 0, 'chair two');
  const evens = [1, 3, 5, 7], odds = [2, 4, 6, 8];
  const end = lineEnd(scene, 2) + 8;
  return (
    <>
      <Svg>
        <Ring cx={265} cy={450} s={0.62} tokens={swapKeys(8, evens.map((a) => ({ a, on: tA })))} links={evens.map((a) => ({ a, start: tA }))} />
        <Ring cx={770} cy={450} s={0.62} tokens={swapKeys(8, odds.map((a) => ({ a, on: tB })))} links={odds.map((a) => ({ a, start: tB }))} />
      </Svg>
      <Label x={265} y={740} start={tA} size={44} color={C.muted}>start at chair 1</Label>
      <Label x={770} y={740} start={tB} size={44} color={C.muted}>start at chair 2</Label>
      <Table rows={[{ a: '0', b: '1', at: 0 }, { a: '1', b: '8', at: 0 }, { a: '2', b: '20', at: 0 }, { a: '3', b: '16', at: 0 }, { a: '4', b: '2', at: tf(scene, 0, "That's two") }]} />
      <TexAt x={PX} y={560} start={L(1, 0.05)} tex={T`1 + 8 + 20 + 16 + 2`} size={60} />
      <TexAt x={PX + 640} y={560} start={tf(scene, 1, 'forty-seven')} tex={T`= 47`} size={60} color={RED} />
      <Tag x={PX} y={650} start={L(2, 0.0)} color={C.ink} size={60}>47 + 2 shifts</Tag>
      <Tag x={PX + 520} y={650} start={tf(scene, 2, 'forty-nine')} color={OK} size={60}>= 49</Tag>
      <ChoiceRow x={PX} y={760} appear={[0, 0, 0, 0, 0].map(() => L(2, 0.0))} tick={end} fs={42} />
      <Badge x={1790} y={330} value="49" start={end} r={88} />
      <Chime start={end} />
    </>
  );
};

const SolRow: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tR = tf(scene, 0, 'straight row');
  const x0 = 120, y0 = 290, pitch = 112;
  const bx = (i: number) => x0 + i * pitch;
  const tS = tf(scene, 2, 'Stay'), tW = tf(scene, 2, 'Swap'), endB = L(3);
  const brace = (a: number, b: number, y: number, label: string, col: string, start: number) => (
    <g opacity={ease(f, start, 8) * (1 - ease(f, endB - 8, 8))}>
      <path d={`M${bx(a) - 46} ${y - 12} L${bx(a) - 46} ${y} L${bx(b) + 46} ${y} L${bx(b) + 46} ${y - 12}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <text x={bx(b) + 66} y={y + 4} dominantBaseline="central" fontSize={50} fontWeight={900} fill={col}>{label}</text>
    </g>
  );
  const vals = [1, 2, 3, 5, 8, 13, 21, 34];
  const vt = [tf(scene, 3, 'One chair'), tf(scene, 3, 'Two chairs'), ...['three', 'five', 'eight', 'thirteen', 'twenty-one', 'thirty-four'].map((w) => tf(scene, 4, w))];
  const cx = (k: number) => 360 + 190 * k;
  const tab = L(3, 0.0);
  return (
    <>
      <Svg>
        <Ring cx={RCX} cy={RCY} vanish={tR} />
        <RowFig x0={x0} y0={y0} labels={[1, 2, 3, 4, 5, 6, 7, 8]} pitch={pitch} start={tR + 8} dead={{ start: tf(scene, 0, 'no wrap') }}
          hi={[{ i: 7, color: AMB, start: L(1, 0.05) }]} swaps={[{ i: 6, start: tW }]} />
        {brace(0, 6, y0 + 160, 'row of 7', GRN, tS)}
        {brace(0, 5, y0 + 245, 'row of 6', VIO, tW)}
        {vals.map((v, k) => {
          if (k < 2) return null;
          if (f < vt[k] || f >= vt[k] + 42) return null;
          const o = ease(f, vt[k], 8) * (1 - ease(f, vt[k] + 32, 10));
          const y = 770;
          const arc = (kk: number, dip: number, dx: number) => `M${cx(kk)} ${y} Q${(cx(kk) + cx(k) + dx) / 2} ${y + dip} ${cx(k) + dx} ${y + 2}`;
          return (
            <g key={k} opacity={o} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
              <path d={arc(k - 1, 60, -20)} /><path d={`M${cx(k) - 20 - 14} ${y + 14} L${cx(k) - 20} ${y + 2} L${cx(k) - 20 - 16} ${y - 8}`} />
              <path d={arc(k - 2, 100, 20)} /><path d={`M${cx(k) + 20 + 14} ${y + 14} L${cx(k) + 20} ${y + 2} L${cx(k) + 20 + 16} ${y - 8}`} />
            </g>
          );
        })}
      </Svg>
      <Chip x={1040} y={150} start={tf(scene, 1, 'stay')} color={GRN} soft size={50}>stay</Chip>
      <Chip x={1040} y={240} start={tf(scene, 1, 'swap')} color={OK} soft size={50}>swap with 7</Chip>
      <Label x={70} y={560} start={tab} size={48} color={C.muted} center={false}>each count = the sum of the two before it</Label>
      <Label x={70} y={640} start={tab} size={52} color={C.ink} center={false} weight={900}>chairs</Label>
      <Label x={70} y={700} start={tab} size={52} color={C.ink} center={false} weight={900}>ways</Label>
      {vals.map((v, k) => (
        <Fragment key={k}>
          <Label x={cx(k)} y={640} start={tab} size={52} color={C.ink} weight={800}>{k + 1}</Label>
          <Label x={cx(k)} y={696} start={vt[k]} size={62} color={GRN} weight={900}>{v}</Label>
        </Fragment>
      ))}
      <Label x={1380} y={400} start={tf(scene, 4, 'Fibonacci')} size={84} color={GRN} weight={900}>Fibonacci!</Label>
    </>
  );
};

const SolRing: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = L(0, 0.35), t2 = tf(scene, 1, "If they don't"), t3 = tf(scene, 2, 'If they do');
  const links: Link[] = [
    { a: 8, start: t1, end: t2, color: AMB, glow: true },
    { a: 8, start: t2, end: t3, color: RED, cross: t2 + 6 },
    { a: 8, start: t3, color: OK },
  ];
  const hi: Hi[] = [2, 3, 4, 5, 6, 7].map((k) => ({ k, color: VIO, start: tf(scene, 2, 'chairs two') }));
  const mini = (x0: number, y0: number, labels: number[], start: number, dead?: boolean) => (
    <RowFig x0={x0} y0={y0} labels={labels} pitch={100} size={88} mini tokens={false} start={start} dead={dead ? { start: start + 14 } : undefined} />
  );
  return (
    <>
      <Svg>
        <Ring cx={RCX} cy={RCY} links={links} hi={hi} tokens={swapKeys(8, [{ a: 8, on: t3 + 6 }])} />
      </Svg>
      <Label x={RCX} y={RCY - 32} start={t1} end={t2} size={60} color={AMB} weight={900}>swap?</Label>
      <Box x={PX} y={125} w={860} h={290} start={t2} color={VIO}><div>no swap (8, 1):</div></Box>
      <Box x={PX} y={435} w={860} h={240} start={t3} color={OK}><div>swap (8, 1):</div></Box>
      <Svg>
        {mini(1100, 350, [1, 2, 3, 4, 5, 6, 7, 8], t2 + 2, true)}
        {mini(1100, 610, [2, 3, 4, 5, 6, 7], t3 + 2)}
      </Svg>
      <Tag x={1660} y={145} start={tf(scene, 1, 'Thirty-four')} color={GRN} size={80}>= 34</Tag>
      <Tag x={1660} y={455} start={tf(scene, 2, 'Thirteen')} color={GRN} size={80}>= 13</Tag>
      <Tag x={PX} y={690} start={tf(scene, 3, 'Thirty-four plus')} color={C.ink} size={62}>34 + 13 = 47</Tag>
      <Tag x={PX + 500} y={690} start={tf(scene, 3, 'forty-nine')} color={OK} size={62}>+ 2 = 49</Tag>
      <Chip x={PX} y={765} start={L(4)} color={VIO} soft size={48}>big ring → row trick</Chip>
    </>
  );
};

const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 46, fontWeight: 900 }}>{children}</div>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tShift = tf(scene, 1, 'two shifts'), tAll = tf(scene, 1, 'all-swap');
  const tRow = tf(scene, 2, 'straight row'), tNo = tf(scene, 2, 'no swap'), tSh = tf(scene, 2, 'no shifts');
  const fin = lineEnd(scene, 4) + 6;
  const cwA = (k: number): Arr => ({ from: k + 1, to: k + 2, start: tShift + k * 2, color: GRN });
  const ccwA = (k: number): Arr => ({ from: k + 2, to: k + 1, start: tShift + 6 + k * 2, color: VIO });
  const all8 = Array.from({ length: 8 }, (_, k) => k);
  return (
    <>
      <Box x={70} y={110} w={880} h={340} start={L(0)} color={RED}><Pill>A  4</Pill></Box>
      <Label x={100} y={205} start={L(0, 0.4)} size={46} color={C.ink} center={false}>4 = 2 shifts + 2 all-swaps</Label>
      <Box x={970} y={110} w={880} h={340} start={L(2)} color={RED}><Pill>B  34</Pill></Box>
      <Label x={1000} y={205} start={tRow} size={46} color={C.ink} center={false}>34 = straight row</Label>
      <Box x={70} y={470} w={880} h={320} start={L(3)} color={RED}><Pill>C  47</Pill></Box>
      <TexAt x={100} y={575} start={L(3, 0.25)} tex={T`47 = 1 + 8 + 20 + 16 + 2`} size={52} />
      <Label x={100} y={665} start={L(3, 0.6)} size={56} color={RED} weight={900} center={false}>+ 0 shifts</Label>
      <Box x={970} y={470} w={880} h={320} start={L(4)} color={RED}><Pill>D  48</Pill></Box>
      <Label x={1000} y={575} start={L(4, 0.2)} size={50} color={C.ink} center={false}>48 = 47 + 1 shift</Label>
      <Svg>
        <Ring cx={175} cy={370} s={0.2} mini appear={tShift} arrows={all8.map(cwA)} />
        <Ring cx={375} cy={370} s={0.2} mini appear={tShift + 6} arrows={all8.map(ccwA)} />
        <Ring cx={575} cy={370} s={0.2} mini appear={tAll} links={[1, 3, 5, 7].map((a) => ({ a, start: tAll }))} />
        <Ring cx={775} cy={370} s={0.2} mini appear={tAll + 8} links={[2, 4, 6, 8].map((a) => ({ a, start: tAll + 8 }))} />
        <RowFig x0={1040} y0={370} labels={[1, 2, 3, 4, 5, 6, 7, 8]} pitch={60} size={50} mini tokens={false} start={tRow} dead={{ start: tNo }} />
        <g opacity={ease(f, tSh, 8)} fontSize={96} fontWeight={900} fill="#b3b9c9" textAnchor="middle" dominantBaseline="central">
          <text x={1560} y={375}>↻</text><text x={1690} y={375}>↺</text>
        </g>
        <Cross x={1625} y={375} size={110} start={tSh + 8} />
        <g opacity={ease(f, L(4, 0.35), 8)} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontSize={110}>
          <text x={1110} y={705} fill={GRN}>↻</text>
          <text x={1330} y={705} fill="#b3b9c9">↺</text>
          <circle cx={1330} cy={705} r={72} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 10" />
        </g>
      </Svg>
      <Label x={1610} y={705} start={L(4, 0.6)} size={44} color={RED} weight={900}>missing!</Label>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(246,247,251,0.86)', opacity: ease(f, fin, 10), pointerEvents: 'none' }} />
      <Box x={360} y={330} w={1200} h={300} start={fin} color={OK}>
        <div style={{ textAlign: 'center', fontSize: 120, fontWeight: 900, color: OK, marginTop: 36 }}>49 = 47 + 2</div>
      </Box>
    </>
  );
};

const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      <b>7 children</b>, same rule. <b>How many seatings?</b>
    </div>
  );
};
const Variant: SceneComponent = () => (
  <>
    <Svg><Ring n={7} cx={RCX} cy={RCY} /></Svg>
    <VCard x={PX} y={260} w={860} size={60} start={6} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Ring n={7} cx={380} cy={450} s={0.8} /></Svg>
    <VCard x={760} y={200} w={650} size={46} start={0} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t2 = tf(scene, 1, 'chairs seven and one');
  const vals = [1, 2, 3, 5, 8, 13, 21];
  const end = lineEnd(scene, 2) + 8;
  const x0 = 830, pitch = 108;
  return (
    <>
      <Svg>
        <Ring n={7} cx={400} cy={450} s={0.8} links={[{ a: 7, start: t2, color: OK }]} tokens={swapKeys(7, [{ a: 7, on: t2 + 6 }])}
          hi={[2, 3, 4, 5, 6].map((k) => ({ k, color: VIO, start: tf(scene, 1, 'chairs two') }))} />
        <RowFig x0={x0} y0={200} labels={[1, 2, 3, 4, 5, 6, 7]} pitch={pitch} size={88} start={L(0, 0.15)} />
        <RowFig x0={x0} y0={600} labels={[2, 3, 4, 5, 6]} pitch={pitch} size={88} start={tf(scene, 1, 'chairs two')} />
      </Svg>
      {vals.map((v, k) => (
        <Label key={k} x={x0 + pitch * k} y={345} start={L(0, 0.2) + k * 7} size={54} color={k === 6 ? OK : C.ink} weight={900}>{v}</Label>
      ))}
      <Label x={x0 - 44} y={410} start={L(0, 0.25)} size={44} color={C.muted} center={false}>ways for a row of 1, 2, … 7 chairs</Label>
      <Tag x={1480} y={560} start={tf(scene, 1, 'That gives eight')} color={GRN} size={72}>= 8</Tag>
      <Tag x={x0 - 44} y={760} start={tf(scene, 2, 'Twenty-one plus')} color={C.ink} size={60}>21 + 8 = 29</Tag>
      <Tag x={x0 + 360} y={760} start={tf(scene, 2, 'Add the two')} color={C.ink} size={60}>+ 2 = 31</Tag>
      <Badge x={1700} y={730} value="31" start={end} r={90} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tShift = tf(scene, 1, 'full shift'), tSw = tf(scene, 1, 'neighbor swaps');
  const arrows: Arr[] = Array.from({ length: 8 }, (_, k) => ({ from: k + 1, to: k + 2, start: tShift + k * 3, end: tSw, color: GRN }));
  return (
    <>
      <Svg>
        <Ring cx={RCX} cy={RCY} arrows={arrows} tokens={swapKeys(8, [{ a: 1, on: tSw + 4 }, { a: 4, on: tSw + 4 }, { a: 7, on: tSw + 4 }])}
          links={[1, 4, 7].map((a) => ({ a, start: tSw + 4, color: OK }))} />
      </Svg>
      <Box x={PX} y={150} w={860} start={4} color={VIO}>
        <div>Each child moves at most 1 seat around a circle</div>
        <div style={{ color: VIO, fontWeight: 900, marginTop: 8 }}>⇒ full shift ↻ ↺</div>
        <div style={{ color: GRN, fontWeight: 900 }}>or swaps that don't touch</div>
      </Box>
      <Chip x={PX} y={600} start={L(2, 0.2)} color={GRN} size={50}>Fibonacci, then + 2 shifts</Chip>
      <SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'key-follow': KeyFollow,
  'key-two-kinds': KeyTwo,
  'sol1-small': SolSmall,
  'sol1-two': SolTwo,
  'sol1-three': SolThree,
  'sol1-total': SolTotal,
  'sol2-row': SolRow,
  'sol2-ring': SolRing,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8-chair round table, big, with child 1's two one-step arrows. No answer, no choices.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 340;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="n" style={{ color: RED }}>47?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} viewBox="0 0 660 640" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Sequence from={-300} layout="none">
            <Ring cx={cx} cy={cy} s={0.82} arrows={[{ from: 1, to: 2, start: 0, color: AMB, w: 14 }, { from: 1, to: 0, start: 0, color: AMB, w: 14 }]} />
          </Sequence>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
