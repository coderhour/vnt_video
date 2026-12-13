// Fun Science short "How long does Venus take to spin around once?" (1080x1920, ~38 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order: less than 1 Earth day / about 1 week / about 1 month /
// longer than a Venus year) under a flat Venus. `aha` (top view, not to scale): Earth spins once (1 day) and circles the
// Sun once (1 year); then Venus on a near-circular orbit with a flag, an "Earth days" clock and a "1 spin" ring: at 7 and
// 30 days the flag has barely turned (clockwise: Venus spins backwards); at 225 days the trip is done, the spin is not.
// `reveal`: on "Longer" the D chip pops; the clock runs on to 243, the ring closes ("1 spin = 243 days"), then two bars
// (1 spin 243 vs 1 trip 225). `bonus`: a Venus horizon with the Sun rising in the west. `end` = hook layout (loop).
// Spin is drawn against the fixed page (the stars), never against the Sun. Never "day" for the 243 days: "1 spin".
// Sources: see brief.md (NASA Venus facts; NSSDC Venus fact sheet).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { type Scene, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-12-venus-day-year';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const VENUS = '#f3e3b3';
const VENUS_BAND = '#e2c98a';
const VENUS_EDGE = '#d2b06a';
const SUN = '#ffc23d';
const SUN_EDGE = '#f59f0a';
const EARTH = '#3c83f6';
const LAND = '#21c45d';
const TRIP = '#f08a24'; // orange: trips around the Sun
const SPIN = C.violet; // purple: spins
const DARK = '#2a2f45';
const TITLE = '1 spin of Venus = ?';

const SPIN_DAYS = 243;
const TRIP_DAYS = 225;

// Frame of word `w` of line `i`, estimated from the SPOKEN text (character weights).
const wd = (scene: Scene, i: number, w: number) => {
  const l = scene.lines[i];
  const words = l.text.split(/\s+/);
  const weight = words.map((x) => x.length + 2);
  const total = weight.reduce((a, b) => a + b, 0);
  const before = weight.slice(0, w).reduce((a, b) => a + b, 0);
  return l.from + Math.round((l.frames * before) / total);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (deg: number) => (deg * Math.PI) / 180;
const kf = (f: number, p: [number, number][]) => {
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (f <= p[i][0]) {
      const [a, va] = p[i - 1];
      const [b, vb] = p[i];
      const t = (f - a) / (b - a);
      return va + (vb - va) * t * t * (3 - 2 * t);
    }
  }
  return p[p.length - 1][1];
};

// ---------- drawings ----------
/** Flat Venus: pale cream disc with soft cloud bands. `flag` = marker angle in degrees (math convention, 90 = up). */
const VenusBall: React.FC<{ cx: number; cy: number; r: number; flag?: number; ghost?: number; flagO?: number }> = ({ cx, cy, r, flag, ghost = 0, flagO = 1 }) => {
  const id = `vclip-${Math.round(cx)}-${Math.round(cy)}-${Math.round(r)}`;
  const fx = flag === undefined ? 0 : Math.cos(rad(flag));
  const fy = flag === undefined ? 0 : -Math.sin(rad(flag));
  const L = r * 1.5;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={VENUS} />
      <g clipPath={`url(#${id})`} opacity={0.75}>
        {[-0.55, -0.15, 0.25, 0.62].map((k, i) => (
          <ellipse key={i} cx={cx + (i % 2 ? 0.2 : -0.15) * r} cy={cy + k * r} rx={r * 1.15} ry={r * 0.12} fill={VENUS_BAND} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={VENUS_EDGE} strokeWidth={Math.max(3, r * 0.06)} />
      {ghost > 0.01 && (
        <line x1={cx} y1={cy} x2={cx} y2={cy - L} stroke={DARK} strokeWidth={5} strokeDasharray="10 9" opacity={0.45 * ghost} />
      )}
      {flag !== undefined && flagO > 0.01 && (
        <g opacity={flagO}>
          <line x1={cx} y1={cy} x2={cx + fx * L} y2={cy + fy * L} stroke={DARK} strokeWidth={7} strokeLinecap="round" />
          <g transform={`translate(${cx + fx * L} ${cy + fy * L}) rotate(${-flag + 90})`}>
            <path d={`M0 0 L${r * 0.55} ${r * 0.18} L0 ${r * 0.36} Z`} fill={C.red} />
          </g>
          <circle cx={cx} cy={cy} r={8} fill={DARK} />
        </g>
      )}
    </g>
  );
};

const EarthBall: React.FC<{ cx: number; cy: number; r: number; flag: number; o?: number }> = ({ cx, cy, r, flag, o = 1 }) => {
  const fx = Math.cos(rad(flag));
  const fy = -Math.sin(rad(flag));
  const L = r * 1.6;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill={EARTH} />
      <ellipse cx={cx - r * 0.3} cy={cy - r * 0.2} rx={r * 0.38} ry={r * 0.28} fill={LAND} />
      <ellipse cx={cx + r * 0.35} cy={cy + r * 0.35} rx={r * 0.3} ry={r * 0.2} fill={LAND} />
      <line x1={cx} y1={cy} x2={cx + fx * L} y2={cy + fy * L} stroke={DARK} strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(${cx + fx * L} ${cy + fy * L}) rotate(${-flag + 90})`}>
        <path d={`M0 0 L${r * 0.6} ${r * 0.2} L0 ${r * 0.4} Z`} fill={C.red} />
      </g>
    </g>
  );
};

const SunBall: React.FC<{ cx: number; cy: number; r: number; o?: number }> = ({ cx, cy, r, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <line key={i} x1={cx + Math.cos(a) * r * 1.2} y1={cy + Math.sin(a) * r * 1.2} x2={cx + Math.cos(a) * r * 1.5} y2={cy + Math.sin(a) * r * 1.5} stroke={SUN} strokeWidth={r * 0.16} strokeLinecap="round" />;
    })}
    <circle cx={cx} cy={cy} r={r} fill={SUN} stroke={SUN_EDGE} strokeWidth={5} />
  </g>
);

/** A clockwise arrow around a circle (start top-left, ending top-right). */
const SpinArrow: React.FC<{ cx: number; cy: number; r: number; color: string; w?: number }> = ({ cx, cy, r, color, w = 10 }) => {
  const a0 = rad(150);
  const a1 = rad(40);
  const p = (a: number) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  // arrow head at a1, pointing clockwise (tangent direction for decreasing angle)
  const tx = Math.sin(a1);
  const ty = Math.cos(a1);
  const s = w * 2.4;
  return (
    <g>
      <path d={`M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={`M${x1 + tx * s} ${y1 + ty * s} L${x1 - ty * s * 0.6} ${y1 + tx * s * 0.6} L${x1 + ty * s * 0.6} ${y1 - tx * s * 0.6} Z`} fill={color} />
    </g>
  );
};

// ---------- the four hook chips (bank order) ----------
const CHOICES: [string, string][] = [
  ['Less than', '1 Earth day'],
  ['About', '1 Earth week'],
  ['About', '1 Earth month'],
  ['Longer than', 'a Venus year'],
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, font, check }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${C.violet}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', scale: String(scale) }}>
    <div style={{ fontSize: font, fontWeight: 900, color: C.ink, lineHeight: 1.08, textAlign: 'center', whiteSpace: 'nowrap' }}>{CHOICES[i][0]}</div>
    <div style={{ fontSize: font, fontWeight: 900, color: C.ink, lineHeight: 1.08, textAlign: 'center', whiteSpace: 'nowrap' }}>{CHOICES[i][1]}</div>
    {check && (
      <div style={{ position: 'absolute', right: -16, top: -16, width: 64, height: 64, borderRadius: 32, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
    )}
  </div>
);

const GX = [60, 500];
const GY = [890, 1100];
const CW = 420;
const CH = 185;

const Grid: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number }> = ({ appear, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((_, i) => {
        const x = GX[i % 2];
        const y = GY[Math.floor(i / 2)];
        const p = pop(f, appear(i));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${C.line}`, opacity: 1 - Math.min(1, p) }} />
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} font={54} />}
          </div>
        );
      })}
    </>
  );
};

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const HookVenus: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
    <VenusBall cx={540} cy={690} r={130} />
    <SpinArrow cx={540} cy={690} r={168} color={SPIN} w={12} />
  </svg>
);

const SETTLE = 4;
const DONE = -999;

const HookLayout: React.FC<{ push: number; pulse: (i: number) => number; appear?: (i: number) => number }> = ({ push, pulse, appear = () => DONE }) => (
  <>
    <FunChip />
    <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{TITLE}</Text>
    <PushIn frames={push} origin="540px 900px">
      <HookVenus />
      <Grid appear={appear} pulse={pulse} />
    </PushIn>
  </>
);

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <HookLayout push={30} pulse={settle} />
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
      <CommentBubble text="Comment your guess!" choices={4} y={600} />
    </>
  );
};

// ---------- orbit diagram (top view) ----------
const OCX = 540;
const OCY = 800;
const OR = 255;
const VR = 66;
const ER = 42;
const orbitPos = (deg: number): [number, number] => [OCX + OR * Math.cos(rad(deg)), OCY - OR * Math.sin(rad(deg))];
// Venus: starts at the bottom (-90°), orbits counter-clockwise; spins clockwise (backwards), flag starts up (90°).
const vAngle = (day: number) => -90 + (360 * day) / TRIP_DAYS;
const vFlag = (day: number) => 90 - (360 * day) / SPIN_DAYS;
const STARS: [number, number, number][] = [[120, 560, 9], [960, 640, 7], [170, 1080, 8], [930, 1130, 9], [300, 470, 6], [800, 470, 6], [110, 840, 6], [990, 900, 6]];

const Star: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path d={`M${x} ${y - s * 2} Q${x} ${y} ${x + s * 2} ${y} Q${x} ${y} ${x} ${y + s * 2} Q${x} ${y} ${x - s * 2} ${y} Q${x} ${y} ${x} ${y - s * 2} Z`} fill="#c9c1f2" />
);

const arcPath = (a0: number, a1: number) => {
  // counter-clockwise from a0 to a1 (degrees, a1 > a0), split to stay below 360
  const span = Math.min(359.9, a1 - a0);
  const [x0, y0] = orbitPos(a0);
  const [x1, y1] = orbitPos(a0 + span);
  const large = span > 180 ? 1 : 0;
  return `M${x0} ${y0} A${OR} ${OR} 0 ${large} 0 ${x1} ${y1}`;
};

type OrbitState = {
  earth?: { angle: number; flag: number; o: number };
  venus?: { day: number; o: number; ghost: number; trail: number };
  orbitO?: number;
};

const Orbit: React.FC<{ s: OrbitState }> = ({ s }) => {
  const { earth, venus, orbitO = 1 } = s;
  let vPos: [number, number] = [0, 0];
  if (venus) vPos = orbitPos(vAngle(venus.day));
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: orbitO }}>
      {STARS.map(([x, y, r], i) => <Star key={i} x={x} y={y} s={r} />)}
      <circle cx={OCX} cy={OCY} r={OR} fill="none" stroke={C.line} strokeWidth={6} strokeDasharray="16 14" />
      {venus && venus.trail > 0.01 && venus.day > 0.2 && (
        <path d={arcPath(-90, vAngle(Math.min(venus.day, TRIP_DAYS)))} stroke={TRIP} strokeWidth={10} fill="none" strokeLinecap="round" opacity={venus.trail} />
      )}
      <SunBall cx={OCX} cy={OCY} r={62} />
      {earth && earth.o > 0.01 && (() => {
        const [x, y] = orbitPos(earth.angle);
        return <EarthBall cx={x} cy={y} r={ER} flag={earth.flag} o={earth.o} />;
      })()}
      {venus && venus.o > 0.01 && (
        <g opacity={venus.o}>
          <VenusBall cx={vPos[0]} cy={vPos[1]} r={VR} flag={vFlag(venus.day)} ghost={venus.ghost} />
        </g>
      )}
    </svg>
  );
};

// ---------- readouts ----------
const Clock: React.FC<{ day: number; o: number; scale?: number }> = ({ day, o, scale = 1 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: 60, top: 280, opacity: o, transform: `scale(${scale})`, transformOrigin: '0% 50%', background: C.ink, color: '#fff', borderRadius: 26, padding: '6px 30px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>
      Earth days: <span style={{ display: 'inline-block', minWidth: 110, color: '#ffd77a' }}>{Math.round(day)}</span>
    </div>
  );

const RX = 920;
const RY = 330;
const RRING = 58;
const SpinRing: React.FC<{ frac: number; o: number; label: string; done?: number }> = ({ frac, o, label, done = 0 }) => {
  if (o <= 0.01) return null;
  const fr = Math.max(0, Math.min(1, frac));
  const a = -90 + 360 * fr; // screen angle, clockwise from the top
  const x1 = RX + RRING * Math.cos(rad(a));
  const y1 = RY + RRING * Math.sin(rad(a));
  const large = fr > 0.5 ? 1 : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={RX} cy={RY} r={RRING} fill="#fff" stroke={C.line} strokeWidth={18} />
        {fr > 0.995 ? (
          <circle cx={RX} cy={RY} r={RRING} fill="none" stroke={SPIN} strokeWidth={18} />
        ) : fr > 0.003 ? (
          <path d={`M${RX} ${RY - RRING} A${RRING} ${RRING} 0 ${large} 1 ${x1} ${y1}`} stroke={SPIN} strokeWidth={18} fill="none" strokeLinecap="round" />
        ) : null}
        <VenusBall cx={RX} cy={RY} r={28} flag={90 - 360 * fr} />
      </svg>
      <div style={{ position: 'absolute', left: RX - 260, width: 370, top: RY + 78, display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ background: done > 0.5 ? SPIN : '#fff', color: done > 0.5 ? '#fff' : SPIN, border: `5px solid ${SPIN}`, borderRadius: 24, padding: '0 22px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${done > 0 ? 0.85 + 0.15 * Math.min(1.1, done) : 1})`, transformOrigin: '100% 50%' }}>{label}</div>
      </div>
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; text: string; color: string; o: number; anchor?: 'left' | 'right' | 'center'; solid?: boolean }> = ({ x, y, text, color, o, anchor = 'left', solid }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: anchor === 'left' ? x : anchor === 'right' ? x - 1000 : x - 500, width: 1000, top: y, display: 'flex', justifyContent: anchor === 'left' ? 'flex-start' : anchor === 'right' ? 'flex-end' : 'center', opacity: Math.min(1, o) }}>
      <div style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 24, padding: '0 22px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${o})`, transformOrigin: anchor === 'left' ? '0% 50%' : anchor === 'right' ? '100% 50%' : '50% 50%', boxShadow: '0 8px 22px rgba(30,40,80,0.10)' }}>{text}</div>
    </div>
  );

const Honesty: React.FC<{ o: number; text?: string; y?: number }> = ({ o, text = 'top view · not to scale', y = 1262 }) => (
  <div style={{ position: 'absolute', left: 60, width: 860, top: y, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted, opacity: o }}>{text}</div>
);

const Camera: React.FC<{ z: number; ox: number; oy: number; children: React.ReactNode }> = ({ z, ox, oy, children }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</div>
);

// aha timing, shared with reveal
const ahaDay = (scene: Scene, f: number) => {
  const l2 = at(scene, 2);
  const week = wd(scene, 2, 1);
  const month = wd(scene, 2, 3);
  const l3 = at(scene, 3);
  const trip = wd(scene, 3, 9);
  return kf(f, [[l2 + 2, 0], [week, 7], [month - 10, 7], [month, 30], [l3 + 4, 30], [trip, TRIP_DAYS]]);
};
const at = (scene: Scene, i: number, t = 0) => scene.lines[i].from + Math.round(scene.lines[i].frames * t);

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0: Earth demo
  const spin0 = wd(scene, 0, 1);
  const day0 = wd(scene, 0, 5);
  const circ0 = wd(scene, 0, 7);
  const year0 = wd(scene, 0, 12);
  const eFlag = 90 + 360 * kf(f, [[spin0, 0], [day0 + 2, 1]]) + (f > circ0 ? 45 * (f - circ0) : 0);
  const eAngle = -90 + 360 * kf(f, [[circ0 - 4, 0], [year0, 1]]);
  const yearPill = wd(scene, 0, 10); // "once a year"
  // L1: Venus appears, ring, clock
  const l1 = at(scene, 1);
  const slowly = wd(scene, 1, 3);
  const clock = wd(scene, 1, 7);
  const earthO = fadeTo(f, l1 + 2, 0, 12);
  const venusO = ease(f, l1, 12);
  const day = ahaDay(scene, f);
  const week = wd(scene, 2, 1);
  const month = wd(scene, 2, 3);
  const notYet = wd(scene, 2, 7);
  const l3 = at(scene, 3);
  const tripDone = wd(scene, 3, 9);
  // camera: zoom onto Venus while it barely turns (L2), back out for the full trip (L3)
  const [zx, zy] = orbitPos(vAngle(20));
  const z = kf(f, [[0, 1], [week - 16, 1], [week + 6, 1.3], [l3 - 4, 1.3], [l3 + 18, 1]]);
  const tripLabel = f >= tripDone ? pop(f, tripDone) : 0;
  return (
    <>
      <Camera z={z} ox={zx} oy={zy}>
        <Orbit
          s={{
            earth: { angle: eAngle, flag: eFlag, o: earthO },
            venus: { day, o: venusO, ghost: ease(f, slowly, 10), trail: ease(f, at(scene, 2), 8) },
          }}
        />
      </Camera>
      {/* L0 labels */}
      <Pill x={1020} y={280} anchor="right" text="1 spin = 1 day" color={SPIN} o={pop(f, day0) * fadeTo(f, l1 + 4, 0, 10)} />
      <Pill x={1020} y={380} anchor="right" text="1 trip = 1 year" color={TRIP} o={pop(f, yearPill) * fadeTo(f, l1 + 4, 0, 10)} />
      <Pill x={60} y={280} text="Earth" color={EARTH} solid o={ease(f, 0, 8) * fadeTo(f, l1 + 4, 0, 10)} />
      {/* L1+: Venus */}
      <Pill x={60} y={280} text="Venus" color={VENUS_EDGE} solid o={pop(f, l1 + 14) * fadeTo(f, clock - 6, 0, 6)} />
      <SpinRing frac={day / SPIN_DAYS} o={ease(f, slowly, 10)} label="1 spin" />
      <Clock day={day} o={ease(f, clock, 8)} scale={0.9 + 0.1 * pop(f, clock)} />
      <Pill x={60} y={390} text="1 week" color={C.ink} o={pop(f, week) * fadeTo(f, month - 6, 0, 6)} />
      <Pill x={60} y={390} text="1 month" color={C.ink} o={pop(f, month) * fadeTo(f, l3, 0, 8)} />
      <Pill x={540} y={1150} anchor="center" text="not even close!" color={SPIN} o={pop(f, notYet) * fadeTo(f, l3 - 2, 0, 8)} />
      <Pill x={60} y={390} text={`1 trip = ${TRIP_DAYS} days ✓`} color={TRIP} solid o={tripLabel} />
      <Honesty o={ease(f, 4, 10)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={spin0} src={SFX.click} volume={0.22} />
      <Sfx at={day0} src={SFX.click} volume={0.28} />
      <Sfx at={yearPill} src={SFX.click} volume={0.28} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.22} />
      <Sfx at={slowly} src={SFX.click} volume={0.25} />
      <Sfx at={clock} src={SFX.click} volume={0.3} />
      <Sfx at={week - 16} src={SFX.whoosh} volume={0.2} />
      <Sfx at={week} src={SFX.click} volume={0.3} />
      <Sfx at={month} src={SFX.click} volume={0.3} />
      <Sfx at={notYet} src={SFX.click} volume={0.22} />
      <Sfx at={l3 - 4} src={SFX.whoosh} volume={0.22} />
      <Sfx at={tripDone} src={SFX.click} volume={0.3} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const AnswerChip: React.FC<{ s: number }> = ({ s }) =>
  s <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: 540 - 215, top: 1120, transform: `scale(${s})`, transformOrigin: '50% 50%' }}>
      <Chip i={3} x={0} y={0} w={430} h={180} font={60} check />
    </div>
  );

const BX0 = 100;
const BW = 760; // 243 days
const Bar: React.FC<{ y: number; label: string; days: number; color: string; grow: number; o: number }> = ({ y, label, days, color, grow, o }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: BX0, top: 0, fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ position: 'absolute', left: BX0, top: 84, width: (BW * days * grow) / SPIN_DAYS, height: 100, borderRadius: 22, background: color, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
        <span style={{ color: '#fff', fontSize: 56, fontWeight: 900, paddingRight: 24, whiteSpace: 'nowrap', opacity: grow > 0.6 ? 1 : 0 }}>{days} days</span>
      </div>
    </div>
  );

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 2; // "Longer"
  const two = wd(scene, 0, 8); // "two hundred forty-three"
  const full = two + 14;
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const trip = wd(scene, 1, 3); // "trip around the Sun"
  const day = kf(f, [[6, TRIP_DAYS], [full, SPIN_DAYS]]);
  const diagO = fadeTo(f, l1 - 6, 0, 12);
  const barsO = ease(f, l1 - 2, 10);
  const spinDone = f >= full ? pop(f, full) : 0;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: diagO }}>
        <Orbit s={{ venus: { day, o: 1, ghost: 1, trail: 1 } }} />
        <SpinRing frac={day / SPIN_DAYS} o={1} label="1 spin" done={spinDone} />
        <Pill x={1030} y={RY + 168} anchor="right" text={`= ${SPIN_DAYS} days`} color={SPIN} solid o={spinDone} />
        <Clock day={day} o={1} scale={f >= full ? 0.92 + 0.08 * pop(f, full) : 1} />
        <Pill x={60} y={390} text={`1 trip = ${TRIP_DAYS} days ✓`} color={TRIP} solid o={1} />
        <Honesty o={1} />
      </div>
      {/* bars on one scale from zero */}
      <div style={{ position: 'absolute', inset: 0, opacity: barsO }}>
        <div style={{ position: 'absolute', left: BX0 - 6, top: 470, width: 6, height: 560, background: C.ink, borderRadius: 3 }} />
        <Bar y={500} label="1 spin" days={SPIN_DAYS} color={SPIN} grow={ease(f, l1, 16)} o={1} />
        <Bar y={770} label="1 trip around the Sun" days={TRIP_DAYS} color={TRIP} grow={ease(f, trip, 16)} o={ease(f, trip - 4, 6)} />
      </div>
      <AnswerChip s={f >= hit ? pop(f, hit) : 0} />
      <Sfx at={hit} src={SFX.click} volume={0.25} />
      <Sfx at={full} src={SFX.click} volume={0.3} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.22} />
      <Sfx at={trip} src={SFX.click} volume={0.28} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={760} start={chime} seed={10} />
    </>
  );
};

// ---------- bonus: sunrise in the west ----------
const PX = 60;
const PY = 430;
const PW = 960;
const PH = 820;
const HORIZON = 600; // panel-local y of the ground line

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = wd(scene, 0, 4); // "backwards"
  const rises = wd(scene, 0, 9); // "rises"
  const west = wd(scene, 0, 12); // "west"
  const panel = ease(f, 0, 12);
  const rise = kf(f, [[rises - 8, 0], [rises + 34, 1]]);
  const sunX = 230;
  const sunY = HORIZON + 70 - 250 * rise;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 280, opacity: ease(f, 0, 8), background: C.amber, color: '#fff', borderRadius: 26, padding: '6px 30px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      {/* backwards spin badge */}
      <div style={{ position: 'absolute', left: 470, top: 262, width: 560, height: 120, opacity: pop(f, back) > 0.01 ? Math.min(1, pop(f, back)) : 0, transform: `scale(${Math.max(0.01, pop(f, back))})`, transformOrigin: '100% 50%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }}>
        <svg width={120} height={120} viewBox="0 0 120 120">
          <VenusBall cx={60} cy={60} r={32} />
          <SpinArrow cx={60} cy={60} r={48} color={SPIN} w={8} />
        </svg>
        <div style={{ fontSize: 56, fontWeight: 900, color: SPIN, whiteSpace: 'nowrap' }}>spins backwards</div>
      </div>
      <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, borderRadius: 40, overflow: 'hidden', opacity: panel, transform: `translateY(${(1 - panel) * 30}px)` }}>
        <svg width={PW} height={PH} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <linearGradient id="venus-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e9c27a" />
              <stop offset="1" stopColor="#f6dfa6" />
            </linearGradient>
            <linearGradient id="venus-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#b8642e" />
              <stop offset="1" stopColor="#8a4520" />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={PW} height={PH} fill="url(#venus-sky)" />
          {/* thick haze bands */}
          {[90, 200, 320, 430].map((y, i) => (
            <ellipse key={i} cx={PW / 2 + (i % 2 ? 140 : -120)} cy={y} rx={560} ry={34} fill="#fff3d0" opacity={0.35} />
          ))}
          {/* the Sun (hazy, behind the clouds) */}
          <circle cx={sunX} cy={sunY} r={95} fill="#fff6d8" opacity={0.55} />
          <circle cx={sunX} cy={sunY} r={62} fill="#fff1c2" stroke="#ffd56a" strokeWidth={6} />
          {/* ground */}
          <path d={`M0 ${HORIZON} L${PW * 0.3} ${HORIZON - 26} L${PW * 0.5} ${HORIZON - 6} L${PW * 0.72} ${HORIZON - 40} L${PW} ${HORIZON - 8} L${PW} ${PH} L0 ${PH} Z`} fill="url(#venus-ground)" />
          {[[150, 690, 60, 16], [520, 720, 80, 18], [760, 680, 50, 14], [330, 760, 70, 16]].map(([x, y, rx, ry], i) => (
            <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#7a3c1a" opacity={0.5} />
          ))}
          {/* rising arrow */}
          {rise > 0.05 && (
            <g opacity={Math.min(1, rise * 2)}>
              <line x1={sunX + 120} y1={HORIZON - 20} x2={sunX + 120} y2={HORIZON - 200} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
              <path d={`M${sunX + 96} ${HORIZON - 190} L${sunX + 144} ${HORIZON - 190} L${sunX + 120} ${HORIZON - 230} Z`} fill={C.ink} />
            </g>
          )}
        </svg>
        {/* compass labels on the ground */}
        {[['W', 90], ['E', 800]].map(([t, x]) => {
          const isW = t === 'W';
          const s = isW && f >= west ? 1 + 0.25 * Math.sin(Math.min(1, (f - west) / 14) * Math.PI) : 1;
          return (
            <div key={t as string} style={{ position: 'absolute', left: (x as number) - 50, top: HORIZON + 60, width: 100, height: 100, borderRadius: 50, background: '#fff', color: isW ? C.red : C.ink, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 6px 18px rgba(0,0,0,0.2)' }}>{t}</div>
          );
        })}
        <div style={{ position: 'absolute', left: 140, top: HORIZON + 86, fontSize: 44, fontWeight: 900, color: '#fff' }}>west</div>
        <div style={{ position: 'absolute', left: 660, top: HORIZON + 86, fontSize: 44, fontWeight: 900, color: '#fff' }}>east</div>
      </div>
      <Pill x={540} y={PY + 30} anchor="center" text="Sun rises in the west" color={C.red} o={pop(f, west)} />
      <Honesty o={panel} text="simplified drawing" y={1262} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={back} src={SFX.click} volume={0.28} />
      <Sfx at={rises - 8} src={SFX.whoosh} volume={0.2} />
      <Sfx at={west} src={SFX.click} volume={0.3} />
    </>
  );
};

// End: back to the hook layout so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{TITLE}</Text>
      <HookVenus />
      <Grid appear={() => DONE} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={600} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question, Venus and the four chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={380} w={1000} size={110} weight={900} align="center" style={{ lineHeight: 1.05 }}>{TITLE}</Text>
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
      <VenusBall cx={540} cy={690} r={130} />
      <SpinArrow cx={540} cy={690} r={168} color={SPIN} w={12} />
    </svg>
    {CHOICES.map((_, i) => (
      <Chip key={i} i={i} x={[50, 550][i % 2]} y={[900, 1120][Math.floor(i / 2)]} w={480} h={200} font={60} />
    ))}
  </AbsoluteFill>
);
