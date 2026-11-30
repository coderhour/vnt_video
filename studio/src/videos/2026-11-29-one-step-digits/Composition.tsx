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

export const SLUG = '2026-11-29-one-step-digits';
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
const WSC: Record<string, [string, number][]> = {};
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  // hyphenated words ("fifty-six") count as separate words at the same frame
  return (WSC[key] ??= (WORDS as unknown as Words)[key].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, fr])));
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

const MUT = '#8d9ab3';
const NEU2 = '#e8eaf1';

// ---------- the digit ladder ----------
type Lad = { ox: number; oy: number; sx: number; sy: number };
const BIG: Lad = { ox: 700, oy: 750, sx: 1, sy: 1 };
const LX = (g: Lad, k: number) => g.ox + g.sx * 200 * k;
const LY = (g: Lad, d: number) => g.oy - g.sy * 64 * d;
const NR = 34;
const dtxt = (d: number) => (d < 0 ? `−${-d}` : String(d));
const bad = (d: number) => d < 0 || d > 9;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const edgeEl = (f: number, key: string, a: [number, number], b: [number, number], t: number, color: string, w = 8, dash?: string) => {
  if (f < t) return null;
  const p = ease(f, t, 10);
  return <line key={key} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />;
};
type NodeO = { text?: string; fill?: string; stroke?: string; color?: string; r?: number; opacity?: number; dash?: string };
const nodeEl = (f: number, key: string, x: number, y: number, t: number, o: NodeO = {}) => {
  if (f < t) return null;
  const s = Math.min(1.08, pop(f, t));
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`} opacity={ease(f, t, 6) * (o.opacity ?? 1)}>
      <circle r={o.r ?? NR} fill={o.fill ?? GRN} stroke={o.stroke ?? 'none'} strokeWidth={5} strokeDasharray={o.dash} />
      {o.text !== undefined && <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={48} fontWeight={900} fill={o.color ?? '#fff'}>{o.text}</text>}
    </g>
  );
};
const redNode: NodeO = { fill: '#fff', stroke: RED, color: RED };

const Ladder: React.FC<{ g: Lad; labels?: 'all' | 'ends' | 'none'; bandsAt?: number; glow?: [number, number][]; start?: number }> = ({ g, labels = 'all', bandsAt = INF, glow = [], start = 0 }) => {
  const f = useCurrentFrame();
  const x0 = LX(g, 0) - 50, x1 = LX(g, 3) + 50;
  const bp = ease(f, bandsAt, 12);
  const rowH = g.sy * 64;
  return (
    <Svg>
      <g opacity={ease(f, start, 8)}>
        {[0, 1, 2, 3].map((k) => <line key={k} x1={LX(g, k)} x2={LX(g, k)} y1={LY(g, 9) - 24} y2={LY(g, 0) + 24} stroke="#e6e9f2" strokeWidth={3} strokeDasharray="6 10" />)}
        {Array.from({ length: 10 }, (_, d) => (
          <g key={d}>
            <line x1={x0} x2={x1} y1={LY(g, d)} y2={LY(g, d)} stroke="#dde1ec" strokeWidth={3} />
            {(labels === 'all' || (labels === 'ends' && (d === 0 || d === 9))) && (
              <text x={x1 + 30} y={LY(g, d) + 2} dominantBaseline="central" fontSize={48} fontWeight={800} fill={MUT}>{d}</text>
            )}
          </g>
        ))}
        {glow.map(([d, t]) => (
          <line key={d} x1={x0} x2={x1} y1={LY(g, d)} y2={LY(g, d)} stroke={AMB} strokeWidth={10} strokeLinecap="round" opacity={ease(f, t, 10)} />
        ))}
        {bp > 0 && [-1, 10].map((d) => (
          <g key={d} opacity={bp}>
            <rect x={x0} y={LY(g, d) - rowH / 2} width={x1 - x0} height={rowH} rx={14} fill="rgba(239,67,67,0.10)" stroke={RED} strokeWidth={3} strokeDasharray="10 8" />
            <text x={x1 + 30} y={LY(g, d) + 2} dominantBaseline="central" fontSize={48} fontWeight={900} fill={RED}>{dtxt(d)}</text>
          </g>
        ))}
      </g>
    </Svg>
  );
};

/** A path through digits, one per column from column 0; node i pops at times[i]. */
const Route: React.FC<{ g: Lad; digits: number[]; times: number[]; color?: string; w?: number; end?: number }> = ({ g, digits, times, color = GRN, w = 8, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 7, 7)}>
        {digits.slice(1).map((d, i) => edgeEl(f, `e${i}`, [LX(g, i), LY(g, digits[i])], [LX(g, i + 1), LY(g, d)], times[i + 1] - 6, color, w))}
        {digits.map((d, i) => nodeEl(f, `n${i}`, LX(g, i), LY(g, d), times[i], bad(d) ? { ...redNode, text: dtxt(d) } : { text: String(d), fill: color }))}
      </g>
    </Svg>
  );
};

type TNode = { k: number; d: number };
const buildTree = (root: number) => {
  const nodes = new Map<string, TNode>();
  const edges = new Map<string, { k: number; d: number; d2: number }>();
  nodes.set(`0,${root}`, { k: 0, d: root });
  let cur = [root];
  for (let k = 0; k < 3; k++) {
    const next = new Set<number>();
    for (const d of cur) {
      if (bad(d)) continue;
      for (const d2 of [d - 1, d + 1]) {
        edges.set(`${k},${d},${d2}`, { k, d, d2 });
        nodes.set(`${k + 1},${d2}`, { k: k + 1, d: d2 });
        next.add(d2);
      }
    }
    cur = [...next];
  }
  return { nodes: [...nodes.values()], edges: [...edges.values()] };
};
/** All step patterns from `root` as a merged tree. Step k's edges and nodes show at times[k] (root at times[0]). */
const Tree: React.FC<{ g?: Lad; root: number; times: number[]; maxK?: number; rings?: [number, number, number][]; from?: number; to?: number }> = ({ g = BIG, root, times, maxK = 3, rings = [], from = 0, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const { nodes, edges } = buildTree(root);
  return (
    <Svg>
      <g opacity={1 - ease(f, to - 7, 7)}>
        {edges.filter((e) => e.k < maxK).map((e) => edgeEl(f, `e${e.k},${e.d},${e.d2}`, [LX(g, e.k), LY(g, e.d)], [LX(g, e.k + 1), LY(g, e.d2)], times[e.k + 1], bad(e.d2) ? RED : GRN, 8))}
        {nodes.filter((n) => n.k <= maxK).map((n) => nodeEl(f, `n${n.k},${n.d}`, LX(g, n.k), LY(g, n.d), n.k ? times[n.k] + 8 : times[0], bad(n.d) ? { ...redNode, text: dtxt(n.d) } : { text: String(n.d), fill: GRN }))}
        {rings.map(([k, d, t]) => (
          <circle key={`r${k}${d}`} cx={LX(g, k)} cy={LY(g, d)} r={NR + 9} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, t, 8)} />
        ))}
      </g>
    </Svg>
  );
};

// a "how many ways" tally: first digit 1..9 -> count (fills as spoken)
const TVAL = [0, 6, 7, 8, 8, 8, 8, 7, 6, 3];
const TX = 1470;
const TY = (d: number) => 130 + 66 * (d - 1);
const Tally: React.FC<{ fills: Record<number, number>; glow?: Record<number, number>; bracket?: number; bracketLabel?: number }> = ({ fills, glow = {}, bracket = INF, bracketLabel = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => i + 1).map((d) => {
        const on = fills[d] !== undefined && f >= fills[d];
        const gl = glow[d] !== undefined ? ease(f, glow[d], 10) : 0;
        const pp = on ? Math.min(1.1, pop(f, fills[d])) : 1;
        return (
          <div key={d}>
            <div style={{ position: 'absolute', left: TX, top: TY(d), width: 76, height: 60, boxSizing: 'border-box', borderRadius: 16, background: VT, color: VIO, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
            <div style={{ position: 'absolute', left: TX + 80, top: TY(d), width: 56, height: 60, color: MUT, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'→'}</div>
            <div style={{ position: 'absolute', left: TX + 140, top: TY(d), width: 90, height: 60, boxSizing: 'border-box', borderRadius: 16, background: on ? '#fff' : 'transparent', border: `4px ${on ? 'solid' : 'dashed'} ${gl > 0.05 ? AMB : on ? GRN : '#cfd4e2'}`, boxShadow: gl > 0.05 ? `0 0 ${18 * gl}px ${AMB}` : 'none', color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pp})` }}>{on ? TVAL[d] : ''}</div>
          </div>
        );
      })}
      {f >= bracket && (
        <Svg>
          <path d={`M${TX + 246} ${TY(3)} L${TX + 266} ${TY(3)} L${TX + 266} ${TY(6) + 60} L${TX + 246} ${TY(6) + 60}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, bracket, 10)} />
        </Svg>
      )}
      {f >= bracketLabel && (
        <div style={{ position: 'absolute', left: TX + 282, top: (TY(3) + TY(6) + 60) / 2 - 36, fontSize: 56, fontWeight: 900, color: GRN, opacity: ease(f, bracketLabel, 8) }}>32</div>
      )}
    </>
  );
};

// ---------- the question card, choices, tiles ----------
const QTXT = (m1: number, m2: number) => (
  <>
    How many four-digit numbers have each digit {mk(m1, 'exactly 1 more or 1 less than the digit to its left')}, {mk(m2, 'like 3454')}?
  </>
);
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; t0?: number; m1?: number; m2?: number; children?: React.ReactNode }> = ({ x = 60, y = 130, w, sz, t0 = -100, m1 = INF, m2 = INF, children }) => {
  const f = useCurrentFrame();
  if (f < t0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, t0, 8) }}>
      {children ?? QTXT(m1, m2)}
    </div>
  );
};
const CHOICES = ['56', '61', '64', '69', '72'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = -100 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const TILE_W = 130, TILE_H = 150, TG = 12;
const Tiles: React.FC<{ digits: number[]; cx: number; y: number; scale?: number; times?: number[]; hot?: number; end?: number; start?: number }> = ({ digits, cx, y, scale = 1, times, hot = INF, end = INF, start = -100 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Wd = digits.length * TILE_W + (digits.length - 1) * TG;
  const h = hot < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hot) / 40))) : 0;
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, display: 'flex', gap: TG, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {digits.map((d, i) => {
        const t = times ? times[i] : -100;
        if (f < t) return <div key={i} style={{ width: TILE_W, height: TILE_H }} />;
        return (
          <div key={i} style={{ width: TILE_W, height: TILE_H, boxSizing: 'border-box', borderRadius: 22, background: NEU2, border: `6px solid ${h > 0.05 ? AMB : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${Math.min(1.05, pop(f, t))})`, boxShadow: h > 0.05 ? `0 0 ${20 * h}px ${AMB}` : 'none' }}>{d}</div>
        );
      })}
    </div>
  );
};
const TAG = (f: number, key: string, x: number, y: number, t: number, text: string, color: string) =>
  f < t ? null : (
    <div key={key} style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.08, pop(f, t))})`, opacity: ease(f, t, 6), fontSize: 52, fontWeight: 900, color, background: '#fff', borderRadius: 16, padding: '0 14px', lineHeight: 1.2, boxShadow: '0 2px 8px rgba(30,40,80,0.14)', whiteSpace: 'nowrap' }}>{text}</div>
  );

const SMALLQ: Lad = { ox: 200, oy: 830, sx: 0.5, sy: 0.5 };
const SMALLA: Lad = { ox: 170, oy: 810, sx: 0.5, sy: 0.6 };
const mid = (g: Lad, k: number, d1: number, d2: number): [number, number] => [(LX(g, k) + LX(g, k + 1)) / 2, (LY(g, d1) + LY(g, d2)) / 2];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const d = sq(scene, 0, 'three four five four');
  const big = 1 - ease(f, L2, 10);
  return (
    <>
      <Win from={0} to={L2}>
        <Ladder g={BIG} labels="all" start={0} />
        <Route g={BIG} digits={[3, 4, 5, 4]} times={d} />
        <Tiles digits={[3, 4, 5, 4]} cx={330} y={330} times={d} />
        {(() => {
          const m = [mid(BIG, 0, 3, 4), mid(BIG, 1, 4, 5), mid(BIG, 2, 5, 4)];
          const ts = ['+1', '+1', '−1'];
          return ts.map((t, i) => TAG(f, `t${i}`, m[i][0], m[i][1] + (i < 2 ? 56 : -118), d[i + 1] + 4, t, i < 2 ? GRN : VIO));
        })()}
      </Win>
      {big < 1 && (
        <>
          <Ladder g={SMALLQ} labels="ends" start={L2} />
          <Route g={SMALLQ} digits={[3, 4, 5, 4]} times={[-100, -100, -100, -100]} end={INF} />
        </>
      )}
      <Tiles digits={[3, 4, 5, 4]} cx={1250} y={500} start={L2} />
      <QCard w={1800} sz={50} t0={L2} />
      <ChoiceRow x={120} y={330} size={54} start={L2 + 14} />
      <Chip x={1250} y={690} center start={wf(scene, 1, 'how many')} color={VIO} size={56}>How many?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 3, 'fifty sixty sixty sixty seventy');
  return (
    <>
      <Ladder g={SMALLQ} labels="ends" />
      <Route g={SMALLQ} digits={[3, 4, 5, 4]} times={[-100, -100, -100, -100]} />
      <Tiles digits={[3, 4, 5, 4]} cx={1250} y={500} hot={wf(scene, 2, 'like three')} />
      <QCard w={1800} sz={50} m1={wf(scene, 1, 'exactly one')} m2={wf(scene, 2, 'like three')} />
      <ChoiceRow x={120} y={330} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tU = wf(scene, 0, 'step up'), tD = wf(scene, 0, 'step down');
  const zero = wf(scene, 1, 'first digit');
  const m = [mid(SMALLA, 0, 3, 4), mid(SMALLA, 1, 4, 5), mid(SMALLA, 2, 5, 4)];
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={316} size={48} />
      <Ladder g={SMALLA} labels="ends" glow={[[0, wf(scene, 1, 'zero')], [9, wf(scene, 1, 'nine')]]} />
      <Route g={SMALLA} digits={[3, 4, 5, 4]} times={[-100, -100, -100, -100]} />
      {TAG(f, 'u1', m[0][0] + 14, m[0][1] + 48, tU, '↑', GRN)}
      {TAG(f, 'u2', m[1][0] + 14, m[1][1] + 48, tU + 8, '↑', GRN)}
      {TAG(f, 'd1', m[2][0] + 14, m[2][1] + 48, tD, '↓', VIO)}
      <Chip x={640} y={470} start={wf(scene, 0, 'each move')} color={GRN} soft size={50}>each move: step up {'↑'} or step down {'↓'}</Chip>
      <Chip x={640} y={585} start={wf(scene, 1, 'between zero')} color={VIO} soft size={50}>every digit: 0 to 9</Chip>
      <Chip x={640} y={700} start={zero} color={VIO} soft size={50}>first digit {'≠'} 0</Chip>
      <Svg>
        {nodeEl(f, 'z', LX(SMALLA, 0), LY(SMALLA, 0), zero + 6, { text: '0', fill: '#fff', stroke: RED, color: RED, opacity: 1 - ease(f, zero + 60, 12) })}
        {f >= zero + 22 && f < zero + 72 && <g opacity={ease(f, zero + 22, 8) * (1 - ease(f, zero + 60, 12))}><line x1={LX(SMALLA, 0) - 36} y1={LY(SMALLA, 0) + 36} x2={LX(SMALLA, 0) + 36} y2={LY(SMALLA, 0) - 36} stroke={RED} strokeWidth={8} strokeLinecap="round" /></g>}
      </Svg>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={395} size={48} />
    <Tiles digits={[3, 4, 5, 4]} cx={400} y={560} scale={0.9} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const FULL = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => [d, 0])) as Record<number, number>;
const prefill = (ds: number[]) => Object.fromEntries(ds.map((d) => [d, 0])) as Record<number, number>;

const Patterns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const mv = wf(scene, 0, 'after it');
  const first = wf(scene, 0, 'first digit');
  const t2 = sq(scene, 1, 'two two two eight');
  // abstract binary tree (L2): 8 leaves
  const leafY = (i: number) => 230 + i * 80;
  const lvY = (lv: number, i: number) => {
    const n = 2 ** (3 - lv); // leaves under a node at level lv
    return (leafY(i * n) + leafY(i * n + n - 1)) / 2;
  };
  const AX = [700, 900, 1100, 1300];
  const a0 = wf(scene, 2, 'start in');
  const ring0 = wf(scene, 2, 'zero'), ring6 = wf(scene, 2, 'six');
  const s6 = sq(scene, 3, 'six three nine', 'and six');
  const lad = (
    <>
      <Ladder g={BIG} labels="all" />
    </>
  );
  return (
    <>
      <Tally fills={{ 3: wf(scene, 2, 'patterns work'), 4: wf(scene, 3, 'four five and six'), 5: wf(scene, 3, 'four five and six', 1), 6: wf(scene, 3, 'four five and six', 3) }} bracket={wf(scene, 3, 'four first')} bracketLabel={wf(scene, 3, 'thirty two')} />
      <Win from={0} to={L2}>
        {lad}
        {f >= first && <div style={{ position: 'absolute', left: LX(BIG, 0) - 48, top: LY(BIG, 9) - 52, width: 96, height: LY(BIG, 0) - LY(BIG, 9) + 104, borderRadius: 36, background: 'rgba(123,97,255,0.12)', border: `5px solid ${VIO}`, opacity: ease(f, first, 10) }} />}
        <Svg>
          {[0, 1, 2].map((k) => {
            const t = mv + k * 14;
            if (f < t) return null;
            const p = ease(f, t, 10);
            const y = 200, xa = LX(BIG, k) + 40, xb = LX(BIG, k + 1) - 40;
            return (
              <g key={k} stroke={VIO} strokeWidth={7} fill={VIO} opacity={p} strokeLinecap="round">
                <line x1={xa} y1={y} x2={xb - 14} y2={y} />
                <polygon points={`${xb},${y} ${xb - 20},${y - 14} ${xb - 20},${y + 14}`} stroke="none" />
              </g>
            );
          })}
        </Svg>
        {[0, 1, 2].map((k) => (
          <Label key={k} x={(LX(BIG, k) + LX(BIG, k + 1)) / 2 + 34} y={122} start={mv + k * 14} size={48} color={VIO} weight={900}>move {k + 1}</Label>
        ))}
        <Label x={LX(BIG, 0) - 190} y={440} start={first} size={48} color={VIO} weight={900}>first digit</Label>
      </Win>
      {/* L2: binary tree */}
      <Win from={L2} to={L3}>
        <Svg>
          {[1, 2, 3].map((lv) => Array.from({ length: 2 ** lv }, (_, i) => {
            const t = t2[lv - 1];
            const pi = Math.floor(i / 2);
            return edgeEl(f, `e${lv}${i}`, [AX[lv - 1], lvY(lv - 1, pi)], [AX[lv], lvY(lv, i)], t, GRN, 6);
          }))}
          {nodeEl(f, 'root', AX[0], lvY(0, 0), t2[0] - 4, { r: 20, fill: VIO })}
          {[1, 2, 3].map((lv) => Array.from({ length: 2 ** lv }, (_, i) => nodeEl(f, `n${lv}${i}`, AX[lv], lvY(lv, i), t2[lv - 1] + 6, { r: 20, fill: GRN })))}
        </Svg>
        <EqSplit x={90} y={470} size={56} parts={[[T`2`, t2[0]], [T`\times 2`, t2[1]], [T`\times 2`, t2[2]], [T`= 8`, t2[3]]]} lastColor={GRN} />
        <Label x={AX[0] - 60} y={leafY(0) - 70} center={false} size={48} color={MUT} start={t2[0]}>up or down</Label>
      </Win>
      {/* L3: tree from 3 */}
      <Win from={L3} to={L4}>
        {lad}
        <Tree root={3} times={[a0, a0 + 18, a0 + 32, a0 + 46]} rings={[[3, 0, ring0], [3, 6, ring6]]} />
      </Win>
      {/* L4: the highest path from 6 */}
      <Win from={L4} to={INF}>
        {lad}
        <Route g={BIG} digits={[6, 7, 8, 9]} times={[s6[0], s6[0] + (s6[2] - s6[0]) / 3, s6[0] + (2 * (s6[2] - s6[0])) / 3, s6[2]]} />
        <EqSplit x={800} y={118} size={56} parts={[[T`6 + 3 =`, s6[1]], [T`9`, s6[2]]]} lastColor={GRN} />
      </Win>
      <EqSplit x={1440} y={745} size={56} parts={[[T`4`, wf(scene, 3, 'four first')], [T`\times 8`, wf(scene, 3, 'times eight')], [T`= 32`, wf(scene, 3, 'thirty two')]]} lastColor={GRN} />
    </>
  );
};

const Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const a = wf(scene, 0, 'start at one');
  const b = wf(scene, 0, 'down twice');
  const c = wf(scene, 0, 'minus one');
  const d = wf(scene, 0, 'not a digit');
  const a2 = wf(scene, 2, 'start at two');
  const c2 = wf(scene, 2, 'only down');
  const d2 = wf(scene, 2, 'minus one');
  return (
    <>
      <Tally fills={{ ...prefill([3, 4, 5, 6]), 1: wf(scene, 1, 'one gives six', 2), 2: wf(scene, 2, 'two gives seven', 2) }} />
      <Ladder g={BIG} labels="all" bandsAt={wf(scene, 0, 'the edges')} />
      <Tree root={1} times={[a, b - 4, c - 8, d]} from={0} to={L3} />
      {f < L3 && TAG(f, 'x1', LX(BIG, 2) + 120, 780, wf(scene, 1, 'kills two'), '2 ✕', RED)}
      <Tree root={2} times={[a2, (a2 + c2) / 2, c2, d2]} from={L3} />
    </>
  );
};

const High: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const up3 = sq(scene, 0, 'up up up');
  const up2 = sq(scene, 1, 'up up');
  const t9 = [wf(scene, 2, 'nine is'), wf(scene, 2, 'hits ten', 1), wf(scene, 3, 'down to eight', 2), wf(scene, 3, 'hits ten', 1)];
  return (
    <>
      <Tally fills={{ ...prefill([1, 2, 3, 4, 5, 6]), 7: wf(scene, 0, 'seven gives seven', 2), 8: wf(scene, 1, 'eight gives six', 2), 9: wf(scene, 3, 'just three', 1) }} />
      <Ladder g={BIG} labels="all" bandsAt={-100} />
      <Tree root={7} times={[wf(scene, 0, 'seven fails'), up3[0] - 6, up3[1], wf(scene, 0, 'hits ten', 1)]} from={0} to={L2} />
      <Tree root={8} times={[wf(scene, 1, 'eight fails'), up2[0] - 6, up2[1], wf(scene, 1, 'then anything')]} from={L2} to={L3} />
      <Tree root={9} times={t9} from={L3} />
      {f >= L2 && f < L3 && TAG(f, 'x8', 330, 110, wf(scene, 1, 'then anything'), '2 ✕', RED)}
      {TAG(f, 'f4', 330, 110, wf(scene, 2, 'four patterns'), '4 ✕', RED)}
      <EqSplit x={230} y={200} size={56} parts={[[T`2 \times 2 = 4`, wf(scene, 2, 'four patterns')]]} />
      {TAG(f, 'f5', 330, 290, wf(scene, 3, 'five patterns'), '5 break', RED)}
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 2);
  const L3 = at(scene, 2);
  const e = sq(scene, 0, 'six seven seven six three', 'plus');
  // chips 1,2,7,8,9 = 6,7,7,6,3 in the order spoken
  const g2: Record<number, number> = { 1: e[0], 2: e[1], 7: e[2], 8: e[3], 9: e[4] };
  return (
    <>
      <Tally fills={FULL} glow={g2} bracket={wf(scene, 0, 'thirty two')} bracketLabel={wf(scene, 0, 'thirty two')} />
      <EqSplit x={100} y={190} size={60} parts={[[T`32`, wf(scene, 0, 'thirty two')], [T`+ 6`, e[0]], [T`+ 7`, e[1]], [T`+ 7`, e[2]], [T`+ 6`, e[3]], [T`+ 3`, e[4]]]} />
      <EqSplit x={100} y={330} size={84} parts={[[T`32 +`, wf(scene, 1, 'thirty two')], [T`29`, wf(scene, 1, 'twenty nine')], [T`= 61`, L3 + 4]]} lastColor={OK} />
      <ChoiceRow x={100} y={520} size={60} greenAt={end} />
      <Confetti x={1000} y={700} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the step table ----------
const lastWords = (s: Scene, i: number, n: number) => WS(s, i).slice(-n).map(([, fr]) => s.lines[i].from + fr);
const TBX = (c: number) => 210 + 150 * c;
const TBY = (r: number) => 250 + 128 * r;
const CW = 138, CH = 80;
const Cell: React.FC<{ x: number; y: number; v: string | number; t: number; color?: string; fill?: string; w?: number; muted?: boolean }> = ({ x, y, v, t, color = GRN, fill = '#fff', w = CW, muted = false }) => {
  const f = useCurrentFrame();
  if (f < t) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: CH, boxSizing: 'border-box', borderRadius: 18, background: fill, border: `4px solid ${muted ? '#cfd4e2' : color}`, color: muted ? MUT : C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t, 6), transform: `scale(${Math.min(1.08, pop(f, t))})` }}>{v}</div>
  );
};
const RLAB: React.FC<{ x: number; y: number; t: number; text: string }> = ({ x, y, t, text }) => (
  <Label x={x} y={y + 8} center={false} start={t} size={48} color={MUT} weight={800}>{text}</Label>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const h0 = wf(scene, 0, 'a table');
  const r1 = wf(scene, 1, 'each get a one');
  const r2a = wf(scene, 3, 'zero');
  const r2 = [r2a, wf(scene, 3, 'one and nine'), wf(scene, 3, 'one and nine', 2)];
  const ta = wf(scene, 3, 'two through eight'), tb = wf(scene, 3, 'two through eight', 2);
  const r3 = lastWords(scene, 4, 10), r4 = lastWords(scene, 5, 10);
  const R2 = [1, 1, 2, 2, 2, 2, 2, 2, 2, 1];
  const R3 = [1, 3, 3, 4, 4, 4, 4, 4, 3, 2];
  const R4 = [3, 4, 7, 7, 8, 8, 8, 7, 6, 3];
  const t2 = (c: number) => (c === 0 ? r2[0] : c === 1 ? r2[1] : c === 9 ? r2[2] : ta + ((tb - ta) * (c - 2)) / 6);
  const cx = (c: number) => TBX(c) + CW / 2;
  const ex = wf(scene, 2, 'neighbor');
  const q = wf(scene, 2, 'add');
  return (
    <>
      <div style={{ position: 'absolute', left: TBX(0) - 6, top: 140, width: CW + 12, height: TBY(3) + CH + 14 - 140, borderRadius: 22, background: 'rgba(245,159,10,0.10)', opacity: ease(f, h0, 10) }} />
      <div style={{ position: 'absolute', left: TBX(9) - 6, top: 140, width: CW + 12, height: TBY(3) + CH + 14 - 140, borderRadius: 22, background: 'rgba(245,159,10,0.10)', opacity: ease(f, h0, 10) }} />
      {Array.from({ length: 10 }, (_, c) => <Cell key={`h${c}`} x={TBX(c)} y={146} v={c} t={h0 + c * 3} color={VIO} fill={VT} />)}
      <RLAB x={50} y={TBY(0)} t={r1} text="row 1" />
      {Array.from({ length: 10 }, (_, c) => (c === 0
        ? <Cell key={`a${c}`} x={TBX(c)} y={TBY(0)} v={0} t={wf(scene, 1, 'zero gets')} muted />
        : <Cell key={`a${c}`} x={TBX(c)} y={TBY(0)} v={1} t={r1 + (c - 1) * 3} />))}
      {/* L3: the example */}
      <Win from={ex - 4} to={L4 + 24}>
        <Svg>
          {[3, 5].map((c, i) => {
            const p = ease(f, ex + i * 10, 12);
            const x1 = cx(c), y1 = TBY(0) + CH + 4, x2 = cx(4) + (c === 3 ? -44 : 44), y2 = TBY(1) - 6;
            return (
              <g key={c} opacity={p} stroke={VIO} strokeWidth={6} fill={VIO} strokeLinecap="round">
                <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} />
                <polygon points={`${x2},${y2 + 2} ${x2 - 13},${y2 - 20} ${x2 + 13},${y2 - 20}`} stroke="none" opacity={p > 0.95 ? 1 : 0} />
              </g>
            );
          })}
        </Svg>
        <Label x={cx(4)} y={TBY(0) + CH + 2} size={48} color={VIO} weight={900} start={q}>+</Label>
      </Win>
      <RLAB x={50} y={TBY(1)} t={r2a} text="row 2" />
      {f >= q && f < r2[0] && <Cell x={TBX(4)} y={TBY(1)} v="?" t={q} color={VIO} fill={VT} />}
      {R2.map((v, c) => <Cell key={`b${c}`} x={TBX(c)} y={TBY(1)} v={v} t={t2(c)} />)}
      <RLAB x={50} y={TBY(2)} t={r3[0] - 10} text="row 3" />
      {R3.map((v, c) => <Cell key={`c${c}`} x={TBX(c)} y={TBY(2)} v={v} t={r3[c]} />)}
      <RLAB x={50} y={TBY(3)} t={r4[0] - 10} text="row 4" />
      {R4.map((v, c) => <Cell key={`d${c}`} x={TBX(c)} y={TBY(3)} v={v} t={r4[c]} color={VIO} />)}
      {/* L7: row 4 total */}
      <Win from={L7} to={L8}>
        <div style={{ position: 'absolute', left: TBX(0) - 6, top: TBY(3) - 8, width: TBX(9) + CW - TBX(0) + 12, height: CH + 16, borderRadius: 22, border: `6px solid ${AMB}`, opacity: ease(f, L7, 10) }} />
      </Win>
      <Label x={TBX(0)} y={TBY(3) + 108} center={false} size={48} color={C.ink} weight={800} start={wf(scene, 6, 'row four')} end={L8}>row 4 = numbers ending in this digit</Label>
      <EqSplit x={1330} y={TBY(3) + 100} size={62} end={L8} parts={[[T`\text{sum} = 61`, wf(scene, 6, 'sixty one')]]} lastColor={GRN} />
      {/* L8 */}
      <Chip x={960} y={760} center start={wf(scene, 7, 'when would')} color={GRN} size={50}>longer numbers: one more row of adding</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; from: number; to?: number; value: string; label: string; children?: React.ReactNode }> = ({ x, y, from, to = INF, value, label, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const o = ease(f, from, 8) * (1 - 0.55 * ease(f, to, 10));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 24, top: y + 18, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 56, fontWeight: 900 }}>{value}</div>
      <div style={{ position: 'absolute', left: x + 170, top: y + 28, fontSize: 48, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{label}</div>
      {children}
    </div>
  );
};
const mini = (x: number, y: number, dBase: number, yBase: number): Lad => ({ ox: x + 520, oy: y + yBase + 75 * dBase, sx: 0.5, sy: 75 / 64 });
const Band: React.FC<{ g: Lad; d1: number; d2: number; dashed?: boolean; start?: number }> = ({ g, d1, d2, dashed = false, start = -100 }) => {
  const f = useCurrentFrame();
  const top = LY(g, Math.max(d1, d2)) - 37, bot = LY(g, Math.min(d1, d2)) + 37;
  return (
    <div style={{ position: 'absolute', left: LX(g, 0) - 50, top, width: LX(g, 3) - LX(g, 0) + 100, height: bot - top, boxSizing: 'border-box', borderRadius: 14, background: dashed ? 'transparent' : 'rgba(239,67,67,0.10)', border: `4px dashed ${dashed ? MUT : RED}`, opacity: ease(f, start, 10) }} />
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const X1 = 60, X2 = 980, Y1 = 130, Y2 = 490;
  const g1 = mini(X1, Y1, 9, 280);
  const g2 = mini(X2, Y1, 9, 270);
  const g3 = mini(X1, Y2, -1, 280);
  const g4 = mini(X2, Y2, 0, 250);
  const n9 = wf(scene, 0, 'nine first'), n8 = wf(scene, 0, 'times eight');
  const p1 = sq(scene, 1, 'nine ten eleven ten');
  const above = wf(scene, 2, 'above nine');
  const p3 = sq(scene, 4, 'one zero minus one zero');
  const p4 = sq(scene, 5, 'one zero one zero', 'later');
  return (
    <>
      {/* 72 */}
      <TrapCard x={X1} y={Y1} from={0} to={L3} value="72" label="the tempting one">
        <EqSplit x={X1 + 30} y={Y1 + 132} size={56} parts={[[T`9`, n9], [T`\times 8`, n8], [T`= 72`, n8 + 10]]} />
        <Strike x={X1 + 24} y={Y1 + 168} w={330} start={wf(scene, 1, 'but that')} />
        <Band g={g1} d1={10} d2={11} start={p1[1] - 6} />
        <Route g={g1} digits={[9, 10, 11, 10]} times={[p1[0], p1[1], p1[2], p1[3]]} />
      </TrapCard>
      {/* 69 */}
      <TrapCard x={X2} y={Y1} from={L3} to={L4} value="69" label="only the bottom edge checked">
        <EqSplit x={X2 + 30} y={Y1 + 132} size={56} parts={[[T`= 69`, wf(scene, 2, 'sixty nine')]]} />
        <Strike x={X2 + 24} y={Y1 + 168} w={170} start={above + 14} />
        <Band g={g2} d1={10} d2={11} dashed start={above} />
        <Label x={LX(g2, 1) + 40} y={Y1 + 116} size={48} color={MUT} start={above + 4}>no top limit</Label>
        <Route g={g2} digits={[9]} times={[above + 2]} />
      </TrapCard>
      {/* 64 */}
      <TrapCard x={X1} y={Y2} from={L4} to={L6} value="64" label="only the last digit checked">
        <EqSplit x={X1 + 30} y={Y2 + 132} size={56} parts={[[T`= 64`, wf(scene, 3, 'sixty four')]]} />
        <Strike x={X1 + 24} y={Y2 + 168} w={170} start={wf(scene, 4, 'still breaks')} />
        <Band g={g3} d1={-1} d2={-1} start={p3[3] - 6} />
        <Route g={g3} digits={[1, 0, -1, 0]} times={[p3[0], p3[1], p3[3], p3[4]]} />
        {TAG(f, 'bang', X1 + 430, Y2 + 246, p3[3] + 6, '!', RED)}
      </TrapCard>
      {/* 56 */}
      <TrapCard x={X2} y={Y2} from={L6} value="56" label="zero kept out">
        <EqSplit x={X2 + 30} y={Y2 + 132} size={56} parts={[[T`= 56`, wf(scene, 5, 'fifty six')]]} />
        <Strike x={X2 + 24} y={Y2 + 168} w={170} start={wf(scene, 5, 'zero is fine')} />
        <Route g={g4} digits={[1, 0, 1, 0]} times={[p4[0], p4[1], p4[2], p4[3]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const KX = 300;
const KY = (d: number) => 800 - 100 * (d - 1);
const CX4 = (k: number) => 700 + 220 * k;
const Keypad: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        {[0, 1, 2, 3].map((k) => <line key={k} x1={CX4(k)} x2={CX4(k)} y1={KY(5) - 30} y2={KY(1) + 30} stroke="#d5d9e6" strokeWidth={4} strokeDasharray="8 12" />)}
        {[1, 2, 3, 4, 5].map((d) => <line key={d} x1={KX + 150} x2={CX4(3) + 50} y1={KY(d)} y2={KY(d)} stroke="#e6e9f2" strokeWidth={3} />)}
      </Svg>
      {[5, 4, 3, 2, 1].map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: KX, top: KY(d) - 38, width: 150, height: 76, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${GRN}`, boxShadow: '0 5px 0 rgba(12,194,129,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, ...fadeUp(f, start + i * 3, 10) }}>{d}</div>
      ))}
      {['1st', '2nd', '3rd', '4th'].map((t, k) => <Label key={k} x={CX4(k)} y={KY(5) - 98} size={48} color={MUT} weight={800} start={start + 6}>{t}</Label>)}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Keypad />
    <Chip x={1150} y={140} start={wf(scene, 0, 'one to five')} color={GRN} size={52}>only 1 to 5</Chip>
    <Chip x={1530} y={140} start={wf(scene, 1, 'one more')} color={VIO} soft size={52}>{'±'}1 each step</Chip>
    <Chip x={1710} y={720} center start={wf(scene, 1, 'how many')} color={VIO} size={56}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48}>
      Only the digits 1 to 5 are allowed. Each digit is exactly 1 more or 1 less than the digit to its left. How many four-digit numbers are there?
    </QCard>
    <Keypad start={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VX = (c: number) => 560 + 190 * c;
const VY = (r: number) => 250 + 120 * r;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3);
  const rr = sq(scene, 1, 'one two two two one two three four three two');
  const r4 = sq(scene, 2, 'three six six six three', 'row four');
  const ad = wf(scene, 2, 'add them');
  const R1 = [1, 1, 1, 1, 1], R2 = [1, 2, 2, 2, 1], R3 = [2, 3, 4, 3, 2], R4 = [3, 6, 6, 6, 3];
  const hs = at(scene, 0, 0.1);
  const t1 = wf(scene, 0, 'a one');
  return (
    <>
      {Array.from({ length: 5 }, (_, c) => <Cell key={`h${c}`} x={VX(c)} y={146} v={c + 1} t={hs + c * 3} color={VIO} fill={VT} w={150} />)}
      <RLAB x={310} y={VY(0)} t={hs + 10} text="row 1" />
      {R1.map((v, c) => <Cell key={`a${c}`} x={VX(c)} y={VY(0)} v={v} t={t1 + c * 8} w={150} />)}
      <RLAB x={310} y={VY(1)} t={rr[0] - 10} text="row 2" />
      {R2.map((v, c) => <Cell key={`b${c}`} x={VX(c)} y={VY(1)} v={v} t={rr[c]} w={150} />)}
      <RLAB x={310} y={VY(2)} t={rr[5] - 10} text="row 3" />
      {R3.map((v, c) => <Cell key={`c${c}`} x={VX(c)} y={VY(2)} v={v} t={rr[5 + c]} w={150} />)}
      <RLAB x={310} y={VY(3)} t={r4[0] - 10} text="row 4" />
      {R4.map((v, c) => <Cell key={`d${c}`} x={VX(c)} y={VY(3)} v={v} t={r4[c]} w={150} color={VIO} />)}
      {[0, 1, 2, 3].map((c) => <Label key={c} x={VX(c) + 150 + 20} y={VY(3) + 6} size={52} color={AMB} weight={900} start={ad + c * 6}>+</Label>)}
      {f >= ad && <div style={{ position: 'absolute', left: VX(0) - 8, top: VY(3) - 8, width: VX(4) + 150 - VX(0) + 16, height: CH + 16, borderRadius: 22, border: `6px solid ${AMB}`, opacity: ease(f, ad, 10) }} />}
      <Confetti x={1700} y={460} start={end} seed={11} />
      <Badge x={1700} y={460} value="24" start={L4 + 4} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g: Lad = { ox: 140, oy: 750, sx: 1, sy: 1 };
  return (
    <>
      <Label x={960} y={200} start={wf(scene, 0, 'big idea')} end={L2} size={68} weight={900}>Split by the first digit</Label>
      <Label x={960} y={320} start={wf(scene, 0, 'then count')} end={L2} size={58} weight={800} color={GRN}>count the step patterns that</Label>
      <Label x={960} y={400} start={wf(scene, 0, 'then count')} end={L2} size={58} weight={800} color={GRN}>stay inside the allowed digits</Label>
      <Chip x={960} y={580} center start={wf(scene, 0, 'stay inside')} end={L2} color={VIO} soft size={56}>inside the digits</Chip>
      <Win from={L2} to={L3 + 400}>
        <Ladder g={g} labels="all" glow={[[0, wf(scene, 1, 'zero')], [9, wf(scene, 1, 'nine')]]} />
      </Win>
      <Label x={1380} y={250} start={wf(scene, 1, 'fewer patterns')} end={L3 + 400} size={56} weight={900} w={900}>Near 0 and 9: check every step,</Label>
      <Label x={1380} y={340} start={wf(scene, 1, 'not just')} end={L3 + 400} size={56} weight={900} color={RED} w={900}>not just the last one</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Until the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-patterns': Patterns,
  'sol1-low': Low,
  'sol1-high': High,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the digit ladder with the zigzag 3-4-5-4 and a dashed
// branch off the top. No answer, no choices, no count.
export const Thumb: React.FC = () => {
  const gx = (k: number) => 120 + 150 * k, gy = (d: number) => 560 - 48 * d;
  const zig = [3, 4, 5, 4];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Up or Down', <span key="u" style={{ color: RED }}>Only?</span>]}>
      <svg width={620} height={600} viewBox="0 0 620 600">
        {Array.from({ length: 10 }, (_, d) => <line key={d} x1={40} x2={600} y1={gy(d)} y2={gy(d)} stroke="#dde1ec" strokeWidth={3} />)}
        <text x={14} y={gy(0)} fontSize={52} fontWeight={900} fill={MUT} dominantBaseline="central">0</text>
        <text x={14} y={gy(9)} fontSize={52} fontWeight={900} fill={MUT} dominantBaseline="central">9</text>
        {zig.slice(1).map((d, i) => <line key={i} x1={gx(i)} y1={gy(zig[i])} x2={gx(i + 1)} y2={gy(d)} stroke={GRN} strokeWidth={12} strokeLinecap="round" />)}
        <line x1={gx(2)} y1={gy(5) - 36} x2={gx(2)} y2={gy(9) + 40} stroke={RED} strokeWidth={9} strokeDasharray="14 12" strokeLinecap="round" />
        <circle cx={gx(2)} cy={gy(9)} r={38} fill="#fff" stroke={RED} strokeWidth={7} strokeDasharray="10 8" />
        <text x={gx(2)} y={gy(9) + 2} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={RED}>?</text>
        {zig.map((d, i) => (
          <g key={i}>
            <circle cx={gx(i)} cy={gy(d)} r={34} fill={GRN} />
            <text x={gx(i)} y={gy(d) + 2} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill="#fff">{d}</text>
          </g>
        ))}
        {['↑', '↑', '↓'].map((a, i) => (
          <text key={i} x={(gx(i) + gx(i + 1)) / 2 + (i < 2 ? 30 : 30)} y={(gy(zig[i]) + gy(zig[i + 1])) / 2 + (i < 2 ? 42 : -36)} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={i < 2 ? GRN : VIO}>{a}</text>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
