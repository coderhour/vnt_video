import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-octagon-pair-labels';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const RING = '#cfd4e2';

type Words = Record<string, [string, number][]>;
// words.json tokens, with hyphenated words (ninety-six) split into their parts at the same frame
const WS = (s: Scene, i: number): [string, number][] => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return ws.flatMap(([w, t]) => w.split('-').filter(Boolean).map((p) => [p, t] as [string, number]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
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
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size * 0.6, top: y - size * 0.6, width: size * 1.2, height: size * 1.2, borderRadius: '50%', background: '#fff', color: RED, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>✗</div>
  );
};

// ---------- the polygon of numbered corners ----------
const vp = (n: number, k: number, cx: number, cy: number, r: number): [number, number] => {
  const a = ((-90 - 180 / n + (360 / n) * k) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
type DS = { t: string; fill?: string; ring?: string; ink?: string; sc?: number; sz?: number };
const BLANK: DS = { t: '?', fill: '#fff', ring: '#aab2c5', ink: '#8a91a0' };
const GDISC: DS = { t: '', fill: GRN, ring: GRN, ink: '#fff' };
const VDISC: DS = { t: '', fill: VIO, ring: VIO, ink: '#fff' };

const Poly: React.FC<{
  n?: number; cx: number; cy: number; r: number; dr?: number; state: (i: number, f: number) => DS;
  labels?: number; labelEnd?: number; pulse?: number; edge?: (i: number, f: number) => { c: string; w: number } | null; edgeOp?: number;
  pos?: (i: number, f: number, base: [number, number]) => [number, number]; start?: number; end?: number; lsz?: number;
}> = ({ n = 8, cx, cy, r, dr = 44, state, labels = INF, labelEnd = INF, pulse = INF, edge, edgeOp = 1, pos, start = 0, end = INF, lsz = 48 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = (k: number): [number, number] => {
    const b = vp(n, k, cx, cy, r);
    return pos ? pos(k, f, b) : b;
  };
  const pts = Array.from({ length: n }, (_, k) => P(k));
  const lp = 1 + 0.25 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  const lo = ease(f, labels, 10) * (1 - ease(f, labelEnd, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {pts.map((p, k) => {
          const q = pts[(k + 1) % n];
          const e = edge?.(k, f);
          return <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={e ? e.c : MET} strokeWidth={e ? e.w : 6} strokeLinecap="round" opacity={edgeOp} />;
        })}
      </svg>
      {pts.map((p, k) => {
        const d = state(k, f);
        const b = vp(n, k, cx, cy, r);
        const ux = (b[0] - cx) / r, uy = (b[1] - cy) / r;
        const sc = d.sc ?? 1;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: p[0] - dr, top: p[1] - dr, width: 2 * dr, height: 2 * dr, boxSizing: 'border-box', borderRadius: '50%', background: d.fill ?? '#fff', border: `5px solid ${d.ring ?? RING}`, color: d.ink ?? C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d.sz ?? 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${sc})`, boxShadow: '0 3px 10px rgba(30,40,80,0.16)' }}>{d.t}</div>
            <div style={{ position: 'absolute', left: p[0] + ux * (dr + 36) - 50, top: p[1] + uy * (dr + 36) - lsz * 0.6, width: 100, textAlign: 'center', fontSize: lsz, fontWeight: 800, color: '#6b7385', opacity: lo, transform: `scale(${lp})` }}>A{k + 1}</div>
          </div>
        );
      })}
    </div>
  );
};
const blank = () => BLANK;

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 135, w, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Each of the 8 vertices of a regular octagon A1 A2 … A8 {mk(g(3), '(with fixed labeled vertices)')} is {mk(g(0), 'assigned a number from {1, 2, 3, 4}')} so that whenever two vertices share an edge of the octagon, their assigned numbers are {mk(g(1), 'different')} and {mk(g(2), 'do not add up to 5')}. In how many such assignments does {mk(g(4), 'each of the four numbers 1, 2, 3, 4 appear at least once')}?
    </div>
  );
};
const CH = ['196', '392', '448', '450', '512'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const NumTile: React.FC<{ x: number; y: number; t: string; start?: number; w?: number; h?: number; sz?: number }> = ({ x, y, t, start = 0, w = 120, h = 140, sz = 88 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: NEU, border: `6px solid ${RING}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz, fontWeight: 900, ...fadeUp(f, start, 8) }}>{t}</div>
  );
};

/** A row of round number chips (small), optionally red-outlined (a bad filling). */
const DR = 32;
const DigRow: React.FC<{ x: number; y: number; digits: (number | string)[]; starts: number[]; color: string; end?: number; red?: boolean }> = ({ x, y, digits, starts, color, end = INF, red = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {digits.map((d, i) => {
        if (f < starts[i]) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (2 * DR + 10), top: y, width: 2 * DR, height: 2 * DR, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, starts[i]))})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)),
            background: red ? '#fff' : color, border: red ? `5px solid ${RED}` : 'none', color: red ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

// ---------- the friend map ----------
type MapT = { discs?: number; loop1?: number; d14?: number; l12?: number; l13?: number; loop4?: number; l42?: number; l43?: number; loop2?: number; loop3?: number; d23?: number; team?: number; glow?: number; red?: boolean };
const FMap: React.FC<{ cx: number; cy: number; side: number; dr: number; t: MapT; labels?: boolean; sz?: number }> = ({ cx, cy, side, dr, t, labels = false, sz = 72 }) => {
  const f = useCurrentFrame();
  const h = side / 2;
  const P: Record<number, [number, number]> = { 1: [cx - h, cy - h], 4: [cx - h, cy + h], 2: [cx + h, cy - h], 3: [cx + h, cy + h] };
  const DIR: Record<number, [number, number]> = { 1: [-1, -1], 4: [-1, 1], 2: [1, -1], 3: [1, 1] };
  const { discs = 0, loop1 = INF, d14 = INF, l12 = INF, l13 = INF, loop4 = INF, l42 = INF, l43 = INF, loop2 = INF, loop3 = INF, d23 = INF, team = INF, glow = INF } = t;
  const showRed = t.red !== false;
  const team14 = f >= team;
  const L = (a: number, b: number, s: number) => {
    if (f < s) return null;
    const p = ease(f, s, 14);
    const g = glow < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 40))) : 0;
    return <line x1={P[a][0]} y1={P[a][1]} x2={P[a][0] + (P[b][0] - P[a][0]) * p} y2={P[a][1] + (P[b][1] - P[a][1]) * p} stroke={OK} strokeWidth={8 + 10 * g} strokeLinecap="round" />;
  };
  const xs: [number, number, number][] = [];
  const D = (a: number, b: number, s: number) => {
    if (f < s || !showRed) return null;
    const mx = (P[a][0] + P[b][0]) / 2, my = (P[a][1] + P[b][1]) / 2;
    xs.push([mx, my, s]);
    return (
      <g>
        <line x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={RED} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" opacity={ease(f, s, 10) * (1 - ease(f, team, 10))} />
      </g>
    );
  };
  const S = (k: number, s: number) => {
    if (f < s || !showRed) return null;
    const [dx, dy] = DIR[k];
    const c: [number, number] = [P[k][0] + dx * dr * 0.78, P[k][1] + dy * dr * 0.78];
    const q = ease(f, s, 12);
    xs.push([P[k][0] + dx * dr * 1.9, P[k][1] + dy * dr * 1.9, s]);
    return (
      <g opacity={(1 - ease(f, team, 10)) * q}>
        <circle cx={c[0]} cy={c[1]} r={dr * 0.62} fill="none" stroke={RED} strokeWidth={7} />
      </g>
    );
  };
  const hull = (col: string, nums: [number, number], txt: string, side2: 'l' | 'r') => {
    if (!team14) return null;
    const q = ease(f, team, 14);
    const x0 = P[nums[0]][0] - dr - 26, w = 2 * dr + 52, y0 = P[nums[0]][1] - dr - 26, hh = side + 2 * dr + 52;
    const lx = side2 === 'l' ? x0 - 24 - 170 : x0 + w + 24 + 170;
    return (
      <>
        <div style={{ position: 'absolute', left: x0, top: y0, width: w, height: hh, boxSizing: 'border-box', borderRadius: 60, border: `6px solid ${col}`, background: col === GRN ? 'rgba(12,194,129,0.12)' : 'rgba(123,97,255,0.12)', opacity: q }} />
        {labels && <Label x={lx} y={cy - 30} start={team + 6} size={52} color={col}>{txt}</Label>}
      </>
    );
  };
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {hull(GRN, [1, 4], 'Team 1 & 4', 'l')}
      {hull(VIO, [2, 3], 'Team 2 & 3', 'r')}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {D(1, 4, d14)}{D(2, 3, d23)}
        {L(1, 2, l12)}{L(1, 3, l13)}{L(4, 2, l42)}{L(4, 3, l43)}
        {S(1, loop1)}{S(4, loop4)}{S(2, loop2)}{S(3, loop3)}
      </svg>
      {xs.map(([x, y, s], i) => <div key={i} style={{ opacity: 1 - ease(f, team, 10) }}><XMark x={x} y={y} start={s} size={52} /></div>)}
      {[1, 4, 2, 3].map((k, i) => {
        if (f < discs) return null;
        const col = team14 ? (k === 1 || k === 4 ? GRN : VIO) : null;
        return (
          <div key={k} style={{ position: 'absolute', left: P[k][0] - dr, top: P[k][1] - dr, width: 2 * dr, height: 2 * dr, boxSizing: 'border-box', borderRadius: '50%', background: col ?? NEU, border: `6px solid ${col ?? RING}`, color: col ? '#fff' : C.ink, fontSize: sz, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, discs + i * 3)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.16)' }}>{k}</div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const five = wf(scene, 0, 'five hundred');
  const rule = wf(scene, 0, 'which rule');
  return (
    <>
      <Poly cx={700} cy={470} r={280} state={blank} />
      {[1, 2, 3, 4].map((n, i) => <NumTile key={n} x={1250 + i * 134} y={540} t={String(n)} />)}
      <div style={{ position: 'absolute', left: 1230, top: 270, display: 'flex', alignItems: 'center', gap: 20, background: '#fff', border: `6px solid ${RED}`, borderRadius: 999, padding: '8px 40px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, 0, 10) }}>
        Kofi:
        <span style={{ opacity: ease(f, five, 8), transform: `scale(${0.8 + 0.2 * ease(f, five, 10)})`, color: RED }}>512</span>
      </div>
      <div style={{ position: 'absolute', left: 1700, top: 232, width: 90, height: 90, borderRadius: '50%', background: RED, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, rule) * (f >= rule ? 1 : 0)}) rotate(12deg)` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 5, 'one hundred'), wf(scene, 5, 'three hundred'), wf(scene, 5, 'four hundred forty'), wf(scene, 5, 'four hundred fifty'), wf(scene, 5, 'five hundred twelve')];
  const diff = wf(scene, 2, 'different');
  const lab = wf(scene, 3, 'labeled');
  const flash = wf(scene, 2, 'add up');
  return (
    <>
      <div style={{ opacity: 1 - k }}>{[1, 2, 3, 4].map((n, i) => <NumTile key={n} x={1250 + i * 134} y={540} t={String(n)} />)}</div>
      <Poly cx={700 - 245 * k} cy={470 + 10 * k} r={280 - 45 * k} state={blank} labels={lab} pulse={lab + 8}
        edge={(i, ff) => (i === 0 && ff >= diff && ff < flash + 50 ? { c: AMB, w: 8 + 8 * Math.sin(Math.PI * Math.min(1, (ff - diff) / 60)) } : null)} />
      <QCard x={820} y={125} w={1060} m={[wf(scene, 1, 'a number'), diff, flash, lab, wf(scene, 4, 'at least', 0, -20)]} />
      <ChoiceRow x={820} y={745} start={12} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const ex: [string, string, number][] = [['3', '3', wf(scene, 0, 'match')], ['1', '4', wf(scene, 0, 'one and four')], ['2', '3', wf(scene, 0, 'two and three')]];
  const nums = sq(scene, 1, 'one two three four', 'must see');
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={500} />
      {ex.map(([p, q, s], i) => {
        const x = 100 + i * 600;
        return (
          <ExEdge key={i} x={x} y={650} a={p} b={q} start={s} />
        );
      })}
      <Label x={100} y={745} center={false} start={wf(scene, 1, 'must see')} size={50}>all four must appear:</Label>
      {[1, 2, 3, 4].map((n, i) => (
        <CheckChip key={n} x={640 + i * 210} y={750} n={n} start={nums[i]} />
      ))}
    </>
  );
};
const ExEdge: React.FC<{ x: number; y: number; a: string; b: string; start: number }> = ({ x, y, a, b, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const d = (t: string, left: number) => (
    <div style={{ position: 'absolute', left, top: -38, width: 76, height: 76, borderRadius: '50%', boxSizing: 'border-box', background: NEU, border: `5px solid ${RING}`, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})` }}>
      <div style={{ position: 'absolute', left: 60, top: -3, width: 130, height: 6, background: MET, borderRadius: 3 }} />
      {d(a, 0)}
      {d(b, 190)}
      <div style={{ position: 'absolute', left: 290, top: -40, fontSize: 72, fontWeight: 900, color: RED }}>✗</div>
    </div>
  );
};
const CheckChip: React.FC<{ x: number; y: number; n: number; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) }}>
      <div style={{ width: 70, height: 70, borderRadius: '50%', background: NEU, border: `5px solid ${RING}`, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
      <div style={{ width: 46, height: 46, borderRadius: 10, border: `5px solid ${MET}`, background: '#fff' }} />
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1000} />
    <ChoiceRow x={60} y={745} />
    <Poly cx={1240} cy={440} r={140} dr={30} lsz={48} state={(): DS => ({ ...BLANK, sz: 48 })} />
    <Countdown scene={scene} seconds={5} x={1670} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the friend map ----------
const Map1: SceneComponent = ({ scene }) => {
  const l2 = sq(scene, 1, 'two three', 'neighbors are');
  const l3 = sq(scene, 2, 'two three', 'only be');
  const l4 = sq(scene, 3, 'two three', 'and');
  const l5 = sq(scene, 4, 'one four two three', 'teams');
  return (
    <FMap cx={960} cy={440} side={360} dr={60} labels t={{
      discs: wf(scene, 0, 'friend map'),
      loop1: wf(scene, 1, 'next to one', 2), d14: wf(scene, 1, 'next to four', 2), l12: l2[0], l13: l2[1],
      loop4: wf(scene, 2, 'same'), l42: l3[0], l43: l3[1],
      loop2: wf(scene, 3, 'two and three'), loop3: wf(scene, 3, 'two and three', 2), d23: wf(scene, 3, 'only'),
      team: l5[0],
    }} />
  );
};

// ---------- solution 1: teams take turns ----------
const Alt: SceneComponent = ({ scene }) => {
  const m0 = wf(scene, 0, 'walk');
  const m1 = wf(scene, 0, 'turns', 0, 6);
  const cx = 500, cy = 400, r = 190;
  const sp = wf(scene, 2, 'each team');
  const glow = wf(scene, 2, 'every pair');
  const odd = wf(scene, 1, 'odd corners');
  const even = wf(scene, 1, 'even corners');
  const prog = (f: number) => Math.min(8, Math.max(0, ((f - m0) / (m1 - m0)) * 8));
  const RC: [number, number][] = [[360, 400], [640, 400]];
  return (
    <>
      <OctEdges cx={cx} cy={cy} r={r} start={0} end={sp} />
      <MarkerWalk n={8} cx={cx} cy={cy} r={r} m0={m0} m1={m1} end={sp} />
      <Poly cx={cx} cy={cy} r={r} labels={4} labelEnd={sp} edgeOp={0}
        state={(i, f) => {
          const p = prog(f);
          if (f < m0 || p < i) return BLANK;
          return i % 2 === 0 ? { ...GDISC, sc: 1 } : { ...VDISC, sc: 1 };
        }}
        pos={(i, f, b) => {
          const q = ease(f, sp, 22);
          const ring = RC[i % 2];
          const j = Math.floor(i / 2);
          const ang = ((-90 + 90 * j) * Math.PI) / 180;
          const tx = ring[0] + 82 * Math.cos(ang), ty = ring[1] + 82 * Math.sin(ang);
          return [b[0] + (tx - b[0]) * q, b[1] + (ty - b[1]) * q];
        }} />
      <Label x={500} y={700} start={odd} size={52} color={GRN}>odd corners: A1, A3, A5, A7</Label>
      <Label x={500} y={770} start={even} size={52} color={VIO}>even corners: A2, A4, A6, A8</Label>
      <FMap cx={1400} cy={400} side={260} dr={44} sz={56} t={{ discs: 0, l12: 0, l13: 0, l42: 0, l43: 0, team: 0, glow, red: false }} />
    </>
  );
};
/** The octagon's grey edges on their own, so the Poly can hide them while the corner discs fly off. */
const OctEdges: React.FC<{ cx: number; cy: number; r: number; start: number; end: number }> = ({ cx, cy, r, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pts = Array.from({ length: 8 }, (_, k) => vp(8, k, cx, cy, r));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end, 14) }}>
      {pts.map((p, k) => <line key={k} x1={p[0]} y1={p[1]} x2={pts[(k + 1) % 8][0]} y2={pts[(k + 1) % 8][1]} stroke={MET} strokeWidth={6} strokeLinecap="round" />)}
    </svg>
  );
};
const MarkerWalk: React.FC<{ n: number; cx: number; cy: number; r: number; m0: number; m1: number; end: number }> = ({ n, cx, cy, r, m0, m1, end }) => {
  const f = useCurrentFrame();
  if (f < m0 || f >= end) return null;
  const p = Math.min(n, ((f - m0) / (m1 - m0)) * n);
  const k = Math.min(n - 1, Math.floor(p));
  const a = vp(n, k, cx, cy, r), b = vp(n, (k + 1) % n, cx, cy, r);
  const q = p - k;
  const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
  return <div style={{ position: 'absolute', left: x - 20, top: y - 20, width: 40, height: 40, borderRadius: '50%', background: AMB, border: '5px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', opacity: 1 - ease(f, m1, 10), zIndex: 3 }} />;
};

// ---------- solution 1: counting ----------
const Count: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L5 = at(scene, 5);
  const ways = wf(scene, 0, 'two ways');
  const flip = wf(scene, 0, 'two ways', 0, -4);
  const corners = wf(scene, 1, 'four corners', 1);
  const t2 = sq(scene, 4, 'two fourteen fourteen');
  const chipT = wf(scene, 5, 'three hundred');
  const end = lineEnd(scene, 5);
  const pulseCol = (i: number) => corners + i * 8;
  return (
    <>
      <Chip x={960} y={290} center start={wf(scene, 0, 'which team')} end={flip} color={GRN} soft size={56}>odd corners = team 1 & 4</Chip>
      <Chip x={960} y={290} center start={flip} end={L1} color={VIO} soft size={56}>odd corners = team 2 & 3</Chip>
      {/* left panel: team 1 & 4 */}
      <Label x={460} y={125} start={wf(scene, 1, 'one and four')} size={56} color={GRN}>team 1 & 4</Label>
      {[0, 1, 2, 3].map((i) => <PanelDisc key={i} x={190 + i * 160} y={250} text="1/4" color={GRN} start={pulseCol(i)} />)}
      <EqSplit x={190} y={335} parts={[[T`2^4 =`, wf(scene, 1, 'two to the fourth')], [gc('16'), wf(scene, 1, 'sixteen')]]} />
      <DigRow x={170} y={430} digits={[1, 1, 1, 1]} starts={[0, 1, 2, 3].map((i) => wf(scene, 2, 'all ones') + i * 3)} color={RED} red />
      <DigRow x={520} y={430} digits={[4, 4, 4, 4]} starts={[0, 1, 2, 3].map((i) => wf(scene, 2, 'all fours') + i * 3)} color={RED} red />
      <Strike x={165} y={460} w={305} start={wf(scene, 2, 'all ones', 0, 14)} />
      <Strike x={515} y={460} w={305} start={wf(scene, 2, 'all fours', 0, 14)} />
      <EqSplit x={190} y={525} parts={[[T`16 - 2 =`, wf(scene, 2, 'that leaves')], [gc('14'), wf(scene, 2, 'leaves fourteen', 1)]]} />
      {/* right panel: team 2 & 3 */}
      <Label x={1270} y={125} start={wf(scene, 3, 'two and three')} size={56} color={VIO}>team 2 & 3</Label>
      {[0, 1, 2, 3].map((i) => <PanelDisc key={i} x={1000 + i * 160} y={250} text="2/3" color={VIO} start={wf(scene, 3, 'works') + i * 6} />)}
      <EqSplit x={1000} y={335} parts={[[T`16 - 2 =`, wf(scene, 3, 'sixteen')], [gc('14'), wf(scene, 3, 'fourteen')]]} />
      {/* product row */}
      <EqSplit x={960} y={640} center parts={[
        [W('pick the team:'), ways], [T`2`, ways], [T`\times 14`, t2[1]], [T`\times 14`, t2[2]], [T`= 392`, chipT],
      ]} lastColor={OK} />
      <ChoiceRow x={482} y={760} start={wf(scene, 4, 'so the')} greenAt={chipT} />
      <Confetti x={800} y={760} start={chipT} seed={4} />
      <Chime start={end} />
    </>
  );
};
const PanelDisc: React.FC<{ x: number; y: number; text: string; color: string; start: number }> = ({ x, y, text, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - 60, width: 120, height: 120, borderRadius: '50%', background: color, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }}>{text}</div>
  );
};

// ---------- solution 2 ----------
const MiniNum: React.FC<{ cx: number; cy: number; r: number; seq: number[]; start: number; end: number }> = ({ cx, cy, r, seq, start, end }) => (
  <Poly cx={cx} cy={cy} r={r} dr={36} start={start} end={end} state={(i): DS => (seq[i] === 4 ? { t: '4', fill: '#dcf6ec', ring: GRN, ink: GRN, sz: 48 } : { t: '3', fill: '#ece8ff', ring: VIO, ink: VIO, sz: 48 })} />
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const eq = [wf(scene, 1, 'five hundred twelve'), wf(scene, 4, 'one hundred'), wf(scene, 7, 'eight', 0, 0, 0), wf(scene, 9, 'three hundred')];
  const end = lineEnd(scene, 9);
  const RX = 1380;
  const c4 = wf(scene, 4, 'missing one');
  const a1 = wf(scene, 5, 'like one');
  const a2 = wf(scene, 5, 'two', 0, 0, 1);
  const pr = sq(scene, 7, 'two two four');
  const mm = wf(scene, 7, 'like fours');
  return (
    <>
      <EqSplit x={960} y={135} center size={66} parts={[[T`512`, eq[0]], [T`- 128`, eq[1]], [T`+ 8`, eq[2]], [T`= 392`, eq[3]]]} lastColor={OK} />
      <Label x={960} y={450} start={0} end={A(1)} size={60}>count all, then subtract the misses</Label>
      <Win from={A(1)} to={A(10)}>
        <EqSplit x={100} y={270} parts={[[T`2 \times 16 \times 16 =`, wf(scene, 1, 'two times')], [T`512`, wf(scene, 1, 'five hundred twelve')]]} />
        <EqSplit x={100} y={370} parts={[[T`2 \times 1 \times 16 =`, wf(scene, 3, 'two times')], [T`32`, wf(scene, 3, 'thirty two')]]} />
        <Label x={100} y={466} start={wf(scene, 3, 'two times')} end={A(4)} size={48} color={C.muted} center={false}>2 = which team takes the odd corners</Label>
        <EqSplit x={100} y={470} parts={[[T`4 \times 32 =`, wf(scene, 4, 'four times')], [T`128`, wf(scene, 4, 'twenty eight')]]} />
        <EqSplit x={100} y={570} parts={[[T`2 \times 2 =`, pr[0]], [T`4`, pr[2]]]} />
        <EqSplit x={100} y={670} parts={[[T`4 \times 2 =`, wf(scene, 7, 'two patterns')], [T`8`, eq[2]]]} />
      </Win>
      {/* L2: no 1 */}
      <Chip x={RX} y={400} center start={A(2)} end={A(3)} color={VIO} soft size={90}>no 1</Chip>
      {/* L3: all fours */}
      <Poly cx={RX} cy={490} r={175} dr={54} start={A(3)} end={A(4)} state={(i, f): DS => {
        const t = wf(scene, 3, 'all fours');
        if (f < t) return i % 2 === 0 ? { ...BLANK, sz: 48 } : { ...BLANK, sz: 48 };
        return i % 2 === 0 ? { t: '4', fill: GRN, ring: GRN, ink: '#fff', sz: 56 } : { t: '2/3', fill: '#ece8ff', ring: VIO, ink: VIO, sz: 48 };
      }} />
      {/* L4: four chips */}
      {['no 1', 'no 2', 'no 3', 'no 4'].map((t, i) => (
        <Chip key={t} x={1000 + (i % 2) * 400} y={320 + Math.floor(i / 2) * 120} start={c4 + i * 8} end={A(5)} color={VIO} soft size={52}>{t}: 32</Chip>
      ))}
      {/* L5: overlap */}
      <Win from={A(5)} to={A(6)}>
        <div style={{ position: 'absolute', left: 1100, top: 380, width: 260, height: 260, borderRadius: '50%', background: 'rgba(123,97,255,0.14)', border: `6px solid ${VIO}`, opacity: ease(f, a1, 8) }} />
        <div style={{ position: 'absolute', left: 1260, top: 380, width: 260, height: 260, borderRadius: '50%', background: 'rgba(245,159,10,0.14)', border: `6px solid ${AMB}`, opacity: ease(f, a2, 8) }} />
        <Label x={1190} y={485} start={a1} size={56} color={VIO}>no 1</Label>
        <Label x={1440} y={485} start={a2} size={56} color={AMB}>no 2</Label>
        <Label x={1310} y={680} start={wf(scene, 5, 'twice')} size={56} color={RED}>taken away twice</Label>
      </Win>
      {/* L6: no 1, no 4 */}
      <Chip x={RX} y={400} center start={wf(scene, 6, 'missing one and four')} end={A(7)} color={VIO} soft size={64}>no 1, no 4</Chip>
      <Strike x={1195} y={445} w={370} start={wf(scene, 6, 'happen')} end={A(7)} />
      <Label x={RX} y={520} start={wf(scene, 6, 'empty')} end={A(7)} size={60} color={RED}>team empty</Label>
      {/* L7: cross pairs */}
      {['no 1 & 2', 'no 1 & 3', 'no 4 & 2', 'no 4 & 3'].map((t, i) => (
        <Chip key={t} x={980 + (i % 2) * 400} y={290 + Math.floor(i / 2) * 100} start={pr[0] + i * 6} end={A(8)} color={VIO} soft size={50}>{t}</Chip>
      ))}
      <MiniNum cx={1170} cy={680} r={118} seq={[4, 3, 4, 3, 4, 3, 4, 3]} start={mm} end={A(8)} />
      <MiniNum cx={1560} cy={680} r={118} seq={[3, 4, 3, 4, 3, 4, 3, 4]} start={mm + 14} end={A(8)} />
      {/* L8: missing three */}
      <Win from={A(8)} to={A(9)}>
        <EqSplit x={RX} y={300} center parts={[[W('missing 3 numbers:'), wf(scene, 8, 'missing')], [T`0`, wf(scene, 8, 'impossible')]]} lastColor={RED} />
        <SoloDisc x={RX} y={540} start={wf(scene, 8, 'a number')} loop={wf(scene, 8, 'next to itself')} />
      </Win>
      <Chip x={960} y={450} center start={wf(scene, 10, 'when every')} color={GRN} soft size={56}>Every number must appear: count the misses, subtract.</Chip>
      <Chime start={end} />
    </>
  );
};
const SoloDisc: React.FC<{ x: number; y: number; start: number; loop: number }> = ({ x, y, start, loop }) => {
  const f = useCurrentFrame();
  return (
    <>
      {f >= start && <div style={{ position: 'absolute', left: x - 55, top: y - 55, width: 110, height: 110, borderRadius: '50%', background: NEU, border: `6px solid ${RING}`, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>2</div>}
      {f >= loop && (
        <>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><circle cx={x + 52} cy={y - 52} r={42} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, loop, 10)} /></svg>
          <XMark x={x + 108} y={y - 108} start={loop} size={56} />
        </>
      )}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; scene: Scene; line: number; end: number; head: string; val: [string, number]; row?: [string, number]; tag?: [string, number] }> = ({ x, y, scene, line, end, head, val, row, tag }) => {
  const f = useCurrentFrame();
  const st = at(scene, line);
  if (f < st) return null;
  const o = ease(f, st, 10) * (1 - 0.65 * ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 320, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, padding: '14px 36px' }}>
      <EqSplit x={36} y={14} size={64} parts={[[W(head), st], [W(val[0]), val[1]]]} />
      {row && <EqSplit x={36} y={104} parts={[[row[0], row[1]]]} />}
      {tag && (
        <div style={{ position: 'absolute', left: 36, top: 188, width: 790, fontSize: 48, fontWeight: 800, color: RED, lineHeight: 1.2, opacity: ease(f, tag[1], 10) }}>
          {tag[0]}
        </div>
      )}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number) => at(scene, i);
  return (
    <>
      <TrapCard x={60} y={135} scene={scene} line={0} end={A(1)} head="Choice E:" val={['512', wf(scene, 0, 'five hundred twelve')]} tag={['all four must appear!', wf(scene, 0, 'forgets')]} />
      <TrapCard x={980} y={135} scene={scene} line={1} end={A(2)} head="Choice A:" val={['196', wf(scene, 1, 'one hundred')]} row={[T`14 \times 14 = 196`, wf(scene, 1, 'fourteen times')]} tag={['teams can swap!', wf(scene, 1, 'forgets')]} />
      <TrapCard x={60} y={490} scene={scene} line={2} end={A(3)} head="Choice D:" val={['450', wf(scene, 2, 'four hundred')]} row={[T`2 \times 15 \times 15 = 450`, wf(scene, 2, 'two times')]} tag={['only 1 bad filling taken away', wf(scene, 2, 'only one')]} />
      <TrapCard x={980} y={490} scene={scene} line={3} end={INF} head="Choice C:" val={['448', wf(scene, 3, 'four hundred forty')]} row={[T`2 \times 14 \times 16 = 448`, wf(scene, 4, 'two times', 0, 0)]} tag={['the other team needs both too', wf(scene, 4, 'other team')]} />
    </>
  );
};

// ---------- variant ----------
const HEX = { n: 6 as const };
const Variant: SceneComponent = ({ scene }) => {
  const same = wf(scene, 0, 'same rules');
  return (
    <>
      <Poly {...HEX} cx={520} cy={480} r={210} state={blank} labels={wf(scene, 0, 'labeled')} />
      {[1, 2, 3, 4].map((n, i) => <NumTile key={n} x={1060 + i * 134} y={200} t={String(n)} start={same} />)}
      <Chip x={1000} y={400} start={same} color={VIO} soft size={50}>neighbors differ</Chip>
      <Chip x={1000} y={490} start={same + 8} color={VIO} soft size={50}>sum is never 5</Chip>
      <Chip x={1000} y={600} start={wf(scene, 0, 'six')} color={GRN} size={54}>6 corners</Chip>
      <Chip x={1000} y={710} start={wf(scene, 0, 'how many')} color={GRN} size={54}>all 4 used: how many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 135, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.3 }}>
      Same rules on a hexagon with 6 labeled corners. How many patterns use all four numbers 1, 2, 3, 4?
    </div>
    <Poly {...HEX} cx={560} cy={610} r={150} dr={34} state={(): DS => ({ ...BLANK, sz: 48 })} />
    <Countdown scene={scene} seconds={5} x={1670} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const f2 = (p: string, sk = 0) => wf(scene, 1, p, sk);
  const t3 = sq(scene, 2, 'two six six');
  const turns = wf(scene, 0, 'take turns');
  return (
    <>
      <Poly {...HEX} cx={480} cy={470} r={190} labels={0}
        state={(i, f): DS => (f < turns + i * 5 ? BLANK : i % 2 === 0 ? { ...GDISC, sz: 48 } : { ...VDISC, sz: 48 })} />
      <EqSplit x={1000} y={230} parts={[[W('pick the team:'), wf(scene, 0, 'two ways')], [T`2`, wf(scene, 0, 'two ways')]]} />
      <EqSplit x={1000} y={340} parts={[[T`2^3 =`, f2('two to the third')], [gc('8'), f2('is eight', 1)]]} />
      <EqSplit x={1000} y={440} parts={[[T`8 - 2 =`, f2('minus')], [gc('6'), f2('fillings six', 1)]]} />
      <EqSplit x={1000} y={560} parts={[[T`2`, t3[0]], [T`\times 6`, t3[1]], [T`\times 6`, t3[2]], [T`= 72`, wf(scene, 3, 'seventy')]]} lastColor={OK} />
      <Chip x={1000} y={700} start={wf(scene, 3, 'seventy')} color={OK} size={64}>72 patterns</Chip>
      <Confetti x={1500} y={700} start={wf(scene, 3, 'seventy')} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2 + 4}>
        <FMap cx={470} cy={440} side={280} dr={48} sz={60} t={{ discs: 0, l12: 8, l13: 8, l42: 8, l43: 8, team: 8, red: false }} />
        <div style={{ position: 'absolute', left: 860, top: 250, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
          Neighbors from opposite teams, any cross pair allowed: <span style={{ color: GRN }}>count each team on its own.</span>
        </div>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Have fun numbering!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-map': Map1,
  'sol1-alt': Alt,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the octagon of "?" corners with one neighbor pair that adds to 5. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Every', 'Number', <span key="u" style={{ color: RED }}>Used?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <svg width={660} height={600} viewBox="0 0 660 600" style={{ position: 'absolute', left: 0, top: 0 }}>
        {Array.from({ length: 8 }, (_, k) => {
          const a = vp(8, k, 330, 300, 230), b = vp(8, (k + 1) % 8, 330, 300, 230);
          return <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={k === 0 ? RED : MET} strokeWidth={k === 0 ? 14 : 9} strokeLinecap="round" />;
        })}
      </svg>
      {Array.from({ length: 8 }, (_, k) => {
        const p = vp(8, k, 330, 300, 230);
        const t = k === 0 ? '1' : k === 1 ? '4' : '?';
        return (
          <div key={k} style={{ position: 'absolute', left: p[0] - 48, top: p[1] - 48, width: 96, height: 96, boxSizing: 'border-box', borderRadius: '50%', background: k < 2 ? '#fff' : '#fff', border: `7px solid ${k < 2 ? RED : '#aab2c5'}`, color: k < 2 ? RED : '#8a91a0', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{t}</div>
        );
      })}
      <div style={{ position: 'absolute', left: 330, top: 320, transform: 'translate(-50%, -50%) rotate(-4deg)', background: RED, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>= 5 ✗</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
