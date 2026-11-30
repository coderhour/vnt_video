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

export const SLUG = '2026-11-29-angles-from-160-down';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NEVER = -9999;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const DEG = Math.PI / 180;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken token `w` (lower case, exact) in line i (words.json). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const bc = (s: string | number) => T`\textcolor{#3c83f6}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const N_ = vc('n');
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the open corner chain (figure A) ----------
type Pt = [number, number];
type View = { s: number; ox: number; oy: number };
const dir = (h: number): Pt => [Math.cos(h * DEG), -Math.sin(h * DEG)];
const SIDES = [340, 300, 280, 200];
/** Screen points of the chain (chain coords: P0 = (360, 620), top of the figure at y = 126) and the heading of each side. */
const geo = (v: View, turns = [20, 25, 30], sides = SIDES) => {
  const H = [0];
  turns.forEach((t) => H.push(H[H.length - 1] + t));
  const P: Pt[] = [[360, 620]];
  sides.forEach((L, k) => {
    const d = dir(H[k]);
    P.push([P[k][0] + L * d[0], P[k][1] + L * d[1]]);
  });
  const S = P.map(([x, y]) => [v.ox + v.s * (x - 360), v.oy + v.s * (y - 126)] as Pt);
  return { P: S, H };
};
const arcPath = (c: Pt, r: number, a1: number, a2: number) => {
  const p = (a: number) => `${c[0] + r * Math.cos(a * DEG)} ${c[1] - r * Math.sin(a * DEG)}`;
  return `M ${p(a1)} A ${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${p(a2)}`;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpView = (a: View, b: View, t: number): View => ({ s: lerp(a.s, b.s, t), ox: lerp(a.ox, b.ox, t), oy: lerp(a.oy, b.oy, t) });

type Lab = { k: number; text: React.ReactNode; at: number; end?: number; chip?: boolean; color?: string; dx?: number; dy?: number };
const ChainFig: React.FC<{ v: View; turns?: number[]; sides?: number[]; labs?: Lab[]; qAt?: number; pulseAt?: number; W?: number; H?: number; fs?: number; end?: number; qOff?: number; qS?: number }> = ({
  v, turns = [20, 25, 30], sides = SIDES, labs = [], qAt = INF, pulseAt = INF, W: SW = 1920, H: SH = 1080, fs = 52, end = INF, qOff, qS = 90,
}) => {
  const f = useCurrentFrame();
  const { P, H } = geo(v, turns, sides);
  const lw = 9 * Math.max(0.7, v.s);
  const Rl = 100 + 45 * v.s;
  const rA = 36 + 40 * v.s;
  const gid = `cg${Math.round(P[3][0])}x${Math.round(P[3][1])}`;
  const dd = dir(H[3]);
  const pulse = f >= pulseAt ? 1 + 0.5 * Math.max(0, Math.sin((f - pulseAt) / 4)) : 1;
  const dots = [0, 1, 2].map((k) => [P[4][0] + dd[0] * (30 + k * 34) * Math.max(0.8, v.s), P[4][1] + dd[1] * (30 + k * 34) * Math.max(0.8, v.s)] as Pt);
  const qp: Pt = [P[4][0] + (qOff ?? 110 * Math.max(0.8, v.s)), P[4][1] - 10];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={SW} height={SH} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={P[3][0]} y1={P[3][1]} x2={P[4][0]} y2={P[4][1]}>
            <stop offset="0" stopColor={C.ink} stopOpacity="1" />
            <stop offset="1" stopColor={C.ink} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M ${P[0]} L ${P[1]} L ${P[2]} L ${P[3]}`} fill="none" stroke={C.ink} strokeWidth={lw} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={P[3][0]} y1={P[3][1]} x2={P[4][0]} y2={P[4][1]} stroke={`url(#${gid})`} strokeWidth={lw} strokeLinecap="round" />
        {[1, 2, 3].map((k) => (
          <path key={k} d={arcPath(P[k], rA, H[k], H[k - 1] + 180)} fill="none" stroke={BLU} strokeWidth={lw * 0.7} strokeLinecap="round" />
        ))}
        {dots.map((d, k) => (
          <circle key={k} cx={d[0]} cy={d[1]} r={8 * Math.max(0.8, v.s) * pulse} fill={C.muted} />
        ))}
      </svg>
      {f >= qAt && (
        <div style={{ position: 'absolute', left: qp[0], top: qp[1], width: qS, height: qS, marginLeft: -qS / 2, marginTop: -qS / 2, borderRadius: '50%', background: VIO, color: '#fff', fontSize: qS * 0.71, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, qAt)})` }}>?</div>
      )}
      {labs.map((l, i) => {
        if (f < l.at || f >= (l.end ?? INF)) return null;
        const k = l.k + 1;
        const B = (H[k] + H[k - 1] + 180) / 2;
        const d = dir(B);
        const pos: Pt = [P[k][0] + d[0] * Rl + (l.dx ?? 0), P[k][1] + d[1] * Rl + (l.dy ?? 0)];
        const p = pop(f, l.at);
        return (
          <div key={i} style={{ position: 'absolute', left: pos[0], top: pos[1], transform: `translate(-50%, -50%) scale(${p})`, whiteSpace: 'nowrap', fontSize: fs, fontWeight: 900, color: l.color ?? C.ink, opacity: ease(f, l.at, 6),
            ...(l.chip ? { background: '#fff', border: `4px solid ${VIO}`, borderRadius: 999, padding: '2px 18px', color: VIO } : { textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }) }}>
            {l.text}
          </div>
        );
      })}
    </div>
  );
};

/** Green turn wedges + dashed extensions at corners (k = 1..3), with labels. */
const TurnMarks: React.FC<{ v: View; items: { k: number; at: number; labs: { text: React.ReactNode; at: number; end?: number }[]; ext?: number }[]; turns?: number[] }> = ({ v, items, turns = [20, 25, 30] }) => {
  const f = useCurrentFrame();
  const { P, H } = geo(v, turns);
  const rT = 60 + 45 * v.s;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {items.map((it) => {
          const c = P[it.k];
          const d = dir(H[it.k - 1]);
          const len = (it.k === 1 ? 340 : 190) * v.s * ease(f, it.at, 16);
          return (
            <g key={it.k} opacity={ease(f, it.at, 10)}>
              <line x1={c[0]} y1={c[1]} x2={c[0] + d[0] * len} y2={c[1] + d[1] * len} stroke={C.muted} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
              <path d={arcPath(c, rT, H[it.k - 1], H[it.k])} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      {items.map((it) =>
        it.labs.map((l, j) => {
          if (f < l.at || f >= (l.end ?? INF)) return null;
          const c = P[it.k];
          const d = dir(H[it.k - 1] - 28);
          const R = rT + 52;
          return (
            <div key={`${it.k}-${j}`} style={{ position: 'absolute', left: c[0] + d[0] * R, top: c[1] + d[1] * R, transform: `translate(-50%, -50%) scale(${pop(f, l.at)})`, fontSize: 52, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', opacity: ease(f, l.at, 6), textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}` }}>
              {l.text}
            </div>
          );
        }),
      )}
    </div>
  );
};

/** The walker: a dot with a heading arrow. segs[k] = [start, end] frames of side k (k = 0..4, side 4 runs past the "…"). */
const Walker: React.FC<{ v: View; segs: [number, number][]; turnDur?: number; turns?: number[]; fadeOut?: boolean; fadeAt?: number }> = ({ v, segs, turnDur = 12, turns = [20, 25, 30], fadeOut = false, fadeAt = INF }) => {
  const f = useCurrentFrame();
  const { P, H } = geo(v, turns);
  const d3 = dir(H[3]);
  const Q: Pt[] = [...P, [P[4][0] + d3[0] * 150 * v.s, P[4][1] + d3[1] * 150 * v.s]];
  let pos: Pt = Q[0];
  for (let k = 0; k < segs.length; k++) {
    const [a, b] = segs[k];
    if (f < a) { pos = Q[k]; break; }
    if (f < b) { const t = (f - a) / (b - a); pos = [lerp(Q[k][0], Q[k + 1][0], t), lerp(Q[k][1], Q[k + 1][1], t)]; break; }
    pos = Q[k + 1];
  }
  let head = 0;
  for (let k = 0; k < turns.length && k < segs.length; k++) head += turns[k] * ease(f, segs[k][1], turnDur);
  const last = segs[segs.length - 1];
  const op = Math.min(ease(f, segs[0][0] - 8, 8), fadeOut ? 1 - ease(f, last[1] - 12, 12) : 1 - ease(f, fadeAt, 10));
  if (op <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <g transform={`translate(${pos[0]} ${pos[1]}) rotate(${-head})`}>
        <path d="M 62 0 L 30 -22 L 30 22 Z" fill={GRN} />
        <circle r={24} fill={GRN} stroke="#fff" strokeWidth={6} />
      </g>
    </svg>
  );
};

// ---------- the question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 135, w, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const M = (i: number, ch: React.ReactNode) => (m[i] === undefined ? <span>{ch}</span> : <Mark on={m[i]}>{ch}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The inside angles of a {M(0, 'convex polygon')}, in degrees, form an {M(1, 'arithmetic sequence')} with {M(2, 'common difference 5')}. The {M(3, 'largest angle is 160°')}. {M(4, 'How many sides')} does the polygon have?
    </div>
  );
};
const CHOICES = ['8', '9', '10', '12', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- turn chips and the running-total meter ----------
const TurnChips: React.FC<{ xs: number[]; y: number; vals: number[]; at: number[]; idxAt?: number[]; idxY?: number }> = ({ xs, y, vals, at: ats, idxAt = [], idxY = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => (
        <div key={i}>
          {f >= ats[i] && (
            <div style={{ position: 'absolute', left: xs[i], top: y, transform: `translateX(-50%) scale(${pop(f, ats[i])})`, background: GRN, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{v}</div>
          )}
          {idxAt[i] !== undefined && f >= idxAt[i] && (
            <div style={{ position: 'absolute', left: xs[i], top: idxY, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: C.muted, ...fadeUp(f, idxAt[i], 8) }}>{i + 1}</div>
          )}
        </div>
      ))}
    </>
  );
};

const Meter: React.FC<{ x0: number; w: number; y: number; dmax: number; steps: [number, number][]; flagAt?: number; flagLabel?: boolean; start?: number; end?: number; okAt?: number; readout?: boolean }> = ({
  x0, w, y, dmax, steps, flagAt = 0, flagLabel = true, start = 0, end = INF, okAt = INF, readout = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const X = (v: number) => x0 + (v / dmax) * w;
  let val = 0;
  let cur = 0;
  let curAt = 0;
  steps.forEach(([t, tot], i) => {
    if (f >= t) {
      const prev = i ? steps[i - 1][1] : 0;
      val = prev + (tot - prev) * ease(f, t, 12);
      cur = tot;
      curAt = t;
    }
  });
  const ok = f >= okAt;
  const over = Math.max(0, val - 360);
  const h = 56;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x0, top: y, width: w, height: h, borderRadius: 14, background: NEU }} />
      <div style={{ position: 'absolute', left: x0, top: y, width: Math.max(0, X(Math.min(val, 360)) - x0), height: h, borderRadius: 14, background: ok ? OK : GRN }} />
      {over > 0 && <div style={{ position: 'absolute', left: X(360), top: y, width: X(val) - X(360), height: h, borderRadius: '0 14px 14px 0', background: RED }} />}
      <div style={{ position: 'absolute', left: x0 - 60, top: y - 6, width: 44, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.muted }}>0</div>
      {f >= flagAt && (
        <>
          <div style={{ position: 'absolute', left: X(360) - 3, top: y - 34, width: 6, height: h + 68, background: C.ink, opacity: ease(f, flagAt, 8) }} />
          <div style={{ position: 'absolute', left: X(360) + 3, top: y - 34, width: 38, height: 28, background: AMB, opacity: ease(f, flagAt, 8), clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }} />
          {flagLabel && <div style={{ position: 'absolute', left: X(360), top: y - 98, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: C.ink, opacity: ease(f, flagAt, 8) }}>360</div>}
        </>
      )}
      {readout && cur > 0 && (
        <div style={{ position: 'absolute', left: Math.min(X(val) , x0 + w), top: y + h + 14, transform: `translateX(-50%) scale(${pop(f, curAt)})`, background: '#fff', border: `4px solid ${cur > 360 ? RED : ok ? OK : GRN}`, borderRadius: 999, padding: '0 22px', fontSize: 52, fontWeight: 900, color: cur > 360 ? RED : ok ? OK : C.ink, whiteSpace: 'nowrap' }}>
          {cur}
        </div>
      )}
    </div>
  );
};

// ---------- the closed 9-gon (figure B) ----------
const VB: Pt[] = [[0, 0], [90, 0], [184, -34], [255, -105], [278, -192], [247, -276], [143, -336], [-11, -295], [-82, -143]];
const TURNB = [60, 20, 25, 30, 35, 40, 45, 50, 55];
const FigB: React.FC<{ cx: number; cy: number; s: number; start: number; dt?: number; labels?: boolean; arcs?: boolean; v0At?: number; hiAt?: number; lw?: number; fs?: number; lbR?: number }> = ({
  cx, cy, s, start, dt = 4, labels = true, arcs = false, v0At = INF, hiAt = INF, lw = 8, fs = 48, lbR = 66,
}) => {
  const f = useCurrentFrame();
  const S = VB.map(([x, y]) => [cx + s * (x - 98), cy + s * (y + 168)] as Pt);
  const cen: Pt = [S.reduce((a, p) => a + p[0], 0) / 9, S.reduce((a, p) => a + p[1], 0) / 9];
  const segs = S.map((p, k) => ({ a: p, b: S[(k + 1) % 9], t0: start + k * dt }));
  const hd = (a: Pt, b: Pt) => (Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / DEG + 360) % 360;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {segs.map((g, k) => {
          const t = ease(f, g.t0, dt + 2);
          if (t <= 0) return null;
          return <line key={k} x1={g.a[0]} y1={g.a[1]} x2={lerp(g.a[0], g.b[0], t)} y2={lerp(g.a[1], g.b[1], t)} stroke={C.ink} strokeWidth={lw} strokeLinecap="round" />;
        })}
        {arcs && S.map((p, k) => {
          const hin = hd(S[(k + 8) % 9], p);
          const hout = hd(p, S[(k + 1) % 9]);
          const a2 = hout < hin ? hout + 360 : hout;
          return <path key={k} d={arcPath(p, 46, hin, a2)} fill="none" stroke={GRN} strokeWidth={11} strokeLinecap="round" opacity={ease(f, start + 6 + k * dt, 8)} />;
        })}
        {f >= hiAt && (
          <circle cx={S[0][0]} cy={S[0][1]} r={34} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, hiAt, 8)} />
        )}
        {S.map((p, k) => (f >= segs[(k + 8) % 9].t0 + dt || k === 0 ? <circle key={k} cx={p[0]} cy={p[1]} r={9} fill={VIO} /> : null))}
      </svg>
      {labels && S.map((p, k) => {
        const t = k === 0 ? v0At : segs[k - 1].t0 + dt;
        if (f < t) return null;
        const dx = p[0] - cen[0];
        const dy = p[1] - cen[1];
        const L = Math.hypot(dx, dy);
        return (
          <div key={k} style={{ position: 'absolute', left: p[0] + (dx / L) * lbR, top: p[1] + (dy / L) * lbR, transform: `translate(-50%, -50%) scale(${pop(f, t)})`, fontSize: fs, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}` }}>
            {TURNB[k]}°
          </div>
        );
      })}
    </div>
  );
};

// ---------- views ----------
const V_INTRO: View = { s: 1, ox: 524, oy: 250 };
const V_Q: View = { s: 0.85, ox: 1010, oy: 250 };
const V_ASK: View = { s: 0.7, ox: 1190, oy: 480 };
const V_PAUSE: View = { s: 0.55, ox: 800, oy: 520 };
const V_TURN: View = { s: 0.9, ox: 70, oy: 375 };
const VT_TURNS = [10, 30, 50];

const deg = (n: number | string) => `${n}°`;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const how = wd(scene, 0, 'how');
  return (
    <ChainFig v={V_INTRO} qAt={how} pulseAt={how}
      labs={[
        { k: 0, text: deg(160), at: wd(scene, 0, 'sixty') },
        { k: 1, text: '−5°', chip: true, at: wd(scene, 0, 'five') },
        { k: 2, text: '−5°', chip: true, at: wd(scene, 0, 'five', 0, 8) },
      ]} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['eight', 'nine', 'ten', 'twelve', 'sixteen'].map((w) => wd(scene, 3, w));
  return (
    <>
      <ChainFig v={lerpView(V_INTRO, V_Q, k)} qAt={NEVER}
        labs={[
          { k: 0, text: deg(160), at: NEVER },
          { k: 1, text: '−5°', chip: true, at: NEVER },
          { k: 2, text: '−5°', chip: true, at: NEVER },
        ]} />
      <QCard w={940} m={[wd(scene, 1, 'convex'), wd(scene, 1, 'arithmetic'), wd(scene, 1, 'common'), wd(scene, 2, 'largest'), wd(scene, 2, 'how')]} />
      <ChoiceRow x={60} y={620} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const AskedIcon: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={96} height={84} viewBox="0 0 96 84" style={{ position: 'absolute', left: 60, top: 670, opacity: ease(f, start, 8) }}>
      <path d="M 6 70 L 6 14 L 48 44 L 90 14 L 90 70 Z" fill={NEU} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <line x1={4} y1={78} x2={92} y2={6} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, start + 14, 10)} />
    </svg>
  );
};
/** An arrow with its "−5" label above it (KaTeX would shrink the label below 48 px). */
const Step: React.FC<{ label: string }> = ({ label }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', margin: '0 6px' }}>
    <span style={{ fontSize: 50, fontWeight: 900, color: VIO, lineHeight: 1 }}>{label}</span>
    <svg width={110} height={26} viewBox="0 0 110 26"><path d="M 4 13 L 100 13 M 86 2 L 102 13 L 86 24" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </span>
);
const Asked: SceneComponent = ({ scene }) => {
  const f155 = wd(scene, 0, 'fifty-five');
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={395} />
      <ChainFig v={V_ASK} fs={48}
        labs={[
          { k: 0, text: deg(160), at: NEVER },
          { k: 1, text: '−5°', chip: true, at: NEVER, end: f155 },
          { k: 1, text: deg(155), at: f155 },
          { k: 2, text: '?', chip: true, at: NEVER },
        ]} />
      <Label x={60} y={500} center={false} size={56} weight={900} color={GRN} start={4}>What we know</Label>
      <EqSplit x={60} y={572} parts={[
        [T`160^\circ`, wd(scene, 0, 'sixty', 0)],
        [<Step key="a" label="−5" />, f155 - 8],
        [T`155^\circ`, f155],
        [<Step key="b" label="−5" />, wd(scene, 0, 'and')],
        [T`\cdots`, wd(scene, 0, 'on')],
      ]} />
      <AskedIcon start={wd(scene, 1, 'convex')} />
      <Label x={175} y={672} center={false} size={50} start={wd(scene, 1, 'convex')}>convex: angle {'<'} 180°</Label>
      <Label x={60} y={765} center={false} size={48} start={wd(scene, 1, 'job')} color={VIO}>Goal: count the angles = count the sides</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} />
    <ChoiceRow x={60} y={465} />
    <ChainFig v={V_PAUSE} fs={48}
      labs={[
        { k: 0, text: deg(160), at: NEVER },
      ]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: walk the outside ----------
const SolTurn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = V_TURN;
  const { P } = geo(v);
  const corner = wd(scene, 0, 'corner');
  const sl = wd(scene, 1, 'straight');
  const t20 = wd(scene, 2, 'twenty');
  const dx = 1080;
  // straight line highlight (amber): side 1 plus its extension
  const ext = 340 * v.s;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, sl, 12) }}>
        <line x1={P[0][0]} y1={P[0][1]} x2={P[1][0] + ext} y2={P[1][1]} stroke={AMB} strokeOpacity={0.35} strokeWidth={30} strokeLinecap="round" />
      </svg>
      <ChainFig v={v}
        labs={[
          { k: 0, text: deg(160), at: NEVER },
          { k: 1, text: deg(155), at: wd(scene, 3, 'inside') },
          { k: 2, text: deg(150), at: wd(scene, 3, 'inside', 0, 6) },
        ]} />
      <TurnMarks v={v} items={[
        { k: 1, at: corner, labs: [{ text: 'turn', at: wd(scene, 1, 'turn'), end: t20 }, { text: deg(20), at: t20 }] },
        { k: 2, at: wd(scene, 3, 'twenty-five', 0, -10), labs: [{ text: deg(25), at: wd(scene, 3, 'twenty-five') }] },
        { k: 3, at: wd(scene, 3, 'thirty', 0, -10), labs: [{ text: deg(30), at: wd(scene, 3, 'thirty') }] },
      ]} />
      <Walker v={v} segs={[[14, corner + 6]]} turnDur={18} fadeAt={wd(scene, 1, 'the', 0, 10)} />
      {/* L2 */}
      <EqSplit x={dx} y={240} parts={[[T`${bc(T`\text{inside}`)} + ${gc(T`\text{turn}`)} =`, wd(scene, 1, 'together')], [T`180^\circ`, wd(scene, 1, 'one')]]} lastColor={C.ink} />
      {/* L3 */}
      <EqSplit x={dx} y={340} parts={[[T`180^\circ - 160^\circ =`, wd(scene, 2, 'eighty')], [T`20^\circ`, t20]]} lastColor={GRN} />
      {/* L4 */}
      <EqSplit x={dx} y={470} parts={[[T`\text{inside}\;{-5}`, wd(scene, 3, 'down')], [T`\Rightarrow\;\text{turn}\;{+5}`, wd(scene, 3, 'up')]]} />
      <EqSplit x={dx} y={570} parts={[
        [T`${gc(T`20^\circ,`)}`, wd(scene, 3, 'twenty')],
        [T`${gc(T`25^\circ,`)}`, wd(scene, 3, 'twenty-five')],
        [T`${gc(T`30^\circ,\ \ldots`)}`, wd(scene, 3, 'thirty')],
      ]} />
    </>
  );
};

const SolWalk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = V_TURN;
  const spin = interpolate(f, [4, 188], [0, 360], clamp);
  const three = wd(scene, 0, 'three');
  return (
    <>
      <ChainFig v={v}
        labs={[
          { k: 0, text: deg(160), at: NEVER },
          { k: 1, text: deg(155), at: NEVER },
          { k: 2, text: deg(150), at: NEVER },
        ]} />
      <Walker v={v} segs={[[-100, -90], [22, 70], [80, 125], [135, 170], [180, 212]]} turnDur={10} fadeOut />
      {/* compass */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, 4, 10) }}>
        <circle cx={1500} cy={470} r={125} fill="#fff" stroke="#cfd4e2" strokeWidth={10} />
        <path d="M 1500 335 L 1486 316 L 1514 316 Z" fill={C.muted} />
        <g transform={`rotate(${-spin} 1500 470)`}>
          <path d="M 1500 370 L 1526 470 L 1474 470 Z" fill={GRN} />
          <circle cx={1500} cy={470} r={14} fill={C.ink} />
        </g>
      </svg>
      <Label x={1500} y={620} start={three} size={56} weight={900}>one full turn = 360°</Label>
      <Meter x0={300} w={1300} y={205} dmax={360} steps={[]} start={wd(scene, 1, 'add') } flagAt={wd(scene, 1, 'three')} readout={false} />
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end5 = lineEnd(scene, 4);
  const xs = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => 150 + i * 200);
  const vals = [20, 25, 30, 35, 40, 45, 50, 55, 60];
  const chipAt = [
    wd(scene, 0, 'twenty'), wd(scene, 0, 'twenty-five'), wd(scene, 0, 'thirty'), wd(scene, 0, 'thirty-five'),
    wd(scene, 1, 'forty'), wd(scene, 1, 'forty-five'), wd(scene, 1, 'fifty', 1),
    wd(scene, 2, 'fifty-five'), wd(scene, 2, 'sixty'),
  ];
  const steps: [number, number][] = [
    [chipAt[0], 20], [wd(scene, 0, 'forty-five'), 45], [wd(scene, 0, 'seventy-five'), 75], [wd(scene, 0, 'one', 0, -18), 110],
    [wd(scene, 1, 'one', 0, -18), 150], [wd(scene, 1, 'one', 1, -18), 195], [wd(scene, 1, 'two', 0, -18), 245],
    [wd(scene, 2, 'three', 0, -18), 300], [wd(scene, 2, 'three', 1, -18), 360],
  ];
  const idxAt = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => L4 + 4 + i * 7).concat([wd(scene, 4, 'nine')]);
  const l6 = (p: string, nth = 0) => wd(scene, 5, p, nth);
  return (
    <>
      <TurnChips xs={xs} y={165} vals={vals} at={chipAt} idxAt={idxAt} idxY={262} />
      <Meter x0={300} w={1300} y={440} dmax={360} steps={steps} flagAt={0} end={L5 + 4} okAt={steps[8][0] + 6} />
      <Win from={L5 - 2}>
        <FigB cx={720} cy={585} s={1.0} start={L5} dt={4} v0At={l6('sixty')} hiAt={l6('sixty')} />
        <Confetti x={1230} y={470} start={end5} seed={5} />
        <Badge x={1230} y={470} value="9" start={wd(scene, 4, 'nine')} />
        <Label x={1380} y={425} center={false} size={80} weight={900} color={OK} start={wd(scene, 4, 'sides')}>sides</Label>
        <Chip x={1120} y={620} color={OK} size={52} start={wd(scene, 4, 'sides')}>B  9 ✓</Chip>
      </Win>
      <EqSplit x={1090} y={705} parts={[[T`180^\circ - 60^\circ =`, l6('means')], [T`120^\circ`, l6('twenty')]]} lastColor={GRN} />
      <Label x={1090} y={775} center={false} size={50} color={OK} start={l6('convex')}>all angles {'<'} 180° ✓ convex</Label>
      <Chime start={end5} />
    </>
  );
};

// ---------- solution 2: stack the list ----------
const NumSlots: React.FC<{ x: number; y: number; st: number; a: number; b: number; eq: number; size?: number }> = ({ x, y, st, a, b, eq, size = 80 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22, fontSize: size, fontWeight: 900, color: C.ink, opacity: ease(f, st, 8) }}>
      <span style={{ color: f >= a ? GRN : C.muted, transform: `scale(${f >= a ? pop(f, a) : 1})`, display: 'inline-block', minWidth: 80, textAlign: 'center' }}>{f >= a ? '9' : '?'}</span>
      <span>×</span>
      <span style={{ color: f >= b ? VIO : C.muted, transform: `scale(${f >= b ? pop(f, b) : 1})`, display: 'inline-block', minWidth: 80, textAlign: 'center' }}>{f >= b ? '16' : '?'}</span>
      <span style={{ opacity: ease(f, eq, 8) }}>= 144</span>
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L4 = at(scene, 3), L10 = at(scene, 10);
  const xs = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => 150 + i * 200);
  const vals = [20, 25, 30, 35, 40, 45, 50, 55, 60];
  const sh = ease(f, wd(scene, 0, 'faster'), 24);
  const A_Y = 180, B_Y = 400;
  const cxs = [160, 320, 480, 650];
  const b1 = wd(scene, 4, 'column');
  const fin = wd(scene, 4, 'twenty');
  return (
    <>
      {/* L1: the long row of nine chips compresses */}
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translateY(${-50 * sh}px)`, opacity: 1 - ease(f, wd(scene, 0, 'faster', 0, 6), 18) }}>
          <TurnChips xs={xs} y={300} vals={vals} at={vals.map(() => NEVER)} />
        </div>
        <Label x={960} y={470} size={80} weight={900} color={AMB} start={wd(scene, 0, 'faster')}>Faster way?</Label>
      </Win>
      <Win from={L2 - 4} to={L10}>
        {/* L2: row of n turns */}
        <Chip x={cxs[0]} y={A_Y} center color={GRN} size={56} start={wd(scene, 1, 'twenty')}>20</Chip>
        <Chip x={cxs[1]} y={A_Y} center color={GRN} size={56} start={wd(scene, 1, 'twenty-five')}>25</Chip>
        <Label x={cxs[2]} y={A_Y - 4} size={72} weight={900} color={C.muted} start={wd(scene, 1, 'and')}>…</Label>
        <Chip x={cxs[3]} y={A_Y} center color={VIO} soft size={52} start={wd(scene, 1, 'last')}>last</Chip>
        <Win from={wd(scene, 1, 'turns')} to={L4}>
          <div style={{ position: 'absolute', left: 100, top: A_Y + 92, width: 640, height: 22, borderLeft: `6px solid ${C.ink}`, borderRight: `6px solid ${C.ink}`, borderBottom: `6px solid ${C.ink}`, borderRadius: '0 0 14px 14px' }} />
          <Label x={420} y={A_Y + 128} size={56} weight={900} start={0}><span style={{ color: VIO, fontStyle: 'italic' }}>n</span> turns</Label>
        </Win>
        {/* L4: the same row, reversed, underneath */}
        <Win from={wd(scene, 3, 'backward')}>
          <Chip x={cxs[0]} y={B_Y} center color={VIO} soft size={52} start={wd(scene, 3, 'backward')}>last</Chip>
          <Label x={cxs[1]} y={B_Y - 4} size={72} weight={900} color={C.muted} start={wd(scene, 3, 'backward')}>…</Label>
          <Chip x={cxs[2]} y={B_Y} center color={GRN} size={56} start={wd(scene, 3, 'backward')}>25</Chip>
          <Chip x={cxs[3]} y={B_Y} center color={GRN} size={56} start={wd(scene, 3, 'backward')}>20</Chip>
        </Win>
        <Win from={wd(scene, 4, 'grows')} to={at(scene, 8)}>
          <Label x={440} y={A_Y - 80} size={48} weight={900} color={VIO} start={wd(scene, 4, 'grows')}>+5 →</Label>
          <Label x={440} y={B_Y + 80} size={48} weight={900} color={VIO} start={wd(scene, 4, 'shrinks')}>−5 →</Label>
        </Win>
        <Win from={b1}>
          {[cxs[0], cxs[3]].map((cx, i) => (
            <div key={i} style={{ position: 'absolute', left: cx - 3, top: A_Y + 92, width: 6, height: B_Y - A_Y - 100, background: AMB, borderRadius: 3, opacity: ease(f, b1 + i * 6, 10) }} />
          ))}
          <Label x={cxs[0] + 30} y={A_Y + 120} center={false} size={52} color={AMB} start={fin}>20 + last</Label>
          <Label x={cxs[3] + 30} y={A_Y + 120} center={false} size={52} color={AMB} start={fin + 6}>20 + last</Label>
        </Win>
        {/* right column: the algebra */}
        <EqSplit x={1000} y={170} parts={[[T`\text{last} = 20 +\,`, wd(scene, 2, 'twenty')], [T`5 \times (${N_} - 1)`, wd(scene, 2, 'five')]]} />
        <EqSplit x={1000} y={255} parts={[[T`= 5${N_} +\,`, wd(scene, 2, 'n')], [T`15`, wd(scene, 2, 'fifteen')]]} />
        <EqSplit x={1000} y={340} parts={[[T`2 \text{ rows}`, wd(scene, 5, 'two')], [T`= 2 \times 360^\circ`, wd(scene, 5, 'two', 1)], [T`= 720^\circ`, wd(scene, 5, 'seven')]]} />
        <EqSplit x={1000} y={430} parts={[[T`${N_} \times (20 + \text{last})`, wd(scene, 5, 'n')], [T`= 720`, wd(scene, 5, 'seven', 1)]]} />
        <EqSplit x={1000} y={520} parts={[[T`20 + 5${N_} + 15`, wd(scene, 6, 'twenty')], [T`= 5${N_} + 35`, wd(scene, 6, 'thirty-five')]]} />
        <EqSplit x={1000} y={605} parts={[[T`${N_} \times (5${N_} + 35) = 720`, wd(scene, 6, 'thirty-five', 0, 14)]]} />
        <Chip x={1700} y={598} color={VIO} size={52} start={wd(scene, 6, 'five', 2)}>÷ 5</Chip>
        <EqSplit x={1000} y={690} parts={[[T`${N_} \times (${N_} + 7)`, wd(scene, 7, 'n')], [T`= 144`, wd(scene, 7, 'one')]]} />
        {/* L8, L9 */}
        <NumSlots x={100} y={500} st={wd(scene, 8, 'numbers')} a={wd(scene, 8, 'nine')} b={wd(scene, 8, 'sixteen')} eq={wd(scene, 8, 'one')} />
        <Chip x={300} y={610} center color={AMB} soft size={52} start={wd(scene, 8, 'seven')}>7 apart</Chip>
        <EqSplit x={100} y={715} parts={[[T`${N_} = ${gc(9)}`, wd(scene, 9, 'nine')]]} />
        <EqSplit x={360} y={715} parts={[[T`${N_} + 7 = 16`, wd(scene, 9, 'smaller')]]} color={C.muted} />
      </Win>
      <Win from={L10 - 2}>
        <Label x={960} y={280} size={72} weight={900} start={L10 + 4}>When to use it</Label>
        <Chip x={960} y={420} center color={GRN} size={64} start={wd(scene, 10, 'when', 1)}>long list with a fixed step</Chip>
      </Win>
    </>
  );
};

// ---------- common traps ----------
const TCARDS = [
  { v: '8', x: 130 }, { v: '16', x: 560 }, { v: '10', x: 990 }, { v: '12', x: 1420 },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  // which headers are voiced
  const lit = (i: number) => {
    const g8 = f < L[3];
    const g16 = f >= L[3] && f < L[5];
    const t12 = wd(scene, 5, 'twelve');
    const g10 = f >= L[5] && f < L[6];
    const g12 = (f >= t12 && f < L[6]) || f >= L[6];
    if (i === 0) return g8;
    if (i === 1) return g16;
    if (i === 2) return g10;
    return g12;
  };
  const BX = 130, BW = 1660, BY = 275, BH = 565;
  const ax = (k: number) => 260 + k * 160; // dots row
  return (
    <>
      {TCARDS.map((c, i) => {
        const on = lit(i) ? 1 : 0.35;
        return (
          <div key={i} style={{ position: 'absolute', left: c.x, top: 140, width: 380, height: 110, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, opacity: on * ease(f, 0, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontSize: 72, fontWeight: 900, color: RED, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            {c.v}<span style={{ fontSize: 60 }}>✗</span>
          </div>
        );
      })}
      <Card x={BX} y={BY} w={BW} h={BH} start={0} end={L[3] - 2} />
      <Card x={BX} y={BY} w={BW} h={BH} start={L[3] - 2} end={L[5] - 2} />
      <Card x={BX} y={BY} w={BW} h={BH} start={L[5] - 2} />
      {/* 8: steps, not angles */}
      <Win from={0} to={L[3] - 2}>
        <Label x={BX + 40} y={BY + 18} center={false} size={56} weight={900} color={RED} start={wd(scene, 0, 'eight')}>8: you counted steps, not angles</Label>
      </Win>
      <Win from={wd(scene, 0, 'counted')} to={L[2]}>
        {Array.from({ length: 9 }, (_, k) => (
          <div key={k} style={{ position: 'absolute', left: ax(k) - 24, top: 478, width: 48, height: 48, borderRadius: '50%', background: BLU, transform: `scale(${pop(f, wd(scene, 0, 'counted', 0, k * 4))})` }} />
        ))}
        {Array.from({ length: 8 }, (_, k) => (
          <div key={k} style={{ position: 'absolute', left: ax(k) + 34, top: 498, width: 160 - 68, height: 8, background: C.muted, borderRadius: 4, opacity: ease(f, wd(scene, 0, 'counted', 0, k * 4 + 8), 8) }} />
        ))}
      </Win>
      <Win from={L[1] - 2} to={L[2]}>
        <Label x={ax(0)} y={532} start={wd(scene, 1, 'sixty')} size={52} weight={900}>160°</Label>
        <Label x={ax(8)} y={532} start={wd(scene, 1, 'twenty')} size={52} weight={900}>120°</Label>
        {Array.from({ length: 8 }, (_, k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: ax(k) + 80, top: 420, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, wd(scene, 1, 'five', 0, k * 3), 8), whiteSpace: 'nowrap' }}>−5</div>
          </div>
        ))}
        <EqSplit x={BX + 70} y={610} parts={[[T`160^\circ - 120^\circ =`, wd(scene, 1, 'is')], [T`40^\circ`, wd(scene, 1, 'forty')]]} />
        <EqSplit x={BX + 70} y={700} parts={[[T`40 \div 5 =`, wd(scene, 1, 'over')], [T`8 \text{ steps}`, wd(scene, 1, 'steps')]]} />
        <Label x={1000} y={650} center={false} size={56} weight={900} color={RED} start={wd(scene, 1, 'but')}>8 steps, but 9 dots</Label>
      </Win>
      <Win from={L[2] - 2} to={L[3] - 2}>
        <Label x={BX + 70} y={BY + 150} center={false} size={56} weight={900} start={wd(scene, 2, 'eight')}>8 turns</Label>
        <Meter x0={BX + 120} w={1300} y={BY + 290} dmax={360} steps={[[wd(scene, 2, 'three', 0, -18), 300]]} flagAt={wd(scene, 2, 'full')} />
      </Win>
      {/* 16 */}
      <Win from={L[3] - 2} to={L[5] - 2}>
        <Label x={BX + 40} y={BY + 18} center={false} size={56} weight={900} color={RED} start={wd(scene, 3, 'sixteen')}>16: the wrong number from 9 × 16</Label>
      </Win>
      <Win from={L[3] - 2} to={L[4]}>
        <div style={{ position: 'absolute', left: 300, top: BY + 160, display: 'flex', alignItems: 'center', gap: 28, fontSize: 96, fontWeight: 900, opacity: ease(f, wd(scene, 3, 'nine'), 8) }}>
          <span>9</span><span>×</span>
          <span style={{ border: `8px solid ${RED}`, borderRadius: 999, padding: '0 34px', color: RED, opacity: ease(f, wd(scene, 3, 'sixteen', 1), 8) }}>16</span>
          <span style={{ opacity: ease(f, wd(scene, 3, 'sixteen', 1, 12), 8) }}>= 144</span>
        </div>
      </Win>
      <Win from={L[4] - 2} to={L[5] - 2}>
        <EqSplit x={BX + 70} y={BY + 110} size={64} parts={[[T`16 =`, wd(scene, 4, 'sixteen')], [T`${N_} + 7`, wd(scene, 4, 'n')]]} />
        <Label x={1000} y={BY + 116} center={false} size={56} weight={900} start={wd(scene, 4, 'turns')} color={RED}>16 turns: 20 … 95</Label>
        <Meter x0={BX + 70} w={1500} y={BY + 330} dmax={920} steps={[[wd(scene, 4, 'nine', 0, -18), 920]]} flagAt={wd(scene, 4, 'turns')} />
      </Win>
      {/* 10 and 12 */}
      <Win from={L[5] - 2}>
        <Label x={BX + 40} y={BY + 18} center={false} size={56} weight={900} color={RED} start={wd(scene, 5, 'ten')}>10 and 12: too many turns</Label>
        <Label x={BX + 40} y={BY + 108} center={false} size={52} weight={900} start={wd(scene, 5, 'ten', 1)}>10 turns</Label>
        <Label x={BX + 40} y={BY + 168} center={false} size={48} weight={700} color={C.muted} start={wd(scene, 5, 'twenty')}>20 … 65</Label>
        <Meter x0={BX + 330} w={1200} y={BY + 110} dmax={570} steps={[[wd(scene, 5, 'four', 0, -18), 425]]} flagAt={wd(scene, 5, 'ten', 1)} flagLabel={false} />
        <Label x={BX + 40} y={BY + 258} center={false} size={52} weight={900} start={wd(scene, 6, 'turns')}>12 turns</Label>
        <Meter x0={BX + 330} w={1200} y={BY + 260} dmax={570} steps={[[wd(scene, 6, 'five', 0, -18), 570]]} flagAt={wd(scene, 6, 'turns')} flagLabel={false} start={wd(scene, 6, 'turns')} />
        <Label x={BX + 40} y={BY + 408} center={false} size={52} weight={900} color={OK} start={wd(scene, 6, 'nine')}>9 turns</Label>
        <Meter x0={BX + 330} w={1200} y={BY + 410} dmax={570} steps={[[wd(scene, 6, 'three', 0, -18), 360]]} flagAt={wd(scene, 6, 'nine')} flagLabel={false} start={wd(scene, 6, 'nine')} okAt={wd(scene, 6, 'three', 0, -4)} />
      </Win>
    </>
  );
};

// ---------- the variant ----------
const VarCard: React.FC<{ w: number; sz: number; a: number[] }> = ({ w, sz, a }) => {
  const f = useCurrentFrame();
  const sp = (i: number, t: React.ReactNode) => <span style={{ opacity: ease(f, a[i], 8) }}>{t} </span>;
  return (
    <div style={{ position: 'absolute', left: 60, top: 135, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
      {sp(0, 'Convex polygon.')}
      {sp(1, 'Inside angles go down by')}
      {sp(2, '20° each step.')}
      {sp(3, 'Largest angle 170°.')}
      {sp(4, 'How many sides?')}
    </div>
  );
};
const V_VAR: View = { s: 0.9, ox: 1000, oy: 330 };
const V_VAR2: View = { s: 0.55, ox: 640, oy: 540 };
const Variant: SceneComponent = ({ scene }) => {
  const twentyF = wd(scene, 0, 'twenty');
  return (
    <>
      <VarCard w={900} sz={56} a={[wd(scene, 0, 'convex'), wd(scene, 0, 'inside'), twentyF, wd(scene, 1, 'largest'), wd(scene, 1, 'how')]} />
      <ChainFig v={V_VAR} turns={VT_TURNS} qAt={wd(scene, 1, 'how')}
        labs={[
          { k: 0, text: deg(170), at: wd(scene, 1, 'seventy') },
          { k: 1, text: '−20°', chip: true, at: twentyF },
          { k: 2, text: '−20°', chip: true, at: twentyF + 8 },
        ]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard w={1240} sz={56} a={[NEVER, NEVER, NEVER, NEVER, NEVER]} />
    <ChainFig v={V_VAR2} turns={VT_TURNS} fs={48}
      labs={[
        { k: 0, text: deg(170), at: NEVER },
      ]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const end5 = lineEnd(scene, 4);
  const xs = [0, 1, 2, 3, 4, 5].map((i) => 330 + i * 250);
  const vals = [10, 30, 50, 70, 90, 110];
  const chipAt = [wd(scene, 1, 'ten'), wd(scene, 1, 'thirty'), wd(scene, 1, 'fifty'), wd(scene, 1, 'seventy'), wd(scene, 2, 'ninety'), wd(scene, 2, 'one', 0, -18)];
  const steps: [number, number][] = [
    [chipAt[0], 10], [wd(scene, 1, 'forty'), 40], [wd(scene, 1, 'ninety'), 90], [wd(scene, 1, 'one', 0, -18), 160],
    [wd(scene, 2, 'two', 0, -18), 250], [wd(scene, 2, 'three', 0, -18), 360],
  ];
  const idxAt = [0, 1, 2, 3, 4].map((i) => L4 + 4 + i * 8).concat([wd(scene, 4, 'six')]);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={160} y={200} parts={[[T`180^\circ - 170^\circ =`, wd(scene, 0, 'seventy')], [T`10^\circ`, wd(scene, 0, 'ten')]]} lastColor={GRN} />
        <Chip x={160} y={330} start={wd(scene, 0, 'grows')} color={VIO} soft size={52}>each turn grows by 20°</Chip>
      </Win>
      <TurnChips xs={xs} y={165} vals={vals} at={chipAt} idxAt={idxAt} idxY={262} />
      <Meter x0={300} w={1300} y={440} dmax={360} steps={steps} flagAt={L2} start={L2} okAt={steps[5][0] + 6} />
      <Confetti x={1500} y={700} start={end5} seed={7} />
      <Badge x={1500} y={700} value="6" start={wd(scene, 4, 'six')} />
      <Label x={1640} y={665} center={false} size={72} weight={900} color={OK} start={wd(scene, 4, 'sides')}>sides</Label>
      <EqSplit x={160} y={640} parts={[[T`180^\circ - 110^\circ =`, wd(scene, 5, 'minus')], [T`70^\circ`, wd(scene, 5, 'seventy')]]} lastColor={GRN} />
      <Label x={160} y={730} center={false} size={56} weight={900} color={OK} start={wd(scene, 5, 'dents')}>no dents: convex ✓</Label>
      <Chime start={end5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <FigB cx={1450} cy={560} s={1.2} start={NEVER} dt={0} labels={false} arcs />
      <Win from={0} to={L2}>
        <Label x={100} y={300} center={false} size={64} weight={900} w={780} start={wd(scene, 0, 'convex')}>Convex polygon: outside turns add to <span style={{ color: GRN }}>360°</span></Label>
      </Win>
      <Win from={L2 - 2} to={L3 + 400}>
        <Label x={100} y={260} center={false} size={60} weight={900} w={780} start={L2} color={GRN}>Fixed step inside → fixed step outside.</Label>
        <Label x={100} y={470} center={false} size={56} weight={800} w={780} start={wd(scene, 1, 'add')}>Add them up, or stack the list.</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy turning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-turn': SolTurn,
  'sol1-walk': SolWalk,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the open corner chain with 160 / 155 / 150 and a big "?". No answer, no closed shape.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Does It', <span key="u" style={{ color: RED }}>Close?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <ChainFig v={{ s: 0.6, ox: 0, oy: 190 }} W={660} H={560} fs={52} qOff={72} qS={110}
        qAt={NEVER}
        labs={[
          { k: 0, text: deg(160), at: NEVER },
          { k: 1, text: deg(155), at: NEVER, dx: 60 },
          { k: 2, text: deg(150), at: NEVER, dx: 40, dy: -40 },
        ]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
