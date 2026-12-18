// Fun Science short "Who survived space?" (1080x1920, ~42 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order Ants, Water bears, Spiders, Fleas); `aha` flies to a capsule
// orbiting Earth (2007), zooms on a small box on its OUTSIDE that opens on "?" mystery dots, ticks in no air / no water / UV,
// shows the dots as dried barrels ("tun") in a lens, counts Day 1..10, then lands in a dish on Earth where a drop hits a tun;
// `reveal` unfolds the tun into an 8-legged water bear on "Tardigrades" (chip + check), then vacuum only (no real effect)
// vs vacuum + full UV (much deadlier, only 3 survived); `bonus` = ruler "about 0.5 mm" and legs counted 1..8;
// `end` = hook layout (loop). Drawings are ours (flat SVG, simplified).
// Sources: see brief.md (Wikipedia "Tardigrade"; Jönsson et al. 2008, Current Biology 18(17) R729).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, mulberry32, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-17-tardigrades-space';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const HEADLINE = 'Who survived space?';
const BEAR = '#d9a46a';
const BEAR_DARK = '#b98149';
const BEAR_FAR = '#c48d55';
const TUN = '#a99a86';
const TUN_DARK = '#7a6c5a';
const ANT = '#b5452b';
const SPIDER = '#4b4f66';
const FLEA = '#8a5a2b';
const SPACE = '#18203a';
const UV = '#9b5cff';
const NAVY = '#26305a';

// ---------- drawings (flat SVG, ours) ----------
const Ant: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 200 140" style={{ display: 'block', overflow: 'visible' }}>
    <g stroke="#d98a73" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="99,76 79,95 64,118" /><polyline points="109,80 109,100 102,122" /><polyline points="119,76 139,95 154,118" />
    </g>
    <g stroke={ANT} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="105,76 85,97 72,122" /><polyline points="115,80 117,102 112,126" /><polyline points="125,76 147,96 164,120" />
      <polyline points="166,50 176,28 192,20" /><polyline points="160,48 162,24 174,12" />
    </g>
    <ellipse cx="58" cy="74" rx="38" ry="28" fill={ANT} />
    <ellipse cx="115" cy="72" rx="24" ry="15" fill={ANT} />
    <circle cx="160" cy="62" r="20" fill={ANT} />
    <circle cx="167" cy="57" r="5" fill="#fff" /><circle cx="168" cy="57" r="2.5" fill={C.ink} />
    <path d="M40 60 Q52 54 64 58" stroke="#d76a4c" strokeWidth="5" fill="none" strokeLinecap="round" />
  </svg>
);

const Spider: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 200 140" style={{ display: 'block', overflow: 'visible' }}>
    <g stroke={SPIDER} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[-1, 1].flatMap((s) =>
        [0, 1, 2, 3].map((k) => (
          <polyline key={`${s}${k}`} points={`${100 + s * 12},${80 + k * 6} ${100 + s * (50 + k * 6)},${34 + k * 22} ${100 + s * (84 - k * 2)},${62 + k * 22}`} />
        )),
      )}
    </g>
    <ellipse cx="100" cy="70" rx="34" ry="30" fill={SPIDER} />
    <circle cx="100" cy="104" r="20" fill={SPIDER} />
    <circle cx="92" cy="102" r="6" fill="#fff" /><circle cx="108" cy="102" r="6" fill="#fff" />
    <circle cx="92" cy="103" r="3" fill={C.ink} /><circle cx="108" cy="103" r="3" fill={C.ink} />
    <path d="M86 58 Q100 48 114 58" stroke="#6d7290" strokeWidth="5" fill="none" strokeLinecap="round" />
  </svg>
);

const Flea: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 200 140" style={{ display: 'block', overflow: 'visible' }}>
    <g stroke={FLEA} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="72,92 40,104 30,128" strokeWidth="11" />
      <polyline points="102,98 104,126" /><polyline points="128,90 142,122" />
      <polyline points="160,58 178,40" strokeWidth="5" />
    </g>
    <ellipse cx="94" cy="70" rx="50" ry="34" fill={FLEA} transform="rotate(-12 94 70)" />
    <circle cx="150" cy="62" r="18" fill={FLEA} />
    <circle cx="156" cy="57" r="5" fill="#fff" /><circle cx="157" cy="57" r="2.5" fill={C.ink} />
    <g stroke="#a87442" strokeWidth="4" fill="none" strokeLinecap="round">
      <path d="M78 42 Q72 70 82 100" /><path d="M104 38 Q98 66 106 96" />
    </g>
  </svg>
);

/** Side 3/4 view water bear (8 legs: 4 near, 4 far). `t` drives a little walk. */
const WaterBear: React.FC<{ w: number; t?: number; grey?: boolean }> = ({ w, t = 0, grey }) => {
  const body = grey ? '#a7abb5' : BEAR;
  const dark = grey ? '#8d929d' : BEAR_DARK;
  const far = grey ? '#9a9fa9' : BEAR_FAR;
  const step = (k: number) => 5 * Math.sin(t * 0.35 + k * 1.6);
  return (
    <svg width={w} height={w * 0.7} viewBox="0 0 200 140" style={{ display: 'block', overflow: 'visible' }}>
      {[40, 76, 112, 146].map((x, k) => (
        <g key={`f${k}`} transform={`translate(${-step(k + 2)} 0)`}>
          <rect x={x} y={84} width={20} height={28} rx={10} fill={far} />
          <path d={`M${x + 3} 110 l-3 8 M${x + 10} 111 v8 M${x + 17} 110 l3 8`} stroke={dark} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <rect x={20} y={34} width={156} height={66} rx={33} fill={body} />
      <circle cx={170} cy={66} r={26} fill={body} />
      <g stroke={dark} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7">
        <path d="M58 38 Q52 67 58 96" /><path d="M94 36 Q88 67 94 98" /><path d="M130 36 Q124 67 130 98" />
      </g>
      <circle cx={194} cy={70} r={8} fill={dark} />
      <circle cx={196} cy={70} r={3} fill="#6a4523" />
      <circle cx={178} cy={56} r={5} fill={C.ink} /><circle cx={179.5} cy={54.5} r={1.6} fill="#fff" />
      {[48, 84, 120, 154].map((x, k) => (
        <g key={`n${k}`} transform={`translate(${step(k)} 0)`}>
          <rect x={x} y={86} width={22} height={32} rx={11} fill={body} />
          <path d={`M${x + 3} 116 l-3 9 M${x + 11} 117 v9 M${x + 19} 116 l3 9`} stroke={dark} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx={70} cy={50} rx={26} ry={7} fill="#fff" opacity="0.25" />
    </svg>
  );
};

/** Top view water bear for counting legs: legs 1..4 on top (left->right), 5..8 below. viewBox 320x200. */
const BEAR_TOP_LEGS = [76, 124, 172, 220];
const WaterBearTop: React.FC<{ w: number; t: number; lit: (k: number) => number }> = ({ w, t, lit }) => (
  <svg width={w} height={(w * 200) / 320} viewBox="0 0 320 200" style={{ display: 'block', overflow: 'visible' }}>
    {[0, 1].flatMap((side) =>
      BEAR_TOP_LEGS.map((x, k) => {
        const i = side * 4 + k;
        const dx = 4 * Math.sin(t * 0.3 + k * 1.5 + side * 2);
        const l = lit(i);
        const fill = l > 0.5 ? C.violet : BEAR;
        const y = side === 0 ? 10 : 146;
        const cy = side === 0 ? 12 : 188;
        return (
          <g key={i} transform={`translate(${dx} 0)`}>
            <rect x={x - 14} y={y} width={28} height={44} rx={14} fill={fill} />
            <path d={`M${x - 9} ${cy} l-4 ${side ? 9 : -9} M${x} ${cy} v${side ? 10 : -10} M${x + 9} ${cy} l4 ${side ? 9 : -9}`} stroke={BEAR_DARK} strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      }),
    )}
    <rect x={30} y={44} width={250} height={112} rx={56} fill={BEAR} />
    <ellipse cx={282} cy={100} rx={28} ry={40} fill={BEAR} />
    <g stroke={BEAR_DARK} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.6">
      <path d="M100 48 Q92 100 100 152" /><path d="M148 46 Q140 100 148 154" /><path d="M196 46 Q188 100 196 154" />
    </g>
    <circle cx={290} cy={84} r={6} fill={C.ink} /><circle cx={290} cy={116} r={6} fill={C.ink} />
    <circle cx={306} cy={100} r={8} fill={BEAR_DARK} />
  </svg>
);

/** Dried tun: a curled-up barrel (no legs visible). viewBox 120x90. */
const Tun: React.FC<{ w: number; grey?: boolean }> = ({ w, grey }) => (
  <svg width={w} height={w * 0.75} viewBox="0 0 120 90" style={{ display: 'block', overflow: 'visible' }}>
    <rect x={12} y={12} width={96} height={66} rx={30} fill={grey ? '#a7abb5' : TUN} />
    <g stroke={grey ? '#8d929d' : TUN_DARK} strokeWidth="4" fill="none" strokeLinecap="round">
      <path d="M36 16 Q30 45 36 74" /><path d="M60 14 Q54 45 60 76" /><path d="M84 16 Q78 45 84 74" />
    </g>
    <ellipse cx={44} cy={26} rx={18} ry={5} fill="#fff" opacity="0.25" />
  </svg>
);

const Mystery: React.FC<{ d: number }> = ({ d }) => (
  <div style={{ width: d, height: d, borderRadius: d / 2, background: '#c9cfdd', color: '#fff', fontSize: d * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>?</div>
);

const SunIcon: React.FC<{ h: number; rays?: string }> = ({ h, rays = UV }) => (
  <svg width={h} height={h} viewBox="0 0 140 140" style={{ display: 'block', overflow: 'visible' }}>
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return <line key={i} x1={70 + Math.cos(a) * 50} y1={70 + Math.sin(a) * 50} x2={70 + Math.cos(a) * 68} y2={70 + Math.sin(a) * 68} stroke={rays} strokeWidth="9" strokeLinecap="round" />;
    })}
    <circle cx="70" cy="70" r="40" fill="#ffc933" stroke="#f59f0a" strokeWidth="5" />
  </svg>
);

const NoAirIcon: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h} height={h} viewBox="0 0 140 140" style={{ display: 'block' }}>
    <g fill="none" stroke="#2a9fd8" strokeWidth="10" strokeLinecap="round">
      <path d="M24 54 H84 C104 54 106 28 88 26 C78 25 72 34 76 42" />
      <path d="M24 82 H104 C124 82 124 110 106 112 C96 113 90 104 94 96" />
    </g>
    <circle cx="70" cy="70" r="58" fill="none" stroke={C.red} strokeWidth="10" />
    <line x1="30" y1="110" x2="110" y2="30" stroke={C.red} strokeWidth="10" strokeLinecap="round" />
  </svg>
);

const NoWaterIcon: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h} height={h} viewBox="0 0 140 140" style={{ display: 'block' }}>
    <path d="M70 18 C70 18 36 62 36 86 C36 106 52 120 70 120 C88 120 104 106 104 86 C104 62 70 18 70 18 Z" fill={C.blue} />
    <circle cx="70" cy="70" r="58" fill="none" stroke={C.red} strokeWidth="10" />
    <line x1="30" y1="110" x2="110" y2="30" stroke={C.red} strokeWidth="10" strokeLinecap="round" />
  </svg>
);

const Drop: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 0.75} height={h} viewBox="0 0 75 100" style={{ display: 'block' }}>
    <path d="M37 4 C37 4 8 46 8 66 C8 84 21 96 37 96 C53 96 66 84 66 66 C66 46 37 4 37 4 Z" fill={C.blue} />
    <path d="M22 66 C22 76 28 82 36 84" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.8" />
  </svg>
);

// ---------- the four hook chips (bank order, equal size, same border) ----------
const CHIPS = [
  { label: 'Ants', sub: '' },
  { label: 'Water bears', sub: 'tardigrades' },
  { label: 'Spiders', sub: '' },
  { label: 'Fleas', sub: '' },
];

const ChipDrawing: React.FC<{ i: number; w: number }> = ({ i, w }) =>
  i === 0 ? <Ant w={w} /> : i === 1 ? <WaterBear w={w} /> : i === 2 ? <Spider w={w} /> : <Flea w={w} />;

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawW: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawW, font, check }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${C.violet}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, scale: String(scale) }}>
    <ChipDrawing i={i} w={drawW} />
    <div style={{ fontSize: font, fontWeight: 900, color: C.ink, lineHeight: 1.05, whiteSpace: 'nowrap' }}>{CHIPS[i].label}</div>
    {CHIPS[i].sub && <div style={{ fontSize: font * 0.56, fontWeight: 800, color: C.muted, lineHeight: 1, marginTop: -4 }}>{CHIPS[i].sub}</div>}
    {check && (
      <div style={{ position: 'absolute', right: -16, top: -16, width: 70, height: 70, borderRadius: 35, background: C.green, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
    )}
  </div>
);

const GX = [80, 500];
const GY = [520, 840];
const CW = 400;
const CH = 300;

const Grid: React.FC<{ pulse: (i: number) => number }> = ({ pulse }) => (
  <>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={pulse(i)} drawW={210} font={60} />
    ))}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={375} w={1040} size={96} weight={900} align="center">{HEADLINE}</Text>;

const SETTLE = 4;
const ORIGIN = '490px 845px';

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin={ORIGIN}>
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
      <PushIn frames={1} origin={ORIGIN}>
        <Grid pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1190} />
    </>
  );
};

// ---------- aha: the space scene (screen coords; the capsule lives in a zoomable "world") ----------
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

const STARS = (() => {
  const r = mulberry32(17);
  return Array.from({ length: 46 }, () => ({ x: 50 + r() * 980, y: 295 + r() * 700, s: 2 + r() * 4, ph: r() * 6 }));
})();

const BOX = { x: 430, y: 500, w: 120, h: 64 }; // world centre of the box on the capsule's outside
const BOX_TGT = { x: 540, y: 660 };
const ZMAX = 2.4;

// dots / tuns inside the box (world offsets from the box centre)
const BOX_ITEMS = [-36, 0, 36];

const Capsule: React.FC<{ f: number; lid: number; items: (k: number) => { dot: number; tun: number } }> = ({ f, lid, items }) => {
  const bx = BOX.x - BOX.w / 2;
  const by = BOX.y - BOX.h / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {/* service module */}
        <rect x={220} y={610} width={130} height={110} rx={14} fill="#9aa3b5" />
        <rect x={150} y={630} width={80} height={70} rx={10} fill="#7d879b" />
        <line x1={130} y1={650} x2={90} y2={610} stroke="#c9cfdd" strokeWidth="6" strokeLinecap="round" />
        <circle cx={88} cy={608} r={8} fill="#c9cfdd" />
        {/* descent capsule (sphere) */}
        <circle cx={430} cy={665} r={135} fill="#e9ecf3" />
        <path d="M300 640 A135 135 0 0 1 560 640" stroke="#c9cfdd" strokeWidth="6" fill="none" />
        <circle cx={470} cy={690} r={26} fill="#2d3a63" stroke="#c9cfdd" strokeWidth="6" />
        <circle cx={380} cy={720} r={14} fill="#c9cfdd" />
        {/* box base on the outside */}
        <rect x={bx} y={by} width={BOX.w} height={BOX.h} rx={6} fill="#5a6378" />
        <rect x={bx + 8} y={by + 8} width={BOX.w - 16} height={BOX.h - 16} rx={4} fill="#2b3247" />
        <rect x={BOX.x - 18} y={by + BOX.h} width={36} height={10} fill="#5a6378" />
      </svg>
      {/* box contents */}
      {BOX_ITEMS.map((dx, k) => {
        const it = items(k);
        return (
          <div key={k} style={{ position: 'absolute', left: BOX.x + dx - 15, top: BOX.y - 12, width: 30, height: 24 }}>
            {it.dot > 0.01 && (
              <div style={{ position: 'absolute', left: 3, top: 0, transform: `scale(${it.dot * (1 - it.tun)})` }}><Mystery d={24} /></div>
            )}
            {it.tun > 0.01 && (
              <div style={{ position: 'absolute', left: -2, top: 0, transform: `scale(${it.tun})` }}><Tun w={34} /></div>
            )}
          </div>
        );
      })}
      {/* lid, hinged on the left edge */}
      <div style={{ position: 'absolute', left: bx - 4, top: by - 10, width: BOX.w + 8, height: 16, borderRadius: 5, background: '#7d879b', transformOrigin: '4px 8px', transform: `rotate(${-180 * lid}deg)` }} />
    </div>
  );
};

const Earth: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <circle cx={540} cy={2350} r={1340} fill="none" stroke="#7fc4ff" strokeWidth="40" opacity="0.25" />
    <circle cx={540} cy={2350} r={1320} fill="#2f6fd6" />
    <ellipse cx={300} cy={1110} rx={170} ry={48} fill="#3fae6a" />
    <ellipse cx={760} cy={1150} rx={210} ry={60} fill="#3fae6a" />
    <ellipse cx={560} cy={1060} rx={90} ry={22} fill="#fff" opacity="0.55" />
  </svg>
);

const IconCard: React.FC<{ x: number; p: number; label: string; children: React.ReactNode }> = ({ x, p, label, children }) => (
  <div style={{ position: 'absolute', left: x, top: 975, width: 280, height: 260, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 10px 30px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: Math.min(1, p * 1.5), transform: `scale(${p})` }}>
    {children}
    <div style={{ fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1, whiteSpace: 'nowrap' }}>{label}</div>
  </div>
);

// lab on Earth: dish + tun / bear (screen coords)
const DISH = { x: 490, y: 830 };

const Lab: React.FC<{ f: number; water: number; drop: number; swell: number; unfold: number; walk: number }> = ({ f, water, drop, swell, unfold, walk }) => (
  <div style={{ position: 'absolute', inset: 0 }}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <ellipse cx={DISH.x} cy={DISH.y + 14} rx={330} ry={104} fill="#d7deeb" />
      <ellipse cx={DISH.x} cy={DISH.y} rx={330} ry={100} fill="#eef3fb" stroke="#b8c4d8" strokeWidth="8" />
      <ellipse cx={DISH.x} cy={DISH.y} rx={296} ry={82} fill="#f8fbff" />
      {water > 0.01 && <ellipse cx={DISH.x} cy={DISH.y + 4} rx={270 * water} ry={70 * water} fill="#bfe0fb" opacity="0.9" />}
    </svg>
    {unfold < 0.99 && (
      <div style={{ position: 'absolute', left: DISH.x - 130, top: DISH.y - 170, width: 260, height: 195, opacity: 1 - unfold, transform: `scale(${swell * (1 + 0.15 * unfold)})`, transformOrigin: '50% 90%' }}>
        <Tun w={260} />
      </div>
    )}
    {unfold > 0.01 && (
      <div style={{ position: 'absolute', left: DISH.x - 220 + walk, top: DISH.y - 278, width: 440, height: 308, opacity: Math.min(1, unfold * 1.4), transform: `scale(${0.55 + 0.45 * unfold})`, transformOrigin: '50% 90%' }}>
        <WaterBear w={440} t={f} />
      </div>
    )}
    {drop > 0 && drop < 1 && (
      <div style={{ position: 'absolute', left: DISH.x - 30, top: 440 + drop * (DISH.y - 170 - 440) }}><Drop h={80} /></div>
    )}
  </div>
);

const Splash: React.FC<{ t: number }> = ({ t }) => {
  if (t <= 0 || t > 14) return null;
  const p = t / 14;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      {[-1, -0.4, 0.4, 1].map((s, k) => (
        <circle key={k} cx={DISH.x + s * (40 + 80 * p)} cy={DISH.y - 150 - 50 * Math.sin(p * Math.PI) * (1 - Math.abs(s) * 0.3)} r={10 * (1 - p) + 3} fill={C.blue} opacity={1 - p} />
      ))}
    </svg>
  );
};

const DayPill: React.FC<{ n: number; o: number; s: number }> = ({ n, o, s }) => (
  <div style={{ position: 'absolute', left: 60, width: 860, top: 960, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ transform: `scale(${s})`, background: NAVY, color: '#fff', borderRadius: 36, padding: '8px 48px', fontSize: 100, fontWeight: 900, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', boxShadow: '0 12px 30px rgba(0,0,0,0.25)' }}>Day {n}</div>
  </div>
);

// Aha timings (scene frames; lines at 0 / 131 / 266 / 381, scene 475)
const Z0 = 66; // zoom on the box
const Z1 = 94;
const LID = 96;
const DOTS = (k: number) => 104 + 5 * k;
const ICON = [153, 175, 210]; // no air / no water / UV
const LENS = 276;
const TUNS = (k: number) => 312 + 7 * k;
const TUN_LABEL = 364;
const DAY0 = 384; // Day 1..10, 3 frames each
const EARTH = 415; // back on Earth
const DROP0 = 430;
const DROP1 = 452;

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = kf(f, [[0, 1], [Z0, 1], [Z1, ZMAX]]);
  const u = (z - 1) / (ZMAX - 1);
  const tx = BOX.x + (BOX_TGT.x - BOX.x) * u - BOX.x * z;
  const ty = BOX.y + (BOX_TGT.y - BOX.y) * u - BOX.y * z;
  const bob = 6 * Math.sin(f / 24);
  const lid = ease(f, LID, 12);
  const items = (k: number) => ({ dot: f >= DOTS(k) ? pop(f, DOTS(k)) : 0, tun: f >= TUNS(k) ? ease(f, TUNS(k), 8) : 0 });
  const spaceO = 1 - ease(f, EARTH, 12);
  const iconsOut = ease(f, 266, 12);
  const lensP = f >= LENS ? pop(f, LENS) : 0;
  const lensO = 1 - ease(f, 381, 10);
  const day = Math.max(1, Math.min(10, 1 + Math.floor((f - DAY0) / 3)));
  const dayP = f >= DAY0 - 4 ? pop(f, DAY0 - 4) : 0;
  const dayO = fadeTo(f, DROP0 + 10, 0, 10);
  const uvO = ease(f, ICON[2], 10);
  const labO = ease(f, EARTH, 12);
  const drop = f >= DROP0 ? Math.min(1, ((f - DROP0) / (DROP1 - DROP0)) ** 2) : 0;
  const water = ease(f, DROP1, 16);
  const swell = 1 + 0.12 * ease(f, DROP1 + 2, 20) + 0.03 * Math.sin((f - DROP1) / 2.2) * ease(f, DROP1, 6);
  return (
    <>
      {spaceO > 0.01 && (
        <div style={{ position: 'absolute', left: 40, top: 285, width: 1000, height: 1035, borderRadius: 40, overflow: 'hidden', background: SPACE, opacity: spaceO }}>
          <div style={{ position: 'absolute', left: -40, top: -285, width: 1080, height: 1920 }}>
            {STARS.map((s, k) => (
              <div key={k} style={{ position: 'absolute', left: s.x, top: s.y, width: s.s, height: s.s, borderRadius: s.s, background: '#fff', opacity: 0.45 + 0.4 * Math.sin(f / 9 + s.ph) }} />
            ))}
            <Earth />
            {/* purple UV rays from the Sun to the box */}
            {uvO > 0.01 && (
              <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: uvO * (1 - iconsOut * 0.6) }}>
                {[-1, 0, 1].map((k) => (
                  <line key={k} x1={880} y1={370} x2={BOX_TGT.x + 60 + k * 60} y2={BOX_TGT.y - 40 + k * 30} stroke={UV} strokeWidth="10" strokeLinecap="round" strokeDasharray="26 18" strokeDashoffset={-f * 3} />
                ))}
              </svg>
            )}
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${tx}px, ${ty + bob * (1 - u)}px) scale(${z})`, transformOrigin: '0 0' }}>
              <Capsule f={f} lid={lid} items={items} />
            </div>
            <div style={{ position: 'absolute', left: 820, top: 305 }}><SunIcon h={130} rays={uvO > 0.5 ? UV : '#ffb020'} /></div>
            {/* 2007 */}
            {f >= 10 && (
              <div style={{ position: 'absolute', left: 80, top: 310, transform: `scale(${pop(f, 10)})`, transformOrigin: '0% 50%', background: C.amber, color: '#fff', borderRadius: 26, padding: '2px 30px', fontSize: 72, fontWeight: 900 }}>2007</div>
            )}
            {f >= LID && (
              <div style={{ position: 'absolute', left: 300, top: 470, opacity: ease(f, LID, 10) * (1 - ease(f, 266, 10)), background: 'rgba(255,255,255,0.92)', color: NAVY, borderRadius: 18, padding: '0 20px', fontSize: 42, fontWeight: 900, lineHeight: '58px' }}>outside the spacecraft</div>
            )}
            <div style={{ position: 'absolute', left: 80, top: 410, fontSize: 30, fontWeight: 800, color: '#aab3c9' }}>simplified drawing · not to scale</div>
            {/* the three conditions */}
            {iconsOut < 0.99 && (
              <div style={{ position: 'absolute', inset: 0, opacity: 1 - iconsOut, transform: `translateY(${iconsOut * 80}px)` }}>
                <IconCard x={60} p={f >= ICON[0] ? pop(f, ICON[0]) : 0} label="no air"><NoAirIcon h={130} /></IconCard>
                <IconCard x={350} p={f >= ICON[1] ? pop(f, ICON[1]) : 0} label="no water"><NoWaterIcon h={130} /></IconCard>
                <IconCard x={640} p={f >= ICON[2] ? pop(f, ICON[2]) : 0} label="harsh UV"><SunIcon h={130} /></IconCard>
              </div>
            )}
            {/* lens: what is in the box */}
            {lensP > 0.01 && lensO > 0.01 && (
              <div style={{ position: 'absolute', inset: 0, opacity: lensO }}>
                <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: Math.min(1, lensP) }}>
                  <line x1={BOX_TGT.x - 130} y1={BOX_TGT.y + 70} x2={330} y2={940} stroke="#fff" strokeWidth="5" strokeDasharray="14 10" />
                  <line x1={BOX_TGT.x + 130} y1={BOX_TGT.y + 70} x2={650} y2={940} stroke="#fff" strokeWidth="5" strokeDasharray="14 10" />
                </svg>
                <div style={{ position: 'absolute', left: 490 - 190, top: 1020 - 190, width: 380, height: 380, borderRadius: 190, background: '#fff', border: `10px solid ${C.violet}`, boxSizing: 'border-box', transform: `scale(${lensP})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  {[0, 1, 2].map((k) => {
                    const tn = f >= TUNS(k) ? pop(f, TUNS(k)) : 0;
                    return (
                      <div key={k} style={{ position: 'relative', width: 104, height: 100, marginTop: k === 1 ? -40 : 30 }}>
                        <div style={{ position: 'absolute', left: 4, top: 4, transform: `scale(${Math.max(0, 1 - tn)})` }}><Mystery d={92} /></div>
                        {tn > 0.01 && <div style={{ position: 'absolute', left: 0, top: 12, transform: `scale(${tn})` }}><Tun w={104} /></div>}
                      </div>
                    );
                  })}
                </div>
                {f >= TUN_LABEL && (
                  <div style={{ position: 'absolute', left: 60, width: 860, top: 1228, display: 'flex', justifyContent: 'center' }}>
                    <div style={{ transform: `scale(${pop(f, TUN_LABEL)})`, background: TUN_DARK, color: '#fff', borderRadius: 26, padding: '0 30px', fontSize: 56, fontWeight: 900, lineHeight: '82px', whiteSpace: 'nowrap' }}>tun (dried out)</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {labO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: labO, transform: `translateY(${(1 - labO) * 120}px)` }}>
          <Lab f={f} water={water} drop={drop} swell={swell} unfold={0} walk={0} />
          <Splash t={f - DROP1} />
          {f >= EARTH + 3 && (
            <div style={{ position: 'absolute', left: 60, width: 860, top: 310, display: 'flex', justifyContent: 'center' }}>
              <div style={{ transform: `scale(${pop(f, EARTH + 3)})`, background: '#2f6fd6', color: '#fff', borderRadius: 26, padding: '0 34px', fontSize: 60, fontWeight: 900, lineHeight: '88px' }}>back on Earth</div>
            </div>
          )}
          {f >= DROP1 - 6 && (
            <div style={{ position: 'absolute', left: 600, top: 460, transform: `scale(${pop(f, DROP1 - 6)})`, transformOrigin: '0% 50%', background: C.blue, color: '#fff', borderRadius: 24, padding: '0 26px', fontSize: 56, fontWeight: 900, lineHeight: '78px' }}>+ water</div>
          )}
        </div>
      )}
      {dayP > 0.01 && dayO > 0.01 && <DayPill n={day} o={dayO} s={dayP} />}
      {/* sfx */}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={10} src={SFX.click} volume={0.28} />
      <Sfx at={Z0} src={SFX.whoosh} volume={0.28} />
      <Sfx at={LID} src={SFX.click} volume={0.28} />
      {BOX_ITEMS.map((_, k) => <Sfx key={k} at={DOTS(k)} src={SFX.click} volume={0.22} />)}
      {ICON.map((t, k) => <Sfx key={k} at={t} src={SFX.click} volume={0.3} />)}
      <Sfx at={LENS} src={SFX.whoosh} volume={0.25} />
      {[0, 1, 2].map((k) => <Sfx key={k} at={TUNS(k)} src={SFX.click} volume={0.24} />)}
      <Sfx at={TUN_LABEL} src={SFX.click} volume={0.28} />
      {Array.from({ length: 10 }, (_, k) => <Sfx key={k} at={DAY0 + 3 * k} src={SFX.click} volume={0.18} />)}
      <Sfx at={EARTH} src={SFX.whoosh} volume={0.28} />
      <Sfx at={DROP1} src={SFX.click} volume={0.3} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const PANEL_X = [60, 500];
const PANEL_W = 420;
const CELL = (k: number) => ({ x: 22 + (k % 3) * 128, y: 190 + Math.floor(k / 3) * 112 });
const UV_SURVIVORS = [1, 6, 10];

const Panel: React.FC<{ side: 0 | 1; p: number; f: number; verdict: number; few: (k: number) => number; chip: number }> = ({ side, p, f, verdict, few, chip }) => (
  <div style={{ position: 'absolute', left: PANEL_X[side], top: 295, width: PANEL_W, height: 1020, boxSizing: 'border-box', background: C.card, borderRadius: 34, border: `6px solid ${side ? UV : NAVY}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', opacity: Math.min(1, p * 1.5), transform: `scale(${0.85 + 0.15 * p})` }}>
    <div style={{ position: 'absolute', left: 0, top: 20, width: PANEL_W - 12, textAlign: 'center', fontSize: 56, fontWeight: 900, color: side ? UV : NAVY, lineHeight: 1.1 }}>
      {side ? <>vacuum +<br />full UV</> : <>vacuum<br />only</>}
    </div>
    {side === 1 && (
      <div style={{ position: 'absolute', right: -8, top: -36 }}><SunIcon h={90} /></div>
    )}
    {Array.from({ length: 12 }, (_, k) => {
      const c = CELL(k);
      if (side === 0) {
        return <div key={k} style={{ position: 'absolute', left: c.x, top: c.y }}><WaterBear w={110} t={f + k * 7} /></div>;
      }
      const s = UV_SURVIVORS.indexOf(k) >= 0 ? few(UV_SURVIVORS.indexOf(k)) : 0;
      return (
        <div key={k} style={{ position: 'absolute', left: c.x, top: c.y, width: 110, height: 80 }}>
          <div style={{ position: 'absolute', left: 12, top: 6, opacity: 1 - Math.min(1, s), filter: verdict > 0.5 ? 'none' : undefined }}>
            <Tun w={86} grey={verdict > 0.5} />
          </div>
          {s > 0.01 && (
            <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${s})` }}>
              <WaterBear w={110} t={f} />
              <div style={{ position: 'absolute', right: -8, top: -14, width: 40, height: 40, borderRadius: 20, background: C.green, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
            </div>
          )}
        </div>
      );
    })}
    <div style={{ position: 'absolute', left: 0, width: PANEL_W - 12, top: 640, textAlign: 'center', fontSize: 28, fontWeight: 800, color: C.muted }}>simplified drawing</div>
    {verdict > 0.01 && (
      <div style={{ position: 'absolute', left: 20, top: 700, display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${verdict})`, transformOrigin: '0% 50%' }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, flexShrink: 0, background: side ? C.red : C.green, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{side ? '✗' : '✓'}</div>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1.05 }}>{side ? <>much<br />deadlier</> : <>no real<br />effect</>}</div>
      </div>
    )}
    {chip > 0.01 && (
      <div style={{ position: 'absolute', left: 0, width: PANEL_W - 12, top: 860, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${chip})`, background: C.green, color: '#fff', borderRadius: 28, padding: '6px 30px', fontSize: 60, fontWeight: 900, lineHeight: 1.05, textAlign: 'center' }}>only 3<br />survived</div>
      </div>
    )}
  </div>
);

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 3; // "Tardigrades" is word 0
  const unfold = ease(f, hit, 20);
  const walk = 34 * Math.sin(Math.max(0, f - 24) / 22) * ease(f, 24, 12);
  const chime = at(scene, 0, 0.95);
  const L1 = at(scene, 1, 0);
  const out = ease(f, L1, 12);
  const pA = f >= L1 + 3 ? pop(f, L1 + 3) : 0;
  const pB = f >= L1 + 11 ? pop(f, L1 + 11) : 0;
  const okA = at(scene, 1, 0.3); // "no real effect"
  const badB = at(scene, 1, 0.68); // "deadlier"
  const few = (k: number) => at(scene, 1, 0.86) + 5 * k; // "a few"
  const chip3 = at(scene, 1, 0.95); // "survived"
  return (
    <>
      {out < 0.99 && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - out, transform: `translateY(${-out * 160}px)` }}>
          <Lab f={f} water={1} drop={0} swell={1.12} unfold={unfold} walk={walk} />
          {f >= hit && (
            <div style={{ position: 'absolute', left: 290, top: 985, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
              <Chip i={1} x={0} y={0} w={400} h={310} drawW={210} font={60} check />
            </div>
          )}
          <div style={{ position: 'absolute', left: 60, top: 300, fontSize: 30, fontWeight: 800, color: C.muted, opacity: ease(f, hit, 10) }}>simplified drawing</div>
          <Confetti x={490} y={1100} start={chime} seed={17} />
        </div>
      )}
      {f >= L1 && (
        <>
          <Panel side={0} p={pA} f={f} verdict={f >= okA ? pop(f, okA) : 0} few={() => 0} chip={0} />
          <Panel side={1} p={pB} f={f} verdict={f >= badB ? pop(f, badB) : 0} few={(k) => (f >= few(k) ? pop(f, few(k)) : 0)} chip={f >= chip3 ? pop(f, chip3) : 0} />
        </>
      )}
      <Sfx at={hit} src={SFX.whoosh} volume={0.25} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Sfx at={L1} src={SFX.whoosh} volume={0.25} />
      <Sfx at={L1 + 3} src={SFX.click} volume={0.25} />
      <Sfx at={L1 + 11} src={SFX.click} volume={0.25} />
      <Sfx at={okA} src={SFX.click} volume={0.3} />
      <Sfx at={badB} src={SFX.click} volume={0.3} />
      {[0, 1, 2].map((k) => <Sfx key={k} at={few(k)} src={SFX.click} volume={0.24} />)}
      <Sfx at={chip3} src={SFX.click} volume={0.3} />
    </>
  );
};

// ---------- bonus: ruler + legs counted ----------
const BW = 680; // top-view bear width (viewBox 320 -> 680 px)
const BK = BW / 320;
const BX0 = 490 - BW / 2;
const BY0 = 700 - (200 * BK) / 2;
const LEG_AT = (k: number) => 120 + 5 * k;

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const inP = ease(f, 0, 12);
  const ruler = ease(f, 76, 18);
  const rulerLabel = 96;
  const lit = (k: number) => (f >= LEG_AT(k) ? 1 : 0);
  const eight = 160;
  const rx0 = BX0 + 30 * BK;
  const rx1 = BX0 + 310 * BK;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * 240}px)` }}>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      </div>
      <div style={{ position: 'absolute', left: BX0, top: BY0 }}>
        <WaterBearTop w={BW} t={f} lit={lit} />
      </div>
      {Array.from({ length: 8 }, (_, k) => {
        if (f < LEG_AT(k)) return null;
        const x = BX0 + BEAR_TOP_LEGS[k % 4] * BK;
        const y = k < 4 ? BY0 - 40 : BY0 + 200 * BK + 40;
        return (
          <div key={k} style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: C.violet, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, LEG_AT(k))})` }}>{k + 1}</div>
        );
      })}
      {ruler > 0.01 && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <line x1={rx0} y1={1010} x2={rx0 + (rx1 - rx0) * ruler} y2={1010} stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
          <line x1={rx0} y1={986} x2={rx0} y2={1034} stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
          {ruler > 0.98 && <line x1={rx1} y1={986} x2={rx1} y2={1034} stroke={C.ink} strokeWidth="8" strokeLinecap="round" />}
          {Array.from({ length: 9 }, (_, k) => {
            const x = rx0 + ((rx1 - rx0) * (k + 1)) / 10;
            return x <= rx0 + (rx1 - rx0) * ruler ? <line key={k} x1={x} y1={998} x2={x} y2={1010} stroke={C.ink} strokeWidth="5" /> : null;
          })}
        </svg>
      )}
      {f >= rulerLabel && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1050, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, rulerLabel)})`, background: NAVY, color: '#fff', borderRadius: 26, padding: '0 32px', fontSize: 64, fontWeight: 900, lineHeight: '92px', whiteSpace: 'nowrap' }}>about 0.5 mm</div>
        </div>
      )}
      {f >= rulerLabel && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1150, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.muted, opacity: ease(f, rulerLabel, 10) }}>drawing magnified · simplified</div>
      )}
      {f >= eight && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1200, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, eight)})`, background: C.green, color: '#fff', borderRadius: 26, padding: '0 28px', fontSize: 64, fontWeight: 900, lineHeight: '88px', whiteSpace: 'nowrap' }}>8 legs</div>
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={76} src={SFX.whoosh} volume={0.2} />
      <Sfx at={rulerLabel} src={SFX.click} volume={0.28} />
      {Array.from({ length: 8 }, (_, k) => <Sfx key={k} at={LEG_AT(k)} src={SFX.click} volume={0.24} />)}
      <Sfx at={eight} src={SFX.click} volume={0.3} />
    </div>
  );
};

// End: the hook's layout from its first frame (loop); bubble fades and the chips ease back to frame 0's 0.92 settle.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = ease(f, scene.frames - 12, 10);
  return (
    <>
      <FunChip />
      <Headline />
      <Grid pulse={() => 1 - 0.08 * back} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={1190} />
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
    <Text x={540} y={400} w={1060} size={98} weight={900} align="center" style={{ lineHeight: 1.05, whiteSpace: 'nowrap' }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[580, 970][Math.floor(i / 2)]} w={460} h={360} drawW={260} font={66} />
    ))}
  </AbsoluteFill>
);
