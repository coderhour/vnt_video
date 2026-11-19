import { Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-two-clocks-drift';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // fast clock (fast)
const ORG = '#f59e0b'; // slow clock (slow)
const GRN = C.primary; // the gap
const OK = C.green; // the answer
const RED = C.red; // traps
const MUTED = C.muted;
const VIO_SOFT = 'rgba(123, 97, 255, 0.18)';
const ORG_SOFT = 'rgba(245, 158, 11, 0.24)';

const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rad = (a: number) => (a * Math.PI) / 180;
const tipAt = (cx: number, cy: number, L: number, a: number): Pt => [cx + L * Math.sin(rad(a)), cy - L * Math.cos(rad(a))];

/** Reading on a 12-hour face for `min` minutes after 12:00. */
const fmt = (min: number) => {
  const m = ((Math.round(min) % 720) + 720) % 720;
  const h = Math.floor(m / 60);
  return `${h === 0 ? 12 : h}:${String(m % 60).padStart(2, '0')}`;
};

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 7, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={OK} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** Clockwise arc from angle a0 up to a1 (a0 < a1, degrees clockwise from 12). A full turn draws a circle. */
const Arc: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; color: string; w?: number; o?: number }> = ({ cx, cy, r, a0, a1, color, w = 16, o = 1 }) => {
  const span = a1 - a0;
  if (span < 0.05 || o <= 0) return null;
  if (span >= 359.5) return <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
  const p0 = tipAt(cx, cy, r, a0);
  const p1 = tipAt(cx, cy, r, a1);
  return <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Curved arrow on a circle: clockwise (cw) from a0 to a1, or counter-clockwise when cw is false. */
const ArcArrow: React.FC<{ cx: number; cy: number; r: number; a: number; span?: number; cw: boolean; color: string; o?: number; w?: number }> = ({ cx, cy, r, a, span = 90, cw, color, o = 1, w = 12 }) => {
  if (o <= 0) return null;
  const a0 = cw ? a - span / 2 : a + span / 2;
  const a1 = cw ? a + span / 2 : a - span / 2;
  const p0 = tipAt(cx, cy, r, a0);
  const p1 = tipAt(cx, cy, r, a1);
  const sgn = cw ? 1 : -1;
  const h: Pt = [sgn * Math.cos(rad(a1)), sgn * Math.sin(rad(a1))];
  const n: Pt = [-h[1], h[0]];
  const head = 26;
  const tip: Pt = [p1[0] + h[0] * head, p1[1] + h[1] * head];
  const b1: Pt = [p1[0] + n[0] * head * 0.8, p1[1] + n[1] * head * 0.8];
  const b2: Pt = [p1[0] - n[0] * head * 0.8, p1[1] - n[1] * head * 0.8];
  return (
    <g opacity={o}>
      <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${cw ? 1 : 0} ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${tip[0]},${tip[1]} ${b1[0]},${b1[1]} ${b2[0]},${b2[1]}`} fill={color} />
    </g>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number; o?: number }> = ({ x, y, parts, size = 56, end, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * o }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number; o?: number }> = ({ x, y, tex, start, size = 56, color, end, o }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} o={o} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

/** Pill chip. `cx` centres it on that x instead of anchoring the left edge at x. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 500, top: y, width: 1000, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

const Dot: React.FC<{ c: string; d?: number }> = ({ c, d = 28 }) => <span style={{ display: 'inline-block', width: d, height: d, borderRadius: '50%', background: c }} />;

/** Fades a block of HTML in at `from` and out at `to`. */
const WinD: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const WinG: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <g opacity={o}>{children}</g>;
};

// ---------- the clock ----------
const Dial: React.FC<{ cx: number; cy: number; r: number; color?: string; nums?: 'all' | 'four' | 'none'; numSize?: number; o?: number; ticks?: boolean }> = ({ cx, cy, r, color = C.ink, nums = 'four', numSize, o = 1, ticks = true }) => {
  const k = r / 260;
  const ns = numSize ?? Math.max(48, r * 0.2);
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={color} strokeWidth={Math.max(8, 12 * k)} />
      {ticks &&
        Array.from({ length: 12 }, (_, i) => {
          const a = tipAt(cx, cy, r * 0.95, i * 30);
          const b = tipAt(cx, cy, r * (i % 3 === 0 ? 0.86 : 0.9), i * 30);
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.ink} strokeWidth={Math.max(3, (i % 3 === 0 ? 7 : 4) * k)} strokeLinecap="round" opacity={0.75} />;
        })}
      {nums !== 'none' &&
        Array.from({ length: 12 }, (_, i) => {
          const n = i === 0 ? 12 : i;
          if (nums === 'four' && n % 3 !== 0) return null;
          return <Lbl key={i} p={tipAt(cx, cy, r * (nums === 'all' ? 0.72 : 0.7), i * 30)} text={String(n)} size={ns} weight={800} color={C.ink} />;
        })}
    </g>
  );
};

/** A 12-hour face showing `min` minutes after 12:00 (any number, taken mod 720). */
const Face: React.FC<{ cx: number; cy: number; r: number; min: number; color: string; o?: number; nums?: 'all' | 'four' | 'none'; glow?: number }> = ({ cx, cy, r, min, color, o = 1, nums, glow = 0 }) => {
  const k = r / 260;
  const aH = min * 0.5;
  const aM = min * 6;
  const hand = (a: number, L: number, w: number) => {
    const p = tipAt(cx, cy, L, a);
    const q = tipAt(cx, cy, -0.12 * L, a);
    return <line x1={q[0]} y1={q[1]} x2={p[0]} y2={p[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <g opacity={o}>
      {glow > 0 && <circle cx={cx} cy={cy} r={r + 16} fill="none" stroke={OK} strokeWidth={16} opacity={glow} />}
      <Dial cx={cx} cy={cy} r={r} color={color} nums={nums ?? (r >= 220 ? 'all' : 'four')} />
      {hand(aH, 0.5 * r, Math.max(10, 18 * k))}
      {hand(aM, 0.78 * r, Math.max(7, 11 * k))}
      <circle cx={cx} cy={cy} r={Math.max(8, 14 * k)} fill={C.ink} />
    </g>
  );
};


// ---------- more helpers ----------
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Unit chip: grey `h` (hours) or dark `days`, so the unit switch is visible. */
const Unit: React.FC<{ u: 'h' | 'days'; size?: number }> = ({ u, size = 44 }) => (
  <span style={{ display: 'inline-block', background: u === 'h' ? MUTED : C.ink, color: '#fff', borderRadius: 14, padding: '0 16px', fontSize: size, fontWeight: 900, lineHeight: 1.25 }}>{u}</span>
);

/** A row of mixed pieces (Tex, chips, text), each fading in at its own frame. */
const Parts: React.FC<{ x: number; y: number; items: { start: number; node: React.ReactNode }[]; end?: number; gap?: number }> = ({ x, y, items, end, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {items.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

const LEFT = { vx: 250, vy: 310, ox: 250, oy: 640, r: 120 };

// ---------- choice row ----------
const CHOICES = ['10', '15', '20', '30', '240'];
type Mark = { i: number; from: number; to?: number; color: string; fill?: boolean };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; marks?: Mark[]; o?: number }> = ({ x, y, start, pulse, size = 56, marks = [], o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * cv((f - pulse(i)) / 26, 0, 1)) : 0;
        let ring = on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)';
        let bg: string = C.card;
        let fg: string = C.ink;
        for (const m of marks) {
          if (m.i !== i) continue;
          const p = ease(f, m.from, 8) * (m.to !== undefined ? fadeTo(f, m.to, 0, 8) : 1);
          if (p > 0.05) {
            ring = `0 0 0 ${7 * p}px ${m.color}`;
            if (m.fill) {
              bg = m.color;
              fg = '#fff';
            }
          }
        }
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: bg === C.card ? MUTED : '#fff', fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card ----------
const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number, number, number] }> = ({ x, y, w, size = 48, start = 0, m = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Two clocks with ordinary 12-hour faces are set to the correct time at noon. One clock <ColMark on={m[0]} bg={VIO_SOFT}>gains 2 minutes every hour</ColMark>. The other <ColMark on={m[1]} bg={ORG_SOFT}>loses 1 minute every hour</ColMark>. After <ColMark on={m[2]} bg={C.primarySoft}>how many days</ColMark> will the two clocks <ColMark on={m[3]} bg={C.primarySoft}>next show the same time</ColMark>?
    </div>
  );
};

// ---------- the gap dial: one full turn = 12 hours; angles are schematic ----------
const GapDial: React.FC<{ cx: number; cy: number; r: number; aV: number; aO: number; o?: number; nums?: 'four' | 'none'; meet?: number }> = ({ cx, cy, r, aV, aO, o = 1, nums = 'four', meet = 0 }) => {
  const pV = tipAt(cx, cy, r, aV);
  const pO = tipAt(cx, cy, r, aO);
  const dm = Math.max(10, r * 0.075);
  return (
    <g opacity={o}>
      <Dial cx={cx} cy={cy} r={r} nums={nums} numSize={52} />
      <Arc cx={cx} cy={cy} r={r} a0={aO} a1={aV} color={GRN} w={Math.max(12, r * 0.09)} o={0.9} />
      {meet > 0 && <circle cx={pV[0]} cy={pV[1]} r={dm * 2.4} fill="none" stroke={OK} strokeWidth={8} opacity={meet} />}
      <circle cx={pO[0]} cy={pO[1]} r={dm} fill={ORG} stroke="#fff" strokeWidth={5} />
      <circle cx={pV[0]} cy={pV[1]} r={meet > 0.5 ? dm * 1.35 : dm} fill={VIO} stroke="#fff" strokeWidth={5} />
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const a1 = ease(f, s(0, 0.5), 12);
  const a2 = ease(f, s(0, 0.8), 12);
  return (
    <>
      <Stage>
        <rect x={0} y={170} width={1920} height={560} fill="#ece8e1" />
        <rect x={0} y={724} width={1920} height={10} fill="#d9d3c8" />
        <Face cx={620} cy={450} r={230} min={0} color={VIO} />
        <Face cx={1300} cy={450} r={230} min={0} color={ORG} />
        <ArcArrow cx={620} cy={450} r={262} a={0} span={100} cw color={VIO} o={a1} w={13} />
        <ArcArrow cx={1300} cy={450} r={262} a={0} span={100} cw={false} color={ORG} o={a2} w={13} />
        <Lbl p={[620, 786]} text="fast" color={VIO} size={60} o={a1} />
        <Lbl p={[1300, 786]} text="slow" color={ORG} size={60} o={a2} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 26);
  const fadeOld = fadeTo(f, 0, 0, 10);
  const lab = ease(f, 14, 12);
  const tags = ease(f, s(1, 0.1), 14);
  return (
    <>
      <Stage>
        <rect x={0} y={170} width={1920} height={560} fill="#ece8e1" opacity={fadeOld} />
        <rect x={0} y={724} width={1920} height={10} fill="#d9d3c8" opacity={fadeOld} />
        <Face cx={lerp(620, LEFT.vx, p)} cy={lerp(450, LEFT.vy, p)} r={lerp(230, LEFT.r, p)} min={0} color={VIO} />
        <Face cx={lerp(1300, LEFT.ox, p)} cy={lerp(450, LEFT.oy, p)} r={lerp(230, LEFT.r, p)} min={0} color={ORG} />
        <Lbl p={[620, 786]} text="fast" color={VIO} size={60} o={fadeOld} />
        <Lbl p={[1300, 786]} text="slow" color={ORG} size={60} o={fadeOld} />
        <Lbl p={[LEFT.vx + LEFT.r + 20, LEFT.vy + 50]} text="+2 min/h" color={VIO} size={48} anchor="start" o={tags} />
        <Lbl p={[LEFT.ox + LEFT.r + 20, LEFT.oy + 50]} text="−1 min/h" color={ORG} size={48} anchor="start" o={tags} />
        <Lbl p={[LEFT.vx, LEFT.vy - LEFT.r - 34]} text="fast" color={VIO} size={44} o={lab} />
        <Lbl p={[LEFT.ox, LEFT.oy - LEFT.r - 34]} text="slow" color={ORG} size={44} o={lab} />
      </Stage>
      <QCard x={640} y={130} w={1200} start={4} m={[s(1, 0.08), s(1, 0.55), s(2, 0.12), s(2, 0.5)]} />
      <ChoiceRow x={640} y={640} start={(i) => 10 + i * 3} pulse={(i) => [s(3, 0.5), s(3, 0.62), s(3, 0.76), s(3, 0.88), s(4, 0.0)][i] - 0} />
      <div style={{ position: 'absolute', left: 640, top: 745, ...fadeUp(f, s(4, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 40, fontWeight: 700, color: MUTED, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const steps = [s(0, 0.3), s(0, 0.55), s(0, 0.8)];
  const h = steps.reduce((a, st) => a + ease(f, st, 8), 0);
  const n = steps.filter((st) => f >= st + 4).length;
  const goal = ease(f, s(1, 0.1), 12);
  return (
    <>
      <Stage>
        <Face cx={LEFT.vx} cy={LEFT.vy} r={LEFT.r} min={62 * h} color={VIO} />
        <Face cx={LEFT.ox} cy={LEFT.oy} r={LEFT.r} min={59 * h} color={ORG} />
        <Lbl p={[LEFT.vx + LEFT.r + 20, LEFT.vy + 50]} text="+2 min/h" color={VIO} size={48} anchor="start" />
        <Lbl p={[LEFT.ox + LEFT.r + 20, LEFT.oy + 50]} text="−1 min/h" color={ORG} size={48} anchor="start" />
        <Lbl p={[LEFT.vx + LEFT.r + 20, LEFT.vy - 35]} text={fmt(62 * n)} color={VIO} size={56} anchor="start" />
        <Lbl p={[LEFT.ox + LEFT.r + 20, LEFT.oy - 35]} text={fmt(59 * n)} color={ORG} size={56} anchor="start" />
      </Stage>
      <div style={{ position: 'absolute', left: 395, top: 452, width: 220, textAlign: "left", fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, s(0, 0.3), 8) }}>hour {Math.max(1, n)}</div>
      <QCard x={640} y={130} w={1200} start={-30} />
      <ChoiceRow x={640} y={640} start={() => -30} />
      <div style={{ position: 'absolute', left: 640, top: 735, width: 1200, background: C.card, border: `6px solid ${GRN}`, borderRadius: 26, padding: '12px 36px', fontSize: 50, fontWeight: 900, textAlign: 'center', opacity: goal, transform: `translateY(${(1 - goal) * 24}px)` }}>
        First time both faces show the same time
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1020} size={42} start={-30} />
    <ChoiceRow x={100} y={640} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

// ---- Solution 1: track the gap ----
const COLX = [185, 400, 640, 920];
const COLC = [C.ink, VIO, ORG, GRN];
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rows = [
    { y: 305, cells: ['1', '+2 min', '−1 min', '2 + 1 = 3 min'], t: [s(1, 0.05), s(1, 0.35), s(1, 0.8), s(2, 0.5)] },
    { y: 383, cells: ['2', '+4 min', '−2 min', '6 min'], t: [s(3, 0.3), s(3, 0.3), s(3, 0.3), s(3, 0.45)] },
    { y: 461, cells: ['3', '+6 min', '−3 min', '9 min'], t: [s(3, 0.65), s(3, 0.65), s(3, 0.65), s(3, 0.8)] },
  ];
  const hr = ease(f, s(1, 0.35), 8) + ease(f, s(3, 0.3), 8) + ease(f, s(3, 0.65), 8);
  const aV = 8 * hr;
  const aO = ease(f, s(1, 0.8), 8) * -4 + (ease(f, s(3, 0.3), 8) + ease(f, s(3, 0.65), 8)) * -4;
  const arc = ease(f, s(2, 0.5), 10);
  const hl = ease(f, s(2, 0.5), 10);
  return (
    <>
      <Chip x={620} y={122} start={s(0, 0.1)} color={GRN} size={44} pad={24} cx>
        track the gap
      </Chip>
      <div style={{ position: 'absolute', left: 90, top: 205, width: 1050, height: 360, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(0, 0.2), 12) }} />
      {['hours', 'fast', 'slow', 'gap'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: COLX[i] - 130, top: 220, width: 260, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: COLC[i], ...fadeUp(f, s(0, 0.25) + i * 3) }}>
          {h}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 120, top: 292, width: 990, height: 4, background: C.line, opacity: ease(f, s(0, 0.3), 10) }} />
      {rows.map((r, ri) =>
        r.cells.map((c, i) => (
          <div key={`${ri}-${i}`} style={{ position: 'absolute', left: COLX[i] - 170, top: r.y, width: 340, textAlign: 'center', fontSize: 50, fontWeight: i === 3 ? 900 : 800, color: COLC[i], whiteSpace: 'nowrap', opacity: ease(f, r.t[i], 10), transform: `translateY(${(1 - ease(f, r.t[i], 10)) * 14}px)` }}>
            {c}
          </div>
        )),
      )}
      <div style={{ position: 'absolute', left: 740, top: 212, width: 380, height: 348, border: `6px solid ${GRN}`, borderRadius: 22, opacity: hl }} />
      <Chip x={615} y={640} start={s(3, 0.0)} color={GRN} solid size={58} cx>
        +3 min every hour
      </Chip>
      <Stage>
        <GapDial cx={1520} cy={400} r={190} aV={aV} aO={aO} />
        <Lbl p={[1520, 660]} text="not to scale" color={MUTED} size={40} o={arc} />
      </Stage>
    </>
  );
};

const Sun: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={20} fill={ORG} />
    {Array.from({ length: 8 }, (_, i) => {
      const a = tipAt(x, y, 30, i * 45);
      const b = tipAt(x, y, 42, i * 45);
      return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={ORG} strokeWidth={7} strokeLinecap="round" />;
    })}
  </g>
);
const Moon: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <g opacity={o}>
    <path d={`M ${x + 8} ${y - 36} A 36 36 0 1 0 ${x + 30} ${y + 14} A 28 28 0 1 1 ${x + 8} ${y - 36} Z`} fill={C.blue} />
  </g>
);

const Sol1Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const faceO = ease(f, 0, 10) * fadeTo(f, s(1, 0.05), 0, 10);
  const dialO = ease(f, s(1, 0.05), 12);
  // dial: discrete steps to one full turn (violet +240, orange -120, same spot)
  const nSteps = 6;
  let st = 0;
  for (let k = 0; k < nSteps; k++) st += ease(f, s(1, 0.3) + k * 12, 6);
  const aV = (240 / nSteps) * st;
  const aO = (-120 / nSteps) * st;
  const meet = ease(f, s(1, 0.3) + nSteps * 12, 8);
  const lab = ease(f, s(1, 0.3) + nSteps * 12, 10);
  const less = ease(f, s(1, 0.7), 12);
  return (
    <>
      <Stage>
        <g opacity={faceO}>
          <Face cx={480} cy={450} r={200} min={300} color={C.ink} nums="all" />
        </g>
        <Sun x={900} y={330} o={ease(f, s(0, 0.45), 10) * fadeTo(f, s(1, 0.05), 0, 10)} />
        <Moon x={880} y={560} o={ease(f, s(0, 0.7), 10) * fadeTo(f, s(1, 0.05), 0, 10)} />
                <GapDial cx={480} cy={450} r={200} aV={aV} aO={aO} o={dialO} meet={meet} />
      </Stage>
      <TextRow x={960} y={300} start={s(0, 0.45)} size={52} end={s(1, 0.05)}>
        5 o'clock in the morning
      </TextRow>
      <TextRow x={960} y={530} start={s(0, 0.7)} size={52} end={s(1, 0.05)}>
        5 o'clock in the evening
      </TextRow>
      <TextRow x={480} y={690} start={s(1, 0.3) + nSteps * 12} size={52} color={GRN} w={700} align="center" weight={900}>
        gap = 12 hours → match
      </TextRow>
      <TextRow x={480} y={765} start={s(1, 0.7)} size={44} color={MUTED} w={700} align="center">
        gap {'<'} 12 h → different times
      </TextRow>
      <Parts x={900} y={180} items={[{ start: s(2, 0.3), node: <Tex tex="12 \times 60 = 720 \text{ min}" size={60} /> }]} />
      <Parts
        x={900}
        y={290}
        items={[
          { start: s(3, 0.12), node: <Tex tex="720 \text{ min} \div 3 \text{ min/h} =" size={54} /> },
          { start: s(3, 0.4), node: <Tex tex="240" size={60} /> },
          { start: s(3, 0.4), node: <Unit u="h" /> },
        ]}
      />
      <div style={{ position: 'absolute', left: 900, top: 385, ...fadeUp(f, s(3, 0.65)), border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '2px 28px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', background: C.card }}>
        hours, not days!
      </div>
      <Parts
        x={900}
        y={500}
        items={[
          { start: s(4, 0.12), node: <Tex tex="240" size={60} /> },
          { start: s(4, 0.12), node: <Unit u="h" /> },
          { start: s(4, 0.25), node: <Tex tex="{}\div 24 =" size={60} /> },
          { start: s(4, 0.7), node: <Tex tex="10" size={66} color={OK} /> },
          { start: s(4, 0.7), node: <Unit u="days" /> },
        ]}
      />
      <ChoiceRow x={900} y={650} start={() => -30} size={50} marks={[{ i: 0, from: s(4, 0.92), color: OK, fill: true }]} />
      <Chime at={s(4, 0.92)} />
      <div style={{ opacity: 0 * less * lab * dialO }} />
    </>
  );
};

// ---- Solution 2: think in days ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const note = ease(f, s(5, 0.1), 14);
  return (
    <>
      <Chip x={620} y={122} start={s(0, 0.1)} color={GRN} size={44} pad={24} cx>
        work in days
      </Chip>
      <div style={{ position: 'absolute', left: 100, top: 205, width: 1100, height: 610, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(0, 0.2), 12) }} />
      <TextRow x={140} y={220} start={s(0, 0.3)} size={58} color={GRN} weight={900}>
        per day
      </TextRow>
      <Parts x={140} y={320} items={[{ start: s(1, 0.3), node: <Tex tex="2 \times 24 = 48 \text{ min}" size={58} color={VIO} /> }]} />
      <TextRow x={760} y={330} start={s(1, 0.6)} size={44} color={VIO}>
        fast, per day
      </TextRow>
      <Parts x={140} y={425} items={[{ start: s(2, 0.3), node: <Tex tex="1 \times 24 = 24 \text{ min}" size={58} color={ORG} /> }]} />
      <TextRow x={760} y={435} start={s(2, 0.6)} size={44} color={ORG}>
        slow, per day
      </TextRow>
      <Parts x={140} y={530} items={[{ start: s(3, 0.4), node: <Tex tex="48 + 24 = 72 \text{ min/day}" size={58} color={GRN} /> }]} />
      <Parts x={140} y={640} items={[{ start: s(4, 0.1), node: <Tex tex="\text{gap needed: } 720 \text{ min}" size={54} /> }]} />
      <Parts
        x={140}
        y={725}
        items={[
          { start: s(4, 0.5), node: <Tex tex="720 \div 72 =" size={58} /> },
          { start: s(4, 0.75), node: <Tex tex="10" size={64} color={OK} /> },
          { start: s(4, 0.75), node: <Unit u="days" /> },
        ]}
      />
      <div style={{ position: 'absolute', left: 1250, top: 300, width: 580, background: C.card, border: `6px solid ${GRN}`, borderRadius: 26, padding: '20px 32px', fontSize: 48, fontWeight: 800, lineHeight: 1.35, opacity: note, transform: `translateY(${(1 - note) * 24}px)` }}>
        Pick this when the question asks in days: nothing to convert at the end.
      </div>
    </>
  );
};

// ---- Check ----
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const jV = ease(f, s(2, 0.55), 14);
  const jO = ease(f, s(3, 0.55), 14);
  const eq = ease(f, s(3, 0.8), 10) * fadeTo(f, s(4, 0.05), 0, 8);
  const rowsO = fadeTo(f, s(4, 0.05), 0, 10);
  const dv = ease(f, s(4, 0.3), 10);
  const dov = ease(f, s(4, 0.6), 10);
  const close = ease(f, s(4, 0.8), 10);
  const FX = [520, 1400];
  const FY = 500;
  return (
    <>
      <Chip x={960} y={125} start={4} color={C.ink} size={46} cx>
        day 10 · noon
      </Chip>
      <Parts x={960 - 330} y={205} items={[{ start: s(0, 0.5), node: <Tex tex="10 \text{ days} = 10 \times 24 = 240 \text{ h}" size={50} /> }]} />
      <Stage>
        <Face cx={FX[0]} cy={FY} r={165} min={480 * jV} color={VIO} />
        <Face cx={FX[1]} cy={FY} r={165} min={-240 * jO} color={ORG} />
        <Lbl p={[960, FY]} text="=" color={GRN} size={150} o={eq} />
        <GapDial cx={960} cy={FY - 10} r={105} aV={240 * dv} aO={-120 * dov} nums="none" o={dv > 0 ? 1 : 0} meet={close} />
        <Lbl p={[960, FY + 150]} text="8 h + 4 h = 12 h" color={GRN} size={48} o={close} />
      </Stage>
      <div style={{ opacity: rowsO }}>
        <Parts x={FX[0] - 250} y={690} items={[{ start: s(1, 0.4), node: <Tex tex="2 \times 240 = 480 \text{ min}" size={50} color={VIO} /> }]} />
        <Parts x={FX[0] - 200} y={755} items={[{ start: s(2, 0.4), node: <Tex tex="480 \text{ min} = 8 \text{ h}" size={50} color={VIO} /> }]} />
        <Parts x={FX[1] - 230} y={690} items={[{ start: s(3, 0.15), node: <Tex tex="240 \text{ min} = 4 \text{ h}" size={50} color={ORG} /> }]} />
        <Parts x={FX[1] - 170} y={755} items={[{ start: s(3, 0.4), node: <Tex tex="12 - 4 = 8" size={50} color={ORG} /> }]} />
      </div>
      <Chip x={FX[0]} y={262} start={s(2, 0.6)} color={VIO} size={56} cx end={s(4, 0.05)}>
        8:00
      </Chip>
      <Chip x={FX[1]} y={262} start={s(3, 0.6)} color={ORG} size={56} cx end={s(4, 0.05)}>
        8:00
      </Chip>
    </>
  );
};

// ---- Traps ----
const TrapCard: React.FC<{ from: number; to?: number; letter: string; val: string; title: string; children?: React.ReactNode }> = ({ from, to, letter, val, title, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, from, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 100, top: 175, width: 1060, height: 640, background: C.card, border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 140, top: 195, display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900 }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 16, padding: '0 22px' }}>{letter}</span>
        <span style={{ color: RED }}>{val} ✗</span>
        <span style={{ color: C.ink, fontSize: 50 }}>{title}</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const strike = ease(f, s(3, 0.5), 14);
  const tl = (d: number) => 1200 + (d / 30) * 560;
  return (
    <>
      {/* B 15 */}
      <TrapCard from={2} to={s(2, 0)} letter="B" val="15" title="fast clock alone">
        <Parts x={140} y={320} items={[{ start: s(0, 0.45), node: <Tex tex="720 \div 2 = 360" size={58} /> }, { start: s(0, 0.45), node: <Unit u="h" /> }]} />
        <Parts x={140} y={440} items={[{ start: s(1, 0.1), node: <Tex tex="360 \div 24 = 15" size={58} /> }, { start: s(1, 0.1), node: <Unit u="days" /> }]} />
        <TextRow x={140} y={570} start={s(1, 0.5)} size={46} color={C.ink}>
          the slow clock lost 360 min:
        </TextRow>
        <Parts x={140} y={640} items={[{ start: s(1, 0.55), node: <Tex tex="360 \text{ min} = 6 \text{ h}" size={52} color={ORG} /> }]} />
      </TrapCard>
      <BFaces from={s(1, 0.3)} to={s(2, 0)} />
      {/* D 30 */}
      <TrapCard from={s(2, 0)} to={s(4, 0)} letter="D" val="30" title="slow clock alone">
        <Parts x={140} y={320} items={[{ start: s(2, 0.45), node: <Tex tex="720 \div 1 = 720" size={58} /> }, { start: s(2, 0.45), node: <Unit u="h" /> }]} />
        <Parts x={140} y={440} items={[{ start: s(3, 0.1), node: <Tex tex="720 \div 24 = 30" size={58} /> }, { start: s(3, 0.1), node: <Unit u="days" /> }]} />
        <div style={{ position: 'absolute', left: 140, top: 580, opacity: ease(f, s(3, 0.42), 10) }}>
          <Tex tex="2 - 1 = 1" size={58} />
        </div>
        <div style={{ position: 'absolute', left: 130, top: 612, width: 330 * strike, height: 8, background: RED, borderRadius: 4 }} />
        <svg style={{ position: 'absolute', left: 520, top: 570 }} width={80} height={80} viewBox="-40 -40 80 80">
          <XS x={0} y={0} o={strike} s={24} />
        </svg>
        <TextRow x={140} y={690} start={s(3, 0.7)} size={46} color={GRN}>
          opposite drifts → ADD: 2 + 1
        </TextRow>
      </TrapCard>
      {/* C 20 */}
      <TrapCard from={s(4, 0)} to={s(6, 0)} letter="C" val="20" title="24-hour gap">
        <Parts x={140} y={320} items={[{ start: s(4, 0.5), node: <Tex tex="24 \times 60 = 1440 \text{ min}" size={56} /> }]} />
        <Parts x={140} y={440} items={[{ start: s(5, 0.1), node: <Tex tex="1440 \div 3 = 480" size={58} /> }, { start: s(5, 0.1), node: <Unit u="h" /> }]} />
        <Parts x={140} y={560} items={[{ start: s(5, 0.3), node: <Tex tex="480 \div 24 = 20" size={58} /> }, { start: s(5, 0.3), node: <Unit u="days" /> }]} />
      </TrapCard>
      <WinG2 from={s(5, 0.45)} to={s(6, 0)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <line x1={tl(0)} y1={470} x2={tl(30)} y2={470} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[0, 10, 20, 30].map((d) => (
            <g key={d} opacity={d === 0 ? 1 : ease(f, s(5, 0.5) + (d / 10) * 8, 8)}>
              <line x1={tl(d)} y1={440} x2={tl(d)} y2={500} stroke={d === 0 ? C.ink : GRN} strokeWidth={10} strokeLinecap="round" />
              <text x={tl(d)} y={560} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink}>
                {d}
              </text>
              {d > 0 && (
                <text x={tl(d)} y={405} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={42} fill={GRN}>
                  match
                </text>
              )}
            </g>
          ))}
          <g opacity={ease(f, s(5, 0.8), 10)}>
            <text x={tl(10)} y={345} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={OK}>
              first!
            </text>
          </g>
        </svg>
      </WinG2>
      {/* E 240 */}
      <TrapCard from={s(6, 0)} to={s(7, 0)} letter="E" val="240" title="the hours">
        <Parts
          x={140}
          y={340}
          items={[
            { start: s(6, 0.3), node: <Tex tex="240" size={64} /> },
            { start: s(6, 0.3), node: <Unit u="h" /> },
            { start: s(6, 0.55), node: <Tex tex="\xrightarrow{\;\div 24\;}" size={64} /> },
            { start: s(6, 0.75), node: <Tex tex="10" size={66} color={OK} /> },
            { start: s(6, 0.75), node: <Unit u="days" /> },
          ]}
        />
      </TrapCard>
      {/* habit */}
      <HabitCard from={s(7, 0.1)} />
    </>
  );
};

const WinG2: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const BFaces: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * fadeTo(f, to, 0, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        <Face cx={1330} cy={420} r={130} min={720} color={VIO} />
        <Face cx={1680} cy={420} r={130} min={-360} color={ORG} />
        <Lbl p={[1505, 420]} text="≠" color={RED} size={90} />
      </Stage>
      <div style={{ position: 'absolute', left: 1230, top: 585, fontSize: 52, fontWeight: 900, color: VIO, width: 200, textAlign: 'center' }}>12:00</div>
      <div style={{ position: 'absolute', left: 1580, top: 585, fontSize: 52, fontWeight: 900, color: ORG, width: 200, textAlign: 'center' }}>6:00</div>
      <div style={{ position: 'absolute', left: 1230, top: 215, fontSize: 48, fontWeight: 900, color: C.ink, width: 550, textAlign: 'center' }}>day 15, noon</div>
    </div>
  );
};

const HabitCard: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 14);
  return (
    <div style={{ position: 'absolute', left: 300, top: 220, width: 1320, background: C.card, border: `6px solid ${GRN}`, borderRadius: 30, padding: '30px 50px', fontSize: 56, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <div>
        <span style={{ color: GRN, fontWeight: 900 }}>1.</span> Which way does each clock drift?
      </div>
      <div>
        <span style={{ color: GRN, fontWeight: 900 }}>2.</span> Finish in the units asked.
      </div>
    </div>
  );
};

// ---- Variant ----
const VCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number]; second?: number }> = ({ x, y, w, size = 50, start = 0, m = [-999, -999], second = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <span style={{ fontWeight: 900, color: GRN }}>Your turn!</span> Two 12-hour clocks are set right at noon.
      <span style={{ opacity: ease(f, second, 12) }}>
        {' '}
        One <ColMark on={m[0]} bg={VIO_SOFT}>gains 4 minutes an hour</ColMark>, the other <ColMark on={m[1]} bg={ORG_SOFT}>loses 1</ColMark>. After how many days do they next match?
      </span>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tags = ease(f, s(1, 0.15), 12);
  return (
    <>
      <VCard x={100} y={190} w={980} start={4} second={s(1, 0.0)} m={[s(1, 0.15), s(1, 0.5)]} />
      <Stage>
        <Face cx={1350} cy={330} r={130} min={0} color={VIO} o={ease(f, s(0, 0.5), 12)} />
        <Face cx={1350} cy={650} r={130} min={0} color={ORG} o={ease(f, s(0, 0.5), 12)} />
        <Lbl p={[1510, 330]} text="+4 min/h" color={VIO} size={48} anchor="start" o={tags} />
        <Lbl p={[1510, 650]} text="−1 min/h" color={ORG} size={48} anchor="start" o={tags} />
      </Stage>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={200} w={980} start={-30} second={-30} />
    <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const turn = ease(f, s(5, 0.7), 14);
  const done = f >= s(5, 0.86);
  const eq = done ? ease(f, s(5, 0.86), 10) : 0;
  const FX = [1090, 1600];
  return (
    <>
      <Parts x={120} y={190} items={[{ start: s(0, 0.45), node: <Tex tex="4 + 1 = 5 \text{ min per hour}" size={56} color={GRN} /> }]} />
      <Parts x={120} y={295} items={[{ start: s(1, 0.1), node: <Tex tex="\text{gap needed: } 720 \text{ min}" size={54} /> }]} />
      <Parts x={120} y={390} items={[{ start: s(1, 0.5), node: <Tex tex="720 \div 5 = 144" size={58} /> }, { start: s(1, 0.5), node: <Unit u="h" /> }]} />
      <Parts
        x={120}
        y={495}
        items={[
          { start: s(2, 0.1), node: <Tex tex="144 \div 24 =" size={58} /> },
          { start: s(2, 0.6), node: <Tex tex="6" size={66} color={OK} /> },
          { start: s(2, 0.6), node: <Unit u="days" /> },
        ]}
      />
      <Chime at={s(2, 0.88)} />
      <Stage>
        <Face cx={FX[0]} cy={330} r={130} min={576 * turn} color={VIO} o={ease(f, s(3, 0.0), 12)} glow={done ? eq : 0} />
        <Face cx={FX[1]} cy={330} r={130} min={-144 * turn} color={ORG} o={ease(f, s(3, 0.0), 12)} glow={done ? eq : 0} />
        <Lbl p={[(FX[0] + FX[1]) / 2, 330]} text="=" color={GRN} size={110} o={eq} />
      </Stage>
      <Parts x={FX[0] - 250} y={500} items={[{ start: s(3, 0.5), node: <Tex tex="4 \times 144 = 576 \text{ min}" size={46} color={VIO} /> }]} />
      <Parts x={FX[0] - 250} y={570} items={[{ start: s(4, 0.2), node: <Tex tex="576 \text{ min} = 9 \text{ h } 36 \text{ min}" size={44} color={VIO} /> }]} />
      <Parts x={FX[1] - 255} y={500} items={[{ start: s(4, 0.55), node: <Tex tex="144 \text{ min} = 2 \text{ h } 24 \text{ min}" size={44} color={ORG} /> }]} />
      <Parts x={140} y={650} items={[{ start: s(5, 0.15), node: <Tex tex="12{:}00 + 9 \text{ h } 36 \text{ min} = 9{:}36" size={52} color={VIO} /> }]} />
      <Parts x={140} y={740} items={[{ start: s(5, 0.4), node: <Tex tex="12{:}00 - 2 \text{ h } 24 \text{ min} = 9{:}36" size={52} color={ORG} /> }]} />
      <Chip x={FX[0]} y={650} start={s(5, 0.86)} color={VIO} size={56} cx>
        9:36
      </Chip>
      <Chip x={FX[1]} y={650} start={s(5, 0.86)} color={ORG} size={56} cx>
        9:36
      </Chip>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { head: string; tex: string; color: string; i: number }[] = [
    { head: 'Opposite drifts → ADD the rates', tex: '2 + 1 = 3 \\text{ min/h}', color: GRN, i: 0 },
    { head: '12-hour face → match when the gap = 12 hours', tex: '\\text{hours} \\div 24 = \\text{days}', color: OK, i: 1 },
  ];
  return (
    <>
      {cards.map((c) => (
        <div key={c.i} style={{ position: 'absolute', left: 140, top: 190 + c.i * 280, width: 1640, background: C.card, borderRadius: 28, padding: '26px 50px', borderLeft: `14px solid ${c.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, c.i, 0.15)) }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: c.color, lineHeight: 1.25 }}>{c.head}</div>
          <Tex tex={c.tex} size={56} />
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Happy clock watching!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-match': Sol1Match,
  sol2: Sol2,
  check: Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): both clocks at 12:00 with their drift rates. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['When do', 'they', <span key="m" style={{ color: VIO }}>match?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Face cx={160} cy={360} r={140} min={0} color={VIO} nums="four" />
      <Face cx={520} cy={360} r={140} min={0} color={ORG} nums="four" />
      <ArcArrow cx={160} cy={360} r={165} a={0} span={100} cw color={VIO} w={12} />
      <ArcArrow cx={520} cy={360} r={165} a={0} span={100} cw={false} color={ORG} w={12} />
      <Lbl p={[160, 560]} text="+2 min/h" color={VIO} size={46} />
      <Lbl p={[520, 560]} text="−1 min/h" color={ORG} size={46} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void interpolate;
void WinD;
void WinG;
void TexRow;
void Seg;
void CK;
void Dot;
void useVideoConfig;
void pop;
void Arc;
void fadeUp;
