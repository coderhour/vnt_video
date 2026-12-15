import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-two-hops-one-spot';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `skip` = word offset inside the phrase, `nth` = which occurrence. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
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
/** Hard cut: shown only from `from` to `to` (pictures that cycle). */
const Cut: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Big red cross / green tick marks. */
const XMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string }> = ({ x, y, start, end = INF, size = 72, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, fontSize: size, fontWeight: 900, color, lineHeight: 1 }}>{color === RED ? '✗' : '✓'}</div>;
};

// ---------- the arrow graph ----------
type GN = { id: string; x: number; y: number; label?: string; r?: number; start?: number; end?: number; hub?: boolean; glow?: number; glowColor?: string; ghost?: boolean; stroke?: string; fill?: string; op?: number };
type GA = { a: string; b: string; start: number; dur?: number; end?: number; color?: string; dash?: boolean; op?: number; w?: number };

const starPath = (cx: number, cy: number, r: number) => {
  const pts: string[] = [];
  for (let k = 0; k < 24; k++) {
    const rr = k % 2 === 0 ? r + 20 : r + 6;
    const a = (Math.PI * 2 * k) / 24 - Math.PI / 2;
    pts.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return pts.join(' ');
};

const Graph: React.FC<{ nodes: GN[]; arrows: GA[] }> = ({ nodes, arrows }) => {
  const f = useCurrentFrame();
  const m: Record<string, GN> = {};
  nodes.forEach((n) => { m[n.id] = n; });
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
      {arrows.map((a, i) => {
        const A = m[a.a], B = m[a.b];
        if (!A || !B || f < a.start) return null;
        const o = (1 - ease(f, (a.end ?? INF) - 7, 7)) * (a.op ?? 1);
        if (o <= 0) return null;
        const p = ease(f, a.start, a.dur ?? 14);
        const col = a.color ?? VIO;
        const sw = a.w ?? 6;
        const headO = ease(f, a.start + (a.dur ?? 14) - 6, 6);
        if (a.a === a.b) {
          const r = A.r ?? 40, x = A.x, y = A.y;
          const ex = x + 0.6 * r, ey = y - 0.8 * r;
          const dx = ex - (x + 1.8 * r), dy = ey - (y - 3 * r);
          const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
          const bx = ex - ux * 22, by = ey - uy * 22;
          return (
            <g key={i} opacity={o}>
              <path d={`M ${x - 0.6 * r} ${y - 0.8 * r} C ${x - 1.8 * r} ${y - 3 * r}, ${x + 1.8 * r} ${y - 3 * r}, ${bx} ${by}`} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              <polygon points={`${ex},${ey} ${bx - uy * 11},${by + ux * 11} ${bx + uy * 11},${by - ux * 11}`} fill={col} opacity={headO} />
            </g>
          );
        }
        const dx = B.x - A.x, dy = B.y - A.y;
        const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const sx = A.x + ux * ((A.r ?? 40) + 5), sy = A.y + uy * ((A.r ?? 40) + 5);
        const ex = B.x - ux * ((B.r ?? 40) + 5), ey = B.y - uy * ((B.r ?? 40) + 5);
        const bx = ex - ux * 22, by = ey - uy * 22;
        return (
          <g key={i} opacity={o}>
            <line x1={sx} y1={sy} x2={sx + (bx - sx) * p} y2={sy + (by - sy) * p} stroke={col} strokeWidth={sw} strokeLinecap="round" strokeDasharray={a.dash ? '14 12' : undefined} />
            <polygon points={`${ex},${ey} ${bx - uy * 12},${by + ux * 12} ${bx + uy * 12},${by - ux * 12}`} fill={col} opacity={headO} />
          </g>
        );
      })}
      {nodes.map((n) => {
        const s = n.start ?? 0;
        if (f < s) return null;
        const o = ease(f, s, 8) * (1 - ease(f, (n.end ?? INF) - 7, 7)) * (n.op ?? 1);
        if (o <= 0) return null;
        const r = n.r ?? 40;
        const g = n.glow !== undefined && f >= n.glow ? 0.5 + 0.5 * Math.sin((f - n.glow) / 5) : -1;
        return (
          <g key={n.id} opacity={o} transform={`translate(${n.x} ${n.y}) scale(${0.85 + 0.15 * ease(f, s, 8)})`}>
            {n.hub && <polygon points={starPath(0, 0, r)} fill={AMB} opacity={0.9} />}
            {g >= 0 && <circle r={r + 14} fill="none" stroke={n.glowColor ?? AMB} strokeWidth={8} opacity={0.5 + 0.4 * g} />}
            <circle r={r} fill={n.ghost ? 'none' : n.fill ?? '#fff'} stroke={n.stroke ?? (n.hub ? '#b9770e' : INK)} strokeWidth={n.ghost ? 4 : 4} strokeDasharray={n.ghost ? '10 8' : undefined} />
            {n.label && (
              <text y={2} textAnchor="middle" dominantBaseline="central" fontSize={r > 44 ? 56 : 52} fontWeight={900} fill={INK}>{n.label}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/** A gold token that hops along waypoints, one hop per `hop` frames. */
const Token: React.FC<{ pts: [number, number][]; start: number; hop?: number; end?: number }> = ({ pts, start, hop = 18, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = pts.length - 1;
  const t = Math.max(0, Math.min(n, (f - start) / hop));
  const k = Math.min(n - 1, Math.floor(t));
  const e = ease(t - k, 0, 1);
  const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * e;
  const y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * e;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <circle cx={x} cy={y} r={20} fill={AMB} stroke="#fff" strokeWidth={5} />
    </svg>
  );
};

// ---------- the hub + rings figure ----------
const CX = 520, CY = 455, R1 = 190, R2 = 340;
const pt = (R: number, deg: number): [number, number] => [CX + R * Math.cos((deg * Math.PI) / 180), CY + R * Math.sin((deg * Math.PI) / 180)];
const SLOT: Record<number, number> = { 2: 210, 3: -30, 4: 90 };
const HUBP: [number, number] = [CX, CY];
const LOOPP: [number, number] = [CX, CY - 105];

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => (
  <Label x={x} y={y} start={start} end={end} center size={48} color="#6a7285" weight={800}>
    <span style={{ background: '#fff', borderRadius: 999, padding: '2px 22px' }}>{children}</span>
  </Label>
);

const Rings: React.FC<{ start: number; end?: number; l1?: number; l2?: number }> = ({ start, end = INF, l1 = start, l2 = start }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 16) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <circle cx={CX} cy={CY} r={R1} fill="none" stroke="#cfd6dd" strokeWidth={3} strokeDasharray="14 10" />
        <circle cx={CX} cy={CY} r={R2} fill="none" stroke="#cfd6dd" strokeWidth={3} strokeDasharray="14 10" />
      </svg>
      <Pill x={CX} y={CY - R1 - 30} start={l1} end={end}>ring 1</Pill>
      <Pill x={pt(R2, -60)[0]} y={pt(R2, -60)[1] - 30} start={l2} end={end}>ring 2</Pill>
    </>
  );
};

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 640, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  const tx = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      A function {tx('f')} {mk(m1, <>from {tx(T`\{1, 2, 3, 4\}`)} to {tx(T`\{1, 2, 3, 4\}`)}</>)} is chosen at random, with {mk(m2, <>all {tx('256')} such functions equally likely</>)}. What is the probability that {mk(m3, <>{tx('f(f(x))')} has the same value for every {tx('x')}</>)}?
    </div>
  );
};
const CH = [T`\dfrac{1}{16}`, T`\dfrac{1}{8}`, T`\dfrac{5}{32}`, T`\dfrac{3}{16}`, T`\dfrac{1}{4}`];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the square figure (pre-pause: only the non-example f = 1→2, 2→3, 3→1, 4→1) ----------
const NONEX: [string, string][] = [['1', '2'], ['2', '3'], ['3', '1'], ['4', '1']];
const sqNodes = (pos: Record<string, [number, number]>, r: number, start = 0): GN[] => ['1', '2', '3', '4'].map((id) => ({ id, x: pos[id][0], y: pos[id][1], label: id, r, start }));
const sqArrows = (starts: number[], dur = 12): GA[] => NONEX.map(([a, b], i) => ({ a, b, start: starts[i], dur }));
const INTRO_POS: Record<string, [number, number]> = { '1': [760, 260], '2': [1160, 260], '3': [1160, 640], '4': [760, 640] };
const SMALL_POS: Record<string, [number, number]> = { '1': [230, 330], '2': [470, 330], '3': [470, 570], '4': [230, 570] };
const lerpPos = (a: Record<string, [number, number]>, b: Record<string, [number, number]>, k: number) => {
  const o: Record<string, [number, number]> = {};
  Object.keys(a).forEach((id) => { o[id] = [a[id][0] + (b[id][0] - a[id][0]) * k, a[id][1] + (b[id][1] - a[id][1]) * k]; });
  return o;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fr = wf(scene, 0, 'fraction');
  // arrows draw once, a shuffle shimmer, then they settle on the same function
  const shimmer = 0.55 + 0.45 * Math.abs(Math.sin(Math.max(0, f - 36) / 5)) * (1 - ease(f, 62, 10)) + 0.45 * ease(f, 62, 10);
  return (
    <>
      <div style={{ opacity: f < 36 ? 1 : Math.min(1, shimmer) }}>
        <Graph nodes={sqNodes(INTRO_POS, 44, 0)} arrows={sqArrows([6, 12, 18, 24], 14)} />
      </div>
      <Label x={960} y={150} start={wf(scene, 0, 'random')} center size={52} color={VIO}>{`random?`}</Label>
      <div style={{ position: 'absolute', left: 960, top: 722, transform: 'translateX(-50%)', opacity: ease(f, 0, 12), whiteSpace: 'nowrap', background: C.card, border: `4px solid ${C.line}`, borderRadius: 999, padding: '6px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <Tex tex={T`f : \{1,2,3,4\} \to \{1,2,3,4\}`} size={56} />
      </div>
      <Chip x={1380} y={430} start={fr} color={GRN} soft size={56}>Your fraction?</Chip>
      <Eq x={1520} y={560} start={fr + 14} tex={T`\dfrac{\square}{\square}`} size={90} center />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'one'), wf(scene, 4, 'eight'), wf(scene, 4, 'five'), wf(scene, 5, 'three'), wf(scene, 5, 'one')];
  return (
    <>
      <Graph nodes={sqNodes(lerpPos(INTRO_POS, SMALL_POS, k), 44 - 8 * k)} arrows={sqArrows([0, 0, 0, 0], 1)} />
      <QCard x={640} y={150} w={1240} m1={wf(scene, 1, 'f')} m2={wf(scene, 2, 'two')} m3={wf(scene, 3, 'f')} />
      <ChoiceRow x={640} y={640} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const P: Record<string, [number, number]> = { '1': [260, 300], '2': [620, 300], '3': [620, 660], '4': [260, 660] };
  const trails: [string[], number][] = [[['1', '2', '3'], 8], [['2', '3', '1'], 40], [['3', '1', '2'], 72], [['4', '1', '2'], 104]];
  const goal = wf(scene, 0, 'every');
  return (
    <>
      <Graph nodes={sqNodes(P, 44)} arrows={sqArrows([0, 0, 0, 0], 1)} />
      {trails.map(([tr, s], i) => (
        <Token key={i} pts={tr.map((id) => P[id])} start={s} hop={13} end={s + 34} />
      ))}
      {trails.map(([tr, s], i) => (
        <Eq key={i} x={1010} y={200 + i * 100} start={s} tex={tr.join(T` \to `)} size={64} />
      ))}
      {trails.map(([, s], i) => (
        <XMark key={i} x={1420} y={235 + i * 100} start={goal + 6 + i * 6} size={64} />
      ))}
      <Chip x={1000} y={640} start={goal} color={GRN} soft size={50}>Goal: ONE shared spot</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1280} />
    <ChoiceRow x={60} y={620} />
    <Graph nodes={sqNodes({ '1': [1080, 650], '2': [1260, 650], '3': [1260, 790], '4': [1080, 790] }, 44 - 8)} arrows={sqArrows([0, 0, 0, 0], 1)} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: hub + rings ----------
const SQ: Record<string, [number, number]> = { '1': [320, 255], '2': [720, 255], '3': [720, 655], '4': [320, 655] };
const GOOD: [string, string][] = [['1', '1'], ['4', '1'], ['3', '1'], ['2', '3']];

const HubLabel: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Label x={CX - 140} y={CY - 32} start={start} end={end} size={52} color="#b9770e" weight={900} center>hub</Label>
);

const SolRings: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const hubAt = wf(scene, 1, 'spot');
  const s3 = wf(scene, 2, 'take');
  const p3 = pt(R1, -30), p4 = pt(R1, 90), p2 = pt(R2, -30);
  const nodes: GN[] = [
    { id: '1', x: CX, y: CY, label: '1', r: 46, hub: true, start: hubAt },
    { id: '3', x: p3[0], y: p3[1], label: '3', start: s3, glow: wf(scene, 2, 'lands on', 1, 8) },
    { id: '2', x: p2[0], y: p2[1], label: '2', start: s3, glow: wf(scene, 5, 'two', 0, 0, 0) },
    { id: '4', x: p4[0], y: p4[1], label: '4', start: wf(scene, 5, 'one'), glow: wf(scene, 5, 'one') },
  ];
  nodes[1].glowColor = AMB;
  nodes[2].glowColor = VIO;
  const g5 = wf(scene, 4, 'points');
  const arrows: GA[] = [
    { a: '2', b: '3', start: wf(scene, 2, 'lands on'), color: VIO },
    { a: '3', b: '1', start: wf(scene, 2, 'one more'), dash: true, color: AMB },
    { a: '3', b: '1', start: wf(scene, 3, 'point'), color: GRN, dur: 14 },
    { a: '1', b: '1', start: g5, color: GRN },
    { a: '4', b: '1', start: wf(scene, 5, 'points'), color: GRN },
  ];
  const ghost4: GN[] = [
    { id: '4', x: p4[0], y: p4[1], label: '4', start: 0 },
    { id: '2', x: p2[0], y: p2[1], label: '2', start: 0 },
  ];
  const noway = wf(scene, 5, 'nothing');
  const trips: [string, [number, number][]][] = [
    ['2 \\to 3 \\to 1', [p2, p3, HUBP]],
    ['3 \\to 1 \\to 1', [p3, HUBP, LOOPP]],
    ['1 \\to 1 \\to 1', [HUBP, LOOPP, HUBP, LOOPP]],
    ['4 \\to 1 \\to 1', [p4, HUBP, LOOPP]],
  ];
  const t0 = at(scene, 6) + 14;
  const L7s = trips.map((_, i) => t0 + i * 36);
  // square layer (L1)
  const sqN = sqNodes(SQ, 44, wf(scene, 0, 'draw'));
  const sqA: GA[] = [
    { a: '1', b: '1', start: wf(scene, 0, 'one'), color: VIO },
    { a: '4', b: '1', start: wf(scene, 0, 'each'), color: VIO },
    { a: '3', b: '1', start: wf(scene, 0, 'number'), color: VIO },
    { a: '2', b: '3', start: wf(scene, 0, 'to'), color: VIO },
    { a: '2', b: '3', start: wf(scene, 0, 'output'), color: AMB, w: 10, dur: 8 },
  ];
  void GOOD;
  return (
    <>
      <Win from={0} to={L(1) + 6}>
        <Graph nodes={sqN} arrows={sqA} />
        <Label x={1000} y={200} start={wf(scene, 0, 'one')} size={56}>one arrow out of every number</Label>
        <Label x={1000} y={300} start={wf(scene, 0, 'number', 0, 4)} size={56} color={VIO}>number → output</Label>
        <Eq x={1000} y={400} start={wf(scene, 0, 'output')} tex={T`2 \to 3`} size={72} color={AMB} />
      </Win>
      <Win from={L(1) + 4} to={INF}>
        <Rings start={L(5)} l1={wf(scene, 5, 'one')} l2={wf(scene, 5, 'two')} />
        <Graph nodes={nodes} arrows={arrows} />
        <HubLabel start={wf(scene, 1, 'hub')} />
        <Chip x={1000} y={200} start={wf(scene, 1, 'every')} end={L(5)} color={AMB} soft size={50}>every two-step trip ends here</Chip>
        <Label x={1000} y={330} start={wf(scene, 2, 'lands on')} end={L(5)} size={56}>some number → landed on</Label>
        <Label x={1000} y={420} start={wf(scene, 2, 'one more')} end={L(5)} size={56}>landed on → next step</Label>
        <Chip x={1000} y={540} start={wf(scene, 3, 'straight')} end={L(5)} color={GRN} soft size={50}>landed on ⇒ points at the hub</Chip>
        <Chip x={1000} y={660} start={g5} end={L(5)} color={GRN} soft size={50}>the hub points to itself</Chip>
        {/* L6 */}
        <Eq x={1000} y={220} start={wf(scene, 5, 'ring one')} end={L(6)} tex={T`\text{ring 1} \to \text{hub}`} size={64} />
        <Eq x={1000} y={330} start={wf(scene, 5, 'two points')} end={L(6)} tex={T`\text{ring 2} \to \text{ring 1}`} size={64} />
        <Eq x={1000} y={440} start={noway} end={L(6)} tex={rc(T`\text{nothing} \to \text{ring 2}`)} size={64} />
        <Graph nodes={ghost4.map((n) => ({ ...n, start: noway, op: 0 }))} arrows={[{ a: '4', b: '2', start: noway, end: L(6), color: RED, dash: true, dur: 16 }]} />
        <XMark x={(p4[0] + p2[0]) / 2 + 40} y={(p4[1] + p2[1]) / 2} start={noway + 14} end={L(6)} size={96} />
        {/* L7 */}
        {trips.map(([tex, pts], i) => (
          <div key={i}>
            <Token pts={pts} start={L7s[i]} hop={14} end={L7s[i] + 40} />
            <Eq x={1000} y={200 + i * 100} start={L7s[i]} tex={tex} size={68} />
            <XMark x={1420} y={236 + i * 100} start={L7s[i] + 30} size={68} color={OK} />
          </div>
        ))}
        <Chip x={1000} y={640} start={wf(scene, 6, 'reach')} color={OK} size={52}>2 steps → always the hub</Chip>
      </Win>
    </>
  );
};

// ---------- shared: hub + rings pictures (solution 1 list, variant, recap) ----------
const SLOTD: Record<string, number> = { '2': 210, '3': -30, '4': 90 };
type PicSpec = { r1: string[]; r2: [string, string, number][] };
const picture = (spec: PicSpec, t0: number): { nodes: GN[]; arrows: GA[] } => {
  const nodes: GN[] = [{ id: '1', x: CX, y: CY, label: '1', r: 46, hub: true, start: t0 }];
  const arrows: GA[] = [{ a: '1', b: '1', start: t0 + 2, color: GRN }];
  spec.r1.forEach((id, i) => {
    const p = pt(R1, SLOTD[id]);
    nodes.push({ id, x: p[0], y: p[1], label: id, start: t0 + 2 });
    arrows.push({ a: id, b: '1', start: t0 + 6 + i * 3, color: VIO, dur: 10 });
  });
  spec.r2.forEach(([id, tg, off], i) => {
    const p = pt(R2, SLOTD[tg] + off);
    nodes.push({ id, x: p[0], y: p[1], label: id, start: t0 + 4 });
    arrows.push({ a: id, b: tg, start: t0 + 12 + i * 3, color: VIO, dur: 10 });
  });
  return { nodes, arrows };
};
const Pic: React.FC<{ spec: PicSpec; from: number; to: number }> = ({ spec, from, to }) => {
  const { nodes, arrows } = picture(spec, from);
  return (
    <Cut from={from} to={to}>
      <Graph nodes={nodes} arrows={arrows} />
    </Cut>
  );
};
const OTHERS = (id: string) => ['2', '3', '4'].filter((x) => x !== id);

// ---------- sol1-list ----------
const SolList: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const ids = ['2', '3', '4'];
  // case 2: ring-2 number X, pointing at Y (6 pictures)
  const c2: PicSpec[] = [];
  ids.forEach((x) => OTHERS(x).forEach((y) => c2.push({ r1: OTHERS(x), r2: [[x, y, 0]] })));
  const c2s = wf(scene, 2, 'one number');
  const c2e = L(3) - 4;
  const c2w = (c2e - c2s) / 6;
  // case 3: ring-1 number Y, the other two in ring 2 both pointing at Y
  const c3: PicSpec[] = ids.map((y) => ({ r1: [y], r2: OTHERS(y).map((x, i) => [x, y, i === 0 ? -24 : 24] as [string, string, number]) }));
  const c3s = wf(scene, 3, 'both');
  const c3w = (L(4) - 4 - c3s) / 3;
  // case 4: all three in ring 2, ring 1 empty
  const c4n: GN[] = [
    { id: '1', x: CX, y: CY, label: '1', r: 46, hub: true, start: L(4) },
    ...ids.map((id, i) => { const p = pt(R2, SLOTD[id]); return { id, x: p[0], y: p[1], label: id, start: L(4) + 6 + i * 4 } as GN; }),
    ...ids.map((id) => { const p = pt(R1, SLOTD[id]); return { id: 'g' + id, x: p[0], y: p[1], r: 22, ghost: true, start: L(4) + 6 } as GN; }),
  ];
  const c4a: GA[] = ids.map((id, i) => ({ a: id, b: 'g' + ids[(i + 1) % 3], start: L(4) + 18 + i * 6, color: RED, dash: true, dur: 12 }));
  const hubsX = [140, 340, 540, 740];
  const hubN: GN[] = hubsX.map((x, i) => ({ id: 'h' + i, x, y: 470, label: String(i + 1), r: 40, hub: true, start: wf(scene, 5, 'ten') }));
  const waitN: GN[] = ids.map((id, i) => ({ id, x: 1130 + i * 190, y: 330, label: id, start: wf(scene, 0, 'three'), end: L(1) }));
  const ansAt = wf(scene, 7, 'five');
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <Graph nodes={[{ id: '1', x: CX, y: CY, label: '1', r: 46, hub: true, start: wf(scene, 0, 'one') }]} arrows={[]} />
        <Graph nodes={waitN} arrows={[]} />
        <Label x={1000} y={190} start={wf(scene, 0, 'hub')} size={64} color="#b9770e" weight={900}>hub = 1</Label>
        <Label x={1000} y={470} start={wf(scene, 0, 'three')} size={52}>3 numbers to place</Label>
      </Win>
      <Rings start={L(1)} end={L(5)} l1={L(1) + 4} l2={L(1) + 8} />
      {/* L2 case 1 */}
      <Win from={L(1)} to={L(2)}>
        <Pic spec={{ r1: ['2', '3', '4'], r2: [] }} from={L(1) + 2} to={L(2)} />
        <Chip x={1000} y={180} start={wf(scene, 1, 'case')} color={GRN} size={56}>case 1</Chip>
        <Label x={1000} y={320} start={wf(scene, 1, 'all', 0, 0)} size={56}>all point at the hub</Label>
        <Eq x={1000} y={420} start={wf(scene, 1, 'one', 0, 0, 1)} tex={T`1 \text{ picture}`} size={68} color={OK} />
      </Win>
      {/* L3 case 2 */}
      <Win from={L(2)} to={L(3)}>
        {c2.map((sp, i) => <Pic key={i} spec={sp} from={c2s + Math.round(i * c2w)} to={i === 5 ? L(3) : c2s + Math.round((i + 1) * c2w)} />)}
        <Chip x={1000} y={180} start={wf(scene, 2, 'case')} color={GRN} size={56}>case 2</Chip>
        <Label x={1000} y={310} start={wf(scene, 2, 'ways')} size={52}>ring-2 number: 3 ways</Label>
        <Label x={1000} y={390} start={wf(scene, 2, 'ways', 0, 0, 1)} size={52}>what it points at: 2 ways</Label>
        <EqSplit x={1000} y={480} parts={[[T`3`, wf(scene, 2, 'ways')], [T`\times 2`, wf(scene, 2, 'ways', 0, 0, 1)], [T`= 6`, wf(scene, 2, 'six')]]} size={72} lastColor={OK} />
      </Win>
      {/* L4 case 3 */}
      <Win from={L(3)} to={L(4)}>
        {c3.map((sp, i) => <Pic key={i} spec={sp} from={c3s + Math.round(i * c3w)} to={i === 2 ? L(4) : c3s + Math.round((i + 1) * c3w)} />)}
        <Chip x={1000} y={180} start={wf(scene, 3, 'case')} color={GRN} size={56}>case 3</Chip>
        <Label x={1000} y={320} start={wf(scene, 3, 'both')} size={52}>both point at the last one</Label>
        <Label x={1000} y={410} start={wf(scene, 3, 'three', 0, 0, 1)} size={52}>pick it: 3 ways</Label>
        <Eq x={1000} y={500} start={wf(scene, 3, 'ways')} tex={T`3 \text{ pictures}`} size={68} color={OK} />
      </Win>
      {/* L5 impossible case */}
      <Win from={L(4)} to={L(5)}>
        <Graph nodes={c4n} arrows={c4a} />
        <XMark x={pt(R1, 30)[0]} y={pt(R1, 30)[1]} start={wf(scene, 4, 'ring', 1, 0, 1)} size={110} />
        <Chip x={1000} y={180} start={wf(scene, 4, 'three')} color={RED} size={56}>all 3 in ring 2</Chip>
        <Label x={1000} y={320} start={wf(scene, 4, 'no')} size={52} color={RED} w={820}>no ring 1 number to point at</Label>
      </Win>
      {/* L6 */}
      <Win from={L(5)} to={INF}>
        <Graph nodes={hubN} arrows={[]} />
        {hubsX.map((x, i) => <Label key={i} x={x} y={560} start={wf(scene, 5, 'hubs')} center size={56} color={OK}>10</Label>)}
        <Label x={440} y={650} start={wf(scene, 5, 'hub', 0, 0, 0)} center size={52}>10 per hub</Label>
        <EqSplit x={1000} y={160} parts={[[T`1`, wf(scene, 5, 'one')], [T`+ 6`, wf(scene, 5, 'plus', 0, 0, 0)], [T`+ 3`, wf(scene, 5, 'plus', 0, 0, 1)], [T`= 10`, wf(scene, 5, 'ten')]]} size={64} />
        <EqSplit x={1000} y={245} parts={[[T`4 \times 10`, wf(scene, 5, 'four')], [T`= 40`, wf(scene, 5, 'forty')]]} size={64} />
        <Eq x={1560} y={185} start={wf(scene, 5, 'two hundred')} tex={T`\dfrac{40}{256}`} size={64} />
        {/* L7 */}
        <Eq x={1000} y={400} start={wf(scene, 6, 'divide')} tex={T`\dfrac{40 \div 8}{256 \div 8} =`} size={64} />
        <Chip x={1500} y={445} start={wf(scene, 6, 'probability')} end={ansAt} color={VIO} soft size={72}>?</Chip>
        {/* L8 */}
        <Eq x={1500} y={410} start={ansAt} tex={gc(T`\dfrac{5}{32}`)} size={80} />
        <Chip x={1500} y={665} start={wf(scene, 7, 'choice')} color={OK} size={52}>Answer: C</Chip>
      </Win>
      <ChoiceRow x={300} y={735} start={L(7)} greenAt={wf(scene, 7, 'choice')} />
      <Chime start={lineEnd(scene, 7) + 0} />
    </>
  );
};

// ---------- solution 2: list the outputs ----------
const P2: Record<string, [number, number]> = { '1': [520, 560], '2': [170, 740], '3': [400, 740], '4': [700, 740] };
const Tray: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: 190, width: 760, height: 150, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 28, background: '#fff', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center' }}>
      <span style={{ marginLeft: 26, fontSize: 52, fontWeight: 900, color: VIO }}>outputs</span>
    </div>
  );
};
const SlotRow: React.FC<{ y: number; slots: [string, string, number][]; end?: number }> = ({ y, slots, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {slots.map(([t, col, s], i) => (
        <div key={i} style={{ opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})`, background: '#fff', border: `5px solid ${col}`, color: col, borderRadius: 24, padding: '8px 28px', fontSize: 52, fontWeight: 900 }}>{t}</div>
      ))}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const trayStart = wf(scene, 0, 'set');
  const tn = (id: string, x: number, label: string, start: number, extra: Partial<GN> = {}): GN => ({ id, x, y: 265, label, r: 40, start, ...extra });
  const tHub = (start: number) => tn('t1', 540, '1', start, { hub: true });
  const tOut = (id: string, label: string, start: number) => tn(id, 720, label, start);
  const nodesAll = (start: number, op: Record<string, number> = {}): GN[] =>
    ['1', '2', '3', '4'].map((id) => ({ id, x: P2[id][0], y: P2[id][1], label: id, r: id === '1' ? 44 : 40, hub: id === '1', start, op: op[id] }));
  const sortAt = wf(scene, 0, 'sort');
  const outAt = wf(scene, 0, 'set');
  const sample: GA[] = [
    { a: '1', b: '1', start: sortAt, color: GRN },
    { a: '4', b: '1', start: sortAt + 8, color: VIO },
    { a: '3', b: '1', start: sortAt + 16, color: VIO },
    { a: '2', b: '3', start: sortAt + 24, color: VIO },
  ];
  const allHub: GA[] = [
    { a: '1', b: '1', start: 0, color: GRN, dur: 1 },
    { a: '2', b: '1', start: 0, color: VIO, dur: 1 },
    { a: '3', b: '1', start: 0, color: VIO, dur: 1 },
    { a: '4', b: '1', start: 0, color: VIO, dur: 1 },
  ];
  // L6 toggles of the last two numbers (2 and 4): hub or the other output (3)
  const tg0 = wf(scene, 5, 'pick');
  const combos: [string, string][] = [['1', '1'], ['1', '3'], ['3', '1'], ['3', '3']];
  const tgA: GA[] = [];
  combos.forEach(([t2, t4], k) => {
    const s0 = tg0 + k * 22;
    const e0 = k === 3 ? INF : s0 + 22;
    tgA.push({ a: '2', b: t2, start: s0, end: e0, color: AMB, dur: 8 });
    tgA.push({ a: '4', b: t4, start: s0, end: e0, color: AMB, dur: 8 });
  });
  const base6: GA[] = [{ a: '1', b: '1', start: 0, color: GRN, dur: 1 }, { a: '3', b: '1', start: 0, color: VIO, dur: 1 }];
  const sIs = wf(scene, 6, 'is', 0, 0, 0);
  return (
    <>
      {/* L1-L2: sample function, outputs tray */}
      <Win from={0} to={L(2)}>
        <Tray start={trayStart} />
        <Graph nodes={[tHub(outAt), tOut('t3', '3', outAt + 10)]} arrows={[]} />
        <Graph nodes={nodesAll(0)} arrows={sample} />
        <Eq x={1000} y={220} start={outAt + 10} tex={T`\text{outputs} = \{1, 3\}`} size={68} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Graph nodes={[{ id: '2', x: P2['2'][0], y: P2['2'][1], label: '2', start: 0, glow: wf(scene, 1, 'pointer'), glowColor: AMB }]} arrows={[]} />
        <Label x={P2['2'][0]} y={P2['2'][1] + 56} start={wf(scene, 1, 'pointer')} center size={52} color="#b9770e">pointer</Label>
        <Label x={1000} y={380} start={wf(scene, 1, 'second')} size={52} w={820}>a 2nd output needs a pointer that isn't an output</Label>
      </Win>
      {/* L3: five slots */}
      <Win from={L(2)} to={L(3)}>
        <SlotRow y={560} slots={[
          ['hub', '#b9770e', wf(scene, 2, 'two')],
          ['out', VIO, wf(scene, 2, 'extra')],
          ['out', VIO, wf(scene, 2, 'outputs')],
          ['ptr', GRN, wf(scene, 2, 'need')],
          ['ptr', GRN, wf(scene, 2, 'need', 0, 8)],
        ]} />
        <EqSplit x={1000} y={200} parts={[[T`1 + 2 + 2`, wf(scene, 2, 'two')], [T`= 5`, wf(scene, 2, 'five')]]} size={72} />
        <Eq x={1000} y={320} start={wf(scene, 2, 'most')} tex={rc(T`5 > 4`)} size={72} />
        <XMark x={1010} y={592} start={wf(scene, 2, 'five', 0, 10)} size={90} />
        <Chip x={1000} y={420} start={wf(scene, 2, 'one')} color={GRN} soft size={52}>at most 1 extra output</Chip>
      </Win>
      {/* L4: one output */}
      <Win from={L(3)} to={L(4)}>
        <Tray start={0} />
        <Graph nodes={[tHub(0)]} arrows={[]} />
        <Graph nodes={nodesAll(0)} arrows={allHub} />
        <EqSplit x={1000} y={220} parts={[[T`1 \text{ output}`, wf(scene, 3, 'one')], [T`\to 4 \text{ functions}`, wf(scene, 3, 'four')]]} size={68} lastColor={OK} />
      </Win>
      {/* L5: two outputs, hub + other */}
      <Win from={L(4)} to={L(5)}>
        <Tray start={0} />
        <Graph nodes={[tHub(0), tOut('t3', '3', wf(scene, 4, 'three'))]} arrows={[]} />
        <Label x={540} y={348} start={wf(scene, 4, 'hub')} center size={52} color="#b9770e">hub</Label>
        <Label x={720} y={348} start={wf(scene, 4, 'other')} center size={52} color={VIO}>other</Label>
        <Graph nodes={nodesAll(0, { '2': 0.3, '4': 0.3 })} arrows={[{ a: '1', b: '1', start: 0, color: GRN, dur: 1 }, { a: '3', b: '1', start: 0, color: VIO, dur: 1 }]} />
        <EqSplit x={1000} y={220} parts={[[T`4`, wf(scene, 4, 'four')], [T`\times 3`, wf(scene, 4, 'three')], [T`= 12`, wf(scene, 4, 'twelve')]]} size={72} />
        <Label x={1000} y={340} start={wf(scene, 4, 'twelve')} size={52}>12 (hub, other) pairs</Label>
      </Win>
      {/* L6: last two pick */}
      <Win from={L(5)} to={L(6)}>
        <Tray start={0} />
        <Graph nodes={[tHub(0), tOut('t3', '3', 0)]} arrows={[]} />
        <Graph nodes={nodesAll(0)} arrows={[...base6, ...tgA]} />
        <Label x={1000} y={220} start={wf(scene, 5, 'last')} size={52} w={820}>the last two each pick: the hub, or the other output</Label>
      </Win>
      {/* L7: 2 x 2 - 1 */}
      <Win from={L(6)} to={L(7)}>
        <Tray start={0} />
        <Graph nodes={[tHub(0), tOut('t3', '3', 0)]} arrows={[]} />
        <Graph nodes={nodesAll(0)} arrows={allHub} />
        <XMark x={400} y={640} start={wf(scene, 6, 'but')} size={110} />
        <EqSplit x={1000} y={200} parts={[[T`2 \times 2`, wf(scene, 6, 'times')], [T`= 4`, sIs]]} size={72} />
        <Label x={1000} y={320} start={wf(scene, 6, 'least')} size={52} color={RED} w={820}>both pick the hub: not allowed</Label>
        <EqSplit x={1000} y={450} parts={[[T`4 - 1`, wf(scene, 6, 'minus')], [T`= 3`, wf(scene, 6, 'is', 0, 0, 1)]]} size={72} lastColor={OK} />
      </Win>
      {/* L8: 36 + 4 = 40 */}
      <Win from={L(7)} to={L(8)}>
        <Chip x={140} y={230} start={wf(scene, 7, 'thirty-six')} color={VIO} soft size={52}>2 outputs: 36</Chip>
        <Chip x={140} y={350} start={wf(scene, 7, 'four')} color={GRN} soft size={52}>1 output: 4</Chip>
        <EqSplit x={1000} y={200} parts={[[T`12 \times 3`, wf(scene, 7, 'twelve')], [T`= 36`, wf(scene, 7, 'thirty-six')]]} size={72} />
        <EqSplit x={1000} y={320} parts={[[T`36 + 4`, wf(scene, 7, 'plus')], [T`= 40`, wf(scene, 7, 'forty')]]} size={72} lastColor={OK} />
        <XMark x={1500} y={350} start={wf(scene, 7, 'forty', 0, 8)} size={80} color={OK} />
        <Label x={140} y={500} start={wf(scene, 7, 'forty')} size={64} color={OK}>40 functions</Label>
      </Win>
      {/* L9: tip */}
      <Win from={L(8)} to={INF}>
        <Card x={260} y={330} w={1400} h={300} start={L(8)} color={GRN} />
        <Label x={320} y={380} start={L(8) + 6} size={56} w={1280}>Pick this route when a problem asks which values a function can take.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const top = (k: number, letter: string, a: string, b: string, num: string, fracA: string, fracB: string, col: string) => (
    <>
      <Card x={100} y={150} w={1720} h={210} start={L(2 * k)} />
      <Chip x={150} y={215} start={wf(scene, 2 * k, 'choice')} color={RED} size={64}>{letter}</Chip>
      <EqSplit x={330} y={180} parts={[[fracA, wf(scene, 2 * k, a)], [T`= ${fracB}`, wf(scene, 2 * k, b)]]} size={72} color={col} />
    </>
  );
  void top;
  const tops: [string, string, string, string][] = [
    ['A', T`\dfrac{1}{16}`, T`\dfrac{16}{256}`, ''],
    ['B', T`\dfrac{1}{8}`, T`\dfrac{32}{256}`, ''],
    ['D', T`\dfrac{3}{16}`, T`\dfrac{48}{256}`, ''],
    ['E', T`\dfrac{1}{4}`, T`\dfrac{64}{256}`, ''],
  ];
  const win = (k: number, children: React.ReactNode) => (
    <Win from={L(2 * k)} to={k < 3 ? L(2 * k + 2) : INF}>
      <Card x={100} y={150} w={1720} h={210} start={L(2 * k)} />
      <Chip x={150} y={215} start={wf(scene, 2 * k, 'choice')} color={RED} size={64}>{tops[k][0]}</Chip>
      <EqSplit x={330} y={175} parts={[[tops[k][1], wf(scene, 2 * k, 'over', -1 + 1)], [T`= ${tops[k][2]}`, wf(scene, 2 * k, 'out')]]} size={72} />
      {children}
    </Win>
  );
  const w1 = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      {win(0, <>
        <Label x={160} y={400} start={w1(1, 'skipped')} size={56} color={RED}>skipped case 2</Label>
        <EqSplit x={160} y={500} parts={[[T`1`, w1(1, 'one')], [T`+ 3`, w1(1, 'plus')], [T`= 4`, w1(1, 'is')]]} size={72} />
        <EqSplit x={160} y={610} parts={[[T`4 \times 4`, w1(1, 'times')], [T`= 16`, w1(1, 'hubs')]]} size={72} />
        <XMark x={1700} y={255} start={w1(1, 'hubs', 0, 8)} size={100} />
      </>)}
      {win(1, <>
        <Label x={160} y={400} start={w1(3, 'forgot')} size={56} color={RED}>case 3: forgot to pick ring 1</Label>
        <EqSplit x={160} y={500} parts={[[T`1`, w1(3, 'one', 0, 0, 1)], [T`+ 6`, w1(3, 'plus', 0, 0, 0)], [T`+ 1`, w1(3, 'plus', 0, 0, 1)], [T`= 8`, w1(3, 'times')]]} size={72} />
        <EqSplit x={160} y={610} parts={[[T`8 \times 4`, w1(3, 'times')], [T`= 32`, w1(3, 'times four', 1, 10)]]} size={72} />
        <XMark x={1700} y={255} start={w1(3, 'times four', 1, 12)} size={100} />
      </>)}
      {win(2, <>
        <Label x={160} y={400} start={w1(5, 'skipped')} size={56} color={RED}>skipped the − 1 and the + 4</Label>
        <EqSplit x={160} y={500} parts={[[T`12`, w1(5, 'twelve')], [T`\times 4`, w1(5, 'times')], [T`= 48`, w1(5, 'times four', 1, 10)]]} size={72} />
        <XMark x={1700} y={255} start={w1(5, 'times four', 1, 12)} size={100} />
      </>)}
      {win(3, <>
        <Graph
          nodes={[
            { id: '2', x: 360, y: 600, label: '2', start: w1(7, 'two') },
            { id: '3', x: 700, y: 600, label: '3', start: w1(7, 'three', 0, 0, 1) },
            { id: '4', x: 1040, y: 600, label: '4', start: w1(7, 'four') },
            { id: '1', x: 1380, y: 600, label: '1', r: 46, hub: true, start: w1(7, 'to', 0, 0, 2) },
          ]}
          arrows={[
            { a: '2', b: '3', start: w1(7, 'three', 0, 0, 1), color: RED },
            { a: '3', b: '4', start: w1(7, 'four'), color: RED },
            { a: '4', b: '1', start: w1(7, 'one'), color: RED },
            { a: '1', b: '1', start: w1(7, 'to', 0, 0, 2), color: GRN },
          ]}
        />
        <Chip x={160} y={400} start={w1(7, 'three')} color={RED} size={56}>3 steps</Chip>
        <XMark x={1700} y={255} start={w1(7, 'one', 0, 10)} size={100} />
      </>)}
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; start?: number }> = ({ x, y, w, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      <Tex tex={T`f : \{1, 2, 3\} \to \{1, 2, 3\}`} size={56} />, chosen at random. What is the chance that <Tex tex="f(f(x))" size={56} /> is the same for every <Tex tex="x" size={56} />?
    </div>
  );
};
const VDots: GN[] = [
  { id: '1', x: 1500, y: 700, label: '1', start: 0 },
  { id: '2', x: 1640, y: 700, label: '2', start: 0 },
  { id: '3', x: 1780, y: 700, label: '3', start: 0 },
];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={160} y={200} w={1600} start={wf(scene, 0, 'now')} />
    <Graph
      nodes={[
        { id: '1', x: 760, y: 620, label: '1', start: wf(scene, 0, 'one') },
        { id: '2', x: 960, y: 620, label: '2', start: Math.round((wf(scene, 0, 'one') + wf(scene, 0, 'three')) / 2) },
        { id: '3', x: 1160, y: 620, label: '3', start: wf(scene, 0, 'three') },
      ]}
      arrows={[]}
    />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={200} w={1300} />
    <Graph nodes={[{ id: '1', x: 560, y: 560, label: '1' }, { id: '2', x: 760, y: 560, label: '2' }, { id: '3', x: 960, y: 560, label: '3' }]} arrows={[]} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);
void VDots;

const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const a = wf(scene, 0, 'both'), b = wf(scene, 0, 'or'), c = wf(scene, 0, 'other');
  const hubsX = [200, 420, 640];
  const hubN: GN[] = hubsX.map((x, i) => ({ id: 'h' + i, x, y: 420, label: String(i + 1), r: 40, hub: true, start: wf(scene, 1, 'hubs') }));
  return (
    <>
      <Win from={0} to={L(1)}>
        <Rings start={a - 4} end={L(1)} l1={a} l2={b + 10} />
        <Pic spec={{ r1: ['2', '3'], r2: [] }} from={a} to={b} />
        <Pic spec={{ r1: ['3'], r2: [['2', '3', 0]] }} from={b} to={c} />
        <Pic spec={{ r1: ['2'], r2: [['3', '2', 0]] }} from={c} to={L(1)} />
        <EqSplit x={1000} y={260} parts={[[T`1`, a], [T`+ 2`, wf(scene, 0, 'two')], [T`= 3`, wf(scene, 0, 'three')]]} size={76} lastColor={OK} />
        <Label x={1000} y={170} start={a} size={52}>(a) both point at the hub</Label>
        <Label x={1000} y={380} start={b} size={52}>(b) 2 → 3 → hub</Label>
        <Label x={1000} y={460} start={c} size={52}>(c) 3 → 2 → hub</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Graph nodes={hubN} arrows={[]} />
        {hubsX.map((x, i) => <Label key={i} x={x} y={510} start={wf(scene, 1, 'hubs')} center size={56} color={OK}>3</Label>)}
        <EqSplit x={1000} y={200} parts={[[T`3 \times 3`, wf(scene, 1, 'three')], [T`= 9`, wf(scene, 1, 'nine')]]} size={76} />
        <EqSplit x={1000} y={320} parts={[[T`3^3`, wf(scene, 1, 'out')], [T`= 27`, wf(scene, 1, 'twenty-seven')]]} size={76} />
        <Chip x={1000} y={450} start={wf(scene, 1, 'chance')} color={VIO} soft size={72}>?</Chip>
      </Win>
      <Win from={L(2)} to={INF}>
        <EqSplit x={960} y={330} center parts={[[T`\dfrac{9}{27} =`, L(2)], [gc(T`\dfrac{1}{3}`), wf(scene, 2, 'one')]]} size={130} />
      </Win>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const { nodes, arrows } = picture({ r1: ['3', '4'], r2: [['2', '3', 0]] }, 0);
  return (
    <>
      <Rings start={0} l1={6} l2={10} />
      <Graph nodes={nodes} arrows={arrows} />
      <Label x={1000} y={260} start={wf(scene, 0, 'two')} size={60} color={GRN} w={820}>Two steps always meet ⇒ every output points straight at the hub.</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Draw four dots tonight and test some arrows in two steps. Have a great week!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rings': SolRings,
  'sol1-list': SolList,
  'sol2-outputs': Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the four dots with the non-example arrows and a big "?". No answer, no choices, no hub.
const TP: Record<string, [number, number]> = { '1': [130, 110], '2': [530, 110], '3': [530, 450], '4': [130, 450] };
const TArrow: React.FC<{ a: string; b: string; col?: string }> = ({ a, b, col = VIO }) => {
  const [ax, ay] = TP[a], [bx, by] = TP[b];
  const L2 = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L2, uy = (by - ay) / L2;
  const sx = ax + ux * 72, sy = ay + uy * 72, ex = bx - ux * 72, ey = by - uy * 72;
  const hx = ex - ux * 36, hy = ey - uy * 36;
  return (
    <>
      <line x1={sx} y1={sy} x2={hx} y2={hy} stroke={col} strokeWidth={14} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${hx - uy * 22},${hy + ux * 22} ${hx + uy * 22},${hy - ux * 22}`} fill={col} />
    </>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Two Hops,', <span key="u" style={{ color: RED }}>One Spot?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      {NONEX.map(([a, b]) => <TArrow key={a + b} a={a} b={b} />)}
      {Object.entries(TP).map(([id, [x, y]]) => (
        <g key={id}>
          <circle cx={x} cy={y} r={62} fill="#fff" stroke={INK} strokeWidth={8} />
          <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={84} fontWeight={900} fill={INK}>{id}</text>
        </g>
      ))}
      <circle cx={330} cy={280} r={82} fill={AMB} stroke="#fff" strokeWidth={8} />
      <text x={330} y={286} textAnchor="middle" dominantBaseline="central" fontSize={130} fontWeight={900} fill="#fff">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
