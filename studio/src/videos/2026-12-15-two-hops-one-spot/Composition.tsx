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
const INTRO_POS: Record<string, [number, number]> = { '1': [760, 300], '2': [1160, 300], '3': [1160, 700], '4': [760, 700] };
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
      <div style={{ position: 'absolute', left: 960, top: 800, transform: 'translateX(-50%)', opacity: ease(f, 0, 12), whiteSpace: 'nowrap', background: C.card, border: `4px solid ${C.line}`, borderRadius: 999, padding: '6px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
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
        <XMark key={i} x={1380} y={235 + i * 100} start={goal + 6 + i * 6} size={64} />
      ))}
      <Chip x={1000} y={640} start={goal} color={GRN} soft size={50}>Goal: every start ends on ONE shared spot</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1280} />
    <ChoiceRow x={60} y={620} />
    <Graph nodes={sqNodes({ '1': [980, 650], '2': [1180, 650], '3': [1180, 780], '4': [980, 780] }, 44 - 8)} arrows={sqArrows([0, 0, 0, 0], 1)} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: hub + rings ----------
const SQ: Record<string, [number, number]> = { '1': [320, 255], '2': [720, 255], '3': [720, 655], '4': [320, 655] };
const GOOD: [string, string][] = [['1', '1'], ['4', '1'], ['3', '1'], ['2', '3']];

const HubLabel: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Label x={CX - 74} y={CY - 100 + 54} start={start} end={end} size={52} color="#b9770e" weight={900} center>hub</Label>
);

const SolRings: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const hubAt = wf(scene, 1, 'hub');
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
        <Rings start={L(5)} l1={wf(scene, 5, 'one'), 0 + wf(scene, 5, 'one')} l2={wf(scene, 5, 'two')} />
        <Graph nodes={nodes} arrows={arrows} />
        <HubLabel start={hubAt + 8} end={L(4)} />
        <Chip x={1000} y={200} start={wf(scene, 1, 'hub')} end={L(5)} color={AMB} soft size={50}>every two-step trip ends here</Chip>
        <Label x={1000} y={330} start={wf(scene, 2, 'lands on')} end={L(5)} size={56}>some number → landed on</Label>
        <Label x={1000} y={420} start={wf(scene, 2, 'one more')} end={L(5)} size={56}>landed on → next step</Label>
        <Chip x={1000} y={540} start={wf(scene, 3, 'straight')} end={L(5)} color={GRN} soft size={50}>landed on ⇒ points at the hub</Chip>
        <Chip x={1000} y={660} start={g5} end={L(5)} color={GRN} soft size={50}>the hub points to itself</Chip>
        {/* L6 */}
        <Eq x={1000} y={220} start={wf(scene, 5, 'ring one')} tex={T`\text{ring 1} \to \text{hub}`} size={64} />
        <Eq x={1000} y={330} start={wf(scene, 5, 'two points')} tex={T`\text{ring 2} \to \text{ring 1}`} size={64} />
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
