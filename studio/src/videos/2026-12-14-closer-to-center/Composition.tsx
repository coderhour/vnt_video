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

export const SLUG = '2026-12-14-closer-to-center';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const ORA = '#f59e0b';
const MET = '#8d9ab3';
const GREYF = '#dcdfe9'; // flat "taken" grey (opaque, so nothing stacks)

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (from words.json, whisper-aligned). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- geometry ----------
type G = { ox: number; oy: number; s: number };
type Pt = [number, number];
const DEF: G = { ox: 180, oy: 775, s: 150 };
const P = (g: G, x: number, y: number): Pt => [g.ox + g.s * x, g.oy - g.s * y];
const pts = (g: G, a: Pt[]) => a.map(([x, y]) => P(g, x, y).join(',')).join(' ');
const lerpG = (a: G, b: G, k: number): G => ({ ox: a.ox + (b.ox - a.ox) * k, oy: a.oy + (b.oy - a.oy) * k, s: a.s + (b.s - a.s) * k });

const A_: Pt = [0, 0], B_: Pt = [4, 0], C_: Pt = [4, 4], D_: Pt = [0, 4], O_: Pt = [2, 2], M_: Pt = [2, 4];
const TILT: Pt[] = [[2, 0], [4, 2], [2, 4], [0, 2]];
const PENT: Pt[] = [[2, 0], [4, 2], [3, 3], [1, 3], [0, 2]];
const TRI_A: Pt[] = [[0, 0], [2, 0], [0, 2]];
const TRI_B: Pt[] = [[4, 0], [2, 0], [4, 2]];
const TRI_C: Pt[] = [[4, 4], [4, 2], [2, 4]];
const TRI_D: Pt[] = [[0, 4], [2, 4], [0, 2]];
const TIP_TOP: Pt[] = [[1, 3], [3, 3], [2, 4]];
const TIP_R: Pt[] = [[3, 1], [3, 3], [4, 2]];
const TIP_BOT: Pt[] = [[1, 1], [3, 1], [2, 0]];
const TIP_L: Pt[] = [[1, 1], [1, 3], [0, 2]];
const ORLA: Pt = [3.1, 1.2];

// ---------- SVG primitives (frame-driven; every one sits inside an <svg>) ----------
const Poly: React.FC<{ g: G; p: Pt[]; fill?: string; fo?: number; stroke?: string; sw?: number; start: number; end?: number; dash?: string; pulseAt?: number }> = ({
  g, p, fill = 'none', fo = 1, stroke, sw = 5, start, end = INF, dash, pulseAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  const pw = 1 + 1.4 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 36)));
  return <polygon points={pts(g, p)} fill={fill} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={sw * pw} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />;
};

const Seg: React.FC<{ g: G; a: Pt; b: Pt; start: number; end?: number; color?: string; sw?: number; dur?: number; dash?: string }> = ({
  g, a, b, start, end = INF, color = C.ink, sw = 6, dur = 16, dash,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const [x1, y1] = P(g, a[0], a[1]);
  const [x2, y2] = P(g, b[0], b[1]);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 8, 8)} />;
};

const Dot: React.FC<{ g: G; p: Pt; r?: number; fill: string; stroke?: string; sw?: number; start: number; end?: number }> = ({ g, p, r = 12, fill, stroke, sw = 4, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(g, p[0], p[1]);
  return <circle cx={x} cy={y} r={r * Math.min(1.2, pop(f, start))} fill={fill} stroke={stroke ?? 'none'} strokeWidth={sw} opacity={1 - ease(f, end - 8, 8)} />;
};

/** n short equal-length tick marks across the middle of segment a-b. */
const Tick: React.FC<{ g: G; a: Pt; b: Pt; start: number; n?: number; color?: string; end?: number }> = ({ g, a, b, start, n = 1, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = P(g, a[0], a[1]);
  const [x2, y2] = P(g, b[0], b[1]);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  return (
    <g stroke={color} strokeWidth={5} strokeLinecap="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 8, 8))}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 14;
        return <line key={i} x1={mx + ux * o + nx * 15} y1={my + uy * o + ny * 15} x2={mx + ux * o - nx * 15} y2={my + uy * o - ny * 15} />;
      })}
    </g>
  );
};

/** A double-headed measuring arrow a-b. */
const Span: React.FC<{ g: G; a: Pt; b: Pt; start: number; end?: number; color?: string }> = ({ g, a, b, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = P(g, a[0], a[1]);
  const [x2, y2] = P(g, b[0], b[1]);
  const p = ease(f, start, 14);
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const ex = x1 + dx * p, ey = y1 + dy * p;
  return (
    <g stroke={color} strokeWidth={5} strokeLinecap="round" fill="none" opacity={1 - ease(f, end - 8, 8)}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} />
      <line x1={x1 + nx * 14} y1={y1 + ny * 14} x2={x1 - nx * 14} y2={y1 - ny * 14} />
      <line x1={ex + nx * 14} y1={ey + ny * 14} x2={ex - nx * 14} y2={ey - ny * 14} />
    </g>
  );
};

/** Orla's orange dot (drops in, bounces) + faint dashed lines to O, M and the four corners. */
const Orla: React.FC<{ g: G; start: number; pulseAt?: number; fade?: number; to?: Pt[] }> = ({ g, start, pulseAt = INF, fade = 1, to = [O_, M_, A_, B_, C_, D_] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = P(g, ORLA[0], ORLA[1]);
  const p = pop(f, start);
  const dy = (1 - p) * -380;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 40)));
  return (
    <g opacity={fade}>
      {to.map((q, i) => {
        const [qx, qy] = P(g, q[0], q[1]);
        return <line key={i} x1={x} y1={y} x2={qx} y2={qy} stroke={ORA} strokeWidth={4} strokeDasharray="10 10" opacity={0.75 * pl} />;
      })}
      <circle cx={x} cy={y + dy} r={16} fill={ORA} stroke="#fff" strokeWidth={3} />
    </g>
  );
};

// ---------- HTML text primitives ----------
const INF_ = INF;
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF_, tex, size = 60, color = C.ink, center = false,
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
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF_,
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
  x, y, start, end = INF_, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; italic?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF_, size = 48, color = C.ink, weight = 800, center = true, w, italic = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF_ }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF_, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Italic violet point letter (inline in prose). */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- the square figure ----------
const LAB: Record<string, Pt> = { A: [-46, 46], B: [46, 46], C: [50, -4], D: [-50, -4], M: [0, -52], O: [42, 38] };
type FigProps = {
  g: G; raceAt?: number; blink?: number[]; blinkMids?: number; pulseO?: number; pulseM?: number; dimFrom?: number; keep?: string;
  fs?: number; side4?: [number, number]; mids?: boolean; hideM?: boolean; opacity?: number; children?: React.ReactNode;
};
const RIV: Record<string, Pt> = { A: A_, B: B_, C: C_, D: D_, M: M_ };
const Fig: React.FC<FigProps> = ({ g, raceAt = INF, blink = [], blinkMids = INF, pulseO = INF, pulseM = INF, dimFrom = INF, keep, fs = 48, side4, mids = false, hideM = false, opacity = 1, children }) => {
  const f = useCurrentFrame();
  const race = f >= raceAt;
  const sp = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 26)));
  const dim = (id: string) => (keep && id !== keep ? 1 - 0.72 * ease(f, dimFrom, 12) : 1);
  const ids = ['A', 'B', 'C', 'D', 'M'];
  const [x0, y0] = P(g, 0, 0);
  const [x1, y1] = P(g, 4, 4);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#fff" />
        {children}
        <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        {ids.map((id, i) => {
          if (id === 'M' && !mids && !true) return null;
          const q = RIV[id];
          const [x, y] = P(g, q[0], q[1]);
          const b = id === 'M' ? Math.max(sp(blink[4] ?? INF), sp(blinkMids)) : sp(blink[i] ?? INF);
          const isM = id === 'M';
          const ring = race || mids && isM;
          return (
            <g key={id} opacity={dim(id)}>
              {b > 0.02 && <circle cx={x} cy={y} r={20 + 26 * b} fill="none" stroke={AMB} strokeWidth={6} opacity={b} />}
              {ring ? <circle cx={x} cy={y} r={14 + 5 * b} fill="#fff" stroke={RED} strokeWidth={6} /> : <circle cx={x} cy={y} r={(isM ? 14 : 11) + 5 * b} fill={isM ? VIO : '#55607a'} />}
            </g>
          );
        })}
        {mids && [[2, 0], [4, 2], [0, 2]].map(([mx, my], i) => {
          const [x, y] = P(g, mx, my);
          const b = sp(blinkMids);
          return (
            <g key={i}>
              {b > 0.02 && <circle cx={x} cy={y} r={20 + 26 * b} fill="none" stroke={AMB} strokeWidth={6} opacity={b} />}
              <circle cx={x} cy={y} r={14 + 5 * b} fill="#fff" stroke={RED} strokeWidth={6} />
            </g>
          );
        })}
        {(() => {
          const [x, y] = P(g, 2, 2);
          const b = sp(pulseO);
          return (
            <g>
              {b > 0.02 && <circle cx={x} cy={y} r={22 + 22 * b} fill="none" stroke={GRN} strokeWidth={6} opacity={b} />}
              <circle cx={x} cy={y} r={16 + 6 * b} fill={GRN} stroke="#fff" strokeWidth={3} />
            </g>
          );
        })()}
        {pulseM < INF && (() => {
          const [x, y] = P(g, 2, 4);
          const b = sp(pulseM);
          return b > 0.02 ? <circle cx={x} cy={y} r={22 + 22 * b} fill="none" stroke={VIO} strokeWidth={6} opacity={b} /> : null;
        })()}
      </svg>
      {['A', 'B', 'C', 'D', 'M', 'O'].map((id) => {
        if (id === 'M' && hideM) return null;
        const q = id === 'O' ? O_ : RIV[id];
        const [x, y] = P(g, q[0], q[1]);
        const o = LAB[id];
        return (
          <div key={id} style={{ position: 'absolute', left: x + o[0], top: y + o[1], transform: 'translate(-50%, -50%)', fontSize: fs, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: 1, opacity: id === 'O' ? 1 : dim(id) }}>{id}</div>
        );
      })}
      {side4 && f >= side4[0] && f < side4[1] && (
        <div style={{ position: 'absolute', left: P(g, 2, 0)[0], top: P(g, 2, 0)[1] + 50, transform: 'translate(-50%, -50%)', fontSize: fs, fontWeight: 900, opacity: ease(f, side4[0], 8) * (1 - ease(f, side4[1] - 7, 7)) }}>4</div>
      )}
    </div>
  );
};

/** The figure's SVG overlay in the same coordinates (for pieces that must sit above the dots, e.g. crosses). */
const Over: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** Text at a figure point (HTML, centred). */
const PL: React.FC<{ g: G; p: Pt; dx?: number; dy?: number; start: number; end?: number; size?: number; color?: string; italic?: boolean; children: React.ReactNode }> = ({ g, p, dx = 0, dy = 0, start, end = INF_, size = 48, color = C.ink, italic = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(g, p[0], p[1]);
  return (
    <div style={{ position: 'absolute', left: x + dx, top: y + dy, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, start))})`, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, fontStyle: italic ? 'italic' : 'normal', color, opacity: (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

// ---------- the question card and the five choices (no letters: A-D are points) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const q = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Square <V>ABCD</V> has {mk(q(0), 'side length 4')}, {mk(q(1), <>center <V>O</V></>)}, and <V>M</V> is the {mk(q(2), <>midpoint of side <V>CD</V></>)}. A point is {mk(q(3), 'chosen at random')} inside the square. What is the probability that it is {mk(q(4), <>closer to <V>O</V> than to each of <V>A</V>, <V>B</V>, <V>C</V>, <V>D</V> and <V>M</V></>)}?
    </div>
  );
};
const FR = [T`\dfrac{3}{8}`, T`\dfrac{7}{16}`, T`\dfrac{1}{2}`, T`\dfrac{9}{16}`, T`\dfrac{5}{8}`];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; gap?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {FR.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontWeight: 800, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />{green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 115, width: 300, height: 230, borderRadius: 60, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <Tex tex={tex} size={84} color="#fff" />
    </div>
  );
};

// ---------- intro ----------
const GI: G = { ox: 660, oy: 775, s: 150 };
const Intro: SceneComponent = ({ scene }) => {
  const dot = 14;
  return (
    <>
      <Fig g={GI} side4={[0, INF]}>
        <Orla g={GI} start={dot} pulseAt={dot + 26} />
      </Fig>
      <PL g={GI} p={ORLA} dx={62} dy={-6} start={dot + 10} color="#b8741a" size={48}>Orla</PL>
      <Chip x={1500} y={430} center start={wf(scene, 0, 'can you')} color={VIO} size={64}>Can you?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = lerpG(GI, DEF, k);
  const pulses = [wf(scene, 3, 'three over eight'), wf(scene, 3, 'seven over sixteen'), wf(scene, 3, 'one over two'), wf(scene, 3, 'nine over sixteen'), wf(scene, 3, 'five over eight')];
  const blink = [wf(scene, 2, 'a'), wf(scene, 2, 'b'), wf(scene, 2, 'c'), wf(scene, 2, 'd'), wf(scene, 2, 'm')];
  const rv = at(scene, 2, 0.1); // rival ring style stays plain until the next scene
  void rv;
  return (
    <>
      <Fig g={g} blink={blink} pulseO={wf(scene, 0, 'center o')} pulseM={wf(scene, 1, 'point m')} side4={[0, INF]}>
        <Orla g={g} start={-30} fade={1 - ease(f, 4, 18)} />
      </Fig>
      <QCard x={860} y={150} w={1000} m={[wf(scene, 0, 'side four'), wf(scene, 0, 'center o'), wf(scene, 1, 'midpoint of side'), wf(scene, 1, 'chosen at random'), wf(scene, 2, 'closer to')]} />
      <ChoiceRow x={880} y={640} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const race = wf(scene, 0, 'five rivals');
  return (
    <>
      <Fig g={DEF} raceAt={race} side4={[0, INF]} />
      <Chip x={900} y={190} start={race} color={RED} soft size={56}>5 rivals</Chip>
      <Chip x={900} y={300} start={wf(scene, 0, 'four corners')} color={RED} soft size={50}>4 corners</Chip>
      <Chip x={1260} y={300} start={wf(scene, 0, 'm')} color={VIO} soft size={50}>M</Chip>
      <Chip x={600} y={405} start={race + 14} color={GRN} size={50}>us</Chip>
      <Label x={900} y={470} start={wf(scene, 1, 'we want')} center={false} size={56} color={GRN}>Goal:</Label>
      <Chip x={900} y={555} start={wf(scene, 1, 'beats all')} color={GRN} soft size={50}>area where O beats all 5</Chip>
      <Chip x={900} y={660} start={wf(scene, 1, 'whole square')} color={VIO} soft size={50}>÷ area of the whole square</Chip>
    </>
  );
};

// ---------- pause 1 ----------
const GS: G = { ox: 100, oy: 640, s: 90 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GS} raceAt={0} />
    <QCard x={560} y={150} w={830} />
    <ChoiceRow x={570} y={665} size={56} gap={12} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one race, O against A ----------
const Corner: SceneComponent = ({ scene }) => {
  const r0 = wf(scene, 0, 'one race');
  const halfAt = wf(scene, 2, 'right angle');
  const eq = wf(scene, 3, 'equally far');
  const side = wf(scene, 3, "o's side");
  const mids = wf(scene, 4, 'midpoints');
  const S: Pt = [1.5, 0.5];
  const O_SIDE: Pt[] = [[2, 0], [4, 0], [4, 4], [0, 4], [0, 2]];
  const ra = P(DEF, 1, 1);
  const k = 30; // right angle mark
  const u: Pt = [k / Math.SQRT2, -k / Math.SQRT2]; // toward O
  const v: Pt = [k / Math.SQRT2, k / Math.SQRT2]; // along the line toward (2,0)
  return (
    <>
      <Fig g={DEF} raceAt={0} dimFrom={r0} keep="A">
        <Poly g={DEF} p={O_SIDE} fill={GRN} fo={0.12} start={side} />
        <Poly g={DEF} p={TRI_A} fill={GREYF} start={side} />
        <Seg g={DEF} a={O_} b={A_} start={wf(scene, 1, 'segment')} dur={40} color={MET} sw={7} />
        <Seg g={DEF} a={[1, 1]} b={[2, 0]} start={wf(scene, 2, 'right angle', 0, -20)} dur={22} color={VIO} sw={8} />
        <Seg g={DEF} a={[1, 1]} b={[0, 2]} start={wf(scene, 2, 'right angle', 0, -20)} dur={22} color={VIO} sw={8} />
        <Seg g={DEF} a={S} b={O_} start={eq} dur={18} color={AMB} sw={6} dash="12 10" />
        <Seg g={DEF} a={S} b={A_} start={eq + 6} dur={18} color={AMB} sw={6} dash="12 10" />
        <Tick g={DEF} a={S} b={O_} start={eq + 24} color={AMB} n={2} />
        <Tick g={DEF} a={S} b={A_} start={eq + 24} color={AMB} n={2} />
        <Dot g={DEF} p={S} r={11} fill={AMB} stroke="#fff" start={eq} />
        <Dot g={DEF} p={[1, 1]} r={10} fill={C.ink} start={wf(scene, 1, 'mark')} />
        <Dot g={DEF} p={[2, 0]} r={13} fill={AMB} stroke="#fff" start={mids} />
        <Dot g={DEF} p={[0, 2]} r={13} fill={AMB} stroke="#fff" start={mids + 6} />
        <Tick g={DEF} a={A_} b={[2, 0]} start={mids + 8} />
        <Tick g={DEF} a={[2, 0]} b={B_} start={mids + 8} />
        <Tick g={DEF} a={A_} b={[0, 2]} start={mids + 14} />
        <Tick g={DEF} a={[0, 2]} b={D_} start={mids + 14} />
      </Fig>
      <Over>
        <RightAngle start={halfAt + 8} x={ra[0]} y={ra[1]} u={u} v={v} />
      </Over>
      <Chip x={900} y={190} start={wf(scene, 0, 'against corner')} color={VIO} size={56}>O vs A</Chip>
      <Chip x={900} y={300} start={wf(scene, 2, 'halfway line')} color={VIO} soft size={52}>the halfway line</Chip>
      <Chip x={900} y={410} start={eq} color={AMB} soft size={50}>same distance to O and A</Chip>
      <Chip x={900} y={520} start={side} color={GRN} soft size={50}>on O's side, O is closer</Chip>
      <Chip x={900} y={630} start={wf(scene, 4, 'two sides')} color={AMB} soft size={50}>midpoints of 2 sides</Chip>
    </>
  );
};
const RightAngle: React.FC<{ start: number; x: number; y: number; u: Pt; v: Pt }> = ({ start, x, y, u, v }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <polyline points={`${x + u[0]},${y + u[1]} ${x + u[0] + v[0]},${y + u[1] + v[1]} ${x + v[0]},${y + v[1]}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={ease(f, start, 8)} />;
};

// ---------- solution 1: the four corners, the tilted square ----------
const Diamond: SceneComponent = ({ scene }) => {
  const tA = wf(scene, 0, 'takes');
  const tB = wf(scene, 1, 'b'), tC = wf(scene, 1, 'c'), tD = wf(scene, 1, 'd');
  const tilt = wf(scene, 2, 'tilted');
  const eight = wf(scene, 3, 'eight');
  return (
    <>
      <Fig g={DEF} raceAt={0}>
        <Poly g={DEF} p={TILT} fill={GRN} fo={0.22} stroke={GRN} sw={8} start={tilt} />
        <Poly g={DEF} p={TRI_A} fill={GREYF} start={tA} />
        <Poly g={DEF} p={TRI_B} fill={GREYF} start={tB + 12} />
        <Poly g={DEF} p={TRI_C} fill={GREYF} start={tC + 12} />
        <Poly g={DEF} p={TRI_D} fill={GREYF} start={tD + 12} />
        <Seg g={DEF} a={[2, 0]} b={[0, 2]} start={-20} dur={1} color={VIO} sw={7} />
        <Seg g={DEF} a={[2, 0]} b={[4, 2]} start={tB} color={VIO} sw={7} />
        <Seg g={DEF} a={[4, 2]} b={[2, 4]} start={tC} color={VIO} sw={7} />
        <Seg g={DEF} a={[2, 4]} b={[0, 2]} start={tD} color={VIO} sw={7} />
        {[[2, 0], [4, 2], [2, 4], [0, 2]].map((q, i) => (
          <Dot key={i} g={DEF} p={q as Pt} r={13} fill={AMB} stroke="#fff" start={wf(scene, 2, 'midpoints') + i * 6} />
        ))}
      </Fig>
      <PL g={DEF} p={[-0.3, 1]} start={wf(scene, 0, 'legs two', 1) - 6} color={C.ink}>2</PL>
      <PL g={DEF} p={[1, -0.3]} start={wf(scene, 0, 'and two', 1) - 6} color={C.ink}>2</PL>
      <PL g={DEF} p={[2, 1.0]} start={eight} size={80} color={GRN}>8</PL>
      <EqSplit x={900} y={190} parts={[[T`\text{area} =`, wf(scene, 0, 'area')], [T`\dfrac{1}{2}`, wf(scene, 0, 'one over two')], [T`\times 2`, wf(scene, 0, 'times two')], [T`\times 2`, wf(scene, 0, 'times two', 0, 0, 1)], [T`= 2`, wf(scene, 0, 'which is two', 2)]]} />
      <Chip x={900} y={365} start={tilt} color={GRN} soft size={52}>a tilted square</Chip>
      <EqSplit x={900} y={490} parts={[[T`16`, wf(scene, 3, 'sixteen')], [T`- 4`, wf(scene, 3, 'minus four', 1)], [T`\times 2`, wf(scene, 3, 'of two', 1)], [T`= 8`, eight]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: the last rival, M ----------
const Mrace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tip = wf(scene, 2, 'above that');
  const slice = wf(scene, 2, 'slice');
  const l3 = at(scene, 3);
  const L2 = at(scene, 2);
  void f;
  return (
    <>
      <Fig g={DEF} raceAt={0} dimFrom={0} keep="M">
        <Poly g={DEF} p={TILT} fill={GRN} fo={0.22} stroke={GRN} sw={8} start={-20} />
        <Poly g={DEF} p={TRI_A} fill={GREYF} start={-20} />
        <Poly g={DEF} p={TRI_B} fill={GREYF} start={-20} />
        <Poly g={DEF} p={TRI_C} fill={GREYF} start={-20} />
        <Poly g={DEF} p={TRI_D} fill={GREYF} start={-20} />
        <Poly g={DEF} p={TIP_TOP} fill={VIO} fo={0.5} start={tip} end={slice + 10} />
        <Poly g={DEF} p={TIP_TOP} fill={GREYF} start={slice} />
        <Seg g={DEF} a={[0, 3]} b={[4, 3]} start={wf(scene, 1, 'halfway line')} dur={24} color={VIO} sw={7} />
        <Seg g={DEF} a={[2.25, 2]} b={[2.25, 4]} start={wf(scene, 1, 'two straight')} end={L2} dur={18} color={C.ink} />
        <Seg g={DEF} a={[1.75, 2]} b={[1.75, 3]} start={wf(scene, 1, 'one above')} end={L2} dur={14} color={C.ink} />
        <Seg g={DEF} a={[2, 3]} b={[2, 4]} start={wf(scene, 3, 'height one')} dur={14} color={AMB} sw={6} dash="10 8" />
      </Fig>
      <Chip x={900} y={190} start={wf(scene, 0, 'last rival')} color={VIO} size={56}>O vs M</Chip>
      <PL g={DEF} p={[2.6, 3.5]} start={wf(scene, 1, 'two straight')} end={L2} color={C.ink}>2</PL>
      <PL g={DEF} p={[1.45, 2.5]} start={wf(scene, 1, 'one above')} end={L2} color={C.ink}>1</PL>
      <PL g={DEF} p={[2, 3.37]} dx={0} dy={14} start={wf(scene, 2, 'm is closer')} end={l3} size={48} color={VIO} italic>M's</PL>
      <PL g={DEF} p={[2, 3]} dy={52} start={wf(scene, 3, 'base two', 1)} color={C.ink}>2</PL>
      <PL g={DEF} p={[2.18, 3.5]} start={wf(scene, 3, 'height one', 1)} color={C.ink} dx={26}>1</PL>
      <Chip x={900} y={300} start={wf(scene, 1, 'halfway line')} color={VIO} soft size={52}>level halfway line</Chip>
      <Chip x={900} y={410} start={wf(scene, 2, 'top tip')} color={RED} soft size={52}>slice off the top tip</Chip>
      <EqSplit x={900} y={540} parts={[[T`\text{area} =`, wf(scene, 3, 'area')], [T`\dfrac{1}{2}`, wf(scene, 3, 'one over two')], [T`\times 2`, wf(scene, 3, 'times two')], [T`\times 1`, wf(scene, 3, 'times one')], [T`= 1`, wf(scene, 3, 'which is one', 2)]]} />
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  const L3 = at(scene, 2);
  return (
    <>
      <Fig g={DEF} raceAt={0}>
        <Poly g={DEF} p={PENT} fill={GRN} fo={0.25} stroke={GRN} sw={8} start={-20} pulseAt={4} />
        <Poly g={DEF} p={TRI_A} fill={GREYF} start={-20} />
        <Poly g={DEF} p={TRI_B} fill={GREYF} start={-20} />
        <Poly g={DEF} p={TRI_C} fill={GREYF} start={-20} />
        <Poly g={DEF} p={TRI_D} fill={GREYF} start={-20} />
        <Poly g={DEF} p={TIP_TOP} fill={GREYF} start={-20} />
      </Fig>
      <EqSplit x={900} y={170} size={72} parts={[[T`8`, wf(scene, 0, 'eight minus')], [T`- 1`, wf(scene, 0, 'eight minus one', 2)], [T`= 7`, L3]]} lastColor={GRN} />
      <Label x={900} y={330} start={wf(scene, 1, 'probability')} center={false} size={56}>probability =</Label>
      <Eq x={1260} y={285} start={wf(scene, 1, 'sixteen')} tex={T`\dfrac{\;?\;}{16}`} size={72} end={L3} />
      <Badge x={1500} y={500} tex={T`\dfrac{7}{16}`} start={L3} />
      <Confetti x={1500} y={500} start={end} seed={7} />
      <ChoiceRow x={880} y={720} size={56} greenAt={L3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const STRIP: Pt[] = [[0, 0], [4, 0], [4, 3], [0, 3]];
  const nickC: Pt[] = [[3, 3], [4, 3], [4, 2]];
  const nickD: Pt[] = [[1, 3], [0, 3], [0, 2]];
  const tAB = wf(scene, 2, 'a and b');
  const tCD = wf(scene, 3, 'c and d');
  const leaves = wf(scene, 4, 'leaves');
  return (
    <>
      <Fig g={DEF} raceAt={0} dimFrom={wf(scene, 0, 'start with')} keep="M">
        <Poly g={DEF} p={STRIP} fill={GRN} fo={0.22} start={wf(scene, 1, 'below the level')} />
        <Seg g={DEF} a={[0, 3]} b={[4, 3]} start={wf(scene, 0, 'against m')} dur={26} color={VIO} sw={7} />
        <Poly g={DEF} p={TRI_A} fill={GREYF} start={tAB} />
        <Poly g={DEF} p={TRI_B} fill={GREYF} start={tAB + 8} />
        <Poly g={DEF} p={nickC} fill={GREYF} start={tCD} />
        <Poly g={DEF} p={nickD} fill={GREYF} start={tCD + 8} />
        <Poly g={DEF} p={PENT} stroke={GRN} sw={9} start={leaves} end={leaves + 60} dash="14 8" />
        <Span g={DEF} a={[0.5, 0]} b={[0.5, 3]} start={wf(scene, 1, 'three tall')} end={L2} color={C.ink} />
        <Span g={DEF} a={[0, -0.3]} b={[4, -0.3]} start={wf(scene, 1, 'four wide')} end={L2} color={C.ink} />
      </Fig>
      <PL g={DEF} p={[0.78, 1.5]} start={wf(scene, 1, 'three tall')} end={L2} color={C.ink}>3</PL>
      <PL g={DEF} p={[2, -0.3]} dy={0} start={wf(scene, 1, 'four wide')} end={L2} color={C.ink}>4</PL>
      <PL g={DEF} p={[0.55, 0.55]} start={wf(scene, 2, 'area two')} color={C.ink}>2</PL>
      <PL g={DEF} p={[3.45, 0.55]} start={wf(scene, 2, 'area two', 1, 4)} color={C.ink}>2</PL>
      <PL g={DEF} p={[4.4, 2.6]} start={wf(scene, 3, 'one over two')} color={C.ink}>{<Tex tex={T`\dfrac{1}{2}`} size={56} />}</PL>
      <PL g={DEF} p={[-0.4, 2.6]} start={wf(scene, 3, 'one over two', 0, 6)} color={C.ink}>{<Tex tex={T`\dfrac{1}{2}`} size={56} />}</PL>
      <Chip x={900} y={190} start={wf(scene, 0, 'against m')} end={at(scene, 2)} color={VIO} size={56}>O vs M</Chip>
      <EqSplit x={900} y={300} parts={[[T`3`, wf(scene, 1, 'three tall')], [T`\times 4`, wf(scene, 1, 'four wide')], [T`= 12`, wf(scene, 1, 'twelve')]]} end={L2} />
      <Chip x={900} y={300} start={wf(scene, 2, 'legs two')} end={at(scene, 3)} color={AMB} soft size={50}>legs 2, area 2 each</Chip>
      <Chip x={900} y={300} start={wf(scene, 3, 'legs one')} end={at(scene, 4)} color={AMB} soft size={50}>legs 1, area 1/2 each</Chip>
      <EqSplit x={900} y={210} parts={[[T`12`, wf(scene, 4, 'twelve')], [T`- 4`, wf(scene, 4, 'minus four', 1)], [T`- 1`, wf(scene, 4, 'minus one', 1)], [T`= 7`, wf(scene, 4, 'seven')]]} lastColor={GRN} end={at(scene, 5)} size={72} />
      <Label x={900} y={330} center={false} start={wf(scene, 4, 'big corners')} end={at(scene, 5)} size={50} color={C.muted}>4: the big corners</Label>
      <Label x={900} y={410} center={false} start={wf(scene, 4, 'small ones')} end={at(scene, 5)} size={50} color={C.muted}>1: the small ones</Label>
      <Eq x={900} y={250} start={wf(scene, 5, 'seven over sixteen')} tex={T`\dfrac{7}{16}`} size={110} color={GRN} />
      <Label x={900} y={590} start={wf(scene, 5, 'pick this')} center={false} w={940} size={52} color={VIO}>Pick this route when one rival cuts off a simple strip.</Label>
    </>
  );
};

// ---------- traps ----------
const GM = (cx: number, cy: number): G => ({ ox: cx + 590, oy: cy + 290, s: 60 });
const MiniSq: React.FC<{ g: G; start: number; children?: React.ReactNode }> = ({ g, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x0, y0] = P(g, 0, 0);
  const [x1, y1] = P(g, 4, 4);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080}>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#fff" />
      {children}
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="none" stroke={C.ink} strokeWidth={5} />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; r: number; start: number }> = ({ x, y, r, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <g stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={p}>
      <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
      <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const cards: [number, number][] = [[100, 150], [980, 150], [100, 510], [980, 510]];
  const g = cards.map(([x, y]) => GM(x, y));
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const t1 = wf(scene, 0, 'one over two'), t2 = wf(scene, 1, 'nine over sixteen'), t3 = wf(scene, 2, 'three over eight'), t4 = wf(scene, 4, 'five over eight');
  const [x1, y1] = cards[0], [x2, y2] = cards[1], [x3, y3] = cards[2], [x4, y4] = cards[3];
  const sliced = wf(scene, 2, 'sliced');
  const bt = wf(scene, 3, 'bottom tip');
  const [mx, my] = P(g[0], 2, 4);
  const [bx, by] = P(g[2], 2, 0);
  return (
    <>
      <Card x={x1} y={y1} w={860} h={340} start={0} />
      <Card x={x2} y={y2} w={860} h={340} start={at(scene, 1)} />
      <Card x={x3} y={y3} w={860} h={340} start={L2} />
      <Card x={x4} y={y4} w={860} h={340} start={L4} />
      {/* 1/2 */}
      <EqSplit x={x1 + 40} y={y1 + 30} size={56} parts={[[rc(T`\dfrac{1}{2}`), t1], [T`= \dfrac{8}{16}`, wf(scene, 0, 'eight out')]]} />
      <Label x={x1 + 40} y={y1 + 200} center={false} start={wf(scene, 0, 'forgetting')} color={RED} size={52}>forgot about M</Label>
      <MiniSq g={g[0]} start={t1}>
        <Poly g={g[0]} p={TILT} fill={GRN} fo={0.25} stroke={GRN} sw={5} start={t1} />
        <circle cx={mx} cy={my} r={11} fill={MET} />
        <Cross x={mx} y={my} r={20} start={wf(scene, 0, 'point m')} />
      </MiniSq>
      {/* 9/16 */}
      <EqSplit x={x2 + 40} y={y2 + 30} size={56} parts={[[rc(T`\dfrac{9}{16}`), t2]]} />
      <Label x={x2 + 40} y={y2 + 200} center={false} start={wf(scene, 1, 'adding')} color={RED} size={52}>tip added back</Label>
      <MiniSq g={g[1]} start={t2}>
        <Poly g={g[1]} p={TILT} fill={GRN} fo={0.25} stroke={GRN} sw={5} start={t2} />
        <Poly g={g[1]} p={TIP_TOP} fill={GRN} fo={0.7} stroke={AMB} sw={6} start={wf(scene, 1, 'tip back')} />
      </MiniSq>
      {/* 3/8 */}
      <EqSplit x={x3 + 40} y={y3 + 30} size={56} parts={[[rc(T`\dfrac{3}{8}`), t3], [T`= \dfrac{6}{16}`, wf(scene, 2, 'six over sixteen')]]} />
      <Label x={x3 + 40} y={y3 + 185} center={false} start={sliced} color={RED} size={50}>bottom tip sliced too</Label>
      <Strike x={x3 + 34} y={y3 + 214} w={470} start={bt + 20} />
      <Label x={x3 + 40} y={y3 + 255} center={false} start={bt + 20} color={C.ink} size={50}>no rival on side AB</Label>
      <MiniSq g={g[2]} start={t3}>
        <Poly g={g[2]} p={[[0, 2], [1, 1], [3, 1], [4, 2], [3, 3], [1, 3]]} fill={GRN} fo={0.25} stroke={GRN} sw={5} start={t3} />
        <Poly g={g[2]} p={TIP_BOT} fill={GREYF} stroke={RED} sw={4} dash="8 6" start={sliced} />
        <Cross x={bx} y={by + 26} r={13} start={bt + 20} />
      </MiniSq>
      {/* 5/8 */}
      <EqSplit x={x4 + 40} y={y4 + 30} size={56} parts={[[rc(T`\dfrac{5}{8}`), t4], [T`= \dfrac{10}{16}`, wf(scene, 4, 'ten over sixteen')]]} />
      <Label x={x4 + 40} y={y4 + 200} center={false} w={520} start={wf(scene, 4, 'bigger')} color={C.ink} size={48}>bigger than the tilted square</Label>
      <Over><Cross x={x4 + 75} y={y4 + 95} r={48} start={wf(scene, 4, 'too big')} /></Over>
      <MiniSq g={g[3]} start={t4}>
        <Poly g={g[3]} p={TILT} stroke={C.ink} sw={5} dash="8 6" start={t4} />
        <Poly g={g[3]} p={PENT} fill={GRN} fo={0.3} stroke={GRN} sw={4} start={wf(scene, 4, 'bigger')} />
      </MiniSq>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; start?: number; q?: number }> = ({ x, y, w, start = 0, q = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Same square. Rivals: the 4 corners and the 4 side midpoints.
      {q < INF ? <div style={{ marginTop: 10, color: VIO, fontWeight: 900, opacity: ease(f, q, 10) }}>Chance a random point is closer to <V>O</V> than to all 8?</div> : null}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const cor = wf(scene, 1, 'four corners');
  const mid = wf(scene, 1, 'midpoints');
  return (
    <>
      <Fig g={DEF} raceAt={0} mids hideM blink={[cor, cor + 8, cor + 16, cor + 24]} blinkMids={mid} />
      <VarCard x={860} y={150} w={1000} />
      <Chip x={900} y={420} start={wf(scene, 0, 'eight rivals')} color={RED} size={56}>8 rivals</Chip>
      <Chip x={900} y={530} start={cor} color={RED} soft size={50}>4 corners</Chip>
      <Chip x={1200} y={530} start={mid} color={RED} soft size={50}>4 midpoints</Chip>
      <Label x={900} y={650} center={false} w={950} start={wf(scene, 2, 'probability')} size={52} color={VIO}>Probability: closer to O than to all 8?</Label>
    </>
  );
};
const GV: G = { ox: 70, oy: 710, s: 110 };
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GV} raceAt={0} mids hideM />
    <VarCard x={640} y={190} w={740} q={0} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const sl = wf(scene, 1, 'slices');
  const tips: [Pt[], Pt, Pt, Pt][] = [
    [TIP_TOP, [1, 3], [3, 3], [2, 3.33]],
    [TIP_R, [3, 1], [3, 3], [3.6, 2]],
    [TIP_BOT, [1, 1], [3, 1], [2, 0.67]],
    [TIP_L, [1, 1], [1, 3], [0.4, 2]],
  ];
  const slAt = (i: number) => sl + i * 26;
  const grey = wf(scene, 2, 'four tips');
  const lab = wf(scene, 1, 'area one', 1);
  const leftover = wf(scene, 4, 'plain square');
  return (
    <>
      <Fig g={DEF} raceAt={0} mids hideM>
        <Poly g={DEF} p={TILT} fill={GRN} fo={0.22} stroke={GRN} sw={8} start={wf(scene, 0, 'tilted square')} />
        {tips.map(([poly, a, b], i) => (
          <g key={i}>
            <Poly g={DEF} p={poly} fill={VIO} fo={0.45} start={slAt(i) + 8} end={grey} />
            <Poly g={DEF} p={poly} fill={GREYF} start={grey} />
            <Seg g={DEF} a={a} b={b} start={slAt(i)} dur={16} color={VIO} sw={7} />
          </g>
        ))}
        <Poly g={DEF} p={[[1, 1], [3, 1], [3, 3], [1, 3]]} stroke={GRN} sw={9} start={leftover} pulseAt={leftover + 6} />
      </Fig>
      {tips.map(([, , , c], i) => (
        <PL key={i} g={DEF} p={c} start={lab + i * 4} color={C.ink}>1</PL>
      ))}
      <PL g={DEF} p={[2, 1.0]} start={wf(scene, 0, 'area eight')} end={wf(scene, 1, 'slices')} size={80} color={GRN}>8</PL>
      <Chip x={900} y={190} start={wf(scene, 0, 'area eight')} end={L4} color={GRN} soft size={52}>tilted square: 8</Chip>
      <Chip x={900} y={300} start={wf(scene, 2, 'four tips')} end={L4} color={VIO} soft size={52}>4 tips come off</Chip>
      <Label x={900} y={450} start={wf(scene, 2, 'probability')} end={L4} center={false} size={56}>probability =</Label>
      <Eq x={1260} y={405} start={wf(scene, 2, 'sixteen')} tex={T`\dfrac{\;?\;}{16}`} size={72} end={L4} />
      <Badge x={1620} y={725} tex={T`\dfrac{1}{4}`} start={L3} />
      <Confetti x={1620} y={725} start={end} seed={11} />
      <EqSplit x={900} y={180} size={72} parts={[[T`\dfrac{4}{16}`, wf(scene, 4, 'four out')], [T`= \dfrac{1}{4}`, wf(scene, 4, 'sixteen')]]} lastColor={GRN} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const GR: G = { ox: 110, oy: 640, s: 120 };
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GR} raceAt={0} hideM>
      <Poly g={GR} p={PENT} fill={GRN} fo={0.25} stroke={GRN} sw={6} start={-20} />
      <Poly g={GR} p={TRI_A} fill={GREYF} start={-20} />
      <Poly g={GR} p={TRI_B} fill={GREYF} start={-20} />
      <Poly g={GR} p={TRI_C} fill={GREYF} start={-20} />
      <Poly g={GR} p={TRI_D} fill={GREYF} start={-20} />
      <Poly g={GR} p={TIP_TOP} fill={GREYF} start={-20} />
    </Fig>
    <Label x={720} y={190} center={false} start={wf(scene, 0, 'each rival')} size={64} weight={900}>For each rival:</Label>
    <Chip x={720} y={320} start={wf(scene, 0, 'draw')} color={VIO} size={60}>draw the halfway line</Chip>
    <Chip x={720} y={450} start={wf(scene, 0, 'keep')} color={GRN} soft size={60}>keep your point's side</Chip>
    <SignOff start={at(scene, 1, 0.1)} text="Picture the halfway line. See you soon!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-corner': Corner,
  'sol1-diamond': Diamond,
  'sol1-m': Mrace,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the square, O, M and Orla's dot. No answer, no halfway lines, no fractions.
const GT: G = { ox: 120, oy: 500, s: 100 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where', <span key="o">Does <span style={{ color: VIO }}>O</span></span>, 'Win?']}>
    <div style={{ position: 'relative', width: 660, height: 580 }}>
      <Fig g={GT} fs={64}>
        <Orla g={GT} start={-30} pulseAt={-20} to={[O_, M_]} />
      </Fig>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
