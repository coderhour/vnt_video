import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, Poly } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-nine-dot-right-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // upright legs
const VIO = C.violet; // slanted legs
const OK = C.green;
const RED = C.red;
const AMB = '#f5a623';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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

// ---------- the dot grid: D = [column, row], row 0 = BOTTOM ----------
type D = [number, number];
type Pt = [number, number];
const mkP = (cx: number, cy: number, s: number) => (d: D): Pt => [cx + (d[0] - 1) * s, cy - (d[1] - 1) * s];
type PF = ReturnType<typeof mkP>;
const ALL: D[] = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c): D => [c, r]));
const upr = (a: D, b: D) => a[0] === b[0] || a[1] === b[1];
const key = (d: D) => `${d[0]},${d[1]}`;
const PD = mkP(560, 470, 220); // default figure
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

const GridDots: React.FC<{ P: PF; r?: number; skip?: D[]; start?: number; pulse?: Record<string, number>; shrink?: Record<string, number>; color?: string }> = ({
  P, r = 14, skip = [], start, pulse = {}, shrink = {}, color = INK,
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {ALL.filter((d) => !skip.some((s) => key(s) === key(d))).map((d, i) => {
        const [x, y] = P(d);
        let k = start === undefined ? 1 : Math.min(1, pop(f, start + i * 2));
        const ps = pulse[key(d)];
        if (ps !== undefined) k *= 1 + 0.7 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ps) / 22)));
        const sh = shrink[key(d)];
        if (sh !== undefined) k *= 1 - ease(f, sh, 12);
        return k > 0.01 ? <circle key={key(d)} cx={x} cy={y} r={r * k} fill={color} /> : null;
      })}
    </g>
  );
};

const Glow: React.FC<{ P: PF; d: D; start: number; end?: number; color: string; r?: number }> = ({ P, d, start, end = INF, color, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(d);
  return <circle cx={x} cy={y} r={Math.max(0, r * pop(f, start))} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={6} opacity={1 - ease(f, end - 7, 7)} />;
};

const Seg: React.FC<{ P: PF; a: D; b: D; start: number; end?: number; color: string; width?: number; dash?: boolean; op?: number; dur?: number }> = ({
  P, a, b, start, end = INF, color, width = 8, dash = false, op = 1, dur = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pa = P(a), pb = lerp(P(a), P(b), ease(f, start, dur));
  return <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash ? '4 16' : undefined} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

const sqPts = (pc: Pt, pa: Pt, pb: Pt, k = 28) => {
  const u = unit(pc, pa), v = unit(pc, pb);
  return [[pc[0] + u[0] * k, pc[1] + u[1] * k], [pc[0] + (u[0] + v[0]) * k, pc[1] + (u[1] + v[1]) * k], [pc[0] + v[0] * k, pc[1] + v[1] * k]].map((p) => p.join(',')).join(' ');
};

/** A right triangle with its square corner at c; legs coloured by type (teal upright, purple slanted). */
const Tri: React.FC<{ P: PF; c: D; a: D; b: D; start: number; bStart?: number; markAt?: number; end?: number; ghostAt?: number; ghost?: number; color?: string; dur?: number; op?: number; mark?: boolean; k?: number }> = ({
  P, c, a, b, start, bStart, markAt, end = INF, ghostAt = INF, ghost = 0.28, color, dur = 14, op = 1, mark = true, k = 28,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pc = P(c), pa = P(a), pb = P(b);
  const ca = color ?? (upr(c, a) ? GRN : VIO), cb = color ?? (upr(c, b) ? GRN : VIO);
  const ra = ease(f, start, dur), rb = ease(f, bStart ?? start, dur);
  const rm = ease(f, markAt ?? Math.max(start, bStart ?? start) + dur - 4, 8);
  const o = op * (1 - ease(f, ghostAt, 10) * (1 - ghost)) * (1 - ease(f, end - 8, 8));
  const la = lerp(pc, pa, ra), lb = lerp(pc, pb, rb);
  return (
    <g opacity={o}>
      <polygon points={`${pc} ${pa} ${pb}`} fill={ca} fillOpacity={0.15 * rm} />
      <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={ca} strokeWidth={5} strokeOpacity={0.5 * rm} strokeLinecap="round" />
      <line x1={pc[0]} y1={pc[1]} x2={la[0]} y2={la[1]} stroke={ca} strokeWidth={8} strokeLinecap="round" />
      <line x1={pc[0]} y1={pc[1]} x2={lb[0]} y2={lb[1]} stroke={cb} strokeWidth={8} strokeLinecap="round" />
      {mark && <polyline points={sqPts(pc, pa, pb, k)} fill="none" stroke={INK} strokeWidth={4} opacity={rm} strokeLinejoin="round" />}
    </g>
  );
};

/** Amber rectangle (or tilted square) outline through the given dots. */
const Rect: React.FC<{ P: PF; pts: D[]; start: number; end?: number; ghostAt?: number; ghost?: number; dur?: number; dashed?: boolean; pad?: number }> = ({
  P, pts, start, end = INF, ghostAt = INF, ghost = 0.3, dur = 16, dashed = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = (1 - ease(f, ghostAt, 8) * (1 - ghost)) * (1 - ease(f, end - 8, 8));
  return <Poly pts={pts.map(P)} progress={ease(f, start, dur)} color={AMB} width={dashed ? 6 : 8} fill={AMB} fillOpacity={0.1} opacity={o} dashed={dashed} />;
};

/** Little x mark. */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number }> = ({ x, y, start, end = INF, color = RED, size = 46 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = size / 2 * ease(f, start, 8);
  return (
    <g stroke={color} strokeWidth={10} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)}>
      <line x1={x - h} y1={y - h} x2={x + h} y2={y + h} />
      <line x1={x + h} y1={y - h} x2={x - h} y2={y + h} />
    </g>
  );
};

// ---------- HTML building blocks ----------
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; wcolor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, wcolor = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: wcolor }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** ×n counter: n = number of `starts` already passed. */
const Counter: React.FC<{ x: number; y: number; starts: number[]; end?: number; color?: string }> = ({ x, y, starts, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  const n = starts.filter((s) => f >= s).length;
  if (n === 0 || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 96, fontWeight: 900, color, transform: `scale(${Math.min(1.15, pop(f, starts[n - 1]))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>×{n}</div>;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Small teal "4" badge next to a dot. */
const Num: React.FC<{ P: PF; d: D; value: string; start: number; color?: string }> = ({ P, d, value, start, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = P(d);
  return (
    <div style={{ position: 'absolute', left: x + 8, top: y - 78, width: 64, height: 64, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }}>{value}</div>
  );
};

// ---------- question card and choices ----------
const QTEXT = (m1: number, m2: number) => (
  <>
    The figure shows 9 points in a 3 by 3 square grid. How many <Mark on={m1}>right triangles</Mark> have <Mark on={m2}>all three vertices</Mark> among these points?
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; fade?: boolean }> = ({ x, y, w, m1 = INF, m2 = INF, fade = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      {QTEXT(m1, m2)}
    </div>
  );
};
const CHOICES = ['36', '40', '44', '48', '52'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 16px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkP(960, 480, 250);
  const t36 = wf(scene, 0, 'thirty-six');
  const nm = wf(scene, 0, "imogen's");
  const q = wf(scene, 0, 'did');
  return (
    <>
      <Stage><GridDots P={P} r={18} start={0} /></Stage>
      <div style={{ position: 'absolute', left: 1380, top: 130, width: 470, opacity: ease(f, nm, 10), transform: `scale(${0.92 + 0.08 * ease(f, nm, 12)})` }}>
        <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900 }}>Imogen</div>
        <div style={{ marginTop: 14, height: 250, background: '#fffdf2', border: `4px solid ${C.line}`, borderRadius: 18, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: 'repeating-linear-gradient(transparent 0 58px, #dfe6f5 58px 60px)' }}>
          <div style={{ fontSize: 170, fontWeight: 900, fontStyle: 'italic', color: RED, transform: `rotate(-5deg) scale(${f >= t36 ? Math.min(1.15, pop(f, t36)) : 0})`, opacity: f >= t36 ? 1 : 0 }}>36</div>
        </div>
      </div>
      {f >= q && (
        <div style={{ position: 'absolute', left: 1530, top: 470, fontSize: 320, fontWeight: 900, lineHeight: 1, color: RED, transform: `rotate(12deg) scale(${Math.min(1.2, pop(f, q))})`, transformOrigin: '50% 50%', opacity: ease(f, q, 6) }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const QX = 1010, QY = 130, QW = 860;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const P = mkP(960 + (560 - 960) * k, 480 + (470 - 480) * k, 250 + (220 - 250) * k);
  const d0 = wf(scene, 0, 'nine dots');
  const pulse: Record<string, number> = {};
  ALL.forEach((d) => { pulse[key(d)] = d0 + d[1] * 10; });
  const u0 = wf(scene, 0, 'one unit');
  const a = PD([0, 0]), b = PD([1, 0]);
  const pulses = [wf(scene, 2, 'thirty-six'), wf(scene, 2, 'forty'), wf(scene, 2, 'forty-four'), wf(scene, 2, 'forty-eight'), wf(scene, 2, 'fifty-two')];
  return (
    <>
      <Stage>
        <GridDots P={P} r={14 + 2 * (1 - k)} pulse={pulse} />
        {f >= u0 && (
          <g stroke={AMB} strokeWidth={7} strokeLinecap="round" opacity={ease(f, u0, 10)}>
            <line x1={a[0]} y1={a[1] + 52} x2={b[0]} y2={b[1] + 52} />
            <line x1={a[0]} y1={a[1] + 40} x2={a[0]} y2={a[1] + 64} />
            <line x1={b[0]} y1={b[1] + 40} x2={b[0]} y2={b[1] + 64} />
          </g>
        )}
      </Stage>
      <Chip x={560} y={150} center soft color={VIO} start={wf(scene, 0, 'three by three')}>3 × 3</Chip>
      <Label x={(a[0] + b[0]) / 2} y={a[1] + 70} start={u0 + 4} color={AMB} weight={900}>1 unit</Label>
      <QCard x={QX} y={QY} w={QW} fade m1={wf(scene, 1, 'right triangles')} m2={wf(scene, 1, 'all three corners')} />
      <ChoiceRow x={QX} y={QY + 400} start={40} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = wf(scene, 0, 'ninety');
  const s90 = ease(f, n - 8, 10);
  return (
    <>
      <Stage><GridDots P={PD} /></Stage>
      <QCard x={QX} y={QY} w={QW} />
      <ChoiceRow x={QX} y={QY + 400} />
      <Stage>
        {f >= wf(scene, 0, 'square corner') && (
          <g opacity={ease(f, wf(scene, 0, 'square corner'), 10)}>
            <polyline points="1050,740 1050,640 1150,640" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="1050,672 1082,672 1082,640" fill="none" stroke={INK} strokeWidth={5} />
          </g>
        )}
      </Stage>
      <Chip x={1210} y={650} start={n} color={GRN}>90°</Chip>
      <Chip x={1010} y={760} start={wf(scene, 1, 'tilted')} soft color={VIO}>tilted ones count too</Chip>
      <div style={{ opacity: s90 * 0 }} />
    </>
  );
};

// ---------- pause cards ----------
const PP = mkP(330, 440, 150);
const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <Stage><GridDots P={PP} r={11} skip={variant ? [[1, 1]] : []} /></Stage>
    {variant ? (
      <div style={{ position: 'absolute', left: 640, top: 150, width: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
        How many right triangles have all three corners among these 8 dots?
      </div>
    ) : (
      <>
        <QCard x={640} y={130} w={740} />
        <ChoiceRow x={640} y={640} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1630} y={590} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- solution 1: upright ----------
const RX = 1000;
const CENTER: D = [1, 1];
const UP4: [D, D][] = [[[0, 1], [1, 0]], [[0, 1], [1, 2]], [[2, 1], [1, 0]], [[2, 1], [1, 2]]];
const Upright: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const P = PD;
  const st = [w(3, 'two times two'), w(3, 'two times two', 0, 18), w(3, 'two times two', 0, 36), w(3, 'four')];
  const nine = ALL.map((d, i) => w(4, 'four each') + i * 4);
  const [bx, by] = P([0, 0]);
  const dg = w(6, 'on a slant');
  return (
    <>
      <Stage>
        {/* L1 */}
        <Tri P={P} c={[0, 0]} a={[1, 0]} b={[0, 1]} start={w(0, 'square corner')} end={L(1) + 10} />
        {/* L2: row and column bars */}
        {[[[0, 0], [2, 0], w(1, 'row')], [[0, 0], [0, 2], w(1, 'column')]].map(([a, b, s], i) => (
          <Seg key={i} P={P} a={a as D} b={b as D} start={s as number} end={L(2) + 20} color={GRN} width={26} op={0.28} dur={16} />
        ))}
        {/* L3 */}
        <Glow P={P} d={CENTER} start={w(2, 'square corner')} end={L(3)} color={AMB} />
        {[[0, 1], [2, 1]].map((d) => <Glow key={key(d as D)} P={P} d={d as D} start={w(2, 'two other')} end={L(3)} color={GRN} r={30} />)}
        {[[1, 0], [1, 2]].map((d) => <Glow key={key(d as D)} P={P} d={d as D} start={w(2, 'and two')} end={L(3)} color={GRN} r={30} />)}
        {/* L4 */}
        {UP4.map(([a, b], i) => <Tri key={i} P={P} c={CENTER} a={a} b={b} start={st[i]} ghostAt={st[i + 1] ?? INF} end={L(4)} dur={10} />)}
        <GridDots P={P} />
        <DashDiag P={P} start={dg} />
      </Stage>
      {/* L1 labels */}
      <Label x={(bx + P([1, 0])[0]) / 2} y={by + 30} start={w(0, 'legs')} end={L(1) + 10} color={GRN}>leg</Label>
      <Label x={bx - 70} y={(by + P([0, 1])[1]) / 2 - 24} start={w(0, 'legs')} end={L(1) + 10} color={GRN}>leg</Label>
      {/* L2 */}
      <Chip x={1000} y={160} soft color={GRN} start={w(1, 'upright')} end={L(4)}>upright: row leg + column leg</Chip>
      {/* L3 */}
      <Chip x={RX} y={270} soft color={GRN} start={w(2, 'two other')} end={L(3)}>row: 2 others</Chip>
      <Chip x={RX} y={365} soft color={GRN} start={w(2, 'two in')} end={L(3)}>column: 2 others</Chip>
      {/* L4 */}
      <EqSplit x={RX} y={270} end={INF} parts={[[T`2 \times 2 =`, w(3, 'times')], [T`4`, w(3, 'four')]]} />
      {/* L5 */}
      {ALL.map((d, i) => <Num key={key(d)} P={P} d={d} value="4" start={nine[i]} />)}
      <EqSplit x={RX} y={380} lastColor={OK} parts={[[T`9 \times 4 =`, w(4, 'nine times')], [T`36`, w(4, 'thirty-six')]]} />
      {/* L6 */}
      <Chip x={1000} y={510} soft color={GRN} start={w(5, 'just one')}>1 square corner per triangle</Chip>
      <Label x={1000} y={600} center={false} color={OK} start={w(5, 'never count')}>→ no repeats</Label>
      {/* L7: Imogen's list */}
      <NotePad x={1420} y={650} start={w(6, "imogen's")} />
    </>
  );
};

const DashDiag: React.FC<{ P: PF; start: number }> = ({ P, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a = P([0, 0]), b = lerp(P([0, 0]), P([1, 1]), ease(f, start, 18));
  const cell = [P([0, 0]), P([1, 0]), P([1, 1]), P([0, 1])];
  return (
    <g>
      <polygon points={cell.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.08 * ease(f, start, 10)} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 14" />
    </g>
  );
};

const NotePad: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 190, boxSizing: 'border-box', background: '#fffdf2', border: `4px solid ${C.line}`, borderRadius: 18, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', transform: `scale(${Math.min(1.1, pop(f, start))}) rotate(-3deg)`, opacity: (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: VIO }}>Imogen</div>
      <div style={{ fontSize: 130, fontWeight: 900, fontStyle: 'italic', color: RED, lineHeight: 1 }}>36</div>
    </div>
  );
};

// ---------- solution 1: slanted ----------
const CORNERS: D[] = [[0, 0], [2, 0], [2, 2], [0, 2]];
const SIDEM: [D, D, D][] = [[[1, 0], [0, 1], [2, 1]], [[0, 1], [1, 0], [1, 2]], [[1, 2], [0, 1], [2, 1]], [[2, 1], [1, 0], [1, 2]]];
const Slanted: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const P = PD;
  const b3 = L(3), b5 = L(5);
  const cs = [b3 + 22, b3 + 50, b3 + 78, b3 + 130];
  const cpairs: [D, D][] = [[[0, 0], [2, 0]], [[2, 0], [2, 2]], [[2, 2], [0, 2]], [[0, 2], [0, 0]]];
  const sm = [w(4, 'up left'), b5 + 118, b5 + 136, w(5, 'four')];
  const end = lineEnd(scene, 9);
  const l8 = L(9);
  const [cx0, cy0] = P([0, 0]);
  return (
    <>
      <Stage>
        {/* L1 */}
        <CellDiag P={P} start={w(0, 'little square')} dstart={0} end={L(1)} />
        {/* L2 V shape */}
        <Seg P={P} a={CENTER} b={[0, 0]} start={w(1, 'leans')} end={L(2)} color={VIO} />
        <Seg P={P} a={CENTER} b={[2, 0]} start={w(1, 'leans', 0, 0, 1)} end={L(2)} color={VIO} />
        <Sq P={P} c={CENTER} a={[0, 0]} b={[2, 0]} start={w(1, 'right')} end={L(2)} />
        {/* L3 */}
        <Glow P={P} d={CENTER} start={w(2, 'center')} end={L(3)} color={AMB} />
        {CORNERS.map((c, i) => <Seg key={i} P={P} a={CENTER} b={c} start={w(2, 'reach') + i * 8} end={L(3)} color={VIO} width={7} dash dur={10} />)}
        {/* L4 */}
        {cpairs.map(([a, b], i) => <Tri key={i} P={P} c={CENTER} a={a} b={b} start={cs[i]} ghostAt={cs[i + 1] ?? INF} end={L(4)} dur={10} />)}
        <Seg P={P} a={[0, 0]} b={[2, 2]} start={b3 + 100} end={b3 + 130} color={RED} dur={8} />
        {/* L5-L6 */}
        <Glow P={P} d={[1, 0]} start={w(4, 'bottom')} end={L(5) + 20} color={AMB} />
        {SIDEM.map(([c, a, b], i) => (
          <Tri key={i} P={P} c={c} a={a} b={b} start={i === 0 ? sm[0] : sm[i]} bStart={i === 0 ? w(4, 'up right') : undefined} markAt={i === 0 ? b5 + 10 : undefined} ghostAt={sm[i + 1] ?? INF} end={L(6)} dur={12} />
        ))}
        {/* L7 */}
        <Glow P={P} d={[0, 0]} start={w(6, 'corner')} end={L(7)} color={AMB} />
        <Seg P={P} a={[0, 0]} b={[1, 1]} start={w(6, 'legs', 0, 0, 0) + 14} end={L(7)} color={VIO} op={0.45} width={7} dur={14} />
        <Seg P={P} a={[0, 0]} b={[-1, 1]} start={w(6, 'no partner')} end={L(7)} color="#9aa3b5" dash width={7} dur={12} />
        <Seg P={P} a={[0, 0]} b={[0.5, -0.5]} start={w(6, 'no partner')} end={L(7)} color="#9aa3b5" dash width={7} dur={12} />
        <Cross x={P([-1, 1])[0]} y={P([-1, 1])[1]} start={w(6, 'no partner', 0, 12)} end={L(7)} />
        <Cross x={P([0.5, -0.5])[0]} y={P([0.5, -0.5])[1]} start={w(6, 'no partner', 0, 12)} end={L(7)} />
        {/* L8: longer slants */}
        <Seg P={P} a={[0, 0]} b={[1, 2]} start={w(7, 'one across')} end={L(8)} color={VIO} width={8} dur={14} />
        <Seg P={P} a={[0, 0]} b={[1, -0.5]} start={w(7, 'partner')} end={L(8)} color="#9aa3b5" dash width={7} dur={12} />
        <Cross x={P([1, -0.5])[0]} y={P([1, -0.5])[1]} start={w(7, 'partner', 0, 12)} end={L(8)} />
        <GridDots P={P} />
      </Stage>
      {/* L1 label */}
      <Label x={cx0 + 150} y={cy0 + 50} start={w(0, 'one across')} end={L(1)} color={VIO} weight={900}>1 across, 1 up</Label>
      {/* L2 labels */}
      <Label x={290} y={560} start={w(1, 'left')} end={L(2)} color={VIO}>leans left</Label>
      <Label x={870} y={600} start={w(1, 'right')} end={L(2)} color={VIO}>leans right</Label>
      {/* L3 */}
      <Chip x={560} y={745} center soft color={VIO} start={w(2, 'four')} end={L(3)}>4 corner dots</Chip>
      {/* L4 */}
      <Counter x={830} y={430} starts={[cs[0], cs[1], cs[2], w(3, 'four')]} end={L(4)} />
      <Label x={560} y={745} start={b3 + 100} end={b3 + 130} color={RED} weight={900}>a line, not a triangle</Label>
      {/* L6 */}
      <Counter x={830} y={430} starts={[b5 + 10, sm[1], sm[2], sm[3]]} end={L(6)} />
      <Label x={720} y={540} start={w(7, 'one across')} end={L(8)} color={VIO} weight={900}>1 across, 2 up</Label>
      {/* tally */}
      <EqSplit x={RX} y={150} wcolor={GRN} parts={[[W('upright:'), 0], [T`36`, 0]]} />
      <EqSplit x={RX} y={250} wcolor={VIO} parts={[[W('center:'), w(3, 'four')], [T`4`, w(3, 'four')]]} />
      <EqSplit x={RX} y={350} wcolor={VIO} parts={[[W('side middles:'), w(5, 'four more')], [T`4`, w(5, 'four more')]]} />
      <EqSplit x={RX} y={450} wcolor={VIO} parts={[[W('corners:'), w(6, 'none')], [T`0`, w(6, 'none')]]} />
      {/* L8-L9 */}
      <EqSplit x={RX} y={570} parts={[[T`36`, w(8, 'thirty-six')], [T`+\,4`, w(8, 'plus')], [T`+\,4`, w(8, 'plus', 0, 0, 1)]]} />
      <EqSplit x={RX} y={660} lastColor={OK} parts={[[T`= 44`, l8]]} />
      <ChoiceRow x={1000} y={770} start={L(8)} greenAt={l8 + 2} />
      <Confetti x={1650} y={600} start={end} seed={44} />
      <Chime start={end} />
    </>
  );
};

const CellDiag: React.FC<{ P: PF; start: number; dstart: number; end: number }> = ({ P, start, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cell = [P([0, 0]), P([1, 0]), P([1, 1]), P([0, 1])];
  const d0 = Math.max(0, start - 30);
  const b = lerp(P([0, 0]), P([1, 1]), ease(f, d0, 16));
  const a = P([0, 0]);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <polygon points={cell.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.12 * ease(f, start, 10)} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** Square-corner mark only. */
const Sq: React.FC<{ P: PF; c: D; a: D; b: D; start: number; end?: number }> = ({ P, c, a, b, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polyline points={sqPts(P(c), P(a), P(b))} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

// ---------- solution 2: rectangles ----------
const PS = mkP(560, 400, 180);
const COLP: [number, number][] = [[0, 1], [1, 2], [0, 2]];
const bandPts = (P: PF, ax: 'c' | 'r', p: [number, number]): Pt[] => {
  const pad = 36;
  if (ax === 'c') { const x0 = P([p[0], 0])[0] - pad, x1 = P([p[1], 0])[0] + pad, y0 = P([0, 2])[1] - pad, y1 = P([0, 0])[1] + pad; return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
  const y0 = P([0, p[1]])[1] - pad, y1 = P([0, p[0]])[1] + pad, x0 = P([0, 0])[0] - pad, x1 = P([2, 0])[0] + pad;
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
};
const Band: React.FC<{ P: PF; ax: 'c' | 'r'; p: [number, number]; start: number; end: number }> = ({ P, ax, p, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <Poly pts={bandPts(P, ax, p)} progress={1} color={VIO} width={6} fill={VIO} fillOpacity={0.14} opacity={ease(f, start, 6) * (1 - ease(f, end - 6, 6))} />;
};
const R12: D[] = [[0, 0], [2, 0], [2, 1], [0, 1]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const P = PS;
  const b1 = L(1), b3 = L(3);
  const tr4: [D, D, D][] = [[[2, 0], [0, 0], [2, 1]], [[0, 0], [2, 0], [0, 1]], [[2, 1], [2, 0], [0, 1]], [[0, 1], [0, 0], [2, 1]]];
  const ts = [b1 + 82, b1 + 96, b1 + 108, b1 + 120];
  const rects: D[][] = [];
  COLP.forEach((rp) => COLP.forEach((cp) => rects.push([[cp[0], rp[0]], [cp[1], rp[0]], [cp[1], rp[1]], [cp[0], rp[1]]])));
  const rs = rects.map((_, k) => b3 + 8 + 6 * k);
  const end7 = L(6);
  const cen4: [D, D][] = [[[0, 0], [2, 0]], [[2, 0], [2, 2]], [[2, 2], [0, 2]], [[0, 2], [0, 0]]];
  const pOff = P([1, -1]);
  return (
    <>
      <Stage>
        {/* L1: rectangle, drop one corner, triangle */}
        <Rect P={P} pts={R12} start={w(0, 'another')} end={L(1) + 30} ghostAt={w(0, 'the other three')} dur={30} />
        <Glow P={P} d={[0, 1]} start={w(0, 'one corner')} end={w(0, 'make')} color={AMB} r={30} />
        <Cross x={P([0, 1])[0]} y={P([0, 1])[1]} start={w(0, 'corner')} end={w(0, 'make')} />
        <Tri P={P} c={[2, 0]} a={[0, 0]} b={[2, 1]} start={w(0, 'make')} end={b1 + 70} dur={16} />
        {/* L2 */}
        <Rect P={P} pts={R12} start={b1} end={L(2)} ghost={0.45} dur={2} />
        {tr4.map(([c, a, b], i) => <Tri key={i} P={P} c={c} a={a} b={b} start={ts[i]} end={ts[i + 1] ?? L(2)} dur={8} />)}
        {/* L3 */}
        {COLP.map((p, i) => <Band key={`c${i}`} P={P} ax="c" p={p} start={w(2, 'three ways') + 6 + i * 18} end={w(2, 'three ways') + 6 + (i + 1) * 18} />)}
        {COLP.map((p, i) => <Band key={`r${i}`} P={P} ax="r" p={p} start={w(2, 'three ways', 0, 6, 1) + i * 16} end={w(2, 'three ways', 0, 6, 1) + (i + 1) * 16} />)}
        {/* L4 */}
        {rects.map((pts, k) => <Rect key={k} P={P} pts={pts} start={rs[k]} ghostAt={rs[k + 1] ?? INF} ghost={0.13} end={L(4)} dur={6} />)}
        {/* L5 tilted square */}
        <Rect P={P} pts={[[1, 0], [2, 1], [1, 2], [0, 1]]} start={w(4, 'tilted')} end={L(5)} dur={24} />
        {/* L6 */}
        <Tri P={P} c={CENTER} a={[0, 0]} b={[2, 0]} start={w(5, 'center')} end={end7} dur={14} />
        <Rect P={P} pts={[[0, 0], [1, 1], [2, 0], [1, -1]]} start={w(5, 'corner')} end={end7} dashed dur={20} ghost={1} />
        {cen4.map(([a, b], i) => <Tri key={i} P={P} c={CENTER} a={a} b={b} start={w(5, 'four')} end={end7} dur={10} />)}
        <OffPoint x={pOff[0]} y={pOff[1]} start={w(5, 'fourth')} end={end7} />
        <g opacity={1 - ease(f, L(7) - 6, 6)}><GridDots P={P} /></g>
      </Stage>
      {/* L3 labels */}
      <EqSplit x={RX} y={200} end={L(3)} parts={[[W('3 ways'), w(2, 'three ways')], [W('to pick 2 columns'), w(2, 'pick')]]} />
      <EqSplit x={RX} y={300} end={L(3)} parts={[[W('3 ways'), w(2, 'three ways', 0, 0, 1)], [W('to pick 2 rows'), w(2, 'pick', 0, 0, 1)]]} />
      {/* L2 */}
      <EqSplit x={RX} y={200} end={L(2) + 0} parts={[[W('1 rectangle →'), w(1, 'rectangle')], [W('4 triangles'), w(1, 'four')]]} />
      {/* L4 */}
      <Counter x={800} y={360} starts={rs} end={L(4)} color={AMB} />
      <EqSplit x={RX} y={200} end={end7} parts={[[T`3 \times 3 =`, w(3, 'three')], [T`9`, w(3, 'nine')]]} />
      <EqSplit x={RX} y={300} end={end7} lastColor={OK} parts={[[T`9 \times 4 =`, w(3, 'nine', 0, 0, 1)], [T`36`, w(3, 'thirty-six')]]} />
      {/* L5 */}
      <EqSplit x={RX} y={400} end={end7} parts={[[T`1`, w(4, 'one')], [T`\times\,4 =`, w(4, 'four')], [T`4`, w(4, 'four', 0, 0, 1)]]} />
      {/* L6 */}
      <Label x={pOff[0] + 40} y={pOff[1] - 34} center={false} start={w(5, 'off the grid')} end={end7} color={RED} weight={900}>off the grid</Label>
      <EqSplit x={RX} y={500} end={end7} parts={[[W('center ones:'), w(5, 'add')], [T`+\,4`, w(5, 'four')]]} />
      {/* L7 */}
      <EqSplit x={RX} y={250} end={L(7)} parts={[[T`36`, w(6, 'thirty-six')], [T`+\,4`, w(6, 'plus')], [T`+\,4`, w(6, 'plus', 0, 0, 1)]]} />
      <EqSplit x={RX} y={350} end={L(7)} lastColor={OK} parts={[[T`= 44`, w(6, 'forty-four')]]} />
      {/* L8 */}
      <Label x={960} y={230} start={w(7, 'when')} size={64} weight={900} color={VIO}>When to use it</Label>
      <Chip x={960} y={350} center soft color={GRN} start={w(7, 'rectangles')} size={56}>rectangles easier to spot than triangles</Chip>
    </>
  );
};
const OffPoint: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={x} cy={y} r={18} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="8 7" opacity={ease(f, start, 8)} />;
};

// ---------- traps ----------
const CARD_W = 900, CARD_H = 330;
const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; active: [number, number]; letterAt: number; valueAt: number }> = ({ x, y, letter, value, start, active, letterAt, valueAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= active[0] && f < active[1];
  const o = ease(f, start, 8) * (on ? 1 : 0.45);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CARD_W, height: CARD_H, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `scale(${0.96 + 0.04 * ease(f, start, 10)})` }}>
      <div style={{ position: 'absolute', left: 30, top: 8, fontSize: 64, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
        <span style={{ opacity: ease(f, letterAt, 6) }}>{letter}</span> <span style={{ opacity: ease(f, valueAt, 6) }}>{value}</span>
      </div>
    </div>
  );
};
const MINI = (x: number, y: number) => mkP(x + 160, y + 176, 62);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const XA = 50, XB = 970, YA = 115, YB = 470;
  const PA = MINI(XA, YA), PB = MINI(XB, YA), PDD = MINI(XA, YB), PE = MINI(XB, YB);
  const rx = (x: number) => x + 300;
  return (
    <>
      <TrapCard x={XA} y={YA} letter="A" value="36" start={0} active={[0, L(1)]} letterAt={w(0, 'a')} valueAt={w(0, 'thirty-six')} />
      <TrapCard x={XB} y={YA} letter="B" value="40" start={L(1)} active={[L(1), L(3)]} letterAt={w(1, 'b')} valueAt={w(1, 'forty')} />
      <TrapCard x={XA} y={YB} letter="D" value="48" start={L(3)} active={[L(3), L(4)]} letterAt={w(3, 'd')} valueAt={w(3, 'forty-eight')} />
      <TrapCard x={XB} y={YB} letter="E" value="52" start={L(4)} active={[L(4), INF]} letterAt={w(4, 'e')} valueAt={w(4, 'fifty-two')} />
      <Stage>
        {/* A: upright ghosts */}
        <Vis from={0}>
          {UP4.map(([a, b], i) => <Tri key={i} P={PA} c={CENTER} a={a} b={b} start={w(0, 'upright') + i * 5} dur={8} op={0.7} k={14} />)}
          <GridDots P={PA} r={7} />
        </Vis>
        {/* B */}
        <Vis from={L(1)}>
        {SIDEM.map(([c, a, b], i) => <Tri key={i} P={PB} c={c} a={a} b={b} start={w(1, 'side') + i * 4} end={w(1, 'forgets')} dur={8} op={0.7} k={14} />)}
        {cen(PB, w(1, 'center'), L(2), RED)}
        <Tri P={PB} c={CENTER} a={[0, 0]} b={[2, 0]} start={L(2) + 4} dur={10} k={14} />
        <Rect P={PB} pts={[[0, 0], [1, 1], [2, 0], [1, -1]]} start={L(2) + 14} dashed dur={14} ghost={1} />
        <OffPoint x={PB([1, -1])[0]} y={PB([1, -1])[1]} start={L(2) + 14} end={INF} />
        <GridDots P={PB} r={7} />
        </Vis>
        {/* D: doubled outline */}
        <Vis from={L(3)}>
        <Tri P={PDD} c={[1, 0]} a={[0, 1]} b={[2, 1]} start={w(3, 'side middle')} dur={10} k={14} />
        <g transform="translate(7, 7)"><Tri P={PDD} c={[1, 0]} a={[0, 1]} b={[2, 1]} start={w(3, 'twice')} dur={10} color={RED} k={14} /></g>
        <GridDots P={PDD} r={7} />
        </Vis>
        {/* E: all eight slanted, in red */}
        <Vis from={L(4)}>
        {cen(PE, w(4, 'slanted'), INF, RED)}
        {SIDEM.map(([c, a, b], i) => <Tri key={i} P={PE} c={c} a={a} b={b} start={w(4, 'slanted')} dur={8} op={0.7} color={RED} k={14} />)}
        <GridDots P={PE} r={7} />
        </Vis>
      </Stage>
      {/* A */}
      <EqSplit x={rx(XA)} y={YA + 95} parts={[[T`9 \times 4 =`, w(0, 'only')], [T`36`, w(0, 'only', 0, 8)]]} />
      <Label x={rx(XA)} y={YA + 205} center={false} start={w(0, "imogen's")} color={RED} weight={900}>slanted ones missed</Label>
      {/* B */}
      <EqSplit x={rx(XB)} y={YA + 95} parts={[[T`36 + 4 =`, w(1, 'adds')], [T`40`, w(1, 'four')]]} />
      <Label x={rx(XB)} y={YA + 205} center={false} start={w(1, 'center')} end={L(2)} color={RED} weight={900}>forgotten!</Label>
      <Label x={rx(XB)} y={YA + 205} center={false} start={w(2, 'complete')} color={RED} weight={900}>rectangles only</Label>
      {/* D */}
      <EqSplit x={rx(XA)} y={YB + 95} parts={[[T`36`, w(3, 'thirty-six')], [T`+\,4`, w(3, 'plus')], [T`+\,8`, w(3, 'plus', 0, 0, 1)], [T`= 48`, w(3, 'eight', 0, 10)]]} />
      <Label x={rx(XA)} y={YB + 205} center={false} start={w(3, 'twice')} color={RED} weight={900}>×2 by mistake</Label>
      {/* E */}
      <EqSplit x={XB + 300} y={YB + 85} parts={[[T`8`, w(4, 'eight')], [T`\times\,2 =`, w(4, 'twice')], [T`16`, w(4, 'sixteen')]]} />
      <EqSplit x={XB + 300} y={YB + 190} parts={[[T`36`, w(4, 'thirty-six')], [T`+\,16 =`, w(4, 'sixteen')], [T`52`, w(4, 'sixteen', 0, 3)]]} />
    </>
  );
};
const cen4 = (): [D, D, D][] => [[CENTER, [0, 0], [2, 0]], [CENTER, [2, 0], [2, 2]], [CENTER, [2, 2], [0, 2]], [CENTER, [0, 2], [0, 0]]];
const cen = (P: PF, start: number, end: number, color: string) => (
  <>
    {cen4().map(([c, a, b], i) => <Tri key={i} P={P} c={c} a={a} b={b} start={start} end={end} dur={8} color={color} k={14} />)}
  </>
);
const Vis: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => (useCurrentFrame() >= from ? <>{children}</> : null);

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const take = wf(scene, 0, 'center');
  const k = ease(f, at(scene, 1) - 4, 24);
  const P = mkP(960 + (560 - 960) * k, 480 + (470 - 480) * k, 250 + (220 - 250) * k);
  const c = P([1, 1]);
  return (
    <>
      <Stage>
        {f >= take && f < take + 44 && <circle cx={c[0]} cy={c[1]} r={26} fill="none" stroke="#9aa3b5" strokeWidth={5} strokeDasharray="7 7" opacity={(1 - ease(f, take + 20, 20)) * ease(f, take + 4, 8)} />}
        <GridDots P={P} r={16 - 2 * k} shrink={{ '1,1': take }} />
      </Stage>
      <Chip x={1320} y={430} start={wf(scene, 0, 'eight')} end={at(scene, 1)} color={GRN} size={56}>8 dots</Chip>
      <div style={{ position: 'absolute', left: 1010, top: 200, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, at(scene, 1), 10), opacity: ease(f, at(scene, 1), 10) }}>
        How many right triangles have all three corners among these 8 dots?
      </div>
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const P = PD;
  const end = lineEnd(scene, 5);
  const ring = { skip: [CENTER] as D[] };
  const cen = P(CENTER);
  const corn4 = CORNERS.map((c) => c);
  const sideStart = [w(3, 'four', 0, 0, 1), w(3, 'four', 0, 10, 1), w(3, 'four', 0, 20, 1), w(3, 'four', 0, 30, 1)];
  return (
    <>
      <Stage>
        <circle cx={cen[0]} cy={cen[1]} r={26} fill="none" stroke="#9aa3b5" strokeWidth={4} strokeDasharray="7 7" opacity={0.6} />
        {/* L1 */}
        <Glow P={P} d={[0, 0]} start={w(0, 'corner dot')} end={L(1)} color={AMB} />
        {[[1, 0], [2, 0]].map((d) => <Glow key={key(d as D)} P={P} d={d as D} start={w(0, 'two row')} end={L(1)} color={GRN} r={28} />)}
        {[[0, 1], [0, 2]].map((d) => <Glow key={key(d as D)} P={P} d={d as D} start={w(0, 'two column')} end={L(1)} color={GRN} r={28} />)}
        {/* L3 */}
        <Glow P={P} d={[1, 0]} start={w(2, 'middle dot')} end={L(3)} color={AMB} />
        {[[0, 0], [2, 0]].map((d) => <Glow key={key(d as D)} P={P} d={d as D} start={w(2, 'lost')} end={L(3)} color={GRN} r={28} />)}
        <Glow P={P} d={[1, 2]} start={w(2, 'lost')} end={L(3)} color={GRN} r={28} />
        <Seg P={P} a={[1, 0]} b={[1, 1]} start={w(2, 'center')} end={L(3)} color="#9aa3b5" dash width={8} dur={12} />
        <Cross x={cen[0]} y={cen[1]} start={w(2, 'center', 0, 8)} end={L(3)} color="#9aa3b5" />
        {/* L4 */}
        {cen4().map(([c, a, b], i) => <Tri key={i} P={P} c={c} a={a} b={b} start={w(3, 'four') + i * 2} end={w(3, 'gone', 0, 24)} dur={10} color={RED} op={0.8} />)}
        {SIDEM.map(([c, a, b], i) => <Tri key={i} P={P} c={c} a={a} b={b} start={sideStart[i]} end={L(4)} dur={10} />)}
        <GridDots P={P} {...ring} />
      </Stage>
      {/* L1 */}
      <Chip x={RX} y={200} soft color={GRN} start={w(0, 'two row')} end={L(1)}>2 row partners</Chip>
      <Chip x={RX} y={295} soft color={GRN} start={w(0, 'two column')} end={L(1)}>2 column partners</Chip>
      {/* L2 */}
      {corn4.map((c, i) => <Num key={i} P={P} d={c} value="4" start={w(1, 'four', 0, 0, 1) + i * 3} />)}
      <EqSplit x={RX} y={200} parts={[[T`4`, w(1, 'four')], [T`\times\,4 =`, w(1, 'four', 0, 0, 1)], [T`16`, w(1, 'sixteen')]]} />
      {/* L3 */}
      <EqSplit x={RX} y={300} parts={[[T`2 \times 1 =`, w(2, 'two times one')], [T`2`, w(2, 'two', 0, 0, 1)]]} />
      <EqSplit x={RX} y={400} parts={[[T`4 \times 2 =`, w(2, 'eight')], [T`8`, w(2, 'eight', 0, 8)]]} />
      {/* L4 */}
      <Label x={560} y={745} start={w(3, 'four')} end={w(3, 'but')} color={RED} weight={900}>4 gone</Label>
      <Label x={560} y={745} start={w(3, 'but')} color={VIO} weight={900} end={L(4)}>4 stay</Label>
      {/* L5-L6 */}
      <EqSplit x={RX} y={520} parts={[[T`16`, w(4, 'sixteen')], [T`+\,8`, w(4, 'eight')], [T`+\,4`, w(4, 'four')]]} />
      <Badge x={1650} y={640} value="28" start={L(5)} />
      <Confetti x={1650} y={640} start={end} seed={28} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const LegIcon: React.FC<{ x: number; y: number; color: string; slant?: boolean; start: number }> = ({ x, y, color, slant = false, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '50% 50%' }} width={200} height={200} viewBox="-100 -100 200 200">
      <g transform={slant ? 'rotate(45)' : ''}>
        <polyline points="-70,70 -70,-70" fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
        <polyline points="-70,70 70,70" fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
        <polyline points="-70,34 -34,34 -34,70" fill="none" stroke={INK} strokeWidth={6} />
      </g>
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 260, top: 170, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 48px', fontSize: 62, fontWeight: 800, lineHeight: 1.25, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Sort right triangles by their legs: <span style={{ color: GRN }}>upright first</span>, then <span style={{ color: VIO }}>slanted</span>.
        </div>
      </Win>
      <LegIcon x={560} y={440} color={GRN} start={wf(scene, 0, 'upright')} />
      <Label x={660} y={650} start={wf(scene, 0, 'upright')} end={L2} color={GRN} weight={900} size={60}>upright</Label>
      <LegIcon x={1160} y={440} color={VIO} slant start={wf(scene, 0, 'slanted')} />
      <Label x={1260} y={650} start={wf(scene, 0, 'slanted')} end={L2} color={VIO} weight={900} size={60}>slanted</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Hunt for slanted corners. Have a great week!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-upright': Upright,
  'sol1-slanted': Slanted,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 9-dot grid with faint upright triangles and a big "?". No answer, no slanted triangle.
export const Thumb: React.FC = () => {
  const P = mkP(330, 300, 190);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Only', <span key="u"><span style={{ color: RED }}>36</span>?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} viewBox="0 0 660 600" style={{ position: 'absolute', inset: 0 }}>
          {[[[0, 0], [1, 0], [0, 1]], [[2, 2], [1, 2], [2, 1]], [[2, 0], [0, 0], [2, 1]]].map(([c, a, b], i) => {
            const pc = P(c as D), pa = P(a as D), pb = P(b as D);
            return (
              <g key={i} opacity={0.5}>
                <polygon points={`${pc} ${pa} ${pb}`} fill={GRN} fillOpacity={0.3} stroke={GRN} strokeWidth={10} strokeLinejoin="round" />
              </g>
            );
          })}
          {ALL.map((d) => { const [x, y] = P(d); return <circle key={key(d)} cx={x} cy={y} r={22} fill={INK} />; })}
        </svg>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontSize: 440, fontWeight: 900, lineHeight: 1, color: VIO, opacity: 0.92, WebkitTextStroke: '14px #f6f7fb', paintOrder: 'stroke fill' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
