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

export const SLUG = '2026-12-24-maria-skips-one-angle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;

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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: w ? 'center' : undefined, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const MET = '#8d9ab3';
const AMB = C.amber;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---------- the open outline piece ----------
type Pt = [number, number];
const nrm = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};
const sb = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
/** Open chain: first heading h0 (degrees, clockwise on screen), a turn at every corner, `lens` = tail, sides…, tail; fitted into box [x, y, w, h]. */
const chainPts = (h0: number, turns: number[], lens: number[], box: [number, number, number, number]): Pt[] => {
  let h = h0;
  let p: Pt = [0, 0];
  const raw: Pt[] = [p];
  lens.forEach((l, i) => {
    const r = (h * Math.PI) / 180;
    p = [p[0] + l * Math.cos(r), p[1] + l * Math.sin(r)];
    raw.push(p);
    if (i < turns.length) h += turns[i];
  });
  const xs = raw.map((q) => q[0]);
  const ys = raw.map((q) => q[1]);
  const [bx, by, bw, bh] = box;
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const s = Math.min(bw / (Math.max(...xs) - x0), bh / (Math.max(...ys) - y0));
  const ox = bx + (bw - (Math.max(...xs) - x0) * s) / 2;
  const oy = by + (bh - (Math.max(...ys) - y0) * s) / 2;
  return raw.map(([x, y]): Pt => [ox + (x - x0) * s, oy + (y - y0) * s]);
};
// Maria: corners A, B, C (skipped, drawn 120° wide: turn 60), D. Leo: the skipped one is the second corner, drawn 130° wide.
const MARIA = (box: [number, number, number, number]) => chainPts(-105, [70, 45, 60, 80], [150, 330, 250, 290, 150], box);
const LEO = (box: [number, number, number, number]) => chainPts(-90, [60, 50, 70, 85], [140, 300, 260, 300, 160], box);
const arc = (c: Pt, a: Pt, b: Pt, r: number) =>
  `M ${c[0] + a[0] * r} ${c[1] + a[1] * r} A ${r} ${r} 0 0 ${a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0} ${c[0] + b[0] * r} ${c[1] + b[1] * r}`;
const wedge = (c: Pt, a: Pt, b: Pt, r: number) => `M ${c[0]} ${c[1]} L ${c[0] + a[0] * r} ${c[1] + a[1] * r} ${arc(c, a, b, r).replace(/^M [-\d.e]+ [-\d.e]+ /, '')} Z`;

type PieceP = {
  pts: Pt[]; viol: number; greens?: [number, number][]; vArc?: number; q?: number; qPulse?: number; pulses?: [number, number][];
  wedgeAt?: number; turns?: [number, number][]; turnViol?: number; walk?: [number, number]; ar?: number; end?: number; W?: number; H?: number; t0?: number; note?: Pt;
};
const Piece: React.FC<PieceP> = ({ pts, viol, greens = [], vArc, q, qPulse, pulses = [], wedgeAt, turns = [], turnViol, walk, ar = 60, end = INF, W = 1920, H = 1080, t0 = 0, note }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const n = pts.length;
  const cum = [0];
  for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[n - 1];
  const cor = (i: number) => ({ c: pts[i], u1: nrm(sb(pts[i - 1], pts[i])), u2: nrm(sb(pts[i + 1], pts[i])) });
  const dash = (t: number, d = 12) => ({ pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - ease(f, t, d) });
  let walker: React.ReactNode = null;
  if (walk && f >= walk[0] && f < walk[1] + 14) {
    const d = Math.min(1, Math.max(0, (f - walk[0]) / (walk[1] - walk[0]))) * total;
    let k = 1;
    while (k < n - 1 && cum[k] < d) k++;
    const a = pts[k - 1], b = pts[k];
    const u = nrm(sb(b, a));
    const t = (d - cum[k - 1]) / (cum[k] - cum[k - 1]);
    const p: Pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const nv: Pt = [-u[1], u[0]];
    walker = <polygon points={`${p[0] + u[0] * 34},${p[1] + u[1] * 34} ${p[0] - u[0] * 20 + nv[0] * 24},${p[1] - u[1] * 20 + nv[1] * 24} ${p[0] - u[0] * 20 - nv[0] * 24},${p[1] - u[1] * 20 - nv[1] * 24}`} fill={AMB} opacity={1 - ease(f, walk[1] + 2, 12)} />;
  }
  const corners = range(1, n - 2);
  const vc = cor(viol);
  const bis = nrm([vc.u1[0] + vc.u2[0], vc.u1[1] + vc.u2[1]]);
  const qp = q !== undefined && qPulse !== undefined && f >= qPulse && f < qPulse + 26 ? Math.sin((Math.PI * (f - qPulse)) / 26) : 0;
  const cloud = (p: Pt, k: number) => (
    <g key={k} fill="#d5d9e6" opacity={ease(f, t0, 8)}>
      <circle cx={p[0]} cy={p[1]} r={36} /><circle cx={p[0] + 34 * (k ? 1 : -1)} cy={p[1] + 12} r={28} /><circle cx={p[0] - 8} cy={p[1] - 26} r={26} />
    </g>
  );
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 8, 8) }} width={W} height={H}>
      {wedgeAt !== undefined && corners.map((i) => {
        const { c, u1, u2 } = cor(i);
        return <path key={i} d={wedge(c, u1, u2, ar * 1.7)} fill={i === viol ? 'rgba(123,97,255,0.22)' : 'rgba(12,194,129,0.22)'} opacity={ease(f, wedgeAt + i * 4, 10)} />;
      })}
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, t0, 8)} />
      {cloud(pts[0], 0)}{cloud(pts[n - 1], 1)}
      {greens.map(([i, t]) => {
        if (f < t) return null;
        const { c, u1, u2 } = cor(i);
        const pl = pulses.find(([k, s]) => k === i && f >= s && f < s + 26);
        const pv = pl ? Math.sin((Math.PI * (f - pl[1])) / 26) : 0;
        return <path key={i} d={arc(c, u1, u2, ar)} fill="none" stroke={GRN} strokeWidth={11 + 8 * pv} strokeLinecap="round" {...dash(t)} />;
      })}
      {vArc !== undefined && f >= vArc && <path d={arc(vc.c, vc.u1, vc.u2, ar)} fill="none" stroke={VIO} strokeWidth={11} strokeLinecap="round" strokeDasharray="4 14" opacity={ease(f, vArc, 8)} />}
      {q !== undefined && f >= q && (
        <text x={vc.c[0] + bis[0] * ar * 1.55} y={vc.c[1] + bis[1] * ar * 1.55 + 4} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={VIO}
          opacity={ease(f, q, 8)} transform={`translate(${vc.c[0] + bis[0] * ar * 1.55} ${vc.c[1] + bis[1] * ar * 1.55}) scale(${1 + 0.35 * qp}) translate(${-(vc.c[0] + bis[0] * ar * 1.55)} ${-(vc.c[1] + bis[1] * ar * 1.55)})`}>?</text>
      )}
      {turns.map(([i, t]) => {
        if (f < t) return null;
        const { c, u1, u2 } = cor(i);
        const d1: Pt = [-u1[0], -u1[1]];
        const r2 = ar * 1.15;
        const col = i === viol && turnViol !== undefined && f >= turnViol ? VIO : AMB;
        return (
          <g key={i} opacity={ease(f, t, 8)}>
            <line x1={c[0]} y1={c[1]} x2={c[0] + d1[0] * r2 * 1.9} y2={c[1] + d1[1] * r2 * 1.9} stroke={col} strokeWidth={6} strokeDasharray="10 10" />
            <path d={arc(c, d1, u2, r2)} fill="none" stroke={col} strokeWidth={12} strokeLinecap="round" />
          </g>
        );
      })}
      {walker}
      {note && <text x={note[0]} y={note[1]} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={700} fill={MET}>not to scale</text>}
    </svg>
  );
};

// ---------- the gauge of stacked triangles (each worth 180) ----------
const GX = 70;
type GBr = { a: number; b: number; at: number; color: string; label: string; lat: number; end?: number; dy?: number };
type GLn = { v: number; at: number; color: string; chip?: string; chipAt?: number; end?: number };
const Gauge: React.FC<{ bw: number; blocks: number[]; ghost?: [number, number]; marks?: [number, number][]; lines?: GLn[]; brs?: GBr[]; Y?: number; end?: number }> = ({
  bw, blocks, ghost, marks = [], lines = [], brs = [], Y = 340, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const H = 130;
  const x = (v: number) => GX + (v / 180) * bw;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
        {blocks.map((t, i) => {
          if (f < t) return null;
          const cx = GX + (i + 0.5) * bw;
          return (
            <g key={i} opacity={ease(f, t, 6)} transform={`translate(0 ${(1 - ease(f, t, 8)) * -18})`}>
              <rect x={GX + i * bw + 3} y={Y} width={bw - 6} height={H} rx={14} fill={i % 2 ? '#c9cfe0' : '#dde1ee'} />
              {i === 0 ? <text x={cx} y={Y + H / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={INK}>180</text>
                : <polygon points={`${cx - 30},${Y + 96} ${cx + 30},${Y + 96} ${cx},${Y + 34}`} fill="none" stroke={MET} strokeWidth={7} strokeLinejoin="round" />}
            </g>
          );
        })}
        {ghost && f >= ghost[1] && <rect x={GX + ghost[0] * bw + 3} y={Y} width={bw - 6} height={H} rx={14} fill="none" stroke={MET} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, ghost[1], 10)} />}
        {marks.map(([v, t]) => f >= t && (
          <g key={v} opacity={ease(f, t, 8)}>
            <line x1={x(v)} y1={Y + H} x2={x(v)} y2={Y + H + 16} stroke={INK} strokeWidth={5} />
            <text x={x(v)} y={Y + H + 44} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={INK}>{v}</text>
          </g>
        ))}
        {lines.map((l, i) => f >= l.at && f < (l.end ?? INF) && <line key={i} x1={x(l.v)} y1={Y - 10 - 8 * 0} x2={x(l.v)} y2={Y + H + 10} stroke={l.color} strokeWidth={9} strokeLinecap="round" opacity={ease(f, l.at, 8)} />)}
        {brs.map((b, i) => f >= b.at && f < (b.end ?? INF) && (
          <g key={i} opacity={ease(f, b.at, 8) * (1 - ease(f, (b.end ?? INF) - 7, 7))}>
            <path d={`M ${x(b.a)} ${Y + H + 78 + (b.dy ?? 0)} V ${Y + H + 96 + (b.dy ?? 0)} H ${x(b.b)} V ${Y + H + 78 + (b.dy ?? 0)}`} fill="none" stroke={b.color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            {f >= b.lat && <text x={(x(b.a) + x(b.b)) / 2} y={Y + H + 152 + (b.dy ?? 0)} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={b.color}>{b.label}</text>}
          </g>
        ))}
      </svg>
      {lines.map((l, i) => l.chip !== undefined && <Chip key={i} x={x(l.v)} y={Y - 98} center start={l.chipAt ?? l.at} end={l.end} color={l.color} size={52}>{l.chip}</Chip>)}
    </>
  );
};
const gx = (bw: number, v: number) => GX + (v / 180) * bw;

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[]; br?: boolean }> = ({ x, y, w, sz, m = [], br = false }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Maria adds {mk(0, 'all but one')} of the {br && <br />}{mk(1, 'interior angles')} of a {mk(2, 'convex polygon')} {br && <br />}and gets {mk(3, '1990°')}. What is the measure {br && <br />}of the {mk(4, 'angle she left out')}?
    </div>
  );
};
const LeoCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number }> = ({ x, y, w, sz, m }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Leo adds all but one of the interior angles of another convex polygon {w < 1000 && <br />}and gets {m === undefined ? <span>1340°</span> : <Mark on={m}>1340°</Mark>}. What angle did he leave out?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['10°', '110°', '150°', '170°', '190°'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8), opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
/** A wrong choice shown as a chip, struck when explained. */
const TrapHdr: React.FC<{ x?: number; y?: number; start: number; strike: number; end?: number; t: string }> = ({ x = 60, y = 160, start, strike, end = INF, t }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = ease(f, strike, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: (1 - 0.45 * s) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${RED}`, borderRadius: 999, padding: '8px 28px', fontSize: 56, fontWeight: 900, color: RED, textDecoration: s > 0.5 ? 'line-through' : 'none', textDecorationThickness: 8 }}>
      {t}
    </div>
  );
};
const Eq3: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size: number; center?: boolean }> = ({ x, y, start, end = INF, tex, size, center = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}><Tex tex={tex} size={size} /></div>;
};

// a dented shape (a dart) with a red cross beside it, or (cross = false) an arc on its over-180 corner
const Dent: React.FC<{ x: number; y: number; s: number; start: number; end?: number; cross?: boolean }> = ({ x, y, s, start, end = INF, cross = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = (a: number, b: number) => `${x + a * s},${y + b * s}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <polygon points={[p(0, 1), p(0.5, 0), p(1, 1), p(0.5, 0.55)].join(' ')} fill="rgba(239,67,67,0.10)" stroke={RED} strokeWidth={8} strokeLinejoin="round" />
      {cross ? (
        <path d={`M ${p(-0.42, 0.35)} L ${p(-0.12, 0.65)} M ${p(-0.12, 0.35)} L ${p(-0.42, 0.65)}`} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, start + 8, 8)} />
      ) : (
        <path d={arc([x + 0.5 * s, y + 0.55 * s], nrm([-0.5, 0.45]), nrm([0.5, 0.45]), 34).replace(/ 0 0 [01] /, ' 0 1 1 ')} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" />
      )}
    </svg>
  );
};

// a ring of turns: amber `a` degrees, then violet `v` degrees, clockwise from the top
const Ring: React.FC<{ cx: number; cy: number; r: number; sw: number; a: number; v: number; start: number; end?: number; over?: number }> = ({ cx, cy, r, sw, a, v, start, end = INF, over = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pt = (deg: number, rr = r): Pt => [cx + rr * Math.cos(((deg - 90) * Math.PI) / 180), cy + rr * Math.sin(((deg - 90) * Math.PI) / 180)];
  const seg = (d0: number, d1: number, rr: number) => {
    if (d1 - d0 <= 0.01) return '';
    if (d1 - d0 >= 359.9) d1 = d0 + 359.9;
    const [x0, y0] = pt(d0, rr), [x1, y1] = pt(d1, rr);
    return `M ${x0} ${y0} A ${rr} ${rr} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e3e6ee" strokeWidth={sw} />
      <path d={seg(0, a, r)} fill="none" stroke={AMB} strokeWidth={sw} />
      <path d={seg(a, a + v, r)} fill="none" stroke={VIO} strokeWidth={sw} />
      {over > 0 && <path d={seg(0, over, r + sw / 2 + 12)} fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" />}
      <line x1={cx} y1={cy + r - sw / 2 - 4} x2={cx} y2={cy + r + sw / 2 + 4} stroke={MET} strokeWidth={5} />
    </svg>
  );
};

// ---------- intro ----------
const BIG: [number, number, number, number] = [330, 190, 1260, 520];
const Intro: SceneComponent = ({ scene }) => {
  const tMaria = wf(scene, 0, 'maria');
  const tMiss = wf(scene, 0, 'missed');
  const tHow = wf(scene, 0, 'how');
  return (
    <>
      <Piece pts={MARIA(BIG)} viol={3} greens={[[1, 6], [2, 12], [4, 18]]} vArc={tMiss} q={tHow} ar={84} note={[930, 500]} />
      <Chip x={960} y={730} center start={tMaria} color={GRN} size={56}>Maria</Chip>
    </>
  );
};

// ---------- question ----------
const PQ: [number, number, number, number] = [60, 170, 820, 420];
const GREENS: [number, number][] = [[1, 0], [2, 0], [4, 0]];
const Question: SceneComponent = ({ scene }) => {
  const ab = sq(scene, 2, 'all but one');
  const pulses = sq(scene, 4, 'ten ten fifty seventy ninety');
  const tSum = wf(scene, 3, 'one thousand');
  return (
    <>
      <Piece pts={MARIA(PQ)} viol={3} greens={GREENS} q={0} qPulse={wf(scene, 3, 'measure')} pulses={[[1, ab[0]], [2, ab[1]], [4, ab[2]]]} ar={56} note={[440, 420]} />
      <QCard x={940} y={160} w={920} sz={48} br m={[ab[0], wf(scene, 2, 'interior'), wf(scene, 2, 'convex'), tSum, wf(scene, 3, 'left')]} />
      <Chip x={940} y={500} start={tSum} color={GRN} size={52}>Maria's sum = 1990°</Chip>
      <ChoiceRow x={60} y={715} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tIn = wf(scene, 0, 'inside');
  const tDent = wf(scene, 1, 'dents');
  const tLess = wf(scene, 1, 'less');
  const tSides = wf(scene, 2, 'sides');
  return (
    <>
      <Piece pts={MARIA(PQ)} viol={3} greens={GREENS} q={0} wedgeAt={tIn} ar={56} note={[440, 420]} />
      <QCard x={940} y={160} w={920} sz={48} br />
      <ChoiceRow x={60} y={715} size={52} />
      <Dent x={1025} y={520} s={150} start={tDent} />
      <Label x={1220} y={565} center={false} start={tLess} size={56} color={OK}>every angle &lt; 180°</Label>
      <Chip x={100} y={597} start={tSides} color={VIO} size={56}>sides = ?</Chip>
    </>
  );
};

const PP: [number, number, number, number] = [60, 545, 740, 240];
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1200} sz={48} />
    <ChoiceRow x={60} y={410} size={52} />
    <Piece pts={MARIA(PP)} viol={3} greens={GREENS} q={0} ar={44} note={[830, 680]} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
/** Regular polygon with `k` corners around (cx, cy); corner 0 at the top-left side. */
const poly = (k: number, cx: number, cy: number, r: number): Pt[] => range(0, k - 1).map((i): Pt => {
  const a = ((-90 - 360 / k / 2 + (i * 360) / k) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const FanPoly: React.FC<{ pts: Pt[]; cuts: number[] }> = ({ pts, cuts }) => {
  const f = useCurrentFrame();
  const k = pts.length;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range(1, k - 2).map((j) => (
        <polygon key={j} points={`${pts[0].join(',')} ${pts[j].join(',')} ${pts[j + 1].join(',')}`} fill={j % 2 ? '#dde1ee' : '#c9cfe0'} opacity={ease(f, cuts[Math.min(j - 1, cuts.length - 1)], 10)} />
      ))}
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {range(2, k - 2).map((j) => <line key={j} x1={pts[0][0]} y1={pts[0][1]} x2={pts[j][0]} y2={pts[j][1]} stroke={INK} strokeWidth={7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, cuts[j - 2], 12)} />)}
      <circle cx={pts[0][0]} cy={pts[0][1]} r={16} fill={GRN} opacity={ease(f, cuts[0] - 10, 8)} />
    </svg>
  );
};
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const BW = 134;
  // L1-L3: cutting polygons into triangles
  const c1 = sq(scene, 0, 'cut triangles corner');
  const t3 = wf(scene, 1, 'three');
  const t4 = wf(scene, 1, 'four');
  const tEach = wf(scene, 1, 'each');
  const hexC = [c1[0], c1[1], c1[2]];
  const pentC = [t3 - 2, t3 + 8];
  const dim = 1 - 0.7 * ease(f, L[2], 12);
  // L4-L10: the gauge
  const w4 = sq(scene, 3, 'ten one eight eleven nine eighty');
  const t1800 = wf(scene, 3, 'eight hundred', 1);
  const t1980 = wf(scene, 3, 'nine hundred eighty', 2);
  const blocks = [...range(0, 9).map((i) => w4[0] + i * 4), w4[3]];
  const tMaria = wf(scene, 4, "maria's");
  const tLess = wf(scene, 4, 'less');
  const tTw = wf(scene, 5, 'twelve');
  const t2160 = wf(scene, 5, 'one hundred sixty', 2);
  const tTake = wf(scene, 5, 'take');
  const t1990 = wf(scene, 5, 'nine hundred ninety', 2);
  const tGap = wf(scene, 6, 'gap');
  const tSev = wf(scene, 7, 'seventy');
  const tD = wf(scene, 7, 'choice d', 1);
  const tNext = wf(scene, 8, 'next');
  const t2340 = wf(scene, 8, 'three hundred forty', 2);
  const t350 = wf(scene, 9, 'three hundred fifty', 0);
  const tToo = wf(scene, 9, 'too');
  const tMore = wf(scene, 9, 'later');
  const allBlocks = [...blocks, tTw];
  return (
    <>
      <Win from={0} to={L[3]}>
        <div style={{ opacity: dim }}>
          <FanPoly pts={poly(6, 1440, 490, 195)} cuts={hexC} />
          <FanPoly pts={poly(5, 480, 490, 195)} cuts={pentC} />
        </div>
        <Label x={480} y={700} start={t3} size={56} color={INK}>3 triangles</Label>
        <Label x={1440} y={700} start={t4} size={56} color={INK}>4 triangles</Label>
        <Label x={960} y={740} start={tEach} size={56} color={GRN}>each one = 180°</Label>
        <Eq3 x={960} y={150} start={wf(scene, 2, 'total')} tex={T`\text{total} = 180 \times \text{triangles}`} size={72} />
        <Chip x={960} y={265} center start={wf(scene, 2, 'multiple')} color={VIO} size={56}>a multiple of 180</Chip>
      </Win>
      <Gauge bw={BW} blocks={allBlocks} Y={340}
        marks={[[1800, t1800], [1980, t1980], [2160, t2160], [2340, t2340]]}
        ghost={[12, tNext]}
        lines={[{ v: 1990, at: tMaria, color: GRN, chip: "Maria's sum 1990°", end: INF }]}
        brs={[
          { a: 1990, b: 2160, at: tGap, color: VIO, label: f >= tSev ? '170°' : '?', lat: tGap, end: L[9] },
          { a: 1990, b: 2340, at: t350 - 8, color: RED, label: '350°', lat: t350 },
        ]} />
      <Label x={120} y={485} center={false} start={w4[0]} size={52} color={MET}>one triangle = 180°</Label>
      <Eq3 x={800} y={150} start={tLess} end={tTw} tex={T`1980 < 1990`} size={72} />
      <EqSplit x={800} y={150} center end={tSev} parts={[[T`2160 -{}`, tTake], [T`1990`, t1990], [T`{}=\ ?`, t1990 + 10]]} size={72} />
      <Eq3 x={800} y={150} start={tSev} end={L[9]} tex={T`2160 -{} 1990 {}= \textcolor{#21c45d}{170}`} size={72} />
      <Confetti x={1613} y={600} start={tSev} seed={4} />
      <ChoiceRow x={60} y={715} size={52} greenAt={tD} start={tSev} end={L[9]} />
      <EqSplit x={800} y={150} center end={INF} parts={[[T`2340 -{} 1990 ={}`, wf(scene, 9, 'skipped')], [rc(350), t350]]} size={72} />
      <Label x={960} y={740} start={tToo} size={60} color={RED} end={tMore}>too big for a convex corner</Label>
      <Label x={1230} y={740} start={tMore} size={56} color={RED} center>later ones skip even more →</Label>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: count the turns ----------
const PS: [number, number, number, number] = [60, 200, 840, 390];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const pts = MARIA(PS);
  const tWalk = wf(scene, 0, 'walk');
  const end0 = lineEnd(scene, 0);
  // the walker reaches each corner at its share of the walk
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const turns: [number, number][] = [1, 2, 3, 4].map((i): [number, number] => [i, Math.round(tWalk + ((end0 - tWalk) * cum[i]) / cum[5])]);
  const w2 = sq(scene, 1, 'inside plus turn eighty');
  const t360 = wf(scene, 1, 'sixty', 0, 0, 0);
  const tLap = wf(scene, 1, 'lap');
  const tSk = wf(scene, 2, 'skipped');
  const tUnder = wf(scene, 2, 'under');
  const tMoreC = wf(scene, 2, 'more');
  const tThirteen = wf(scene, 3, 'thirteen');
  const w4 = sq(scene, 3, 'times eighty forty');
  const w5 = sq(scene, 4, 'take away ninety');
  const t350 = wf(scene, 4, 'fifty');
  const tTurn = wf(scene, 4, 'turn');
  const tTen = wf(scene, 5, 'last ten', 1);
  const tIn = wf(scene, 5, 'inside');
  const tSev = wf(scene, 5, 'seventy');
  const tMatch = wf(scene, 5, 'matches');
  const w7 = sq(scene, 6, 'twelve seventy fourteen thirty');
  const tLittle = wf(scene, 6, 'little');
  const tMuch = wf(scene, 6, 'much');
  const tTip = wf(scene, 7, 'when', 0, 0, 1);
  const RX = 1400, RY = 420, R = 150, SW = 40;
  // the ring: one lap amber (L2), then the skipped corner's share in violet (L3), shrinking to a sliver (L5)
  const amb = f < tSk ? 360 * ease(f, tLap, Math.max(10, t360 - tLap)) : f < tTurn ? 260 : 260 + 90 * ease(f, tTurn, Math.max(10, t350 - tTurn));
  const vio = f < tSk ? 0 : f < tTurn ? 100 * ease(f, tSk, 12) : 100 - 90 * ease(f, tTurn, Math.max(10, t350 - tTurn));
  const a2 = f < tSk ? amb : 360 - vio;
  return (
    <>
      <Win from={0} to={L[6]}>
        <Piece pts={pts} viol={3} greens={f >= w2[0] ? GREENS.map(([i]): [number, number] => [i, w2[0]]) : []} q={0} turns={turns} turnViol={tSk} walk={[tWalk, end0]} ar={46} note={[450, 420]} end={tTip} />
      </Win>
      <Win from={L[6]} to={tTip}>
        <Piece pts={pts} viol={3} greens={GREENS} q={0} ar={46} note={[450, 420]} end={tTip} />
      </Win>
      <EqSplit x={60} y={624} end={L[3]} parts={[[W('inside'), w2[0]], [W('+ turn'), w2[2]], [W('= 180'), w2[3]]]} size={64} />
      <Ring cx={RX} cy={RY} r={R} sw={SW} a={a2} v={vio} start={tLap} end={L[6]} />
      <Label x={RX} y={RY - 40} start={t360} end={L[6]} size={72} weight={900} color={INK}>360°</Label>
      <Label x={1130} y={275} start={tUnder} end={L[3]} size={52} color={VIO}>&lt; 180°</Label>
      <Chip x={RX} y={620} center start={tMoreC} end={L[3]} color={AMB} size={52}>Maria's turns &gt; 180°</Chip>
      {range(1, 13).map((k) => <Dot key={k} x={1000 + k * 54} y={180} value="" start={tThirteen + k * 3} end={tTen} color={GRN} size={36} />)}
      <Label x={1360} y={98} start={tThirteen} end={tTen} size={48} color={GRN}>13 corners</Label>
      <EqSplit x={60} y={624} end={w5[0]} parts={[[T`13 \times 180`, w4[1]], [T`{}= 2340`, w4[2]]]} size={72} />
      <EqSplit x={60} y={624} end={tIn} parts={[[T`2340 -{}`, w5[0]], [T`1990`, w5[2]], [T`{}= 350`, t350]]} size={72} />
      <Label x={1262} y={196} start={tTen} end={L[6]} size={64} weight={900} color={VIO}>10°</Label>
      <EqSplit x={60} y={624} end={tTip} parts={[[T`180 -{} 10 ={}`, tIn], [T`170`, tSev]]} size={72} lastColor={OK} />
      <Chip x={60} y={729} start={tMatch} end={tTip} color={OK} size={56}>it matches ✓</Chip>
      <Chime start={lineEnd(scene, 5)} />
      {/* L7: twelve and fourteen corners */}
      <Win from={L[6]} to={tTip}>
        <Ring cx={1180} cy={400} r={100} sw={34} a={170} v={0} start={w7[0]} />
        <Ring cx={1650} cy={400} r={100} sw={34} a={360} v={0} start={w7[2]} over={170} />
        <Label x={1180} y={366} start={w7[1]} size={60} weight={900}>170°</Label>
        <Label x={1650} y={366} start={w7[3]} size={60} weight={900}>530°</Label>
        <Label x={1180} y={560} start={w7[0]} size={52}>12 corners</Label>
        <Label x={1650} y={560} start={w7[2]} size={52}>14 corners</Label>
        <Label x={1180} y={712} start={w7[1]} size={48} weight={700}>12 × 180 − 1990</Label>
        <Label x={1650} y={712} start={w7[3]} size={48} weight={700}>14 × 180 − 1990</Label>
        <Label x={1180} y={630} start={tLittle} size={56} color={RED}>too little</Label>
        <Label x={1650} y={630} start={tMuch} size={56} color={RED}>too much</Label>
      </Win>
      <Win from={tTip}>
        <Card x={210} y={330} w={1500} h={300} start={tTip} color={VIO} />
        <Label x={960} y={405} start={tTip} size={64} w={1380}>Pick this one when you also want the number of corners</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const BW = 134;
  const tTen = wf(scene, 0, 'ten');
  const tEl = wf(scene, 0, 'eleven');
  const tIsnt = wf(scene, 0, "isn't");
  const w2 = sq(scene, 1, 'ninety ten eighty');
  const tDent = wf(scene, 2, 'dent');
  const tConvex = wf(scene, 2, 'convex');
  const tFifty = wf(scene, 3, 'fifty');
  const tMixed = wf(scene, 4, 'mixed');
  const w6 = sq(scene, 5, 'total hundred');
  const tNot = wf(scene, 5, 'not');
  const x12 = poly(12, 960, 480, 160);
  const c0 = x12[0];
  const lineBlocks = range(0, 10).map((i) => L[0] + i * 3);
  return (
    <>
      {/* A: ten past eleven triangles */}
      <TrapHdr start={wf(scene, 0, 'choice a')} strike={tIsnt} end={L[1]} t="A 10°" />
      <Gauge bw={BW} blocks={lineBlocks} Y={340} end={L[1]} marks={[[1980, tEl]]}
        lines={[{ v: 1990, at: tTen, color: GRN, chip: "Maria's sum", end: L[1] }]}
        brs={[{ a: 1980, b: 1990, at: tTen, color: RED, label: '10', lat: tTen, end: L[1] }]} />
      <Label x={gx(BW, 990)} y={480} start={tEl} end={L[1]} size={56} color={MET}>11 triangles</Label>
      {/* E: 180 + 10 */}
      <TrapHdr start={wf(scene, 1, 'choice e')} strike={tConvex} end={L[3]} t="E 190°" />
      <EqSplit x={960} y={330} center end={L[3]} parts={[[T`190`, w2[0]], [T`{}= 10`, w2[1]], [T`{}+ 180`, w2[2]]]} size={80} />
      <Dent x={720} y={500} s={260} start={tDent} end={L[3]} cross={false} />
      <Label x={1450} y={600} start={tDent} end={L[3]} size={60} color={RED}>over 180° = a dent</Label>
      {/* C: twelve triangles are not twelve sides */}
      <TrapHdr start={wf(scene, 3, 'choice c')} strike={tMixed} end={L[5]} t="C 150°" />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <PolyDraw pts={x12} start={tFifty} end={L[5]} />
      </svg>
      <PolyArc pts={x12} start={tFifty} end={L[5]} />
      <Label x={c0[0] - 170} y={c0[1] - 20} start={tFifty} end={L[5]} size={56} color={GRN}>150°</Label>
      <Chip x={960} y={700} center start={tMixed} end={L[5]} color={RED} size={56}>12 triangles ≠ 12 sides</Chip>
      {/* B: 110 */}
      <TrapHdr start={wf(scene, 5, 'choice b')} strike={tNot} t="B 110°" />
      <Gauge bw={BW} blocks={range(0, 11).map((i) => L[5] + i * 3)} Y={340} marks={[[1980, w6[1]], [2160, w6[1]]]}
        lines={[{ v: 2100, at: w6[1], color: RED, chip: '2100', chipAt: w6[1] }]} />
      <EqSplit x={60} y={650} parts={[[T`1990 + 110 ={}`, w6[0]], [T`2100`, w6[1]]]} size={72} />
      <Chip x={960} y={655} start={tNot} color={RED} size={56}>not a multiple of 180</Chip>
    </>
  );
};
const PolyArc: React.FC<{ pts: Pt[]; start: number; end: number }> = ({ pts, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const c = pts[0];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <path d={arc(c, nrm(sb(pts[11], c)), nrm(sb(pts[1], c)), 50)} fill="none" stroke={GRN} strokeWidth={11} strokeLinecap="round" />
    </svg>
  );
};
const PolyDraw: React.FC<{ pts: Pt[]; start: number; end: number }> = ({ pts, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={9} strokeLinejoin="round" opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} />;
};

// ---------- variant ----------
const PL: [number, number, number, number] = [60, 250, 820, 340];
const Variant: SceneComponent = ({ scene }) => {
  const tLeo = wf(scene, 0, 'leo');
  const tSum = wf(scene, 1, 'thousand');
  return (
    <>
      <Piece pts={LEO(PL)} viol={2} greens={[[1, tLeo + 6], [3, tLeo + 12], [4, tLeo + 18]]} q={tLeo + 24} ar={52} note={[470, 450]} />
      <Chip x={100} y={150} start={tLeo} color={GRN} size={56}>Leo</Chip>
      <LeoCard x={940} y={160} w={920} sz={48} m={tSum} />
      <Chip x={940} y={500} start={tSum} color={GRN} size={52}>Leo's sum = 1340°</Chip>
    </>
  );
};
const PV: [number, number, number, number] = [60, 450, 740, 380];
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <LeoCard x={60} y={150} w={1200} sz={48} />
    <Piece pts={LEO(PV)} viol={2} greens={[[1, 0], [3, 0], [4, 0]]} q={0} ar={46} note={[420, 660]} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const BW = 190;
  const w1 = sq(scene, 0, 'seven make sixty');
  const w2 = sq(scene, 1, 'eight forty gap');
  const t100 = wf(scene, 2, 'one');
  const tMore = wf(scene, 3, 'more');
  const t280 = wf(scene, 3, 'eighty');
  const tToo = wf(scene, 3, 'too');
  const blocks = [...range(0, 6).map((i) => w1[0] + i * 4), w2[0]];
  return (
    <>
      <Gauge bw={BW} blocks={blocks} Y={340}
        marks={[[1260, w1[2]], [1440, w2[1]], [1620, tMore]]}
        ghost={[8, tMore]}
        lines={[{ v: 1340, at: 0, color: GRN, chip: "Leo's sum 1340°" }]}
        brs={[
          { a: 1340, b: 1440, at: w2[2], color: VIO, label: f >= t100 ? '100°' : '?', lat: w2[2] },
          { a: 1340, b: 1620, at: tMore, color: RED, label: '280°', lat: t280, dy: 128 },
        ]} />
      <EqSplit x={800} y={150} center end={t100} parts={[[T`1440 -{} 1340 ={}`, w2[2]], [T`?`, w2[2] + 8]]} size={72} />
      <Eq3 x={800} y={150} start={t100} tex={T`1440 -{} 1340 {}= \textcolor{#21c45d}{100}`} size={72} />
      <Confetti x={gx(BW, 1390)} y={620} start={t100} seed={9} />
      <Label x={960} y={750} start={tToo} size={60} color={RED}>too big for a convex corner</Label>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};
// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const BW = 134;
  const tSum = wf(scene, 1, 'sum');
  const tGap = wf(scene, 1, 'gap');
  return (
    <>
      <Eq3 x={960} y={150} start={wf(scene, 0, 'add')} end={L[1]} tex={T`\text{total} = \text{a multiple of } 180`} size={80} />
      <Gauge bw={BW} blocks={[...range(0, 10).map((i) => L[0] + i * 4), wf(scene, 1, 'first')]} Y={340}
        lines={[{ v: 1990, at: tSum, color: GRN, chip: 'the sum' }]}
        brs={[{ a: 1990, b: 2160, at: tGap, color: VIO, label: 'the gap', lat: tGap }]} />
      <SignOff start={at(scene, 2, 0.1)} text="Don't skip a corner. Take care!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): an outline piece with three green corners and one violet "?" corner, and the sum. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", 'Not', <span key="u" style={{ color: VIO }}>There?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <Piece pts={MARIA([70, 140, 500, 300])} viol={3} greens={[[1, -99], [2, -99], [4, -99]]} q={-99} ar={50} W={640} H={520} t0={-99} />
      <div style={{ position: 'absolute', left: 0, top: 0, background: GRN, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 72, fontWeight: 900 }}>1990°</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
