// Fun Science short "Chili, no burn?" (1080x1920, ~38 s, short-only: no long video).
// Guess-first: the hook shows four equal animal chips (bank order Mouse, Dog, Bird, Monkey); `aha` cuts a big chili open
// (orange capsaicin dots in the pith), then a tongue with a heat sensor (a padlock, "heat sensor (TRPV1)"): the capsaicin
// key turns it, it lights red, "FIRE!"; a row of "most mammals" sensors lights red; one odd grey sensor bounces the key off
// ("?"); `reveal` pops Bird on "bird!" (bird eats a chili, its sensor stays grey, "no burn"), then a split: a swallowed seed
// passes through a bird and sprouts vs a rodent chewing one to crumbs; `bonus` a feeder with chili flakes in the birdseed,
// a bird eating and a mouse backing off; `end` = hook layout (loop). Drawings are ours (flat SVG, simplified).
// Sources: see brief.md (Wikipedia Capsaicin; Tewksbury & Nabhan 2001, Nature 412:403).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-17-birds-chili';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const HEADLINE = 'Chili, no burn?';
const DARK = '#2a2f45';
const CHILI = '#e8392e';
const CHILI_HI = '#ff8a7a';
const STEM = '#2f9e4f';
const CAPS = '#ff7a1a'; // capsaicin (dots + key)
const LOCK_OFF = '#aab2c0';
const LOCK_OFF_D = '#8a93a3';
const TONGUE = '#f58fa3';
const SEED = '#f3e3a1';
const SEED_D = '#c9ad5a';
const WOOD = '#b5773b';
const SOIL = '#9a6a45';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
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

// ---------- animals (flat SVG, ours; viewBox 200 x 200, all facing left) ----------
type Kind = 'mouse' | 'dog' | 'bird' | 'monkey';
const MOUSE = '#8d96a8';
const DOG = '#c98a4b';
const BIRD = '#2a9fd8';
const MONKEY = '#9a6a45';

const Animal: React.FC<{ kind: Kind; h: number }> = ({ kind, h }) => (
  <svg width={h} height={h} viewBox="0 0 200 200" style={{ display: 'block', overflow: 'visible' }}>
    {kind === 'mouse' && (
      <>
        <path d="M160 150 C196 150 198 112 178 100" stroke={MOUSE} strokeWidth="8" fill="none" strokeLinecap="round" />
        <ellipse cx="116" cy="142" rx="56" ry="40" fill={MOUSE} />
        <circle cx="48" cy="66" r="25" fill={MOUSE} />
        <circle cx="48" cy="66" r="14" fill="#f4a7b9" />
        <circle cx="98" cy="62" r="25" fill={MOUSE} />
        <circle cx="98" cy="62" r="14" fill="#f4a7b9" />
        <circle cx="72" cy="108" r="42" fill={MOUSE} />
        <circle cx="60" cy="100" r="6.5" fill={DARK} />
        <circle cx="86" cy="100" r="6.5" fill={DARK} />
        <circle cx="72" cy="124" r="8" fill="#f4a7b9" />
        <path d="M58 126 L26 120 M58 132 L28 138 M86 126 L116 120 M86 132 L114 138" stroke={DARK} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        <ellipse cx="100" cy="180" rx="14" ry="7" fill="#f4a7b9" />
        <ellipse cx="140" cy="180" rx="14" ry="7" fill="#f4a7b9" />
      </>
    )}
    {kind === 'dog' && (
      <>
        <circle cx="100" cy="106" r="64" fill={DOG} />
        <ellipse cx="40" cy="104" rx="22" ry="48" fill="#8a5a2b" transform="rotate(18 40 104)" />
        <ellipse cx="160" cy="104" rx="22" ry="48" fill="#8a5a2b" transform="rotate(-18 160 104)" />
        <ellipse cx="100" cy="138" rx="36" ry="28" fill="#f3dcc0" />
        <circle cx="78" cy="92" r="8" fill={DARK} />
        <circle cx="122" cy="92" r="8" fill={DARK} />
        <ellipse cx="100" cy="124" rx="13" ry="9" fill={DARK} />
        <path d="M100 132 L100 142 M88 146 Q100 156 112 146" stroke={DARK} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M94 152 Q100 172 106 152 Z" fill="#ef6f8a" />
      </>
    )}
    {kind === 'bird' && (
      <>
        <path d="M150 104 L196 82 L190 132 Z" fill="#1d7fb0" />
        <ellipse cx="110" cy="118" rx="62" ry="48" fill={BIRD} />
        <ellipse cx="94" cy="138" rx="38" ry="24" fill="#bfe6f7" />
        <circle cx="70" cy="82" r="38" fill={BIRD} />
        <ellipse cx="124" cy="112" rx="40" ry="24" fill="#1d7fb0" transform="rotate(-14 124 112)" />
        <path d="M38 74 L8 88 L38 98 Z" fill={C.amber} />
        <circle cx="62" cy="74" r="8" fill={DARK} />
        <circle cx="64" cy="71" r="2.6" fill="#fff" />
        <path d="M98 162 L94 188 M122 162 L126 188" stroke={C.amber} strokeWidth="6" strokeLinecap="round" />
      </>
    )}
    {kind === 'monkey' && (
      <>
        <circle cx="34" cy="100" r="25" fill={MONKEY} />
        <circle cx="34" cy="100" r="13" fill="#f0d2b0" />
        <circle cx="166" cy="100" r="25" fill={MONKEY} />
        <circle cx="166" cy="100" r="13" fill="#f0d2b0" />
        <circle cx="100" cy="100" r="64" fill={MONKEY} />
        <circle cx="80" cy="92" r="27" fill="#f0d2b0" />
        <circle cx="120" cy="92" r="27" fill="#f0d2b0" />
        <ellipse cx="100" cy="132" rx="44" ry="32" fill="#f0d2b0" />
        <circle cx="82" cy="94" r="8" fill={DARK} />
        <circle cx="118" cy="94" r="8" fill={DARK} />
        <circle cx="94" cy="120" r="3.5" fill={DARK} />
        <circle cx="106" cy="120" r="3.5" fill={DARK} />
        <path d="M84 138 Q100 150 116 138" stroke={DARK} strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    )}
  </svg>
);

// ---------- chili, lock, key, flame, tongue ----------
const Chili: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.4} viewBox="0 0 400 160" style={{ display: 'block', overflow: 'visible' }}>
    <path d="M64 70 C50 58 42 38 50 16" stroke={STEM} strokeWidth="11" fill="none" strokeLinecap="round" />
    <path d="M74 58 C150 30 292 40 372 122 C382 134 362 140 350 132 C282 104 162 112 84 118 C52 120 46 72 74 58 Z" fill={CHILI} />
    <path d="M104 68 C170 52 250 58 312 86" stroke={CHILI_HI} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.75" />
    <path d="M66 56 C52 72 54 108 82 120 C70 102 70 76 80 60 Z" fill={STEM} />
  </svg>
);

/** Heat sensor as a padlock (viewBox 120 x 150). `odd` = the bird's version: rounder, a slot the key doesn't fit. */
const Lock: React.FC<{ h: number; on?: number; open?: number; odd?: boolean }> = ({ h, on = 0, open = 0, odd }) => {
  const body = on > 0.5 ? C.red : odd ? '#b3b9c6' : LOCK_OFF;
  const shackle = on > 0.5 ? '#b92b2b' : LOCK_OFF_D;
  return (
    <svg width={h * 0.8} height={h} viewBox="0 0 120 150" style={{ display: 'block', overflow: 'visible' }}>
      {on > 0.01 && <circle cx="60" cy="100" r={70} fill={C.red} opacity={0.18 * on} />}
      <path d="M32 72 V44 A28 28 0 0 1 88 44 V72" stroke={shackle} strokeWidth="14" fill="none" strokeLinecap="round" transform={`translate(0 ${-16 * open})`} />
      <rect x="10" y="64" width="100" height="80" rx={odd ? 40 : 16} fill={body} />
      {odd ? (
        <rect x="36" y="98" width="48" height="13" rx="6.5" fill={DARK} />
      ) : (
        <>
          <circle cx="60" cy="96" r="12" fill={DARK} />
          <rect x="54" y="98" width="12" height="28" rx="4" fill={DARK} />
        </>
      )}
    </svg>
  );
};
const LOCK_HOLE = (odd?: boolean): [number, number] => (odd ? [60, 104.5] : [60, 96]); // in viewBox units

/** Capsaicin key (viewBox 140 x 60, tip at (130, 30)). */
const Key: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={(w * 60) / 140} viewBox="0 0 140 60" style={{ display: 'block', overflow: 'visible' }}>
    <circle cx="26" cy="30" r="22" fill={CAPS} />
    <circle cx="22" cy="30" r="8" fill="#fff" />
    <rect x="44" y="24" width="86" height="12" rx="4" fill={CAPS} />
    <rect x="98" y="34" width="10" height="16" rx="2" fill={CAPS} />
    <rect x="114" y="34" width="10" height="11" rx="2" fill={CAPS} />
  </svg>
);
const keyAt = (tipX: number, tipY: number, w: number) => ({ left: tipX - (130 * w) / 140, top: tipY - (30 * w) / 140 });

const Flame: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 0.8} height={h} viewBox="0 0 100 120" style={{ display: 'block', overflow: 'visible' }}>
    <path d="M50 4 C62 30 88 42 88 74 C88 98 70 114 50 114 C30 114 12 98 12 74 C12 52 28 44 32 24 C40 38 42 46 46 52 C50 36 52 20 50 4 Z" fill={CAPS} />
    <path d="M50 56 C58 70 68 76 68 90 C68 102 60 108 50 108 C40 108 32 102 32 90 C32 78 44 72 50 56 Z" fill="#ffd23a" />
  </svg>
);

const Tongue: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 1.05} viewBox="0 0 400 420" style={{ display: 'block' }}>
    <path d="M50 40 C50 6 350 6 350 40 L350 250 C350 372 266 412 200 412 C134 412 50 372 50 250 Z" fill={TONGUE} />
    <path d="M200 50 V330" stroke="#e06a83" strokeWidth="9" strokeLinecap="round" opacity="0.6" />
  </svg>
);

const Pill: React.FC<{ x: number; y: number; bg: string; size?: number; scale?: number; origin?: string; children: React.ReactNode }> = ({ x, y, bg, size = 56, scale = 1, origin = '50% 50%', children }) =>
  scale <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${scale})`, transformOrigin: origin, background: bg, color: '#fff', borderRadius: 26, padding: '2px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.3, boxShadow: '0 8px 22px rgba(30,40,80,0.14)' }}>{children}</div>
  );

const Honesty: React.FC<{ o?: number; text?: string }> = ({ o = 1, text = 'simplified drawing' }) => (
  <div style={{ position: 'absolute', left: 60, width: 860, top: 1284, textAlign: 'center', fontSize: 30, fontWeight: 700, color: C.muted, opacity: o }}>{text}</div>
);

// ---------- the four hook chips (bank order, equal) ----------
const CHIPS: { kind: Kind; label: string; color: string }[] = [
  { kind: 'mouse', label: 'Mouse', color: '#6f7a8e' },
  { kind: 'dog', label: 'Dog', color: '#b8742f' },
  { kind: 'bird', label: 'Bird', color: '#1f8fc8' },
  { kind: 'monkey', label: 'Monkey', color: '#8b5a3c' },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; row?: boolean; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, row, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 22 : 4, scale: String(scale) }}>
      <Animal kind={c.kind} h={drawH} />
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.05 }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 66, height: 66, borderRadius: 33, background: C.green, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [80, 510];
const GY = [520, 840];
const CW = 410;
const CH = 300;

const Grid: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => (
  <>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={pulse(i)} drawH={190} font={70} />
    ))}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={96} weight={900} align="center">{HEADLINE}</Text>;

const SETTLE = 4; // frames between the cards settling in
const settle = (f: number) => (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="500px 840px">
        <Grid pulse={settle(f)} />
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
      <PushIn frames={1} origin="500px 840px">
        <Grid pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
    </>
  );
};

// ---------- aha (frames in the scene: lines at 0 / 112 / 225 / 337, scene 457) ----------
const L1 = 112;
const L2 = 225;
const L3 = 337;
const AHA_FRAMES = 457;
const LENS = 30; // ~"capsaicin"
const KEY0 = 124; // key travels to the tongue sensor
const CLICK = 148; // key turns, sensor lights red
const FIRE = 200; // ~"shouts: fire!"
const ROW = 250; // mammal sensors light up (every 10 frames)
const SENS = 281; // ~"sensitive"
const ODD = 380; // odd sensor (~"sensor")
const BOUNCE = 412; // key bounces off (~"ignores")

// capsaicin dots inside the lens (concentrated along the pith)
const DOTS: [number, number][] = [
  [222, 70], [244, 118], [214, 160], [236, 206], [258, 250], [222, 292], [244, 338], [218, 384],
  [190, 120], [276, 180], [186, 250], [280, 300], [168, 330], [300, 140],
];
const SEEDS: [number, number, number][] = [
  [150, 110, 20], [130, 210, 10], [150, 300, -15], [320, 100, -20], [330, 220, 15], [312, 330, 25],
];

const Lens: React.FC<{ f: number; size: number }> = ({ f, size }) => (
  <svg width={size} height={size} viewBox="0 0 460 460" style={{ display: 'block', overflow: 'visible' }}>
    <defs>
      <clipPath id="bc-lens"><circle cx="230" cy="230" r="220" /></clipPath>
    </defs>
    <circle cx="230" cy="230" r="220" fill="#ffe3bd" />
    <g clipPath="url(#bc-lens)">
      <path d="M230 0 C270 120 196 300 236 460" stroke="#fff6e4" strokeWidth="60" fill="none" />
      {SEEDS.map(([x, y, r], k) => (
        <ellipse key={k} cx={x} cy={y} rx="26" ry="18" fill={SEED} stroke={SEED_D} strokeWidth="4" transform={`rotate(${r} ${x} ${y})`} />
      ))}
      {DOTS.map(([x, y], k) => {
        const p = f >= LENS + 6 + 2.5 * k ? pop(f, LENS + 6 + 2.5 * k) : 0;
        const glow = f > 70 ? 1 + 0.15 * Math.sin(((f - 70) / 10) * Math.PI) : 1;
        return p > 0.01 ? <circle key={k} cx={x} cy={y} r={14 * p * glow} fill={CAPS} /> : null;
      })}
    </g>
    <circle cx="230" cy="230" r="220" fill="none" stroke={CHILI} strokeWidth="22" />
  </svg>
);

// tongue panel (unscaled screen px)
const TONGUE_X = 300;
const TONGUE_Y = 560;
const TONGUE_W = 440;
const LOCK_H = 190;
const LOCK_X = 520 - (LOCK_H * 0.8) / 2;
const LOCK_Y = 690;
const HOLE: [number, number] = [LOCK_X + (LOCK_HOLE()[0] * LOCK_H) / 150, LOCK_Y + (LOCK_HOLE()[1] * LOCK_H) / 150];
const KEY_W = 200;

// odd sensor card (L3)
const ODD_H = 200;
const ODD_X = 260;
const ODD_Y = 1060;
const ODD_HOLE: [number, number] = [ODD_X + (LOCK_HOLE(true)[0] * ODD_H) / 150, ODD_Y + (LOCK_HOLE(true)[1] * ODD_H) / 150];
const KEY2_W = 170;

const card: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `5px solid ${C.line}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' };

const AhaView: React.FC<{ f: number }> = ({ f }) => {
  // chili: big (phase A) -> icon top-left (phase B+)
  const t1 = ease(f, L1, 14);
  const chW = lerp(820, 300, t1);
  const chX = lerp(130, 60, t1);
  const chY = lerp(330, 300, t1);
  const chP = f >= 2 ? pop(f, 2) : 0;
  const lensO = (f >= LENS ? pop(f, LENS) : 0) * fadeTo(f, L1, 0, 10);
  const panel = kf(f, [[L2, 1], [L2 + 15, 0.58]]);
  const tongueP = f >= L1 + 4 ? pop(f, L1 + 4) : 0;
  // key 1
  const kx = kf(f, [[KEY0, 200], [CLICK - 2, HOLE[0]]]);
  const ky = kf(f, [[KEY0, 400], [CLICK - 2, HOLE[1]]]);
  const turn = 1 - 0.6 * ease(f, CLICK, 6);
  const on = ease(f, CLICK + 2, 6);
  const row = (i: number) => ease(f, ROW + 10 * i, 6);
  // panel labels grow as the panel shrinks so they stay >= 44 px on screen
  const shrinkT = (1 - panel) / (1 - 0.58);
  const lab = 56 * (1 + (77 / 56 - 1) * shrinkT);
  // mammals card: big in line 2, compact in line 3 (makes room for the odd sensor)
  const u = ease(f, L3, 12);
  const cardH = lerp(508, 255, u);
  const lockH = lerp(180, 100, u);
  const lockX = (i: number) => lerp(46 + i * 160, i < 3 ? 560 + i * 100 : 610 + (i - 3) * 100, u);
  const lockY = (i: number) => lerp(262, i < 3 ? 30 : 140, u);
  // key 2 (bounces off the odd sensor)
  const k2 = kf(f, [[ODD + 10, 188], [BOUNCE, ODD_HOLE[0] + 4], [BOUNCE + 3, ODD_HOLE[0] - 10], [BOUNCE + 18, 200]]); // key stays at x >= 30
  const k2rot = f >= BOUNCE ? -14 * Math.sin(Math.min(1, (f - BOUNCE) / 18) * Math.PI) : 0;
  const k2pos = keyAt(k2, ODD_HOLE[1], KEY2_W);
  return (
    <>
      {/* phase A: lens on the cut-open inside */}
      {lensO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, lensO) }}>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
            <circle cx="560" cy="500" r="74" fill="none" stroke={DARK} strokeWidth="6" strokeDasharray="16 12" />
            <path d="M492 528 L322 900 M628 528 L758 900" stroke={C.muted} strokeWidth="5" strokeDasharray="14 12" />
          </svg>
          <div style={{ position: 'absolute', left: 300, top: 720, transform: `scale(${lensO})`, transformOrigin: '50% 30%' }}>
            <Lens f={f} size={480} />
          </div>
          <Pill x={330} y={1204} bg={CAPS} size={60} scale={f >= LENS + 10 ? pop(f, LENS + 10) : 0}>
            ● capsaicin
          </Pill>
          {f >= 57 && <div style={{ position: 'absolute', left: 760, top: 1150, transform: `scale(${pop(f, 57)})` }}><Flame h={130} /></div>}
          {f >= 57 && <div style={{ position: 'absolute', left: 215, top: 1150, transform: `scale(${pop(f, 57)})` }}><Flame h={130} /></div>}
        </div>
      )}
      {/* phase B..D: chili icon + tongue sensor (shrinks to the top in phase C) */}
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${panel})`, transformOrigin: '540px 230px' }}>
        <div style={{ position: 'absolute', left: chX, top: chY, transform: `scale(${chP})`, transformOrigin: '50% 50%' }}>
          <Chili w={chW} />
        </div>
        {f >= L1 + 6 && <Pill x={70} y={430} bg={CAPS} size={lab} scale={pop(f, L1 + 6)} origin="0% 50%">capsaicin</Pill>}
        {tongueP > 0.01 && (
          <>
            <div style={{ position: 'absolute', left: TONGUE_X, top: TONGUE_Y, transform: `scale(${tongueP})`, transformOrigin: '50% 30%' }}>
              <Tongue w={TONGUE_W} />
            </div>
            <div style={{ position: 'absolute', left: LOCK_X, top: LOCK_Y, transform: `scale(${tongueP * (1 + 0.1 * Math.sin(Math.min(1, Math.max(0, (f - CLICK) / 10)) * Math.PI))})` }}>
              <Lock h={LOCK_H} on={on} open={on} />
            </div>
          </>
        )}
        {f >= KEY0 && (
          <div style={{ position: 'absolute', ...keyAt(kx, ky, KEY_W), transform: `scaleY(${turn})`, transformOrigin: '50% 50%' }}>
            <Key w={KEY_W} />
          </div>
        )}
        {f >= 146 && (
          <div style={{ position: 'absolute', left: 0, width: 1040, top: 1040, display: 'flex', justifyContent: 'center' }}>
            <div style={{ position: 'relative', transform: `scale(${pop(f, 146)})`, background: DARK, color: '#fff', borderRadius: 26, padding: '2px 28px', fontSize: lab, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.3, boxShadow: '0 8px 22px rgba(30,40,80,0.14)' }}>heat sensor (TRPV1)</div>
          </div>
        )}
        {f >= FIRE && (
          <div style={{ position: 'absolute', left: 600, top: 236, transform: `scale(${pop(f, FIRE)}) rotate(-4deg)`, transformOrigin: '20% 100%' }}>
            <div style={{ position: 'relative', background: C.red, color: '#fff', borderRadius: 40, padding: '8px 34px', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 14px 34px rgba(239,67,67,0.35)' }}>
              <Flame h={84} />FIRE!
              <div style={{ position: 'absolute', left: 70, bottom: -36, width: 0, height: 0, borderLeft: '24px solid transparent', borderRight: '24px solid transparent', borderTop: `40px solid ${C.red}` }} />
            </div>
          </div>
        )}
      </div>
      {/* phase C: most mammals' sensors */}
      {f >= L2 + 7 && (
        <div style={{ ...card, left: 60, top: 772, width: 860, height: cardH, opacity: Math.min(1, pop(f, L2 + 7)), transform: `scale(${0.9 + 0.1 * Math.min(1, pop(f, L2 + 7))})` }}>
          <div style={{ position: 'absolute', left: 34, top: 14, fontSize: 60, fontWeight: 900, color: C.ink }}>Most mammals</div>
          {f >= SENS && <Pill x={34} y={104} bg={C.red} size={58} scale={pop(f, SENS)} origin="0% 50%">very sensitive</Pill>}
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ position: 'absolute', left: lockX(i), top: lockY(i) }}>
              <Lock h={lockH} on={row(i)} open={row(i)} />
            </div>
          ))}
        </div>
      )}
      {/* phase D: one odd sensor ignores the key */}
      {f >= L3 + 10 && (
        <div style={{ ...card, left: 60, top: 1042, width: 860, height: 238, opacity: Math.min(1, pop(f, L3 + 10)), transform: `scale(${0.9 + 0.1 * Math.min(1, pop(f, L3 + 10))})` }}>
          {f >= L3 + 16 && <div style={{ position: 'absolute', left: 405, top: -14, fontSize: 210, fontWeight: 900, color: C.amber, lineHeight: 1.2, transform: `scale(${pop(f, L3 + 16)})` }}>?</div>}
          {f >= BOUNCE + 2 && (
            <div style={{ position: 'absolute', left: 530, top: 50, fontSize: 58, fontWeight: 900, color: C.ink, lineHeight: 1.1, transform: `scale(${pop(f, BOUNCE + 2)})`, transformOrigin: '0% 50%' }}>
              ignores<br /><span style={{ color: CAPS }}>capsaicin</span>
            </div>
          )}
        </div>
      )}
      {f >= ODD && (
        <div style={{ position: 'absolute', left: ODD_X, top: ODD_Y, transform: `scale(${pop(f, ODD)})` }}>
          <Lock h={ODD_H} odd />
        </div>
      )}
      {f >= ODD + 10 && (
        <div style={{ position: 'absolute', ...k2pos, opacity: ease(f, ODD + 10, 6), transform: `rotate(${k2rot}deg)`, transformOrigin: '90% 50%' }}>
          <Key w={KEY2_W} />
        </div>
      )}
      <Honesty o={ease(f, 4, 10)} />
    </>
  );
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <AhaView f={f} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={2} src={SFX.click} volume={0.28} />
      <Sfx at={LENS} src={SFX.whoosh} volume={0.25} />
      {[0, 4, 8, 12].map((k) => <Sfx key={k} at={Math.round(LENS + 6 + 2.5 * k)} src={SFX.click} volume={0.2} />)}
      <Sfx at={57} src={SFX.click} volume={0.25} />
      <Sfx at={L1} src={SFX.whoosh} volume={0.25} />
      <Sfx at={L1 + 4} src={SFX.click} volume={0.25} />
      <Sfx at={KEY0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={146} src={SFX.click} volume={0.25} />
      <Sfx at={CLICK} src={SFX.click} volume={0.3} />
      <Sfx at={FIRE} src={SFX.whoosh} volume={0.3} />
      <Sfx at={L2} src={SFX.whoosh} volume={0.22} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={ROW + 10 * i} src={SFX.click} volume={0.24} />)}
      <Sfx at={SENS} src={SFX.click} volume={0.28} />
      <Sfx at={L3 + 10} src={SFX.click} volume={0.25} />
      <Sfx at={ODD} src={SFX.click} volume={0.25} />
      <Sfx at={ODD + 10} src={SFX.whoosh} volume={0.2} />
      <Sfx at={BOUNCE} src={SFX.click} volume={0.3} />
      <Sfx at={scene.frames - 31 + HIT} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal (line 0 at 0 / 97 frames, line 1 at 100 / 171) ----------
const HIT = 7; // "bird!" = word 1 of line 0
const R_LOCK = 30;
const R_BOUNCE = 46;
const NOBURN = 58; // ~"without feeling the burn"
const CHIME = 90;
const SPLIT = 100;
const W_SEEDS = 147;
const W_SWALLOW = 167;
const W_THROUGH = 195;
const W_LAND = 210;
const W_SPROUT = 226;
const W_CHEW = 250;

const Seed: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <div style={{ position: 'absolute', left: x - 18 * s, top: y - 13 * s, width: 36 * s, height: 26 * s, borderRadius: '50%', background: SEED, border: `${4 * s}px solid ${SEED_D}`, boxSizing: 'border-box', transform: `rotate(${rot}deg)` }} />
);

const Badge: React.FC<{ ok: boolean; x: number; y: number; p: number }> = ({ ok, x, y, p }) =>
  p <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: 78, height: 78, borderRadius: 39, background: ok ? C.green : C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})` }}>{ok ? '✓' : '✗'}</div>
  );

// bird (seed path) in the left card
const SB = { x: 150, y: 560, h: 230 };
const sb = (px: number, py: number): [number, number] => [SB.x + (px * SB.h) / 200, SB.y + (py * SB.h) / 200];
const SEED_PATH: [number, number][] = [[W_SEEDS, 0], [W_SWALLOW, 1], [W_THROUGH, 2], [W_LAND, 3]];
const SEED_PTS: [number, number][] = [[-40, 70], sb(14, 88), sb(150, 126), [300, 1000]];

const seedPos = (f: number): [number, number] => {
  const t = kf(f, SEED_PATH);
  const i = Math.min(2, Math.floor(t));
  const u = t - i;
  return [lerp(SEED_PTS[i][0], SEED_PTS[i + 1][0], u), lerp(SEED_PTS[i][1], SEED_PTS[i + 1][1], u)];
};

const Crumbs: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => {
  const t = Math.max(0, f - W_CHEW);
  return (
    <>
      {[[-1.2, -2.2], [1.4, -2.6], [-2.4, -0.4], [2.2, -0.8], [0.2, -3], [-0.6, 1], [1, 0.6]].map(([vx, vy], k) => {
        const px = x + vx * 7 * Math.min(t, 14);
        const py = y + vy * 7 * Math.min(t, 14) + 0.5 * Math.min(t, 14) ** 2 * 0.6;
        return <div key={k} style={{ position: 'absolute', left: px - 7, top: py - 6, width: 14, height: 11, borderRadius: 3, background: SEED, border: `3px solid ${SEED_D}`, boxSizing: 'border-box', transform: `rotate(${k * 47 + t * 12}deg)` }} />;
      })}
    </>
  );
};

const Reveal: SceneComponent = () => {
  const f = useCurrentFrame();
  const out1 = fadeTo(f, SPLIT, 0, 10);
  const bob = Math.max(0, Math.sin(((f - HIT) / 16) * Math.PI * 2)) * 7;
  const k = kf(f, [[R_LOCK + 4, -200], [R_BOUNCE, 0], [R_BOUNCE + 3, -14], [R_BOUNCE + 16, -60]]);
  const splitP = f >= SPLIT ? pop(f, SPLIT) : 0;
  const [sx, sy] = seedPos(f);
  const sprout = ease(f, W_SPROUT - 12, 16);
  const chewed = f >= W_CHEW;
  const chomp = f >= W_CHEW - 8 && f < W_CHEW + 14 ? Math.abs(Math.sin(((f - W_CHEW + 8) / 7) * Math.PI)) * 6 : 0;
  return (
    <>
      {f < HIT + 8 && <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, HIT, 0, 6) }}><AhaView f={AHA_FRAMES + f} /></div>}
      {/* the answer chip */}
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 330, top: 280, transform: `scale(${pop(f, HIT)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={420} h={150} drawH={112} font={72} row check />
        </div>
      )}
      {/* line 0: the bird eats chili, its sensor stays grey */}
      {f >= HIT && out1 > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: out1 * Math.min(1, ease(f, HIT, 6)) }}>
          <div style={{ position: 'absolute', left: 190, top: 610, transform: `rotate(${-bob}deg) scale(${0.85 + 0.15 * ease(f, HIT, 8)})`, transformOrigin: '60% 80%' }}>
            <div style={{ position: 'absolute', left: -170, top: 160 }}><Chili w={240} /></div>
            <Animal kind="bird" h={470} />
          </div>
          {f >= R_LOCK && (
            <div style={{ position: 'absolute', left: 800, top: 640, transform: `scale(${pop(f, R_LOCK)})` }}>
              <Lock h={180} odd />
            </div>
          )}
          {f >= R_LOCK + 4 && (
            <div style={{ position: 'absolute', ...keyAt(800 + 72 + k, 640 + (104.5 * 180) / 150, 130), transform: `rotate(${f >= R_BOUNCE ? -12 * Math.sin(Math.min(1, (f - R_BOUNCE) / 16) * Math.PI) : 0}deg)` }}>
              <Key w={130} />
            </div>
          )}
          {f >= NOBURN && <Pill x={712} y={850} bg={C.green} size={64} scale={pop(f, NOBURN)}>no burn</Pill>}
          <Honesty />
        </div>
      )}
      {/* line 1: seed passes through a bird and sprouts vs a rodent chews it */}
      {splitP > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, splitP) }}>
          <div style={{ ...card, left: 60, top: 450, width: 420, height: 826, transform: `scale(${0.92 + 0.08 * Math.min(1, splitP)})` }} />
          <div style={{ ...card, left: 500, top: 450, width: 420, height: 826, transform: `scale(${0.92 + 0.08 * Math.min(1, splitP)})` }} />
          <div style={{ position: 'absolute', left: 60, width: 420, top: 458, textAlign: 'center', fontSize: 58, fontWeight: 900, color: BIRD }}>Bird</div>
          <div style={{ position: 'absolute', left: 500, width: 420, top: 458, textAlign: 'center', fontSize: 58, fontWeight: 900, color: MOUSE }}>Rodent</div>
          {/* left: bird, seed through, ground, sprout */}
          <div style={{ position: 'absolute', left: SB.x, top: SB.y }}><Animal kind="bird" h={SB.h} /></div>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
            <path d={`M${SEED_PTS[1][0]} ${SEED_PTS[1][1]} L${SEED_PTS[2][0]} ${SEED_PTS[2][1]} Q 330 800 ${SEED_PTS[3][0]} ${SEED_PTS[3][1]}`} stroke={C.muted} strokeWidth="5" strokeDasharray="12 12" fill="none" opacity={0.6 * ease(f, W_SWALLOW, 10)} />
            <rect x="90" y="1012" width="360" height="26" rx="13" fill={SOIL} />
            {sprout > 0.01 && (
              <g>
                <path d={`M300 1012 V${1012 - 110 * sprout}`} stroke={STEM} strokeWidth="10" strokeLinecap="round" />
                <ellipse cx={300 - 30 * sprout} cy={1012 - 100 * sprout} rx={30 * sprout} ry={14 * sprout} fill={STEM} transform={`rotate(-25 ${300 - 30 * sprout} ${1012 - 100 * sprout})`} />
                <ellipse cx={300 + 30 * sprout} cy={1012 - 116 * sprout} rx={30 * sprout} ry={14 * sprout} fill={STEM} transform={`rotate(25 ${300 + 30 * sprout} ${1012 - 116 * sprout})`} />
              </g>
            )}
          </svg>
          {f >= W_SEEDS && f < W_SPROUT && <Seed x={sx} y={sy} s={1.2} rot={f * 6} />}
          {f >= W_SPROUT - 12 && <Seed x={300} y={1006} s={1.2 * (1 - sprout * 0.4)} />}
          <Badge ok x={90} y={1080} p={f >= W_SPROUT ? pop(f, W_SPROUT) : 0} />
          {f >= W_SPROUT + 3 && (
            <div style={{ position: 'absolute', left: 180, top: 1070, fontSize: 56, fontWeight: 900, color: C.green, lineHeight: 1.05, transform: `scale(${pop(f, W_SPROUT + 3)})`, transformOrigin: '0% 50%' }}>can still<br />sprout</div>
          )}
          {/* right: rodent chews the seed */}
          <div style={{ position: 'absolute', left: 600, top: 700 - chomp }}><Animal kind="mouse" h={260} /></div>
          {!chewed && <Seed x={620} y={850} s={1.3} />}
          {chewed && <Crumbs f={f} x={620} y={850} />}
          <Badge ok={false} x={530} y={1080} p={f >= W_CHEW + 6 ? pop(f, W_CHEW + 6) : 0} />
          {f >= W_CHEW + 9 && (
            <div style={{ position: 'absolute', left: 620, top: 1070, fontSize: 56, fontWeight: 900, color: C.red, lineHeight: 1.05, transform: `scale(${pop(f, W_CHEW + 9)})`, transformOrigin: '0% 50%' }}>chewed<br />up</div>
          )}
          <Honesty />
        </div>
      )}
      <Sfx at={HIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={R_LOCK} src={SFX.click} volume={0.25} />
      <Sfx at={R_BOUNCE} src={SFX.click} volume={0.3} />
      <Sfx at={NOBURN} src={SFX.click} volume={0.28} />
      <Sequence from={CHIME} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={355} start={CHIME} seed={18} />
      <Sfx at={SPLIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={W_SEEDS} src={SFX.click} volume={0.22} />
      <Sfx at={W_LAND} src={SFX.click} volume={0.25} />
      <Sfx at={W_SPROUT} src={SFX.click} volume={0.3} />
      <Sfx at={W_CHEW} src={SFX.click} volume={0.3} />
      <Sfx at={W_CHEW + 6} src={SFX.click} volume={0.28} />
    </>
  );
};

// ---------- bonus: chili flakes in birdseed ----------
const B_FLAKES = 37; // ~"chili"
const B_BIRD = 50; // ~"birdseed"
const B_MOUSE = 60;
const B_AWAY = 95; // ~"rodents away"
const FLAKES: [number, number, number][] = [[268, 786, 20], [310, 760, -30], [352, 748, 45], [396, 742, 0], [440, 750, -50], [482, 762, 30], [526, 782, -10], [330, 782, 60], [420, 770, 15], [470, 788, -35], [290, 796, 5]];
const PILE_SEEDS: [number, number][] = [[250, 790], [292, 772], [336, 760], [380, 752], [424, 756], [466, 768], [508, 778], [548, 792], [318, 792], [404, 782], [492, 796]];

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const inP = ease(f, 0, 12);
  const feed = f >= 4 ? pop(f, 4) : 0;
  const bx = kf(f, [[B_BIRD - 14, 900], [B_BIRD, 436]]);
  const by = kf(f, [[B_BIRD - 14, 260], [B_BIRD, 586]]);
  const peck = f >= B_BIRD + 4 ? Math.max(0, Math.sin(((f - B_BIRD - 4) / 14) * Math.PI * 2)) * 9 : 0;
  const mx = kf(f, [[B_MOUSE, 760], [B_MOUSE + 24, 500], [B_AWAY, 500], [B_AWAY + 12, 700]]);
  const shake = f >= B_AWAY && f < B_AWAY + 14 ? Math.sin(f * 2.4) * 4 : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * 240}px)` }}>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      </div>
      {feed > 0.01 && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, transform: `scale(${feed})`, transformOrigin: '400px 400px' }}>
          <path d="M400 390 V450" stroke={DARK} strokeWidth="6" />
          <rect x="232" y="530" width="16" height="280" fill={WOOD} />
          <rect x="552" y="530" width="16" height="280" fill={WOOD} />
          <polygon points="190,548 400,446 610,548" fill={WOOD} />
          <polygon points="214,540 400,458 586,540" fill="#d0955a" />
          <path d="M214 806 Q400 690 586 806 Z" fill="#e8cf8a" />
          {PILE_SEEDS.map(([x, y], k) => <ellipse key={k} cx={x} cy={y} rx="12" ry="8" fill={SEED} stroke={SEED_D} strokeWidth="3" />)}
          {FLAKES.map(([x, y, r], k) => {
            const at0 = B_FLAKES + k * 1.4;
            if (f < at0) return null;
            const t = Math.min(1, (f - at0) / 10);
            const yy = lerp(560, y, t * t);
            return <rect key={k} x={x - 9} y={yy - 5} width="18" height="10" rx="3" fill={CHILI} transform={`rotate(${r} ${x} ${yy})`} />;
          })}
          <rect x="196" y="800" width="408" height="38" rx="10" fill={WOOD} />
          <rect x="60" y="1236" width="860" height="22" rx="11" fill={SOIL} opacity="0.7" />
        </svg>
      )}
      {f >= B_FLAKES && (
        <div style={{ position: 'absolute', left: 640, top: 640, transform: `scale(${pop(f, B_FLAKES)})`, transformOrigin: '0% 50%', opacity: f >= B_BIRD - 14 ? fadeTo(f, B_BIRD - 14, 0, 6) : 1 }}>
          <Chili w={200} />
        </div>
      )}
      {f >= B_BIRD - 14 && (
        <div style={{ position: 'absolute', left: bx, top: by, transform: `rotate(${-peck}deg)`, transformOrigin: '50% 90%' }}>
          <Animal kind="bird" h={230} />
        </div>
      )}
      {f >= B_BIRD + 6 && (
        <div style={{ position: 'absolute', left: 80, top: 880, transform: `scale(${pop(f, B_BIRD + 6)})`, transformOrigin: '0% 50%', background: C.card, border: `5px solid ${CHILI}`, borderRadius: 26, padding: '4px 26px', fontSize: 56, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,40,80,0.10)' }}>
          birdseed <span style={{ color: CHILI }}>+ chili</span>
        </div>
      )}
      {f >= B_MOUSE && (
        <div style={{ position: 'absolute', left: mx + shake, top: 1050 }}>
          <Animal kind="mouse" h={190} />
        </div>
      )}
      {f >= B_AWAY + 4 && (
        <div style={{ position: 'absolute', left: mx + 30, top: 980 }}>
          <Badge ok={false} x={0} y={0} p={pop(f, B_AWAY + 4)} />
        </div>
      )}
      <Honesty />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={4} src={SFX.click} volume={0.25} />
      <Sfx at={B_FLAKES} src={SFX.click} volume={0.25} />
      <Sfx at={B_FLAKES + 8} src={SFX.click} volume={0.2} />
      <Sfx at={B_BIRD - 14} src={SFX.whoosh} volume={0.22} />
      <Sfx at={B_BIRD + 6} src={SFX.click} volume={0.25} />
      <Sfx at={B_AWAY} src={SFX.whoosh} volume={0.22} />
      <Sfx at={B_AWAY + 4} src={SFX.click} volume={0.28} />
    </div>
  );
};

// End: back to the hook's layout so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <Grid pulse={settle(f)} />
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

/** Cover (1080x1920): the question and the four animal chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={390} w={1040} size={112} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[580, 990][Math.floor(i / 2)]} w={460} h={380} drawH={240} font={84} />
    ))}
  </AbsoluteFill>
);
