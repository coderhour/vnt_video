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

export const SLUG = '2026-12-14-three-arcs-leaves';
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
const PUR_T = 'rgba(123, 97, 255, 0.24)';
const ORA_T = 'rgba(245, 165, 36, 0.26)';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase (hyphenated numbers like "thirty-six" are one word) in line i; nth = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string) => T`\textcolor{#0cc281}{${s}}`;

// ---------- 2-D figure helpers (math coords, y up) ----------
type V = { s: number; ox: number; oy: number };
const lerpV = (a: V, b: V, t: number): V => ({ s: a.s + (b.s - a.s) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t });
const X = (v: V, x: number) => v.ox + v.s * x;
const Y = (v: V, y: number) => v.oy - v.s * y;
const P = (v: V, x: number, y: number) => `${X(v, x)} ${Y(v, y)}`;
const AR = (v: V, r: number, sw: 0 | 1, x: number, y: number) => `A ${r * v.s} ${r * v.s} 0 0 ${sw} ${P(v, x, y)}`;

const BIG: V = { s: 80, ox: 480, oy: 650 };
const QV: V = { s: 55, ox: 110, oy: 490 };
const PV: V = { s: 34, ox: 830, oy: 770 };
const AV: V = { s: 70, ox: 540, oy: 600 };
const V1: V = { s: 76, ox: 120, oy: 700 };
const VT: V = { s: 60, ox: 120, oy: 600 };
const V2: V = { s: 76, ox: 200, oy: 720 };
const TV: V = { s: 45, ox: 90, oy: 520 };

/** All the shape paths of the 12x6 figure for view v. */
const mp = (v: V) => {
  const p = (x: number, y: number) => P(v, x, y);
  const a = (sw: 0 | 1, x: number, y: number) => AR(v, 6, sw, x, y);
  return {
    rect: `M ${p(0, 0)} L ${p(12, 0)} L ${p(12, 6)} L ${p(0, 6)} Z`,
    sq: `M ${p(0, 0)} L ${p(6, 0)} L ${p(6, 6)} L ${p(0, 6)} Z`,
    half: `M ${p(0, 0)} ${a(1, 12, 0)}`,
    halfL: `M ${p(0, 0)} ${a(1, 6, 6)}`,
    tl: `M ${p(6, 6)} ${a(1, 0, 0)}`,
    tr: `M ${p(12, 0)} ${a(1, 6, 6)}`,
    leafL: `M ${p(0, 0)} ${a(1, 6, 6)} ${a(1, 0, 0)} Z`,
    leafR: `M ${p(12, 0)} ${a(0, 6, 6)} ${a(0, 12, 0)} Z`,
    lq: `M ${p(6, 0)} L ${p(0, 0)} ${a(1, 6, 6)} Z`,
    rq: `M ${p(6, 0)} L ${p(12, 0)} ${a(0, 6, 6)} Z`,
    tlq: `M ${p(0, 6)} L ${p(6, 6)} ${a(1, 0, 0)} Z`,
    trq: `M ${p(12, 6)} L ${p(12, 0)} ${a(1, 6, 6)} Z`,
    lower: `M ${p(0, 0)} L ${p(6, 6)} ${a(1, 0, 0)} Z`,
    upper: `M ${p(0, 0)} ${a(1, 6, 6)} Z`,
    triTL: `M ${p(0, 6)} L ${p(0, 0)} L ${p(6, 6)} Z`,
    triH: `M ${p(6, 0)} L ${p(0, 0)} L ${p(6, 6)} Z`,
    halfDisk: `M ${p(0, 0)} ${a(1, 12, 0)} Z`,
    outside: `M ${p(0, 0)} L ${p(12, 0)} L ${p(12, 6)} L ${p(0, 6)} Z M ${p(0, 0)} ${a(1, 12, 0)} Z`,
    chord: `M ${p(0, 0)} L ${p(6, 6)}`,
  };
};
/** The 8x8 variant: quarter disks of radius 8 at top-left (0,8) and bottom-right (8,0). */
const vp = (v: V) => {
  const p = (x: number, y: number) => P(v, x, y);
  const a = (sw: 0 | 1, x: number, y: number) => AR(v, 8, sw, x, y);
  return {
    sq: `M ${p(0, 0)} L ${p(8, 0)} L ${p(8, 8)} L ${p(0, 8)} Z`,
    tlA: `M ${p(8, 8)} ${a(1, 0, 0)}`,
    brA: `M ${p(0, 0)} ${a(1, 8, 8)}`,
    tlq: `M ${p(0, 8)} L ${p(8, 8)} ${a(1, 0, 0)} Z`,
    brq: `M ${p(8, 0)} L ${p(0, 0)} ${a(1, 8, 8)} Z`,
    leaf: `M ${p(0, 0)} ${a(1, 8, 8)} ${a(1, 0, 0)} Z`,
    chord: `M ${p(0, 0)} L ${p(8, 8)}`,
  };
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Sh: React.FC<{ d: string; fill?: string; op?: number; stroke?: string; sw?: number; dash?: string; rule?: 'evenodd' }> = ({ d, fill = 'none', op = 1, stroke = 'none', sw = 3, dash, rule }) => (
  <path d={d} fill={fill} fillOpacity={op} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" fillRule={rule} />
);
const bump = (f: number, start: number, dur = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

/** The 12x6 figure: rectangle, three arcs, the two leaves (filled green). w = extra stroke width per part. */
const Fig: React.FC<{ v: V; lf?: number; rf?: number; w?: { rect?: number; half?: number; tl?: number; tr?: number }; arcs?: number }> = ({ v, lf = 0.35, rf = 0.35, w = {}, arcs = 1 }) => {
  const m = mp(v);
  return (
    <>
      <Sh d={m.leafL} fill={GRN} op={lf} />
      <Sh d={m.leafR} fill={GRN} op={rf} />
      <Sh d={m.rect} stroke={w.rect ? GRN : INK} sw={3 + (w.rect ?? 0) * 6} />
      <g opacity={arcs}>
        <Sh d={m.half} stroke={w.half ? GRN : INK} sw={3.5 + (w.half ?? 0) * 7} />
        <Sh d={m.tl} stroke={w.tl ? GRN : INK} sw={3.5 + (w.tl ?? 0) * 7} />
        <Sh d={m.tr} stroke={w.tr ? GRN : INK} sw={3.5 + (w.tr ?? 0) * 7} />
      </g>
    </>
  );
};

const Dot: React.FC<{ v: V; x: number; y: number; start: number; end?: number; color?: string; r?: number }> = ({ v, x, y, start, end = INF, color = INK, r = 12 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={X(v, x)} cy={Y(v, y)} r={r * Math.min(1.1, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} />;
};
const Seg: React.FC<{ v: V; a: [number, number]; b: [number, number]; start: number; end?: number; color?: string; dash?: string; sw?: number }> = ({ v, a, b, start, end = INF, color = INK, dash = '12 9', sw = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return <line x1={X(v, a[0])} y1={Y(v, a[1])} x2={X(v, a[0] + (b[0] - a[0]) * p)} y2={Y(v, a[1] + (b[1] - a[1]) * p)} stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" />;
};
const RightAngle: React.FC<{ v: V; d: string; start: number; end?: number; color?: string }> = ({ d, start, end = INF, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={4.5} opacity={ease(f, start, 8)} />;
};
const Fade: React.FC<{ start: number; end?: number; dur?: number; children: React.ReactNode }> = ({ start, end = INF, dur = 10, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return <g opacity={ease(f, start, dur) * (1 - ease(f, end - 7, 7))}>{children}</g>;
};

// ---------- HTML building blocks ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
/** The bank's two labels: 12 under the bottom side, 6 left of the left side. */
const FigLabels: React.FC<{ v: V; w?: number; h?: number; start?: number; end?: number; color?: string }> = ({ v, w = 12, h = 6, start = 0, end = INF, color }) => (
  <>
    <Label x={X(v, w / 2)} y={Y(v, 0) + 8} start={start} end={end} color={color}>{w}</Label>
    <Label x={X(v, 0) - 40} y={Y(v, h / 2) - 30} start={start} end={end} color={color}>{h}</Label>
  </>
);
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
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: string }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, box,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(box ? { border: `5px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: '#fff' } : {}) }}>
      {lastColor && parts.every(([t]) => typeof t === 'string') && f >= parts[parts.length - 1][1] + 8 ? (
        <span style={{ display: 'inline-block' }}><Tex tex={parts.map(([t]) => t as string).join(' ')} size={size} color={lastColor} /></span>
      ) : parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={lastColor && i >= 0 && f >= parts[parts.length - 1][1] ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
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
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------
const CHOICES = [T`9\pi - 18`, T`72 - 18\pi`, T`18\pi - 36`, T`36\pi - 72`, T`36\pi - 36`];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[] }> = ({ x, y, w, sz = 48, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A {mk(m[0], '12 by 6 rectangle')} has a {mk(m[1], 'half circle')} on its bottom side and a {mk(m[2], 'quarter circle')} at each top corner, all with radius 6. What is the total area of the {mk(m[3], 'two shaded regions')} where they overlap?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number; idx?: number[] }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, gap = 18, idx = [0, 1, 2, 3, 4] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        if (!idx.includes(i)) return null;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size }}>{'ABCDE'[i]}</span>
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
  const leaf = wf(scene, 0, 'leaf');
  const k = 0.35 + 0.3 * bump(f, leaf - 4, 40);
  return (
    <>
      <Svg><Fig v={BIG} lf={k} rf={k} /></Svg>
      <FigLabels v={BIG} />
      <Chip x={960} y={722} center start={wf(scene, 0, 'think')} color={VIO} size={60}>Think you can?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 6, 30);
  const v = lerpV(BIG, QV, t);
  const hl = (s: number) => bump(f, s, 36);
  const rectS = wf(scene, 1, 'rectangle'), halfS = wf(scene, 1, 'half'), quarS = wf(scene, 2, 'quarter'), twoS = wf(scene, 3, 'two');
  const pulses = [wf(scene, 4, 'nine'), wf(scene, 4, 'seventy-two'), wf(scene, 5, 'eighteen'), wf(scene, 5, 'thirty-six', 1), wf(scene, 6, 'thirty-six')];
  const lfx = 0.35 + 0.35 * hl(twoS);
  return (
    <>
      <Svg><Fig v={v} lf={lfx} rf={lfx} w={{ rect: hl(rectS), half: hl(halfS), tl: hl(quarS), tr: hl(quarS) }} /></Svg>
      <FigLabels v={v} />
      <QCard x={840} y={150} w={1040} m={[rectS, halfS, quarS, twoS]} />
      <ChoiceRow x={60} y={620} size={48} start={16} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bothS = wf(scene, 1, 'both');
  const g = bump(f, bothS, 60);
  const k = f >= wf(scene, 1, 'leaf') ? 0.5 + 0.2 * g : 0.35;
  const hs = wf(scene, 0, 'bottom'), cs = wf(scene, 0, 'quarter');
  return (
    <>
      <Svg>
        <Fig v={AV} lf={k} rf={k} />
        <Dot v={AV} x={6} y={0} start={hs} color={AMB} />
        <Dot v={AV} x={0} y={6} start={cs} color={VIO} />
        <Dot v={AV} x={12} y={6} start={cs + 8} color={VIO} />
      </Svg>
      <FigLabels v={AV} />
      <Label x={960} y={668} start={hs} color={AMB} size={48}>center of the half circle</Label>
      <Chip x={960} y={96} center start={bothS} color={GRN} size={50}>both leaves</Chip>
      <Chip x={960} y={744} center start={wf(scene, 1, 'want')} color={VIO} soft size={52}>Total shaded area = ?</Chip>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1250} />
    <ChoiceRow x={60} y={480} size={48} gap={12} idx={[0, 1, 2]} />
    <ChoiceRow x={60} y={580} size={48} gap={12} idx={[3, 4]} />
    <Svg><Fig v={PV} /></Svg>
    <FigLabels v={PV} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Dim: React.FC<{ v: V; a: number }> = ({ v, a }) => (
  <g opacity={a}>
    <rect x={X(v, 6) + 2} y={Y(v, 6) - 8} width={6 * v.s + 14} height={6 * v.s + 16} fill={C.bg} opacity={0.9} />
    <line x1={X(v, 6)} y1={Y(v, 6) - 14} x2={X(v, 6)} y2={Y(v, 0) + 14} stroke={INK} strokeWidth={4} strokeDasharray="12 9" />
  </g>
);
const Sq1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = lerpV(BIG, V1, ease(f, 0, 30));
  const m = mp(v);
  const lq = wf(scene, 1, 'quarter'), tq = wf(scene, 2, 'quarter');
  const six1 = wf(scene, 0, 'six'), six2 = wf(scene, 0, 'six', 1);
  const nine = wf(scene, 3, 'nine');
  return (
    <>
      <Svg>
        <Fig v={v} lf={0.2} />
        <Fade start={lq}><Sh d={m.lq} fill={AMB} op={0.3} /></Fade>
        <Fade start={tq}><Sh d={m.tlq} fill={VIO} op={0.26} /></Fade>
        <Fade start={lq}><Sh d={m.leafL} fill={GRN} op={0.6} /></Fade>
        <Dim v={v} a={ease(f, 20, 20)} />
        <Dot v={V1} x={6} y={0} start={wf(scene, 1, 'corner')} color={AMB} />
        <Dot v={V1} x={0} y={6} start={tq} color={VIO} />
        <Dot v={V1} x={6} y={0} start={tq + 8} color={AMB} />
        <Seg v={V1} a={[0, 6]} b={[0, 0]} start={wf(scene, 2, 'radius')} color={VIO} dash="none" sw={6} />
        <Seg v={V1} a={[6, 0]} b={[0, 0]} start={wf(scene, 2, 'radius') + 8} color={AMB} dash="none" sw={6} />
      </Svg>
      <FigLabels v={v} start={0} end={six1 - 2} />
      <Label x={X(V1, 0) - 40} y={Y(V1, 3) - 30} start={six1}>6</Label>
      <Label x={X(V1, 3)} y={Y(V1, 6) - 62} start={six2}>6</Label>
      <Chip x={1100} y={250} start={wf(scene, 2, 'radius')} color={VIO} soft size={52}>top left radius = 6</Chip>
      <Chip x={1100} y={350} start={wf(scene, 2, 'radius') + 10} color={AMB} soft size={52}>bottom radius = 6</Chip>
      <EqSplit x={1100} y={470} parts={[[T`\text{circle} = 36\pi`, wf(scene, 3, 'thirty-six')]]} />
      <EqSplit x={1100} y={580} parts={[[T`\dfrac{1}{4} \cdot 36\pi =`, wf(scene, 3, 'quarter')], [T`9\pi`, nine]]} lastColor={OK} />
      <Label x={X(V1, 1.3)} y={Y(V1, 4.7) - 28} start={nine} color={VIO} size={52}><Tex tex={T`9\pi`} size={52} color={VIO} /></Label>
      <Label x={X(V1, 4.7)} y={Y(V1, 1.3) - 28} start={nine + 8} color={AMB} size={52}><Tex tex={T`9\pi`} size={52} color={AMB} /></Label>
    </>
  );
};

const Cover1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = V1;
  const m = mp(v);
  const misses = wf(scene, 0, 'misses'), other = wf(scene, 0, 'other'), gaps = wf(scene, 0, 'no');
  const covered = wf(scene, 1, 'covered');
  const leafK = 0.18 + 0.3 * ease(f, covered, 14);
  const sq1 = wf(scene, 1, 'square');
  const mid = misses + 34;
  const onlyAmb = f >= mid && f < other;
  return (
    <>
      <Svg>
        <Fig v={v} lf={leafK} rf={0.35} />
        {onlyAmb ? null : <Sh d={m.tlq} fill={VIO} op={0.26} />}
        {onlyAmb ? <Sh d={m.lq} fill={AMB} op={0.3} /> : null}
        <Fade start={other}><Sh d={m.lq} fill={AMB} op={0.3} /></Fade>
        <Sh d={m.leafL} fill={GRN} op={0.45 + 0.35 * ease(f, covered, 14)} />
        <Dim v={v} a={1} />
        <Fade start={misses} end={mid}>
          <circle cx={X(v, 5.1)} cy={Y(v, 0.9)} r={52} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 9" />
        </Fade>
        <Fade start={mid} end={other}><circle cx={X(v, 0.9)} cy={Y(v, 5.1)} r={52} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 9" /></Fade>
        <Fade start={other + 12} end={gaps + 40}>
          <circle cx={X(v, 5.1)} cy={Y(v, 0.9)} r={52} fill="none" stroke={OK} strokeWidth={6} />
        </Fade>
      </Svg>
      <Label x={X(v, 0) - 40} y={Y(v, 3) - 30} start={0}>6</Label>
      <Label x={X(v, 3)} y={Y(v, 6) - 62} start={0}>6</Label>
      <Label x={X(v, 3)} y={Y(v, 0) + 10} start={misses} end={mid} color={RED} size={48}>empty corner</Label>
      <Label x={X(v, 3)} y={Y(v, 6) - 130} start={mid} end={other} color={RED} size={48}>empty corner</Label>
      <Chip x={1100} y={250} start={gaps} color={OK} size={56}>No gaps!</Chip>
      <Label x={X(v, 3.1)} y={Y(v, 3) - 28} start={covered} color={INK} size={48}>covered twice</Label>
      <EqSplit x={1100} y={400} end={at(scene, 2)} parts={[[T`9\pi + 9\pi =`, wf(scene, 1, 'nine')], [T`\text{square} + \text{leaf}`, sq1]]} />
      <EqSplit x={1100} y={400} parts={[[T`18\pi = 36 + \text{leaf}`, wf(scene, 2, 'eighteen')]]} end={INF} />
      <EqSplit x={1100} y={520} parts={[[T`\text{leaf} = 18\pi - 36`, wf(scene, 2, 'eighteen', 1)]]} box={OK} />
    </>
  );
};

const Total1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 30);
  const v = lerpV(V1, VT, t);
  const m = mp(v);
  const mirror = wf(scene, 0, 'mirror');
  const fl = ease(f, mirror, 30);
  const sx = 1 - 2 * fl;
  const cx = X(v, 6);
  const d = wf(scene, 1, 'thirty-six'), e = wf(scene, 1, 'seventy-two');
  const end = lineEnd(scene, 1);
  const v41 = wf(scene, 2, 'forty-one');
  const BX = 920, BW = 800;
  return (
    <>
      <Svg>
        <Fig v={v} lf={0.35} rf={0} />
        <Dim v={v} a={1 - t} />
        <g opacity={ease(f, mirror, 6)} transform={`translate(${cx} 0) scale(${sx} 1) translate(${-cx} 0)`}>
          <Sh d={m.leafL} fill={GRN} op={0.35} />
        </g>
        <Fade start={mirror + 28}><line x1={cx} y1={Y(v, 6) - 10} x2={cx} y2={Y(v, 0) + 10} stroke={VIO} strokeWidth={3} strokeDasharray="8 8" /></Fade>
        {/* the bar: 41 of 72 */}
        <Fade start={v41}>
          <rect x={BX} y={690} width={BW} height={44} rx={10} fill="#e3e6ee" />
          <rect x={BX} y={690} width={(BW * 41) / 72} height={44} rx={10} fill={OK} />
        </Fade>
      </Svg>
      <FigLabels v={v} start={20} />
      <EqSplit x={920} y={230} parts={[[T`2 \times (18\pi - 36)`, wf(scene, 0, 'double')]]} />
      <EqSplit x={920} y={340} size={72} parts={[[T`= 36\pi`, d], [T`- 72`, e]]} lastColor={OK} />
      <ChoiceRow x={920} y={480} size={56} start={wf(scene, 2, 'choice')} greenAt={wf(scene, 2, 'choice')} idx={[3]} />
      <Label x={BX} y={600} center={false} start={v41} color={OK}>≈ 41</Label>
      <Label x={BX} y={752} center={false} start={wf(scene, 2, 'seventy-two')}>rectangle = 72</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = V2;
  const m = mp(v);
  const c = wf(scene, 2, 'line');
  const cut = wf(scene, 2, 'cuts');
  const t1 = wf(scene, 0, 'corner'), t2 = wf(scene, 1, 'top');
  return (
    <>
      <Svg>
        <Fade start={cut}><Sh d={m.lower} fill={GRN} op={0.4} /></Fade>
        <Fade start={cut}><Sh d={m.upper} fill={VIO} op={0.26} /></Fade>
        <Sh d={m.leafL} fill={GRN} op={f >= cut ? 0 : 0.35} />
        <g opacity={0.3}><Sh d={m.rect} stroke={INK} sw={3} /><Sh d={m.half} stroke={INK} sw={3.5} /><Sh d={m.tr} stroke={INK} sw={3.5} /></g>
        <Sh d={m.sq} stroke={INK} sw={3} />
        <Sh d={m.halfL} stroke={INK} sw={4} />
        <Sh d={m.tl} stroke={INK} sw={4} />
        <Dot v={v} x={0} y={0} start={t1} color={RED} r={14} />
        <Seg v={v} a={[0, 0]} b={[0, 6]} start={t1 + 14} color={VIO} dash="none" sw={6} />
        <Seg v={v} a={[0, 0]} b={[6, 0]} start={t1 + 24} color={AMB} dash="none" sw={6} />
        <Dot v={v} x={6} y={6} start={t2} color={RED} r={14} />
        <Seg v={v} a={[6, 6]} b={[0, 6]} start={t2 + 14} color={VIO} dash="none" sw={6} />
        <Seg v={v} a={[6, 6]} b={[6, 0]} start={t2 + 24} color={AMB} dash="none" sw={6} />
        <Dot v={v} x={0} y={6} start={t1} color={VIO} r={12} />
        <Dot v={v} x={6} y={0} start={t1} color={AMB} r={12} />
        <Fade start={c}><path d={m.chord} stroke={INK} strokeWidth={6} /></Fade>
      </Svg>
      <Label x={X(v, 0) - 40} y={Y(v, 3) - 30} start={t1 + 18}>6</Label>
      <Label x={X(v, 3)} y={Y(v, 0) + 10} start={t1 + 28}>6</Label>
      <Label x={X(v, 3)} y={Y(v, 6) - 62} start={t2 + 18}>6</Label>
      <Label x={X(v, 6) + 36} y={Y(v, 3) - 30} start={t2 + 28} center={false}>6</Label>
      <Label x={X(v, 0) - 70} y={Y(v, 0) + 14} start={wf(scene, 1, 'tips')} color={RED}>tip</Label>
      <Label x={X(v, 6) - 120} y={Y(v, 6) - 66} start={wf(scene, 1, 'tips')} color={RED}>tip</Label>
      <Label x={840} y={200} center={false} start={t1} end={cut} color={INK}>dots = centers</Label>
      <Label x={840} y={300} center={false} start={cut} color={GRN}>lower piece</Label>
      <Label x={840} y={400} center={false} start={cut + 6} color={VIO}>upper piece</Label>
    </>
  );
};

const Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = V2;
  const m = mp(v);
  const L = (i: number) => at(scene, i);
  const L5 = L(5), L7 = L(7);
  const lowerOn = wf(scene, 0, 'lower');
  const upperOn = wf(scene, 5, 'upper');
  const sliceT = wf(scene, 1, 'slice');
  const triFlash = wf(scene, 3, 'triangle');
  const tri = (end: number) => end;
  void tri;
  const fl = bump(f, triFlash, 40);
  const RX = 840;
  return (
    <>
      <Svg>
        <Sh d={m.leafL} fill={GRN} op={0.18} />
        <Fade start={lowerOn} end={L5}><Sh d={m.lower} fill={GRN} op={0.45} /></Fade>
        <Fade start={upperOn}><Sh d={m.upper} fill={VIO} op={f >= wf(scene, 5, 'radii') && f < L(7) ? 0.12 : 0.34} /></Fade>
        <Fade start={sliceT} end={L(4)}><Sh d={m.tlq} fill={VIO} op={0.14} /></Fade>
        <Fade start={triFlash} end={L(4)}><Sh d={m.triTL} fill={RED} op={0.12 + 0.3 * fl} /></Fade>
        <Fade start={wf(scene, 5, 'radii')} end={L(7)}><Sh d={m.lq} fill={AMB} op={0.12} /></Fade>
        <Fade start={wf(scene, 5, 'radii') + 10} end={L(7)}><Sh d={m.triH} fill={RED} op={0.14} /></Fade>
        <Sh d={m.sq} stroke={INK} sw={3} />
        <Sh d={m.halfL} stroke={INK} sw={4} />
        <Sh d={m.tl} stroke={f >= wf(scene, 0, 'arc') && f < L(1) ? VIO : INK} sw={f >= wf(scene, 0, 'arc') && f < L(1) ? 9 : 4} />
        <Sh d={m.chord} stroke={INK} sw={5} />
        <Seg v={v} a={[0, 6]} b={[0, 0]} start={wf(scene, 1, 'down')} end={L(4)} color={VIO} dash="none" sw={6} />
        <Seg v={v} a={[0, 6]} b={[6, 6]} start={wf(scene, 1, 'across')} end={L(4)} color={VIO} dash="none" sw={6} />
        <RightAngle v={v} d={`M ${P(v, 0.5, 6)} L ${P(v, 0.5, 5.5)} L ${P(v, 0, 5.5)}`} start={wf(scene, 1, 'across') + 10} end={L(4)} />
        <Seg v={v} a={[6, 0]} b={[0, 0]} start={wf(scene, 5, 'left')} end={L(7)} color={AMB} dash="none" sw={6} />
        <Seg v={v} a={[6, 0]} b={[6, 6]} start={wf(scene, 5, 'up')} end={L(7)} color={AMB} dash="none" sw={6} />
        <RightAngle v={v} d={`M ${P(v, 5.5, 0)} L ${P(v, 5.5, 0.5)} L ${P(v, 6, 0.5)}`} start={wf(scene, 5, 'left')} end={L(7)} />
      </Svg>
      <Label x={X(v, 0) - 40} y={Y(v, 3) - 30} start={0}>6</Label>
      <Label x={X(v, 3)} y={Y(v, 0) + 10} start={0}>6</Label>
      <Label x={X(v, 0.75)} y={Y(v, 4.9) - 28} start={wf(scene, 1, 'ninety')} end={L(4)} color={VIO}>90°</Label>
      <Label x={X(v, 5.2)} y={Y(v, 0.95) - 28} start={wf(scene, 5, 'left')} end={L(7)} color={AMB}>90°</Label>
      {/* lower piece rows */}
      <EqSplit x={RX} y={230} end={L5} parts={[[T`\text{slice} = 9\pi`, wf(scene, 2, 'nine')]]} />
      <EqSplit x={RX} y={330} end={L5} parts={[[T`\text{triangle} = \dfrac{36}{2}`, wf(scene, 3, 'half')], [T`= 18`, wf(scene, 3, 'eighteen')]]} />
      <EqSplit x={RX} y={470} end={L5} parts={[[T`9\pi`, wf(scene, 4, 'nine')], [T`- 18`, wf(scene, 4, 'eighteen')]]} lastColor={GRN} box={GRN} />
      <Label x={RX} y={590} center={false} start={wf(scene, 4, 'lower')} end={L5} color={GRN}>lower piece</Label>
      {/* upper piece + total */}
      <Label x={RX} y={230} center={false} start={wf(scene, 6, 'same')} end={L7} color={C.ink}>same slice, same triangle</Label>
      <EqSplit x={RX} y={330} end={L7} parts={[[T`\text{upper} = 9\pi - 18`, wf(scene, 6, 'same', 1)]]} />
      <EqSplit x={RX} y={450} end={L7} parts={[[T`2(9\pi - 18) =`, wf(scene, 6, 'two')], [T`18\pi - 36`, wf(scene, 6, 'eighteen')]]} lastColor={OK} />
      <Chip x={RX} y={570} start={wf(scene, 6, 'matches')} end={L7} color={OK} size={50}>matches Solution 1 ✓</Chip>
      <Card x={760} y={230} w={1000} h={380} start={wf(scene, 7, 'when')} color={GRN} />
      <Label x={1260} y={270} start={wf(scene, 7, 'when')} size={60} weight={900} color={GRN}>When to use it</Label>
      <Label x={1260} y={380} start={wf(scene, 7, 'no')} size={60} weight={900}>No neat square?</Label>
      <Label x={1260} y={480} start={wf(scene, 7, 'slice')} size={60} weight={900} color={VIO}>Slice − triangle.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = TV;
  const m = mp(v);
  const L = (i: number) => at(scene, i);
  const CX = 700, CW = 1180;
  const chipRow = (i: number, start: number, end: number) => (
    <div style={{ position: 'absolute', left: CX + 50, top: 215, display: 'flex', gap: 14, alignItems: 'center', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ color: RED }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={64} />
    </div>
  );
  const eS = wf(scene, 3, 'thirty-six');
  const quarters: [string, string, number][] = [[m.tlq, PUR_T, wf(scene, 4, 'four')], [m.lq, ORA_T, wf(scene, 4, 'four', 0, 8)], [m.trq, PUR_T, wf(scene, 4, 'quarter')], [m.rq, ORA_T, wf(scene, 4, 'circles')]];
  const sqS = wf(scene, 5, 'one');
  const q77 = wf(scene, 6, 'seventy-seven');
  const BX = 780, BW = 800;
  return (
    <>
      <Svg>
        {/* choice A: only the lower piece */}
        <Fade start={0} end={L(1)}><Sh d={m.leafL} fill={GRN} op={0.1} /><Sh d={m.leafR} fill={GRN} op={0.1} /><Sh d={m.lower} fill={GRN} op={0.7} /></Fade>
        {/* choice C: only the left leaf */}
        <Fade start={L(1)} end={L(2)}><Sh d={m.leafR} fill={GRN} op={0.1} /><Sh d={m.leafL} fill={GRN} op={0.7} /></Fade>
        {/* choice B: rectangle minus the half circle */}
        <Fade start={L(2)} end={L(3)}><Sh d={m.outside} fill={RED} op={0.4} rule="evenodd" /></Fade>
        {/* choice E */}
        <Fade start={L(3)}><Sh d={m.leafL} fill={GRN} op={0.2} /><Sh d={m.leafR} fill={GRN} op={0.2} /></Fade>
        {quarters.map(([d, col, s], k) => <Fade key={k} start={s}><Sh d={d} fill={col} op={1} /></Fade>)}
        <Fade start={sqS}><Sh d={m.sq} stroke={RED} sw={7} dash="14 10" /></Fade>
        <Sh d={m.rect} stroke={INK} sw={3} />
        <Sh d={m.half} stroke={INK} sw={3.5} />
        <Sh d={m.tl} stroke={INK} sw={3.5} />
        <Sh d={m.tr} stroke={INK} sw={3.5} />
        <Fade start={wf(scene, 5, 'two')}><Sh d={`M ${P(v, 6, 0)} L ${P(v, 12, 0)} L ${P(v, 12, 6)} L ${P(v, 6, 6)} Z`} stroke={GRN} sw={7} dash="14 10" /></Fade>
      </Svg>
      <FigLabels v={v} />
      {/* cards */}
      <Card x={CX} y={175} w={CW} h={600} start={0} />
      {chipRow(0, 6, L(1))}
      {/* A */}
      <Strike x={CX + 40} y={250} w={330} start={wf(scene, 0, 'just')} end={L(1)} />
      <Label x={CX + 50} y={330} center={false} start={wf(scene, 0, 'one')} end={L(1)} color={RED} size={56}>just 1 of the 4 pieces</Label>
      {/* C */}
      <div style={{ position: 'absolute', left: CX + 50, top: 215, display: 'flex', gap: 14, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, L(1), 8) * (1 - ease(f, L(2) - 7, 7)) }}>
        <span style={{ color: RED }}>C</span><Tex tex={CHOICES[2]} size={64} />
      </div>
      <Strike x={CX + 40} y={250} w={330} start={wf(scene, 1, 'only')} end={L(2)} />
      <Label x={CX + 50} y={330} center={false} start={wf(scene, 1, 'only')} end={L(2)} color={RED} size={56}>only ONE leaf</Label>
      <Label x={CX + 50} y={420} center={false} start={wf(scene, 1, 'both')} end={L(2)} size={56}>the question wants both</Label>
      {/* B */}
      <div style={{ position: 'absolute', left: CX + 50, top: 215, display: 'flex', gap: 14, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, L(2), 8) * (1 - ease(f, L(3) - 7, 7)) }}>
        <span style={{ color: RED }}>B</span><Tex tex={CHOICES[1]} size={64} />
      </div>
      <Strike x={CX + 40} y={250} w={400} start={wf(scene, 2, 'corners')} end={L(3)} />
      <Label x={CX + 50} y={330} center={false} start={wf(scene, 2, 'corners')} end={L(3)} color={RED} size={56}>the corners, not the leaves</Label>
      <EqSplit x={CX + 50} y={440} end={L(3)} parts={[[T`72 - 18\pi`, wf(scene, 2, 'seventy-two')]]} />
      {/* E */}
      <div style={{ position: 'absolute', left: CX + 50, top: 215, display: 'flex', gap: 14, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, L(3), 8) }}>
        <span style={{ color: RED }}>E</span><Tex tex={CHOICES[4]} size={64} />
      </div>
      <Label x={CX + 50} y={330} center={false} start={wf(scene, 4, 'four')} end={L(6)} color={RED} size={52}>4 quarter circles added</Label>
      <Label x={CX + 50} y={420} center={false} start={sqS} end={L(6)} color={RED} size={52}>but only ONE square</Label>
      <EqSplit x={CX + 50} y={500} end={L(6)} parts={[[T`36\pi - 36`, sqS]]} />
      <Label x={CX + 50} y={600} center={false} start={wf(scene, 5, 'two')} end={L(6)} color={GRN} size={52}>should be − 2 squares</Label>
      <Label x={BX} y={540} center={false} start={q77} color={RED} size={56}>≈ 77</Label>
      <Label x={BX + 210} y={540} center={false} start={wf(scene, 6, 'rectangle')} size={56}>rectangle = 72</Label>
      <Strike x={CX + 40} y={250} w={330} start={wf(scene, 5, 'not')} />
      <Svg>
        <Fade start={q77}>
          <rect x={BX} y={640} width={BW} height={44} rx={10} fill="#e3e6ee" />
          <rect x={BX} y={640} width={(BW * 77) / 72} height={44} rx={10} fill={RED} opacity={0.9} />
          <line x1={BX + BW} y1={620} x2={BX + BW} y2={706} stroke={INK} strokeWidth={5} />
        </Fade>
      </Svg>
    </>
  );
};

// ---------- variant ----------
const VQ = (v: V) => ({ x: X(v, 0), y: Y(v, 8) });
const VF: V = { s: 55, ox: 120, oy: 640 };
const VText: React.FC<{ starts: number[]; x: number; y: number; w: number }> = ({ starts, x, y, w }) => {
  const f = useCurrentFrame();
  const parts = ['A square has side 8.', 'A quarter circle of radius 8 sits at its top left corner, another at its bottom right.', 'What is the area of the leaf where they overlap?'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36 }}>
      {parts.map((t, i) => <span key={i} style={{ opacity: ease(f, starts[i], 8) }}>{t} </span>)}
    </div>
  );
};
const VarFig: React.FC<{ v: V; a1: number; a2: number; leafAt: number; extra?: React.ReactNode; tints?: [number, number] }> = ({ v, a1, a2, leafAt, extra, tints }) => {
  const f = useCurrentFrame();
  const m = vp(v);
  const dash = (s: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - ease(f, s, 22) });
  return (
    <>
      <Svg>
        <Sh d={m.leaf} fill={GRN} op={(tints ? 0.2 : 0.42) * ease(f, leafAt, 14)} />
        {tints && f >= tints[1] ? <Sh d={m.leaf} fill={GRN} op={0.7 * ease(f, tints[1], 12)} /> : null}
        {tints && f >= tints[0] ? <Sh d={m.tlq} fill={VIO} op={0.22 * ease(f, tints[0], 12)} /> : null}
        {tints && f >= tints[1] ? <Sh d={m.brq} fill={AMB} op={0.26 * ease(f, tints[1], 12)} /> : null}
        <Sh d={m.sq} stroke={INK} sw={3.5} />
        {f >= a1 ? <path d={m.tlA} fill="none" stroke={INK} strokeWidth={4} {...dash(a1)} /> : null}
        {f >= a2 ? <path d={m.brA} fill="none" stroke={INK} strokeWidth={4} {...dash(a2)} /> : null}
        {extra}
      </Svg>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const v = VF;
  const eight = wf(scene, 0, 'eight');
  return (
    <>
      <Chip x={60} y={110} start={0} color={GRN} size={50}>Your turn!</Chip>
      <VarFig v={v} a1={wf(scene, 1, 'quarter')} a2={wf(scene, 1, 'another')} leafAt={wf(scene, 2, 'leaf')} />
      <Label x={X(v, 4)} y={Y(v, 0) + 8} start={eight}>8</Label>
      <Label x={X(v, 0) - 36} y={Y(v, 4) - 30} start={eight + 6}>8</Label>
      <VText x={700} y={190} w={1180} starts={[wf(scene, 0, 'your'), at(scene, 1), at(scene, 2)]} />
      <Chip x={700} y={600} start={wf(scene, 2, 'area')} color={VIO} soft size={52}>Area = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const v = VF;
  return (
    <>
      <VarFig v={v} a1={0} a2={0} leafAt={0} />
      <Label x={X(v, 4)} y={Y(v, 0) + 8} start={0}>8</Label>
      <Label x={X(v, 0) - 36} y={Y(v, 4) - 30} start={0}>8</Label>
      <VText x={640} y={190} w={700} starts={[0, 0, 0]} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const v = VF;
  const m = vp(v);
  const L4 = at(scene, 4);
  const end = lineEnd(scene, 3);
  const sx = wf(scene, 0, 'sixteen');
  const RX = 740;
  return (
    <>
      <VarFig v={v} a1={-20} a2={-20} leafAt={-20} tints={[wf(scene, 0, 'quarter'), wf(scene, 0, 'quarter', 1)]}
        extra={<Fade start={wf(scene, 4, 'slice')}><path d={m.chord} stroke={INK} strokeWidth={5} /></Fade>} />
      <Label x={X(v, 4)} y={Y(v, 0) + 8} start={0}>8</Label>
      <Label x={X(v, 0) - 36} y={Y(v, 4) - 30} start={0}>8</Label>
      <Label x={X(v, 1.5)} y={Y(v, 6.4) - 28} start={sx} color={VIO}><Tex tex={T`16\pi`} size={52} color={VIO} /></Label>
      <Label x={X(v, 6.5)} y={Y(v, 1.6) - 28} start={sx} color={AMB}><Tex tex={T`16\pi`} size={52} color={AMB} /></Label>
      <EqSplit x={RX} y={180} parts={[[T`\dfrac{1}{4} \cdot 64\pi =`, wf(scene, 0, 'sixty-four')], [T`16\pi`, sx]]} />
      <EqSplit x={RX} y={330} parts={[[T`\text{square} =`, wf(scene, 1, 'cover')], [T`64`, wf(scene, 1, 'sixty-four')]]} />
      <Chip x={X(v, 4)} y={Y(v, 4) - 36} center start={wf(scene, 1, 'twice')} color={AMB} size={50}>×2</Chip>
      <EqSplit x={RX} y={450} parts={[[T`16\pi`, wf(scene, 2, 'sixteen')], [T`+ 16\pi`, wf(scene, 2, 'plus')], [T`- 64`, wf(scene, 2, 'minus')]]} />
      <EqSplit x={RX} y={560} size={72} parts={[[T`=`, wf(scene, 3, 'thirty-two')], [T`32\pi`, wf(scene, 3, 'thirty-two')], [T`- 64`, wf(scene, 3, 'minus')]]} lastColor={OK} box={OK} />
      <EqSplit x={RX} y={700} end={INF} parts={[[T`2(16\pi - 32)`, wf(scene, 4, 'sixteen')], [T`= 32\pi - 64`, wf(scene, 4, 'twice')], [gc('✓'), wf(scene, 4, 'twice', 0, 6)]]} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- recap ----------
const Mini: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = 38;
  const mk = (ox: number) => mp({ s, ox, oy: y + 230 });
  const a = mk(x), b = mk(x + 330), c = mk(x + 660);
  return (
    <div style={{ opacity: ease(f, start, 12) }}>
      <Svg>
        <Sh d={a.tlq} fill={VIO} op={0.3} stroke={INK} sw={3} />
        <Sh d={b.triTL} fill={RED} op={0.3} stroke={INK} sw={3} />
        <Sh d={c.lower} fill={GRN} op={0.45} stroke={INK} sw={3} />
      </Svg>
      <Label x={x + 280} y={y + 70} start={start} size={64}>−</Label>
      <Label x={x + 600} y={y + 70} start={start} size={64}>=</Label>
      <Label x={x + 114} y={y + 250} start={start} size={48} color={VIO}>slice</Label>
      <Label x={x + 444} y={y + 250} start={start} size={48} color={RED}>triangle</Label>
      <Label x={x + 774} y={y + 250} start={start} size={48} color={GRN}>piece</Label>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={160} y={160} w={1600} h={600} start={wf(scene, 0, 'big')} end={L2} color={GRN} />
      <Label x={960} y={190} start={wf(scene, 0, 'piece')} end={L2} size={56} weight={900}>The small piece cut off by a straight line</Label>
      <Label x={960} y={290} start={wf(scene, 0, 'slice')} end={L2} size={64} weight={900} color={GRN}>= slice − triangle</Label>
      <Mini x={330} y={360} start={wf(scene, 0, 'slice')} />
      <Card x={160} y={200} w={1600} h={500} start={L2} end={INF} color={VIO} />
      <Label x={960} y={240} start={wf(scene, 1, 'two')} end={L3} size={56} weight={900}>Two shapes cover a square</Label>
      <EqSplit x={960} y={360} center end={L3} parts={[[T`\text{overlap} = A + B - \text{square}`, wf(scene, 1, 'both')]]} />
      <Label x={960} y={520} start={wf(scene, 1, 'minus')} end={L3} size={56} weight={800} color={VIO}>both areas added, minus the square</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Draw two arcs. Find the leaf!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-square': Sq1,
  'sol1-cover': Cover1,
  'sol1-total': Total1,
  'sol2-tips': Tips,
  'sol2-pieces': Pieces,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the figure with its two leaves. No answer, no choices.
export const Thumb: React.FC = () => {
  const v: V = { s: 48, ox: 72, oy: 340 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Two Leaves,', <span key="u" style={{ color: GRN }}>How Big?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 460 }}>
        <svg width={660} height={460} viewBox="0 0 660 460" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Fig v={v} lf={0.85} rf={0.85} />
        </svg>
        <div style={{ position: 'absolute', left: X(v, 6), top: Y(v, 0) + 10, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900 }}>12</div>
        <div style={{ position: 'absolute', left: X(v, 0) - 28, top: Y(v, 3) - 40, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900 }}>6</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void VQ;
