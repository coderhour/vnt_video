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

export const SLUG = '2026-11-15-gaining-losing-clocks';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // fast clock (gains 2 min/day)
const ORG = '#f59e0b'; // slow clock (loses 3 min/day)
const GRN = C.primary; // the gap
const OK = C.green; // the answer
const RED = C.red; // traps
const TEAL = '#14b8a6'; // variant: second gaining clock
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

// ---------- choice row ----------
const CHOICES = ['144', '240', '288', '360', '720'];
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

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number, number] }> = ({ x, y, w, size = 48, start = 0, m = [-999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Two clocks with ordinary 12-hour faces are both set to the correct time. One <ColMark on={m[0]} bg={VIO_SOFT}>gains 2 minutes</ColMark> each day, and the other <ColMark on={m[1]} bg={ORG_SOFT}>loses 3 minutes</ColMark> each day. After how many days will the two clocks <ColMark on={m[2]} bg={C.primarySoft}>next show exactly the same time</ColMark>?
    </div>
  );
};

// ---------- answer chip ----------
const AnsChip: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 62, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 500, top: y, width: 1000, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 12px 32px rgba(33,196,93,0.35)' }}>{children}</div>
        </div>
      )}
    </>
  );
};

// ---------- gap table ----------
const COLX = [175, 380, 665, 930];
const COLC = [C.ink, VIO, ORG, GRN];
type TRow = { y: number; cells: string[]; t: number[]; hot?: boolean };
const TABLE_ROWS = { r1: 305, r2: 383, dots: 450, r10: 510, r100: 588, r144: 666 };
const GapTable: React.FC<{ hdr: number; rows: TRow[]; o?: number; hl?: number }> = ({ hdr, rows, o = 1, hl = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 90, top: 205, width: 990, height: 560, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, hdr, 12) }} />
      {['day', 'fast clock', 'slow clock', 'gap'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: COLX[i] - 130, top: 220, width: 260, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: COLC[i], ...fadeUp(f, hdr + 4 + i * 3) }}>
          {h}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 120, top: 292, width: 930, height: 4, background: C.line, opacity: ease(f, hdr + 8, 10) }} />
      {rows.map((r, ri) =>
        r.cells.map((c, i) => (
          <div key={`${ri}-${i}`} style={{ position: 'absolute', left: COLX[i] - 130, top: r.y, width: 260, textAlign: 'center', fontSize: 52, fontWeight: i === 3 ? 900 : 800, color: c === '⋮' ? MUTED : COLC[i], whiteSpace: 'nowrap', opacity: ease(f, r.t[i], 10), transform: `translateY(${(1 - ease(f, r.t[i], 10)) * 14}px)` }}>
            {c}
          </div>
        )),
      )}
      <div style={{ position: 'absolute', left: 818, top: 212, width: 240, height: 548, border: `6px solid ${GRN}`, borderRadius: 22, opacity: hl }} />
    </div>
  );
};

// ---------- the shared mini dial (sol1) ----------
const MiniDial: React.FC<{ cx: number; cy: number; r: number; d: number; o?: number; meet?: number }> = ({ cx, cy, r, d, o = 1, meet = 0 }) => {
  const aV = d;
  const aO = -1.5 * d;
  const pV = tipAt(cx, cy, r, aV);
  const pO = tipAt(cx, cy, r, aO);
  return (
    <g opacity={o}>
      <Dial cx={cx} cy={cy} r={r} nums="four" numSize={52} />
      <Arc cx={cx} cy={cy} r={r} a0={aO} a1={aV} color={GRN} w={18} o={0.9} />
      {meet > 0 && <circle cx={pV[0]} cy={pV[1]} r={34} fill="none" stroke={OK} strokeWidth={8} opacity={meet} />}
      <circle cx={pO[0]} cy={pO[1]} r={15} fill={ORG} stroke="#fff" strokeWidth={5} />
      <circle cx={pV[0]} cy={pV[1]} r={meet > 0.5 ? 20 : 15} fill={VIO} stroke="#fff" strokeWidth={5} />
      {meet > 0.5 && <circle cx={pO[0]} cy={pO[1]} r={9} fill={ORG} />}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const pulse = 1 + 0.3 * Math.sin(Math.PI * cv((f - s(0, 0.78)) / 22, 0, 1));
  const o1 = ease(f, s(0, 0.38), 12);
  return (
    <>
      <Stage>
        <Face cx={560} cy={450} r={260} min={288} color={VIO} />
        <Face cx={1360} cy={450} r={260} min={288} color={ORG} />
        <Lbl p={[560, 128]} text="+2 min/day" color={VIO} size={56} />
        <Lbl p={[1360, 128]} text="−3 min/day" color={ORG} size={56} />
        <Lbl p={[960, 450]} text="=" color={GRN} size={190 * pulse} />
        <Lbl p={[560, 765]} text="4 h 48 min fast" color={VIO} size={52} o={o1} />
        <Lbl p={[1360, 765]} text="7 h 12 min slow" color={ORG} size={52} o={o1} />
      </Stage>
      <Chip x={960} y={565} start={s(1, 0.25)} color={GRN} size={56} cx>
        day ?
      </Chip>
    </>
  );
};

const LEFT = { vx: 300, vy: 290, ox: 300, oy: 630, r: 130 };

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 26);
  const fadeOld = fadeTo(f, 0, 0, 10);
  const lab = ease(f, 14, 12);
  return (
    <>
      <Stage>
        <Face cx={lerp(560, LEFT.vx, p)} cy={lerp(450, LEFT.vy, p)} r={lerp(260, LEFT.r, p)} min={lerp(288, 0, p)} color={VIO} />
        <Face cx={lerp(1360, LEFT.ox, p)} cy={lerp(450, LEFT.oy, p)} r={lerp(260, LEFT.r, p)} min={lerp(288, 0, p)} color={ORG} />
        <Lbl p={[560, 128]} text="+2 min/day" color={VIO} size={56} o={fadeOld} />
        <Lbl p={[1360, 128]} text="−3 min/day" color={ORG} size={56} o={fadeOld} />
        <Lbl p={[960, 450]} text="=" color={GRN} size={190} o={fadeOld} />
        <Lbl p={[560, 765]} text="4 h 48 min fast" color={VIO} size={52} o={fadeOld} />
        <Lbl p={[1360, 765]} text="7 h 12 min slow" color={ORG} size={52} o={fadeOld} />
        <Lbl p={[LEFT.vx, LEFT.vy + LEFT.r + 44]} text="+2 min/day" color={VIO} size={48} o={lab} />
        <Lbl p={[LEFT.ox, LEFT.oy + LEFT.r + 44]} text="−3 min/day" color={ORG} size={48} o={lab} />
      </Stage>
      <QCard x={620} y={130} w={1220} start={4} m={[s(1, 0.08), s(1, 0.55), s(2, 0.05)]} />
      <ChoiceRow x={620} y={610} start={(i) => 10 + i * 3} pulse={(i) => [s(3, 0.5), s(3, 0.65), s(3, 0.85), s(4, 0.05), s(4, 0.55)][i]} />
      <div style={{ position: 'absolute', left: 620, top: 720, ...fadeUp(f, s(5, 0.05)) }}>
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
  const day = steps.reduce((a, st) => a + ease(f, st, 8), 0);
  const n = steps.filter((st) => f >= st + 4).length;
  const mv = 2 * day;
  const mo = -3 * day;
  const arr = ease(f, s(0, 0.1), 12);
  const goal = ease(f, s(1, 0.1), 12);
  return (
    <>
      <Stage>
        <Face cx={LEFT.vx} cy={LEFT.vy} r={LEFT.r} min={mv} color={VIO} />
        <Face cx={LEFT.ox} cy={LEFT.oy} r={LEFT.r} min={mo} color={ORG} />
        <ArcArrow cx={LEFT.vx} cy={LEFT.vy} r={LEFT.r + 30} a={0} span={100} cw color={VIO} o={arr} w={11} />
        <ArcArrow cx={LEFT.ox} cy={LEFT.oy} r={LEFT.r + 30} a={0} span={100} cw={false} color={ORG} o={arr} w={11} />
      </Stage>
      <TextRow x={456} y={236} start={s(0, 0.1)} size={48} color={VIO}>
        fast
      </TextRow>
      <TextRow x={456} y={300} start={s(0, 0.3)} size={52} color={VIO}>
        {n > 0 ? fmt(2 * n) : '12:00'}
      </TextRow>
      <TextRow x={456} y={576} start={s(0, 0.1)} size={48} color={ORG}>
        slow
      </TextRow>
      <TextRow x={456} y={640} start={s(0, 0.3)} size={52} color={ORG}>
        {n > 0 ? fmt(-3 * n) : '12:00'}
      </TextRow>
      <div style={{ position: 'absolute', left: 446, top: 438, fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, s(0, 0.3), 8) * fadeTo(f, s(0, 0.97), 0.0, 10) }}>day {Math.max(1, n)}</div>
      <QCard x={620} y={130} w={1220} start={-30} m={[-999, -999, -999]} />
      <ChoiceRow x={620} y={610} start={() => -30} />
      <div style={{ position: 'absolute', left: 620, top: 715, width: 1220, background: C.card, border: `6px solid ${GRN}`, borderRadius: 26, padding: '12px 36px', fontSize: 50, fontWeight: 900, textAlign: 'center', opacity: goal, transform: `translateY(${(1 - goal) * 24}px)` }}>
        First day both faces show the same time
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={100} y={170} w={1020} size={42} start={-30} />
      <ChoiceRow x={100} y={620} start={() => 4} size={50} />
      <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
      <div style={{ position: 'absolute', left: 100, top: 130, opacity: 0 * f }} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const T = TABLE_ROWS;
  const rows: TRow[] = [
    { y: T.r1, cells: ['1', '+2 min', '−3 min', '5 min'], t: [s(1, 0.05), s(1, 0.2), s(1, 0.45), s(2, 0.4)] },
    { y: T.r2, cells: ['2', '+4 min', '−6 min', '10 min'], t: [s(3, 0.05), s(3, 0.25), s(3, 0.45), s(3, 0.75)] },
    { y: T.dots, cells: ['⋮', '⋮', '⋮', '⋮'], t: [s(5, 0.0), s(5, 0.0), s(5, 0.0), s(5, 0.0)] },
    { y: T.r10, cells: ['10', '+20 min', '−30 min', '50 min'], t: [s(5, 0.06), s(5, 0.12), s(5, 0.2), s(5, 0.3)] },
    { y: T.r100, cells: ['100', '+200 min', '−300 min', '500 min'], t: [s(5, 0.5), s(5, 0.58), s(5, 0.68), s(5, 0.78)] },
  ];
  const d = 1 + ease(f, s(3, 0.8), 14) + 8 * ease(f, s(5, 0.3), 24) + 90 * ease(f, s(5, 0.78), 26);
  const gap = f < s(3, 0.8) + 6 ? '5 min' : f < s(5, 0.3) + 10 ? '10 min' : f < s(5, 0.78) + 10 ? '50 min' : '500 min';
  const dialO = ease(f, s(2, 0.3), 12);
  const faceO = ease(f, s(1, 0.1), 12) * fadeTo(f, s(2, 0.55), 0, 12);
  const badge = pop(f, s(4, 0.1), 30);
  const ring = Math.sin(Math.PI * cv((f - s(4, 0.1)) / 40, 0, 1));
  return (
    <>
      <Chip x={100} y={118} start={s(0, 0.1)} color={GRN} size={50}>
        make a table
      </Chip>
      <GapTable hdr={s(0, 0.25)} rows={rows} hl={ease(f, s(2, 0.3), 12)} />
      <Stage>
        <Face cx={1420} cy={440} r={115} min={2} color={VIO} o={faceO} />
        <Face cx={1690} cy={440} r={115} min={-3} color={ORG} o={faceO} />
        <Lbl p={[1420, 590]} text="12:02" color={VIO} size={52} o={faceO} />
        <Lbl p={[1690, 590]} text="11:57" color={ORG} size={52} o={faceO} />
        <MiniDial cx={1550} cy={450} r={180} d={d} o={dialO} />
        <Lbl p={[1550, 690]} text={gap} color={GRN} size={58} o={dialO} />
        <Lbl p={[1550, 750]} text="gap on a 12-hour face" color={MUTED} size={48} o={dialO} />
      </Stage>
      <Eq x={1270} y={140} size={58} parts={[{ tex: '2', start: s(2, 0.15), color: VIO }, { tex: '+', start: s(2, 0.25) }, { tex: '3', start: s(2, 0.3), color: ORG }, { tex: '=', start: s(2, 0.4) }, { tex: '5 \\text{ min}', start: s(2, 0.45), color: GRN }]} />
      {badge > 0 && (
        <div style={{ position: 'absolute', left: 120, top: 505, opacity: fadeTo(f, s(5, 0.02), 0, 8), transform: `scale(${badge})`, transformOrigin: 'left center' }}>
          <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 0 0 ${14 * ring}px rgba(12,194,129,0.28), 0 12px 30px rgba(12,194,129,0.3)` }}>+5 min every day</div>
        </div>
      )}
    </>
  );
};

const Sol1Cycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const T = TABLE_ROWS;
  const rows: TRow[] = [
    { y: T.r1, cells: ['1', '+2 min', '−3 min', '5 min'], t: [-99, -99, -99, -99] },
    { y: T.r2, cells: ['2', '+4 min', '−6 min', '10 min'], t: [-99, -99, -99, -99] },
    { y: T.dots, cells: ['⋮', '⋮', '⋮', '⋮'], t: [-99, -99, -99, -99] },
    { y: T.r10, cells: ['10', '+20 min', '−30 min', '50 min'], t: [-99, -99, -99, -99] },
    { y: T.r100, cells: ['100', '+200 min', '−300 min', '500 min'], t: [-99, -99, -99, -99] },
    { y: T.r144, cells: ['144', '+288 min', '−432 min', '720 min'], t: [s(6, 0.62), s(6, 0.64), s(6, 0.66), s(6, 0.68)] },
  ];
  // table + dial visible in line 1 and again from line 6
  const view = fadeTo(f, s(1, 0), 0, 12) + ease(f, s(5, 0.05), 12);
  const show = Math.min(1, view);
  const faces = ease(f, s(1, 0.1), 12) * fadeTo(f, s(5, 0), 0, 10);
  const grow = ease(f, s(6, 0.5), 30);
  const d = 100 + 44 * grow;
  const met = grow >= 1;
  const gap = met ? '720 min' : '500 min';
  const no = ease(f, s(5, 0.5), 10) * fadeTo(f, s(6, 0.45), 0, 10);
  const meetRing = ease(f, s(6, 0.88), 10);
  const aSA = s(6, 0.88);
  return (
    <>
      <ChoiceRow x={100} y={118} start={() => -30} size={48} marks={[{ i: 0, from: aSA, color: OK, fill: true }]} />
      <GapTable hdr={-99} rows={rows} o={show} hl={show} />
      <Stage>
        <g opacity={show}>
          <MiniDial cx={1550} cy={450} r={180} d={d} meet={meetRing} />
          <Lbl p={[1550, 690]} text={gap} color={GRN} size={58} />
        </g>
        <g opacity={faces}>
          <Face cx={640} cy={430} r={160} min={180} color={C.ink} />
          <Face cx={1280} cy={430} r={160} min={180} color={C.ink} />
          <Lbl p={[640, 238]} text="3:00 AM" color={C.ink} size={54} o={ease(f, s(2, 0.45), 10)} />
          <Lbl p={[1280, 238]} text="3:00 PM" color={C.ink} size={54} o={ease(f, s(2, 0.45), 10)} />
          <Seg a={[830, 430]} b={[1080, 430]} color={GRN} w={14} o={ease(f, s(2, 0.55), 12)} />
          <polygon points="1100,430 1066,408 1066,452" fill={GRN} opacity={ease(f, s(2, 0.55), 12)} />
          <Lbl p={[955, 380]} text="12 h" color={GRN} size={56} o={ease(f, s(2, 0.55), 12)} />
        </g>
      </Stage>
      <Chip x={1098} y={300} start={s(0, 0.25)} color={GRN} size={52} end={s(1, 0)}>
        gap = ?
      </Chip>
      <Chip x={1098} y={400} start={s(0, 0.75)} color={GRN} size={52} end={s(1, 0)} solid>
        match
      </Chip>
      <Eq x={560} y={640} size={58} end={s(5, 0)} parts={[{ tex: '\\text{match} \\iff \\text{gap} = 12 \\text{ hours}', start: s(3, 0.35) }]} />
      <Eq x={680} y={722} size={58} end={s(5, 0)} parts={[{ tex: '12 \\times 60 = 720 \\text{ min}', start: s(4, 0.45) }]} />
      <Chip x={1550} y={722} start={s(5, 0.5)} color={RED} size={48} end={s(6, 0.45)} cx>
        no match
      </Chip>
      <Eq x={1230} y={125} size={58} parts={[{ tex: '720 \\div 5 =', start: s(6, 0.12) }, { tex: '144', start: s(6, 0.6), color: OK }]} o={ease(f, s(6, 0.1), 8)} />
      <AnsChip x={1550} y={738} start={aSA}>
        144 days ✓ (A)
      </AnsChip>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: 0 * no }} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = 700;
  const cy = 450;
  const R = 330;
  const stepD = (starts: number[]) => starts.reduce((a, st) => a + ease(f, st, 8), 0);
  let dv = stepD([s(2, 0.35), s(2, 0.7)]);
  let dO = stepD([s(3, 0.35), s(3, 0.7)]);
  let day = 0;
  if (f >= s(5, 0.2)) {
    const a = ease(f, s(5, 0.22), s(5, 0.75) - s(5, 0.22));
    const b = ease(f, s(6, 0.1), s(6, 0.8) - s(6, 0.1));
    day = f < s(6, 0.05) ? 2 + Math.floor(98 * a) : 100 + Math.round(44 * b);
    dv = day;
    dO = day;
  }
  const aV = dv;
  const aO = -1.5 * dO;
  const pV = tipAt(cx, cy, R, aV);
  const pO = tipAt(cx, cy, R, aO);
  const walk = ease(f, s(4, 0.1), 12) * fadeTo(f, s(5, 0.2), 0, 10);
  const arrV = ease(f, s(2, 0.05), 12) * fadeTo(f, s(5, 0.2), 0, 10);
  const arrO = ease(f, s(3, 0.05), 12) * fadeTo(f, s(5, 0.2), 0, 10);
  const handV = ease(f, s(2, 0), 12);
  const handO = ease(f, s(3, 0), 12);
  const arcs = ease(f, s(5, 0.1), 12);
  const meet = day === 144 ? ease(f, s(6, 0.82), 8) : 0;
  const noon1 = f < s(1, 0);
  const walker = (a: number, color: string, flip: number) => {
    const p = tipAt(cx, cy, 0.3 * R, a);
    return (
      <g transform={`translate(${p[0]} ${p[1]}) scale(${flip * 1.5} 1.5)`} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" opacity={walk}>
        <circle cx={0} cy={-34} r={9} fill={color} />
        <line x1={0} y1={-24} x2={0} y2={6} />
        <line x1={0} y1={-16} x2={14} y2={-4} />
        <line x1={0} y1={-16} x2={-12} y2={-2} />
        <line x1={0} y1={6} x2={14} y2={30} />
        <line x1={0} y1={6} x2={-12} y2={30} />
      </g>
    );
  };
  return (
    <>
      <Stage>
        <Dial cx={cx} cy={cy} r={R} nums="all" numSize={56} />
        <circle cx={cx} cy={cy} r={12} fill={C.ink} />
        <Arc cx={cx} cy={cy} r={R} a0={0} a1={aV} color={VIO} w={20} o={arcs * 0.85} />
        <Arc cx={cx} cy={cy} r={R} a0={aO} a1={0} color={ORG} w={20} o={arcs * 0.85} />
        {meet > 0 && <circle cx={pV[0]} cy={pV[1]} r={40} fill="none" stroke={OK} strokeWidth={9} opacity={meet} />}
        <line x1={cx} y1={cy} x2={pO[0]} y2={pO[1]} stroke={ORG} strokeWidth={6} strokeLinecap="round" opacity={handO} />
        <line x1={cx} y1={cy} x2={pV[0]} y2={pV[1]} stroke={VIO} strokeWidth={6} strokeLinecap="round" opacity={handV} />
        <circle cx={pO[0]} cy={pO[1]} r={19} fill={ORG} stroke="#fff" strokeWidth={5} />
        <circle cx={pV[0]} cy={pV[1]} r={meet > 0.5 ? 25 : 19} fill={VIO} stroke="#fff" strokeWidth={5} />
        {meet > 0.5 && <circle cx={pO[0]} cy={pO[1]} r={12} fill={ORG} />}
        {walker(62, VIO, 1)}
        {walker(-62, ORG, -1)}
        <ArcArrow cx={cx} cy={cy} r={0.58 * R} a={30} span={46} cw color={VIO} o={arrV} />
        <ArcArrow cx={cx} cy={cy} r={0.58 * R} a={-30} span={46} cw={false} color={ORG} o={arrO} />
        {meet > 0.5 && <Lbl p={tipAt(cx, cy, R + 88, 144)} text="4:48" color={OK} size={58} o={meet} />}
      </Stage>
      <div style={{ position: 'absolute', left: 1440, top: 140, width: 400, textAlign: 'center', background: C.card, border: `5px solid ${C.ink}`, borderRadius: 36, padding: '8px 20px', fontSize: 52, fontWeight: 900, lineHeight: 1.12, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, s(0, 0.5)) }}>
        {noon1 ? (
          <>
            true time:
            <br />
            noon
          </>
        ) : (
          <>
            every day at
            <br />
            true noon
          </>
        )}
      </div>
      <Chip x={1400} y={380} start={s(2, 0.35)} color={VIO} size={54} end={s(5, 0)}>
        <Dot c={VIO} />
        fast · {fmt(2 * Math.round(Math.min(dv, 2)))}
      </Chip>
      <Chip x={1400} y={510} start={s(3, 0.35)} color={ORG} size={54} end={s(5, 0)}>
        <Dot c={ORG} />
        slow · {fmt(-3 * Math.round(Math.min(dO, 2)))}
      </Chip>
      <Chip x={1100} y={330} start={s(5, 0.2)} color={GRN} size={56} end={s(6, 0.95)}>
        day {day}
      </Chip>
      <TexRow x={1100} y={430} tex="\text{together} = 720 \text{ min}" start={s(5, 0.75)} size={58} end={s(6, 0.0)} />
      <TextRow x={1100} y={510} start={s(5, 0.85)} size={50} color={MUTED} end={s(6, 0.0)}>
        (one full turn)
      </TextRow>
      <TexRow x={1100} y={500} tex="5 \text{ min/day}" start={s(6, 0.1)} size={58} color={GRN} />
      <TexRow x={1100} y={590} tex="720 \div 5 = 144 \text{ days}" start={s(6, 0.6)} size={58} />
    </>
  );
};

const Sol2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const mv = 288 * ease(f, s(2, 0.35), s(2, 0.85) - s(2, 0.35));
  const mo = -432 * ease(f, s(4, 0.45), s(4, 0.9) - s(4, 0.45));
  const vDone = f >= s(2, 0.86);
  const oDone = f >= s(4, 0.91);
  const eq = ease(f, s(5, 0.1), 12);
  const glow = ease(f, s(5, 0.15), 12);
  return (
    <>
      <Stage>
        <Face cx={520} cy={265} r={140} min={mv} color={VIO} glow={glow} />
        <Face cx={1340} cy={265} r={140} min={mo} color={ORG} glow={glow} />
        <Lbl p={[520, 458]} text="4:48" color={glow > 0.5 ? OK : VIO} size={60} o={vDone ? 1 : 0} />
        <Lbl p={[1340, 458]} text="4:48" color={glow > 0.5 ? OK : ORG} size={60} o={oDone ? 1 : 0} />
        <Lbl p={[930, 265]} text="=" color={GRN} size={170} o={eq} />
      </Stage>
      <TexRow x={170} y={505} tex="2 \times 144 = 288 \text{ min}" start={s(0, 0.5)} size={52} color={VIO} />
      <TexRow x={170} y={582} tex="288 \text{ min} = 4 \text{ h } 48 \text{ min}" start={s(2, 0.15)} size={52} color={VIO} />
      <TexRow x={990} y={505} tex="3 \times 144 = 432 \text{ min}" start={s(3, 0.5)} size={52} color={ORG} />
      <TexRow x={990} y={582} tex="432 \text{ min} = 7 \text{ h } 12 \text{ min}" start={s(4, 0.15)} size={52} color={ORG} />
      <TexRow x={990} y={659} tex="12{:}00 - 7 \text{ h } 12 = 4{:}48" start={s(4, 0.42)} size={52} color={ORG} />
      <TexRow x={620} y={745} tex="4 \text{ h } 48 + 7 \text{ h } 12 = 12 \text{ h}" start={s(5, 0.55)} size={52} end={s(6, 0.0)} />
      <Chip x={930} y={740} start={s(6, 0.55)} color={GRN} size={50} cx>
        see the match on a real clock
      </Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const W = [s(0, 0), s(1, 0), s(3, 0), s(4, 0), s(6, 0), s(7, 0), s(8, 0), scene.frames + 30];
  const card = (k: number, children: React.ReactNode, tone: string = RED) => (
    <WinD from={W[k] + 2} to={W[k + 1]}>
      <div style={{ position: 'absolute', left: 100, top: 250, width: 900, background: C.card, borderLeft: `14px solid ${tone}`, borderRadius: 28, padding: '28px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
    </WinD>
  );
  const head = (t: string, c: string = RED) => <div style={{ fontSize: 52, fontWeight: 900, color: c, marginBottom: 6 }}>{t}</div>;
  const faceO = ease(f, s(1, 0.2), 10) * fadeTo(f, s(3, 0), 0, 10);
  return (
    <>
      <ChoiceRow
        x={470}
        y={118}
        start={() => -30}
        size={46}
        marks={[
          { i: 1, from: s(1, 0.05), to: s(3, 0), color: RED },
          { i: 3, from: s(3, 0.05), to: s(4, 0), color: RED },
          { i: 2, from: s(4, 0.05), to: s(6, 0), color: RED },
          { i: 4, from: s(6, 0.05), to: s(7, 0), color: RED },
        ]}
      />
      {card(
        0,
        <>
          {head('Wrong choices')}
          <div style={{ fontSize: 52, fontWeight: 800 }}>a real idea, the wrong numbers</div>
        </>,
        MUTED,
      )}
      {card(
        1,
        <>
          {head('B  240')}
          <div style={{ fontSize: 48, fontWeight: 800, color: ORG, marginBottom: 6 }}>slow clock alone</div>
          <div style={{ opacity: ease(f, s(1, 0.4), 12) }}><Tex tex="720 \div 3 = 240" size={60} /></div>
          <div style={{ opacity: ease(f, s(2, 0.45), 12), marginTop: 8 }}>
            <Tex tex="2 \times 240 = 480 \text{ min} = 8 \text{ h}" size={52} color={VIO} />
          </div>
        </>,
      )}
      {card(
        2,
        <>
          {head('D  360')}
          <div style={{ fontSize: 48, fontWeight: 800, color: VIO, marginBottom: 6 }}>fast clock alone</div>
          <div style={{ opacity: ease(f, s(3, 0.4), 12) }}><Tex tex="720 \div 2 = 360" size={60} /></div>
        </>,
      )}
      {card(
        3,
        <>
          {head('C  288')}
          <div style={{ fontSize: 48, fontWeight: 800, color: RED, marginBottom: 6 }}>a 24-hour gap</div>
          <div style={{ opacity: ease(f, s(4, 0.4), 12) }}><Tex tex="1440 \div 5 = 288" size={60} /></div>
          <div style={{ fontSize: 48, fontWeight: 800, color: GRN, marginTop: 8, opacity: ease(f, s(5, 0.55), 12) }}>day 144 already matched</div>
        </>,
      )}
      {card(
        4,
        <>
          {head('E  720')}
          <div style={{ opacity: ease(f, s(6, 0.25), 12) }}><Tex tex="3 - 2 = 1 \text{ min/day}" size={58} /></div>
          <div style={{ opacity: ease(f, s(6, 0.55), 12), marginTop: 6 }}><Tex tex="720 \div 1 = 720" size={58} /></div>
        </>,
      )}
      {card(
        5,
        <>
          <div style={{ fontSize: 50, fontWeight: 800, marginBottom: 8 }}>Opposite ways, so the gap grows by the <span style={{ color: GRN, fontWeight: 900, background: C.primarySoft, borderRadius: 8, padding: '0 8px' }}>SUM</span></div>
          <div style={{ opacity: ease(f, s(7, 0.5), 12) }}>
            <Tex tex="2 + 3 = 5 \text{ min/day}" size={60} color={GRN} />
          </div>
        </>,
        GRN,
      )}
      <WinD from={W[6] + 2}>
        <div style={{ position: 'absolute', left: 240, top: 280, width: 1440, background: C.card, border: `6px solid ${GRN}`, borderRadius: 32, padding: '30px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <div style={{ fontSize: 56, fontWeight: 900, marginBottom: 16 }}>Which way does each clock drift?</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: GRN, opacity: ease(f, s(8, 0.4), 12) }}>Opposite ways → add</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, s(8, 0.6), 12) }}>Same way → subtract</div>
        </div>
      </WinD>
      <Stage>
        {/* B: slow alone, then both on day 240 */}
        <g opacity={faceO}>
          <Lbl p={[1490, 215]} text="day 240" color={C.ink} size={54} />
          <Face cx={1310} cy={430} r={130} min={0} color={ORG} />
          <Lbl p={[1310, 600]} text="12:00" color={ORG} size={52} />
          <CK x={1310} y={290} s={30} o={ease(f, s(2, 0.15), 8)} />
          <g opacity={ease(f, s(2, 0.1), 12)}>
            <Face cx={1670} cy={430} r={130} min={480} color={VIO} />
            <Lbl p={[1670, 600]} text="8:00" color={VIO} size={52} />
            <Lbl p={[1670, 660]} text="+8 h" color={VIO} size={52} />
          </g>
          <Lbl p={[1490, 430]} text="≠" color={RED} size={110} o={ease(f, s(2, 0.5), 10)} />
        </g>
        {/* D: fast alone */}
        <WinG from={s(3, 0.05)} to={s(4, 0)}>
          <Lbl p={[1490, 215]} text="day 360" color={C.ink} size={54} />
          <Face cx={1310} cy={440} r={130} min={0} color={VIO} />
          <Lbl p={[1310, 610]} text="12:00" color={VIO} size={52} />
          <CK x={1310} y={300} s={30} o={ease(f, s(3, 0.2), 8)} />
          <Face cx={1670} cy={440} r={130} min={-1080} color={ORG} o={ease(f, s(3, 0.5), 12)} />
          <Lbl p={[1670, 610]} text="6:00" color={ORG} size={52} o={ease(f, s(3, 0.5), 12)} />
          <Lbl p={[1490, 440]} text="≠" color={RED} size={110} o={ease(f, s(3, 0.6), 10)} />
        </WinG>
        {/* C: a 24-hour gap = two 12-hour blocks */}
        <WinG from={s(4, 0.1)} to={s(5, 0.0)}>
          <Lbl p={[1470, 320]} text="gap: 24 h" color={RED} size={56} />
          <rect x={1100} y={380} width={360} height={90} rx={18} fill="rgba(12,194,129,0.2)" stroke={GRN} strokeWidth={6} />
          <rect x={1480} y={380} width={360} height={90} rx={18} fill="rgba(239,67,67,0.15)" stroke={RED} strokeWidth={6} />
          <Lbl p={[1280, 425]} text="12 h" color={GRN} size={52} />
          <Lbl p={[1660, 425]} text="12 h" color={RED} size={52} />
        </WinG>
        <WinG from={s(5, 0.1)} to={s(6, 0)}>
          <Face cx={1230} cy={310} r={100} min={180} color={C.ink} nums="none" />
          <Face cx={1590} cy={310} r={100} min={180} color={C.ink} nums="none" />
          <Lbl p={[1230, 450]} text="3:00" color={C.ink} size={50} />
          <Lbl p={[1590, 450]} text="3:00" color={C.ink} size={50} />
          <Lbl p={[1410, 310]} text="12 h" color={GRN} size={50} o={ease(f, s(5, 0.2), 10)} />
          <g opacity={ease(f, s(5, 0.55), 12)}>
            <Seg a={[1120, 650]} b={[1840, 650]} color="#c9cfdb" w={12} />
            <circle cx={1120} cy={650} r={16} fill={C.card} stroke={C.ink} strokeWidth={6} />
            <circle cx={1480} cy={650} r={16} fill={GRN} />
            <circle cx={1840} cy={650} r={16} fill={RED} />
            <Lbl p={[1120, 715]} text="0" color={MUTED} size={50} />
            <Lbl p={[1480, 715]} text="144 ✓" color={GRN} size={50} />
            <Lbl p={[1810, 715]} text="288" color={RED} size={50} />
            <Lbl p={[1480, 590]} text="matched" color={GRN} size={46} />
          </g>
        </WinG>
        {/* sum: opposite arrows */}
        <WinG from={s(7, 0.05)} to={s(8, 0)}>
          <Face cx={1310} cy={450} r={130} min={0} color={VIO} nums="none" />
          <Face cx={1660} cy={450} r={130} min={0} color={ORG} nums="none" />
          <ArcArrow cx={1310} cy={450} r={164} a={0} span={100} cw color={VIO} />
          <ArcArrow cx={1660} cy={450} r={164} a={0} span={100} cw={false} color={ORG} />
          <Lbl p={[1310, 650]} text="+2" color={VIO} size={56} />
          <Lbl p={[1660, 650]} text="−3" color={ORG} size={56} />
        </WinG>
      </Stage>
    </>
  );
};

const VCard: React.FC<{ x: number; y: number; w: number; size?: number; start: number; on?: number }> = ({ x, y, w, size = 52, start, on = -999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '30px 44px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Both set right. One <span style={{ color: VIO, fontWeight: 900 }}>gains 7 minutes</span> a day, the other <span style={{ color: TEAL, fontWeight: 900 }}>gains 3</span>.{' '}
      <ColMark on={on} bg={C.primarySoft}>When do they next match?</ColMark>
    </div>
  );
};

const VFaces: React.FC<{ minV: number; minT: number; glow?: number; readouts?: number; eq?: number; hours?: number }> = ({ minV, minT, glow = 0, readouts = 0, eq = 0, hours = 0 }) => (
  <Stage>
    <Face cx={1240} cy={470} r={130} min={minV} color={VIO} glow={glow} />
    <Face cx={1660} cy={470} r={130} min={minT} color={TEAL} glow={glow} />
    <Lbl p={[1240, 245]} text="+7 min/day" color={VIO} size={52} />
    <Lbl p={[1660, 245]} text="+3 min/day" color={TEAL} size={52} />
    <ArcArrow cx={1240} cy={470} r={160} a={0} span={90} cw color={VIO} w={11} />
    <ArcArrow cx={1660} cy={470} r={160} a={0} span={90} cw color={TEAL} w={11} />
    <Lbl p={[1240, 650]} text={hours > 0 ? '+21 h' : ''} color={VIO} size={52} o={hours} />
    <Lbl p={[1660, 650]} text={hours > 0 ? '+9 h' : ''} color={TEAL} size={52} o={hours} />
    <Lbl p={[1240, 712]} text="9:00" color={glow > 0.5 ? OK : VIO} size={58} o={readouts} />
    <Lbl p={[1660, 712]} text="9:00" color={glow > 0.5 ? OK : TEAL} size={58} o={readouts} />
    <Lbl p={[1450, 470]} text="=" color={GRN} size={100} o={eq} />
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <VCard x={100} y={220} w={950} start={s(0, 0.15)} on={s(1, 0.5)} />
      <VFaces minV={0} minT={0} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={200} w={980} size={50} start={-30} />
    <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const turn = ease(f, s(3, 0.45), s(3, 0.85) - s(3, 0.45));
  const done = f >= s(3, 0.86);
  return (
    <>
      <TexRow x={120} y={200} tex="\text{same direction} \to 7 - 3" start={s(0, 0.35)} size={58} />
      <TexRow x={120} y={300} tex="= 4 \text{ min/day}" start={s(1, 0.1)} size={58} color={GRN} />
      <TexRow x={120} y={395} tex="\text{need } 720 \text{ min}" start={s(1, 0.55)} size={58} />
      <Eq x={120} y={500} size={62} parts={[{ tex: '720 \\div 4 =', start: s(2, 0.12) }, { tex: '180', start: s(2, 0.6), color: OK }]} />
      <AnsChip x={560} y={610} start={s(2, 0.88)} size={58}>
        180 days ✓
      </AnsChip>
      <VFaces minV={1260 * turn} minT={540 * turn} glow={done ? ease(f, s(3, 0.86), 10) : 0} readouts={done ? 1 : 0} eq={done ? ease(f, s(3, 0.86), 10) : 0} hours={ease(f, s(3, 0.15), 12)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { head: string; tex: string; color: string }[] = [
    { head: 'opposite ways → add the rates', tex: '2 + 3 = 5', color: GRN },
    { head: 'same way → subtract', tex: '7 - 3 = 4', color: VIO },
    { head: 'match when the gap is 12 h', tex: '12 \\times 60 = 720 \\text{ min}', color: OK },
  ];
  return (
    <>
      {cards.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 170 + i * 220, width: 1100, background: C.card, borderRadius: 28, padding: '22px 44px', borderLeft: `14px solid ${c.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, i, 0.15)) }}>
          <div style={{ fontSize: 52, fontWeight: 900, color: c.color, lineHeight: 1.2 }}>{c.head}</div>
          <Tex tex={c.tex} size={56} />
        </div>
      ))}
      <Stage>
        <Face cx={1560} cy={320} r={130} min={288} color={VIO} o={ease(f, at(scene, 0, 0.5), 14)} />
        <Face cx={1560} cy={650} r={130} min={288} color={ORG} o={ease(f, at(scene, 0, 0.5), 14)} />
        <Lbl p={[1560, 485]} text="=" color={GRN} size={110} o={ease(f, at(scene, 2, 0.3), 12)} />
      </Stage>
      <SignOff start={at(scene, 3, 0.1)} text="Keep those clocks ticking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-cycle': Sol1Cycle,
  sol2: Sol2,
  'sol2-check': Sol2Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): both clocks read 4:48, "=" between. No day count, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Both', <span key="w" style={{ color: RED }}>wrong.</span>, 'Same', 'time?']}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Face cx={160} cy={360} r={140} min={288} color={VIO} nums="four" />
      <Face cx={520} cy={360} r={140} min={288} color={ORG} nums="four" />
      <Lbl p={[160, 170]} text="+2 min/day" color={VIO} size={46} />
      <Lbl p={[520, 170]} text="−3 min/day" color={ORG} size={46} />
      <Lbl p={[340, 360]} text="=" color={GRN} size={90} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void interpolate;
