// Fun Science short "Hot as…?" (1080x1920, ~41 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order boiling water, lava, the Sun's surface, lightning) with small
// icons; `aha` = one tall °C thermometer (0…6,000, linear) on the right: boiling water 100 °C, lava ≈ 1,170 °C, then an
// Earth cross-section slides in on the left (simplified drawing), a drill dives through crust and mantle ("5,000+ km"),
// reaches the glowing inner core and the column climbs to ≈ 5,400 °C; the four chip icons line up as "?"; `reveal` =
// "The surface of the Sun" ✓, the Sun icon slides to ≈ 5,500 °C right beside the core's mark ("almost the same!"),
// lightning ≈ 28,000 °C stays off the chart; inner core = iron + nickel; `bonus` = pressure arrows squeezing the
// still-solid inner core; `end` = hook layout (loop). Drawings are ours (flat SVG). Sources: see brief.md.
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent } from '../../../lib/Explainer';
import type { Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-earth-core-sun-hot';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const WATER = C.blue;
const LAVA = '#e2541c';
const SUN_INK = '#d98a00';
const BOLT_INK = '#7b61ff';
const CRUST = '#8b5a2b';
const MANTLE = '#e8743b';
const OUTER = '#f5a623';
const INNER = '#ffd84a';
const HEADLINE = 'Hot as…?';

// ---------- icons (flat SVG, ours; viewBox 100x100) ----------
type Kind = 'pot' | 'volcano' | 'sun' | 'bolt';
const Icon: React.FC<{ kind: Kind; h: number; f?: number }> = ({ kind, h, f = 0 }) => (
  <svg width={h} height={h} viewBox="0 0 100 100" style={{ display: 'block', overflow: 'visible' }}>
    {kind === 'pot' && (
      <>
        {[32, 50, 68].map((x, k) => (
          <path key={x} d={`M${x} 34 q -7 -8 0 -15 q 7 -7 0 -14`} stroke="#9fb3d9" strokeWidth="5" fill="none" strokeLinecap="round" transform={`translate(0 ${-2 * Math.sin(f / 6 + k)})`} />
        ))}
        <rect x="14" y="44" width="72" height="44" rx="10" fill="#7d8596" />
        <rect x="8" y="38" width="84" height="12" rx="6" fill="#5b6472" />
        <rect x="2" y="52" width="12" height="8" rx="4" fill="#5b6472" />
        <rect x="86" y="52" width="12" height="8" rx="4" fill="#5b6472" />
        <path d="M22 46 q 7 -6 14 0 t 14 0 t 14 0 t 14 0" stroke={WATER} strokeWidth="5" fill="none" />
      </>
    )}
    {kind === 'volcano' && (
      <>
        <path d="M6 92 L38 30 L62 30 L94 92 Z" fill="#8d6e5a" />
        <path d="M38 30 L62 30 L56 42 L50 36 L44 46 Z" fill={LAVA} />
        <path d="M44 46 L50 36 L52 60 Z" fill={LAVA} />
        <circle cx="40" cy="18" r="7" fill="#b0b6c2" />
        <circle cx="54" cy="12" r="9" fill="#c3c9d6" />
        <circle cx="66" cy="20" r="6" fill="#b0b6c2" />
      </>
    )}
    {kind === 'sun' && (
      <>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <line key={i} x1={50 + Math.cos(a) * 36} y1={50 + Math.sin(a) * 36} x2={50 + Math.cos(a) * 48} y2={50 + Math.sin(a) * 48} stroke="#ffb020" strokeWidth="7" strokeLinecap="round" />;
        })}
        <circle cx="50" cy="50" r="30" fill="#ffc933" stroke="#f59f0a" strokeWidth="4" />
      </>
    )}
    {kind === 'bolt' && <path d="M58 2 L18 56 L46 56 L36 98 L82 38 L54 38 Z" fill="#ffd23f" stroke="#e0a800" strokeWidth="4" strokeLinejoin="round" />}
  </svg>
);

// ---------- the Earth cross-section (simplified, crust thicker than real) ----------
const RM = 0.546; // outer core / Earth radius (3,480 / 6,371)
const RI = 0.19; // inner core / Earth radius (1,221 / 6,371)
const Earth: React.FC<{ cx: number; cy: number; r: number; glow?: number; f?: number }> = ({ cx, cy, r, glow = 0, f = 0 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={CRUST} />
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="#4aa3df" strokeWidth={Math.max(3, r * 0.025)} />
    <circle cx={cx} cy={cy} r={r * 0.95} fill={MANTLE} />
    <circle cx={cx} cy={cy} r={r * RM} fill={OUTER} />
    {glow > 0.01 && <circle cx={cx} cy={cy} r={r * RI * (1.5 + 0.12 * Math.sin(f / 5))} fill="#fff3b0" opacity={0.55 * glow} />}
    <circle cx={cx} cy={cy} r={r * RI} fill={INNER} stroke={glow > 0.01 ? '#fff' : '#e9b800'} strokeWidth={Math.max(2, r * 0.012)} />
  </g>
);

// ---------- chips (bank order, equal) ----------
const CHIPS: { kind: Kind; l1: string; l2: string; color: string }[] = [
  { kind: 'pot', l1: 'Boiling', l2: 'water', color: WATER },
  { kind: 'volcano', l1: 'Lava from', l2: 'a volcano', color: LAVA },
  { kind: 'sun', l1: 'The surface', l2: 'of the Sun', color: SUN_INK },
  { kind: 'bolt', l1: 'A lightning', l2: 'bolt', color: BOLT_INK },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean; row?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check, row }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 20 : 10, scale: String(scale) }}>
      <Icon kind={c.kind} h={drawH} />
      {row ? (
        <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1, whiteSpace: 'nowrap' }}>{`${c.l1} ${c.l2}`}</div>
      ) : (
        <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.04, textAlign: 'center', whiteSpace: 'nowrap' }}>{c.l1}<br />{c.l2}</div>
      )}
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 62, height: 62, borderRadius: 31, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [520, 820];
const CW = 400;
const CH = 284;
const DONE = -999;

const Grid: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number }> = ({ appear, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHIPS.map((_, i) => {
        const p = pop(f, appear(i));
        return p > 0.01 ? <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={p * pulse(i)} drawH={112} font={56} /> : null;
      })}
    </>
  );
};

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={375} w={1040} size={100} weight={900} align="center">{HEADLINE}</Text>;

/** Frame-0 art under the chips: an Earth cross-section with a dashed "dig" line to the core. */
const HookArt: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    <Earth cx={490} cy={1218} r={92} glow={1} />
    <line x1={490} y1={1112} x2={490} y2={1196} stroke="#fff" strokeWidth={6} strokeDasharray="10 8" />
  </svg>
);

const SETTLE = 4;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="540px 820px">
        <Grid appear={() => DONE} pulse={settle} />
        <HookArt />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {CHIPS.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={1} origin="540px 820px">
        <Grid appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
        <HookArt />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1130} />
    </>
  );
};

// ---------- helpers ----------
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
const crossing = (fn: (g: number) => number, v: number, a: number, b: number) => {
  for (let g = a; g < b; g++) if (fn(g) < v && fn(g + 1) >= v) return g + 1;
  return -1;
};

// ---------- thermometer (°C, 0…6,000, linear) ----------
const TCX = 840;
const TUBE_L = 800;
const TUBE_W = 80;
const TUBE_TOP = 500;
const BULB_Y = 1262;
const TY = (v: number) => 1220 - (v * 700) / 6000;
const TICKS = [0, 1000, 2000, 3000, 4000, 5000, 6000];

const Thermo: React.FC<{ v: number; o?: number; unitO?: number; hiTicksO?: number }> = ({ v, o = 1, unitO = 1, hiTicksO = 1 }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: o }}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="ec-col" x1="0" y1={TY(6000)} x2="0" y2={TY(0)} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ff3d1f" />
          <stop offset="1" stopColor="#ffb020" />
        </linearGradient>
      </defs>
      <rect x={TUBE_L} y={TUBE_TOP} width={TUBE_W} height={BULB_Y - TUBE_TOP} rx={TUBE_W / 2} fill="#fff" stroke="#c9cfdd" strokeWidth="6" />
      <rect x={TUBE_L + 22} y={TY(Math.max(0, v))} width={36} height={1240 - TY(Math.max(0, v))} fill="url(#ec-col)" />
      <circle cx={TCX} cy={BULB_Y} r={56} fill="#fff" stroke="#c9cfdd" strokeWidth="6" />
      <circle cx={TCX} cy={BULB_Y} r={40} fill="#ffb020" />
      {TICKS.map((t) => <line key={t} x1={TUBE_L - 14} x2={TUBE_L} y1={TY(t)} y2={TY(t)} stroke="#b8bfcf" strokeWidth="5" />)}
    </svg>
    {TICKS.map((t) => (
      <div key={t} style={{ position: 'absolute', left: TUBE_L + TUBE_W + 10, width: 150, top: TY(t) - 24, fontSize: 40, fontWeight: 900, color: C.muted, lineHeight: '48px', opacity: TY(t) < 900 ? (t >= 5000 ? hiTicksO : 1) : 0 }}>
        {t.toLocaleString('en-US')}
      </div>
    ))}
    <div style={{ position: 'absolute', left: TCX - 80, width: 160, top: TUBE_TOP - 66, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.muted, opacity: unitO }}>°C</div>
  </div>
);

/** A readout pill whose right edge sits at x 780, with a dashed line to the tube at temperature v. */
const Mark: React.FC<{ v: number; p: number; top: number; bg: string; children: React.ReactNode; o?: number; icon?: Kind }> = ({ v, p, top, bg, children, o = 1, icon }) =>
  p > 0.01 ? (
    <>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: o }}>
        <line x1={700} x2={TUBE_L + TUBE_W + 6} y1={TY(v)} y2={TY(v)} stroke={bg} strokeWidth={6} strokeDasharray="14 9" />
      </svg>
      <div style={{ position: 'absolute', right: 1080 - 780, top, opacity: o, transform: `scale(${p})`, transformOrigin: '100% 50%', display: 'flex', alignItems: 'center', gap: 10, background: bg, color: '#fff', borderRadius: 22, padding: '2px 22px 2px 14px', fontSize: 58, fontWeight: 900, lineHeight: '78px', whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(30,40,80,0.14)' }}>
        {icon && <span style={{ background: '#fff', borderRadius: 16, padding: 4, display: 'flex' }}><Icon kind={icon} h={58} /></span>}
        {children}
      </div>
    </>
  ) : null;

const Label: React.FC<{ x: number; y: number; p: number; o?: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, p, o = 1, color, children, size = 56 }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0% 50%', opacity: o, background: C.card, border: `5px solid ${color}`, color, borderRadius: 22, padding: '0 22px', fontSize: size, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(30,40,80,0.14)' }}>
      {children}
    </div>
  ) : null;

const Note: React.FC<{ o: number; text: string; x?: number; y?: number }> = ({ o, text, x = 60, y = 1290 }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 800, color: C.muted, opacity: o }}>{text}</div> : null;

// Earth in the aha (screen coords)
const EX = 290;
const EY = 930;
const ER = 230;
const CORE_TOP = EY - ER * RI; // drill stops here
const SURF = EY - ER;

// column level, g = frames since aha start (continues into reveal / bonus)
const level = (g: number) => {
  if (g < 160) return kf(g, [[16, 0], [30, 100], [112, 100], [150, 1170]]);
  return kf(g, [[360, 1170], [412, 5400]]);
};
const STOP = 412;

// aha timings (lines at 0 / 167 / 304 / 442, scene 496)
const VOL = 72; // "Lava from a volcano"
const EIN = 167; // "Now dig down"
const D0 = 180;
const D1 = 340; // drill reaches the inner core (~"inner core")
const drillY = (f: number) => kf(f, [[D0, SURF - 70], [D1, CORE_TOP - 6]]);
const ROW_X = [60, 210, 360, 510];
const ROW_Y = 1170;
const HIT = 12; // "The surface…" (word 2)

const Drill: React.FC<{ y: number; o: number }> = ({ y, o }) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: o }}>
    {y > SURF && <line x1={EX} x2={EX} y1={SURF - 4} y2={y - 30} stroke="#fff" strokeWidth={8} strokeDasharray="14 10" />}
    <g transform={`translate(${EX} ${y})`}>
      <rect x={-16} y={-96} width={32} height={48} rx={6} fill="#5b6472" />
      <path d="M-24 -50 L24 -50 L0 0 Z" fill="#9aa2b2" stroke="#5b6472" strokeWidth={4} strokeLinejoin="round" />
      <path d="M-18 -38 L14 -30 M-10 -22 L8 -16" stroke="#5b6472" strokeWidth={4} />
    </g>
  </svg>
);

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = level(f);
  const earthIn = ease(f, EIN, 18);
  const potBig = f < EIN ? ease(f, 2, 10) * fadeTo(f, VOL - 6, 0, 8) : 0;
  const volBig = f >= VOL && f < EIN + 12 ? pop(f, VOL) * fadeTo(f, EIN, 0, 10) : 0;
  const depth = 237; // ~"five thousand kilometers"
  const crust = 255; // ~"crust"
  const mantle = 275; // ~"mantle"
  const outer = at(scene, 2, 0.03);
  const q = at(scene, 3, 0.25); // ~"which of these"
  const pillsSmall = ease(f, EIN, 14); // boiling / lava pills shrink to icons when the Earth comes in
  const crosses = [1000, 2000, 3000, 4000, 5000].map((t) => crossing(level, t, 350, 420));
  return (
    <>
      <Thermo v={v} />
      {/* L0: the big icons on the left */}
      {potBig > 0.01 && <div style={{ position: 'absolute', left: 120, top: 640, opacity: potBig }}><Icon kind="pot" h={380} f={f} /></div>}
      {volBig > 0.01 && <div style={{ position: 'absolute', left: 120, top: 640, transform: `scale(${volBig})` }}><Icon kind="volcano" h={380} /></div>}
      {f < EIN + 16 && (
        <>
          <Mark v={100} p={f >= 30 ? pop(f, 30) : 0} top={TY(100) - 100} bg={WATER} o={1 - pillsSmall} icon="pot">100 °C</Mark>
          <Mark v={1170} p={f >= 150 ? pop(f, 150) : 0} top={TY(1170) - 100} bg={LAVA} o={1 - pillsSmall} icon="volcano">≈ 1,170 °C</Mark>
        </>
      )}
      {/* small icons at their marks once the Earth is in */}
      {f >= EIN && (
        <>
          <div style={{ position: 'absolute', left: 700, top: TY(100) - 36, opacity: pillsSmall }}><Icon kind="pot" h={72} /></div>
          <div style={{ position: 'absolute', left: 700, top: TY(1170) - 36, opacity: pillsSmall }}><Icon kind="volcano" h={72} /></div>
        </>
      )}
      {f >= EIN && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: earthIn, transform: `translateX(${(1 - earthIn) * -300}px)` }}>
          <Earth cx={EX} cy={EY} r={ER} glow={ease(f, D1, 12)} f={f} />
        </svg>
      )}
      {f >= D0 - 10 && <Drill y={drillY(f)} o={ease(f, D0 - 10, 8) * fadeTo(f, q - 6, 0, 8)} />}
      <Label x={EX + 20} y={SURF - 120} p={f >= depth ? pop(f, depth) : 0} o={fadeTo(f, outer, 0, 8)} color="#5b6472">↓ 5,000+ km</Label>
      <Label x={60} y={SURF - 120} p={f >= crust ? pop(f, crust) : 0} o={fadeTo(f, outer, 0, 8)} color={CRUST}>crust</Label>
      <Label x={60} y={EY - 150} p={f >= mantle ? pop(f, mantle) : 0} o={fadeTo(f, STOP - 10, 0, 8)} color="#c4521f">mantle</Label>
      <Label x={EX + 30} y={EY + 70} p={f >= outer ? pop(f, outer) : 0} color="#c47d00">outer core</Label>
      <Label x={60} y={EY + 160} p={f >= D1 ? pop(f, D1) : 0} color="#b88a00">inner core</Label>
      <Mark v={5400} p={f >= STOP ? pop(f, STOP) : 0} top={TY(5400) + 14} bg="#e2541c">core ≈ 5,400 °C</Mark>
      {/* L3: the four choices line up as "?" */}
      {CHIPS.map((c, i) =>
        f >= q + 5 * i ? (
          <div key={i} style={{ position: 'absolute', left: ROW_X[i], top: ROW_Y, width: 130, height: 130, transform: `scale(${pop(f, q + 5 * i)})`, background: C.card, border: `5px solid ${c.color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon kind={c.kind} h={92} />
            <div style={{ position: 'absolute', right: -14, top: -14, width: 50, height: 50, borderRadius: 25, background: C.violet, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
          </div>
        ) : null,
      )}
      <Note o={earthIn * fadeTo(f, q - 4, 0, 6)} text="simplified drawing, layers not to scale" />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={30} src={SFX.click} volume={0.3} />
      <Sfx at={VOL} src={SFX.click} volume={0.26} />
      <Sfx at={150} src={SFX.click} volume={0.3} />
      <Sfx at={EIN} src={SFX.whoosh} volume={0.28} />
      <Sfx at={D0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={depth} src={SFX.click} volume={0.26} />
      <Sfx at={crust} src={SFX.click} volume={0.24} />
      <Sfx at={mantle} src={SFX.click} volume={0.24} />
      <Sfx at={outer} src={SFX.click} volume={0.24} />
      <Sfx at={D1} src={SFX.whoosh} volume={0.25} />
      {crosses.map((g, k) => g > 0 && <Sfx key={k} at={g} src={SFX.click} volume={0.22} />)}
      <Sfx at={STOP} src={SFX.click} volume={0.32} />
      {CHIPS.map((_, i) => <Sfx key={`q${i}`} at={q + 5 * i} src={SFX.click} volume={0.24} />)}
      <Sfx at={scene.frames + HIT - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide0 = 40;
  const slide1 = 66; // ~"five thousand five hundred"
  const same = 88; // "Almost the same!"
  const bolt = 112;
  const chime = at(scene, 0, 0.95);
  const l1 = at(scene, 1, 0);
  const iron = l1 + 6;
  const others = fadeTo(f, HIT + 6, 0, 10);
  const sp = ease(f, slide0, slide1 - slide0);
  const sunX = ROW_X[2] + (TUBE_L + TUBE_W + 12 - ROW_X[2]) * sp;
  const sunY = ROW_Y + (TY(5500) - 50 - ROW_Y) * sp;
  const sunS = 1 - 0.23 * sp;
  const boltP = ease(f, bolt, 12);
  return (
    <>
      <Thermo v={5400} unitO={0} hiTicksO={fadeTo(f, slide0 + 8, 0, 10)} />
      <div style={{ position: 'absolute', left: 700, top: TY(100) - 36, opacity: fadeTo(f, bolt, 0, 8) }}><Icon kind="pot" h={72} /></div>
      <div style={{ position: 'absolute', left: 700, top: TY(1170) - 36, opacity: fadeTo(f, bolt, 0, 8) }}><Icon kind="volcano" h={72} /></div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <Earth cx={EX} cy={EY} r={ER} glow={1} f={f + 496} />
      </svg>
      <Label x={EX + 30} y={EY + 70} p={1} o={fadeTo(f, l1 - 8, 0, 8)} color="#c47d00">outer core</Label>
      <Label x={60} y={EY + 160} p={1} o={fadeTo(f, iron, 0, 4)} color="#b88a00">inner core</Label>
      {f >= iron && (
        <Label x={EX - 20} y={EY + 40} p={pop(f, iron)} color="#b88a00">inner core:<br />iron + nickel</Label>
      )}
      <Mark v={5400} p={1} top={TY(5400) + 14} bg="#e2541c">core ≈ 5,400 °C</Mark>
      <Mark v={5500} p={f >= slide1 ? pop(f, slide1) : 0} top={TY(5500) - 90} bg={SUN_INK}>Sun ≈ 5,500 °C</Mark>
      {/* row: pot, volcano, (sun moves), bolt */}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: ROW_X[i], top: ROW_Y, width: 130, height: 130, opacity: others, background: C.card, border: `5px solid ${CHIPS[i].color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon kind={CHIPS[i].kind} h={92} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: sunX, top: sunY, width: 130, height: 130, transform: `scale(${sunS})`, transformOrigin: '0 0', background: sp > 0.5 ? 'transparent' : C.card, border: `5px solid ${sp > 0.5 ? 'transparent' : SUN_INK}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon kind="sun" h={sp > 0.5 ? 116 : 92} />
      </div>
      {/* lightning: off the chart */}
      <div style={{ position: 'absolute', left: ROW_X[3] + (60 - ROW_X[3]) * boltP, top: ROW_Y, width: 130, height: 130, opacity: Math.max(others, boltP), background: C.card, border: `5px solid ${BOLT_INK}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon kind="bolt" h={92} />
      </div>
      {f >= bolt + 6 && (
        <div style={{ position: 'absolute', left: 210, top: ROW_Y - 4, transform: `scale(${pop(f, bolt + 6)})`, transformOrigin: '0% 50%', fontSize: 56, fontWeight: 900, color: BOLT_INK, lineHeight: 1.12, whiteSpace: 'nowrap' }}>
          ≈ 28,000 °C<br /><span style={{ color: C.muted }}>(off the chart!)</span>
        </div>
      )}
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 60, top: 280, transform: `scale(${pop(f, HIT)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={800} h={124} drawH={86} font={58} check row />
        </div>
      )}
      {f >= same && (
        <div style={{ position: 'absolute', left: 60, top: 408, transform: `scale(${pop(f, same)}) rotate(-3deg)`, transformOrigin: '0% 50%', background: C.green, color: '#fff', borderRadius: 24, padding: '0 26px', fontSize: 58, fontWeight: 900, lineHeight: '74px', whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(33,196,93,0.3)' }}>almost the same!</div>
      )}
      <Note o={1} text="simplified drawing, layers not to scale" />
      <Sfx at={HIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={slide0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={slide1} src={SFX.click} volume={0.3} />
      <Sfx at={same} src={SFX.click} volume={0.3} />
      <Sfx at={bolt} src={SFX.whoosh} volume={0.2} />
      <Sfx at={bolt + 6} src={SFX.click} volume={0.26} />
      <Sfx at={iron} src={SFX.click} volume={0.28} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={460} y={340} start={chime} seed={27} />
    </>
  );
};

// ---------- bonus: still solid, squeezed by pressure ----------
const BZ = 3; // zoom on the core
const BC = [500, 820] as const;
const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const z = 1 + (BZ - 1) * ease(f, 2, 22);
  const t = ease(f, 2, 22);
  const cx = EX + (BC[0] - EX) * t;
  const cy = EY + (BC[1] - EY) * t;
  const solid = 42; // ~"still solid!"
  const press = 62; // ~"The crushing pressure"
  const melt = 84; // ~"keeps the iron from melting"
  const out = fadeTo(f, 0, 0, 10);
  const rIn = ER * RI * z;
  const squeeze = f >= press ? 0.5 + 0.5 * Math.sin((f - press) / 4) : 0;
  return (
    <>
      <div style={{ opacity: out }}>
        <Thermo v={5400} unitO={0} hiTicksO={0} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 268, width: 1080, height: 1330 - 268, overflow: 'hidden' }}>
        <svg width="1080" height="1920" viewBox="0 268 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Earth cx={cx} cy={cy} r={ER * z} glow={1} f={f} />
          {f >= press &&
            Array.from({ length: 8 }, (_, k) => {
              const a = (k * Math.PI) / 4 + Math.PI / 8;
              const p = ease(f, press + 2 * k, 10);
              const r1 = rIn + 26 + 10 * squeeze;
              const r0 = r1 + 120;
              const x = (r: number) => cx + Math.cos(a) * r;
              const y = (r: number) => cy + Math.sin(a) * r;
              return (
                <g key={k} opacity={p}>
                  <line x1={x(r0)} y1={y(r0)} x2={x(r1 + 26)} y2={y(r1 + 26)} stroke="#4a3aa8" strokeWidth={16} strokeLinecap="round" />
                  <path d={`M${x(r1)} ${y(r1)} L${x(r1 + 40) + Math.cos(a + Math.PI / 2) * 26} ${y(r1 + 40) + Math.sin(a + Math.PI / 2) * 26} L${x(r1 + 40) - Math.cos(a + Math.PI / 2) * 26} ${y(r1 + 40) - Math.sin(a + Math.PI / 2) * 26} Z`} fill="#4a3aa8" />
                </g>
              );
            })}
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 280, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900, transform: `scale(${pop(f, 0)})`, transformOrigin: '0% 50%' }}>Bonus fact</div>
      {f >= solid && (
        <div style={{ position: 'absolute', left: BC[0] - 150, width: 300, top: BC[1] - 46, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, solid)})`, background: '#fff', color: '#9a6a00', border: '5px solid #e9b800', borderRadius: 22, padding: '0 24px', fontSize: 60, fontWeight: 900, lineHeight: '84px', whiteSpace: 'nowrap' }}>solid!</div>
        </div>
      )}
      {f >= melt && (
        <div style={{ position: 'absolute', left: 60, top: 1150, transform: `scale(${pop(f, melt)})`, transformOrigin: '0% 50%', background: '#4a3aa8', color: '#fff', borderRadius: 26, padding: '6px 30px', fontSize: 58, fontWeight: 900, lineHeight: 1.14, boxShadow: '0 10px 24px rgba(74,58,168,0.3)' }}>
          pressure keeps it<br />from melting
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={solid} src={SFX.click} volume={0.3} />
      {Array.from({ length: 8 }, (_, k) => <Sfx key={k} at={press + 2 * k} src={SFX.click} volume={0.16} />)}
      <Sfx at={melt} src={SFX.click} volume={0.3} />
    </>
  );
};

// End: back to the hook's layout so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <Grid appear={() => DONE} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <HookArt />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={1130} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the four chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={390} w={1040} size={112} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[80, 550][i % 2]} y={[580, 960][Math.floor(i / 2)]} w={450} h={350} drawH={150} font={62} />
    ))}
  </AbsoluteFill>
);
