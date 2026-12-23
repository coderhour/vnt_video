// Fun Science short "Road trip to the Sun" (1080x1920, ~41 s, short-only: no long video).
// Guess-first: the hook shows a flat car on a road to the Sun and four equal chips (bank order About 2 weeks / 2 years /
// 20 years / 180 years); `aha` = a road from Earth (left) to the Sun (right edge, not to scale): the distance banner rolls
// up to ≈ 93,000,000 miles, a speedometer swings to 60 mph and "93,000,000 ÷ 60 = 1,550,000 hours" builds, a year card
// "1 year ≈ 8,766 hours" pops, then "1,550,000 ÷ 8,766 = ? years" while the car speeds up and a year counter spins;
// `reveal` stops the counter at ≈ 177 on the spoken number and pops the "About 180 years" chip, then the metric strip
// 150,000,000 km ÷ 100 km/h ≈ 171 years; `bonus` = the Moon road (238,855 miles ÷ 60 mph ≈ 166 days, < 6 months);
// `end` = hook layout (loop). Drawings are ours (flat SVG). Sources: see brief.md (NASA Sun facts, NASA Moon facts).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-drive-to-sun';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const OCEAN = '#2f7de1';
const OCEAN_RIM = '#1f5fb8';
const LAND = '#2fb36b';
const SUN = '#ffc933';
const SUN_RIM = '#f59f0a';
const SUN_INK = '#c56a00';
const ROAD = '#5b6472';
const CAR = C.red;
const MOON = '#c9ced8';
const MOON_INK = '#6f7682';
const HEADLINE = 'Road trip to the Sun';

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const kf = (f: number, p: [number, number][]) => {
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (f <= p[i][0]) {
      const [a, va] = p[i - 1];
      const [b, vb] = p[i];
      return va + (vb - va) * smooth((f - a) / (b - a));
    }
  }
  return p[p.length - 1][1];
};
const lin = (f: number, a: number, b: number, va: number, vb: number) => (f <= a ? va : f >= b ? vb : va + ((vb - va) * (f - a)) / (b - a));

// ---------- drawings (flat SVG, ours) ----------
const EarthIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block', flexShrink: 0 }}>
    <circle cx="50" cy="50" r="45" fill={OCEAN} stroke={OCEAN_RIM} strokeWidth="6" />
    <path d="M28 20 C44 14 54 28 47 39 C40 50 25 46 21 35 C18 28 22 23 28 20 Z" fill={LAND} />
    <path d="M60 52 C74 47 85 60 77 73 C69 84 54 79 55 67 C55 60 56 55 60 52 Z" fill={LAND} />
    <path d="M18 58 C25 55 31 62 27 69 C23 74 15 68 18 58 Z" fill={LAND} />
  </svg>
);

const SunDisc: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <>
    <div style={{ position: 'absolute', left: cx - r * 1.2, top: cy - r * 1.2, width: r * 2.4, height: r * 2.4, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,201,51,0.45) 55%, rgba(255,201,51,0) 72%)' }} />
    <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, boxSizing: 'border-box', borderRadius: '50%', background: `radial-gradient(circle at 38% 35%, #ffe07a, ${SUN} 60%, #ffb21e)`, border: `${Math.max(4, r * 0.03)}px solid ${SUN_RIM}` }} />
  </>
);

const MoonDisc: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <svg width={r * 2} height={r * 2} viewBox="0 0 100 100" style={{ position: 'absolute', left: cx - r, top: cy - r }}>
    <circle cx="50" cy="50" r="46" fill={MOON} stroke={MOON_INK} strokeWidth="4" />
    <circle cx="34" cy="36" r="10" fill="#b3b9c6" />
    <circle cx="62" cy="58" r="14" fill="#b3b9c6" />
    <circle cx="40" cy="72" r="6" fill="#b3b9c6" />
  </svg>
);

/** Flat side-view car (w x 0.55w), facing right; `spin` turns the wheel spokes. */
const Car: React.FC<{ x: number; y: number; w: number; spin?: number }> = ({ x, y, w, spin = 0 }) => {
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} 46)`}>
      <circle r="11" fill="#2b2f38" />
      <circle r="5" fill="#d7dbe4" />
      <g transform={`rotate(${spin})`} stroke="#d7dbe4" strokeWidth="2.4">
        <line x1="-9" y1="0" x2="9" y2="0" />
        <line x1="0" y1="-9" x2="0" y2="9" />
      </g>
    </g>
  );
  return (
    <svg width={w} height={w * 0.55} viewBox="0 0 100 55" style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
      <path d="M6 44 L6 32 Q6 26 14 25 L26 24 L38 10 Q41 7 46 7 L68 7 Q73 7 76 11 L85 24 L92 26 Q97 28 97 34 L97 44 Z" fill={CAR} />
      <path d="M41 12 L47 11 L56 11 L56 24 L31 24 Z" fill="#cfe6ff" />
      <path d="M60 11 L68 11 Q71 11 73 14 L80 24 L60 24 Z" fill="#cfe6ff" />
      <rect x="90" y="30" width="7" height="5" rx="2" fill="#ffe07a" />
      {wheel(25)}
      {wheel(77)}
    </svg>
  );
};

/** A straight road from x0 to x1 (band centred on y). */
const Road: React.FC<{ x0: number; x1: number; y: number; h?: number; dash?: number }> = ({ x0, x1, y, h = 56, dash = 0 }) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <rect x={x0} y={y - h / 2} width={x1 - x0} height={h} rx={10} fill={ROAD} />
    <line x1={x0 + 10} x2={x1 - 10} y1={y} y2={y} stroke="#fff" strokeWidth="6" strokeDasharray="26 22" strokeDashoffset={-dash} />
  </svg>
);

const Note: React.FC<{ text: string; x?: number; y: number; o?: number; right?: boolean }> = ({ text, x = 60, y, o = 1, right }) =>
  o > 0.01 ? <div style={{ position: 'absolute', ...(right ? { right: 1080 - x } : { left: x }), top: y, fontSize: 32, fontWeight: 800, color: C.muted, opacity: o, whiteSpace: 'nowrap' }}>{text}</div> : null;

// ---------- the four hook chips (bank order, equal) ----------
const CHOICES = ['2 weeks', '2 years', '20 years', '180 years'];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font?: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, font = 64, check }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 34, border: `6px solid ${C.blue}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, scale: String(scale) }}>
    <div style={{ fontSize: font * 0.68, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>About</div>
    <div style={{ fontSize: font, fontWeight: 900, color: C.ink, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{CHOICES[i]}</div>
    {check && (
      <div style={{ position: 'absolute', right: -16, top: -16, width: 64, height: 64, borderRadius: 32, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
    )}
  </div>
);

const GX = [104, 516];
const GY = [905, 1105];
const CW = 396;
const CH = 180;

const Grid: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => (
  <>
    {CHOICES.map((_, i) => (
      <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={pulse(i)} />
    ))}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={92} weight={900} align="center">{HEADLINE}</Text>;

/** The hook picture: Earth, a road and a car heading for the Sun (not to scale). */
const HookPic: React.FC = () => (
  <>
    <SunDisc cx={890} cy={700} r={120} />
    <div style={{ position: 'absolute', left: 40, top: 680 }}><EarthIcon size={110} /></div>
    <Road x0={150} x1={780} y={770} h={50} />
    <Car x={210} y={672} w={160} />
    <Note text="not to scale" x={1000} y={842} right />
  </>
);

const SETTLE = 4; // frames between the cards settling in
const PUSH_ORIGIN = '900px 1000px'; // keeps the grid's right edge inside x 920 while pushing in

const HookLayout: React.FC<{ push: number | null; pulse: (i: number) => number }> = ({ push, pulse }) => {
  const body = (
    <>
      <HookPic />
      <Grid pulse={pulse} />
    </>
  );
  return (
    <>
      <FunChip />
      <Headline />
      {push === null ? body : <PushIn frames={push} origin={PUSH_ORIGIN}>{body}</PushIn>}
    </>
  );
};

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout push={30} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {CHOICES.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout push={1} pulse={(i) => choicePulse(f, i)} />
      <CommentBubble text="Comment your guess!" choices={4} y={560} />
    </>
  );
};

// ---------- aha: the road to the Sun ----------
// lines: L0 0 (72) · L1 76 (142) · L2 221 (105) · L3 330 (88); scene 430
const ROAD_Y = 500;
const ROAD_X0 = 150;
const ROAD_X1 = 900;
const SUN_CX = 1060;
const SUN_R = 160;
const HIT = 8; // reveal: "About ONE hundred seventy-seven years"
const AHA_N = 430;

/** Car x along the road, g = frames since aha start (continues into reveal). Creeps, then speeds up on L3. */
const carX = (g: number) => (g < 330 ? lin(g, 0, 330, 170, 330) : g < AHA_N + HIT ? lin(g, 330, AHA_N + HIT, 330, 700) : 700 + 40 * ease(g, AHA_N + HIT, 20));
/** Years on the counter (g as above): 0 at L3 + 24, rolls up, lands on 177 on the reveal's spoken number. */
const yearsAt = (g: number) => (g < AHA_N ? lin(g, 354, AHA_N, 0, 124) : g < AHA_N + HIT ? lin(g, AHA_N, AHA_N + HIT, 124, 177) : 177);

const RoadScene: React.FC<{ g: number }> = ({ g }) => {
  const x = carX(g);
  return (
    <>
      <SunDisc cx={SUN_CX} cy={ROAD_Y} r={SUN_R} />
      <div style={{ position: 'absolute', left: 30, top: ROAD_Y - 60 }}><EarthIcon size={120} /></div>
      <Road x0={ROAD_X0} x1={ROAD_X1} y={ROAD_Y + 30} dash={x * 0.6} />
      <Car x={x} y={ROAD_Y - 58} w={140} spin={x * 4} />
      <div style={{ position: 'absolute', left: 950, top: ROAD_Y + 60, fontSize: 56, fontWeight: 900, color: SUN_INK }}>Sun</div>
    </>
  );
};

/** "≈ 93,000,000 miles" banner with an Earth-to-Sun arrow under it. */
const DistanceBanner: React.FC<{ miles: number; o: number; p: number }> = ({ miles, o, p }) =>
  o > 0.01 ? (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 60, width: 860, top: 276, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${p})`, background: C.ink, color: '#fff', borderRadius: 26, padding: '0 30px', fontSize: 66, fontWeight: 900, lineHeight: '92px', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
          ≈ {fmt(miles)} miles
        </div>
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <line x1={170} x2={860} y1={400} y2={400} stroke={C.ink} strokeWidth="6" strokeDasharray="4 0" />
        <path d="M150 400 L178 386 L178 414 Z" fill={C.ink} />
        <path d="M880 400 L852 386 L852 414 Z" fill={C.ink} />
      </svg>
    </div>
  ) : null;

/** Speedometer card: needle 0..1 of the sweep to 60 (gauge 0..80 mph). */
const Speedo: React.FC<{ p: number; needle: number; o?: number }> = ({ p, needle, o = 1 }) => {
  if (p <= 0.01 || o <= 0.01) return null;
  const ang = (v: number) => Math.PI + (v / 80) * Math.PI; // 0 mph left, 80 mph right
  const a = ang(60 * needle);
  return (
    <div style={{ position: 'absolute', left: 60, top: 626, width: 380, height: 260, opacity: o, transform: `scale(${p})`, transformOrigin: '50% 50%', boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 30, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
      <svg width="370" height="170" viewBox="-185 -150 370 170" style={{ position: 'absolute', left: 0, top: 8 }}>
        <path d="M-130 0 A130 130 0 0 1 130 0" fill="none" stroke={C.line} strokeWidth="18" strokeLinecap="round" />
        <path d={`M-130 0 A130 130 0 0 1 ${(130 * Math.cos(a)).toFixed(1)} ${(130 * Math.sin(a)).toFixed(1)}`} fill="none" stroke={C.blue} strokeWidth="18" strokeLinecap="round" />
        {[0, 20, 40, 60, 80].map((v) => (
          <line key={v} x1={108 * Math.cos(ang(v))} y1={108 * Math.sin(ang(v))} x2={92 * Math.cos(ang(v))} y2={92 * Math.sin(ang(v))} stroke={C.muted} strokeWidth="6" strokeLinecap="round" />
        ))}
        <line x1={0} y1={0} x2={104 * Math.cos(a)} y2={104 * Math.sin(a)} stroke={C.red} strokeWidth="9" strokeLinecap="round" />
        <circle r="14" fill={C.ink} />
      </svg>
      <div style={{ position: 'absolute', left: 0, width: 370, top: 178, textAlign: 'center', fontSize: 62, fontWeight: 900, color: C.blue, lineHeight: '66px' }}>60 mph</div>
    </div>
  );
};

/** "1 year ≈ 8,766 hours" calendar card. */
const YearCard: React.FC<{ p: number; numP: number; o?: number }> = ({ p, numP, o = 1 }) =>
  p > 0.01 && o > 0.01 ? (
    <div style={{ position: 'absolute', left: 480, top: 626, width: 530, height: 260, opacity: o, transform: `scale(${p})`, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 30, overflow: 'hidden', boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
      <div style={{ height: 100, background: C.violet, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1 year</div>
      {[56, 456].map((x) => <div key={x} style={{ position: 'absolute', left: x, top: 14, width: 18, height: 44, borderRadius: 9, background: '#fff', opacity: 0.8 }} />)}
      <div style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: C.ink, opacity: numP, transform: `scale(${0.7 + 0.3 * numP})` }}>≈ 8,766 hours</div>
    </div>
  ) : null;

/** The equation card (x 60..920, y 920..1300): two centred rows. */
const EqCard: React.FC<{ rows: { node: React.ReactNode; p: number }[]; o?: number; shift?: number }> = ({ rows, o = 1, shift = 0 }) =>
  o > 0.01 ? (
    <div style={{ position: 'absolute', left: 60, top: 930, width: 860, height: 360, opacity: o, transform: `translateY(${shift}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      {rows.map((r, k) => (
        <div key={k} style={{ opacity: Math.min(1, r.p * 2), transform: `scale(${r.p})`, fontSize: 76, fontWeight: 900, color: C.ink, lineHeight: '96px', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', display: 'flex', alignItems: 'center', gap: 18 }}>
          {r.node}
        </div>
      ))}
    </div>
  ) : null;

const Op: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.muted }}>{children}</span>;

/** "= [n] years" with the rolling year counter box. */
const YearsRow: React.FC<{ years: number; done: number }> = ({ years, done }) => (
  <>
    <Op>=</Op>
    <span style={{ display: 'inline-flex', justifyContent: 'center', minWidth: 230, padding: '0 20px', margin: '0 14px', borderRadius: 22, background: done > 0 ? C.green : C.ink, color: '#fff', transform: `scale(${1 + 0.12 * done})` }}>
      {done > 0 ? `≈ ${fmt(years)}` : fmt(years)}
    </span>
    <span>years</span>
  </>
);

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const miles = 93e6 * ease(f, 6, 46);
  const milesDone = f >= 52 ? pop(f, 52) : 0;
  const speedP = f >= l1 ? pop(f, l1) : 0;
  const needle = ease(f, l1 + 6, 22);
  const eq1 = at(scene, 1, 0.08); // ~"sixty"
  const eq2 = at(scene, 1, 0.36); // ~"one million five hundred fifty thousand hours"
  const yearP = f >= l2 ? pop(f, l2) : 0;
  const yearNum = at(scene, 2, 0.3); // ~"eight thousand seven hundred sixty-six"
  const swap = l3; // the equation card swaps to the division
  const div2 = l3 + 22; // "= [counter] years"
  const oldO = fadeTo(f, swap, 0, 8);
  const newIn = ease(f, swap + 4, 10);
  const yrs = yearsAt(f);
  const ticks = [20, 40, 60, 80, 100, 120].map((v) => Math.round(354 + ((AHA_N - 354) * v) / 124));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, 0, 10) }}>
      <RoadScene g={f} />
      <Note text="not to scale" y={ROAD_Y + 78} />
      <DistanceBanner miles={miles} o={ease(f, 2, 8)} p={1 + 0.08 * Math.sin(Math.min(1, milesDone) * Math.PI)} />
      <Speedo p={speedP} needle={needle} />
      <YearCard p={yearP} numP={ease(f, yearNum, 8)} />
      <EqCard
        o={oldO}
        shift={-30 * ease(f, swap, 8)}
        rows={[
          { node: <>93,000,000 <Op>÷</Op> 60</>, p: f >= eq1 ? pop(f, eq1) : 0 },
          { node: <><Op>=</Op> <span style={{ color: C.blue }}>1,550,000 hours</span></>, p: f >= eq2 ? pop(f, eq2) : 0 },
        ]}
      />
      {f >= swap && (
        <EqCard
          o={newIn}
          shift={30 * (1 - newIn)}
          rows={[
            { node: <>1,550,000 <Op>÷</Op> 8,766</>, p: 1 },
            { node: f >= div2 ? <YearsRow years={yrs} done={0} /> : <><Op>=</Op> ?</>, p: f >= div2 ? pop(f, div2) * 0.15 + 0.85 : 1 },
          ]}
        />
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[12, 22, 32, 42].map((g) => <Sfx key={g} at={g} src={SFX.click} volume={0.2} />)}
      <Sfx at={52} src={SFX.click} volume={0.3} />
      <Sfx at={l1} src={SFX.click} volume={0.28} />
      <Sfx at={eq1} src={SFX.click} volume={0.26} />
      <Sfx at={eq2} src={SFX.click} volume={0.3} />
      <Sfx at={l2} src={SFX.click} volume={0.28} />
      <Sfx at={yearNum} src={SFX.click} volume={0.26} />
      <Sfx at={swap} src={SFX.whoosh} volume={0.26} />
      <Sfx at={div2} src={SFX.click} volume={0.26} />
      {ticks.map((g) => <Sfx key={g} at={g} src={SFX.click} volume={0.18} />)}
      <Sfx at={AHA_N + HIT - 31} src={SFX.riser} volume={0.3} />
    </div>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = AHA_N + f;
  const call180 = at(scene, 0, 0.62); // ~"Call it one hundred eighty"
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const kmNum = at(scene, 1, 0.4); // ~"about one hundred seventy-one years"
  const done = f >= HIT ? pop(f, HIT) : 0;
  const chipPulse = 1 + (f >= call180 && f < call180 + 18 ? 0.1 * Math.sin(((f - call180) / 18) * Math.PI) : 0);
  const midO = fadeTo(f, l1 - 6, 0, 8);
  const kmP = f >= l1 ? pop(f, l1) : 0;
  return (
    <>
      <RoadScene g={g} />
      <Note text="not to scale" y={ROAD_Y + 78} />
      <DistanceBanner miles={93e6} o={fadeTo(f, HIT - 4, 0, 6)} p={1} />
      <Speedo p={1} needle={1} o={midO} />
      <YearCard p={1} numP={1} o={midO} />
      <EqCard
        rows={[
          { node: <>1,550,000 <Op>÷</Op> 8,766</>, p: 1 },
          { node: <YearsRow years={yearsAt(g)} done={done} />, p: 1 },
        ]}
      />
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 268, display: 'flex', justifyContent: 'center' }}>
          <div style={{ position: 'relative', width: 580, height: 124, transform: `scale(${pop(f, HIT) * chipPulse})` }}>
            <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `6px solid ${C.green}`, boxShadow: '0 10px 26px rgba(33,196,93,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
              <span style={{ color: C.muted, fontSize: 48 }}>About</span>
              <span style={{ color: C.ink }}>180 years</span>
            </div>
            <div style={{ position: 'absolute', right: -18, top: -18, width: 64, height: 64, borderRadius: 32, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
          </div>
        </div>
      )}
      {kmP > 0.01 && (
        <div style={{ position: 'absolute', left: 50, top: 626, width: 970, height: 260, transform: `scale(${kmP})`, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.violet}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>150,000,000 km <span style={{ color: C.muted }}>÷</span> 100 km/h</div>
          <div style={{ fontSize: 68, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap', opacity: ease(f, kmNum, 6), transform: `scale(${f >= kmNum ? pop(f, kmNum) : 0.6})` }}>≈ 171 years</div>
        </div>
      )}
      <Sfx at={HIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={HIT} src={SFX.click} volume={0.32} />
      <Sfx at={call180} src={SFX.click} volume={0.26} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={330} start={chime} seed={23} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.25} />
      <Sfx at={kmNum} src={SFX.click} volume={0.3} />
    </>
  );
};

// ---------- bonus: the Moon road ----------
const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inP = ease(f, 0, 14);
  const eq = at(scene, 0, 0.22); // ~"driving to the Moon"
  const days = at(scene, 0, 0.5); // ~"one hundred sixty-six days"
  const half = at(scene, 0, 0.8); // ~"Less than six months"
  const x = kf(f, [[6, 180], [days, 600]]);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * 160}px)` }}>
        <div style={{ position: 'absolute', left: 60, top: 280, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
        <div style={{ position: 'absolute', left: 40, top: 470 }}><EarthIcon size={120} /></div>
        <Road x0={160} x1={790} y={560} dash={x * 0.6} />
        <Car x={x} y={472} w={140} spin={x * 4} />
        <MoonDisc cx={890} cy={530} r={90} />
        <div style={{ position: 'absolute', left: 790, width: 200, top: 626, textAlign: 'center', fontSize: 56, fontWeight: 900, color: MOON_INK }}>Moon</div>
        <Note text="not to scale" y={608} />
      </div>
      {f >= eq && (
        <div style={{ position: 'absolute', left: 60, width: 960, top: 740, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, eq)})`, fontSize: 66, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
            238,855 miles <span style={{ color: C.muted }}>÷</span> 60 mph
          </div>
        </div>
      )}
      {f >= days && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 880, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, days)})`, background: C.green, color: '#fff', borderRadius: 30, padding: '0 40px', fontSize: 96, fontWeight: 900, lineHeight: '140px', whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.3)' }}>≈ 166 days</div>
        </div>
      )}
      {f >= half && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1100, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, half)}) rotate(-3deg)`, background: C.card, border: `6px solid ${C.violet}`, color: C.violet, borderRadius: 28, padding: '0 34px', fontSize: 72, fontWeight: 900, lineHeight: '110px', whiteSpace: 'nowrap' }}>&lt; 6 months</div>
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={eq} src={SFX.click} volume={0.26} />
      <Sfx at={days} src={SFX.click} volume={0.32} />
      <Sfx at={half} src={SFX.click} volume={0.3} />
    </>
  );
};

// End: back to the hook's layout (fully there from frame 0, no push) so the replay lands on frame 0 (loop);
// the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout push={null} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={560} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question, the road picture and the four chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={385} w={1040} size={104} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    <HookPic />
    {CHOICES.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[920, 1140][Math.floor(i / 2)]} w={460} h={196} font={70} />
    ))}
  </AbsoluteFill>
);
