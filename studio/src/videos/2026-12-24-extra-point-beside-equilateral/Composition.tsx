import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-extra-point-beside-equilateral';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const TEAL = C.primary;
const INK = C.ink;
const RAD = Math.PI / 180;

type P = { x: number; y: number };
type K = 'A' | 'B' | 'C' | 'D';
type G = Record<K, P>;
type Seg = 'AB' | 'BC' | 'CA' | 'AD' | 'BD' | 'CD';
const SEGS: Seg[] = ['AB', 'BC', 'CA', 'AD', 'BD', 'CD'];

// Drawn figures (verify.py prints these). Both are NOT to scale: BC is drawn longer than the ticks say.
const MAIN: G = { A: { x: 390, y: 760 }, B: { x: 930, y: 760 }, C: { x: 539, y: 240 }, D: { x: 170, y: 266 } };
const VAR: G = { A: { x: 402, y: 746 }, B: { x: 960, y: 746 }, C: { x: 698, y: 273 }, D: { x: 140, y: 254 } };
// sol2: truly equilateral (side 400), D swings on the circle around A
const EQ_A: P = { x: 500, y: 760 };
const R2 = 400;
const eqG = (t: number): G => ({
  A: EQ_A,
  B: { x: EQ_A.x + R2, y: EQ_A.y },
  C: { x: EQ_A.x + R2 * Math.cos(60 * RAD), y: EQ_A.y - R2 * Math.sin(60 * RAD) },
  D: { x: EQ_A.x + R2 * Math.cos((60 + t) * RAD), y: EQ_A.y - R2 * Math.sin((60 + t) * RAD) },
});

const ang = (a: P, b: P) => Math.atan2(b.y - a.y, b.x - a.x) / RAD;
const mid = (a: P, b: P): P => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const Tag: React.FC<{ x: number; y: number; at: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, at: s, end = INF, color = VIO, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, s))})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, s, 6) * (1 - ease(f, end - 6, 6)), textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>
      {children}
    </div>
  );
};

/** Equation row, parts appear one after another. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Note: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff6e5', border: `4px solid ${AMB}`, color: '#8a5600', borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 800, opacity: ease(f, start, 10) }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Scale everything inside about (ox, oy) from `from` to `to`. */
const Zoom: React.FC<{ ox: number; oy: number; k: number; from: number; to?: number; children: React.ReactNode }> = ({ ox, oy, k, from, to = INF, children }) => {
  const f = useCurrentFrame();
  const s = 1 + (k - 1) * ease(f, from, 22) * (1 - ease(f, to, 18));
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: `${ox}px ${oy}px`, transform: `scale(${s})` }}>{children}</div>;
};

/** Angle wedge at v between rays to p1 and p2. */
const Arc: React.FC<{ v: P; p1: P; p2: P; r: number; fill: string; start: number; end?: number; label?: React.ReactNode; labColor?: string; labR?: number; labAt?: number; labEnd?: number; size?: number; stroke?: string }> = ({
  v, p1, p2, r, fill, start, end = INF, label, labColor = INK, labR, labAt, labEnd, size = 52, stroke = '#fff',
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a1 = ang(v, p1);
  const d = ((ang(v, p2) - a1 + 540) % 360) - 180;
  const rr = r * Math.min(1, 0.4 + 0.6 * ease(f, start, 10));
  const e = (a: number) => `${v.x + rr * Math.cos(a * RAD)} ${v.y + rr * Math.sin(a * RAD)}`;
  const m = (a1 + d / 2) * RAD;
  const lr = labR ?? r + 50;
  const op = ease(f, start, 8) * (1 - ease(f, end - 6, 6));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080}>
        <path d={`M ${v.x} ${v.y} L ${e(a1)} A ${rr} ${rr} 0 0 ${d > 0 ? 1 : 0} ${e(a1 + d)} Z`} fill={fill} stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
      </svg>
      {label !== undefined && (
        <Tag x={v.x + lr * Math.cos(m)} y={v.y + lr * Math.sin(m)} at={labAt ?? start} end={labEnd ?? end} color={labColor} size={size}>{label}</Tag>
      )}
    </>
  );
};

const TriFill: React.FC<{ pts: P[]; fill: string; start: number; end?: number }> = ({ pts, fill, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg>
      <polygon points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill={fill} opacity={ease(f, start, 12) * (1 - ease(f, end - 8, 8))} />
    </Svg>
  );
};

type FigProps = {
  g: G;
  show?: Partial<Record<Seg, number>>;
  ticks?: Seg[];
  glow?: Partial<Record<Seg, [number, number]>>;
  gcol?: string;
  pts?: Partial<Record<K, number>>;
  sw?: number;
  lab?: number;
  tickLen?: number;
  tickAt?: Partial<Record<Seg, number>>;
  noLetters?: boolean;
};
const Figure: React.FC<FigProps> = ({ g, show = {}, ticks = ['AB', 'BC', 'CA', 'AD'], glow = {}, gcol = AMB, pts = {}, sw = 7, lab = 56, tickLen = 22, tickAt = {}, noLetters }) => {
  const f = useCurrentFrame();
  const off: Record<K, [number, number]> = { A: [-30, 28], B: [38, 24], C: [8, -62], D: [-40, -52] };
  return (
    <>
      <Svg>
        {SEGS.map((s) => {
          const p = g[s[0] as K];
          const q = g[s[1] as K];
          const st = show[s] ?? -999;
          if (f < st) return null;
          const o = ease(f, st, 10);
          const gl = glow[s];
          const gv = gl ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - gl[0]) / (gl[1] - gl[0])))) : 0;
          const tf = tickAt[s] ?? 0.5;
          const m = { x: p.x + (q.x - p.x) * tf, y: p.y + (q.y - p.y) * tf };
          const a = ang(p, q) * RAD;
          const nx = -Math.sin(a);
          const ny = Math.cos(a);
          return (
            <g key={s} opacity={o}>
              {gv > 0.02 && <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={gcol} strokeWidth={sw + 22} strokeLinecap="round" opacity={0.55 * gv} />}
              <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={INK} strokeWidth={sw} strokeLinecap="round" />
              {ticks.includes(s) && <line x1={m.x - nx * tickLen} y1={m.y - ny * tickLen} x2={m.x + nx * tickLen} y2={m.y + ny * tickLen} stroke={gv > 0.3 ? gcol : TEAL} strokeWidth={sw + 3} strokeLinecap="round" />}
            </g>
          );
        })}
        {(['A', 'B', 'C', 'D'] as K[]).map((k) => (f < (pts[k] ?? -999) ? null : <circle key={k} cx={g[k].x} cy={g[k].y} r={9} fill={INK} opacity={ease(f, pts[k] ?? -999, 8)} />))}
      </Svg>
      {!noLetters &&
        (['A', 'B', 'C', 'D'] as K[]).map((k) => (
          <Tag key={k} x={g[k].x + off[k][0]} y={g[k].y + off[k][1]} at={pts[k] ?? -999} color={INK} size={lab}>{k}</Tag>
        ))}
    </>
  );
};

/** Violet '?' on the bisector of angle BDC, with a light wedge from DB to DC. */
const QMark: React.FC<{ g: G; at: number }> = ({ g, at: s }) => {
  const m = ((ang(g.D, g.B) + ang(g.D, g.C)) / 2) * RAD;
  return (
    <>
      <Arc v={g.D} p1={g.B} p2={g.C} r={100} fill="rgba(123, 97, 255, 0.22)" start={s} />
      <Tag x={g.D.x + 190 * Math.cos(m)} y={g.D.y + 190 * Math.sin(m)} at={s} size={64} color={VIO}>?</Tag>
    </>
  );
};

// ---------- choices and prompt ----------
const CH = ['20', '30', '40', '60', '70'];
const Chips: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; red?: Record<number, number>; green?: number; end?: number }> = ({ x, y, size = 46, start = 0, pulses = [], red = {}, green = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isRed = red[i] !== undefined && f >= red[i];
        const isGreen = i === 1 && f >= green;
        const bg = isGreen ? OK : isRed ? RED : C.card;
        const fg = isGreen || isRed ? '#fff' : INK;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: bg, color: fg, border: `4px solid ${isGreen ? OK : isRed ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (isGreen ? Math.min(1.1, pop(f, green)) : 1)})` }}>
            <span style={{ color: isGreen || isRed ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
            {isGreen ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number }> = ({ x, y, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      Triangle <NB>ABC</NB> is equilateral. Point <NB>D</NB> is on the other side of line <NB>AC</NB> from <NB>B</NB>, with <NB>AD = AB</NB> and <NB>∠CAD = 40°</NB>. What is <NB>∠BDC</NB> in degrees?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      <NB>AB = AC = AD</NB>, <NB>∠BAC = 70°</NB>, <NB>∠CAD = 50°</NB>. What is <NB>∠BDC</NB>?
    </div>
  );
};

const QX = 1040;
const RX = 1060;
const RY = [140, 250, 360, 470, 580, 690, 800];
const NOTE_TXT = 'Figure not drawn to scale';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const s = at(scene, 0, 0.35);
  const pulse = 1 + 0.12 * Math.sin(Math.max(0, f - s) / 5);
  const o = ease(f, s, 18);
  const m = (ang(g.D, g.B) + ang(g.D, g.C)) / 2 * RAD;
  return (
    <>
      <Figure g={{ ...g }} ticks={['AB', 'BC', 'CA', 'AD']} />
      <TriFill pts={[g.D, g.B, g.C]} fill="rgba(123, 97, 255, 0.28)" start={s} />
      <div style={{ position: 'absolute', left: g.D.x + 190 * Math.cos(m), top: g.D.y + 190 * Math.sin(m), transform: `translate(-50%, -50%) scale(${pulse * o})`, fontSize: 96, fontWeight: 900, color: VIO, opacity: o, textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const l3 = at(scene, 2, 0.45);
  const l4 = at(scene, 3, 0.55);
  const q = at(scene, 3, 0.8);
  const w = (s: number): [number, number] => [s, s + 40];
  const pul = CH.map((_, i) => at(scene, 4, 0.12 + i * 0.17));
  return (
    <>
      <Figure g={g} glow={{ AB: w(at(scene, 1, 0.3)), BC: w(at(scene, 1, 0.45)), CA: w(at(scene, 1, 0.6)), AD: w(l3), BD: w(q), CD: w(q + 8) }} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={90} fill="rgba(245, 159, 10, 0.4)" start={l4} label="40°" labR={190} labColor={INK} />
      <QMark g={g} at={q} />
      <QCard x={QX} y={135} w={800} sz={42} start={at(scene, 0, 0.2)} />
      <Chips x={QX} y={510} start={at(scene, 0, 0.6)} pulses={pul} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const a = at(scene, 0, 0.3);
  const b = at(scene, 1, 0.1);
  const w = (s: number): [number, number] => [s, s + 50];
  return (
    <>
      <Figure g={g} glow={{ AB: w(a), BC: w(a + 8), CA: w(a + 16), AD: w(a + 24), BD: w(b), CD: w(b + 8) }} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={90} fill="rgba(245, 159, 10, 0.4)" start={-999} label="40°" labR={190} />
      <QMark g={g} at={-999} />
      <QCard x={QX} y={135} w={800} sz={42} start={-999} />
      <Chips x={QX} y={510} start={-999} />
      <Note x={QX} y={640} start={at(scene, 1, 0.65)}>{NOTE_TXT}</Note>
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => {
  const g = MAIN;
  return (
    <>
      <Figure g={g} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={90} fill="rgba(245, 159, 10, 0.4)" start={-999} label="40°" labR={190} />
      <QMark g={g} at={-999} />
      <QCard x={QX} y={100} w={800} sz={38} start={-999} />
      <Chips x={QX} y={350} size={40} start={-999} />
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '1440px 632px', transform: 'scale(0.75)' }}><Countdown scene={scene} seconds={5} x={1440} y={640} tick={TICK} /></div>
    </>
  );
};

// ---------- sol1-acd ----------
const RuleCard: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const ap = { x: 1400, y: 190 };
  const bl = { x: 1190, y: 480 };
  const br = { x: 1610, y: 480 };
  const t = (p: P, q: P) => {
    const m = mid(p, q);
    const a = ang(p, q) * RAD;
    return <line x1={m.x + Math.sin(a) * 18} y1={m.y - Math.cos(a) * 18} x2={m.x - Math.sin(a) * 18} y2={m.y + Math.cos(a) * 18} stroke={TEAL} strokeWidth={9} strokeLinecap="round" />;
  };
  const arc = (v: P, p1: P, p2: P) => {
    const a1 = ang(v, p1);
    const d = ((ang(v, p2) - a1 + 540) % 360) - 180;
    const e = (a: number) => `${v.x + 70 * Math.cos(a * RAD)} ${v.y + 70 * Math.sin(a * RAD)}`;
    return <path d={`M ${v.x} ${v.y} L ${e(a1)} A 70 70 0 0 ${d > 0 ? 1 : 0} ${e(a1 + d)} Z`} fill="rgba(12,194,129,0.35)" stroke="#fff" strokeWidth={2} />;
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Card x={1030} y={110} w={830} h={560} start={start} end={end} color={TEAL} />
      <Svg>
        <polygon points={`${ap.x},${ap.y} ${bl.x},${bl.y} ${br.x},${br.y}`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {t(ap, bl)}
        {t(ap, br)}
        {arc(bl, ap, br)}
        {arc(br, bl, ap)}
      </Svg>
      <div style={{ position: 'absolute', left: 1060, top: 520, width: 770, textAlign: 'center', fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1.2 }}>Two equal sides: the angles across from them are equal</div>
    </div>
  );
};

const SolAcd: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const l3 = at(scene, 2);
  const a = at(scene, 0, 0.35);
  const w = (s: number): [number, number] => [s, s + 40];
  return (
    <>
      <Figure g={g} glow={{ AB: w(a), BC: w(a + 22), CA: w(a + 44), AD: w(a + 66) }} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={90} fill="rgba(245, 159, 10, 0.4)" start={-999} label="40°" labR={190} />
      <RuleCard start={at(scene, 1, 0.05)} end={l3} />
      <TriFill pts={[g.A, g.C, g.D]} fill="rgba(12, 194, 129, 0.22)" start={at(scene, 2, 0.15)} />
      <Arc v={g.C} p1={g.A} p2={g.D} r={85} fill="rgba(12,194,129,0.5)" start={at(scene, 2, 0.5)} />
      <Arc v={g.D} p1={g.A} p2={g.C} r={85} fill="rgba(12,194,129,0.5)" start={at(scene, 2, 0.6)} label="70°" labR={200} labAt={at(scene, 4, 0.45)} labColor="#0a8f60" />
      <Eq x={RX} y={RY[0]} parts={[[T`180° - 40° =`, at(scene, 3, 0.0)], [T`140°`, at(scene, 3, 0.3)]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`140° \div 2 =`, at(scene, 3, 0.6)], [T`70°`, at(scene, 3, 0.85)]]} lastColor="#0a8f60" />
    </>
  );
};

// ---------- sol1-abd ----------
const SolAbd: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const l2 = at(scene, 1, 0.15);
  const l3 = at(scene, 2);
  return (
    <>
      <Figure g={g} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={90} fill="rgba(245, 159, 10, 0.4)" start={-999} label="40°" labR={190} labEnd={l2} />
      <Arc v={g.D} p1={g.A} p2={g.C} r={85} fill="rgba(12,194,129,0.35)" start={-999} label="70°" labR={285} labColor="#0a8f60" />
      <TriFill pts={[g.A, g.B, g.D]} fill="rgba(123, 97, 255, 0.2)" start={at(scene, 0, 0.1)} />
      <Arc v={g.B} p1={g.A} p2={g.D} r={85} fill="rgba(123,97,255,0.5)" start={at(scene, 0, 0.5)} />
      <Arc v={g.D} p1={g.A} p2={g.B} r={85} fill="rgba(123,97,255,0.5)" start={at(scene, 0, 0.6)} end={INF} label="40°" labR={200} labAt={at(scene, 2, 0.75)} labColor={VIO} />
      <Arc v={g.A} p1={g.B} p2={g.D} r={125} fill="rgba(245, 159, 10, 0.25)" start={l2} label="100°" labR={175} labAt={at(scene, 1, 0.75)} />
      <Tag x={g.B.x - 108} y={g.B.y - 38} at={at(scene, 2, 0.7)} color={VIO} size={52}>40°</Tag>
      <Eq x={RX} y={RY[0]} parts={[[T`60° + 40° =`, at(scene, 1, 0.35)], [T`100°`, at(scene, 1, 0.7)]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`180° - 100° =`, l3], [T`80°`, at(scene, 2, 0.25)]]} />
      <Eq x={RX} y={RY[2]} parts={[[T`80° \div 2 =`, at(scene, 2, 0.4)], [T`40°`, at(scene, 2, 0.6)]]} lastColor={VIO} />
    </>
  );
};

// ---------- sol1-close ----------
const SolClose: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const l2 = at(scene, 1);
  const l3 = at(scene, 2);
  const end = lineEnd(scene, 2) - 12;
  return (
    <>
      <Zoom ox={g.D.x} oy={g.D.y} k={1.04} from={at(scene, 0, 0.05)}>
        <Figure g={g} />
        <Arc v={g.D} p1={g.A} p2={g.C} r={150} fill="rgba(12,194,129,0.28)" start={at(scene, 0, 0.35)} label="70°" labR={290} labColor="#0a8f60" />
        <Arc v={g.D} p1={g.A} p2={g.B} r={105} fill="rgba(123,97,255,0.5)" start={at(scene, 0, 0.7)} label="40°" labR={195} labColor={VIO} />
        <Arc v={g.D} p1={g.B} p2={g.C} r={105} fill="rgba(33,196,93,0.6)" start={l3} label="30°" labR={200} labColor="#127a3c" labAt={l3 + 6} />
      </Zoom>
      <Chips x={QX} y={140} size={46} start={-999} green={l3 + 10} />
      <Eq x={RX} y={RY[1]} parts={[[T`70° - 40° =`, l2]]} size={72} end={l3} />
      <Eq x={RX} y={RY[1]} parts={[[T`70° - 40° =`, l3], [T`30°`, l3]]} size={72} lastColor={OK} />
      <Confetti x={RX + 500} y={RY[1] + 40} start={l3 + 10} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const TS = [25, 55, 70, 85, 100];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.3);
  const e0 = at(scene, 0, 0.98);
  const idx = f < s0 ? -1 : Math.min(TS.length - 1, Math.floor(((f - s0) / (e0 - s0)) * TS.length));
  const t = idx < 0 ? 40 : TS[idx];
  const g = eqG(t);
  const circle = (() => {
    const a0 = (60 + 20) * RAD;
    const a1 = (60 + 105) * RAD;
    const p = (a: number) => `${EQ_A.x + R2 * Math.cos(a)} ${EQ_A.y - R2 * Math.sin(a)}`;
    return `M ${p(a0)} A ${R2} ${R2} 0 0 0 ${p(a1)}`;
  })();
  const l2 = at(scene, 1, 0.1);
  const l3 = at(scene, 2, 0.1);
  const l4 = at(scene, 3);
  return (
    <>
      <Svg>
        <path d={circle} fill="none" stroke="#b9bfd0" strokeWidth={5} strokeDasharray="12 12" opacity={ease(f, s0 - 10, 10)} />
      </Svg>
      <Figure g={g} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={80} fill="rgba(245, 159, 10, 0.4)" start={-999} label={<i>t</i>} labR={135} />
      <Note x={80} y={120} start={at(scene, 0, 0.6)}>t &lt; 120°, or B, A, D line up</Note>
      <Eq x={RX} y={115} size={50} parts={[[T`\angle ADC = \dfrac{180° - t}{2}`, l2]]} />
      <Eq x={RX} y={285} size={50} parts={[[T`\angle ADB = \dfrac{180° - t - 60°}{2}`, l3]]} />
      <Eq x={RX} y={450} size={50} parts={[[T`\angle ADC - \angle ADB =`, l4], [T`\dfrac{60°}{2}`, at(scene, 3, 0.35)]]} />
      <Eq x={RX} y={595} size={72} parts={[[T`= 30°`, at(scene, 3, 0.65)]]} lastColor={OK} />
      <Card x={QX} y={730} w={820} h={90} start={at(scene, 4, 0.1)} color={TEAL} />
      <Label x={QX + 30} y={754} start={at(scene, 4, 0.1)} size={48} weight={900} w={760}>Tip: a second way to check</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const t = (i: number) => at(scene, i, 0.35);
  return (
    <>
      <Figure g={g} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={90} fill="rgba(245, 159, 10, 0.4)" start={-999} label="40°" labR={190} />
      <Arc v={g.D} p1={g.A} p2={g.B} r={105} fill="rgba(239,67,67,0.5)" start={t(0)} end={at(scene, 1)} label="40°" labR={195} labColor={RED} />
      <Arc v={g.D} p1={g.A} p2={g.C} r={150} fill="rgba(239,67,67,0.35)" start={t(1)} end={at(scene, 2)} label="70°" labR={285} labColor={RED} />
      <Arc v={g.B} p1={g.C} p2={g.D} r={90} fill="rgba(239,67,67,0.5)" start={t(2)} end={at(scene, 3)} label="20°" labR={200} labColor={RED} />
      <Arc v={g.D} p1={g.B} p2={g.C} r={105} fill="rgba(123,97,255,0.4)" start={at(scene, 3, 0.4)} end={at(scene, 5)} label="60°?" labR={205} labColor={AMB} />
      <Chips x={QX} y={140} start={-999} red={{ 2: t(0), 4: t(1), 0: t(2), 3: t(3) }} />
      <Eq x={RX} y={RY[2]} parts={[[T`60° - 40° = 20°`, at(scene, 2, 0.5)]]} color={RED} end={at(scene, 3)} />
      <Tag x={g.D.x + 305} y={g.D.y + 50} at={at(scene, 4, 0.35)} size={120} color={RED}>✗</Tag>
      <Card x={QX} y={RY[4]} w={820} h={90} start={at(scene, 5, 0.15)} color={TEAL} />
      <Label x={QX + 30} y={RY[4] + 24} start={at(scene, 5, 0.15)} size={46} weight={900} w={760}>Write each angle on the picture</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = VAR;
  return (
    <>
      <Figure g={g} ticks={['AB', 'CA', 'AD']} tickAt={{ CA: 0.3 }} />
      <Arc v={g.A} p1={g.B} p2={g.C} r={80} fill="rgba(123,97,255,0.4)" start={at(scene, 0, 0.7)} label="70°" labR={125} labColor={VIO} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={80} fill="rgba(245, 159, 10, 0.4)" start={at(scene, 1, 0.75)} label="50°" labR={140} />
      <QMark g={g} at={at(scene, 2, 0.3)} />
      <VCard x={QX} y={150} w={820} sz={44} />
      <Note x={QX} y={400} start={at(scene, 0, 0.5)}>{NOTE_TXT}</Note>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const g = VAR;
  return (
    <>
      <Figure g={g} ticks={['AB', 'CA', 'AD']} tickAt={{ CA: 0.3 }} />
      <Arc v={g.A} p1={g.B} p2={g.C} r={80} fill="rgba(123,97,255,0.4)" start={-999} label="70°" labR={125} labColor={VIO} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={80} fill="rgba(245, 159, 10, 0.4)" start={-999} label="50°" labR={140} />
      <QMark g={g} at={-999} />
      <VCard x={QX} y={110} w={820} sz={44} />
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '1440px 632px', transform: 'scale(0.75)' }}><Countdown scene={scene} seconds={5} x={1440} y={640} tick={TICK} /></div>
    </>
  );
};

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = VAR;
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4) - 12;
  return (
    <>
      <Figure g={g} ticks={['AB', 'CA', 'AD']} tickAt={{ CA: 0.3 }} />
      <Arc v={g.A} p1={g.B} p2={g.C} r={80} fill="rgba(123,97,255,0.4)" start={-999} label="70°" labR={125} labColor={VIO} />
      <Arc v={g.A} p1={g.C} p2={g.D} r={80} fill="rgba(245, 159, 10, 0.4)" start={-999} label="50°" labR={140} />
      <Arc v={g.D} p1={g.A} p2={g.C} r={150} fill="rgba(12,194,129,0.28)" start={L(0, 0.6)} label="65°" labR={215} labColor="#0a8f60" />
      <Arc v={g.D} p1={g.A} p2={g.B} r={105} fill="rgba(123,97,255,0.5)" start={L(2, 0.7)} label="30°" labR={125} labColor={VIO} />
      <Arc v={g.D} p1={g.B} p2={g.C} r={105} fill="rgba(33,196,93,0.6)" start={L(4, 0.2)} label="35°" labR={135} labColor="#127a3c" />
      <Eq x={RX} y={100} size={54} parts={[[T`180° - 50° =`, L(0, 0.0)], [T`130°`, L(0, 0.3)]]} />
      <Eq x={RX} y={192} size={54} parts={[[T`130° \div 2 =`, L(0, 0.5)], [T`65°`, L(0, 0.7)]]} lastColor="#0a8f60" />
      <Eq x={RX} y={284} size={54} parts={[[T`70° + 50° =`, L(1, 0.3)], [T`120°`, L(1, 0.6)]]} />
      <Eq x={RX} y={376} size={54} parts={[[T`180° - 120° =`, L(2, 0.0)], [T`60°`, L(2, 0.25)]]} />
      <Eq x={RX} y={468} size={54} parts={[[T`60° \div 2 =`, L(2, 0.45)], [T`30°`, L(2, 0.7)]]} lastColor={VIO} />
      <Eq x={RX} y={575} size={64} parts={[[T`65° - 30° =`, L(3, 0.0)]]} end={L(4)} />
      <Eq x={RX} y={575} size={80} parts={[[T`65° - 30° =`, L(4)], [T`35°`, L(4)]]} lastColor={OK} />
      <Confetti x={RX + 560} y={600} start={L(4)} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const L3 = at(scene, 2);
  const b = at(scene, 0, 0.45);
  const z = at(scene, 1, 0.05);
  return (
    <>
      <Zoom ox={g.D.x} oy={g.D.y} k={1.1} from={z} to={L3 - 10}>
        <Figure g={g} />
        <TriFill pts={[g.A, g.C, g.D]} fill="rgba(12, 194, 129, 0.3)" start={at(scene, 0, 0.12)} end={b - 6} />
        <TriFill pts={[g.A, g.B, g.D]} fill="rgba(123, 97, 255, 0.3)" start={b} end={z} />
        <Arc v={g.D} p1={g.A} p2={g.C} r={150} fill="rgba(12,194,129,0.28)" start={z + 10} />
        <Arc v={g.D} p1={g.A} p2={g.B} r={105} fill="rgba(123,97,255,0.55)" start={at(scene, 1, 0.4)} />
        <Arc v={g.D} p1={g.B} p2={g.C} r={105} fill="rgba(33,196,93,0.6)" start={at(scene, 1, 0.7)} />
      </Zoom>
      <Card x={QX} y={140} w={820} h={150} start={at(scene, 0, 0.25)} end={L3} color={TEAL} />
      <Label x={QX + 30} y={162} start={at(scene, 0, 0.25)} end={L3} size={46} weight={900} w={760}>Equal sides in neighboring triangles</Label>
      <Card x={QX} y={340} w={820} h={150} start={at(scene, 1, 0.3)} end={L3} color={VIO} />
      <Label x={QX + 30} y={362} start={at(scene, 1, 0.3)} end={L3} size={46} weight={900} w={760} color={VIO}>Subtract the angles that share a corner</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Stay curious!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-acd': SolAcd,
  'sol1-abd': SolAbd,
  'sol1-close': SolClose,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with ticks, 40° and a violet "?" at D. No other angle, no answer.
export const Thumb: React.FC = () => {
  const g = MAIN;
  const m = ((ang(g.D, g.B) + ang(g.D, g.C)) / 2) * RAD;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What Does', <span key="u" style={{ color: RED }}>D See?</span>]}>
      <svg width={690} height={600} viewBox="90 170 900 700" style={{ overflow: 'visible' }}>
        <ThumbFig g={g} m={m} />
      </svg>
    </ThumbFrame>
  );
};
const ThumbFig: React.FC<{ g: G; m: number }> = ({ g, m }) => {
  const lines: [K, K][] = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'D'], ['B', 'D'], ['C', 'D']];
  const tick = (p: P, q: P) => {
    const c = mid(p, q);
    const a = ang(p, q) * RAD;
    return <line x1={c.x + Math.sin(a) * 26} y1={c.y - Math.cos(a) * 26} x2={c.x - Math.sin(a) * 26} y2={c.y + Math.cos(a) * 26} stroke={TEAL} strokeWidth={14} strokeLinecap="round" />;
  };
  const a1 = ang(g.A, g.C);
  const d = ((ang(g.A, g.D) - a1 + 540) % 360) - 180;
  const e = (a: number) => `${g.A.x + 110 * Math.cos(a * RAD)} ${g.A.y + 110 * Math.sin(a * RAD)}`;
  return (
    <g>
      <polygon points={`${g.D.x},${g.D.y} ${g.B.x},${g.B.y} ${g.C.x},${g.C.y}`} fill="rgba(123,97,255,0.25)" />
      {lines.map(([p, q]) => <line key={p + q} x1={g[p].x} y1={g[p].y} x2={g[q].x} y2={g[q].y} stroke={INK} strokeWidth={12} strokeLinecap="round" />)}
      {(['AB', 'BC', 'CA', 'AD'] as const).map((s) => <g key={s}>{tick(g[s[0] as K], g[s[1] as K])}</g>)}
      <path d={`M ${g.A.x} ${g.A.y} L ${e(a1)} A 110 110 0 0 ${d > 0 ? 1 : 0} ${e(a1 + d)} Z`} fill="rgba(245,159,10,0.45)" />
      <text x={g.A.x - 170} y={g.A.y - 110} fontSize={84} fontWeight={900} fill={INK} textAnchor="middle">40°</text>
      <text x={g.D.x - 30} y={g.D.y - 35} fontSize={90} fontWeight={900} fill={INK} textAnchor="middle">D</text>
      <text x={g.D.x + 240 * Math.cos(m)} y={g.D.y + 240 * Math.sin(m) + 35} fontSize={105} fontWeight={900} fill={VIO} textAnchor="middle">?</text>
    </g>
  );
};

export type { Scene };
