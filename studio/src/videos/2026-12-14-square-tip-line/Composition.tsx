import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-square-tip-line';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const TEAL = '#14b8a6';
const INK = C.ink;
const HALO = `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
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
/** Frame of the nth occurrence of one spoken word. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => wf(s, i, word, 0, off, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (drawn OFF-SCALE on purpose: E too high, F too high; labels carry the numbers) ----------
type P2 = [number, number];
const A: P2 = [160, 800];
const B: P2 = [760, 800];
const Cc: P2 = [760, 200];
const D: P2 = [160, 200];
const E: P2 = [460, 252.5];
const F: P2 = [760, 305];
const M: P2 = [460, 800];
const STEP: P2 = [300, 52.5];

type G = { L: number; T: number; s: number };
const G_INTRO: G = { L: 260, T: 200, s: 1 };
const G_Q: G = { L: 100, T: 250, s: 0.85 };
const G_T: G = { L: 110, T: 310, s: 0.6 };
const G_S: G = { L: 330, T: 240, s: 0.9 };
const RX = 850; // x of the brackets on the right of side BC (figure coordinates)
const LX = 125; // x of the brackets on the left of side AD
const pt = (g: G, x: number, y: number): P2 => [g.L + g.s * (x - 160), g.T + g.s * (y - 200)];
const lerpG = (a: G, b: G, k: number): G => ({ L: a.L + (b.L - a.L) * k, T: a.T + (b.T - a.T) * k, s: a.s + (b.s - a.s) * k });

const tex = (s: string | number, c: string) => T`\textcolor{${c}}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- svg primitives (all in the drawn-figure coordinates, mapped through g) ----------
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Seg: React.FC<{ g: G; a: P2; b: P2; color: string; w?: number; dash?: string; start?: number; end?: number; grow?: number; arrow?: boolean }> = ({
  g, a, b, color, w = 6, dash, start = 0, end = INF, grow = 14, arrow = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = pt(g, a[0], a[1]);
  const [x2, y2] = pt(g, b[0], b[1]);
  const k = ease(f, start, grow);
  const xe = x1 + (x2 - x1) * k;
  const ye = y1 + (y2 - y1) * k;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const h = 26;
  return (
    <Layer>
      <g opacity={1 - ease(f, end - 7, 7)}>
        <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
        {arrow && k > 0.95 && (
          <path d={`M${x2} ${y2} L${x2 - h * Math.cos(ang - 0.45)} ${y2 - h * Math.sin(ang - 0.45)} M${x2} ${y2} L${x2 - h * Math.cos(ang + 0.45)} ${y2 - h * Math.sin(ang + 0.45)}`} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />
        )}
      </g>
    </Layer>
  );
};

const Poly: React.FC<{ g: G; pts: P2[]; fill?: string; stroke?: string; sw?: number; dash?: string; start?: number; end?: number; dx?: number; dy?: number }> = ({
  g, pts, fill = 'none', stroke = 'none', sw = 5, dash, start = 0, end = INF, dx = 0, dy = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${pt(g, p[0] + dx, p[1] + dy).join(' ')}`).join(' ') + ' Z';
  return (
    <Layer>
      <path d={d} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={fade(f, start, end)} />
    </Layer>
  );
};

/** Measuring bracket from a to b (axis-aligned) with end ticks. */
const Brk: React.FC<{ g: G; a: P2; b: P2; color: string; start?: number; end?: number; w?: number }> = ({ g, a, b, color, start = 0, end = INF, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = pt(g, a[0], a[1]);
  const [x2, y2] = pt(g, b[0], b[1]);
  const horiz = Math.abs(y2 - y1) < Math.abs(x2 - x1);
  const k = ease(f, start, 14);
  const xe = x1 + (x2 - x1) * k;
  const ye = y1 + (y2 - y1) * k;
  const t = 16;
  return (
    <Layer>
      <g opacity={1 - ease(f, end - 7, 7)} stroke={color} strokeWidth={w} strokeLinecap="round">
        <line x1={x1} y1={y1} x2={xe} y2={ye} />
        {horiz ? <line x1={x1} y1={y1 - t} x2={x1} y2={y1 + t} /> : <line x1={x1 - t} y1={y1} x2={x1 + t} y2={y1} />}
        {k > 0.9 && (horiz ? <line x1={x2} y1={y2 - t} x2={x2} y2={y2 + t} /> : <line x1={x2 - t} y1={y2} x2={x2 + t} y2={y2} />)}
      </g>
    </Layer>
  );
};

const Dot: React.FC<{ g: G; p: P2; color: string; r?: number; start?: number; end?: number }> = ({ g, p, color, r = 11, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = pt(g, p[0], p[1]);
  return (
    <Layer>
      <circle cx={x} cy={y} r={r * pop(f, start)} fill={color} opacity={fade(f, start, end)} />
    </Layer>
  );
};

/** Right-angle mark at corner c, opening toward (sx, sy) directions. */
const RightMark: React.FC<{ g: G; c: P2; sx: number; sy: number; start: number; end?: number }> = ({ g, c, sx, sy, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = pt(g, c[0], c[1]);
  const n = 24;
  return (
    <Layer>
      <path d={`M${x + sx * n} ${y} L${x + sx * n} ${y + sy * n} L${x} ${y + sy * n}`} fill="none" stroke={INK} strokeWidth={4} opacity={fade(f, start, end)} />
    </Layer>
  );
};

/** HTML label anchored at a figure point (+ screen offset). */
const Lb: React.FC<{ g: G; at: P2; dx?: number; dy?: number; start: number; end?: number; size?: number; color?: string; align?: 'l' | 'c' | 'r'; weight?: number; italic?: boolean; children: React.ReactNode }> = ({
  g, at: p, dx = 0, dy = 0, start, end = INF, size = 50, color = INK, align = 'c', weight = 800, italic = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = pt(g, p[0], p[1]);
  const tx = align === 'c' ? '-50%' : align === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x + dx, top: y + dy, transform: `translate(${tx}, -50%) scale(${0.85 + 0.15 * ease(f, start, 10)})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', color, lineHeight: 1.1, textShadow: HALO, opacity: fade(f, start, end) }}>
      {children}
    </div>
  );
};

type Part = [string | React.ReactNode, number, string?];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. `x`,`y` anchor (y = vertical centre). */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; anchor?: 'l' | 'c' | 'r'; color?: string; end?: number; gap?: number; halo?: boolean }> = ({
  x, y, parts, size = 60, anchor = 'l', color = INK, end = INF, gap = 12, halo = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translate(${tx}, -50%)`, opacity: 1 - ease(f, end - 7, 7), textShadow: halo ? HALO : undefined }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: c ?? color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={c ?? color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; anchor?: 'l' | 'c'; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, anchor = 'l', soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${anchor === 'c' ? '-50%' : '0'}, -50%) scale(${p})`, transformOrigin: anchor === 'c' ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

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

// ---------- the figure ----------
const Fig: React.FC<{ g: G; side?: string; sideAt?: number; sideEnd?: number; labelSize?: number; noDF?: boolean; children?: React.ReactNode }> = ({ g, side = '4', sideAt = 0, sideEnd = INF, labelSize = 54, noDF = false, children }) => {
  const f = useCurrentFrame();
  const [ax, ay] = pt(g, A[0], A[1]);
  const [dx_, dy_] = pt(g, D[0], D[1]);
  const w = 600 * g.s;
  const lab = (p: P2, ox: number, oy: number, t: string) => {
    const [x, y] = pt(g, p[0], p[1]);
    return (
      <div key={t} style={{ position: 'absolute', left: x + ox, top: y + oy, transform: 'translate(0,-50%)', fontSize: labelSize, fontWeight: 800, fontStyle: 'italic', color: INK, textShadow: HALO, lineHeight: 1 }}>{t}</div>
    );
  };
  const [sx, sy] = pt(g, 460, 845);
  return (
    <>
      <Layer>
        <rect x={dx_} y={dy_} width={w} height={w} fill="#fff" stroke="none" />
      </Layer>
      {children}
      <Layer>
        <rect x={dx_} y={dy_} width={w} height={w} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <polyline points={[A, E, B].map((p) => pt(g, p[0], p[1]).join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {!noDF && <line x1={dx_} y1={dy_} x2={pt(g, F[0], F[1])[0]} y2={pt(g, F[0], F[1])[1]} stroke={GRN} strokeWidth={6} strokeLinecap="round" />}
        <circle cx={pt(g, E[0], E[1])[0]} cy={pt(g, E[0], E[1])[1]} r={11} fill={INK} />
        <circle cx={pt(g, F[0], F[1])[0]} cy={pt(g, F[0], F[1])[1]} r={9} fill={INK} />
      </Layer>
      {lab(A, -62, 22, 'A')}
      {lab(B, 16, 22, 'B')}
      {lab(Cc, 16, -34, 'C')}
      {lab(D, -62, -34, 'D')}
      {lab(E, -88, 42, 'E')}
      {lab(F, 22, 16, 'F')}
      {f >= sideAt && f < sideEnd && (
        <div style={{ position: 'absolute', left: sx, top: sy - 6, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * ease(f, sideAt, 10)})`, fontSize: 56, fontWeight: 900, color: INK, opacity: ease(f, sideAt, 8) * (1 - ease(f, sideEnd - 6, 6)), textShadow: HALO }}>{side}</div>
      )}
      {void ax}
      {void ay}
    </>
  );
};

/** The "step": a right triangle with the slanted line DE as its slope (2 across, then 4 − 2√3 down). */
const STEP_PTS: P2[] = [D, [460, 200], E];

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Square ABCD has {mk(m1, 'side length 4')}. Point E is inside the square so that {mk(m2, 'triangle ABE is equilateral')}. {mk(m3, 'Line DE meets side BC at F')}. {mk(m4, 'What is BF?')}
    </div>
  );
};
const CH = [T`4-2\sqrt{3}`, T`8-4\sqrt{3}`, T`2\sqrt{3}-2`, T`4\sqrt{3}-4`, T`2\sqrt{3}`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const Chips: React.FC<{ x: number; y: number; w: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, w, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const on = pulses[i] !== undefined && f >= pulses[i] && (pulses[i + 1] === undefined || f < pulses[i + 1]);
        const p = pulses[i] === undefined ? 0 : on ? Math.max(0.5, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 28)))) : 0;
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#dfe3ee'}`, borderRadius: 18, padding: '6px 24px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.05, gp)})` }}>
            <span>({LET[i]})</span>
            <Tex tex={c} size={50} color={green ? '#fff' : INK} />
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_INTRO;
  const cx = 1380;
  const cy = 515;
  const penStart = 14;
  const rx = 330;
  const ry = 112;
  const circ = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
  const pen = ease(f, penStart, 80);
  const q = wd(scene, 0, 'catch');
  return (
    <>
      <Fig g={g} />
      <div style={{ position: 'absolute', left: 1000, top: 290, width: 760, height: 420, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, 0, 8) }} />
      <div style={{ position: 'absolute', left: 1040, top: 312, fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, 4, 8) }}>Marco says</div>
      <Parts x={cx} y={cy} anchor="c" size={110} color={RED} parts={[[T`8`, wd(scene, 0, 'eight')], [T`-\,4\sqrt{3}`, wd(scene, 0, 'minus')]]} />
      <Layer>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - pen)} transform={`rotate(-4 ${cx} ${cy})`} />
      </Layer>
      {f >= q && (
        <div style={{ position: 'absolute', left: 1770, top: 480, transform: `translate(-50%,-50%) scale(${pop(f, q) * (1 + 0.08 * Math.sin((f - q) / 4))})`, fontSize: 180, fontWeight: 900, color: RED, textShadow: HALO }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = lerpG(G_INTRO, G_Q, ease(f, 0, 26));
  const pulses = [wd(scene, 3, 'choice', 0), wd(scene, 3, 'choice', 1), wd(scene, 4, 'choice', 0), wd(scene, 4, 'choice', 1), wd(scene, 4, 'choice', 2)];
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const bfOn = wd(scene, 2, 'what');
  return (
    <>
      <Fig g={g} side="4" sideAt={0}>
        <Poly g={g} pts={[A, B, E]} fill="rgba(123,97,255,0.18)" start={wd(scene, 1, 'triangle')} />
      </Fig>
      <Seg g={g} a={B} b={F} color={AMB} w={14} start={bfOn} />
      <QCard x={720} y={130} w={1160} m1={wd(scene, 0, 'side')} m2={wd(scene, 1, 'triangle')} m3={L3} m4={bfOn} />
      <Chips x={720} y={470} w={1160} pulses={pulses} />
      {void L2}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const eq = wd(scene, 0, 'four', 0);
  const tickAt = wd(scene, 0, 'like');
  const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ticks: [P2, P2][] = [[A, E], [B, E], [A, [320, 800]]];
  const arrowStart = wd(scene, 1, 'from');
  const f = useCurrentFrame();
  const k = ease(f, at(scene, 1) + arrowStart - scene.lines[1].from, 52);
  const [ax, ay] = pt(g, D[0] + (F[0] - D[0]) * k, D[1] + (F[1] - D[1]) * k);
  return (
    <>
      <Fig g={g} side="4" sideAt={0} />
      <Seg g={g} a={A} b={E} color={AMB} w={12} start={wd(scene, 0, 'a', 0)} end={at(scene, 1)} />
      <Seg g={g} a={B} b={E} color={AMB} w={12} start={wd(scene, 0, 'b', 0)} end={at(scene, 1)} />
      <Lb g={g} at={mid(A, E)} dx={-58} start={eq} color={AMB}>4</Lb>
      <Lb g={g} at={mid(B, E)} dx={58} start={eq} color={AMB}>4</Lb>
      {ticks.map(([a, b], i) => {
        const m = i === 2 ? ([320, 800] as P2) : mid(a, b);
        const [x, y] = pt(g, m[0], m[1]);
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
        return (
          <Layer key={i}>
            <line x1={x - 16 * Math.cos(ang)} y1={y - 16 * Math.sin(ang)} x2={x + 16 * Math.cos(ang)} y2={y + 16 * Math.sin(ang)} stroke={AMB} strokeWidth={7} strokeLinecap="round" opacity={ease(f, tickAt, 8)} />
          </Layer>
        );
      })}
      <Brk g={g} a={[RX, 800]} b={[RX, 305]} color={AMB} start={wd(scene, 1, 'b', 0) + scene.lines[1].from} />
      <Lb g={g} at={[RX, 552]} dx={40} start={wd(scene, 1, 'b', 0) + scene.lines[1].from} color={AMB} size={80} weight={900}>?</Lb>
      {f >= at(scene, 1) + arrowStart - scene.lines[1].from && (
        <>
          <Layer>
            <line x1={pt(g, D[0], D[1])[0]} y1={pt(g, D[0], D[1])[1]} x2={ax} y2={ay} stroke={AMB} strokeWidth={12} strokeLinecap="round" opacity={0.8} />
            <circle cx={ax} cy={ay} r={20} fill={AMB} />
          </Layer>
        </>
      )}
      <QCard x={720} y={130} w={1160} />
      <Chips x={720} y={470} w={1160} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G_T} side="4" sideAt={0} labelSize={50} />
    <QCard x={560} y={130} w={860} />
    <Chips x={560} y={520} w={860} />
    <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const PX1 = 1200;

const PXH = 1120;
const Height: SceneComponent = ({ scene }) => {
  const g = G_S;
  const L3 = at(scene, 2);
  const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const half = wd(scene, 1, 'half');
  return (
    <>
      <Fig g={g} side="4" sideAt={0} sideEnd={at(scene, 1)}>
        <Poly g={g} pts={[A, M, E]} fill="rgba(245,159,10,0.2)" start={half} />
      </Fig>
      <Seg g={g} a={E} b={M} color={VIO} dash="16 11" w={7} start={wd(scene, 0, 'sits')} />
      <Dot g={g} p={M} color={VIO} start={wd(scene, 0, 'middle')} />
      <Lb g={g} at={[460, 650]} dx={20} align="l" start={wd(scene, 0, 'middle')} end={L3} color={VIO}>middle</Lb>
      <RightMark g={g} c={M} sx={-1} sy={-1} start={wd(scene, 1, 'right')} />
      <Lb g={g} at={mid(A, E)} dx={-36} start={wd(scene, 1, 'four')} color={AMB}>4</Lb>
      <Lb g={g} at={[310, 800]} dy={50} start={wd(scene, 1, 'two')} color={AMB}>2</Lb>
      <Parts x={PXH} y={285} parts={[[T`4^2-2^2`, wd(scene, 2, 'four')], [T`=\,16`, wd(scene, 2, 'sixteen')], [T`-\,4`, wd(scene, 2, 'minus', 1)]]} />
      <Parts x={PXH} y={385} parts={[[T`16-4`, wd(scene, 2, 'twelve', 0, -10)], [T`=\,12`, wd(scene, 2, 'twelve')]]} />
      <Parts x={PXH} y={510} parts={[[T`\text{height}=`, wd(scene, 3, 'height')], [T`\sqrt{12}`, wd(scene, 3, 'root')]]} />
      <Parts x={PXH} y={610} size={56} parts={[[T`\sqrt{12}=`, wd(scene, 3, "that's")], [T`\sqrt{4}\times\sqrt{3}`, wd(scene, 3, 'root', 1)], [T`=\,2\sqrt{3}`, wd(scene, 3, 'two')]]} />
      <Lb g={g} at={[460, 640]} dx={18} align="l" start={wd(scene, 3, 'two')} color={VIO} size={52}>
        <Tex tex={T`2\sqrt{3}`} size={52} color={VIO} />
      </Lb>
    </>
  );
};

const PXD = 1270;
const Drop: SceneComponent = ({ scene }) => {
  const g = G_S;
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const brkX = LX;
  const [lx] = pt(g, brkX, 226);
  const [, ly] = pt(g, brkX, 226);
  const [, ry] = pt(g, RX, 252);
  const [rx] = pt(g, RX + 30, 252);
  const slide = ease(f, wd(scene, 2, 'twice'), 36);
  const copyOn = wd(scene, 2, 'twice');
  const two1 = wd(scene, 1, 'two');
  const four2 = wd(scene, 2, 'four');
  return (
    <>
      <Fig g={g} side="4" sideAt={0}>
        <Poly g={g} pts={STEP_PTS} fill="rgba(123,97,255,0.2)" stroke={VIO} sw={5} dash="14 10" start={wd(scene, 1, 'drops')} />
        <Poly g={g} pts={STEP_PTS} fill="rgba(245,159,10,0.26)" stroke={AMB} sw={5} dash="14 10" start={copyOn} dx={STEP[0] * slide} dy={STEP[1] * slide} />
      </Fig>
      {/* L1: the drop from D to E */}
      <Seg g={g} a={D} b={Cc} color={AMB} w={12} start={wd(scene, 0, 'top')} end={at(scene, 1)} />
      <Seg g={g} a={[LX, 252.5]} b={E} color={VIO} dash="12 10" w={5} start={wd(scene, 0, 'sits')} end={L4} />
      <Brk g={g} a={[brkX, 200]} b={[brkX, 252.5]} color={VIO} start={wd(scene, 0, 'sits')} end={L4} />
      <Parts x={lx - 26} y={ly} anchor="r" size={54} color={VIO} halo parts={[[T`4`, wd(scene, 0, 'four', 1)], [T`-\,2\sqrt{3}`, wd(scene, 0, 'two')]]} end={L4} />
      <Parts x={PXD} y={285} parts={[[T`4-2\sqrt{3}`, wd(scene, 0, 'three')], [T`\text{below }D`, wd(scene, 0, 'below')]]} />
      {/* L2: 2 across */}
      <Brk g={g} a={[160, 165]} b={[460, 165]} color={VIO} start={two1} end={four2} />
      <Lb g={g} at={[310, 165]} dy={-44} start={two1} end={four2} color={VIO}>2 across</Lb>
      {/* L3: 4 across, slide the copy */}
      <Brk g={g} a={[160, 165]} b={[760, 165]} color={AMB} start={wd(scene, 2, 'across')} />
      <Lb g={g} at={[460, 165]} dy={-44} start={four2} color={AMB}>4 across</Lb>
      {/* L4 */}
      <Brk g={g} a={[RX, 200]} b={[RX, 305]} color={VIO} start={wd(scene, 3, 'drops')} />
      <Parts x={rx - 8} y={ry} anchor="l" size={54} color={VIO} halo parts={[[T`8`, wd(scene, 3, 'eight')], [T`-\,4\sqrt{3}`, wd(scene, 3, 'minus', 1)]]} />
      <Parts x={PXD} y={400} parts={[[T`2\times(4`, wd(scene, 3, 'two')], [T`-\,2\sqrt{3})`, wd(scene, 3, 'two', 1, -6)]]} />
      <Parts x={PXD} y={500} parts={[[T`=\,8`, wd(scene, 3, 'eight')], [T`-\,4\sqrt{3}`, wd(scene, 3, 'minus', 1)]]} />
      {void L2}
    </>
  );
};

const PXA = 1120;
const Answer1: SceneComponent = ({ scene }) => {
  const g = G_S;
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 2);
  const [rx] = pt(g, RX + 30, 252);
  const [, ry] = pt(g, RX, 252);
  const [, by] = pt(g, RX, 552);
  const cf = wd(scene, 0, 'c');
  const bf = wd(scene, 0, 'b', 1);
  return (
    <>
      <Fig g={g} side="4" sideAt={0} />
      <Brk g={g} a={[RX, 200]} b={[RX, 305]} color={VIO} start={cf} />
      <Lb g={g} at={[RX + 30, 252]} dx={4} align="l" start={cf} color={VIO}>CF</Lb>
      <Seg g={g} a={B} b={F} color={AMB} w={16} start={bf} />
      <Brk g={g} a={[RX, 800]} b={[RX, 305]} color={AMB} start={bf} />
      <Lb g={g} at={[RX + 30, 552]} dx={4} align="l" start={bf} color={AMB} size={70} weight={900}>?</Lb>
      {void rx}{void ry}{void by}
      <Parts x={PXA} y={285} parts={[[T`BF=4`, wd(scene, 1, 'four')], [T`-\,(8`, wd(scene, 1, 'take')], [T`-\,4\sqrt{3})`, wd(scene, 1, 'minus')]]} />
      <Parts x={PXA} y={385} size={64} color={OK} parts={[[T`BF=`, wd(scene, 2, 'four')], [T`4\sqrt{3}`, wd(scene, 2, 'root')], [T`-\,4`, wd(scene, 2, 'minus')]]} />
      <Parts x={PXA} y={500} size={58} parts={[[T`4\sqrt{3}=`, wd(scene, 3, 'three')], [T`\sqrt{48}`, wd(scene, 3, 'root', 1, 8)]]} />
      <Parts x={PXA} y={585} size={58} parts={[[T`\sqrt{48}<\sqrt{49}`, wd(scene, 3, 'less')], [T`=\,7`, wd(scene, 3, 'seven')]]} />
      <Parts x={PXA} y={670} size={58} parts={[[T`4\sqrt{3}-4`, wd(scene, 3, 'four', 1)], [T`<\,3`, wd(scene, 3, 'three', 1)]]} />
      <Chips x={PXA} y={470} w={720} start={L3} end={L4} greenAt={wd(scene, 2, 'd')} />
      <Chime start={end} />
      {void L4}
    </>
  );
};

// ---------- solution 2 ----------
const PX2 = 1040;
const half3 = (label: string, color: string, txt: string) => T`\textcolor{${color}}{\text{${label}: }}\dfrac{1}{2}\times ${txt}`;
const TRI_ADE: P2[] = [A, D, E];
const TRI_ABE: P2[] = [A, B, E];
const TRI_BFE: P2[] = [B, F, E];

const Sol2: SceneComponent = ({ scene }) => {
  const g = G_S;
  const L10 = at(scene, 9);
  const L8 = at(scene, 7);
  const L9 = at(scene, 8);
  const cut = wd(scene, 3, 'cut');
  const ade = wd(scene, 3, 'a', 0);
  const abe = wd(scene, 3, 'a', 1);
  const bfe = wd(scene, 3, 'b', 1);
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Fig g={g} side="4" sideAt={wd(scene, 1, 'four', 1)}>
        <Poly g={g} pts={[A, B, F, D]} fill="rgba(12,194,129,0.2)" start={wd(scene, 0, 'shape')} end={cut} />
        <Poly g={g} pts={TRI_ADE} fill="rgba(20,184,166,0.3)" start={ade} />
        <Poly g={g} pts={TRI_ABE} fill="rgba(123,97,255,0.2)" start={abe} />
        <Poly g={g} pts={TRI_BFE} fill="rgba(245,159,10,0.3)" start={bfe} />
      </Fig>
      <Lb g={g} at={[RX, 552]} dx={4} align="l" start={wd(scene, 1, 'x')} color={INK} size={60} italic>x</Lb>
      <Lb g={g} at={[160, 500]} dx={-46} start={wd(scene, 1, 'four', 0)} color={INK}>4</Lb>
      {/* L5, L7: distance from E to the sides */}
      <Seg g={g} a={E} b={[160, 252.5]} color={TEAL} dash="12 10" w={6} start={wd(scene, 4, 'two')} end={at(scene, 5)} />
      <Lb g={g} at={[160, 252.5]} dx={-40} start={wd(scene, 4, 'two')} end={at(scene, 5)} color={TEAL}>2</Lb>
      <Seg g={g} a={E} b={[760, 252.5]} color={AMB} dash="12 10" w={6} start={wd(scene, 6, 'two')} end={L8} />
      <Lb g={g} at={[760, 252.5]} dx={40} start={wd(scene, 6, 'two')} end={L8} color={AMB}>2</Lb>
      <Win from={0} to={L9}>
        <Parts x={PX2} y={215} size={60} parts={[[T`\text{area}=`, wd(scene, 2, 'area')], [T`\dfrac{4+x}{2}`, wd(scene, 2, 'over')], [T`\times 4`, wd(scene, 2, 'times')], [T`=\,8+2x`, wd(scene, 2, 'eight')]]} />
        <Parts x={PX2} y={350} size={56} parts={[[half3('ADE', TEAL, '4'), wd(scene, 4, 'half')], [T`\times 2`, wd(scene, 4, 'two', 1)], [T`=\,4`, wd(scene, 4, 'four', 2)]]} />
        <Parts x={PX2} y={500} size={56} parts={[[half3('ABE', VIO, '4'), wd(scene, 5, 'base')], [T`\times 2\sqrt{3}`, wd(scene, 5, 'two')], [T`=\,4\sqrt{3}`, wd(scene, 5, 'four', 1)]]} />
        <Parts x={PX2} y={650} size={56} parts={[[half3('BFE', AMB, 'x'), wd(scene, 6, 'half')], [T`\times 2`, wd(scene, 6, 'two', 1)], [T`=\,x`, wd(scene, 6, 'just')]]} />
        <Parts x={PX2} y={795} size={60} parts={[[T`8`, wd(scene, 7, 'eight')], [T`{}+2x`, wd(scene, 7, 'two')], [T`=\,4`, wd(scene, 7, 'four')], [T`{}+4\sqrt{3}`, wd(scene, 7, 'plus', 1)], [T`{}+x`, wd(scene, 7, 'plus', 2)]]} />
      </Win>
      <Win from={L9} to={L10}>
        <Parts x={PX2} y={290} size={60} parts={[[T`8+2x=4+4\sqrt{3}+x`, L9]]} />
        <Parts x={PX2} y={420} size={60} parts={[[T`x+8=4+4\sqrt{3}`, wd(scene, 8, 'both', 0, 6)]]} />
        <Parts x={PX2} y={550} size={68} color={OK} parts={[[T`x=`, wd(scene, 8, 'then')], [T`4\sqrt{3}`, wd(scene, 8, 'root')], [T`-\,4`, wd(scene, 8, 'minus')]]} />
      </Win>
      <Win from={L10 + 4}>
        <div style={{ position: 'absolute', left: PX2, top: 330, width: 800, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 36, padding: '26px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: VIO }}>When to use it:</span> a point on a line with easy distances to the sides
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const CX = 1250;
const CW = 630;
const CHH = 158;
const TrapCard: React.FC<{ y: number; start: number; dim?: number; letter: string; parts: Part[]; tag?: string; tagAt?: number; end?: number }> = ({ y, start, dim = INF, letter, parts, tag, tagAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - 0.62 * ease(f, dim, 10)) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: CX, top: y, width: CW, height: CHH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 26, top: 4, fontSize: 52, fontWeight: 900, color: RED }}>({letter})</div>
      <Parts x={150} y={42} size={54} color={RED} parts={parts} />
      {tag && (
        <div style={{ position: 'absolute', left: 26, top: 86, fontSize: 48, fontWeight: 800, color: RED, opacity: ease(f, tagAt, 8), whiteSpace: 'nowrap' }}>{tag}</div>
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const g = G_S;
  const sA = at(scene, 3), sE = at(scene, 4), sC = at(scene, 5), s6 = at(scene, 6);
  const [rx] = pt(g, RX + 30, 252);
  const [, ry] = pt(g, RX, 252);
  const [lx, ly] = pt(g, LX, 226);
  const [, fy] = pt(g, RX, 552);
  return (
    <>
      <Fig g={g} side="4" sideAt={0} />
      {/* B: CF red, BF green */}
      <Brk g={g} a={[RX, 200]} b={[RX, 305]} color={RED} start={wd(scene, 0, 'eight')} end={sA} />
      <Parts x={rx - 8} y={ry} size={50} color={RED} halo end={sA} parts={[[T`8`, wd(scene, 0, 'eight')], [T`-\,4\sqrt{3}`, wd(scene, 0, 'minus')]]} />
      <Brk g={g} a={[RX, 800]} b={[RX, 305]} color={OK} start={wd(scene, 2, 'b', 0)} end={sA} />
      <Lb g={g} at={[RX + 30, 552]} dx={4} align="l" start={wd(scene, 2, 'b', 0)} end={sA} color={OK}>BF</Lb>
      {/* A: the drop to E only */}
      <Poly g={g} pts={STEP_PTS} fill="rgba(123,97,255,0.2)" stroke={VIO} sw={5} dash="14 10" start={wd(scene, 3, 'is')} end={sE} />
      <Brk g={g} a={[LX, 200]} b={[LX, 252.5]} color={VIO} start={wd(scene, 3, 'four')} end={sE} />
      <Parts x={lx - 26} y={ly} anchor="r" size={54} color={VIO} halo end={sE} parts={[[T`4`, wd(scene, 3, 'four')], [T`-\,2\sqrt{3}`, wd(scene, 3, 'minus')]]} />
      {/* E: the flat line */}
      <Seg g={g} a={E} b={[RX, 252.5]} color={RED} dash="14 10" w={7} start={wd(scene, 4, 'two')} end={sC} />
      <Parts x={rx - 8} y={ry - 4} size={54} color={RED} halo end={sC} parts={[[T`2\sqrt{3}`, wd(scene, 4, 'two')]]} />
      {void fy}
      <TrapCard y={185} start={0} dim={sA} letter="B" tag="wrong piece" tagAt={wd(scene, 1, 'top')} parts={[[T`8`, wd(scene, 0, 'eight')], [T`-\,4\sqrt{3}`, wd(scene, 0, 'minus')]]} />
      <TrapCard y={345} start={sA} dim={sE} letter="A" tag="drop to E, not F" tagAt={wd(scene, 3, 'only')} parts={[[T`4`, wd(scene, 3, 'four')], [T`-\,2\sqrt{3}`, wd(scene, 3, 'minus')]]} />
      <TrapCard y={505} start={sE} dim={sC} letter="E" tag="height of E" tagAt={wd(scene, 4, 'height')} parts={[[T`2\sqrt{3}`, wd(scene, 4, 'two')]]} />
      <TrapCard y={665} start={sC} end={s6} letter="C" tag="across vs down" tagAt={wd(scene, 5, 'mixed')} parts={[[T`2\sqrt{3}`, wd(scene, 5, 'two')], [T`-\,2`, wd(scene, 5, 'two', 1)]]} />
      <Win from={s6 + 6} to={INF}>
        <div style={{ position: 'absolute', left: CX, top: 185, width: CW, height: 520, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        <div style={{ position: 'absolute', left: CX + 26, top: 194, fontSize: 50, fontWeight: 900, color: RED }}>(C)</div>
        <Parts x={CX + 150} y={232} size={56} color={RED} parts={[[T`2\sqrt{3}`, wd(scene, 6, 'height')], [T`-\,2`, wd(scene, 7, 'two')]]} />
        <div style={{ position: 'absolute', left: CX + 26, top: 300, fontSize: 48, fontWeight: 800, color: RED, opacity: ease(useCurrentFrame(), wd(scene, 7, 'two'), 8), whiteSpace: 'nowrap' }}>took away 2, not the drop</div>
        <Parts x={CX + 40} y={440} size={58} parts={[[T`\text{drop}=`, wd(scene, 6, 'drop')], [T`4-2\sqrt{3}`, wd(scene, 6, 'drop', 0, 8)]]} />
        <Parts x={CX + 40} y={570} size={60} color={RED} parts={[[T`4-2\sqrt{3}`, wd(scene, 7, "isn't")], [T`\neq\,2`, wd(scene, 7, 'two', 1)]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; six: number; s2: number; s3: number; size?: number }> = ({ x, y, w, six, s2, s3, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 28px', minHeight: 290, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      <span>Square ABCD has side length </span>
      <span style={{ opacity: ease(f, six, 8), fontWeight: 900 }}>6</span>
      <span>. </span>
      <span style={{ opacity: ease(f, s2, 8) }}>Triangle ABE is equilateral. </span>
      <span style={{ opacity: ease(f, s3, 8) }}>Line DE meets side BC at F. What is CF?</span>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const g = G_S;
  const cf = wd(scene, 2, 'c', 1);
  return (
    <>
      <Fig g={g} side="6" sideAt={wd(scene, 0, 'six')}>
        <Poly g={g} pts={[A, B, E]} fill="rgba(123,97,255,0.18)" start={at(scene, 1)} />
      </Fig>
      <Brk g={g} a={[RX, 200]} b={[RX, 305]} color={VIO} start={cf} />
      <Lb g={g} at={[RX + 30, 252]} dx={4} align="l" start={cf} color={VIO} size={70} weight={900}>?</Lb>
      <Pill x={1080} y={175} start={0} color={GRN} size={56}>Your turn!</Pill>
      <VCard x={1080} y={260} w={800} six={wd(scene, 0, 'six')} s2={at(scene, 1)} s3={at(scene, 2)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G_T} side="6" sideAt={0} labelSize={50}>
      <Poly g={G_T} pts={[A, B, E]} fill="rgba(123,97,255,0.18)" start={0} />
    </Fig>
    <Brk g={G_T} a={[RX, 200]} b={[RX, 305]} color={VIO} start={0} />
    <Lb g={G_T} at={[RX + 35, 252]} dx={4} align="l" start={0} color={VIO} size={60} weight={900}>?</Lb>
    <VCard x={600} y={230} w={820} six={0} s2={0} s3={0} />
    <Countdown scene={scene} seconds={5} x={1680} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G_S;
  const end = lineEnd(scene, 3);
  const f = useCurrentFrame();
  const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const [lx, ly] = pt(g, LX, 226);
  const [rx] = pt(g, RX + 30, 252);
  const [, ry] = pt(g, RX, 252);
  const copyOn = wd(scene, 2, 'twice');
  const slide = ease(f, copyOn, 36);
  return (
    <>
      <Fig g={g} side="6" sideAt={L2}>
        <Poly g={g} pts={[A, B, E]} fill="rgba(123,97,255,0.12)" start={0} />
        <Poly g={g} pts={[A, M, E]} fill="rgba(245,159,10,0.2)" start={wd(scene, 0, 'triangle')} end={L2} />
        <Poly g={g} pts={STEP_PTS} fill="rgba(123,97,255,0.2)" stroke={VIO} sw={5} dash="14 10" start={wd(scene, 1, 'below')} />
        <Poly g={g} pts={STEP_PTS} fill="rgba(245,159,10,0.26)" stroke={AMB} sw={5} dash="14 10" start={copyOn} dx={STEP[0] * slide} dy={STEP[1] * slide} />
      </Fig>
      <Seg g={g} a={E} b={M} color={VIO} dash="16 11" w={7} start={wd(scene, 0, 'triangle')} end={L2} />
      <RightMark g={g} c={M} sx={-1} sy={-1} start={wd(scene, 0, 'triangle')} end={L2} />
      <Lb g={g} at={mid(A, E)} dx={-36} start={wd(scene, 0, 'six')} end={L2} color={AMB}>6</Lb>
      <Lb g={g} at={[310, 800]} dy={50} start={wd(scene, 0, 'three')} end={L2} color={AMB}>3</Lb>
      <Lb g={g} at={[460, 640]} dx={18} align="l" start={wd(scene, 0, 'three', 1)} end={L2} color={VIO} size={52}>
        <Tex tex={T`3\sqrt{3}`} size={52} color={VIO} />
      </Lb>
      <Parts x={PX1} y={285} parts={[[T`6^2`, wd(scene, 0, 'six')], [T`-\,3^2`, wd(scene, 0, 'minus')], [T`=\,27`, wd(scene, 0, 'is', 0, 11)]]} end={L2} />
      <Parts x={PX1} y={390} parts={[[T`\text{height}=`, wd(scene, 0, 'so')], [T`\sqrt{27}`, wd(scene, 0, 'root', 0)], [T`=\,3\sqrt{3}`, wd(scene, 0, 'three', 1)]]} end={L2} />
      {/* L2: the drop and the step */}
      <Brk g={g} a={[LX, 200]} b={[LX, 252.5]} color={VIO} start={wd(scene, 1, 'sits')} />
      <Parts x={lx - 26} y={ly} anchor="r" size={54} color={VIO} halo parts={[[T`6`, wd(scene, 1, 'six')], [T`-\,3\sqrt{3}`, wd(scene, 1, 'minus')]]} />
      <Brk g={g} a={[160, 165]} b={[460, 165]} color={VIO} start={wd(scene, 1, 'and')} end={L3} />
      <Lb g={g} at={[310, 165]} dy={-44} start={wd(scene, 1, 'three', 2)} end={L3} color={VIO}>3 across</Lb>
      {/* L3: slide to F */}
      <Brk g={g} a={[160, 165]} b={[760, 165]} color={AMB} start={wd(scene, 2, 'across')} />
      <Lb g={g} at={[460, 165]} dy={-44} start={wd(scene, 2, 'six')} color={AMB}>6 across</Lb>
      <Parts x={PX1} y={285} parts={[[T`\text{CF}=`, wd(scene, 2, 'c')], [T`2\times`, wd(scene, 2, 'twice', 1)], [T`(6-3\sqrt{3})`, wd(scene, 2, 'that')]]} end={L4} />
      {/* L4 */}
      <Brk g={g} a={[RX, 200]} b={[RX, 305]} color={OK} start={L4} />
      <Parts x={rx - 8} y={ry} size={54} color={OK} halo parts={[[T`12`, L4], [T`-\,6\sqrt{3}`, wd(scene, 3, 'minus')]]} />
      <Parts x={PX1} y={400} size={72} color={OK} parts={[[T`\text{CF}=`, L4], [T`12`, L4 + 2], [T`-\,6\sqrt{3}`, wd(scene, 3, 'minus')]]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g: G = { L: 240, T: 250, s: 0.85 };
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const stepOn = wd(scene, 0, 'then');
  const slide = ease(f, wd(scene, 0, 'slant'), 34);
  return (
    <>
      <Win from={0} to={L3 + 400}>
        <Fig g={g} side="4" sideAt={0}>
          <Poly g={g} pts={STEP_PTS} fill="rgba(123,97,255,0.2)" stroke={VIO} sw={5} dash="14 10" start={stepOn} />
          <Poly g={g} pts={STEP_PTS} fill="rgba(245,159,10,0.26)" stroke={AMB} sw={5} dash="14 10" start={wd(scene, 0, 'slant')} dx={STEP[0] * slide} dy={STEP[1] * slide} />
        </Fig>
        <Seg g={g} a={M} b={E} color={VIO} w={9} arrow start={wd(scene, 0, 'height')} />
        <Lb g={g} at={[460, 520]} dx={18} align="l" start={wd(scene, 0, 'height')} color={VIO}>height</Lb>
        <Brk g={g} a={[RX, 200]} b={[RX, 305]} color={RED} start={wd(scene, 1, 'which')} />
        <Brk g={g} a={[RX, 800]} b={[RX, 305]} color={OK} start={wd(scene, 1, 'which')} />
        <Lb g={g} at={[RX + 30, 252]} dx={4} align="l" start={wd(scene, 1, 'which')} color={RED}>CF</Lb>
        <Lb g={g} at={[RX + 30, 552]} dx={4} align="l" start={wd(scene, 1, 'which')} color={OK}>BF</Lb>
      </Win>
      <Pill x={1090} y={300} start={wd(scene, 0, 'find')} end={L3 + 400} color={GRN} size={56}>1. Find the height first</Pill>
      <Pill x={1090} y={430} start={wd(scene, 0, 'then')} end={L3 + 400} color={VIO} size={56}>2. The line keeps its slant</Pill>
      <Pill x={1090} y={600} start={wd(scene, 1, 'which')} end={L3 + 400} color={AMB} soft size={56}>Which piece? BF or CF</Pill>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun exploring!" />
      {void L2}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-height': Height,
  'sol1-drop': Drop,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure with line DF and a "?" on BF. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { L: 70, T: 70, s: 0.82 };
  const p = (q: P2) => pt(g, q[0], q[1]);
  const lab = (q: P2, ox: number, oy: number, t: string) => (
    <text key={t} x={p(q)[0] + ox} y={p(q)[1] + oy} fontSize={64} fontWeight={800} fontStyle="italic" fill={INK}>{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Think It's</span>, <span key="b" style={{ color: RED }}><Tex tex={T`\mathbf{8-4\sqrt{3}\,?}`} size={86} color={RED} /></span>]}>
      <svg width={640} height={700} viewBox="0 0 640 700" style={{ overflow: 'visible' }}>
        <g transform="translate(-20,0)">
          <rect x={p(D)[0]} y={p(D)[1]} width={600 * g.s} height={600 * g.s} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <polyline points={[A, E, B].map((q) => p(q).join(',')).join(' ')} fill="rgba(123,97,255,0.16)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <line x1={p(D)[0]} y1={p(D)[1]} x2={p(F)[0]} y2={p(F)[1]} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <circle cx={p(E)[0]} cy={p(E)[1]} r={13} fill={INK} />
          <line x1={p(F)[0] + 44} y1={p(F)[1]} x2={p(B)[0] + 44} y2={p(B)[1]} stroke={AMB} strokeWidth={12} strokeLinecap="round" />
          <text x={p(F)[0] + 62} y={p([760, 560])[1]} fontSize={120} fontWeight={900} fill={AMB}>?</text>
          {lab(A, -44, 54, 'A')}
          {lab(B, 14, 54, 'B')}
          {lab(Cc, 14, -10, 'C')}
          {lab(D, -44, -10, 'D')}
          {lab(E, -74, 56, 'E')}
          {lab(F, 14, -14, 'F')}
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
