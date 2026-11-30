import { createContext, useContext } from 'react';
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

export const SLUG = '2026-11-29-seven-team-loops';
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
const GREY = '#9aa3b5';
const NEU = '#e8eaf1';

type Pt = [number, number];
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken word / phrase (tokens as in words.json, e.g. "thirty-five") in line i; `nth` = which occurrence. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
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
const W = (t: string, color: string = C.ink) => <span style={{ fontSize: 58, fontWeight: 800, color }}>{t}</span>;

// ---------- building blocks ----------
const Parts: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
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

const Badge: React.FC<{ x: number; y: number; value: string; sub?: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 140, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.1 }}>{sub}</div>}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Pinned "N groups" pill, top-left under the chapter pill. */
const Pin: React.FC<{ start: number; text: string }> = ({ start, text }) => (
  <Chip x={60} y={128} start={start} color={GRN} size={56}>{text}</Chip>
);

// ---------- SVG layer + league ----------
const Svg: React.FC<{ children: React.ReactNode; op?: number }> = ({ children, op = 1 }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: op, overflow: 'visible' }}>{children}</svg>
);
const ViewCtx = createContext(1);
const P: Pt[] = [[960, 190], [1179, 295], [1233, 532], [1081, 722], [839, 722], [687, 532], [741, 295]];
const pt = (n: number): Pt => P[n - 1];
const R = 52;
/** Screen position of league point p when the league is drawn at scale s around (cx, cy). */
const sp = (p: Pt, cx: number, cy: number, s: number): Pt => [cx + s * (p[0] - 960), cy + s * (p[1] - 470)];

const League: React.FC<{ cx?: number; cy?: number; s?: number; children: React.ReactNode }> = ({ cx = 960, cy = 470, s = 1, children }) => (
  <Svg>
    <ViewCtx.Provider value={s}>
      <g transform={`translate(${cx} ${cy}) scale(${s}) translate(-960 -470)`}>{children}</g>
    </ViewCtx.Provider>
  </Svg>
);

/** Arrow a -> b (head at b), drawn on from `start`. Optional curve (`bulge`), dash, glow; `greyAt` turns it into a faint grey arrow. */
const Arrow: React.FC<{ a: Pt; b: Pt; start: number; end?: number; dur?: number; color?: string; w?: number; op?: number; bulge?: number; dash?: boolean; pad0?: number; pad1?: number; glow?: boolean; greyAt?: number; dimAt?: number }> = ({
  a, b, start, end = INF, dur = 10, color = GRN, w = 10, op = 1, bulge = 0, dash = false, pad0 = R + 6, pad1 = R + 8, glow = false, greyAt = INF, dimAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const grey = f >= greyAt;
  const col = grey ? GREY : color;
  const ww = grey ? 5 : w;
  const o = op * (grey ? (f >= dimAt ? 0.1 : 0.4) : 1) * (1 - ease(f, end - 6, 6));
  const p = ease(f, start, dur);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const p0: Pt = [a[0] + ux * pad0, a[1] + uy * pad0];
  const p1: Pt = [b[0] - ux * pad1, b[1] - uy * pad1];
  const c: Pt = [(p0[0] + p1[0]) / 2 + nx * bulge, (p0[1] + p1[1]) / 2 + ny * bulge];
  let tx = p1[0] - c[0], ty = p1[1] - c[1];
  const tl = Math.hypot(tx, ty) || 1;
  tx /= tl; ty /= tl;
  const h = ww * 2.6 + 12;
  const base: Pt = [p1[0] - tx * h, p1[1] - ty * h];
  const e: Pt = [p1[0] - tx * h * 0.7, p1[1] - ty * h * 0.7];
  const d = `M ${p0[0]} ${p0[1]} Q ${c[0]} ${c[1]} ${e[0]} ${e[1]}`;
  const head = `${p1[0]},${p1[1]} ${base[0] + (-ty) * h * 0.55},${base[1] + tx * h * 0.55} ${base[0] - (-ty) * h * 0.55},${base[1] - tx * h * 0.55}`;
  const ho = dash ? p : Math.max(0, (p - 0.75) / 0.25);
  return (
    <g opacity={o}>
      {glow && <path d={d} fill="none" stroke={col} strokeWidth={ww * 2.6} strokeLinecap="round" opacity={0.2} pathLength={1} strokeDasharray={`${p} 2`} />}
      <path d={d} fill="none" stroke={col} strokeWidth={ww} strokeLinecap="round" {...(dash ? { strokeDasharray: `${ww * 1.8} ${ww * 1.6}` } : { pathLength: 1, strokeDasharray: `${p} 2` })} opacity={dash ? p : 1} />
      <polygon points={head} fill={col} opacity={ho} />
    </g>
  );
};

/** Faint undirected game line. */
const Line: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number }> = ({ a, b, start, end = INF, color = '#c3c9d8', w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={1 - ease(f, end - 6, 6)} />;
};

/** A team badge: white disc, dark ring, jersey number (>= 48 px on screen). */
const Team: React.FC<{ p: Pt; n?: number | string | null; start?: number; numAt?: number; sc?: number; ring?: string; fill?: string; op?: number; r?: number; fs?: number; end?: number }> = ({
  p, n = null, start = -1000, numAt, sc = 1, ring = C.ink, fill = '#fff', op = 1, r = R, fs = 72, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.min(1.15, pop(f, start)) * sc;
  const showNum = n !== null && f >= (numAt ?? start);
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${k})`} opacity={op}>
      <circle r={r} fill={fill} stroke={ring} strokeWidth={7} />
      {showNum && <text textAnchor="middle" dy="0.35em" fontSize={fs} fontWeight={800} fill={fill === '#fff' ? C.ink : '#fff'}>{n}</text>}
    </g>
  );
};

const Halo: React.FC<{ p: Pt; start: number; end?: number; color?: string; r?: number }> = ({ p, start, end = INF, color = AMB, r = R + 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r + 4 * Math.sin((f - start) / 4)} fill="none" stroke={color} strokeWidth={9} opacity={ease(f, start, 6) * (1 - ease(f, end - 6, 6))} />;
};

/** Text in the league's coordinates, kept at `px` on screen. */
const SText: React.FC<{ x: number; y: number; px: number; start?: number; end?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, px, start = -1000, end = INF, color = C.ink, weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = useContext(ViewCtx);
  if (f < start || f >= end) return null;
  return <text x={x} y={y} textAnchor="middle" fontSize={px / s} fontWeight={weight} fill={color} opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))}>{children}</text>;
};

const Crown: React.FC<{ p: Pt; start: number; end?: number; fall?: number; r?: number; size?: number; col?: string }> = ({ p, start, end = INF, fall = INF, r = R, size = 68 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.min(1.15, pop(f, start));
  const t = Math.max(0, f - fall);
  const dy = t * t * 0.9;
  const rot = t * 5;
  const o = 1 - (t > 0 ? ease(f, fall + 6, 14) : 0);
  return (
    <g transform={`translate(${p[0]} ${p[1] - r + 4 + dy}) rotate(${rot}) scale(${k})`} opacity={o}>
      <text textAnchor="middle" fontSize={size} dy="-0.05em">👑</text>
    </g>
  );
};

const LOOP: [number, number][] = [[1, 3], [3, 5], [5, 1]];
const Teams7: React.FC<{ start?: (i: number) => number; numAt?: (i: number) => number; ring?: Record<number, string>; sc?: Record<number, number>; op?: number }> = ({ start = () => -1000, numAt, ring = {}, sc = {}, op = 1 }) => (
  <>
    {P.map((p, k) => <Team key={k} p={p} n={k + 1} start={start(k)} numAt={numAt ? numAt(k) : undefined} ring={ring[k + 1] ?? C.ink} sc={sc[k + 1] ?? 1} op={op} />)}
  </>
);

// ---------- rock paper scissors ----------
const RpsIcon: React.FC<{ p: Pt; e: string; start: number }> = ({ p, e, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${Math.min(1.1, pop(f, start))})`}>
      <circle r={80} fill="#fff" stroke={VIO} strokeWidth={7} />
      <text textAnchor="middle" fontSize={96} dy="0.36em">{e}</text>
    </g>
  );
};
const Rps: React.FC<{ c: Pt; k?: number; icons: [number, number, number]; arrows: [number, number, number] }> = ({ c, k = 1, icons, arrows }) => {
  const r: Pt = [c[0], c[1] - 150 * k], sc: Pt = [c[0] + 150 * k, c[1] + 110 * k], pa: Pt = [c[0] - 150 * k, c[1] + 110 * k];
  const ar = 80 + 8;
  return (
    <>
      <RpsIcon p={r} e="✊" start={icons[0]} />
      <RpsIcon p={sc} e="✌️" start={icons[1]} />
      <RpsIcon p={pa} e="✋" start={icons[2]} />
      <Arrow a={r} b={sc} start={arrows[0]} color={VIO} w={9} pad0={ar} pad1={ar + 6} />
      <Arrow a={sc} b={pa} start={arrows[1]} color={VIO} w={9} pad0={ar} pad1={ar + 6} />
      <Arrow a={pa} b={r} start={arrows[2]} color={VIO} w={9} pad0={ar} pad1={ar + 6} />
    </>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: [number, number, number]; variant?: boolean; start?: number }> = ({ x = 60, y = 150, w, sz, m = [INF, INF, INF], variant = false, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {variant ? (
        <>{mk(m[0], 'Nine teams each play every other team once, with no ties.')} {mk(m[1], 'Every team wins exactly 4 games.')} {mk(m[2], 'How many loops are there?')}</>
      ) : (
        <>{mk(m[0], 'Seven teams each play every other team once, with no ties.')} {mk(m[1], 'Every team wins exactly 3 games.')} {mk(m[2], 'A group of 3 teams is called a loop if each of the three beat exactly one of the other two.')} How many loops are there?</>
      )}
    </div>
  );
};
const CH = ['7', '12', '14', '21', '35'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 50, gap = 14, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- mini circles (7 spots) ----------
const spot = (cx: number, cy: number, r: number, k: number): Pt => [cx + r * Math.sin((2 * Math.PI * k) / 7), cy - r * Math.cos((2 * Math.PI * k) / 7)];
const DOT = 24;
const MiniCircle: React.FC<{ cx: number; cy: number; r: number; lit?: number[]; litColor?: string; start?: number }> = ({ cx, cy, r, lit = [], litColor = OK, start = -1000 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8);
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#dde1ec" strokeWidth={6} />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => {
        const q = spot(cx, cy, r, k);
        return <circle key={k} cx={q[0]} cy={q[1]} r={DOT} fill={lit.includes(k) ? litColor : '#fff'} stroke={lit.includes(k) ? litColor : GREY} strokeWidth={5} />;
      })}
    </g>
  );
};
/** A loop shape (3 spots) drawn as a cycle of arrows, rotated by `rot` spots. */
const Shape: React.FC<{ cx: number; cy: number; r: number; v: number[]; rot?: number; color?: string; start?: number; w?: number; op?: number }> = ({ cx, cy, r, v, rot = 0, color = GRN, start = -1000, w = 9, op = 1 }) => {
  const q = v.map((k) => spot(cx, cy, r, (k + rot) % 7));
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Arrow key={i} a={q[i]} b={q[(i + 1) % 3]} start={start + i * 6} dur={8} color={color} w={w} op={op} pad0={DOT + 4} pad1={DOT + 8} />
      ))}
    </>
  );
};
/** A shape spinning spot by spot: bright current copy plus faint ghosts of the earlier spots. */
const Spin: React.FC<{ cx: number; cy: number; r: number; v: number[]; t0: number; step: number; color?: string; ghosts?: boolean }> = ({ cx, cy, r, v, t0, step, color = GRN, ghosts = true }) => {
  const f = useCurrentFrame();
  const k = f < t0 ? 0 : Math.min(6, Math.floor((f - t0) / step));
  return (
    <>
      {ghosts && Array.from({ length: k }, (_, j) => <Shape key={j} cx={cx} cy={cy} r={r} v={v} rot={j} color={color} w={3} op={0.18} />)}
      <Shape key={`s${k}`} cx={cx} cy={cy} r={r} v={v} rot={k} color={color} />
    </>
  );
};
const spinLit = (f: number, t0: number, step: number, v0 = 0) => (f < t0 ? [v0] : Array.from({ length: Math.min(6, Math.floor((f - t0) / step)) + 1 }, (_, j) => (v0 + j) % 7));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const rk = wd(scene, 0, 'rock'), sc = wd(scene, 0, 'scissors'), pa = wd(scene, 0, 'paper');
  const rk2 = wd(scene, 0, 'rock', 1);
  const how = wd(scene, 0, 'how');
  return (
    <>
      <League>
        {LOOP.map(([a, b], i) => <Arrow key={i} a={pt(a)} b={pt(b)} start={how + i * 11} dur={12} w={13} glow />)}
        <Teams7 />
      </League>
      <Svg>
        <Rps c={[1580, 470]} k={1.05} icons={[rk, sc, pa]} arrows={[sc, pa, rk2]} />
      </Svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 4, 'seven'), wd(scene, 4, 'twelve'), wd(scene, 4, 'fourteen'), wd(scene, 4, 'twenty-one'), wd(scene, 4, 'thirty-five')];
  return (
    <>
      <League cx={960 - 480 * k} cy={470} s={1 - 0.3 * k}>
        {LOOP.map(([a, b], i) => <Arrow key={i} a={pt(a)} b={pt(b)} start={-1000} w={13} glow />)}
        <Teams7 />
      </League>
      <QCard x={980} y={130} w={880} sz={48} m={[wd(scene, 1, 'seven'), wd(scene, 2, 'every'), at(scene, 3)]} />
      <ChoiceRow x={980} y={720} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const cx = 620, cy = 480, s = 0.9;
  const six = wd(scene, 0, 'six');
  const others = [2, 3, 4, 5, 6, 7];
    const lp = [wd(scene, 1, 'beat'), wd(scene, 1, 'beat', 0, 14), wd(scene, 1, 'beat', 0, 28)];
  return (
    <>
      <League cx={cx} cy={cy} s={s}>
        {others.map((n, i) => <Line key={n} a={pt(1)} b={pt(n)} start={six + i * 3} end={L2} />)}
        {LOOP.map(([a, b], i) => <Arrow key={i} a={pt(a)} b={pt(b)} start={lp[i]} w={12} glow />)}
        <Teams7 sc={{ 1: 1.35 }} />
      </League>
      <Win from={0} to={L2}>
        <Chip x={1150} y={250} start={six} color={C.ink} soft size={64}>6 games</Chip>
        <Chip x={1150} y={380} start={wd(scene, 0, 'three')} color={OK} size={72}>3 W</Chip>
        <Chip x={1150} y={510} start={wd(scene, 0, 'three', 1)} color={GREY} size={72}>3 L</Chip>
      </Win>
      <Win from={L2}>
        {[[1, lp[0]], [3, lp[1]], [5, lp[2]]].map(([n, st]) => {
          const q = sp(pt(n), cx, cy, s);
          const off: Pt = n === 1 ? [0, -105] : n === 3 ? [170, 0] : [-170, 0];
          return <Chip key={n} x={q[0] + off[0]} y={q[1] + off[1] - 34} center start={st + 6} color={OK} soft size={50}>1 win</Chip>;
        })}
        <Svg>
          <Rps c={[1500, 470]} k={1.0} icons={[wd(scene, 1, 'circle'), wd(scene, 1, 'circle'), wd(scene, 1, 'circle')]} arrows={[wd(scene, 1, 'rock'), wd(scene, 1, 'paper'), wd(scene, 1, 'scissors')]} />
        </Svg>
        <Label x={1500} y={160} start={wd(scene, 1, 'the')} size={52} w={640} color={C.ink}>each wins 1 in the group</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={50} />
    <ChoiceRow x={60} y={560} size={54} gap={20} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: all the groups ----------
const Slot: React.FC<{ x: number; start: number; v: string }> = ({ x, start, v }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 90, top: 290, width: 180, height: 180, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${VIO}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: VIO }}>
      {f >= start && <span style={{ transform: `scale(${Math.min(1.15, pop(f, start))})` }}>{v}</span>}
    </div>
  );
};
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const three = wd(scene, 0, 'three');
  const w2 = (p: string, n = 0) => wd(scene, 1, p, n);
  const slotX = [560, 820, 1080];
  const slotAt = [w2('seven'), w2('six'), w2('five')];
  const orders = ['123', '132', '213', '231', '312', '321'];
  const sixAt = wd(scene, 2, 'six');
  return (
    <>
      <Label x={960} y={135} start={three} size={64} weight={900}>Groups of 3 teams</Label>
      {/* L1: seven teams, one group of three */}
      <Win from={0} to={L2}>
        <Svg>
          {P.map((_, k) => <Team key={k} p={[360 + k * 200, 440]} n={k + 1} start={wd(scene, 0, 'welcome')} r={48} fs={60} />)}
          {[0, 1, 2].map((k) => <Halo key={k} p={[360 + k * 200, 440]} start={three + 6 + k * 4} color={VIO} r={64} />)}
        </Svg>
      </Win>
      {/* L2: three slots */}
      <Win from={L2} to={L3}>
        {slotX.map((x, i) => (
          <div key={i}>
            <Label x={x} y={225} start={slotAt[i] - 6} size={50} color={C.muted}>{['1st', '2nd', '3rd'][i]}</Label>
            <Slot x={x} start={slotAt[i]} v={['7', '6', '5'][i]} />
          </div>
        ))}
        <Parts x={960} y={560} center size={80} parts={[[T`7`, w2('seven')], [T`\times 6`, w2('six')], [T`\times 5`, w2('five')], [T`= 210`, w2('two')]]} lastColor={GRN} />
      </Win>
      {/* L3: six orders */}
      <Win from={L3}>
        <Svg>
          {[1, 2, 3].map((n, k) => <Team key={n} p={[330 + k * 150, 330]} n={n} r={46} fs={60} start={wd(scene, 2, 'each')} />)}
        </Svg>
        {orders.map((o, i) => (
          <Chip key={o} x={900 + (i % 3) * 230} y={260 + Math.floor(i / 3) * 110} start={sixAt + i * 5} color={VIO} soft size={60}>{o}</Chip>
        ))}
        <Label x={1130} y={480} start={sixAt + 36} size={50} color={C.muted} w={900}>6 orders for one group</Label>
        <Parts x={960} y={610} center size={84} parts={[[T`210`, wd(scene, 2, 'two')], [T`\div 6 =`, wd(scene, 2, 'six', 1, -10)], [T`35`, wd(scene, 2, 'thirty-five')]]} lastColor={GRN} />
      </Win>
      <Pin start={wd(scene, 2, 'groups')} text="35 groups" />
    </>
  );
};

// ---------- solution 1: bosses ----------
const GT = (cx: number, cy: number, r: number): [Pt, Pt, Pt] => [[cx, cy - r], [cx - r * 0.866, cy + r * 0.5], [cx + r * 0.866, cy + r * 0.5]];
const GCOL = [TEAL, VIO, AMB];

const Boss: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const three = wd(scene, 0, 'three');
  const big = GT(960, 420, 175);
  const lp = GT(560, 430, 130), rp = GT(1360, 430, 130);
  const fl = wd(scene, 3, 'played');
  return (
    <>
      <Pin start={0} text="35 groups" />
      {/* L1 */}
      <Win from={0} to={L2}>
        <Svg>
          {[[0, 1], [1, 2], [2, 0]].map(([a, b], i) => <Line key={i} a={big[a]} b={big[b]} start={wd(scene, 0, 'play') + i * 9} w={10} color="#b9c0d0" />)}
          {big.map((p, i) => <Team key={i} p={p} fill={GCOL[i]} ring="#fff" r={62} start={three + i * 5} />)}
        </Svg>
        <Parts x={960} y={690} center size={64} parts={[[W('3 games'), wd(scene, 0, 'three', 1)], [T`\to`, wd(scene, 0, 'three', 2)], [W('3 wins to share', GRN), wd(scene, 0, 'three', 2)]]} />
      </Win>
      {/* L2-L3: the two cases */}
      <Win from={L2} to={L4}>
        <Svg>
          <g opacity={ease(useCurrentFrame(), L3, 8) > 0 ? 1 - 0.55 * ease(useCurrentFrame(), L3, 10) : 1}>
            {lp.map((p, i) => <Team key={i} p={p} fill={GCOL[i]} ring="#fff" r={46} start={wd(scene, 1, 'if')} />)}
            {[[0, 1], [1, 2], [2, 0]].map(([a, b], i) => <Arrow key={i} a={lp[a]} b={lp[b]} start={wd(scene, 1, 'one') + i * 6} w={9} pad0={50} pad1={56} />)}
          </g>
          {rp.map((p, i) => <Team key={i} p={p} fill={GCOL[i]} ring="#fff" r={46} start={wd(scene, 1, 'someone')} />)}
          {[[0, 1], [0, 2], [1, 2]].map(([a, b], i) => <Arrow key={i} a={rp[a]} b={rp[b]} start={wd(scene, 1, 'wins') + i * 6} w={9} color={GCOL[0]} pad0={50} pad1={56} />)}
          <Crown p={rp[0]} start={wd(scene, 2, 'boss')} r={46} size={64} />
        </Svg>
        <Chip x={560} y={150} center start={wd(scene, 1, 'loop')} color={OK} size={56}>loop</Chip>
        <Parts x={560} y={600} center size={68} parts={[[T`1 + 1 + 1`, wd(scene, 1, 'one')]]} />
        <Parts x={1360} y={600} center size={68} parts={[[T`2 + 1 + 0`, wd(scene, 1, 'two')]]} />
        <Label x={1360} y={720} start={wd(scene, 2, 'it')} size={56} color={AMB}>boss = beat both others</Label>
      </Win>
      {/* L4-L5: two bosses? */}
      <Win from={L4}>
        <Svg>
          {[[0, 1], [0, 2], [1, 2]].map(([a, b], i) => <Arrow key={i} a={big[a]} b={big[b]} start={L4 + 2 + i * 4} w={10} color={GCOL[0]} pad0={66} pad1={74} />)}
          {big.map((p, i) => <Team key={i} p={p} fill={GCOL[i]} ring="#fff" r={62} start={-1000} />)}
          <Crown p={big[0]} start={-1000} r={62} size={80} />
          <Crown p={big[1]} start={wd(scene, 3, 'two')} fall={wd(scene, 3, 'lost')} r={62} size={80} />
        </Svg>
        <Win from={fl} to={fl + 24}>
          <Svg><Arrow a={big[0]} b={big[1]} start={fl} dur={4} w={22} color={AMB} pad0={66} pad1={74} /></Svg>
        </Win>
        <Label x={1540} y={300} start={wd(scene, 3, 'two')} end={L5} size={64} color={C.ink}>2 bosses?</Label>
        <Label x={1540} y={400} start={wd(scene, 3, 'lost')} end={L5} size={120} color={RED}>✗</Label>
      </Win>
      <Win from={L5}>
        <Svg>
          {[[0, 1], [0, 2], [1, 2]].map(([a, b], i) => <Arrow key={i} a={big[a]} b={big[b]} start={-1000} w={10} color={GCOL[0]} pad0={66} pad1={74} />)}
          {big.map((p, i) => <Team key={i} p={p} fill={GCOL[i]} ring="#fff" r={62} start={-1000} />)}
          <Crown p={big[0]} start={-1000} r={62} size={80} />
        </Svg>
        <Parts x={960} y={690} center size={68} parts={[[W('Not a loop means', RED), wd(scene, 4, 'not')], [W('exactly 1 boss', GRN), wd(scene, 4, 'exactly')]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: count the non-loops ----------
const Count: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const cx = 480, cy = 470, s = 0.7;
  const end5 = lineEnd(scene, 4);
  const arr = [2, 3, 4];
  const aAt = [wd(scene, 0, 'beat') + 2, wd(scene, 0, 'beat') + 12, wd(scene, 0, 'exactly')];
  const take = wd(scene, 0, 'take');
  const groups: [number, number, number][] = [[1, 2, 3], [1, 2, 4], [1, 3, 4]];
  const gAt = [wd(scene, 1, 'picks'), wd(scene, 1, 'picks', 0, 20), wd(scene, 1, 'picks', 0, 40)];
  // L3: the crown steps round the seven teams
  const c0 = L3 + 2;
  const crownAt = (k: number) => c0 + k * 8;
  const f = useCurrentFrame();
  const ck = f < c0 ? -1 : Math.min(6, Math.floor((f - c0) / 8));
  const gRing = f < gAt[0] ? -1 : f >= L3 ? -1 : f >= gAt[2] ? 2 : f >= gAt[1] ? 1 : 0;
  const rings: Record<number, string> = {};
  if (gRing >= 0) { groups[gRing].slice(1).forEach((n) => { rings[n] = AMB; }); }
  return (
    <>
      <Pin start={0} text="35 groups" />
      <League cx={cx} cy={cy} s={s}>
        {arr.map((n, i) => <Arrow key={n} a={pt(1)} b={pt(n)} start={aAt[i]} w={14} color={GRN} greyAt={c0} />)}
        <Teams7 ring={rings} sc={{ 1: 1.2 }} />
        <Halo p={pt(1)} start={take} end={L3} />
        <Crown p={pt(1)} start={wd(scene, 1, 'boss')} end={L3} />
        {Array.from({ length: 7 }, (_, k) => <Crown key={k} p={pt(k + 1)} start={crownAt(k)} end={k === 6 ? L4 : crownAt(k + 1)} />)}
        {ck >= 0 && <Halo p={pt(ck + 1)} start={crownAt(ck)} end={crownAt(ck) + 8} />}
      </League>
      {/* L1 */}
      <Win from={0} to={L2}>
        <Label x={1400} y={300} start={wd(scene, 0, 'three')} size={72} color={OK} weight={900}>beat 3 teams</Label>
      </Win>
      {/* L2 */}
      <Win from={L2} to={L3}>
        {groups.map((g, i) => (
          <Chip key={i} x={1000} y={170 + i * 115} start={gAt[i]} color={AMB} soft size={60}>
            <span>👑</span><Tex tex={T`\{${g.join(', ')}\}`} size={60} />
          </Chip>
        ))}
        <Parts x={960} y={560} size={68} parts={[[W('pick 2 of 3'), wd(scene, 1, 'picks')], [T`\to`, wd(scene, 1, 'three', 1)], [W('3 ways', GRN), wd(scene, 1, 'three', 1)]]} />
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <Chip x={1000} y={170} start={wd(scene, 2, 'seven')} color={VIO} size={64}>× 7 teams</Chip>
        <Chip x={1000} y={290} start={wd(scene, 2, 'three')} color={AMB} soft size={60}>3 groups each</Chip>
        <Parts x={960} y={440} size={84} parts={[[T`7`, wd(scene, 2, 'seven', 1)], [T`\times 3`, wd(scene, 2, 'three', 1)], [T`= 21`, wd(scene, 2, 'twenty-one')]]} lastColor={RED} />
        <Chip x={1000} y={570} start={wd(scene, 2, 'not')} color={RED} size={60}>not loops</Chip>
      </Win>
      {/* L4-L5 */}
      <Win from={L4}>
        <Parts x={940} y={330} size={96} parts={[[T`35`, wd(scene, 3, 'thirty-five')], [T`- 21`, wd(scene, 3, 'minus')], [T`=`, wd(scene, 3, 'which')], [T`?`, wd(scene, 3, 'is')]]} end={L5} />
        <Parts x={940} y={330} size={104} parts={[[T`35 - 21 =`, L5], [T`14`, L5 + 2]]} lastColor={OK} />
        <ChoiceRow x={920} y={640} size={50} greenAt={L5 + 4} start={L4} />
        <Confetti x={1700} y={250} start={end5} seed={7} />
      </Win>
      <Chime start={end5} />
    </>
  );
};

// ---------- solution 2: build a league ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const put = wd(scene, 0, 'put');
  const one = wd(scene, 0, 'one');
  const t1 = [wd(scene, 1, 'beats') + 4, wd(scene, 1, 'beats') + 14, wd(scene, 1, 'beats') + 24];
  const rest = wd(scene, 1, 'clockwise');
  const tsStart = (n: number) => (n === 1 ? t1[0] : rest + (n - 2) * 5);
  const tsGrey = (n: number) => (n === 1 ? rest : n === 7 ? wd(scene, 1, 'and') : rest + (n - 1) * 5);
  const arrows: { n: number; d: number }[] = [];
  for (let n = 1; n <= 7; n++) for (let d = 1; d <= 3; d++) arrows.push({ n, d });
  const dimAt = L4;
  // L4 walk
  const w0 = wd(scene, 3, 'walk') + 6;
  const wk = [w0, w0 + 18, w0 + 36];
  const mids: Pt[] = [[1096, 361], [1036, 627], [995, 470]];
  const jump = wd(scene, 3, 'each', 1, 4);
  // L7 spin
  const spinAt = wd(scene, 6, 'spin');
  const cardsC: [number, number] = [520, 1400];
  return (
    <>
      {/* L1-L5: the big league */}
      <Win from={0} to={L6}>
        <League>
          {arrows.map(({ n, d }) => {
            const to = ((n + d - 1) % 7) + 1;
            return <Arrow key={`${n}-${d}`} a={pt(n)} b={pt(to)} start={tsStart(n) + (d - 1) * (n === 1 ? 10 : 2)} w={9} greyAt={tsGrey(n)} dimAt={dimAt} dur={8} />;
          })}
          {LOOP.map(([a, b], i) => <Arrow key={`L${i}`} a={pt(a)} b={pt(b)} start={wk[i]} w={13} glow dur={14} />)}
          <Arrow a={pt(1)} b={pt(5)} start={jump} bulge={150} color={RED} w={8} dash pad0={R + 8} pad1={R + 10} end={L5} />
          {[1, 2, 3, 4, 5, 6, 7].map((n, k) => (
            <Team key={n} p={pt(n)} n={n} start={put + k * 6} numAt={one + Math.round((k * 20) / 6)} />
          ))}
          <Halo p={pt(1)} start={wk[0]} end={L5} />
          <Halo p={pt(3)} start={wk[0] + 12} end={L5} />
          <Halo p={pt(5)} start={wk[1] + 12} end={L5} />
          <WalkRing start={wd(scene, 4, 'once')} end={L6} />
        </League>
        {/* L2 labels */}
        <Win from={0} to={L3}>
          <Label x={1500} y={150} start={wd(scene, 1, 'next')} size={56} color={GRN}>beats the next 3, clockwise</Label>
          <Label x={380} y={150} start={wd(scene, 1, 'loses')} size={56} color={GREY}>loses to the 3 before</Label>
        </Win>
        {/* L3 checks + note */}
        <Win from={L3} to={L4}>
          {P.map((p, k) => {
            const off: Pt[] = [[0, -100], [150, -45], [165, 0], [160, 0], [-160, 0], [-165, 0], [-150, -45]];
            return <Chip key={k} x={p[0] + off[k][0]} y={p[1] + off[k][1] - 34} center start={wd(scene, 2, 'three') + k * 4} color={OK} soft size={50}>3 ✓</Chip>;
          })}
          <Card x={1480} y={330} w={400} h={330} start={wd(scene, 2, 'our')} color={VIO} />
          <Label x={1680} y={350} start={wd(scene, 2, 'our')} size={52} w={340} color={C.ink}>Solution 1 gives the same count for every such league</Label>
        </Win>
        {/* L4 labels */}
        <Win from={L4} to={L5}>
          {['+2', '+2', '+3'].map((t, i) => (
            <Chip key={i} x={mids[i][0]} y={mids[i][1] - 34} center start={wk[i] + 10} color={GRN} soft size={52}>{t}</Chip>
          ))}
          <Card x={1420} y={300} w={450} h={260} start={wd(scene, 3, 'at')} color={RED} />
          <Label x={1645} y={330} start={wd(scene, 3, 'at')} size={60} color={RED}>jump of 4?</Label>
          <Label x={1645} y={440} start={wd(scene, 3, 'at', 0, 12)} size={60} color={C.ink}>5 beats 1</Label>
        </Win>
        {/* L5 row */}
        <Win from={L5} to={L6}>
          <Parts x={1640} y={300} center size={68} parts={[[T`2 + 2 + 3 =`, wd(scene, 4, 'jumps')], [T`7`, wd(scene, 4, 'seven')]]} lastColor={GRN} />
          <Label x={1640} y={410} start={wd(scene, 4, 'once')} size={56} color={GRN}>once around</Label>
        </Win>
      </Win>
      {/* L6-L7: the two shapes */}
      <Win from={L6} to={L8}>
        <Parts x={960} y={108} center size={64} parts={[[T`\text{jumps} \le 3`, wd(scene, 5, 'three')], [T`,\ \text{total } 7`, wd(scene, 5, 'seven')]]} />
        {cardsC.map((x, i) => {
          const st = i === 0 ? wd(scene, 5, 'one') : wd(scene, 5, 'two', 1);
          return <Card key={i} x={x - 340} y={205} w={680} h={500} start={st - 10} color={i === 0 ? VIO : GRN} />;
        })}
        <Parts x={cardsC[0]} y={212} center size={72} parts={[[T`1`, wd(scene, 5, 'one')], [T`,\ 3`, wd(scene, 5, 'three', 1)], [T`,\ 3`, wd(scene, 5, 'three', 2)]]} />
        <Parts x={cardsC[1]} y={212} center size={72} parts={[[T`2`, wd(scene, 5, 'two', 1)], [T`,\ 2`, wd(scene, 5, 'two', 2)], [T`,\ 3`, wd(scene, 5, 'three', 3)]]} />
        <Chip x={cardsC[0] + 250} y={460} center start={wd(scene, 6, 'seven')} color={VIO} size={60}>× 7</Chip>
        <Chip x={cardsC[1] + 250} y={460} center start={wd(scene, 6, 'seven')} color={GRN} size={60}>× 7</Chip>
        <Parts x={760} y={730} center size={84} parts={[[T`7`, wd(scene, 6, 'seven', 1)], [T`+ 7`, wd(scene, 6, 'plus')], [T`= 14`, wd(scene, 6, 'fourteen')]]} lastColor={OK} />
        <Chip x={1430} y={739} center start={wd(scene, 6, 'same')} color={OK} size={62}>same answer!</Chip>
        <Chime start={lineEnd(scene, 6)} />
      </Win>
      <Svg>
        <Sol2Shapes scene={scene} cards={cardsC} spinAt={spinAt} L6={L6} L8={L8} />
      </Svg>
      {/* L8 */}
      <Win from={L8}>
        <Label x={960} y={250} start={wd(scene, 7, 'when')} size={76} weight={900}>When to use it</Label>
        <Card x={210} y={360} w={1500} h={250} start={wd(scene, 7, 'as')} color={VIO} />
        <Parts x={960} y={400} center size={66} parts={[[W('A check:', VIO), wd(scene, 7, 'as')], [W('build one example league,'), wd(scene, 7, 'build')]]} />
        <Parts x={960} y={510} center size={66} parts={[[W('spot the pattern', GRN), wd(scene, 7, 'spot')]]} />
      </Win>
    </>
  );
};

const WalkRing: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 30);
  const r = 345;
  const circ = 2 * Math.PI * r;
  return <circle cx={960} cy={470} r={r} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" strokeDasharray={`${circ * p} ${circ}`} transform="rotate(-90 960 470)" opacity={0.55 * (1 - ease(f, end - 6, 6))} />;
};

const Sol2Shapes: React.FC<{ scene: Scene; cards: [number, number]; spinAt: number; L6: number; L8: number }> = ({ scene, cards, spinAt, L6, L8 }) => {
  const f = useCurrentFrame();
  if (f < L6 || f >= L8) return null;
  const cy = 495, r = 145;
  const s1 = wd(scene, 5, 'one'), s2 = wd(scene, 5, 'two', 1);
  const fade = 1 - ease(f, L8 - 8, 8);
  return (
    <g opacity={fade}>
      <MiniCircle cx={cards[0]} cy={cy} r={r} start={s1 - 6} lit={spinLit(f, spinAt, 12)} />
      <MiniCircle cx={cards[1]} cy={cy} r={r} start={s2 - 6} lit={spinLit(f, spinAt, 12)} />
      {f >= s1 && <Spin cx={cards[0]} cy={cy} r={r} v={[0, 1, 4]} t0={spinAt} step={12} color={VIO} />}
      {f >= s2 && <Spin cx={cards[1]} cy={cy} r={r} v={[0, 2, 4]} t0={spinAt} step={12} />}
    </g>
  );
};

// ---------- traps ----------
const RAIL: [string, string][] = [['E', '35'], ['D', '21'], ['A', '7'], ['B', '12']];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = [[0, 1], [1, 2], [2, 4], [4, 7]];
  const bounds = act.map(([a, b]) => [at(scene, a), b >= 7 ? INF : at(scene, b)]);
  const done = [lineEnd(scene, 0), lineEnd(scene, 1), lineEnd(scene, 3), wd(scene, 6, 'but') + 4];
  const PX = 340;
  return (
    <>
      {RAIL.map(([l, v], k) => {
        const [a, b] = bounds[k];
        const on = f >= a - 2 && f < b;
        const o = on ? 1 : 0.35;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 60, top: 140 + k * 175, width: 240, height: 150, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${RED}`, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 70, fontWeight: 900, color: C.ink }}>
              <span style={{ color: C.muted, fontSize: 56 }}>{l}</span>{v}
            </div>
            <Strike x={72} y={205 + k * 175} w={216} start={done[k]} />
          </div>
        );
      })}
      <Card x={PX} y={130} w={1540} h={720} start={0} />
      {/* E */}
      <Win from={0} to={at(scene, 1)}>
        <Parts x={400} y={250} size={72} parts={[[T`7 \times 6 \times 5 \div 6 =`, wd(scene, 0, 'every')], [T`35`, wd(scene, 0, 'three')]]} lastColor={RED} />
        <Label x={400} y={380} start={wd(scene, 0, 'three')} center={false} size={58}>all the groups of 3</Label>
        <Chip x={400} y={520} start={wd(scene, 0, 'forgets')} color={RED} size={60}>non-loops not removed</Chip>
      </Win>
      {/* D */}
      <Win from={at(scene, 1)} to={at(scene, 2)}>
        <Parts x={400} y={250} size={72} parts={[[T`7 \times 3 =`, wd(scene, 1, 'twenty-one')], [T`21`, wd(scene, 1, 'twenty-one', 0, 4)]]} lastColor={RED} />
        <Label x={1330} y={250} start={wd(scene, 1, 'boss')} center={false} size={96}>👑</Label>
        <Chip x={400} y={470} start={wd(scene, 1, 'non-loops')} color={RED} size={60}>these are the NON-loops</Chip>
      </Win>
      {/* A */}
      <Win from={at(scene, 2)} to={INF}>
        <Win from={0} to={at(scene, 4)}>
          <Svg>
            <MiniCircle cx={760} cy={480} r={165} start={at(scene, 2)} lit={spinLit(f, wd(scene, 2, 'loop'), 11)} />
            <Spin cx={760} cy={480} r={165} v={[0, 2, 4]} t0={wd(scene, 2, 'loop')} step={11} />
            {f >= wd(scene, 3, 'one') - 6 && (
              <>
                <MiniCircle cx={1360} cy={480} r={165} start={wd(scene, 3, 'and')} lit={spinLit(f, wd(scene, 3, 'shape'), 8)} litColor={VIO} />
                <Spin cx={1360} cy={480} r={165} v={[0, 1, 4]} t0={wd(scene, 3, 'shape')} step={8} color={VIO} />
              </>
            )}
          </Svg>
          <Parts x={760} y={185} center size={72} parts={[[T`2`, wd(scene, 2, 'two')], [T`,\ 2`, wd(scene, 2, 'two', 1)], [T`,\ 3`, wd(scene, 2, 'three')]]} />
          <Parts x={760} y={720} center size={88} parts={[[T`7`, wd(scene, 2, 'three', 0, 6)]]} lastColor={RED} end={at(scene, 3)} />
          <Parts x={760} y={720} center size={88} parts={[[T`7`, at(scene, 3)]]} lastColor={RED} />
          <Parts x={1360} y={185} center size={72} parts={[[T`1`, wd(scene, 3, 'one')], [T`,\ 3`, wd(scene, 3, 'three')], [T`,\ 3`, wd(scene, 3, 'three', 1)]]} />
          <Parts x={1360} y={720} center size={88} parts={[[T`+ 7`, wd(scene, 3, 'seven')]]} lastColor={OK} />
        </Win>
        {/* B */}
        <Win from={at(scene, 4)} to={INF}>
          <Label x={380} y={240} start={wd(scene, 4, 'if')} end={at(scene, 6)} center={false} size={52} color={C.muted}>wins:</Label>
          {[4, 4, 3, 3, 3, 2, 2].map((v, k) => {
            const st = v === 4 ? wd(scene, 4, 'four') : v === 2 ? wd(scene, 4, 'only') : wd(scene, 4, 'two') + k * 3;
            return <ScoreChip key={k} x={830 + k * 135} y={265} v={v} start={st} col={v === 4 ? AMB : v === 2 ? VIO : GREY} end={at(scene, 6)} />;
          })}
          <Win from={at(scene, 5)} to={at(scene, 6)}>
            <Label x={380} y={400} start={at(scene, 5)} center={false} size={52} color={C.muted}>boss groups:</Label>
            <Label x={830} y={490} start={wd(scene, 5, 'boss') + 20} center={false} size={52} color={C.muted}>👑 groups = pick 2 of its wins</Label>
            {[6, 6, 3, 3, 3, 1, 1].map((v, k) => <ScoreChip key={k} x={830 + k * 135} y={425} v={v} start={wd(scene, 5, 'boss') + k * 3} col={RED} soft />)}
            <Parts x={380} y={600} size={64} parts={[[T`6 + 6 + 3 + 3 + 3 + 1 + 1 =`, wd(scene, 5, 'add')], [T`23`, wd(scene, 5, 'twenty-three')]]} />
            <Parts x={380} y={710} size={84} parts={[[T`35 - 23 =`, wd(scene, 5, 'thirty-five')], [T`12`, wd(scene, 5, 'twelve')]]} lastColor={RED} />
          </Win>
          <Win from={at(scene, 6)} to={INF}>
            <Label x={380} y={240} start={at(scene, 6)} center={false} size={52} color={C.muted}>wins:</Label>
            <Label x={1150} y={400} start={wd(scene, 6, 'every')} size={64} color={C.ink}>every team wins exactly 3</Label>
            {[0, 1, 2, 3, 4, 5, 6].map((k) => <ScoreChip key={k} x={830 + k * 135} y={265} v={3} start={wd(scene, 6, 'exactly') + k * 2} col={OK} />)}
          </Win>
        </Win>
      </Win>
    </>
  );
};
const ScoreChip: React.FC<{ x: number; y: number; v: number; start: number; col: string; soft?: boolean; end?: number }> = ({ x, y, v, start, col, soft = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1.1, pop(f, start))})`, background: soft ? '#fff' : col, border: soft ? `6px solid ${col}` : 'none', color: soft ? col : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{v}</div>
  );
};

// ---------- variant ----------
const NineBadges: React.FC<{ cx: number; cy: number; r: number; start: (k: number) => number; ringsAt?: number }> = ({ cx, cy, r, start }) => (
  <Svg>
    {Array.from({ length: 9 }, (_, k) => {
      const a = ((-90 + k * 40) * Math.PI) / 180;
      return <Team key={k} p={[cx + r * Math.cos(a), cy + r * Math.sin(a)]} n={k + 1} start={start(k)} r={48} fs={58} />;
    })}
  </Svg>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <NineBadges cx={480} cy={480} r={255} start={(k) => wd(scene, 0, 'nine') + k * 3} />
    <QCard x={980} y={200} w={880} sz={54} variant m={[at(scene, 0), wd(scene, 1, 'every'), wd(scene, 1, 'how')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={200} w={1240} sz={56} variant start={-20} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const w = (i: number, p: string, n = 0, off = 0) => wd(scene, i, p, n, off);
  const tx: Pt = [380, 480];
  const tg: Pt[] = [[720, 250], [720, 390], [720, 530], [720, 670]];
  const pairs = ['2, 3', '2, 4', '2, 5', '3, 4', '3, 5', '4, 5'];
  return (
    <>
      <Pin start={w(0, 'groups', 1)} text="84 groups" />
      <Win from={0} to={L2}>
        <Parts x={960} y={330} center size={96} parts={[[T`9`, w(0, 'nine')], [T`\times 8`, w(0, 'eight')], [T`\times 7`, w(0, 'seven')], [T`\div 6 =`, w(0, 'divided')], [T`84`, w(0, 'eighty-four')]]} lastColor={GRN} />
      </Win>
      <Win from={L2} to={L3}>
        <Svg>
          {tg.map((p, i) => <Arrow key={i} a={tx} b={p} start={w(1, 'four') + i * 6} w={10} pad0={60} pad1={56} />)}
          <Team p={tx} n={1} r={54} fs={70} fill="#fff" start={w(1, 'each')} />
          {tg.map((p, i) => <Team key={i} p={p} n={i + 2} r={46} fs={58} start={w(1, 'four') + i * 6} />)}
          <Crown p={tx} start={w(1, 'gives', 0, 20)} r={54} size={72} />
        </Svg>
        {pairs.map((t, i) => (
          <Chip key={i} x={1000 + (i % 3) * 270} y={230 + Math.floor(i / 3) * 110} start={w(1, 'two') + i * 5} color={AMB} soft size={56}>{t}</Chip>
        ))}
        <Parts x={940} y={560} size={64} parts={[[W('pick 2 of 4'), w(1, 'picking')], [T`\to`, w(1, 'six')], [W('6 boss groups', GRN), w(1, 'six')]]} />
      </Win>
      <Win from={L3}>
        <Parts x={460} y={300} size={90} parts={[[T`9 \times 6 =`, w(2, 'times')], [T`54`, w(2, 'fifty-four')]]} lastColor={RED} />
        <Chip x={1180} y={316} start={w(2, 'non-loops')} color={RED} size={56}>non-loops</Chip>
        <Parts x={460} y={450} size={96} parts={[[T`84 - 54 =`, w(2, 'eighty-four')], [T`?`, w(2, 'is', 1)]]} end={L4} />
        <Parts x={460} y={450} size={96} parts={[[T`84 - 54 =`, L4], [T`30`, L4 + 2]]} lastColor={OK} />
        <Badge x={1500} y={600} value="30" sub="loops" start={L4 + 4} />
        <Confetti x={1500} y={600} start={end} seed={11} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={250} start={wd(scene, 0, 'count')} size={84} weight={900} color={GRN}>Count ALL the groups</Label>
        <Label x={960} y={400} start={wd(scene, 0, 'then')} size={66} w={1400} color={C.ink}>then take away the ones that break the rule</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Label x={960} y={240} start={wd(scene, 1, 'count')} size={72} weight={900} color={VIO}>Count the rule-breakers by their boss</Label>
        <Chip x={960} y={400} center start={wd(scene, 1, 'each')} color={AMB} soft size={72}><span>👑</span>exactly one boss</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Game on!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-boss': Boss,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the league circle with one glowing loop. No answer, no choices.
export const Thumb: React.FC = () => {
  const c: Pt = [330, 330];
  const k = 0.88;
  const q = (n: number): Pt => [c[0] + k * (P[n - 1][0] - 960), c[1] + k * (P[n - 1][1] - 470)];
  const em: [string, Pt][] = [['✊', [q(1)[0] + 95, q(1)[1] - 40]], ['✌️', [q(3)[0] + 58, q(3)[1] + 72]], ['✋', [q(5)[0] - 85, q(5)[1] + 70]]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Rock,', 'Paper,', <span key="s" style={{ color: RED }}>Scissors?</span>]}>
      <svg viewBox="0 0 700 700" style={{ width: '100%', height: '100%' }}>
        <g transform="translate(-10 20)">
          {LOOP.map(([a, b], i) => <Arrow key={i} a={q(a)} b={q(b)} start={-1000} w={14} glow pad0={58} pad1={64} />)}
          {P.map((_, i) => <Team key={i} p={q(i + 1)} n={i + 1} r={50} fs={64} start={-1000} sc={1} />)}
          {em.map(([e, p], i) => <text key={i} x={p[0]} y={p[1]} textAnchor="middle" fontSize={84} dy="0.36em">{e}</text>)}
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
