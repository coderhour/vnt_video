import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-second-minute-hands';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // minute hand
const VIO = C.violet; // second hand
const HOUR = '#9aa0a6'; // hour hand
const ORANGE = '#f59e0b';
const GREY = '#c9cfdb';

// ---------- numbers (same as verify.py) ----------
const T_MEET = 3600 / 59; // seconds after noon of the first meeting (about 61.02)
const clampv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const rad = (a: number) => (a * Math.PI) / 180;
const tipAt = (cx: number, cy: number, L: number, a: number): Pt => [cx + L * Math.sin(rad(a)), cy - L * Math.cos(rad(a))];

// ---------- small drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; dash?: string; o?: number; p?: number }> = ({ a, b, color, w = 7, dash, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

/** Red cross (trap marks are shapes, not just colour). */
const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => <rect x={x} y={y} width={w} height={h} rx={26} fill={C.card} opacity={o} />;

// ---------- HTML rows ----------
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 56, color, end }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), ...(end !== undefined && { opacity: ease(f, start, 10) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Dot: React.FC<{ c: string; d?: number }> = ({ c, d = 28 }) => <span style={{ display: 'inline-block', width: d, height: d, borderRadius: '50%', background: c }} />;

// ---------- the clock ----------
const fmtTime = (t: number) => {
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = Math.floor(t % 60);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

type ClockProps = {
  cx: number;
  cy: number;
  R: number;
  t?: number; // seconds after noon: drives all three hands
  s?: number; // angle overrides (degrees, clockwise from 12)
  m?: number;
  h?: number;
  showS?: boolean;
  showM?: boolean;
  hourO?: number;
  hourColor?: string;
  nums?: boolean;
  o?: number;
  haloS?: number;
  haloM?: number;
  glow?: number; // glow on the minute-hand tip (hands coincide)
  wedge?: number; // degrees, from the minute hand clockwise
};

const Clock: React.FC<ClockProps> = ({ cx, cy, R, t = 0, s, m, h, showS = true, showM = true, hourO = 0.35, hourColor = HOUR, nums = true, o = 1, haloS = 0, haloM = 0, glow = 0, wedge = 0 }) => {
  const k = Math.max(R / 300, 0.5);
  const aS = s ?? 6 * t;
  const aM = m ?? 0.1 * t;
  const aH = h ?? t / 120;
  const hand = (a: number, L: number, w: number, color: string, op = 1, tail = 0.12) => {
    const p = tipAt(cx, cy, L, a);
    const q = tipAt(cx, cy, -tail * L, a);
    return <line x1={q[0]} y1={q[1]} x2={p[0]} y2={p[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />;
  };
  const tipM = tipAt(cx, cy, 0.75 * R, aM);
  const wr = 0.55 * R;
  const w0 = tipAt(cx, cy, wr, aM);
  const w1 = tipAt(cx, cy, wr, aM + wedge);
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={R} fill={C.card} stroke={C.ink} strokeWidth={9 * k} />
      {Array.from({ length: 60 }, (_, i) => {
        const long = i % 5 === 0;
        const a = tipAt(cx, cy, R * 0.96, i * 6);
        const b = tipAt(cx, cy, R * (long ? 0.88 : 0.92), i * 6);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.ink} strokeWidth={(long ? 6 : 3) * k} strokeLinecap="round" opacity={0.8} />;
      })}
      {nums &&
        Array.from({ length: 12 }, (_, i) => {
          const p = tipAt(cx, cy, R * 0.76, (i + 1) * 30);
          return <Lbl key={i} p={p} text={String(i + 1)} size={Math.max(48, R * 0.17)} weight={800} />;
        })}
      {wedge > 0.2 &&
        (wedge >= 359.5 ? (
          <circle cx={cx} cy={cy} r={wr} fill={VIO} opacity={0.14} />
        ) : (
          <path d={`M ${cx} ${cy} L ${w0[0]} ${w0[1]} A ${wr} ${wr} 0 ${wedge > 180 ? 1 : 0} 1 ${w1[0]} ${w1[1]} Z`} fill={VIO} opacity={0.18} />
        ))}
      {hourO > 0 && hand(aH, 0.5 * R, 13 * k, hourColor, hourO, 0.1)}
      {showM && haloM > 0 && hand(aM, 0.75 * R, 34 * k, ORANGE, 0.45 * haloM)}
      {showS && haloS > 0 && hand(aS, 0.9 * R, 30 * k, ORANGE, 0.45 * haloS)}
      {showM && hand(aM, 0.75 * R, 14 * k, GREEN)}
      {showS && hand(aS, 0.9 * R, 6 * k, VIO, 1, 0.18)}
      {glow > 0 && (
        <g opacity={glow}>
          <circle cx={tipM[0]} cy={tipM[1]} r={46 * k + 8} fill={ORANGE} opacity={0.3} />
          <circle cx={tipM[0]} cy={tipM[1]} r={46 * k + 8} fill="none" stroke={ORANGE} strokeWidth={6} />
        </g>
      )}
      <circle cx={cx} cy={cy} r={15 * k} fill={C.ink} />
    </g>
  );
};

const Readout: React.FC<{ x: number; y: number; t: number; size?: number; o?: number; text?: string }> = ({ x, y, t, size = 52, o = 1, text }) => (
  <div style={{ position: 'absolute', left: x - 150, top: y, width: 300, textAlign: 'center', fontSize: size, fontWeight: 900, color: C.muted, fontVariantNumeric: 'tabular-nums', opacity: o }}>{text ?? fmtTime(t)}</div>
);

const ChoiceVals = ['707', '708', '709', '719', '720'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number }> = ({ x, y, start, pulse, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {ChoiceVals.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * clampv((f - pulse(i)) / 26, 0, 1)) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 20px', display: 'flex', alignItems: 'center', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: 38, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** Noon-to-midnight bar. `open` highlights the interval strictly between the ends. */
const TimeBar: React.FC<{ x1: number; x2: number; y: number; o?: number; cross?: number; open?: number; labels?: boolean; lsize?: number }> = ({ x1, x2, y, o = 1, cross = 0, open = 0, labels = true, lsize = 44 }) => (
  <g opacity={o}>
    <Seg a={[x1, y]} b={[x2, y]} color={GREY} w={12} />
    {open > 0 && <Seg a={[x1 + 24, y]} b={[x2 - 24, y]} color={GREEN} w={16} p={open} />}
    <circle cx={x1} cy={y} r={20} fill={C.card} stroke={C.ink} strokeWidth={7} />
    <circle cx={x2} cy={y} r={20} fill={C.card} stroke={C.ink} strokeWidth={7} />
    <XS x={x1} y={y} s={13} o={cross} />
    <XS x={x2} y={y} s={13} o={cross} />
    {labels && <Lbl p={[x1 + 10, y + 52]} text="noon" size={lsize} weight={800} color={C.muted} />}
    {labels && <Lbl p={[x2 - 10, y + 52]} text="midnight" size={lsize} weight={800} color={C.muted} />}
  </g>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sweepEnd = at(scene, 0, 0.6);
  const sweeping = f < sweepEnd;
  // fast-forward: the second hand would alias (wagon wheel), so hide it and count laps instead
  const t = sweeping ? 1080 * ease(f, 0, sweepEnd) : 0;
  const lap = Math.floor(t / 60) + 1;
  return (
    <>
      <Stage>
        <Clock cx={540} cy={470} R={330} t={t} showS={!sweeping} />
        <Card x={1000} y={180} w={820} h={290} o={ease(f, 4, 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 190, width: 820, textAlign: 'center', ...fadeUp(f, 6) }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{sweeping ? `second-hand lap ${lap}` : 'second-hand laps'}</div>
        <div style={{ fontSize: 150, fontWeight: 900, color: VIO, lineHeight: 1.05 }}>720</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.ink }}>noon → midnight</div>
      </div>
      <Chip x={1080} y={540} start={at(scene, 0, 0.7)} color={C.muted}>more than 720?</Chip>
      <TextRow x={1360} y={640} start={at(scene, 0, 0.78)} size={44} color={C.muted}>or</TextRow>
      <Chip x={1080} y={710} start={at(scene, 0, 0.86)} color={C.muted}>fewer?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sweep = Math.sin(Math.PI * clampv((f - at(scene, 1, 0.15)) / (at(scene, 1, 0.85) - at(scene, 1, 0.15)), 0, 1));
  const cross = ease(f, at(scene, 2, 0.5), 10);
  return (
    <>
      <Pill x={700} y={130} color={VIO} style={fadeUp(f, 0)}>AMC 8-style · Level 5</Pill>
      <div style={{ position: 'absolute', left: 700, top: 205, width: 1160, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Assume the hands of a clock move smoothly. From noon to midnight, not counting noon or midnight themselves,{' '}
        <Mark on={at(scene, 3, 0.25)}>how many times does the second hand point in exactly the same direction as the minute hand?</Mark>
      </div>
      <ChoiceRow x={700} y={650} start={(i) => 8 + i * 3} pulse={(i) => [at(scene, 4, 0.15), at(scene, 4, 0.45), at(scene, 4, 0.75), at(scene, 5, 0.1), at(scene, 5, 0.55)][i]} />
      <Stage>
        <Clock cx={360} cy={370} R={210} t={20 * sweep} />
        <TimeBar x1={130} x2={600} y={700} o={ease(f, at(scene, 2, 0.1), 12)} cross={cross} />
        <Lbl p={[365, 625]} text="not counted" size={44} color={C.red} weight={800} o={cross} />
      </Stage>
      <div style={{ position: 'absolute', left: 700, top: 770, ...fadeUp(f, at(scene, 6, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const hourO = 1 - 0.65 * ease(f, s(0, 0.45), 14);
  const demo = ease(f, s(1, 0.05), s(1, 0.6) - s(1, 0.05));
  const t = 40 + (T_MEET - 40) * demo;
  const glow = ease(f, s(1, 0.62), 10);
  const open = ease(f, s(2, 0.15), 20);
  return (
    <>
      <Stage>
        <Clock cx={520} cy={470} R={300} t={t} hourO={hourO} glow={glow} />
        <Lbl p={[800, 138]} text="same direction" size={52} color={ORANGE} o={glow} />
        <Seg a={[640, 168]} b={[tipAt(520, 470, 0.75 * 300, 0.1 * T_MEET)[0] + 10, tipAt(520, 470, 0.75 * 300, 0.1 * T_MEET)[1] - 44]} color={ORANGE} w={5} dash="4 9" o={glow} />
        <TimeBar x1={1020} x2={1780} y={700} o={ease(f, s(2, 0.05), 12)} open={open} />
      </Stage>
      <Chip x={1010} y={200} start={s(0, 0.05)} color={VIO}><Dot c={VIO} />second hand · fast</Chip>
      <Chip x={1010} y={320} start={s(0, 0.25)} color={GREEN}><Dot c={GREEN} />minute hand · slow</Chip>
      <TextRow x={1010} y={450} start={s(0, 0.5)} size={46} color={C.muted}>hour hand: doesn't matter here</TextRow>
      <TextRow x={1010} y={585} start={s(2, 0.35)} size={50} color={GREEN}>count only in here</TextRow>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; lines: React.ReactNode[]; head: string }> = ({ scene, lines, head }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 190, width: 980, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 16 }}>{head}</div>
        {lines.map((l, i) => (
          <div key={i} style={{ marginBottom: 10, fontSize: 50, fontWeight: 900 }}>{l}</div>
        ))}
      </div>
      <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Pause scene={scene} head="Noon to midnight, ends not counted" lines={['Second hand meets minute hand:', 'how many times?']} />
    <ChoiceRow x={100} y={650} start={() => 10} size={52} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = 560;
  const cy = 520;
  const R = 280;
  const RR = R + 30; // track radius
  const spin = ease(f, s(1, 0.1), s(1, 0.9) - s(1, 0.1));
  const e5 = ease(f, s(5, 0.02), s(5, 0.55) - s(5, 0.02));
  const e7 = ease(f, s(7, 0.12), s(7, 0.62) - s(7, 0.12));
  const t = f < s(2, 0) ? 3600 * spin : f < s(7, 0.05) ? 60 * e5 : 60 + (T_MEET - 60) * e7;
  const ff = f < s(2, 0) && f >= s(1, 0.1); // second hand fast-forwards: hide it, count laps
  const showRead = f >= s(2, 0);
  const aS = 6 * t;
  const aM = 0.1 * t;
  const ring = ease(f, s(0, 0.3), 14);
  const haloS = ease(f, s(5, 0.6), 10) * fadeTo(f, s(6, 0), 0, 10);
  const haloM = ease(f, s(6, 0.05), 10) * fadeTo(f, s(7, 0.1), 0, 10);
  const crept = ease(f, s(6, 0.3), 12) * fadeTo(f, s(7, 0.1), 0, 10);
  const glow = ease(f, s(7, 0.64), 10);
  const flag = ease(f, s(2, 0.45), 10) * fadeTo(f, s(5, 0), 0, 10);
  const pS = tipAt(cx, cy, RR, aS);
  const pM = tipAt(cx, cy, RR, aM);
  const a0 = tipAt(cx, cy, R, 0);
  const a1 = tipAt(cx, cy, R, 6);
  return (
    <>
      <TextRow x={1000} y={120} start={s(0, 0.2)} size={72} weight={900} color={GREEN}>A lap race</TextRow>
      <Stage>
        <g opacity={ring}>
          <circle cx={cx} cy={cy} r={RR} fill="none" stroke="#e3e6ee" strokeWidth={28} />
        </g>
        <Clock cx={cx} cy={cy} R={R} t={t} haloS={haloS} haloM={haloM} glow={glow} showS={!ff} />
        <g opacity={ring}>
          <circle cx={pM[0]} cy={pM[1]} r={20} fill={GREEN} stroke="#fff" strokeWidth={5} />
          {!ff && <circle cx={pS[0]} cy={pS[1]} r={20} fill={VIO} stroke="#fff" strokeWidth={5} />}
        </g>
        {/* start flag at the 12 */}
        <g opacity={flag}>
          <line x1={cx} y1={cy - RR - 16} x2={cx} y2={cy - RR - 90} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <polygon points={`${cx},${cy - RR - 90} ${cx + 62},${cy - RR - 68} ${cx},${cy - RR - 46}`} fill={C.red} />
          <Lbl p={[cx + 82, cy - RR - 74]} text="start" size={48} anchor="start" />
        </g>
        {/* the minute hand crept ahead (rim arc 0 to 6 degrees) */}
        <g opacity={crept}>
          <path d={`M ${a0[0]} ${a0[1]} A ${R} ${R} 0 0 1 ${a1[0]} ${a1[1]}`} stroke={ORANGE} strokeWidth={14} fill="none" strokeLinecap="round" />
          <Lbl p={[cx + 130, cy - RR - 36]} text="crept ahead" size={48} color={ORANGE} anchor="start" />
        </g>
      </Stage>
      {showRead && <Readout x={cx} y={cy + 72} t={t} size={52} />}
      {ff && <Readout x={cx} y={cy + 72} t={0} size={52} text={`lap ${Math.min(60, Math.floor(t / 60) + 1)}`} />}
      <Chip x={1000} y={240} start={s(1, 0.2)} color={VIO} size={50}><Dot c={VIO} />second hand · 60 laps / hour</Chip>
      <Chip x={1000} y={350} start={s(1, 0.5)} color={GREEN} size={50}><Dot c={GREEN} />minute hand · 1 lap / hour</Chip>
      <Chip x={1000} y={470} start={s(3, 0.1)} color={C.muted} size={46}>starting line — not a pass</Chip>
      <Chip x={1000} y={590} start={s(4, 0.2)} color={VIO} size={50}>gain 1 full lap → 1 pass</Chip>
      <Chip x={1000} y={710} start={s(7, 0.68)} color={C.green} size={64} pad={40}>pass #1</Chip>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = 400;
  const cy = 450;
  const R = 230;
  const t = 3600 * ease(f, s(0, 0.1), s(2, 0.25) - s(0, 0.1));
  const glow = ease(f, s(2, 0.3), 10);
  const BX = (i: number) => 720 + i * 89;
  const BY = 390;
  const midnight: Pt = [BX(11) + 84 + 30, BY + 35];
  const e5 = s(5, 0);
  return (
    <>
      <Stage>
        <Clock cx={cx} cy={cy} R={R} t={t} glow={glow} showS={f >= s(2, 0.28)} />
        {Array.from({ length: 12 }, (_, i) => {
          const p = pop(f, s(3, 0.05 + i * 0.035));
          return (
            <g key={i} transform={`translate(${BX(i) + 42} ${BY + 35}) scale(${p})`}>
              <rect x={-42} y={-35} width={84} height={70} rx={14} fill={C.card} stroke={GREEN} strokeWidth={5} />
              <text fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={C.ink} textAnchor="middle" dominantBaseline="central">59</text>
            </g>
          );
        })}
        <circle cx={midnight[0]} cy={midnight[1]} r={18} fill={ORANGE} opacity={ease(f, s(4, 0.2), 8)} />
        <XS x={midnight[0]} y={midnight[1]} s={26} o={ease(f, s(4, 0.5), 8)} />
      </Stage>
      {f < s(2, 0.28) && <Readout x={cx} y={cy + 72} t={0} size={52} text={`lap ${Math.min(60, Math.floor(t / 60) + 1)}`} />}
      <Eq x={720} y={175} size={64} parts={[{ tex: '60 - 1 = 59', start: s(0, 0.15), color: undefined }]} />
      <TextRow x={1150} y={185} start={s(0, 0.45)} size={46} color={C.ink}>laps gained per hour</TextRow>
      <Chip x={720} y={285} start={s(1, 0.2)} color={GREEN}>59 passes each hour</Chip>
      <Chip x={130} y={700} start={s(2, 0.35)} color={ORANGE} size={44}>pass #59 · 1:00 exactly</Chip>
      <TextRow x={720} y={485} start={s(3, 0.45)} size={44} color={C.muted}>12 hours × 59 passes</TextRow>
      <TexRow x={720} y={545} start={s(3, 0.6)} size={72} tex={'12 \\times 59 = 708'} />
      <TextRow x={1330} y={560} start={s(4, 0.35)} size={46} color={C.red} end={e5}>midnight: not counted</TextRow>
      <Eq x={720} y={690} size={76} parts={[{ tex: '708 - 1 =', start: s(5, 0.1) }, { tex: '707', start: s(5, 0.55), color: C.green }]} />
      <Answer x={1640} y={690} value="A" start={s(5, 0.86)} chime={CHIME} />
    </>
  );
};

// ---- fence-post strip (sol2) ----
const POSTS_L = [0, 1, 2, 3, 4].map((i) => 720 + i * 100);
const POSTS_R = [0, 1, 2, 3, 4].map((i) => 1400 + i * 100);
const POSTS = [...POSTS_L, ...POSTS_R];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = 380;
  const cy = 430;
  const R = 190;
  const A_END = s(6, 0.0);
  // time: L1 0->60 (a minute), L2 hold, L3 replay 0->60 with the gap wedge, L4 hold, L5 close in, L6+ at the meeting
  const e1 = ease(f, s(1, 0.1), s(1, 0.85) - s(1, 0.1));
  const e3 = ease(f, s(3, 0.12), s(3, 0.8) - s(3, 0.12));
  const e5 = ease(f, s(5, 0.1), s(5, 0.7) - s(5, 0.1));
  let t = 0;
  if (f < s(3, 0)) t = 60 * e1;
  else if (f < s(5, 0)) t = 60 * e3;
  else t = 60 + (T_MEET - 60) * e5;
  const wedgeOn = f >= s(3, 0) && f < s(6, 0.4);
  const wedge = wedgeOn ? Math.min(360, 5.9 * t) * fadeTo(f, s(6, 0.1), 0, 12) : 0;
  const haloM = ease(f, s(2, 0.4), 10) * fadeTo(f, s(3, 0), 0, 10);
  const glow = ease(f, s(6, 0.0), 12);
  const six = ease(f, s(2, 0.5), 10) * fadeTo(f, s(3, 0), 0, 10);
  const a0 = tipAt(cx, cy, R, 0);
  const a1 = tipAt(cx, cy, R, 6);
  const SY = 340;
  const gaps = ease(f, s(9, 0.3), 20);
  const ends = ease(f, s(10, 0.35), 12);
  const crossEnds = ease(f, s(11, 0.15), 10);
  const strip = ease(f, s(6, 0.45), 12) * fadeTo(f, s(12, 0.05), 0, 12);
  return (
    <>
      <Stage>
        <Clock cx={cx} cy={cy} R={R} t={t} wedge={wedge} haloM={haloM} glow={glow} hourO={0.35} />
        <g opacity={six}>
          <path d={`M ${a0[0]} ${a0[1]} A ${R} ${R} 0 0 1 ${a1[0]} ${a1[1]}`} stroke={ORANGE} strokeWidth={14} fill="none" strokeLinecap="round" />
        </g>
        <Lbl p={[cx + 55, cy - R - 38]} text="6°" size={52} color={ORANGE} o={six} />
        {/* fence-post strip */}
        <g opacity={strip}>
          <Seg a={[POSTS[0], SY]} b={[POSTS[9], SY]} color={GREY} w={8} />
          {POSTS.slice(0, -1).map((x, i) => {
            const nx = POSTS[i + 1];
            if (i === 4) return null;
            return <Seg key={i} a={[x + 14, SY - 40]} b={[nx - 14, SY - 40]} color={i % 2 ? GREEN : VIO} w={9} o={gaps} />;
          })}
          {POSTS.map((x, i) => {
            const endPost = i === 0 || i === 9;
            return (
              <g key={i}>
                <rect x={x - 11} y={SY - 36} width={22} height={72} rx={8} fill={endPost && ends > 0.5 ? C.card : C.ink} stroke={C.ink} strokeWidth={endPost && ends > 0.5 ? 6 : 0} />
              </g>
            );
          })}
          <Lbl p={[1260, SY]} text="···" size={64} color={C.muted} />
          <Lbl p={[POSTS[0], SY + 78]} text="noon" size={44} weight={800} color={C.muted} o={ends} />
          <Lbl p={[POSTS[9], SY + 78]} text="midnight" size={44} weight={800} color={C.muted} o={ends} />
          <XS x={POSTS[0]} y={SY} s={22} o={crossEnds} />
          <XS x={POSTS[9]} y={SY} s={22} o={crossEnds} />
        </g>
      </Stage>
      {/* phase A: the catch-up speed */}
      <TextRow x={700} y={165} start={s(1, 0.3)} size={50} color={VIO} end={A_END}>second hand: 360° per minute</TextRow>
      <TexRow x={700} y={245} start={s(2, 0.15)} size={56} tex={'360^\\circ \\div 60 = 6^\\circ'} end={A_END} />
      <TextRow x={1310} y={255} start={s(2, 0.45)} size={42} color={GREEN} end={A_END}>minute hand: 6° per min</TextRow>
      <TexRow x={700} y={335} start={s(3, 0.25)} size={58} tex={'360^\\circ - 6^\\circ = 354^\\circ'} end={A_END} />
      <TextRow x={1340} y={345} start={s(3, 0.55)} size={42} color={VIO} end={A_END}>gap grows per minute</TextRow>
      <TextRow x={700} y={440} start={s(4, 0.2)} size={50} color={C.ink} end={A_END}>catch up = gain 360°</TextRow>
      <TexRow x={700} y={520} start={s(5, 0.12)} size={54} tex={'\\dfrac{360}{354} = \\dfrac{360 \\div 6}{354 \\div 6} = \\dfrac{60}{59}\\text{ min}'} end={A_END} />
      {/* phase B: count the meetings */}
      <TextRow x={720} y={175} start={s(6, 0.25)} size={52} color={VIO} end={s(12, 0.0)}>just over 1 minute apart</TextRow>
      <TexRow x={720} y={455} start={s(7, 0.2)} size={58} tex={'12 \\times 60 = 720\\text{ min}'} end={s(12, 0.0)} />
      <TexRow x={720} y={560} start={s(8, 0.15)} size={54} tex={'720 \\div \\dfrac{60}{59} = 720 \\times \\dfrac{59}{60} = 12 \\times 59'} end={s(12, 0.0)} />
      <TexRow x={720} y={690} start={s(9, 0.15)} size={62} tex={'= 708\\text{ gaps}'} end={s(10, 0.05)} />
      <TextRow x={720} y={690} start={s(10, 0.1)} size={54} color={C.ink} end={s(11, 0.05)}>708 gaps → 709 posts</TextRow>
      <TexRow x={720} y={690} start={s(11, 0.25)} size={62} color={C.green} tex={'709 - 2 = 707'} end={s(12, 0.0)} />
      {/* line 12: two badges */}
      <Chip x={620} y={250} start={s(12, 0.55)} color={GREEN}>lap race: quick count</Chip>
      <Chip x={620} y={400} start={s(12, 0.75)} color={VIO}>catch-up speed: exact meeting times</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const out = fadeTo(f, s(9, 0), 0, 14);
  const unfreeze = ease(f, s(6, 0.15), s(6, 0.9) - s(6, 0.15));
  const spinS = 360 * ((f - s(5, 0)) / 45);
  const lock = ease(f, s(5, 0.5), 10) * fadeTo(f, s(6, 0.1), 0, 10);
  const post6 = [0, 1, 2, 3, 4, 5].map((i) => 1150 + i * 100);
  return (
    <>
      <TextRow x={470} y={62} start={3} size={44} color={C.muted} end={s(9, 0)}>counts an end · or forgets a hand moves</TextRow>
      <div style={{ position: 'absolute', inset: 0, opacity: out }}>
        <Stage>
          <Card x={60} y={140} w={1010} h={330} o={ease(f, s(1, 0), 12)} />
          <Card x={1090} y={140} w={770} h={330} o={ease(f, s(3, 0), 12)} />
          <Card x={60} y={490} w={1010} h={310} o={ease(f, s(5, 0), 12)} />
          <Card x={1090} y={490} w={770} h={310} o={ease(f, s(8, 0), 12)} />
          {/* card 708: midnight dot */}
          <g opacity={ease(f, s(1, 0.3), 10)}>
            <Seg a={[130, 330]} b={[800, 330]} color={GREY} w={12} />
            <circle cx={130} cy={330} r={20} fill={C.card} stroke={C.ink} strokeWidth={7} />
            <circle cx={800} cy={330} r={20} fill={C.card} stroke={C.ink} strokeWidth={7} />
          </g>
          <XS x={800} y={330} s={14} o={ease(f, s(1, 0.65), 8)} />
          <Lbl p={[130, 398]} text="noon" size={42} weight={800} color={C.muted} anchor="start" o={ease(f, s(1, 0.3), 10)} />
          <Lbl p={[800, 398]} text="midnight" size={42} weight={800} color={C.red} anchor="end" o={ease(f, s(1, 0.65), 10)} />
          {/* card 709: fence posts, both ends out */}
          <g opacity={ease(f, s(3, 0.25), 10)}>
            <Seg a={[post6[0], 330]} b={[post6[5], 330]} color={GREY} w={8} />
            {post6.map((x, i) => (
              <rect key={i} x={x - 11} y={294} width={22} height={72} rx={8} fill={C.ink} />
            ))}
          </g>
          <circle cx={post6[0]} cy={330} r={40} fill="none" stroke={C.red} strokeWidth={7} opacity={ease(f, s(3, 0.55), 8)} />
          <circle cx={post6[5]} cy={330} r={40} fill="none" stroke={C.red} strokeWidth={7} opacity={ease(f, s(3, 0.75), 8)} />
          <XS x={post6[0]} y={330} s={16} o={ease(f, s(3, 0.55), 8)} />
          <XS x={post6[5]} y={330} s={16} o={ease(f, s(3, 0.75), 8)} />
          <Lbl p={[1350, 410]} text="noon and midnight: out" size={42} weight={800} color={C.red} anchor="start" o={ease(f, s(3, 0.8), 10)} />
          {/* card 720: still hand */}
          <g opacity={ease(f, s(5, 0.3), 10)}>
            <Clock cx={830} cy={650} R={115} s={spinS} m={50 * unfreeze} hourO={0} nums={false} />
          </g>
          <g opacity={lock} transform="translate(975 548)">
            <rect x={-24} y={0} width={48} height={38} rx={8} fill={C.muted} />
            <path d="M -14 0 V -12 A 14 14 0 0 1 14 -12 V 0" fill="none" stroke={C.muted} strokeWidth={8} />
          </g>
          {/* card 719 */}
          <XS x={1800} y={575} s={18} o={ease(f, s(8, 0.75), 8)} />
        </Stage>
        {/* card 708 texts */}
        <TexRow x={90} y={150} start={s(1, 0.1)} size={72} color={C.red} tex={'708'} />
        <TextRow x={330} y={170} start={s(2, 0.15)} size={42} color={C.green}>take off midnight → 707</TextRow>
        {/* card 709 texts */}
        <TexRow x={1120} y={150} start={s(3, 0.1)} size={72} color={C.red} tex={'709'} />
        <TexRow x={1380} y={175} start={s(4, 0.2)} size={48} color={C.green} tex={'709 - 2 = 707'} />
        {/* card 720 texts */}
        <TexRow x={90} y={498} start={s(5, 0.1)} size={64} color={C.red} tex={'720'} />
        <TextRow x={90} y={585} start={s(5, 0.45)} size={40} color={C.ink} end={s(6, 0.1)}>1 meeting per lap</TextRow>
        <TextRow x={90} y={585} start={s(6, 0.2)} size={40} color={GREEN}>minute hand: 12 laps</TextRow>
        <TexRow x={90} y={640} start={s(7, 0.2)} size={48} tex={'720 - 12 = 708'} />
        <TexRow x={90} y={705} start={s(7, 0.65)} size={44} color={C.green} tex={'708 - 1 = 707'} />
        {/* card 719 texts */}
        <TexRow x={1120} y={505} start={s(8, 0.1)} size={72} color={C.red} tex={'719'} />
        <TexRow x={1120} y={610} start={s(8, 0.3)} size={56} color={C.red} tex={'720 - 1 = 719'} />
        <TextRow x={1120} y={710} start={s(8, 0.6)} size={44} color={C.ink}>frozen-hand mistake</TextRow>
      </div>
      {/* habit row */}
      {['Does the slow hand move?', 'Do the ends count?'].map((q, i) => (
        <div key={q} style={{ position: 'absolute', left: 300, top: 250 + i * 190, width: 1250, background: C.card, borderRadius: 28, padding: '34px 44px', borderLeft: `14px solid ${i ? VIO : GREEN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 28, fontSize: 64, fontWeight: 900, color: i ? VIO : GREEN, ...fadeUp(f, s(9, 0.35 + i * 0.3)) }}>
          <svg width={64} height={64} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={i ? VIO : GREEN} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {q}
        </div>
      ))}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 200, width: 1000, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: 52, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        Same clock, same rules: noon to midnight, without noon or midnight.
        <div style={{ marginTop: 10, fontWeight: 900 }}>
          <Mark on={at(scene, 1, 0.3)}>How many times do the minute hand and the hour hand point the same way?</Mark>
        </div>
      </div>
      <Stage>
        <Clock cx={1470} cy={470} R={290} t={0} showS={false} hourO={1} hourColor={ORANGE} o={ease(f, at(scene, 0, 0.1), 12)} />
      </Stage>
      <Chip x={100} y={690} start={at(scene, 1, 0.5)} color={GREEN} size={46}><Dot c={GREEN} />minute hand</Chip>
      <Chip x={520} y={690} start={at(scene, 1, 0.6)} color={ORANGE} size={46}><Dot c={ORANGE} />hour hand</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} head="New question" lines={['Minute hand and hour hand:', 'how many meetings, noon to midnight?']} />;

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = 470;
  const cy = 470;
  const R = 270;
  const p = ease(f, s(0, 0.1), s(2, 0.2) - s(0, 0.1));
  const T11 = 43200 / 11;
  const q = ease(f, s(4, 0.42), 20);
  let t = 43200 * p; // minute hand 12 laps, hour hand 1 lap
  if (f >= s(4, 0)) t = T11 + T11 * q;
  const spot = (k: number): Pt => tipAt(cx, cy, R + 34, (360 * k) / 11);
  return (
    <>
      <Stage>
        <Clock cx={cx} cy={cy} R={R} t={t} showS={false} hourO={1} hourColor={ORANGE} />
        {Array.from({ length: 11 }, (_, k) => {
          const pt = spot(k);
          const on = k === 0 ? ease(f, s(4, 0.1), 10) : pop(f, s(4, 0.1 + k * 0.05));
          if (on <= 0.01) return null;
          return (
            <g key={k} transform={`translate(${pt[0]} ${pt[1]}) scale(${on})`}>
              {k === 0 ? <circle r={16} fill={C.card} stroke={C.red} strokeWidth={6} /> : <circle r={16} fill={C.green} stroke="#fff" strokeWidth={4} />}
            </g>
          );
        })}
        <Lbl p={[tipAt(cx, cy, R + 100, 32.7)[0] + 20, tipAt(cx, cy, R + 100, 32.7)[1] - 10]} text="≈ 1:05" size={48} color={C.ink} anchor="start" o={ease(f, s(4, 0.45), 10)} />
        <Lbl p={[tipAt(cx, cy, R + 100, 65.5)[0] + 20, tipAt(cx, cy, R + 100, 65.5)[1] + 10]} text="≈ 2:10" size={48} color={C.ink} anchor="start" o={ease(f, s(4, 0.7), 10)} />
        <Lbl p={[cx - 40, cy - R - 34]} text="midnight: out" size={44} color={C.red} anchor="end" o={ease(f, s(4, 0.15), 10)} />
        <XS x={spot(0)[0]} y={spot(0)[1]} s={20} o={ease(f, s(2, 0.45), 8)} />
      </Stage>
      <Chip x={1010} y={190} start={s(0, 0.2)} color={GREEN} size={46} end={s(4, 0)}><Dot c={GREEN} />minute hand · 12 laps in 12 h</Chip>
      <Chip x={1010} y={300} start={s(1, 0.1)} color={ORANGE} size={46} end={s(4, 0)}><Dot c={ORANGE} />hour hand · 1 lap</Chip>
      <Eq x={1010} y={410} size={62} end={s(4, 0)} parts={[{ tex: '12 - 1 = 11', start: s(1, 0.55) }]} />
      <TextRow x={1480} y={420} start={s(1, 0.7)} size={44} color={C.ink} end={s(4, 0)}>laps gained</TextRow>
      <Chip x={1010} y={530} start={s(2, 0.15)} color={VIO} size={50} end={s(4, 0)}>11 passes</Chip>
      <Eq x={1010} y={650} size={72} end={s(4, 0)} parts={[{ tex: '11 - 1 =', start: s(3, 0.1) }, { tex: '10', start: s(3, 0.5), color: C.green }]} />
      <Answer x={1700} y={700} value="10" start={s(3, 0.86)} chime={CHIME} />
      <TextRow x={1010} y={250} start={s(4, 0.3)} size={50} color={C.ink}>10 meeting spots</TextRow>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { text: string; color: string }[] = [
    { text: 'Count the laps the fast hand gains', color: GREEN },
    { text: '1 lap gained = 1 meeting', color: VIO },
    { text: 'Check the ends', color: ORANGE },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 200 + i * 200, width: 1050, background: C.card, borderRadius: 28, padding: '34px 44px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, color: r.color, lineHeight: 1.25, textWrap: 'balance', ...fadeUp(f, at(scene, Math.min(i, 1), i === 2 ? 0.55 : 0.15)) }}>
          {r.text}
        </div>
      ))}
      <Stage>
        <Clock cx={1520} cy={470} R={230} t={T_MEET + 0.0} glow={ease(f, at(scene, 1, 0.3), 12)} o={ease(f, at(scene, 0, 0.5), 14)} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Eyes on the clock!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the clock just after 12:01, hands almost on top of each other. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['More or', 'fewer', <span key="n">than <span style={{ color: VIO }}>720?</span></span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Clock cx={340} cy={320} R={300} t={60.5} hourO={0.35} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
