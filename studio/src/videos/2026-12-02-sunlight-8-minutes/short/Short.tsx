// Fun Science short "Sun to Earth: how long?" (1080x1920, ~38 s, short-only: no long video). Question science_fun_facts:f-009.
// Guess-first: the hook shows four equal chips (bank order Instantly, 8 seconds, 8 minutes, 8 hours); `aha` sends one flash of
// light down a vertical Sun → Earth path with a clock (dot position to scale in TIME: fraction = t / 500 s), zooms on the Sun at
// 8 s ("barely left!"), then fast-forwards 1:00 / 2:00 / 4:00 on the words to 7:30; `reveal` lands it at 8:20 on "eight minutes",
// `bonus` shows moonlight (1.3 s), `end` cuts back to the hook grid (loop). Drawings are ours (flat SVG); sizes and distances not to scale.
// Sources: see brief.md (NASA Space Place, NASA Sun facts, NASA Webb explainer).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-02-sunlight-8-minutes';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const PINK = '#e84a8a';
const SUN = '#ffc933';
const GLOW = '#ffd84d';

// ---------- icons (flat SVG, ours) ----------
const ClockIcon: React.FC<{ h: number; color: string; hand?: number }> = ({ h, color, hand = 60 }) => (
  <svg width={h} height={h} viewBox="0 0 100 100" style={{ display: 'block' }}>
    <circle cx="50" cy="50" r="42" fill="#fff" stroke={color} strokeWidth="9" />
    {[0, 90, 180, 270].map((a) => (
      <rect key={a} x="48" y="13" width="4" height="9" rx="2" fill={color} transform={`rotate(${a} 50 50)`} />
    ))}
    <rect x="46.5" y="24" width="7" height="30" rx="3.5" fill={color} transform={`rotate(${hand} 50 50)`} />
    <rect x="46.5" y="32" width="7" height="22" rx="3.5" fill={C.ink} transform="rotate(-50 50 50)" />
    <circle cx="50" cy="50" r="6" fill={C.ink} />
  </svg>
);

const FlashIcon: React.FC<{ h: number; color: string }> = ({ h, color }) => (
  <svg width={h} height={h} viewBox="0 0 100 100" style={{ display: 'block' }}>
    <path d="M58 4 L18 58 L46 58 L38 96 L82 38 L54 38 Z" fill={color} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
  </svg>
);

const SunDrawing: React.FC<{ r: number }> = ({ r }) => (
  <svg width={r * 2.9} height={r * 2.9} viewBox="-145 -145 290 290" style={{ display: 'block', overflow: 'visible' }}>
    <circle r="140" fill={SUN} opacity="0.18" />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M-11 -104 L0 -134 L11 -104 Z" fill="#ffb020" transform={`rotate(${i * 30})`} />
    ))}
    <circle r="100" fill="#ffb020" />
    <circle r="90" fill={SUN} />
    <circle cx="-26" cy="-28" r="34" fill="#ffe27a" opacity="0.8" />
  </svg>
);

const EarthDrawing: React.FC<{ r: number }> = ({ r }) => (
  <svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200" style={{ display: 'block' }}>
    <circle r="100" fill={C.blue} />
    <path d="M-62 -58 C-30 -80 6 -66 0 -38 C-6 -16 -40 -20 -46 6 C-52 30 -84 18 -88 -12 C-90 -34 -78 -48 -62 -58 Z" fill="#2fa84f" />
    <path d="M20 -6 C46 -24 82 -14 86 14 C88 40 64 52 44 70 C30 82 10 72 14 50 C18 30 2 16 20 -6 Z" fill="#2fa84f" />
    <path d="M-40 60 C-24 54 -8 62 -12 76 C-18 88 -40 86 -46 76 C-50 68 -48 62 -40 60 Z" fill="#2fa84f" />
    <circle cx="-34" cy="-40" r="70" fill="#fff" opacity="0.08" />
  </svg>
);

const MoonDrawing: React.FC<{ r: number }> = ({ r }) => (
  <svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200" style={{ display: 'block' }}>
    <circle r="100" fill="#d9dce4" />
    <circle cx="-30" cy="-26" r="22" fill="#c3c7d2" />
    <circle cx="34" cy="10" r="16" fill="#c3c7d2" />
    <circle cx="-8" cy="44" r="13" fill="#c3c7d2" />
  </svg>
);

/** A person looking up (feet at the bottom of the box). */
const Person: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 0.7} height={h} viewBox="0 0 98 140" style={{ display: 'block', overflow: 'visible' }}>
    <path d="M70 66 L92 20" stroke="#f5c9a0" strokeWidth="12" strokeLinecap="round" />
    <circle cx="49" cy="28" r="22" fill="#f5c9a0" />
    <path d="M26 30 C26 8 64 2 72 22 C60 16 40 18 26 30 Z" fill="#5a3b24" />
    <rect x="22" y="54" width="54" height="54" rx="18" fill={C.violet} />
    <rect x="28" y="104" width="14" height="34" rx="6" fill="#3a4a7a" />
    <rect x="56" y="104" width="14" height="34" rx="6" fill="#3a4a7a" />
  </svg>
);

// ---------- the four hook chips (bank order) ----------
const CHIPS: { label: string; color: string; icon: 'flash' | 'clock'; hand: number }[] = [
  { label: 'Instantly', color: C.amber, icon: 'flash', hand: 0 },
  { label: '8 seconds', color: C.blue, icon: 'clock', hand: 48 },
  { label: '8 minutes', color: C.violet, icon: 'clock', hand: 48 },
  { label: '8 hours', color: PINK, icon: 'clock', hand: 240 },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; iconH: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, iconH, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, scale: String(scale) }}>
      {c.icon === 'flash' ? <FlashIcon h={iconH} color={GLOW} /> : <ClockIcon h={iconH} color={c.color} hand={c.hand} />}
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 62, height: 62, borderRadius: 31, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [590, 850];
const CW = 400;
const CH = 240;

const Grid: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number }> = ({ appear, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHIPS.map((_, i) => {
        const x = GX[i % 2];
        const y = GY[Math.floor(i / 2)];
        const p = pop(f, appear(i));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${C.line}`, opacity: 1 - Math.min(1, p) }} />
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} iconH={120} font={64} />}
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

const Headline: React.FC<{ size?: number; y?: number }> = ({ size = 92, y = 378 }) => (
  <Text x={540} y={y} w={1000} size={size} weight={900} align="center" style={{ lineHeight: 1.05 }}>
    Sun to Earth:<br />how long?
  </Text>
);

const SETTLE = 4; // frames between the cards settling in
const NEVER = 99999;
const DONE = -999;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="540px 860px">
        <Grid appear={() => DONE} pulse={settle} />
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
      <PushIn frames={1} origin="540px 860px">
        <Grid appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
    </>
  );
};

// ---------- the Sun → Earth path (world coordinates; camera maps them to the screen) ----------
const PX = 400; // path x
const SUN_Y = 350;
const SUN_R = 90;
const EARTH_Y = 1205;
const EARTH_R = 62;
const P0 = SUN_Y + SUN_R; // light leaves the Sun's surface
const P1 = EARTH_Y - EARTH_R; // and lands on Earth's
const TRIP = 500; // seconds (8 min 20 s)
const pathY = (frac: number) => P0 + (P1 - P0) * frac;
const MOON = { x: 640, y: 1095, r: 24 };

type Cam = { cx: number; cy: number; z: number };
const CAM0: Cam = { cx: 540, cy: 760, z: 1 };
// zoom x3 with the Sun's bottom edge at screen (380, 740)
const CAM_SUN: Cam = { cx: PX - (380 - 540) / 3, cy: P0 - (740 - 760) / 3, z: 3 };
// bonus: Earth at screen (360, 860), x1.8
const CAM_EARTH: Cam = { cx: PX - (360 - 540) / 1.8, cy: EARTH_Y - (860 - 760) / 1.8, z: 1.8 };
const toScreen = (cam: Cam, x: number, y: number) => ({ x: 540 + (x - cam.cx) * cam.z, y: 760 + (y - cam.cy) * cam.z });

const smooth = (f: number, p: [number, number][]) => {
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
const linear = (f: number, p: [number, number][]) => {
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (f <= p[i][0]) {
      const [a, va] = p[i - 1];
      const [b, vb] = p[i];
      return va + ((vb - va) * (f - a)) / (b - a);
    }
  }
  return p[p.length - 1][1];
};
const camAt = (f: number, keys: [number, Cam][]): Cam => ({
  cx: smooth(f, keys.map(([k, c]) => [k, c.cx])),
  cy: smooth(f, keys.map(([k, c]) => [k, c.cy])),
  z: smooth(f, keys.map(([k, c]) => [k, c.z])),
});

const clock = (t: number) => {
  const s = Math.floor(t + 1e-6);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const TICKS: { t: number; label: string }[] = [
  { t: 60, label: '1 min' },
  { t: 120, label: '2 min' },
  { t: 240, label: '4 min' },
];

type SpaceProps = {
  f: number; cam: Cam;
  sun: number; earth: number; path: number; // pop / grow starts
  bracket: number; km: number; mi: number; // opacities 0..1
  dot: number; // dot visibility 0..1
  t: number; // light's travel time (s); dot at t / 500 of the path
  tickT: number; // minute ticks shown up to this time
  person?: number; moon?: number; moonT?: number; earthHit?: number;
};

const Space: React.FC<SpaceProps> = ({ f, cam, sun, earth, path, bracket, km, mi, dot, t, tickT, person = NEVER, moon = NEVER, moonT = -1, earthHit = NEVER }) => {
  const zoomed = Math.max(0, Math.min(1, (1.3 - cam.z) / 0.3)); // world labels only at zoom ~1
  const frac = Math.min(1, t / TRIP);
  const grow = ease(f, path, 26);
  const d = toScreen(cam, PX, pathY(frac));
  const s0 = toScreen(cam, PX, P0);
  const ps = pop(f, sun);
  const pe = pop(f, earth);
  const pp = pop(f, person);
  const pm = pop(f, moon);
  const hit = f >= earthHit ? (f - earthHit) / 24 : -1;
  const m0 = toScreen(cam, MOON.x, MOON.y);
  const eTop = toScreen(cam, PX + 4, P1 - 70);
  return (
    <div style={{ position: 'absolute', left: 0, top: 200, width: 1080, height: 1130, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: -200, width: 1080, height: 1920 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${540 - cam.cx * cam.z}px, ${760 - cam.cy * cam.z}px) scale(${cam.z})`, transformOrigin: '0 0' }}>
          {/* dashed path */}
          <div style={{ position: 'absolute', left: PX - 4, top: P0, width: 8, height: (P1 - P0) * grow, backgroundImage: `repeating-linear-gradient(to bottom, #c9cfdd 0px, #c9cfdd 22px, transparent 22px, transparent 36px)`, borderRadius: 4 }} />
          {/* minute ticks (to scale in time) */}
          {TICKS.map(({ t: tt, label }) => {
            const o = Math.max(0, Math.min(1, (tickT - tt) / 6 + 1)) * zoomed;
            if (o <= 0.01) return null;
            const y = pathY(tt / TRIP);
            return (
              <div key={tt} style={{ opacity: o }}>
                <div style={{ position: 'absolute', left: PX - 34, top: y - 3, width: 28, height: 6, borderRadius: 3, background: C.amber }} />
                <div style={{ position: 'absolute', left: 0, width: PX - 46, top: y - 30, textAlign: 'right', fontSize: 48, fontWeight: 900, color: C.amber, lineHeight: '60px' }}>{label}</div>
              </div>
            );
          })}
          {/* Sun */}
          {ps > 0.01 && (
            <div style={{ position: 'absolute', left: PX - SUN_R * 1.45, top: SUN_Y - SUN_R * 1.45, transform: `scale(${ps})` }}>
              <SunDrawing r={SUN_R} />
            </div>
          )}
          <div style={{ position: 'absolute', left: 0, width: 255, top: SUN_Y - 34, textAlign: 'right', fontSize: 56, fontWeight: 900, color: '#e08a00', opacity: Math.min(1, ps) * zoomed }}>Sun</div>
          {/* Earth */}
          {hit >= 0 && hit < 1 && (
            <div style={{ position: 'absolute', left: PX - EARTH_R, top: EARTH_Y - EARTH_R, width: EARTH_R * 2, height: EARTH_R * 2, borderRadius: '50%', border: `8px solid ${GLOW}`, boxSizing: 'border-box', transform: `scale(${1 + hit * 1.2})`, opacity: 1 - hit }} />
          )}
          {pe > 0.01 && (
            <div style={{ position: 'absolute', left: PX - EARTH_R, top: EARTH_Y - EARTH_R, transform: `scale(${pe})` }}>
              <EarthDrawing r={EARTH_R} />
            </div>
          )}
          <div style={{ position: 'absolute', left: 0, width: PX - EARTH_R - 24, top: EARTH_Y - 34, textAlign: 'right', fontSize: 56, fontWeight: 900, color: C.blue, opacity: Math.min(1, pe) * zoomed }}>Earth</div>
          {/* person on Earth looking up */}
          {pp > 0.01 && (
            <div style={{ position: 'absolute', left: PX - 30, top: P1 - 84, transform: `scale(${pp})`, transformOrigin: '50% 100%' }}>
              <Person h={86} />
            </div>
          )}
          {/* Moon (bonus) */}
          {pm > 0.01 && (
            <div style={{ position: 'absolute', left: MOON.x - MOON.r, top: MOON.y - MOON.r, transform: `scale(${pm})` }}>
              <MoonDrawing r={MOON.r} />
            </div>
          )}
          {/* distance bracket */}
          {bracket * zoomed > 0.01 && (
            <div style={{ opacity: bracket * zoomed }}>
              <div style={{ position: 'absolute', left: 490, top: SUN_Y, width: 6, height: EARTH_Y - SUN_Y, background: C.muted, borderRadius: 3 }} />
              <div style={{ position: 'absolute', left: 466, top: SUN_Y - 3, width: 30, height: 6, background: C.muted, borderRadius: 3 }} />
              <div style={{ position: 'absolute', left: 466, top: EARTH_Y - 3, width: 30, height: 6, background: C.muted, borderRadius: 3 }} />
            </div>
          )}
          <div style={{ position: 'absolute', left: 530, top: 560, width: 520, opacity: km * zoomed, transform: `translateY(${(1 - km) * 16}px)`, lineHeight: 1.05 }}>
            <div style={{ fontSize: 76, fontWeight: 900, color: C.ink }}>150 million</div>
            <div style={{ fontSize: 56, fontWeight: 800, color: C.blue }}>kilometers</div>
          </div>
          <div style={{ position: 'absolute', left: 530, top: 750, width: 520, opacity: mi * zoomed, transform: `translateY(${(1 - mi) * 16}px)`, lineHeight: 1.05 }}>
            <div style={{ fontSize: 76, fontWeight: 900, color: C.ink }}>93 million</div>
            <div style={{ fontSize: 56, fontWeight: 800, color: C.violet }}>miles</div>
          </div>
        </div>
        {/* the flash of light (screen space: same size at any zoom), with its trail from the Sun */}
        {dot > 0.01 && (
          <>
            <div style={{ position: 'absolute', left: d.x - 6, top: s0.y, width: 12, height: Math.max(0, d.y - s0.y), background: `linear-gradient(to bottom, rgba(255,201,51,0.25), ${GLOW})`, borderRadius: 6, opacity: dot }} />
            <div style={{ position: 'absolute', left: d.x - 18, top: d.y - 18, width: 36, height: 36, borderRadius: 18, background: '#fffbe6', boxShadow: `0 0 18px 10px ${GLOW}, 0 0 46px 22px rgba(255,201,51,0.55)`, opacity: dot, transform: `scale(${Math.min(1.4, dot)})` }} />
          </>
        )}
        {/* moonlight (bonus): dashed path Moon → you, a dot travelling it */}
        {pm > 0.01 && (
          <>
            <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
              <line x1={m0.x} y1={m0.y} x2={eTop.x} y2={eTop.y} stroke={C.muted} strokeWidth="7" strokeDasharray="18 14" strokeLinecap="round" opacity={Math.min(1, pm)} />
            </svg>
            {moonT >= 0 && (() => {
              const k = Math.min(1, moonT / 1.3);
              const x = m0.x + (eTop.x - m0.x) * k;
              const y = m0.y + (eTop.y - m0.y) * k;
              return <div style={{ position: 'absolute', left: x - 15, top: y - 15, width: 30, height: 30, borderRadius: 15, background: '#ffffff', boxShadow: '0 0 16px 8px rgba(200,210,240,0.9)' }} />;
            })()}
          </>
        )}
      </div>
    </div>
  );
};

const ClockChip: React.FC<{ t: number; o: number; sped: number }> = ({ t, o, sped }) => (
  <div style={{ position: 'absolute', left: 620, top: 212, width: 400, opacity: o }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: C.ink, color: '#fff', borderRadius: 30, padding: '8px 28px', width: 'fit-content', marginLeft: 'auto' }}>
      <ClockIcon h={66} color={SUN} hand={(t / TRIP) * 360} />
      <div style={{ fontSize: 84, fontWeight: 900, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{clock(t)}</div>
    </div>
    {sped > 0.01 && (
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12, opacity: sped }}>
        <div style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 40, fontWeight: 900 }}>▶▶ sped up</div>
      </div>
    )}
  </div>
);

const NotToScale: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 520, width: 400, top: 1272, textAlign: 'right', fontSize: 34, fontWeight: 800, color: C.muted, opacity: o }}>not to scale</div>
);

// Aha timings (frames in the scene; from the voiced line timings)
const KM = 58; // "kilometers"
const MI = 138; // "miles"
const FLASH = 192; // "flash"
const START = 244; // "start the clock"
const EIGHT_S = 279; // "Eight seconds"
const BARELY = 306; // "barely left"
const SPEED = 364; // "Speed up the clock"
const ONE = 397; // "One minute"
const TWO = 418; // "two"
const FOUR = 432; // "four"
const HIT = 7; // reveal: "eight minutes" (word 2 of the line)

const ahaT = (f: number) => linear(f, [[START, 0], [EIGHT_S, 8], [SPEED + 6, 8], [ONE, 60], [TWO, 120], [FOUR, 240], [480, 450]]);

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cam = camAt(f, [[0, CAM0], [262, CAM0], [292, CAM_SUN], [SPEED, CAM_SUN], [SPEED + 22, CAM0]]);
  const t = ahaT(f);
  const barely = f >= BARELY ? pop(f, BARELY) * fadeTo(f, SPEED - 2, 0, 8) : 0;
  return (
    <>
      <Space
        f={f} cam={cam} sun={0} earth={8} path={18}
        bracket={ease(f, KM - 6, 10)} km={ease(f, KM, 10)} mi={ease(f, MI, 10)}
        dot={f >= FLASH ? pop(f, FLASH) : 0} t={t} tickT={t}
      />
      <ClockChip t={t} o={ease(f, 14, 10)} sped={ease(f, SPEED + 2, 8)} />
      {barely > 0.01 && (
        <div style={{ position: 'absolute', left: 470, top: 820, transform: `scale(${barely})`, transformOrigin: '0% 50%' }}>
          <div style={{ position: 'relative', background: '#fff', border: `6px solid ${C.amber}`, borderRadius: 32, padding: '10px 32px', fontSize: 72, fontWeight: 900, color: C.ink, boxShadow: '0 12px 30px rgba(30,40,80,0.12)' }}>
            barely left!
            <div style={{ position: 'absolute', left: -30, top: 22, width: 0, height: 0, borderTop: '20px solid transparent', borderBottom: '20px solid transparent', borderRight: `30px solid ${C.amber}` }} />
          </div>
        </div>
      )}
      <NotToScale o={ease(f, 20, 10)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={KM - 6} src={SFX.click} volume={0.25} />
      <Sfx at={MI} src={SFX.click} volume={0.25} />
      <Sfx at={FLASH} src={SFX.whoosh} volume={0.3} />
      <Sfx at={262} src={SFX.whoosh} volume={0.25} />
      <Sfx at={BARELY} src={SFX.click} volume={0.28} />
      <Sfx at={SPEED} src={SFX.whoosh} volume={0.25} />
      {[ONE, TWO, FOUR].map((k) => <Sfx key={k} at={k} src={SFX.click} volume={0.28} />)}
      <Sfx at={scene.frames - 31 + HIT} src={SFX.riser} volume={0.3} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const ago = at(scene, 1, 0.66); // "eight minutes ago"
  const t = linear(f, [[0, 450], [HIT, TRIP]]);
  return (
    <>
      <Space
        f={f} cam={CAM0} sun={DONE} earth={DONE} path={DONE}
        bracket={fadeTo(f, 0, 0, 6)} km={fadeTo(f, 0, 0, 6)} mi={fadeTo(f, 0, 0, 6)}
        dot={fadeTo(f, l1, 0, 8)} t={t} tickT={TRIP} earthHit={HIT} person={l1 + 2}
      />
      <ClockChip t={t} o={1} sped={fadeTo(f, HIT, 0, 8)} />
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 560, top: 600, transform: `scale(${pop(f, HIT)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={420} h={230} iconH={100} font={68} check />
        </div>
      )}
      {f >= ago && (
        <div style={{ position: 'absolute', left: 540, top: 390, transform: `scale(${pop(f, ago)})`, transformOrigin: '0% 50%' }}>
          <div style={{ position: 'relative', background: C.amber, color: '#fff', borderRadius: 26, padding: '6px 30px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(245,159,10,0.35)' }}>
            8 minutes ago
            <div style={{ position: 'absolute', left: -28, top: 20, width: 0, height: 0, borderTop: '20px solid transparent', borderBottom: '20px solid transparent', borderRight: `30px solid ${C.amber}` }} />
          </div>
        </div>
      )}
      <NotToScale />
      <Sfx at={HIT} src={SFX.click} volume={0.25} />
      <Sfx at={l1 + 2} src={SFX.click} volume={0.25} />
      <Sfx at={ago} src={SFX.click} volume={0.28} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={770} y={700} start={chime} seed={9} />
    </>
  );
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const moonIn = at(scene, 0, 0.17); // "moonlight"
  const go = moonIn + 8;
  const land = at(scene, 0, 0.36); // "one point three"
  const mt = f >= go ? linear(f, [[go, 0], [land, 1.3]]) : -1;
  const cam = camAt(f, [[0, CAM0], [4, CAM0], [30, CAM_EARTH]]);
  const out = fadeTo(f, 0, 0, 8);
  return (
    <>
      <Space
        f={f} cam={cam} sun={DONE} earth={DONE} path={DONE}
        bracket={0} km={0} mi={0} dot={0} t={TRIP} tickT={TRIP} person={DONE}
        moon={moonIn} moonT={mt}
      />
      <ClockChip t={TRIP} o={out} sped={0} />
      {f < 10 && (
        <div style={{ position: 'absolute', left: 560, top: 600, opacity: out }}>
          <Chip i={2} x={0} y={0} w={420} h={230} iconH={100} font={68} check />
        </div>
      )}
      {f >= moonIn && (
        <div style={{ position: 'absolute', left: 560, top: 300, width: 400, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: ease(f, moonIn, 8) }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>moonlight</div>
          {mt >= 0 && (
            <div style={{ background: C.ink, color: '#fff', borderRadius: 26, padding: '6px 30px', fontSize: 84, fontWeight: 900, fontVariantNumeric: 'tabular-nums', transform: `scale(${f >= land ? 1 + 0.12 * Math.sin(Math.min(1, (f - land) / 10) * Math.PI) : 1})` }}>
              {Math.min(1.3, mt).toFixed(1)} s
            </div>
          )}
        </div>
      )}
      <NotToScale />
      <Sfx at={4} src={SFX.whoosh} volume={0.25} />
      <Sfx at={moonIn} src={SFX.click} volume={0.28} />
      <Sfx at={land} src={SFX.click} volume={0.3} />
    </>
  );
};

// End: back to the hook's grid so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <Grid appear={(i) => SETTLE * i} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={1150} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the four chips in bank order, no answer, no path. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Headline size={110} y={370} />
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[660, 1010][Math.floor(i / 2)]} w={460} h={320} iconH={150} font={72} />
    ))}
  </AbsoluteFill>
);
