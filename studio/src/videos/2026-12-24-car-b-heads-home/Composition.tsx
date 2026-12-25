import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-car-b-heads-home';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const CAR_A = C.blue;
export const CAR_B = C.violet;
export const CHOICES = ['120', '160', '180', '200', '240'];

// Same model as verify.py: A leaves at 8 at 40 mph; B leaves at 9 at 60 mph, catches A at 11 (120 mi), is home at 13.
/** Hours since midnight -> "8:00 a.m." */
const hm = (T: number) => {
  const h = Math.floor(T + 1e-9);
  const m = Math.round((T - h) * 60);
  return `${((h - 1) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'p.m.' : 'a.m.'}`;
};
const posA = (T: number) => 40 * (T - 8);
const posB = (T: number) => (T < 9 ? 0 : T <= 11 ? 60 * (T - 9) : Math.max(0, 120 - 60 * (T - 11)));
/** To-scale road: home at x = 200, 7 px per mile (200 miles at x = 1600). */
const HX = (m: number) => 200 + 7 * m;
const LA = -38; // lane offsets from the road centre
const LB = 38;

const Label: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const House: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -34 0 L 0 -34 L 34 0 Z" fill={C.red} />
    <rect x={-26} y={0} width={52} height={40} fill={C.amber} />
    <rect x={-8} y={14} width={16} height={26} fill={C.ink} />
  </g>
);

/** A car (centre x, y). dir = -1 drives left. */
const Car: React.FC<{ x: number; y: number; who: 'A' | 'B'; dir?: 1 | -1; opacity?: number; s?: number }> = ({ x, y, who, dir = 1, opacity = 1, s = 1 }) => {
  if (opacity <= 0) return null;
  const col = who === 'A' ? CAR_A : CAR_B;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <g transform={`scale(${dir} 1)`}>
        <rect x={-62} y={-20} width={124} height={40} rx={14} fill={col} stroke="#fff" strokeWidth={4} />
        <rect x={-30} y={-40} width={56} height={26} rx={9} fill={col} stroke="#fff" strokeWidth={4} />
        <rect x={50} y={-8} width={14} height={12} rx={4} fill="#ffe27a" />
        <circle cx={-34} cy={22} r={12} fill={C.ink} />
        <circle cx={34} cy={22} r={12} fill={C.ink} />
      </g>
      <text x={0} y={2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={34} textAnchor="middle" dominantBaseline="middle">{who}</text>
    </g>
  );
};

/** Road with the house at home. ticks: to scale, a tick every `step` miles, numbers up to labelMax. */
const Road: React.FC<{ y: number; ticks?: boolean; step?: number; labelMax?: number; opacity?: number; end?: number }> = ({ y, ticks = true, step = 40, labelMax = -1, opacity = 1, end = 1700 }) => (
  <g opacity={opacity}>
    <rect x={150} y={y - 76} width={end - 150} height={152} rx={40} fill={C.line} />
    <line x1={170} y1={y} x2={end - 20} y2={y} stroke={C.muted} strokeWidth={3} strokeDasharray="18 16" />
    <House x={95} y={y - 24} />
    {ticks &&
      Array.from({ length: Math.floor(210 / step) + 1 }, (_, i) => i * step).map((m) => (
        <g key={m}>
          <line x1={HX(m)} y1={y + 82} x2={HX(m)} y2={y + 104} stroke={C.muted} strokeWidth={5} />
          {m <= labelMax && <Label x={HX(m)} y={y + 138} text={String(m)} color={C.muted} size={44} />}
        </g>
      ))}
  </g>
);

/** Clock chip, top right under the badge. */
const Clock: React.FC<{ T: number; opacity?: number }> = ({ T, opacity = 1 }) => (
  <div style={{ position: 'absolute', right: 60, top: 100, background: C.card, border: `5px solid ${C.violet}`, borderRadius: 24, padding: '6px 26px', fontSize: 52, fontWeight: 900, color: C.violet, opacity, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
    {hm(T)}
  </div>
);

const NotToScale: React.FC<{ x: number; y: number; opacity?: number }> = ({ x, y, opacity = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: 38, fontWeight: 800, color: C.muted, border: `3px dashed ${C.muted}`, borderRadius: 999, padding: '4px 22px', opacity, whiteSpace: 'nowrap' }}>not to scale</div>
);

/** Maths row (HTML) that fades up. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 60, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Brace over/under a road span in miles. */
const Brace: React.FC<{ a: number; b: number; y: number; color: string; label: string; opacity: number; up?: boolean; lx?: number }> = ({ a, b, y, color, label, opacity, up = true, lx }) => {
  if (opacity <= 0) return null;
  const k = up ? 1 : -1;
  return (
    <g opacity={opacity}>
      <path d={`M ${HX(a)} ${y + k * 16} L ${HX(a)} ${y} L ${HX(b)} ${y} L ${HX(b)} ${y + k * 16}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Label x={lx ?? (HX(a) + HX(b)) / 2} y={y - k * 40} text={label} color={color} size={48} />
    </g>
  );
};

/** A leg drawn along a lane from mile a to mile b, progress p. */
const Leg: React.FC<{ a: number; b: number; y: number; color: string; p?: number; opacity?: number; w?: number }> = ({ a, b, y, color, p = 1, opacity = 1, w = 8 }) => {
  if (p <= 0 || opacity <= 0) return null;
  const xa = HX(a);
  const xb = xa + (HX(b) - xa) * p;
  const d = Math.sign(xb - xa) || 1;
  return (
    <g opacity={opacity}>
      <line x1={xa} y1={y} x2={xb} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {Math.abs(xb - xa) > 30 && <path d={`M ${xb - d * 24} ${y - 18} L ${xb} ${y} L ${xb - d * 24} ${y + 18}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

/** Piecewise time: keyframes [frame, T]. */
const tAt = (f: number, keys: [number, number][]) => interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { ...clamp, easing: (x) => x * x * (3 - 2 * x) });

const ChipRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: (i: number) => number; size?: number }> = ({ x, y, start, lit, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CHOICES.map((c, i) => {
        const l = lit ? ease(f, lit(i), 8) * (1 - ease(f, lit(i) + 28, 14)) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: l > 0.01 ? `rgba(12,194,129,${0.12 + 0.2 * l})` : C.card, border: `4px solid ${l > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '10px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const PROMPT = (m: (i: number, t: number) => number) => (
  <>
    <Mark on={m(1, 0.35)}>Car A leaves home at 8:00 a.m.</Mark> and <Mark on={m(1, 0.7)}>drives at 40 miles per hour</Mark>. <Mark on={m(2, 0.15)}>Car B leaves the same home at 9:00 a.m.</Mark> and follows on the same road at{' '}
    <Mark on={m(2, 0.7)}>60 miles per hour</Mark>. As soon as B catches A, <Mark on={m(3, 0.4)}>B turns around and drives back home at 60 miles per hour</Mark>, while A keeps going.{' '}
    <Mark on={m(4, 0.3)}>How many miles is A from home when B gets back home?</Mark>
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const y = 560;
  const bx = f < 62 ? interpolate(f, [8, 62], [420, 940], clamp) : interpolate(f, [62, 150], [940, 330], clamp);
  const ax = interpolate(f, [8, 150], [420, 1520], clamp);
  return (
    <>
      <Text x={960} y={150} w={1600} size={84} weight={900} align="center" style={fadeUp(f, 0)}>
        One car <span style={{ color: CAR_B }}>turns back</span>. One <span style={{ color: CAR_A }}>drives on</span>.
      </Text>
      <Stage>
        <Road y={y} ticks={false} opacity={ease(f, 0, 8)} />
        <Car x={ax} y={y + LA} who="A" />
        <Car x={bx} y={y + LB} who="B" dir={f < 62 ? 1 : -1} />
        <Label x={ax} y={y + LA - 100} text="?" color={C.red} size={120} opacity={ease(f, 100, 12)} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 230;
  const m = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Road y={y} ticks={false} />
        <Car x={300} y={y + LA} who="A" opacity={ease(f, at(scene, 1, 0.3), 8)} />
        <Car x={300} y={y + LB} who="B" opacity={ease(f, at(scene, 2, 0.1), 8)} />
        <Label x={400} y={y + LA} text="8:00 · 40 mph" color={CAR_A} size={44} anchor="start" opacity={ease(f, at(scene, 1, 0.5), 8)} />
        <Label x={400} y={y + LB} text="9:00 · 60 mph" color={CAR_B} size={44} anchor="start" opacity={ease(f, at(scene, 2, 0.5), 8)} />
        {/* L4: turn-back arrow, schematic */}
        <g opacity={ease(f, at(scene, 3, 0.3), 12)}>
          <Leg a={(900 - 200) / 7} b={(1300 - 200) / 7} y={y + LB} color={CAR_B} w={7} />
          <path d={`M 1300 ${y + LB} Q 1340 ${y + LB + 70} 1240 ${y + LB + 70} L 960 ${y + LB + 70}`} stroke={CAR_B} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="14 12" />
          <path d={`M 990 ${y + LB + 50} L 950 ${y + LB + 70} L 990 ${y + LB + 90}`} stroke={CAR_B} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* L5: the goal */}
        <g opacity={ease(f, at(scene, 4, 0.3), 12)}>
          <Car x={1500} y={y + LA} who="A" opacity={0.45} />
          <Label x={1500} y={y - 104} text="A from home?" color={C.red} size={48} />
        </g>
      </Stage>
      <NotToScale x={1480} y={y + 100} />
      <div style={{ position: 'absolute', left: 100, top: 400, width: 1720, background: C.card, borderRadius: 32, padding: '22px 48px', fontSize: 40, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, at(scene, 1, 0.05)) }}>
        {PROMPT(m)}
      </div>
      <ChipRow x={270} y={768} start={(i) => at(scene, 5, 0.05 + i * 0.13)} lit={(i) => at(scene, 5, 0.1 + i * 0.15)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 560;
  const ax = interpolate(f, [at(scene, 0, 0.3), scene.frames], [420, 1500], clamp);
  const ring = ease(f, at(scene, 1, 0.1), 12);
  const card = (x: number, txt: string, col: string, on: number, ringOn: boolean) => (
    <div style={{ position: 'absolute', left: x, top: 190, width: 720, textAlign: 'center', background: C.card, border: `6px solid ${ringOn ? C.red : col}`, borderRadius: 32, padding: '26px 20px', fontSize: 60, fontWeight: 900, color: col, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, on) }}>
      {txt}
      {ringOn && <span style={{ color: C.red, marginLeft: 24, opacity: ring }}>?</span>}
    </div>
  );
  return (
    <>
      {card(250, 'B catches A', CAR_A, at(scene, 0, 0.1), false)}
      {card(1000, 'B is home', CAR_B, at(scene, 0, 0.5), f >= at(scene, 1, 0.1))}
      <Stage>
        <Road y={y} ticks={false} />
        <Car x={ax} y={y + LA} who="A" />
        <Car x={300} y={y + LB} who="B" opacity={ease(f, at(scene, 0, 0.3), 8)} />
      </Stage>
      <NotToScale x={1480} y={y + 100} />
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <>
          <Text x={140} y={150} w={1000} size={52} weight={900} style={fadeUp(f, 6)}>How far is A from home when B gets back?</Text>
          {['A: leaves 8:00, 30 mph', 'B: leaves 9:00, 40 mph both ways'].map((t, i) => (
            <div key={i} style={{ position: 'absolute', left: 140, top: 340 + i * 120, background: C.card, borderRadius: 22, padding: '14px 34px', fontSize: 48, fontWeight: 800, color: i ? CAR_B : CAR_A, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, 10 + i * 6) }}>{t}</div>
          ))}
        </>
      ) : (
        <>
          <div style={{ position: 'absolute', left: 100, top: 120, width: 1060, background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 38, fontWeight: 600, lineHeight: 1.4, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
            Car A leaves home at 8:00 a.m. and drives at 40 miles per hour. Car B leaves the same home at 9:00 a.m. and follows on the same road at 60 miles per hour. As soon as B catches A, B turns around and drives back home at 60 miles per hour, while A keeps going. How many miles is A from home when B gets back home?
          </div>
          <ChipRow x={140} y={640} start={() => 8} size={44} />
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1440} y={430} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

const Chase: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 300;
  const T = tAt(f, [[at(scene, 1, 0.05), 8], [at(scene, 1, 0.4), 9], [at(scene, 2, 0.05), 9], [at(scene, 2, 0.4), 10], [at(scene, 3, 0.05), 10], [at(scene, 3, 0.4), 11]]);
  const rows: [number, number, number][] = [[9, 40, 0], [10, 80, 60], [11, 120, 120]];
  return (
    <>
      <Clock T={T} />
      <Stage>
        <Road y={y} labelMax={120} />
        <Car x={HX(posA(T))} y={y + LA} who="A" />
        <Car x={HX(posB(T))} y={y + LB} who="B" />
      </Stage>
      {rows.map(([h, a, b], i) => (
        <div key={h} style={{ position: 'absolute', left: 280, top: 540 + i * 92, display: 'flex', gap: 40, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, i + 1, 0.2)) }}>
          <span style={{ width: 300, color: C.violet }}>{hm(h)}</span>
          <span style={{ width: 360, color: CAR_A }}>A: {a} mi</span>
          <span style={{ width: 360, color: CAR_B }}>B: {b} mi</span>
        </div>
      ))}
      <Pill x={1480} y={540 + 2 * 92 + 4} color={C.primary} style={{ ...fadeUp(f, at(scene, 3, 0.7)), fontSize: 44 }}>B catches A!</Pill>
    </>
  );
};

const Home1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 300;
  const T = tAt(f, [[at(scene, 1, 0.1), 11], [at(scene, 1, 0.85), 13]]);
  const l5 = at(scene, 4, 0);
  const aMi = f < l5 ? 120 : interpolate(f, [l5, l5 + 40], [120, 200], clamp);
  const bar = ease(f, at(scene, 2, 0.15), 18);
  const done = at(scene, 4, 0.97);
  return (
    <>
      <Clock T={f < at(scene, 1, 0.1) ? 11 : T} />
      <Stage>
        <Road y={y} labelMax={f >= l5 ? 200 : 120} />
        <Car x={HX(aMi)} y={y + LA} who="A" opacity={f < at(scene, 1, 0.1) ? 0.35 : f < l5 ? 0 : 1} />
        <Car x={HX(f < at(scene, 1, 0.1) ? 120 : posB(T))} y={y + LB} who="B" dir={f < at(scene, 0, 0.2) ? 1 : -1} />
        <Label x={HX(160)} y={y + LA} text="A: ?" color={CAR_A} size={56} opacity={f >= at(scene, 1, 0.1) && f < l5 ? 1 : 0} />
        <Brace a={0} b={120} y={y - 175} lx={900} color={C.amber} label="120 miles" opacity={ease(f, at(scene, 0, 0.5), 10)} />
        {/* L3: A's drive time, 8:00 to 1:00 */}
        <g opacity={Math.min(1, bar * 1.5)}>
          <rect x={260} y={560} width={Math.max(0, 900 * bar)} height={72} rx={18} fill={CAR_A} fillOpacity={0.2} stroke={CAR_A} strokeWidth={5} />
          <Label x={710} y={598} text="5 h" color={CAR_A} size={56} opacity={ease(bar, 0.7, 0.3)} />
          <Label x={260} y={672} text="8:00 a.m." color={C.violet} size={44} anchor="start" />
          <Label x={1160} y={672} text="1:00 p.m." color={C.violet} size={44} anchor="end" />
        </g>
      </Stage>
      <Eq x={1250} y={470} start={at(scene, 1, 0.1)} tex="120 \div 60 = 2\ \text{h}" />
      <Eq x={260} y={715} start={at(scene, 3, 0.1)} size={72} tex={f >= l5 ? '5 \\times 40 = \\textcolor{#21c45d}{200}' : '5 \\times 40 ='} />
      <Answer x={1560} y={700} value="200" chime={CHIME} start={done} />
      <Confetti x={1560} y={700} start={done} seed={7} />
    </>
  );
};

// ---- Solution 2 ----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 260;
  const l6 = at(scene, 5, 0.1);
  const shift = interpolate(f, [l6, l6 + 24], [0, 40], clamp);
  const l5 = at(scene, 4, 0);
  const trip = ease(f, at(scene, 0, 0.3), 24);
  const tripOut = fadeTo(f, at(scene, 1, 0.05));
  const bar4 = ease(f, at(scene, 3, 0.2), 18);
  const laneY = 465;
  return (
    <>
      <Stage>
        <Road y={y} labelMax={f >= l6 ? 200 : f >= l5 ? 160 : 40} />
        <Car x={HX(0)} y={y + LB} who="B" />
        <Car x={HX(f < at(scene, 1, 0) ? 0 : 40)} y={y + LA} who="A" opacity={f < at(scene, 1, 0) ? 0 : ease(f, at(scene, 1, 0), 8)} />
        <g opacity={tripOut}>
          <Leg a={0} b={120} y={laneY - 12} color={CAR_B} p={Math.min(1, trip * 2)} />
          <Leg a={120} b={0} y={laneY + 14} color={CAR_B} p={Math.max(0, trip * 2 - 1)} />
        </g>
        <Label x={HX(40) + 90} y={y + LA} text="40 ahead" color={C.amber} size={44} anchor="start" opacity={ease(f, at(scene, 1, 0.3), 10)} />
        {/* L5-L6: A's 160 miles, then add the head start */}
        <g opacity={ease(f, l5, 10)}>
          <Leg a={shift} b={160 + shift} y={laneY} color={CAR_A} p={ease(f, l5 + 4, 22)} w={30} />
        </g>
        <g opacity={ease(f, l6, 10)}>
          <Leg a={0} b={shift} y={laneY} color={C.amber} p={1} w={30} />
        </g>
      </Stage>
      <Eq x={260} y={530} start={at(scene, 1, 0.4)} tex="60 - 40 = 20\ \text{per hour}" />
      <Eq x={260} y={605} start={at(scene, 2, 0.15)} tex="40 \div 20 = 2\ \text{h}" />
      <div style={{ position: 'absolute', left: 1000, top: 520, width: 800, display: 'flex', gap: 8, opacity: bar4 }}>
        {['out 2 h', 'back 2 h'].map((t, i) => (
          <div key={t} style={{ flex: 1, height: 64, borderRadius: 16, background: C.violetSoft, border: `4px solid ${CAR_B}`, color: CAR_B, fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scaleX(${i ? ease(bar4, 0.5, 0.5) : 1})`, transformOrigin: 'left' }}>
            {t}
          </div>
        ))}
      </div>
      <Eq x={1000} y={596} size={56} start={at(scene, 3, 0.55)} tex="2 + 2 = 4\ \text{h}" />
      <Eq x={1000} y={672} size={56} start={at(scene, 4, 0.2)} tex="4 \times 40 = 160" />
      <Eq x={1000} y={748} size={56} start={at(scene, 5, 0.2)} tex="160 + 40 = \textcolor{#21c45d}{200}" />
      <div style={{ position: 'absolute', left: 260, top: 715, width: 640, background: C.violet, color: '#fff', borderRadius: 36, padding: '14px 34px', fontSize: 42, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 6, 0.55)) }}>
        Trip back at the same speed? Use the round trip.
      </div>
    </>
  );
};

// ---- Common traps ----

const TRAPS: { v: string; l1: number; l2: number; t1: string; t2: string; x1: string; x2?: string }[] = [
  { v: '120', l1: 0, l2: 1, t1: 'B catches A', t2: 'A drives 2 more hours', x1: '', x2: '2 \\times 40 = 80' },
  { v: '160', l1: 2, l2: 3, t1: "only B's 4 hours", t2: 'A drove 5 hours', x1: '4 \\times 40 = 160', x2: '' },
  { v: '240', l1: 4, l2: 4, t1: "B's whole drive", t2: '', x1: '120 + 120|= 240', x2: '' },
  { v: '180', l1: 5, l2: 6, t1: 'at 12:30, A is there', t2: 'B still 30 to go', x1: '4.5 \\times 40 = 180', x2: '1.5 \\times 60 = 90|120 - 90 = 30' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={118} w={1600} size={52} weight={900} align="center" style={fadeUp(f, at(scene, 0, 0.05))}>
        Each wrong answer has a story
      </Text>
      {TRAPS.map((c, i) => {
        const s1 = at(scene, c.l1, 0.15);
        const s2 = at(scene, c.l2, 0.2);
        return (
          <div key={c.v} style={{ position: 'absolute', left: 100 + i * 440, top: 220, width: 400, height: 620, background: C.card, border: `6px solid ${f >= s1 ? C.red : 'transparent'}`, borderRadius: 30, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, s1 - 8) }}>
            <div style={{ fontSize: 96, fontWeight: 900, color: C.red, marginTop: 14 }}>{c.v}</div>
            <div style={{ position: 'absolute', top: -26, right: -26, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s1, 8) }}>✗</div>
            <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, padding: '0 16px', ...fadeUp(f, s1) }}>{c.t1}</div>
            {c.x1 && <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', ...fadeUp(f, s1 + 12) }}>{c.x1.split('|').map((t) => <Tex key={t} tex={t} size={48} color={C.red} />)}</div>}
            {c.t2 && <div style={{ marginTop: 26, fontSize: 42, fontWeight: 800, color: C.ink, padding: '0 16px', ...fadeUp(f, s2) }}>{c.t2}</div>}
            {c.x2 && <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', ...fadeUp(f, s2 + 12) }}>{c.x2.split('|').map((t) => <Tex key={t} tex={t} size={48} color={C.ink} />)}</div>}
          </div>
        );
      })}
    </>
  );
};

// ---- Variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 230;
  return (
    <>
      <Pill x={260} y={350} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.2)), fontSize: 44 }}>Your turn!</Pill>
      <Stage>
        <Road y={y} ticks={false} opacity={ease(f, at(scene, 0, 0.1), 14)} />
        <Car x={300} y={y + LA} who="A" opacity={ease(f, at(scene, 0, 0.4), 8)} />
        <Car x={300} y={y + LB} who="B" opacity={ease(f, at(scene, 1, 0.1), 8)} />
      </Stage>
      <NotToScale x={1480} y={y + 100} />
      {[
        ['A: leaves 8:00, 30 mph', CAR_A, at(scene, 0, 0.5)],
        ['B: leaves 9:00, 40 mph', CAR_B, at(scene, 1, 0.3)],
        ['A from home when B is back: ?', C.red, at(scene, 2, 0.2)],
      ].map(([t, col, s], i) => (
        <div key={i} style={{ position: 'absolute', left: 260, top: 450 + i * 110, background: C.card, borderRadius: 22, padding: '14px 34px', fontSize: 52, fontWeight: 900, color: col as string, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, s as number) }}>
          {t}
        </div>
      ))}
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 300;
  const VX = (m: number) => 200 + 7 * m;
  const l4 = at(scene, 3, 0);
  const done = at(scene, 3, 0.9);
  return (
    <>
      <Stage>
        <Road y={y} step={30} end={1780} />
        <Car x={VX(0)} y={y + LB} who="B" />
        <Car x={VX(30)} y={y + LA} who="A" opacity={f < l4 ? 1 : 0} />
        <Car x={VX(f < l4 ? 30 : interpolate(f, [l4, l4 + 40], [30, 210], clamp))} y={y + LA} who="A" opacity={f < l4 ? 0 : 1} />
        <Label x={VX(30) + 90} y={y + LA} text="30 ahead" color={C.amber} size={44} anchor="start" opacity={ease(f, at(scene, 0, 0.2), 10) * (f < l4 ? 1 : 0)} />
      </Stage>
      <Eq x={260} y={470} start={at(scene, 0, 0.5)} tex="40 - 30 = 10\ \text{per hour}" />
      <Eq x={260} y={555} start={at(scene, 1, 0.1)} tex="30 \div 10 = 3\ \text{h}" />
      <Eq x={260} y={640} start={at(scene, 1, 0.55)} tex="3 + 3 = 6\ \text{h}" />
      <Eq x={260} y={725} start={at(scene, 2, 0.1)} size={68} tex="6 + 1 = 7\ \text{h}" />
      <Eq x={900} y={725} start={at(scene, 2, 0.6)} size={68} tex={f >= l4 ? '7 \\times 30 = \\textcolor{#21c45d}{210}' : '7 \\times 30 ='} />
      <Answer x={1640} y={560} value="210" chime={CHIME} start={done} />
      <Confetti x={1640} y={560} start={done} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2));
  const T = tAt(f, [[0, 11], [at(scene, 0, 0.9), 13]]);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 210, width: 1600, height: 580, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 120, width: 1460, fontSize: 56, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.3)) }}>
          The catch isn't the end. <span style={{ color: C.primary }}>Keep the clock running.</span>
        </div>
        <div style={{ position: 'absolute', left: 70, top: 300, width: 1460, fontSize: 56, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 1, 0.15)) }}>
          Hours driven by then <span style={{ color: C.violet }}>×</span> that car's speed
        </div>
        <div style={{ position: 'absolute', left: 70, top: 440, ...fadeUp(f, at(scene, 1, 0.5)) }}>
          <Tex tex="7 \times 30 \qquad 5 \times 40" size={64} color={C.violet} />
        </div>
      </div>
      <Clock T={T} opacity={cardOut * ease(f, 4, 10)} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next turn!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-chase': Chase,
  'sol1-home': Home1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-car-b-heads-home-thumb`, render.sh -> poster.jpg): two cars nose to tail, B with a U-turn arrow. No miles, no clock, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Caught!', <span style={{ color: C.red }}>Next?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <rect x={10} y={250} width={660} height={190} rx={60} fill={C.line} />
      <line x1={40} y1={345} x2={640} y2={345} stroke={C.muted} strokeWidth={4} strokeDasharray="20 16" />
      <Car x={470} y={300} who="A" s={1.5} />
      <Car x={250} y={395} who="B" s={1.5} />
      <path d="M 380 395 L 560 395 Q 640 395 640 480 Q 640 560 560 560 L 180 560" stroke={CAR_B} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="26 20" />
      <path d="M 225 525 L 180 560 L 225 595" stroke={CAR_B} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Label x={470} y={175} text="40 mph" color={CAR_A} size={64} />
      <Label x={400} y={625} text="60 mph" color={CAR_B} size={64} />
    </svg>
  </ThumbFrame>
);
