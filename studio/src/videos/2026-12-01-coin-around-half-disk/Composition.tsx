import React from 'react';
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

export const SLUG = '2026-12-01-coin-around-half-disk';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PI = Math.PI;
const TEAL = C.primary; // straight run
const VIO = C.violet; // big offset arc
const AMB = '#f59e0b'; // corner arcs
const RED = C.red;
const OK = C.green;
const INK = '#4a5068';
const GOLD = '#c48f12';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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

// ---------- colour helpers for KaTeX ----------
const tc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59e0b}{${s}}`;
const rc_ = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- geometry (figure space = the brief's 1920x1080 px, off-scale on purpose) ----------
type G = { R: number; rc: number; L: number; Rt: number; yr: number; rho: number; T: number };
const mkG = (R: number, rc: number): G => ({ R, rc, L: 560 - R, Rt: 560 + R, yr: 600 + rc, rho: R + rc, T: 2 * R + PI * rc + PI * (R + rc) });
const GM = mkG(270, 63); // main: half-disk radius 6, coin drawn at 1.4 (not 2)
const GV = mkG(225, 99); // variant: radius 5, coin drawn at 2.2 (not 3)
const rad = (a: number) => (a * PI) / 180;
const deg = (r: number) => (r * 180) / PI;
const polar = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a))];
const arcD = (cx: number, cy: number, r: number, a0: number, a1: number, p: number, n = 56) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const [x, y] = polar(cx, cy, r, a0 + (a1 - a0) * p * (i / n));
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
};
/** Coin centre at distance s along the path from the left end of the straight run (counter-clockwise lap). phi = direction half-disk -> centre. */
const pathAt = (g: G, s: number) => {
  const { R, rc, L, Rt, yr, rho } = g;
  const c1 = 2 * R, c2 = c1 + (PI * rc) / 2, c3 = c2 + PI * rho;
  let x: number, y: number, phi: number;
  if (s <= c1) { x = L + s; y = yr; phi = -90; }
  else if (s <= c2) { phi = -90 + deg((s - c1) / rc); [x, y] = polar(Rt, 600, rc, phi); }
  else if (s <= c3) { phi = deg((s - c2) / rho); [x, y] = polar(560, 600, rho, phi); }
  else { phi = 180 + deg((s - c3) / rc); [x, y] = polar(L, 600, rc, phi); }
  return { x, y, phi, s };
};
/** One full lap, starting and ending in the middle of the straight run. p in [0,1]. */
const lapAt = (g: G, p: number) => {
  let s = g.R + p * g.T;
  let wrap = 0;
  if (s > g.T) { s -= g.T; wrap = 360; }
  const q = pathAt(g, s);
  return { x: q.x, y: q.y, phi: q.phi + wrap, s: s + (wrap ? g.T : 0) };
};

// ---------- figure ----------
const FigCtx = React.createContext(1);
const FT: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, size = 56, color = C.ink, o = 1, anchor = 'middle', children }) => {
  const s = React.useContext(FigCtx);
  if (o <= 0.01) return null;
  return <text x={x} y={y} fontSize={size / s} fontWeight={900} fill={color} opacity={o} textAnchor={anchor} dominantBaseline="central" style={{ paintOrder: 'stroke', stroke: C.bg, strokeWidth: 8 / s, strokeLinejoin: 'round' }}>{children}</text>;
};

const Fig: React.FC<{ g?: G; s?: number; px?: number; py?: number; sx?: number; sy?: number; w?: number; h?: number; o?: number; children?: React.ReactNode }> = ({
  g = GM, s = 1, px = 560, py = 600, sx = 560, sy = 560, w = 1920, h = 1080, o = 1, children,
}) => (
  <FigCtx.Provider value={s}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'hidden' }}>
      <g transform={`translate(${sx - px * s} ${sy - py * s}) scale(${s})`}>
        <path d={`M${g.L} 600 A${g.R} ${g.R} 0 0 1 ${g.Rt} 600 Z`} fill="#e3e6ee" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {children}
      </g>
    </svg>
  </FigCtx.Provider>
);

const Coin: React.FC<{ x: number; y: number; r: number; rot?: number; o?: number; dot?: boolean }> = ({ x, y, r, rot = 0, o = 1, dot = true }) => {
  if (o <= 0.01) return null;
  const [nx, ny] = polar(x, y, r * 0.8, rot);
  const [mx, my] = polar(x, y, r * 0.42, rot);
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill="#f8cf4a" stroke={GOLD} strokeWidth={8} />
      <circle cx={x} cy={y} r={r * 0.7} fill="none" stroke="#e3aa22" strokeWidth={4} />
      <line x1={mx} y1={my} x2={nx} y2={ny} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
      {dot && <circle cx={x} cy={y} r={Math.max(7, r * 0.13)} fill="#5a3d00" />}
    </g>
  );
};

const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; o?: number; dash?: string; head?: boolean }> = ({ x1, y1, x2, y2, color = INK, w = 8, o = 1, dash, head = false }) => {
  if (o <= 0.01) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hl = 30;
  const p1: [number, number] = [x2 - hl * Math.cos(a - 0.45), y2 - hl * Math.sin(a - 0.45)];
  const p2: [number, number] = [x2 - hl * Math.cos(a + 0.45), y2 - hl * Math.sin(a + 0.45)];
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {head && <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />}
    </g>
  );
};

type PS = { run?: number; big?: number; rcr?: number; lcr?: number; dashBig?: boolean; glow?: { run?: number; big?: number; cor?: number }; o?: number; cor?: number; w?: number };
/** The centre's path in its three colours; each piece draws to its progress. */
const PathSet: React.FC<{ g: G } & PS> = ({ g, run = 0, big = 0, rcr = 0, lcr = 0, dashBig = false, glow = {}, o = 1, cor = 1, w = 12 }) => {
  const dRun = (p: number) => `M${g.L} ${g.yr} L${g.L + 2 * g.R * p} ${g.yr}`;
  const pcs: { d: string; c: string; gl: number; o: number; dash?: string }[] = [];
  if (run > 0.001) pcs.push({ d: dRun(run), c: TEAL, gl: glow.run ?? 0, o: 1 });
  if (big > 0.001) pcs.push({ d: arcD(560, 600, g.rho, 0, 180, big), c: VIO, gl: glow.big ?? 0, o: 1, dash: dashBig ? `${w * 1.8} ${w * 1.2}` : undefined });
  if (rcr > 0.001) pcs.push({ d: arcD(g.Rt, 600, g.rc, -90, 0, rcr, 24), c: AMB, gl: glow.cor ?? 0, o: cor });
  if (lcr > 0.001) pcs.push({ d: arcD(g.L, 600, g.rc, 180, 270, lcr, 24), c: AMB, gl: glow.cor ?? 0, o: cor });
  return (
    <g opacity={o}>
      {pcs.map((p, i) => (
        <g key={i} opacity={p.o}>
          {p.gl > 0.01 && <path d={p.d} fill="none" stroke={p.c} strokeWidth={w * 3} strokeLinecap="round" opacity={0.3 * p.gl} />}
          <path d={p.d} fill="none" stroke={p.c} strokeWidth={w} strokeLinecap="round" strokeDasharray={p.dash} />
        </g>
      ))}
    </g>
  );
};

/** A radius line with its numbers: inner part (half-disk radius) and outer part (coin radius), at angle `a`. */
const RadiusLine: React.FC<{ g: G; a: number; inLabel: string; outLabel: string; totLabel?: string; tIn: number; tOut: number; tTot?: number; f: number; tot?: string }> = ({ g, a, inLabel, outLabel, totLabel, tIn, tOut, tTot = INF, f, tot = VIO }) => {
  const [x0, y0] = polar(560, 600, 0, a);
  const [x1, y1] = polar(560, 600, g.R, a);
  const [x2, y2] = polar(560, 600, g.rho, a);
  const ux = Math.cos(rad(a)), uy = -Math.sin(rad(a));
  const nx = -uy, ny = ux; // left normal
  const side = (m: number, k: number): [number, number] => [x0 + ux * m + nx * k, y0 + uy * m + ny * k];
  const lin = side(g.R / 2, 46), lout = side(g.R + g.rc / 2, 46), ltot = side(g.rho * 0.52, -52);
  return (
    <g>
      <Seg x1={x0} y1={y0} x2={x1} y2={y1} color={INK} w={9} o={ease(f, tIn, 8)} />
      <Seg x1={x1} y1={y1} x2={x2} y2={y2} color={GOLD} w={9} o={ease(f, tOut, 8)} />
      <FT x={lin[0]} y={lin[1]} o={ease(f, tIn, 8)}>{inLabel}</FT>
      <FT x={lout[0]} y={lout[1]} color={GOLD} o={ease(f, tOut, 8)}>{outLabel}</FT>
      {totLabel && <FT x={ltot[0]} y={ltot[1]} color={tot} o={ease(f, tTot, 8)}>{totLabel}</FT>}
    </g>
  );
};

// ---------- right-column building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; center?: boolean }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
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

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 130, w, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A coin with {mk(g(0), 'a radius of 2')} rolls around the outside of a half-disk {mk(g(1), '(a semicircle together with its diameter)')} of {mk(g(2), 'radius 6')}. It always touches the half-disk and goes {mk(g(3), 'once all the way around')}. {mk(g(4), 'How long is the path of the center of the coin?')}
    </div>
  );
};
const CHOICES = ['12 + 6\\pi', '12 + 8\\pi', '12 + 10\\pi', '20 + 10\\pi', '12 + 14\\pi'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roll = ease(f, wf(scene, 0, 'rolls'), 60);
  const cx = 560 + 75 * roll;
  const qAt = wf(scene, 0, 'how far');
  return (
    <>
      <Fig sx={560} sy={600}>
        <Coin x={cx} y={GM.yr} r={GM.rc} rot={-(cx - 560) / GM.rc * (180 / PI)} />
        <Seg x1={560} y1={GM.yr} x2={cx} y2={GM.yr} color={TEAL} w={10} dash="14 10" o={roll > 0.02 ? 1 : 0} />
        <FT x={cx + 120} y={GM.yr} size={96} color={AMB} o={ease(f, qAt, 10)}>?</FT>
      </Fig>
      <Label x={1380} y={380} start={qAt} size={84} weight={900} center>How far does</Label>
      <Label x={1380} y={480} start={qAt + 6} size={84} weight={900} color={VIO} center>its center go?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 1 - 0.15 * k;
  const sx = 560 - 90 * k, sy = 600 - 100 * k;
  const pulses = [wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 4, 'choice c'), wf(scene, 5, 'choice d'), wf(scene, 5, 'choice e')];
  const pu = (t: number) => Math.sin(PI * Math.min(1, Math.max(0, (f - t) / 28)));
  const t2 = wf(scene, 1, 'radius two'), t6 = wf(scene, 1, 'radius six');
  const arcT = wf(scene, 2, 'half circle'), flatT = wf(scene, 2, 'straight edge');
  const dotT = wf(scene, 3, 'center');
  const c = GM;
  return (
    <>
      <Fig s={s} sx={sx} sy={sy}>
        {/* L3: the flat side flashes, then the arc */}
        <Seg x1={c.L} y1={600} x2={c.Rt} y2={600} color={C.blue} w={26} o={0.7 * pu(flatT)} />
        <path d={arcD(560, 600, c.R, 0, 180, 1)} fill="none" stroke={C.blue} strokeWidth={26} opacity={0.7 * pu(arcT)} strokeLinecap="round" />
        {/* 6 on a radius at 135 degrees */}
        <Seg x1={560} y1={600} x2={polar(560, 600, c.R, 135)[0]} y2={polar(560, 600, c.R, 135)[1]} color={INK} w={8} o={ease(f, t6, 8)} />
        <FT x={polar(560, 600, 150, 135)[0] + 36} y={polar(560, 600, 150, 135)[1] - 36} o={ease(f, t6, 8)} size={52 * (1 + 0.25 * pu(t6))}>6</FT>
        <Coin x={560} y={c.yr} r={c.rc} />
        <Seg x1={560} y1={c.yr} x2={560 + c.rc} y2={c.yr} color={GOLD} w={7} o={ease(f, t2, 8)} />
        <FT x={560 + c.rc + 38} y={c.yr} color={GOLD} o={ease(f, t2, 8)} size={56 * (1 + 0.25 * pu(t2))}>2</FT>
        <circle cx={560} cy={c.yr} r={16 + 30 * pu(dotT)} fill="none" stroke={VIO} strokeWidth={6} opacity={pu(dotT) * 0.9} />
      </Fig>
      <QCard x={900} y={130} w={980} m={[t2, arcT, t6, wf(scene, 2, 'once around'), wf(scene, 3, 'how long')]} />
      <ChoiceRow x={60} y={700} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} />
    <ChoiceRow x={60} y={470} />
    <Label x={60} y={580} start={4} size={52} color={C.muted}>What we know</Label>
    <Chip x={60} y={650} start={wf(scene, 0, 'radius two')} color={TEAL} soft>coin radius 2</Chip>
    <Chip x={560} y={650} start={wf(scene, 0, 'radius six')} color={TEAL} soft>half-disk radius 6</Chip>
    <Chip x={1180} y={650} start={wf(scene, 0, 'outside')} color={TEAL} soft>coin outside</Chip>
    <Chip x={60} y={745} start={wf(scene, 0, 'path')} color={VIO}>find: length of the center's path</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1320} />
    <Fig s={0.5} sx={700} sy={668}>
      <Coin x={560} y={GM.yr} r={GM.rc} />
    </Fig>
    <ChoiceRow x={60} y={752} />
    <Countdown scene={scene} seconds={5} x={1650} y={400} tick={TICK} />
  </>
);

// ---------- solution 1: flat side ----------
const Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const L1 = at(scene, 1);
  const glide = ease(f, 10, 30);
  const roll = ease(f, wf(scene, 1, 'running'), 80);
  const cx = f < L1 ? 560 - (560 - g.L) * glide : g.L + 2 * g.R * roll;
  const edgeGlow = ease(f, wf(scene, 0, 'straight edge'), 10) * (1 - ease(f, L1 - 16, 14));
  const six1 = wf(scene, 0, 'six plus six'), six2 = wf(scene, 0, 'six plus six', 2), tw = wf(scene, 0, 'twelve');
  return (
    <>
      <Fig>
        <Seg x1={g.L} y1={600} x2={g.Rt} y2={600} color={C.blue} w={28} o={0.55 * edgeGlow} />
        <PathSet g={g} run={f < L1 ? 0 : roll} />
        <Seg x1={560} y1={600} x2={560} y2={612} color={INK} w={6} o={ease(f, six1, 8) * (1 - ease(f, L1, 8))} />
        <FT x={425} y={566} o={ease(f, six1, 8) * (1 - ease(f, L1, 8))}>6</FT>
        <FT x={695} y={566} o={ease(f, six2, 8) * (1 - ease(f, L1, 8))}>6</FT>
        <FT x={560} y={540} color={C.blue} o={ease(f, tw, 8) * (1 - ease(f, L1, 8))} size={64}>12</FT>
        {/* the gap of 2 between the edge and the run */}
        <Seg x1={560} y1={600} x2={560} y2={g.yr} color={GOLD} w={7} o={ease(f, wf(scene, 1, 'two below'), 8)} />
        <FT x={598} y={632} color={GOLD} o={ease(f, wf(scene, 1, 'two below'), 8)}>2</FT>
        <Coin x={cx} y={g.yr} r={g.rc} rot={-((cx - g.L) / g.rc) * (180 / PI)} />
        <FT x={560} y={744} color={TEAL} o={ease(f, wf(scene, 1, 'twelve'), 8)} size={64}>12</FT>
      </Fig>
      <EqSplit x={1000} y={300} size={64} parts={[[T`6 + 6 =`, six1], [T`12`, tw]]} lastColor={C.blue} />
      <Chip x={1000} y={450} start={wf(scene, 1, 'two below')} color={TEAL} soft>the center stays 2 below</Chip>
      <Chip x={1000} y={560} start={wf(scene, 1, 'twelve')} color={TEAL}>center's run = 12</Chip>
    </>
  );
};

// ---------- solution 1: the curved side ----------
const Arc1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const q = ease(f, wf(scene, 0, 'coin touches'), 118);
  const a0 = ease(f, 10, 12);
  const [bx, by] = polar(560, 600, g.rho, 180 * q);
  const coinO = (1 - ease(f, L1, 12)) * (f < 12 ? 1 - ease(f, 0, 12) : ease(f, 12, 12));
  const onArc = f >= 12;
  const six = wf(scene, 1, 'six plus two'), two = wf(scene, 1, 'six plus two', 2), eight = wf(scene, 1, 'eight');
  const e16 = wf(scene, 2, 'sixteen'), e8 = wf(scene, 2, 'eight pi', 0, 0, 0);
  void a0;
  return (
    <>
      <Fig>
        <PathSet g={g} run={1} big={f < L1 ? q : 1} dashBig={f < L1} />
        <RadiusLine g={g} a={72} inLabel="6" outLabel="2" totLabel="8" tIn={six} tOut={two} tTot={eight} f={f} />
        <FT x={560} y={218} color={VIO} size={64} o={ease(f, wf(scene, 2, 'half of it'), 10)}>{'8π'}</FT>
        {onArc ? <Coin x={bx} y={by} r={g.rc} rot={180 * q * (g.rho / g.rc) * -1} o={coinO} /> : <Coin x={g.Rt} y={g.yr} r={g.rc} o={coinO} />}
      </Fig>
      <EqSplit x={1000} y={300} size={64} parts={[[T`6 + 2 =`, six], [T`8`, eight]]} lastColor={VIO} />
      <EqSplit x={1000} y={430} size={64} parts={[[T`2\pi \times 8 =`, wf(scene, 2, 'two pi times eight')], [T`16\pi`, e16]]} />
      <EqSplit x={1000} y={560} size={64} parts={[[T`16\pi \div 2 =`, wf(scene, 2, 'half of it')], [T`8\pi`, wf(scene, 2, 'is eight pi', 1)]]} lastColor={VIO} />
      <span style={{ display: 'none' }}>{e8}</span>
    </>
  );
};

// ---------- solution 1: the corners ----------
const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const zin = ease(f, wf(scene, 0, 'watch'), 34), zout = ease(f, L4, 34);
  const z = zin * (1 - zout);
  const s = 1 + 0.8 * z;
  const sx = 830 + (690 - 830) * z, sy = 560 + (470 - 560) * z;
  const pv = ease(f, wf(scene, 1, 'pivots'), 66);
  const phi = -90 + 90 * pv;
  const [cx, cy] = polar(g.Rt, 600, g.rc, phi);
  const coinO = f < L2 ? ease(f, wf(scene, 0, 'coin'), 8) : 0;
  const lc = ease(f, L4 + 14, 44);
  const two = wf(scene, 1, 'radius two');
  const below = wf(scene, 2, 'straight below'), out = wf(scene, 2, 'straight out'), qt = wf(scene, 2, 'quarter turn');
  const isPi = wf(scene, 3, 'is pi', 1);
  const done = wf(scene, 0, 'done'), notyet = wf(scene, 0, 'not yet');
  return (
    <>
      <Fig s={s} px={830} py={600} sx={sx} sy={sy}>
        <PathSet g={g} run={1} big={1} rcr={f < L1 ? 0 : pv} lcr={lc} />
        {/* radius corner -> centre */}
        <Coin x={f < L1 ? g.Rt : cx} y={f < L1 ? g.yr : cy} r={g.rc} rot={-90 - phi * 1.6} o={coinO} />
        <Seg x1={g.Rt} y1={600} x2={cx} y2={cy} color={GOLD} w={7} o={f >= L1 && f < L2 ? ease(f, wf(scene, 1, 'pivots'), 8) : 0} />
        <FT x={g.Rt + g.rc + 70} y={600 + 70} color={GOLD} o={f >= L1 && f < L2 ? ease(f, two, 8) : 0}>2</FT>
        {/* ghosts + arrows: start straight below, end straight out */}
        <Coin x={g.Rt} y={g.yr} r={g.rc} o={f >= L2 && f < L3 ? 0.35 * ease(f, below, 8) : 0} />
        <Coin x={g.Rt + g.rc} y={600} r={g.rc} o={f >= L2 && f < L3 ? 0.35 * ease(f, out, 8) : 0} />
        <Seg x1={g.Rt} y1={600} x2={g.Rt} y2={g.yr - 2} color={INK} w={9} head o={f >= L2 && f < L3 ? ease(f, below, 8) : 0} />
        <Seg x1={g.Rt} y1={600} x2={g.Rt + g.rc - 2} y2={600} color={INK} w={9} head o={f >= L2 && f < L3 ? ease(f, out, 8) : 0} />
        <path d={`M${g.Rt + 26} 600 L${g.Rt + 26} 626 L${g.Rt} 626`} fill="none" stroke={RED} strokeWidth={7} opacity={f >= L2 && f < L3 ? ease(f, qt, 8) : 0} />
        <FT x={g.Rt + (g.rc + 52) * 0.707} y={600 + (g.rc + 52) * 0.707} color={AMB} size={64} o={f >= L3 ? ease(f, isPi - 4, 8) : 0}>{'π'}</FT>
        <FT x={g.L - (g.rc + 52) * 0.707} y={600 + (g.rc + 52) * 0.707} color={AMB} size={64} o={f >= L4 ? ease(f, L4 + 40, 8) : 0}>{'π'}</FT>
      </Fig>
      {/* L1 */}
      <EqSplit x={1040} y={250} end={L1} size={64} parts={[[T`12`, wf(scene, 0, 'twelve plus')], [T`{}+ 8\pi`, wf(scene, 0, 'eight pi')]]} />
      <Chip x={1040} y={370} end={L1} start={done} color={AMB} soft size={56}>Done?</Chip>
      <Chip x={1320} y={366} end={L1} start={notyet} color={RED} size={60} rot={-7}>Not yet!</Chip>
      {/* L3 */}
      <Label x={1040} y={300} start={qt} end={L3} size={80} weight={900} color={AMB}>a quarter turn</Label>
      {/* L4 */}
      <EqSplit x={1040} y={300} size={64} parts={[[T`2\pi \times 2 =`, wf(scene, 3, 'two pi times two')], [T`4\pi`, wf(scene, 3, 'four pi')]]} />
      <EqSplit x={1040} y={430} size={64} parts={[[T`4\pi \div 4 =`, wf(scene, 3, 'quarter of that')], [T`\pi`, isPi]]} lastColor={AMB} />
      {/* L5 */}
      <EqSplit x={1040} y={560} size={68} parts={[[T`\pi + \pi =`, wf(scene, 4, 'swings')], [T`2\pi`, wf(scene, 4, 'two pi')]]} lastColor={AMB} />
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const lap = lapAt(g, ease(f, L1 + 6, 60));
  const pulse = (t: number) => ease(f, t, 8) * (1 - ease(f, t + 34, 14));
  const gAt = wf(scene, 2, 'ten');
  const end = lineEnd(scene, 2);
  const cc = f < L1 + 6 ? { x: 560, y: g.yr, rot: 0 } : { x: lap.x, y: lap.y, rot: -(lap.s / g.rc) * (180 / PI) };
  return (
    <>
      <Fig>
        <PathSet g={g} run={1} big={1} rcr={1} lcr={1} glow={{ run: pulse(wf(scene, 0, 'twelve')), big: pulse(wf(scene, 0, 'eight pi')), cor: pulse(wf(scene, 0, 'two pi', 0, 0, 0)) }} />
        <Coin x={cc.x} y={cc.y} r={g.rc} rot={cc.rot} />
      </Fig>
      <EqSplit x={1000} y={250} size={68} parts={[[tc('12'), wf(scene, 0, 'twelve')], [vc('{}+ 8\\pi'), wf(scene, 0, 'eight pi')], [ac('{}+ 2\\pi'), wf(scene, 0, 'plus two pi', 1)]]} />
      <EqSplit x={1000} y={390} size={84} parts={[[T`=`, wf(scene, 2, 'twelve')], [T`12`, wf(scene, 2, 'twelve')], [T`+`, wf(scene, 2, 'plus')], [T`10\pi`, wf(scene, 2, 'ten')]]} lastColor={OK} />
      <ChoiceRow x={60} y={770} greenAt={gAt} />
      <Confetti x={930} y={800} start={gAt} seed={5} />
      <Chime start={end} />
      <span style={{ display: 'none' }}>{L2}</span>
    </>
  );
};

// ---------- solution 2: outline plus one circle ----------
const Dial: React.FC<{ cx: number; cy: number; r: number; swept: number; o?: number }> = ({ cx, cy, r, swept, o = 1 }) => {
  const sw = Math.max(0, Math.min(360, swept));
  const phi = -90 + sw;
  const [nx, ny] = polar(cx, cy, r * 0.88, phi);
  let wedge: React.ReactNode = null;
  if (sw >= 359.5) wedge = <circle cx={cx} cy={cy} r={r} fill="rgba(123,97,255,0.25)" />;
  else if (sw > 0.5) {
    const [x0, y0] = polar(cx, cy, r, -90);
    const [x1, y1] = polar(cx, cy, r, phi);
    wedge = <path d={`M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${sw > 180 ? 1 : 0} 0 ${x1} ${y1} Z`} fill="rgba(123,97,255,0.25)" />;
  }
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={8} />
      {wedge}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={VIO} strokeWidth={5} opacity={sw > 0.5 ? 0.7 : 0.3} />
      <Seg x1={cx} y1={cy} x2={nx} y2={ny} color={VIO} w={10} head />
      <circle cx={cx} cy={cy} r={9} fill={VIO} />
    </svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  // outline trace: flat then arc
  const tr = ease(f, wf(scene, 0, 'trace'), 90);
  const flatP = Math.min(1, tr * 1.6), arcP = Math.max(0, (tr - 0.375) / 0.625);
  const bigP = ease(f, wf(scene, 1, 'eight pi'), 26);
  const cornP = ease(f, wf(scene, 1, 'at the corners'), 26);
  const runP = ease(f, wf(scene, 1, 'extra'), 24);
  // L4 (index 3): the arrow and the lap
  const q = ease(f, wf(scene, 3, 'sweeps'), 86);
  const lap = lapAt(g, q);
  const showArrow = f >= wf(scene, 3, 'arrow');
  const dir = { x: Math.cos(rad(lap.phi)), y: -Math.sin(rad(lap.phi)) };
  const nxp = lap.x - g.rc * dir.x, nyp = lap.y - g.rc * dir.y;
  const swept = q <= 0 ? 0 : lap.phi + 90;
  const asm = ease(f, wf(scene, 3, 'one full turn'), 40);
  const ccx = 1650, ccy = 400, cr = 100;
  const coinO = f >= L3 && f < L4 ? 1 : 0;
  const glowOut = ease(f, wf(scene, 0, 'outline'), 12) * (1 - ease(f, L2 - 10, 14));
  void glowOut;
  const rimAt = wf(scene, 2, 'own');
  return (
    <>
      <Fig>
        {/* the half-disk's own outline in grey */}
        <Seg x1={g.L} y1={600} x2={g.L + 2 * g.R * flatP} y2={600} color={INK} w={16} o={f >= wf(scene, 0, 'trace') ? 1 : 0} />
        {arcP > 0 && <path d={arcD(560, 600, g.R, 180, 0, arcP)} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />}
        <PathSet g={g} run={f >= L3 || f >= wf(scene, 1, 'extra') ? runP : 0} big={bigP} rcr={cornP} lcr={cornP} glow={{ big: 0 }} />
        <FT x={560} y={566} color={INK} size={60} o={ease(f, wf(scene, 0, 'twelve'), 8)}>12</FT>
        <FT x={560} y={400} color={INK} size={60} o={ease(f, wf(scene, 0, 'six pi'), 8)}>{'6π'}</FT>
        <FT x={560} y={226} color={VIO} size={60} o={ease(f, wf(scene, 1, 'eight pi'), 8) * (1 - ease(f, L2, 8))}>{'8π'}</FT>
        <Coin x={lap.x} y={lap.y} r={g.rc} rot={-(lap.s / g.rc) * (180 / PI)} o={coinO} />
        {showArrow && f < L4 && (
          <g>
            <circle cx={nxp} cy={nyp} r={11} fill={INK} />
            <Seg x1={nxp} y1={nyp} x2={lap.x - dir.x * 12} y2={lap.y - dir.y * 12} color={VIO} w={12} head />
          </g>
        )}
      </Fig>
      {/* L1, L2 */}
      <Win from={0} to={L2}>
        <EqSplit x={1000} y={200} size={64} parts={[[W('outline ='), wf(scene, 0, 'outline')], [T`12`, wf(scene, 0, 'twelve')], [T`{}+ 6\pi`, wf(scene, 0, 'six pi')]]} />
        <EqSplit x={1000} y={330} size={64} parts={[[T`8\pi - 6\pi =`, wf(scene, 1, 'eight pi')], [T`2\pi`, wf(scene, 1, 'two pi')]]} lastColor={VIO} />
        <EqSplit x={1000} y={460} size={64} parts={[[T`\pi + \pi =`, wf(scene, 1, 'at the corners')], [T`2\pi`, wf(scene, 1, 'two pi more')]]} lastColor={AMB} />
      </Win>
      {/* L3 */}
      <Win from={L2} to={L3}>
        <EqSplit x={1000} y={200} size={64} parts={[[T`2\pi + 2\pi =`, wf(scene, 2, "that's")], [T`4\pi`, wf(scene, 2, 'four pi')]]} />
        <EqSplit x={1000} y={340} size={64} parts={[[T`2\pi \times 2 =`, wf(scene, 2, 'two pi times two')], [T`4\pi`, wf(scene, 2, 'four pi', 0, 0, 1)]]} />
        <Chip x={1000} y={470} start={wf(scene, 2, 'circumference')} color={AMB} soft>the coin's circumference</Chip>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 2, 'times two'), 10) }}>
          <circle cx={1700} cy={660} r={96} fill="none" stroke={AMB} strokeWidth={30} opacity={0.35 * ease(f, rimAt, 10)} />
          <Coin x={1700} y={660} r={80} dot />
          <Seg x1={1700} y1={660} x2={1780} y2={660} color={GOLD} w={7} o={ease(f, wf(scene, 2, 'times two', 1), 8)} />
        </svg>
        <Label x={1800} y={628} start={wf(scene, 2, 'times two', 1)} end={L3} color={GOLD} size={56} weight={900}>2</Label>
      </Win>
      {/* L4: the aha */}
      <Win from={L3} to={L4}>
        <Dial cx={1230} cy={400} r={100} swept={swept} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {/* one full circle of radius 2 made from the extra pieces */}
          <path d={arcD(ccx, ccy - 140 * (1 - asm), cr, 0, 180, 1)} fill="none" stroke={VIO} strokeWidth={22} strokeLinecap="round" opacity={ease(f, wf(scene, 3, 'one full turn'), 8)} />
          <path d={arcD(ccx - 160 * (1 - asm), ccy, cr, 180, 270, 1)} fill="none" stroke={AMB} strokeWidth={22} strokeLinecap="round" opacity={ease(f, wf(scene, 3, 'one full turn'), 8)} />
          <path d={arcD(ccx + 160 * (1 - asm), ccy, cr, 270, 360, 1)} fill="none" stroke={AMB} strokeWidth={22} strokeLinecap="round" opacity={ease(f, wf(scene, 3, 'one full turn'), 8)} />
        </svg>
      </Win>
      {/* L5 */}
      <Win from={L4} to={L5}>
        <EqSplit x={1000} y={330} size={64} parts={[[T`12 + 6\pi`, wf(scene, 4, 'outline')], [T`{}+ 4\pi`, wf(scene, 4, 'four pi')], [T`= 12 + 10\pi`, wf(scene, 4, 'twelve')]]} lastColor={OK} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
      {/* L6 */}
      <Label x={1000} y={230} start={wf(scene, 5, 'when')} size={64} weight={900} color={C.muted}>When to use it</Label>
      <Chip x={1000} y={340} start={wf(scene, 5, 'no dents')} color={VIO} soft>Shape with no dents</Chip>
      <Chip x={1000} y={450} start={wf(scene, 5, 'outline')} color={TEAL} size={52}>outline + one coin circle</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; dimAt?: number; children: React.ReactNode }> = ({ x, y, start, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.55 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 350, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `scale(${0.96 + 0.04 * ease(f, start, 10)})` }}>
      {children}
    </div>
  );
};
const THead: React.FC<{ letter: string; tex: string; start: number }> = ({ letter, tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 24, top: 8, display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, start, 8) }}>
      <div style={{ width: 64, height: 64, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <Tex tex={tex} size={60} color={RED} />
    </div>
  );
};
const MiniFig: React.FC<{ g?: G; s?: number; children: React.ReactNode }> = ({ g = GM, s = 0.36, children }) => (
  <Fig g={g} s={s} sx={175} sy={235} w={350} h={350}>{children}</Fig>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const A0 = 0, B0 = at(scene, 2), E0 = at(scene, 4), D0 = at(scene, 6);
  const hd = (i: number, p: string) => wf(scene, i, p);
  // card A: coin inside the arc
  const aArc = ease(f, hd(0, 'minus'), 14);
  const [ax, ay] = polar(560, 600, g.R - g.rc, 55);
  // card B: corner arcs missing, then back
  const bBlink = f >= hd(2, 'leaves out') && f < at(scene, 3) + 6 ? (Math.floor((f - hd(2, 'leaves out')) / 9) % 2 === 0 ? 0.0 : 1) * 0.0 : 1;
  const bCor = f < hd(2, 'leaves out') ? 1 : f < at(scene, 3) ? (Math.floor((f - hd(2, 'leaves out')) / 10) % 2 === 0 ? 0 : 0.7) * ease(f, hd(2, 'leaves out'), 4) : 1;
  const bDraw = f < at(scene, 3) ? 1 : ease(f, hd(3, 'swings'), 30);
  const bDrawn = f < hd(2, 'leaves out') ? 1 : f < at(scene, 3) ? 1 : bDraw;
  void bBlink;
  // card E: red quarter circles of radius 6, then shrunk to radius 2
  const sh = ease(f, hd(5, 'but'), 40);
  const er = 270 - (270 - g.rc) * sh;
  // card D: bars and arcs
  const bars = ease(f, hd(6, 'four'), 14) * (1 - ease(f, hd(7, 'only'), 12));
  const dCor = ease(f, hd(8, 'arcs'), 26);
  const bar = 180;
  return (
    <>
      {/* A */}
      <TCard x={40} y={130} start={A0} dimAt={B0}>
        <THead letter="A" tex={T`12 + 6\pi`} start={hd(0, 'twelve plus six pi')} />
        <MiniFig>
          <PathSet g={g} run={0} />
          <path d={arcD(560, 600, g.R - g.rc, 0, 180, aArc)} fill="none" stroke={RED} strokeWidth={22} strokeDasharray="40 24" />
          <Coin x={ax} y={ay} r={g.rc} o={ease(f, hd(0, 'subtracting'), 10)} />
          <Seg x1={560} y1={600} x2={polar(560, 600, g.R - g.rc, 125)[0]} y2={polar(560, 600, g.R - g.rc, 125)[1]} color={INK} w={14} o={aArc} />
        </MiniFig>
        <Chip x={20} y={262} start={hd(1, 'rolling inside')} color={RED} size={48}>inside</Chip>
        <EqSplit x={350} y={80} size={56} parts={[[T`6 - 2 =`, hd(0, 'six minus two')], [T`4`, hd(0, 'four', 0, 0, 0)]]} />
        <EqSplit x={350} y={142} size={56} parts={[[T`\pi \times 4 =`, hd(1, 'that gives')], [T`4\pi`, hd(1, 'four pi')]]} />
        <EqSplit x={350} y={204} size={56} parts={[[T`12 + 4\pi + 2\pi`, hd(1, 'plus two pi')]]} />
        <EqSplit x={350} y={266} size={56} parts={[[T`= 12 + 6\pi`, hd(1, 'at the corners')]]} />
        <Strike x={90} y={52} w={330} start={hd(1, 'outside')} />
      </TCard>
      {/* B */}
      <TCard x={980} y={130} start={B0} dimAt={E0}>
        <THead letter="B" tex={T`12 + 8\pi`} start={hd(2, 'twelve plus eight pi')} />
        <MiniFig>
          <PathSet g={g} run={1} big={1} rcr={bDrawn} lcr={bDrawn} cor={bCor} />
        </MiniFig>
        <Chip x={20} y={262} start={hd(2, 'leaves out')} end={at(scene, 3)} color={RED} size={48}>corners missing</Chip>
        <EqSplit x={350} y={152} size={56} parts={[[W('quarter circles'), hd(3, 'quarter')]]} />
        <EqSplit x={350} y={216} size={56} parts={[[T`{}+ 2\pi`, hd(3, 'two pi')]]} lastColor={AMB} />
        <Strike x={90} y={52} w={300} start={hd(3, 'two pi')} />
      </TCard>
      {/* E */}
      <TCard x={40} y={490} start={E0} dimAt={D0}>
        <THead letter="E" tex={T`12 + 14\pi`} start={hd(4, 'twelve plus fourteen pi')} />
        <Fig g={g} s={0.28} sx={175} sy={215} w={350} h={350}>
          <PathSet g={g} run={1} big={1} />
          {[0, 1].map((k) => {
            const cxk = k === 0 ? g.Rt : g.L;
            const [a0, a1] = k === 0 ? [-90, 0] : [180, 270];
            return (
              <g key={k}>
                <path d={arcD(cxk, 600, er, a0, a1, ease(f, hd(4, 'radius six'), 20), 40)} fill="none" stroke={RED} strokeWidth={26} opacity={1 - sh} />
                <path d={arcD(cxk, 600, er, a0, a1, 1, 40)} fill="none" stroke={AMB} strokeWidth={26} opacity={sh} />
              </g>
            );
          })}
          <Seg x1={g.Rt} y1={600} x2={g.Rt} y2={600 + er} color={RED} w={12} o={ease(f, hd(4, 'six'), 8) * (1 - sh)} />
        </Fig>
        <Label x={350} y={100} start={hd(4, 'six')} end={hd(5, 'but')} color={RED} size={52}>radius 6?</Label>
        <Chip x={20} y={250} start={hd(5, 'is two')} color={AMB} size={48} soft>radius 2</Chip>
        <EqSplit x={340} y={130} size={56} parts={[[T`2 \times \dfrac{2\pi \times 6}{4} =`, hd(5, 'two quarter')], [T`6\pi`, hd(5, 'total six pi', 1)]]} />
        <Strike x={90} y={52} w={360} start={hd(5, 'so the radius')} />
      </TCard>
      {/* D */}
      <TCard x={980} y={490} start={D0}>
        <THead letter="D" tex={T`20 + 10\pi`} start={hd(6, 'twenty plus ten pi')} />
        <Fig g={g} s={0.36} sx={175} sy={200} w={350} h={350}>
          <PathSet g={g} run={1} big={1} rcr={dCor} lcr={dCor} />
          <Seg x1={g.L - bar} y1={g.yr} x2={g.L} y2={g.yr} color={RED} w={26} o={bars} />
          <Seg x1={g.Rt} y1={g.yr} x2={g.Rt + bar} y2={g.yr} color={RED} w={26} o={bars} />
          <FT x={g.L - bar / 2} y={g.yr - 62} color={RED} o={bars} size={48}>4</FT>
          <FT x={g.Rt + bar / 2} y={g.yr - 62} color={RED} o={bars} size={48}>4</FT>
          <FT x={560} y={g.yr + 90} color={TEAL} o={ease(f, hd(7, 'twelve'), 8)} size={56}>12</FT>
        </Fig>
        <EqSplit x={350} y={88} size={56} parts={[[T`12 + 4 + 4 =`, hd(6, 'four')], [T`20`, hd(6, 'each end')]]} />
        <EqSplit x={350} y={170} size={56} parts={[[W('run is only'), hd(7, 'only')], [T`12`, hd(7, 'twelve')]]} lastColor={TEAL} />
        <Strike x={90} y={52} w={330} start={hd(8, 'rest')} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VariantFig: React.FC<{ s?: number; sx: number; sy: number; f: number; t5: number; t3: number; extra?: React.ReactNode }> = ({ s = 1, sx, sy, f, t5, t3, extra }) => {
  const g = GV;
  const [x6, y6] = polar(560, 600, g.R, 135);
  return (
    <Fig g={g} s={s} sx={sx} sy={sy}>
      <Seg x1={560} y1={600} x2={x6} y2={y6} color={INK} w={8} o={ease(f, t5, 8)} />
      <FT x={polar(560, 600, 130, 135)[0] + 36} y={polar(560, 600, 130, 135)[1] - 36} o={ease(f, t5, 8)}>5</FT>
      {extra}
      <Coin x={560} y={g.yr} r={g.rc} />
      <Seg x1={560} y1={g.yr} x2={560 + g.rc} y2={g.yr} color={GOLD} w={7} o={ease(f, t3, 8)} />
      <FT x={560 + g.rc + 40} y={g.yr} color={GOLD} o={ease(f, t3, 8)}>3</FT>
    </Fig>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 0, 'radius three'), t5 = wf(scene, 0, 'radius five');
  return (
    <>
      <Chip x={60} y={140} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <VariantFig sx={560} sy={560} f={f} t5={t5} t3={t3} />
      <Chip x={1000} y={300} start={t3} color={GOLD} soft>coin radius 3</Chip>
      <Chip x={1000} y={410} start={t5} color={INK} soft>half-disk radius 5</Chip>
      <Chip x={1000} y={560} start={wf(scene, 1, 'how long')} color={VIO}>Length of the center's path?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantFig s={0.8} sx={440} sy={470} f={f} t5={0} t3={0} />
      <Chip x={820} y={250} start={2} color={GOLD} soft>coin radius 3</Chip>
      <Chip x={820} y={360} start={6} color={INK} soft>half-disk radius 5</Chip>
      <Chip x={820} y={620} start={10} color={VIO}>Length of the center's path?</Chip>
      <Countdown scene={scene} seconds={5} x={1650} y={400} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const roll = ease(f, wf(scene, 0, 'rides'), 44);
  const bigP = ease(f, wf(scene, 1, 'curve'), 60);
  const cornP = ease(f, wf(scene, 2, 'each corner'), 40);
  const end4 = lineEnd(scene, 4);
  const five = wf(scene, 1, 'radius five', 1), three = wf(scene, 1, 'plus three', 1), eight = wf(scene, 1, 'eight');
  const cx = g.L + 2 * g.R * roll;
  const coinOn = f < L1 ? 1 : 0;
  const outline = ease(f, wf(scene, 5, 'outline'), 40);
  const badgeO = ease(f, end4, 8) * (1 - ease(f, L5, 10));
  return (
    <>
      <Fig g={g}>
        {f >= L5 && (
          <g>
            <Seg x1={g.L} y1={600} x2={g.L + 2 * g.R * outline} y2={600} color={INK} w={16} />
            <path d={arcD(560, 600, g.R, 180, 0, outline)} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
          </g>
        )}
        <PathSet g={g} run={f < L1 ? roll : 1} big={f < L1 ? 0 : bigP} rcr={f < L2 ? 0 : cornP} lcr={f < L2 ? 0 : cornP} />
        <FT x={560} y={g.yr + 66} color={TEAL} o={ease(f, wf(scene, 0, 'ten', 0, 0, 1), 8)} size={64}>10</FT>
        {f >= L1 && f < L2 && <RadiusLine g={g} a={72} inLabel="5" outLabel="3" totLabel="8" tIn={five} tOut={three} tTot={eight} f={f} />}
        <FT x={g.Rt + g.rc * 0.5 + 6} y={600 - 40} color={GOLD} o={f >= L2 && f < L3 ? ease(f, wf(scene, 2, 'radius three'), 8) : 0}>3</FT>
        <Seg x1={g.Rt} y1={600} x2={g.Rt + g.rc} y2={600} color={GOLD} w={7} o={f >= L2 && f < L3 ? ease(f, wf(scene, 2, 'radius three'), 8) : 0} />
        {coinOn ? <Coin x={cx} y={g.yr} r={g.rc} rot={-((cx - g.L) / g.rc) * (180 / PI)} /> : null}
        <FT x={560} y={226} color={VIO} size={64} o={ease(f, wf(scene, 1, 'eight pi'), 8) * (f < L3 ? 1 : 0)}>{'8π'}</FT>
      </Fig>
      <Win from={0} to={L3}>
        <EqSplit x={1000} y={200} size={64} parts={[[T`5 + 5 =`, wf(scene, 0, 'five plus five')], [T`10`, wf(scene, 0, 'ten')]]} lastColor={TEAL} />
        <EqSplit x={1000} y={320} size={64} parts={[[T`5 + 3 =`, wf(scene, 1, 'five plus three')], [T`8`, eight]]} lastColor={VIO} />
        <EqSplit x={1000} y={440} size={64} parts={[[T`2\pi \times 8 \div 2 =`, wf(scene, 1, 'half of two pi times eight')], [T`8\pi`, wf(scene, 1, 'eight pi', 0, 0, 0)]]} lastColor={VIO} />
        <EqSplit x={1000} y={570} size={64} parts={[[W('2 quarter circles'), wf(scene, 2, 'two of them')], [W('= half circle'), wf(scene, 2, 'half a circle')]]} />
        <EqSplit x={1000} y={690} size={64} parts={[[T`\pi \times 3 =`, wf(scene, 2, 'half a circle')], [T`3\pi`, wf(scene, 2, 'three pi')]]} lastColor={AMB} />
      </Win>
      <Win from={L3} to={L5}>
        <EqSplit x={1000} y={260} size={72} parts={[[tc('10'), wf(scene, 3, 'ten')], [vc('{}+ 8\\pi'), wf(scene, 3, 'eight pi')], [ac('{}+ 3\\pi'), wf(scene, 3, 'plus three pi', 1)]]} />
      </Win>
      <div style={{ position: 'absolute', left: 1000, top: 440, opacity: badgeO, transform: `scale(${f >= end4 ? pop(f, end4) : 0})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 40, padding: '10px 50px', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
        <Tex tex={T`10 + 11\pi`} size={110} color="#fff" />
      </div>
      <Confetti x={1360} y={520} start={end4} seed={11} />
      <Chime start={end4} />
      <Win from={L5} to={INF}>
        <EqSplit x={1000} y={230} size={64} parts={[[W('outline:'), wf(scene, 5, 'outline')], [T`10 + 5\pi`, wf(scene, 5, 'ten plus five pi')]]} />
        <EqSplit x={1000} y={360} size={64} parts={[[W('coin circle:'), wf(scene, 5, 'one coin circle')], [T`2\pi \times 3 =`, wf(scene, 5, 'one coin circle', 2)], [T`6\pi`, wf(scene, 5, 'six pi')]]} />
        <EqSplit x={1000} y={490} size={60} parts={[[T`10 + 5\pi + 6\pi =`, wf(scene, 5, 'same answer')], [T`10 + 11\pi`, wf(scene, 5, 'answer')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const pulse = (t: number) => ease(f, t, 8) * (1 - ease(f, t + 30, 14));
  const glow = f < L1 ? ease(f, wf(scene, 0, 'tracing'), 14) : 0;
  const cglow = f >= L1 ? Math.max(pulse(wf(scene, 1, 'never')), pulse(wf(scene, 1, 'swings'))) : 0;
  return (
    <>
      <Fig>
        <Seg x1={g.L} y1={600} x2={g.Rt} y2={600} color={INK} w={10} o={0.8} />
        <path d={arcD(560, 600, g.R, 180, 0, 1)} fill="none" stroke={INK} strokeWidth={10} opacity={0.8} />
        <PathSet g={g} run={1} big={1} rcr={1} lcr={1} glow={{ run: glow, big: glow, cor: Math.max(glow, cglow) }} />
        <Coin x={560} y={g.yr} r={g.rc} />
      </Fig>
      <Win from={wf(scene, 0, 'the center')} to={L1}>
        <div style={{ position: 'absolute', left: 1000, top: 260, width: 860, background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 60, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          The center stays one coin radius out: it traces the outline <span style={{ color: VIO }}>pushed outward</span>.
        </div>
      </Win>
      <Win from={wf(scene, 1, 'add')} to={L2 + 400}>
        <div style={{ position: 'absolute', left: 1000, top: 260, width: 860, background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 60, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Add every straight run + every arc. Don't skip the <span style={{ color: AMB }}>corner swings</span>!
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun pivoting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flat': Flat,
  'sol1-arc': Arc1,
  'sol1-corners': Corners,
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

// YouTube thumbnail (`<slug>-thumb`): the half-disk with the coin at its corner, its centre dot and a short stub. No path, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Follow', 'the', <span key="u" style={{ color: RED }}>Center!</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      {(() => {
        const ox = 290, oy = 280, R = 255, r = 80;
        const [x6, y6] = polar(ox, oy, R, 135);
        return (
          <g>
            <path d={`M${ox - R} ${oy} A${R} ${R} 0 0 1 ${ox + R} ${oy} Z`} fill="#e3e6ee" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <line x1={ox} y1={oy} x2={x6} y2={y6} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <text x={polar(ox, oy, 150, 135)[0] + 38} y={polar(ox, oy, 150, 135)[1] - 34} fontSize={72} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">6</text>
            <line x1={ox + R - 170} y1={oy + r} x2={ox + R} y2={oy + r} stroke={TEAL} strokeWidth={10} strokeDasharray="18 14" strokeLinecap="round" />
            <g transform={`translate(${ox + R} ${oy + r})`}>
              <circle r={r} fill="#f8cf4a" stroke={GOLD} strokeWidth={10} />
              <circle r={r * 0.7} fill="none" stroke="#e3aa22" strokeWidth={5} />
              <line x1={0} y1={0} x2={r} y2={0} stroke={GOLD} strokeWidth={7} strokeLinecap="round" />
              <circle r={11} fill="#5a3d00" />
            </g>
            <text x={ox + R + r * 0.5 + 10} y={oy + r + r + 40} fontSize={72} fontWeight={900} fill={GOLD} textAnchor="middle" dominantBaseline="central">2</text>
          </g>
        );
      })()}
    </svg>
  </ThumbFrame>
);

export type { Scene };
