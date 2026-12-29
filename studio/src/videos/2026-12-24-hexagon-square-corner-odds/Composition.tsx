import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hexagon-square-corner-odds';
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
const GT = 'rgba(12,194,129,0.20)';
const VT = 'rgba(123,97,255,0.20)';
const NT = 'rgba(154,163,173,0.30)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth (from 0) spoken occurrence of an exact word in line i. Throws if it isn't there. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const hits = WS(s, i).filter(([w]) => w === word);
  if (!hits[nth]) throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
  return s.lines[i].from + hits[nth][1] + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
/** Regular n-gon; corner k sits at a0 + k·360/n degrees, clockwise on screen. Hexagon: 0 right, 3 left, 4 and 5 on top. */
type G = { cx: number; cy: number; R: number; n: number; a0: number };
type Pt = number | [number, number];
const hex = (cx: number, cy: number, R: number): G => ({ cx, cy, R, n: 6, a0: 0 });
const P = (g: G, k: number, r = g.R): [number, number] => {
  const a = ((g.a0 + (360 / g.n) * k) * Math.PI) / 180;
  return [g.cx + r * Math.cos(a), g.cy + r * Math.sin(a)];
};
const pt = (g: G, p: Pt): [number, number] => (typeof p === 'number' ? P(g, p) : p);
const H0 = hex(470, 470, 300);
const G16 = (cx: number, cy: number, R: number): G => ({ cx, cy, R, n: 16, a0: -90 });
const poly = (g: G, ks: number[]) => ks.map((k) => P(g, k).join(',')).join(' ');
/** The corner of triangle ks that faces a diameter, or null. */
const rightAt = (ks: number[], n: number) => {
  const v = ks.find((k) => { const [a, b] = ks.filter((j) => j !== k); return (((a - b) % n) + n) % n === n / 2; });
  return v === undefined ? null : v;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
/** Hard cut: children only while s <= frame < e (steps that follow each other never blink). */
const On: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -INF, e = INF, children }) => {
  const f = useCurrentFrame();
  return f >= s && f < e ? <>{children}</> : null;
};
/** Fade in at s, out just before e. */
const Fd: React.FC<{ s?: number; e?: number; to?: number; children: React.ReactNode }> = ({ s = -100, e = INF, to = 0, children }) => {
  const f = useCurrentFrame();
  if (f < s || (f >= e && to === 0)) return null;
  return <g opacity={ease(f, s, 8) * (1 - (1 - to) * ease(f, e - 8, 8))}>{children}</g>;
};
const Poly: React.FC<{ g: G }> = ({ g }) => {
  const dr = Math.max(5, Math.min(13, g.R / 22));
  return (
    <>
      <polygon points={poly(g, range(g.n))} fill="none" stroke={GREY} strokeWidth={Math.max(3, dr / 2.4)} strokeLinejoin="round" />
      {range(g.n).map((k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={dr} fill={C.ink} />)}
    </>
  );
};
const Circ: React.FC<{ g: G; start?: number }> = ({ g, start = -100 }) => {
  const f = useCurrentFrame();
  const c = 2 * Math.PI * g.R;
  if (f < start) return null;
  return <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke="#b3bac6" strokeWidth={4} strokeDasharray={`${c * ease(f, start, 30)} ${c}`} />;
};
const Ln: React.FC<{ g: G; a: Pt; b: Pt; start?: number; color: string; w?: number; dur?: number; dash?: string }> = ({ g, a, b, start = -100, color, w = 7, dur = 12, dash }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x1, y1] = pt(g, a);
  const [x2, y2] = pt(g, b);
  const p = ease(f, start, dur);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />;
};
/** Square mark at corner v between corners a and b. */
const RA: React.FC<{ g: G; v: number; a: number; b: number; s?: number }> = ({ g, v, a, b, s = 42 }) => {
  const [vx, vy] = P(g, v);
  const u = (k: number) => { const [x, y] = P(g, k); const d = Math.hypot(x - vx, y - vy); return [((x - vx) / d) * s, ((y - vy) / d) * s]; };
  const [ax, ay] = u(a);
  const [bx, by] = u(b);
  return <polygon points={`${vx},${vy} ${vx + ax},${vy + ay} ${vx + ax + bx},${vy + ay + by} ${vx + bx},${vy + by}`} fill="rgba(12,194,129,0.35)" stroke={GRN} strokeWidth={Math.max(3, s / 7)} strokeLinejoin="round" />;
};
const Tri: React.FC<{ g: G; ks: number[]; fill?: string; stroke?: string; mark?: boolean; diam?: boolean }> = ({ g, ks, fill = GT, stroke = C.ink, mark = false, diam = false }) => {
  const v = rightAt(ks, g.n);
  const o = ks.filter((k) => k !== v);
  const w = g.R > 150 ? 7 : 4;
  return (
    <>
      <polygon points={poly(g, ks)} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" />
      {diam && v !== null && <Ln g={g} a={o[0]} b={o[1]} color={VIO} w={w * 1.7} />}
      {mark && v !== null && <RA g={g} v={v} a={o[0]} b={o[1]} s={g.R > 150 ? 42 : 20} />}
    </>
  );
};
const Glow: React.FC<{ g: G; k: number; start?: number; end?: number; color?: string }> = ({ g, k, start = -100, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(g, k);
  const s = g.n > 6 ? 0.75 : 1;
  return (
    <g opacity={ease(f, start, 6)}>
      <circle cx={x} cy={y} r={34 * s * (1 + 0.1 * Math.sin((f - Math.max(0, start)) / 5))} fill={color} opacity={0.28} />
      <circle cx={x} cy={y} r={18 * s} fill={color} />
    </g>
  );
};
/** Angle wedge at corner v from corner/point a to b. */
const Ang: React.FC<{ g: G; v: number; a: Pt; b: Pt; r?: number; color: string }> = ({ g, v, a, b, r = 72, color }) => {
  const [vx, vy] = P(g, v);
  const on = (p: Pt) => { const [x, y] = pt(g, p); const d = Math.hypot(x - vx, y - vy); return [vx + ((x - vx) / d) * r, vy + ((y - vy) / d) * r]; };
  const [ax, ay] = on(a);
  const [bx, by] = on(b);
  const sweep = (ax - vx) * (by - vy) - (ay - vy) * (bx - vx) > 0 ? 1 : 0;
  return <path d={`M${vx},${vy} L${ax},${ay} A${r},${r} 0 0 ${sweep} ${bx},${by} Z`} fill={color} opacity={0.55} />;
};
/** Equal-length tick across the middle of a-b. */
const Tk: React.FC<{ g: G; a: Pt; b: Pt }> = ({ g, a, b }) => {
  const [x1, y1] = pt(g, a);
  const [x2, y2] = pt(g, b);
  const d = Math.hypot(x2 - x1, y2 - y1);
  const [nx, ny] = [(-(y2 - y1) / d) * 18, ((x2 - x1) / d) * 18];
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  return <line x1={mx + nx} y1={my + ny} x2={mx - nx} y2={my - ny} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />;
};
/** Edges walked one by one: `gaps` steps each from corner k0, one colour per gap. */
const Walk: React.FC<{ g: G; k0: number; gaps: number[]; t: (step: number) => number }> = ({ g, k0, gaps, t }) => {
  const cols = gaps.flatMap((n, i) => range(n).map(() => GAPC[i]));
  return <>{cols.map((c, j) => <Ln key={j} g={g} a={(k0 + j) % 6} b={(k0 + j + 1) % 6} start={t(j)} color={c} w={14} dur={8} />)}</>;
};
const GAPC = [GRN, AMB, VIO];

// ---------- HTML building blocks ----------
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -100, end = INF, size = 54, color = C.ink, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, transform: center ? 'translate(-50%, -50%)' : undefined, opacity: ease(f, start, 8) }}>{children}</div>;
};
type Part = [string | React.ReactNode, number, string?];
/** Parts on one line, each at its own frame (a result shows only when said). Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end = INF }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center' }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 6), fontSize: Math.max(52, size * 0.9), fontWeight: 800, color: c ?? C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={c ?? C.ink} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -100, end = INF, color, size = 54, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.06, pop(f, start))})`, transformOrigin: center ? '50% 50%' : '0 50%', whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- question card and choices ----------
/** Highlight that never changes the font weight, so the card never re-wraps (lib Mark does). */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m?: number[] }> = ({ x = 880, y = 140, w = 980, sz = 54, m = [INF, INF, INF] }) => {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3 }}>
      <Hl on={m[0]}>Three different vertices</Hl> of a <Hl on={m[1]}>regular hexagon</Hl> are chosen at random. What is the probability that they are the vertices of a <Hl on={m[2]}>right triangle</Hl>?
    </div>
  );
};
const CHS = [T`\dfrac{1}{5}`, T`\dfrac{3}{10}`, T`\dfrac{2}{5}`, T`\dfrac{1}{2}`, T`\dfrac{3}{5}`];
/** All five choices in fixed slots; `red` = [choice, from, to] windows, only a chip's colours change (no shifting). */
const ChoiceRow: React.FC<{ x?: number; y: number; slot?: number; pulses?: number[]; greenAt?: number; red?: [number, number, number][] }> = ({ x = 880, y, slot = 200, pulses = [], greenAt = INF, red = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 32)));
        const green = i === 4 && f >= greenAt;
        const isRed = red.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * slot, top: y, width: slot - 16, height: 146, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, borderRadius: 20, background: green ? OK : isRed ? RED : C.card, border: `5px solid ${green ? OK : isRed ? RED : p > 0.01 ? VIO : C.card}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.06 * p})` }}>
            <span style={{ fontSize: 48, fontWeight: 800, color: green || isRed ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={44} color={green || isRed ? '#fff' : C.ink} />
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = hex(620, 480, 330);
  const t = wd(scene, 0, 'random');
  const picks = [[0, 2, 4], [1, 4, 5], [5, 0, 1], [3, 0, 2]];
  const now = picks[Math.min(3, Math.max(0, Math.floor((f - t) / 24)))];
  const sq = wd(scene, 0, 'square');
  return (
    <>
      <Svg>
        <Poly g={g} />
        {now.map((k, i) => <Glow key={i} g={g} k={k} color={AMB} />)}
        <Fd s={sq}>
          <polygon points="1240,640 1240,330 1560,640" fill={GT} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <polygon points="1240,640 1240,580 1300,580 1300,640" fill="rgba(12,194,129,0.35)" stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
        </Fd>
      </Svg>
      <Label x={1200} y={180} size={80}>3 random corners</Label>
      <Label x={1600} y={400} start={sq} size={190} color={AMB}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 3, 'one'), wd(scene, 3, 'three'), wd(scene, 3, 'two'), wd(scene, 3, 'one', 1), wd(scene, 3, 'three', 1)];
  const v = wd(scene, 1, 'vertices');
  return (
    <>
      <Svg>
        <Poly g={H0} />
        {[1, 4, 5].map((c, i) => <Glow key={c} g={H0} k={c} start={v + i * 8} end={at(scene, 2)} color={AMB} />)}
      </Svg>
      <QCard m={[wd(scene, 1, 'three'), wd(scene, 1, 'regular'), wd(scene, 2, 'right')]} />
      <ChoiceRow y={485} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = wd(scene, 0, 'right');
  const all = wd(scene, 1, 'all');
  const rt = wd(scene, 1, 'right');
  return (
    <>
      <Svg>
        <Poly g={H0} />
        {range(6).map((k) => <Glow key={k} g={H0} k={k} start={wd(scene, 0, 'corners') + k * 3} end={at(scene, 1)} />)}
        <Fd s={r}>
          <polygon points="1030,800 1030,675 1230,800" fill={GT} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <polygon points="1030,800 1030,762 1068,762 1068,800" fill="rgba(12,194,129,0.35)" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
        </Fd>
      </Svg>
      <Label x={900} y={738} start={wd(scene, 0, 'ninety')} size={60} color={GRN}>90°</Label>
      <QCard />
      <ChoiceRow y={485} />
      {f >= all && (
        <div style={{ position: 'absolute', left: 1300, top: 668, width: 480, textAlign: 'center', fontSize: 50, fontWeight: 800, lineHeight: 1.2 }}>
          <div style={{ color: GRN, opacity: ease(f, rt, 8), padding: '0 0 4px' }}>right triangles</div>
          <div style={{ height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, rt, 8) }} />
          <div style={{ opacity: ease(f, all, 8), paddingTop: 4 }}>all triangles</div>
        </div>
      )}
    </>
  );
};

// ---------- pauses ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={hex(290, 580, 210)} /></Svg>
    <QCard x={1060} w={815} sz={50} />
    <ChoiceRow x={1060} y={590} slot={164} />
    <Chip x={740} y={180} center color={GRN} size={48}>Comment your answer</Chip>
    <Countdown scene={scene} seconds={5} x={775} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: all the triangles ----------
const PQR: [string, string, number][] = [['P', GRN, 4], ['Q', VIO, 5], ['R', AMB, 0]];
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pick = [wd(scene, 0, 'six'), wd(scene, 0, 'five'), wd(scene, 0, 'four')];
  const slots = wd(scene, 0, 'pick');
  const same = wd(scene, 1, 'same');
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const oT = (i: number) => wd(scene, 1, 'corners') + i * 8;
  return (
    <>
      <Svg>
        <Poly g={H0} />
        <Fd s={same}><Tri g={H0} ks={[4, 5, 0]} fill={NT} /></Fd>
        {PQR.map(([, c, k], i) => <Glow key={k} g={H0} k={k} start={pick[i] + 8} color={c} />)}
      </Svg>
      {PQR.map(([n, c, k], i) => <Label key={n} x={P(H0, k, 362)[0]} y={P(H0, k, 362)[1]} center start={pick[i] + 8} size={60} color={c}>{n}</Label>)}
      <Label x={900} y={150} size={60}>Count all the triangles</Label>
      {f >= slots && ['1st', '2nd', '3rd'].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 900 + i * 230, top: 250, width: 190, height: 176, boxSizing: 'border-box', background: C.card, border: `5px solid ${PQR[i][1]}`, borderRadius: 24, textAlign: 'center', opacity: ease(f, slots, 8) }}>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: '98px', opacity: ease(f, pick[i], 6) }}>{6 - i}</div>
          <div style={{ fontSize: 48, fontWeight: 700, lineHeight: '56px', color: C.muted }}>{n}</div>
        </div>
      ))}
      <Eq x={900} y={446} size={64} parts={[[T`6`, wd(scene, 1, 'six')], [T`\times\; 5`, wd(scene, 1, 'five')], [T`\times\; 4`, wd(scene, 1, 'four')], [T`= 120`, wd(scene, 1, 'one')]]} />
      {orders.map((o, i) => (
        <Label key={i} x={900 + (i % 3) * 190} y={552 + Math.floor(i / 3) * 74} start={oT(i)} size={60}>
          {o.map((j) => <span key={j} style={{ color: PQR[j][1], letterSpacing: 4 }}>{PQR[j][0]}</span>)}
        </Label>
      ))}
      <Label x={1500} y={588} start={wd(scene, 1, 'six', 1)} size={56}>6 orders</Label>
      <Eq x={900} y={720} size={68} parts={[[T`120`, wd(scene, 2, 'one')], [T`\div\; 6`, wd(scene, 2, 'divided')], [T`= 20`, wd(scene, 2, 'twenty', 1), GRN], [<span key="t">triangles</span>, wd(scene, 2, 'triangles')]]} />
    </>
  );
};

// ---------- solution 1: where right angles come from ----------
const O: [number, number] = [H0.cx, H0.cy];
const Sol1Angle: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const side = wd(scene, 1, 'use');
  const other = wd(scene, 1, 'any');
  const eqA = wd(scene, 3, 'equal', 1);
  const half = wd(scene, 4, 'ninety');
  const back = wd(scene, 5, 'on'); // a + b = 90° is said at the very end of line 5, so its panel stays into line 6
  const face = wd(scene, 5, 'faces');
  return (
    <>
      <Svg>
        <Poly g={H0} />
        <Circ g={H0} start={wd(scene, 0, 'sit')} />
        <On e={L(1)}>{range(6).map((k) => <Glow key={k} g={H0} k={k} start={wd(scene, 0, 'six') + k * 4} />)}</On>
        <Fd e={side + 8}>
          <Ln g={H0} a={1} b={4} start={wd(scene, 1, 'three', 0, 10)} color={VIO} w={10} />
          <Ln g={H0} a={2} b={5} start={wd(scene, 1, 'three', 0, 20)} color={VIO} w={10} />
        </Fd>
        {/* the two small triangles */}
        <Fd s={wd(scene, 2, 'two')}><polygon points={`${P(H0, 3)} ${O} ${P(H0, 5)}`} fill={GT} /></Fd>
        <Fd s={wd(scene, 2, 'two', 0, 12)}><polygon points={`${P(H0, 0)} ${O} ${P(H0, 5)}`} fill={VT} /></Fd>
        <Fd e={back + 8}>
          <Fd s={eqA}><Ang g={H0} v={3} a={O} b={5} r={96} color={GRN} /><Ang g={H0} v={5} a={O} b={3} r={96} color={GRN} /></Fd>
          <Fd s={eqA + 14}><Ang g={H0} v={0} a={O} b={5} color={VIO} /><Ang g={H0} v={5} a={O} b={0} color={VIO} /></Fd>
        </Fd>
        <Ln g={H0} a={3} b={0} start={wd(scene, 1, 'three')} color={VIO} w={12} />
        <Ln g={H0} a={3} b={5} start={other} color={C.ink} />
        <Ln g={H0} a={5} b={0} start={other + 10} color={C.ink} />
        <Fd e={back + 8}>
          <Ln g={H0} a={5} b={O} start={wd(scene, 2, 'join')} color={C.ink} w={6} dash="2 14" />
          <Fd s={wd(scene, 2, 'equal')}><Tk g={H0} a={[230, 470]} b={O} /><Tk g={H0} a={O} b={0} /><Tk g={H0} a={[575, 288]} b={O} /></Fd>
        </Fd>
        <Glow g={H0} k={5} start={other} color={AMB} />
        <Fd s={half}><RA g={H0} v={5} a={3} b={0} s={52} /></Fd>
        <Fd s={wd(scene, 1, 'center')}><circle cx={O[0]} cy={O[1]} r={14} fill={VIO} /></Fd>
        <Fd s={face}>
          <Ln g={H0} a={[600, 290]} b={[545, 425]} start={face} color={AMB} w={12} />
          <polygon points="532,456 522,412 566,430" fill={AMB} opacity={ease(f, face + 10, 6)} />
        </Fd>
      </Svg>
      {/* a sits in the 30-degree wedges, b in the 60-degree ones */}
      <Label x={292} y={436} center start={eqA} end={back} size={52} color="#07805a">a</Label>
      <Label x={524} y={300} center start={eqA} end={back} size={52} color="#07805a">a</Label>
      <Label x={672} y={414} center start={eqA + 14} end={back} size={52} color="#4b34c9">b</Label>
      <Label x={620} y={318} center start={eqA + 14} end={back} size={52} color="#4b34c9">b</Label>

      <Label x={900} y={190} end={L(1)} size={54}>Where do right angles come from?</Label>
      <Label x={900} y={310} start={wd(scene, 0, 'six')} end={L(1)} size={60} color={GRN}>6 corners, 1 circle</Label>
      <Label x={900} y={190} start={L(1)} end={L(2)} size={60} color={VIO}>3 long diagonals</Label>
      <Label x={900} y={290} start={wd(scene, 1, 'through')} end={L(2)} size={60}>through the center: diameters</Label>
      <Label x={900} y={450} start={wd(scene, 1, 'use')} end={L(2)} size={60} color={VIO}>1 long diagonal</Label>
      <Label x={900} y={550} start={wd(scene, 1, 'pick')} end={L(2)} size={60} color={AMB}>+ any other corner</Label>
      <Label x={900} y={190} start={L(2)} end={L(3)} size={60}>Join the corner to the center</Label>
      <Label x={900} y={310} start={wd(scene, 2, 'two')} end={L(3)} size={60}>2 small triangles</Label>
      <Label x={900} y={430} start={wd(scene, 2, 'two', 1)} end={wd(scene, 3, 'our')} size={60}>2 equal sides in each<span style={{ opacity: ease(f, wd(scene, 2, 'both'), 8) }}>: radii</span></Label>

      <Label x={900} y={170} start={L(3)} end={back} size={60}>equal sides → equal angles</Label>
      <Eq x={900} y={290} end={back} size={64} parts={[[<span key="o" style={{ color: AMB }}>our corner</span>, wd(scene, 3, 'our')], [T`=`, wd(scene, 3, 'one')], [T`a`, wd(scene, 3, 'one'), '#07805a'], [T`+\; b`, wd(scene, 3, 'one', 0, 10), '#4b34c9']]} />
      <Eq x={900} y={430} end={back} size={64} parts={[[T`a + a`, wd(scene, 4, 'two'), '#07805a'], [T`+\; b + b`, wd(scene, 4, 'pairs'), '#4b34c9'], [T`= 180^\circ`, wd(scene, 4, 'one')]]} />
      <Eq x={900} y={560} size={72} parts={[[T`a + b`, wd(scene, 4, 'half')], [T`= 90^\circ`, half, GRN]]} end={back} />

      <Label x={900} y={190} start={back} size={60}>It works both ways:</Label>
      <Label x={900} y={330} start={back} size={60} color={VIO}>long diagonal as a side</Label>
      <Label x={900} y={420} start={back} size={60}>→ right angle</Label>
      <Label x={900} y={560} start={wd(scene, 5, 'right')} size={60} color={GRN}>right angle</Label>
      <Label x={900} y={650} start={face} size={60}>→ faces a side through the center</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const DIAMS: [number, number][] = [[3, 0], [4, 1], [5, 2]];
const THIRDS = (d: number) => range(6).filter((k) => !DIAMS[d].includes(k));
/** Small hexagon with one right triangle, its diameter and square corner. */
const Mini: React.FC<{ x: number; y: number; ks: number[] }> = ({ x, y, ks }) => {
  const g = hex(x, y, 88);
  return <><Poly g={g} /><Tri g={g} ks={ks} mark diam /></>;
};
const Sol1Count: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const three = L(0) + 68; // words.json puts "three" on "Each" (96); the audio gap list has it at 68-77
  const each = wd(scene, 0, 'each');
  const hop = wd(scene, 0, 'four');
  const hopEnd = wd(scene, 1, 'two');
  const thirds = THIRDS(0);
  const idx = Math.min(3, Math.floor((f - hop) / 20));
  const no = wd(scene, 1, 'no');
  const ctr = wd(scene, 1, 'center');
  const row = [wd(scene, 2, 'three'), wd(scene, 2, 'three', 0, 12), wd(scene, 2, 'three', 0, 24)];
  const end = lineEnd(scene, 3);
  return (
    <>
      <Confetti x={1200} y={520} start={end} seed={12} />
      <Svg>
        <On e={L(2)}>
          <Poly g={H0} />
          <Circ g={H0} />
          <Fd e={each + 8}>{[1, 2].map((d) => <Ln key={d} g={H0} a={DIAMS[d][0]} b={DIAMS[d][1]} start={wd(scene, 0, 'long') + d * 12} color={VIO} w={12} />)}</Fd>
          <On s={hop} e={hopEnd}><Tri g={H0} ks={[3, 0, thirds[Math.max(0, idx)]]} mark /></On>
          <Ln g={H0} a={3} b={0} start={wd(scene, 0, 'long')} color={VIO} w={12} />
          <On s={each} e={hopEnd}>{thirds.map((k) => <Glow key={k} g={H0} k={k} start={each} color={AMB} />)}</On>
          <Ln g={H0} a={4} b={1} start={hopEnd} color={AMB} w={12} />
          <Fd s={ctr}><circle cx={O[0]} cy={O[1]} r={46} fill="none" stroke={RED} strokeWidth={9} /></Fd>
        </On>
        <On s={L(2)}>
          {DIAMS.map((_, d) => <Fd key={d} s={row[d] - (d ? 0 : 20)}>{THIRDS(d).map((k, i) => <Mini key={k} x={155 + i * 200} y={225 + d * 210} ks={[...DIAMS[d], k]} />)}</Fd>)}
        </On>
      </Svg>
      <Eq x={900} y={150} size={64} parts={[[T`3`, three, VIO], [<span key="a">long diagonals</span>, wd(scene, 0, 'long')]]} />
      <Eq x={900} y={250} size={64} parts={[[T`4`, wd(scene, 0, 'four'), AMB], [<span key="a">other corners for each</span>, wd(scene, 0, 'other')]]} />
      <Label x={900} y={410} start={hopEnd} end={L(2)} size={54}>Two long diagonals in one triangle?</Label>
      <Label x={900} y={510} start={no} end={L(2)} size={58} color={RED}>No: they meet at the center</Label>
      <Label x={900} y={610} start={wd(scene, 1, 'no', 1)} end={wd(scene, 2, 'twenty')} size={54} color={GRN}>So no repeats</Label>
      <Eq x={900} y={365} size={68} parts={[[T`3`, wd(scene, 2, 'three'), VIO], [T`\times`, wd(scene, 2, 'times')], [T`4`, wd(scene, 2, 'four'), AMB], [T`= 12`, wd(scene, 2, 'twelve'), GRN], [<span key="a">right triangles</span>, wd(scene, 2, 'right')]]} />
      <Eq x={900} y={480} size={72} parts={[[T`\dfrac{12}{20}`, wd(scene, 2, 'twenty')], [T`=`, wd(scene, 2, 'probability')], [T`\dfrac{3}{5}`, wd(scene, 3, 'five'), OK]]} />
      <On s={L(2)}><ChoiceRow y={684} greenAt={wd(scene, 3, 'e')} /></On>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const TX = [900, 1190, 1640];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const steps = wd(scene, 0, 'steps');
  const g2 = [wd(scene, 1, 'one'), wd(scene, 1, 'one', 1), wd(scene, 1, 'four')];
  const mid = wd(scene, 3, 'any');
  const midK = (5 + Math.min(5, Math.floor((f - mid) / 19))) % 6;
  const two = [0, 1, 2].map((i) => wd(scene, 4, 'two', i));
  const twin = wd(scene, 4, 'neighbor');
  const g3 = [wd(scene, 5, 'one'), wd(scene, 5, 'two'), wd(scene, 5, 'three')];
  const diag = wd(scene, 5, 'long');
  const gapL = (k: number, r: number, s: number, e: number, t: string, c: string) => <Label x={P(H0, k, r)[0]} y={P(H0, k, r)[1]} center start={s} end={e} size={64} color={c}>{t}</Label>;
  const sixty = wd(scene, 4, 'sixty');
  const th = (i: number, s: number, t: string) => <Label x={TX[i]} y={240} start={s} size={50} color={C.muted}>{t}</Label>;
  return (
    <>
      <Svg>
        <Poly g={H0} />
        <On e={mid}>
          <Fd s={wd(scene, 0, 'twenty')}><Tri g={H0} ks={[4, 5, 0]} fill={NT} /></Fd>
          <Walk g={H0} k0={4} gaps={[1, 1, 4]} t={(j) => steps + j * 14} />
          <Fd s={wd(scene, 2, 'one', 1)}><Ang g={H0} v={5} a={4} b={0} r={46} color={AMB} /></Fd>
          <Fd s={wd(scene, 2, 'thirty')}><Ang g={H0} v={4} a={5} b={0} r={110} color={AMB} /><Ang g={H0} v={0} a={5} b={4} r={110} color={AMB} /></Fd>
        </On>
        <On s={mid} e={L(4)}>
          <Tri g={H0} ks={[(midK + 5) % 6, midK, (midK + 1) % 6]} fill={NT} />
          <Glow g={H0} k={midK} color={AMB} />
        </On>
        <On s={L(4)} e={twin}>
          <Tri g={H0} ks={[0, 2, 4]} fill={NT} />
          <Walk g={H0} k0={0} gaps={[2, 2, 2]} t={(j) => two[Math.floor(j / 2)] + (j % 2) * 8} />
          <Fd s={sixty}><Ang g={H0} v={0} a={2} b={4} color={AMB} /><Ang g={H0} v={2} a={4} b={0} color={AMB} /><Ang g={H0} v={4} a={0} b={2} color={AMB} /></Fd>
        </On>
        <On s={twin} e={L(5)}><Tri g={H0} ks={[1, 3, 5]} fill={NT} /></On>
        <On s={L(5)}>
          <Tri g={H0} ks={[4, 5, 1]} fill={NT} />
          <Walk g={H0} k0={4} gaps={[1, 2, 3]} t={(j) => [g3[0], g3[1], g3[1] + 5, g3[2] + 6, g3[2] + 14, g3[2] + 22][j]} />
          <Ln g={H0} a={1} b={4} start={diag} color={VIO} w={14} />
          <Fd s={wd(scene, 5, 'right')}><RA g={H0} v={5} a={4} b={1} s={52} /></Fd>
        </On>
      </Svg>
      {gapL(4.5, 316, g2[0], mid, '1', GRN)}
      {gapL(5.5, 316, g2[1], mid, '1', AMB)}
      {gapL(2, 356, g2[2], mid, '4', VIO)}
      <Label x={562} y={274} center start={wd(scene, 2, 'one', 1)} end={mid} size={52}>120°</Label>
      <Label x={330} y={312} center start={wd(scene, 2, 'thirty')} end={mid} size={52}>30°</Label>
      <Label x={664} y={478} center start={wd(scene, 2, 'thirty')} end={mid} size={52}>30°</Label>
      {gapL(1, 356, two[0], twin, '2', GRN)}
      {gapL(3, 356, two[1], twin, '2', AMB)}
      {gapL(5, 356, two[2], twin, '2', VIO)}
      <Label x={630} y={470} center start={sixty} end={twin} size={52}>60°</Label>
      <Label x={392} y={606} center start={sixty} end={twin} size={52}>60°</Label>
      <Label x={392} y={334} center start={sixty} end={twin} size={52}>60°</Label>
      {gapL(4.5, 316, g3[0], INF, '1', GRN)}
      {gapL(0, 356, g3[1], INF, '2', AMB)}
      {gapL(2.5, 316, g3[2], INF, '3', VIO)}

      <Label x={900} y={140} size={60}>Sort all 20 triangles by gaps</Label>
      <Label x={900} y={270} start={wd(scene, 0, 'count')} end={L(1)} size={56} color={GRN}>gap = steps to the next corner</Label>
      {th(0, L(1), '3 gaps')}
      {th(1, wd(scene, 2, 'one', 1), 'angles')}
      {th(2, wd(scene, 3, 'six', 1), 'triangles')}
      <Label x={900} y={580} start={wd(scene, 1, 'add')} end={L(6)} size={56}>The 3 gaps add up to 6.</Label>
      <Eq x={TX[0]} y={305} parts={[[T`1,`, g2[0], GRN], [T`1,`, g2[1], AMB], [T`4`, g2[2], VIO]]} />
      <Eq x={TX[1]} y={305} parts={[[T`120^\circ,`, wd(scene, 2, 'one', 1)], [T`30^\circ, 30^\circ`, wd(scene, 2, 'thirty')]]} />
      <Eq x={TX[2] + 70} y={305} parts={[[T`6`, wd(scene, 3, 'six', 1), RED]]} />
      <Eq x={TX[0]} y={390} parts={[[T`2,`, two[0], GRN], [T`2,`, two[1], AMB], [T`2`, two[2], VIO]]} />
      <Eq x={TX[1]} y={390} parts={[[T`60^\circ, 60^\circ, 60^\circ`, sixty]]} />
      <Eq x={TX[2] + 70} y={390} parts={[[T`2`, wd(scene, 4, 'two', 3), RED]]} />
      <Eq x={TX[0]} y={475} parts={[[T`1,`, g3[0], GRN], [T`2,`, g3[1], AMB], [T`3`, g3[2], VIO]]} />
      <Eq x={TX[1]} y={475} parts={[[<span key="r">right angle!</span>, wd(scene, 5, 'right'), GRN]]} />
      <Eq x={TX[2] + 58} y={475} parts={[[T`12`, wd(scene, 6, 'twelve'), GRN]]} />
      <Eq x={900} y={640} size={68} parts={[[T`20`, wd(scene, 6, 'twenty')], [T`{}-6`, wd(scene, 6, 'minus'), RED], [T`{}-2`, wd(scene, 6, 'minus', 1), RED], [T`= 12`, wd(scene, 6, 'twelve'), GRN]]} />
      <Eq x={1590} y={600} size={64} parts={[[T`\dfrac{12}{20}`, wd(scene, 6, 'twelve', 1)], [<span key="a">again</span>, wd(scene, 6, 'again')]]} />
    </>
  );
};

// ---------- traps (one scene each, so every correction can wait for its word and still stay 2 s) ----------
const Traps: SceneComponent = ({ scene }) => {
  const b = wd(scene, 0, 'three');
  const four = wd(scene, 0, 'four');
  return (
    <>
      <Svg>
        <Poly g={H0} />
        <Ln g={H0} a={3} b={0} start={wd(scene, 0, 'traps')} color={VIO} w={12} />
        {[5, 1].map((k, i) => <Glow key={k} g={H0} k={k} start={wd(scene, 0, 'two', 0, i * 6)} color={RED} />)}
        {[4, 2].map((k, i) => <Glow key={k} g={H0} k={k} start={four + i * 4} color={GRN} />)}
      </Svg>
      <Label x={900} y={160} end={b} size={50}>Where do wrong answers come from?</Label>
      <Eq x={900} y={150} size={68} parts={[[T`\dfrac{3}{10}`, b, RED], [T`= \dfrac{6}{20}`, wd(scene, 0, 'six')]]} />
      <Label x={900} y={360} start={wd(scene, 0, 'each')} size={56}>Each long diagonal gets</Label>
      <Label x={900} y={450} start={wd(scene, 0, 'two')} size={56} color={RED}>only 2 other corners.</Label>
      <Label x={900} y={540} start={four} size={56} color={GRN}>But there are 4.</Label>
      <ChoiceRow y={684} red={[[1, b, INF]]} greenAt={-1} />
    </>
  );
};
const TrapPairs: SceneComponent = ({ scene }) => {
  const opp = wd(scene, 0, 'opposite');
  const three = wd(scene, 0, 'three');
  return (
    <>
      <Svg>
        <Poly g={H0} />
        {[3, 0].map((k) => <Glow key={k} g={H0} k={k} color={RED} />)}
        <Ln g={H0} a={3} b={0} start={opp} color={RED} w={10} dash="2 20" />
        <Glow g={H0} k={5} start={three} color={GRN} />
      </Svg>
      <Eq x={900} y={150} size={68} parts={[[T`\dfrac{1}{5}`, wd(scene, 0, 'one'), RED]]} />
      <Label x={900} y={360} start={wd(scene, 0, 'two')} size={56} color={RED}>2 random corners: opposite?</Label>
      <Label x={900} y={450} start={opp} size={56}>3 of the 15 pairs are opposite</Label>
      <Label x={900} y={540} start={three} size={56} color={GRN}>But we choose 3 corners.</Label>
      <ChoiceRow y={684} red={[[0, -INF, INF]]} greenAt={-1} />
    </>
  );
};
const TrapNotRight: SceneComponent = ({ scene }) => {
  const notRight = [...range(6).map((m) => [(m + 5) % 6, m, (m + 1) % 6]), [0, 2, 4], [1, 3, 5]];
  return (
    <>
      <Svg>
        {notRight.map((ks, i) => {
          const g = hex(155 + (i % 4) * 200, 330 + Math.floor(i / 4) * 230, 88);
          return <g key={i}><Poly g={g} /><Fd s={i * 6 - 8}><Tri g={g} ks={ks} fill="rgba(239,67,67,0.22)" /></Fd></g>;
        })}
      </Svg>
      <Eq x={900} y={150} size={68} parts={[[T`\dfrac{2}{5}`, wd(scene, 0, 'two'), RED], [T`= \dfrac{8}{20}`, wd(scene, 0, 'eight')]]} />
      <Label x={900} y={360} start={wd(scene, 0, 'those')} size={56}>These 8 triangles</Label>
      <Label x={900} y={450} start={wd(scene, 0, 'not')} size={56} color={RED}>are NOT right.</Label>
      <ChoiceRow y={684} red={[[2, -INF, INF]]} greenAt={-1} />
    </>
  );
};
const TrapHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const share = wd(scene, 0, 'equal');
  const cols = [GRN, VIO, AMB];
  return (
    <>
      <Svg>
        <Poly g={H0} />
        {DIAMS.map(([p, q], d) => <Ln key={d} g={H0} a={p} b={q} start={wd(scene, 0, 'three') + d * 10} color={cols[d]} w={14} />)}
      </Svg>
      <Eq x={900} y={150} size={68} parts={[[T`\dfrac{1}{2}`, wd(scene, 0, 'one'), RED], [T`= \dfrac{10}{20}`, wd(scene, 0, 'ten')]]} />
      {f >= share && range(3).map((d) => (
        <div key={d} style={{ position: 'absolute', left: 900 + d * 250, top: 350, width: 220, height: 96, borderRadius: 20, background: cols[d], color: '#fff', fontSize: 52, fontWeight: 900, lineHeight: '96px', textAlign: 'center', opacity: ease(f, share + d * 5, 6) }}>share</div>
      ))}
      <Label x={900} y={480} start={wd(scene, 1, 'multiple')} size={52}>3 equal shares → a multiple of 3</Label>
      <Label x={900} y={570} start={wd(scene, 1, 'ten')} size={56} color={RED}>10 is not a multiple of 3</Label>
      <ChoiceRow y={684} red={[[3, -INF, INF]]} greenAt={-1} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t: number[] }> = ({ x, y, w, sz, t }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3 }}>
      <span style={{ opacity: ease(f, t[0], 8) }}>Choose 3 different corners of a regular polygon with <b style={{ color: GRN, whiteSpace: 'nowrap' }}>16 sides</b>.</span>{' '}
      <span style={{ opacity: ease(f, t[1], 8) }}>What is the probability that they make a <b style={{ color: GRN }}>right triangle</b>?</span>
    </div>
  );
};
const V0 = G16(470, 470, 310);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={V0} /></Svg>
    <Chip x={900} y={160} color={GRN} size={60}>Your turn!</Chip>
    <VCard x={900} y={290} w={940} sz={58} t={[wd(scene, 0, 'now'), at(scene, 1)]} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={G16(290, 580, 215)} /></Svg>
    <Chip x={740} y={180} center color={GRN} size={48}>Comment your answer</Chip>
    <VCard x={1060} y={250} w={815} sz={56} t={[-20, -20]} />
    <Countdown scene={scene} seconds={5} x={775} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const d0 = wd(scene, 0, 'eight');
  const each = wd(scene, 0, 'each');
  const fourteen = wd(scene, 0, 'fourteen');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Confetti x={1400} y={480} start={end} seed={5} />
      <Svg>
        <Fd e={each + 8} to={0.25}>{range(8).map((i) => <Ln key={i} g={V0} a={i} b={i + 8} start={d0 + i * 6} color={VIO} w={9} dur={9} />)}</Fd>
        <Poly g={V0} />
        <Ln g={V0} a={0} b={8} start={each} color={VIO} w={14} />
        {range(16).filter((k) => k % 8).map((k, i) => <Glow key={k} g={V0} k={k} start={fourteen + i} color={AMB} />)}
      </Svg>
      <Eq x={900} y={140} size={60} parts={[[T`8`, d0, VIO], [<span key="a">opposite pairs,</span>, wd(scene, 0, 'opposite')], [T`14`, fourteen, AMB], [<span key="b">left</span>, wd(scene, 0, 'corners', 1)]]} />
      <Eq x={900} y={236} size={60} parts={[[T`8`, wd(scene, 1, 'eight'), VIO], [T`\times\; 14`, wd(scene, 1, 'times')], [T`= 112`, wd(scene, 1, 'one'), GRN], [<span key="a">right triangles</span>, wd(scene, 1, 'right')]]} />
      <AllRow scene={scene} />
      <Eq x={900} y={502} size={60} parts={[[T`560`, wd(scene, 3, 'five')], [T`= 5 \times 112`, wd(scene, 3, 'five', 1)]]} />
      <Eq x={900} y={620} size={76} parts={[[T`\dfrac{112}{560}`, wd(scene, 3, 'so')], [T`=`, wd(scene, 3, 'probability')], [T`\dfrac{1}{5}`, wd(scene, 4, 'five'), OK]]} />
      <Chime start={end} />
    </>
  );
};
/** (16 × 15 × 14) / 6 = 560: each number at its word; the bar comes with "divided". */
const AllRow: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (t: number) => ({ opacity: ease(f, t, 6) });
  if (f < at(scene, 2)) return null;
  return (
    <div style={{ position: 'absolute', left: 900, top: 330, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 54, fontWeight: 800 }}>all:</span>
      <div style={{ textAlign: 'center' }}>
        <div style={{ height: 76, display: 'flex', gap: 14, justifyContent: 'center' }}>
          <span style={o(wd(scene, 2, 'sixteen'))}><Tex tex="16" size={58} /></span>
          <span style={o(wd(scene, 2, 'times'))}><Tex tex={T`\times\; 15`} size={58} /></span>
          <span style={o(wd(scene, 2, 'times', 1))}><Tex tex={T`\times\; 14`} size={58} /></span>
        </div>
        <div style={{ height: 5, background: C.ink, ...o(wd(scene, 2, 'divided')) }} />
        <div style={{ height: 76, ...o(wd(scene, 2, 'six')) }}><Tex tex="6" size={58} /></div>
      </div>
      <span style={o(wd(scene, 2, 'five'))}><Tex tex={T`= 560`} size={60} /></span>
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const ks = [5, 4, 2, 1];
  const face = wd(scene, 0, 'faces');
  return (
    <>
      <Svg>
        <Poly g={H0} />
        <Circ g={H0} />
        <Tri g={H0} ks={[3, 0, ks[Math.floor(f / 46) % 4]]} diam />
        <Glow g={H0} k={ks[Math.floor(f / 46) % 4]} color={AMB} />
        <RA g={H0} v={ks[Math.floor(f / 46) % 4]} a={3} b={0} s={52} />
      </Svg>
      <Label x={900} y={170} size={60}>Corners on a circle:</Label>
      <Label x={900} y={260} start={wd(scene, 0, 'right')} size={60} color={GRN}>a right angle</Label>
      <Label x={900} y={350} start={face} size={60} color={VIO}>always faces a diameter</Label>
      <Label x={900} y={500} start={wd(scene, 1, 'count')} size={56}>1. Count the diameters</Label>
      <Label x={900} y={590} start={wd(scene, 1, 'then')} size={56}>2. Count the corners left</Label>
      <Label x={900} y={680} start={wd(scene, 1, 'then', 1)} size={56}>3. Compare with all triangles</Label>
      <SignOff start={L2} text="Hunt for hexagons!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-total': Sol1Total, 'sol1-angle': Sol1Angle, 'sol1-count': Sol1Count,
  sol2: Sol2, traps: Traps, 'traps-pairs': TrapPairs, 'traps-not-right': TrapNotRight, 'traps-half': TrapHalf, variant: Variant, try2: Try2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): three corners in a row (30-30-120), so it gives nothing away.
export const Thumb: React.FC = () => {
  const g = hex(330, 300, 270);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['90°', <span key="u" style={{ color: RED }}>or Not?</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        <polygon points={poly(g, range(6))} fill="#fff" stroke={GREY} strokeWidth={10} strokeLinejoin="round" />
        <polygon points={poly(g, [4, 5, 0])} fill="rgba(12,194,129,0.30)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        {range(6).map((k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={18} fill={C.ink} />)}
        {[4, 5, 0].map((k) => <g key={k}><circle cx={P(g, k)[0]} cy={P(g, k)[1]} r={40} fill={AMB} opacity={0.35} /><circle cx={P(g, k)[0]} cy={P(g, k)[1]} r={25} fill={AMB} /></g>)}
        <text x={446} y={134} fontSize={92} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};
