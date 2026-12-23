// Fun Science short "Plant speed record" (1080x1920, ~37 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order 1 cm, 10 cm, 90 cm, 10 m) under a flat bamboo shoot; `aha`
// puts the shoot beside a tall 0–100 cm ruler under a sky with a timer chip: 0 h at sunrise, a zoom on the base while it
// grows to the 4 cm tick in 1 h ("≈ 4 cm / hour"), then the timer jumps 6 / 12 / 18 h (24 / 48 / 72 cm tags) as the
// sky goes day → dusk → night, and a cloud hides the ruler's top while it runs to 24 h; `reveal` clears the cloud on
// "ninety": ≈ 91 cm next to the 100 cm = 1 m mark, then a Guinness record card; `bonus` = bamboo beside a lawn grass
// blade ("giant grass", grass family); `end` = hook layout (loop). Drawings are ours (flat SVG). Sources: brief.md.
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent } from '../../../lib/Explainer';
import type { Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-bamboo-one-day';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const HEADLINE = 'Plant speed record';
const GREEN = '#43a047';
const GREEN_INK = '#2e7d32';
const GREEN_LIGHT = '#9ccc65';
const NIGHT = '#27336b';

// ---------- bamboo (flat SVG, ours) ----------
/** A bamboo culm `h` px tall standing on (x, base), culm width `w`. */
const Bamboo: React.FC<{ x: number; base: number; h: number; w?: number; leaves?: boolean }> = ({ x, base, h, w = 58, leaves = true }) => {
  if (h < 1) return null;
  const tip = Math.min(h, w * 1.4); // pointed light-green sheath at the top
  const body = h - tip;
  const nodes: number[] = [];
  for (let y = base - 70; y > base - body + 10; y -= 70) nodes.push(y);
  const top = base - h;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {body > 0 && <rect x={x - w / 2} y={base - body} width={w} height={body} fill={GREEN} />}
      {body > 0 && <rect x={x - w / 2} y={base - body} width={w * 0.28} height={body} fill="#66bb6a" />}
      {nodes.map((y) => <rect key={y} x={x - w / 2 - 4} y={y - 5} width={w + 8} height={10} rx={5} fill={GREEN_INK} />)}
      <path d={`M${x - w / 2} ${base - body} L${x} ${top} L${x + w / 2} ${base - body} Z`} fill={GREEN_LIGHT} stroke={GREEN} strokeWidth="4" strokeLinejoin="round" />
      {leaves && h > 160 && (
        <>
          <path d={`M${x - w / 2} ${top + tip + 40} q -70 -40 -130 -10 q 70 30 130 10 Z`} fill="#58b85c" />
          <path d={`M${x + w / 2} ${top + tip + 90} q 70 -44 130 -14 q -70 34 -130 14 Z`} fill="#58b85c" />
        </>
      )}
    </svg>
  );
};

/** Small standalone shoot icon for the hook/cover (viewBox 0 0 120 200). */
const ShootIcon: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 0.6} height={h} viewBox="0 0 120 200" style={{ display: 'block', overflow: 'visible' }}>
    <rect x="44" y="60" width="32" height="132" fill={GREEN} />
    <rect x="44" y="60" width="9" height="132" fill="#66bb6a" />
    {[100, 146].map((y) => <rect key={y} x="40" y={y} width="40" height="8" rx="4" fill={GREEN_INK} />)}
    <path d="M44 60 L60 6 L76 60 Z" fill={GREEN_LIGHT} stroke={GREEN} strokeWidth="3" strokeLinejoin="round" />
    <path d="M44 92 q -30 -22 -44 -6 q 22 14 44 6 Z" fill="#58b85c" />
    <path d="M76 120 q 30 -22 44 -6 q -22 14 -44 6 Z" fill="#58b85c" />
    <rect x="0" y="190" width="120" height="10" rx="5" fill="#8d6e4a" />
  </svg>
);

// ---------- the four hook chips (bank order, equal) ----------
const CHIPS: { label: string; color: string }[] = [
  { label: '1 cm', color: C.blue },
  { label: '10 cm', color: C.violet },
  { label: '90 cm', color: '#24998c' },
  { label: '10 m', color: '#d0782a' },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(scale) }}>
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1, whiteSpace: 'nowrap' }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -18, top: -18, width: 66, height: 66, borderRadius: 33, background: C.green, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [720, 1010];
const CW = 400;
const CH = 270;

const Grid: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => (
  <>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={pulse(i)} font={104} />
    ))}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={96} weight={900} align="center">{HEADLINE}</Text>;

const HookShoot: React.FC = () => (
  <div style={{ position: 'absolute', left: 540 - 51, top: 520 }}><ShootIcon h={170} /></div>
);

const SETTLE = 4;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="540px 900px">
        <HookShoot />
        <Grid pulse={settle} />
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
      <PushIn frames={1} origin="540px 900px">
        <HookShoot />
        <Grid pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={540} />
    </>
  );
};

// ---------- the growth scene ----------
const GROUND = 1180;
const PX = 7.2; // px per cm: 100 cm at y 460
const SX = 375; // shoot x
const RL = 445; // ruler left
const RW = 74;
const cmY = (cm: number) => GROUND - cm * PX;
const PANEL = { l: 30, t: 290, r: 1050, b: 1300 };

/** Shoot height (cm) after `h` hours: 4 cm/h up to 18 h (the spoken 24 / 48 / 72), then on to ≈ 91 at 24 h. */
const heightAt = (h: number) => (h <= 18 ? 4 * h : 72 + ((91 - 72) * (h - 18)) / 6);

// sky colour stops by hour: dawn, day, dusk, night, dawn
const SKY: [number, number[]][] = [[0, [255, 226, 184]], [3, [214, 238, 255]], [10, [214, 238, 255]], [13, [249, 190, 150]], [16, [39, 51, 107]], [20, [39, 51, 107]], [24, [255, 220, 176]]];
const skyAt = (h: number) => {
  let i = 1;
  while (i < SKY.length - 1 && h > SKY[i][0]) i++;
  const [a, ca] = SKY[i - 1];
  const [b, cb] = SKY[i];
  const t = Math.max(0, Math.min(1, (h - a) / (b - a)));
  return `rgb(${ca.map((v, k) => Math.round(v + (cb[k] - v) * t)).join(',')})`;
};
const nightAt = (h: number) => interpolate(h, [13, 16, 20, 23], [0, 1, 1, 0], clamp);

/** Sun position by hour: rises on the right at 0 h, high at 6 h, sets at 12 h; again at dawn (24 h). */
const sunAt = (h: number): [number, number, number] => {
  if (h <= 12) {
    const t = h / 12;
    return [960 - 260 * t, 1180 - Math.sin(t * Math.PI) * 700, 1];
  }
  const t = interpolate(h, [22, 24], [0, 1], clamp);
  return [960, 1180 - 260 * t, t];
};

const Scenery: React.FC<{ h: number; f: number }> = ({ h, f }) => {
  const [sx, sy, so] = sunAt(h);
  const night = nightAt(h);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <clipPath id="bo-panel"><rect x={PANEL.l} y={PANEL.t} width={PANEL.r - PANEL.l} height={PANEL.b - PANEL.t} rx="36" /></clipPath>
      </defs>
      <g clipPath="url(#bo-panel)">
        <rect x={PANEL.l} y={PANEL.t} width={PANEL.r - PANEL.l} height={PANEL.b - PANEL.t} fill={skyAt(h)} />
        {night > 0.01 && [[120, 300], [230, 420], [700, 330], [860, 470], [960, 280], [620, 560], [180, 640], [900, 720]].map(([x, y], k) => (
          <circle key={k} cx={x} cy={y} r={5 + (k % 3) * 2} fill="#fff" opacity={night * (0.6 + 0.4 * Math.sin(f / 7 + k))} />
        ))}
        {night > 0.01 && (
          <g opacity={night}>
            <circle cx={880} cy={520} r={52} fill="#fdf3c4" />
            <circle cx={904} cy={504} r={46} fill={skyAt(h)} />
          </g>
        )}
        {so > 0.01 && sy < GROUND + 60 && (
          <g opacity={so}>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i * Math.PI) / 6;
              return <line key={i} x1={sx + Math.cos(a) * 64} y1={sy + Math.sin(a) * 64} x2={sx + Math.cos(a) * 82} y2={sy + Math.sin(a) * 82} stroke="#ffb020" strokeWidth="10" strokeLinecap="round" />;
            })}
            <circle cx={sx} cy={sy} r={54} fill="#ffc933" stroke="#f59f0a" strokeWidth="5" />
          </g>
        )}
      </g>
    </svg>
  );
};

/** Ground strip (drawn over the sun so it sets behind the horizon). */
const Ground: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <clipPath id="bo-ground"><rect x={PANEL.l} y={PANEL.t} width={PANEL.r - PANEL.l} height={PANEL.b - PANEL.t} rx="36" /></clipPath>
    </defs>
    <g clipPath="url(#bo-ground)">
      <rect x={PANEL.l} y={GROUND} width={PANEL.r - PANEL.l} height={PANEL.b - GROUND} fill="#8d6e4a" />
      <rect x={PANEL.l} y={GROUND} width={PANEL.r - PANEL.l} height={16} fill="#6ab04c" />
    </g>
  </svg>
);

/** The 0–100 cm ruler: white card, ticks every 2 cm, labels every 10. `hi` highlights one tick (cm). */
const Ruler: React.FC<{ hi?: number; hiO?: number }> = ({ hi = 0, hiO = 0 }) => (
  <>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <rect x={RL} y={cmY(100) - 24} width={RW + 140} height={100 * PX + 48} rx="16" fill="#fffdf6" stroke="#d9c89a" strokeWidth="5" />
      {Array.from({ length: 51 }, (_, k) => {
        const cm = k * 2;
        const major = cm % 10 === 0;
        return <line key={cm} x1={RL} x2={RL + (major ? 50 : 24)} y1={cmY(cm)} y2={cmY(cm)} stroke="#6b5a35" strokeWidth={major ? 5 : 3} />;
      })}
      {hiO > 0.01 && <line x1={RL - 6} x2={RL + 60} y1={cmY(hi)} y2={cmY(hi)} stroke={C.amber} strokeWidth={8} strokeLinecap="round" opacity={hiO} />}
    </svg>
    {Array.from({ length: 11 }, (_, k) => (
      <div key={k} style={{ position: 'absolute', left: RL + 58, width: 150, top: cmY(k * 10) - 30, fontSize: 56, fontWeight: 900, color: '#5a4a2a', lineHeight: '60px' }}>{k * 10}</div>
    ))}
    <div style={{ position: 'absolute', left: RL + 150, top: cmY(0) - 76, fontSize: 40, fontWeight: 900, color: '#8a7a55' }}>cm</div>
  </>
);

/** Readout tag pinned left of the shoot at height `cm` (screen y). */
const HeightTag: React.FC<{ y: number; text: string; p: number; o?: number; bg?: string }> = ({ y, text, p, o = 1, bg = GREEN_INK }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', right: 1080 - (SX - 44), top: y - 40, opacity: o, transform: `scale(${p})`, transformOrigin: '100% 50%', display: 'flex', alignItems: 'center' }}>
      <div style={{ background: bg, color: '#fff', borderRadius: 20, padding: '0 20px', fontSize: 58, fontWeight: 900, lineHeight: '80px', whiteSpace: 'nowrap' }}>{text}</div>
      <div style={{ width: 0, height: 0, borderTop: '14px solid transparent', borderBottom: '14px solid transparent', borderLeft: `18px solid ${bg}` }} />
    </div>
  ) : null;

const Timer: React.FC<{ h: number; p?: number; bump?: number }> = ({ h, p = 1, bump = 0 }) => {
  const shown = Math.min(24, Math.floor(h + 1e-6));
  const a = (h / 12) * Math.PI * 2;
  return p > 0.01 ? (
    <div style={{ position: 'absolute', left: 690, top: 306, width: 320, height: 110, transform: `scale(${p * (1 + 0.08 * bump)})`, background: '#fff', borderRadius: 30, boxShadow: '0 8px 24px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', boxSizing: 'border-box' }}>
      <svg width="72" height="72" viewBox="-40 -40 80 80">
        <circle r="34" fill="#fff" stroke={C.ink} strokeWidth="6" />
        <line x1="0" y1="0" x2={Math.sin(a) * 22} y2={-Math.cos(a) * 22} stroke={C.red} strokeWidth="6" strokeLinecap="round" />
        <circle r="5" fill={C.ink} />
      </svg>
      <div style={{ fontSize: 68, fontWeight: 900, color: C.ink, lineHeight: 1, whiteSpace: 'nowrap' }}>{shown} h</div>
    </div>
  ) : null;
};

const RateCard: React.FC<{ p: number; o?: number }> = ({ p, o = 1 }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', left: 60, top: 300, opacity: o, transform: `scale(${p})`, transformOrigin: '0% 50%', background: GREEN_INK, color: '#fff', borderRadius: 26, padding: '6px 28px 10px', boxShadow: '0 8px 24px rgba(46,125,50,0.3)' }}>
      <div style={{ fontSize: 60, fontWeight: 900, lineHeight: '72px', whiteSpace: 'nowrap' }}>≈ 4 cm / hour</div>
      <div style={{ fontSize: 34, fontWeight: 800, lineHeight: '38px', opacity: 0.9 }}>the fastest kinds</div>
    </div>
  ) : null;

/** Cloud bank that hides the ruler's top (no final number before the reveal). `dx` slides it away. */
const Cloud: React.FC<{ o: number; dx: number; f: number }> = ({ o, dx, f }) =>
  o > 0.01 ? (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: o }}>
      <defs>
        <clipPath id="bo-cloud"><rect x={PANEL.l} y={PANEL.t} width={PANEL.r - PANEL.l} height={PANEL.b - PANEL.t} rx="36" /></clipPath>
      </defs>
      <g clipPath="url(#bo-cloud)" transform={`translate(${dx + 6 * Math.sin(f / 20)} 0)`}>
        <rect x={0} y={440} width={1080} height={196} fill="#eef1f7" />
        {[60, 200, 340, 480, 620, 760, 900, 1040].map((x, k) => <circle key={x} cx={x} cy={440 + (k % 2) * 18} r={88} fill="#eef1f7" />)}
        {Array.from({ length: 23 }, (_, k) => <circle key={k} cx={k * 48} cy={636} r={24} fill="#eef1f7" />)}
        <text x={SX + 220} y={570} textAnchor="middle" fontSize="110" fontWeight="900" fill="#9aa3b5" style={{ fontFamily: NUNITO }}>?</text>
      </g>
    </svg>
  ) : null;

/** Scene-wide zoom: scale `z` around the shoot's base. */
const Zoom: React.FC<{ z: number; children: React.ReactNode }> = ({ z, children }) => (
  <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${PANEL.t}px ${1080 - PANEL.r}px ${1920 - PANEL.b}px ${PANEL.l}px round 36px)` }}>
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${SX + 60}px ${GROUND}px` }}>{children}</div>
  </div>
);

// Aha cues (frames in the scene; lines at 0 / 64 / 170 / 345, scene 409)
const RISE = 8;
const ZIN = 96; // "...can grow" -> zoom on the base
const GROW1 = [110, 160] as const; // 0 -> 1 h
const RATE = 120; // "about four centimeters"
const ZOUT = 170; // L2 "Keep the timer running"
const J6 = [196, 206] as const; // "Six hours"
const T24 = 232; // "about twenty-four centimeters"
const J12 = [266, 276] as const; // "Twelve hours"
const T48 = 300; // "about forty-eight"
const J18 = [322, 332] as const; // "Eighteen..."
const T72 = 336;
const CLOUD = 338;
const J24 = [352, 398] as const; // "A full twenty-four hours later..."
const hoursAt = (g: number) => {
  if (g < GROW1[0]) return 0;
  if (g < J6[0]) return interpolate(g, GROW1, [0, 1], clamp);
  if (g < J12[0]) return interpolate(g, J6, [1, 6], clamp);
  if (g < J18[0]) return interpolate(g, J12, [6, 12], clamp);
  if (g < J24[0]) return interpolate(g, J18, [12, 18], clamp);
  return interpolate(g, J24, [18, 24], clamp);
};
const AHA_FRAMES = 409;
const HIT = 16; // reveal: "Up to about ninety" -> "ninety" ≈ frame 16

const zoomAt = (g: number) => 1 + 1.6 * ease(g, ZIN, 18) - 1.6 * ease(g, ZOUT, 20);

const Aha: SceneComponent = () => {
  const f = useCurrentFrame();
  const h = hoursAt(f);
  const cm = heightAt(h);
  const z = zoomAt(f);
  const inP = ease(f, 0, 10);
  const jumps = [J6[0], J12[0], J18[0]];
  const bump = Math.max(...jumps.map((j) => (f >= j && f < j + 12 ? Math.sin(((f - j) / 12) * Math.PI) : 0)), f >= J24[1] - 6 && f < J24[1] + 6 ? Math.sin(((f - J24[1] + 6) / 12) * Math.PI) : 0);
  const hourTicks = Array.from({ length: 24 }, (_, k) => k + 1).map((k) => {
    for (let g = GROW1[0]; g < J24[1] + 1; g++) if (hoursAt(g) < k && hoursAt(g + 1) >= k) return g + 1;
    return -1;
  });
  const tagO = (start: number) => (f >= start ? 1 : 0) * fadeTo(f, CLOUD + 6, 0.55, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: inP }}>
      <Scenery h={h} f={f} />
      <Zoom z={z}>
        <Ground />
        <Ruler hi={4} hiO={ease(f, RATE, 8) * fadeTo(f, ZOUT + 10, 0, 10)} />
        <Bamboo x={SX} base={GROUND} h={cm * PX} />
      </Zoom>
      {/* 4 cm tag (zoomed coordinates) */}
      {f >= RATE && f < ZOUT + 20 && (
        <HeightTag y={GROUND - (GROUND - cmY(4)) * z} text="4 cm" p={pop(f, RATE)} o={fadeTo(f, ZOUT, 0, 10)} bg={C.amber} />
      )}
      <Cloud o={ease(f, CLOUD, 12)} dx={(1 - ease(f, CLOUD, 14)) * 500} f={f} />
      <HeightTag y={cmY(24)} text="≈ 24 cm" p={f >= T24 ? pop(f, T24) : 0} o={tagO(T24)} />
      <HeightTag y={cmY(48)} text="≈ 48 cm" p={f >= T48 ? pop(f, T48) : 0} o={tagO(T48)} />
      <HeightTag y={cmY(72)} text="≈ 72 cm" p={f >= T72 ? pop(f, T72) : 0} />
      <Timer h={h} p={f >= 4 ? pop(f, 4) : 0} bump={bump} />
      <RateCard p={f >= RATE + 8 ? pop(f, RATE + 8) : 0} />
      <Sfx at={0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={4} src={SFX.click} volume={0.28} />
      <Sfx at={RISE} src={SFX.whoosh} volume={0.15} />
      <Sfx at={ZIN} src={SFX.whoosh} volume={0.28} />
      <Sfx at={RATE} src={SFX.click} volume={0.3} />
      <Sfx at={ZOUT} src={SFX.whoosh} volume={0.28} />
      {hourTicks.map((g, k) => g > 0 && (k + 1) % 6 !== 0 && (k + 1) > 1 && <Sfx key={k} at={g} src={SFX.click} volume={0.16} />)}
      {[GROW1[1], J6[1], J12[1], J18[1]].map((g) => <Sfx key={g} at={g} src={SFX.click} volume={0.3} />)}
      <Sfx at={T24} src={SFX.click} volume={0.26} />
      <Sfx at={T48} src={SFX.click} volume={0.26} />
      <Sfx at={T72} src={SFX.click} volume={0.26} />
      <Sfx at={CLOUD} src={SFX.whoosh} volume={0.22} />
      <Sfx at={AHA_FRAMES - (31 - HIT)} src={SFX.riser} volume={0.3} />
    </div>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = f + AHA_FRAMES;
  const almost = at(scene, 0, 0.5); // "Almost a meter in one day."
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1, 0); // Guinness
  const clear = ease(f, HIT, 14);
  const card = f >= l1 + 2 ? pop(f, l1 + 2) : 0;
  return (
    <>
      <Scenery h={24} f={g} />
      <Ground />
      <Ruler hi={100} hiO={ease(f, almost, 8)} />
      <Bamboo x={SX} base={GROUND} h={91 * PX} />
      <HeightTag y={cmY(24)} text="≈ 24 cm" p={1} o={0.55} />
      <HeightTag y={cmY(48)} text="≈ 48 cm" p={1} o={0.55} />
      <HeightTag y={cmY(72)} text="≈ 72 cm" p={1} o={fadeTo(f, HIT, 0, 8)} />
      <Cloud o={1 - clear} dx={clear * 700} f={g} />
      {f >= HIT && (
        <>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
            <line x1={SX + 30} x2={RL} y1={cmY(91)} y2={cmY(91)} stroke={C.red} strokeWidth="6" strokeDasharray="12 8" opacity={ease(f, HIT, 6)} />
          </svg>
          <HeightTag y={cmY(91)} text="≈ 91 cm" p={pop(f, HIT)} bg={C.red} />
        </>
      )}
      {f >= almost && (
        <div style={{ position: 'absolute', left: RL + 150, top: cmY(100) - 44, transform: `scale(${pop(f, almost)})`, transformOrigin: '0% 50%', background: C.ink, color: '#fff', borderRadius: 22, padding: '0 22px', fontSize: 58, fontWeight: 900, lineHeight: '80px', whiteSpace: 'nowrap' }}>= 1 m</div>
      )}
      <Timer h={24} />
      <RateCard p={1} o={fadeTo(f, HIT - 4, 0, 6)} />
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 60, top: 304, transform: `scale(${pop(f, HIT)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={380} h={130} font={84} check />
        </div>
      )}
      {card > 0.01 && (
        <div style={{ position: 'absolute', left: 60, top: 900, width: 860, height: 250, transform: `scale(${card})`, background: '#fff', borderRadius: 32, border: `6px solid ${C.amber}`, boxShadow: '0 14px 34px rgba(30,40,80,0.2)', display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px', boxSizing: 'border-box' }}>
          <svg width="150" height="170" viewBox="0 0 150 170" style={{ flexShrink: 0 }}>
            <path d="M35 14 H115 V60 C115 96 95 112 75 112 C55 112 35 96 35 60 Z" fill="#ffc933" stroke="#e0a000" strokeWidth="5" />
            <path d="M35 28 C8 28 8 70 40 78 M115 28 C142 28 142 70 110 78" stroke="#e0a000" strokeWidth="8" fill="none" />
            <rect x="64" y="112" width="22" height="26" fill="#e0a000" />
            <rect x="38" y="138" width="74" height="22" rx="6" fill="#8d6e4a" />
          </svg>
          <div>
            <div style={{ fontSize: 60, fontWeight: 900, lineHeight: '70px', color: C.ink }}>Fastest-growing plant</div>
            <div style={{ fontSize: 40, fontWeight: 800, lineHeight: '52px', color: C.muted }}>Guinness World Records</div>
          </div>
        </div>
      )}
      {/* the riser started in aha (cut at the scene end): play its remaining frames up to the pop */}
      <Sequence from={0} durationInFrames={HIT + 4} layout="none">
        <Audio src={SFX.riser} trimBefore={31 - HIT} volume={0.3} />
      </Sequence>
      <Sfx at={HIT - 2} src={SFX.whoosh} volume={0.28} />
      <Sfx at={HIT} src={SFX.click} volume={0.3} />
      <Sfx at={almost} src={SFX.click} volume={0.3} />
      <Sfx at={l1 + 2} src={SFX.whoosh} volume={0.25} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={250} y={370} start={chime} seed={25} />
    </>
  );
};

// ---------- bonus: bamboo is a grass ----------
const Tree: React.FC = () => (
  <svg width="330" height="390" viewBox="0 0 220 260" style={{ display: 'block' }}>
    <rect x="96" y="150" width="28" height="100" fill="#8d6e4a" />
    <circle cx="110" cy="100" r="78" fill="#5aa95e" />
    <circle cx="70" cy="130" r="46" fill="#4e9a52" />
    <circle cx="150" cy="128" r="48" fill="#4e9a52" />
  </svg>
);

const Blade: React.FC<{ x: number; h: number; w?: number; lean?: number; color?: string }> = ({ x, h, w = 26, lean = 30, color = '#4caf50' }) => (
  <path d={`M${x - w / 2} ${GROUND} Q ${x - w / 3 + lean * 0.3} ${GROUND - h * 0.6} ${x + lean} ${GROUND - h} Q ${x + w / 3 + lean * 0.3} ${GROUND - h * 0.55} ${x + w / 2} ${GROUND} Z`} fill={color} />
);

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const out = fadeTo(f, 0, 0, 10);
  const inP = ease(f, 4, 14);
  const treeIn = 22; // "bamboo isn't a tree"
  const notTree = 46; // "tree"
  const grass = 60; // "It's a grass"
  const giant = 72; // "a giant one"
  const family = 96; // "in the same family"
  const lawn = 135; // "as the grass on a lawn"
  const treeO = ease(f, treeIn, 8) * fadeTo(f, grass + 4, 0, 10);
  const stamp = f >= notTree ? pop(f, notTree) : 0;
  const bladeP = ease(f, grass, 14);
  const lawnP = ease(f, lawn, 16);
  const BX = 700;
  return (
    <>
      {out > 0.01 && (
        <div style={{ opacity: out }}>
          <Scenery h={24} f={f} />
          <Ground />
          <Ruler />
          <Bamboo x={SX} base={GROUND} h={91 * PX} />
        </div>
      )}
      <div style={{ position: 'absolute', inset: 0, opacity: inP }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <clipPath id="bo-bonus"><rect x={PANEL.l} y={PANEL.t} width={PANEL.r - PANEL.l} height={PANEL.b - PANEL.t} rx="36" /></clipPath>
          </defs>
          <g clipPath="url(#bo-bonus)">
            <rect x={PANEL.l} y={PANEL.t} width={PANEL.r - PANEL.l} height={PANEL.b - PANEL.t} fill="#e3f2ff" />
            <rect x={PANEL.l} y={GROUND} width={PANEL.r - PANEL.l} height={PANEL.b - GROUND} fill="#8d6e4a" />
            <rect x={PANEL.l} y={GROUND} width={PANEL.r - PANEL.l} height={16} fill="#6ab04c" />
            {/* lawn: a row of short blades */}
            {lawnP > 0.01 && Array.from({ length: 34 }, (_, k) => {
              const x = 60 + k * 26;
              if (Math.abs(x - SX) < 50) return null;
              const hh = (40 + ((k * 37) % 30)) * lawnP;
              return <Blade key={k} x={x} h={hh} w={16} lean={(k % 3) * 6 - 6} color={k % 2 ? '#5cb860' : '#4caf50'} />;
            })}
            {/* one lawn grass blade, drawn big */}
            {bladeP > 0.01 && <Blade x={BX} h={250 * bladeP} w={38} lean={40} />}
          </g>
        </svg>
        <Bamboo x={SX} base={GROUND} h={820} w={70} />
        <div style={{ position: 'absolute', left: 60, top: 310, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
        <div style={{ position: 'absolute', left: 700, top: 328, fontSize: 32, fontWeight: 800, color: C.muted }}>not to scale</div>
        <div style={{ position: 'absolute', left: SX - 150, width: 300, top: GROUND + 30, textAlign: 'center', fontSize: 56, fontWeight: 900, color: '#fff' }}>bamboo</div>
        {bladeP > 0.01 && <div style={{ position: 'absolute', left: BX - 160, width: 320, top: GROUND + 30, textAlign: 'center', fontSize: 56, fontWeight: 900, color: '#fff', opacity: bladeP }}>lawn grass</div>}
      </div>
      {treeO > 0.01 && (
        <div style={{ position: 'absolute', left: 540, top: 470, opacity: treeO }}>
          <Tree />
          {stamp > 0.01 && (
            <div style={{ position: 'absolute', left: 75, top: 90, width: 180, height: 180, borderRadius: 90, border: `12px solid ${C.red}`, color: C.red, fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, transform: `scale(${stamp}) rotate(-10deg)`, background: 'rgba(255,255,255,0.6)' }}>✗</div>
          )}
        </div>
      )}
      {f >= giant && (
        <div style={{ position: 'absolute', left: 430, top: 430, transform: `scale(${pop(f, giant)})`, transformOrigin: '0% 50%', background: GREEN_INK, color: '#fff', borderRadius: 26, padding: '8px 30px 12px', boxShadow: '0 10px 26px rgba(46,125,50,0.3)' }}>
          <div style={{ fontSize: 62, fontWeight: 900, lineHeight: '74px', whiteSpace: 'nowrap' }}>bamboo =</div>
          <div style={{ fontSize: 62, fontWeight: 900, lineHeight: '74px', whiteSpace: 'nowrap' }}>giant grass</div>
          {f >= family && <div style={{ fontSize: 46, fontWeight: 800, lineHeight: '56px', opacity: ease(f, family, 8) }}>(grass family)</div>}
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={treeIn} src={SFX.click} volume={0.22} />
      <Sfx at={notTree} src={SFX.buzz} volume={0.18} />
      <Sfx at={grass} src={SFX.click} volume={0.28} />
      <Sfx at={giant} src={SFX.click} volume={0.3} />
      <Sfx at={family} src={SFX.click} volume={0.25} />
      <Sfx at={lawn} src={SFX.whoosh} volume={0.22} />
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
      <HookShoot />
      <Grid pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={540} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question, a bamboo shoot and the four chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={385} w={1040} size={110} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    <div style={{ position: 'absolute', left: 540 - 60, top: 540 }}><ShootIcon h={200} /></div>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[80, 550][i % 2]} y={[780, 1110][Math.floor(i / 2)]} w={450} h={300} font={120} />
    ))}
  </AbsoluteFill>
);
