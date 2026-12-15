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

export const SLUG = '2026-12-15-random-bug-far-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary; // distance 1
const VIO = C.violet; // distance 2
const DARK = '#333333'; // distance 3 (the start)
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const ORG = '#f2704a';
const MUTE = '#b3bacb';
const LC: Record<number, string> = { 1: TEAL, 2: VIO, 3: DARK };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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
const oc = (s: string | number) => T`\textcolor{#f2704a}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- small building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; dim?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.86, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; size?: number; color?: string; pulse?: number }> = ({ x, y, value, start, r = 120, size = 120, color = OK, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start) * (1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24))));
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 12px 30px rgba(33, 196, 93, 0.30)', whiteSpace: 'nowrap' }}>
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

/** An arrow (straight or one-bend curve) that grows from p to q. */
const Ar: React.FC<{ p: [number, number]; q: [number, number]; ctl?: [number, number]; color: string; start: number; end?: number; w?: number; dash?: string; opacity?: number }> = ({ p, q, ctl, color, start, end = INF, w = 8, dash, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = ease(f, start, 14);
  const d = ctl ? `M ${p[0]} ${p[1]} Q ${ctl[0]} ${ctl[1]} ${q[0]} ${q[1]}` : `M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`;
  const from = ctl ?? p;
  const ang = Math.atan2(q[1] - from[1], q[0] - from[0]);
  const hs = 22;
  const o = opacity * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ?? `${g} 2`} opacity={dash ? g : 1} />
      {g > 0.92 && (
        <polygon points={`0,0 ${-hs},${-hs * 0.55} ${-hs},${hs * 0.55}`} fill={color} transform={`translate(${q[0]} ${q[1]}) rotate(${(ang * 180) / Math.PI})`} />
      )}
    </g>
  );
};

// ---------- the bug ----------
const BugSprite: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {[-1, 1].flatMap((sd) => [0, 1, 2].map((i) => (
      <line key={`${sd}${i}`} x1={sd * 10} y1={-6 + i * 11} x2={sd * 30} y2={-16 + i * 17} stroke="#4b3bb3" strokeWidth={4} strokeLinecap="round" />
    )))}
    <path d="M -6 -34 Q -14 -52 -22 -52 M 6 -34 Q 14 -52 22 -52" stroke="#4b3bb3" strokeWidth={4} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={4} rx={19} ry={26} fill={VIO} stroke="#4b3bb3" strokeWidth={3} />
    <line x1={0} y1={-18} x2={0} y2={30} stroke="#4b3bb3" strokeWidth={3} opacity={0.6} />
    <circle cx={0} cy={-26} r={13} fill="#4b3bb3" />
    <circle cx={-5} cy={-28} r={4.5} fill="#fff" />
    <circle cx={5} cy={-28} r={4.5} fill="#fff" />
  </g>
);

// ---------- the cube ----------
type K3 = [number, number, number];
const CORNERS: K3[] = [];
for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) CORNERS.push([x, y, z]);
const key = (p: K3) => p.join('');
const dist = (p: K3) => p.filter((v) => v === 0).length; // edges from G = (1,1,1)
const EDGES: [K3, K3][] = [];
for (const a of CORNERS) for (const b of CORNERS) if (key(a) < key(b) && a.filter((v, i) => v !== b[i]).length === 1) EDGES.push([a, b]);
const cpos = (cx: number, cy: number, s: number) => (p: number[]): [number, number] => [cx + (300 * p[0] + 160 * p[2] - 230) * s, cy + (210 - 300 * p[1] - 120 * p[2]) * s];

type DotSpec = { c: string; r?: number; t?: string; pos?: [number, number] };
type HotEdge = { a: K3; b: K3; c: string; o?: number; w?: number };

const CubeFig: React.FC<{
  cx: number; cy: number; s: number;
  dot?: (p: K3) => DotSpec | undefined;
  hot?: HotEdge[];
  bug?: number[] | null; bugK?: number;
  g?: 'glow' | 'star' | null; gLabel?: number; startLabel?: number;
  pulse?: number;
  ring?: { p: K3; c: string; from: number; to: number };
  route?: { pts: K3[]; p: number; o?: number };
}> = ({ cx, cy, s, dot, hot = [], bug, bugK = 1, g = 'star', gLabel = 0, startLabel = 0, pulse = INF, ring, route }) => {
  const f = useCurrentFrame();
  const P = cpos(cx, cy, s);
  const pk = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  const sw = 6;
  const gp = P([1, 1, 1]);
  const sp = P([0, 0, 0]);
  let routeEl: React.ReactNode = null;
  if (route && route.p > 0) {
    const pts = route.pts.map((p) => P(p));
    const segs = pts.length - 1;
    const upto = route.p * segs;
    const out: [number, number][] = [pts[0]];
    for (let i = 0; i < segs; i++) {
      const u = Math.min(1, Math.max(0, upto - i));
      if (u <= 0) break;
      out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]);
    }
    routeEl = <polyline points={out.map((q) => q.join(',')).join(' ')} fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeDasharray="1 20" opacity={route.o ?? 1} />;
  }
  return (
    <Svg>
      {EDGES.map(([a, b], i) => {
        const hid = key(a) === '001' || key(b) === '001';
        const A = P(a), B = P(b);
        return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={hid ? '#d3d8e4' : MUTE} strokeWidth={sw} strokeDasharray={hid ? '12 10' : undefined} strokeLinecap="round" />;
      })}
      {hot.map((h, i) => {
        const A = P(h.a), B = P(h.b);
        return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={h.c} strokeWidth={h.w ?? 14} strokeLinecap="round" opacity={h.o ?? 1} />;
      })}
      {routeEl}
      {g === 'glow' && <circle cx={gp[0]} cy={gp[1]} r={42 + 8 * Math.sin(f / 7)} fill={OK} opacity={0.22} />}
      {CORNERS.map((p) => {
        const k = key(p);
        const isG = k === '111';
        const sp0 = P(p);
        const o = dot?.(p);
        const pu = 1 + 0.45 * pk;
        if (isG) {
          if (!g) return null;
          return (
            <g key={k} transform={`translate(${sp0[0]} ${sp0[1]}) scale(${pu})`}>
              <polygon points="0,-30 9,-10 31,-9 14,6 19,28 0,16 -19,28 -14,6 -31,-9 -9,-10" fill={OK} stroke="#fff" strokeWidth={3} />
            </g>
          );
        }
        if (o) {
          const pos = o.pos ?? sp0;
          return (
            <g key={k}>
              <circle cx={pos[0]} cy={pos[1]} r={(o.r ?? 15) * pu} fill={o.c} stroke="#fff" strokeWidth={3} />
              {o.t && <text x={pos[0]} y={pos[1] + 1} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{o.t}</text>}
            </g>
          );
        }
        if (k === '000') return <circle key={k} cx={sp0[0]} cy={sp0[1]} r={16 * pu} fill="#fff" stroke={DARK} strokeWidth={7} />;
        return <circle key={k} cx={sp0[0]} cy={sp0[1]} r={13 * pu} fill="#fff" stroke="#8a91a0" strokeWidth={5} opacity={key(p) === '001' ? 0.6 : 1} />;
      })}
      {ring && f >= ring.from && f < ring.to && (() => {
        const rp = P(ring.p);
        return <circle cx={rp[0]} cy={rp[1]} r={34 + 5 * Math.sin(f / 4)} fill="none" stroke={ring.c} strokeWidth={7} opacity={ease(f, ring.from, 6) * (1 - ease(f, ring.to - 6, 6))} />;
      })()}
      {startLabel > 0 && <text x={sp[0]} y={sp[1] + 70} fontSize={52} fontWeight={800} fill={DARK} textAnchor="middle" opacity={startLabel}>start</text>}
      {gLabel > 0 && <text x={gp[0] + 50} y={gp[1] - 22} fontSize={64} fontWeight={900} fill={OK} textAnchor="middle" opacity={gLabel}>G</text>}
      {bug && (() => {
        const bp = P(bug);
        return <BugSprite x={bp[0]} y={bp[1] - 10 * s} k={(0.55 + 0.45 * s) * bugK} />;
      })()}
    </Svg>
  );
};

/** Bug position along stops [corner, departFrame]; each hop takes `dur` frames along the edge (a small lift, no face crossing). */
const walk = (f: number, stops: [K3, number][], dur = 18): number[] => {
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, t0] = stops[i];
    const b = stops[i + 1][0];
    if (f < t0) return a;
    if (f < t0 + dur) {
      const u = ease(f, t0, dur);
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.05 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * u];
    }
  }
  return stops[stops.length - 1][0];
};

/** Distance colour of a corner (numbered discs when big, plain dots when small). */
const layerDot = (p: K3, big: boolean): DotSpec | undefined => {
  const d = dist(p);
  if (d === 0) return undefined;
  return big ? { c: LC[d], r: 30, t: String(d) } : { c: LC[d], r: 17 };
};

// ---------- the layer ladder ----------
type LL = { xs: number[]; oy: number; gap: number };
const LR = 36;
const ladDots = (L: LL, c: number): [number, number][] => (c === 0 || c === 3 ? [[L.xs[c], L.oy]] : [-1, 0, 1].map((i): [number, number] => [L.xs[c], L.oy + i * L.gap]));
const LADCOL = [DARK, VIO, TEAL];

const Ladder: React.FC<{ L: LL; start?: number; end?: number; pulse?: { col: number; at: number }; dim?: number }> = ({ L, start = 0, end = INF, pulse, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8)) * dim;
  return (
    <Svg>
      <g opacity={o}>
        {[0, 1, 2, 3].map((c) => ladDots(L, c).map(([x, y], i) => {
          const pk = pulse && pulse.col === c ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse.at) / 26))) : 0;
          if (c === 3) {
            return (
              <g key={`${c}${i}`} transform={`translate(${x} ${y}) scale(${1 + 0.3 * pk})`}>
                <polygon points="0,-46 13,-15 46,-14 20,8 28,42 0,24 -28,42 -20,8 -46,-14 -13,-15" fill={OK} stroke="#fff" strokeWidth={3} />
                <text x={0} y={4} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">G</text>
              </g>
            );
          }
          return (
            <g key={`${c}${i}`}>
              <circle cx={x} cy={y} r={LR * (1 + 0.3 * pk)} fill={LADCOL[c]} stroke="#fff" strokeWidth={3} />
              <text x={x} y={y + 1} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{3 - c}</text>
            </g>
          );
        }))}
      </g>
    </Svg>
  );
};

/** One aggregate arrow between ladder columns a and b (forward = toward G, above; back = below). */
const LArr: React.FC<{ L: LL; a: number; b: number; label?: string; color: string; start: number; end?: number; w?: number; labelAt?: number; lsize?: number; dash?: string; ydy?: number }> = ({ L, a, b, label, color, start, end = INF, w = 8, labelAt, lsize = 48, dash, ydy = 0 }) => {
  const fwd = b > a;
  const x1 = L.xs[a] + (fwd ? 1 : -1) * (LR + 10);
  const x2 = L.xs[b] - (fwd ? 1 : -1) * (LR + 10);
  const y = L.oy + (fwd ? -32 : 32) + ydy;
  return (
    <>
      <Svg><Ar p={[x1, y]} q={[x2, y]} color={color} start={start} end={end} w={w} dash={dash} /></Svg>
      {label && <Label x={(x1 + x2) / 2} y={fwd ? y - 66 : y + 12} start={labelAt ?? start + 6} end={end} size={lsize} color={color}>{label}</Label>}
    </>
  );
};

/** A bracket over the gap between two columns. Label list: the last one whose start has passed is shown. */
const Brk: React.FC<{ x1: number; x2: number; y: number; labels: [React.ReactNode, number, string?][]; start: number; end?: number; color?: string; pulse?: number }> = ({ x1, x2, y, labels, start, end = INF, color = C.ink, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const pk = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  const cur = [...labels].reverse().find(([, s]) => f >= s);
  const w = (x2 - x1) * ease(f, start, 14);
  const lc = cur?.[2] ?? color;
  return (
    <>
      <Svg>
        <g opacity={o}>
          <path d={`M ${x1} ${y + 20} L ${x1} ${y} L ${x1 + w} ${y} L ${x1 + w} ${y + 20}`} fill="none" stroke={lc} strokeWidth={7 + 4 * pk} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
      {cur && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 70, transform: `translateX(-50%) scale(${1 + 0.25 * pk})`, opacity: o * ease(f, cur[1], 8), whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: lc }}>{cur[0]}</div>
      )}
    </>
  );
};

// ---------- the choice chips (values only, no letters) ----------
const VALS = ['7', '9', '10', '12', '14'];
const VChips: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; center?: boolean }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.min(1.14, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * gp})` }}>
            {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A bug is on {mk(m1, 'one vertex of a cube')}. Each minute it crawls along an edge chosen at random, with {mk(m2, 'each of the three edges at its vertex equally likely')}, to a neighboring vertex. What is the {mk(m3, 'expected number of minutes')} until the bug first reaches the vertex {mk(m4, 'opposite its starting vertex (three edges away)')}?
    </div>
  );
};

const Stopwatch: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 56 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <g transform={`translate(${x} ${y})`}>
        <rect x={-10} y={-r - 22} width={20} height={16} rx={4} fill={DARK} />
        <circle r={r} fill="#fff" stroke={DARK} strokeWidth={8} />
        <line x1={0} y1={0} x2={0} y2={-r + 14} stroke={RED} strokeWidth={7} strokeLinecap="round" transform={`rotate(${f * 6})`} />
        <circle r={7} fill={DARK} />
      </g>
    </Svg>
  );
};

// =================================================================================
// intro
// =================================================================================
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const stops: [K3, number][] = [[[0, 0, 0], 14], [[1, 0, 0], 46], [[1, 1, 0], 78], [[1, 0, 0], 110], [[1, 0, 1], 0]];
  return (
    <>
      <CubeFig cx={880} cy={470} s={1.15} g="glow" bug={walk(f, stops, 18)} />
      <Stopwatch x={1640} y={300} />
    </>
  );
};

// =================================================================================
// question
// =================================================================================
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cx = 880 + (420 - 880) * k;
  const cy = 470;
  const s = 1.15 + (0.8 - 1.15) * k;
  const a2 = wf(scene, 2, 'three edges');
  const a3 = wf(scene, 3, 'three edges');
  const flash = (t0: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t0) / 44)));
  const nb: K3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const hot: HotEdge[] = f >= a2 && f < a2 + 46 ? nb.map((b) => ({ a: [0, 0, 0] as K3, b, c: AMB, o: flash(a2) })) : [];
  const rp = ease(f, a3, 34);
  const pulses = [wf(scene, 4, 'seven'), wf(scene, 4, 'nine'), wf(scene, 4, 'ten'), wf(scene, 4, 'twelve'), wf(scene, 4, 'fourteen')];
  const bp = wf(scene, 1, 'one corner');
  return (
    <>
      <CubeFig cx={cx} cy={cy} s={s} g="glow" bug={[0, 0, 0]} bugK={1 + 0.35 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - bp) / 30)))} hot={hot}
        route={f >= a3 ? { pts: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]], p: rp, o: 1 - ease(f, a3 + 70, 14) } : undefined} />
      <QCard x={780} y={120} w={1090} m1={bp} m2={a2} m3={wf(scene, 3, 'expected number')} m4={wf(scene, 3, 'opposite corner')} />
      <VChips x={780} y={760} size={52} pulses={pulses} />
    </>
  );
};

// =================================================================================
// asked
// =================================================================================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gAt = wf(scene, 1, 'corner', 0, 0, 1); // "far corner" then "that corner" -> second 'corner'
  const gl = wf(scene, 1, 'g');
  const trips = [wf(scene, 0, 'many'), wf(scene, 0, 'many'), wf(scene, 0, 'many', 0, 0, 1), wf(scene, 0, 'many', 0, 0, 1), wf(scene, 0, 'trips')];
  return (
    <>
      <CubeFig cx={560} cy={520} s={0.95} g="star" gLabel={ease(f, gl, 8)} bug={[0, 0, 0]} pulse={gAt} />
      <Chip x={1010} y={130} start={wf(scene, 0, 'expected means')} color={VIO} size={56}>Expected = average</Chip>
      {trips.map((t, i) => {
        const p = ease(f, t, 12);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 1230 + i * 100, top: 400 + Math.abs(i - 2) * 22, width: 250, height: 190, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 24, padding: '8px 20px', transform: `rotate(${(i - 2) * 8}deg) scale(${0.85 + 0.15 * p})`, opacity: 0.85 * p, boxShadow: '0 6px 18px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 800, color: C.muted }}>
            trip
            <div style={{ position: 'absolute', right: 22, bottom: 14, fontSize: 80, fontWeight: 900, color: VIO }}>?</div>
          </div>
        );
      })}
      <Chip x={880} y={250} start={wf(scene, 1, 'the trip')} color={OK} size={52} soft>trip ends here</Chip>
    </>
  );
};

// =================================================================================
// pause cards
// =================================================================================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1200} />
    <VChips x={60} y={660} size={56} />
    <CubeFig cx={1560} cy={215} s={0.38} g="star" bug={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={610} tick={TICK} />
  </>
);

// =================================================================================
// solution 1: sort by distance
// =================================================================================
const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 1, 'one edge');
  const t2 = wf(scene, 1, 'two edges');
  const t3 = wf(scene, 1, 'three edges');
  const eight = wf(scene, 0, 'eight');
  const swap0 = wf(scene, 2, 'look exactly');
  const P = cpos(620, 480, 0.8);
  const sw = ease(f, swap0, 56);
  const arc = (a: [number, number], b: [number, number], u: number, bulge: number): [number, number] => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const L = Math.hypot(nx, ny) || 1;
    const cx = mx + (nx / L) * bulge, cy = my + (ny / L) * bulge;
    return [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * cx + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * cy + u * u * b[1]];
  };
  const groups: Record<number, K3[]> = { 1: [[0, 1, 1], [1, 0, 1], [1, 1, 0]], 2: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };
  const dot = (p: K3): DotSpec | undefined => {
    const d = dist(p);
    if (d === 0) return undefined;
    const t = d === 1 ? t1 : d === 2 ? t2 : t3;
    if (f < t) return undefined;
    const spec: DotSpec = { c: LC[d], r: 30, t: String(d) };
    if (d < 3 && sw > 0 && sw < 1) {
      const grp = groups[d];
      const i = grp.findIndex((q) => key(q) === key(p));
      spec.pos = arc(P(grp[i]), P(grp[(i + 1) % 3]), sw, 60);
    }
    return spec;
  };
  const rowY = [250, 360, 470];
  return (
    <>
      <CubeFig cx={620} cy={480} s={0.8} g="star" dot={dot} pulse={eight} />
      <Chip x={1090} y={130} start={wf(scene, 0, 'eight corners')} color={C.ink} size={56}>8 corners</Chip>
      {[
        { d: 1, t: wf(scene, 1, 'three corners'), txt: '3 corners' },
        { d: 2, t: wf(scene, 1, 'three are'), txt: '3 corners' },
        { d: 3, t: wf(scene, 1, 'the start'), txt: 'the start' },
      ].map((r, i) => (
        <Win key={i} from={r.t}>
          <div style={{ position: 'absolute', left: 1090, top: rowY[i], display: 'flex', alignItems: 'center', gap: 26, fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, r.t, 10) }}>
            <div style={{ width: 76, height: 76, borderRadius: '50%', background: LC[r.d], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{r.d}</div>
            {r.txt}
          </div>
        </Win>
      ))}
      <Chip x={1090} y={640} start={wf(scene, 2, 'same distance')} color={TEAL} size={52}>same distance → same wait</Chip>
    </>
  );
};

const EQL: LL = { xs: [1020, 1310, 1580, 1800], oy: 360, gap: 85 };
const Moves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = EQL;
  const L2 = at(scene, 1);
  const a = wf(scene, 0, 'two edges'), b = wf(scene, 0, 'one leads');
  const c = wf(scene, 1, 'one edge'), d = wf(scene, 1, 'two lead');
  const pl = (t0: number) => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t0) / 40)));
  const hot: HotEdge[] = [];
  if (f < L2) {
    if (f >= a) hot.push({ a: [1, 0, 0], b: [1, 1, 0], c: TEAL, o: pl(a) }, { a: [1, 0, 0], b: [1, 0, 1], c: TEAL, o: pl(a) });
    if (f >= b) hot.push({ a: [1, 0, 0], b: [0, 0, 0], c: DARK, o: pl(b) });
  } else {
    if (f >= c) hot.push({ a: [1, 1, 0], b: [1, 1, 1], c: OK, o: pl(c) });
    if (f >= d) hot.push({ a: [1, 1, 0], b: [0, 1, 0], c: VIO, o: pl(d) }, { a: [1, 1, 0], b: [1, 0, 0], c: VIO, o: pl(d) });
  }
  return (
    <>
      <CubeFig cx={480} cy={450} s={0.6} g="star" dot={(p) => layerDot(p, false)} hot={hot}
        ring={f < L2 ? { p: [1, 0, 0], c: AMB, from: wf(scene, 0, 'distance'), to: L2 } : { p: [1, 1, 0], c: AMB, from: wf(scene, 1, 'distance'), to: scene.frames }} />
      <Ladder L={L} />
      <LArr L={L} a={1} b={2} label="2 of 3" color={TEAL} start={a + 8} end={INF} />
      <LArr L={L} a={1} b={0} label="1 of 3" color={ORG} start={b + 4} />
      <LArr L={L} a={2} b={3} label="1 of 3" color={TEAL} start={wf(scene, 1, 'reaches')} />
      <LArr L={L} a={2} b={1} label="2 of 3" color={ORG} start={d + 6} />
    </>
  );
};

const EQX = 980;
const Eqs: SceneComponent = ({ scene }) => {
  const L = EQL;
  const e = [1, 3, 5].map((i) => sq(scene, 0, 'e one e two e three')[i]);
  const r1 = sq(scene, 1, 'e three equals one plus e two', 'so');
  const r2 = sq(scene, 2, 'e two equals one plus two over three of e one plus one over three of e three');
  const r3 = sq(scene, 3, 'e one equals one plus two over three of e two');
  const lab = (col: number, n: number, t: number) => (
    <Label key={n} x={L.xs[col]} y={L.oy - L.gap - LR - 78} start={t} size={56} color={C.ink}><Tex tex={`E_${n}`} size={60} /></Label>
  );
  return (
    <>
      <CubeFig cx={480} cy={450} s={0.6} g="star" dot={(p) => layerDot(p, false)} />
      <Ladder L={L} />
      <LArr L={L} a={1} b={2} label="2 of 3" color={TEAL} start={0} />
      <LArr L={L} a={1} b={0} label="1 of 3" color={ORG} start={0} />
      <LArr L={L} a={2} b={3} label="1 of 3" color={TEAL} start={0} />
      <LArr L={L} a={2} b={1} label="2 of 3" color={ORG} start={0} />
      {lab(2, 1, e[0])}{lab(1, 2, e[1])}{lab(0, 3, e[2])}
      <LArr L={L} a={0} b={1} label="1 minute" color={TEAL} start={wf(scene, 1, 'one minute')} labelAt={wf(scene, 1, 'one minute')} />
      <EqSplit x={EQX} y={480} parts={[[T`E_3 ={}`, r1[1]], [T`1 +`, r1[3]], [T`E_2`, r1[5]]]} />
      <EqSplit x={EQX} y={555} parts={[[T`E_2 ={}`, r2[1]], [T`1`, r2[3]], [T`{}+ ${gc('\\dfrac{2}{3}')}E_1`, r2[5]], [T`{}+ ${oc('\\dfrac{1}{3}')}E_3`, r2[12]]]} />
      <EqSplit x={EQX} y={715} parts={[[T`E_1 ={}`, r3[1]], [T`1`, r3[3]], [T`{}+ ${gc('\\dfrac{2}{3}')}E_2`, r3[5]]]} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L: LL = { xs: [1110, 1340, 1570, 1790], oy: 360, gap: 100 };
  const X = 60;
  const fly = (p: [number, number], q: [number, number], t0: number, label: string) => {
    if (f < t0 || f > t0 + 52) return null;
    const u = ease(f, t0, 28);
    return (
      <div style={{ position: 'absolute', left: p[0] + (q[0] - p[0]) * u, top: p[1] + (q[1] - p[1]) * u, opacity: 1 - ease(f, t0 + 40, 12), whiteSpace: 'nowrap', background: C.violetSoft, border: `4px solid ${VIO}`, borderRadius: 18, padding: '0 14px' }}>
        <Tex tex={label} size={56} />
      </div>
    );
  };
  const s1 = sq(scene, 0, 'swap one plus e two in for e three the middle equation shrinks to e two equals e one plus two');
    const s2 = sq(scene, 1, 'e one equals one plus two over three of e one plus two');
  const s3 = sq(scene, 2, 'three three e one equals three plus two e one plus four');
  const s4a = sq(scene, 3, 'e one is seven', 'and');
  const s4b = sq(scene, 3, 'e two is seven plus two nine', 'then');
  const s5 = sq(scene, 4, 'e three which is nine plus one', 'we want');
  const tenAt = wf(scene, 5, 'ten');
  const dim = (from: number) => 1 - 0.55 * ease(f, from, 10);
  const l4 = at(scene, 3);
  const yC = 745 + (140 - 745) * ease(f, l4 + 6, 24); // row C rises to the top once the old rows leave
  return (
    <>
      <Win from={0} to={l4 + 6}>
        <EqSplit x={X} y={140} parts={[[T`E_3 = 1 + E_2`, 0]]} dim={dim(wf(scene, 0, 'swap', 0, 20))} />
        <EqSplit x={X} y={215} end={wf(scene, 0, 'in for') + 38} parts={[[T`E_2 = 1 + \dfrac{2}{3}E_1 + \dfrac{1}{3}E_3`, 0]]} dim={dim(wf(scene, 1, 'put', 0, 40))} />
        <EqSplit x={X} y={215} parts={[[T`E_2 = 1 + \dfrac{2}{3}E_1 + \dfrac{1}{3}${oc('(1 + E_2)')}`, wf(scene, 0, 'in for') + 30]]} dim={dim(wf(scene, 1, 'put', 0, 40))} />
        <EqSplit x={X} y={365} parts={[[T`E_1 = 1 + \dfrac{2}{3}E_2`, 0]]} dim={dim(wf(scene, 1, 'put', 0, 40))} />
      </Win>
      {fly([230, 140], [600, 234], wf(scene, 0, 'in for'), '1 + E_2')}
      <EqSplit x={X} y={515} end={l4 + 6} parts={[[T`3E_2 = 4 + 2E_1 + E_2`, s1[10]]]} />
      <EqSplit x={730} y={515} end={l4 + 6} parts={[[T`\Rightarrow\quad E_2 ={}`, s1[15]], [T`E_1`, s1[18]], [T`{}+ 2`, s1[20]]]} />
      {fly([230, 440], [400, 374], wf(scene, 1, 'into'), 'E_1 + 2')}
      <EqSplit x={X} y={590} end={l4 + 6} parts={[[T`E_1 ={}`, s2[1]], [T`1`, s2[3]], [T`{}+ \dfrac{2}{3}`, s2[5]], [T`(E_1 + 2)`, s2[10]]]} />
      <EqSplit x={X} y={yC} parts={[[T`3E_1 ={}`, s3[1]], [T`3`, s3[5]], [T`{}+ 2E_1`, s3[7]], [T`{}+ 4`, s3[11]]]} />
      <EqSplit x={X} y={235} parts={[[T`E_1 = 3 + 4`, wf(scene, 3, 'both sides')], [T`= 7`, s4a[3]]]} lastColor={OK} />
      <EqSplit x={X} y={320} parts={[[T`E_2 ={}`, s4b[1]], [T`7`, s4b[3]], [T`{}+ 2`, s4b[5]], [T`= 9`, s4b[6]]]} lastColor={OK} />
      <EqSplit x={X} y={405} parts={[[T`E_3 ={}`, s5[1]], [T`9`, s5[4]], [T`{}+ 1`, s5[6]], [T`= 10`, tenAt]]} lastColor={OK} />
      <Ladder L={L} />
      <Label x={L.xs[2]} y={L.oy - L.gap - LR - 78} start={0} size={56}><Tex tex="E_1" size={60} /></Label>
      <Label x={L.xs[1]} y={L.oy - L.gap - LR - 78} start={0} size={56}><Tex tex="E_2" size={60} /></Label>
      <Label x={L.xs[0]} y={L.oy - L.gap - LR - 78} start={0} size={56}><Tex tex="E_3" size={60} /></Label>
      <Badge x={L.xs[2]} y={L.oy + L.gap + 96} value="7" start={s4a[3]} r={48} size={60} color={TEAL} />
      <Badge x={L.xs[1]} y={L.oy + L.gap + 96} value="9" start={s4b[6]} r={48} size={60} color={VIO} />
      <Badge x={L.xs[0]} y={L.oy + L.gap + 96} value="10" start={tenAt} r={52} size={60} color={OK} />
      <VChips x={1090} y={700} size={52} greenAt={tenAt} />
      <Confetti x={1560} y={620} start={tenAt} seed={7} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// =================================================================================
// solution 2: one layer at a time
// =================================================================================
const track = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, v0] = pts[i], [t1, v1] = pts[i + 1];
    if (f < t1) return v0 + (v1 - v0) * ease(f, t0, t1 - t0);
  }
  return pts[pts.length - 1][1];
};
const S2L: LL = { xs: [330, 740, 1150, 1560], oy: 420, gap: 95 };

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = S2L;
  const [l1, l2, l3, l4, l5, l6, l7, l8] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const by = 250;
  const gx = (a: number) => [L.xs[a] + LR + 6, L.xs[a + 1] - LR - 6];
  const w1 = wf(scene, 0, 'takes one', 1);
  const t3 = sq(scene, 2, 'slips back one minute return then t again');
  const t4 = sq(scene, 3, 'so t equals one plus one over three of one plus t that gives t equals two');
  const t5 = sq(scene, 4, 'call it s two times in three slips back t return then s again');
  const t6 = sq(scene, 5, 'so s equals one plus two over three of two plus s multiply by three and s is seven');
  const t7 = sq(scene, 6, 'one plus two plus seven ten again');
  const bx = track(f, [[l3, L.xs[1]], [t3[0], L.xs[1]], [t3[0] + 22, L.xs[0]], [t3[4] - 8, L.xs[0]], [t3[4] + 26, L.xs[1]]]);
  const bx3 = f >= t3[7] ? bx + 70 * Math.sin(Math.PI * Math.min(1, (f - t3[7]) / 26)) : bx;
  const cx5 = track(f, [[l5, L.xs[2]], [t5[7], L.xs[2]], [t5[7] + 22, L.xs[1]], [t5[10] - 6, L.xs[1]], [t5[10] + 28, L.xs[2]]]);
  const cx5b = f >= t5[13] ? cx5 + 70 * Math.sin(Math.PI * Math.min(1, (f - t5[13]) / 26)) : cx5;
  const slipY = L.oy + 40;
  return (
    <>
      <Ladder L={L} />
      {/* brackets over the three gaps */}
      <Brk x1={gx(0)[0]} x2={gx(0)[1]} y={by} start={wf(scene, 0, 'first crossing')} labels={[['1 min', w1, OK]]} pulse={t7[0]} />
      <Brk x1={gx(1)[0]} x2={gx(1)[1]} y={by} start={wf(scene, 1, 'average crossing')} labels={[['T', wf(scene, 1, 'time t', 1), VIO], ['2 min', t4[16], OK]]} pulse={t7[2]} />
      <Brk x1={gx(2)[0]} x2={gx(2)[1]} y={by} start={wf(scene, 4, 'to g')} labels={[['S', t5[2], VIO], ['7 min', t6[18], OK]]} pulse={t7[4]} />
      {/* L2 */}
      <Chip x={L.xs[1] + 200 - 20} y={565} center start={wf(scene, 1, 'each try')} end={l4} color={AMB} soft size={52}>each try: 1 min</Chip>
      {/* L3: slip back and return */}
      <Svg>
        <Ar p={[L.xs[1] - LR - 10, L.oy + 34]} q={[L.xs[0] + LR + 10, L.oy + 34]} color={RED} start={wf(scene, 2, 'three', 0)} end={l4} />
        <Ar p={[L.xs[0] + LR + 10, L.oy - 34]} q={[L.xs[1] - LR - 10, L.oy - 34]} color={OK} start={t3[4] - 8} end={l4} />
        {f >= l3 && f < l4 && <BugSprite x={bx3} y={L.oy - 8} k={0.8} />}
        <Ar p={[L.xs[2] - LR - 10, L.oy + 34]} q={[L.xs[1] + LR + 10, L.oy + 34]} color={RED} start={wf(scene, 4, 'three', 0, 0, 0)} end={l6} />
        <Ar p={[L.xs[1] + LR + 10, L.oy - 34]} q={[L.xs[2] - LR - 10, L.oy - 34]} color={VIO} start={t5[9]} end={l6} />
        {f >= l5 && f < l6 && <BugSprite x={cx5b} y={L.oy - 8} k={0.8} />}
      </Svg>
      <Label x={(L.xs[0] + L.xs[1]) / 2} y={L.oy + 46} start={wf(scene, 2, 'three', 0)} end={l4} size={48} color={RED}>1 time in 3</Label>
      <Label x={(L.xs[0] + L.xs[1]) / 2} y={L.oy - 106} start={t3[2]} end={l4} size={48} color={OK}>+1 min</Label>
      <Label x={(L.xs[1] + L.xs[2]) / 2} y={L.oy + 46} start={wf(scene, 4, 'three', 0, 0, 0)} end={l6} size={48} color={RED}>2 times in 3</Label>
      <Label x={(L.xs[1] + L.xs[2]) / 2} y={L.oy - 106} start={t5[9]} end={l6} size={48} color={VIO}>T</Label>
      {/* equations */}
      <EqSplit x={60} y={560} end={l7} parts={[[T`T ={}`, t4[1]], [T`1`, t4[3]], [T`{}+ \dfrac{1}{3}`, t4[5]], [T`(1 + T)`, t4[9]]]} />
      <EqSplit x={60} y={700} end={l7} parts={[[T`3T = 4 + T`, t4[12]]]} />
      <EqSplit x={60} y={770} end={l7} parts={[[T`T ={}`, t4[14]], [T`2`, t4[16]]]} lastColor={OK} />
      <EqSplit x={960} y={560} end={l7} parts={[[T`S ={}`, t6[1]], [T`1`, t6[3]], [T`{}+ \dfrac{2}{3}`, t6[5]], [T`(2 + S)`, t6[9]]]} />
      <EqSplit x={960} y={695} end={l7} parts={[[T`3S = 3 + 2(2 + S)`, t6[12]]]} />
      <EqSplit x={960} y={770} end={l7} parts={[[T`S ={}`, t6[16]], [T`7`, t6[18]]]} lastColor={OK} />
      {/* L7: the sum */}
      <EqSplit x={700} y={610} end={l8} size={72} parts={[[T`1`, t7[0]], [T`{}+ 2`, t7[2]], [T`{}+ 7`, t7[4]], [T`= 10`, t7[5]]]} lastColor={OK} />
      <Win from={t7[5]} to={l8}><Badge x={1500} y={650} value="10" start={t7[5]} r={90} size={96} /></Win>
      {/* L8 */}
      <Chip x={960} y={590} center start={wf(scene, 7, 'when would')} color={VIO} size={56}>When to use it</Chip>
      <Label x={960} y={690} start={wf(scene, 7, 'the walk')} size={56} color={C.ink}>the walk moves layer by layer</Label>
      <Label x={960} y={765} start={wf(scene, 7, 'with one')} size={56} color={TEAL}>→ one unknown per crossing</Label>
    </>
  );
};

// =================================================================================
// traps
// =================================================================================
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L: LL = { xs: [1110, 1340, 1570, 1790], oy: 400, gap: 95 };
  const [l1, l2, l3, l4, l5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const cards: { y: number; t: number; from: number; to: number; txt: string }[] = [
    { y: 130, t: wf(scene, 0, 'seven'), from: l1, to: l2, txt: '7: the wait from 1 edge away' },
    { y: 295, t: wf(scene, 1, 'nine'), from: l2, to: l3, txt: '9: the wait from 2 edges away' },
    { y: 460, t: wf(scene, 2, 'twelve'), from: l3, to: l5, txt: '12: if every slip went all the way back to the start' },
    { y: 625, t: wf(scene, 4, 'fourteen'), from: l5, to: INF, txt: '14: too many' },
  ];
  const slipA: [number, number] = [L.xs[2], L.oy - L.gap - LR - 4];
  const slipB: [number, number] = [L.xs[0], L.oy - L.gap - LR - 4];
  const mid: [number, number] = [L.xs[1], L.oy - L.gap - LR - 130];
  const strike = wf(scene, 3, 'a slip');
  const ok2: [number, number] = [L.xs[1], L.oy - L.gap - LR - 4];
  const gx = (a: number) => [L.xs[a] + LR + 6, L.xs[a + 1] - LR - 6];
  return (
    <>
      {cards.map((c, i) => {
        if (f < c.t) return null;
        const live = f >= c.from && f < c.to;
        const o = ease(f, c.t, 10) * (live ? 1 : 0.4);
        return (
          <div key={i} style={{ position: 'absolute', left: 60, top: c.y, width: 940, height: 140, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, padding: '12px 30px', display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}>
            {c.txt}
          </div>
        );
      })}
      <Ladder L={L} />
      <Svg>
        <Ar p={slipA} q={slipB} ctl={mid} color={RED} dash="16 14" start={wf(scene, 2, 'sent')} end={INF} w={9} opacity={f >= strike ? 0.35 : 1} />
        {f >= strike && (
          <g opacity={ease(f, strike, 8)} stroke={RED} strokeWidth={14} strokeLinecap="round">
            <line x1={L.xs[1] - 36} y1={mid[1] + 8} x2={L.xs[1] + 36} y2={mid[1] + 80} />
            <line x1={L.xs[1] + 36} y1={mid[1] + 8} x2={L.xs[1] - 36} y2={mid[1] + 80} />
          </g>
        )}
        <Ar p={slipA} q={ok2} ctl={[L.xs[1] + 115, L.oy - L.gap - LR - 90]} color={OK} start={wf(scene, 3, 'lands')} end={l5} w={9} />
      </Svg>
      <Brk x1={gx(2)[0]} x2={gx(2)[1]} y={L.oy - L.gap - LR - 40} start={wf(scene, 0, 'last')} end={l2} color={TEAL} labels={[['last one', wf(scene, 0, 'last'), TEAL]]} pulse={wf(scene, 0, 'seven')} />
      <Brk x1={gx(0)[0]} x2={gx(0)[1]} y={L.oy - L.gap - LR - 40} start={wf(scene, 1, 'skips')} end={l3} color={RED} labels={[['1 min', wf(scene, 1, 'skips'), C.ink], ['skipped', wf(scene, 1, 'minute'), RED]]} />
      <Badge x={L.xs[2]} y={L.oy + L.gap + 96} value="7" start={0} r={48} size={60} color={TEAL} pulse={wf(scene, 0, 'seven')} />
      <Badge x={L.xs[1]} y={L.oy + L.gap + 96} value="9" start={0} r={48} size={60} color={VIO} pulse={wf(scene, 1, 'nine')} />
      <Badge x={L.xs[0]} y={L.oy + L.gap + 96} value="10" start={0} r={52} size={60} color={OK} />
      <Label x={1450} y={680} start={wf(scene, 3, 'two')} end={l5} size={52} color={OK}>a slip lands 2 edges away</Label>
      <Win from={wf(scene, 4, 'both of')}>
        <div style={{ position: 'absolute', left: 1090, top: 660, display: 'flex', flexDirection: 'column', gap: 14, fontSize: 52, fontWeight: 800 }}>
          {['Solution 1: 10', 'Solution 2: 10'].map((t, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 4, 'both of') + i * 14, 10) }}>
              <svg width={56} height={56} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {t}
            </div>
          ))}
        </div>
      </Win>
    </>
  );
};

// =================================================================================
// variant: the octahedron
// =================================================================================
type V2 = [number, number];
const NT: V2 = [960, 170], FB: V2 = [960, 690];
const MR: V2[] = [[760, 430], [1060, 480], [1160, 430], [860, 380]];
const Octa: React.FC<{ cx: number; cy: number; s: number; sep?: number; hot?: number; hotAt?: number; farGreen?: boolean; q?: number; bug?: boolean }> = ({ cx, cy, s, sep = 0, hot = 0, farGreen = false, q = 0, bug = true }) => {
  const f = useCurrentFrame();
  const T2 = (p: V2, dy = 0): V2 => [cx + (p[0] - 960) * s, cy + (p[1] - 430 + dy) * s];
  const hid = (m: number) => m === 3;
  const ringEdge = (i: number) => [i, (i + 1) % 4];
  const pyramid = (dy: number, apex: V2, tag: string) => (
    <g key={tag}>
      {MR.map((m, i) => {
        const A = T2(apex, dy), B = T2(m, dy);
        return <line key={`a${i}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={hid(i) ? '#d3d8e4' : MUTE} strokeWidth={6} strokeDasharray={hid(i) ? '12 10' : undefined} strokeLinecap="round" />;
      })}
      {MR.map((_, i) => {
        const [a, b] = ringEdge(i);
        const A = T2(MR[a], dy), B = T2(MR[b], dy);
        const h = a === 3 || b === 3;
        return <line key={`r${i}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={h ? '#d3d8e4' : MUTE} strokeWidth={6} strokeDasharray={h ? '12 10' : undefined} strokeLinecap="round" />;
      })}
      {MR.map((m, i) => {
        const A = T2(m, dy);
        return <circle key={`d${i}`} cx={A[0]} cy={A[1]} r={13} fill="#fff" stroke="#8a91a0" strokeWidth={5} />;
      })}
    </g>
  );
  const top = -sep, bot = sep;
  const N = T2(NT, top), F = T2(FB, bot);
  return (
    <Svg>
      {pyramid(top, NT, 'top')}
      {pyramid(bot, FB, 'bot')}
      {hot > 0 && MR.map((m, i) => {
        const B = T2(m, top);
        return <line key={i} x1={N[0]} y1={N[1]} x2={B[0]} y2={B[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={hot * (0.6 + 0.4 * Math.sin(f / 4))} />;
      })}
      <circle cx={N[0]} cy={N[1]} r={16} fill="#fff" stroke={DARK} strokeWidth={7} />
      {bug && <BugSprite x={N[0]} y={N[1] - 14} k={0.55 + 0.45 * s} />}
      {farGreen ? (
        <g transform={`translate(${F[0]} ${F[1]})`}>
          <polygon points="0,-30 9,-10 31,-9 14,6 19,28 0,16 -19,28 -14,6 -31,-9 -9,-10" fill={OK} stroke="#fff" strokeWidth={3} />
          {q > 0 && <text x={52} y={14} fontSize={64} fontWeight={900} fill={OK} opacity={q}>?</text>}
        </g>
      ) : (
        <circle cx={F[0]} cy={F[1]} r={13} fill="#fff" stroke="#8a91a0" strokeWidth={5} />
      )}
    </Svg>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glue = wf(scene, 0, 'glued');
  const g0 = wf(scene, 0, 'two square');
  const pre = 46 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - g0) / (glue + 28 - g0))));
  const L2 = at(scene, 1);
  const hotAt = wf(scene, 1, 'four edges');
  const hot = f >= hotAt && f < hotAt + 70 ? Math.sin(Math.PI * Math.min(1, (f - hotAt) / 70)) * 0.8 + 0.2 : 0;
  return (
    <>
      <Octa cx={960} cy={470} s={1} sep={pre} hot={hot} farGreen={f >= wf(scene, 1, 'far corner')} q={ease(f, wf(scene, 1, 'far corner'), 10)} />
      <Chip x={1230} y={250} start={wf(scene, 1, 'average')} color={VIO} size={56}>average wait?</Chip>
      <Label x={560} y={190} start={wf(scene, 0, 'two square')} end={L2} size={52} color={C.ink} center={false}>two pyramids</Label>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 130, width: 1200, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
      A bug starts at the top corner of an octahedron. Each minute it takes one of its 4 edges at random. What is its average wait to reach the bottom corner?
    </div>
    <Octa cx={560} cy={640} s={0.42} farGreen />
    <Countdown scene={scene} seconds={5} x={1600} y={610} tick={TICK} />
  </>
);

// =================================================================================
// variant answer
// =================================================================================
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const oy = 390;
  const X0 = 420, X1 = 900, X2 = 1380;
  const mids = [-135, -45, 45, 135].map((d) => oy + d);
  const l2 = at(scene, 1), l3 = at(scene, 2);
  const a1 = sq(scene, 0, "all four edges lead one step closer that's one minute", 'from');
  const a2 = sq(scene, 1, 'one edge reaches the far corner two go sideways and one goes back', 'from');
  const a3 = sq(scene, 2, 'w equals one plus one over two of w plus one over four of one plus w', 'call that');
  const a4 = sq(scene, 3, 'four w equals five plus three w so w is five add the first minute');
  const a5 = wf(scene, 4, 'six');
  const end = lineEnd(scene, 4);
  const mp = 1; void mp;
  const my = mids[1];
  return (
    <>
      <Svg>
        {/* ladder: start, the middle ring (4 dots), the far corner */}
        {mids.map((y, i) => (
          <Ar key={i} p={[X0 + 40, oy]} q={[X1 - 44, y]} color={TEAL} w={5} start={a1[1] + i * 3} end={INF} opacity={f >= l2 ? 0.25 : 1} />
        ))}
        <circle cx={X0} cy={oy} r={LR} fill={DARK} stroke="#fff" strokeWidth={3} />
        {mids.map((y, i) => <circle key={i} cx={X1} cy={y} r={LR} fill={TEAL} stroke="#fff" strokeWidth={3} />)}
        <g transform={`translate(${X2} ${oy})`}>
          <polygon points="0,-46 13,-15 46,-14 20,8 28,42 0,24 -28,42 -20,8 -46,-14 -13,-15" fill={OK} stroke="#fff" strokeWidth={3} />
          <text x={0} y={4} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">G</text>
        </g>
        <BugSprite x={X0} y={oy - 6} k={0.8} />
        {/* L2: from one middle corner */}
        <Ar p={[X1 + 40, my]} q={[X2 - 54, oy - 8]} color={OK} start={a2[1]} w={8} />
        <Ar p={[X1 - 30, my + 28]} q={[X0 + 36, oy + 28]} ctl={[(X0 + X1) / 2, oy + 130]} color={RED} start={a2[10]} w={8} />
        <path d={`M ${X1 + 30} ${my + 24} C ${X1 + 110} ${my + 40} ${X1 + 110} ${my + 96} ${X1 + 30} ${my + 112}`} fill="none" stroke="#8a91a0" strokeWidth={8} strokeLinecap="round" strokeDasharray={`${ease(f, a2[6], 14)} 2`} pathLength={1} />
      </Svg>
      <Brk x1={X0 + 44} x2={X1 - 44} y={160} start={a1[7]} labels={[['1 min', a1[9], OK]]} />
      <Label x={640} y={215} start={a1[1]} size={52} color={TEAL}>4 of 4</Label>
      <Label x={1140} y={my - 74} start={a2[1]} end={l3} size={52} color={OK}>1</Label>
      <Label x={1010} y={my + 30} start={a2[6]} end={l3} size={52} color="#8a91a0" center={false}>2</Label>
      <Label x={640} y={oy + 112} start={a2[10] - 8} end={l3} size={52} color={RED}>1</Label>
      <EqSplit x={60} y={570} parts={[[T`W = 1`, a3[2]], [T`{}+ \dfrac{1}{2}W`, a3[6]], [T`{}+ \dfrac{1}{4}(1 + W)`, a3[12]]]} />
      <EqSplit x={60} y={715} parts={[[T`4W = 4 + 2W + (1 + W)`, a4[2]], [T`{}= 5 + 3W`, a4[6]]]} />
      <EqSplit x={60} y={800} parts={[[T`W = 5`, a4[10]]]} lastColor={OK} />
      <Chip x={340} y={800} start={a4[13]} color={AMB} soft size={52}>+ first minute</Chip>
      <EqSplit x={1380} y={790} parts={[[T`1 + 5 = 6`, a5]]} lastColor={OK} size={64} />
      <Badge x={1700} y={300} value="6" start={a5} r={110} size={130} />
      <Confetti x={1700} y={290} start={a5} seed={11} />
      <Chime start={end} />
    </>
  );
};

// =================================================================================
// recap
// =================================================================================
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <CubeFig cx={1500} cy={450} s={0.8} g="star" dot={(p) => layerDot(p, true)} />
      <Label x={100} y={250} start={wf(scene, 0, 'group')} end={L2} size={72} weight={900} center={false} w={1150}>Group the corners by distance</Label>
      <Chip x={100} y={460} start={wf(scene, 0, 'since')} end={L2} color={TEAL} size={60}>same distance → same wait</Chip>
      <Label x={100} y={230} start={wf(scene, 1, 'write')} end={L3 + 400} size={72} weight={900} center={false} w={1150} color={TEAL}>One equation per group</Label>
      <Label x={100} y={400} start={wf(scene, 1, 'one', 1)} end={L3 + 400} size={60} center={false} w={1150}>1 minute + the average wait from where the bug lands</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy crawling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-layers': Layers,
  'sol1-moves': Moves,
  'sol1-eq': Eqs,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube, the bug on the start corner and a wiggly trail, G with a "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const P = cpos(330, 280, 1.0);
  const trail = ([[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] as K3[]).map((p) => P(p));
  const gp = P([1, 1, 1]);
  const sp = P([0, 0, 0]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Lost on', <span key="u" style={{ color: RED }}>a Cube?</span>]}>
      <svg width={700} height={620} viewBox="0 0 700 620" style={{ overflow: 'visible' }}>
        <g transform="translate(20 70)">
          {EDGES.map(([a, b], i) => {
            const hid = key(a) === '001' || key(b) === '001';
            const A = P(a), B = P(b);
            return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={hid ? '#d3d8e4' : '#aab2c5'} strokeWidth={9} strokeDasharray={hid ? '14 12' : undefined} strokeLinecap="round" />;
          })}
          <polyline points={trail.map((q) => q.join(',')).join(' ')} fill="none" stroke={AMB} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 24" />
          {CORNERS.map((p) => {
            const q = P(p);
            if (key(p) === '111') return null;
            return <circle key={key(p)} cx={q[0]} cy={q[1]} r={key(p) === '000' ? 20 : 15} fill="#fff" stroke={key(p) === '000' ? DARK : '#8a91a0'} strokeWidth={8} />;
          })}
          <g transform={`translate(${gp[0]} ${gp[1]}) scale(1.5)`}>
            <polygon points="0,-30 9,-10 31,-9 14,6 19,28 0,16 -19,28 -14,6 -31,-9 -9,-10" fill={OK} stroke="#fff" strokeWidth={3} />
          </g>
          <circle cx={gp[0] + 70} cy={gp[1] - 40} r={50} fill={AMB} stroke="#fff" strokeWidth={5} />
          <text x={gp[0] + 70} y={gp[1] - 38} fontSize={72} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">?</text>
          <BugSprite x={sp[0]} y={sp[1] - 16} k={1.5} />
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
