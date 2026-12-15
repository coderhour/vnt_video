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

export const SLUG = '2026-12-14-twelve-gon-right-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa3ad';
const VT = 'rgba(123, 97, 255, 0.5)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of an exact word in line i (word timing from words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- geometry ----------
type G = { cx: number; cy: number; R: number; n: number };
type Pt = number | [number, number];
const P = (g: G, k: number, r = g.R): [number, number] => {
  const a = ((-90 + (360 / g.n) * k) * Math.PI) / 180;
  return [g.cx + r * Math.cos(a), g.cy + r * Math.sin(a)];
};
const pt = (g: G, p: Pt): [number, number] => (typeof p === 'number' ? P(g, p) : p);
const dotR = (g: G) => Math.max(4, Math.min(12, g.R / 26));
const G0: G = { cx: 640, cy: 450, R: 320, n: 12 };
const vis = (f: number, s: number, e: number, d = 8) => ease(f, s, d) * (1 - ease(f, e - 7, 7));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** The regular polygon outline + corner dots. */
const Poly: React.FC<{ g: G; start?: number; end?: number; dots?: Record<number, string> }> = ({ g, start = 0, end = INF, dots = {} }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dr = dotR(g);
  return (
    <g opacity={vis(f, start, end)}>
      {Array.from({ length: g.n }, (_, k) => {
        const [x1, y1] = P(g, k);
        const [x2, y2] = P(g, (k + 1) % g.n);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={dr / 3} strokeLinecap="round" />;
      })}
      {Array.from({ length: g.n }, (_, k) => {
        const [x, y] = P(g, k);
        return <circle key={k} cx={x} cy={y} r={dr} fill={dots[k] ?? '#333'} />;
      })}
    </g>
  );
};
const Circ: React.FC<{ g: G; start?: number; end?: number }> = ({ g, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const c = 2 * Math.PI * g.R;
  const p = ease(f, start, 40);
  return <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke="#b3bac6" strokeWidth={3} strokeDasharray={`${c * p} ${c}`} transform={`rotate(-90 ${g.cx} ${g.cy})`} opacity={1 - ease(f, end - 7, 7)} />;
};
const Ln: React.FC<{ g: G; a: Pt; b: Pt; start: number; end?: number; color: string; w?: number; dur?: number; dash?: string }> = ({ g, a, b, start, end = INF, color, w = 6, dur = 14, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = pt(g, a);
  const [x2, y2] = pt(g, b);
  const p = ease(f, start, dur);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} />;
};
const Fill: React.FC<{ g: G; ks: number[]; start: number; end?: number; fill: string; stroke?: string; w?: number }> = ({ g, ks, start, end = INF, fill, stroke, w = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pts = ks.map((k) => P(g, k).join(',')).join(' ');
  return <polygon points={pts} fill={fill} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
/** Right-angle square at corner v between corners a and b. */
const RA: React.FC<{ g: G; v: number; a: number; b: number; start: number; end?: number; s?: number }> = ({ g, v, a, b, start, end = INF, s = 36 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [vx, vy] = P(g, v);
  const u = (k: number): [number, number] => {
    const [x, y] = P(g, k);
    const d = Math.hypot(x - vx, y - vy);
    return [(x - vx) / d, (y - vy) / d];
  };
  const [ax, ay] = u(a);
  const [bx, by] = u(b);
  const sc = s * (g.R > 150 ? 1 : g.R / 150 + 0.3) * (0.6 + 0.4 * Math.min(1.1, pop(f, start)));
  const p1 = [vx + ax * sc, vy + ay * sc];
  const p2 = [vx + (ax + bx) * sc, vy + (ay + by) * sc];
  const p3 = [vx + bx * sc, vy + by * sc];
  return <polygon points={`${vx},${vy} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="rgba(12,194,129,0.28)" stroke={GRN} strokeWidth={Math.max(3, sc / 6)} strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
const Glow: React.FC<{ g: G; k: number; start: number; end?: number; color?: string; r?: number }> = ({ g, k, start, end = INF, color = OK, r = 28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(g, k);
  const pulse = 1 + 0.12 * Math.sin((f - start) / 4);
  return (
    <g opacity={vis(f, start, end)}>
      <circle cx={x} cy={y} r={r * pulse} fill={color} opacity={0.28} />
      <circle cx={x} cy={y} r={dotR(g) + 3} fill={color} />
    </g>
  );
};
const Dot: React.FC<{ x: number; y: number; r: number; color: string; start: number; end?: number }> = ({ x, y, r, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={x} cy={y} r={r * Math.min(1, pop(f, start))} fill={color} opacity={vis(f, start, end)} />;
};
const Xmark: React.FC<{ x: number; y: number; s?: number; start: number; end?: number }> = ({ x, y, s = 22, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.min(1, pop(f, start));
  return (
    <g opacity={vis(f, start, end)} transform={`translate(${x} ${y}) scale(${k})`}>
      <line x1={-s} y1={-s} x2={s} y2={s} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      <line x1={-s} y1={s} x2={s} y2={-s} stroke={RED} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};
/** Equal-length tick marks across the segment a-b at fraction t. */
const Tk: React.FC<{ g: G; a: Pt; b: Pt; t?: number; count?: number; start: number; end?: number; color?: string; len?: number }> = ({ g, a, b, t = 0.5, count = 1, start, end = INF, color = VIO, len = 28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = pt(g, a);
  const [x2, y2] = pt(g, b);
  const d = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / d;
  const uy = (y2 - y1) / d;
  const nx = -uy;
  const ny = ux;
  const cx = x1 + (x2 - x1) * t;
  const cy = y1 + (y2 - y1) * t;
  return (
    <g opacity={vis(f, start, end)}>
      {Array.from({ length: count }, (_, i) => {
        const o = (i - (count - 1) / 2) * 14;
        return <line key={i} x1={cx + ux * o + nx * len / 2} y1={cy + uy * o + ny * len / 2} x2={cx + ux * o - nx * len / 2} y2={cy + uy * o - ny * len / 2} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};
/** Arc of the circle from corner k0, `steps` corners long (progressive); screen angles in degrees. */
const Arc: React.FC<{ g: G; k0: number; steps: number; start: number; dur?: number; end?: number; color: string; w?: number; r?: number }> = ({ g, k0, steps, start, dur = 24, end = INF, color, w = 14, r }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a0 = -90 + (360 / g.n) * k0;
  const sweep = (360 / g.n) * steps * ease(f, start, dur);
  const N = Math.max(2, Math.ceil(sweep / 3) + 1);
  const rr = r ?? g.R;
  const pts = Array.from({ length: N }, (_, i) => {
    const a = ((a0 + (sweep * i) / (N - 1)) * Math.PI) / 180;
    return `${g.cx + rr * Math.cos(a)},${g.cy + rr * Math.sin(a)}`;
  }).join(' ');
  return <polyline points={pts} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
const Wedge: React.FC<{ g: G; k0: number; start: number; end?: number }> = ({ g, k0, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = P(g, k0);
  const [x2, y2] = P(g, k0 + 1);
  return <path d={`M${g.cx},${g.cy} L${x1},${y1} A${g.R},${g.R} 0 0 1 ${x2},${y2} Z`} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={4} opacity={vis(f, start, end)} />;
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number }> = ({ x1, y1, x2, y2, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const d = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / d;
  const uy = (y2 - y1) / d;
  return (
    <g opacity={vis(f, start, end)}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${ex - ux * 30 - uy * 18},${ey - uy * 30 + ux * 18} ${ex - ux * 30 + uy * 18},${ey - uy * 30 - ux * 18}`} fill={color} />
    </g>
  );
};

// ---------- HTML building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: vis(f, start, end, 10) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; center?: boolean }> = ({
  x, y, parts, size = 64, color = C.ink, lastColor, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: vis(f, start, end, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; bg?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = false, w, bg = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color,
      background: bg ? 'rgba(255,255,255,0.92)' : undefined, borderRadius: 16, padding: bg ? '0 14px' : undefined, opacity: vis(f, start, end, 10) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 1090, y = 140, w = 780, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      {mk(m2, 'Three of the 12 corners')} of a {mk(m1, 'regular 12-sided polygon')} are chosen as the corners of a triangle. How many different such triangles are {mk(m3, 'right triangles')}?
    </div>
  );
};
const CHS = ['36', '48', '60', '72', '120'];
const ChoiceBlock: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const chip = (i: number) => {
    const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
    const green = i === 2 && f >= greenAt;
    const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
    return (
      <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
        <span style={{ fontSize: 48, color: green ? '#fff' : C.muted, fontWeight: 700 }}>{'ABCDE'[i]}</span>
        {CHS[i]}{green ? ' ✓' : ''}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      <div style={{ display: 'flex', gap: 18 }}>{[0, 1, 2].map(chip)}</div>
      <div style={{ display: 'flex', gap: 18 }}>{[3, 4].map(chip)}</div>
    </div>
  );
};

// ---------- intro ----------
const GI: G = { cx: 820, cy: 470, R: 330, n: 12 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t120 = wd(scene, 0, 'one');
  const q = wd(scene, 0, 'trust');
  const pp = Math.min(1.1, pop(f, t120));
  return (
    <>
      <Svg><Poly g={GI} /></Svg>
      <div style={{ position: 'absolute', left: 1290, top: 140, width: 560, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 44, padding: '14px 30px 18px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', ...fadeUp(f, 4, 10) }}>
        <div style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>Xander says</div>
        <div style={{ fontSize: 130, fontWeight: 900, color: RED, lineHeight: 1.05, opacity: ease(f, t120, 6), transform: `scale(${f < t120 ? 0 : pp})` }}>120</div>
        <div style={{ fontSize: 52, fontWeight: 800, opacity: ease(f, wd(scene, 0, 'right'), 8) }}>right triangles</div>
      </div>
      <div style={{ position: 'absolute', left: 1470, top: 560, width: 190, height: 190, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900,
        opacity: ease(f, q, 8), transform: `rotate(-10deg) scale(${f < q ? 0 : Math.min(1.1, pop(f, q))})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { cx: 820 - 180 * k, cy: 470 - 20 * k, R: 330 - 10 * k, n: 12 };
  const pulses = [wd(scene, 4, 'thirty-six'), wd(scene, 4, 'forty-eight'), wd(scene, 4, 'sixty'), wd(scene, 5, 'seventy-two'), wd(scene, 5, 'one')];
  const tri = wd(scene, 2, 'triangle');
  return (
    <>
      <Svg>
        <Poly g={g} />
        <Fill g={G0} ks={[1, 5, 8]} start={tri} end={tri + 50} fill="rgba(154,163,173,0.35)" stroke={GREY} />
      </Svg>
      <QCard m1={wd(scene, 1, 'regular')} m2={wd(scene, 2, 'three')} m3={wd(scene, 3, 'right')} />
      <ChoiceBlock x={1090} y={610} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq0 = wd(scene, 0, 'square');
  const eq = wd(scene, 1, 'equal');
  const edges = [0, 3, 6, 9];
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Circ g={G0} start={wd(scene, 1, 'so')} />
        {edges.map((k, i) => (
          <Tk key={k} g={G0} a={k} b={(k + 1) % 12} start={eq + i * 6} />
        ))}
        <g opacity={ease(f, sq0, 10)}>
          <polyline points="70,610 70,500 180,500" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="70,500 110,500 110,540 70,540" fill="rgba(12,194,129,0.3)" stroke={GRN} strokeWidth={6} strokeLinejoin="round" transform="translate(0 0)" />
        </g>
      </Svg>
      <Label x={125} y={630} center start={wd(scene, 0, 'ninety')} size={76} weight={900} color={GRN}>90°</Label>
      <QCard />
      <ChoiceBlock x={1090} y={610} />
    </>
  );
};

// ---------- try1 ----------
const GT: G = { cx: 340, cy: 620, R: 215, n: 12 };
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Poly g={GT} />
      <Circ g={GT} start={-100} />
    </Svg>
    <QCard x={1100} w={770} />
    <ChoiceBlock x={1100} y={610} />
    <Chip x={785} y={265} center start={4} color={GRN} size={48}>Comment your answer</Chip>
    <Countdown scene={scene} seconds={5} x={790} y={600} tick={TICK} />
  </>
);

const FadeG: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useCurrentFrame();
  return <g opacity={1 - 0.75 * ease(f, from, 10)}>{children}</g>;
};
// ---------- solution 1: the square corner ----------
const Sol1Angle: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L4 = L(3);
  const far = wd(scene, 2, 'arc');
  const stepT = (j: number) => wd(scene, 4, 'look') + j * 9;
  const spokes = Array.from({ length: 12 }, (_, k) => k);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Circ g={G0} start={-100} />
        {/* L1: the demo triangle 1-3-7 */}
        <FadeG from={wd(scene, 6, 'triangle')}>
        <Fill g={G0} ks={[1, 3, 7]} start={wd(scene, 0, 'triangle')} fill="rgba(12,194,129,0.10)" />
        <Ln g={G0} a={1} b={3} start={wd(scene, 0, 'triangle')} color={C.ink} w={6} />
        <Ln g={G0} a={3} b={7} start={wd(scene, 0, 'triangle', 0, 6)} color={C.ink} w={6} />
        <Ln g={G0} a={7} b={1} start={wd(scene, 0, 'triangle', 0, 12)} color={C.ink} w={6} />
        </FadeG>
        {/* L2: center and spokes */}
        {spokes.map((k) => (
          <Ln key={k} g={G0} a={[G0.cx, G0.cy]} b={k} start={wd(scene, 1, 'twelve') + k * 5} color="#cfd5df" w={3} dur={10} />
        ))}
        <Dot x={G0.cx} y={G0.cy} r={13} color={VIO} start={wd(scene, 1, 'center')} />
        <Wedge g={G0} k0={0} start={wd(scene, 1, 'thirty')} end={L(2)} />
        {/* L3: the far arc */}
        <Arc g={G0} k0={7} steps={6} start={far} dur={34} end={stepT(0)} color="rgba(245,159,10,0.55)" w={16} />
        {/* L5: count the steps, corner to corner */}
        {Array.from({ length: 6 }, (_, j) => (
          <g key={j}>
            <Arc g={G0} k0={7 + j} steps={1} start={stepT(j)} dur={8} color={j % 2 ? VIO : AMB} w={16} end={L(5)} />
            <Dot x={P(G0, (8 + j) % 12)[0]} y={P(G0, (8 + j) % 12)[1]} r={19} color={j % 2 ? VIO : AMB} start={stepT(j) + 6} end={L(5)} />
          </g>
        ))}
        <RA g={G0} v={3} a={1} b={7} start={wd(scene, 4, 'steps')} s={42} />
        {/* L6: the diameter 1-7 */}
        <Ln g={G0} a={1} b={7} start={wd(scene, 5, 'far')} color={VIO} w={12} dur={16} />
        {/* L7: backwards, diameter 0-6 with third corner 4 */}
        <Fill g={G0} ks={[0, 4, 6]} start={wd(scene, 6, 'triangle')} fill="rgba(245,159,10,0.16)" stroke={AMB} w={6} />
        <Ln g={G0} a={0} b={6} start={wd(scene, 6, 'any')} color={VIO} w={12} dur={16} />
        <RA g={G0} v={4} a={0} b={6} start={wd(scene, 6, 'right')} s={42} />
      </Svg>
      <Label x={P(G0, 3)[0] + 26} y={P(G0, 3)[1] - 80} start={wd(scene, 0, 'exactly')} end={wd(scene, 4, 'steps')} size={70} weight={900} color={AMB}>?</Label>
      {/* L1 panel */}
      <EqSplit x={1100} y={190} end={L4} parts={[[W('this corner ='), wd(scene, 0, 'exactly')], [T`90^\circ`, wd(scene, 0, 'ninety')]]} />
      {/* L2 panel */}
      <EqSplit x={1100} y={290} end={L4} parts={[[T`12`, wd(scene, 1, 'twelve')], [W('steps'), wd(scene, 1, 'steps')]]} />
      <EqSplit x={1100} y={390} end={L4} parts={[[W('at the center: 1 step ='), wd(scene, 1, 'each')], [T`30^\circ`, wd(scene, 1, 'thirty')]]} />
      <Label x={890} y={92} center start={wd(scene, 1, 'thirty')} end={L(2)} size={50} weight={900} color={AMB} bg>30°</Label>
      {/* L4-L6 panel */}
      <EqSplit x={1100} y={165} parts={[[W('corner angle ='), wd(scene, 3, 'half')]]} size={64} />
      <EqSplit x={1100} y={225} parts={[[T`\dfrac{1}{2} \times \text{center angle}`, wd(scene, 3, 'half')]]} size={64} />
      <EqSplit x={1100} y={400} parts={[[W('at the corner: 1 step ='), wd(scene, 3, 'each')], [T`15^\circ`, wd(scene, 3, 'fifteen')]]} />
      <EqSplit x={1100} y={500} parts={[[T`15^\circ \times`, wd(scene, 4, 'fifteen')], [T`6`, wd(scene, 4, 'six')], [T`= 90^\circ`, wd(scene, 4, 'six', 0, 10)]]} />
      <EqSplit x={1100} y={610} parts={[[T`6`, wd(scene, 5, 'six')], [W('steps = half the circle'), wd(scene, 5, 'steps')]]} />
      <Label x={470} y={450} center start={wd(scene, 5, 'diameter')} end={L(6)} size={52} weight={900} color={VIO} bg>diameter</Label>
      <Label x={1100} y={730} w={760} start={wd(scene, 6, 'diameter')} size={52} color={VIO}>diameter side → right angle</Label>
    </>
  );
};

// ---------- solution 1: counting ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const diams: [number, number][] = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  const d0 = wd(scene, 1, 'twelve');
  const L6 = L(5);
  const end = lineEnd(scene, 5);
  const tagStart = wd(scene, 2, 'leaves');
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Circ g={G0} start={-100} />
        <Dot x={G0.cx} y={G0.cy} r={11} color={VIO} start={-100} />
        <Glow g={G0} k={3} start={wd(scene, 0, 'corner')} />
        {/* L2: six diameters, faint purple */}
        {diams.map(([a, b], i) => (
          <Ln key={i} g={G0} a={a} b={b} start={d0 + i * 11} end={L(3)} color={VT} w={10} dur={10} />
        ))}
        {/* L3: our own diameter 3-9 turns grey with a red cross, the other five are tagged */}
        <Ln g={G0} a={3} b={9} start={wd(scene, 2, 'itself')} end={L(3)} color={GREY} w={12} dur={8} />
        <Xmark x={P(G0, 9, G0.R + 62)[0]} y={P(G0, 9, G0.R + 62)[1]} start={wd(scene, 2, 'itself')} end={L(3)} />
        {[0, 1, 2, 4, 5].map((k, i) => (
          <Dot key={k} x={P(G0, k, G0.R - 56)[0]} y={P(G0, k, G0.R - 56)[1]} r={28} color={VIO} start={tagStart + i * 4} end={L(3)} />
        ))}
        {/* L4: one triangle, one square corner */}
        <Fill g={G0} ks={[1, 3, 7]} start={wd(scene, 3, 'triangle')} end={L(4)} fill="rgba(12,194,129,0.14)" stroke={C.ink} w={6} />
        <RA g={G0} v={3} a={1} b={7} start={wd(scene, 3, 'right')} end={L(4)} s={42} />
      </Svg>
      {[0, 1, 2, 4, 5].map((k, i) => (
        <Label key={k} x={P(G0, k, G0.R - 56)[0]} y={P(G0, k, G0.R - 56)[1] - 29} center start={tagStart + i * 4} end={L(3)} size={48} weight={900} color="#fff">{i + 1}</Label>
      ))}
      <EqSplit x={1100} y={190} parts={[[W('square corner:'), wd(scene, 0, 'square')], [T`12`, wd(scene, 0, 'twelve')], [W('choices'), wd(scene, 0, 'choices')]]} />
      <EqSplit x={1100} y={280} end={L(3)} parts={[[T`12`, wd(scene, 1, 'twelve')], [W('corners →'), wd(scene, 1, 'corners', 1)], [T`6`, wd(scene, 1, 'six')], [W('pairs'), wd(scene, 1, 'pairs')]]} />
      <EqSplit x={1100} y={380} end={L(3)} parts={[[T`6 - 1 =`, wd(scene, 2, 'one')], [T`5`, wd(scene, 2, 'five')]]} lastColor={OK} />
      <Chip x={1100} y={400} start={wd(scene, 3, 'two')} end={L(4)} color={RED} soft size={50}>two square corners?</Chip>
      <Svg><Xmark x={1715} y={428} s={26} start={wd(scene, 3, 'angles')} end={L(4)} /></Svg>
      <EqSplit x={1100} y={410} size={84} parts={[[T`12`, wd(scene, 4, 'twelve')], [T`\times 5`, wd(scene, 4, 'times')]]} />
      <EqSplit x={1100} y={510} size={96} parts={[[T`= 60`, wd(scene, 5, 'sixty')]]} lastColor={OK} />
      <ChoiceBlock x={1100} y={660} start={L6} greenAt={L6 + 6} size={56} />
      <Confetti x={1600} y={560} start={end} seed={12} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: rectangles ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const pairs: [number, number][] = [];
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) pairs.push([a, b]);
  const strip0 = wd(scene, 2, 'six', 1);
  const step = 5;
  // L4: drop each corner of the rectangle 0-2-6-8
  const drops: { drop: number; tri: number[]; v: number }[] = [
    { drop: 0, tri: [2, 6, 8], v: 6 },
    { drop: 2, tri: [0, 6, 8], v: 8 },
    { drop: 6, tri: [0, 2, 8], v: 0 },
    { drop: 8, tri: [0, 2, 6], v: 2 },
  ];
  const dT = (i: number) => wd(scene, 3, 'drop') + 8 + i * 42;
  const miniPos = [[1230, 300], [1560, 300], [1230, 560], [1560, 560]];
  const L5t = wd(scene, 4, 'triangle');
  return (
    <>
      <Svg>
        {/* L1-L4 figure: the big rectangle */}
        <Poly g={G0} end={L(4)} />
        <Fill g={G0} ks={[0, 2, 6, 8]} start={wd(scene, 0, 'rectangle')} end={L(4)} fill="rgba(123,97,255,0.16)" stroke={VIO} w={5} />
        <Ln g={G0} a={0} b={6} start={wd(scene, 0, 'two')} end={L(4)} color={VIO} w={9} />
        <Ln g={G0} a={2} b={8} start={wd(scene, 0, 'diameters') + 12} end={L(4)} color={VIO} w={9} />
        <Dot x={G0.cx} y={G0.cy} r={12} color={VIO} start={wd(scene, 1, 'cut')} end={L(4)} />
        {[[0, 6], [2, 8]].map(([a, b], i) =>
          [0.25, 0.75].map((t) => <Tk key={`${i}${t}`} g={G0} a={a} b={b} t={t} count={2} start={wd(scene, 1, 'equal')} end={L(2)} />),
        )}
        {/* L4: drop corners one at a time */}
        {drops.map((d, i) => (
          <g key={i}>
            <Fill g={G0} ks={d.tri} start={dT(i)} end={i < 3 ? dT(i + 1) : L(4)} fill="rgba(12,194,129,0.22)" stroke={C.ink} w={6} />
            <RA g={G0} v={d.v} a={d.tri.filter((k) => k !== d.v)[0]} b={d.tri.filter((k) => k !== d.v)[1]} start={dT(i) + 4} end={i < 3 ? dT(i + 1) : L(4)} s={42} />
            <Xmark x={P(G0, d.drop)[0] + (d.drop === 0 || d.drop === 2 ? 40 : -40)} y={P(G0, d.drop)[1] + (d.drop === 0 ? -8 : d.drop === 6 ? 8 : 0)} s={18} start={dT(i)} end={i < 3 ? dT(i + 1) : L(4)} />
          </g>
        ))}
        {/* L5-L7: the demo triangle 1-3-7 and its fourth point */}
        <Poly g={G0} start={L(4)} />
        <Fill g={G0} ks={[1, 3, 7]} start={L5t} fill="rgba(12,194,129,0.14)" stroke={C.ink} w={6} />
        <RA g={G0} v={3} a={1} b={7} start={wd(scene, 4, 'square')} s={42} />
        <Ln g={G0} a={3} b={9} start={wd(scene, 4, 'opposite')} color={VIO} w={9} dash="3 18" />
        <Fill g={G0} ks={[1, 3, 7, 9]} start={wd(scene, 4, 'opposite', 0, 14)} fill="rgba(123,97,255,0.16)" stroke={VIO} w={5} />
        <Glow g={G0} k={9} start={wd(scene, 4, 'point')} color={AMB} />
        {/* L3 strip of 15 rectangles, L4 copies */}
        {pairs.map(([a, b], i) => (
          <MiniRectScoped key={i} i={i} a={a} b={b} start={strip0 + i * step} end={L(3)} />
        ))}
        {drops.map((d, i) => (
          <MiniTriScoped key={i} cx={miniPos[i][0]} cy={miniPos[i][1]} ks={d.tri} v={d.v} start={dT(i) + 10} end={L(4)} />
        ))}
      </Svg>
      <Label x={1100} y={190} start={wd(scene, 0, 'always')} end={L(1)} w={760} size={52}>the four ends make a rectangle</Label>
      <Label x={1100} y={190} start={wd(scene, 1, 'equal')} end={L(2)} w={760} size={52} color={VIO}>diagonals: equal length</Label>
      <Label x={1100} y={300} start={wd(scene, 1, 'cut')} end={L(2)} w={760} size={52} color={VIO}>they cut each other in half</Label>
      <EqSplit x={1100} y={190} end={L(3)} parts={[[T`6 \times 5`, wd(scene, 2, 'five')], [T`\div 2`, wd(scene, 2, 'two', 1)], [T`= 15`, wd(scene, 2, 'fifteen')]]} lastColor={OK} />
      <EqSplit x={1100} y={720} end={L(4)} parts={[[T`\times 4`, wd(scene, 3, 'four')], [W('triangles'), wd(scene, 3, 'four', 0, 6)]]} />
      <Label x={1100} y={190} start={wd(scene, 4, 'one')} end={L(5)} w={760} size={52} color={VIO}>one triangle → one rectangle</Label>
      <EqSplit x={1100} y={300} size={84} parts={[[T`15`, wd(scene, 5, 'fifteen')], [T`\times 4`, wd(scene, 5, 'times')], [T`= 60`, wd(scene, 5, 'sixty')]]} lastColor={OK} end={L(6)} />
      <Chip x={1100} y={420} start={wd(scene, 6, 'when')} end={wd(scene, 6, 'diameters')} color={AMB} soft size={52}>when?</Chip>
      <Chip x={1100} y={420} start={wd(scene, 6, 'diameters')} color={VIO} soft size={52}>diameters → rectangles</Chip>
    </>
  );
};
// svg children that need frame windows: wrappers that offset the strip grid
const MiniRectScoped: React.FC<{ i: number; a: number; b: number; start: number; end: number }> = ({ i, a, b, start, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cx = 1160 + (i % 5) * 130;
  const cy = 400 + Math.floor(i / 5) * 130;
  return <g opacity={1 - ease(f, end - 7, 7)}><MiniRectInner cx={cx} cy={cy} a={a} b={b} start={start} /></g>;
};
const MiniRectInner: React.FC<{ cx: number; cy: number; a: number; b: number; start: number }> = ({ cx, cy, a, b, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g: G = { cx, cy, R: 48, n: 12 };
  const pts = [a, b, a + 6, b + 6].map((k) => P(g, k).join(',')).join(' ');
  return (
    <g opacity={ease(f, start, 6)}>
      {Array.from({ length: 12 }, (_, k) => {
        const [x1, y1] = P(g, k);
        const [x2, y2] = P(g, (k + 1) % 12);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={2.5} />;
      })}
      {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={4} fill="#333" />)}
      <polygon points={pts} fill="rgba(123,97,255,0.32)" stroke={VIO} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};
const MiniTriScoped: React.FC<{ cx: number; cy: number; ks: number[]; v: number; start: number; end: number }> = ({ cx, cy, ks, v, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g: G = { cx, cy, R: 100, n: 12 };
  const o = ks.filter((k) => k !== v);
  const pts = ks.map((k) => P(g, k).join(',')).join(' ');
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      {Array.from({ length: 12 }, (_, k) => {
        const [x1, y1] = P(g, k);
        const [x2, y2] = P(g, (k + 1) % 12);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={3} />;
      })}
      {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={6} fill="#333" />)}
      <polygon points={pts} fill="rgba(12,194,129,0.2)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <RA g={g} v={v} a={o[0]} b={o[1]} start={start} s={28} />
    </g>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const pulse0 = wd(scene, 0, 'paired');
  const CX = 1100;
  const slot = (start: number, end: number) => <Card x={CX} y={170} w={760} h={140} start={start} end={end} />;
  const t36 = wd(scene, 7, 'thirty-six');
  const f = useCurrentFrame();
  const ten = wd(scene, 7, 'ten');
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {/* L1: diameter 0-6, all twelve corners pulse as third corners */}
        <Ln g={G0} a={0} b={6} start={wd(scene, 0, 'six')} end={L(3)} color={VIO} w={9} />
        {Array.from({ length: 12 }, (_, k) => (
          <Glow key={k} g={G0} k={k} start={pulse0 + k * 4} end={pulse0 + k * 4 + 14} color={AMB} r={26} />
        ))}
        {/* L2: the two ends */}
        {[0, 6].map((k) => (
          <g key={k}>
            <Glow g={G0} k={k} start={wd(scene, 1, 'ends')} end={L(2)} color={RED} r={30} />
            <Xmark x={P(G0, k)[0] + (k === 0 ? 46 : 46)} y={P(G0, k)[1] + (k === 0 ? -6 : 6)} s={18} start={wd(scene, 1, 'ends')} end={L(2)} />
          </g>
        ))}
        {/* L3: both ends choose the same diameter */}
        <Arrow x1={612} y1={150} x2={612} y2={750} color={VIO} start={wd(scene, 2, 'once')} end={L(3)} />
        <Arrow x1={668} y1={750} x2={668} y2={150} color={AMB} start={wd(scene, 2, 'each', 1)} end={L(3)} />
        {/* L4: the triangle 0-6-2, twice */}
        <Fill g={G0} ks={[0, 2, 6]} start={wd(scene, 3, 'right')} end={L(4)} fill="rgba(12,194,129,0.16)" stroke={C.ink} w={6} />
        {/* L5/L6: the isosceles right triangles */}
        <Ln g={G0} a={0} b={6} start={wd(scene, 4, 'right')} end={L(7)} color={VIO} w={9} />
        <Fill g={G0} ks={[0, 3, 6]} start={wd(scene, 4, 'two')} end={L(7)} fill="rgba(12,194,129,0.16)" stroke={C.ink} w={6} />
        <Fill g={G0} ks={[0, 9, 6]} start={wd(scene, 4, 'equal')} end={L(7)} fill="rgba(12,194,129,0.16)" stroke={C.ink} w={6} />
        <RA g={G0} v={3} a={0} b={6} start={wd(scene, 4, 'two')} end={L(7)} s={36} />
        <RA g={G0} v={9} a={0} b={6} start={wd(scene, 4, 'equal')} end={L(7)} s={36} />
        <Tk g={G0} a={0} b={3} count={1} start={wd(scene, 5, 'third')} end={L(7)} color={AMB} />
        <Tk g={G0} a={3} b={6} count={1} start={wd(scene, 5, 'third')} end={L(7)} color={AMB} />
        <Tk g={G0} a={0} b={9} count={2} start={wd(scene, 5, 'midway')} end={L(7)} color={AMB} />
        <Tk g={G0} a={9} b={6} count={2} start={wd(scene, 5, 'midway')} end={L(7)} color={AMB} />
        {/* L8: 36 = 6 x 6, the ten other corners */}
        <Ln g={G0} a={0} b={6} start={t36} color={VIO} w={9} />
        {Array.from({ length: 10 }, (_, i) => {
          const k = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11][i];
          return <Glow key={k} g={G0} k={k} start={ten + i * 2} color={OK} r={22} />;
        })}
        {/* small copies of triangle 0-6-2 */}
        <TwinTri cx={1260} cy={460} start={wd(scene, 3, 'shows')} end={L(4)} />
        <TwinTri cx={1580} cy={460} start={wd(scene, 3, 'twice')} end={L(4)} />
      </Svg>
      {/* L1 card */}
      {slot(wd(scene, 0, 'seventy-two'), L(2))}
      <EqSplit x={CX + 34} y={190} end={L(2)} size={72} parts={[[rc('72'), wd(scene, 0, 'seventy-two')], [T`= 6`, wd(scene, 0, 'six')], [T`\times 12`, wd(scene, 0, 'twelve')]]} />
      <Label x={745} y={785} start={wd(scene, 1, 'two')} end={L(2)} size={54} weight={900} color={RED}>2 of 12</Label>
      {/* L3-L4 card */}
      {slot(wd(scene, 2, 'one'), L(4))}
      <EqSplit x={CX + 34} y={190} end={L(4)} size={72} parts={[[rc('120'), wd(scene, 2, 'one')], [T`= 12`, wd(scene, 2, 'twelve')], [T`\times 10`, wd(scene, 2, 'ten')]]} />
      <Label x={1420} y={415} center start={wd(scene, 3, 'twice')} end={L(4)} size={86} weight={900} color={RED}>×2</Label>
      <Chip x={1100} y={640} start={wd(scene, 3, 'xander')} end={L(4)} color={RED} soft size={52}>Xander: {rc2('120')} ✗</Chip>
      {/* L5-L7 card */}
      {slot(wd(scene, 4, 'forty-eight'), L(7))}
      <EqSplit x={CX + 34} y={190} end={L(7)} size={72} parts={[[rc('48'), wd(scene, 4, 'forty-eight')], [T`\textcolor{#f59f0a}{?}`, wd(scene, 4, 'forty-eight', 0, 14)]]} />
      <EqSplit x={CX} y={360} end={L(6)} parts={[[T`6`, wd(scene, 5, 'six')], [T`\times 2`, wd(scene, 5, 'two', 1)], [T`= 12`, wd(scene, 5, 'twelve')]]} />
      <EqSplit x={CX} y={360} end={L(7)} parts={[[T`60`, wd(scene, 6, 'sixty')], [T`{}-12`, wd(scene, 6, 'twelve')], [rc('= 48'), wd(scene, 6, 'forty-eight')]]} />
      {/* L8 card */}
      {slot(t36, INF)}
      <div style={{ position: 'absolute', left: CX + 34, top: 190, display: 'flex', alignItems: 'baseline', gap: 14, fontSize: 72, fontWeight: 800, whiteSpace: 'nowrap', opacity: f >= t36 ? 1 : 0 }}>
        <span style={{ color: RED }}>36</span>
        <span style={{ opacity: ease(f, wd(scene, 7, 'six'), 8) }}>= 6</span>
        <span style={{ opacity: ease(f, wd(scene, 7, 'six', 1), 8) }}>×</span>
        <span style={{ position: 'relative', opacity: ease(f, wd(scene, 7, 'six', 1), 8) }}>
          6
          <span style={{ position: 'absolute', left: -8, top: 46, width: 62 * ease(f, wd(scene, 7, 'not'), 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-18deg)', transformOrigin: '0 50%' }} />
          <span style={{ position: 'absolute', left: 70, top: 0, fontSize: 72, fontWeight: 900, color: OK, opacity: ease(f, ten, 8) }}>10</span>
        </span>
      </div>
    </>
  );
};
const rc2 = (s: string) => <span style={{ color: RED }}>{s}</span>;
const TwinTri: React.FC<{ cx: number; cy: number; start: number; end: number }> = ({ cx, cy, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g: G = { cx, cy, R: 100, n: 12 };
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      {Array.from({ length: 12 }, (_, k) => {
        const [x1, y1] = P(g, k);
        const [x2, y2] = P(g, (k + 1) % 12);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={3} />;
      })}
      {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={6} fill="#333" />)}
      <polygon points={[0, 2, 6].map((k) => P(g, k).join(',')).join(' ')} fill="rgba(12,194,129,0.2)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

// ---------- variant ----------
const G14: G = { cx: 640, cy: 450, R: 320, n: 14 };
const VCard: React.FC<{ x: number; y: number; w: number; t: number[] }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  const s = (i: number, children: React.ReactNode, bold = false) => (
    <span style={{ opacity: ease(f, t[i], 8), fontWeight: bold ? 900 : 700, color: bold ? GRN : C.ink }}>{children}</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, lineHeight: 1.3, ...fadeUp(f, t[0] - 4, 8) }}>
      {s(0, 'A regular polygon ')}{s(1, 'with ')}{s(2, '14 corners.', true)}{' '}{s(3, 'How many right triangles ')}{s(4, 'use ')}{s(5, '3', true)}{' '}{s(6, 'of its corners?')}
    </div>
  );
};
const vTimes = (scene: Scene) => [wd(scene, 0, 'regular'), wd(scene, 0, 'with'), wd(scene, 0, 'fourteen'), at(scene, 1), wd(scene, 1, 'use'), wd(scene, 1, 'three'), wd(scene, 1, 'of')];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={G14} /></Svg>
    <Chip x={1100} y={190} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={1100} y={310} w={780} t={vTimes(scene)} />
  </>
);
const G14T: G = { cx: 340, cy: 620, R: 215, n: 14 };
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={G14T} /></Svg>
    <Chip x={1100} y={190} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={1100} y={310} w={780} t={[-20, -20, -20, -20, -20, -20, -20]} />
    <Countdown scene={scene} seconds={5} x={790} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 3);
  const d0 = wd(scene, 1, 'seven');
  const diams = Array.from({ length: 7 }, (_, i) => i);
  const used = wd(scene, 1, 'one');
  return (
    <>
      <Svg>
        <Poly g={G14} />
        <Glow g={G14} k={3} start={wd(scene, 0, 'corner')} />
        {diams.map((i) => (
          <Ln key={i} g={G14} a={i} b={i + 7} start={d0 + i * 7} color={i === 3 ? VT : VT} w={9} dur={9} />
        ))}
        <Ln g={G14} a={3} b={10} start={used} color={GREY} w={12} dur={8} />
        <Xmark x={P(G14, 10, G14.R + 62)[0]} y={P(G14, 10, G14.R + 62)[1]} start={used} />
      </Svg>
      <EqSplit x={1100} y={200} parts={[[T`14`, wd(scene, 0, 'fourteen')], [W('choices'), wd(scene, 0, 'choices')]]} />
      <EqSplit x={1100} y={320} end={L(2)} parts={[[T`7`, wd(scene, 1, 'seven')], [T`- 1`, used], [T`= 6`, wd(scene, 1, 'six')]]} lastColor={OK} />
      <EqSplit x={1100} y={320} size={84} parts={[[T`14`, wd(scene, 2, 'fourteen')], [T`\times 6`, wd(scene, 2, 'times')]]} end={INF} />
      <EqSplit x={1100} y={450} size={96} parts={[[T`= 84`, wd(scene, 3, 'eighty-four')]]} lastColor={OK} />
      <Confetti x={1600} y={500} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Svg>
        <Poly g={G0} end={L(2)} />
        <Circ g={G0} start={-100} end={L(2)} />
        <Dot x={G0.cx} y={G0.cy} r={11} color={VIO} start={-100} end={L(2)} />
        <Fill g={G0} ks={[1, 3, 7]} start={0} end={L(2)} fill="rgba(12,194,129,0.14)" stroke={C.ink} w={6} />
        <Ln g={G0} a={1} b={7} start={wd(scene, 0, 'diameter')} end={L(2)} color={VIO} w={12} />
        <RA g={G0} v={3} a={1} b={7} start={wd(scene, 0, 'right')} end={L(2)} s={42} />
      </Svg>
      <Label x={1100} y={220} start={wd(scene, 0, 'right')} end={L(1)} size={64} weight={900} color={GRN}>right angle</Label>
      <Label x={1100} y={310} start={wd(scene, 0, 'exactly')} end={L(1)} size={64} weight={900} color={VIO}>exactly when:</Label>
      <Label x={1100} y={400} start={wd(scene, 0, 'diameter')} end={L(1)} size={64} weight={900} color={VIO}>diameter side</Label>
      <Chip x={1100} y={220} start={wd(scene, 1, 'square')} end={L(2)} color={GRN} soft size={56}>square corners: 12 × 5</Chip>
      <Chip x={1100} y={340} start={wd(scene, 1, 'rectangles')} end={L(2)} color={VIO} soft size={56}>rectangles: 15 × 4</Chip>
      <Chip x={1100} y={460} start={wd(scene, 1, 'both')} end={L(2)} color={RED} soft size={56}>both ends</Chip>
      <Svg><Xmark x={1525} y={492} s={24} start={wd(scene, 1, 'both')} end={L(2)} /></Svg>
      <SignOff start={at(scene, 2, 0.1)} text="Next time you spot a twelve-sided shape, hunt for its square corners. Catch you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-angle': Sol1Angle,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 12-gon with ONE right triangle. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { cx: 330, cy: 290, R: 255, n: 12 };
  const tri = [1, 3, 7].map((k) => P(g, k).join(',')).join(' ');
  const [vx, vy] = P(g, 3);
  const [ax, ay] = P(g, 1);
  const [bx, by] = P(g, 7);
  const un = (x: number, y: number): [number, number] => {
    const d = Math.hypot(x - vx, y - vy);
    return [(x - vx) / d, (y - vy) / d];
  };
  const [ux, uy] = un(ax, ay);
  const [wx, wy] = un(bx, by);
  const s = 52;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Xander', 'Says', <span key="u" style={{ color: RED }}>120?</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        {Array.from({ length: 12 }, (_, k) => {
          const [x1, y1] = P(g, k);
          const [x2, y2] = P(g, (k + 1) % 12);
          return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={8} strokeLinecap="round" />;
        })}
        <polygon points={tri} fill="rgba(12,194,129,0.30)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <polygon points={`${vx},${vy} ${vx + ux * s},${vy + uy * s} ${vx + (ux + wx) * s},${vy + (uy + wy) * s} ${vx + wx * s},${vy + wy * s}`} fill="rgba(12,194,129,0.5)" stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
        {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={17} fill="#333" />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
