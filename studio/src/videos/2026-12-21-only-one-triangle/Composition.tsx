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

export const SLUG = '2026-12-21-only-one-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const INK = C.ink;
const STRING = '#c98a4b';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
  );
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the perimeter strip ----------
type Kind = '0' | '1' | '2' | '2+' | 'x';
type Mk = { n: number; k: Kind; at: number; until?: number; flat?: boolean };
const KCOL: Record<Kind, string> = { '0': MET, '1': OK, '2': VIO, '2+': VIO, x: RED };
const KTXT: Record<Kind, string> = { '0': '0', '1': '1', '2': '2', '2+': '2+', x: '✗' };
const FINAL: Mk[] = ([[1, '0'], [2, '0'], [3, '1'], [4, '0'], [5, '1'], [6, '1'], [7, '2'], [8, '1'], [9, '2+'], [10, '2+'], [11, '2+']] as [number, Kind][]).map(([n, k]) => ({ n, k, at: -99 }));
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const Strip: React.FC<{ n?: number; x0?: number; step?: number; y: number; start?: number; marks?: Mk[]; dim?: [number, number, number?][]; pulses?: [number, number][]; glow?: [number, number][]; ticks?: [number, number][]; end?: number }> = ({
  n = 20, x0 = 120, step = 84, y, start = -99, marks = [], dim = [], pulses = [], glow = [], ticks = [], end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cw = step - 8;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {range(1, n).map((k) => {
        const cx = x0 + (k - 0.5) * step;
        const vis = ease(f, start + k * 1.2, 8);
        if (vis <= 0) return null;
        const act = marks.filter((m) => m.n === k && f >= m.at && (m.until === undefined || f < m.until)).sort((a, b) => a.at - b.at);
        const m = act.length ? act[act.length - 1] : undefined;
        const g = glow.find(([c, s]) => c === k && f >= s);
        const d = dim.find(([c, s, u]) => c === k && f >= s && (u === undefined || f < u));
        const pl = pulses.find(([c, s]) => c === k && f >= s && f < s + 26);
        const pv = pl ? Math.sin((Math.PI * (f - pl[1])) / 26) : 0;
        const col = m ? KCOL[m.k] : '#cfd4e2';
        const hot = !!g || (m && (m.k === '1' || m.k === '2' || m.k === '2+'));
        const tk = ticks.find(([c]) => c === k);
        return (
          <div key={k} style={{ opacity: vis * (d ? 0.3 : 1) }}>
            <div style={{ position: 'absolute', left: cx - cw / 2, top: y, width: cw, height: 76, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: INK,
              background: g ? 'rgba(123,97,255,0.30)' : m && m.k === '1' ? 'rgba(33,196,93,0.18)' : m && (m.k === '2' || m.k === '2+') ? VT : '#fff',
              border: `5px solid ${g ? VIO : hot ? col : '#cfd4e2'}`, transform: `scale(${1 + 0.2 * pv})`, boxShadow: pv > 0.05 ? `0 0 ${24 * pv}px ${OK}` : '0 3px 8px rgba(30,40,80,0.08)' }}>{k}</div>
            {m && (
              <div style={{ position: 'absolute', left: cx - step / 2, top: y + 82, width: step, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: '56px', color: col, transform: `scale(${Math.min(1.15, pop(f, m.at))})` }}>{KTXT[m.k]}</div>
            )}
            {m && m.flat && (
              <div style={{ position: 'absolute', left: cx - 24, top: y + 146, width: 48, height: 9, borderRadius: 5, background: RED, opacity: ease(f, m.at + 4, 8) }} />
            )}
            {tk && f >= tk[1] && (
              <div style={{ position: 'absolute', left: cx - 30, top: y + 146, width: 60, height: 26, transform: `scale(${Math.min(1, pop(f, tk[1]))})` }}>
                <div style={{ position: 'absolute', left: 4, top: 0, width: 24, height: 24, borderRadius: '50%', background: GRN }} />
                <div style={{ position: 'absolute', left: 32, top: 0, width: 24, height: 24, borderRadius: '50%', background: VIO }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const cxn = (k: number) => 120 + (k - 0.5) * 84;

const Hop: React.FC<{ x1: number; x2: number; y: number; H: number; start: number; color: string; dur?: number; label?: string; lstart?: number }> = ({ x1, x2, y, H, start, color, dur = 14, label, lstart }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const mx = (x1 + x2) / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x1} ${y} Q ${mx} ${y - H} ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
        {p > 0.92 && <polygon points={`${x2},${y + 2} ${x2 - 13},${y - 20} ${x2 + 13},${y - 20}`} fill={color} />}
      </svg>
      {label && lstart !== undefined && (
        <Label x={mx} y={y - H / 2 - 66} start={lstart} size={52} color={color}>{label}</Label>
      )}
    </>
  );
};

// ---------- triangles (drawn from their true side lengths) ----------
type Pt = [number, number];
/** Geometry order [base, left leg, right leg] and the index of each in the sorted triple. The odd side is the base. */
const ord = (a: number, b: number, c: number) => {
  const v = [a, b, c];
  const ib = a === b && b === c ? 2 : b === c ? 0 : 2;
  const rest = [0, 1, 2].filter((i) => i !== ib);
  const [il, ir] = v[rest[1]] >= v[rest[0]] ? [rest[1], rest[0]] : [rest[0], rest[1]];
  return { g: [v[ib], v[il], v[ir]] as [number, number, number], idx: [ib, il, ir] };
};
const geo = (g: [number, number, number], cx: number, by: number, u: number, rot = 0) => {
  const [b, p, q] = g;
  const ax = (p * p + b * b - q * q) / (2 * b);
  const h = Math.sqrt(Math.max(0, p * p - ax * ax));
  const xs = [0, b, ax];
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
  let pts: Pt[] = [[0, 0], [b, 0], [ax, h]].map(([x, y]): Pt => [cx + (x - mid) * u, by - y * u]);
  if (rot) {
    const ox = cx, oy = by - (h * u) / 2, r = (rot * Math.PI) / 180;
    pts = pts.map(([x, y]): Pt => [ox + (x - ox) * Math.cos(r) - (y - oy) * Math.sin(r), oy + (x - ox) * Math.sin(r) + (y - oy) * Math.cos(r)]);
  }
  const [L, R, P] = pts;
  const cen: Pt = [(L[0] + R[0] + P[0]) / 3, (L[1] + R[1] + P[1]) / 3];
  const mids: Pt[] = [[(L[0] + R[0]) / 2, (L[1] + R[1]) / 2], [(L[0] + P[0]) / 2, (L[1] + P[1]) / 2], [(R[0] + P[0]) / 2, (R[1] + P[1]) / 2]];
  const out: Pt[] = mids.map((m) => {
    const dx = m[0] - cen[0], dy = m[1] - cen[1], l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  });
  return { pts, mids, out, cen, h };
};
type Lab = [string, number][];
const TriCore: React.FC<{ g: [number, number, number]; cx: number; by: number; u: number; start: number; end?: number; color?: string; lab?: Lab[]; hi?: [number, number, string][]; rot?: number; ra?: number; dash?: boolean; q?: string; grey?: boolean; d?: number }> = ({
  g, cx, by, u, start, end = INF, color = VIO, lab = [], hi = [], rot = 0, ra, dash = false, q, grey = false, d = 44,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = grey ? MET : color;
  const { pts, mids, out } = geo(g, cx, by, u, rot);
  const s = Math.min(1.06, pop(f, start));
  const segs: [Pt, Pt][] = [[pts[0], pts[1]], [pts[0], pts[2]], [pts[1], pts[2]]];
  const [L, R, P] = pts;
  let raPts = '';
  if (ra !== undefined && f >= ra) {
    const v1: Pt = [L[0] - P[0], L[1] - P[1]], v2: Pt = [R[0] - P[0], R[1] - P[1]];
    const n1 = Math.hypot(...v1), n2 = Math.hypot(...v2), k = 34;
    const a: Pt = [P[0] + (v1[0] / n1) * k, P[1] + (v1[1] / n1) * k], b: Pt = [P[0] + (v2[0] / n2) * k, P[1] + (v2[1] / n2) * k];
    raPts = `${P[0]},${P[1]} ${a[0]},${a[1]} ${a[0] + b[0] - P[0]},${a[1] + b[1] - P[1]} ${b[0]},${b[1]}`;
  }
  const cen = geo(g, cx, by, u, rot).cen;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 6), transformOrigin: `${cx}px ${by}px`, transform: `scale(${s})` }} width={1920} height={1080}>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={grey ? 'rgba(141,154,179,0.14)' : 'rgba(123,97,255,0.12)'} stroke={col} strokeWidth={7} strokeLinejoin="round" strokeDasharray={dash ? '14 12' : undefined} />
      {hi.map(([i, a, c], k) => f >= a && <line key={k} x1={segs[i][0][0]} y1={segs[i][0][1]} x2={segs[i][1][0]} y2={segs[i][1][1]} stroke={c} strokeWidth={14} strokeLinecap="round" opacity={ease(f, a, 8)} />)}
      {raPts && <polyline points={raPts} fill="none" stroke={RED} strokeWidth={6} />}
      {lab.map((ls, i) => {
        const act = ls.filter(([, a]) => f >= a);
        if (!act.length) return null;
        const [txt, a] = act[act.length - 1];
        return <text key={i} x={mids[i][0] + out[i][0] * d} y={mids[i][1] + out[i][1] * d} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill={INK} opacity={ease(f, a, 6)}>{txt}</text>;
      })}
      {q && <text x={cen[0]} y={cen[1] + 10} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(48, u * 1.1)} fontWeight={900} fill={VIO}>{q}</text>}
    </svg>
  );
};
/** A triangle from its sorted sides; `sp` = the frames its three sides are spoken (in sorted order), `nolab` hides the side labels. */
const Tri: React.FC<{ s: [number, number, number]; cx: number; by: number; u: number; sp: [number, number, number]; end?: number; color?: string; nolab?: boolean; first?: number; rot?: number; ra?: number; grey?: boolean; hi?: [number, number, string][]; d?: number }> = ({
  s, cx, by, u, sp, end, color, nolab, first, rot, ra, grey, hi, d,
}) => {
  const { g, idx } = ord(...s);
  const lab: Lab[] = nolab ? [] : [0, 1, 2].map((i) => [[String(s[idx[i]]), sp[idx[i]]]] as Lab);
  return <TriCore g={g} cx={cx} by={by} u={u} start={first ?? Math.min(...sp)} end={end} color={color} lab={lab} rot={rot} ra={ra} grey={grey} hi={hi} d={d} />;
};
const triH = (s: [number, number, number], u: number) => geo(ord(...s).g, 0, 0, u).h;
void triH;

/** Flat "triangle": the long side as a red bar with the two short sides laid end to end under it. */
const FlatBars: React.FC<{ cx: number; y: number; u: number; a: number; b: number; tot: number; st: [number, number, number]; end?: number }> = ({ cx, y, u, a, b, tot, st, end = INF }) => {
  const f = useCurrentFrame();
  if (f < st[0] || f >= end) return null;
  const x0 = cx - (tot * u) / 2;
  const bar = (x: number, yy: number, w: number, bg: string, txt: string, s: number, o = 1) => (
    <div style={{ position: 'absolute', left: x, top: yy, width: w * ease(f, s, 10), height: 60, boxSizing: 'border-box', borderRadius: 12, background: bg, border: '4px solid #fff', color: '#fff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: o * ease(f, s, 4) }}>
      <span style={{ opacity: ease(f, s + 6, 6) }}>{txt}</span>
    </div>
  );
  const fail = a + b < tot;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {bar(x0, y, tot * u, RED, String(tot), st[2])}
      {bar(x0, y + 74, a * u, GRN, String(a), st[0])}
      {bar(x0 + a * u, y + 74, b * u, VIO, String(b), st[1])}
      {fail && f >= st[2] && <div style={{ position: 'absolute', left: x0 + (a + b) * u, top: y + 74, width: (tot - a - b) * u, height: 60, boxSizing: 'border-box', border: `4px dashed ${RED}`, borderRadius: 12, opacity: ease(f, st[2] + 6, 10) }} />}
    </div>
  );
};

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 300, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many whole numbers <Tex tex="n" size={sz} /> {mk(m1, 'from 1 to 20')} is there {mk(m3, 'exactly one triangle')} with {mk(m4, 'whole-number side lengths')} and {mk(m2, <>perimeter <Tex tex="n" size={sz} /></>)}? (Triangles with the same three side lengths count as one.)
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['2', '3', '4', '5', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const PC: React.FC<{ n: number; start: number; x?: number; y?: number; end?: number; center?: boolean }> = ({ n, start, x = 140, y = 320, end, center }) => (
  <Chip x={x} y={y} start={start} end={end} color={INK} soft size={52} center={center}>perimeter {n}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tJ = wf(scene, 0, "jules's");
  const tTwo = wf(scene, 0, 'two');
  const tTri = wf(scene, 0, 'triangles');
  const tInch = wf(scene, 0, 'add an inch', 2);
  const tAdd = wf(scene, 0, 'add');
  const tIt = wf(scene, 0, 'it makes');
  const tFew = wf(scene, 0, 'fewer');
  const n = f >= tInch ? 8 : 7;
  const R = 135, LX = 470, LY = 560;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={LX} cy={LY} r={R} fill="none" stroke={STRING} strokeWidth={14} opacity={ease(f, 4, 10)} />
        {Array.from({ length: n }, (_, i) => {
          const a = ((-90 + (i * 360) / n) * Math.PI) / 180;
          const sc = n === 8 && i === 7 ? Math.min(1.2, pop(f, tInch)) : 1;
          const x1 = LX + Math.cos(a) * (R - 22 * sc), y1 = LY + Math.sin(a) * (R - 22 * sc), x2 = LX + Math.cos(a) * (R + 22 * sc), y2 = LY + Math.sin(a) * (R + 22 * sc);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={ease(f, 10 + i * 2, 8)} />;
        })}
      </svg>
      <Chip x={LX} y={330} center start={tJ} color={GRN} size={52}>Jules</Chip>
      <Label x={LX} y={730} start={14} end={tInch} size={60}>7 inches</Label>
      <Label x={LX} y={730} start={tInch} size={60} color={VIO}>8 inches</Label>
      <Tri s={[1, 3, 3]} cx={960} by={700} u={100} sp={[tTwo + 4, tTwo + 4, tTwo + 4]} end={Math.min(tIt - 4, tAdd)} />
      <Tri s={[2, 2, 3]} cx={1330} by={700} u={100} sp={[tTwo + 24, tTwo + 24, tTwo + 24]} end={Math.min(tIt - 4, tAdd)} />
      <Dot x={1650} y={540} value="2" start={tTri + 6} color={VIO} size={130} end={Math.min(tIt - 4, tAdd)} />
      <Tri s={[2, 3, 3]} cx={1150} by={700} u={100} sp={[tIt, tIt, tIt]} />
      <Label x={1560} y={470} start={tFew} size={110} weight={900} color={RED}>fewer?!</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['two', 'three', 'four', 'five', 'six'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Strip y={140} start={wf(scene, 1, 'from one')} />
      <QCard y={300} w={1800} sz={50} m1={wf(scene, 1, 'from one')} m2={wf(scene, 1, 'perimeter')} m3={wf(scene, 2, 'exactly one triangle')} m4={wf(scene, 2, 'whole-number')} />
      <ChoiceRow x={120} y={660} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const tz = wf(scene, 0, 'not zero');
  const t1 = wf(scene, 0, 'exactly one');
  const t2 = wf(scene, 0, 'not two', 1);
  const w = sq(scene, 1, 'two two three three two two');
  const ex = (x: number, s: number, t: string, c: string) => <Chip x={x} y={685} start={s} end={w[0]} color={c} soft size={56}>{t}</Chip>;
  return (
    <>
      <Strip y={140} />
      <QCard y={280} w={1800} sz={48} />
      <ChoiceRow x={60} y={560} size={48} />
      {ex(260, tz, '0 → no', RED)}
      {ex(760, t1, '1 → ✓', OK)}
      {ex(1260, t2, '2 → no', RED)}
      <Tri s={[2, 2, 3]} cx={560} by={765} u={70} sp={[w[0], w[1], w[2]]} nolab />
      <Tri s={[2, 2, 3]} cx={1360} by={765} u={70} sp={[w[3], w[4], w[5]]} nolab rot={180} />
      <Seq x={560} y={778} items={[['2', w[0]], ['2', w[1]], ['3', w[2]]]} />
      <Seq x={1360} y={778} items={[['3', w[3]], ['2', w[4]], ['2', w[5]]]} />
      <Label x={960} y={680} start={wf(scene, 1, 'count as')} size={96} weight={900} color={OK}>=</Label>
      <div style={{ opacity: f < 0 ? 0 : 1 }} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const tRule = wf(scene, 0, 'test');
  const tShort = wf(scene, 0, 'short');
  const tAdd = wf(scene, 0, 'plus');
  const tMore = wf(scene, 0, 'beat');
  const tLong = wf(scene, 0, 'longest');
  const tSq = wf(scene, 1, 'flat');
  const lw = sq(scene, 1, 'one one two');
  const up = ease(f, tAdd, 30);
  const down = ease(f, tSq, 26);
  const h = 233 * up * (1 - down);
  const LXp = 660, RXp = 1260, BY = 700;
  const ax = 960, ay = BY - h;
  const figO = f >= L3 ? 1 - 0.6 * ease(f, L3, 12) : 1;
  const redT = down;
  return (
    <>
      <Strip y={140} />
      <div style={{ opacity: figO }}>
        {f >= tRule && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <line x1={LXp} y1={BY} x2={RXp} y2={BY} stroke={redT > 0.5 ? RED : MET} strokeWidth={26} strokeLinecap="round" opacity={ease(f, tRule, 10)} />
            {f >= tShort - 8 && <line x1={LXp} y1={BY} x2={ax} y2={ay} stroke={GRN} strokeWidth={20} strokeLinecap="round" opacity={ease(f, tShort - 8, 8)} />}
            {f >= tShort - 8 && <line x1={RXp} y1={BY} x2={ax} y2={ay} stroke={VIO} strokeWidth={20} strokeLinecap="round" opacity={ease(f, tShort - 8, 8)} />}
          </svg>
        )}
        <Label x={760} y={480} start={tAdd + 8} end={tSq} size={50} color={GRN}>short</Label>
        <Label x={1160} y={480} start={tAdd + 8} end={tSq} size={50} color={VIO}>short</Label>
        <Label x={960} y={750} start={tLong} end={lw[2]} size={52} color={MET}>longest</Label>
        <Label x={810} y={620} start={lw[0]} size={56} color={GRN} weight={900}>1</Label>
        <Label x={1110} y={620} start={lw[1]} size={56} color={VIO} weight={900}>1</Label>
        <Label x={960} y={750} start={lw[2]} size={56} color={RED} weight={900}>2</Label>
      </div>
      <EqSplit x={960} y={300} center end={L3} size={78} parts={[[W('short'), tShort], [W('+ short'), tAdd], [W('>'), tMore], [W('longest'), tLong]]} />
      <Chip x={1500} y={560} center start={wf(scene, 1, 'flat')} end={L3} color={RED} size={52}>tie = flat</Chip>
      <Eq3 x={960} y={300} start={L3 + 4} tex={T`\text{longest} < \dfrac{1}{2} \times \text{perimeter}`} size={72} />
    </>
  );
};
const Eq3: React.FC<{ x: number; y: number; start: number; tex: string; size: number }> = ({ x, y, start, tex, size }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(-50%, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) }}><Tex tex={tex} size={size} /></div>;
};

// ---------- solution 1: the list ----------
const List: SceneComponent = ({ scene }) => {
  const Ls = scene.lines.map((_, i) => at(scene, i));
  const mk = (n: number, k: Kind, a: number, extra: Partial<Mk> = {}): Mk => ({ n, k, at: a, ...extra });
  const marks: Mk[] = [
    mk(1, '0', wf(scene, 0, 'one')), mk(2, '0', wf(scene, 0, 'two')),
    mk(3, '1', wf(scene, 0, "that's one", 1)),
    mk(4, '0', wf(scene, 1, 'no triangle', 1)),
    mk(5, '1', wf(scene, 2, 'just one', 1)),
    mk(6, '1', wf(scene, 3, 'just one', 1)),
    mk(7, '2', wf(scene, 4, "that's two", 1)),
    mk(8, '1', wf(scene, 5, 'just one', 1)),
    mk(9, '2+', wf(scene, 6, 'three four', 1, 8)), mk(10, '2+', wf(scene, 6, 'three four', 1, 0, 1)),
    mk(11, '2+', wf(scene, 7, 'four', 0, 14, 1)),
  ];
  const win = (i: number, kids: React.ReactNode) => <Win from={Ls[i]} to={i + 1 < Ls.length ? Ls[i + 1] : INF}>{kids}</Win>;
  const u3 = sq(scene, 0, 'one one one', 'perimeter three');
  const f2 = sq(scene, 1, 'one one two');
  const t5 = sq(scene, 2, 'one two two');
  const x5 = sq(scene, 2, 'one one three', 'split');
  const t6 = sq(scene, 3, 'two two two');
  const t7a = sq(scene, 4, 'one three three');
  const t7b = sq(scene, 4, 'two two three', 'and');
  const t8 = sq(scene, 5, 'two three three');
  const a9 = sq(scene, 6, 'one four four'), b9 = sq(scene, 6, 'two three four', 'and');
  const a10 = sq(scene, 6, 'two four four', 'ten'), b10 = sq(scene, 6, 'three three four', 'ten');
  const a11 = sq(scene, 7, 'one five five'), b11 = sq(scene, 7, 'three four four', 'and');
  return (
    <>
      <Strip y={140} marks={marks} />
      {win(0, <>
        <PC n={3} start={wf(scene, 0, 'perimeter three')} />
        <Label x={960} y={450} start={wf(scene, 0, "can't")} end={wf(scene, 0, 'perimeter three')} size={56} color={MET}>too small for a triangle</Label>
        <Tri s={[1, 1, 1]} cx={960} by={730} u={220} sp={u3 as [number, number, number]} />
      </>)}
      {win(1, <>
        <PC n={4} start={wf(scene, 1, 'four')} />
        <FlatBars cx={900} y={450} u={230} a={1} b={1} tot={2} st={f2 as [number, number, number]} />
        <Chip x={1450} y={490} center start={wf(scene, 1, 'flat')} color={RED} size={56}>flat</Chip>
        <Label x={900} y={680} start={wf(scene, 1, 'no triangle')} size={64} color={RED}>no triangle</Label>
      </>)}
      {win(2, <>
        <PC n={5} start={wf(scene, 2, 'five')} />
        <Tri s={[1, 2, 2]} cx={560} by={740} u={150} sp={t5 as [number, number, number]} />
        <FlatBars cx={1400} y={500} u={150} a={1} b={1} tot={3} st={[x5[0], x5[1], x5[2]]} />
        <Label x={1400} y={680} start={wf(scene, 2, "can't close")} size={56} color={RED}>can't close</Label>
      </>)}
      {win(3, <>
        <PC n={6} start={wf(scene, 3, 'six')} />
        <EqSplit x={420} y={500} parts={[[T`\text{longest} < 3`, wf(scene, 3, 'under three', 1)]]} size={72} />
        <Tri s={[2, 2, 2]} cx={1300} by={740} u={200} sp={t6 as [number, number, number]} />
      </>)}
      {win(4, <>
        <PC n={7} start={wf(scene, 4, 'seven')} />
        <EqSplit x={740} y={316} parts={[[T`\text{longest} = 3`, wf(scene, 4, 'is three', 1)]]} size={68} />
        <Tri s={[1, 3, 3]} cx={620} by={740} u={100} sp={t7a as [number, number, number]} />
        <Tri s={[2, 2, 3]} cx={1280} by={740} u={100} sp={t7b as [number, number, number]} />
      </>)}
      {win(5, <>
        <PC n={8} start={wf(scene, 5, 'eight')} />
        <EqSplit x={740} y={316} parts={[[T`\text{longest} = 3`, wf(scene, 5, 'is three', 1)]]} size={68} />
        <Tri s={[2, 3, 3]} cx={1300} by={740} u={130} sp={t8 as [number, number, number]} />
      </>)}
      {win(6, <>
        <PC n={9} start={Ls[6] - Ls[6] + wf(scene, 6, 'nine')} x={120} y={320} />
        <Tri s={[1, 4, 4]} cx={250} by={700} u={50} sp={a9 as [number, number, number]} nolab />
        <Tri s={[2, 3, 4]} cx={560} by={700} u={50} sp={b9 as [number, number, number]} nolab />
        <Seq x={250} y={745} items={[['1', a9[0]], ['4', a9[1]], ['4', a9[2]]]} />
        <Seq x={560} y={745} items={[['2', b9[0]], ['3', b9[1]], ['4', b9[2]]]} />
      </>)}
      <Win from={Ls[6]} to={Ls[7] + 60}>
        <PC n={10} start={wf(scene, 6, 'ten')} x={1000} y={320} />
        <Tri s={[2, 4, 4]} cx={1100} by={700} u={50} sp={a10 as [number, number, number]} nolab />
        <Tri s={[3, 3, 4]} cx={1420} by={700} u={50} sp={b10 as [number, number, number]} nolab />
        <Seq x={1100} y={745} items={[['2', a10[0]], ['4', a10[1]], ['4', a10[2]]]} />
        <Seq x={1420} y={745} items={[['3', b10[0]], ['3', b10[1]], ['4', b10[2]]]} />
      </Win>
      {win(7, <>
        <PC n={11} start={wf(scene, 7, 'eleven')} />
        <Tri s={[1, 5, 5]} cx={420} by={700} u={50} sp={a11 as [number, number, number]} nolab />
        <Tri s={[3, 4, 4]} cx={900} by={700} u={50} sp={b11 as [number, number, number]} nolab />
        <Seq x={420} y={745} items={[['1', a11[0]], ['5', a11[1]], ['5', a11[2]]]} />
        <Seq x={900} y={745} items={[['3', b11[0]], ['4', b11[1]], ['4', b11[2]]]} />
        <Chip x={1500} y={520} center start={wf(scene, 7, 'at least two')} color={VIO} size={54}>at least two</Chip>
      </>)}
    </>
  );
};

// ---------- solution 1: the ladder ----------
const Ladder: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const sy = 140 + 300 * ease(f, L[3], 18);
  const hop = (a: number, b: number) => ({ x1: cxn(a), x2: cxn(b) });
  const AY = 440 - 8;
  const w1 = sq(scene, 1, 'one three three two four four');
  const tBec = wf(scene, 1, 'becomes');
  const tm = ease(f, tBec, 22);
  const g: [number, number, number] = [1 + tm, 3 + tm, 3 + tm];
  const addT = wf(scene, 0, 'add');
  const bub = [wf(scene, 0, 'add one', 1), wf(scene, 0, 'every'), wf(scene, 0, 'side')];
  const lay = geo([1, 3, 3], 560, 670, 90);
  const cs = (a: number, b: number) => hop(a, b);
  const s5 = sq(scene, 4, 'ten thirteen sixteen nineteen twelve fifteen eighteen');
  const s6 = sq(scene, 5, 'fourteen seventeen twenty');
  const marks: Mk[] = [...FINAL,
    { n: 13, k: '2+', at: s5[1] }, { n: 16, k: '2+', at: s5[2] }, { n: 19, k: '2+', at: s5[3] },
    { n: 12, k: '2+', at: s5[4] }, { n: 15, k: '2+', at: s5[5] }, { n: 18, k: '2+', at: s5[6] },
    { n: 14, k: '2+', at: s6[0] }, { n: 17, k: '2+', at: s6[1] }, { n: 20, k: '2+', at: s6[2] },
  ];
  const tG = wf(scene, 5, 'every perimeter');
  const glow: [number, number][] = range(9, 20).map((k, i) => [k, tG + i * 2]);
  const sh = wf(scene, 2, 'short'), lg = wf(scene, 2, 'longest');
  return (
    <>
      <Strip y={sy} marks={marks} glow={glow} pulses={[[10, s5[0]]]} />
      {/* L1-L3: the triangle that grows */}
      <Win from={0} to={L[3]}>
        <TriCore g={g} cx={560} by={670} u={90} start={addT} lab={[[['1', w1[0]], ['2', w1[3]]], [['3', w1[1]], ['4', w1[4]]], [['3', w1[2]], ['4', w1[5]]]]}
          hi={[[0, sh, GRN], [1, sh, GRN], [2, lg, VIO]]} d={46} />
        {[0, 1, 2].map((i) => (
          <Dot key={i} x={lay.mids[i][0] + lay.out[i][0] * 130} y={lay.mids[i][1] + lay.out[i][1] * 130} value="+1" start={bub[i]} end={L[1] + 4} color={VIO} size={96} />
        ))}
        <EqSplit x={1000} y={400} end={L[2]} parts={[[W('perimeter:'), wf(scene, 1, 'perimeter')], [T`+1 + 1 + 1 =`, wf(scene, 1, 'grows')], [T`+3`, wf(scene, 1, 'three', 0, 0, 2)]]} size={64} lastColor={OK} />
        <EqSplit x={1000} y={380} parts={[[W('short sides:'), sh], [T`+1 + 1 =`, wf(scene, 2, 'gain')], [T`+2`, wf(scene, 2, 'two')]]} size={64} lastColor={VIO} />
        <EqSplit x={1000} y={490} parts={[[W('longest:'), lg], [T`+1`, wf(scene, 2, 'only one', 1)]]} size={64} lastColor={VIO} />
        <Chip x={1000} y={620} start={wf(scene, 2, 'still')} color={OK} size={56}>still a triangle ✓</Chip>
      </Win>
      {/* L4-L6: the climb along the strip */}
      <Label x={960} y={620} start={wf(scene, 3, 'different')} end={L[4]} size={60}>different triangles stay different</Label>
      <Hop {...cs(7, 10)} y={AY} H={110} start={wf(scene, 3, 'three steps')} color={VIO} label="+3" lstart={wf(scene, 3, 'three steps')} />
      <Label x={cxn(8.5)} y={235} start={wf(scene, 3, 'at least as many')} end={L[4]} size={52} color={VIO}>at least as many</Label>
      <Hop {...cs(10, 13)} y={AY} H={110} start={s5[1] - 12} color={VIO} />
      <Hop {...cs(13, 16)} y={AY} H={110} start={s5[2] - 12} color={VIO} />
      <Hop {...cs(16, 19)} y={AY} H={110} start={s5[3] - 12} color={VIO} />
      <Hop {...cs(9, 12)} y={AY} H={180} start={s5[4] - 12} color={GRN} />
      <Hop {...cs(12, 15)} y={AY} H={180} start={s5[5] - 12} color={GRN} />
      <Hop {...cs(15, 18)} y={AY} H={180} start={s5[6] - 12} color={GRN} />
      <Hop {...cs(11, 14)} y={AY} H={250} start={s6[0] - 12} color={C.amber} />
      <Hop {...cs(14, 17)} y={AY} H={250} start={s6[1] - 12} color={C.amber} />
      <Hop {...cs(17, 20)} y={AY} H={250} start={s6[2] - 12} color={C.amber} />
      <EqSplit x={960} y={640} center size={76} parts={[[W('every perimeter past 8:'), wf(scene, 5, 'past eight')], [W('2+'), wf(scene, 5, 'at least')]]} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: the reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const w = sq(scene, 0, 'three five six eight');
  const t4 = at(scene, 1);
  const keep = [3, 5, 6, 8];
  const dim = range(1, 20).filter((k) => !keep.includes(k)).map((k): [number, number] => [k, wf(scene, 0, 'leaves')]);
  return (
    <>
      <Strip y={140} marks={FINAL} dim={dim} pulses={keep.map((k, i): [number, number] => [k, w[i]])} />
      {[3, 5, 6, 8].map((v, i) => <Dot key={v} x={420 + i * 190} y={480} value={String(v)} start={w[i] + 4} color={OK} size={130} />)}
      <Badge x={1450} y={480} value="4" start={t4} />
      <Confetti x={1450} y={480} start={t4} seed={4} />
      <ChoiceRow x={420} y={650} size={64} greenAt={wf(scene, 1, 'choice c', 1)} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: two recipes ----------
const BW = 54;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tCards = wf(scene, 0, 'recipes');
  const r1 = sq(scene, 0, 'one seven seven two six seven', 'sides');
  const r1b = sq(scene, 0, 'two six seven', 'move');
  const slide1 = wf(scene, 0, 'over');
  const r2 = sq(scene, 1, 'two seven seven', 'sixteen');
  const r2b = sq(scene, 1, 'three six seven', 'again');
  const slide2 = wf(scene, 1, 'again');
  // cards
  const card = (x: number, c: number, key: string) => <Card key={key} x={x} y={330} w={870} h={490} start={tCards} end={L[2]} color={c === 0 ? '#cfd4e2' : '#cfd4e2'} />;
  const blocks = (x: number, y0: number, rowsV: [number, number][], starts: number[], slide: number, recolor: number, moveFrom: number, moveTo: number, labs: [string, number, string, number][]) => {
    const col = f >= recolor ? VIO : GRN;
    const sp = ease(f, slide, 24);
    const done = f >= slide + 24;
    const bx = x + 130;
    const ry = (i: number) => y0 + i * 78;
    return (
      <>
        {rowsV.map(([v0, v1], i) => {
          if (f < starts[i]) return null;
          const nb = done ? v1 : v0;
          const [t0, s0, t1, s1] = labs[i];
          const lab = f >= s1 ? t1 : t0;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: x + 30, top: ry(i) - 2, width: 80, textAlign: 'center', fontSize: 54, fontWeight: 900, color: col, opacity: ease(f, s0, 6) }}>{lab}</div>
              {Array.from({ length: nb }, (_, k) => (
                <div key={k} style={{ position: 'absolute', left: bx + k * BW, top: ry(i), width: BW - 6, height: 60, borderRadius: 10, background: col, opacity: ease(f, starts[i] + k * 2, 6) }} />
              ))}
            </div>
          );
        })}
        {f >= slide && !done && (() => {
          const x1 = bx + (rowsV[moveFrom][0] - 1) * BW, x2 = bx + rowsV[moveTo][0] * BW;
          return <div style={{ position: 'absolute', left: x1 + (x2 - x1) * sp, top: ry(moveFrom) + (ry(moveTo) - ry(moveFrom)) * sp - Math.sin(Math.PI * sp) * 36, width: BW - 6, height: 60, borderRadius: 10, background: C.amber, boxShadow: '0 6px 16px rgba(245,159,10,0.5)' }} />;
        })()}
      </>
    );
  };
  // L3 strip ticks
  const tk7 = wf(scene, 2, 'seven');
  const tk9 = wf(scene, 2, 'nine');
  const ticks: [number, number][] = [[7, tk7], ...range(9, 20).map((k, i): [number, number] => [k, tk9 + i * 2])];
  // L4 merge
  const m1 = wf(scene, 3, 'are the same');
  const a8 = sq(scene, 3, 'two three three', 'eight'), b8 = sq(scene, 3, 'three two three', 'and');
  const mv8 = ease(f, m1 - 12, 22);
  const cT = wf(scene, 3, 'collides', 0, 6);
  const mv5 = ease(f, cT, 20);
  const t5 = wf(scene, 3, 'five');
  const rowY = (i: number) => 425 + i * 72;
  const bar = (x: number, i: number, n: number, c: string, s0: number) => Array.from({ length: n }, (_, k) => (
    <div key={`${x}-${i}-${k}`} style={{ position: 'absolute', left: x + k * BW, top: rowY(i), width: BW - 6, height: 60, borderRadius: 10, background: c, opacity: ease(f, s0 + k * 2, 6) }} />
  ));
  const merged = (x0: number, x1: number, mv: number, vals: number[], s0: number, fadeAt: number) => {
    const px = x1 + (x0 - x1) * (1 - mv);
    const order = [1, 0, 2];
    return vals.map((n, i) => {
      const y = rowY(i) + (rowY(order[i]) - rowY(i)) * mv;
      return Array.from({ length: n }, (_, k) => <div key={`${i}-${k}`} style={{ position: 'absolute', left: px + k * BW, top: y, width: BW - 6, height: 60, borderRadius: 10, background: VIO, opacity: 0.85 * ease(f, s0 + k * 2, 6) * (1 - ease(f, fadeAt, 8)) }} />);
    });
  };
  return (
    <>
      <Strip y={140} marks={FINAL} ticks={f >= L[2] ? ticks : []} />
      {/* L1-L2 cards */}
      <Win from={tCards} to={L[2]}>
        {card(60, 0, 'a')}{card(990, 1, 'b')}
        <Chip x={90} y={345} start={wf(scene, 0, 'odd')} color={INK} soft size={50}>Odd perimeter</Chip>
        <Chip x={1020} y={345} start={wf(scene, 1, 'even')} color={INK} soft size={50}>Even perimeter</Chip>
        <Chip x={90} y={440} start={wf(scene, 0, 'fifteen')} color={GRN} size={50}>perimeter 15</Chip>
        <Chip x={1020} y={440} start={wf(scene, 1, 'sixteen')} color={GRN} size={50}>perimeter 16</Chip>
        {blocks(60, 545, [[1, 2], [7, 6], [7, 7]], [r1[0], r1[1], r1[2]], slide1, slide1 + 26, 1, 0, [['1', r1[0], '2', r1b[0]], ['7', r1[1], '6', r1b[1]], ['7', r1[2], '7', r1b[2]]])}
        {blocks(990, 545, [[2, 3], [7, 6], [7, 7]], [r2[0], r2[1], r2[2]], slide2, slide2 + 26, 1, 0, [['2', r2[0], '3', r2b[0]], ['7', r2[1], '6', r2b[1]], ['7', r2[2], '7', r2b[2]]])}
      </Win>
      {/* L3 */}
      <Chip x={720} y={360} center start={wf(scene, 2, 'recipes')} end={L[3]} color={GRN} size={50}>● Recipe 1</Chip>
      <Chip x={1180} y={360} center start={wf(scene, 2, 'recipes')} end={L[3]} color={VIO} size={50}>● Recipe 2</Chip>
      <Label x={960} y={480} start={wf(scene, 2, 'two different')} end={L[3]} size={64}>2 different triangles each</Label>
      {/* L4: collide (8 left, 5 right) */}
      <PC n={8} start={wf(scene, 3, 'eight')} x={120} y={320} />
      <PC n={5} start={t5} x={1000} y={320} />
      {bar(200, 0, 2, GRN, a8[0])}
      {bar(200, 1, 3, GRN, a8[1])}
      {bar(200, 2, 3, GRN, a8[2])}
      {[0, 1, 2].map((i) => <Label key={i} x={150} y={rowY(i) - 2} start={a8[i]} size={52} color={GRN} weight={900}>{['2', '3', '3'][i]}</Label>)}
      {f >= b8[0] && merged(640, 200, mv8, [3, 2, 3], b8[0], m1 + 24)}
      <Seq x={420} y={rowY(3) + 6} items={[['3', b8[0]], ['2', b8[1]], ['3', b8[2]]]} end={m1 - 2} color={VIO} />
      <Chip x={420} y={rowY(3) + 6} center start={m1} color={OK} size={52}>same triangle</Chip>
      {bar(1070, 0, 1, GRN, t5 + 2)}
      {bar(1070, 1, 2, GRN, t5 + 2)}
      {bar(1070, 2, 2, GRN, t5 + 2)}
      {f >= t5 + 2 && merged(1420, 1070, mv5, [2, 1, 2], t5 + 2, cT + 28)}
      <Chip x={1250} y={rowY(3) + 6} center start={wf(scene, 3, 'too')} color={OK} size={52}>same too</Chip>
      {/* L5 */}
      <Label x={120} y={765} center={false} start={wf(scene, 4, 'when')} size={56}>Pick it when</Label>
      <Chip x={480} y={755} start={wf(scene, 4, 'a list')} color={VIO} soft size={52}>a list could go on forever</Chip>
      <Chip x={1240} y={755} start={wf(scene, 4, 'sure')} color={GRN} size={52}>a sure reason</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, b: number, e: number) => (
    <>
      <Chip x={150} y={350} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={290} y={350} start={b} end={e} color={RED} size={56}>{v}</Chip>
    </>
  );
  const f1 = sq(scene, 0, 'one one two', 'counts');
  const e5 = wf(scene, 4, 'one one one', 0, 0);
  const w4 = sq(scene, 3, 'one two three', 'six');
  const w4b = sq(scene, 3, 'two two four', 'eight');
  const a1 = sq(scene, 4, 'one one one', 'skipped');
  const a2 = sq(scene, 4, 'two two two', 'and');
  void e5;
  const marks: Mk[] = [...FINAL,
    { n: 4, k: '1', at: wf(scene, 3, 'four'), until: L[4] + 70 },
    { n: 6, k: '2', at: w4[2] + 8, until: L[4] + 70, flat: true },
    { n: 8, k: '2+', at: w4b[2] + 8, until: L[4] + 70, flat: true },
    { n: 3, k: 'x', at: a1[2] + 6, until: L[5] + 45 },
    { n: 6, k: 'x', at: a2[2] + 6, until: L[5] + 45 },
    ...range(9, 20).map((k, i): Mk => ({ n: k, k: '2+', at: wf(scene, 5, 'past eight') + i * 2 })),
  ];
  return (
    <>
      <Strip y={140} marks={marks} glow={range(9, 20).map((k, i): [number, number] => [k, wf(scene, 5, 'past eight') + i * 2])} />
      <Card x={100} y={330} w={1720} h={500} start={0} />
      {hdr('D', '5', wf(scene, 0, 'choice d'), wf(scene, 0, 'five'), L[2])}
      {hdr('B', '3', wf(scene, 2, 'choice b'), wf(scene, 2, 'three'), L[4])}
      {hdr('A', '2', L[4] + 60, L[4] + 60, L[5])}
      {hdr('E', '6', wf(scene, 5, 'choice e'), wf(scene, 5, 'six'), INF)}
      {/* D 5 */}
      <FlatBars cx={620} y={440} u={200} a={1} b={1} tot={2} st={f1 as [number, number, number]} end={L[2]} />
      <Dot x={1250} y={520} value="✗" start={wf(scene, 0, 'triangle')} color={RED} size={150} end={L[2] + 40} />
      <Chip x={1250} y={625} center start={wf(scene, 0, 'perimeter of four')} end={L[2] + 40} color={INK} soft size={52}>perimeter 4</Chip>
      <EqSplit x={160} y={640} end={L[2]} parts={[[T`1 + 1 =`, wf(scene, 1, 'one plus one', 0, 6)], [T`2`, wf(scene, 1, 'ties two', 1)]]} size={64} />
      <Label x={730} y={652} start={wf(scene, 1, 'ties')} end={L[2]} size={52} color={RED}>a tie, not more</Label>
      <Label x={1250} y={745} start={wf(scene, 1, 'no triangle')} end={L[2] + 40} size={52} color={RED}>no triangle</Label>
      {/* B 3 */}
      <FlatBars cx={620} y={500} u={150} a={1} b={1} tot={2} st={[wf(scene, 2, 'flat'), wf(scene, 2, 'flat'), wf(scene, 2, 'flat')]} end={L[3]} />
      <Label x={1300} y={500} start={wf(scene, 2, 'let flat')} end={L[3]} size={60} color={RED}>flat counts</Label>
      <Label x={1300} y={600} start={wf(scene, 2, 'everywhere')} end={L[3]} size={56} color={RED}>everywhere</Label>
      <PC n={6} start={wf(scene, 3, 'six')} x={150} y={460} end={L[4] + 60} />
      <FlatBars cx={470} y={580} u={90} a={1} b={2} tot={3} st={[w4[0], w4[1], w4[2]]} end={L[4] + 60} />
      <PC n={8} start={wf(scene, 3, 'eight')} x={1000} y={460} end={L[4] + 60} />
      <FlatBars cx={1330} y={580} u={90} a={2} b={2} tot={4} st={[w4b[0], w4b[1], w4b[2]]} end={L[4] + 60} />
      {/* A 2 */}
      <Tri s={[1, 1, 1]} cx={560} by={740} u={170} sp={a1 as [number, number, number]} end={L[5] + 45} grey />
      <Tri s={[2, 2, 2]} cx={1250} by={740} u={150} sp={a2 as [number, number, number]} end={L[5] + 45} grey />
      <Chip x={900} y={420} center start={wf(scene, 4, 'skipped')} end={L[5] + 45} color={RED} size={56}>skipped</Chip>
      {/* E 6 */}
      <EqSplit x={960} y={520} center size={78} parts={[[W('every perimeter past 8:'), wf(scene, 5, 'past eight')], [W('2+'), wf(scene, 5, 'two')]]} lastColor={VIO} />
      <Label x={960} y={640} start={wf(scene, 5, 'too many')} size={60} color={RED}>too many</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; x: number; y: number; t1: number; t2: number }> = ({ w, sz, x, y, t1, t2 }) => (
  <>
    <Card x={x} y={y} w={w} h={sz * 5.4} start={0} color="#cfd4e2" />
    <Label x={x + 40} y={y + 24} center={false} start={t1} size={sz} w={w - 80} weight={900}>All three sides different.</Label>
    <Label x={x + 40} y={y + 24 + sz * 1.45} center={false} start={t2} size={sz} w={w - 80} weight={700}>Perimeters 1 to 12: how many have exactly one such triangle?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={120} y={250} w={1680} sz={60} t1={wf(scene, 0, 'all three')} t2={at(scene, 1) + 2} />
    <Strip n={12} x0={240} step={120} y={620} start={wf(scene, 1, 'from one')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={250} w={1240} sz={50} t1={0} t2={0} />
    <Strip n={12} x0={60} step={100} y={560} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const mk = (n: number, k: Kind, a: number, extra: Partial<Mk> = {}): Mk => ({ n, k, at: a, ...extra });
  const t8 = wf(scene, 0, 'eight');
  const w0 = sq(scene, 0, 'one two three', 'only');
  const w1 = sq(scene, 1, 'two three four', 'nine');
  const w1b = sq(scene, 1, 'two three four', 'but');
  const w2 = sq(scene, 2, 'two four five', 'eleven');
  const w2b = sq(scene, 2, 'three four five', 'twelve');
  const marks: Mk[] = [
    ...range(1, 8).map((k, i) => mk(k, '0', t8 + i * 2)),
    mk(9, '1', w1[2] + 10), mk(10, '0', wf(scene, 1, 'only reach nine', 2) + 4),
    mk(11, '1', w2[2] + 10), mk(12, '1', w2b[2] + 10),
  ];
  return (
    <>
      <Strip n={12} x0={240} step={120} y={140} marks={marks} pulses={[[9, wf(scene, 3, 'nine')], [11, wf(scene, 3, 'eleven')], [12, wf(scene, 3, 'twelve')]]} />
      <Win from={0} to={L[1]}>
        <EqSplit x={1100} y={400} parts={[[T`\text{longest} \le 3`, wf(scene, 0, 'at most three', 2)]]} size={72} />
        <FlatBars cx={620} y={460} u={130} a={1} b={2} tot={3} st={[w0[0], w0[1], w0[2]]} />
        <Chip x={1230} y={560} center start={wf(scene, 0, 'flat')} color={RED} size={56}>flat</Chip>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <PC n={9} start={wf(scene, 1, 'nine')} end={wf(scene, 1, 'ten')} />
        <PC n={10} start={wf(scene, 1, 'ten')} />
        <Tri s={[2, 3, 4]} cx={560} by={700} u={100} sp={[w1[0], w1[1], w1[2]]} />
      </Win>
      <Win from={L[1]} to={L[2] + 50}>
        <EqSplit x={1000} y={400} parts={[[T`\text{longest} \le 4`, wf(scene, 1, 'up to four', 2)]]} size={68} />
        <EqSplit x={1000} y={520} parts={[[T`2 + 3 + 4 =`, w1b[2]], [T`9`, wf(scene, 1, 'only reach nine', 2)]]} size={68} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <PC n={11} start={wf(scene, 2, 'eleven')} x={340} y={340} />
        <PC n={12} start={wf(scene, 2, 'twelve')} x={1140} y={340} />
        <Tri s={[2, 4, 5]} cx={560} by={700} u={90} sp={[w2[0], w2[1], w2[2]]} />
        <Tri s={[3, 4, 5]} cx={1360} by={700} u={90} sp={[w2b[0], w2b[1], w2b[2]]} ra={wf(scene, 2, 'right')} />
      </Win>
      <Win from={L[3]} to={INF}>
        {[9, 11, 12].map((v, i) => <Dot key={v} x={560 + i * 220} y={520} value={String(v)} start={wf(scene, 3, ['nine', 'eleven', 'twelve'][i])} color={OK} size={140} />)}
        <Badge x={1450} y={520} value="3" start={L[4]} />
        <Confetti x={1450} y={520} start={L[4]} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={960} y={300} center size={92} end={L2 + 400} parts={[[W('Longest side'), wf(scene, 0, 'longest')], [W('<'), wf(scene, 0, 'under')], [W('half the perimeter'), wf(scene, 0, 'half')]]} />
      <FlatBars cx={960} y={470} u={130} a={1} b={1} tot={2} st={[wf(scene, 0, 'flat'), wf(scene, 0, 'flat'), wf(scene, 0, 'flat')]} end={L2 + 400} />
      <Label x={960} y={640} start={wf(scene, 0, 'never')} end={L2 + 400} size={72} color={RED}>a flat tie never counts</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Tie a loop of string tonight and test a few perimeters yourself. Happy tinkering!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-list': List,
  'sol1-ladder': Ladder,
  'sol1-reveal': Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a 7-inch loop with two triangles, an 8-inch loop with a "?". No answer, no choices.
const ThumbLoop: React.FC<{ n: number; label: string }> = ({ n, label }) => (
  <svg width={190} height={190} viewBox="-95 -95 190 190">
    <circle r={70} fill="none" stroke={STRING} strokeWidth={12} />
    {Array.from({ length: n }, (_, i) => {
      const a = ((-90 + (i * 360) / n) * Math.PI) / 180;
      return <line key={i} x1={Math.cos(a) * 52} y1={Math.sin(a) * 52} x2={Math.cos(a) * 88} y2={Math.sin(a) * 88} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
    })}
    <text textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill={INK} y={4}>{label}</text>
  </svg>
);
const ThumbTri: React.FC<{ s: [number, number, number]; u: number; dash?: boolean; q?: string }> = ({ s, u, dash, q }) => {
  const { g } = ord(...s);
  const { pts, h } = geo(g, 0, 0, u);
  const xs = pts.map((p) => p[0]);
  const minx = Math.min(...xs), maxx = Math.max(...xs), hh = h * u;
  const pad = 8;
  return (
    <svg width={maxx - minx + 2 * pad} height={hh + 2 * pad} viewBox={`${minx - pad} ${-hh - pad} ${maxx - minx + 2 * pad} ${hh + 2 * pad}`}>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={dash ? 'none' : 'rgba(123,97,255,0.18)'} stroke={VIO} strokeWidth={8} strokeLinejoin="round" strokeDasharray={dash ? '16 12' : undefined} />
      {q && <text x={(minx + maxx) / 2} y={-hh / 2 + 6} textAnchor="middle" dominantBaseline="central" fontSize={70} fontWeight={900} fill={RED}>{q}</text>}
    </svg>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Bigger', 'Loop,', <span key="u" style={{ color: RED }}>Fewer?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 50 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
        <ThumbLoop n={7} label="7" />
        <ThumbTri s={[1, 3, 3]} u={62} />
        <ThumbTri s={[2, 2, 3]} u={62} />
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
        <ThumbLoop n={8} label="8" />
        <ThumbTri s={[2, 3, 3]} u={62} dash q="?" />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
