import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-clocks-drift-until-match';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BLU = '#2f80ed'; // clock A (fast): rim + chip
const ORG = '#f59e0b'; // clock B (slow): rim + chip
const GRN = C.primary; // minute hand, the gap
const VIO = C.violet; // hour hand
const OK = C.green;
const RED = C.red;
const MUTED = C.muted;
const BLU_SOFT = 'rgba(47, 128, 237, 0.18)';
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

/** Clockwise arc from angle a0 up to a1 (degrees clockwise from 12). A full turn draws a circle. */
const Arc: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; color: string; w?: number; o?: number }> = ({ cx, cy, r, a0, a1, color, w = 16, o = 1 }) => {
  const span = a1 - a0;
  if (span < 0.05 || o <= 0) return null;
  if (span >= 359.5) return <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
  const p0 = tipAt(cx, cy, r, a0);
  const p1 = tipAt(cx, cy, r, a1);
  return <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Curved arrow on a circle: clockwise (cw) or counter-clockwise, centred on angle a. */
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

/** Unit chip: grey `h` (hours) or `min`. */
const Unit: React.FC<{ u?: 'h' | 'min'; size?: number }> = ({ u = 'h', size = 44 }) => (
  <span style={{ display: 'inline-block', background: MUTED, color: '#fff', borderRadius: 14, padding: '0 16px', fontSize: size, fontWeight: 900, lineHeight: 1.25 }}>{u}</span>
);

/** "?" until frame `at`, then the answer in green with an hours chip. */
const Ans: React.FC<{ at: number; v: string }> = ({ at: a, v }) => {
  const f = useCurrentFrame();
  return f < a ? (
    <Tex tex="?" size={64} />
  ) : (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>
      <Tex tex={v} size={70} color={OK} />
      <Unit />
    </span>
  );
};

// ---------- the clock: rim = clock colour, minute hand green, hour hand violet ----------
const Dial: React.FC<{ cx: number; cy: number; r: number; color?: string; nums?: 'all' | 'four' | 'none'; numSize?: number }> = ({ cx, cy, r, color = C.ink, nums = 'four', numSize }) => {
  const k = r / 260;
  const ns = numSize ?? Math.max(48, r * 0.2);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={color} strokeWidth={Math.max(8, 12 * k)} />
      {Array.from({ length: 12 }, (_, i) => {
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
  const hand = (a: number, L: number, w: number, col: string) => {
    const p = tipAt(cx, cy, L, a);
    const q = tipAt(cx, cy, -0.12 * L, a);
    return <line x1={q[0]} y1={q[1]} x2={p[0]} y2={p[1]} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <g opacity={o}>
      {glow > 0 && <circle cx={cx} cy={cy} r={r + 16} fill="none" stroke={OK} strokeWidth={16} opacity={glow} />}
      <Dial cx={cx} cy={cy} r={r} color={color} nums={nums ?? (r >= 220 ? 'all' : 'four')} />
      {hand(min * 0.5, 0.5 * r, Math.max(10, 18 * k), VIO)}
      {hand(min * 6, 0.78 * r, Math.max(7, 11 * k), GRN)}
      <circle cx={cx} cy={cy} r={Math.max(8, 14 * k)} fill={C.ink} />
    </g>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const LEFT = { vx: 250, vy: 300, ox: 250, oy: 620, r: 120 };

// ---------- choice row ----------
const CHOICES = ['144', '240', '288', '360', '720'];
type Mark = { i: number; from: number; to?: number; color: string; fill?: boolean };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; marks?: Mark[]; o?: number }> = ({ x, y, start, pulse, size = 56, marks = [], o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * cv((f - pulse(i)) / 26, 0, 1)) : 0;
        let ring = on > 0.05 ? `0 0 0 ${5 * on}px ${BLU}` : '0 4px 14px rgba(30,40,80,0.07)';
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
    <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number, number, number] }> = ({ x, y, w, size = 40, start = 0, m = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Clock A <ColMark on={m[0]} bg={BLU_SOFT}>gains 2 minutes every hour</ColMark>. Clock B <ColMark on={m[1]} bg={ORG_SOFT}>loses 3 minutes every hour</ColMark>. Both are 12-hour clocks and both are set to the correct time at the same moment.{' '}
      <ColMark on={m[2]} bg={C.primarySoft}>They show the same time whenever their readings differ by a multiple of 12 hours.</ColMark> After <ColMark on={m[3]} bg={C.primarySoft}>how many hours</ColMark> do they first show the same time again?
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
      <circle cx={pV[0]} cy={pV[1]} r={meet > 0.5 ? dm * 1.35 : dm} fill={BLU} stroke="#fff" strokeWidth={5} />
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
        <Face cx={620} cy={450} r={230} min={0} color={BLU} />
        <Face cx={1300} cy={450} r={230} min={0} color={ORG} />
        <ArcArrow cx={620} cy={450} r={262} a={0} span={100} cw color={BLU} o={a1} w={13} />
        <ArcArrow cx={1300} cy={450} r={262} a={0} span={100} cw={false} color={ORG} o={a2} w={13} />
        <Lbl p={[620, 786]} text="fast" color={BLU} size={60} o={a1} />
        <Lbl p={[1300, 786]} text="slow" color={ORG} size={60} o={a2} />
      </Stage>
      <Chip x={960} y={96} start={6} color={C.ink} size={44} pad={24} cx>
        set right
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 26);
  const fadeOld = fadeTo(f, 0, 0, 10);
  const lab = ease(f, 14, 12);
  const tags = ease(f, s(2, 0.05), 14);
  return (
    <>
      <Stage>
        <rect x={0} y={170} width={1920} height={560} fill="#ece8e1" opacity={fadeOld} />
        <rect x={0} y={724} width={1920} height={10} fill="#d9d3c8" opacity={fadeOld} />
        <Face cx={lerp(620, LEFT.vx, p)} cy={lerp(450, LEFT.vy, p)} r={lerp(230, LEFT.r, p)} min={0} color={BLU} />
        <Face cx={lerp(1300, LEFT.ox, p)} cy={lerp(450, LEFT.oy, p)} r={lerp(230, LEFT.r, p)} min={0} color={ORG} />
        <Lbl p={[620, 786]} text="fast" color={BLU} size={60} o={fadeOld} />
        <Lbl p={[1300, 786]} text="slow" color={ORG} size={60} o={fadeOld} />
        <Lbl p={[LEFT.vx + LEFT.r + 20, LEFT.vy + 50]} text="+2 min/h" color={BLU} size={48} anchor="start" o={tags} />
        <Lbl p={[LEFT.ox + LEFT.r + 20, LEFT.oy + 50]} text="−3 min/h" color={ORG} size={48} anchor="start" o={tags} />
        <Lbl p={[LEFT.vx, LEFT.vy - LEFT.r - 34]} text="clock A" color={BLU} size={44} o={lab} />
        <Lbl p={[LEFT.ox, LEFT.oy - LEFT.r - 34]} text="clock B" color={ORG} size={44} o={lab} />
      </Stage>
      <QCard x={660} y={95} w={1220} start={4} m={[s(2, 0.08), s(2, 0.55), s(3, 0.1), s(4, 0.12)]} />
      <ChoiceRow x={660} y={560} start={(i) => 10 + i * 3} pulse={(i) => [s(5, 0.4), s(5, 0.6), s(5, 0.85), s(6, 0.15), s(6, 0.6)][i]} />
      <div style={{ position: 'absolute', left: 660, top: 690, ...fadeUp(f, s(1, 0.05)) }}>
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
        <Face cx={LEFT.vx} cy={LEFT.vy} r={LEFT.r} min={62 * h} color={BLU} />
        <Face cx={LEFT.ox} cy={LEFT.oy} r={LEFT.r} min={57 * h} color={ORG} />
        <Lbl p={[LEFT.vx + LEFT.r + 20, LEFT.vy + 50]} text="+2 min/h" color={BLU} size={48} anchor="start" />
        <Lbl p={[LEFT.ox + LEFT.r + 20, LEFT.oy + 50]} text="−3 min/h" color={ORG} size={48} anchor="start" />
        <Lbl p={[LEFT.vx + LEFT.r + 20, LEFT.vy - 35]} text={fmt(62 * n)} color={BLU} size={56} anchor="start" />
        <Lbl p={[LEFT.ox + LEFT.r + 20, LEFT.oy - 35]} text={fmt(57 * n)} color={ORG} size={56} anchor="start" />
      </Stage>
      <div style={{ position: 'absolute', left: 395, top: 452, width: 220, textAlign: 'left', fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, s(0, 0.3), 8) }}>hour {Math.max(1, n)}</div>
      <QCard x={660} y={95} w={1220} start={-30} />
      <ChoiceRow x={660} y={560} start={() => -30} />
      <div style={{ position: 'absolute', left: 660, top: 690, width: 1220, background: C.card, border: `6px solid ${GRN}`, borderRadius: 26, padding: '12px 36px', fontSize: 50, fontWeight: 900, textAlign: 'center', opacity: goal, transform: `translateY(${(1 - goal) * 24}px)` }}>
        First time both faces show the same time
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1200} size={36} start={-30} />
    <ChoiceRow x={100} y={560} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

// ---- Solution 1: track the gap ----
const COLX = [185, 400, 640, 920];
const COLC = [C.ink, BLU, ORG, GRN];
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rows = [
    { y: 305, cells: ['1', '+2 min', '−3 min', '2 + 3 = 5 min'], t: [s(1, 0.05), s(1, 0.3), s(1, 0.7), s(2, 0.5)] },
    { y: 383, cells: ['2', '+4 min', '−6 min', '10 min'], t: [s(3, 0.3), s(3, 0.3), s(3, 0.3), s(3, 0.45)] },
    { y: 461, cells: ['3', '+6 min', '−9 min', '15 min'], t: [s(3, 0.65), s(3, 0.65), s(3, 0.65), s(3, 0.8)] },
  ];
  const evA = [s(1, 0.3), s(3, 0.3), s(3, 0.65)];
  const evB = [s(1, 0.7), s(3, 0.3), s(3, 0.65)];
  const aV = 8 * evA.reduce((a, t) => a + ease(f, t, 8), 0);
  const aO = -12 * evB.reduce((a, t) => a + ease(f, t, 8), 0);
  const arc = ease(f, s(2, 0.5), 10);
  return (
    <>
      <Chip x={620} y={122} start={s(0, 0.1)} color={GRN} size={44} pad={24} cx>
        track the gap
      </Chip>
      <div style={{ position: 'absolute', left: 90, top: 205, width: 1050, height: 360, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(0, 0.2), 12) }} />
      {['hours', 'clock A', 'clock B', 'gap'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: COLX[i] - 130, top: 220, width: 260, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color: COLC[i], ...fadeUp(f, s(0, 0.25) + i * 3) }}>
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
      <div style={{ position: 'absolute', left: 740, top: 212, width: 380, height: 348, border: `6px solid ${GRN}`, borderRadius: 22, opacity: ease(f, s(2, 0.5), 10) }} />
      <Chip x={615} y={640} start={s(3, 0.0)} color={GRN} solid size={58} cx>
        +5 min every hour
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
  // dial: discrete steps to one full turn (A +144, B -216, same spot)
  const nSteps = 6;
  let st = 0;
  for (let k = 0; k < nSteps; k++) st += ease(f, s(1, 0.3) + k * 12, 6);
  const aV = (144 / nSteps) * st;
  const aO = (-216 / nSteps) * st;
  const meet = ease(f, s(1, 0.3) + nSteps * 12, 8);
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
      <TextRow x={480} y={765} start={s(1, 0.7)} size={48} color={MUTED} w={700} align="center">
        gap {'<'} 12 h → different times
      </TextRow>
      <Parts x={900} y={190} items={[{ start: s(2, 0.3), node: <Tex tex="12 \times 60 = 720 \text{ min}" size={60} /> }]} />
      <Parts
        x={900}
        y={310}
        items={[
          { start: s(3, 0.4), node: <Tex tex="720 \div 5 =" size={64} /> },
          { start: s(3, 0.6), node: <Ans at={s(4, 0.0)} v="144" /> },
        ]}
      />
      <ChoiceRow x={900} y={650} start={() => -30} size={46} marks={[{ i: 0, from: s(4, 0.92), color: OK, fill: true }]} />
      <Chime at={s(4, 0.92)} />
    </>
  );
};

// ---- Solution 2: one hour of gap at a time ----
const BW = 120;
const BX = (i: number) => 120 + i * (BW + 16);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const pill = ease(f, s(3, 0.1), 14);
  const fillAt = (i: number) => (i === 0 ? s(1, 0.55) : s(2, 0.08) + (i - 1) * 6);
  return (
    <>
      <Chip x={960} y={122} start={s(0, 0.1)} color={GRN} size={44} pad={24} cx>
        one hour of gap at a time
      </Chip>
      {Array.from({ length: 12 }, (_, i) => {
        const fl = ease(f, fillAt(i), 8);
        const shown = ease(f, s(0, 0.25) + i * 2, 10);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: BX(i), top: 300, width: BW, height: 110, borderRadius: 16, border: `5px solid ${GRN}`, background: `rgba(12,194,129,${0.85 * fl})`, opacity: shown }} />
            <div style={{ position: 'absolute', left: BX(i), top: 425, width: BW, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUTED, whiteSpace: 'nowrap', opacity: fl }}>12 h</div>
          </div>
        );
      })}
      <TextRow x={BX(0) + BW / 2} y={222} start={s(0, 0.4)} size={48} color={GRN} w={400} align="center">
        1 h of gap
      </TextRow>
      <Parts x={140} y={570} items={[{ start: s(1, 0.25), node: <Tex tex="60 \div 5 = 12" size={58} /> }]} />
      <Parts x={140} y={665} items={[{ start: s(2, 0.5), node: <Tex tex="12 \times 12 = 144" size={62} color={GRN} /> }, { start: s(2, 0.5), node: <Unit /> }]} />
      <div style={{ position: 'absolute', left: 780, top: 620, width: 1040, textAlign: 'center', background: C.card, border: `6px solid ${GRN}`, borderRadius: 999, padding: '4px 30px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', opacity: pill, transform: `translateY(${(1 - pill) * 20}px)` }}>
        Pick it when the big division looks messy
      </div>
    </>
  );
};

// ---- Check ----
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const jA = ease(f, s(2, 0.55), 14);
  const jB = ease(f, s(4, 0.5), 14);
  const eq = ease(f, s(4, 0.75), 10);
  const FX = [520, 1400];
  const FY = 470;
  return (
    <>
      <Chip x={960} y={120} start={4} color={C.ink} size={44} cx>
        true time: noon
      </Chip>
      <Parts x={960 - 300} y={195} items={[{ start: s(0, 0.5), node: <Tex tex="144 \div 24 = 6 \text{ days}" size={50} /> }]} />
      <Stage>
        <Face cx={FX[0]} cy={FY} r={150} min={288 * jA} color={BLU} glow={eq} />
        <Face cx={FX[1]} cy={FY} r={150} min={-432 * jB} color={ORG} glow={eq} />
        <Lbl p={[960, FY]} text="=" color={GRN} size={150} o={eq} />
      </Stage>
      <Parts x={FX[0] - 230} y={640} items={[{ start: s(1, 0.4), node: <Tex tex="2 \times 144 = 288 \text{ min}" size={48} color={BLU} /> }]} />
      <Parts x={FX[0] - 230} y={700} items={[{ start: s(2, 0.3), node: <Tex tex="288 \text{ min} = 4 \text{ h } 48 \text{ min}" size={46} color={BLU} /> }]} />
      <Parts x={FX[1] - 230} y={640} items={[{ start: s(3, 0.4), node: <Tex tex="3 \times 144 = 432 \text{ min}" size={48} color={ORG} /> }]} />
      <Parts x={FX[1] - 230} y={700} items={[{ start: s(4, 0.1), node: <Tex tex="432 \text{ min} = 7 \text{ h } 12 \text{ min}" size={46} color={ORG} /> }]} />
      <Parts x={960 - 400} y={765} items={[{ start: s(4, 0.45), node: <Tex tex="12{:}00 - 7 \text{ h } 12 \text{ min} = 4{:}48" size={50} /> }]} />
      <Chip x={FX[0]} y={205} start={s(2, 0.6)} color={BLU} size={50} cx>
        A 4:48
      </Chip>
      <Chip x={FX[1]} y={205} start={s(4, 0.6)} color={ORG} size={50} cx>
        B 4:48
      </Chip>
    </>
  );
};

// ---- Traps ----
const TrapCard: React.FC<{ from: number; to?: number; letter?: string; val?: string; title: string; good?: boolean; children?: React.ReactNode }> = ({ from, to, letter, val, title, good = false, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  const col = good ? OK : RED;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, from, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 100, top: 175, width: 1060, height: 640, background: C.card, border: `6px solid ${col}`, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 140, top: 195, display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900 }}>
        {letter && <span style={{ background: RED, color: '#fff', borderRadius: 16, padding: '0 22px' }}>{letter}</span>}
        {val && <span style={{ color: RED }}>{val} ✗</span>}
        <span style={{ color: good ? OK : C.ink, fontSize: 50 }}>{title}</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tl = (h: number) => 200 + (h / 288) * 800;
  const tlO = ease(f, s(4, 0.1), 10);
  return (
    <>
      <TrapCard from={2} to={s(1, 0)} letter="B" val="240" title="clock B alone">
        <Parts x={140} y={320} items={[{ start: s(0, 0.45), node: <Tex tex="720 \div 3 = 240" size={62} /> }, { start: s(0, 0.45), node: <Unit /> }]} />
        <TextRow x={140} y={450} start={s(0, 0.6)} size={48} color={ORG}>
          only clock B drifts: −3 min/h
        </TextRow>
      </TrapCard>
      <TrapCard from={s(1, 0)} to={s(2, 0)} letter="D" val="360" title="clock A alone">
        <Parts x={140} y={320} items={[{ start: s(1, 0.45), node: <Tex tex="720 \div 2 = 360" size={62} /> }, { start: s(1, 0.45), node: <Unit /> }]} />
        <TextRow x={140} y={450} start={s(1, 0.6)} size={48} color={BLU}>
          only clock A drifts: +2 min/h
        </TextRow>
      </TrapCard>
      <TrapCard from={s(2, 0)} to={s(3, 0)} title="both drift: the rates add" good>
        <Parts x={140} y={320} items={[{ start: s(2, 0.3), node: <Tex tex="2 + 3 = 5 \text{ min/h}" size={64} color={GRN} /> }]} />
        <TextRow x={140} y={450} start={s(2, 0.55)} size={48} color={C.ink}>
          opposite directions → the gap grows faster
        </TextRow>
      </TrapCard>
      <TrapCard from={s(3, 0)} to={s(5, 0)} letter="C" val="288" title="average drift">
        <Parts x={140} y={320} end={s(4, 0.05)} items={[{ start: s(3, 0.2), node: <Tex tex="(2 + 3) \div 2 = 2.5 \text{ min/h}" size={54} /> }]} />
        <Parts x={140} y={430} end={s(4, 0.05)} items={[{ start: s(3, 0.55), node: <Tex tex="720 \div 2.5 = 288" size={58} /> }, { start: s(3, 0.55), node: <Unit /> }]} />
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: tlO }}>
          <line x1={tl(0)} y1={470} x2={tl(288)} y2={470} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[0, 144, 288].map((h) => (
            <g key={h}>
              <line x1={tl(h)} y1={440} x2={tl(h)} y2={500} stroke={h === 0 ? C.ink : GRN} strokeWidth={10} strokeLinecap="round" />
              <text x={tl(h)} y={565} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink}>
                {h}
              </text>
              {h > 0 && (
                <text x={tl(h)} y={405} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={42} fill={GRN}>
                  match
                </text>
              )}
            </g>
          ))}
          <text x={tl(288)} y={345} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={RED} opacity={ease(f, s(4, 0.3), 10)}>
            second
          </text>
          <text x={tl(144)} y={345} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={OK} opacity={ease(f, s(4, 0.7), 10)}>
            first!
          </text>
        </svg>
      </TrapCard>
      <TrapCard from={s(5, 0)} letter="E" val="720" title="the gap in minutes">
        <Parts x={140} y={340} items={[{ start: s(5, 0.3), node: <Tex tex="720" size={70} /> }, { start: s(5, 0.3), node: <Unit u="min" /> }]} />
        <TextRow x={140} y={470} start={s(5, 0.55)} size={48} color={C.ink}>
          minutes, not the number of hours
        </TextRow>
      </TrapCard>
    </>
  );
};

// ---- Variant ----
const VCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number]; second?: number }> = ({ x, y, w, size = 50, start = 0, m = [-999, -999], second = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <span style={{ fontWeight: 900, color: GRN }}>Your turn!</span> Two 12-hour clocks are set right at the same moment.
      <span style={{ opacity: ease(f, second, 12) }}>
        {' '}
        One <ColMark on={m[0]} bg={BLU_SOFT}>gains 5 minutes an hour</ColMark>, the other <ColMark on={m[1]} bg={ORG_SOFT}>loses 4</ColMark>. After how many hours do they first match again?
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
        <Face cx={1350} cy={330} r={130} min={0} color={BLU} o={ease(f, s(0, 0.5), 12)} />
        <Face cx={1350} cy={650} r={130} min={0} color={ORG} o={ease(f, s(0, 0.5), 12)} />
        <Lbl p={[1510, 330]} text="+5 min/h" color={BLU} size={48} anchor="start" o={tags} />
        <Lbl p={[1510, 650]} text="−4 min/h" color={ORG} size={48} anchor="start" o={tags} />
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
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Parts x={120} y={190} items={[{ start: s(0, 0.45), node: <Tex tex="5 + 4 = 9 \text{ min/h}" size={60} color={GRN} /> }]} />
      <Parts x={120} y={300} items={[{ start: s(1, 0.1), node: <Tex tex="\text{gap needed: } 720 \text{ min}" size={54} /> }]} />
      <Parts
        x={120}
        y={410}
        items={[
          { start: s(1, 0.5), node: <Tex tex="720 \div 9 =" size={64} /> },
          { start: s(1, 0.7), node: <Ans at={s(2, 0.0)} v="80" /> },
        ]}
      />
      <Chime at={s(2, 0.9)} />
      <Parts x={120} y={560} items={[{ start: s(3, 0.2), node: <Tex tex="5 \times 80 = 400 \text{ min}" size={54} color={BLU} /> }]} />
      <Parts x={120} y={645} items={[{ start: s(3, 0.4), node: <Tex tex="4 \times 80 = 320 \text{ min}" size={54} color={ORG} /> }]} />
      <Parts x={120} y={730} items={[{ start: s(3, 0.7), node: <Tex tex="400 + 320 = 720 \text{ min}" size={56} color={GRN} /> }]} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { head: string; tex: string; color: string; i: number }[] = [
    { head: 'Opposite drifts → ADD the rates', tex: '2 + 3 = 5 \\text{ min/h}', color: GRN, i: 0 },
    { head: '12-hour face → match when the gap = 12 hours', tex: '12 \\times 60 = 720 \\text{ min}', color: OK, i: 1 },
  ];
  return (
    <>
      {cards.map((c) => (
        <div key={c.i} style={{ position: 'absolute', left: 140, top: 190 + c.i * 280, width: 1640, background: C.card, borderRadius: 28, padding: '26px 50px', borderLeft: `14px solid ${c.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, c.i, 0.15)) }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: c.color, lineHeight: 1.25 }}>{c.head}</div>
          <Tex tex={c.tex} size={56} />
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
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

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): both clocks at 12:00 with their drift rates. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fast', 'meets', <span key="m" style={{ color: RED }}>slow</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Face cx={160} cy={360} r={140} min={0} color={BLU} nums="four" />
      <Face cx={520} cy={360} r={140} min={0} color={ORG} nums="four" />
      <ArcArrow cx={160} cy={360} r={165} a={0} span={100} cw color={BLU} w={12} />
      <ArcArrow cx={520} cy={360} r={165} a={0} span={100} cw={false} color={ORG} w={12} />
      <Lbl p={[160, 560]} text="+2 min/h" color={BLU} size={48} />
      <Lbl p={[520, 560]} text="−3 min/h" color={ORG} size={48} />
    </svg>
  </ThumbFrame>
);
