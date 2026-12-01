import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-twelve-gon-trapezoids';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PUR = C.violet; // 5-chord (corner-mirror) families
const GRN = C.primary; // 6-chord (midpoint-mirror) families
const AMB = C.amber; // rectangles / double count
const RED = C.red; // traps
const OK = C.green;
const GREYL = '#b9c0d0';
const MIR = '#8d9ab3';
const BLU = C.blue;

// ---------- geometry ----------
type Pt = [number, number];
type Gm = { n: number; s: number; ox: number; oy: number };
const R0 = 330;
const g12: Gm = { n: 12, s: 1, ox: 480, oy: 460 };
const g10: Gm = { n: 10, s: 1, ox: 480, oy: 460 };
const pa = (g: Gm, deg: number, r: number): Pt => [g.ox + g.s * r * Math.sin((deg * Math.PI) / 180), g.oy - g.s * r * Math.cos((deg * Math.PI) / 180)];
const pt = (g: Gm, k: number, extra = 0): Pt => pa(g, (k * 360) / g.n, R0 + extra / g.s);
const md = (n: number, k: number) => ((k % n) + n) % n;
/** corner-mirror family (mirror through corner m): chords m+j <-> m-j */
const cornerFam = (m: number, n: number): [number, number][] => range(n / 2 - 1).map((i) => [md(n, m + i + 1), md(n, m - i - 1)]);
/** midpoint-mirror family (mirror through the midpoint of side m, m+1): chords m-j <-> m+1+j */
const midFam = (m: number, n: number): [number, number][] => range(n / 2).map((j) => [md(n, m - j), md(n, m + 1 + j)]);
const cornerDeg = (m: number, n: number) => (m * 360) / n;
const midDeg = (m: number, n: number) => ((m + 0.5) * 360) / n;
const TR = [11, 1, 4, 8]; // example trapezoid T
const RC = [0, 2, 6, 8]; // example rectangle R
const vis = (f: number, s: number, e = INF, d = 8) => ease(f, s, d) * (1 - ease(f, e - 7, 7));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Base: React.FC<{ g: Gm }> = ({ g }) => {
  const ps = range(g.n).map((k) => pt(g, k));
  return (
    <g>
      <polygon points={ps.map((p) => p.join(',')).join(' ')} fill="none" stroke={GREYL} strokeWidth={3} />
      {ps.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={7} fill="#333" />)}
    </g>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; op?: number }> = ({
  a, b, start, dur = 14, end = INF, color, w = 5, dash, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * (1 - ease(f, end - 7, 7))} />;
};
type CP = { g: Gm; a: number; b: number; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; op?: number };
const Ch: React.FC<CP> = ({ g, a, b, ...r }) => <Seg a={pt(g, a)} b={pt(g, b)} {...r} />;

/** A family of chords drawn one after another. */
const Fam: React.FC<{ g: Gm; pairs: [number, number][]; start: number; step: number; end?: number; color: string; w?: number; op?: number; dur?: number }> = ({ g, pairs, start, step, end = INF, color, w = 6, op = 1, dur = 12 }) => (
  <g>{pairs.map(([a, b], i) => <Ch key={i} g={g} a={a} b={b} start={start + i * step} dur={dur} end={end} color={color} w={w} op={op} />)}</g>
);

const Fill: React.FC<{ g: Gm; ks: number[]; start: number; end?: number; color: string; op?: number; stroke?: number }> = ({ g, ks, start, end = INF, color, op = 0.3, stroke = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const v = vis(f, start, end, 12);
  return <polygon points={ks.map((k) => pt(g, k).join(',')).join(' ')} fill={color} fillOpacity={op * v} stroke={color} strokeOpacity={v} strokeWidth={stroke} strokeLinejoin="round" />;
};

const Hi: React.FC<{ g: Gm; ks: number[]; starts: number[]; end?: number; color: string; r?: number }> = ({ g, ks, starts, end = INF, color, r = 14 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {ks.map((k, i) => {
        if (f < starts[i] || f >= end) return null;
        const p = pt(g, k);
        return <circle key={k} cx={p[0]} cy={p[1]} r={r * Math.min(1.15, pop(f, starts[i]))} fill={color} stroke="#fff" strokeWidth={3} opacity={1 - ease(f, end - 7, 7)} />;
      })}
    </g>
  );
};

const Mir: React.FC<{ g: Gm; deg: number; start: number; end?: number; color?: string; w?: number; dur?: number }> = ({ g, deg, start, end = INF, color = MIR, w = 4, dur = 14 }) => {
  const a = pa(g, deg, 1.14 * R0), b = pa(g, deg + 180, 1.14 * R0);
  return <Seg a={a} b={b} start={start} dur={dur} end={end} color={color} w={w} dash="14 10" />;
};

const Chev: React.FC<{ a: Pt; b: Pt; n: number; start: number; end?: number; color: string }> = ({ a, b, n, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const nr: Pt = [-d[1], d[0]];
  return (
    <g opacity={vis(f, start, end)}>
      {range(n).map((i) => {
        const o = (i - (n - 1) / 2) * 26;
        const tip: Pt = [m[0] + d[0] * (o + 11), m[1] + d[1] * (o + 11)];
        const t1: Pt = [m[0] + d[0] * (o - 11) + nr[0] * 17, m[1] + d[1] * (o - 11) + nr[1] * 17];
        const t2: Pt = [m[0] + d[0] * (o - 11) - nr[0] * 17, m[1] + d[1] * (o - 11) - nr[1] * 17];
        return <polyline key={i} points={`${t1.join(',')} ${tip.join(',')} ${t2.join(',')}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** Arc along the circle from corner k1 clockwise to k2. `flip`: a ghost copy mirrored across the vertical axis. */
const Arc: React.FC<{ g: Gm; k1: number; k2: number; start: number; end?: number; color: string; w?: number; r?: number; dur?: number; flip?: [number, number] }> = ({
  g, k1, k2, start, end = INF, color, w = 14, r = 0, dur = 16, flip,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rad = g.s * (R0 + r);
  const a = pt(g, k1, r), b = pt(g, k2, r);
  const large = md(g.n, k2 - k1) > g.n / 2 ? 1 : 0;
  const d = `M ${a[0]} ${a[1]} A ${rad} ${rad} 0 ${large} 1 ${b[0]} ${b[1]}`;
  const p = ease(f, start, dur);
  let ghost = null;
  if (flip && f >= flip[0]) {
    const t = ease(f, flip[0], flip[1]);
    const sx = Math.cos(Math.PI * t);
    ghost = (
      <g transform={`translate(${g.ox},0) scale(${sx},1) translate(${-g.ox},0)`}>
        <path d={d} fill="none" stroke={AMB} strokeWidth={w * 0.6} strokeLinecap="round" opacity={0.9} />
      </g>
    );
  }
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} opacity={ghost ? 0.5 : 1} />
      {ghost}
    </g>
  );
};

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + Math.round(s.lines[i].frames * 0.97));

/** A point label at a figure corner, pushed `extra` px out from the circle. */
const PL: React.FC<{ g: Gm; k: number; extra?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ g, k, extra = 52, start, end = INF, color = C.ink, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pt(g, k, extra);
  return <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%,-50%) scale(${Math.min(1.1, pop(f, start))})`, fontSize: size, fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7), fontStyle: 'italic' }}>{children}</div>;
};

/** Empty answer box that fills at `reveal`. */
const Box: React.FC<{ reveal: number; label: string }> = ({ reveal, label }) => {
  const f = useCurrentFrame();
  const on = f >= reveal;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 190, height: 96, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${on ? OK : '#9aa3b5'}`, background: on ? 'rgba(33,196,93,0.16)' : '#fff', color: OK, fontSize: 70, fontWeight: 900, transform: `scale(${on ? Math.min(1.1, pop(f, reveal)) : 1})` }}>
      {on ? label : ''}
    </span>
  );
};

// ---------- question card, choices ----------
const CH = ['135', '145', '150', '165', '180'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, start = 0, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many trapezoids have {mk(m2, 'all four vertices')} among the {mk(m1, <>12 vertices of a regular 12-gon</>)}? {mk(m3, <>(Here a trapezoid is a quadrilateral with at least one pair of parallel sides, so rectangles and squares count.)</>)}
    </div>
  );
};
const QShort: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many trapezoids have all four vertices among the 12 vertices of a regular 12-gon? (Rectangles and squares count.)
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many trapezoids have all four vertices among the 10 vertices of a regular 10-gon?
    </div>
  );
};

// ---------- intro ----------
const FAMS = range(12).map((j) => (j % 2 === 0 ? cornerFam(j / 2, 12) : midFam((j - 1) / 2, 12)));
const famCol = (j: number) => (j % 2 === 0 ? PUR : GRN);
const CUM = FAMS.map((_, j) => FAMS.slice(0, j + 1).reduce((s, q) => s + q.length, 0));

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const t0 = 6, per = 10;
  const j = Math.floor((f - t0) / per);
  const count = j < 0 ? 0 : CUM[Math.min(11, j)];
  const rc: Pt = [1400, 540];
  return (
    <>
      <Svg>
        {FAMS.map((fm, jj) => fm.map(([a, b], i) => <Ch key={`${jj}-${i}`} g={g12} a={a} b={b} start={t0 + jj * per} dur={10} end={L2} color={famCol(jj)} w={3} op={0.5} />))}
        <Base g={g12} />
        <Fill g={g12} ks={TR} start={L2 + 4} color={GRN} op={0.32} />
        {range(12).map((jj) => {
          const a = ((jj * 15 + 90) * Math.PI) / 180;
          const d: Pt = [Math.sin(a) * 150, -Math.cos(a) * 150];
          return <Seg key={jj} a={[rc[0] - d[0], rc[1] - d[1]]} b={[rc[0] + d[0], rc[1] + d[1]]} start={t0 + jj * per} dur={10} end={L2} color={famCol(jj)} w={6} />;
        })}
      </Svg>
      <Label x={1400} y={200} size={104} weight={900} end={L2} start={2}>{count} chords</Label>
      <Chip x={1400} y={690} center start={t0 + 11 * per} end={L2} color={PUR} soft size={64}>12 directions</Chip>
      <Label x={480} y={330} size={170} weight={900} color={PUR} start={L2 + 14}>?</Label>
      <Label x={1400} y={400} size={88} weight={900} start={L2 + 10} w={820}>How many trapezoids?</Label>
    </>
  );
};

// ---------- question ----------
const gQ: Gm = { n: 12, s: 0.72, ox: 420, oy: 520 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [at(scene, 4, 0.12), at(scene, 4, 0.4), at(scene, 4, 0.7), at(scene, 5, 0.1), at(scene, 5, 0.5)];
  const i4 = at(scene, 3, 0.3);
  const ic = (x: number, kind: number) => (
    <div style={{ position: 'absolute', left: x, top: 650, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, i4 + kind * 14, 10) }}>
      <svg width={96} height={80} viewBox="0 0 96 80">
        {kind === 0 && <polygon points="24,8 72,8 92,72 4,72" fill={GRN} fillOpacity={0.3} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />}
        {kind === 1 && <polygon points="6,14 90,14 90,66 6,66" fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={6} strokeLinejoin="round" />}
        {kind === 2 && <polygon points="16,6 80,6 80,70 16,70" fill={PUR} fillOpacity={0.3} stroke={PUR} strokeWidth={6} strokeLinejoin="round" />}
      </svg>
      <span style={{ fontSize: 50, fontWeight: 800 }}>{['trapezoid', 'rectangle', 'square'][kind]}</span>
    </div>
  );
  return (
    <>
      <Svg>
        <Base g={gQ} />
        <Fill g={gQ} ks={TR} start={0} color={GRN} op={0.3} stroke={4} />
      </Svg>
      <QCard x={800} y={100} w={1080} sz={44} m1={at(scene, 1, 0.5)} m2={at(scene, 2, 0.25)} m3={at(scene, 3, 0.1)} />
      <ChoiceRow x={800} y={560} size={52} start={14} pulses={pulses} />
      {ic(800, 0)}
      {ic(1180, 1)}
      {ic(1530, 2)}
      <Chip x={1180} y={760} center start={i4 + 45} color={OK} size={52}>all count ✓</Chip>
    </>
  );
};

// ---------- asked ----------
const gA: Gm = { n: 12, s: 0.9, ox: 480, oy: 450 };
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const cs = [0.2, 0.36, 0.52, 0.68].map((t) => at(scene, 0, t));
  const sd = [0.4, 0.5, 0.6, 0.7].map((t) => at(scene, 0, t));
  const [pA, pB, pC, pD] = TR.map((k) => pt(gA, k));
  return (
    <>
      <Svg>
        <Base g={gA} />
        <Fill g={gA} ks={TR} start={sd[3] + 6} color={GRN} op={0.22} stroke={0.001} />
        {TR.map((k, i) => <Ch key={i} g={gA} a={k} b={TR[(i + 1) % 4]} start={sd[i]} dur={14} color={GRN} w={7} />)}
        <Hi g={gA} ks={TR} starts={cs} color={GRN} />
        <Seg a={pA} b={pB} start={L2 + 4} dur={10} color={AMB} w={11} />
        <Seg a={pD} b={pC} start={L2 + 4} dur={10} color={AMB} w={11} />
        <Chev a={pA} b={pB} n={1} start={L2 + 14} color={AMB} />
        <Chev a={pD} b={pC} n={1} start={L2 + 14} color={AMB} />
      </Svg>
      <Label x={1000} y={260} size={66} center={false} start={at(scene, 0, 0.1)} end={L2}>pick 4 of the 12 corners</Label>
      <Label x={1000} y={380} size={56} center={false} color={GRN} start={at(scene, 0, 0.6)} end={L2}>join them in order</Label>
      <Label x={1000} y={300} size={62} center={false} w={860} start={L2 + 6}>at least 1 pair of opposite sides parallel</Label>
      <Chip x={1000} y={520} start={L2 + 30} color={AMB} soft size={52}>trapezoid: 1 pair parallel</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g: Gm = { n: 12, s: 0.45, ox: 330, oy: 675 };
  return (
    <>
      <QShort x={60} y={130} w={1240} sz={46} />
      <ChoiceRow x={60} y={400} size={50} />
      <Svg>
        <Base g={g} />
        <Fill g={g} ks={TR} start={0} color={GRN} op={0.3} stroke={4} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: families ----------
const Fam1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [pTop, pBot] = [pt(g12, 2), pt(g12, 10)];
  const flipT = ease(f, L(3, 0.35), 34);
  const fp: Pt = [pTop[0] + (pBot[0] - pTop[0]) * flipT, pTop[1] - 95 * Math.sin(Math.PI * flipT)];
  const ctrl: Pt = [480, 295 - 190];
  const cornerStarts = range(6).map((i) => L(5, 0.15 + i * 0.1));
  const midStarts = range(6).map((i) => L(6, 0.12 + i * 0.12));
  return (
    <>
      <Svg>
        <Base g={g12} />
        {/* L1: a diagonal and a side */}
        <Ch g={g12} a={2} b={9} start={L(0, 0.15)} end={L(1)} color={BLU} w={8} />
        <Ch g={g12} a={0} b={1} start={L(0, 0.45)} end={L(1)} color={AMB} w={12} />
        {/* L2: trapezoid = two parallel chords */}
        <Fill g={g12} ks={TR} start={L(1)} end={L(2)} color={GRN} op={0.2} stroke={0.001} />
        <Ch g={g12} a={1} b={4} start={L(1)} dur={2} end={L(1, 0.3)} color={GREYL} w={4} />
        <Ch g={g12} a={8} b={11} start={L(1)} dur={2} end={L(1, 0.3)} color={GREYL} w={4} />
        <Ch g={g12} a={11} b={1} start={L(1, 0.2)} end={L(2)} color={GRN} w={12} />
        <Ch g={g12} a={4} b={8} start={L(1, 0.3)} end={L(2)} color={GRN} w={12} />
        {/* L4: mirror of k2-k10 */}
        <Mir g={g12} deg={0} start={L(3, 0.05)} end={L(5)} color={MIR} />
        <Ch g={g12} a={2} b={10} start={L(3, 0.2)} end={L(5)} color={PUR} w={8} />
        {/* L5: the rest of the family */}
        <Ch g={g12} a={1} b={11} start={L(4, 0.1)} end={L(5)} color={PUR} w={8} />
        <Ch g={g12} a={3} b={9} start={L(4, 0.27)} end={L(5)} color={PUR} w={8} />
        <Ch g={g12} a={4} b={8} start={L(4, 0.44)} end={L(5)} color={PUR} w={8} />
        <Ch g={g12} a={5} b={7} start={L(4, 0.61)} end={L(5)} color={PUR} w={8} />
        {/* L6 and L7: the 12 mirrors */}
        {range(6).map((m) => <Mir key={m} g={g12} deg={cornerDeg(m, 12)} start={cornerStarts[m]} color={PUR} w={5} />)}
        {range(6).map((m) => <Mir key={m} g={g12} deg={midDeg(m, 12)} start={midStarts[m]} color={GRN} w={5} />)}
        {f >= L(3, 0.1) && f < L(5) && <circle cx={480} cy={460} r={11} fill={AMB} stroke="#fff" strokeWidth={3} />}
        {f >= L(3, 0.3) && f < L(5) && (
          <>
            <path d={`M ${pTop[0]} ${pTop[1]} Q ${ctrl[0]} ${ctrl[1]} ${pBot[0]} ${pBot[1]}`} fill="none" stroke={AMB} strokeWidth={4} strokeDasharray="4 10" strokeLinecap="round" />
            <circle cx={fp[0]} cy={fp[1]} r={15} fill={AMB} stroke="#fff" strokeWidth={3} />
          </>
        )}
      </Svg>
      <Label x={700} y={92} size={52} start={L(0, 0.45)} end={L(1)} color={AMB}>side</Label>
      <Label x={458} y={268} size={52} start={L(0, 0.3)} end={L(1)} color={BLU}>diagonal</Label>
      <Label x={1000} y={300} size={70} center={false} w={880} start={L(0, 0.5)} end={L(1)}>chord = side or diagonal</Label>
      <Label x={1000} y={300} size={70} center={false} w={880} start={L(1, 0.55)} end={L(2)} color={GRN}>trapezoid = 2 parallel chords</Label>
      <EqSplit x={1000} y={320} size={64} end={L(3)} parts={[[T`\dbinom{12}{2}`, L(2, 0.12)], [T`=\dfrac{12\times11}{2}`, L(2, 0.4)], [T`=66`, L(2, 0.72)]]} lastColor={OK} />
      <Label x={1000} y={520} size={56} center={false} color={C.muted} start={L(2, 0.75)} end={L(3)}>66 chords in all</Label>
      <Label x={1000} y={280} size={64} center={false} w={880} start={L(3, 0.3)} end={L(5)}>mirror line through the center</Label>
      <Label x={1000} y={520} size={64} center={false} w={880} color={PUR} start={L(4, 0.62)} end={L(5)}>1 mirror = 1 family</Label>
      <Chip x={1000} y={320} start={L(5, 0.15)} end={L(6)} color={PUR} size={64}>{`${Math.min(6, 1 + Math.max(0, cornerStarts.filter((s) => f >= s).length - 1))} corner mirrors`}</Chip>
      <Chip x={1000} y={320} start={L(6, 0.05)} color={GRN} size={60}>6 midpoint mirrors</Chip>
      <Label x={1000} y={450} size={80} weight={900} center={false} start={L(6, 0.6)}><Tex tex={T`6+6=12`} size={96} /></Label>
    </>
  );
};

// ---------- solution 1: counting ----------
const Count1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const f5 = range(5).map((i) => L(0, 0.3 + i * 0.12));
  const f6 = range(6).map((i) => L(1, 0.3 + i * 0.1));
  const n5 = f5.filter((s) => f >= s).length;
  const n6 = f6.filter((s) => f >= s).length;
  const F5 = cornerFam(0, 12);
  const F6 = midFam(0, 12);
  return (
    <>
      <Svg>
        <Base g={g12} />
        {/* L1: corner mirror k0-k6 */}
        <Mir g={g12} deg={0} start={L(0, 0.02)} end={L(1)} color={MIR} />
        <Fam g={g12} pairs={F5} start={f5[0]} step={f5[1] - f5[0]} end={L(1)} color={PUR} />
        {/* L2: midpoint mirror */}
        <Mir g={g12} deg={15} start={L(1, 0.02)} end={L(2)} color={MIR} />
        <Fam g={g12} pairs={F6} start={f6[0]} step={f6[1] - f6[0]} end={L(2)} color={GRN} />
        {/* L4: two chords of F6 and the trapezoid between */}
        <Fam g={g12} pairs={F6} start={L(3)} step={1} end={L(4)} color={GRN} w={3} op={0.35} dur={2} />
        <Fill g={g12} ks={[9, 11, 2, 4]} start={L(3, 0.35)} end={L(4)} color={GRN} op={0.3} />
        <Ch g={g12} a={11} b={2} start={L(3, 0.3)} end={L(4)} color={GRN} w={12} />
        <Ch g={g12} a={9} b={4} start={L(3, 0.4)} end={L(4)} color={GRN} w={12} />
        {/* L5: two chords of F5 = T */}
        <Fam g={g12} pairs={F5} start={L(4)} step={1} end={INF} color={PUR} w={3} op={0.35} dur={2} />
        <Fill g={g12} ks={TR} start={L(4, 0.35)} color={PUR} op={0.28} />
        <Ch g={g12} a={11} b={1} start={L(4, 0.3)} color={PUR} w={12} />
        <Ch g={g12} a={4} b={8} start={L(4, 0.4)} color={PUR} w={12} />
      </Svg>
      <Chip x={1000} y={250} start={f5[0]} end={L(1)} color={PUR} size={60}>{`${Math.max(1, n5)} ${n5 > 1 ? 'chords' : 'chord'}`}</Chip>
      <Label x={1000} y={380} size={52} center={false} color={C.muted} start={L(0, 0.05)} end={L(1)}>10 other corners pair up</Label>
      <Chip x={1000} y={250} start={f6[0]} end={L(2)} color={GRN} size={60}>{`${Math.max(1, n6)} ${n6 > 1 ? 'chords' : 'chord'}`}</Chip>
      <Label x={1000} y={380} size={52} center={false} color={C.muted} start={L(1, 0.05)} end={L(2)}>all 12 corners pair up</Label>
      <EqSplit x={1000} y={250} size={52} end={L(3)} parts={[[T`6\times5`, L(2, 0.1)], [T`+6\times6`, L(2, 0.3)], [T`=30+36`, L(2, 0.5)], [T`=66`, L(2, 0.72)], [T`\textcolor{#21c45d}{\checkmark}`, L(2, 0.85)]]} />
      <EqSplit x={1000} y={230} size={62} color={GRN} parts={[[T`\dbinom{6}{2}=\dfrac{6\times5}{2}=15`, L(3, 0.35)]]} />
      <EqSplit x={1000} y={420} size={62} color={PUR} parts={[[T`\dbinom{5}{2}=\dfrac{5\times4}{2}=10`, L(4, 0.35)]]} />
      <EqSplit x={1000} y={620} size={50} parts={[[T`6\times15`, L(5, 0.15)], [T`+6\times10`, L(5, 0.32)], [T`=90+60`, L(5, 0.5)], [T`=150`, L(5, 0.72)]]} lastColor={C.ink} />
    </>
  );
};

// ---------- solution 1: the double count ----------
const rectOf = (a: number, b: number) => [a, b, a + 6, b + 6];
const Rect1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end6 = lineEnd(scene, 6);
  const [p0, p2, p6, p8] = RC.map((k) => pt(g12, k));
  const famA = cornerFam(1, 12);
  const famB = cornerFam(4, 12);
  const pairs: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 5]];
  const pairStart = (i: number) => L(4, 0.1 + i * 0.16);
  return (
    <>
      <Svg>
        <Base g={g12} />
        {/* L1: R with two pairs of ticks */}
        <Fill g={g12} ks={RC} start={L(0, 0.05)} end={L(2)} color={AMB} op={0.25} />
        <Chev a={p0} b={p2} n={1} start={L(0, 0.4)} end={L(2)} color={AMB} />
        <Chev a={p8} b={p6} n={1} start={L(0, 0.4)} end={L(2)} color={AMB} />
        <Chev a={p2} b={p6} n={2} start={L(0, 0.6)} end={L(2)} color={AMB} />
        <Chev a={p8} b={p0} n={2} start={L(0, 0.6)} end={L(2)} color={AMB} />
        {/* L2: R inside two families */}
        <Mir g={g12} deg={30} start={L(1, 0.02)} end={L(1, 0.47)} />
        <Fam g={g12} pairs={famA} start={L(1, 0.05)} step={1} end={L(1, 0.47)} color={PUR} w={4} op={0.5} dur={2} />
        <Ch g={g12} a={0} b={2} start={L(1, 0.12)} end={L(1, 0.47)} color={AMB} w={12} />
        <Ch g={g12} a={6} b={8} start={L(1, 0.12)} end={L(1, 0.47)} color={AMB} w={12} />
        <Mir g={g12} deg={120} start={L(1, 0.5)} end={L(2)} />
        <Fam g={g12} pairs={famB} start={L(1, 0.52)} step={1} end={L(2)} color={PUR} w={4} op={0.5} dur={2} />
        <Ch g={g12} a={2} b={6} start={L(1, 0.58)} end={L(2)} color={AMB} w={12} />
        <Ch g={g12} a={8} b={0} start={L(1, 0.58)} end={L(2)} color={AMB} w={12} />
        {/* L3: the centre and four radii */}
        <Fill g={g12} ks={RC} start={L(2, 0.02)} end={L(4)} color={AMB} op={0.18} />
        {RC.map((k, i) => <Seg key={k} a={[480, 460]} b={pt(g12, k)} start={L(2, 0.35 + i * 0.07)} end={L(3)} color={AMB} w={6} dash="12 8" />)}
        <circle cx={480} cy={460} r={12} fill={AMB} stroke="#fff" strokeWidth={3} />
        {/* L4: diagonals and all six diameters */}
        <Ch g={g12} a={0} b={6} start={L(3, 0.08)} end={L(4)} color={AMB} w={12} />
        <Ch g={g12} a={2} b={8} start={L(3, 0.18)} end={L(4)} color={AMB} w={12} />
        {range(6).map((j) => <Ch key={j} g={g12} a={j} b={j + 6} start={L(3, 0.4 + j * 0.07)} end={L(5)} color={AMB} w={4} op={0.55} />)}
        {/* L5: pairs of diameters make rectangles */}
        {pairs.map(([a, b], i) => (
          <g key={i}>
            <Fill g={g12} ks={rectOf(a, b)} start={pairStart(i)} end={pairStart(i) + 28} color={AMB} op={0.3} stroke={5} />
          </g>
        ))}
      </Svg>
      <Label x={1000} y={280} size={62} center={false} w={880} start={L(0, 0.3)} end={L(1)} color={AMB}>a rectangle: 2 pairs of parallel sides</Label>
      <Chip x={1000} y={300} start={L(1, 0.65)} end={L(2)} color={RED} size={72}>counted twice!</Chip>
      <Label x={1000} y={300} size={60} center={false} w={880} start={L(2, 0.4)} end={L(3)}>middle point = the circle's center</Label>
      <Label x={1000} y={470} size={60} center={false} color={AMB} start={L(2, 0.6)} end={L(3)}>4 equal radii</Label>
      <Label x={1000} y={300} size={60} center={false} w={880} start={L(3, 0.1)} end={L(4)}>both diagonals are diameters</Label>
      <Chip x={1000} y={420} start={L(3, 0.55)} end={L(5)} color={AMB} size={68}>6 diameters</Chip>
      <Label x={1000} y={320} size={54} center={false} color={C.muted} start={L(4, 0.1)} end={L(5)}>2 diameters = 1 rectangle</Label>
      <EqSplit x={1000} y={540} size={64} end={L(5)} parts={[[T`\dbinom{6}{2}=\dfrac{6\times5}{2}=15`, L(4, 0.55)]]} />
      <EqSplit x={1000} y={330} size={96} parts={[[T`150-15=`, L(5, 0.05)], [<Box key="b" reveal={lineEnd(scene, 5) + 400} label="" />, L(5, 0.05)]]} end={L(6)} />
      <EqSplit x={1000} y={330} size={96} parts={[[T`150-15=`, L(6)], [<Box key="b" reveal={L(6, 0.35)} label="135" />, L(6)]]} />
      <ChoiceRow x={880} y={560} size={48} start={L(5, 0.3)} greenAt={L(6, 0.35)} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2: count the gaps ----------
const gS: Gm = { n: 12, s: 0.85, ox: 520, oy: 450 };
const GAPC = [PUR, GRN, AMB, BLU];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD] = TR.map((k) => pt(gS, k));
  const gaps: [number, number, number][] = [[11, 1, 2], [1, 4, 3], [4, 8, 4], [8, 11, 3]];
  const tbl = [0.5, 0.35, 0.55, 0.7, 0.85];
  const L7h = L(6, 0.5);
  // L9: A steps around the circle, L10: relabel around the shape
  const stepA = Math.min(11, Math.max(0, Math.floor(((f - L(8, 0.05)) / (L(8, 0.7) - L(8, 0.05))) * 12)));
  const aK = md(12, 11 + stepA);
  const aStart = L(8, 0.05);
  const relab = Math.min(3, Math.max(0, Math.floor(((f - L(9, 0.05)) / (L(9, 0.75) - L(9, 0.05))) * 4)));
  const inL9 = f >= L(8) && f < L(9);
  const inL10 = f >= L(9) && f < L(10);
  const ghosts = range(stepA).map((i) => md(12, 11 + i));
  return (
    <>
      <Svg>
        <circle cx={gS.ox} cy={gS.oy} r={gS.s * R0} fill="none" stroke={GREYL} strokeWidth={2} opacity={0.5} />
        <Base g={gS} />
        <Fill g={gS} ks={TR} start={2} color={GRN} op={0.18} stroke={0.001} />
        {TR.map((k, i) => <Ch key={i} g={gS} a={k} b={TR[(i + 1) % 4]} start={4 + i * 2} dur={8} color={GRN} w={6} op={0.8} />)}
        {gaps.map(([a, b], i) => <Arc key={i} g={gS} k1={a} k2={b} start={L(0, 0.35 + i * 0.15)} end={L(2, 0.0)} color={GAPC[i]} w={12} r={26} />)}
        {/* L3: AB, CD and the mirror; arc BC flips onto DA */}
        <Mir g={gS} deg={0} start={L(2, 0.05)} end={L(4)} />
        <Seg a={pA} b={pB} start={L(2, 0.05)} end={L(4)} color={AMB} w={12} />
        <Seg a={pD} b={pC} start={L(2, 0.05)} end={L(4)} color={AMB} w={12} />
        <Arc g={gS} k1={1} k2={4} start={L(2, 0.25)} end={L(4)} color={BLU} w={14} r={26} flip={[L(2, 0.5), 40]} />
        <Arc g={gS} k1={8} k2={11} start={L(2, 0.25)} end={L(4)} color={BLU} w={14} r={26} />
        {/* L9: A steps around */}
        {inL9 && ghosts.map((k) => { const p = pt(gS, k); return <circle key={k} cx={p[0]} cy={p[1]} r={16} fill="none" stroke={PUR} strokeWidth={4} opacity={0.5} />; })}
        {inL9 && f >= aStart && <circle cx={pt(gS, aK)[0]} cy={pt(gS, aK)[1]} r={19} fill={PUR} stroke="#fff" strokeWidth={3} />}
        {inL10 && <circle cx={pt(gS, TR[relab])[0]} cy={pt(gS, TR[relab])[1]} r={19} fill={PUR} stroke="#fff" strokeWidth={3} />}
      </Svg>
      {/* letters */}
      {['A', 'B', 'C', 'D'].map((c, i) => (
        <PL key={c} g={gS} k={TR[i]} extra={50} start={L(0, 0.05 + i * 0.1)} end={L(9)} color={GAPC[i] === AMB ? AMB : C.ink}>{c}</PL>
      ))}
      {inL10 && ['A', 'B', 'C', 'D'].map((c, i) => (
        <PL key={c} g={gS} k={TR[(relab + i) % 4]} extra={50} start={L(9, 0.02)} end={L(10)} color={i === 0 ? PUR : C.ink}>{c}</PL>
      ))}
      {/* gap labels */}
      {gaps.map(([, , n], i) => (
        <Chip key={i} x={1020} y={340 + i * 90} start={L(1, 0.12 + i * 0.15)} end={L(2)} color={GAPC[i]} size={52}>{`gap ${i + 1} = ${n}`}</Chip>
      ))}
      <EqSplit x={1020} y={250} size={64} end={L(2)} parts={[[T`2+3+4+3=12`, L(1, 0.8)]]} />
      <Label x={1020} y={160} size={52} center={false} color={C.muted} start={L(1, 0.5)} end={L(2)}>steps between corners</Label>
      <Label x={1020} y={200} size={56} center={false} w={860} start={L(2, 0.45)} end={L(3)}>equal arcs between parallel chords</Label>
      {/* L4 */}
      <EqSplit x={1000} y={200} size={50} parts={[[T`AB\parallel CD\iff \text{gap }2=\text{gap }4`, L(3, 0.3)]]} end={L(7)} />
      {/* table L5-L7 */}
      <Win from={L(4)} to={L7h}>
        <Label x={1030} y={310} size={48} center={false} color={C.muted} start={L(4, 0.15)}>gaps 2, 4</Label>
        <Label x={1330} y={310} size={48} center={false} color={C.muted} start={L(4, 0.15)}>gaps 1 + 3</Label>
        <Label x={1690} y={310} size={48} center={false} color={C.muted} start={L(4, 0.15)}>ways</Label>
        {[0, 1, 2, 3, 4].map((v) => {
          const s = v === 0 ? L(4, 0.5) : v === 1 ? L(5, 0.3) : v === 2 ? L(5, 0.6) : v === 3 ? L(5, 0.74) : L(5, 0.88);
          return (
            <div key={v}>
              <EqSplit x={1080} y={368 + v * 68} size={58} parts={[[T`${v + 1}`, s]]} />
              <EqSplit x={1400} y={368 + v * 68} size={58} parts={[[T`${10 - 2 * v}`, s]]} />
              <EqSplit x={1730} y={368 + v * 68} size={58} parts={[[T`${9 - 2 * v}`, s]]} lastColor={GRN} />
            </div>
          );
        })}
        <EqSplit x={1000} y={730} size={60} parts={[[T`9+7+5+3+1=25`, L(6, 0.05)]]} lastColor={OK} />
      </Win>
      <Win from={L7h} to={L(7)}>
        <Chip x={1000} y={300} start={L7h} color={GRN} soft size={56}>gap 2 = gap 4: 25</Chip>
        <Chip x={1000} y={420} start={L(6, 0.62)} color={PUR} soft size={56}>gap 1 = gap 3: 25</Chip>
      </Win>
      {/* L8: patterns */}
      <Win from={L(7)} to={L(8)}>
        <Label x={1000} y={170} size={48} center={false} color={C.muted} start={L(7, 0.1)}>both pairs equal (gap 1, 2, 3, 4)</Label>
        {[[1, 5, 1, 5], [2, 4, 2, 4], [3, 3, 3, 3], [4, 2, 4, 2], [5, 1, 5, 1]].map((q, i) => (
          <EqSplit key={i} x={1000} y={235 + i * 66} size={50} parts={[[`(${q.join(',\\;')})`, L(7, 0.15 + i * 0.08)]]} />
        ))}
        <EqSplit x={1000} y={600} size={68} parts={[[T`25+25-5=45`, L(7, 0.55)]]} lastColor={OK} />
      </Win>
      {/* L9-L11 */}
      <Chip x={1000} y={160} start={L(8, 0.05)} end={L(9)} color={PUR} size={58}>{`A on corner ${stepA + 1} of 12`}</Chip>
      <EqSplit x={1000} y={300} size={72} parts={[[T`12\times45=540`, L(8, 0.72)]]} end={L(10)} />
      <Chip x={1000} y={160} start={L(9, 0.05)} end={L(10)} color={PUR} soft size={56}>{`${relab + 1} of 4 start corners`}</Chip>
      <EqSplit x={1000} y={300} size={72} parts={[[T`\dfrac{540}{4}=135`, L(10, 0.3)]]} lastColor={OK} end={L(11)} />
      <Chip x={1000} y={520} start={L(10, 0.7)} end={L(11)} color={OK} size={56}>same answer ✓</Chip>
      <Label x={1000} y={430} size={56} center={false} start={L(9, 0.2)} end={L(10)} color={C.muted}>each shape: 4 choices for A</Label>
      <Win from={L(11)} to={INF}>
        <Card x={940} y={200} w={930} h={440} start={L(11)} color={PUR} />
        <Label x={1405} y={235} size={58} start={L(11, 0.15)} color={PUR} weight={900}>when to pick this</Label>
        <Label x={1405} y={340} size={60} start={L(11, 0.35)} w={820}>corners on a circle</Label>
        <Label x={1405} y={430} size={60} start={L(11, 0.5)} color={GRN} weight={900}>↓</Label>
        <Label x={1405} y={510} size={60} start={L(11, 0.6)} w={820} color={AMB}>gap patterns</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ v: string; l: string; start: number; end: number }> = ({ v, l, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 990, top: 170, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap' }}>{l}  {v}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const labelAng = (j: number) => (j % 2 === 0 || j === 11 ? j * 15 : j * 15 + 180);
  return (
    <>
      <Card x={950} y={140} w={930} h={600} start={0} />
      <Head l="C" v="150" start={0} end={L(1)} />
      <Head l="D" v="165" start={L(1)} end={L(2)} />
      <Head l="B" v="145" start={L(2)} end={L(3)} />
      <Head l="E" v="180" start={L(3)} end={INF} />
      <Svg>
        <Base g={g12} />
        {/* L1: R doubled */}
        <Fill g={g12} ks={RC} start={L(0, 0.45)} end={L(1)} color={AMB} op={0.3} />
        {/* L4: all 12 mirrors */}
        {range(6).map((m) => <Mir key={`c${m}`} g={g12} deg={cornerDeg(m, 12)} start={L(3, 0.05 + m * 0.05)} end={L(4)} color={PUR} w={4} dur={8} />)}
        {range(6).map((m) => <Mir key={`m${m}`} g={g12} deg={midDeg(m, 12)} start={L(3, 0.1 + m * 0.05)} end={L(4)} color={GRN} w={4} dur={8} />)}
        {/* L5: corner mirror k0-k6 */}
        <Mir g={g12} deg={0} start={L(4, 0.4)} color={MIR} />
        <Fam g={g12} pairs={cornerFam(0, 12)} start={L(4, 0.45)} step={5} color={PUR} w={5} op={0.7} dur={8} />
        {[0, 6].map((k) => {
          const p = pt(g12, k);
          const s = L(4, 0.55);
          return <circle key={k} cx={p[0]} cy={p[1]} r={26} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, s, 8)} />;
        })}
      </Svg>
      {range(12).map((j) => {
        const p = pa(g12, labelAng(j), R0 + 46);
        const s = L(3, 0.5 + j * 0.03);
        return <Label key={j} x={p[0]} y={p[1] - 30} size={48} weight={900} color={j % 2 === 0 ? PUR : GRN} start={s} end={L(4)}>6</Label>;
      })}
      <Chip x={990} y={540} start={L(0, 0.5)} end={L(1)} color={AMB} size={56}>rectangles counted ×2</Chip>
      {/* C */}
      <EqSplit x={990} y={290} size={78} end={L(1)} parts={[[T`90+60=150`, L(0, 0.25)]]} />
      <Label x={990} y={430} size={54} center={false} color={RED} w={860} start={L(0, 0.5)} end={L(1)}>forgot the double count</Label>
      {/* D */}
      <EqSplit x={990} y={290} size={78} end={L(2)} parts={[[T`150\;\textcolor{#ef4343}{+}\;15=165`, L(1, 0.4)]]} />
      <Label x={990} y={430} size={54} center={false} color={RED} w={860} start={L(1, 0.5)} end={L(2)}>added the rectangles</Label>
      {/* B */}
      <EqSplit x={990} y={290} size={78} end={L(3)} parts={[[T`150-\textcolor{#ef4343}{5}=145`, L(2, 0.35)]]} />
      <EqSplit x={990} y={430} size={62} end={L(3)} parts={[[T`\dbinom{6}{2}=15\;\text{, not }5`, L(2, 0.6)]]} />
      {/* E */}
      <Label x={990} y={300} size={56} center={false} w={860} start={L(3, 0.4)} end={L(4)} color={RED}>all 12 families have 6 chords?</Label>
      <EqSplit x={990} y={290} size={78} parts={[[T`12\times15=180`, L(4, 0.08)]]} />
      <Label x={990} y={410} size={54} center={false} w={860} color={RED} start={L(4, 0.5)}>corner mirror: only 5 chords</Label>
      <EqSplit x={990} y={500} size={66} parts={[[T`\dbinom{5}{2}=10`, L(4, 0.72)], [T`\;(\text{not }15)`, L(4, 0.8)]]} />
      <Label x={700} y={72} size={48} color={RED} start={L(4, 0.55)}>no partner</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Base g={g10} />
    </Svg>
    <Chip x={980} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={980} y={290} w={880} sz={52} />
    <Label x={1420} y={650} size={56} color={C.muted} start={at(scene, 1, 0.5)}>regular 10-gon</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const g: Gm = { n: 10, s: 0.55, ox: 340, oy: 620 };
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={52}>Your turn!</Chip>
      <VCard x={560} y={110} w={760} sz={46} />
      <Svg>
        <Base g={g} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 5);
  const cF = cornerFam(0, 10);
  const mF = midFam(0, 10);
  return (
    <>
      <Svg>
        <Base g={g10} />
        {/* L1: 5 + 5 mirrors */}
        {range(5).map((m) => <Mir key={`c${m}`} g={g10} deg={cornerDeg(m, 10)} start={L(0, 0.15 + m * 0.08)} end={L(1)} color={PUR} w={5} />)}
        {range(5).map((m) => <Mir key={`m${m}`} g={g10} deg={midDeg(m, 10)} start={L(0, 0.55 + m * 0.07)} end={L(1)} color={GRN} w={5} />)}
        {/* L2: families */}
        <Mir g={g10} deg={0} start={L(1, 0.02)} end={L(1, 0.5)} />
        <Fam g={g10} pairs={cF} start={L(1, 0.08)} step={Math.round(L(1, 0.09) - L(1, 0))} end={L(1, 0.5)} color={PUR} />
        <Mir g={g10} deg={18} start={L(1, 0.52)} end={L(2)} />
        <Fam g={g10} pairs={mF} start={L(1, 0.56)} step={Math.round(L(1, 0.08) - L(1, 0))} end={L(2)} color={GRN} />
        {/* L5: 5 diameters */}
        {range(5).map((j) => <Ch key={j} g={g10} a={j} b={j + 5} start={L(4, 0.1 + j * 0.1)} color={AMB} w={6} op={0.8} />)}
      </Svg>
      <Chip x={1000} y={200} start={L(0, 0.25)} end={L(1)} color={PUR} size={62}>5 corner mirrors</Chip>
      <Chip x={1000} y={320} start={L(0, 0.6)} end={L(1)} color={GRN} size={62}>5 midpoint mirrors</Chip>
      <Label x={1000} y={440} size={72} weight={900} center={false} start={L(0, 0.75)} end={L(1)}><Tex tex={T`5+5=10`} size={80} /></Label>
      <Chip x={1000} y={200} start={L(1, 0.1)} end={L(2)} color={PUR} size={60}>4 chords</Chip>
      <Chip x={1000} y={320} start={L(1, 0.6)} end={L(2)} color={GRN} size={60}>5 chords</Chip>
      <Label x={1000} y={450} size={52} color={C.muted} center={false} w={860} start={L(1, 0.15)} end={L(2)}>8 corners pair up</Label>
      <Label x={1000} y={540} size={52} color={C.muted} center={false} w={860} start={L(1, 0.65)} end={L(2)}>all 10 corners pair up</Label>
      <EqSplit x={1000} y={230} size={72} parts={[[T`\dbinom{4}{2}=6`, L(2, 0.15)]]} end={L(4)} />
      <EqSplit x={1420} y={230} size={72} parts={[[T`\dbinom{5}{2}=10`, L(2, 0.55)]]} end={L(4)} />
      <EqSplit x={1000} y={470} size={58} parts={[[T`5\times6`, L(3, 0.1)], [T`+5\times10`, L(3, 0.3)], [T`=30+50`, L(3, 0.5)], [T`=80`, L(3, 0.75)]]} end={L(4)} />
      <Chip x={1000} y={200} start={L(4, 0.1)} end={L(5)} color={AMB} size={58}>5 diameters</Chip>
      <EqSplit x={1000} y={330} size={62} parts={[[T`\dbinom{5}{2}=\dfrac{5\times4}{2}=10`, L(4, 0.5)]]} end={L(5)} />
      <Label x={1000} y={520} size={54} color={AMB} center={false} start={L(4, 0.6)} end={L(5)}>10 rectangles</Label>
      <EqSplit x={1000} y={330} size={110} parts={[[T`80-10=`, L(5, 0.02)], [<Box key="b" reveal={L(5, 0.5)} label="70" />, L(5, 0.02)]]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Svg>
          <Base g={g12} />
          <Fam g={g12} pairs={cornerFam(0, 12)} start={8} step={6} color={PUR} w={6} op={0.8} dur={8} />
          <Fam g={g12} pairs={midFam(0, 12)} start={44} step={6} color={GRN} w={6} op={0.8} dur={8} />
        </Svg>
        <Card x={940} y={260} w={930} h={340} start={4} color={PUR} />
        <Label x={1405} y={300} size={66} weight={900} start={14} w={820}>parallel families</Label>
        <Label x={1405} y={400} size={66} weight={900} color={PUR} start={L(0, 0.4)}>↓</Label>
        <Label x={1405} y={480} size={66} weight={900} start={L(0, 0.55)} w={820} color={GRN}>count pairs</Label>
      </Win>
      <Win from={L(1)} to={L(2) + 400}>
        <Svg>
          <Base g={g12} />
          <Fill g={g12} ks={RC} start={L(1) + 6} color={AMB} op={0.3} />
        </Svg>
        <Card x={940} y={230} w={930} h={400} start={L(1) + 4} color={AMB} />
        <Label x={1405} y={270} size={62} weight={900} start={L(1, 0.15)} w={820} color={AMB}>a rectangle is in 2 families</Label>
        <Label x={1405} y={440} size={62} weight={900} start={L(1, 0.6)} w={820}>subtract it once</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-families': Fam1,
  'sol1-count': Count1,
  'sol1-rect': Rect1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 12-gon, 5 horizontal chords faint purple, T filled green. No answer, no choices.
export const Thumb: React.FC = () => {
  const ps = range(12).map((k) => pt(g12, k));
  const pl = (ks: number[]) => ks.map((k) => ps[k].join(',')).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="u" style={{ color: RED }}>150?</span>]}>
      <svg width={680} height={680} viewBox="120 100 720 720">
        <polygon points={pl(range(12))} fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        {cornerFam(0, 12).map(([a, b], i) => <line key={i} x1={ps[a][0]} y1={ps[a][1]} x2={ps[b][0]} y2={ps[b][1]} stroke={PUR} strokeWidth={10} opacity={0.35} />)}
        <polygon points={pl(TR)} fill={GRN} fillOpacity={0.5} stroke={GRN} strokeWidth={14} strokeLinejoin="round" />
        {ps.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={15} fill={C.ink} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
