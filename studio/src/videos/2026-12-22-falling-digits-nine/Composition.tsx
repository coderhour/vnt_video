import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-falling-digits-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OK = C.green;
const RED = C.red;
const VIO = C.violet;
const GRN = C.primary;
const NEUT = '#b6c0da';

// ---------- helpers ----------
const show = (f: number, s: number, out?: number): React.CSSProperties => {
  const p = ease(f, s, 12);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return { opacity: p * o, transform: `translateY(${(1 - p) * 20}px)` };
};

const T: React.FC<{ x: number; y: number; tex: string; s: number; out?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, s, out, size = 72, color = C.ink, w = 1500 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.25, ...show(f, s, out) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; s: number; out?: number; size?: number; color?: string; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, s, out, size = 56, color = C.ink, w = 1000, weight = 800, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...show(f, s, out) }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={OK} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const Badge: React.FC<{ x: number; y: number; s: number; ok?: boolean; size?: number; out?: number }> = ({ x, y, s, ok, size = 56, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${p})`, opacity: o }}>{ok ? <Tick size={size} /> : <Cross size={size} />}</div>;
};

const Chip: React.FC<{ x: number; y: number; w?: number; s: number; out?: number; color?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 240, s, out, color = C.ink, bg = C.card, size = 56, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: bg, border: `5px solid ${color}`, borderRadius: 24, padding: '4px 0 6px', color: color === C.line ? C.ink : color, fontWeight: 900, fontSize: size, lineHeight: 1.15, opacity: p * o, transform: `scale(${0.8 + 0.2 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

const Fade: React.FC<{ s?: number; out?: number; children: React.ReactNode }> = ({ s = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ opacity: o, position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const TrapCard: React.FC<{ s: number; out?: number; title: string; color?: string; children?: React.ReactNode }> = ({ s, out, title, color = RED, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 120, width: 1600, height: 700, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 32, boxShadow: '0 10px 34px rgba(239,67,67,0.14)', opacity: o }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: color, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};

// ---------- digits ----------
const dcol = (d: string) => (d === '0' ? VIO : d === '9' ? GRN : C.ink);
const Digits: React.FC<{ t: string; pf?: number }> = ({ t, pf }) => {
  const f = useCurrentFrame();
  return (
    <>
      {t.split('').map((d, i) => {
        const p = pf !== undefined && i === 0 ? ease(f, pf, 10) : 1;
        return (
          <span key={i} style={{ color: dcol(d), display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * -34}px)` }}>
            {d}
          </span>
        );
      })}
    </>
  );
};

/** A falling number in a chip; x = centre. `strike` = frame the cross-out starts; `pf` = frame its first digit drops in. */
const Num: React.FC<{ x: number; y: number; t: string; s: number; out?: number; size?: number; strike?: number; pf?: number; ring?: string; ringS?: number; ringOut?: number; fromX?: number; w?: number }> = ({ x, y, t, s, out, size = 56, strike, pf, ring, ringS = 0, ringOut, fromX = 0, w }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  const W = w ?? Math.round(t.length * size * 0.6 + 50);
  const st = strike === undefined ? 0 : ease(f, strike, 8);
  const rp = ring ? ease(f, ringS, 8) * (ringOut === undefined ? 1 : 1 - ease(f, ringOut, 8)) : 0;
  return (
    <div style={{ position: 'absolute', left: x - W / 2 + (1 - p) * fromX, top: y, width: W, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: C.card, border: `4px solid ${rp > 0.1 ? ring : st > 0.5 ? RED : C.line}`, borderRadius: 20, padding: '4px 0 6px', fontWeight: 900, fontSize: size, lineHeight: 1.15, opacity: p * o * (1 - 0.35 * st), boxShadow: '0 3px 10px rgba(30,40,80,0.07)', transform: rp > 0.1 ? 'scale(1.1)' : undefined }}>
      <span style={{ textDecoration: st > 0.5 ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: 6 }}>
        <Digits t={t} pf={pf} />
      </span>
    </div>
  );
};

/** One digit tile (centre x,y). */
const Tile: React.FC<{ x: number; y: number; d: string; s: number; out?: number; size?: number; dim?: number; dashed?: boolean }> = ({ x, y, d, s, out, size = 130, dim = 0, dashed }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  const col = d === '0' ? VIO : d === '9' ? GRN : null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, background: col ?? C.card, border: `${dashed ? 5 : 4}px ${dashed ? 'dashed' : 'solid'} ${dashed ? RED : col ?? NEUT}`, color: col ? '#fff' : C.ink, fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p * o * (1 - 0.65 * dim), transform: `scale(${0.7 + 0.3 * p})`, boxShadow: '0 4px 12px rgba(30,40,80,0.1)' }}>
      {d}
    </div>
  );
};

/** A set of digits as one chip, e.g. 1 2 6. */
const SetChip: React.FC<{ x: number; y: number; d: string; s: number; out?: number; size?: number; color?: string; ringS?: number }> = ({ x, y, d, s, out, size = 56, color = VIO }) => (
  <Chip x={x} y={y} w={d.length * 48 + 56} s={s} out={out} color={color} size={size}>
    {d.split('').map((c, i) => (
      <span key={i} style={{ marginRight: i < d.length - 1 ? 16 : 0, color: dcol(c) === C.ink ? C.ink : dcol(c) }}>{c}</span>
    ))}
  </Chip>
);

/** Staircase: tile heights proportional to digit + 1. */
const Stair: React.FC<{ digits: number[]; cx: number; base: number; w?: number; gap?: number; unit?: number; s: number[]; out?: number; label?: number; zeroRed?: boolean }> = ({ digits, cx, base, w = 190, gap = 30, unit = 46, s, out, label = 100, zeroRed }) => {
  const f = useCurrentFrame();
  const n = digits.length;
  const total = n * w + (n - 1) * gap;
  return (
    <>
      {digits.map((d, i) => {
        const p = ease(f, s[i] ?? 0, 14);
        const o = out === undefined ? 1 : 1 - ease(f, out, 10);
        if (p <= 0 || o <= 0) return null;
        const h = (d + 1) * unit;
        const col = d === 0 ? VIO : d === 9 ? GRN : null;
        const x = cx - total / 2 + i * (w + gap);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: base - h * p - label, width: w, opacity: o }}>
            <div style={{ height: label, textAlign: 'center', fontSize: label * 0.95, fontWeight: 900, lineHeight: `${label}px`, color: col ?? C.ink }}>{d}</div>
            <div style={{ height: h * p, boxSizing: 'border-box', borderRadius: 18, background: col ?? '#dde3f3', border: `${zeroRed && d === 0 ? 8 : 4}px solid ${zeroRed && d === 0 ? RED : col ?? NEUT}`, boxShadow: '0 6px 16px rgba(30,40,80,0.1)' }} />
          </div>
        );
      })}
    </>
  );
};

/** "cap" bar: at most n digits. */
const Cap: React.FC<{ x: number; y: number; n: number; s: number; out?: number }> = ({ x, y, n, s, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 420, top: y, width: 840, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, opacity: o }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>≤ {n} digits</div>
      {range(n).map((i) => (
        <div key={i} style={{ width: 62, height: 62, borderRadius: 14, border: `4px dashed ${VIO}`, boxSizing: 'border-box', background: 'rgba(123,97,255,0.08)' }} />
      ))}
    </div>
  );
};

/** Equation of terms with a small label under each. */
type Term = { t: string; lab?: string; s: number };
const Eq: React.FC<{ x: number; y: number; terms: Term[]; res: { t: string; s: number; color?: string }; out?: number; size?: number }> = ({ x, y, terms, res, out, size = 96 }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  const cell = (key: string, big: string, lab: string | undefined, s: number, color?: string) => {
    const p = ease(f, s, 10);
    return (
      <div key={key} style={{ textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
        <div style={{ fontSize: size, fontWeight: 900, color: color ?? C.ink, lineHeight: 1.1 }}>{big}</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, lineHeight: 1.2, minHeight: 54 }}>{lab ?? ''}</div>
      </div>
    );
  };
  const items: React.ReactNode[] = [];
  terms.forEach((tm, i) => {
    if (i > 0) items.push(cell(`p${i}`, '+', undefined, tm.s, C.muted));
    items.push(cell(`t${i}`, tm.t, tm.lab, tm.s));
  });
  items.push(cell('eq', '=', undefined, res.s, C.muted));
  items.push(cell('res', res.t, undefined, res.s, res.color ?? GRN));
  return (
    <div style={{ position: 'absolute', left: x - 900, top: y, width: 1800, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 30, opacity: o, whiteSpace: 'nowrap' }}>{items}</div>
  );
};

const Mini: React.FC<{ vals: { v: string; s: number }[]; s: number }> = ({ vals, s }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', right: 40, top: 108, fontSize: 48, fontWeight: 900, color: C.muted, opacity: o, whiteSpace: 'nowrap' }}>
      counts: {vals.map((v, i) => (
        <span key={i} style={{ opacity: ease(f, v.s, 8), color: GRN }}>
          {i > 0 ? ' · ' : ''}
          {v.v}
        </span>
      ))}
    </div>
  );
};

// ---------- question card ----------
const CHOICES = ['29', '36', '40', '44', '48'];
const QCard: React.FC<{ x: number; y: number; w: number; size: number; s: number; children?: React.ReactNode }> = ({ x, y, w, size, s, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '28px 40px', background: C.card, borderRadius: 28, fontSize: size, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, s) }}>
      {children}
    </div>
  );
};
const QText: React.FC<{ size: number; note?: number }> = ({ size, note }) => {
  const f = useCurrentFrame();
  return (
    <>
      <span>How many positive whole numbers less than 10,000 have digits that strictly decrease from left to right, and are divisible by 9?</span>
      <div style={{ fontSize: size * 0.86, color: VIO, opacity: note === undefined ? 1 : ease(f, note, 10) }}>(One-digit numbers count.)</div>
    </>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; start?: (i: number) => number; gap?: number }> = ({ x, y, w, size, start, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: C.card, border: `6px solid transparent`, borderRadius: 22, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// =============== scenes ===============
const Intro: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <Stair digits={[9, 5, 4]} cx={620} base={800} w={190} gap={30} unit={46} s={[2, 16, 30]} />
      <Chip x={1440} y={330} w={420} s={l(0, 0.5)} color={GRN} size={72}>÷ 9 ✓</Chip>
      <Lab x={1440} y={450} s={l(0, 0.6)} size={56} color={C.ink} w={640}>9 + 5 + 4 = 18</Lab>
      <Lab x={960} y={140} s={l(0, 0.8)} size={84} weight={900} color={VIO} w={1700}>How many under 10,000?</Lab>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <Stair digits={[9, 5, 4]} cx={620} base={800} w={190} gap={30} unit={46} s={[-100, -100, -100]} out={l(1, 0.02)} />
      <QCard x={150} y={110} w={1620} size={60} s={l(1, 0.02)}>
        <QText size={60} note={l(3, 0.02)} />
      </QCard>
      <ChoiceRow x={160} y={600} w={1600} size={84} start={(i) => l(3, 0.18 + i * 0.15)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <Lab x={960} y={125} s={l(0, 0.05)} size={56} weight={900} color={VIO} w={1700}>strictly decreasing → no repeats</Lab>
      <Num x={720} y={215} t="954" s={l(0, 0.45)} size={64} />
      <Badge x={860} y={248} s={l(0, 0.55)} ok size={56} />
      <Num x={1100} y={215} t="955" s={l(0, 0.7)} size={64} strike={l(0, 0.78)} />
      <Badge x={1250} y={248} s={l(0, 0.8)} size={56} />
      <Lab x={960} y={375} s={l(1, 0.05)} size={56} weight={900} color={VIO} w={1700}>less than 10,000 → 1, 2, 3 or 4 digits</Lab>
      {['□', '□□', '□□□', '□□□□'].map((b, i) => (
        <Chip key={i} x={520 + i * 300} y={465} w={240} s={l(1, 0.4 + i * 0.1)} color={GRN} size={64}>{b}</Chip>
      ))}
      <Lab x={960} y={625} s={l(2, 0.05)} size={56} weight={900} color={VIO} w={1750}>divisible by 9 ⇔ digit sum is a multiple of 9</Lab>
      <T x={960} y={715} s={l(2, 0.5)} size={84} tex={'954:\\; 9 + 5 + 4 = 18 = 2 \\times 9'} w={1500} />
      <Badge x={1640} y={750} s={l(2, 0.75)} ok size={64} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={130} w={1000} size={46} s={0}>
      <QText size={46} />
    </QCard>
    <ChoiceRow x={70} y={640} w={1000} size={60} gap={14} />
    <Countdown scene={scene} seconds={5} x={1480} y={470} tick={TICK} />
  </>
);

// ---------- sol1-key ----------
const Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const k = ease(f, l(1, 0.05), 16);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  return (
    <>
      <Tile x={lerp(520, 640)} y={lerp(430, 300)} d="5" s={l(0, 0.45)} />
      <Tile x={lerp(760, 480)} y={lerp(310, 260)} d="9" s={l(0, 0.6)} />
      <Tile x={lerp(640, 800)} y={lerp(540, 340)} d="4" s={l(0, 0.78)} />
      <Num x={1300} y={230} t="459" s={l(1, 0.3)} size={64} strike={l(1, 0.4)} />
      <Num x={1300} y={330} t="549" s={l(1, 0.45)} size={64} strike={l(1, 0.55)} />
      <Lab x={1300} y={450} s={l(1, 0.72)} size={60} weight={900} color={GRN} w={800}>1 set = 1 number</Lab>
      <Tile x={400} y={650} d="9" s={l(2, 0.15)} />
      <Tile x={560} y={650} d="0" s={l(2, 0.3)} />
      <Lab x={780} y={612} s={l(2, 0.38)} size={72} weight={900} w={300}>= 90</Lab>
      <Tile x={1150} y={650} d="0" s={l(2, 0.58)} />
      <Badge x={1150} y={650} s={l(2, 0.72)} size={90} />
      <Lab x={1520} y={618} s={l(2, 0.72)} size={56} weight={900} color={RED} w={500}>not positive</Lab>
    </>
  );
};

// ---------- sol1-short ----------
const CX = [250, 720, 1190, 1660];
const Short: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const NUMS = ['90', '81', '72', '63', '54'];
  return (
    <>
      {['1 digit', '2 digits', '3 digits', '4 digits'].map((h, i) => (
        <Lab key={h} x={CX[i]} y={125} s={l(0, 0.05 + i * 0.03)} size={56} weight={900} color={i < 2 ? C.ink : C.muted} w={440}>{h}</Lab>
      ))}
      <Chip x={CX[0]} y={200} w={200} s={l(0, 0.75)} color={VIO} size={48}>sum 9</Chip>
      <Num x={CX[0]} y={290} t="9" s={l(0, 0.55)} size={64} w={110} />
      <Lab x={CX[0]} y={600} s={l(0, 0.85)} size={72} weight={900} color={GRN} w={400}>= 1</Lab>
      <Lab x={CX[1]} y={400} s={l(1, 0.4)} out={l(2, 0)} size={52} weight={800} color={RED} w={440}>9 + 9 = 18</Lab>
      <Lab x={CX[1]} y={470} s={l(1, 0.5)} out={l(2, 0)} size={52} weight={900} color={RED} w={440}>✗ repeat</Lab>
      <Chip x={CX[1]} y={200} w={200} s={l(1, 0.1)} color={VIO} size={48}>sum 9</Chip>
      {NUMS.map((n, i) => (
        <Num key={n} x={CX[1]} y={290 + i * 84} t={n} s={l(2, 0.08 + i * 0.12)} size={60} w={170} />
      ))}
      <Lab x={CX[1]} y={730} s={l(2, 0.8)} size={72} weight={900} color={GRN} w={400}>= 5</Lab>
    </>
  );
};

// ---------- sol1-three ----------
const Three: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const A1 = ['810', '720', '630', '540'];
  const A2 = ['621', '531', '432'];
  const B1 = ['981', '972', '963', '954'];
  const B2 = ['873', '864', '765'];
  const X = { a1: 330, a2: 560, b1: 1180, b2: 1410 };
  const row = (i: number) => 335 + i * 84;
  return (
    <>
      <Lab x={760} y={125} s={l(0, 0.2)} out={l(1, 0)} size={60} weight={900} color={RED} w={900}>9 + 9 + 9 = 27 ✗</Lab>
      <Mini s={l(0, 0.1)} vals={[{ v: '1', s: -100 }, { v: '5', s: -100 }]} />
      <Chip x={450} y={190} w={240} s={l(1, 0.02)} color={VIO} size={56}>sum 9</Chip>
      <Lab x={X.a1} y={265} s={l(1, 0.1)} size={44} color={C.muted} w={220}>with a 0</Lab>
      <Lab x={X.a2} y={265} s={l(2, 0.02)} size={44} color={C.muted} w={220}>no 0</Lab>
      {A1.map((n, i) => <Num key={n} x={X.a1} y={row(i)} t={n} s={l(1, 0.25 + i * 0.16)} size={56} w={160} />)}
      {A2.map((n, i) => <Num key={n} x={X.a2} y={row(i)} t={n} s={l(2, 0.1 + i * 0.2)} size={56} w={160} />)}
      <Lab x={450} y={680} s={l(2, 0.82)} size={64} weight={900} color={GRN} w={400}>= 7</Lab>
      <Chip x={1295} y={190} w={260} s={l(3, 0.02)} color={VIO} size={56}>sum 18</Chip>
      <Lab x={X.b1} y={265} s={l(3, 0.1)} size={44} color={C.muted} w={220}>with a 9</Lab>
      <Lab x={X.b2} y={265} s={l(4, 0.02)} size={44} color={C.muted} w={220}>no 9</Lab>
      {B1.map((n, i) => <Num key={n} x={X.b1} y={row(i)} t={n} s={l(3, 0.28 + i * 0.16)} size={56} w={160} />)}
      {B2.map((n, i) => <Num key={n} x={X.b2} y={row(i)} t={n} s={l(4, 0.1 + i * 0.2)} size={56} w={160} />)}
      <Lab x={1295} y={680} s={l(4, 0.62)} size={64} weight={900} color={GRN} w={400}>= 7</Lab>
      <Lab x={960} y={745} s={l(4, 0.8)} size={60} weight={900} color={GRN} w={1200}>7 + 7 = 14 numbers</Lab>
    </>
  );
};

// ---------- sol1-four ----------
const Four: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const S9 = ['6210', '5310', '4320'];
  const S27 = ['9873', '9864', '9765'];
  const rowY = (i: number) => 340 + i * 105;
  return (
    <>
      <Lab x={760} y={125} s={l(0, 0.3)} size={60} weight={900} color={RED} w={900}>9 + 8 + 7 + 6 = 30 &lt; 36</Lab>
      <Mini s={l(0, 0.1)} vals={[{ v: '1', s: -100 }, { v: '5', s: -100 }, { v: '14', s: -100 }]} />
      <Chip x={250} y={210} w={240} s={l(1, 0.02)} color={VIO} size={56}>sum 9</Chip>
      {S9.map((n, i) => <Num key={n} x={250} y={rowY(i)} t={n} s={l(1, 0.3 + i * 0.2)} size={60} w={200} />)}
      <Chip x={640} y={210} w={260} s={l(2, 0.02)} color={VIO} size={56}>sum 27</Chip>
      {S27.map((n, i) => <Num key={n} x={640} y={rowY(i)} t={n} s={l(2, 0.3 + i * 0.2)} size={60} w={200} />)}
      <Chip x={1420} y={210} w={260} s={l(3, 0.02)} color={VIO} size={56}>sum 18</Chip>
      {['9', '8', '7', '6'].map((d, i) => (
        <div key={d}>
          <Lab x={1060} y={rowY(i) + 2} s={l(3, 0.25 + i * 0.12)} size={60} weight={900} color={dcol(d) === C.ink ? C.ink : dcol(d)} w={160}>{d}…</Lab>
          <Fade s={l(3, 0.25 + i * 0.12)}>
            <div style={{ position: 'absolute', left: 1160, top: rowY(i) + 4, width: 640, height: 70, borderRadius: 20, border: `4px dashed ${NEUT}`, boxSizing: 'border-box' }} />
          </Fade>
        </div>
      ))}
    </>
  );
};

// ---------- sol1-eighteen ----------
const Eighteen: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const ROWS: { d: string; nums: string[]; line: number }[] = [
    { d: '9', nums: ['9810', '9720', '9630', '9540', '9621', '9531', '9432'], line: 0 },
    { d: '8', nums: ['8730', '8640', '8721', '8631', '8541', '8532'], line: 1 },
    { d: '7', nums: ['7650', '7641', '7632', '7542'], line: 2 },
    { d: '6', nums: ['6543'], line: 3 },
  ];
  const ry = (i: number) => 125 + i * 100;
  const out6 = l(6, 0);
  return (
    <>
      <Fade out={out6}>
        {ROWS.map((r, i) => (
          <div key={r.d}>
            <Lab x={110} y={ry(i) + 2} s={l(r.line, 0.04)} size={60} weight={900} color={dcol(r.d) === C.ink ? C.ink : dcol(r.d)} w={160}>{r.d}…</Lab>
            {r.nums.map((n, k) => (
              <Num key={n} x={330 + k * 205} y={ry(i)} t={n} s={l(r.line, 0.12 + k * (r.line === 0 ? 0.08 : 0.1))} size={56} w={185} fromX={r.line === 0 ? -120 : 0} pf={r.line === 0 ? l(0, 0.12 + k * 0.08) + 8 : undefined} />
            ))}
            <Lab x={1780} y={ry(i) + 2} s={l(r.line, 0.78)} size={64} weight={900} color={GRN} w={160}>{r.nums.length}</Lab>
          </div>
        ))}
        <Num x={330} y={ry(4) + 10} t="5432" s={l(3, 0.62)} size={56} w={185} strike={l(3, 0.72)} />
        <Lab x={1010} y={ry(4) + 12} s={l(3, 0.75)} size={50} weight={800} color={RED} w={1000}>5 + 4 + 3 + 2 = 14 &lt; 18 ✗</Lab>
      </Fade>
      <Eq x={960} y={650} out={l(5, 0)} size={84} terms={[{ t: '7', lab: '9…', s: l(4, 0.1) }, { t: '6', lab: '8…', s: l(4, 0.3) }, { t: '4', lab: '7…', s: l(4, 0.5) }, { t: '1', lab: '6…', s: l(4, 0.7) }]} res={{ t: '18', s: l(4, 0.85) }} />
      <Eq x={960} y={650} out={out6} size={84} terms={[{ t: '3', lab: 'sum 9', s: l(5, 0.1) }, { t: '18', lab: 'sum 18', s: l(5, 0.35) }, { t: '3', lab: 'sum 27', s: l(5, 0.6) }]} res={{ t: '24', s: l(5, 0.8) }} />
      {/* the answer */}
      <Fade s={out6 + 4}>
        <Eq x={960} y={230} size={110} terms={[{ t: '1', lab: '1 digit', s: l(6, 0.08) }, { t: '5', lab: '2 digits', s: l(6, 0.22) }, { t: '14', lab: '3 digits', s: l(6, 0.36) }, { t: '24', lab: '4 digits', s: l(6, 0.5) }]} res={{ t: '44', s: l(6, 0.72), color: OK }} />
      </Fade>
      <Lab x={960} y={560} s={l(6, 0.75)} size={110} weight={900} color={OK} w={1000}>44 (D)</Lab>
      <Badge x={1310} y={610} s={l(6, 0.8)} ok size={90} />
      <Chime start={l(6, 0.93)} />
    </>
  );
};

// ---------- sol2-free ----------
const SLOT = { '9': 700, '8': 860, '1': 1020, '0': 1180 } as const;
const MX = (v: number) => 360 + (v / 27) * 1200;
const Free: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const out2 = l(2, 0);
  const v = 9 + 9 * ease(f, l(1, 0.62), 18);
  const mk = ease(f, l(0, 0.4), 10) * (1 - ease(f, out2, 10));
  const mv = ease(f, l(2, 0.05), 20); // tiles flying to the tray
  const flyX = (d: '9' | '0', to: number) => SLOT[d] + (to - SLOT[d]) * mv;
  const flyY = (to: number) => 300 + (to - 300) * mv;
  return (
    <>
      <Tile x={SLOT['8']} y={300} d="8" s={l(0, 0.3)} out={out2 + 6} />
      <Tile x={SLOT['1']} y={300} d="1" s={l(0, 0.36)} out={out2 + 6} />
      <Tile x={flyX('0', 330)} y={flyY(430)} d="0" s={l(1, 0.12)} />
      <Tile x={flyX('9', 570)} y={flyY(430)} d="9" s={l(1, 0.6)} />
      <Fade out={out2}>
        <Lab x={960} y={440} s={l(0, 0.5)} out={l(1, 0.1)} size={64} weight={900} w={900}>8 + 1 = 9 ✓</Lab>
        <Lab x={960} y={440} s={l(1, 0.14)} out={l(1, 0.58)} size={64} weight={900} w={900} color={VIO}>8 + 1 + 0 = 9 ✓</Lab>
        <Lab x={960} y={440} s={l(1, 0.62)} size={64} weight={900} w={1100} color={GRN}>9 + 8 + 1 + 0 = 18 ✓</Lab>
        <div style={{ position: 'absolute', left: 360, top: 628, width: 1200, height: 22, borderRadius: 11, background: C.line, opacity: mk }} />
        {[0, 9, 18, 27].map((t) => (
          <div key={t} style={{ opacity: mk }}>
            <div style={{ position: 'absolute', left: MX(t) - 5, top: 618, width: 10, height: 42, background: t ? GRN : C.muted, borderRadius: 5 }} />
            <div style={{ position: 'absolute', left: MX(t) - 60, top: 672, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: t ? GRN : C.muted }}>{t}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: MX(v) - 34, top: 605, width: 68, height: 68, borderRadius: 34, background: VIO, border: '6px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', opacity: mk }} />
        <div style={{ position: 'absolute', left: MX(v) - 150, top: 530, width: 300, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: mk }}>sum {v < 13.5 ? 9 : 18}</div>
      </Fade>
      {/* tray + core box */}
      <Fade s={l(2, 0.0)}>
        <div style={{ position: 'absolute', left: 140, top: 250, width: 620, height: 310, borderRadius: 30, border: `5px solid ${VIO}`, background: 'rgba(123,97,255,0.07)', boxSizing: 'border-box' }} />
        <Lab x={450} y={262} s={l(2, 0.15)} size={56} weight={900} color={VIO} w={560}>free digits</Lab>
        <div style={{ position: 'absolute', left: 860, top: 250, width: 920, height: 310, borderRadius: 30, border: `5px solid ${GRN}`, background: 'rgba(12,194,129,0.06)', boxSizing: 'border-box' }} />
        <Lab x={1320} y={262} s={l(2, 0.6)} size={56} weight={900} color={GRN} w={880}>core: digits 1 – 8</Lab>
      </Fade>
      {range(8).map((i) => (
        <Tile key={i} x={920 + 100 * i + 50} y={450} d={String(i + 1)} s={l(2, 0.62 + i * 0.03)} size={84} />
      ))}
    </>
  );
};

// ---------- sol2-cores ----------
const Cores: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const PAIRS = ['18', '27', '36', '45'];
  const TRIPLES = ['126', '135', '234', '378', '468', '567'];
  const FOURS = ['8721', '8631', '8541', '8532', '7641', '7632', '7542', '6543'];
  return (
    <>
      <Lab x={960} y={118} s={l(0, 0.1)} size={60} weight={900} color={GRN} w={1500}>core sum: 0, 9 or 18</Lab>
      <Lab x={960} y={196} s={l(0, 0.55)} size={52} weight={800} color={RED} w={1500}>8 + 7 + 6 + 5 = 26 &lt; 27</Lab>
      <Chip x={500} y={290} w={700} s={l(1, 0.05)} color={GRN} size={52}>empty core: 1</Chip>
      <Chip x={1380} y={290} w={700} s={l(1, 0.2)} color={C.muted} size={52}>singles: none</Chip>
      <Lab x={250} y={405} s={l(1, 0.36)} size={52} weight={900} color={VIO} w={380}>pairs (4)</Lab>
      {PAIRS.map((p, i) => <SetChip key={p} x={640 + 215 * i} y={400} d={p} s={l(1, 0.58 + i * 0.1)} size={56} />)}
      <Lab x={250} y={525} s={l(2, 0.04)} size={52} weight={900} color={VIO} w={380}>triples (6)</Lab>
      {TRIPLES.map((p, i) => <SetChip key={p} x={620 + 230 * i} y={520} d={p} s={l(2, 0.2 + i * 0.13)} size={56} />)}
      <Lab x={960} y={640} s={l(3, 0.04)} size={52} weight={900} color={VIO} w={1000}>4-digit cores (8)</Lab>
      {FOURS.map((n, i) => (
        <Num key={n} x={210 + 215 * i} y={715} t={n} s={l(3, 0.28 + i * 0.06)} size={56} w={190} ring={VIO} ringS={l(3, 0.45)} ringOut={l(3, 0.65)} />
      ))}
    </>
  );
};

// ---------- sol2-add ----------
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const out4 = l(4, 0);
  const p5 = ease(f, l(5, 0.05), 12);
  return (
    <>
      <Cap x={960} y={105} n={4} s={l(0, 0.3)} out={out4} />
      <Fade out={out4}>
        <SetChip x={230} y={230} d="18" s={l(1, 0.12)} />
        {['81', '810', '981', '9810'].map((n, i) => <Num key={n} x={520 + i * 190} y={230} t={n} s={l(1, 0.25 + i * 0.12)} size={56} w={n.length * 34 + 56} />)}
        <T x={1500} y={218} s={l(1, 0.78)} size={72} tex={'4 \\times 4 = 16'} w={500} />
        <SetChip x={260} y={350} d="126" s={l(2, 0.12)} />
        {['621', '6210', '9621'].map((n, i) => <Num key={n} x={560 + i * 200} y={350} t={n} s={l(2, 0.25 + i * 0.14)} size={56} w={n.length * 34 + 56} />)}
        <T x={1500} y={338} s={l(2, 0.75)} size={72} tex={'6 \\times 3 = 18'} w={500} />
        <Num x={260} y={470} t="8721" s={l(3, 0.05)} size={56} w={190} />
        <T x={1500} y={458} s={l(3, 0.22)} size={72} tex={'8 \\times 1 = 8'} w={500} />
        <Chip x={260} y={590} w={230} s={l(3, 0.4)} color={C.muted} size={52}>empty</Chip>
        <Num x={520} y={590} t="9" s={l(3, 0.55)} size={56} w={90} />
        <Num x={670} y={590} t="90" s={l(3, 0.65)} size={56} w={120} />
        <Num x={820} y={590} t="0" s={l(3, 0.75)} size={56} w={90} strike={l(3, 0.8)} />
        <T x={1500} y={578} s={l(3, 0.85)} size={72} tex={'= 2'} w={500} />
      </Fade>
      <Eq x={960} y={250} out={l(5, 0)} size={100} terms={[{ t: '2', lab: 'empty core', s: l(4, 0.05) }, { t: '16', lab: 'pairs', s: l(4, 0.22) }, { t: '18', lab: 'triples', s: l(4, 0.4) }, { t: '8', lab: '4-digit cores', s: l(4, 0.55) }]} res={{ t: '44', s: l(4, 0.72), color: OK }} />
      <Badge x={780} y={540} s={l(4, 0.8)} ok size={80} out={l(5, 0)} />
      <Lab x={1160} y={500} s={l(4, 0.82)} out={l(5, 0)} size={64} weight={900} color={GRN} w={800}>matches Solution 1</Lab>
      <Chime start={l(4, 0.9)} />
      <div style={{ position: 'absolute', left: 260, top: 200, width: 1400, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 32, padding: '30px 40px', textAlign: 'center', fontSize: 66, fontWeight: 900, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', opacity: p5, transform: `translateY(${(1 - p5) * 20}px)` }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginBottom: 16 }}>
          {['0', '9'].map((d) => (
            <div key={d} style={{ width: 110, height: 110, borderRadius: 20, background: d === '0' ? VIO : GRN, color: '#fff', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
          ))}
        </div>
        digits that don't change the test:
        <div style={{ color: GRN }}>set aside, add back last</div>
      </div>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const FOURS = ['8721', '8631', '8541', '8532', '7641', '7632', '7542', '6543'];
  return (
    <>
      {/* A */}
      <TrapCard s={l(0, 0.02)} out={l(1, 0)} title="A   29" />
      <T x={960} y={250} s={l(0, 0.2)} out={l(1, 0)} size={96} tex={'44 - 15 = 29'} />
      {['90', '810', '6210', '9810'].map((n, i) => (
        <Num key={n} x={560 + i * 280} y={420} t={n} s={l(0, 0.5 + i * 0.07)} out={l(1, 0)} size={64} strike={l(0, 0.8)} w={n.length * 38 + 60} />
      ))}
      <Lab x={960} y={570} s={l(0, 0.85)} out={l(1, 0)} size={64} weight={900} color={RED} w={1300}>15 numbers end in 0</Lab>
      {/* B */}
      <TrapCard s={l(1, 0.02)} out={l(2, 0)} title="B   36" />
      <T x={960} y={250} s={l(1, 0.2)} out={l(2, 0)} size={96} tex={'44 - 8 = 36'} />
      {FOURS.map((n, i) => (
        <Num key={n} x={530 + (i % 4) * 285} y={400 + Math.floor(i / 4) * 100} t={n} s={l(1, 0.4 + i * 0.05)} out={l(2, 0)} size={60} w={210} ring={RED} ringS={l(1, 0.4 + i * 0.05)} />
      ))}
      <Lab x={960} y={640} s={l(1, 0.8)} out={l(2, 0)} size={60} weight={900} color={RED} w={1300}>the eight 4-digit cores, skipped</Lab>
      {/* C */}
      <TrapCard s={l(2, 0.02)} out={l(3, 0)} title="C   40" />
      <T x={960} y={250} s={l(2, 0.15)} out={l(3, 0)} size={96} tex={'44 - 4 = 40'} />
      <Lab x={960} y={400} s={l(2, 0.3)} out={l(3, 0)} size={60} weight={900} color={RED} w={1300}>a pair takes 0 or 9, never both</Lab>
      {['9810', '9720', '9630', '9540'].map((n, i) => (
        <Num key={n} x={560 + i * 270} y={540} t={n} s={l(2, 0.62 + i * 0.07)} out={l(3, 0)} size={64} w={210} strike={l(2, 0.9)} />
      ))}
      <Lab x={960} y={660} s={l(2, 0.85)} out={l(3, 0)} size={56} weight={900} color={RED} w={1300}>these four are lost</Lab>
      {/* E */}
      <TrapCard s={l(3, 0.02)} title="E   48" />
      <T x={960} y={250} s={l(3, 0.15)} size={96} tex={'48 > 44'} />
      <Lab x={960} y={390} s={l(3, 0.45)} size={60} weight={900} color={RED} w={1300}>4 extras would break a rule</Lab>
      <Chip x={700} y={500} w={400} s={l(3, 0.62)} color={RED} size={56}>a repeat</Chip>
      <Chip x={1220} y={500} w={440} s={l(3, 0.7)} color={RED} size={56}>a 5th digit</Chip>
      <Chip x={960} y={640} w={560} s={l(3, 0.82)} color={OK} size={72}>D   44 ✓</Chip>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ size: number }> = ({ size }) => (
  <span>
    Strictly falling digits, divisible by 9, under <span style={{ color: VIO, fontSize: size * 1.2 }}>100,000</span> (up to 5 digits).
  </span>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={190} y={180} w={1540} size={72} s={at(scene, 0, 0.05)}>
      <VQ size={72} />
    </QCard>
    <Cap x={960} y={580} n={5} s={at(scene, 0, 0.5)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={200} w={1000} size={56} s={0}>
      <VQ size={56} />
    </QCard>
    <Cap x={580} y={590} n={5} s={0} />
    <Countdown scene={scene} seconds={5} x={1470} y={470} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAns: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const rowsOut = l(3, 0);
  const l3Out = l(4, 0.38);
  const LEFT = new Set(['1', '2', '6']);
  return (
    <>
      <Fade out={rowsOut}>
        <Chip x={260} y={125} w={230} s={l(0, 0.35)} color={C.muted} size={52}>empty</Chip>
        <Num x={520} y={125} t="9" s={l(0, 0.5)} size={56} w={90} />
        <Num x={670} y={125} t="90" s={l(0, 0.6)} size={56} w={120} />
        <T x={1150} y={113} s={l(0, 0.75)} size={72} tex={'= 2'} w={400} />
        <SetChip x={230} y={250} d="18" s={l(1, 0.1)} />
        {['81', '810', '981', '9810'].map((n, i) => <Num key={n} x={520 + i * 190} y={250} t={n} s={l(1, 0.2 + i * 0.05)} size={56} w={n.length * 34 + 56} />)}
        <T x={1500} y={238} s={l(1, 0.4)} size={72} tex={'4 \\times 4 = 16'} w={500} />
        <SetChip x={260} y={370} d="126" s={l(1, 0.5)} />
        {['621', '6210', '9621', '96210'].map((n, i) => <Num key={n} x={560 + i * 215} y={370} t={n} s={l(1, 0.58 + i * 0.07)} size={56} w={n.length * 34 + 56} />)}
        <T x={1560} y={358} s={l(1, 0.88)} size={72} tex={'6 \\times 4 = 24'} w={500} />
        <Num x={260} y={490} t="8721" s={l(2, 0.1)} size={56} w={190} />
        {['8721', '87210', '98721'].map((n, i) => <Num key={n} x={560 + i * 215} y={490} t={n} s={l(2, 0.25 + i * 0.1)} size={56} w={n.length * 34 + 56} />)}
        <T x={1560} y={478} s={l(2, 0.7)} size={72} tex={'8 \\times 3 = 24'} w={500} />
      </Fade>
      <Fade s={l(3, 0.0)} out={l3Out}>
        <T x={960} y={330} s={l(3, 0.2)} size={84} tex={'1 + 2 + \\cdots + 8 = 36'} w={1500} />
        <Lab x={960} y={455} s={l(3, 0.5)} size={56} weight={800} color={C.ink} w={1700}>leave out 3 digits adding to 9 or 18</Lab>
        <Num x={960} y={560} t="87543" s={l(3, 0.78)} size={72} w={300} />
        <Lab x={1450} y={570} s={l(3, 0.82)} size={56} weight={900} color={GRN} w={500}>sum 27 ✓</Lab>
        <Lab x={480} y={570} s={l(3, 0.82)} size={52} weight={800} color={RED} w={500}>left out 1 2 6</Lab>
      </Fade>
      {range(8).map((i) => (
        <Tile key={i} x={360 + 150 * i + 75} y={190} d={String(i + 1)} s={l(3, 0.05 + i * 0.02)} out={l3Out} size={110} dim={LEFT.has(String(i + 1)) ? ease(useCurrentFrame(), l(3, 0.74), 10) : 0} dashed={LEFT.has(String(i + 1)) && useCurrentFrame() > l(3, 0.74)} />
      ))}
      <Chip x={960} y={650} w={400} s={l(4, 0.05)} out={l3Out} color={GRN} size={60}>6 cores</Chip>
      <Eq x={960} y={230} size={90} terms={[{ t: '2', lab: 'empty', s: l(4, 0.42) }, { t: '16', lab: 'pairs', s: l(4, 0.5) }, { t: '24', lab: 'triples', s: l(4, 0.58) }, { t: '24', lab: '4-digit', s: l(4, 0.66) }, { t: '6', lab: '5-digit', s: l(4, 0.74) }]} res={{ t: '72', s: l(4, 0.86), color: OK }} />
      <Badge x={960} y={560} s={l(4, 0.9)} ok size={100} />
      <Chime start={l(4, 0.95)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const card = (y: number, s: number, color: string, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 30, padding: '22px 30px', textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, s) }}>{children}</div>
  );
  const sq = (d: string) => (
    <span key={d} style={{ display: 'inline-flex', width: 90, height: 90, borderRadius: 18, alignItems: 'center', justifyContent: 'center', color: d === '0' ? '#fff' : d === '9' ? '#fff' : C.ink, background: d === '0' ? VIO : d === '9' ? GRN : C.card, border: `4px solid ${d === '0' ? VIO : d === '9' ? GRN : NEUT}`, fontSize: 60 }}>{d}</span>
  );
  return (
    <>
      {card(120, l(0, 0.1), VIO, (
        <>
          <div>Falling digits: count digit <span style={{ color: VIO }}>SETS</span></div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 14 }}>
            {['4', '5', '9'].map(sq)}
            <span style={{ margin: '0 14px' }}>→</span>
            <span style={{ fontSize: 84 }}><Digits t="954" /></span>
          </div>
        </>
      ))}
      {card(470, l(1, 0.1), GRN, (
        <>
          <div>Free digits 0 and 9:</div>
          <div style={{ color: GRN }}>set aside, add back if they fit</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 14 }}>{['0', '9'].map(sq)}</div>
        </>
      ))}
      <SignOff start={l(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-key': Key,
  'sol1-short': Short,
  'sol1-three': Three,
  'sol1-four': Four,
  'sol1-eighteen': Eighteen,
  'sol2-free': Free,
  'sol2-cores': Cores,
  'sol2-add': Add,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the staircase 9 8 1 0 (heights ∝ digit + 1), the 0 tile outlined red with "?", a "÷ 9" pill. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="z" style={{ color: RED }}>Zero</span>, 'Counts', 'Too?']}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Stair digits={[9, 8, 1, 0]} cx={270} base={590} w={130} gap={14} unit={40} s={[-100, -100, -100, -100]} label={130} zeroRed />
      <div style={{ position: 'absolute', left: 568, top: 400, fontSize: 130, fontWeight: 900, color: RED, lineHeight: 1 }}>?</div>
      <div style={{ position: 'absolute', right: 0, top: 0, background: VIO, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 78, fontWeight: 900 }}>÷ 9</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
